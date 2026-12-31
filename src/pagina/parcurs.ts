// Unde este studentul în urmă: un reducer fără React, apoi redarea și tastele care îi trimit acțiuni.
import { useCallback, useEffect, useState } from 'react'
import type { Pas, Rezultat } from '../motor/interpretor'
import { cuScriere } from './deriva'

export interface StareParcurs {
  // pasul din urmă, de la 0
  k: number
  // rezultatul pasului curent este încă ascuns sub "?"
  ascuns: boolean
  redare: boolean
  // pași pe secundă la redare
  viteza: number
  // modul exercițiu: rezultatele apar întâi cu "?", cu câmpul de răspuns
  intrebari: boolean
  // răspunsurile date în rularea curentă
  scor: { corecte: number; total: number }
  // răspunsul dat la un pas, cât timp se stă pe el
  verdict: { k: number; corect: boolean } | null
  // pașii la care s-a răspuns: un pas se numără o singură dată, oricâte răspunsuri ar primi
  raspunse: ReadonlySet<number>
}

export type ActiuneParcurs =
  | { fel: 'inainte' | 'inapoi' }
  // cu `intreaba`, rezultatul pasului rămâne ascuns până la următorul pas înainte
  | { fel: 'mergi'; k: number; intreaba?: boolean }
  // următorul sau precedentul pas care schimbă ceva în grile
  | { fel: 'scriere'; directie: 1 | -1 }
  | { fel: 'raspuns'; corect: boolean }
  | { fel: 'redare'; da: boolean }
  | { fel: 'viteza'; pasiPeSecunda: number }
  | { fel: 'intrebari'; da: boolean }
  // `pas`: pasul de pornire, când nu este primul. `pastreazaScor`: aceeași rulare, reluată în altă limbă;
  // rămân pasul, scorul și semnul întrebării
  | { fel: 'rulareNoua'; pas?: number; pastreazaScor?: boolean }

export const PORNIRE: StareParcurs = { k: 0, ascuns: false, redare: false, viteza: 2, intrebari: true, scor: { corecte: 0, total: 0 }, verdict: null, raspunse: new Set() }

// `rez` este urma pe care se merge; la 'rulareNoua', cea nouă. null: rularea nu a reușit, deci nu este urmă.
export function parcurs(s: StareParcurs, a: ActiuneParcurs, { rez }: { rez: Rezultat | null }): StareParcurs {
  switch (a.fel) {
    case 'redare':
      return { ...s, redare: a.da }
    case 'viteza':
      return { ...s, viteza: a.pasiPeSecunda }
    case 'intrebari':
      return { ...s, intrebari: a.da, ascuns: a.da && s.ascuns }
  }
  if (!rez) return a.fel === 'rulareNoua' ? { ...s, k: 0, ascuns: false, redare: false } : s

  const { pasi } = rez
  const mergi = (nou: number, intreaba = false): StareParcurs => {
    const k = Math.min(Math.max(nou, 0), pasi.length - 1)
    return { ...s, k, ascuns: intreaba && s.intrebari && !!pasi[k].intrebare }
  }
  switch (a.fel) {
    case 'mergi':
      return mergi(a.k, a.intreaba)
    // întâi dezvăluie rezultatul ascuns, apoi trece la pasul următor
    case 'inainte':
      return s.ascuns ? { ...s, ascuns: false } : mergi(s.k + 1, true)
    // întâi ascunde rezultatul pasului curent, apoi trece la pasul dinainte
    case 'inapoi':
      if (!s.ascuns && s.intrebari && pasi[s.k].intrebare) return { ...s, ascuns: true }
      return s.k > 0 ? mergi(s.k - 1) : s
    case 'scriere': {
      let k = s.k + a.directie
      while (k > 0 && k < pasi.length - 1 && !cuScriere(pasi[k])) k += a.directie
      return mergi(k, a.directie > 0)
    }
    // după un pas înapoi, pasul se poate rezolva din nou, dar se numără o singură dată
    case 'raspuns': {
      const { corecte, total } = s.scor
      const nou = !s.raspunse.has(s.k)
      return {
        ...s,
        ascuns: false,
        verdict: { k: s.k, corect: a.corect },
        scor: nou ? { corecte: corecte + (a.corect ? 1 : 0), total: total + 1 } : s.scor,
        raspunse: nou ? new Set(s.raspunse).add(s.k) : s.raspunse,
      }
    }
    case 'rulareNoua': {
      const k = Math.min(a.pastreazaScor ? s.k : (a.pas ?? 0), pasi.length - 1)
      // textul din editor poate fi altul decât cel rulat: semnul rămâne doar unde are ce ascunde
      if (a.pastreazaScor) return { ...s, redare: false, k, ascuns: s.ascuns && !!pasi[k].intrebare }
      // o rulare nouă pornește cu întrebarea primului pas; un pas cerut anume se arată întreg
      return { ...s, redare: false, k, ascuns: k === 0 && s.intrebari && !!pasi[0].intrebare, scor: PORNIRE.scor, verdict: null, raspunse: PORNIRE.raspunse }
    }
  }
}

// cât durează un pas la redare, față de intervalul de bază: anteturile de buclă trec repede
const RITM: Partial<Record<Pas['fel'], number>> = { antet: 0.35, gol: 0.7, conditie: 0.7, fie: 0.7, mesaj: 0.7 }
// La redare, un pas cu rezultat ascuns are două faze: întrebarea, cât această parte din intervalul unui pas,
// apoi rezultatul, cât un interval întreg.
const PARTE_INTREBARE = 0.6

export type Parcurs = ReturnType<typeof useParcurs>

// Starea parcursului pe urma `rez`. `inceput`: pasul din adresă, folosit o singură dată, la prima rulare.
export function useParcurs(rez: Rezultat | null, inceput: { pas: number; intrebari: boolean }) {
  const [s, setS] = useState(() => parcurs({ ...PORNIRE, intrebari: inceput.intrebari }, { fel: 'rulareNoua', pas: inceput.pas }, { rez }))
  // `pe`: urma pentru care este acțiunea; o rulare nouă o dă pe a ei
  const trimite = useCallback((a: ActiuneParcurs, pe: Rezultat | null = rez) => setS((s) => parcurs(s, a, { rez: pe })), [rez])

  const total = rez?.pasi.length ?? 0
  const pas = rez?.pasi[s.k]
  const { k, ascuns, redare, viteza } = s
  useEffect(() => {
    if (!redare) return
    if (k >= total - 1 && !ascuns) {
      trimite({ fel: 'redare', da: false })
      return
    }
    const factor = (pas && RITM[pas.fel]) ?? 1
    const timer = setTimeout(() => trimite({ fel: 'inainte' }), (1000 / viteza) * factor * (ascuns ? PARTE_INTREBARE : 1))
    return () => clearTimeout(timer)
  }, [redare, k, ascuns, total, viteza, pas, trimite])

  // de la ultimul pas, redarea pornește de la început
  const reda = (da: boolean) => {
    if (da && k >= total - 1) trimite({ fel: 'mergi', k: 0, intreaba: true })
    trimite({ fel: 'redare', da })
  }
  return { ...s, total, trimite, reda }
}

// Tastele paginii. În modul prezentare, și cele ale telecomenzii.
export function useTaste({ trimite, total, redare, intrebari }: Parcurs, prezentare: boolean, onPrezentare: (da: boolean) => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tinta = e.target as HTMLElement
      // pe un meniu, stânga și dreapta merg prin pași (sus și jos rămân ale meniului); în rest, câmpurile își păstrează tastele
      const meniu = tinta.tagName === 'SELECT' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')
      // telecomanda trimite PageDown și PageUp: în modul prezentare fac un pas, ca săgețile, și când focusul a
      // rămas pe un meniu sau pe cursorul urmei; în afara lui derulează pagina
      const telecomanda = prezentare && (e.key === 'PageDown' || e.key === 'PageUp')
      if (!meniu && tinta.closest(telecomanda ? '.editor, textarea, input:not([type="range"])' : '.editor, textarea, input, select')) return
      if (e.ctrlKey || e.metaKey || e.altKey) return
      // pe o filă din dreapta, săgețile, Home și End trec la altă filă
      if (tinta.getAttribute('role') === 'tab' && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return
      // spațiul pe un buton sau pe un titlu de panou îl apasă, nu pornește redarea
      if (e.key === ' ' && tinta.closest('button, summary, a, label')) return
      if (e.key === 'ArrowRight' || (telecomanda && e.key === 'PageDown')) trimite(e.shiftKey ? { fel: 'scriere', directie: 1 } : { fel: 'inainte' })
      else if (e.key === 'ArrowLeft' || (telecomanda && e.key === 'PageUp')) trimite(e.shiftKey ? { fel: 'scriere', directie: -1 } : { fel: 'inapoi' })
      else if (e.key === 'Home') trimite({ fel: 'mergi', k: 0, intreaba: true })
      else if (e.key === 'End') trimite({ fel: 'mergi', k: total - 1 })
      else if (e.key === ' ') trimite({ fel: 'redare', da: !redare })
      else if (e.key === 'e' || e.key === 'E') trimite({ fel: 'intrebari', da: !intrebari })
      else if (e.key === 'p' || e.key === 'P') onPrezentare(!prezentare)
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [trimite, total, redare, intrebari, prezentare, onPrezentare])
}

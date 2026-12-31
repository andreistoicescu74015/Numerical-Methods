// Contractul intrărilor: ce cere un algoritm de la fiecare intrare, dacă valorile de acum au ce cere și ce se întâmplă
// fără o ipoteză. Ce se întâmplă nu este scris de mână: iese din rularea exemplelor fișei.
import type { Algoritm, Intrare, Text } from './biblioteca'
import { enunt, incalcate } from './biblioteca/deduse'
import type { Exemplu, Ipoteza } from './biblioteca/fisa'
import { incalcaIn, valoareDinText, type Definitie } from './intrari'
import { urma, type Intrari } from './motor/interpretor'
import { getLimba } from './motor/mesaje'
import { parseaza } from './motor/parser'
import { inEngleza } from './motor/traducere'
import { PRAG, verifica } from './motor/verificare'
import { esteDeForma, esteMatrice, matriceIteratie, natura, razaSpectrala, type Abatere, type Valoare } from './natura'
import { definitiiPe } from './relatii'

// ---------------------------------------------------------------- cum se încheie o rulare

export interface Capat {
  // 'altRezultat': ajunge la capăt fără niciun semnal, dar un reziduu din `verifica` trece de prag
  final: Exemplu['final']
  // linia la care se oprește și mesajul motorului, în limba lui
  linie?: number
  mesaj?: string
  flopi: number
}

const programe = new Map<string, ReturnType<typeof parseaza>>()
function programul(alg: Algoritm): ReturnType<typeof parseaza> {
  const sursa = getLimba() === 'en' ? inEngleza(alg.sursa, alg.fisa?.traduceri) : alg.sursa
  if (!programe.has(sursa)) programe.set(sursa, parseaza(sursa))
  return programe.get(sursa)!
}

function ruleaza(alg: Algoritm, valori: Intrari, cifre?: number): Capat & { stare: ReturnType<typeof urma>['stare'] } {
  const rez = urma(programul(alg), valori, { cifre })
  const { flopi, stare } = rez
  const ultim = rez.pasi.at(-1)!
  if (rez.final !== 'gata') return { final: rez.final, linie: ultim.linie, mesaj: rez.eroareText ?? ultim.mesaj, flopi, stare }
  const cade = verifica(alg, valori, stare, rez.scalari, cifre).some((r) => r.fel === 'reziduu' && !(r.valoare <= (r.prag ?? PRAG)))
  return { final: cade ? 'altRezultat' : 'gata', flopi, stare }
}

export function capat(alg: Algoritm, valori: Intrari, cifre?: number): Capat {
  const { stare: _, ...rest } = ruleaza(alg, valori, cifre)
  return rest
}

// ---------------------------------------------------------------- ipotezele, pe valorile de acum

export interface StareIpoteza {
  intrare: string
  ipoteza: Ipoteza
  enunt: Text
  // noțiunea care definește ipoteza
  notiune?: string
  // 'laLimita': în dublă precizie nu se poate hotărî, deci nici respectată, nici încălcată; 'necunoscut': ipoteza are
  // doar text, sau o valoare de care are nevoie nu este scrisă încă
  stare: 'tine' | 'incalcata' | 'laLimita' | 'necunoscut'
  // de ce nu ține, sau de ce nu se poate hotărî
  abatere?: Abatere
  // valoarea nu are forma cerută, deci algoritmul nici nu pornește
  blocheaza?: true
  // raza spectrală a matricei de iterație, la ipoteza despre ea
  rho?: number
  // ce se întâmplă fără ea: exemplele fișei care o încalcă și cum se încheie ele
  fara: { exemplu: Exemplu; capat: Capat }[]
}

const scrisa = (definitii: Definitie[], i: Pick<Intrare, 'nume' | 'tip'>): Valoare | undefined => {
  const d = definitii.find((x) => x.nume.trim() === i.nume && x.tip === i.tip)
  try {
    return d && valoareDinText(d.tip, d.nume, d.text)
  } catch {
    return undefined
  }
}

// ‖Bᵏ‖^(1/k) cu k = 2¹⁶ iese din rotunjiri și din puterile lui k cu cel mult 5 · 10⁻⁴ mai mare decât raza
const PRAG_RAZA = 1e-3

function starea(h: Ipoteza, i: Intrare, alg: Algoritm, definitii: Definitie[]): Pick<StareIpoteza, 'stare' | 'abatere' | 'blocheaza' | 'rho'> {
  const v = scrisa(definitii, i)
  const depinde = [i.cu ?? [], i.latimi ?? []].flat().filter((x) => typeof x === 'string')
  if (v === undefined || depinde.some((nume) => scrisa(definitii, alg.intrari.find((x) => x.nume === nume)!) === undefined)) return { stare: 'necunoscut' }
  if (h.natura) {
    const a = incalcaIn(h.natura, v, i, definitii)
    return a ? { stare: a.laLimita ? 'laLimita' : 'incalcata', abatere: a, ...(esteDeForma(a.cheie) && { blocheaza: true }) } : { stare: 'tine' }
  }
  // la Jacobi și Gauss-Seidel, singura condiție de convergență scrisă doar ca text este cea despre raza spectrală
  if (!h.suficienta || !i.garantie || !esteMatrice(v) || v.length !== v[0].length || v.some((l, k) => l[k] === 0)) return { stare: 'necunoscut' }
  const rho = razaSpectrala(matriceIteratie(v, i.garantie === 'dominanta' ? 'jacobi' : 'gs'))
  return { stare: Math.abs(rho - 1) <= PRAG_RAZA ? 'laLimita' : rho < 1 ? 'tine' : 'incalcata', rho }
}

// Exemplele care încalcă ipoteza `h`. La o condiție suficientă, cele care nu o au, dar respectă tot ce se cere: pe ele
// se vede că fără ea algoritmul poate reuși sau nu. Rulările lor nu depind de ce este scris, deci se fac o dată.
const cazuri = new Map<string, StareIpoteza['fara']>()
function faraIpoteza(h: Ipoteza, i: Intrare, alg: Algoritm, cheie: string): StareIpoteza['fara'] {
  const f = alg.fisa!
  const oArata = (e: Exemplu) => {
    const rupte = incalcate(f, e.valori, natura)
    return h.suficienta ? !rupte.length && starea(h, i, alg, definitiiPe(alg, e.valori)).stare === 'incalcata' : rupte.some((x) => x.ipoteza === h)
  }
  if (!cazuri.has(cheie)) cazuri.set(cheie, f.exemple.filter(oArata).map((exemplu) => ({ exemplu, capat: capat(alg, exemplu.valori, exemplu.cifre) })))
  return cazuri.get(cheie)!
}

// Fiecare ipoteză a fiecărei intrări, cerută sau suficientă, cu starea ei pe valorile scrise.
export function starileIpotezelor(alg: Algoritm, definitii: Definitie[]): StareIpoteza[] {
  return (alg.fisa?.intrari ?? []).flatMap(({ nume, ipoteze }) => {
    const i = alg.intrari.find((x) => x.nume === nume)!
    return (ipoteze ?? []).map((h, k) => ({
      intrare: nume,
      ipoteza: h,
      enunt: enunt(h, natura),
      notiune: natura(h.natura)?.notiune,
      ...starea(h, i, alg, definitii),
      fara: faraIpoteza(h, i, alg, `${alg.id}/${nume}/${k}/${getLimba()}`),
    }))
  })
}

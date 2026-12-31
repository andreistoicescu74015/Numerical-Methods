// Ce se rulează: algoritmul ales, pseudocodul, intrările și precizia. `executa` face din ele o urmă, iar
// `useProblema` le ține și le schimbă.
import { useEffect, useState } from 'react'
import { adaptare, type Adaptare } from '../adaptari'
import { algoritm, type Algoritm } from '../biblioteca'
import { text } from '../i18n'
import { blocaj, definitiiDin, intrariDinDefinitii, textAbatere, textDinValoare, type Definitie } from '../intrari'
import { EroareSintaxa, type Program } from '../motor/ast'
import { urma, type Intrari, type Rezultat } from '../motor/interpretor'
import type { Limba } from '../motor/mesaje'
import { parseaza } from '../motor/parser'
import { inEngleza } from '../motor/traducere'

// modul fără algoritm predefinit: pseudocodul și intrările tale
export const PROPRIU = 'propriu'
// exercițiile de adaptare au id-ul "adaptare:" urmat de id-ul exercițiului
export const PREFIX_ADAPTARE = 'adaptare:'
export const adaptareDin = (id: string): Adaptare | null => (id.startsWith(PREFIX_ADAPTARE) ? (adaptare(id.slice(PREFIX_ADAPTARE.length)) ?? null) : null)
export const esteProblema = (id: string) => id === PROPRIU || !!algoritm(id) || !!adaptareDin(id)

export interface StareProblema {
  // id-ul algoritmului, 'propriu' sau 'adaptare:<id>'
  id: string
  sursa: string
  definitii: Definitie[]
  // cifrele semnificative ale aritmeticii; 0 pentru dublă precizie
  cifre: number
  // La un algoritm deschis de la pasul care îl apelează: intrările apelului și, dintre scalari, cei care țin
  // date la apelant. Fără ei, un scalar cu valoare întreagă ar trece drept contor, iar flopii ar fi mai puțini
  // decât cei din card.
  apel?: { definitii: Definitie[]; date: Set<string> }
}

export interface RulareCurenta {
  program: Program
  rez: Rezultat
  intrari: Intrari
  // cu ce s-a rulat, ca pagina să știe dacă editorul s-a schimbat de atunci
  din: StareProblema
}

export type RezultatRulare = { fel: 'rulat'; rulare: RulareCurenta } | { fel: 'eroare'; linie: number | null; mesaj: string }

// pseudocodul algoritmului din bibliotecă, cu cuvintele cheie în limba interfeței
export const sursaIn = (a: Algoritm, limba: Limba) => (limba === 'en' ? inEngleza(a.sursa, a.fisa?.traduceri) : a.sursa)
// textul este pseudocodul algoritmului, în oricare dintre limbi
export const eSursa = (a: Algoritm, text: string) => text === a.sursa || text === inEngleza(a.sursa, a.fisa?.traduceri)

// Ce face butonul "Rulează". Mesajele care vin din motor sunt în limba pusă de `Preferinte`; `limba` este a
// celor scrise aici.
export function executa(p: StareProblema, limba: Limba): RezultatRulare {
  const alg = algoritm(p.id)
  // un algoritm din bibliotecă nu rulează pe intrări de formă greșită: ar rezolva altă problemă
  const b = alg && eSursa(alg, p.sursa) ? blocaj(p.definitii, alg.intrari) : null
  if (b) return { fel: 'eroare', linie: null, mesaj: text(limba, 'nuRuleaza', textAbatere(limba, b.abatere, b.nume)) }
  try {
    const program = parseaza(p.sursa)
    const intrari = intrariDinDefinitii(p.definitii)
    const date = p.apel && aceleasi(p.definitii, p.apel.definitii) ? p.apel.date : undefined
    // etichetele valorilor păstrate sunt ale algoritmului și după ce pseudocodul lui a fost schimbat
    const rez = urma(program, intrari, { culori: true, cifre: p.cifre || undefined, date, pastrate: alg?.fisa?.pastrate })
    return { fel: 'rulat', rulare: { program, rez, intrari, din: p } }
  } catch (e) {
    return { fel: 'eroare', linie: e instanceof EroareSintaxa ? e.linie : null, mesaj: e instanceof Error ? e.message : String(e) }
  }
}

// Problema cu care pornește un id: algoritmul pe exemplul lui, un exercițiu de adaptare cu pseudocodul
// algoritmului de pornire și cu intrările lui, sau pseudocodul propriu, dat de `propriu`. Doar un algoritm
// poate porni cu altă precizie decât cea dublă.
export function problemaNoua(id: string, limba: Limba, propriu: (limba: Limba) => Pick<StareProblema, 'sursa' | 'definitii'>): StareProblema {
  const a = algoritm(id)
  if (a) return { id, sursa: sursaIn(a, limba), definitii: definitiiDin(a), cifre: a.cifre ?? 0 }
  const ex = adaptareDin(id)
  if (!ex) {
    const p = { id, ...propriu(limba), cifre: 0 }
    // șablonul nescris, păstrat când pagina era în cealaltă limbă
    return { ...p, sursa: sursaTradusa(p, limba) }
  }
  // matricea are structura cerută, ca "aleator" să o păstreze
  const definitii = Object.entries(ex.exemplu).map(
    ([nume, v]): Definitie => ({
      nume,
      tip: typeof v === 'number' ? 'scalar' : Array.isArray(v[0]) ? 'matrice' : 'vector',
      text: textDinValoare(v),
      ...(nume === ex.matrice ? { structura: ex.structura } : {}),
    }),
  )
  return { id, sursa: sursaIn(algoritm(ex.pornire)!, limba), definitii, cifre: 0 }
}

// Un algoritm din bibliotecă pe intrările și cu precizia date: cel apelat la un pas, cu datele apelului, sau cel cu
// care se compară rularea.
export function problemaPe({ id, intrari, date }: { id: string; intrari: Intrari; date?: Set<string> }, cifre: number, limba: Limba): StareProblema | null {
  const a = algoritm(id)
  if (!a) return null
  const definitii = a.intrari.map((i): Definitie => ({ nume: i.nume, tip: i.tip, text: textDinValoare(intrari[i.nume]) }))
  return { id, sursa: sursaIn(a, limba), definitii, cifre, ...(date ? { apel: { definitii, date } } : {}) }
}

// Pseudocodul problemei în limba nouă: cel din bibliotecă, needitat, și șablonul pseudocodului propriu se
// traduc; ce a scris studentul rămâne.
export function sursaTradusa({ id, sursa }: StareProblema, limba: Limba): string {
  const ex = adaptareDin(id)
  const baza = algoritm(id) ?? (ex && algoritm(ex.pornire))
  if (baza && eSursa(baza, sursa)) return sursaIn(baza, limba)
  return id === PROPRIU && sursa === text(limba === 'en' ? 'ro' : 'en', 'propriuSablon') ? text(limba, 'propriuSablon') : sursa
}

const aceleasi = (a: Definitie[], b: Definitie[]) => a.length === b.length && a.every((d, k) => d.nume === b[k].nume && d.tip === b[k].tip && d.text === b[k].text)

export type Problema = ReturnType<typeof useProblema>

export function useProblema({
  inceput,
  limba,
  propriu,
  laRulare,
}: {
  // cu ce se deschide pagina; `cifre` null: precizia cu care pornește algoritmul
  inceput: { id: string; cifre: number | null }
  limba: Limba
  propriu: (limba: Limba) => Pick<StareProblema, 'sursa' | 'definitii'>
  // după fiecare rulare, în afară de cea de la deschiderea paginii: urma ei, sau null când nu a reușit;
  // `aceeasi`: aceeași problemă, reluată în altă limbă
  laRulare: (rez: Rezultat | null, aceeasi: boolean) => void
}) {
  const [{ problema, rezultat, limbaRularii }, setStare] = useState(() => {
    const p = problemaNoua(inceput.id, limba, propriu)
    const problema = { ...p, cifre: inceput.cifre ?? p.cifre }
    return { problema, rezultat: executa(problema, limba), limbaRularii: limba }
  })
  const { id, definitii } = problema
  const alg = algoritm(id) ?? null

  const pune = (p: StareProblema, aceeasi = false) => {
    const rezultat = executa(p, limba)
    setStare({ problema: p, rezultat, limbaRularii: limba })
    laRulare(rezultat.fel === 'rulat' ? rezultat.rulare.rez : null, aceeasi)
  }

  // la altă limbă se rulează din nou, cu ce este în editor: mesajele și pseudocodul sunt în limba rulării
  useEffect(() => {
    if (limbaRularii !== limba) pune({ ...problema, sursa: sursaTradusa(problema, limba) }, true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [limba])

  // ce se scrie în editor și în câmpuri se rulează doar la cerere
  const scrie = (schimbare: Partial<Pick<StareProblema, 'sursa' | 'definitii'>>) => setStare((s) => ({ ...s, problema: { ...s.problema, ...schimbare } }))

  const rulare = rezultat.fel === 'rulat' ? rezultat.rulare : null
  return {
    ...problema,
    alg,
    // exercițiul de adaptare, când este ales unul
    ex: adaptareDin(id),
    rulare,
    eroare: rezultat.fel === 'eroare' ? rezultat : null,
    // textul din editor sau intrările s-au schimbat de la ultima rulare: grilele arată valorile vechi
    invechit: !!rulare && (rulare.din.sursa !== problema.sursa || !aceleasi(rulare.din.definitii, definitii)),
    scrie,
    ruleaza: (schimbare: Partial<Omit<StareProblema, 'id'>> = {}) => pune({ ...problema, ...schimbare }),
    // cu `pastreaza`, intrările rămân când noul algoritm are aceleași nume și tipuri, și precizia la fel
    alege: (nou: string, pastreaza: boolean) => {
      const p = problemaNoua(nou, limba, propriu)
      const potrivite = pastreaza && algoritm(nou)?.intrari.every((i) => definitii.some((d) => d.nume.trim() === i.nume && d.tip === i.tip))
      pune(potrivite ? { ...p, definitii, cifre: problema.cifre } : p)
    },
    // Valorile date (un contraexemplu, un exemplu din carte), cu cifrele cerute de el sau în dublă precizie; o
    // intrare care lipsește rămâne cea din exemplul algoritmului.
    incarca: (valori: Intrari, cifre = 0) => {
      if (alg) pune({ ...problema, definitii: alg.intrari.map((i) => ({ nume: i.nume, tip: i.tip, text: textDinValoare(valori[i.nume] ?? i.exemplu) })), cifre })
    },
    refaExemplul: () => {
      if (alg) pune({ ...problema, definitii: definitiiDin(alg), cifre: alg.cifre ?? 0 })
    },
    deschideApel: (apel: Parameters<typeof problemaPe>[0]) => {
      const p = problemaPe(apel, problema.cifre, limba)
      if (p) pune(p)
    },
  }
}

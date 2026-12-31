// Ce se deduce dintr-o fisa: campurile lui `Algoritm` pe care le citesc interfata si testele, partea
// "Sursa", ipotezele incalcate de o valoare. Nu importa interpretorul.
import type { Abatere, DefNatura, Valoare } from '../naturi/_comun'
import { textSursa, type Sursa } from '../surse'
import type { Algoritm } from './tipuri'
import type { Deosebire, Fisa, Intrare, Ipoteza, Text, Valori } from './fisa'

// ---------------------------------------------------------------- sursele

// Toate locurile numite de o fisa, pentru cautare si pentru testul titlurilor.
export const surseFisa = (f: Fisa): Sursa[] => [
  ...f.surse,
  ...f.fataDeSursa.flatMap((d) => d.greseala?.loc ?? []),
  ...f.intrari.flatMap((i) => (i.ipoteze ?? []).flatMap((h) => h.sursa ?? [])),
  ...f.exemple.flatMap((e) => e.sursa ?? []),
  ...(f.invariant?.sursa ? [f.invariant.sursa] : []),
  ...(f.urmarite ?? []).flatMap((u) => u.sursa ?? []),
]

// de unde vine pseudocodul: eticheta din catalog
export const origine = (f: Fisa): Algoritm['origine'] => (f.surse[0].ce === 'pseudocod' ? f.surse[0].doc : 'compus')

const ETICHETE: Record<Fisa['surse'][number]['ce'], Text> = {
  pseudocod: { ro: 'Pseudocodul', en: 'Pseudocode' },
  teorie: { ro: 'Teoria', en: 'Theory' },
  cost: { ro: 'Costul', en: 'Cost' },
  problema: { ro: 'Aceeași problemă', en: 'The same problem' },
}
const rand = (eticheta: Text, loc: Text): Text => ({ ro: `${eticheta.ro}: ${loc.ro}.`, en: `${eticheta.en}: ${loc.en}.` })

// Randurile partii "Sursa": de unde este fiecare lucru. Dupa ele vin deosebirile. Locul costului se arata doar
// cand fisa il spune: ca este numarat pe pseudocod ar fi o afirmatie pe care nu a scris-o nimeni. Un invariant fara loc
// este gasit si demonstrat aici (`seMentine`).
export const randuriSursa = (f: Fisa): Text[] => [
  ...f.surse.map((s) => rand(s.pentru ?? ETICHETE[s.ce], textSursa(s))),
  ...(f.invariant ? [rand({ ro: 'Proprietatea care rămâne adevărată', en: 'What stays true' }, f.invariant.sursa ? textSursa(f.invariant.sursa) : { ro: 'demonstrată în aplicație', en: 'proved in the application' })] : []),
  rand({ ro: 'Exemplul', en: 'Example' }, f.exemple[0].sursa ? textSursa(f.exemple[0].sursa) : { ro: 'ales pentru aplicație', en: 'chosen for the application' }),
]

// Textele unei deosebiri, in ordinea in care se citesc: ce este aici, ce scrie sursa, ce este corect.
const texteDeosebire = ({ text, greseala }: Deosebire): Text[] => [
  ...(text ? [text] : []),
  ...(greseala ? [greseala.scrie, { ro: `Corect: ${greseala.corect.ro}`, en: `Correct: ${greseala.corect.en}` }] : []),
]

// ---------------------------------------------------------------- naturile si ipotezele

export type Naturi = (id: string) => DefNatura | undefined

// Enuntul unei ipoteze, al naturii ei cand are una. O natura fara enunt, sau scrisa gresit, isi arata id-ul:
// biblioteca se incarca, iar tests/fisa.test.ts opreste fisa care o numeste.
export function enunt(h: Ipoteza, naturi: Naturi): Text {
  if (h.text) return h.text
  const id = h.natura!
  const d = naturi(id)
  return d?.enunt ?? d?.meniu?.titlu ?? { ro: id, en: id }
}

// Ipotezele cerute pe care valorile nu le respecta, cu numele intrarii. O matrice care nu este patrata,
// cand natura o cere patrata, o incalca; o abatere la limita nu incalca ipoteza.
export function incalcate(f: Fisa, valori: Valori, naturi: Naturi): { intrare: string; ipoteza: Ipoteza }[] {
  const verifica = (i: Intrare, h: Ipoteza): boolean => {
    const d = h.natura ? naturi(h.natura) : undefined
    if (!d?.incalca) return false
    const v = valori[i.nume]
    const latimi = i.latimi?.map((x) => (typeof x === 'number' ? x : (valori[x] as number))) as [number, number] | undefined
    if (d.patrata && Array.isArray(v) && Array.isArray(v[0]) && v.length !== v[0].length) return true
    const a = (d.incalca as (v: Valoare, l: unknown) => Abatere | null)(v, { cu: [i.cu ?? []].flat().map((n) => valori[n]), latimi })
    return a !== null && !a.laLimita
  }
  return f.intrari.flatMap((i) => (i.ipoteze ?? []).filter((h) => !h.suficienta && verifica(i, h)).map((ipoteza) => ({ intrare: i.nume, ipoteza })))
}

// ---------------------------------------------------------------- campurile lui Algoritm

const lipite = (...bucati: Text[]): Text => ({ ro: bucati.map((b) => b.ro).join(' '), en: bucati.map((b) => b.en).join(' ') })

// "S_GPP (rezolvarea lui Ax = b cu GPP)": numele scurt, apoi restul titlului
function numeLung({ nume, titlu }: Pick<Fisa, 'nume' | 'titlu'>): Text {
  const lung = (l: keyof Text) => (titlu[l].startsWith(`${nume[l]}, `) ? `${nume[l]} (${titlu[l].slice(nume[l].length + 2)})` : nume[l])
  return { ro: lung('ro'), en: lung('en') }
}

// o inregistrare a bibliotecii dupa id, asa cum o scrie fisierul ei
export type Altul = (id: string) => Algoritm | Fisa | undefined

// Metoda directa al carei cost se scrie langa iteratiile unei metode iterative: prima legatura 'metoda' cu
// un algoritm direct care cere doar tablouri. Lipseste cand algoritmul primeste si matrice care nu sunt
// patrate (Kaczmarz): pe ele metoda directa nu merge.
function metodaDirecta(f: Fisa, naturi: Naturi, altul: Altul): Algoritm['direct'] {
  const patrata = f.intrari.some((i) => (i.ipoteze ?? []).some((h) => !h.suficienta && h.natura && naturi(h.natura)?.patrata))
  if (f.fel !== 'iterativ' || !patrata) return undefined
  const a = f.legaturi.flatMap((l) => (l.fel === 'metoda' ? (altul(l.cu) ?? []) : [])).find((x) => x.fel === 'direct' && x.intrari.every((i) => i.tip !== 'scalar'))
  if (!a) return undefined
  const forme = (n: number) => Object.fromEntries(a.intrari.map((i): [string, [number, number]] => [i.nume, [n, i.tip === 'matrice' ? n : 1]]))
  return { nume: numeLung(a), flopi: (n) => Math.round(a.estimare({ forme: forme(n), scalari: {}, iteratii: 0 })) }
}

// Conditiile suficiente ca o metoda iterativa sa convearga, intr-o propozitie. Pagina arata intrarile doar cu
// ipotezele cerute, pe care conditiile acestea se sprijina. La un algoritm direct, o conditie suficienta spune altceva, deci nu intra aici.
function convergenta(f: Fisa, naturi: Naturi): Text[] {
  const conditii = f.fel !== 'iterativ' ? [] : f.intrari.flatMap((i) => (i.ipoteze ?? []).filter((h) => h.suficienta).map((h) => ({ nume: i.nume, ...enunt(h, naturi) })))
  if (!conditii.length) return []
  const lista = (l: keyof Text) => conditii.map((c) => `${c.nume} ${c[l]}`).join('; ')
  return conditii.length === 1
    ? [{ ro: `Condiție suficientă de convergență, dacă intrările respectă ce li se cere: ${lista('ro')}.`, en: `A sufficient condition for convergence, when the inputs meet their requirements: ${lista('en')}.` }]
    : [{ ro: `Condiții suficiente de convergență, fiecare de ajuns singură dacă intrările respectă ce li se cere: ${lista('ro')}.`, en: `Sufficient conditions for convergence, each enough by itself when the inputs meet their requirements: ${lista('en')}.` }]
}

// Nota "În practică" a paginii, din campurile fisei: precizia, cand converge, ce se castiga fata de rude, functiile
// de biblioteca. Goala, cand fisa nu are nimic din ele.
function practic(f: Fisa, naturi: Naturi, altul: Altul): Text {
  const numeLui = (id: string): Text => altul(id)?.nume ?? { ro: id, en: id }
  return lipite(
    ...(f.precizie ? [f.precizie] : []),
    ...convergenta(f, naturi),
    ...f.legaturi.map((l) => {
      const [nume, t] = [numeLui(l.cu), l.castig ?? l.schimbare]
      return { ro: `Față de ${nume.ro}: ${t.ro}`, en: `Compared with ${nume.en}: ${t.en}` }
    }),
    ...(f.echivalent ?? []).flatMap((e) => [{ ro: `${e.apel} calculează același lucru.`, en: `${e.apel} computes the same thing.` }, ...(e.diferenta ? [e.diferenta] : [])]),
  )
}

// Fisa in forma pe care o citesc interfata si testele. Relatiile, vazute din amandoua partile, sunt in
// src/relatii.ts; aici raman doar campurile pe care le citeste pagina.
export function dinFisa(f: Fisa, naturi: Naturi, altul: Altul): Algoritm {
  const [pornire, ...altele] = f.exemple
  const baza = f.legaturi.find((l) => l.fel === 'structura' && typeof l.intrari !== 'function')
  const intrari = f.intrari.map((i): Algoritm['intrari'][number] => {
    const cerute = (i.ipoteze ?? []).filter((h) => !h.suficienta)
    const enunturi = cerute.map((h) => enunt(h, naturi))
    const naturiCerute = cerute.flatMap((h) => h.natura ?? [])
    // Conditiile suficiente de convergenta ale unei metode iterative, in cele doua forme pe care le stie interfata.
    // La un algoritm direct o conditie suficienta spune altceva (ca nu este nevoie de pivotare).
    const suficiente = (i.ipoteze ?? []).flatMap((h) => (h.suficienta && h.natura ? [h.natura] : []))
    return {
      nume: i.nume,
      tip: i.tip,
      exemplu: pornire.valori[i.nume],
      descriere: { ro: [i.descriere, ...enunturi].map((t) => t.ro).join(', '), en: [i.descriere, ...enunturi].map((t) => t.en).join(', ') },
      natura: naturiCerute[0],
      naturi: naturiCerute.length > 1 ? naturiCerute : undefined,
      garantie: f.fel !== 'iterativ' || !suficiente.includes('dominanta') ? undefined : suficiente.includes('spd') ? 'dominantaSauSpd' : 'dominanta',
      aleator: i.aleator,
      cu: i.cu,
      latimi: i.latimi,
      dimensiune: i.dimensiune,
    }
  })
  return {
    ...f,
    fisa: f,
    origine: origine(f),
    practic: practic(f, naturi, altul),
    // pagina nu arata explicatia exemplului de pornire in alta parte
    curs: lipite(...randuriSursa(f), pornire.explicatie, ...f.fataDeSursa.flatMap(texteDeosebire)),
    // nici matricea unei etape: textul etapei spune care este
    etape: f.etape.map((e) => (e.matrice ? { ...e, text: { ro: `${e.text.ro}; ${e.matrice.nume} este ${e.matrice.text.ro}`, en: `${e.text.en}; ${e.matrice.nume} is ${e.matrice.text.en}` } } : e)),
    notiuni: [...new Set([...f.notiuni, ...f.etape.flatMap((e) => e.notiuni ?? [])])],
    intrari,
    cifre: pornire.cifre,
    contraexemple: altele.map((e) => ({ titlu: e.titlu, explicatie: e.explicatie, valori: e.valori, cifre: e.cifre, final: e.final === 'altRezultat' ? 'gata' : e.final })),
    varianta: baza && { baza: baza.cu, numeInBaza: baza.intrari as Record<string, string> | undefined, schimbare: baza.schimbare, castig: baza.castig },
    direct: metodaDirecta(f, naturi, altul),
    // interfata stie un singur sistem
    ecuatie: [f.ecuatie ?? []].flat()[0],
    // src/vederi.ts si src/invarianti.ts le citesc din `fisa`
    vederi: undefined,
    invariant: undefined,
    geometrie: f.scene,
  }
}

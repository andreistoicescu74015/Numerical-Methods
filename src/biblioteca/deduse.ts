// Ce se deduce dintr-o fisa: campurile lui `Algoritm` pe care le citesc interfata si testele, partea
// "Sursa", ipotezele incalcate de o valoare. Nu importa interpretorul.
import type { DefNatura, Valoare } from '../naturi/_comun'
import { textSursa, type Sursa } from '../surse'
import type { Algoritm } from './tipuri'
import type { Fisa, Intrare, Ipoteza, Text, Valori } from './fisa'

// ---------------------------------------------------------------- sursele

// Toate locurile numite de o fisa, pentru cautare si pentru testul titlurilor.
export const surseFisa = (f: Fisa): Sursa[] => [
  ...f.surse,
  ...f.fataDeSursa.flatMap((d) => d.greseala ?? []),
  ...f.intrari.flatMap((i) => (i.ipoteze ?? []).flatMap((h) => h.sursa ?? [])),
  ...f.exemple.flatMap((e) => e.sursa ?? []),
  ...(f.invariant ? [f.invariant.sursa] : []),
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

// Randurile partii "Sursa": de unde este fiecare lucru. Dupa ele vin deosebirile.
export const randuriSursa = (f: Fisa): Text[] => [
  ...f.surse.map((s) => rand(s.pentru ?? ETICHETE[s.ce], textSursa(s))),
  ...(f.surse.some((s) => s.ce === 'cost') ? [] : [rand(ETICHETE.cost, { ro: 'numărat pe pseudocod', en: 'counted on the pseudocode' })]),
  rand({ ro: 'Exemplul', en: 'Example' }, f.exemple[0].sursa ? textSursa(f.exemple[0].sursa) : { ro: 'ales pentru aplicație', en: 'chosen for the application' }),
]

// ---------------------------------------------------------------- naturile si ipotezele

export type Naturi = (id: string) => DefNatura | undefined

// enuntul unei ipoteze, al naturii ei cand are una
export function enunt(h: Ipoteza, naturi: Naturi): Text {
  if (h.text) return h.text
  const d = naturi(h.natura!)
  const t = d?.enunt ?? d?.meniu?.titlu
  if (!t) throw new Error(`natura "${h.natura}" nu are enunt`)
  return t
}

// Ipotezele cerute pe care valorile nu le respecta, cu numele intrarii. O matrice care nu este patrata,
// cand natura o cere patrata, o incalca.
export function incalcate(f: Fisa, valori: Valori, naturi: Naturi): { intrare: string; ipoteza: Ipoteza }[] {
  const verifica = (i: Intrare, h: Ipoteza): boolean => {
    const d = h.natura ? naturi(h.natura) : undefined
    if (!d?.incalca) return false
    const v = valori[i.nume]
    const latimi = i.latimi?.map((x) => (typeof x === 'number' ? x : (valori[x] as number))) as [number, number] | undefined
    if (d.patrata && Array.isArray(v) && Array.isArray(v[0]) && v.length !== v[0].length) return true
    return (d.incalca as (v: Valoare, l: unknown) => unknown)(v, { cu: [i.cu ?? []].flat().map((n) => valori[n]), latimi }) !== null
  }
  return f.intrari.flatMap((i) => (i.ipoteze ?? []).filter((h) => !h.suficienta && verifica(i, h)).map((ipoteza) => ({ intrare: i.nume, ipoteza })))
}

// ---------------------------------------------------------------- campurile lui Algoritm

// Relatiile sub care algoritmul sta in catalog langa celalalt.
const SUB_CELALALT = new Set(['structura', 'caz', 'ordine', 'scriere'])

const lipite = (...bucati: Text[]): Text => ({ ro: bucati.map((b) => b.ro).join(' '), en: bucati.map((b) => b.en).join(' ') })

// Fisa in forma pe care o citesc interfata si testele. `inapoi`: id-urile algoritmilor care
// vorbesc despre acesta in `legaturi`, adunate dupa ce s-au incarcat toate fisele.
export function dinFisa(f: Fisa, naturi: Naturi, inapoi: string[] = []): Algoritm {
  const [pornire, ...altele] = f.exemple
  const baza = f.legaturi.find((l) => l.fel === 'structura' && typeof l.intrari !== 'function')
  const cuCost = f.fel === 'direct' ? f.legaturi.find((l) => l.castig && SUB_CELALALT.has(l.fel)) : undefined
  const intrari = f.intrari.map((i): Algoritm['intrari'][number] => {
    const cerute = (i.ipoteze ?? []).filter((h) => !h.suficienta)
    const enunturi = cerute.map((h) => enunt(h, naturi))
    const naturiCerute = cerute.flatMap((h) => h.natura ?? [])
    // conditiile suficiente de convergenta, in cele doua forme pe care le stie interfata
    const suficiente = (i.ipoteze ?? []).flatMap((h) => (h.suficienta && h.natura ? [h.natura] : []))
    return {
      nume: i.nume,
      tip: i.tip,
      exemplu: pornire.valori[i.nume],
      descriere: { ro: [i.descriere, ...enunturi].map((t) => t.ro).join(', '), en: [i.descriere, ...enunturi].map((t) => t.en).join(', ') },
      natura: naturiCerute[0],
      naturi: naturiCerute.length > 1 ? naturiCerute : undefined,
      garantie: !suficiente.includes('dominanta') ? undefined : suficiente.includes('spd') ? 'dominantaSauSpd' : 'dominanta',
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
    curs: lipite(...randuriSursa(f), ...f.fataDeSursa.map((d) => d.text)),
    notiuni: [...new Set([...f.notiuni, ...f.etape.flatMap((e) => e.notiuni ?? [])])],
    intrari,
    cifre: pornire.cifre,
    contraexemple: altele.map((e) => ({ titlu: e.titlu, explicatie: e.explicatie, valori: e.valori, final: e.final === 'altRezultat' ? 'gata' : e.final })),
    varianta: baza && { baza: baza.cu, numeInBaza: baza.intrari as Record<string, string> | undefined, schimbare: baza.schimbare, castig: baza.castig },
    perechi: [...new Set([...f.legaturi.map((l) => l.cu), ...inapoi])],
    perecheCost: cuCost && { cu: cuCost.cu, nota: cuCost.castig! },
    // interfata stie un singur sistem
    ecuatie: [f.ecuatie ?? []].flat()[0],
    // src/vederi.ts si src/invarianti.ts le citesc din `fisa`
    vederi: undefined,
    invariant: undefined,
    geometrie: f.scene,
  }
}

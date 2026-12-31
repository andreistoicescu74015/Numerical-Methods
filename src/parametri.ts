// Un nume scris în locul unui număr într-o intrare, "1 α α", este un parametru. `cuValori` îl înlocuiește înainte ca
// restul aplicației să îl vadă, deci naturile, proprietățile și rularea lucrează numai cu numere. `baleiaj` rulează
// algoritmul pentru fiecare valoare dintr-un interval și spune cum s-a încheiat fiecare rulare.
import type { Algoritm } from './biblioteca/tipuri'
import { nrIteratii } from './comparatie'
import { blocaj, intrariDinDefinitii, type Definitie } from './intrari'
import { granite } from './moment'
import type { Program } from './motor/ast'
import { urma, type Intrari, type Rezultat } from './motor/interpretor'
import { parseaza } from './motor/parser'
import { PRAG, verifica } from './motor/verificare'

export interface Parametru {
  nume: string
  // intervalul pe care se încearcă valori
  de: number
  la: number
  // valoarea folosită la rularea din scenă
  acum: number
}

// cu ce începe un parametru abia scris
export const parametruNou = (nume: string): Parametru => ({ nume, de: -1, la: 1, acum: 0.5 })

// Un nume este o literă urmată de litere și cifre (α, a1, α₁), cu un semn în față dacă este nevoie, între două
// despărțitoare ale unei intrări. Un exponent nu este o cifră: "α²" nu este un nume, ca și "2α", "1-α" și "α^2".
const NUME = /(?<![^\s,;[\]])([+-]?)(\p{L}[\p{L}\p{Nd}₀-₉]*)(?![^\s,;[\]])/gu
// acestea nu sunt nume de parametri, ci numere care nu se pot folosi: intrarea le refuză cu mesajul ei
const NU_SUNT_NUME = /^(infinity|inf|nan)$/i

const numeIntrari = (definitii: Definitie[]): Set<string> => new Set(definitii.map((d) => d.nume.trim()))

// Numele scrise în locul unui număr, fiecare o dată, în ordinea apariției. Numele unei intrări nu este un parametru:
// pe aceeași pagină ar însemna două lucruri.
export function parametriDin(definitii: Definitie[]): string[] {
  const intrari = numeIntrari(definitii)
  return [...new Set(definitii.flatMap((d) => [...d.text.matchAll(NUME)].map((m) => m[2])))].filter((nume) => !NU_SUNT_NUME.test(nume) && !intrari.has(nume))
}

export interface Refuzat {
  // cum este scris, și în ce intrare
  scris: string
  intrare: string
  // 'intrare': este numele unei intrări; 'nume': nu este nici număr, nici nume
  fel: 'intrare' | 'nume'
}

// Ce este scris cu litere sau cu exponenți într-o intrare și nu se poate citi nici ca număr, nici ca parametru.
export function refuzate(definitii: Definitie[]): Refuzat[] {
  const intrari = numeIntrari(definitii)
  const parametri = new Set(parametriDin(definitii))
  return definitii.flatMap((d) =>
    [...new Set(d.text.match(/[^\s,;[\]]+/g))].flatMap((scris): Refuzat[] => {
      const nume = scris.replace(/^[+-]/, '')
      if (!/[\p{L}\p{No}]/u.test(scris) || !Number.isNaN(Number(scris)) || NU_SUNT_NUME.test(nume) || parametri.has(nume)) return []
      return [{ scris, intrare: d.nume.trim(), fel: intrari.has(nume) ? 'intrare' : 'nume' }]
    }),
  )
}

// Definițiile cu numere în locul numelor. Un nume fără valoare rămâne scris, iar intrarea îl refuză ca pe orice text
// care nu este un număr.
export function cuValori(definitii: Definitie[], valori: Record<string, number>): Definitie[] {
  return definitii.map((d) => ({
    ...d,
    text: d.text.replace(NUME, (scris: string, semn: string, nume: string, loc: number) => {
      if (!Object.hasOwn(valori, nume)) return scris
      const numar = String(semn === '-' ? -valori[nume] : valori[nume])
      // lângă o virgulă numărul primește spații: altfel "1,α" cu α = 0.5 s-ar citi ca o zecimală, 1.0.5
      return `${d.text[loc - 1] === ',' ? ' ' : ''}${numar}${d.text[loc + scris.length] === ',' ? ' ' : ''}`
    }),
  }))
}

// cel mult atâtea intervale între două valori vecine
const INTERVALE = 150

// Valorile încercate de la `de` la `la`: din 1, 2 sau 5 ori o putere a lui 10, cel mai mic pas care nu trece de 150 de
// intervale. Când `de` este un multiplu al pasului, zero și valorile rotunde se încearcă exact, iar la multe matrice
// tocmai acolo se oprește algoritmul. Fără `de` < `la` nu este nicio valoare.
export function valoriDeIncercat(de: number, la: number): number[] {
  const minim = (la - de) / INTERVALE
  const putere = 10 ** Math.floor(Math.log10(minim))
  const pas = [1, 2, 5, 10].map((x) => x * putere).find((x) => x >= minim * (1 - 1e-9))!
  // fără rotunjire, -0.7 + 35 · 0.02 dă 10⁻¹⁶, nu 0
  const zecimale = Math.min(100, Math.max(0, 12 - Math.floor(Math.log10(la - de))))
  return Array.from({ length: Math.floor((la - de) / pas + 1e-9) + 1 }, (_, k) => Number(Math.min(la, de + k * pas).toFixed(zecimale)))
}

export interface PunctBaleiaj {
  // locul în `valoriDeIncercat` și valoarea parametrului
  k: number
  valoare: number
  // 'nuPorneste': intrarea nu este un număr, are altă formă sau pseudocodul are o greșeală
  final: Rezultat['final'] | 'nuPorneste'
  // trecerile prin bucla "cât timp"; 0 la un algoritm fără ea
  iteratii: number
  // La un algoritm fără "cât timp", pasul buclei principale în care s-a oprit, de la 1; lipsește când s-a oprit
  // în afara ei.
  pas?: number
  flopi: number
  // cel mai mare raport reziduu / prag; null când rularea nu a ajuns la capăt sau nu este ce verifica
  reziduu: number | null
}

export interface Baleiaj {
  // algoritmul din bibliotecă, când pseudocodul este al lui; altfel null, iar rezultatul nu se verifică
  alg: Algoritm | null
  sursa: string
  definitii: Definitie[]
  parametri: Parametru[]
  // numele parametrului mutat; ceilalți rămân la `acum`
  dupa: string
  // cifrele semnificative ale aritmeticii; 0 pentru dublă precizie
  cifre: number
}

function raportReziduu(alg: Algoritm, intrari: Intrari, rez: Rezultat, cifre: number): number | null {
  const rapoarte = verifica(alg, intrari, rez.stare, rez.scalari, cifre || undefined).flatMap((r) => {
    if (r.fel !== 'reziduu') return []
    const prag = r.prag ?? PRAG
    return r.valoare <= prag ? (prag > 0 ? r.valoare / prag : 0) : r.valoare > prag ? r.valoare / prag : Infinity
  })
  return rapoarte.length ? Math.max(...rapoarte) : null
}

function incearca(b: Baleiaj, program: Program | null, k: number, valoare: number): PunctBaleiaj {
  const nuPorneste: PunctBaleiaj = { k, valoare, final: 'nuPorneste', iteratii: 0, flopi: 0, reziduu: null }
  const valori = Object.fromEntries(b.parametri.map((p) => [p.nume, p.nume === b.dupa ? valoare : p.acum]))
  const definitii = cuValori(b.definitii, valori)
  if (!program || (b.alg && blocaj(definitii, b.alg.intrari))) return nuPorneste
  let intrari: Intrari
  try {
    intrari = intrariDinDefinitii(definitii)
  } catch {
    return nuPorneste
  }
  const rez = urma(program, intrari, { cifre: b.cifre || undefined })
  const iteratii = nrIteratii(rez)
  const oprita = rez.final === 'gata' || iteratii > 0 ? undefined : granite(program, rez, b.alg?.fisa?.bucla).at(-1)
  return {
    k,
    valoare,
    final: rez.final,
    iteratii,
    ...(oprita && !oprita.final ? { pas: oprita.completi + 1 } : {}),
    flopi: rez.flopi,
    reziduu: rez.final === 'gata' && b.alg ? raportReziduu(b.alg, intrari, rez, b.cifre) : null,
  }
}

// Câte o rulare la fiecare next(), întâi rar, apoi des, ca imaginea întreagă să se vadă repede; cine o cheamă se
// poate opri oricând.
export function* baleiaj(b: Baleiaj): Generator<PunctBaleiaj> {
  const { de, la } = b.parametri.find((p) => p.nume === b.dupa)!
  const valori = valoriDeIncercat(de, la)
  let program: Program | null
  try {
    program = parseaza(b.sursa)
  } catch {
    program = null
  }
  const rar = 2 ** Math.ceil(Math.log2(valori.length))
  for (let din = rar; din >= 1; din /= 2) {
    for (let k = 0; k < valori.length; k += din) if (din === rar || k % (2 * din) !== 0) yield incearca(b, program, k, valori[k])
  }
}

export type FelPunct = 'merge' | 'altRezultat' | 'seOpreste' | 'nuPorneste'

// 'altRezultat': ajunge la capăt, dar un reziduu este peste pragul lui
export const felPunct = (p: PunctBaleiaj): FelPunct => (p.final === 'nuPorneste' ? 'nuPorneste' : p.final !== 'gata' ? 'seOpreste' : p.reziduu !== null && !(p.reziduu <= 1) ? 'altRezultat' : 'merge')

// Intervalele de valori vecine pentru care algoritmul merge, cu capetele lor, în ordine.
export function intervale(puncte: PunctBaleiaj[]): [number, number][] {
  const rez: [number, number][] = []
  let dinainte = -2
  for (const p of [...puncte].sort((a, b) => a.k - b.k)) {
    if (felPunct(p) !== 'merge') continue
    if (p.k === dinainte + 1) rez.at(-1)![1] = p.valoare
    else rez.push([p.valoare, p.valoare])
    dinainte = p.k
  }
  return rez
}

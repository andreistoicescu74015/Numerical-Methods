// Un nume scris în locul unui număr într-o intrare, "1 α α", este un parametru. `cuValori` îl înlocuiește înainte ca
// restul aplicației să îl vadă, deci naturile, proprietățile și rularea lucrează numai cu numere. `baleiaj` rulează
// algoritmul pentru fiecare valoare dintr-un interval și spune cum s-a încheiat fiecare rulare.
import type { Algoritm } from './biblioteca/tipuri'
import { nrIteratii } from './comparatie'
import { EroareIntrare, blocaj, intrariDinDefinitii, type Definitie } from './intrari'
import { buclaPrincipala, granite } from './moment'
import type { Program } from './motor/ast'
import { urma, type Rezultat } from './motor/interpretor'
import { parseaza } from './motor/parser'
import { PRAG, verifica, type Verificare } from './motor/verificare'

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
// tocmai acolo se oprește algoritmul. Nu este nicio valoare fără `de` < `la`, nici când distanța dintre ele iese din
// dubla precizie sau este prea mică pentru valori diferite.
export function valoriDeIncercat(de: number, la: number): number[] {
  const minim = (la - de) / INTERVALE
  const putere = 10 ** Math.floor(Math.log10(minim))
  const pas = [1, 2, 5, 10].map((x) => x * putere).find((x) => x >= minim * (1 - 1e-9))!
  // fără rotunjire, -0.7 + 35 · 0.02 dă 10⁻¹⁶, nu 0
  const zecimale = Math.min(100, Math.max(0, 12 - Math.floor(Math.log10(la - de))))
  const valori = Array.from({ length: Math.floor((la - de) / pas + 1e-9) + 1 }, (_, k) => Number(Math.min(la, de + k * pas).toFixed(zecimale)))
  return new Set(valori).size === valori.length ? valori : []
}

// limita de pași cu care rulează și pagina: o urmă mai lungă nu se poate parcurge
export const PASI_MAXIM = 20000

export interface PunctBaleiaj {
  // locul în `valoriDeIncercat` și valoarea parametrului
  k: number
  valoare: number
  // 'nuPorneste': intrarea nu este un număr, are altă formă sau pseudocodul are o greșeală. 'limita': a oprit-o
  // aplicația, la PASI_MAXIM pași, nu algoritmul
  final: Rezultat['final'] | 'nuPorneste' | 'limita'
  // trecerile prin bucla "cât timp"; 0 la un algoritm fără ea
  iteratii: number
  // La un algoritm fără "cât timp", unde s-a oprit bucla principală: k = 3. Lipsește când s-a oprit în afara ei.
  oprit?: { variabila: string; valoare: number }
  flopi: number
  // cel mai mare raport reziduu / prag; null când rularea nu a ajuns la capăt sau nu este ce verifica
  reziduu: number | null
  // Eroarea față de răspunsul de referință, când algoritmul are una; NaN: nu există un singur răspuns, pentru că
  // matricea este singulară.
  eroare?: number
  // Sistemul are o infinitate de soluții, iar algoritmul promite doar una dintre ele: cere un sistem compatibil, nu o
  // matrice nesingulară.
  oSolutie?: true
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

// Cel mai mare raport reziduu / prag și cea mai mare eroare dintre rândurile de verificare.
function dinVerificare(alg: Algoritm, randuri: Verificare[]): Pick<PunctBaleiaj, 'reziduu' | 'eroare' | 'oSolutie'> {
  const rapoarte = randuri.flatMap((r) => {
    if (r.fel !== 'reziduu') return []
    const prag = r.prag ?? PRAG
    return prag > 0 ? r.valoare / prag : r.valoare <= prag ? 0 : Infinity
  })
  const erori = randuri.flatMap((r) => (r.fel === 'eroare' ? [r.valoare] : []))
  const cereCompatibil = alg.intrari.some((i) => i.natura === 'compatibil' || i.naturi?.includes('compatibil'))
  return {
    reziduu: rapoarte.length ? Math.max(...rapoarte) : null,
    ...(erori.length ? { eroare: Math.max(...erori) } : {}),
    ...(cereCompatibil && randuri.some((r) => r.solutii === 'multe') ? { oSolutie: true } : {}),
  }
}

function incearca(b: Baleiaj, program: Program | null, k: number, valoare: number): PunctBaleiaj {
  const nuPorneste: PunctBaleiaj = { k, valoare, final: 'nuPorneste', iteratii: 0, flopi: 0, reziduu: null }
  const valori = Object.fromEntries(b.parametri.map((p) => [p.nume, p.nume === b.dupa ? valoare : p.acum]))
  const definitii = cuValori(b.definitii, valori)
  if (!program || (b.alg && blocaj(definitii, b.alg.intrari))) return nuPorneste
  try {
    const intrari = intrariDinDefinitii(definitii)
    const rez = urma(program, intrari, { cifre: b.cifre || undefined, maxPasi: PASI_MAXIM })
    const iteratii = nrIteratii(rez)
    // la limită, urma are toți pașii și încă unul, cu mesajul
    const final = rez.final === 'eroare' && rez.pasi.length > PASI_MAXIM ? 'limita' : rez.final
    const bucla = buclaPrincipala(program, b.alg?.fisa?.bucla)
    const oprita = final === 'gata' || iteratii > 0 ? undefined : granite(program, rez, b.alg?.fisa?.bucla).at(-1)
    return {
      k,
      valoare,
      final,
      iteratii,
      ...(oprita && !oprita.final && bucla?.tip === 'pentru' ? { oprit: { variabila: bucla.var, valoare: rez.pasi[oprita.pas].scalari[bucla.var] } } : {}),
      flopi: rez.flopi,
      ...(final === 'gata' && b.alg ? dinVerificare(b.alg, verifica(b.alg, intrari, rez.stare, rez.scalari, b.cifre || undefined)) : { reziduu: null }),
    }
  } catch (e) {
    if (e instanceof EroareIntrare) return nuPorneste
    throw e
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

// Cum s-a încheiat o rulare. 'merge': ajunge la capăt, reziduurile sunt sub prag, iar eroarea este sub EROARE_MARE.
// 'oSolutie': la fel, dar pe un sistem cu o infinitate de soluții, din care algoritmul dă una. 'faraEroare':
// reziduurile sunt sub prag, dar eroarea nu se măsoară, deci nu se spune că merge. 'neverificat': ajunge la capăt, iar
// un pseudocod propriu nu are ce verifica.
export type FelPunct = 'merge' | 'oSolutie' | 'faraEroare' | 'neverificat' | 'eroareMare' | 'singulara' | 'altRezultat' | 'seOpreste' | 'limita' | 'nuPorneste'

// De la o zecime, nici prima cifră a rezultatului nu mai este sigură. Pragul este o alegere a aplicației, nu vine din
// curs, iar banda o spune.
export const EROARE_MARE = 0.1

export function felPunct({ final, reziduu, eroare, oSolutie }: PunctBaleiaj): FelPunct {
  if (final === 'nuPorneste' || final === 'limita') return final
  if (final !== 'gata') return 'seOpreste'
  const subPrag = reziduu === null || reziduu <= 1
  if (Number.isNaN(eroare)) return oSolutie && subPrag ? 'oSolutie' : 'singulara'
  if (!subPrag) return 'altRezultat'
  if (eroare === undefined) return reziduu === null ? 'neverificat' : 'faraEroare'
  return eroare >= EROARE_MARE ? 'eroareMare' : 'merge'
}

// Intervalele de valori vecine pentru care rularea s-a încheiat la fel, cu capetele lor, în ordine.
export function intervale(puncte: PunctBaleiaj[], fel: FelPunct): [number, number][] {
  const rez: [number, number][] = []
  let dinainte = -2
  for (const p of [...puncte].sort((a, b) => a.k - b.k)) {
    if (felPunct(p) !== fel) continue
    if (p.k === dinainte + 1) rez.at(-1)![1] = p.valoare
    else rez.push([p.valoare, p.valoare])
    dinainte = p.k
  }
  return rez
}

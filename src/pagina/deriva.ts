// Ce se calculează dintr-o rulare și un pas al ei, pentru toate zonele paginii: funcții pure, fără React.
import { marimiDin, zerouriStiute, type Algoritm } from '../biblioteca'
import type { Moment } from '../biblioteca/fisa'
import { nrIteratii } from '../comparatie'
import type { Marcaj } from '../componente/Comenzi'
import { fmtCelula } from '../componente/Grila'
import type { Etapa } from '../componente/Operatii'
import { ecuatia, linieEcuatie, type Ecuatie } from '../ecuatie'
import { latimiColoane, latimiTablou, marginiOpriri, type Margini } from '../margini'
import { moment } from '../moment'
import type { Instr, Program } from '../motor/ast'
import { evaluari, operatiiPeLinii, variabilePeLinie, type Evaluare } from '../motor/analiza'
import { stareLa, urma, type Pas, type Rezultat } from '../motor/interpretor'
import type { Limba } from '../motor/mesaje'
import { parseaza } from '../motor/parser'
import type { Matrice, Tablou, Vector } from '../motor/valori'
import { verifica, type Verificare } from '../motor/verificare'
import { opriri, oprireaLa, type Opriri } from '../niveluri'
import { OPERATII } from '../operatii'
import { baza } from '../relatii'
import { vederi } from '../vederi'
import { eSursa, type RulareCurenta } from './problema'

// peste atâția pași, cursorul pe urmă păstrează doar crestăturile mari
const PASI_CU_SCRIERI = 220

// pozițiile "i:j" pe tablou; un vector are j = 1
export type Pozitii = Map<string, Set<string>>

// Ce nu depinde de pas.
interface DinRulare {
  // Pseudocodul rulat este cel din bibliotecă, nu unul editat: doar atunci sunt valabile etapele, zerourile,
  // sistemul și desenele algoritmului.
  dinBiblioteca: boolean
  // evaluările condiției primei bucle "cât timp": mărimea testată la fiecare iterație
  iteratii: Evaluare[]
  // crestăturile de pe urmă
  marcaje: Marcaj[]
  // Cel mai lung text din fiecare coloană a fiecărui tablou, pe toată urma. Intră și necunoscuta sistemului pe care o
  // rulare oprită nu a mai creat-o: grilele o arată goală, deci ține și ea loc.
  latimi: Map<string, number[]>
  // opririle parcursului, la fiecare nivel
  opriri: Opriri
  // sistemul algoritmului, când se vede pe grile măcar de la un pas încolo; `sistem` este cel de la pasul curent
  sistemulRularii: Derivate['sistem']
  // pozițiile care sunt zero știut dinainte, pentru o matrice bandă
  zerouri: Pozitii | null
  // variabilele de pe fiecare linie a pseudocodului
  variabile: Map<number, string[]>
  verificari: Verificare[]
}

export interface Derivate extends DinRulare {
  stare: Record<string, Tablou>
  pas: Pas | undefined
  // intrările întâi, în ordinea definită, apoi tablourile create de algoritm
  tablouri: (readonly [string, Tablou])[]
  // celulele care nu se mai schimbă, cele cu o valoare păstrată (μ, u) și, dintre ele, cele scrise cu
  // litera u, componentele vectorilor Householder
  gata: Pozitii
  pastrate: Pozitii
  householder: Pozitii
  // celulele tablourilor declarate cu "fie" care nu au primit încă o valoare; în tablou au 0
  necalculate: Pozitii
  // numele indicilor pe marginile fiecărui tablou al rulării
  margini: Map<string, Margini>
  // sistemul A x = b al algoritmului, cât timp matricea și termenul liber sunt între tablouri: grilele lor
  // stau așezate ca ecuație
  sistem: NonNullable<Algoritm['ecuatie']> | null
  // linia sistemului la care lucrează pasul, cu ecuația ei scrisă cu numerele curente
  ecuatie: { linie: number; curenta: Ecuatie } | null
  // ce primesc funcțiile fișei la pasul acesta; null la pseudocodul propriu
  moment: Moment | null
}

// pasul schimbă ceva în grile
export const cuScriere = (p: Pas) => p.fel === 'atrib' || p.fel === 'schimb' || p.fel === 'fie' || p.fel === 'apel' || p.fel === 'final'

// Crestăturile de pe urmă: iterațiile sau pașii k ai buclei exterioare, scrierile, oprirea.
export function crestaturi(rez: Rezultat, cuIteratii: boolean): Marcaj[] {
  const m: Marcaj[] = []
  const antete = rez.pasi.filter((p) => p.fel === 'antet')
  const exterioara = antete.length ? Math.min(...antete.map((p) => p.linie)) : -1
  const scurt = rez.pasi.length > PASI_CU_SCRIERI
  rez.pasi.forEach((p, idx) => {
    if (cuIteratii ? !!p.iteratie : p.fel === 'antet' && p.linie === exterioara) m.push({ k: idx, fel: 'mare' })
    else if (!scurt && cuScriere(p) && p.fel !== 'final') m.push({ k: idx, fel: 'mic' })
  })
  if (rez.final !== 'gata') m.push({ k: rez.pasi.length - 1, fel: 'capat' })
  return m
}

interface UltimaScriere {
  idx: number
  mult: boolean
  litera?: string
}

// Pasul de la care fiecare celulă nu se mai schimbă, pe celula "nume:i:j".
function incheieri(rez: Rezultat): { scrieri: Map<string, UltimaScriere>; citiri: Map<string, number> } {
  // ultimul pas care scrie celula: la el celula este "scris", după el "gata" sau "mult"
  const scrieri = new Map<string, UltimaScriere>()
  rez.pasi.forEach((p, idx) => {
    for (const c of p.celule) if (c.rol === 'scris') scrieri.set(`${c.nume}:${c.i}:${c.j ?? 1}`, { idx, mult: !!c.mult, litera: c.litera })
  })
  // O celulă citită, dar niciodată scrisă, într-un tablou pe care programul îl modifică pe loc: valoarea ei
  // de intrare rămâne în rezultat (prima linie a lui U la G, b_1 la S_G), deci este "gata" după prima
  // citire. Tablourile doar citite (L la LTRIS, A la Jacobi) rămân neatinse.
  const modificate = new Set<string>()
  const inlocuite = new Set<string>()
  for (const p of rez.pasi) {
    for (const c of p.celule) if (c.rol === 'scris') modificate.add(c.nume)
    // un apel care scrie peste intrarea lui, A ← G(A), înlocuiește tabloul doar când îi scrie toate celulele
    for (const [nume, n] of Object.entries(p.noi ?? {})) if (n.vechi && p.celule.filter((c) => c.rol === 'scris' && c.nume === nume).length === n.nou.d.length) inlocuite.add(nume)
  }
  const citiri = new Map<string, number>()
  rez.pasi.forEach((p, idx) => {
    for (const c of p.celule) {
      const cheie = `${c.nume}:${c.i}:${c.j ?? 1}`
      if (c.rol !== 'scris' && modificate.has(c.nume) && !inlocuite.has(c.nume) && !scrieri.has(cheie) && !citiri.has(cheie)) citiri.set(cheie, idx)
    }
  })
  return { scrieri, citiri }
}

type Incheieri = ReturnType<typeof incheieri>

// adaugă celula "nume:i:j" între cele ale tabloului ei
function adauga(tinta: Pozitii, cheie: string) {
  const [nume, i, j] = cheie.split(':')
  if (!tinta.has(nume)) tinta.set(nume, new Set())
  tinta.get(nume)!.add(`${i}:${j}`)
}

// Celulele terminate înaintea pasului k.
function terminate(rez: Rezultat, { scrieri, citiri }: Incheieri, k: number): Pick<Derivate, 'gata' | 'pastrate' | 'householder'> {
  const gata: Pozitii = new Map()
  const pastrate: Pozitii = new Map()
  const householder: Pozitii = new Map()
  // "gata" se citește din ce lipsește mai departe din urmă: nicio altă scriere. La o rulare oprită (stop sau
  // eroare) urma este tăiată, deci lipsa nu spune nimic și nicio celulă nu este "gata".
  const intreaga = rez.final === 'gata'
  for (const [cheie, u] of scrieri) {
    if (u.idx >= k) continue
    if (u.mult) adauga(pastrate, cheie)
    else if (intreaga) adauga(gata, cheie)
    if (u.mult && u.litera === 'u') adauga(householder, cheie)
  }
  if (intreaga) for (const [cheie, idx] of citiri) if (idx < k) adauga(gata, cheie)
  return { gata, pastrate, householder }
}

// liniile care își citesc ținta, ca o sumă adunată termen cu termen: c_ij ← c_ij + a_ik b_kj
const liniiCareAduna = (lista: Instr[]): number[] =>
  lista.flatMap((s) => {
    if (s.tip === 'atrib') return JSON.stringify(s.expr).includes(JSON.stringify(s.tinta)) ? [s.linie] : []
    return liniiCareAduna('corp' in s ? s.corp : s.tip === 'daca' ? [...s.atunci, ...(s.altfel ?? [])] : [])
  })

// Cât așteaptă o celulă "nume:i:j" declarată cu "fie" prima ei valoare: de la pasul `de` până înaintea pasului `pana`. Nu
// așteaptă una citită înainte să fie scrisă: 0 este chiar valoarea ei, de la care pornește suma (c_ij la matmul). Nici una
// pe care nu o scrie niciun pas: rămâne zero (deasupra diagonalei lui L la S_LU). La o rulare oprită nu se știe ce ar fi
// scris pașii următori, deci o celulă fără valoare rămâne una care așteaptă.
function asteptari(program: Program, rez: Rezultat): { cheie: string; de: number; pana: number }[] {
  const incheiate: ReturnType<typeof asteptari> = []
  const deschise = new Map<string, number>()
  const aduna = new Set(liniiCareAduna(program.instr))
  rez.pasi.forEach((p, idx) => {
    for (const c of p.celule) {
      const cheie = `${c.nume}:${c.i}:${c.j ?? 1}`
      const de = deschise.get(cheie)
      if (p.fel === 'fie') deschise.set(cheie, de ?? idx)
      else if (de !== undefined) {
        if (c.rol === 'scris' && !aduna.has(p.linie)) incheiate.push({ cheie, de, pana: idx })
        deschise.delete(cheie)
      }
    }
  })
  return rez.final === 'gata' ? incheiate : [...incheiate, ...[...deschise].map(([cheie, de]) => ({ cheie, de, pana: Infinity }))]
}

// sistemul algoritmului, dacă matricea și termenul liber sunt între tablourile din `stare`
const sistemulDin = ({ ecuatie: e }: Algoritm, stare: Record<string, Tablou>): Derivate['sistem'] => (e && stare[e.A]?.tip === 'matrice' && stare[e.b]?.tip === 'vector' ? e : null)

function dinRulare(r: RulareCurenta, alg: Algoritm | null): DinRulare & { incheieri: Incheieri; asteptarile: ReturnType<typeof asteptari>; marginile: Map<string, Margini>[] } {
  const { rez, program, intrari } = r
  const dinBiblioteca = !!alg && eSursa(alg, r.din.sursa)
  const iteratii = evaluari(rez.pasi)
  const o = opriri(program, rez, dinBiblioteca ? alg.etape : null)
  const sistemulRularii = dinBiblioteca ? sistemulDin(alg, rez.stare) : null
  const latimi = latimiColoane(rez)
  if (sistemulRularii && !latimi.has(sistemulRularii.x)) latimi.set(sistemulRularii.x, [1])
  // o metodă iterativă oprită de maxiter are și ea o stare de verificat: reziduul de la oprire
  const deVerificat = !!alg && (rez.final === 'gata' || (rez.final === 'stop' && alg.fel === 'iterativ'))
  return {
    dinBiblioteca,
    iteratii,
    marcaje: crestaturi(rez, iteratii.length > 0),
    latimi,
    opriri: o,
    sistemulRularii,
    marginile: marginiOpriri(program, rez, o, 'element'),
    zerouri: dinBiblioteca ? zerouriStiute(alg, intrari) : null,
    variabile: variabilePeLinie(program),
    verificari: deVerificat ? verifica(alg, intrari, rez.stare, rez.scalari, r.din.cifre || undefined) : [],
    incheieri: incheieri(rez),
    asteptarile: asteptari(program, rez),
  }
}

// partea fără pas se calculează o singură dată pe rulare
const CALCULATE = new WeakMap<RulareCurenta, { alg: Algoritm | null; date: ReturnType<typeof dinRulare> }>()

export function deriva(r: RulareCurenta, alg: Algoritm | null, k: number): Derivate {
  let calculate = CALCULATE.get(r)
  if (!calculate || calculate.alg !== alg) {
    calculate = { alg, date: dinRulare(r, alg) }
    CALCULATE.set(r, calculate)
  }
  const { incheieri: capete, asteptarile, marginile, ...date } = calculate.date
  const { rez, program, intrari } = r
  const pas: Pas | undefined = rez.pasi[k]
  const stare = stareLa(rez, k)

  const ordine = (n: string) => {
    const i = r.din.definitii.findIndex((d) => d.nume === n)
    return i < 0 ? 100 : i
  }
  const tablouri = Object.keys(stare)
    .sort((a, b) => ordine(a) - ordine(b) || a.localeCompare(b))
    .map((n) => [n, stare[n]] as const)

  const sistem = date.dinBiblioteca ? sistemulDin(alg!, stare) : null
  let ecuatie: Derivate['ecuatie'] = null
  if (sistem) {
    const A = stare[sistem.A] as Matrice
    const b = stare[sistem.b] as Vector
    // necunoscuta poate să nu existe încă (S_G o creează cu x ← b)
    const x = stare[sistem.x]
    // pasul final nu are linie de cod, deci nici ecuație marcată, ca editorul și lista etapelor
    const linie = linieEcuatie(alg!, pas, date.variabile.get(pas?.linie ?? 0) ?? [])
    if (linie !== null && linie <= A.m && linie <= b.n) ecuatie = { linie, curenta: ecuatia(A, b, x?.tip === 'vector' ? x : null, sistem.x, linie, sistem.triunghi) }
  }

  const necalculate: Pozitii = new Map()
  for (const { cheie, de, pana } of asteptarile) if (de <= k && k < pana) adauga(necalculate, cheie)

  return { ...date, stare, pas, tablouri, ...terminate(rez, capete, k), necalculate, margini: marginile[oprireaLa(date.opriri.element, k)], sistem, ecuatie, moment: alg ? moment(alg.fisa ?? {}, program, rez, intrari, k) : null }
}

// peste atâtea tacte, matricele din formulă se citesc doar la sfârșitul iterațiilor
const TACTE_CITITE = 200

// două matrice cu același nume: cel mai lung text din fiecare coloană, și din cele pe care le are doar una
export const celeMaiLungi = (a: number[], b: number[]): number[] => (a.length < b.length ? celeMaiLungi(b, a) : a.map((l, j) => Math.max(l, b[j] ?? 1)))

// Matricele din formulă care apar pe parcurs, fiecare cu cel mai lung text din fiecare coloană a ei. Se citesc la
// sfârșitul tactelor: la mijlocul unuia o valoare poate fi mai lungă, deci grila își ia și textele de acum.
export function latimiFormula(r: RulareCurenta, alg: Algoritm, o: Opriri): Map<string, number[]> {
  const m = new Map<string, number[]>()
  for (const { pana } of o.tact.length > TACTE_CITITE ? o.iteratie : o.tact)
    if (pana >= 0) for (const v of vederi(alg, r.program, r.rez, r.intrari, pana)) m.set(v.nume, celeMaiLungi(latimiTablou(v.tablou), m.get(v.nume) ?? []))
  return m
}

// Lângă linia curentă stau valorile cu care se calculează, "k = 1, i = 2": scalarul scris apare cu valoarea
// veche. Ordinea este cea din card (a primei atribuiri: bucla exterioară întâi), nu a apariției pe linie.
export function anotareLinie({ pas, variabile }: Pick<Derivate, 'pas' | 'variabile'>): string {
  if (!pas || pas.linie <= 0) return ''
  const inainte = (nume: string): number | undefined => (pas.scalarScris?.nume === nume ? pas.scalarScris.vechi : pas.scalari[nume])
  const ordine = Object.keys(pas.scalari)
  return (variabile.get(pas.linie) ?? [])
    .map((v) => [v, inainte(v)] as const)
    .filter((x): x is readonly [string, number] => x[1] !== undefined)
    .sort((a, b) => ordine.indexOf(a[0]) - ordine.indexOf(b[0]))
    .map(([v, val]) => `${v} = ${fmtCelula(val)}`)
    .join(', ')
}

// Etapele scrise în bibliotecă sunt valabile doar cât timp pseudocodul este cel de acolo; la altul, liniile
// care lucrează între tablouri.
export function etapele(r: RulareCurenta, alg: Algoritm | null, limba: Limba): Etapa[] {
  if (alg && eSursa(alg, r.din.sursa)) return alg.etape.map((e) => ({ de: e.linii[0], la: e.linii[1], tex: e.tex, text: e.text[limba] }))
  return operatiiPeLinii(r.program, r.rez.pasi).map((l) => ({ de: l.linie, la: l.linie, tex: l.tex, text: l.feluri.map((f) => OPERATII[f].nume[limba]).join(', ') }))
}

// Formula de cost a algoritmului, evaluată pentru intrările rulate, lângă flopii numărați.
export const costEstimat = (r: RulareCurenta, alg: Algoritm): number | null =>
  r.rez.final === 'eroare' ? null : alg.estimare(marimiDin(r.intrari, nrIteratii(r.rez), r.rez.scalari))

// Flopii algoritmului pentru matrice oarecare din care este adaptat acesta, pe aceleași intrări; null când
// nu este o adaptare, când din intrările lui nu se pot obține cele ale bazei sau când unul dintre ei nu ajunge
// la sfârșit.
export function costBaza(r: RulareCurenta, alg: Algoritm, limba: Limba): { titlu: string; flopi: number } | null {
  if (r.rez.final !== 'gata') return null
  const b = baza(alg, r.intrari)
  if (!b?.intrari) return null
  const p = b.alg
  try {
    const rez = urma(parseaza(p.sursa), b.intrari, { cifre: r.din.cifre || undefined })
    // "G (eliminare gaussiană)": numele scurt, apoi restul titlului în paranteză
    const scurt = p.nume[limba]
    const rest = p.titlu[limba].startsWith(`${scurt}, `) ? p.titlu[limba].slice(scurt.length + 2) : ''
    return rez.final === 'gata' ? { titlu: rest ? `${scurt} (${rest})` : scurt, flopi: rez.flopi } : null
  } catch {
    return null
  }
}

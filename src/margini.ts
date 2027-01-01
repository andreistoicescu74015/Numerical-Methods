// Ce stă pe marginile unei grile și cât loc cere textul ei: numele indicilor (k pe linia pivotului, i pe
// liniile de sub el, i_k pe linia adusă) și lățimea fiecărei coloane pe toată rularea.
import { fmtCelula } from './componente/Grila'
import { ultimaLinie } from './moment'
import type { Expr, Instr, Program } from './motor/ast'
import { stareLa, type Pas, type Rezultat } from './motor/interpretor'
import type { Tablou } from './motor/valori'
import { stareInitiala, type Nivel, type Opriri } from './niveluri'

// Un indice pe marginea unui tablou: o singură linie sau coloană (de = pana), ori un interval, cu acoladă.
export interface NumeMargine {
  nume: string
  de: number
  pana: number
  // al câtelea șir de nume, de la 0, pornind de lângă numerele liniilor sau ale coloanelor; un nume stă în
  // același șir pe toată rularea, iar două nume care cad pe aceeași linie stau în șiruri diferite
  sir: number
}

export interface Margini {
  linii: NumeMargine[]
  coloane: NumeMargine[]
  // Locul numelor, același la toate opririle, ca grila să nu se mute când ele apar sau dispar. `linii`: câte
  // caractere are cel mai lung nume din fiecare șir; `coloane`: câte șiruri sunt, la fel la toate tablourile,
  // ca primele lor linii să fie la aceeași înălțime.
  loc: { linii: number[]; coloane: number }
}

type Axa = 'linii' | 'coloane'
const AXE: Axa[] = ['linii', 'coloane']

// Un element scris în program, cu numele simplu al fiecărui indice: a_{i_k, j} are ['i_k', 'j']. null: indicele
// nu este un nume (k + 1, 1:n) sau este variabila unei sume ori a unui argmax, care nu ține o valoare după pas.
interface Element {
  tablou: string
  indici: (string | null)[]
}

interface Citit {
  // elementele de pe fiecare linie a pseudocodului
  elemente: Map<number, Element[]>
  // variabilele buclelor "pentru" și numele scrise prin atribuire (i_k)
  alBuclei: Set<string>
  atribuite: Set<string>
  // prima și ultima linie a fiecărei bucle
  bucle: [number, number][]
  // "L, U peste A": l și u sunt nume ale lui A
  peste: Map<string, string>
}

function dinExpr(e: Expr, legate: string[], rez: Element[]): void {
  switch (e.tip) {
    case 'num':
    case 'var':
      return
    case 'elem':
    case 'felie':
      rez.push({
        tablou: e.nume,
        indici: e.idx.map((x) => {
          const nume = x?.tip === 'var' ? x.nume : x?.tip === 'elem' ? x.sursa : null
          return nume !== null && !legate.includes(nume) ? nume : null
        }),
      })
      for (const x of e.idx) for (const y of x?.tip === 'interval' ? [x.de, x.la] : x ? [x] : []) dinExpr(y, legate, rez)
      return
    case 'apel':
      e.args.forEach((x) => dinExpr(x, legate, rez))
      return
    case 'suma':
    case 'extrem':
      dinExpr(e.corp, [...legate, e.var], rez)
      return
    case 'bin':
    case 'cmp':
    case 'logic':
      dinExpr(e.a, legate, rez)
      dinExpr(e.b, legate, rez)
      return
    default:
      dinExpr(e.a, legate, rez)
  }
}

function citeste(program: Program): Citit {
  const rez: Citit = { elemente: new Map(), alBuclei: new Set(), atribuite: new Set(), bucle: [], peste: new Map() }
  const pune = (linie: number, ...expr: Expr[]) => {
    const lista = rez.elemente.get(linie) ?? []
    expr.forEach((e) => dinExpr(e, [], lista))
    rez.elemente.set(linie, lista)
  }
  const instr = (s: Instr): void => {
    if (s.tip === 'atrib') {
      pune(s.linie, s.tinta, s.expr)
      rez.atribuite.add(s.tinta.tip === 'elem' ? s.tinta.sursa : s.tinta.nume)
      if (s.bucla) rez.alBuclei.add(s.bucla.var)
    } else if (s.tip === 'schimb') pune(s.linie, s.a, s.b)
    else if (s.tip === 'apel') pune(s.linie, ...s.args)
    else if (s.tip === 'peste') s.nume.forEach((n) => [n, n.toLowerCase(), n.toUpperCase()].forEach((x) => rez.peste.set(x, s.tinta)))
    else if (s.tip === 'pentru' || s.tip === 'cattimp') {
      if (s.tip === 'pentru') rez.alBuclei.add(s.var)
      else pune(s.linie, s.cond)
      rez.bucle.push([s.linie, ultimaLinie(s)])
      s.corp.forEach(instr)
    } else if (s.tip === 'daca') {
      pune(s.linie, s.cond)
      ;[...s.atunci, ...(s.altfel ?? [])].forEach(instr)
    }
  }
  program.instr.forEach(instr)
  return rez
}

// un program se citește o singură dată, nu la fiecare pas
const CITITE = new WeakMap<Program, Citit>()
function citit(program: Program): Citit {
  if (!CITITE.has(program)) CITITE.set(program, citeste(program))
  return CITITE.get(program)!
}

// Valorile prin care trece un indice pe o axă a unui tablou. `singur`: numele stă doar pe diagonală (a_ii),
// adică în fiecare element numește și linia, și coloana.
interface Valori {
  valori: Set<number>
  singur: boolean
}
type PeAxe = Record<Axa, Map<string, Valori>>
type PeTablouri = Map<string, PeAxe>

const axe = (m: PeTablouri, tablou: string): PeAxe => {
  if (!m.has(tablou)) m.set(tablou, { linii: new Map(), coloane: new Map() })
  return m.get(tablou)!
}

// Adaugă indicii elementelor atinse de un pas. Pe o linie pot fi mai multe instrucțiuni, iar a_ij poate fi al
// lui a sau al lui A: un element se ia doar când una dintre celulele pasului este a lui.
function aduna({ elemente, peste, alBuclei }: Citit, pas: Pas, rez: PeTablouri): void {
  for (const e of elemente.get(pas.linie) ?? []) {
    const indici = e.indici.map((nume) => (nume === null ? undefined : pas.scalari[nume]))
    if (indici.every((v) => v === undefined)) continue
    const alLui = [peste.get(e.tablou) ?? e.tablou, e.tablou.toUpperCase()]
    const celula = pas.celule.find((c) => alLui.includes(c.nume) && (c.j === undefined ? 1 : 2) === indici.length && (indici[0] ?? c.i) === c.i && (indici[1] ?? c.j) === c.j)
    if (!celula) continue
    const pe = axe(rez, celula.nume)
    indici.forEach((v, k) => {
      if (v === undefined) return
      const nume = e.indici[k]!
      const x = pe[AXE[k]].get(nume) ?? { valori: new Set(), singur: true }
      pe[AXE[k]].set(nume, x)
      // un indice ales arată o singură linie, ultima folosită, nu un interval
      if (!alBuclei.has(nume)) x.valori.clear()
      x.valori.add(v)
      if (e.indici[1 - k] !== nume) x.singur = false
    })
  }
}

// {2, 3, 5}: 2-3 și 5
function intervale(valori: Set<number>): [number, number][] {
  const rez: [number, number][] = []
  for (const v of [...valori].sort((a, b) => a - b)) {
    if (rez.at(-1)?.[1] === v - 1) rez.at(-1)![1] = v
    else rez.push([v, v])
  }
  return rez
}

const marime = (t: Tablou, axa: Axa) => (t.tip === 'vector' ? (axa === 'linii' ? t.n : 1) : axa === 'linii' ? t.m : t.n)

type FaraSir = Omit<NumeMargine, 'sir'>

// Numele de pe o axă. Un indice care stă doar pe diagonală și trece prin mai multe valori rămâne numai pe
// linii: o acoladă peste coloane ar arăta că sunt atinse toate, nu câte una pe fiecare linie.
const peAxa = (m: Map<string, Valori>, axa: Axa): FaraSir[] =>
  [...m].flatMap(([nume, x]) => (axa === 'coloane' && x.singur && x.valori.size > 1 ? [] : intervale(x.valori).map(([de, pana]) => ({ nume, de, pana }))))

const seAtind = (a: FaraSir, b: FaraSir) => a.nume !== b.nume && a.de <= b.pana && b.de <= a.pana

// Șirul fiecărui nume de pe o axă, același la toate opririle: cel mai apropiat de celule în care nu cade
// niciodată peste alt nume. Întâi se așază cele cu acoladă, apoi indicii buclelor, la urmă cei aleși.
function siruri(opriri: FaraSir[][], alBuclei: Set<string>): Map<string, number> {
  const ordine = (n: string) => (opriri.some((l) => l.some((x) => x.nume === n && x.pana > x.de)) ? 0 : alBuclei.has(n) ? 1 : 2)
  const nume = [...new Set(opriri.flat().map((x) => x.nume))].sort((a, b) => ordine(a) - ordine(b))
  const rez = new Map<string, number>()
  for (const n of nume) {
    const ocupate = new Set(opriri.flatMap((l) => l.filter((x) => rez.has(x.nume) && l.some((y) => y.nume === n && seAtind(x, y))).map((x) => rez.get(x.nume)!)))
    let sir = 0
    while (ocupate.has(sir)) sir++
    rez.set(n, sir)
  }
  return rez
}

// Din numele fiecărei opriri, marginile ei: șirurile și locul se hotărăsc din toate opririle deodată.
function aseaza(opriri: PeTablouri[], alBuclei: Set<string>, tablouri: string[]): Map<string, Margini>[] {
  const rez: Map<string, Margini>[] = opriri.map(() => new Map())
  for (const t of tablouri) {
    const nume = Object.fromEntries(AXE.map((axa) => [axa, opriri.map((o) => peAxa(o.get(t)?.[axa] ?? new Map(), axa))])) as Record<Axa, FaraSir[][]>
    const sir = { linii: siruri(nume.linii, alBuclei), coloane: siruri(nume.coloane, alBuclei) }
    const linii = Array.from({ length: Math.max(0, ...[...sir.linii.values()].map((s) => s + 1)) }, (_, s) => Math.max(...[...sir.linii].filter(([, x]) => x === s).map(([n]) => n.length)))
    const loc = { linii, coloane: Math.max(0, ...[...sir.coloane.values()].map((s) => s + 1)) }
    const cu = (axa: Axa, k: number) => nume[axa][k].map((x) => ({ ...x, sir: sir[axa].get(x.nume)! })).sort((a, b) => a.sir - b.sir || a.de - b.de)
    rez.forEach((m, k) => m.set(t, { linii: cu('linii', k), coloane: cu('coloane', k), loc }))
  }
  const coloane = Math.max(0, ...[...(rez[0]?.values() ?? [])].map((m) => m.loc.coloane))
  for (const m of rez) for (const [t, x] of m) m.set(t, { ...x, loc: { ...x.loc, coloane } })
  return rez
}

// Numele indicilor de pe linia unui pas, pe marginile fiecărui tablou cu elemente pe ea.
export function marginiLa(program: Program, pas: Pas): Map<string, Margini> {
  const c = citit(program)
  const m: PeTablouri = new Map()
  aduna(c, pas, m)
  return aseaza([m], c.alBuclei, [...m.keys()])[0]
}

// Marginile tuturor tablourilor rulării, la fiecare oprire a unui nivel, în ordinea lui `o[nivel]`.
//
// La un element sunt indicii de pe linia lui. La un tact și la o iterație:
// - un indice de buclă are toate valorile prin care trece oprirea;
// - un indice ales (i_k) rămâne pe margine și la tactele care nu îl mai citesc, cât ține trecerea buclei în
//   care a fost ales;
// - o mărime a tabloului (n, la a_nn) se scrie doar când pe axa ei nu este alt nume.
//
// Un vector primește nume doar când în rulare nu este nicio matrice: altfel linia este arătată pe matrice, iar
// în ecuația A · x = b nu este loc lângă fiecare grilă.
export function marginiOpriri(program: Program, rez: Rezultat, o: Opriri, nivel: Nivel): Map<string, Margini>[] {
  const c = citit(program)
  const matrice = Object.values(rez.stare).some((t) => t.tip === 'matrice')
  const tablouri = Object.keys(rez.stare).filter((t) => !matrice || rez.stare[t].tip === 'matrice')
  // indicii aleși care țin încă, fiecare cu bucla lui
  const alesi = new Map<string, [number, number]>()
  const opriri = o[nivel].map((x) => {
    const m: PeTablouri = new Map()
    for (let k = Math.max(x.de, 0); k <= x.pana; k++) {
      const p = rez.pasi[k]
      aduna(c, p, m)
      for (const [nume, [de, la]] of alesi) if (p.linie <= de || p.linie > la) alesi.delete(nume)
      const nume = p.scalarScris?.nume
      if (nume !== undefined) alesi.set(nume, c.bucle.filter(([de, la]) => de < p.linie && p.linie <= la).at(-1) ?? [-1, Infinity])
    }
    return { m, alesi: nivel === 'element' || x.fel !== 'lucru' ? [] : [...alesi.keys()].map((nume) => [nume, rez.pasi[x.pana].scalari[nume]] as const) }
  })
  if (nivel !== 'element')
    for (const t of tablouri)
      for (const axa of AXE) {
        const folositi = new Set(opriri.flatMap(({ m }) => [...(m.get(t)?.[axa].keys() ?? [])]))
        for (const { m, alesi } of opriri) {
          const aici = axe(m, t)[axa]
          for (const [nume, v] of alesi) if (folositi.has(nume) && !aici.has(nume) && v >= 1 && v <= marime(rez.stare[t], axa)) aici.set(nume, { valori: new Set([v]), singur: false })
          const eMarime = (nume: string) => !c.alBuclei.has(nume) && !c.atribuite.has(nume) && aici.get(nume)!.valori.has(marime(rez.stare[t], axa))
          const marimi = [...aici.keys()].filter(eMarime)
          if (marimi.length < aici.size) marimi.forEach((nume) => aici.delete(nume))
        }
      }
  const nume = opriri.map(({ m }) => new Map([...m].filter(([t]) => tablouri.includes(t))))
  return aseaza(nume, c.alBuclei, Object.keys(rez.stare))
}

// Cel mai lung text din fiecare coloană a unui tablou, cu scrierea aleasă (zecimal sau fracție).
export function latimiTablou(t: Tablou, scrie: (x: number) => string = fmtCelula): number[] {
  const n = t.tip === 'vector' ? 1 : t.n
  const rez = Array.from({ length: n }, () => 1)
  t.d.forEach((v, k) => (rez[k % n] = Math.max(rez[k % n], scrie(v).length)))
  return rez
}

// Același lucru pentru fiecare tablou, pe toată rularea, ca lățimea unei coloane să nu se schimbe de la o
// oprire la alta. Intră și starea dinaintea primului pas, care este prima oprire.
export function latimiColoane(rez: Rezultat, scrie: (x: number) => string = fmtCelula): Map<string, number[]> {
  const m = new Map<string, number[]>()
  // un tablou făcut din nou poate avea mai puține coloane decât înainte: blocul activ W al algoritmului QR se micșorează
  const pune = (nume: string, l: number[]) => {
    const dinainte = m.get(nume) ?? []
    m.set(nume, Array.from({ length: Math.max(l.length, dinainte.length) }, (_, j) => Math.max(l[j] ?? 1, dinainte[j] ?? 1)))
  }
  for (const stare of [stareInitiala(rez), stareLa(rez, 0)]) for (const [nume, t] of Object.entries(stare)) pune(nume, latimiTablou(t, scrie))
  for (const p of rez.pasi) {
    for (const [nume, { nou }] of Object.entries(p.noi ?? {})) pune(nume, latimiTablou(nou, scrie))
    for (const w of p.scrieri) {
      const l = m.get(w.nume)!
      l[(w.j ?? 1) - 1] = Math.max(l[(w.j ?? 1) - 1], scrie(w.nou).length)
    }
  }
  return m
}

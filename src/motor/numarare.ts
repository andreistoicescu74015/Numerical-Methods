// Numărătoarea fără calcul: parcurge pseudocodul ca interpretorul, dar fără valori, doar cu
// formele tablourilor și cu indicii, și adună flopii pe care interpretorul i-ar număra. Așa
// costul se află pentru dimensiuni la care rularea pas cu pas nu mai e posibilă și pentru orice
// pseudocod, nu doar pentru algoritmii cu formulă în bibliotecă. Regulile sunt cele ale
// interpretorului: aritmetica ale cărei rezultat e un întreg cunoscut fără date (indici, contoare,
// dimensiuni) nu e flop, radicalul și comparațiile nu se numără, o sumă pe un interval gol nu
// costă nimic, iar operațiile între tablouri costă după formele lor (A x costă m(2n − 1)).
//
// Ce nu se știe fără valori: condiția unei bucle „cât timp” pe date (corpul se numără de `iter`
// ori), o ramură „dacă” cu condiție pe date (se ia ramura care nu oprește programul; dacă amândouă
// continuă, cea mai scumpă) și poziția dată de argmax (rămâne prima din interval; când ea ajunge
// într-o limită de buclă, numărătoarea o spune). O ramură care încheie programul cu "ieși" se
// ocolește ca una care îl oprește, iar numărătoarea spune că a ales. Când o ramură sau o buclă pe date
// schimbă un contor din condiția unei bucle "cât timp" (m ← m − 1 la o deflație), numărătoarea spune și
// că numărul de treceri al acelei bucle depinde de date.
import type { Expr, Instr, Program, Tinta } from './ast'
import { algoritm } from '../biblioteca'
import type { Intrari } from './interpretor'
import { parseaza } from './parser'

export type FormaIntrare = { tip: 'matrice'; m: number; n: number } | { tip: 'vector'; n: number } | { tip: 'scalar'; v: number }
export type Forme = Record<string, FormaIntrare>

// Formele intrărilor unei rulări: ce ar primi interpretorul, fără valori.
export function formeDin(intrari: Intrari): Forme {
  const rez: Forme = {}
  for (const [nume, v] of Object.entries(intrari)) {
    if (typeof v === 'number') rez[nume] = { tip: 'scalar', v }
    else if (Array.isArray(v[0])) rez[nume] = { tip: 'matrice', m: v.length, n: (v[0] as number[]).length }
    else rez[nume] = { tip: 'vector', n: v.length }
  }
  return rez
}

// m și n ca la interpretor: formele primei matrice; fără matrice, lungimea primului vector.
export function dimensiuniForme(forme: Forme): Record<string, number> {
  const valori = Object.values(forme)
  const A = valori.find((f) => f.tip === 'matrice')
  if (A && A.tip === 'matrice') return { m: A.m, n: A.n }
  const x = valori.find((f) => f.tip === 'vector')
  return x && x.tip === 'vector' ? { n: x.n } : {}
}

// Câte treceri fac buclele "cât timp" cu condiție pe contoare, numărate fără `iter`:
// - 'stiute': în corpul buclei contoarele nu se schimbă după date;
// - 'minime': contoarele se schimbă doar într-un "dacă" pe date, pe care numărătoarea îl ia la fiecare
//   trecere; o rulare terminată repetă trecerile în care nu îl ia, deci face cel puțin atâtea;
// - 'dinDate': contoarele se schimbă altfel după date, iar numărul găsit nu este o margine.
const TRECERI = ['stiute', 'minime', 'dinDate'] as const
export type Treceri = (typeof TRECERI)[number]
const celMaiNesigur = (l: Treceri[]): Treceri => TRECERI[Math.max(0, ...l.map((x) => TRECERI.indexOf(x)))]

export interface Numaratoare {
  flopi: number
  // flopii pe fiecare linie de pseudocod care a numărat ceva
  peLinii: Record<number, number>
  // numărul de elemente ale tuturor tablourilor la sfârșit: intrările și cele create cu „fie”
  elemente: number
  // o ramură „dacă” cu condiție pe date a fost aleasă după cost, nu după valori
  // (și când ramura ocolită încheia programul cu "ieși")
  ramuraAleasa: boolean
  // programul are bucle „cât timp” cu condiție pe date: corpul lor s-a numărat de `iter` ori
  catTimp: boolean
  // liniile acestor bucle, în ordinea primei lor execuții
  liniiCatTimp: number[]
  // câte treceri fac celelalte bucle "cât timp", cele pe contoare, ale programului și ale algoritmilor
  // apelați: cazul cel mai nesigur dintre ele
  treceri: Treceri
  // programul apelează un algoritm iterativ din bibliotecă, numărat cu `iter` iterații
  apelIterativ: boolean
  // un „stop” a încheiat numărătoarea înainte de sfârșitul programului
  oprit: boolean
  // un indice luat din date (un element al unui tablou, poziția dată de argmax) a dat o limită
  indiceDinDate: boolean
  // cel mai mare scalar întreg de intrare citit într-o limită de buclă sau într-un bloc (lățimea
  // benzii, indicele reflectorului): peste el, numărătoarea își poate schimba forma
  limite: number
}

export type CheieEroareNumarare = 'nedefinit' | 'nuEsteTablou' | 'operatie' | 'functie' | 'pasZero' | 'buclaInfinita' | 'indiceNeintreg' | 'argumentLipsa' | 'modulTablou' | 'algoritmNecunoscut' | 'apelTinta'

export class EroareNumarare extends Error {
  constructor(
    public cheie: CheieEroareNumarare,
    public arg = '',
  ) {
    super(arg ? `${cheie}: ${arg}` : cheie)
    this.name = 'EroareNumarare'
  }
}

class Oprire {}

// "ieși": programul se încheie înainte de ultima linie, fără să fie oprit
class Iesire {}

// Un tablou cu forma lui, fără valori.
type Tab = { tip: 'vector'; n: number } | { tip: 'matrice'; m: number; n: number }

// Rezultatul unei expresii: un număr cunoscut fără date (indice, contor, dimensiune, literal;
// `nesigur` când vine dintr-un argmax, a cărui poziție depinde de valori), un scalar cu date
// (valoare necunoscută), sau un tablou cu forma lui. `gol`: o sumă pe un interval gol, a cărei
// adunare sau scădere nu e flop.
type Val = { tip: 'numar'; v: number; nesigur?: boolean } | { tip: 'scalar'; gol?: boolean } | { tip: 'vector'; n: number } | { tip: 'rand'; n: number } | { tip: 'matrice'; m: number; n: number }

const NUMAR = (v: number, nesigur = false): Val => (nesigur ? { tip: 'numar', v, nesigur } : { tip: 'numar', v })
const SCALAR: Val = { tip: 'scalar' }
const lungime = (v: Val): number => (v.tip === 'matrice' ? v.m * v.n : v.tip === 'vector' || v.tip === 'rand' ? v.n : 1)
const cunoscut = (v: Val): v is { tip: 'numar'; v: number; nesigur?: boolean } => v.tip === 'numar'

const DIMENSIUNI = new Set(['linii', 'coloane', 'lungime'])

// programele algoritmilor din bibliotecă, parsate o singură dată
const programe = new Map<string, Program>()
const programul = (id: string): Program => {
  let p = programe.get(id)
  if (!p) {
    p = parseaza(algoritm(id)!.sursa)
    programe.set(id, p)
  }
  return p
}

type CatTimp = Extract<Instr, { tip: 'cattimp' }>

// Un scalar scris în corpul unei bucle, cu scalarii citiți pentru valoarea lui și cu instrucțiunile din
// corp în care stă, de afară înăuntru; `nume` lipsește la un "ieși".
interface Schimbare {
  nume?: string
  din: string[]
  pe: Instr[]
}

// scalarii citiți de o expresie sau de o listă de expresii
function cititi(x: unknown): string[] {
  if (Array.isArray(x)) return x.flatMap(cititi)
  if (!x || typeof x !== 'object') return []
  const e = x as Partial<Expr>
  return [...(e.tip === 'var' ? [e.nume!] : e.tip === 'elem' ? [e.sursa!] : []), ...Object.values(x).flatMap(cititi)]
}

const deCareDepinde = (s: Instr): string[] => (s.tip === 'daca' || s.tip === 'cattimp' ? cititi(s.cond) : s.tip === 'pentru' ? cititi([s.de, s.la, s.pas]) : [])

function schimbari(l: Instr[], pe: Instr[] = []): Schimbare[] {
  return l.flatMap((s): Schimbare[] => {
    switch (s.tip) {
      case 'atrib':
        return [{ nume: s.tinta.tip === 'elem' ? s.tinta.sursa : s.tinta.nume, din: cititi(s.expr), pe }]
      case 'schimb':
        return cititi([s.a, s.b]).map((nume) => ({ nume, din: cititi([s.a, s.b]), pe }))
      case 'apel':
        return s.tinte.map((nume) => ({ nume, din: cititi(s.args), pe }))
      case 'iesire':
        return [{ din: [], pe }]
      case 'pentru':
        return [{ nume: s.var, din: deCareDepinde(s), pe }, ...schimbari(s.corp, [...pe, s])]
      case 'cattimp':
        return schimbari(s.corp, [...pe, s])
      case 'daca':
        return schimbari([...s.atunci, ...(s.altfel ?? [])], [...pe, s])
      default:
        return []
    }
  })
}

// Câte treceri face o buclă a cărei condiție s-a știut fără date; `peDate` sunt instrucțiunile a căror
// condiție a depins de date.
function treceriBuclei(b: CatTimp, peDate: ReadonlySet<Instr>): Treceri {
  const toate = schimbari(b.corp)
  // contoarele care hotărăsc ieșirea: cele din condiție și cele din care se calculează ele
  const contoare = new Set(cititi(b.cond))
  const hotarate = () => toate.filter((x) => x.nume === undefined || contoare.has(x.nume))
  for (let inainte = -1; inainte < contoare.size; ) {
    inainte = contoare.size
    for (const x of hotarate()) for (const n of [...x.din, ...x.pe.filter((s) => !peDate.has(s)).flatMap(deCareDepinde)]) contoare.add(n)
  }
  const ale = hotarate()
  const d = ale.flatMap((x) => x.pe).find((s) => peDate.has(s))
  if (!d) return 'stiute'
  // Toate se schimbă în același "dacă" fără "altfel", încercat o dată pe trecere: cât timp nu este luat,
  // contoarele rămân, iar trecerea se repetă de la aceeași stare.
  const doarIn = (x: Schimbare) => x.nume !== undefined && x.pe.filter((s) => peDate.has(s)).every((s) => s === d) && x.pe.includes(d) && x.pe.slice(0, x.pe.indexOf(d)).every((s) => s.tip === 'daca')
  return d.tip === 'daca' && !d.altfel && ale.every(doarIn) ? 'minime' : 'dinDate'
}

class Numarator {
  scalari = new Map<string, number>()
  // scalarii cunoscuți doar nesigur (poziția dată de argmax)
  nesiguri = new Set<string>()
  date = new Set<string>()
  tablouri = new Map<string, Tab>()
  alias = new Map<string, string>()
  locali: Map<string, number>[] = []
  // scalarii întregi primiți ca intrări, pentru `limite`
  intrariScalare = new Set<string>()
  flopi = 0
  peLinii: Record<number, number> = {}
  linie = 0
  numaraFlopi = true
  // adâncimea evaluărilor de indici și limite
  inLimita = 0
  ramuraAleasa = false
  catTimp = false
  liniiCatTimp: number[] = []
  apelIterativ = false
  indiceDinDate = false
  limite = 0
  // ce spun algoritmii apelați despre trecerile buclelor lor
  treceriApelate: Treceri = 'stiute'
  // instrucțiunile a căror condiție a depins de date, și buclele "cât timp" cu o condiție știută
  private peDate = new Set<Instr>()
  private peContoare = new Set<CatTimp>()

  constructor(
    intrari: Forme,
    private iter: number,
  ) {
    for (const [nume, f] of Object.entries(intrari)) {
      if (f.tip === 'scalar') {
        if (Number.isInteger(f.v)) {
          this.scalari.set(nume, f.v)
          this.intrariScalare.add(nume)
        } else this.date.add(nume)
      } else this.tablouri.set(nume, f.tip === 'vector' ? { tip: 'vector', n: f.n } : { tip: 'matrice', m: f.m, n: f.n })
    }
    for (const [k, v] of Object.entries(dimensiuniForme(intrari))) if (!this.scalari.has(k) && !this.date.has(k) && !this.tablouri.has(k)) this.scalari.set(k, v)
  }

  // O copie cu aceeași stare, pentru a încerca o ramură fără a o alege.
  copie(): Numarator {
    const c = new Numarator({}, this.iter)
    c.adopta(this)
    return c
  }

  adopta(alt: Numarator): void {
    this.scalari = new Map(alt.scalari)
    this.nesiguri = new Set(alt.nesiguri)
    this.date = new Set(alt.date)
    this.tablouri = new Map(alt.tablouri)
    this.alias = new Map(alt.alias)
    this.locali = alt.locali.map((m) => new Map(m))
    this.intrariScalare = new Set(alt.intrariScalare)
    this.flopi = alt.flopi
    this.peLinii = { ...alt.peLinii }
    this.linie = alt.linie
    this.numaraFlopi = alt.numaraFlopi
    this.inLimita = alt.inLimita
    this.ramuraAleasa = alt.ramuraAleasa
    this.catTimp = alt.catTimp
    this.liniiCatTimp = [...alt.liniiCatTimp]
    this.apelIterativ = alt.apelIterativ
    this.indiceDinDate = alt.indiceDinDate
    this.limite = alt.limite
    this.treceriApelate = alt.treceriApelate
    this.peDate = new Set(alt.peDate)
    this.peContoare = new Set(alt.peContoare)
  }

  treceri(): Treceri {
    const ale = [...this.peContoare].filter((b) => !this.peDate.has(b)).map((b) => treceriBuclei(b, this.peDate))
    return celMaiNesigur([...ale, this.treceriApelate])
  }

  elemente(): number {
    let s = 0
    for (const t of this.tablouri.values()) s += t.tip === 'vector' ? t.n : t.m * t.n
    return s
  }

  private flop(k = 1): void {
    if (!this.numaraFlopi || k === 0) return
    this.flopi += k
    this.peLinii[this.linie] = (this.peLinii[this.linie] ?? 0) + k
  }

  // Flopii numărați de la `inainte` încoace se șterg: aritmetică pe indici și contoare.
  private sterge(inainte: { flopi: number; linie: number }): void {
    this.flopi = inainte.flopi
    if (inainte.linie === 0) delete this.peLinii[this.linie]
    else this.peLinii[this.linie] = inainte.linie
  }

  private acum(): { flopi: number; linie: number } {
    return { flopi: this.flopi, linie: this.peLinii[this.linie] ?? 0 }
  }

  private local(nume: string): number | undefined {
    for (let k = this.locali.length - 1; k >= 0; k--) {
      const v = this.locali[k].get(nume)
      if (v !== undefined) return v
    }
    return undefined
  }

  private are(nume: string): boolean {
    return this.scalari.has(nume) || this.date.has(nume) || this.tablouri.has(nume)
  }

  private rezolva(nume: string): string {
    const a = this.alias.get(nume)
    if (a) return a
    if (this.are(nume)) return nume
    const mare = nume.toUpperCase()
    if (this.are(mare)) return mare
    return nume
  }

  // Tabloul unui element a_ij: aliasul, numele exact sau litera mare cu numărul potrivit de indici.
  private tablouElem(e: Extract<Expr, { tip: 'elem' }>): string {
    const nume = this.rezolva(e.nume)
    if (this.tablouri.has(nume)) return nume
    const mare = e.nume.toUpperCase()
    const t = this.tablouri.get(mare)
    return t && (t.tip === 'vector' ? 1 : 2) === e.idx.length ? mare : nume
  }

  // Un scalar cunoscut, citit pe nume; într-o limită, scalarii de intrare se țin minte în `limite`.
  private scalarCunoscut(nume: string): Val | null {
    const s = this.scalari.get(nume)
    if (s === undefined) return null
    if (this.inLimita > 0 && this.intrariScalare.has(nume)) this.limite = Math.max(this.limite, Math.abs(s))
    return NUMAR(s, this.nesiguri.has(nume))
  }

  // Un indice sau o limită de buclă: întreg, fără flopi. Un indice luat din date (p_k dintr-un
  // vector de poziții) sau nesigur (poziția dată de argmax) nu se știe: rămâne ce avem; când el
  // dă o limită de buclă sau un bloc, deci contează la numărat, numărătoarea o spune.
  private indice(e: Expr, conteaza = true): number {
    const inainte = this.numaraFlopi
    this.numaraFlopi = false
    this.inLimita++
    let v: Val
    try {
      v = this.ev(e)
    } finally {
      this.numaraFlopi = inainte
      this.inLimita--
    }
    if (cunoscut(v)) {
      if (!Number.isInteger(v.v)) throw new EroareNumarare('indiceNeintreg', String(v.v))
      if (v.nesigur && conteaza) this.indiceDinDate = true
      return v.v
    }
    if (v.tip === 'scalar') {
      if (conteaza) this.indiceDinDate = true
      return 1
    }
    throw new EroareNumarare('indiceNeintreg', e.tip)
  }

  private ev(e: Expr): Val {
    switch (e.tip) {
      case 'num':
        return NUMAR(e.v)
      case 'var': {
        const l = this.local(e.nume)
        if (l !== undefined) return NUMAR(l)
        const nume = this.rezolva(e.nume)
        const t = this.tablouri.get(nume)
        if (t) return t
        const s = this.scalarCunoscut(nume)
        if (s) return s
        if (this.date.has(nume)) return SCALAR
        throw new EroareNumarare('nedefinit', e.nume)
      }
      case 'elem': {
        const nume = this.tablouElem(e)
        if (this.tablouri.has(nume)) {
          for (const x of e.idx) this.indice(x, false)
          return SCALAR
        }
        const l = this.local(e.sursa)
        if (l !== undefined) return NUMAR(l)
        const s = this.scalarCunoscut(e.sursa)
        if (s) return s
        if (this.date.has(e.sursa)) return SCALAR
        throw new EroareNumarare('nedefinit', e.sursa)
      }
      case 'felie':
        return this.felie(e)
      case 'bin': {
        const a = this.ev(e.a)
        const b = this.ev(e.b)
        // a − Σ pe un interval gol este a − 0: nicio operație
        const numara = this.numaraFlopi
        if ((e.op === '+' || e.op === '-') && ((a.tip === 'scalar' && a.gol) || (b.tip === 'scalar' && b.gol))) this.numaraFlopi = false
        try {
          return this.aritm(e.op, a, b)
        } finally {
          this.numaraFlopi = numara
        }
      }
      case 'neg': {
        const a = this.ev(e.a)
        if (cunoscut(a)) return NUMAR(-a.v, a.nesigur)
        // ca la interpretor, o sumă goală negată nu mai este suma goală
        return a.tip === 'scalar' ? SCALAR : a
      }
      case 'abs': {
        const a = this.ev(e.a)
        if (cunoscut(a)) return NUMAR(Math.abs(a.v), a.nesigur)
        if (a.tip === 'scalar') return SCALAR
        throw new EroareNumarare('modulTablou')
      }
      case 'norma': {
        const a = this.ev(e.a)
        if (cunoscut(a)) return NUMAR(Math.abs(a.v), a.nesigur)
        if (a.tip === 'scalar') return SCALAR
        // n înmulțiri și n − 1 adunări; radicalul nu se numără
        this.flop(Math.max(2 * lungime(a) - 1, 0))
        return SCALAR
      }
      case 'transp': {
        const a = this.ev(e.a)
        if (a.tip === 'vector') return { tip: 'rand', n: a.n }
        if (a.tip === 'rand') return { tip: 'vector', n: a.n }
        if (a.tip === 'matrice') return { tip: 'matrice', m: a.n, n: a.m }
        return a
      }
      case 'apel':
        return this.functie(e.nume, e.args)
      case 'suma': {
        const de = this.indice(e.de)
        const la = this.indice(e.la)
        if (de > la) return { tip: 'scalar', gol: true }
        for (let k = de; k <= la; k++) {
          this.locali.push(new Map([[e.var, k]]))
          this.ev(e.corp)
          this.locali.pop()
          if (k > de) this.flop()
        }
        return SCALAR
      }
      case 'extrem': {
        const de = this.indice(e.de)
        const la = this.indice(e.la)
        for (let k = de; k <= la; k++) {
          this.locali.push(new Map([[e.var, k]]))
          this.ev(e.corp)
          this.locali.pop()
        }
        // poziția găsită de argmax depinde de valori: rămâne prima din interval, nesigură
        return e.fel === 'argmax' || e.fel === 'argmin' ? NUMAR(de, true) : SCALAR
      }
      case 'cmp': {
        // ca la interpretor, fiecare parte se judecă singură: aritmetica unei părți cunoscute
        // fără date (k + 1 în p_k = k + 1) nu e flop
        const parte = (x: Expr): Val => {
          const inainte = this.acum()
          const v = this.ev(x)
          if (cunoscut(v)) this.sterge(inainte)
          return v
        }
        const a = parte(e.a)
        const b = parte(e.b)
        if (!cunoscut(a) || !cunoscut(b) || a.nesigur || b.nesigur) return SCALAR
        const x = a.v
        const y = b.v
        const r = e.op === '<' ? x < y : e.op === '>' ? x > y : e.op === '≤' ? x <= y : e.op === '≥' ? x >= y : e.op === '=' ? x === y : x !== y
        return NUMAR(r ? 1 : 0)
      }
      case 'logic': {
        // o parte cunoscută hotărăște singură când e falsă la "și" sau adevărată la "sau"
        const hotaraste = (v: Val) => cunoscut(v) && (v.v !== 0) === (e.op === 'sau')
        const a = this.ev(e.a)
        // ca la interpretor, partea a doua nu se evaluează când prima hotărăște
        if (hotaraste(a)) return a
        const inainte = this.flopi
        const b = this.ev(e.b)
        if (cunoscut(a) || hotaraste(b)) return b
        // prima parte e pe date: rularea sare partea a doua când prima hotărăște, deci flopii
        // numărați aici pentru ea sunt o margine superioară
        if (this.flopi > inainte) this.ramuraAleasa = true
        return SCALAR
      }
    }
  }

  private functie(nume: string, args: Expr[]): Val {
    if (DIMENSIUNI.has(nume)) {
      // argumentul se evaluează ca orice expresie (A x costă), dar dimensiunea nu este o dată
      const a = this.ev(args[0])
      if (cunoscut(a) || a.tip === 'scalar') throw new EroareNumarare('functie', nume)
      if (nume === 'lungime') return NUMAR(lungime(a))
      if (a.tip === 'matrice') return NUMAR(nume === 'linii' ? a.m : a.n)
      if (a.tip === 'rand') return NUMAR(nume === 'linii' ? 1 : a.n)
      return NUMAR(nume === 'linii' ? a.n : 1)
    }
    const v = args.map((x) => this.ev(x))
    if (v.some((x) => !cunoscut(x) && x.tip !== 'scalar')) throw new EroareNumarare('functie', nume)
    if (v.some((x) => !cunoscut(x))) return SCALAR
    const nr = v.map((x) => (x as { v: number }).v)
    const nesigur = v.some((x) => cunoscut(x) && !!x.nesigur)
    let r: number
    switch (nume) {
      case 'sqrt':
        r = Math.sqrt(nr[0])
        break
      case 'sgn':
        r = nr[0] >= 0 ? 1 : -1
        break
      case 'abs':
        r = Math.abs(nr[0])
        break
      case 'min':
        r = Math.min(...nr)
        break
      case 'max':
        r = Math.max(...nr)
        break
      default:
        throw new EroareNumarare('functie', nume)
    }
    return NUMAR(r, nesigur)
  }

  // Forma unui bloc A(k:m, k): o linie, o coloană sau o matrice, ca la interpretor.
  private felie(e: Extract<Expr, { tip: 'felie' }>): Val {
    const nume = this.rezolva(e.nume)
    const tab = this.tablouri.get(nume)
    if (!tab) throw new EroareNumarare('nuEsteTablou', e.nume)
    const interval = (x: Expr | { tip: 'interval'; de: Expr; la: Expr } | null, lung: number): number => {
      const a = x === null ? 1 : this.indice(x.tip === 'interval' ? x.de : x)
      const b = x === null ? lung : x.tip === 'interval' ? this.indice(x.la) : a
      return Math.max(b - a + 1, 0)
    }
    const unul = (x: Expr | { tip: 'interval' } | null) => x !== null && x.tip !== 'interval'
    if (tab.tip === 'vector') return { tip: 'vector', n: interval(e.idx[0] ?? null, tab.n) }
    const m = interval(e.idx[0] ?? null, tab.m)
    const n = interval(e.idx[1] ?? null, tab.n)
    if (unul(e.idx[0] ?? null)) return { tip: 'rand', n }
    if (unul(e.idx[1] ?? null)) return { tip: 'vector', n: m }
    return { tip: 'matrice', m, n }
  }

  private aritm(op: '+' | '-' | '*' | '/' | '^', a: Val, b: Val): Val {
    const scalarA = cunoscut(a) || a.tip === 'scalar'
    const scalarB = cunoscut(b) || b.tip === 'scalar'
    if (scalarA && scalarB) {
      this.flop()
      if (!cunoscut(a) || !cunoscut(b)) return SCALAR
      const r = op === '+' ? a.v + b.v : op === '-' ? a.v - b.v : op === '*' ? a.v * b.v : op === '/' ? a.v / b.v : a.v ** b.v
      return NUMAR(r, a.nesigur || b.nesigur)
    }
    if (op === '*') {
      if (scalarA && !scalarB) {
        this.flop(lungime(b))
        return b
      }
      if (scalarB && !scalarA) {
        this.flop(lungime(a))
        return a
      }
      if (a.tip === 'matrice' && b.tip === 'vector') {
        this.flop(a.m * Math.max(2 * a.n - 1, 0))
        return { tip: 'vector', n: a.m }
      }
      if (a.tip === 'rand' && b.tip === 'vector') {
        this.flop(Math.max(2 * a.n - 1, 0))
        return SCALAR
      }
      if (a.tip === 'rand' && b.tip === 'matrice') {
        this.flop(b.n * Math.max(2 * b.m - 1, 0))
        return { tip: 'rand', n: b.n }
      }
      if (a.tip === 'matrice' && b.tip === 'matrice') {
        this.flop(a.m * b.n * Math.max(2 * a.n - 1, 0))
        return { tip: 'matrice', m: a.m, n: b.n }
      }
      if (a.tip === 'vector' && b.tip === 'rand') {
        this.flop(a.n * b.n)
        return { tip: 'matrice', m: a.n, n: b.n }
      }
    }
    if (op === '/' && scalarB && !scalarA) {
      this.flop(lungime(a))
      return a
    }
    if ((op === '+' || op === '-') && !scalarA && !scalarB && a.tip === b.tip) {
      this.flop(lungime(a))
      return a
    }
    throw new EroareNumarare('operatie', `${a.tip} ${op} ${b.tip}`)
  }

  bloc(instr: Instr[]): void {
    for (const s of instr) this.instr(s)
  }

  // O variabilă de buclă este un scalar cunoscut, orice ar fi fost numele ei înainte.
  private variabila(nume: string, k: number): void {
    this.scalari.set(nume, k)
    this.nesiguri.delete(nume)
    this.date.delete(nume)
    this.tablouri.delete(nume)
  }

  private instr(s: Instr): void {
    this.linie = s.linie
    switch (s.tip) {
      case 'peste':
        for (const n of s.nume) {
          this.alias.set(n, s.tinta)
          this.alias.set(n.toLowerCase(), s.tinta)
          this.alias.set(n.toUpperCase(), s.tinta)
        }
        return
      case 'fie':
        for (const d of s.decl) {
          const dims = d.dims.map((x) => this.indice(x))
          this.tablouri.set(d.nume, dims.length === 1 ? { tip: 'vector', n: dims[0] } : { tip: 'matrice', m: dims[0], n: dims[1] })
          this.scalari.delete(d.nume)
          this.date.delete(d.nume)
        }
        return
      case 'atrib':
        this.atrib(s)
        return
      case 'apel':
        this.apelAlgoritm(s.tinte, s.nume, s.args)
        return
      case 'schimb':
        for (const t of [s.a, s.b]) if (t.tip === 'elem') for (const x of t.idx) this.indice(x, false)
        return
      case 'pentru': {
        const de = this.indice(s.de)
        const la = this.indice(s.la)
        const pas = s.pas ? this.indice(s.pas) : 1
        if (pas === 0) throw new EroareNumarare('pasZero')
        for (let k = de; pas > 0 ? k <= la : k >= la; k += pas) {
          this.variabila(s.var, k)
          this.bloc(s.corp)
        }
        return
      }
      case 'daca':
        this.daca(s)
        return
      case 'cattimp': {
        let peDate = false
        for (let it = 0; ; it++) {
          this.linie = s.linie
          const c = this.conditie(s.cond)
          if (c.cunoscut) {
            this.peContoare.add(s)
            if (!c.adevarat) return
            if (it > 100000) throw new EroareNumarare('buclaInfinita')
          } else {
            if (!peDate) {
              peDate = true
              this.peDate.add(s)
              this.catTimp = true
              if (!this.liniiCatTimp.includes(s.linie)) this.liniiCatTimp.push(s.linie)
            }
            if (it >= this.iter) return
          }
          this.bloc(s.corp)
        }
      }
      case 'stop':
        throw new Oprire()
      case 'iesire':
        throw new Iesire()
      case 'tipareste':
        return
    }
  }

  // O condiție între numere cunoscute se știe; una pe date, nu.
  private conditie(e: Expr): { cunoscut: boolean; adevarat?: boolean } {
    const v = this.ev(e)
    if (!cunoscut(v)) return { cunoscut: false }
    return { cunoscut: true, adevarat: v.v !== 0 }
  }

  private daca(s: Extract<Instr, { tip: 'daca' }>): void {
    const c = this.conditie(s.cond)
    if (c.cunoscut) {
      if (c.adevarat) this.bloc(s.atunci)
      else if (s.altfel) this.bloc(s.altfel)
      return
    }
    this.peDate.add(s)
    // ramura care oprește programul nu este drumul obișnuit al algoritmului; nici cea care îl
    // încheie cu "ieși" nu se ia, dar atunci numărătoarea spune că a ales
    const incheie = (b: Instr[]) => b.some((i) => i.tip === 'stop' || i.tip === 'iesire')
    const ramuri = [s.atunci, s.altfel ?? []].filter((b) => !incheie(b))
    if ([s.atunci, s.altfel ?? []].some((b) => b.some((i) => i.tip === 'iesire'))) this.ramuraAleasa = true
    if (ramuri.length === 0) {
      this.bloc(s.atunci)
      return
    }
    if (ramuri.length === 1 || ramuri[1].length === 0) {
      this.bloc(ramuri[0])
      return
    }
    // amândouă continuă: fiecare se încearcă pe o copie; una care nu se poate număra (un nume
    // nedefinit pe drumul neluat de rulare) nu se alege
    // `sfarsit`: ramura a oprit sau a încheiat programul, mai în adâncul ei
    const incercari: { c2: Numarator; sfarsit?: Oprire | Iesire }[] = []
    let eroare: EroareNumarare | null = null
    for (const b of ramuri) {
      const c2 = this.copie()
      try {
        c2.bloc(b)
        incercari.push({ c2 })
      } catch (e) {
        if (e instanceof Oprire || e instanceof Iesire) incercari.push({ c2, sfarsit: e })
        else if (e instanceof EroareNumarare) eroare ??= e
        else throw e
      }
    }
    if (incercari.length === 0) throw eroare!
    const aleasa = incercari.reduce((a, b) => (b.c2.flopi > a.c2.flopi ? b : a))
    this.adopta(aleasa.c2)
    if (incercari.length > 1) this.ramuraAleasa = true
    if (aleasa.sfarsit) throw aleasa.sfarsit
  }

  // Un nume de algoritm din bibliotecă urmat de „(” este apel, dacă nu există un tablou cu numele lui.
  private esteApel(s: Extract<Instr, { tip: 'atrib' }>): s is Extract<Instr, { tip: 'atrib' }> & { expr: Extract<Expr, { tip: 'elem' }> } {
    return s.expr.tip === 'elem' && !!algoritm(s.expr.nume) && !this.tablouri.has(this.tablouElem(s.expr))
  }

  private atrib(s: Extract<Instr, { tip: 'atrib' }>): void {
    if (this.esteApel(s)) {
      if (s.tinta.tip !== 'var') throw new EroareNumarare('apelTinta', s.expr.nume)
      this.apelAlgoritm([s.tinta.nume], s.expr.nume, s.expr.idx)
      return
    }
    if (!s.bucla) {
      this.atribUnu(s)
      return
    }
    const de = this.indice(s.bucla.de)
    const la = this.indice(s.bucla.la)
    for (let k = de; k <= la; k++) {
      this.variabila(s.bucla.var, k)
      this.atribUnu(s)
    }
  }

  private atribUnu(s: Extract<Instr, { tip: 'atrib' }>): void {
    const inainte = this.acum()
    const v = this.ev(s.expr)
    // aritmetica pe indici și contoare (k ← k + 1, s ← min(m − 1, n)) nu este un flop: nu atinge
    // date, iar rezultatul ei e întreg
    const date = !cunoscut(v) || !Number.isInteger(v.v)
    if (!date) this.sterge(inainte)
    if (s.eticheta?.tip === 'elem') for (const x of s.eticheta.idx) this.indice(x, false)
    const scalar = this.scrie(s.tinta, v)
    if (scalar === null) return
    if (!date) {
      this.scalari.set(scalar, (v as { v: number }).v)
      if ((v as { nesigur?: boolean }).nesigur) this.nesiguri.add(scalar)
      else this.nesiguri.delete(scalar)
      this.date.delete(scalar)
    } else {
      this.date.add(scalar)
      this.scalari.delete(scalar)
      this.nesiguri.delete(scalar)
    }
  }

  // Scrie ținta; întoarce numele scalarului scris, sau null când s-au scris celule ale unui tablou.
  private scrie(t: Tinta, v: Val): string | null {
    if (t.tip === 'felie') {
      this.felie(t)
      return null
    }
    if (t.tip === 'elem') {
      const nume = this.tablouElem(t)
      if (this.tablouri.has(nume)) {
        for (const x of t.idx) this.indice(x, false)
        return null
      }
      return t.sursa
    }
    const existent = this.tablouri.get(t.nume)
    if (cunoscut(v) || v.tip === 'scalar') return existent ? null : t.nume
    this.tablouri.set(t.nume, v.tip === 'rand' ? { tip: 'vector', n: v.n } : v)
    this.scalari.delete(t.nume)
    this.date.delete(t.nume)
    return null
  }

  // Apelul unui algoritm din bibliotecă: argumentele se numără la apelant ca partea dreaptă a unei
  // atribuiri (aritmetica unui argument cunoscut fără date și întreg, ca k + 1, nu e flop), apoi
  // algoritmul apelat se numără pe formele lor, iar ieșirile lui ajung în ținte.
  private apelAlgoritm(tinte: string[], nume: string, args: Expr[]): void {
    const alg = algoritm(nume)
    if (!alg) throw new EroareNumarare('algoritmNecunoscut', nume)
    const vals = args.map((x) => {
      const inainte = this.acum()
      const v = this.ev(x)
      if (cunoscut(v) && Number.isInteger(v.v)) this.sterge(inainte)
      return v
    })
    const intrari: Forme = {}
    alg.intrari.forEach((i, k) => {
      const v = vals[k]
      if (!v) throw new EroareNumarare('argumentLipsa', `${nume}: ${i.nume}`)
      intrari[i.nume] = cunoscut(v) ? { tip: 'scalar', v: v.v } : v.tip === 'scalar' ? { tip: 'scalar', v: 0.5 } : v.tip === 'matrice' ? { tip: 'matrice', m: v.m, n: v.n } : { tip: 'vector', n: v.n }
    })
    const sub = new Numarator(intrari, this.iter)
    try {
      sub.bloc(programul(alg.id).instr)
    } catch (e) {
      if (!(e instanceof Oprire) && !(e instanceof Iesire)) throw e
    }
    this.flop(sub.flopi)
    if (alg.fel === 'iterativ' || sub.catTimp) {
      this.apelIterativ = true
      this.catTimp = true
    }
    this.ramuraAleasa ||= sub.ramuraAleasa
    this.indiceDinDate ||= sub.indiceDinDate
    this.limite = Math.max(this.limite, sub.limite)
    this.treceriApelate = celMaiNesigur([this.treceriApelate, sub.treceri()])
    alg.iesiri.forEach((iesire, k) => {
      const tinta = tinte[k]
      if (!tinta) return
      const tab = sub.tablouri.get(iesire)
      this.tablouri.delete(tinta)
      this.scalari.delete(tinta)
      this.date.delete(tinta)
      if (tab) this.tablouri.set(tinta, tab)
      else if (sub.scalari.has(iesire)) this.scalari.set(tinta, sub.scalari.get(iesire)!)
      else this.date.add(tinta)
    })
  }
}

// Numără flopii programului pe intrări cu formele date, cu `iter` iterații ale buclelor „cât timp”
// pe date.
export function numara(program: Program, intrari: Forme, iter: number): Numaratoare {
  const it = new Numarator(intrari, iter)
  let oprit = false
  try {
    it.bloc(program.instr)
  } catch (e) {
    if (e instanceof Oprire) oprit = true
    else if (!(e instanceof Iesire)) throw e
  }
  return {
    flopi: it.flopi,
    peLinii: it.peLinii,
    elemente: it.elemente(),
    ramuraAleasa: it.ramuraAleasa,
    catTimp: it.catTimp,
    liniiCatTimp: it.liniiCatTimp,
    treceri: it.treceri(),
    apelIterativ: it.apelIterativ,
    oprit,
    indiceDinDate: it.indiceDinDate,
    limite: it.limite,
  }
}

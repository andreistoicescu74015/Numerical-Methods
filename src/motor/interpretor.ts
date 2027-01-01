// Interpretorul: executa programul si produce urma, un pas pentru fiecare instructiune
// executata, cu celulele citite si scrise, formula cu valorile substituite si diferentele fata
// de pasul anterior. Un cadru complet al starii se pastreaza la fiecare CADRU pasi, ca starea
// de la orice pas sa se refaca ieftin (stareLa); vederea reda urma, iar derularea inapoi e o
// indexare.
import type { Expr, Instr, Program, Tinta } from './ast'
import { MAX_DESFASURAT, ROL, colorat, contine, fmt, fmtCifre, latex, numeLatex, valoareLatex, type InfoLatex, type Scriitor } from './latex'
import { algoritm } from '../biblioteca'
import { mesaj, numeFunctie } from './mesaje'
import { norm, parseaza } from './parser'
import { aduna, scriseEgal, valoareScrisa, type InfoScris, type Rational } from './scris'
import {
  citeste,
  cloneaza,
  esteTablou,
  linii,
  matriceDin,
  matriceNoua,
  scalar,
  scrie,
  vectorDin,
  vectorNou,
  type Matrice,
  type Scalar,
  type Tablou,
  type Valoare,
  type Vector,
} from './valori'

export type Rol = 'scris' | 'citit' | 'pivot'

// cand o celula are mai multe roluri, se vede cel cu numarul mai mare
export const PRIORITATE: Record<Rol, number> = { citit: 0, pivot: 1, scris: 2 }

// Etichetele valorilor pastrate, cand nu le da nimeni: multiplicatorii (μ, iar la eliminarea de la ultima coloana
// spre prima, ν) si componentele vectorilor Householder (u, iar la reflectorii aplicati la dreapta, v).
const PASTRATE = ['μ', 'ν', 'u', 'v']

export interface Celula {
  nume: string
  i: number
  j?: number
  rol: Rol
  // scriere cu eticheta unei valori pastrate (optiunea `pastrate`); `litera` spune care dintre ele
  mult?: boolean
  litera?: string
}

export interface Scriere {
  nume: string
  i: number
  j?: number
  vechi: number
  nou: number
}

export type FelPas = 'antet' | 'gol' | 'conditie' | 'atrib' | 'schimb' | 'fie' | 'mesaj' | 'apel' | 'final'

export type FelOperatie =
  | 'matvec'
  | 'matmul'
  | 'vecmat'
  | 'dot'
  | 'exterior'
  | 'scalare'
  | 'impartire'
  | 'adunare'
  | 'scadere'
  | 'norma'
  | 'frobenius'
  | 'transpusa'

export interface Forma {
  tip: Valoare['tip']
  m: number
  n: number
}

// O operatie intre tablouri facuta la un pas: A y, z^T y, x + y, ‖x‖ si celelalte.
export interface Operatie {
  fel: FelOperatie
  // sub-expresia, in LaTeX, cu numele pastrate
  tex: string
  operanzi: Forma[]
  rezultat: Forma
  flopi: number
}

// O evaluare a conditiei unei bucle "cat timp": cele doua parti ale comparatiei, la iteratia `iter`.
export interface Iteratie {
  linie: number
  iter: number
  stanga: number
  dreapta: number
  // partile comparatiei, in LaTeX: e si tol pentru "e > tol"
  texStanga: string
  texDreapta: string
  op: string
  flopi: number
}

export interface Pas {
  fel: FelPas
  linie: number
  celule: Celula[]
  formula?: string
  // formula cu rezultatul inlocuit de "?", cand pasul calculeaza ceva
  intrebare?: string
  operatii?: Operatie[]
  // scalarul scris la acest pas si valoarea lui de dinainte (lipsa daca abia apare)
  scalarScris?: { nume: string; vechi?: number }
  iteratie?: Iteratie
  // rezultatul conditiei, la un pas de tip 'conditie'
  adevarat?: boolean
  // pivotul pasului k al buclei in curs: impartitorul lui a_ik / a_kk sau elementul ales de argmax,
  // de la pasul care il citeste asa pana cand bucla trece mai departe
  pivot?: Celula[]
  // Algoritmul din biblioteca apelat la acest pas, cu intrarile lui, cati pasi a facut si cati flopi.
  // `date` sunt scalarii care tineau date la apelant: date mai departe ca `Optiuni.date`, algoritmul
  // deschis singur numara aceiasi flopi ca in apel.
  apel?: { id: string; intrari: Intrari; date: Set<string>; pasi: number; flopi: number }
  mesaj?: string
  flopi: number
  // dintre flopii de pana aici, cati au avut un operand exact zero: 0 · x, x - 0, 0 / x
  irositi: number
  scalari: Record<string, number>
  // diferentele fata de pasul anterior: celule scrise si tablouri create sau inlocuite
  scrieri: Scriere[]
  noi?: Record<string, { nou: Tablou; vechi?: Tablou }>
  // cadru complet, la fiecare CADRU pasi (si la fiecare pas cu instantanee: 'toate')
  stare?: Record<string, Tablou>
  final?: 'stop' | 'eroare' | 'gata'
}

export interface Rezultat {
  pasi: Pas[]
  stare: Record<string, Tablou>
  scalari: Record<string, number>
  // dintre scalari, cei care la sfarsit tin date, nu indici, contoare sau dimensiuni
  date: Set<string>
  final: 'stop' | 'eroare' | 'gata'
  // mesajul erorii, cu linia in fata; `eroareText` este acelasi mesaj fara linie
  eroare?: string
  eroareText?: string
  flopi: number
  // dintre ei, cei cu un operand exact zero
  irositi: number
}

export type Intrari = Record<string, number | number[] | number[][]>

export interface Optiuni {
  maxPasi?: number
  // formulele primesc clase de culoare pentru tinta, pivot si elementele citite
  culori?: boolean
  // 'cadre': un instantaneu la fiecare CADRU pasi; 'toate': la fiecare pas (pentru teste)
  instantanee?: 'cadre' | 'toate'
  // rezultatul fiecarei operatii (si fiecare intrare) se rotunjeste la atatea cifre semnificative,
  // ca intr-o masina de calcul cu precizie mica; lipsa: dubla precizie
  cifre?: number
  // Cum scriu formulele o valoare, in LaTeX: `latexFractie` din src/fractie.ts pentru 1/3 in loc de 0.3333;
  // lipsa: zecimal, cu 4 cifre semnificative. O fractie se citeste ca numar exact, deci cu ea rezultatul vine dupa
  // "=" numai cand numerele, asa cum sunt scrise, il dau chiar pe el; altfel, dupa "≈". Cu `cifre` optiunea nu
  // conteaza: acolo formulele arata rotunjirea, deci raman zecimale.
  numar?: Scriitor
  // etichetele valorilor pastrate, din fisa algoritmului (`pastrate`); lipsa: μ, ν, u si v
  pastrate?: string[]
  // scalarii de intrare care tin date si cand au valoare intreaga: argumentele unui apel care erau
  // date la apelant; ceilalti scalari de intrare tin date doar cand nu sunt intregi
  date?: Set<string>
}

export const CADRU = 100

export class EroareRulare extends Error {
  // calculul care nu s-a putut face, cu valorile lui (LaTeX), cand eroarea apare intr-o atribuire
  formula?: string

  constructor(
    public linie: number,
    text: string,
  ) {
    super(text)
    this.name = 'EroareRulare'
  }
}

class Oprire {
  constructor(public mesaj?: string) {}
}

// "ieși": programul se incheie inainte de ultima linie, fara sa fie oprit
class Iesire {}

function dinIntrare(v: number | number[] | number[][]): Valoare {
  if (typeof v === 'number') return scalar(v)
  if (Array.isArray(v[0])) return matriceDin(v as number[][])
  return vectorDin(v as number[])
}

// m si n sunt dimensiunile primei matrice; fara matrice, n este lungimea primului vector.
// Scalarii dati explicit in intrari au prioritate.
export function dimensiuni(intrari: Intrari): Record<string, number> {
  const valori = Object.values(intrari).map(dinIntrare)
  const A = valori.find((v) => v.tip === 'matrice')
  if (A) return { m: A.m, n: A.n }
  const x = valori.find((v) => v.tip === 'vector')
  return x ? { n: x.n } : {}
}

const formaDin = (v: Valoare): Forma =>
  v.tip === 'scalar' ? { tip: 'scalar', m: 1, n: 1 } : v.tip === 'matrice' ? { tip: 'matrice', m: v.m, n: v.n } : v.tip === 'rand' ? { tip: 'rand', m: 1, n: v.n } : { tip: 'vector', m: v.n, n: 1 }

const aceeasiCelula = (c: Celula, d: { nume: string; i: number; j?: number }): boolean => c.nume === d.nume && c.i === d.i && c.j === d.j

// un numar dintr-un mesaj, care se afiseaza ca text, nu ca LaTeX
const numarText = (x: number): string => String(Number.isInteger(x) ? x : Number(x.toPrecision(4)))

const textForma = (f: Forma): string => (f.tip === 'scalar' ? '1' : `${f.m} x ${f.n}`)

// "o matrice 2 x 3", "un vector de 3", in limba mesajelor
const descrie = (v: Valoare): string =>
  v.tip === 'scalar' ? mesaj('unNumar') : v.tip === 'matrice' ? mesaj('oMatrice', v.m, v.n) : mesaj(v.tip === 'rand' ? 'oLinie' : 'unVector', v.n)

function felBinar(op: string, a: Valoare, b: Valoare): FelOperatie {
  if (op === '+') return 'adunare'
  if (op === '-') return 'scadere'
  if (op === '/') return 'impartire'
  if (a.tip === 'scalar' || b.tip === 'scalar') return 'scalare'
  if (a.tip === 'matrice') return b.tip === 'matrice' ? 'matmul' : 'matvec'
  if (a.tip === 'rand') return b.tip === 'matrice' ? 'vecmat' : 'dot'
  return 'exterior'
}

function toateCelulele(nume: string, t: Tablou, rol: Rol): Celula[] {
  if (t.tip === 'vector') return t.d.map((_, k) => ({ nume, i: k + 1, rol }))
  return t.d.map((_, k) => ({ nume, i: Math.floor(k / t.n) + 1, j: (k % t.n) + 1, rol }))
}

export function urma(program: Program, intrari: Intrari, optiuni: Optiuni = {}): Rezultat {
  const it = new Interpretor(program, intrari, optiuni.culori ?? false, optiuni.instantanee ?? 'cadre', optiuni.cifre, optiuni.maxPasi, optiuni.date, optiuni.cifre ? undefined : optiuni.numar, optiuni.pastrate)
  const maxPasi = optiuni.maxPasi ?? 20000
  const pasi: Pas[] = []
  let final: Rezultat['final'] = 'gata'
  let eroare: string | undefined
  let eroareText: string | undefined
  try {
    for (const pas of it.ruleaza()) {
      pasi.push(pas)
      if (pas.final === 'stop') {
        final = 'stop'
        break
      }
      if (pasi.length >= maxPasi) throw new EroareRulare(pas.linie, mesaj('pesteMaxPasi', maxPasi))
    }
  } catch (e) {
    if (!(e instanceof EroareRulare)) throw e
    final = 'eroare'
    eroareText = e.message
    eroare = mesaj('linia', e.linie, e.message)
    it.uita()
    pasi.push(it.pas('final', e.linie, [], { mesaj: eroare, final: 'eroare', formula: e.formula }))
  }
  return { pasi, stare: it.instantaneu(), scalari: it.scalari(), date: it.date, final, eroare, eroareText, flopi: it.flopi, irositi: it.irositi }
}

function cloneazaStare(s: Record<string, Tablou>): Record<string, Tablou> {
  const rez: Record<string, Tablou> = {}
  for (const [n, t] of Object.entries(s)) rez[n] = cloneaza(t)
  return rez
}

// Starea tablourilor dupa pasul k: cel mai apropiat cadru de dinainte, plus diferentele.
export function stareLa(rez: Rezultat, k: number): Record<string, Tablou> {
  k = Math.min(Math.max(k, 0), rez.pasi.length - 1)
  let c = k
  while (c >= 0 && !rez.pasi[c].stare) c--
  const stare = c >= 0 ? cloneazaStare(rez.pasi[c].stare!) : {}
  for (let s = c + 1; s <= k; s++) {
    const p = rez.pasi[s]
    if (p.noi) for (const [nume, t] of Object.entries(p.noi)) stare[nume] = cloneaza(t.nou)
    for (const w of p.scrieri) {
      const t = stare[w.nume]
      if (t) scrie(t, w.nou, w.i, w.j)
    }
  }
  return stare
}

class Interpretor implements InfoLatex, InfoScris {
  env = new Map<string, Valoare>()
  alias = new Map<string, string>()
  locali: Map<string, number>[] = []
  flopi = 0
  irositi = 0
  citite: Celula[] = []
  linie = 0
  simbolice = new Set<string>()
  private valori = new WeakMap<Expr, Valoare>()
  private termeniSume = new WeakMap<Expr, string[]>()
  // sumele termenilor cititi cum sunt scrisi, doar cu optiunea `numar`
  private sume = new WeakMap<Expr, Rational | null>()
  private numaraFlopi = true
  // sumele care la ultima evaluare au avut intervalul gol: adunarea sau scaderea lor nu e un flop
  private goale = new WeakSet<Expr>()
  // ultima operatie rotunjita la t cifre: valoarea exacta si cea rotunjita, pentru formula
  private rotunjire?: { exact: number; rotunjit: number }
  private scrieri: Scriere[] = []
  private noi: Record<string, { nou: Tablou; vechi?: Tablou }> = {}
  private operatii: Operatie[] = []
  private scalarScris?: { nume: string; vechi?: number }
  // variabilele buclelor "pentru" in curs
  private bucle: string[] = []
  // pivotul curent si buclele de care tin indicii lui
  private pivot?: { celule: Celula[]; bucle: Set<string> }
  private nrPasi = 0
  // scalarii care tin date (venite din tablouri, din alte date sau cu zecimale), nu indici,
  // contoare sau dimensiuni; aritmetica fara date nu se numara ca flopi
  date = new Set<string>()
  numar: Scriitor
  // rezultatul care nu este chiar cel dat de numerele scrise vine dupa "≈"
  private cuSemn: boolean
  private pastrate: Set<string>

  constructor(
    private program: Program,
    intrari: Intrari,
    public culori: boolean,
    private instantanee: 'cadre' | 'toate',
    private cifre?: number,
    // limita de pasi a rularii, trecuta si algoritmilor apelati
    private maxPasi?: number,
    // scalarii de intrare care tin date si cand au valoare intreaga
    cuDate?: Set<string>,
    scriitor?: Scriitor,
    pastrate: string[] = PASTRATE,
  ) {
    this.pastrate = new Set(pastrate.map(norm))
    this.numar = scriitor ?? fmt
    this.cuSemn = !!scriitor
    for (const [nume, v] of Object.entries(intrari)) {
      const x = dinIntrare(v)
      this.env.set(nume, x.tip === 'scalar' ? scalar(this.fl(x.v)) : { ...x, d: x.d.map((e) => this.fl(e)) })
      if (x.tip === 'scalar' && (!Number.isInteger(x.v) || cuDate?.has(nume))) this.date.add(nume)
    }
    for (const [nume, v] of Object.entries(dimensiuni(intrari))) if (!this.env.has(nume)) this.env.set(nume, scalar(v))
  }

  valoare(e: Expr): Valoare | undefined {
    return this.valori.get(e)
  }

  termeni(e: Expr): string[] | undefined {
    return this.termeniSume.get(e)
  }

  sumaScrisa(e: Expr): Rational | null | undefined {
    return this.sume.get(e)
  }

  eCelula(e: Extract<Expr, { tip: 'elem' }>): boolean {
    return esteTablou(this.env.get(this.tablouElem(e)))
  }

  // Tabloul la care se refera un element ca a_ij: aliasul, numele exact sau litera mare. Cand
  // litera mica e un scalar (m, n, o variabila de bucla), tabloul cu litera mare castiga daca
  // numarul de indici i se potriveste: m_ij este M(i, j), dar i_k ramane scalarul cu acest nume.
  private tablouElem(e: Extract<Expr, { tip: 'elem' }>): string {
    const nume = this.rezolva(e.nume)
    if (esteTablou(this.env.get(nume))) return nume
    const mare = e.nume.toUpperCase()
    const t = this.env.get(mare)
    return esteTablou(t) && (t.tip === 'vector' ? 1 : 2) === e.idx.length ? mare : nume
  }

  *ruleaza(): Generator<Pas, void, undefined> {
    try {
      yield* this.bloc(this.program.instr)
    } catch (e) {
      if (e instanceof Oprire) {
        yield this.pas('final', this.linie, [], { mesaj: e.mesaj ?? mesaj('stop'), final: 'stop' })
        return
      }
      if (!(e instanceof Iesire)) throw e
      // pasul final al unei rulari duse pana la capat, pe linia iesirii
      this.pivot = undefined
      yield this.pas('final', this.linie, [], { mesaj: mesaj('gata'), final: 'gata' })
      return
    }
    yield this.pas('final', 0, [], { mesaj: mesaj('gata'), final: 'gata' })
  }

  instantaneu(): Record<string, Tablou> {
    const rez: Record<string, Tablou> = {}
    for (const [nume, v] of this.env) if (esteTablou(v)) rez[nume] = cloneaza(v)
    return rez
  }

  scalari(): Record<string, number> {
    const rez: Record<string, number> = {}
    for (const [nume, v] of this.env) if (v.tip === 'scalar') rez[nume] = v.v
    return rez
  }

  pas(fel: FelPas, linie: number, celule: Celula[], extra: Partial<Pas> = {}): Pas {
    const m = new Map<string, Celula>()
    for (const c of celule) {
      const k = `${c.nume}:${c.i}:${c.j ?? ''}`
      const v = m.get(k)
      if (!v || PRIORITATE[c.rol] > PRIORITATE[v.rol]) m.set(k, c)
    }
    const cuCadru = this.instantanee === 'toate' || this.nrPasi % CADRU === 0
    this.nrPasi++
    const p: Pas = {
      fel,
      linie,
      celule: [...m.values()],
      flopi: this.flopi,
      irositi: this.irositi,
      scalari: this.scalari(),
      scrieri: this.scrieri,
      ...extra,
    }
    if (Object.keys(this.noi).length) p.noi = this.noi
    if (this.operatii.length) p.operatii = this.operatii
    if (this.scalarScris) p.scalarScris = this.scalarScris
    if (this.pivot) p.pivot = this.pivot.celule
    if (cuCadru) p.stare = this.instantaneu()
    this.scrieri = []
    this.noi = {}
    this.operatii = []
    this.scalarScris = undefined
    return p
  }

  // Operatiile si scalarul notate pana aici nu apartin pasului care urmeaza: au ramas de la
  // capetele unei bucle fara iteratii sau de la o instructiune oprita de o eroare.
  uita(): void {
    this.operatii = []
    this.scalarScris = undefined
  }

  // Impartitorul a_kk, sau elementul ales de argmax, este pivotul intregului pas k, nu doar al liniei
  // care il citeste: ramane pivot pana cand trece mai departe o bucla de care tin indicii lui. Fara o
  // astfel de bucla (x_n ← b_n / u_nn inaintea buclei) este pivot doar la pasul lui, prin rolul celulei.
  private tinePivot(e: Expr, celule: Celula[]): void {
    const bucle = new Set(this.bucle.filter((v) => contine(e, new Set([v]))))
    if (celule.length > 0 && bucle.size > 0) this.pivot = { celule: celule.map((c) => ({ ...c, rol: 'pivot' })), bucle }
  }

  // bucla variabilei `v` trece la alt pas sau s-a incheiat
  private trece(v: string): void {
    if (this.pivot?.bucle.has(v)) this.pivot = undefined
  }

  private faraCulori<T>(f: () => T): T {
    const inainte = this.culori
    this.culori = false
    try {
      return f()
    } finally {
      this.culori = inainte
    }
  }

  // Retine operatia dintre tablouri facuta de nodul `e`, o singura data pe pas.
  private noteaza(fel: FelOperatie, e: Expr, operanzi: Valoare[], rezultat: Valoare, flopi: number): void {
    const tex = this.faraCulori(() => latex(e, this, 'simbolic'))
    if (this.operatii.some((o) => o.fel === fel && o.tex === tex)) return
    this.operatii.push({ fel, tex, operanzi: operanzi.map(formaDin), rezultat: formaDin(rezultat), flopi })
  }

  private eroare(text: string): EroareRulare {
    return new EroareRulare(this.linie, text)
  }

  private *bloc(instr: Instr[]): Generator<Pas, void, undefined> {
    for (const s of instr) yield* this.instr(s)
  }

  private *instr(s: Instr): Generator<Pas, void, undefined> {
    this.linie = s.linie
    switch (s.tip) {
      case 'peste':
        for (const n of s.nume) {
          this.alias.set(n, s.tinta)
          this.alias.set(n.toLowerCase(), s.tinta)
          this.alias.set(n.toUpperCase(), s.tinta)
        }
        return
      case 'fie': {
        const texte: string[] = []
        const celule: Celula[] = []
        for (const d of s.decl) {
          const dims = d.dims.map((x) => this.indice(x))
          if (dims.some((x) => x < 0)) throw this.eroare(mesaj('dimNegativa', d.nume))
          const nou = dims.length === 1 ? vectorNou(dims[0]) : matriceNoua(dims[0], dims[1])
          this.punTablou(d.nume, nou)
          celule.push(...toateCelulele(d.nume, nou, 'scris'))
          texte.push(`${numeLatex(d.nume)} \\leftarrow 0 \\;(${dims.join(' \\times ')})`)
        }
        yield this.pas('fie', s.linie, celule, { formula: texte.join(',\\quad ') })
        return
      }
      case 'atrib':
        yield* this.atrib(s)
        return
      case 'apel':
        yield* this.apelAlgoritm(s)
        return
      case 'schimb': {
        const a = this.celula(s.a)
        const b = this.celula(s.b)
        if (s.a.tip !== 'elem' || s.b.tip !== 'elem' || !a.tablou || !b.tablou) throw this.eroare(mesaj('schimbElemente'))
        const va = citeste(a.tablou, a.i, a.j)
        const vb = citeste(b.tablou, b.i, b.j)
        const pivot = this.pivot
        this.scrieCelula(a.nume, a.tablou, vb, a.i, a.j)
        this.scrieCelula(b.nume, b.tablou, va, b.i, b.j)
        // pivotul ales de argmax merge cu valoarea lui pe linia k
        if (pivot) {
          const muta = (c: Celula): Celula => {
            const la = aceeasiCelula(c, a) ? b : aceeasiCelula(c, b) ? a : c
            return { ...c, nume: la.nume, i: la.i, j: la.j }
          }
          this.pivot = { ...pivot, celule: pivot.celule.map(muta) }
        }
        const f = `${this.tintaLatex(s.a)} \\leftrightarrow ${this.tintaLatex(s.b)}: \\; ${this.numar(va)} \\leftrightarrow ${this.numar(vb)}`
        yield this.pas('schimb', s.linie, [{ nume: a.nume, i: a.i, j: a.j, rol: 'scris' }, { nume: b.nume, i: b.i, j: b.j, rol: 'scris' }], { formula: f })
        return
      }
      case 'pentru': {
        const de = this.indice(s.de)
        const la = this.indice(s.la)
        const pas = s.pas ? this.indice(s.pas) : 1
        if (pas === 0) throw this.eroare(mesaj('pasZero'))
        const interval = `${numeLatex(s.var)} = ${de} : ${pas === 1 ? '' : `${pas} : `}${la}`
        const niciuna = pas > 0 ? de > la : de < la
        if (niciuna) {
          yield this.pas('gol', s.linie, [], { formula: interval, mesaj: mesaj('nicioIteratie') })
          return
        }
        this.bucle.push(s.var)
        for (let k = de; pas > 0 ? k <= la : k >= la; k += pas) {
          this.trece(s.var)
          this.env.set(s.var, scalar(k))
          this.date.delete(s.var)
          yield this.pas('antet', s.linie, [], { formula: `${numeLatex(s.var)} \\leftarrow ${k} \\qquad (${interval})` })
          yield* this.bloc(s.corp)
          this.linie = s.linie
        }
        this.trece(s.var)
        this.bucle.pop()
        return
      }
      case 'daca': {
        const c = this.conditie(s.cond)
        yield c.pas
        if (c.adevarat) yield* this.bloc(s.atunci)
        else if (s.altfel) yield* this.bloc(s.altfel)
        return
      }
      case 'cattimp':
        for (let iter = 0; ; iter++) {
          this.linie = s.linie
          const c = this.conditie(s.cond, iter)
          yield c.pas
          if (!c.adevarat) return
          yield* this.bloc(s.corp)
        }
      case 'stop':
        throw new Oprire(s.mesaj)
      case 'iesire':
        throw new Iesire()
      case 'tipareste':
        yield this.pas('mesaj', s.linie, [], { mesaj: s.mesaj })
        return
    }
  }

  // Evalueaza conditia si intoarce si pasul ei; apelantul il emite si alege ramura. `iter` e
  // numarul iteratiei cand conditia e a unei bucle "cat timp": valorile comparate se pastreaza,
  // ca vederea sa arate cum scade eroarea spre toleranta.
  private conditie(e: Expr, iter?: number): { adevarat: boolean; pas: Pas } {
    if (e.tip !== 'cmp' && e.tip !== 'logic') throw this.eroare(mesaj('conditieComparatie'))
    this.citite = []
    this.uita()
    const v = this.ev(e)
    const adevarat = v.tip === 'scalar' && v.v !== 0
    const inceput = `${latex(e, this, 'simbolic')}: \\; ${latex(e, this, 'numeric')} \\;\\Rightarrow\\;`
    const extra: Partial<Pas> = { formula: `${inceput} \\text{${mesaj(adevarat ? 'adevarat' : 'fals')}}`, intrebare: `${inceput} \\;?`, adevarat }
    // dintr-o conditie compusa se pastreaza prima comparatie, singura evaluata de fiecare data
    let prima = e
    while (prima.tip === 'logic') prima = prima.a
    const a = this.valoare(prima.a)
    const b = this.valoare(prima.b)
    if (iter !== undefined && a?.tip === 'scalar' && b?.tip === 'scalar') {
      const [texStanga, texDreapta] = this.faraCulori(() => [latex(prima.a, this, 'simbolic'), latex(prima.b, this, 'simbolic')])
      extra.iteratie = { linie: this.linie, iter, stanga: a.v, dreapta: b.v, texStanga, texDreapta, op: prima.op, flopi: this.flopi }
    }
    return { adevarat, pas: this.pas('conditie', this.linie, this.citite, extra) }
  }

  // x ← UTRIS(U, d): algoritmul din biblioteca ruleaza pe copii ale argumentelor, cu aceeasi
  // aritmetica, ca un singur pas al urmei: flopii lui se aduna, iesirile lui ajung in tinte, iar
  // intrarile si marimea rularii raman in pas, ca algoritmul sa poata fi deschis cu ele.
  private *apelAlgoritm(s: Extract<Instr, { tip: 'apel' }>): Generator<Pas, void, undefined> {
    const alg = algoritm(s.nume)
    if (!alg) throw this.eroare(mesaj('apelNecunoscut', s.nume))
    if (s.args.length !== alg.intrari.length) throw this.eroare(mesaj('apelArgumente', s.nume, alg.intrari.length, alg.intrari.map((i) => i.nume).join(', '), s.args.length))
    if (s.tinte.length > alg.iesiri.length) throw this.eroare(mesaj('apelIesiri', s.nume, alg.iesiri.length, alg.iesiri.join(', '), s.tinte.length))
    this.citite = []
    this.uita()
    const intrari: Intrari = {}
    // un scalar dat ca argument ramane in algoritmul apelat ce este aici, data sau contor, oricare
    // i-ar fi valoarea
    const date = new Set<string>()
    // Argumentele se evalueaza ca partea dreapta a unei atribuiri: b - A x costa flopii lui, iar
    // aritmetica unui argument care nu atinge date si da un intreg (k + 1) nu costa nimic.
    alg.intrari.forEach((i, k) => {
      const inainte = this.acum()
      const v = this.ev(s.args[k])
      const tip = v.tip === 'rand' ? 'vector' : v.tip
      if (tip !== i.tip) throw this.eroare(mesaj('apelTip', s.nume, i.nume, mesaj(i.tip === 'matrice' ? 'tipMatrice' : i.tip === 'vector' ? 'tipVector' : 'tipNumar'), descrie(v)))
      intrari[i.nume] = v.tip === 'scalar' ? v.v : v.tip === 'matrice' ? linii(v) : [...v.d]
      if (v.tip !== 'scalar') return
      if (Number.isInteger(v.v) && !this.atingeDate(s.args[k])) this.sterge(inainte)
      else date.add(i.nume)
    })
    const rez = urma(parseaza(alg.sursa), intrari, { cifre: this.cifre, maxPasi: this.maxPasi, date, pastrate: alg.fisa?.pastrate })
    if (rez.final === 'eroare') throw this.eroare(mesaj('apelEroare', s.nume, rez.eroareText ?? rez.eroare ?? ''))
    if (rez.final === 'stop') throw new Oprire(mesaj('apelOprit', s.nume, rez.pasi.at(-1)?.mesaj ?? ''))
    this.flopi += rez.flopi
    this.irositi += rez.irositi
    const scrise: Celula[] = []
    s.tinte.forEach((t, k) => {
      const iesire = alg.iesiri[k]
      const tablou = rez.stare[iesire]
      if (tablou) {
        // A ← UINV(U), cu U peste A: iesirea este chiar tabloul dat, scris de algoritmul apelat doar in parte
        const arg = s.args[alg.intrari.findIndex((i) => i.nume === iesire)]
        const peLoc = arg?.tip === 'var' && this.rezolva(arg.nume) === t
        this.punTablou(t, cloneaza(tablou))
        // o valoare pastrata de algoritmul apelat (un multiplicator, o componenta a lui u) ramane pastrata
        const ultime = new Map<string, Celula>()
        for (const p of rez.pasi) for (const c of p.celule) if (c.rol === 'scris' && c.nume === iesire) ultime.set(`${c.i}:${c.j}`, c)
        for (const c of toateCelulele(t, tablou, 'scris')) {
          const u = ultime.get(`${c.i}:${c.j}`)
          // celula neatinsa ramane ce era inainte de apel, si multiplicator
          if (!u && peLoc) continue
          scrise.push(u?.mult ? { ...c, mult: true, litera: u.litera } : c)
        }
        return
      }
      const v = rez.scalari[iesire]
      if (v === undefined) throw this.eroare(mesaj('apelFaraIesire', s.nume, iesire))
      this.punScalar(t, scalar(v))
      // scalarul ramane ce era in algoritmul apelat, data sau contor, oricare i-ar fi valoarea
      if (rez.date.has(iesire)) this.date.add(t)
      else this.date.delete(t)
    })
    const tinte = s.tinte.map(numeLatex)
    const f = `${tinte.length === 1 ? tinte[0] : `[${tinte.join(', ')}]`} \\leftarrow \\mathrm{${s.nume.replace(/_/g, '\\_')}}(${s.args.map((a) => latex(a, this, 'simbolic')).join(', ')})`
    yield this.pas('apel', s.linie, [...this.citite, ...scrise], { formula: f, apel: { id: alg.id, intrari, date, pasi: rez.pasi.length, flopi: rez.flopi } })
  }

  // x ← UTRIS(U, d) cu un nume simplu se parseaza ca element: este un apel cand numele este al unui
  // algoritm din biblioteca si nu exista un tablou cu acest nume (G(i, j) cu matricea G ramane element)
  private esteApel(s: Extract<Instr, { tip: 'atrib' }>): s is Extract<Instr, { tip: 'atrib' }> & { expr: Extract<Expr, { tip: 'elem' }> } {
    return s.expr.tip === 'elem' && !!algoritm(s.expr.nume) && !esteTablou(this.env.get(this.tablouElem(s.expr)))
  }

  private *atrib(s: Extract<Instr, { tip: 'atrib' }>): Generator<Pas, void, undefined> {
    if (this.esteApel(s)) {
      if (s.tinta.tip !== 'var' || s.eticheta || s.bucla) throw this.eroare(mesaj('apelTinta'))
      yield* this.apelAlgoritm({ tip: 'apel', linie: s.linie, tinte: [s.tinta.nume], nume: s.expr.nume, args: s.expr.idx })
      return
    }
    if (!s.bucla) {
      yield* this.atribUnu(s)
      return
    }
    const de = this.indice(s.bucla.de)
    const la = this.indice(s.bucla.la)
    this.bucle.push(s.bucla.var)
    for (let k = de; k <= la; k++) {
      this.trece(s.bucla.var)
      this.env.set(s.bucla.var, scalar(k))
      this.date.delete(s.bucla.var)
      yield* this.atribUnu(s)
    }
    this.trece(s.bucla.var)
    this.bucle.pop()
  }

  private *atribUnu(s: Extract<Instr, { tip: 'atrib' }>): Generator<Pas, void, undefined> {
    this.citite = []
    this.uita()
    this.rotunjire = undefined
    const inainte = this.acum()
    let v: Valoare
    try {
      v = this.ev(s.expr)
    } catch (e) {
      // pasul de eroare arata ce calcul nu s-a putut face: "a_21 / a_11 = 1 / 0"
      if (e instanceof EroareRulare && !e.formula) e.formula = this.formulaOprita(s)
      throw e
    }
    // aritmetica pe indici si contoare (k ← k + 1, s ← min(m - 1, n)) nu este un flop: nu atinge
    // date, iar rezultatul ei e intreg
    const date = v.tip !== 'scalar' || !Number.isInteger(v.v) || this.atingeDate(s.expr)
    if (!date) this.sterge(inainte)
    const simbolic = latex(s.expr, this, 'simbolic')
    const numeric = latex(s.expr, this, 'numeric')
    // un tablou prea mare nu se scrie in formula; rezultatul lui se vede doar in grila
    const scris = v.tip === 'scalar' || v.d.length <= MAX_DESFASURAT
    // inainte de scriere: in x ← x / 2, tinta este chiar tabloul citit
    const semn = this.cuSemn && scris && !scriseEgal(s.expr, v, this) ? '\\approx' : '='
    const scrise = this.scrie(s.tinta, v)
    if (v.tip === 'scalar' && scrise.length === 0) {
      const nume = s.tinta.tip === 'elem' ? s.tinta.sursa : s.tinta.nume
      if (date) this.date.add(nume)
      else this.date.delete(nume)
    }
    const rezultat = valoareLatex(v, s.tinta.nume, this.numar)
    // eticheta (μ_ik) nu se evalueaza, dar indicii ei trebuie stiuti ca sa apara ca μ_21
    if (s.eticheta) this.indiciTinta(s.eticheta)
    const litera = s.eticheta && norm(s.eticheta.nume)
    if (litera && this.pastrate.has(litera)) {
      for (const c of scrise) {
        c.mult = true
        c.litera = litera
      }
    }
    const eticheta = s.eticheta ? `${this.tintaLatex(s.eticheta)} = ` : ''
    let f = `${this.tintaLatex(s.tinta)} \\leftarrow ${eticheta}${simbolic}`
    if (numeric !== simbolic) f += ` = ${numeric}`
    // un numar dat in pseudocod este deja scris intreg: h ← 0.5 nu mai are nevoie de rezultat
    const dat = s.expr.tip === 'num' || (s.expr.tip === 'neg' && s.expr.a.tip === 'num')
    const frunza = s.expr.tip === 'num' || s.expr.tip === 'var' || s.expr.tip === 'elem' || s.expr.tip === 'felie'
    // o copiere nu are ce ascunde: intrebarea apare doar cand pasul calculeaza ceva
    const calcul = scris ? rezultat !== numeric && !dat : !frunza
    const extra: Partial<Pas> = {}
    if (calcul) extra.intrebare = `${f} = \\;?`
    // cu t cifre, ultima operatie arata si valoarea dinainte de rotunjire: 1 - 10000 = -9999 → -10000
    // ev() poate schimba this.rotunjire; TypeScript nu stie, deci tipul se reia aici
    const ultima = this.rotunjire as { exact: number; rotunjit: number } | undefined
    const rot = v.tip === 'scalar' && ultima?.rotunjit === v.v ? ultima : undefined
    const exact = rot ? `${fmtCifre(Number(rot.exact.toPrecision(10)), 10)} \\;\\xrightarrow{\\text{${mesaj('rotunjitLa', this.cifre ?? 0)}}}\\; ` : ''
    // valoarea rotunjita se scrie cu toate cele t cifre ale ei, nu cu cele 4 ale formulei
    const afisat = rot ? fmtCifre(rot.rotunjit, Math.max(this.cifre ?? 4, 4)) : rezultat
    if (calcul && scris && rezultat !== simbolic) f += ` ${semn} ${exact}${afisat}`
    extra.formula = f
    yield this.pas('atrib', s.linie, [...this.citite, ...scrise], extra)
  }

  // Formula unei atribuiri a carei expresie nu s-a putut evalua: partea simbolica si, daca se poate
  // scrie, cea cu valorile inlocuite. Fara rezultat.
  private formulaOprita(s: Extract<Instr, { tip: 'atrib' }>): string | undefined {
    try {
      // indicii tintei trebuie stiuti, ca ea sa apara ca a_21, nu ca a_ik
      this.indiciTinta(s.tinta)
      const simbolic = latex(s.expr, this, 'simbolic')
      let f = `${this.tintaLatex(s.tinta)} \\leftarrow ${simbolic}`
      try {
        const numeric = latex(s.expr, this, 'numeric')
        if (numeric !== simbolic) f += ` = ${numeric}`
      } catch {
        // valorile nu se pot scrie (un indice in afara tabloului): ramane forma simbolica
      }
      return f
    } catch {
      return undefined
    }
  }

  // Tinta atribuirii, in culoarea „scris”, fara albastrul pe care l-ar primi ca element citit.
  private tintaLatex(t: Tinta): string {
    const inainte = this.culori
    this.culori = false
    const s = latex(t, this, 'simbolic')
    this.culori = inainte
    return inainte ? colorat(s, ROL.scris) : s
  }

  // Evalueaza indicii unei tinte sau ai unei etichete, ca sa apara cu valorile lor: μ_21, μ(2:3, 1).
  private indiciTinta(t: Tinta): void {
    if (t.tip === 'var') return
    for (const x of t.idx) if (x) for (const e of x.tip === 'interval' ? [x.de, x.la] : [x]) this.indice(e)
  }

  private rezolva(nume: string): string {
    const a = this.alias.get(nume)
    if (a) return a
    if (this.env.has(nume)) return nume
    const mare = nume.toUpperCase()
    if (this.env.has(mare)) return mare
    return nume
  }

  private celula(e: Tinta): { nume: string; tablou?: Tablou; i: number; j?: number } {
    if (e.tip !== 'elem') throw this.eroare(mesaj('seAsteptaElement'))
    const nume = this.tablouElem(e)
    const tab = this.env.get(nume)
    if (!esteTablou(tab)) return { nume, i: 0 }
    const idx = e.idx.map((x) => this.indice(x))
    if (tab.tip === 'vector') {
      if (idx.length !== 1) throw this.eroare(mesaj('vectorUnIndice', e.sursa, nume))
      const [i] = idx
      if (i < 1 || i > tab.n) throw this.eroare(mesaj('indiceVector', e.sursa, i, nume, tab.n))
      return { nume, tablou: tab, i }
    }
    if (idx.length !== 2) throw this.eroare(mesaj('matriceDoiIndici', e.sursa, nume))
    const [i, j] = idx
    if (i < 1 || i > tab.m || j < 1 || j > tab.n) throw this.eroare(mesaj('pozitieMatrice', e.sursa, i, j, nume, tab.m, tab.n))
    return { nume, tablou: tab, i, j }
  }

  private scrieCelula(nume: string, t: Tablou, nou: number, i: number, j?: number): void {
    this.scrieri.push({ nume, i, j, vechi: citeste(t, i, j), nou })
    scrie(t, nou, i, j)
    // cu alta valoare in ea, celula nu mai este pivotul ales
    if (this.pivot?.celule.some((c) => aceeasiCelula(c, { nume, i, j }))) this.pivot = undefined
  }

  private punTablou(nume: string, nou: Tablou): void {
    const vechi = this.env.get(nume)
    this.env.set(nume, nou)
    this.noi[nume] = { nou: cloneaza(nou), vechi: esteTablou(vechi) ? vechi : undefined }
    // in tabloul nou, la locul pivotului sta altceva
    if (this.pivot?.celule.some((c) => c.nume === nume)) this.pivot = undefined
  }

  private punScalar(nume: string, v: Scalar): void {
    const vechi = this.env.get(nume)
    this.scalarScris = { nume, vechi: vechi?.tip === 'scalar' ? vechi.v : undefined }
    this.env.set(nume, v)
  }

  private scrie(t: Tinta, v: Valoare): Celula[] {
    if (t.tip === 'felie') {
      // A(k+1:n, k) ← ...: un numar umple blocul, un vector sau o matrice trebuie sa aiba forma lui
      const r = this.regiune(t)
      // aceeasi forma (o linie de 2 intra si intr-un bloc 1 x 2), iar pe o linie sau o coloana orice
      // vector de lungimea ei
      const f = formaDin(v)
      const seamana = (f.m === r.m && f.n === r.n) || (r.fel !== 'matrice' && (v.tip === 'vector' || v.tip === 'rand') && v.n === r.celule.length)
      if (v.tip !== 'scalar' && !seamana) throw this.eroare(mesaj('blocDimensiuni', t.nume, textForma({ tip: r.fel, m: r.m, n: r.n }), textForma(formaDin(v))))
      return r.celule.map(([i, j], k) => {
        this.scrieCelula(r.nume, r.tab, v.tip === 'scalar' ? v.v : v.d[k], i, j)
        return { nume: r.nume, i, j, rol: 'scris' as const }
      })
    }
    if (t.tip === 'elem') {
      const c = this.celula(t)
      if (!c.tablou) {
        if (v.tip !== 'scalar') throw this.eroare(mesaj('nuEsteTablouFie', t.sursa))
        this.punScalar(t.sursa, v)
        return []
      }
      if (v.tip !== 'scalar') throw this.eroare(mesaj('doarNumar', t.sursa))
      this.scrieCelula(c.nume, c.tablou, v.v, c.i, c.j)
      return [{ nume: c.nume, i: c.i, j: c.j, rol: 'scris' }]
    }
    const existent = this.env.get(t.nume)
    if (v.tip === 'scalar') {
      if (esteTablou(existent)) {
        for (const c of toateCelulele(t.nume, existent, 'scris')) this.scrieCelula(t.nume, existent, v.v, c.i, c.j)
        return toateCelulele(t.nume, existent, 'scris')
      }
      this.punScalar(t.nume, v)
      return []
    }
    const nou: Tablou = v.tip === 'rand' ? { tip: 'vector', n: v.n, d: [...v.d] } : cloneaza(v)
    const aceeasiForma = esteTablou(existent) && existent.tip === nou.tip && existent.n === nou.n && (existent.tip === 'vector' || existent.m === (nou as Matrice).m)
    if (esteTablou(existent) && aceeasiForma) {
      for (const c of toateCelulele(t.nume, existent, 'scris')) this.scrieCelula(t.nume, existent, nou.d[(c.i - 1) * (existent.tip === 'matrice' ? existent.n : 1) + ((c.j ?? 1) - 1)], c.i, c.j)
      return toateCelulele(t.nume, existent, 'scris')
    }
    this.punTablou(t.nume, nou)
    return toateCelulele(t.nume, nou, 'scris')
  }

  private local(nume: string): number | undefined {
    for (let k = this.locali.length - 1; k >= 0; k--) {
      const v = this.locali[k].get(nume)
      if (v !== undefined) return v
    }
    return undefined
  }

  // Expresia citeste un tablou (element, felie, tablou intreg) sau parcurge o suma ori un extrem;
  // altfel e aritmetica pe indici si scalari.
  // Expresia citeste date: un tablou, un scalar care tine date sau o suma. Dimensiunile (linii(A)) si
  // argmax dau indici, deci nu sunt date.
  private atingeDate(e: Expr): boolean {
    switch (e.tip) {
      case 'num':
        return false
      case 'var':
        return this.local(e.nume) === undefined && (esteTablou(this.env.get(this.rezolva(e.nume))) || this.date.has(e.nume))
      case 'elem':
        return this.eCelula(e) || this.date.has(e.sursa)
      case 'felie':
      case 'suma':
        return true
      case 'extrem':
        return e.fel === 'max' || e.fel === 'min'
      case 'bin':
      case 'cmp':
      case 'logic':
        return this.atingeDate(e.a) || this.atingeDate(e.b)
      case 'neg':
      case 'abs':
      case 'norma':
      case 'transp':
        return this.atingeDate(e.a)
      case 'apel':
        return e.nume !== 'linii' && e.nume !== 'coloane' && e.nume !== 'lungime' && e.args.some((x) => this.atingeDate(x))
    }
  }

  // Indicii si limitele buclelor: intregi, fara flopi numarati.
  private indice(e: Expr): number {
    const inainte = this.numaraFlopi
    this.numaraFlopi = false
    let v: Valoare
    try {
      v = this.ev(e)
    } finally {
      this.numaraFlopi = inainte
    }
    if (v.tip !== 'scalar') throw this.eroare(mesaj('indiceNumar'))
    if (!Number.isInteger(v.v)) throw this.eroare(mesaj('indiceIntreg', numarText(v.v)))
    return v.v
  }

  // Rotunjirea la `cifre` cifre semnificative, dupa fiecare operatie; fara `cifre`, numarul ramane.
  private fl(x: number): number {
    return this.cifre ? Number(x.toPrecision(this.cifre)) : x
  }

  // Rezultatul unei operatii dintr-o suma sau dintre tablouri: rotunjit, iar o depasire opreste
  // rularea, ca la operatiile dintre numere.
  private rezultat(x: number): number {
    const r = this.fl(x)
    if (!Number.isFinite(r)) throw this.eroare(mesaj('rezultatInfinit'))
    return r
  }

  // Un flop cu operanzii a si b. Este irosit cand unul dintre ei este exact zero: rezultatul se stie
  // fara calcul. O impartire la zero nu ajunge sa aiba rezultat, deci acolo conteaza doar a.
  private flop(a: number, b: number, op?: string): void {
    if (!this.numaraFlopi) return
    this.flopi++
    if (a === 0 || (b === 0 && op !== '/')) this.irositi++
  }

  // Cei doi contori, pentru aritmetica ce se dovedeste a fi pe indici si contoare: se dau inapoi impreuna.
  private acum(): { flopi: number; irositi: number } {
    return { flopi: this.flopi, irositi: this.irositi }
  }

  private sterge(inainte: { flopi: number; irositi: number }): void {
    this.flopi = inainte.flopi
    this.irositi = inainte.irositi
  }

  // Σ x(k) y(k), k = 0 : nr - 1: nr inmultiri si nr - 1 adunari, fiecare rotunjita
  private sumaProduse(nr: number, x: (k: number) => number, y: (k: number) => number): number {
    let s = 0
    for (let k = 0; k < nr; k++) {
      this.flop(x(k), y(k))
      const p = this.rezultat(x(k) * y(k))
      if (k > 0) this.flop(s, p)
      s = this.rezultat(s + p)
    }
    return s
  }

  private scalarDin(v: Valoare, ce: string): number {
    if (v.tip !== 'scalar') throw this.eroare(mesaj('seAsteptaNumar', ce, descrie(v)))
    return v.v
  }

  private ev(e: Expr): Valoare {
    const v = this.evNod(e)
    this.valori.set(e, v)
    return v
  }

  private evNod(e: Expr): Valoare {
    switch (e.tip) {
      case 'num':
        return scalar(e.v)
      case 'var': {
        const l = this.local(e.nume)
        if (l !== undefined) return scalar(l)
        const nume = this.rezolva(e.nume)
        const v = this.env.get(nume)
        if (!v) throw this.eroare(mesaj('nedefinita', e.nume))
        if (esteTablou(v)) this.citite.push(...toateCelulele(nume, v, 'citit'))
        return v
      }
      case 'elem': {
        const c = this.celula(e)
        if (!c.tablou) {
          const s = this.local(e.sursa) ?? this.env.get(e.sursa)
          if (s === undefined) throw this.eroare(mesaj('nedefinit', e.sursa))
          return typeof s === 'number' ? scalar(s) : s
        }
        this.citite.push({ nume: c.nume, i: c.i, j: c.j, rol: 'citit' })
        return scalar(citeste(c.tablou, c.i, c.j))
      }
      case 'felie':
        return this.felie(e)
      case 'bin': {
        const a = this.ev(e.a)
        const inainte = this.citite.length
        const b = this.ev(e.b)
        if (e.op === '/' && e.b.tip === 'elem') {
          for (let k = inainte; k < this.citite.length; k++) this.citite[k].rol = 'pivot'
          // ultima celula citita este impartitorul; cele de dinaintea ei tin de indicii lui
          this.tinePivot(e.b, this.citite.slice(inainte).slice(-1))
        }
        const flopi = this.flopi
        // a - Σ pe un interval gol este a - 0: nicio operatie de facut
        const numara = this.numaraFlopi
        if ((e.op === '+' || e.op === '-') && (this.goale.has(e.a) || this.goale.has(e.b))) this.numaraFlopi = false
        let r: Valoare
        try {
          r = this.aritm(e.op, a, b)
        } finally {
          this.numaraFlopi = numara
        }
        if (e.op !== '^' && (a.tip !== 'scalar' || b.tip !== 'scalar')) this.noteaza(felBinar(e.op, a, b), e, [a, b], r, this.flopi - flopi)
        return r
      }
      case 'neg': {
        const a = this.ev(e.a)
        if (a.tip === 'scalar') return scalar(-a.v)
        return { ...a, d: a.d.map((x) => -x) }
      }
      case 'abs':
        return scalar(Math.abs(this.scalarDin(this.ev(e.a), mesaj('modulul'))))
      case 'norma': {
        const a = this.ev(e.a)
        if (a.tip === 'scalar') return scalar(Math.abs(a.v))
        // in curs ‖A‖ fara indice este norma spectrala; aici se calculeaza doar ‖A‖_F
        if (a.tip === 'matrice' && a.m > 1 && a.n > 1 && !e.F) throw this.eroare(mesaj('normaMatrice'))
        const flopi = this.flopi
        const element = (k: number) => a.d[k]
        // n inmultiri si n - 1 adunari; radicalul se numara separat, ca in curs
        const r = scalar(this.fl(Math.sqrt(this.sumaProduse(a.d.length, element, element))))
        this.noteaza(a.tip === 'matrice' ? 'frobenius' : 'norma', e, [a], r, this.flopi - flopi)
        return r
      }
      case 'transp': {
        const a = this.ev(e.a)
        if (a.tip === 'vector') return { tip: 'rand', n: a.n, d: [...a.d] }
        if (a.tip === 'rand') return { tip: 'vector', n: a.n, d: [...a.d] }
        if (a.tip === 'scalar') return a
        const t = matriceNoua(a.n, a.m)
        for (let i = 1; i <= a.m; i++) for (let j = 1; j <= a.n; j++) scrie(t, citeste(a, i, j), j, i)
        this.noteaza('transpusa', e, [a], t, 0)
        return t
      }
      case 'apel': {
        // argumentele functiilor de dimensiune nu sunt citiri de celule
        if (e.nume === 'linii' || e.nume === 'coloane' || e.nume === 'lungime') {
          const inainte = this.citite.length
          const v = this.apel(e.nume, e.args.map((x) => this.ev(x)))
          this.citite.length = inainte
          return v
        }
        return this.apel(e.nume, e.args.map((x) => this.ev(x)))
      }
      case 'suma': {
        const de = this.indice(e.de)
        const la = this.indice(e.la)
        if (de > la) {
          this.fixeazaIndici(e.corp, new Set([e.var]))
          this.goale.add(e)
        } else this.goale.delete(e)
        let s = 0
        let scrisa: Rational | null = [0n, 1n]
        const termeni: string[] = []
        for (let k = de; k <= la; k++) {
          this.locali.push(new Map([[e.var, k]]))
          const t = this.scalarDin(this.ev(e.corp), mesaj('termenulSumei'))
          termeni.push(latex(e.corp, this, 'numeric'))
          if (this.cuSemn && scrisa) {
            const x = valoareScrisa(e.corp, this)
            scrisa = x && aduna(scrisa, x.d[0])
          }
          this.locali.pop()
          if (k > de) this.flop(s, t)
          s = this.rezultat(s + t)
        }
        this.termeniSume.set(e, termeni)
        this.sume.set(e, scrisa)
        return scalar(s)
      }
      case 'extrem': {
        const de = this.indice(e.de)
        const la = this.indice(e.la)
        let bun: number | undefined
        let unde = de
        // celulele citite pentru termenul castigator: [inceput, sfarsit) in this.citite
        let alese: [number, number] = [0, 0]
        const termeni: string[] = []
        for (let k = de; k <= la; k++) {
          const inceput = this.citite.length
          this.locali.push(new Map([[e.var, k]]))
          const t = this.scalarDin(this.ev(e.corp), e.fel)
          this.locali.pop()
          termeni.push(this.numar(t))
          const maxim = e.fel === 'max' || e.fel === 'argmax'
          if (bun === undefined || (maxim ? t > bun : t < bun)) {
            bun = t
            unde = k
            alese = [inceput, this.citite.length]
          }
        }
        this.termeniSume.set(e, termeni)
        if (bun === undefined) throw this.eroare(mesaj('intervalGol', e.fel))
        // elementul gasit de argmax este pivotul ales; se vede rosu in grila
        if (e.fel === 'argmax' || e.fel === 'argmin') {
          for (let k = alese[0]; k < alese[1]; k++) this.citite[k].rol = 'pivot'
          this.tinePivot(e, this.citite.slice(...alese))
        }
        return scalar(e.fel === 'argmax' || e.fel === 'argmin' ? unde : bun)
      }
      case 'cmp': {
        // Fiecare parte se judeca singura: aritmetica unei parti care nu atinge date (k + 1 in
        // p_k = k + 1 sau in k + 1 < n) este pe indici si contoare si nu numara flopi.
        const parte = (x: Expr): number => {
          const inainte = this.acum()
          const v = this.scalarDin(this.ev(x), mesaj('comparatia'))
          if (!this.atingeDate(x)) this.sterge(inainte)
          return v
        }
        const a = parte(e.a)
        const b = parte(e.b)
        const r =
          e.op === '<' ? a < b : e.op === '>' ? a > b : e.op === '≤' ? a <= b : e.op === '≥' ? a >= b : e.op === '=' ? a === b : a !== b
        return scalar(r ? 1 : 0)
      }
      case 'logic': {
        const a = this.ev(e.a)
        // Prima parte hotaraste singura cand e falsa la "și" sau adevarata la "sau": a doua nu se
        // mai evalueaza. Ramane fara valoare, cu indicii la zi, ca formula s-o arate cum e scrisa.
        if ((a.tip === 'scalar' && a.v !== 0) === (e.op === 'sau')) {
          this.valori.delete(e.b)
          this.fixeazaIndici(e.b, new Set())
          return a
        }
        return this.ev(e.b)
      }
    }
  }

  // Celulele unui bloc A(k:m, k), in ordinea pe linii. Forma o da scrierea, nu valorile:
  // A(i, a:b) este o linie, A(a:b, j) o coloana, A(a:b, c:d) o matrice, chiar si cu o singura linie.
  private regiune(e: Extract<Expr, { tip: 'felie' }>): { nume: string; tab: Tablou; celule: [number, number | undefined][]; fel: 'vector' | 'rand' | 'matrice'; m: number; n: number } {
    const nume = this.rezolva(e.nume)
    const tab = this.env.get(nume)
    if (!esteTablou(tab)) throw this.eroare(mesaj('nuEsteTablou', e.nume))
    const interval = (x: Expr | { tip: 'interval'; de: Expr; la: Expr } | null, lungime: number): [number, number] => {
      const a = x === null ? 1 : this.indice(x.tip === 'interval' ? x.de : x)
      const b = x === null ? lungime : x.tip === 'interval' ? this.indice(x.la) : a
      if (a <= b && (a < 1 || b > lungime)) throw this.eroare(mesaj('blocIese', nume))
      return [a, b]
    }
    const unul = (x: Expr | { tip: 'interval' } | null) => x !== null && x.tip !== 'interval'
    const celule: [number, number | undefined][] = []
    if (tab.tip === 'vector') {
      if (e.idx.length !== 1) throw this.eroare(mesaj('vectorUnIndice', e.nume, nume))
      const [a, b] = interval(e.idx[0], tab.n)
      for (let i = a; i <= b; i++) celule.push([i, undefined])
      return { nume, tab, celule, fel: 'vector', m: celule.length, n: 1 }
    }
    if (e.idx.length !== 2) throw this.eroare(mesaj('matriceDoiIndici', e.nume, nume))
    const [r1, r2] = interval(e.idx[0], tab.m)
    const [c1, c2] = interval(e.idx[1], tab.n)
    for (let i = r1; i <= r2; i++) for (let j = c1; j <= c2; j++) celule.push([i, j])
    const m = Math.max(r2 - r1 + 1, 0)
    const n = Math.max(c2 - c1 + 1, 0)
    if (unul(e.idx[0])) return { nume, tab, celule, fel: 'rand', m: 1, n }
    if (unul(e.idx[1])) return { nume, tab, celule, fel: 'vector', m, n: 1 }
    return { nume, tab, celule, fel: 'matrice', m, n }
  }

  // O suma pe un interval gol nu isi evalueaza termenul, deci indicii lui ar ramane in formula
  // cu valorile de la o evaluare mai veche (a_1j in loc de a_2j). Indicii care nu depind de
  // variabila sumei se evalueaza aici, fara sa conteze ca citiri.
  private fixeazaIndici(e: Expr, legate: Set<string>): void {
    const copii: Expr[] = []
    switch (e.tip) {
      case 'elem': {
        const citite = this.citite.length
        for (const x of e.idx) {
          if (contine(x, legate)) continue
          try {
            this.indice(x)
          } catch {
            // un indice care nu se poate evalua ramane scris cu litere
          }
        }
        this.citite.length = citite
        return
      }
      case 'bin':
      case 'cmp':
      case 'logic':
        copii.push(e.a, e.b)
        break
      case 'neg':
      case 'abs':
      case 'norma':
      case 'transp':
        copii.push(e.a)
        break
      case 'apel':
        copii.push(...e.args)
        break
      case 'suma':
      case 'extrem':
        copii.push(e.corp)
        break
      default:
        return
    }
    for (const c of copii) this.fixeazaIndici(c, legate)
  }

  private felie(e: Extract<Expr, { tip: 'felie' }>): Valoare {
    const r = this.regiune(e)
    const d = r.celule.map(([i, j]) => {
      this.citite.push({ nume: r.nume, i, j, rol: 'citit' })
      return citeste(r.tab, i, j)
    })
    if (r.fel === 'matrice') return { tip: 'matrice', m: r.m, n: r.n, d }
    return { tip: r.fel, n: d.length, d }
  }

  private apel(nume: string, args: Valoare[]): Valoare {
    // dimensiunile unui tablou: linii(A), coloane(A), lungime(x)
    if (nume === 'linii' || nume === 'coloane' || nume === 'lungime') {
      const a = args[0]
      if (!a || a.tip === 'scalar') throw this.eroare(mesaj('functieTablou', numeFunctie(nume)))
      if (nume === 'lungime') return scalar(a.tip === 'matrice' ? a.m * a.n : a.n)
      if (a.tip === 'matrice') return scalar(nume === 'linii' ? a.m : a.n)
      if (a.tip === 'rand') return scalar(nume === 'linii' ? 1 : a.n)
      return scalar(nume === 'linii' ? a.n : 1)
    }
    const nr = args.map((a) => this.scalarDin(a, nume))
    switch (nume) {
      case 'sqrt': {
        if (nr[0] < 0) throw this.eroare(mesaj('radicalNegativ', numarText(nr[0])))
        // radicalul nu este un flop: cursul il numara separat
        return scalar(this.fl(Math.sqrt(nr[0])))
      }
      case 'sgn':
        return scalar(nr[0] >= 0 ? 1 : -1)
      case 'abs':
        return scalar(Math.abs(nr[0]))
      case 'min':
        return scalar(Math.min(...nr))
      case 'max':
        return scalar(Math.max(...nr))
    }
    throw this.eroare(mesaj('functieNecunoscuta', nume))
  }

  private aritm(op: '+' | '-' | '*' | '/' | '^', a: Valoare, b: Valoare): Valoare {
    if (a.tip === 'scalar' && b.tip === 'scalar') {
      this.flop(a.v, b.v, op)
      const r = op === '+' ? a.v + b.v : op === '-' ? a.v - b.v : op === '*' ? a.v * b.v : op === '/' ? a.v / b.v : a.v ** b.v
      if (!Number.isFinite(r)) throw this.eroare(mesaj(op === '/' && b.v === 0 ? 'impartireZero' : 'rezultatInfinit'))
      const rotunjit = this.fl(r)
      if (rotunjit !== r) this.rotunjire = { exact: r, rotunjit }
      return scalar(rotunjit)
    }
    // fiecare element al lui t cu numarul c
    const scaleaza = (t: Vector | Matrice | { tip: 'rand'; n: number; d: number[] }, c: number, f: (x: number) => number) => {
      for (const x of t.d) this.flop(x, c)
      return { ...t, d: t.d.map((x) => this.rezultat(f(x))) }
    }
    if (op === '*') {
      if (a.tip === 'scalar' && b.tip !== 'scalar') return scaleaza(b, a.v, (x) => a.v * x)
      if (b.tip === 'scalar' && a.tip !== 'scalar') return scaleaza(a, b.v, (x) => x * b.v)
      if (a.tip === 'matrice' && b.tip === 'vector') {
        if (a.n !== b.n) throw this.eroare(mesaj('matvecDim', a.m, a.n, b.n))
        const y = vectorNou(a.m)
        for (let i = 1; i <= a.m; i++) y.d[i - 1] = this.sumaProduse(a.n, (k) => citeste(a, i, k + 1), (k) => b.d[k])
        return y
      }
      if (a.tip === 'rand' && b.tip === 'vector') {
        if (a.n !== b.n) throw this.eroare(mesaj('dotDim'))
        return scalar(this.sumaProduse(a.n, (k) => a.d[k], (k) => b.d[k]))
      }
      if (a.tip === 'rand' && b.tip === 'matrice') {
        if (a.n !== b.m) throw this.eroare(mesaj('vecmatDim'))
        const r: number[] = []
        for (let j = 1; j <= b.n; j++) r.push(this.sumaProduse(b.m, (k) => a.d[k], (k) => citeste(b, k + 1, j)))
        return { tip: 'rand', n: b.n, d: r }
      }
      if (a.tip === 'matrice' && b.tip === 'matrice') {
        if (a.n !== b.m) throw this.eroare(mesaj('matmulDim', a.m, a.n, b.m, b.n))
        const c = matriceNoua(a.m, b.n)
        for (let i = 1; i <= a.m; i++)
          for (let j = 1; j <= b.n; j++) scrie(c, this.sumaProduse(a.n, (k) => citeste(a, i, k + 1), (k) => citeste(b, k + 1, j)), i, j)
        return c
      }
      if (a.tip === 'vector' && b.tip === 'rand') {
        const c = matriceNoua(a.n, b.n)
        for (let i = 1; i <= a.n; i++)
          for (let j = 1; j <= b.n; j++) {
            this.flop(a.d[i - 1], b.d[j - 1])
            scrie(c, this.rezultat(a.d[i - 1] * b.d[j - 1]), i, j)
          }
        return c
      }
      if (a.tip === 'vector' && b.tip === 'vector') throw this.eroare(mesaj('vectorOriVector'))
    }
    if (op === '/' && b.tip === 'scalar' && a.tip !== 'scalar') {
      if (b.v === 0) throw this.eroare(mesaj('impartireZero'))
      return scaleaza(a, b.v, (x) => x / b.v)
    }
    if ((op === '+' || op === '-') && a.tip !== 'scalar' && b.tip !== 'scalar' && a.tip === b.tip) {
      // element cu element: aceeasi forma, nu doar acelasi numar de elemente (2 x 3 nu e 3 x 2)
      const fa = formaDin(a)
      const fb = formaDin(b)
      if (fa.m !== fb.m || fa.n !== fb.n) throw this.eroare(mesaj('formeDiferite', mesaj(op === '+' ? 'adunarea' : 'scaderea'), descrie(a), descrie(b)))
      a.d.forEach((x, k) => this.flop(x, b.d[k]))
      return { ...a, d: a.d.map((x, k) => this.rezultat(op === '+' ? x + b.d[k] : x - b.d[k])) }
    }
    throw this.eroare(mesaj('opNesuportata', descrie(a), op, descrie(b)))
  }
}

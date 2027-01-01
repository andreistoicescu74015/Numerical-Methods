// Emite cod Python din arborele sintactic, in stilul laboratoarelor: `import numpy as np`,
// indici de la 0, bucle `for ... in range(...)` pe elemente si `return` cu rezultatele.
//
// Pseudocodul numara de la 1, NumPy de la 0. Variabilele de bucla tin in Python pozitia, adica
// valoarea din pseudocod minus 1. La fel scalarii care primesc doar pozitii (i_k din argmax) si
// tablourile in care se scriu doar pozitii si care se folosesc ca indici (p la GPP). Orice alt
// nume isi pastreaza valoarea din pseudocod, iar cand ajunge indice se scrie `x[k - 1]`. Ce nume
// tin pozitii se afla prin treceri repetate: se porneste de la presupunerea ca toate, si la
// fiecare trecere ies cele care primesc si altceva.
//
// Tipurile numelor (matrice, vector, scalar) se deduc static, ca sa stim cand `A y` e produs
// matrice-vector si `z^T y` produs scalar.
import { estePatrata } from '../natura'
import type { Expr, Instr, Program, Tinta } from './ast'
import { algoritm } from '../biblioteca'
import { EmitatorComun, GRECESTI, SUMA, aceeasi, apelateInLant, inventar, rupe, type Inventar, type OptiuniExport, type TipNume } from './emitator'
import { parseaza } from './parser'

export interface OptiuniPython extends OptiuniExport {
  // liniile care compara rezultatul cu functia standard din NumPy, puse dupa apel; {x} este
  // variabila in care a ajuns rezultatul x, iar {dif} eticheta diferentei
  numpy?: string[]
}

export interface CodPython {
  cod: string
  // liniile functiei singure (decoratorul, def, corp, return), ca sa poata fi pusa intr-un alt fisier
  functie: string[]
  folosesteSgn: boolean
  // numele din pseudocod intoarse de functie, in ordine
  iesiri: string[]
  // tipurile lor, in aceeasi ordine
  tipuriIesiri: TipNume[]
  // dintre ele, cele care tin pozitii numarate de la 0
  indici: string[]
  // numele lor in codul Python (β devine beta)
  iesiriPython: string[]
  // variabilele in care ajung in exemplul de la sfarsit: x_rez cand x este si intrare
  rezultateExemplu: string[]
  // functiile algoritmilor la care se ajunge din ea prin apeluri, dupa id: fiecare o data si dupa
  // cele pe care le apeleaza ea insasi
  apelate: Map<string, CodPython>
}

// cuvintele cheie Python si numele folosite de codul emis, pe care un nume din pseudocod nu le poate lua
const REZERVATE = new Set([
  ...['False', 'None', 'True', 'and', 'as', 'assert', 'async', 'await', 'break', 'class', 'continue', 'def', 'del', 'elif', 'else', 'except'],
  ...['finally', 'for', 'from', 'global', 'if', 'import', 'in', 'is', 'lambda', 'nonlocal', 'not', 'or', 'pass', 'raise', 'return', 'try', 'while', 'with', 'yield'],
  ...['sum', 'min', 'max', 'abs', 'int', 'len', 'np', 'range', 'sgn', 'print', 'float'],
])

const COMENTARII = {
  antet: {
    ro: ['Generat din pseudocod de vizualizatorul de Metode numerice.', 'Indicii pornesc de la 0, ca in NumPy: bucla "k = 1 : n-1" devine', 'range(n - 1), iar a_ij ramane A[i, j].'],
    en: ['Generated from pseudocode by the Numerical Methods visualizer.', 'Indices start at 0, as in NumPy: the loop "k = 1 : n-1" becomes', 'range(n - 1), and a_ij stays A[i, j].'],
  },
  pozitii: { ro: '{0}: pozitii numarate de la 0', en: '{0}: positions counted from 0' },
  copie: { ro: 'copii de lucru in virgula mobila: intrarile raman neschimbate', en: 'floating point working copies: the inputs are left unchanged' },
  peste: { ro: '{0} peste {1}: se citesc si se scriu in {1}', en: '{0} over {1}: read from and written to {1}' },
  sgn: {
    ro: 'sgn(0) = 1 (cartea cursului); np.sign(0) = 0 ar da impartire la 0',
    en: 'sgn(0) = 1 (course book); np.sign(0) = 0 would divide by zero',
  },
  dinPseudocod: { ro: '{0} se da ca in pseudocod, numarat de la 1', en: '{0} is given as in the pseudocode, counted from 1' },
  intreg: { ro: '{0} este un indice numarat de la 1, ca in pseudocod; in NumPy: {0} - 1', en: '{0} is an index counted from 1, as in the pseudocode; in NumPy: {0} - 1' },
  oprire: { ro: 'o impartire la 0, o depasire sau un rezultat nedefinit opreste functia', en: 'a division by 0, an overflow or an undefined result stops the function' },
  oprireNorma: { ro: 'la o norma, depasirea se vede de la NumPy 2.3', en: 'at a norm, the overflow is seen from NumPy 2.3 on' },
  scalarDat: { ro: 'altfel o depasire ar da inf, fara eroare', en: 'otherwise an overflow would give inf, with no error' },
  exemplu: { ro: 'exemplul din vizualizator', en: 'the example from the visualizer' },
  comparatie: { ro: 'comparatia cu NumPy', en: 'comparison with NumPy' },
  diferenta: { ro: 'diferenta maxima fata de NumPy:', en: 'largest difference from NumPy:' },
}

const numarPython = (x: number): string => (Number.isFinite(x) ? String(Object.is(x, -0) ? 0 : x) : `float("${Number.isNaN(x) ? 'nan' : x > 0 ? 'inf' : '-inf'}")`)

function valoarePython(v: number | number[] | number[][]): string {
  if (typeof v === 'number') return numarPython(v)
  const lista = (l: number[]) => `[${l.map(numarPython).join(', ')}]`
  return `np.array(${Array.isArray(v[0]) ? `[${(v as number[][]).map(lista).join(', ')}]` : lista(v as number[])})`
}

// O expresie intreaga scrisa ca suma de termeni cu coeficienti si o constanta, ca "k + 1 - 1"
// sa se tipareasca "k".
interface Afin {
  t: Map<string, number>
  c: number
}

function aduna(a: Afin, b: Afin, semn: 1 | -1): Afin {
  const t = new Map(a.t)
  for (const [s, k] of b.t) t.set(s, (t.get(s) ?? 0) + semn * k)
  return { t, c: a.c + semn * b.c }
}

function ori(a: Afin, f: number): Afin {
  return { t: new Map([...a.t].map(([s, k]) => [s, k * f])), c: a.c * f }
}

function scrieAfin(a: Afin, delta = 0): string {
  const termeni = [...a.t].filter(([, k]) => k !== 0)
  const un = (s: string, k: number) => (Math.abs(k) === 1 ? s : `${Math.abs(k)} * ${s}`)
  const pozitivi = termeni.filter(([, k]) => k > 0)
  const negativi = termeni.filter(([, k]) => k < 0)
  const c = a.c + delta
  let s = pozitivi.map(([x, k]) => un(x, k)).join(' + ')
  for (const [x, k] of negativi) s = s ? `${s} - ${un(x, k)}` : `-${un(x, k)}`
  if (!s) return String(c)
  if (c > 0) return `${s} + ${c}`
  if (c < 0) return `${s} - ${-c}`
  return s
}

// lungimea unei linii de cod, cum o cere PEP 8
const COLOANE = 79

// pozitia parantezei care o inchide pe cea de la `de`
export function perechea(text: string, de: number): number {
  for (let k = de, adancime = 0; k < text.length; k++) {
    if ('(['.includes(text[k])) adancime++
    else if (')]'.includes(text[k]) && --adancime === 0) return k
  }
  return -1
}

// Ce se stie despre nume inaintea unei treceri. Multimile de pozitii si de intregi doar scad
// de la o trecere la alta, deci trecerile se opresc.
interface Stare {
  // scalari, altii decat variabilele de bucla, care primesc doar pozitii
  pozScalari: Set<string>
  // tablouri in care se scriu doar pozitii si care se folosesc ca indici sau primesc pozitia unui argmax
  pozTablouri: Set<string>
  // scalari care primesc doar dimensiuni de tablouri (linii, coloane, lungime): sunt cel putin 1
  dimensiuni: Set<string>
  // nume in care ajunge pozitia unui argmax, direct sau prin alte nume: dovada ca tin pozitii.
  // Multimea creste si se calculeaza prima, ca dovada sa nu se sprijine pe ea insasi.
  siguri: Set<string>
  // scalari care primesc doar valori sigur intregi: se pot folosi in range() si ca indici fara int()
  intregi: Set<string>
  // tablourile aflate la trecerea dinainte, pentru numele citite inainte de locul unde se atribuie
  tipuri: Map<string, TipNume>
}

// numele Python al unei functii: al algoritmului din biblioteca sau al programului
const functiePython = (nume: string): string => nume.replace(/[^\p{L}\p{N}_]/gu, '_')

class Emitator extends EmitatorComun {
  linii: string[] = []
  // atomi despre care se stie ca sunt cel putin 1: m, n si dimensiunile citite din tablouri
  private dimensiuni = new Set<string>()
  // atomi care nu pot fi negativi: pozitiile
  private nenegative = new Set<string>()
  // un element sau un scalar citit aici este folosit ca indice; fals cat se scrie valoarea unei pozitii
  private marcheaza = true
  folosesteSgn = false
  // ce a aflat trecerea
  nonPoz = new Set<string>()
  nonIntreg = new Set<string>()
  nonDimensiune = new Set<string>()
  // tablouri care au primit macar o pozitie adevarata (argmax, un scalar de pozitie), nu doar un contor de bucla
  sursaSigura = new Set<string>()
  indiceTablou = new Set<string>()
  cititAltfel = new Set<string>()
  scalarLaInceput = new Set<string>()
  intrariIntregi = new Set<string>()
  // functiile algoritmilor apelati, emise o data, puse in fisier inaintea functiei programului
  apeluri = new Map<string, CodPython>()

  constructor(
    opt: OptiuniPython,
    private stare: Stare,
    inv: Inventar,
  ) {
    super(opt, inv)
    // numele functiilor apelate raman ale lor: o variabila cu acelasi nume primeste alt nume Python;
    // un nume care e tablou al programului nu e apel, deci nu se rezerva
    for (const id of inv.apeluri) if (!opt.intrari.some((i) => i.nume === id) && !inv.atribuite.has(id) && !inv.declarate.has(id)) this.luate.add(functiePython(id))
    for (const i of opt.intrari) {
      this.tipuri.set(i.nume, i.tip)
      this.nume(i.nume)
    }
    // interpretorul defineste m si n din prima matrice, sau n din primul vector
    const implicite = opt.intrari.some((i) => i.tip === 'matrice') ? ['m', 'n'] : opt.intrari.some((i) => i.tip === 'vector') ? ['n'] : []
    for (const d of implicite) {
      if (!this.tipuri.has(d)) this.tipuri.set(d, 'scalar')
      if (!inv.atribuite.has(d) && !opt.intrari.some((i) => i.nume === d)) this.dimensiuni.add(this.nume(d))
    }
    for (const [n, t] of stare.tipuri) if (!this.tipuri.has(n)) this.tipuri.set(n, t)
    for (const n of inv.nume) this.nume(n)
    for (const n of stare.dimensiuni) this.dimensiuni.add(this.nume(n))
  }

  // p_{k-1} si p_{k+1} devin p_km1 si p_kp1
  protected scrieNume(n: string): string {
    const s = [...n]
      .map((ch) => GRECESTI[ch] ?? ch)
      .join('')
      .replace(/[{}\s]/g, '')
      .replace(/\+/g, 'p')
      .replace(/-/g, 'm')
      .replace(/[^\p{L}\p{N}_]/gu, '_')
    return REZERVATE.has(s) || /^\p{N}/u.test(s) || s === '' ? `${s}_` : s
  }

  // scalarul `nume` tine o pozitie, deci in Python are valoarea din pseudocod minus 1
  private pozitie(nume: string): boolean {
    return this.inv.bucle.has(nume) || this.stare.pozScalari.has(nume)
  }

  // z^T pentru un vector NumPy este tot z
  private faraTranspuneri(e: Expr): Expr {
    while (e.tip === 'transp' && this.tip(e.a) !== 'matrice') e = e.a
    return e
  }

  // expresia e un tablou de pozitii luat intreg sau pe o felie: valorile lui sunt cu 1 mai mici
  private tablouDePozitii(e0: Expr): boolean {
    const e = this.faraTranspuneri(e0)
    if (e.tip !== 'var' && e.tip !== 'felie') return false
    if (e.tip === 'var' && this.local(e.nume)) return false
    const baza = this.rezolva(e.nume)
    return this.esteTablou(baza) && this.stare.pozTablouri.has(baza)
  }

  // tabloul sau felia, fara corectia de 1
  private brut(e0: Expr): string {
    const e = this.faraTranspuneri(e0) as Extract<Expr, { tip: 'var' | 'felie' }>
    return e.tip === 'felie' ? this.felie(e) : this.nume(this.rezolva(e.nume))
  }

  // ---- expresii intregi: indici, capete de bucla, dimensiuni ----

  // valoarea expresiei este o pozitie tinuta ca atare in Python
  private ePozitie(e: Expr): boolean {
    if (e.tip === 'extrem') return e.fel === 'argmax' || e.fel === 'argmin'
    if (e.tip === 'var') return !!this.local(e.nume) || (!this.esteTablou(this.rezolva(e.nume)) && this.pozitie(e.nume))
    if (e.tip === 'elem') {
      const baza = this.tablouElem(e)
      return this.esteTablou(baza) ? this.stare.pozTablouri.has(baza) : this.pozitie(e.sursa)
    }
    return false
  }

  // pozitia vine dintr-un argmax, direct sau printr-un nume in care a ajuns una, nu dintr-un contor de bucla
  private pozitieSigura(e: Expr): boolean {
    if (e.tip === 'extrem') return e.fel === 'argmax' || e.fel === 'argmin'
    if (e.tip === 'var') return !this.local(e.nume) && !this.esteTablou(this.rezolva(e.nume)) && this.stare.siguri.has(e.nume)
    if (e.tip === 'elem') {
      const baza = this.tablouElem(e)
      return this.stare.siguri.has(this.esteTablou(baza) ? baza : e.sursa)
    }
    return false
  }

  // f, cu elementele si scalarii pe care ii citeste socotiti folositi ca indici sau nu
  private cuMarcare<T>(marcheaza: boolean, f: () => T): T {
    const inainte = this.marcheaza
    this.marcheaza = marcheaza
    try {
      return f()
    } finally {
      this.marcheaza = inainte
    }
  }

  // Expresie cu valoare sigur intreaga: numere intregi, pozitii, dimensiuni si scalari care primesc
  // doar astfel de valori, legate prin + - *. Doar pe ele se poate reordona adunarea fara sa se
  // schimbe rotunjirile, si doar ele pot intra in range() si intre paranteze drepte fara int().
  private eIntreg(e: Expr): boolean {
    switch (e.tip) {
      case 'num':
        return Number.isInteger(e.v)
      case 'var':
        return !!this.local(e.nume) || (!this.esteTablou(this.rezolva(e.nume)) && this.stare.intregi.has(e.nume))
      case 'elem': {
        const baza = this.tablouElem(e)
        return this.esteTablou(baza) ? this.stare.pozTablouri.has(baza) : this.stare.intregi.has(e.sursa)
      }
      case 'bin':
        return (e.op === '+' || e.op === '-' || e.op === '*') && this.eIntreg(e.a) && this.eIntreg(e.b)
      case 'neg':
      case 'abs':
        return this.eIntreg(e.a)
      case 'apel':
        if (e.nume === 'linii' || e.nume === 'coloane' || e.nume === 'lungime') return true
        return (e.nume === 'min' || e.nume === 'max') && e.args.every((x) => this.eIntreg(x))
      case 'extrem':
        return e.fel === 'argmax' || e.fel === 'argmin'
      default:
        return false
    }
  }

  // Un scalar ca termen al unei expresii intregi: cu int() daca nu e sigur intreg. Un scalar dat
  // la intrare folosit ca indice se face intreg o data, la inceputul functiei, de la trecerea urmatoare.
  // In valoarea scrisa intr-un tablou nu: la prima trecere orice tablou e presupus de pozitii, deci aici
  // ajunge si un μ real din b_i ← μ - x_i.
  private atomScalar(nume: string): Afin {
    const py = this.nume(nume)
    const sigur = this.stare.intregi.has(nume)
    if (!sigur && this.marcheaza && this.opt.intrari.some((i) => i.nume === nume && i.tip === 'scalar') && !this.inv.atribuite.has(nume) && !this.inv.bucle.has(nume)) this.intrariIntregi.add(nume)
    const atom = sigur ? py : `int(${py})`
    if (this.pozitie(nume)) this.nenegative.add(atom)
    return { t: new Map([[atom, 1]]), c: this.pozitie(nume) ? 1 : 0 }
  }

  private afin(e: Expr): Afin {
    const atom = (s: string, c = 0): Afin => ({ t: new Map([[s, 1]]), c })
    // un atom care tine o pozitie: valoarea lui e atomul plus 1, iar atomul nu e negativ
    const pozitie = (s: string): Afin => {
      this.nenegative.add(s)
      return atom(s, 1)
    }
    switch (e.tip) {
      case 'num':
        if (Number.isInteger(e.v)) return { t: new Map(), c: e.v }
        break
      case 'var': {
        const l = this.local(e.nume)
        if (l) return pozitie(l)
        if (!this.esteTablou(this.rezolva(e.nume))) return this.atomScalar(e.nume)
        break
      }
      case 'elem': {
        const baza = this.tablouElem(e)
        if (!this.esteTablou(baza)) return this.atomScalar(e.sursa)
        if (this.marcheaza) this.indiceTablou.add(baza)
        return this.stare.pozTablouri.has(baza) ? pozitie(this.elem(e)) : atom(`int(${this.elem(e)})`)
      }
      case 'bin':
        if (e.op === '+' || e.op === '-') return aduna(this.afin(e.a), this.afin(e.b), e.op === '+' ? 1 : -1)
        if (e.op === '*' && e.a.tip === 'num' && Number.isInteger(e.a.v)) return ori(this.afin(e.b), e.a.v)
        if (e.op === '*' && e.b.tip === 'num' && Number.isInteger(e.b.v)) return ori(this.afin(e.a), e.b.v)
        break
      case 'neg':
        return ori(this.afin(e.a), -1)
      case 'extrem':
        if (e.fel === 'argmax' || e.fel === 'argmin') return this.afinExtrem(e)
        break
      case 'apel':
        if (e.nume === 'linii' || e.nume === 'coloane' || e.nume === 'lungime') {
          const s = this.apel(e)
          this.dimensiuni.add(s)
          return atom(s)
        }
        if ((e.nume === 'min' || e.nume === 'max') && this.eIntreg(e)) return atom(this.apel(e))
        break
      default:
        break
    }
    return atom(`int(${this.expr(e)})`)
  }

  // valoarea din pseudocod, ca intreg: capatul de sus al unei bucle, o dimensiune
  private intreg(e: Expr, delta = 0): string {
    return scrieAfin(this.afin(e), delta)
  }

  // pozitia de la 0 care corespunde valorii din pseudocod, intr-un loc unde chiar se indexeaza
  private indice(e: Expr): string {
    return this.cuMarcare(true, () => this.intreg(e, -1))
  }

  // valoarea de pastrat intr-un nume care tine pozitii
  private pozitieDe(e: Expr): string {
    return this.cuMarcare(false, () => this.intreg(e, -1))
  }

  // Capatul de sus al unei felii a:b. Cand b poate cobori sub 0 (x(1:i-2) la i = 1) felia e goala
  // in pseudocod, dar un capat negativ in NumPy numara de la sfarsit: se opreste la 0.
  private capat(la: Expr): string {
    const a = this.cuMarcare(true, () => this.afin(la))
    let minim = a.c
    for (const [atom, k] of a.t) {
      if (k === 0) continue
      minim += k < 0 ? -Infinity : this.dimensiuni.has(atom) ? k : this.nenegative.has(atom) ? 0 : -Infinity
    }
    const s = scrieAfin(a)
    if (minim >= 0) return s
    return a.t.size === 0 ? '0' : `max(${s}, 0)`
  }

  private interval(de: Expr, la: Expr, pas?: Expr): string {
    const a = this.indice(de)
    if (!pas) return a === '0' ? `range(${this.intreg(la)})` : `range(${a}, ${this.intreg(la)})`
    if (pas.tip === 'num' || (pas.tip === 'neg' && pas.a.tip === 'num')) {
      const p = pas.tip === 'num' ? pas.v : -(pas.a as Extract<Expr, { tip: 'num' }>).v
      // capatul de sus e inclus in pseudocod: la urcare range se opreste inaintea lui `la`, la coborare inaintea lui `la - 2`
      return `range(${a}, ${this.intreg(la, p > 0 ? 0 : -2)}, ${p})`
    }
    const p = this.intreg(pas)
    return `range(${a}, ${this.intreg(la, -1)} + (1 if ${p} > 0 else -1), ${p})`
  }

  private elem(e: Extract<Expr, { tip: 'elem' }>): string {
    const baza = this.tablouElem(e)
    if (this.esteTablou(baza)) return `${this.nume(baza)}[${e.idx.map((x) => this.indice(x)).join(', ')}]`
    return this.nume(e.sursa)
  }

  private felie(e: Extract<Expr, { tip: 'felie' }>): string {
    const parti = e.idx.map((x) => {
      if (x === null) return ':'
      if (x.tip !== 'interval') return this.indice(x)
      const a = this.indice(x.de)
      return `${a === '0' ? '' : a}:${this.capat(x.la)}`
    })
    return `${this.nume(this.rezolva(e.nume))}[${parti.join(', ')}]`
  }

  private apel(e: Extract<Expr, { tip: 'apel' }>): string {
    const args = e.args.map((a) => this.expr(a))
    // un vector NumPy are o singura axa: liniile unei coloane si coloanele unei linii sunt lungimea lui
    const forma = e.args[0] ? this.tip(e.args[0]) : 'scalar'
    switch (e.nume) {
      case 'sqrt':
        return `np.sqrt(${args[0]})`
      case 'sgn':
        this.folosesteSgn = true
        return `sgn(${args[0]})`
      case 'linii':
        return forma === 'rand' ? '1' : `${args[0]}.shape[0]`
      case 'coloane':
        return forma === 'matrice' ? `${args[0]}.shape[1]` : forma === 'rand' ? `${args[0]}.shape[0]` : '1'
      case 'lungime':
        return `${args[0]}.size`
      default:
        return `${e.nume}(${args.join(', ')})`
    }
  }

  // ---- sume si extreme ----

  // Valoarea din pseudocod a unui argmax sau argmin: capatul de jos plus np.argmax pe o felie cand
  // termenul e |a_ik| sau a_ik; altfel max cu cheie peste range, care da direct pozitia de la 0.
  private afinExtrem(e: Extract<Expr, { tip: 'extrem' }>): Afin {
    const functie = e.fel === 'argmax' ? 'argmax' : 'argmin'
    const peFelie = this.peFelie(e)
    if (peFelie) {
      const { baza, modul, idx, cuVar } = peFelie
      this.cititAltfel.add(baza)
      const de = this.indice(e.de)
      const parti = idx.map((x, k) => (cuVar[k] ? `${de === '0' ? '' : de}:${this.capat(e.la)}` : this.indice(x)))
      const felie = `${this.nume(baza)}[${parti.join(', ')}]`
      const gasit = `np.${functie}(${modul ? `np.abs(${felie})` : felie})`
      this.nenegative.add(gasit)
      return aduna(this.afin(e.de), { t: new Map([[gasit, 1]]), c: 0 }, 1)
    }
    // capetele se scriu inainte ca variabila extremului sa fie legata
    const interval = this.cuMarcare(true, () => this.interval(e.de, e.la))
    const gasit = this.leaga(e.var, (py) => `${e.fel === 'argmax' ? 'max' : 'min'}(${interval}, key=lambda ${py}: ${this.expr(e.corp)})`)
    this.nenegative.add(gasit)
    return { t: new Map([[gasit, 1]]), c: 1 }
  }

  // s = 0, apoi for j in range(...): s = s + termen
  protected scoateSuma(e: Extract<Expr, { tip: 'suma' }>, nivel: number): void {
    const s = this.numeNou(SUMA[this.opt.limba ?? 'ro'])
    this.sume.set(e, s)
    const interval = this.interval(e.de, e.la)
    this.linie(nivel, `${s} = 0`)
    this.leaga(e.var, (py) => {
      this.linie(nivel, `for ${py} in ${interval}:`)
      this.scoateSume(e.corp, nivel + 1)
      this.linie(nivel + 1, `${s} = ${s} + ${this.copil(e.corp, 2)}`)
    })
  }

  // ---- expresii ----

  private prec(e: Expr): number {
    switch (e.tip) {
      // o comparatie sau o conditie compusa folosita ca valoare se scrie float(...), deci e un singur operand
      case 'cmp':
      case 'logic':
        return 5
      case 'bin':
        return e.op === '+' || e.op === '-' ? 1 : e.op === '^' ? 4 : 2
      case 'neg':
        return 3
      case 'var':
        // o pozitie se scrie "k + 1" cand i se cere valoarea
        return this.ePozitie(e) || this.tablouDePozitii(e) ? 1 : 5
      case 'felie':
        return this.tablouDePozitii(e) ? 1 : 5
      case 'elem':
      case 'extrem':
        return this.ePozitie(e) ? 1 : 5
      case 'transp':
        return this.tip(e.a) === 'matrice' ? 5 : this.prec(e.a)
      case 'suma':
        // o suma ramasa in expresie e un apel sum(...); una scoasa e un nume
        return 5
      default:
        return 5
    }
  }

  // Operandul din dreapta primeste paranteze si la aceeasi prioritate: a - (b - c), a * (b * c),
  // u * (u @ x). Altfel Python ar grupa de la stanga si ar schimba rezultatul sau rotunjirile.
  private copil(c: Expr, p: number, dreapta = false, op?: string): string {
    const s = this.expr(c)
    const pc = this.prec(c)
    const paranteze = pc < p || (dreapta && pc === p && p < 5) || (op === '^' && !dreapta && pc < 5)
    return paranteze ? `(${s})` : s
  }

  // valoarea expresiei, ca in pseudocod
  expr(e: Expr): string {
    switch (e.tip) {
      case 'num':
        return String(e.v)
      case 'var': {
        const l = this.local(e.nume)
        if (l) return `${l} + 1`
        const baza = this.rezolva(e.nume)
        if (this.esteTablou(baza)) {
          this.cititAltfel.add(baza)
          return this.stare.pozTablouri.has(baza) ? `${this.nume(baza)} + 1` : this.nume(baza)
        }
        return this.pozitie(e.nume) ? `${this.nume(e.nume)} + 1` : this.nume(e.nume)
      }
      case 'elem': {
        const baza = this.tablouElem(e)
        if (!this.esteTablou(baza)) return this.pozitie(e.sursa) ? `${this.nume(e.sursa)} + 1` : this.nume(e.sursa)
        this.cititAltfel.add(baza)
        return this.stare.pozTablouri.has(baza) ? `${this.elem(e)} + 1` : this.elem(e)
      }
      case 'felie': {
        const baza = this.rezolva(e.nume)
        this.cititAltfel.add(baza)
        return this.stare.pozTablouri.has(baza) && this.esteTablou(baza) ? `${this.felie(e)} + 1` : this.felie(e)
      }
      case 'bin': {
        const p = this.prec(e)
        // k + 1 cu k variabila de bucla: se scrie simplificat, nu "k + 1 + 1"
        if ((e.op === '+' || e.op === '-') && this.eIntreg(e) && !areElem(e)) return scrieAfin(this.afin(e))
        if (e.op === '^') return `${this.copil(e.a, p, false, '^')} ** ${this.copil(e.b, p, true, '^')}`
        if (e.op === '*') {
          const ta = this.tip(e.a)
          const tb = this.tip(e.b)
          if (ta === 'vector' && tb === 'rand') return `np.outer(${this.expr(e.a)}, ${this.expr(e.b)})`
          if (ta !== 'scalar' && tb !== 'scalar') return `${this.copil(e.a, p, false, '*')} @ ${this.copil(e.b, p, true, '*')}`
        }
        return `${this.copil(e.a, p, false, e.op)} ${e.op} ${this.copil(e.b, p, true, e.op)}`
      }
      case 'neg':
        return `-${this.copil(e.a, 3)}`
      case 'abs':
        return `abs(${this.expr(e.a)})`
      case 'norma':
        if (this.tip(e.a) === 'scalar') return `abs(${this.expr(e.a)})`
        return e.F ? `np.linalg.norm(${this.expr(e.a)}, 'fro')` : `np.linalg.norm(${this.expr(e.a)})`
      case 'transp':
        // un vector NumPy are o singura axa: z^T y se scrie z @ y
        return this.tip(e.a) === 'matrice' ? `${this.copil(e.a, 5)}.T` : this.expr(e.a)
      case 'apel':
        return this.apel(e)
      case 'suma': {
        const scoasa = this.sume.get(e)
        if (scoasa) return scoasa
        const interval = this.interval(e.de, e.la)
        return this.leaga(e.var, (py) => `sum(${this.expr(e.corp)} for ${py} in ${interval})`)
      }
      case 'extrem': {
        if (e.fel === 'argmax' || e.fel === 'argmin') return scrieAfin(this.afin(e))
        const interval = this.interval(e.de, e.la)
        return this.leaga(e.var, (py) => `${e.fel}(${this.expr(e.corp)} for ${py} in ${interval})`)
      }
      case 'cmp':
      case 'logic':
        // ca valoare, o comparatie da 1 sau 0, ca in interpretor; un bool NumPy ar aduna logic
        // (True + True este True) si nu s-ar putea scadea
        return `float(${this.conditie(e)})`
    }
  }

  // comparatia goala, pentru conditia unui "daca" sau "cat timp"
  private comparatie(e: Extract<Expr, { tip: 'cmp' }>): string {
    const OP: Record<string, string> = { '<': '<', '>': '>', '≤': '<=', '≥': '>=', '=': '==', '≠': '!=' }
    return `${this.copil(e.a, 1)} ${OP[e.op]} ${this.copil(e.b, 1)}`
  }

  // "și" si "sau" devin and si or, care in Python se leaga si se evalueaza la fel: paranteze cere
  // doar un "sau" aflat intr-un "și"
  private conditie(e: Expr): string {
    if (e.tip === 'cmp') return this.comparatie(e)
    if (e.tip !== 'logic') return this.expr(e)
    const parte = (x: Expr) => (e.op === 'si' && x.tip === 'logic' && x.op === 'sau' ? `(${this.conditie(x)})` : this.conditie(x))
    return `${parte(e.a)} ${e.op === 'si' ? 'and' : 'or'} ${parte(e.b)}`
  }

  // ---- instructiuni ----

  // O atribuire mai lunga de 79 de coloane isi scrie membrul drept intre paranteze, unde Python lasa o
  // linie noua la orice spatiu; un apel le are deja pe ale lui. Restul liniilor raman intregi.
  private linie(nivel: number, text: string): void {
    const alineat = '    '.repeat(nivel)
    // " = " dintr-un mesaj sau dintr-un comentariu nu este o atribuire
    const stanga = alineat.length + text.length > COLOANE ? /^[^"'#]*? = /.exec(text)?.[0] : undefined
    if (!stanga) {
      this.linii.push(`${alineat}${text}`)
      return
    }
    const dreapta = text.slice(stanga.length)
    const apel = /^[\p{L}\p{N}_.]+\(/u.exec(dreapta)?.[0]
    const totApel = apel && perechea(dreapta, apel.length - 1) === dreapta.length - 1
    const bucati = totApel ? rupe(dreapta.slice(apel.length, -1), COLOANE - alineat.length - 4) : rupe(dreapta, COLOANE - alineat.length - 4)
    this.linii.push(`${alineat}${stanga}${totApel ? apel : '('}`, ...bucati.map((x) => `${alineat}    ${x}`), `${alineat})`)
  }

  bloc(instr: Instr[], nivel: number): void {
    const inainte = this.linii.length
    for (const s of instr) this.instr(s, nivel)
    // un bloc doar cu comentarii nu e un bloc pentru Python
    if (this.linii.slice(inainte).every((l) => l.trimStart().startsWith('#'))) this.linie(nivel, 'pass')
  }

  private instr(s: Instr, nivel: number): void {
    this.sume.clear()
    this.ajutatoare.clear()
    switch (s.tip) {
      case 'peste':
        for (const n of s.nume) {
          this.alias.set(n, s.tinta)
          this.alias.set(n.toLowerCase(), s.tinta)
          this.alias.set(n.toUpperCase(), s.tinta)
        }
        this.linie(nivel, `# ${this.comentariu('peste', s.nume.map((n) => this.nume(n)).join(', '), this.nume(s.tinta))}`)
        return
      case 'fie':
        for (const d of s.decl) {
          this.tipuri.set(d.nume, d.dims.length === 1 ? 'vector' : 'matrice')
          const dims = d.dims.map((x) => this.intreg(x))
          const forma = dims.length === 1 ? dims[0] : `(${dims.join(', ')})`
          this.noteazaScris(d.nume)
          if (!this.stare.pozTablouri.has(d.nume)) {
            this.linie(nivel, `${this.nume(d.nume)} = np.zeros(${forma})`)
            continue
          }
          // Zeroul din pseudocod este pozitia -1. Zerourile raman doar cand o bucla scrie apoi
          // fiecare element, ca la p in GPP.
          const scrisTot = d.dims.length === 1 && (this.inv.acoperite.get(d.nume) ?? []).includes(JSON.stringify(d.dims[0]))
          this.linie(nivel, scrisTot ? `${this.nume(d.nume)} = np.zeros(${forma}, dtype=int)` : `${this.nume(d.nume)} = np.full(${forma}, -1)`)
        }
        return
      case 'atrib': {
        if (s.bucla) {
          this.linie(nivel, `for ${this.nume(s.bucla.var)} in ${this.interval(s.bucla.de, s.bucla.la)}:`)
          this.tipuri.set(s.bucla.var, 'scalar')
          this.bucle.push(this.nume(s.bucla.var))
          this.atrib(s, nivel + 1)
          this.bucle.pop()
        } else this.atrib(s, nivel)
        return
      }
      case 'schimb': {
        // Indicii care depind de tablourile schimbate se calculeaza inainte: in p_k ↔ p_{p_k},
        // Python ar citi al doilea indice dupa ce a scris deja p[k].
        const baze = [s.a, s.b].flatMap((t) => (t.tip === 'elem' ? [this.tablouElem(t)] : []))
        const tinta = (t: Tinta): string => {
          if (t.tip !== 'elem' || !this.esteTablou(this.tablouElem(t))) return this.tinta(t)
          const baza = this.tablouElem(t)
          this.noteazaScris(baza)
          const idx = t.idx.map((x) => {
            if (!this.pomenesteTablou(x, baze)) return this.indice(x)
            const poz = this.numeNou('poz')
            this.linie(nivel, `${poz} = ${this.indice(x)}`)
            return poz
          })
          return `${this.nume(baza)}[${idx.join(', ')}]`
        }
        const a = tinta(s.a)
        const b = tinta(s.b)
        this.linie(nivel, `${a}, ${b} = ${b}, ${a}`)
        return
      }
      case 'pentru': {
        this.linie(nivel, `for ${this.nume(s.var)} in ${this.interval(s.de, s.la, s.pas)}:`)
        this.tipuri.set(s.var, 'scalar')
        this.bucle.push(this.nume(s.var))
        this.bloc(s.corp, nivel + 1)
        this.bucle.pop()
        return
      }
      case 'daca':
        this.scoateSume(s.cond, nivel)
        this.linie(nivel, `if ${this.conditie(s.cond)}:`)
        this.bloc(s.atunci, nivel + 1)
        if (s.altfel) {
          this.linie(nivel, 'else:')
          this.bloc(s.altfel, nivel + 1)
        }
        return
      case 'cattimp':
        // conditia se reevalueaza la fiecare iteratie, deci sumele ei raman in expresie
        this.linie(nivel, `while ${this.conditie(s.cond)}:`)
        this.bloc(s.corp, nivel + 1)
        return
      case 'stop':
        this.linie(nivel, `raise RuntimeError(${JSON.stringify(s.mesaj ?? 'stop')})`)
        return
      case 'iesire':
        // iesirile functiei se stiu abia dupa tot corpul: emitePython le adauga acestei linii
        this.linie(nivel, 'return')
        return
      case 'tipareste':
        this.linie(nivel, `print(${JSON.stringify(s.mesaj)})`)
        return
      case 'apel': {
        const alg = algoritm(s.nume)
        if (!alg) return
        let cod = this.apeluri.get(s.nume)
        if (!cod) {
          cod = emitePython(parseaza(alg.sursa), { nume: alg.id, intrari: alg.intrari.map((i) => ({ nume: i.nume, tip: i.tip })), iesiri: alg.iesiri, patrata: estePatrata(alg.intrari.find((i) => i.tip === 'matrice')?.natura), limba: this.opt.limba })
          this.apeluri.set(s.nume, cod)
        }
        for (const a of s.args) this.scoateSume(a, nivel)
        s.tinte.forEach((t, k) => {
          const tip = cod.tipuriIesiri[k] ?? 'scalar'
          this.tipuri.set(t, tip === 'rand' ? 'vector' : tip)
          this.noteazaScris(t)
          // iesirea tine pozitii numarate de la 0 doar daca functia apelata o intoarce asa (p din GPP)
          if (cod.indici.includes(alg.iesiri[k])) this.sursaSigura.add(t)
          else this.nonPoz.add(t)
          if (tip === 'scalar') {
            this.nonIntreg.add(t)
            this.nonDimensiune.add(t)
            this.scalarLaInceput.add(t)
          }
        })
        // functia apelata intoarce toate iesirile algoritmului; cu mai putine tinte se iau primele,
        // ca in interpretor
        const primele = s.tinte.length < cod.iesiri.length ? (s.tinte.length === 1 ? '[0]' : `[:${s.tinte.length}]`) : ''
        this.linie(nivel, `${s.tinte.map((t) => this.nume(t)).join(', ')} = ${functiePython(alg.id)}(${s.args.map((a) => this.expr(a)).join(', ')})${primele}`)
        // o iesire intoarsa ca pozitii de la 0 pe care programul nu o tine ca pozitii (o scrie apoi
        // cu valori) trece la valorile din pseudocod
        s.tinte.forEach((t, k) => {
          if (!cod.indici.includes(alg.iesiri[k])) return
          const tip = cod.tipuriIesiri[k]
          const tablou = tip === 'matrice' || tip === 'vector' || tip === 'rand'
          if (tablou ? !this.stare.pozTablouri.has(t) : !this.pozitie(t)) this.linie(nivel, `${this.nume(t)} = ${this.nume(t)} + 1`)
        })
        return
      }
    }
  }

  // valoarea de scris intr-un tablou de pozitii: o copie a altor pozitii sau o pozitie
  private caPozitii(e: Expr): string {
    if (this.tablouDePozitii(e)) return this.brut(e)
    return this.pozitieDe(e)
  }

  private tinta(t: Tinta): string {
    if (t.tip === 'elem') {
      const baza = this.tablouElem(t)
      if (this.esteTablou(baza)) this.noteazaScris(baza)
      return this.elem(t)
    }
    if (t.tip === 'felie') {
      this.noteazaScris(this.rezolva(t.nume))
      return this.felie(t)
    }
    return this.nume(t.nume)
  }

  private atrib(s: Extract<Instr, { tip: 'atrib' }>, nivel: number): void {
    const apel = this.caApel(s)
    if (apel) {
      this.instr(apel, nivel)
      return
    }
    this.scoateSume(s.expr, nivel)
    const tipExpr = this.tip(s.expr)
    if (s.tinta.tip === 'felie') {
      const baza = this.rezolva(s.tinta.nume)
      const cuPozitii = tipExpr === 'scalar' ? this.ePozitie(s.expr) : this.tablouDePozitii(s.expr)
      if (!cuPozitii) this.nonPoz.add(baza)
      this.linie(nivel, `${this.tinta(s.tinta)} = ${this.stare.pozTablouri.has(baza) ? this.caPozitii(s.expr) : this.expr(s.expr)}`)
      return
    }
    if (s.tinta.tip === 'elem' && this.esteTablou(this.tablouElem(s.tinta))) {
      const baza = this.tablouElem(s.tinta)
      if (!this.ePozitie(s.expr)) this.nonPoz.add(baza)
      if (this.pozitieSigura(s.expr)) this.sursaSigura.add(baza)
      const valoare = this.stare.pozTablouri.has(baza) ? this.pozitieDe(s.expr) : this.expr(s.expr)
      this.linie(nivel, `${this.tinta(s.tinta)} = ${valoare}`)
      return
    }
    // o variabila se scrie sub numele ei, fara cautarea literei mari (ca in interpretor)
    const nume = s.tinta.tip === 'elem' ? s.tinta.sursa : s.tinta.nume
    if (tipExpr !== 'scalar') {
      // copia unui tablou de pozitii poate ramane tablou de pozitii, cu valorile numarate de la 0
      const copie = this.tablouDePozitii(s.expr)
      if (!copie) this.nonPoz.add(nume)
      else this.sursaSigura.add(nume)
      let valoare = copie && this.stare.pozTablouri.has(nume) ? this.brut(s.expr) : this.expr(s.expr)
      // un nume, un bloc sau o transpusa sunt in NumPy vederi peste aceleasi date: se copiaza
      const vedere = (e: Expr): boolean => e.tip === 'var' || e.tip === 'felie' || (e.tip === 'transp' && vedere(e.a))
      if (vedere(s.expr) && !(copie && !this.stare.pozTablouri.has(nume))) valoare += '.copy()'
      this.tipuri.set(nume, tipExpr === 'rand' ? 'vector' : tipExpr)
      this.noteazaScris(nume)
      this.linie(nivel, `${this.nume(nume)} = ${valoare}`)
      return
    }
    if (this.esteTablou(nume)) {
      // un numar atribuit unui tablou il umple
      if (!this.ePozitie(s.expr)) this.nonPoz.add(nume)
      this.noteazaScris(nume)
      this.linie(nivel, `${this.nume(nume)}[:] = ${this.stare.pozTablouri.has(nume) ? this.pozitieDe(s.expr) : this.expr(s.expr)}`)
      return
    }
    if (!this.ePozitie(s.expr)) this.nonPoz.add(nume)
    if (this.pozitieSigura(s.expr)) this.sursaSigura.add(nume)
    if (!this.eIntreg(s.expr)) this.nonIntreg.add(nume)
    if (!(s.expr.tip === 'apel' && (s.expr.nume === 'linii' || s.expr.nume === 'coloane' || s.expr.nume === 'lungime'))) this.nonDimensiune.add(nume)
    this.scalarLaInceput.add(nume)
    this.tipuri.set(nume, 'scalar')
    this.noteazaScris(nume)
    let valoare = this.expr(s.expr)
    // un scalar de pozitie tine valoarea minus 1; daca valoarea nu e sigur intreaga, ramane neatinsa de int()
    if (this.pozitie(nume)) valoare = this.ePozitie(s.expr) || this.eIntreg(s.expr) ? this.pozitieDe(s.expr) : `${this.copil(s.expr, 1)} - 1`
    this.linie(nivel, `${this.nume(nume)} = ${valoare}`)
  }

  comentariu(cheie: Exclude<keyof typeof COMENTARII, 'antet'>, ...args: string[]): string {
    return COMENTARII[cheie][this.opt.limba ?? 'ro'].replace(/\{(\d+)\}/g, (_, k: string) => args[Number(k)] ?? '')
  }

  tinePozitii(nume: string): boolean {
    return this.esteTablou(nume) ? this.stare.pozTablouri.has(nume) : this.pozitie(nume)
  }

  // Starea pentru trecerea urmatoare: din multimi ies numele care au primit si altceva.
  urmatoareaStare(): Stare {
    const intrare = (n: string) => this.opt.intrari.some((i) => i.nume === n)
    const pozTablouri = [...this.stare.pozTablouri].filter((n) => this.esteTablou(n) && !this.nonPoz.has(n) && (this.indiceTablou.has(n) || this.stare.siguri.has(n)) && !(intrare(n) && this.cititAltfel.has(n)))
    const tipuri = new Map([...this.tipuri].filter(([n, t]) => (t === 'matrice' || t === 'vector') && !intrare(n) && !this.scalarLaInceput.has(n)))
    return {
      pozScalari: new Set([...this.stare.pozScalari].filter((n) => !this.nonPoz.has(n))),
      pozTablouri: new Set(pozTablouri),
      dimensiuni: new Set([...this.stare.dimensiuni].filter((n) => !this.nonDimensiune.has(n))),
      siguri: this.stare.siguri,
      intregi: new Set([...[...this.stare.intregi].filter((n) => !this.nonIntreg.has(n)), ...this.intrariIntregi]),
      tipuri,
    }
  }
}

// expresia contine un element indexat (a_ij, i_k): nu se simplifica prin forma afina
function areElem(e: Expr): boolean {
  switch (e.tip) {
    case 'elem':
      return true
    case 'bin':
      return areElem(e.a) || areElem(e.b)
    case 'neg':
    case 'abs':
      return areElem(e.a)
    case 'apel':
      return e.args.some(areElem)
    default:
      return false
  }
}

// Motorul se opreste la prima valoare care nu este un numar finit; NumPy, lasat asa, da inf sau nan si merge mai departe.
// Cu decoratorul, si functia se opreste, iar restul programului in care este pusa ramane cu regula lui.
const OPRIRE = '@np.errstate(divide="raise", over="raise", invalid="raise")'

// Scalarul `nume` este copiat sau ajunge intr-o operatie; citit doar ca indice, capat de bucla sau intr-o comparatie, nu.
// np.errstate priveste numai numerele NumPy, iar un scalar dat este un numar Python: c * c ar da inf fara nicio eroare.
function intraInCalcule(s: Instr, nume: string): boolean {
  const inExpr = (e: Expr, operand: boolean): boolean => {
    switch (e.tip) {
      case 'var':
        return operand && e.nume === nume
      case 'bin':
        return inExpr(e.a, true) || inExpr(e.b, true)
      case 'cmp':
      case 'logic':
        return inExpr(e.a, false) || inExpr(e.b, false)
      case 'neg':
      case 'abs':
      case 'norma':
      case 'transp':
        return inExpr(e.a, operand)
      case 'apel':
        return e.args.some((x) => inExpr(x, operand))
      case 'suma':
      case 'extrem':
        return e.var !== nume && inExpr(e.corp, operand)
      default:
        return false
    }
  }
  switch (s.tip) {
    case 'atrib':
      return inExpr(s.expr, true)
    case 'pentru':
      return s.var !== nume && s.corp.some((x) => intraInCalcule(x, nume))
    case 'daca':
      return inExpr(s.cond, false) || [...s.atunci, ...(s.altfel ?? [])].some((x) => intraInCalcule(x, nume))
    case 'cattimp':
      return inExpr(s.cond, false) || s.corp.some((x) => intraInCalcule(x, nume))
    default:
      return false
  }
}

export function emitePython(program: Program, opt: OptiuniPython): CodPython {
  const inv = inventar(program)
  const numeIntrari = new Set(opt.intrari.map((i) => i.nume))
  const scalariDati = opt.intrari.filter((i) => i.tip === 'scalar').map((i) => i.nume)
  // Presupunerea de pornire: orice scalar atribuit tine o pozitie, orice tablou la fel, orice scalar
  // e intreg. Fiecare trecere scoate numele care se dovedesc altfel, pana nu se mai schimba nimic.
  let stare: Stare = {
    pozScalari: new Set(inv.atribuite),
    pozTablouri: new Set([...inv.nume, ...numeIntrari]),
    dimensiuni: new Set([...inv.atribuite].filter((n) => !numeIntrari.has(n) && !inv.bucle.has(n))),
    siguri: new Set(),
    // scalarii dati la intrare nu sunt presupusi intregi (tol nu este): intra aici doar daca ajung indici
    intregi: new Set([...[...inv.atribuite, ...inv.bucle, 'm', 'n'].filter((n) => !scalariDati.includes(n) || inv.atribuite.has(n) || inv.bucle.has(n))]),
    tipuri: new Map(),
  }
  let em: Emitator
  // intai numele in care ajunge pozitia unui argmax: multimea creste pana se opreste
  for (let trecere = 0; trecere < 20; trecere++) {
    em = new Emitator(opt, stare, inv)
    em.bloc(program.instr, 1)
    const siguri = new Set([...stare.siguri, ...em.sursaSigura])
    if (siguri.size === stare.siguri.size) break
    stare = { ...stare, siguri }
  }
  for (let trecere = 0; ; trecere++) {
    em = new Emitator(opt, stare, inv)
    em.bloc(program.instr, 1)
    const urm = em.urmatoareaStare()
    const stabil = aceeasi(urm.pozScalari, stare.pozScalari) && aceeasi(urm.pozTablouri, stare.pozTablouri) && aceeasi(urm.dimensiuni, stare.dimensiuni) && aceeasi(urm.intregi, stare.intregi) && aceeasi(new Set(urm.tipuri.keys()), new Set(stare.tipuri.keys()))
    if (stabil || trecere > 20) break
    stare = urm
  }

  const apelate = apelateInLant(em.apeluri)
  // programul nu poate purta numele unei functii pe care o apeleaza (GPP editat ca sa apeleze GPP)
  let functie = functiePython(opt.nume)
  if ([...apelate.keys()].some((id) => functiePython(id) === functie)) functie = `${functie}_program`
  const prolog: string[] = [OPRIRE, `def ${functie}(${opt.intrari.map((i) => em.nume(i.nume)).join(', ')}):`]
  // comentariul sta la capatul liniei cat incape in 79 de coloane; altfel, pe linia de deasupra
  const cuNota = (cod: string, nota: string) => (cod.length + nota.length + 4 <= COLOANE ? [`${cod}  # ${nota}`] : [`    # ${nota}`, cod])
  let cuComentariu = false
  for (const i of opt.intrari) {
    const py = em.nume(i.nume)
    if (i.tip === 'scalar') {
      // un scalar dat care in Python tine o pozitie, sau care ajunge indice
      if (em.tinePozitii(i.nume)) prolog.push(...cuNota(`    ${py} = ${py} - 1`, em.comentariu('dinPseudocod', py)))
      else if (stare.intregi.has(i.nume) && !inv.atribuite.has(i.nume)) prolog.push(...cuNota(`    ${py} = int(${py})`, em.comentariu('intreg', py)))
      else if (program.instr.some((s) => intraInCalcule(s, i.nume))) prolog.push(...cuNota(`    ${py} = np.float64(${py})`, em.comentariu('scalarDat')))
      continue
    }
    if (em.tinePozitii(i.nume)) {
      prolog.push(...cuNota(`    ${py} = np.array(${py}, dtype=int) - 1`, em.comentariu('dinPseudocod', py)))
      continue
    }
    // un singur comentariu, deasupra primei copii
    if (!cuComentariu) prolog.push(`    # ${em.comentariu('copie')}`)
    prolog.push(`    ${py} = np.array(${py}, dtype=float)`)
    cuComentariu = true
  }
  // m si n, daca programul le citeste fara sa le fi dat el: dimensiunile primei matrice, altfel lungimea primului vector
  const cere = (x: string) => inv.citite.has(x) && !numeIntrari.has(x)
  const A = opt.intrari.find((i) => i.tip === 'matrice')
  const x = opt.intrari.find((i) => i.tip === 'vector')
  if (A && cere('m') && cere('n')) prolog.push(`    ${em.nume('m')}, ${em.nume('n')} = ${em.nume(A.nume)}.shape`)
  else if (A && cere('m')) prolog.push(`    ${em.nume('m')} = ${em.nume(A.nume)}.shape[0]`)
  else if (A && cere('n')) prolog.push(`    ${em.nume('n')} = ${em.nume(A.nume)}.shape[${opt.patrata ? 0 : 1}]`)
  else if (x && cere('n')) prolog.push(`    ${em.nume('n')} = ${em.nume(x.nume)}.shape[0]`)

  const iesiri = opt.iesiri ?? em.iesiriDeduse()
  const indici = iesiri.filter((n) => em.tinePozitii(n))
  const limba = opt.limba ?? 'ro'
  const antet = COMENTARII.antet[limba].map((l) => `# ${l}`)
  if (indici.length > 0) antet.push(`# ${COMENTARII.pozitii[limba].replace('{0}', indici.map((n) => em.nume(n)).join(', '))}`)
  // functiile algoritmilor apelati stau inaintea functiei programului; sgn o singura data
  const folosesteSgn = em.folosesteSgn || [...apelate.values()].some((c) => c.folosesteSgn)
  const sgn = folosesteSgn ? ['def sgn(x):', `    # ${COMENTARII.sgn[limba]}`, '    return 1.0 if x >= 0 else -1.0', '', ''] : []
  const numele = (c: CodPython) => /^def (.*?)\(/.exec(c.functie[1])![1]
  const functiiApelate = [...apelate.values()].map((c) => ({ pozitii: c.indici.length > 0 ? [`# ${numele(c)}: ${COMENTARII.pozitii[limba].replace('{0}', c.indici.map((n) => c.iesiriPython[c.iesiri.indexOf(n)]).join(', '))}`] : [], linii: [...c.functie, '', ''] }))
  // Apelul cu valorile din vizualizator, ca in laborator: datele, apelul, apoi print pe fiecare rezultat.
  const exemplu: string[] = []
  const valori = opt.exemplu
  const intrariPython = new Set(opt.intrari.map((i) => em.nume(i.nume)))
  // un rezultat cu numele unei intrari primeste sufixul _rez, ca intrarea sa ramana pentru comparatie
  const rezultate = iesiri.map((n) => (intrariPython.has(em.nume(n)) ? `${em.nume(n)}_rez` : em.nume(n)))
  if (valori && opt.intrari.every((i) => valori[i.nume] !== undefined)) {
    const apel = `${functie}(${opt.intrari.map((i) => em.nume(i.nume)).join(', ')})`
    exemplu.push('', '', 'if __name__ == "__main__":', `    # ${COMENTARII.exemplu[limba]}`)
    for (const i of opt.intrari) exemplu.push(`    ${em.nume(i.nume)} = ${valoarePython(valori[i.nume])}`)
    exemplu.push(`    ${rezultate.length > 0 ? `${rezultate.join(', ')} = ` : ''}${apel}`)
    // o matrice incepe pe linie noua, ca liniile ei sa stea una sub alta
    iesiri.forEach((n, k) => exemplu.push(em.tipuri.get(n) === 'matrice' ? `    print("${rezultate[k]} =", ${rezultate[k]}, sep="\\n")` : `    print("${rezultate[k]} =", ${rezultate[k]})`))
    if (opt.numpy?.length) {
      const inloc = (l: string) => l.replace(/\{dif\}/g, COMENTARII.diferenta[limba]).replace(/\{([^{}]+)\}/g, (tot, nume: string) => {
        const k = iesiri.indexOf(nume)
        return k < 0 ? tot : rezultate[k]
      })
      exemplu.push('', `    # ${COMENTARII.comparatie[limba]}`, ...opt.numpy.map((l) => `    ${inloc(l)}`))
    }
  }
  // functia intoarce aceleasi iesiri la sfarsit si la fiecare "ieși", emis ca un `return` gol
  const intoarce = iesiri.length > 0 ? `return ${iesiri.map((n) => em.nume(n)).join(', ')}` : 'return'
  const corp = [...prolog, ...em.linii.map((l) => (l.trimStart() === 'return' ? l.replace('return', intoarce) : l)), ...(iesiri.length > 0 ? [`    ${intoarce}`] : [])]
  // decoratorul este explicat o data, chiar deasupra lui, la prima functie; ce tine de norma, la prima care are una
  const functii = [...functiiApelate, { pozitii: [], linii: corp }]
  const cuNorma = functii.findIndex((f) => f.linii.some((l) => l.includes('np.linalg.norm(')))
  const scrise = functii.flatMap((f, k) => [...f.pozitii, ...(k === 0 ? [`# ${COMENTARII.oprire[limba]}`] : []), ...(k === cuNorma ? [`# ${COMENTARII.oprireNorma[limba]}`] : []), ...f.linii])
  const cod = [...antet, 'import numpy as np', '', '', ...sgn, ...scrise, ...exemplu, ''].join('\n')
  return { cod, functie: corp, folosesteSgn, iesiri, tipuriIesiri: iesiri.map((n) => em.tipuri.get(n) ?? 'scalar'), indici, iesiriPython: iesiri.map((n) => em.nume(n)), rezultateExemplu: rezultate, apelate }
}

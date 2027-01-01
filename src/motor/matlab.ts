// Emite cod MATLAB din pseudocod: o functie intr-un fisier cu numele ei, urmata de functiile algoritmilor
// apelati, ca functii locale. MATLAB numara de la 1, ca pseudocodul, deci indicii, buclele si numele raman cele
// scrise, iar codul se citeste rand langa rand cu pseudocodul: instructiunile de pe un rand raman pe un rand si
// comentariile raman la locul lor.
//
// Ce se rescrie: o suma devine o bucla pusa inaintea instructiunii, argmax cere a doua iesire a lui `max`, un
// vector nou este `zeros(n, 1)`, iar o bucla scrisa dupa o atribuire are trei randuri. La capat se adauga o verificare:
// un rezultat care nu este finit da o eroare, ca in interpretor.
//
// Vectorii au in MATLAB orientare. Aici un nume tine mereu o coloana, ca in pseudocod: o linie data unui nume se
// transpune, iar un vector dat la intrare devine coloana.
import { algoritm } from '../biblioteca'
import { estePatrata } from '../natura'
import type { Expr, Instr, Program, Tinta } from './ast'
import { EmitatorComun, GRECESTI, SUMA, apelateInLant, inventar, pomeneste, rupe, type Inventar, type OptiuniExport, type TipNume } from './emitator'
import type { Limba } from './mesaje'
import { parseaza } from './parser'
import { inEngleza } from './traducere'

export interface CodMatlab {
  cod: string
  // Numele functiei. Este si numele pe care trebuie sa il aiba fisierul: MATLAB cauta o functie dupa numele fisierului.
  functie: string
  // liniile functiei singure, de la `function` la `end`, ca sa poata fi pusa intr-un alt fisier
  linii: string[]
  folosesteSgn: boolean
  // numele din pseudocod intoarse de functie, in ordine, si tipurile lor
  iesiri: string[]
  tipuriIesiri: TipNume[]
  // liniile exemplului din antet, fara semnul de comentariu, si variabilele in care ajung iesirile: x_rez cand
  // x este si intrare
  exemplu: string[]
  rezultateExemplu: string[]
  // functiile algoritmilor la care se ajunge prin apeluri, dupa id
  apelate: Map<string, CodMatlab>
}

// Litera greceasca se scrie cu numele ei. In MATLAB lambda nu este cuvant cheie, iar eps este precizia masinii.
const LITERE: Record<string, string> = { ...GRECESTI, ε: 'epsilon', λ: 'lambda' }

// cuvintele cheie MATLAB si functiile chemate de codul emis, pe care un nume din pseudocod nu le poate lua
const REZERVATE = new Set([
  ...['break', 'case', 'catch', 'classdef', 'continue', 'else', 'elseif', 'end', 'for', 'function', 'global', 'if', 'otherwise', 'parfor', 'persistent', 'return', 'spmd', 'switch', 'try', 'while'],
  ...['abs', 'all', 'arrayfun', 'disp', 'error', 'find', 'isfinite', 'length', 'max', 'min', 'norm', 'numel', 'realsqrt', 'sgn', 'size', 'sum', 'zeros'],
])

const COMENTARII = {
  antet: {
    ro: '{0}: generat din pseudocod de vizualizatorul de Metode numerice.\nIndicii sunt cei din pseudocod, numarati de la 1: a_ij este A(i, j).',
    en: '{0}: generated from pseudocode by the Numerical Methods visualizer.\nThe indices are those of the pseudocode, counted from 1: a_ij is A(i, j).',
  },
  exemplu: { ro: 'Exemplul din vizualizator:', en: 'The example from the visualizer:' },
  coloana: { ro: 'coloana, si cand este dat ca linie', en: 'a column, even when given as a row' },
  coloane: { ro: 'coloane, si cand sunt dati ca linii', en: 'columns, even when given as rows' },
  pesteUnul: { ro: '{0} peste {1}: {2} sta in {3}', en: '{0} over {1}: {2} is stored in {3}' },
  pesteMulte: { ro: '{0} peste {1}: {2} stau in {3}', en: '{0} over {1}: {2} are stored in {3}' },
  faraValoare: { ro: 'ramane [] daca algoritmul se incheie inainte sa ii dea o valoare', en: 'stays [] if the algorithm ends before giving it a value' },
  nefinit: { ro: 'o impartire la 0 sau o depasire nu opreste MATLAB: da Inf sau NaN', en: 'a division by 0 or an overflow does not stop MATLAB: it gives Inf or NaN' },
  mesajNefinit: { ro: 'o valoare calculata este infinita sau nedefinita', en: 'a computed value is infinite or undefined' },
  radical: { ro: 'realsqrt se opreste la un numar negativ, unde sqrt ar da un numar complex', en: 'realsqrt stops at a negative number, where sqrt would give a complex one' },
  sgn: { ro: 'sgn(0) = 1; sign(0) = 0 din MATLAB ar duce la o impartire la 0', en: 'sgn(0) = 1; sign(0) = 0 of MATLAB would lead to a division by 0' },
}

// numele variabilelor pe care le adauga exportul: locul gasit de `max` si contorul unei bucle
const POZITIE: Record<Limba, string> = { ro: 'poz', en: 'pos' }
const CONTOR: Record<Limba, string> = { ro: 'contor', en: 'counter' }

// Lungimea unei linii de cod. MATLAB nu are o regula; la 100 de coloane, "dacă k ≥ maxiter atunci stop '...'" ramane
// pe un rand, ca in pseudocod, in toata biblioteca.
const COLOANE = 100

const numarMatlab = (x: number): string => (Number.isFinite(x) ? String(Object.is(x, -0) ? 0 : x) : Number.isNaN(x) ? 'NaN' : x > 0 ? 'Inf' : '-Inf')

// [1 2; 3 4] pentru o matrice, [1; 2] pentru un vector
function valoareMatlab(v: number | number[] | number[][]): string {
  if (typeof v === 'number') return numarMatlab(v)
  return `[${Array.isArray(v[0]) ? (v as number[][]).map((l) => l.map(numarMatlab).join(' ')).join('; ') : (v as number[]).map(numarMatlab).join('; ')}]`
}

const sirMatlab = (s: string): string => `'${s.replace(/'/g, "''")}'`

// Un nume MATLAB: litere ASCII, cifre si "_", cu o litera la inceput. Literele grecesti se scriu cu numele lor, o
// litera cu semne pierde semnele, "+" si "-" dintr-un indice devin p si m: p_{k-1} este p_km1.
function numeAscii(n: string): string {
  const greaca = (ch: string) => LITERE[ch] ?? (LITERE[ch.toLowerCase()] ? LITERE[ch.toLowerCase()][0].toUpperCase() + LITERE[ch.toLowerCase()].slice(1) : ch)
  const s = [...n]
    .map(greaca)
    .join('')
    .normalize('NFKD')
    .replace(/[{}\s\p{M}]/gu, '')
    .replace(/\+/g, 'p')
    .replace(/-/g, 'm')
    .replace(/[^A-Za-z0-9_]/g, '_')
  const cuLitera = /^[A-Za-z]/.test(s) ? s : `x${s}`
  return REZERVATE.has(cuLitera) ? `${cuLitera}_` : cuLitera
}

// o linie a codului; cele care nu deschid si nu inchid un bloc se pot scrie pe acelasi rand cu altele
interface Linie {
  nivel: number
  text: string
  // locul semnului "=" al unei atribuiri: dupa el se rupe o linie prea lunga
  egal?: number
  // instructiune intreaga: poate sta langa altele, pe un rand
  intreaga?: boolean
  nota?: string
}

// Comentariile pseudocodului: cel de la capatul fiecarui rand si cele care stau singure, cu alineatul lor.
interface Note {
  laCapat: Map<number, string>
  singure: { linie: number; alineat: number; text: string }[]
  // randurile cu instructiuni si alineatul lor
  randuri: Map<number, number>
}

function noteDin(sursa: string): Note {
  const note: Note = { laCapat: new Map(), singure: [], randuri: new Map() }
  sursa.split('\n').forEach((brut, k) => {
    const rand = brut.replace(/\t/g, '    ').trimEnd()
    const alineat = rand.length - rand.trimStart().length
    const continut = rand.trimStart().replace(/^(\d+\.\s*)+/, '')
    if (!continut) return
    // "%" dintr-un sir nu incepe un comentariu
    const cod = /^(?:[^%'"]|'[^']*'|"[^"]*")*/.exec(continut)![0]
    const text = continut.slice(cod.length).replace(/^%+\s*/, '')
    if (cod.trim() === '') {
      if (text) note.singure.push({ linie: k + 1, alineat, text })
      return
    }
    note.randuri.set(k + 1, alineat)
    if (text) note.laCapat.set(k + 1, text)
  })
  return note
}

class Emitator extends EmitatorComun {
  linii: Linie[] = []
  folosesteSgn = false
  // functiile algoritmilor apelati, emise o data
  apeluri = new Map<string, CodMatlab>()
  private scalarLaInceput = new Set<string>()
  // cate dintre comentariile singure pe rand sunt deja scrise
  private noteScrise = 0
  // ultimul rand de pseudocod caruia i s-a scris codul
  private ultimulRand = 0

  constructor(
    opt: OptiuniExport,
    inv: Inventar,
    private functie: string,
    private note: Note,
    // tablourile aflate la trecerea dinainte, pentru numele citite inainte de locul unde se atribuie
    tipuri: Map<string, TipNume>,
    // Functiile chemate la trecerea dinainte. O variabila cu numele uneia ar acoperi-o in MATLAB, deci primeste alt nume.
    chemate: Set<string>,
  ) {
    super(opt, inv)
    for (const f of chemate) this.luate.add(f)
    for (const i of opt.intrari) {
      this.tipuri.set(i.nume, i.tip)
      this.nume(i.nume)
    }
    // interpretorul defineste m si n din prima matrice, sau n din primul vector
    const implicite = opt.intrari.some((i) => i.tip === 'matrice') ? ['m', 'n'] : opt.intrari.some((i) => i.tip === 'vector') ? ['n'] : []
    for (const d of implicite) if (!this.tipuri.has(d)) this.tipuri.set(d, 'scalar')
    for (const [n, t] of tipuri) if (!this.tipuri.has(n)) this.tipuri.set(n, t)
    for (const n of inv.nume) this.nume(n)
  }

  protected scrieNume(n: string): string {
    return numeAscii(n)
  }

  comentariu(cheie: keyof typeof COMENTARII, ...args: string[]): string {
    return COMENTARII[cheie][this.opt.limba ?? 'ro'].replace(/\{(\d+)\}/g, (_, k: string) => args[Number(k)] ?? '')
  }

  // ---- expresii ----

  // Un indice, un capat de bucla sau o dimensiune se scrie strans, ca in pseudocod: A(k+1:n, k).
  private indice(e: Expr): string {
    return this.expr(e, true)
  }

  private interval(de: Expr, la: Expr, pas?: Expr): string {
    return `${this.indice(de)}:${pas ? `${this.indice(pas)}:` : ''}${this.indice(la)}`
  }

  private elem(e: Extract<Expr, { tip: 'elem' }>): string {
    const baza = this.tablouElem(e)
    return this.esteTablou(baza) ? `${this.nume(baza)}(${e.idx.map((x) => this.indice(x)).join(', ')})` : this.nume(e.sursa)
  }

  private felie(e: Extract<Expr, { tip: 'felie' }>): string {
    const parti = e.idx.map((x) => (x === null ? ':' : x.tip === 'interval' ? this.interval(x.de, x.la) : this.indice(x)))
    return `${this.nume(this.rezolva(e.nume))}(${parti.join(', ')})`
  }

  private apel(e: Extract<Expr, { tip: 'apel' }>, strans: boolean): string {
    // m-1 si k+q+r se scriu strans si intr-un min sau max; o expresie cu elemente ramane cu spatii
    const deIndici = (x: Expr): boolean => x.tip === 'num' || x.tip === 'var' || (x.tip === 'bin' && deIndici(x.a) && deIndici(x.b))
    const args = e.args.map((a) => this.expr(a, strans || deIndici(a)))
    switch (e.nume) {
      case 'sgn':
        this.folosesteSgn = true
        return `sgn(${args[0]})`
      case 'sqrt':
        // sqrt merge mai departe cu un numar complex; realsqrt se opreste, ca interpretorul
        return `realsqrt(${args[0]})`
      case 'linii':
        return `size(${args[0]}, 1)`
      case 'coloane':
        return `size(${args[0]}, 2)`
      case 'lungime':
        // length(A) ar fi cea mai mare dimensiune a matricei, nu numarul ei de elemente
        return `${this.tip(e.args[0]) === 'matrice' ? 'numel' : 'length'}(${args[0]})`
      case 'min':
      case 'max':
        // al treilea argument al lui min este o dimensiune, deci mai mult de doua numere se dau ca vector
        return args.length > 2 ? `${e.nume}([${args.join(', ')}])` : `${e.nume}(${args.join(', ')})`
      default:
        return `${e.nume}(${args.join(', ')})`
    }
  }

  // Un tablou facut cu "fie" are si el un nume viu: Σ_{s=1}^{n} dupa "fie s[n]" l-ar pierde.
  protected eViu(v: string, cod: string): boolean {
    return super.eViu(v, cod) || this.esteTablou(v)
  }

  // valorile peste care se ia un extrem: o felie cand termenul este un element sau modulul lui, altfel termenii pe rand
  private termeni(e: Extract<Expr, { tip: 'extrem' }>): string {
    const interval = this.interval(e.de, e.la)
    const pe = this.peFelie(e)
    if (!pe) return this.leaga(e.var, (v) => `arrayfun(@(${v}) ${this.expr(e.corp)}, ${interval})`)
    const felie = `${this.nume(pe.baza)}(${pe.idx.map((x, k) => (pe.cuVar[k] ? interval : this.indice(x))).join(', ')})`
    return pe.modul ? `abs(${felie})` : felie
  }

  // `max` da locul numarat de la inceputul feliei k:n; in tot tabloul el este k - 1 + locul
  private inTablou(de: Expr, loc: string): string {
    if (de.tip === 'num') return de.v === 1 ? loc : `${de.v - 1} + ${loc}`
    if (de.tip === 'bin' && de.op === '+' && de.b.tip === 'num' && de.b.v === 1) return `${this.copil(de.a, 1)} + ${loc}`
    return `${this.copil(de, 1)} - 1 + ${loc}`
  }

  private prec(e: Expr): number {
    switch (e.tip) {
      case 'cmp':
      case 'logic':
        return 0
      case 'bin':
        return e.op === '+' || e.op === '-' ? 1 : e.op === '^' ? 4 : 2
      case 'neg':
        return 3
      case 'transp':
        return this.tip(e.a) === 'scalar' ? this.prec(e.a) : 5
      case 'extrem':
        return (e.fel === 'argmax' || e.fel === 'argmin') && !(e.de.tip === 'num' && e.de.v === 1) ? 1 : 5
      default:
        return 5
    }
  }

  // Operandul din dreapta primeste paranteze si la aceeasi prioritate: a - (b - c), u * (u' * x). MATLAB grupeaza de la
  // stanga, si puterile, deci altfel s-ar schimba rezultatul sau rotunjirile.
  private copil(c: Expr, p: number, dreapta = false, strans = false): string {
    const s = this.expr(c, strans)
    const pc = this.prec(c)
    return pc < p || (dreapta && pc === p && p < 5) ? `(${s})` : s
  }

  expr(e: Expr, strans = false): string {
    switch (e.tip) {
      case 'num':
        return String(e.v)
      case 'var': {
        const l = this.local(e.nume)
        if (l) return l
        const baza = this.rezolva(e.nume)
        return this.nume(this.esteTablou(baza) ? baza : e.nume)
      }
      case 'elem':
        return this.elem(e)
      case 'felie':
        return this.felie(e)
      case 'bin': {
        const p = this.prec(e)
        const op = e.op === '^' || strans ? e.op : ` ${e.op} `
        // baza unei puteri este un singur nume sau o paranteza: (-a)^2, (a^b)^c
        return `${this.copil(e.a, e.op === '^' ? 5 : p, false, strans)}${op}${this.copil(e.b, p, true, strans)}`
      }
      case 'neg':
        return `-${this.copil(e.a, 3, false, strans)}`
      case 'abs':
        return `abs(${this.expr(e.a)})`
      case 'norma':
        if (this.tip(e.a) === 'scalar') return `abs(${this.expr(e.a)})`
        return `norm(${this.expr(e.a)}${e.F ? ", 'fro'" : ''})`
      case 'transp':
        return this.tip(e.a) === 'scalar' ? this.expr(e.a, strans) : `${this.copil(e.a, 5)}'`
      case 'apel':
        return this.apel(e, strans)
      case 'suma': {
        const scoasa = this.sume.get(e)
        if (scoasa) return scoasa
        const interval = this.interval(e.de, e.la)
        return this.leaga(e.var, (v) => `sum(arrayfun(@(${v}) ${this.expr(e.corp)}, ${interval}))`)
      }
      case 'extrem': {
        if (e.fel === 'max' || e.fel === 'min') return `${e.fel}(${this.termeni(e)})`
        const scos = this.sume.get(e)
        if (scos) return this.inTablou(e.de, scos)
        // intr-o conditie de bucla nu incape o instructiune, deci locul se cauta dupa valoare
        const termeni = this.termeni(e)
        return this.inTablou(e.de, `find(${termeni} == ${e.fel === 'argmax' ? 'max' : 'min'}(${termeni}), 1)`)
      }
      case 'cmp':
      case 'logic':
        return this.conditie(e)
    }
  }

  // o comparatie da in MATLAB 1 sau 0, cu care se poate calcula, ca in interpretor
  private conditie(e: Expr): string {
    if (e.tip === 'cmp') {
      const OP: Record<string, string> = { '<': '<', '>': '>', '≤': '<=', '≥': '>=', '=': '==', '≠': '~=' }
      return `${this.copil(e.a, 1)} ${OP[e.op]} ${this.copil(e.b, 1)}`
    }
    if (e.tip !== 'logic') return this.expr(e)
    const parte = (x: Expr) => (e.op === 'si' && x.tip === 'logic' && x.op === 'sau' ? `(${this.conditie(x)})` : this.conditie(x))
    return `${parte(e.a)} ${e.op === 'si' ? '&&' : '||'} ${parte(e.b)}`
  }

  // ---- instructiuni ----

  private linie(nivel: number, text: string, extra: Partial<Linie> = {}): void {
    this.linii.push({ nivel, text, ...extra })
  }

  private atribuie(nivel: number, tinta: string, valoare: string): void {
    this.linie(nivel, `${tinta} = ${valoare};`, { egal: tinta.length + 2, intreaga: true })
  }

  // s = 0; apoi, pentru fiecare j, s = s + termen
  protected scoateSuma(e: Extract<Expr, { tip: 'suma' }>, nivel: number): void {
    const s = this.numeNou(SUMA[this.opt.limba ?? 'ro'])
    this.sume.set(e, s)
    const interval = this.interval(e.de, e.la)
    this.atribuie(nivel, s, '0')
    this.leaga(e.var, (v) => {
      this.linie(nivel, `for ${v} = ${interval}`)
      this.scoateSume(e.corp, nivel + 1)
      this.atribuie(nivel + 1, s, `${s} + ${this.copil(e.corp, 2)}`)
      this.linie(nivel, 'end')
    })
  }

  // locul unui maxim este a doua iesire a lui `max`, deci cere o instructiune a lui
  protected scoateExtrem(e: Extract<Expr, { tip: 'extrem' }>, nivel: number): void {
    if (e.fel === 'max' || e.fel === 'min') return
    const loc = this.numeNou(POZITIE[this.opt.limba ?? 'ro'])
    const termeni = this.termeni(e)
    this.linie(nivel, `[~, ${loc}] = ${e.fel === 'argmax' ? 'max' : 'min'}(${termeni});`)
    this.sume.set(e, loc)
  }

  // comentariile singure pe rand de dinaintea randului `pana`, cat au cel putin alineatul `alineat`
  private scrieNote(pana: number, nivel: number, alineat: number): void {
    for (; this.noteScrise < this.note.singure.length; this.noteScrise++) {
      const n = this.note.singure[this.noteScrise]
      if (n.linie >= pana || n.alineat < alineat) return
      this.linie(nivel, `% ${n.text}`)
    }
  }

  // `alineatParinte`: alineatul randului de care tine blocul
  bloc(instr: Instr[], nivel: number, alineatParinte = -1): void {
    for (let k = 0; k < instr.length; ) {
      const rand = instr[k].linie
      this.scrieNote(rand, nivel, 0)
      this.ultimulRand = Math.max(this.ultimulRand, rand)
      const nota = this.note.laCapat.get(rand)
      this.note.laCapat.delete(rand)
      const inceput = this.linii.length
      // instructiunile scrise pe acelasi rand, despartite prin ";"
      let cap = inceput
      do cap = this.instr(instr[k++], nivel)
      while (k < instr.length && instr[k].linie === rand)
      const scrise = this.linii.slice(inceput)
      const text = scrise.map((l) => l.text).join(' ')
      if (scrise.length > 1 && scrise.every((l) => l.intreaga) && 4 * nivel + text.length <= COLOANE) {
        this.linii.splice(inceput, scrise.length, { nivel, text, intreaga: true })
        cap = inceput
      }
      if (nota && this.linii[cap]) this.linii[cap].nota = nota
    }
    // comentariile de dupa ultima instructiune raman in blocul ei cat au alineatul lui; o instructiune scrisa pe randul
    // lui "atunci" nu are un bloc al ei
    const alineat = this.note.randuri.get(instr[0]?.linie) ?? 0
    if (alineat <= alineatParinte) return
    const urmatorul = Math.min(...[...this.note.randuri.keys()].filter((r) => r > this.ultimulRand))
    this.scrieNote(urmatorul, nivel, alineat)
  }

  // Bucla `for v = de:la`. Fara nicio trecere, `for` ar lasa v gol, iar in pseudocod v isi pastreaza valoarea; cand v
  // avea deja una si se citeste si in afara buclei, bucla are contorul ei.
  private bucla(b: { var: string; de: Expr; la: Expr; pas?: Expr }, nivel: number, corp: () => void): void {
    const v = this.nume(b.var)
    const contor = this.inv.cititeInAfara.has(b.var) && this.tipuri.has(b.var) ? this.nume(`${b.var}_${CONTOR[this.opt.limba ?? 'ro']} `) : v
    this.linie(nivel, `for ${contor} = ${this.interval(b.de, b.la, b.pas)}`)
    if (contor !== v) this.linie(nivel + 1, `${v} = ${contor};`)
    this.tipuri.set(b.var, 'scalar')
    this.bucle.push(v)
    corp()
    this.bucle.pop()
    this.linie(nivel, 'end')
  }

  // Scrie instructiunea si da indicele liniei care ii poarta comentariul: antetul unui bloc sau ultima linie.
  private instr(s: Instr, nivel: number): number {
    this.sume.clear()
    this.ajutatoare.clear()
    const inceput = this.linii.length
    const ultima = () => this.linii.length - 1
    const alineat = this.note.randuri.get(s.linie) ?? 0
    switch (s.tip) {
      case 'peste': {
        for (const n of s.nume) {
          this.alias.set(n, s.tinta)
          this.alias.set(n.toLowerCase(), s.tinta)
          this.alias.set(n.toUpperCase(), s.tinta)
        }
        const [idx, scris] = this.tip({ tip: 'var', nume: s.tinta }) === 'vector' ? ['i', 'i'] : ['ij', 'i, j']
        const elemente = s.nume.map((n) => `${n.toLowerCase()}_${idx}`).join(this.opt.limba === 'en' ? ' and ' : ' si ')
        this.linie(nivel, `% ${this.comentariu(s.nume.length > 1 ? 'pesteMulte' : 'pesteUnul', s.nume.join(', '), s.tinta, elemente, `${this.nume(s.tinta)}(${scris})`)}`)
        return ultima()
      }
      case 'fie':
        for (const d of s.decl) {
          this.tipuri.set(d.nume, d.dims.length === 1 ? 'vector' : 'matrice')
          this.noteazaScris(d.nume)
          // zeros(n) ar fi o matrice n x n
          this.atribuie(nivel, this.nume(d.nume), `zeros(${d.dims.map((x) => this.indice(x)).join(', ')}${d.dims.length === 1 ? ', 1' : ''})`)
        }
        return ultima()
      case 'atrib':
        if (!s.bucla) return this.atrib(s, nivel)
        this.bucla(s.bucla, nivel, () => this.atrib(s, nivel + 1))
        return inceput
      case 'schimb':
        this.schimb(s, nivel)
        return ultima()
      case 'pentru':
        this.bucla(s, nivel, () => this.bloc(s.corp, nivel + 1, alineat))
        return inceput
      case 'daca': {
        this.scoateSume(s.cond, nivel)
        const cap = this.linii.length
        const cond = this.conditie(s.cond)
        this.linie(nivel, `if ${cond}`)
        this.bloc(s.atunci, nivel + 1, alineat)
        const corp = this.linii[cap + 1]
        // "dacă ... atunci stop '...'", scris pe un rand, ramane pe un rand
        const peUnRand = !s.altfel && s.atunci.every((x) => x.linie === s.linie) && this.linii.length === cap + 2 && corp.intreaga && !corp.nota
        const text = `if ${cond}, ${corp?.text} end`
        if (peUnRand && 4 * nivel + text.length <= COLOANE) {
          this.linii.splice(cap, 2, { nivel, text })
          return cap
        }
        if (s.altfel) {
          this.linie(nivel, 'else')
          this.bloc(s.altfel, nivel + 1, alineat)
        }
        this.linie(nivel, 'end')
        return cap
      }
      case 'cattimp':
        // conditia se reevalueaza la fiecare iteratie, deci sumele ei raman in expresie
        this.linie(nivel, `while ${this.conditie(s.cond)}`)
        this.bloc(s.corp, nivel + 1, alineat)
        this.linie(nivel, 'end')
        return inceput
      case 'stop':
        // cu identificator, oprirea ceruta de algoritm se deosebeste de o eroare a codului; mesajul trece prin sprintf
        this.linie(nivel, `error(${sirMatlab(`${this.functie}:stop`)}, ${sirMatlab((s.mesaj ?? 'stop').replace(/\\/g, '\\\\').replace(/%/g, '%%'))});`, { intreaga: true })
        return ultima()
      case 'iesire':
        this.linie(nivel, 'return;', { intreaga: true })
        return ultima()
      case 'tipareste':
        this.linie(nivel, `disp(${sirMatlab(s.mesaj)});`, { intreaga: true })
        return ultima()
      case 'apel': {
        const alg = algoritm(s.nume)
        if (!alg) return ultima()
        let cod = this.apeluri.get(s.nume)
        if (!cod) {
          cod = emiteMatlab(this.opt.limba === 'en' ? inEngleza(alg.sursa, alg.fisa?.traduceri) : alg.sursa, {
            nume: alg.id,
            intrari: alg.intrari.map((i) => ({ nume: i.nume, tip: i.tip })),
            iesiri: alg.iesiri,
            patrata: estePatrata(alg.intrari.find((i) => i.tip === 'matrice')?.natura),
            limba: this.opt.limba,
          }, true)
          this.apeluri.set(s.nume, cod)
        }
        for (const a of s.args) this.scoateSume(a, nivel)
        const args = s.args.map((a) => this.expr(a)).join(', ')
        s.tinte.forEach((t, k) => {
          const tip = cod.tipuriIesiri[k] ?? 'scalar'
          this.tipuri.set(t, tip)
          this.noteazaScris(t)
          if (tip === 'scalar') this.scalarLaInceput.add(t)
        })
        const tinte = s.tinte.map((t) => this.nume(t))
        this.atribuie(nivel, tinte.length === 1 ? tinte[0] : `[${tinte.join(', ')}]`, `${cod.functie}(${args})`)
        return ultima()
      }
    }
  }

  private tinta(t: Tinta): string {
    if (t.tip === 'var') return this.nume(t.nume)
    if (t.tip === 'elem') {
      const baza = this.tablouElem(t)
      if (this.esteTablou(baza)) this.noteazaScris(baza)
      return this.elem(t)
    }
    this.noteazaScris(this.rezolva(t.nume))
    return this.felie(t)
  }

  // Doua elemente ale aceluiasi tablou care difera printr-un singur indice se schimba intr-o instructiune:
  // A([k, i_k], j) = A([i_k, k], j). Altfel, printr-o variabila ajutatoare.
  private schimb(s: Extract<Instr, { tip: 'schimb' }>, nivel: number): void {
    const { a, b } = s
    if (a.tip === 'elem' && b.tip === 'elem' && this.esteTablou(this.tablouElem(a)) && this.tablouElem(a) === this.tablouElem(b)) {
      const ia = a.idx.map((x) => this.indice(x))
      const ib = b.idx.map((x) => this.indice(x))
      if (ia.filter((x, k) => x !== ib[k]).length === 1) {
        const baza = this.tablouElem(a)
        this.noteazaScris(baza)
        const parti = (x: string[], y: string[]) => `${this.nume(baza)}(${x.map((t, k) => (t === y[k] ? t : `[${t}, ${y[k]}]`)).join(', ')})`
        this.atribuie(nivel, parti(ia, ib), parti(ib, ia))
        return
      }
    }
    // indicii lui b care depind de tabloul lui a se calculeaza inainte ca a sa se schimbe
    const bazaA = a.tip === 'elem' ? [this.tablouElem(a)] : []
    const tintaA = this.tinta(a)
    let tintaB = this.tinta(b)
    if (b.tip === 'elem' && this.esteTablou(this.tablouElem(b))) {
      const idx = b.idx.map((x) => {
        if (!this.pomenesteTablou(x, bazaA)) return this.indice(x)
        const poz = this.numeNou(POZITIE[this.opt.limba ?? 'ro'])
        this.atribuie(nivel, poz, this.expr(x))
        return poz
      })
      tintaB = `${this.nume(this.tablouElem(b))}(${idx.join(', ')})`
    }
    const temp = this.numeNou('temp')
    this.atribuie(nivel, temp, tintaA)
    this.atribuie(nivel, tintaA, tintaB)
    this.atribuie(nivel, tintaB, temp)
  }

  private atrib(s: Extract<Instr, { tip: 'atrib' }>, nivel: number): number {
    const apel = this.caApel(s)
    if (apel) return this.instr(apel, nivel)
    const ultima = () => this.linii.length - 1
    const tipExpr = this.tip(s.expr)
    const inTablou = s.tinta.tip === 'felie' || (s.tinta.tip === 'elem' && this.esteTablou(this.tablouElem(s.tinta)))
    // o variabila se scrie sub numele ei, fara cautarea literei mari (ca in interpretor)
    const nume = s.tinta.tip === 'elem' ? s.tinta.sursa : s.tinta.nume
    const umple = !inTablou && tipExpr === 'scalar' && this.esteTablou(nume)
    // pe un interval care incepe la 1, a doua iesire a lui max este chiar argmax
    if (s.expr.tip === 'extrem' && (s.expr.fel === 'argmax' || s.expr.fel === 'argmin') && s.expr.de.tip === 'num' && s.expr.de.v === 1 && s.tinta.tip !== 'felie' && !umple) {
      const termeni = this.termeni(s.expr)
      this.linie(nivel, `[~, ${inTablou ? this.tinta(s.tinta) : this.nume(nume)}] = ${s.expr.fel === 'argmax' ? 'max' : 'min'}(${termeni});`, { intreaga: true })
      if (!inTablou) this.scalar(nume)
      return ultima()
    }
    this.scoateSume(s.expr, nivel)
    if (inTablou) this.atribuie(nivel, this.tinta(s.tinta), this.expr(s.expr))
    else if (tipExpr !== 'scalar') {
      // un nume tine o coloana: linia A(i, :) se transpune, iar x^T este chiar x
      const e = s.expr
      const valoare = tipExpr !== 'rand' ? this.expr(e) : e.tip === 'transp' ? this.expr(e.a) : `${this.copil(e, 5)}'`
      this.tipuri.set(nume, tipExpr === 'rand' ? 'vector' : tipExpr)
      this.noteazaScris(nume)
      this.atribuie(nivel, this.nume(nume), valoare)
    } else if (umple) {
      // un numar atribuit unui tablou il umple
      this.noteazaScris(nume)
      this.atribuie(nivel, `${this.nume(nume)}(:)`, this.expr(s.expr))
    } else {
      this.atribuie(nivel, this.nume(nume), this.expr(s.expr))
      this.scalar(nume)
    }
    return ultima()
  }

  private scalar(nume: string): void {
    this.scalarLaInceput.add(nume)
    this.tipuri.set(nume, 'scalar')
    this.noteazaScris(nume)
  }

  // tablourile programului, pentru trecerea urmatoare
  tablouri(): Map<string, TipNume> {
    return new Map([...this.tipuri].filter(([n, t]) => (t === 'matrice' || t === 'vector') && !this.opt.intrari.some((i) => i.nume === n) && !this.scalarLaInceput.has(n)))
  }
}

// `lipsa`: iesirile care pot fi inca fara valoare la un "ieși". `laCapat`: numele care au sigur valoare la sfarsitul
// programului, sau null cand el iese mereu inainte. O bucla poate sa nu faca nicio trecere, iar o ramura sa nu se execute,
// deci ce se atribuie doar in ele nu este sigur dupa ele.
function valoriLaIesire(program: Program, iesiri: string[], date: Set<string>): { lipsa: Set<string>; laCapat: Set<string> | null } {
  const lipsa = new Set<string>()
  // numele care au sigur valoare dupa bloc; null cand executia nu trece de el
  const bloc = (instr: Instr[], inainte: Set<string>): Set<string> | null => {
    const au = new Set(inainte)
    for (const s of instr) {
      if (s.tip === 'iesire') for (const n of iesiri) if (!au.has(n)) lipsa.add(n)
      if (s.tip === 'iesire' || s.tip === 'stop') return null
      if (s.tip === 'atrib' && !s.bucla) au.add(s.tinta.tip === 'elem' ? s.tinta.sursa : s.tinta.nume)
      if (s.tip === 'fie') s.decl.forEach((d) => au.add(d.nume))
      if (s.tip === 'apel') s.tinte.forEach((t) => au.add(t))
      if (s.tip === 'pentru' || s.tip === 'cattimp') bloc(s.corp, au)
      if (s.tip === 'daca') {
        const ramuri = [bloc(s.atunci, au), s.altfel ? bloc(s.altfel, au) : au].filter((r) => r !== null)
        if (ramuri.length === 0) return null
        for (const n of ramuri[0]) if (ramuri.every((r) => r.has(n))) au.add(n)
      }
    }
    return au
  }
  const laCapat = bloc(program.instr, date)
  return { lipsa, laCapat }
}

// Liniile functiei ca text. Un comentariu care nu incape la capatul liniei sta deasupra ei, iar o atribuire prea lunga
// continua pe randurile urmatoare, cu "..." la capat.
function scrieLinii(linii: Linie[]): string[] {
  return linii.flatMap(({ nivel, text, egal, nota }) => {
    const alineat = '    '.repeat(nivel)
    const cod = `${alineat}${text}`
    const incape = !nota || cod.length + nota.length + 6 <= COLOANE
    const inainte = incape ? [] : [`${alineat}% ${nota}`]
    if (cod.length > COLOANE && egal) {
      const bucati = rupe(text.slice(egal + 1), COLOANE - alineat.length - 8).map((x) => `${alineat}    ${x}`)
      return [...inainte, `${alineat}${text.slice(0, egal)} ...`, ...bucati.map((x, k) => (k < bucati.length - 1 ? `${x} ...` : x))]
    }
    return [...inainte, nota && incape ? `${cod}    % ${nota}` : cod]
  })
}

// `sursa` este textul pseudocodului: din el se iau si comentariile. `apelata`: functia este a unui algoritm apelat de
// alt program.
export function emiteMatlab(sursa: string, opt: OptiuniExport, apelata = false): CodMatlab {
  const program = parseaza(sursa)
  const inv = inventar(program)
  let functie = numeAscii(opt.nume)
  let em: Emitator
  let tipuri = new Map<string, TipNume>()
  let chemate = new Set<string>()
  const semne = (t: Map<string, TipNume>, c: Set<string>) => JSON.stringify([[...t].sort(), [...c].sort()])
  for (let trecere = 0; ; trecere++) {
    em = new Emitator(opt, inv, functie, noteDin(sursa), tipuri, chemate)
    em.bloc(program.instr, 1)
    const acum = em.tablouri()
    const functii = new Set([...em.apeluri.values()].map((c) => c.functie))
    // programul nu poate purta numele unei functii din fisierul lui (GPP editat ca sa apeleze GPP)
    const toate = new Set([...apelateInLant(em.apeluri).values()].map((c) => c.functie))
    const ocupat = toate.has(functie)
    if (ocupat) functie = `${functie}_program`
    if ((!ocupat && semne(acum, functii) === semne(tipuri, chemate)) || trecere > 20) break
    tipuri = acum
    chemate = functii
  }

  const numeIntrari = new Set(opt.intrari.map((i) => i.nume))
  const iesiri = opt.iesiri ?? em.iesiriDeduse()

  const prolog: Linie[] = []
  const vectori = opt.intrari.filter((i) => i.tip === 'vector').map((i) => em.nume(i.nume))
  if (vectori.length > 0) prolog.push({ nivel: 1, text: vectori.map((v) => `${v} = ${v}(:);`).join(' '), nota: em.comentariu(vectori.length > 1 ? 'coloane' : 'coloana') })
  // m si n, daca programul le citeste fara sa le fi dat el: dimensiunile primei matrice, altfel lungimea primului vector
  const cere = (x: string) => inv.citite.has(x) && !numeIntrari.has(x)
  const A = opt.intrari.find((i) => i.tip === 'matrice')
  const x = opt.intrari.find((i) => i.tip === 'vector')
  if (A && cere('m') && cere('n')) prolog.push({ nivel: 1, text: `[${em.nume('m')}, ${em.nume('n')}] = size(${em.nume(A.nume)});` })
  else if (A && cere('m')) prolog.push({ nivel: 1, text: `${em.nume('m')} = size(${em.nume(A.nume)}, 1);` })
  else if (A && cere('n')) prolog.push({ nivel: 1, text: `${em.nume('n')} = size(${em.nume(A.nume)}, ${opt.patrata ? 1 : 2});` })
  else if (x && cere('n')) prolog.push({ nivel: 1, text: `${em.nume('n')} = length(${em.nume(x.nume)});` })
  // MATLAB da eroare cand functia se incheie fara ca o iesire ceruta sa aiba valoare, si atunci se pierd si celelalte
  // iesiri. La un algoritm apelat eroarea este cea buna: si interpretorul opreste apelul care cere o astfel de iesire.
  const date = new Set([...numeIntrari, ...(A ? ['m', 'n'] : x ? ['n'] : [])])
  const { lipsa, laCapat } = valoriLaIesire(program, iesiri, date)
  if (!apelata) for (const n of lipsa) prolog.push({ nivel: 1, text: `${em.nume(n)} = [];`, nota: em.comentariu('faraValoare') })

  // realsqrt nu este numele obisnuit: se explica o data, deasupra primei linii care il foloseste
  const radical = em.linii.findIndex((l) => l.text.includes('realsqrt('))
  if (radical >= 0) em.linii.splice(radical, 0, { nivel: em.linii[radical].nivel, text: `% ${em.comentariu('radical')}` })

  // MATLAB nu se opreste la o valoare care nu este un numar finit, deci la capat se uita functia la ce intoarce si la
  // scalarii din conditiile buclelor: cu un NaN in ea, conditia este falsa si bucla se incheie ca dupa o convergenta.
  const conditii = program.instr.flatMap((s) => (s.tip === 'cattimp' ? [...inv.atribuite].filter((n) => em.tipuri.get(n) === 'scalar' && pomeneste(s.cond, n)) : []))
  const finite = [...new Set([...iesiri, ...conditii])].filter((n) => laCapat?.has(n)).map((n) => (em.tipuri.get(n) === 'scalar' ? em.nume(n) : `${em.nume(n)}(:)`))
  const verificare: Linie[] =
    finite.length === 0
      ? []
      : [
          { nivel: 1, text: `% ${em.comentariu('nefinit')}` },
          { nivel: 1, text: `if ~all(isfinite(${finite.length === 1 ? finite[0] : `[${finite.join('; ')}]`}))` },
          { nivel: 2, text: `error(${sirMatlab(`${functie}:nefinit`)}, ${sirMatlab(em.comentariu('mesajNefinit'))});` },
          { nivel: 1, text: 'end' },
        ]

  const numeIesiri = iesiri.map((n) => em.nume(n))
  const lista = (nume: string[]) => (nume.length === 0 ? '' : `${nume.length === 1 ? nume[0] : `[${nume.join(', ')}]`} = `)
  const argumente = opt.intrari.map((i) => em.nume(i.nume))
  const linii = [`function ${lista(numeIesiri)}${functie}(${argumente.join(', ')})`, ...scrieLinii([...prolog, ...em.linii, ...verificare]), 'end']

  // Apelul cu valorile din vizualizator sta in antet, ca text de ajutor: `help` il arata, iar functia ramane buna de
  // chemat din alta parte. O variabila cu numele functiei ar acoperi-o, deci primeste alt nume.
  const exemplu: string[] = []
  const inExemplu = argumente.map((n) => (n === functie ? `${n}_date` : n))
  const rezultateExemplu = numeIesiri.map((n) => (inExemplu.includes(n) || n === functie ? `${n}_rez` : n))
  if (opt.exemplu && opt.intrari.every((i) => opt.exemplu![i.nume] !== undefined)) {
    opt.intrari.forEach((i, k) => exemplu.push(`${inExemplu[k]} = ${valoareMatlab(opt.exemplu![i.nume])};`))
    exemplu.push(`${lista(rezultateExemplu)}${functie}(${inExemplu.join(', ')})`)
  }
  const antet = [...em.comentariu('antet', functie).split('\n'), ...(exemplu.length > 0 ? ['', em.comentariu('exemplu'), ...exemplu.map((l) => `    ${l}`)] : [])].map((l) => `% ${l}`.trimEnd())

  const apelate = apelateInLant(em.apeluri)
  const folosesteSgn = em.folosesteSgn || [...apelate.values()].some((c) => c.folosesteSgn)
  const sgn = folosesteSgn ? ['', 'function s = sgn(x)', `    % ${em.comentariu('sgn')}`, '    if x >= 0, s = 1; else, s = -1; end', 'end'] : []
  // prima functie este cea a fisierului; cele locale o urmeaza
  const cod = [...antet, ...linii, ...[...apelate.values()].flatMap((c) => ['', ...c.linii]), ...sgn, ''].join('\n')
  return { cod, functie, linii, folosesteSgn, iesiri, tipuriIesiri: iesiri.map((n) => em.tipuri.get(n) ?? 'scalar'), exemplu, rezultateExemplu, apelate }
}

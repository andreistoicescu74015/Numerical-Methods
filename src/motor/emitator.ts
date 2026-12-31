// Partea comuna a exporturilor pseudocodului (python.ts, matlab.ts): numele folosite de program, tipurile lor
// (matrice, vector, scalar), tabloul la care se refera un element si scoaterea sumelor in bucle. Ce scrie limba
// tinta ramane in fisierul ei.
import { algoritm } from '../biblioteca'
import type { Expr, Instr, Interval, Program } from './ast'
import type { Limba } from './mesaje'

export type TipNume = 'matrice' | 'vector' | 'rand' | 'scalar'

export interface OptiuniExport {
  nume: string
  intrari: { nume: string; tip: 'matrice' | 'vector' | 'scalar' }[]
  // ce intoarce functia; fara lista, tablourile scrise de program (sau scalarii, daca nu scrie niciunul)
  iesiri?: string[]
  // algoritmul cere ca prima matrice sa fie patrata: n se ia din numarul de linii, ca in laborator;
  // altfel n este numarul de coloane, ca in interpretor
  patrata?: boolean
  limba?: Limba
  // valorile intrarilor, pentru apelul scris in fisier; fara ele, fisierul are doar functia
  exemplu?: Record<string, number | number[] | number[][]>
}

// numele literelor in Python, unde lambda este un cuvant cheie; matlab.ts schimba doua dintre ele
export const GRECESTI: Record<string, string> = {
  α: 'alpha',
  β: 'beta',
  γ: 'gamma',
  δ: 'delta',
  ε: 'eps',
  ζ: 'zeta',
  η: 'eta',
  θ: 'theta',
  ι: 'iota',
  κ: 'kappa',
  λ: 'lam',
  μ: 'mu',
  ν: 'nu',
  ξ: 'xi',
  ο: 'omicron',
  π: 'pi',
  ρ: 'rho',
  σ: 'sigma',
  τ: 'tau',
  υ: 'upsilon',
  φ: 'phi',
  χ: 'chi',
  ψ: 'psi',
  ω: 'omega',
}

// numele acumulatorului unei sume scoase in bucla
export const SUMA: Record<Limba, string> = { ro: 'suma', en: 'total' }

// O expresie rupta in bucati de cel mult `latime` coloane, la un spatiu aflat inaintea unui operator
// sau dupa o virgula: cat mai in afara parantezelor, iar la aceeasi adancime intai la virgula, apoi la + si -.
// O bucata care incepe intr-o paranteza deschisa este impinsa cu un nivel.
export function rupe(text: string, latime: number): string[] {
  const bucati: string[] = []
  let rest = text
  let adancime = 0
  for (;;) {
    const alineat = '    '.repeat(adancime)
    if (alineat.length + rest.length <= latime) return [...bucati, alineat + rest]
    let loc = { k: -1, adancime: 0, scor: Infinity }
    for (let k = 0, d = adancime; k < rest.length && alineat.length + k <= latime; k++) {
      if ('(['.includes(rest[k])) d++
      else if (')]'.includes(rest[k])) d--
      else if (rest[k] === ' ' && !/(^| )[-+*/@]+$/.test(rest.slice(0, k))) {
        const scor = 3 * d + (rest[k - 1] === ',' ? 0 : /^ [-+] /.test(rest.slice(k, k + 3)) ? 1 : 2)
        if (scor <= loc.scor) loc = { k, adancime: d, scor }
      }
    }
    // un singur nume sau numar mai lat decat linia ramane asa
    if (loc.k < 0) return [...bucati, alineat + rest]
    bucati.push(alineat + rest.slice(0, loc.k))
    rest = rest.slice(loc.k + 1)
    adancime = loc.adancime
  }
}

export interface Inventar {
  nume: Set<string>
  bucle: Set<string>
  // m sau n citite inainte ca programul sa le atribuie
  citite: Set<string>
  atribuite: Set<string>
  // variabile de bucla citite si in afara buclei lor
  cititeInAfara: Set<string>
  // tablou -> capetele buclelor "v = 1 : L" care ii scriu direct fiecare element x_v
  acoperite: Map<string, string[]>
  // algoritmii din biblioteca apelati (sau nume de element care ar putea fi apeluri)
  apeluri: Set<string>
  // tablourile declarate cu "fie"
  declarate: Set<string>
}

// Numele, tipurile si expresiile unui program, tinute cat i se scrie codul. O instanta este o trecere prin program.
export abstract class EmitatorComun {
  tipuri = new Map<string, TipNume>()
  alias = new Map<string, string>()
  // variabilele legate acum de o suma sau de un extrem, cu numele lor in cod
  protected locali: [string, string][] = []
  // numele din cod ale buclelor "pentru" in care ne aflam
  protected bucle: string[] = []
  // numele in care ajunge valoarea unei sume sau a unui extrem scos inaintea instructiunii
  protected sume = new Map<Expr, string>()
  // numele ajutatoare (sume, pozitii) folosite de instructiunea curenta
  protected ajutatoare = new Set<string>()
  protected scrise: string[] = []
  protected coduri = new Map<string, string>()
  protected luate = new Set<string>()

  constructor(
    protected opt: OptiuniExport,
    protected inv: Inventar,
  ) {}

  // numele din pseudocod scris dupa regulile limbii tinta, inca nedeosebit de celelalte
  protected abstract scrieNume(n: string): string
  protected abstract scoateSuma(e: Extract<Expr, { tip: 'suma' }>, nivel: number): void
  protected scoateExtrem(_e: Extract<Expr, { tip: 'extrem' }>, _nivel: number): void {}

  // Numele din cod al unui nume din pseudocod. Doua nume diferite nu ajung niciodata la acelasi nume.
  nume(n: string): string {
    const stiut = this.coduri.get(n)
    if (stiut) return stiut
    const s = this.scrieNume(n)
    let liber = s
    for (let k = 2; this.luate.has(liber); k++) liber = `${s}_${k}`
    this.coduri.set(n, liber)
    this.luate.add(liber)
    return liber
  }

  // un nume ajutator care nu e al programului si nu e folosit de instructiunea curenta
  protected numeNou(baza: string): string {
    const ocupat = (x: string) => this.luate.has(x) || this.ajutatoare.has(x) || this.locali.some(([, p]) => p === x)
    let s = baza
    for (let k = 1; ocupat(s); k++) s = `${baza}${k}`
    this.ajutatoare.add(s)
    return s
  }

  protected rezolva(nume: string): string {
    const a = this.alias.get(nume)
    if (a) return a
    if (this.tipuri.has(nume)) return nume
    const mare = nume.toUpperCase()
    if (this.tipuri.has(mare)) return mare
    return nume
  }

  protected esteTablou(nume: string): boolean {
    const t = this.tipuri.get(nume)
    return t === 'matrice' || t === 'vector'
  }

  // Tabloul unui element ca a_ij, ca in interpretor: cand litera mica e un scalar, tabloul cu
  // litera mare castiga daca numarul de indici i se potriveste.
  protected tablouElem(e: Extract<Expr, { tip: 'elem' }>): string {
    const nume = this.rezolva(e.nume)
    if (this.esteTablou(nume)) return nume
    const mare = e.nume.toUpperCase()
    const t = this.tipuri.get(mare)
    return (t === 'vector' && e.idx.length === 1) || (t === 'matrice' && e.idx.length === 2) ? mare : nume
  }

  protected local(nume: string): string | undefined {
    for (let k = this.locali.length - 1; k >= 0; k--) if (this.locali[k][0] === nume) return this.locali[k][1]
    return undefined
  }

  tip(e: Expr): TipNume {
    switch (e.tip) {
      case 'var':
        return this.local(e.nume) ? 'scalar' : (this.tipuri.get(this.rezolva(e.nume)) ?? 'scalar')
      case 'felie': {
        const baza = this.tipuri.get(this.rezolva(e.nume))
        if (baza === 'vector' || e.idx.length === 1) return 'vector'
        const unul = (x: Expr | Interval | null) => x !== null && x.tip !== 'interval'
        return unul(e.idx[0]) ? 'rand' : unul(e.idx[1]) ? 'vector' : 'matrice'
      }
      case 'bin': {
        const a = this.tip(e.a)
        const b = this.tip(e.b)
        if (e.op === '^') return 'scalar'
        if (e.op === '*') {
          if (a === 'matrice' && b === 'vector') return 'vector'
          if (a === 'matrice' && b === 'matrice') return 'matrice'
          if (a === 'rand' && b === 'vector') return 'scalar'
          if (a === 'rand' && b === 'matrice') return 'rand'
          if (a === 'vector' && b === 'rand') return 'matrice'
          if (a === 'scalar') return b
          return a
        }
        return a === 'scalar' ? b : a
      }
      case 'neg':
        return this.tip(e.a)
      case 'transp': {
        const a = this.tip(e.a)
        return a === 'vector' ? 'rand' : a === 'rand' ? 'vector' : a
      }
      default:
        return 'scalar'
    }
  }

  protected eViu(v: string, cod: string): boolean {
    return this.bucle.includes(cod) || this.inv.atribuite.has(v) || this.inv.cititeInAfara.has(v) || this.opt.intrari.some((i) => i.nume === v) || this.locali.some(([, p]) => p === cod) || this.ajutatoare.has(cod)
  }

  // Leaga variabila unei sume de un nume din cod. Numele ei, daca nu ar strica o variabila vie:
  // o bucla in care ne aflam, un scalar al programului, o variabila de bucla citita si dupa bucla ei.
  protected leaga<T>(v: string, f: (cod: string) => T): T {
    const propriu = this.nume(v)
    const cod = this.eViu(v, propriu) ? this.numeNou(propriu) : propriu
    this.locali.push([v, cod])
    try {
      return f(cod)
    } finally {
      this.locali.pop()
    }
  }

  // Tabloul din care un extrem isi ia termenii, cand termenul este un element al lui, |a_ik| sau a_ik, cu variabila
  // extremului intr-un singur indice: extremul se poate lua atunci pe o felie.
  protected peFelie(e: Extract<Expr, { tip: 'extrem' }>): { baza: string; modul: boolean; idx: Expr[]; cuVar: boolean[] } | null {
    const modul = e.corp.tip === 'abs'
    const miez = modul ? (e.corp as Extract<Expr, { tip: 'abs' }>).a : e.corp
    if (miez.tip !== 'elem' || !this.esteTablou(this.tablouElem(miez))) return null
    const cuVar = miez.idx.map((x) => x.tip === 'var' && x.nume === e.var)
    const altele = miez.idx.filter((_, k) => !cuVar[k])
    if (cuVar.filter(Boolean).length !== 1 || altele.some((x) => pomeneste(x, e.var))) return null
    return { baza: this.tablouElem(miez), modul, idx: miez.idx, cuVar }
  }

  // Sumele unei instructiuni se scot in bucle de acumulare puse inaintea ei, ca in laborator: s = 0, apoi
  // s = s + termen pentru fiecare j. Extremele se scot doar unde limba cere o instructiune pentru ele.
  protected scoateSume(e: Expr, nivel: number): void {
    switch (e.tip) {
      case 'suma':
        this.scoateSuma(e, nivel)
        return
      case 'extrem':
        this.scoateExtrem(e, nivel)
        return
      case 'bin':
      case 'cmp':
        this.scoateSume(e.a, nivel)
        this.scoateSume(e.b, nivel)
        return
      case 'logic':
        // partea a doua se evalueaza doar cand prima nu hotaraste: sumele ei raman in expresie
        this.scoateSume(e.a, nivel)
        return
      case 'neg':
      case 'abs':
      case 'norma':
      case 'transp':
        this.scoateSume(e.a, nivel)
        return
      case 'apel':
        e.args.forEach((x) => this.scoateSume(x, nivel))
        return
      default:
        return
    }
  }

  protected noteazaScris(nume: string): void {
    if (!this.scrise.includes(nume)) this.scrise.push(nume)
  }

  // x ← UTRIS(U, d) cu nume simplu: apel cand numele e al unui algoritm din biblioteca si nu
  // exista un tablou cu acest nume, ca in interpretor
  protected caApel(s: Extract<Instr, { tip: 'atrib' }>): Extract<Instr, { tip: 'apel' }> | null {
    if (s.expr.tip !== 'elem' || !algoritm(s.expr.nume) || this.esteTablou(this.tablouElem(s.expr)) || s.tinta.tip !== 'var' || s.eticheta || s.bucla) return null
    return { tip: 'apel', linie: s.linie, tinte: [s.tinta.nume], nume: s.expr.nume, args: s.expr.idx }
  }

  protected pomenesteTablou(e: Expr, baze: string[]): boolean {
    switch (e.tip) {
      case 'num':
        return false
      case 'var':
        return baze.includes(this.rezolva(e.nume))
      case 'elem':
        return baze.includes(this.tablouElem(e)) || e.idx.some((x) => this.pomenesteTablou(x, baze))
      case 'felie':
        return baze.includes(this.rezolva(e.nume))
      case 'bin':
      case 'cmp':
      case 'logic':
        return this.pomenesteTablou(e.a, baze) || this.pomenesteTablou(e.b, baze)
      case 'neg':
      case 'abs':
      case 'norma':
      case 'transp':
        return this.pomenesteTablou(e.a, baze)
      case 'apel':
        return e.args.some((x) => this.pomenesteTablou(x, baze))
      case 'suma':
      case 'extrem':
        return this.pomenesteTablou(e.corp, baze) || this.pomenesteTablou(e.de, baze) || this.pomenesteTablou(e.la, baze)
    }
  }

  // ce intoarce functia cand programul nu spune: tablourile scrise, altfel scalarii scrisi
  iesiriDeduse(): string[] {
    const tablouri = this.scrise.filter((n) => this.esteTablou(n))
    return tablouri.length > 0 ? tablouri : this.scrise.filter((n) => !this.inv.bucle.has(n))
  }
}

export function pomeneste(e: Expr, nume: string): boolean {
  switch (e.tip) {
    case 'num':
      return false
    case 'var':
      return e.nume === nume
    case 'elem':
      return e.idx.some((x) => pomeneste(x, nume))
    case 'felie':
      return e.idx.some((x) => x !== null && (x.tip === 'interval' ? pomeneste(x.de, nume) || pomeneste(x.la, nume) : pomeneste(x, nume)))
    case 'bin':
    case 'cmp':
    case 'logic':
      return pomeneste(e.a, nume) || pomeneste(e.b, nume)
    case 'neg':
    case 'abs':
    case 'norma':
    case 'transp':
      return pomeneste(e.a, nume)
    case 'apel':
      return e.args.some((x) => pomeneste(x, nume))
    case 'suma':
    case 'extrem':
      return pomeneste(e.de, nume) || pomeneste(e.la, nume) || (e.var !== nume && pomeneste(e.corp, nume))
  }
}

// Numele folosite de program, variabilele de bucla si ce se mai poate afla dintr-o singura parcurgere.
export function inventar(program: Program): Inventar {
  const nume = new Set<string>()
  const bucle = new Set<string>()
  const citite = new Set<string>()
  const scriseSus = new Set<string>()
  const atribuite = new Set<string>()
  const cititeLiber = new Set<string>()
  const acoperite = new Map<string, string[]>()
  const apeluri = new Set<string>()
  const declarate = new Set<string>()
  const legate: string[] = []
  const acopera = (tablou: string, la: Expr) => acoperite.set(tablou, [...(acoperite.get(tablou) ?? []), JSON.stringify(la)])
  const dinExpr = (e: Expr): void => {
    switch (e.tip) {
      case 'num':
        return
      case 'var':
        nume.add(e.nume)
        if (!scriseSus.has(e.nume)) citite.add(e.nume)
        if (!legate.includes(e.nume)) cititeLiber.add(e.nume)
        return
      case 'elem':
        nume.add(e.sursa)
        nume.add(e.nume)
        if (!legate.includes(e.sursa)) cititeLiber.add(e.sursa)
        e.idx.forEach(dinExpr)
        return
      case 'felie':
        nume.add(e.nume)
        for (const x of e.idx) {
          if (x === null) continue
          if (x.tip === 'interval') {
            dinExpr(x.de)
            dinExpr(x.la)
          } else dinExpr(x)
        }
        return
      case 'bin':
      case 'cmp':
      case 'logic':
        dinExpr(e.a)
        dinExpr(e.b)
        return
      case 'neg':
      case 'abs':
      case 'norma':
      case 'transp':
        dinExpr(e.a)
        return
      case 'apel':
        e.args.forEach(dinExpr)
        return
      case 'suma':
      case 'extrem':
        nume.add(e.var)
        dinExpr(e.de)
        dinExpr(e.la)
        legate.push(e.var)
        dinExpr(e.corp)
        legate.pop()
        return
    }
  }
  const unu = (e: Expr) => e.tip === 'num' && e.v === 1
  // atribuirea scrie direct elementul x_v al unui tablou, cu v variabila buclei
  const scrieElementul = (s: Instr, v: string): string | null => (s.tip === 'atrib' && !s.bucla && s.tinta.tip === 'elem' && s.tinta.idx.length === 1 && s.tinta.idx[0].tip === 'var' && s.tinta.idx[0].nume === v ? s.tinta.nume : null)
  const dinInstr = (s: Instr, sus: boolean): void => {
    switch (s.tip) {
      case 'atrib':
        if (s.bucla) {
          bucle.add(s.bucla.var)
          nume.add(s.bucla.var)
          dinExpr(s.bucla.de)
          dinExpr(s.bucla.la)
          legate.push(s.bucla.var)
          if (unu(s.bucla.de) && s.tinta.tip === 'elem' && s.tinta.idx.length === 1 && s.tinta.idx[0].tip === 'var' && s.tinta.idx[0].nume === s.bucla.var) acopera(s.tinta.nume, s.bucla.la)
        }
        dinExpr(s.expr)
        if (s.expr.tip === 'elem' && s.tinta.tip === 'var' && !s.bucla && !s.eticheta && algoritm(s.expr.nume)) apeluri.add(s.expr.nume)
        if (s.tinta.tip === 'var') {
          nume.add(s.tinta.nume)
          atribuite.add(s.tinta.nume)
          if (sus) scriseSus.add(s.tinta.nume)
        } else {
          if (s.tinta.tip === 'elem') atribuite.add(s.tinta.sursa)
          dinExpr(s.tinta)
        }
        if (s.bucla) legate.pop()
        return
      case 'schimb':
        dinExpr(s.a)
        dinExpr(s.b)
        return
      case 'pentru':
        bucle.add(s.var)
        nume.add(s.var)
        dinExpr(s.de)
        dinExpr(s.la)
        if (s.pas) dinExpr(s.pas)
        if (unu(s.de) && !s.pas)
          for (const x of s.corp) {
            const tablou = scrieElementul(x, s.var)
            if (tablou) acopera(tablou, s.la)
          }
        legate.push(s.var)
        s.corp.forEach((x) => dinInstr(x, false))
        legate.pop()
        return
      case 'daca':
        dinExpr(s.cond)
        s.atunci.forEach((x) => dinInstr(x, false))
        s.altfel?.forEach((x) => dinInstr(x, false))
        return
      case 'cattimp':
        dinExpr(s.cond)
        s.corp.forEach((x) => dinInstr(x, false))
        return
      case 'fie':
        for (const d of s.decl) {
          nume.add(d.nume)
          declarate.add(d.nume)
          d.dims.forEach(dinExpr)
        }
        return
      case 'apel':
        s.args.forEach(dinExpr)
        for (const t of s.tinte) {
          nume.add(t)
          atribuite.add(t)
          if (sus) scriseSus.add(t)
        }
        apeluri.add(s.nume)
        return
      default:
        return
    }
  }
  program.instr.forEach((s) => dinInstr(s, true))
  return { nume, bucle, citite, atribuite, cititeInAfara: new Set([...cititeLiber].filter((n) => bucle.has(n))), acoperite, apeluri, declarate }
}

export const aceeasi = (a: Set<string>, b: Set<string>) => a.size === b.size && [...a].every((x) => b.has(x))

// Functiile la care se ajunge prin apeluri, si prin apelurile algoritmilor apelati: inaintea fiecarui
// algoritm apelat stau cele la care ajunge el, iar una intalnita a doua oara nu se repeta.
export function apelateInLant<T extends { apelate: Map<string, T> }>(apeluri: Map<string, T>): Map<string, T> {
  const apelate = new Map<string, T>()
  for (const [id, c] of apeluri) for (const [i, f] of [...c.apelate, [id, c] as const]) if (!apelate.has(i)) apelate.set(i, f)
  return apelate
}

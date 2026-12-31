// Calculul unei formule LaTeX scrise pe o pagină de tip, pe matrice date: o formulă cu un semn greșit nu trece.
//
// Ce poate conține: numere, + − · / și înmulțirea nescrisă, puteri, \frac, \sqrt, |x|, \|x\| (norma 2), \sum, \prod,
// \cdots între doi factori de același fel (t_{12} t_{23} \cdots t_{n-1,n}), \min, \max, \det, transpusa ^T, inversa
// ^{-1}, submatricea lider ^{[k]} (cu determinantul 1 la k = 0), matricea unitate I, elementul unui produs (TS)_{ij}.
// Matricele au litera mare, elementele lor litera mică, t_{ij}; un vector este o matrice cu o coloană, x_i.
//
// O formulă are grupuri despărțite de \qquad. Un grup are una sau mai multe relații, despărțite de \quad, și la urmă,
// în paranteză, domeniul lor: \quad (i \le j), \quad (k = 1 : n - 1). Un indice nelegat (i, j, k, l, m) ia toate
// valorile din domeniu; fără el, de la 1 la n. O poziție din afara matricei este o greșeală: lipsește domeniul.
import { determinant } from '../src/tipuri/_operatii'
import type { Matrice, Semn } from '../src/tipuri/_forma'

export class AfaraMatricei extends Error {}

type Val = number | Matrice
type Mediu = { n: number; litere: Record<string, Semn>; indici: Record<string, number> }
type Nod = ((m: Mediu) => Val) & { element?: { litera: string; indici: ((m: Mediu) => number)[] } }

const SPATII = /^\\[,;:! ]|^\\(?:left|right|[Bb]ig[lrg]?)(?![A-Za-z])/
export function bucati(tex: string): string[] {
  const rez: string[] = []
  let s = tex
  while (s) {
    const spatiu = s.match(SPATII) ?? s.match(/^\s+/)
    if (spatiu) {
      s = s.slice(spatiu[0].length)
      continue
    }
    const b = s.match(/^\\\||^\\[A-Za-z]+|^\d+(?:\.\d+)?|^./su)![0]
    rez.push(b)
    s = s.slice(b.length)
  }
  return rez
}

const RELATII: Record<string, (a: Val, b: Val) => boolean> = {
  '=': (a, b) => egale(a, b),
  '\\ne': (a, b) => !egale(a, b),
  '\\neq': (a, b) => !egale(a, b),
  '<': (a, b) => numar(a) < numar(b) - 1e-9,
  '>': (a, b) => numar(a) > numar(b) + 1e-9,
  '\\le': (a, b) => numar(a) <= numar(b) + 1e-9 * Math.max(1, Math.abs(numar(b))),
  '\\ge': (a, b) => numar(a) >= numar(b) - 1e-9 * Math.max(1, Math.abs(numar(b))),
}
const INDICI = 'ijklm'
const GRECE = ['alpha', 'beta', 'gamma', 'lambda', 'mu', 'rho', 'sigma', 'varphi'].map((x) => `\\${x}`)
const INCEPUT = ['(', '|', '\\|', '\\frac', '\\sqrt', '\\sum', '\\prod', '\\det', '\\min', '\\max', ...GRECE]

const numar = (a: Val): number => {
  if (typeof a === 'number') return a
  if (a.length === 1 && a[0].length === 1) return a[0][0]
  throw new Error('o matrice în locul unui număr')
}
function egale(a: Val, b: Val): boolean {
  if (typeof a === 'number' || typeof b === 'number') return Math.abs(numar(a) - numar(b)) <= 1e-6 * Math.max(1, Math.abs(numar(a)), Math.abs(numar(b)))
  const mare = Math.max(1, ...a.flat().map(Math.abs), ...b.flat().map(Math.abs))
  return a.length === b.length && a.every((l, i) => l.length === b[i].length && l.every((x, j) => Math.abs(x - b[i][j]) <= 1e-6 * mare))
}
function ori(a: Val, b: Val): Val {
  if (typeof a === 'number') return typeof b === 'number' ? a * b : b.map((l) => l.map((x) => a * x))
  if (typeof b === 'number') return ori(b, a)
  if (a[0].length !== b.length) throw new Error(`produs ${a.length}×${a[0].length} cu ${b.length}×${b[0].length}`)
  const P = a.map((l) => b[0].map((_, j) => l.reduce((s, x, k) => s + x * b[k][j], 0)))
  return P.length === 1 && P[0].length === 1 ? P[0][0] : P
}
const plus = (a: Val, b: Val, semn: number): Val => {
  if (typeof a === 'number' || typeof b === 'number') return numar(a) + semn * numar(b)
  return a.map((l, i) => l.map((x, j) => x + semn * b[i][j]))
}
const transpusa = (A: Matrice): Matrice => A[0].map((_, j) => A.map((l) => l[j]))
const unitate = (n: number): Matrice => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)))
// coloana j a inversei, din minori: matricele sunt mici
function inversa(A: Matrice): Matrice {
  const d = determinant(A)
  if (d === 0) throw new Error('inversa unei matrice singulare')
  const minor = (r: number, c: number) => A.filter((_, i) => i !== r).map((l) => l.filter((_, j) => j !== c))
  return A.map((_, i) => A.map((_, j) => ((i + j) % 2 ? -1 : 1) * (A.length === 1 ? 1 : determinant(minor(j, i))) / d))
}
function elementul(M: Matrice, i: number, j: number): number {
  const x = Number.isInteger(i) && Number.isInteger(j) ? M[i - 1]?.[j - 1] : undefined
  if (x === undefined) throw new AfaraMatricei(`poziția (${i}, ${j}) este în afara matricei: scrie domeniul indicilor, \\quad (k = 1 : n - 1)`)
  return x
}

// Un cititor recursiv: fiecare metodă citește o parte a formulei și întoarce funcția care o calculează.
class Cititor {
  private p = 0
  liberi = new Set<string>()
  private legati: string[] = []
  constructor(private b: string[]) {}
  gata = (): boolean => this.p >= this.b.length
  vede = (k = 0): string => this.b[this.p + k] ?? ''
  ia(asteptat?: string): string {
    const x = this.b[this.p++]
    if (x === undefined || (asteptat && x !== asteptat)) throw new Error(`formula: aștept "${asteptat ?? 'ceva'}", găsesc "${x ?? 'sfârșitul'}" (${this.b.join(' ')})`)
    return x
  }

  // a = b \le c, sau k = 1 : n - 1
  relatie(): (m: Mediu) => boolean {
    const [parti, semne]: [Nod[], string[]] = [[this.expresie()], []]
    const domenii: (Nod | undefined)[] = []
    while (this.vede() in RELATII) {
      semne.push(this.ia())
      parti.push(this.expresie())
      if (this.vede() === ':') {
        this.ia()
        domenii[semne.length - 1] = this.expresie()
      }
    }
    if (!semne.length) throw new Error(`formula: o parte fără relație (${this.b.join(' ')})`)
    return (m) =>
      semne.every((s, k) => {
        const [x, y, z] = [parti[k](m), parti[k + 1](m), domenii[k]?.(m)]
        return z === undefined ? RELATII[s](x, y) : numar(x) >= numar(y) && numar(x) <= numar(z)
      })
  }
  conditii(): (m: Mediu) => boolean {
    const r = [this.relatie()]
    while (this.vede() === ',') {
      this.ia()
      r.push(this.relatie())
    }
    return (m) => r.every((f) => f(m))
  }

  expresie(): Nod {
    const semn = this.vede() === '-' || this.vede() === '+' ? this.ia() : '+'
    const primul = this.termen()
    let rez: Nod = semn === '-' ? (m) => ori(-1, primul(m)) : primul
    while (this.vede() === '+' || this.vede() === '-') {
      const s = this.ia() === '-' ? -1 : 1
      const [a, b] = [rez, this.termen()]
      rez = (m) => plus(a(m), b(m), s)
    }
    return rez
  }

  private incepeFactor = (): boolean => /^[A-Za-z\d]/.test(this.vede()) || INCEPUT.includes(this.vede())
  termen(): Nod {
    const factori: Nod[] = [this.factor()]
    const inversi: boolean[] = [false]
    for (;;) {
      const x = this.vede()
      // o bară care închide un modul nu începe altul
      if ((x === '|' && this.bare) || (x === '\\|' && this.norme)) break
      if (x === '\\cdot' || x === '/') {
        this.ia()
        factori.push(this.factor())
        inversi.push(x === '/')
      } else if (x === '\\cdots') {
        this.ia()
        const ultimul = this.factor()
        const litera = ultimul.element?.litera
        if (!litera) throw new Error('formula: \\cdots cere factori de același fel, ca t_{12} t_{23} \\cdots t_{n-1,n}')
        const inainte: Nod[] = []
        while (factori.at(-1)?.element?.litera === litera) {
          inainte.unshift(factori.pop()!)
          inversi.pop()
        }
        factori.push(sir(inainte, ultimul))
        inversi.push(false)
      } else if (this.incepeFactor()) {
        factori.push(this.factor())
        inversi.push(false)
      } else break
    }
    return factori.length === 1 ? factori[0] : (m) => factori.reduce<Val>((a, f, k) => ori(a, inversi[k] ? 1 / numar(f(m)) : f(m)), 1)
  }
  private bare = 0
  private norme = 0

  private grup<T>(f: () => T): T {
    this.ia('{')
    const x = f()
    this.ia('}')
    return x
  }
  // indicii de sub o literă: {ij}, {12}, {k+1,k}, {i}, sau unul fără acolade
  private indici(): ((m: Mediu) => number)[] {
    const nr = (f: Nod) => (m: Mediu) => numar(f(m))
    if (this.vede() !== '{') return [nr(this.simplu())]
    return this.grup(() => {
      const inauntru: string[] = []
      for (let k = 0; this.vede(k) !== '}'; k++) inauntru.push(this.vede(k))
      if (inauntru.length > 1 && inauntru.every((x) => /^[a-z]$|^\d+$/.test(x))) {
        const rez = inauntru.flatMap((x) => (/\d/.test(x) ? [...x].map((c) => () => Number(c)) : [nr(this.nume(x))]))
        this.p += inauntru.length
        return rez
      }
      if (inauntru.length === 1 && /^\d\d$/.test(inauntru[0])) {
        this.p++
        return [...inauntru[0]].map((c) => () => Number(c))
      }
      const rez = [nr(this.expresie())]
      while (this.vede() === ',') {
        this.ia()
        rez.push(nr(this.expresie()))
      }
      return rez
    })
  }
  // I_n, \|x\|_2: indicele doar spune ordinul sau norma
  private faraIndici(): void {
    if (this.vede() !== '_') return
    this.ia()
    this.indici()
  }
  private simplu(): Nod {
    const x = this.ia()
    if (/^\d/.test(x)) return () => Number(x)
    return this.nume(x)
  }
  // o literă fără indici: un indice, n, sau un nume din mediu
  private nume(x: string): Nod {
    const liber = INDICI.includes(x) && !this.legati.includes(x)
    if (liber) this.liberi.add(x)
    return (m) => {
      if (x in m.indici) return m.indici[x]
      if (x === 'n') return m.n
      const v = m.litere[x]
      if (v !== undefined && typeof v !== 'function') return v
      if (x === 'I') return unitate(m.n)
      throw new Error(`formula: "${x}" nu are un înțeles: scrie-l în \`semne\``)
    }
  }

  factor(): Nod {
    const x = this.ia()
    let f: Nod
    if (/^\d/.test(x)) f = () => Number(x)
    else if (x === '(') {
      const e = this.expresie()
      this.ia(')')
      f = (m) => e(m)
    } else if (x === '|' || x === '\\|') {
      const ce = x === '|' ? 'bare' : 'norme'
      this[ce]++
      const e = this.expresie()
      this.ia(x)
      this[ce]--
      f = (m) => (x === '|' ? Math.abs(numar(e(m))) : Math.hypot(...[e(m)].flat(2)))
      this.faraIndici()
    } else if (x === '\\frac') {
      const [a, b] = [this.grup(() => this.expresie()), this.grup(() => this.expresie())]
      f = (m) => ori(a(m), 1 / numar(b(m)))
    } else if (x === '\\sqrt') {
      const a = this.grup(() => this.expresie())
      f = (m) => Math.sqrt(numar(a(m)))
    } else if (x === '\\det') {
      const a = this.factor()
      f = (m) => {
        const M = a(m)
        return typeof M === 'number' ? M : M.length ? determinant(M) : 1
      }
    } else if (x === '\\min' || x === '\\max') {
      this.ia('(')
      const e = [this.expresie()]
      while (this.vede() === ',') {
        this.ia()
        e.push(this.expresie())
      }
      this.ia(')')
      f = (m) => (x === '\\min' ? Math.min : Math.max)(...e.map((g) => numar(g(m))))
    } else if (x === '\\sum' || x === '\\prod') return this.suma(x === '\\sum')
    else if (this.vede() === '_' && x !== 'I') {
      this.ia()
      const indici = this.indici()
      f = Object.assign((m: Mediu) => valoareElement(m, x, indici.map((g) => g(m))), { element: { litera: x, indici } })
    } else {
      f = this.nume(x)
      this.faraIndici()
    }
    // puterile și, după o paranteză sau o putere, elementul: (TS)_{ij}, (T^{-1})_{1n}
    while (this.vede() === '^' || this.vede() === '_') {
      const g = f
      if (this.ia() === '_') {
        const indici = this.indici()
        f = (m) => {
          const M = g(m)
          const [i, j] = indici.map((h) => h(m))
          return elementul(typeof M === 'number' ? [[M]] : M, i, j ?? 1)
        }
      } else f = this.putere(g)
    }
    return f
  }
  private putere(g: Nod): Nod {
    if (this.vede() === 'T' || (this.vede() === '{' && this.vede(1) === 'T' && this.vede(2) === '}')) {
      if (this.vede() === '{') this.p += 3
      else this.p++
      return (m) => {
        const M = g(m)
        return typeof M === 'number' ? M : transpusa(M)
      }
    }
    if (this.vede() === '{' && this.vede(1) === '[') {
      this.p += 2
      const k = this.expresie()
      this.ia(']')
      this.ia('}')
      return (m) => {
        const [M, r] = [g(m), numar(k(m))]
        const A = typeof M === 'number' ? [[M]] : M
        if (r < 0 || r > A.length) throw new AfaraMatricei(`nu există submatricea lider de ordin ${r}`)
        return A.slice(0, r).map((l) => l.slice(0, r))
      }
    }
    const e = this.vede() === '{' ? this.grup(() => this.expresie()) : this.simplu()
    return (m) => {
      const [M, r] = [g(m), numar(e(m))]
      if (typeof M === 'number') return M ** r
      if (r === -1) return inversa(M)
      return Array.from({ length: r }).reduce<Val>((P) => ori(P, M), unitate(M.length))
    }
  }

  // \sum_{k=1}^{n}, \sum_{k}, \sum_{j \ne i}: termenul de după ea este sub sumă
  private suma(suma: boolean): Nod {
    this.ia('_')
    const v = this.vede() === '{' ? this.vede(1) : this.vede()
    if (!INDICI.includes(v)) throw new Error('formula: o sumă după i, j, k, l sau m')
    this.legati.push(v)
    let cond: (m: Mediu) => boolean = () => true
    let deLa: Nod = () => 1
    if (this.vede() !== '{') this.ia()
    else
      this.grup(() => {
        if (this.vede(1) === '}') this.ia()
        else if (this.vede(1) === '=') {
          this.p += 2
          deLa = this.expresie()
        } else cond = this.conditii()
      })
    let pana: Nod = (m) => m.n
    if (this.vede() === '^') {
      this.ia()
      pana = this.vede() === '{' ? this.grup(() => this.expresie()) : this.simplu()
    }
    const t = this.termen()
    this.legati.splice(this.legati.lastIndexOf(v), 1)
    return (m) => {
      let rez: Val = suma ? 0 : 1
      for (let k = numar(deLa(m)); k <= numar(pana(m)); k++) {
        const mk = { ...m, indici: { ...m.indici, [v]: k } }
        if (!cond(mk)) continue
        const x = t(mk)
        rez = suma ? (rez === 0 ? x : plus(rez, x, 1)) : ori(rez, x)
      }
      return rez
    }
  }
}

// t_{ij} este elementul matricei T; d_k, cu D diagonală, elementul (k, k); un șir din `semne` se cheamă cu indicele lui
function valoareElement(m: Mediu, litera: string, indici: number[]): number {
  const v = m.litere[litera]
  if (typeof v === 'function') {
    if (indici.length !== 1) throw new Error(`formula: ${litera} este un șir, cu un singur indice`)
    return v(indici[0])
  }
  const M = Array.isArray(v) ? v : m.litere[litera.toUpperCase()]
  if (!Array.isArray(M)) throw new Error(`formula: "${litera}_" nu are un înțeles: nu este matricea paginii, nici un factor, nici în \`semne\``)
  if (indici.length === 2) return elementul(M, indici[0], indici[1])
  if (M[0]?.length === 1 && M.length > 1) return elementul(M, indici[0], 1)
  if (M.every((l, i) => l.every((x, j) => i === j || x === 0))) return elementul(M, indici[0], indici[0])
  throw new Error(`formula: ${litera} cu un singur indice, dar matricea nu este diagonală`)
}

// t_{12} t_{23} \cdots t_{n-1,n}: factorul al v-lea este ultimul, cu v în locul literei care îi numără indicii
function sir(inainte: Nod[], ultimul: Nod): Nod {
  if (!inainte.length || inainte.length > 2) throw new Error('formula: înainte de \\cdots se scriu unul sau doi factori de același fel')
  const { litera, indici } = ultimul.element!
  return (m) => {
    const cu = (v: string, x: number) => (v === 'n' ? { ...m, n: x, litere: m.litere } : { ...m, indici: { ...m.indici, [v]: x } })
    const tinta = inainte.map((f) => f.element!.indici.map((g) => g(m)))
    for (const v of [...Object.keys(m.indici), 'n']) {
      const la = (x: number) => indici.map((g) => g(cu(v, x)))
      const acum = v === 'n' ? m.n : m.indici[v]
      for (let x = -1; x <= m.n + 2; x++)
        if (la(x).join() !== la(x + 1).join() && tinta.every((t, k) => t.join() === la(x + k).join())) {
          let rez = 1
          for (let y = x; y <= acum; y++) rez *= valoareElement(m, litera, la(y))
          return rez
        }
    }
    throw new Error('formula: factorii dinainte de \\cdots nu se continuă până la ultimul')
  }
}

export interface Formula {
  tex: string
  liberi: string[]
  relatie: (m: Mediu) => boolean
  domeniu: (m: Mediu) => boolean
}

// Relațiile unei formule, fiecare cu domeniul grupului ei.
export function citeste(tex: string): Formula[] {
  return tex.split('\\qquad').flatMap((grup) => {
    const parti = grup.split('\\quad').map((x) => x.trim().replace(/[,.;]$/, '').trim()).filter(Boolean)
    const ultima = bucati(parti.at(-1) ?? '')
    const areDomeniu = parti.length > 1 && ultima[0] === '(' && ultima.at(-1) === ')' && ultima.some((x) => x in RELATII)
    const d = areDomeniu ? new Cititor(ultima.slice(1, -1)) : null
    const domeniu = d ? d.conditii() : () => true
    if (d && !d.gata()) throw new Error(`formula: rămâne "${d.vede()}" în domeniul ${parti.at(-1)}`)
    return (areDomeniu ? parti.slice(0, -1) : parti).map((t) => {
      const c = new Cititor(bucati(t))
      const relatie = c.relatie()
      if (!c.gata()) throw new Error(`formula: nu știu să citesc "${c.vede()}" în ${t}`)
      return { tex: t, liberi: [...new Set([...c.liberi, ...(d?.liberi ?? [])])], relatie, domeniu }
    })
  })
}

// Încearcă o relație la toți indicii din domeniu: la câți s-a încercat și primul la care nu ține.
export function incearcaFormula(f: Formula, n: number, litere: Record<string, Semn>): { incercari: number; cade: string | null } {
  let incercari = 0
  const mers = (rest: string[], indici: Record<string, number>): string | null => {
    if (rest.length) {
      for (let x = 1; x <= n; x++) {
        const cade = mers(rest.slice(1), { ...indici, [rest[0]]: x })
        if (cade !== null) return cade
      }
      return null
    }
    const m = { n, litere, indici }
    const la = Object.entries(indici).map(([k, x]) => `${k} = ${x}`).join(', ')
    let inauntru = false
    try {
      inauntru = f.domeniu(m)
    } catch (e) {
      if (!(e instanceof AfaraMatricei)) throw e
    }
    if (!inauntru) return null
    incercari++
    try {
      return f.relatie(m) ? null : `n = ${n}, ${la}`
    } catch (e) {
      if (!(e instanceof AfaraMatricei)) throw e
      return `n = ${n}, ${la}: ${e.message}`
    }
  }
  return { cade: mers(f.liberi, {}), incercari }
}

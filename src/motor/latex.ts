// Randarea expresiilor ca siruri KaTeX, in doua moduri: simbolic (indicii inlocuiti cu
// valorile lor, numele pastrate) si numeric (fiecare frunza inlocuita cu valoarea ei).
import type { Expr } from './ast'
import { mesaj, numeFunctie } from './mesaje'
import type { Valoare } from './valori'

// Alfabetul grecesc, comanda care deseneaza chiar litera din pseudocod: ε si φ sunt formele "var". Σ lipseste,
// pentru ca in pseudocod este semnul sumei, nu un nume. Literele mari la fel cu cele latine (Α, Β) au comenzile
// lui KaTeX.
const GRECESTI: Record<string, string> = {
  α: '\\alpha',
  β: '\\beta',
  γ: '\\gamma',
  δ: '\\delta',
  ε: '\\varepsilon',
  ζ: '\\zeta',
  η: '\\eta',
  θ: '\\theta',
  ι: '\\iota',
  κ: '\\kappa',
  λ: '\\lambda',
  μ: '\\mu',
  ν: '\\nu',
  ξ: '\\xi',
  ο: '\\omicron',
  π: '\\pi',
  ρ: '\\rho',
  σ: '\\sigma',
  τ: '\\tau',
  υ: '\\upsilon',
  φ: '\\varphi',
  χ: '\\chi',
  ψ: '\\psi',
  ω: '\\omega',
  Α: '\\Alpha',
  Β: '\\Beta',
  Γ: '\\Gamma',
  Δ: '\\Delta',
  Ε: '\\Epsilon',
  Ζ: '\\Zeta',
  Η: '\\Eta',
  Θ: '\\Theta',
  Ι: '\\Iota',
  Κ: '\\Kappa',
  Λ: '\\Lambda',
  Μ: '\\Mu',
  Ν: '\\Nu',
  Ξ: '\\Xi',
  Ο: '\\Omicron',
  Π: '\\Pi',
  Ρ: '\\Rho',
  Τ: '\\Tau',
  Υ: '\\Upsilon',
  Φ: '\\Phi',
  Χ: '\\Chi',
  Ψ: '\\Psi',
  Ω: '\\Omega',
}

export type Mod = 'simbolic' | 'numeric'

// Scrie o valoare in LaTeX: `fmt`, zecimal, sau `latexFractie` din src/fractie.ts. Semnul sta in fata, ca un
// numar negativ sa primeasca paranteza de care are nevoie: 2 - (-1/3).
export type Scriitor = (x: number) => string

export interface InfoLatex {
  valoare(e: Expr): Valoare | undefined
  termeni(e: Expr): string[] | undefined
  simbolice: Set<string>
  // cum se scrie o valoare in modul numeric; numele, indicii si numerele din pseudocod nu trec prin ea
  numar: Scriitor
  // cu culori, elementele citite apar albastre si pivotul rosu, ca in grila
  culori: boolean
  // elementul e o celula de tablou, nu un scalar cu indice in nume (i_k); doar celulele se coloreaza
  eCelula?: (e: Extract<Expr, { tip: 'elem' }>) => boolean
}

// Clasele CSS ale rolurilor; culoarea lor vine din tema (luminoasa sau intunecata).
export const ROL = { scris: 'rol-scris', pivot: 'rol-pivot', citit: 'rol-citit' }

// \htmlClass cere optiunea `trust` la randare; sirurile vin doar din interpretor.
export const colorat = (s: string, clasa: string): string => `\\htmlClass{${clasa}}{${s}}`

export function numeLatex(nume: string): string {
  if (GRECESTI[nume]) return GRECESTI[nume]
  if (nume.length === 1) return nume
  return `\\mathit{${nume}}`
}

// cu 4 cifre semnificative; un singur parametru, ca sa mearga si in .map(fmt)
export const fmt = (x: number): string => fmtCifre(x, 4)

export function fmtCifre(x: number, cifre: number): string {
  if (Number.isNaN(x)) return '\\mathrm{NaN}'
  if (!Number.isFinite(x)) return x > 0 ? '\\infty' : '-\\infty'
  // un intreg are toate cifrele lui, cat timp String nu trece singur la 1e+21
  if (Number.isInteger(x) && Math.abs(x) < 1e21) return String(x)
  const s = String(Number(x.toPrecision(cifre)))
  const m = /^(-?[\d.]+)e([+-]\d+)$/.exec(s)
  if (m) return `${m[1]} \\cdot 10^{${Number(m[2])}}`
  return s
}

// Un numar din pseudocod se scrie cu toate cifrele lui, cum a fost dat: 0.015625, nu 0.01563.
export const literal = (x: number): string => fmtCifre(x, 17)

// Un numar scris de `fmtCifre` cu o putere a lui 10. Sta in paranteza ca impartitor (1 / 2 \cdot 10^{-7} s-ar
// citi (1 / 2) \cdot 10^{-7}), sub un exponent (10^{-7}^{2} are doi, pe care KaTeX ii refuza) si ca factor, ca
// sa se vada care sunt cei doi factori. La deimpartit, semnul impartirii il desparte destul.
const CU_PUTERE = /^-?[\d.]+ \\cdot 10\^\{-?\d+\}$/
export const cuPutere = (s: string): boolean => CU_PUTERE.test(s)

// peste atatea elemente un tablou nu se mai scrie desfasurat in formula, ramane numele lui
export const MAX_DESFASURAT = 36

// Vectorii se scriu coloana si matricele intregi, ca operatia dintre ele sa se vada: un produs
// matrice-vector arata ca in curs, nu ca un nume urmat de un sir de numere.
export function valoareLatex(v: Valoare | undefined, nume = '?', numar: Scriitor = fmt): string {
  if (!v) return numeLatex(nume)
  if (v.tip === 'scalar') return numar(v.v)
  if (v.d.length > MAX_DESFASURAT) return numeLatex(nume)
  const n = v.tip === 'matrice' ? v.n : v.tip === 'rand' ? v.n : 1
  const linii: string[] = []
  for (let k = 0; k < v.d.length; k += n) linii.push(v.d.slice(k, k + n).map((x) => numar(x)).join(' & '))
  // randurile cu fractii sunt mai inalte: fara loc intre ele, numitorul unuia il atinge pe numaratorul celuilalt
  const rand = linii.some((l) => l.includes('\\tfrac')) ? ' \\\\[0.4em] ' : ' \\\\ '
  return `\\begin{bmatrix} ${linii.join(rand)} \\end{bmatrix}`
}

// Expresia asa cum e scrisa in program, fara valori: indicii raman litere.
const SCRIS: InfoLatex = { valoare: () => undefined, termeni: () => undefined, simbolice: new Set(), numar: fmt, culori: false }
export const latexScris = (e: Expr): string => latex(e, SCRIS, 'simbolic')

function prec(e: Expr): number {
  switch (e.tip) {
    case 'logic':
      return e.op === 'sau' ? -2 : -1
    case 'cmp':
      return 0
    case 'bin':
      return e.op === '+' || e.op === '-' ? 1 : e.op === '^' ? 4 : 2
    case 'suma':
    case 'extrem':
      return 1.5
    case 'neg':
      return 3
    default:
      return 5
  }
}

export function contine(e: Expr, nume: Set<string>): boolean {
  switch (e.tip) {
    case 'num':
      return false
    case 'var':
      return nume.has(e.nume)
    case 'elem':
      return e.idx.some((x) => contine(x, nume))
    case 'felie':
      return e.idx.some((x) => x !== null && (x.tip === 'interval' ? contine(x.de, nume) || contine(x.la, nume) : contine(x, nume)))
    case 'bin':
    case 'cmp':
    case 'logic':
      return contine(e.a, nume) || contine(e.b, nume)
    case 'neg':
    case 'abs':
    case 'norma':
    case 'transp':
      return contine(e.a, nume)
    case 'apel':
      return e.args.some((x) => contine(x, nume))
    case 'suma':
    case 'extrem':
      return contine(e.de, nume) || contine(e.la, nume) || contine(e.corp, nume)
  }
}

function indice(e: Expr, info: InfoLatex): string {
  if (!contine(e, info.simbolice)) {
    const v = info.valoare(e)
    if (v && v.tip === 'scalar') return fmt(v.v)
  }
  return latex(e, info, 'simbolic')
}

function indici(idx: Expr[], info: InfoLatex): string {
  const s = idx.map((x) => indice(x, info))
  return s.every((x) => x.length === 1) ? s.join('') : s.join(',')
}

// un numar scris ca fractie, singur
const FRACTIE = /^-?\\tfrac\{\d+\}\{\d+\}$/

function copil(c: Expr, p: number, info: InfoLatex, mod: Mod, dreapta = false, op?: string): string {
  const s = latex(c, info, mod)
  const pc = prec(c)
  let paranteze = pc < p || (dreapta && pc === p && (op === '-' || op === '/'))
  // sub un exponent stau in paranteza si o transpusa, care are deja unul, si o fractie, ca el sa nu para
  // doar al ei de sus sau de jos
  if (op === '^' && !dreapta && (pc < 5 || c.tip === 'transp' || FRACTIE.test(s))) paranteze = true
  if (cuPutere(s) && (op === '*' || op === '^' || (op === '/' && dreapta))) paranteze = true
  if (!paranteze && s.startsWith('-') && (dreapta || op === '*' || op === '/' || op === '^')) paranteze = true
  return paranteze ? `\\left(${s}\\right)` : s
}

// In modul numeric, operatiile pe vectori se scriu cu operanzii lor ((1, 0) / 1), ca pasul
// intermediar sa se vada; doar frunzele devin valori.
export function latex(e: Expr, info: InfoLatex, mod: Mod): string {
  switch (e.tip) {
    case 'num':
      return literal(e.v)
    case 'var':
      return mod === 'simbolic' || info.simbolice.has(e.nume) ? numeLatex(e.nume) : valoareLatex(info.valoare(e), e.nume, info.numar)
    case 'elem': {
      if (mod === 'numeric' && !contine(e, info.simbolice)) {
        const v = info.valoare(e)
        if (v) return valoareLatex(v, e.sursa, info.numar)
      }
      const s = `${numeLatex(e.nume)}_{${indici(e.idx, info)}}`
      return info.culori && (info.eCelula?.(e) ?? true) ? colorat(s, ROL.citit) : s
    }
    case 'felie': {
      if (mod === 'numeric') {
        const v = info.valoare(e)
        if (v && (v.tip === 'scalar' || v.d.length <= MAX_DESFASURAT)) return valoareLatex(v, e.nume, info.numar)
      }
      const parti = e.idx.map((x) => (x === null ? ':' : x.tip === 'interval' ? `${indice(x.de, info)}\\!:\\!${indice(x.la, info)}` : indice(x, info)))
      return `${numeLatex(e.nume)}(${parti.join(',\\,')})`
    }
    case 'bin': {
      const p = prec(e)
      const a = copil(e.a, p, info, mod, false, e.op)
      if (e.op === '^') return `${a}^{${latex(e.b, info, mod)}}`
      let b: string
      if (e.op === '/' && e.b.tip === 'elem' && info.culori && mod === 'simbolic') {
        info.culori = false
        b = colorat(copil(e.b, p, info, mod, true, e.op), ROL.pivot)
        info.culori = true
      } else b = copil(e.b, p, info, mod, true, e.op)
      if (e.op === '*') {
        const alaturat = mod === 'simbolic' && e.juxta && e.a.tip !== 'num' && e.b.tip !== 'num'
        return alaturat ? `${a}\\,${b}` : `${a} \\cdot ${b}`
      }
      return `${a} ${e.op} ${b}`
    }
    case 'neg':
      // o valoare negativa intra in paranteza: -σ = -(-5), nu --5
      return `-${copil(e.a, 3, info, mod, true)}`
    case 'abs':
      return `\\left|${latex(e.a, info, mod)}\\right|`
    case 'norma':
      return `\\left\\|${latex(e.a, info, mod)}\\right\\|${e.F ? '_F' : ''}`
    case 'transp':
      return `${copil(e.a, 5, info, mod, false, '^')}^{T}`
    case 'apel': {
      const args = e.args.map((a) => latex(a, info, mod))
      if (e.nume === 'sqrt') return `\\sqrt{${args[0]}}`
      if (e.nume === 'abs') return `\\left|${args[0]}\\right|`
      const f = e.nume === 'min' || e.nume === 'max' ? `\\${e.nume}` : `\\operatorname{${numeFunctie(e.nume)}}`
      return `${f}(${args.join(', ')})`
    }
    case 'suma': {
      if (mod === 'numeric') {
        const t = (info.termeni(e) ?? []).map((x) => (x.startsWith('-') ? `\\left(${x}\\right)` : x))
        // un singur termen ramane fara paranteza doar daca nu e el insusi o suma sau o diferenta:
        // 5 - Σ (x_j - 1) cu un termen se scrie 5 - (4 - 1), nu 5 - 4 - 1
        if (t.length === 1) return e.corp.tip === 'bin' && (e.corp.op === '+' || e.corp.op === '-') ? `(${t[0]})` : t[0]
        return t.length === 0 ? '0' : `(${t.join(' + ')})`
      }
      info.simbolice.add(e.var)
      const corp = copil(e.corp, 2, info, 'simbolic')
      info.simbolice.delete(e.var)
      const suma = `\\sum_{${numeLatex(e.var)}=${indice(e.de, info)}}^{${indice(e.la, info)}} ${corp}`
      // o suma goala are limitele inversate (j = 3 pana la 2) si o spune sub ea; cu limite scrise cu
      // litere (o suma in alta suma), termenii stiuti sunt doar cei de la ultima valoare a literei
      const goala = info.termeni(e)?.length === 0 && !contine(e.de, info.simbolice) && !contine(e.la, info.simbolice)
      return goala ? `\\underbrace{${suma}}_{\\text{${mesaj('sumaGoala')}}}` : suma
    }
    case 'extrem': {
      const op = `\\operatorname{${e.fel}}`
      if (mod === 'numeric') return `${op}\\{${(info.termeni(e) ?? []).join(',\\, ')}\\}`
      info.simbolice.add(e.var)
      const corp = copil(e.corp, 2, info, 'simbolic')
      info.simbolice.delete(e.var)
      return `${op}_{${numeLatex(e.var)}=${indice(e.de, info)}:${indice(e.la, info)}} ${corp}`
    }
    case 'cmp': {
      const OP: Record<string, string> = { '<': '<', '>': '>', '≤': '\\le', '≥': '\\ge', '=': '=', '≠': '\\ne' }
      return `${latex(e.a, info, mod)} ${OP[e.op]} ${latex(e.b, info, mod)}`
    }
    case 'logic': {
      const p = prec(e)
      // partea a doua, cand nu a fost evaluata (prima a hotarat rezultatul), ramane cum e scrisa
      const b = copil(e.b, p, info, mod === 'numeric' && !info.valoare(e.b) ? 'simbolic' : mod)
      return `${copil(e.a, p, info, mod)} \\text{ ${mesaj(e.op)} } ${b}`
    }
  }
}

// Ce spune o formulă dacă este citită exact așa cum este scrisă: 1/3 este o treime, 0.3333 este 3333/10000, iar 2 este
// doi, și când valoarea calculată era 2.00003. Cu fracții în ea, o formulă pune "=" numai între două părți egale
// astfel, altfel "≈"; o comparație pe valorile calculate nu ar ajunge, pentru că și ea are rotunjiri.
import type { Expr } from './ast'
import { literal } from './latex'
import type { Valoare } from './valori'

// numărătorul și numitorul, ireductibili, cu numitorul pozitiv
export type Rational = [bigint, bigint]

const modul = (x: bigint): bigint => (x < 0n ? -x : x)

function reduce(p: bigint, q: bigint): Rational {
  let [a, b] = [modul(p), modul(q)]
  while (b) [a, b] = [b, a % b]
  const d = q < 0n ? -a : a
  return [p / d, q / d]
}

export const aduna = ([p, q]: Rational, [r, s]: Rational): Rational => reduce(p * s + r * q, q * s)
export const inmulteste = ([p, q]: Rational, [r, s]: Rational): Rational => reduce(p * r, q * s)
export const opus = ([p, q]: Rational): Rational => [-p, q]
export const egale = ([p, q]: Rational, [r, s]: Rational): boolean => p === r && q === s
const maiMic = ([p, q]: Rational, [r, s]: Rational): boolean => p * s < r * q

// Numărul dintr-o formulă, scris de `fmt` sau de `latexFractie`; null: ∞ sau NaN.
export function rational(s: string): Rational | null {
  const f = /^(-?)\\tfrac\{(\d+)\}\{(\d+)\}$/.exec(s)
  if (f) return reduce(BigInt(f[1] + f[2]), BigInt(f[3]))
  const z = /^(-?)(\d+)(?:\.(\d+))?(?: \\cdot 10\^\{(-?\d+)\})?$/.exec(s)
  if (!z) return null
  const [, semn, intreaga, zecimale = '', putere = '0'] = z
  const k = Number(putere) - zecimale.length
  const cifre = BigInt(semn + intreaga + zecimale)
  return k < 0 ? reduce(cifre, 10n ** BigInt(-k)) : [cifre * 10n ** BigInt(k), 1n]
}

// Radicalul, când este rațional: numărătorul și numitorul sunt pătrate perfecte.
function radical([p, q]: Rational): Rational | null {
  const r = (x: bigint): bigint | null => {
    if (x < 2n) return x < 0n ? null : x
    // Newton, pornit de deasupra radicalului
    let y = 1n << BigInt((x.toString(2).length + 1) >> 1)
    for (let z = (y + x / y) >> 1n; z < y; z = (y + x / y) >> 1n) y = z
    return y * y === x ? y : null
  }
  const [a, b] = [r(p), r(q)]
  return a === null || b === null ? null : [a, b]
}

// un tablou pe linii; un număr este 1 x 1
interface Scris {
  m: number
  n: number
  d: Rational[]
}

export interface InfoScris {
  valoare(e: Expr): Valoare | undefined
  // cum scrie formula o valoare
  numar(x: number): string
  termeni(e: Expr): string[] | undefined
  // suma termenilor, fiecare citit cum este scris: termenii nu mai au valorile lor după ce suma s-a încheiat
  sumaScrisa(e: Expr): Rational | null | undefined
}

const ZERO: Rational = [0n, 1n]
const unul = (r: Rational | null | undefined): Scris | null => (r ? { m: 1, n: 1, d: [r] } : null)
const eUnul = (a: Scris): boolean => a.m === 1 && a.n === 1
const toate = (l: (Rational | null)[]): Rational[] | null => (l.every((x) => x !== null) ? l : null)
const patrate = (a: Scris): Rational => a.d.reduce((s, x) => aduna(s, inmulteste(x, x)), ZERO)
// peste atât, puterea unui număr cu patru cifre are sute de cifre, iar formula oricum nu o scrie
const EXPONENT_MAXIM = 64n

function dinValoare(v: Valoare | undefined, numar: (x: number) => string): Scris | null {
  if (!v) return null
  if (v.tip === 'scalar') return unul(rational(numar(v.v)))
  const d = toate(v.d.map((x) => rational(numar(x))))
  return d && { m: v.tip === 'matrice' ? v.m : v.tip === 'rand' ? 1 : v.n, n: v.tip === 'vector' ? 1 : v.n, d }
}

function produs(a: Scris, b: Scris): Scris | null {
  if (eUnul(a)) return { ...b, d: b.d.map((x) => inmulteste(a.d[0], x)) }
  if (eUnul(b)) return produs(b, a)
  if (a.n !== b.m) return null
  const d: Rational[] = []
  for (let i = 0; i < a.m; i++)
    for (let j = 0; j < b.n; j++) {
      let s = ZERO
      for (let k = 0; k < a.n; k++) s = aduna(s, inmulteste(a.d[i * a.n + k], b.d[k * b.n + j]))
      d.push(s)
    }
  return { m: a.m, n: b.n, d }
}

// Pătratul unei norme, al unui radical sau al câtului a două dintre ele: este rațional și când ele nu sunt. Așa se
// citesc exact ‖x‖² = 5 și ‖r‖ / ‖b‖ = 1, cu ‖r‖ = ‖b‖ = √5. null: altă expresie, sau nu se știe.
function patratul(e: Expr, info: InfoScris): Rational | null {
  if (e.tip === 'norma') {
    const a = valoareScrisa(e.a, info)
    return a && patrate(a)
  }
  if (e.tip === 'apel' && e.nume === 'sqrt') return valoareScrisa(e.args[0], info)?.d[0] ?? null
  if (e.tip !== 'bin' || e.op !== '/') return null
  const [a, b] = [patratul(e.a, info), patratul(e.b, info)]
  return a && b && b[0] !== 0n ? inmulteste(a, reduce(b[1], b[0])) : null
}

// Valoarea expresiei, calculată exact din numerele scrise în ea; null: nu este rațională (√2) sau nu se știe.
export function valoareScrisa(e: Expr, info: InfoScris): Scris | null {
  const v = (x: Expr) => valoareScrisa(x, info)
  switch (e.tip) {
    case 'num':
      return unul(rational(literal(e.v)))
    case 'var':
    case 'elem':
    case 'felie':
      return dinValoare(info.valoare(e), info.numar)
    case 'bin': {
      const cat = patratul(e, info)
      if (cat) return unul(radical(cat))
      const b = v(e.b)
      if (!b) return null
      if (e.op === '^') {
        const [k, q] = b.d[0]
        const patrat = k === 2n && q === 1n ? patratul(e.a, info) : null
        if (patrat) return unul(patrat)
        const a = v(e.a)
        if (!a || q !== 1n || modul(k) > EXPONENT_MAXIM || (k < 0n && a.d[0][0] === 0n)) return null
        const [x, y] = [a.d[0][0] ** modul(k), a.d[0][1] ** modul(k)]
        return unul(k < 0n ? reduce(y, x) : [x, y])
      }
      const a = v(e.a)
      if (!a) return null
      if (e.op === '*') return produs(a, b)
      if (e.op === '/') return b.d[0][0] === 0n ? null : produs(a, { m: 1, n: 1, d: [reduce(b.d[0][1], b.d[0][0])] })
      return { ...a, d: a.d.map((x, k) => aduna(x, e.op === '-' ? opus(b.d[k]) : b.d[k])) }
    }
    case 'neg': {
      const a = v(e.a)
      return a && { ...a, d: a.d.map(opus) }
    }
    case 'abs': {
      const a = v(e.a)
      return a && { ...a, d: a.d.map(([p, q]) => [modul(p), q]) }
    }
    case 'norma': {
      const a = v(e.a)
      return a && unul(radical(patrate(a)))
    }
    case 'transp': {
      const a = v(e.a)
      return a && { m: a.n, n: a.m, d: a.d.map((_, k) => a.d[(k % a.m) * a.n + Math.floor(k / a.m)]) }
    }
    case 'apel': {
      // numărul de linii, de coloane sau de elemente nu depinde de cum sunt scrise elementele
      if (e.nume === 'linii' || e.nume === 'coloane' || e.nume === 'lungime') return dinValoare(info.valoare(e), String)
      const args = toate(e.args.map((x) => v(x)?.d[0] ?? null))
      if (!args) return null
      const [a] = args
      if (e.nume === 'sqrt') return unul(radical(a))
      if (e.nume === 'abs') return unul([modul(a[0]), a[1]])
      if (e.nume === 'sgn') return unul([a[0] < 0n ? -1n : 1n, 1n])
      return unul(args.reduce((x, y) => (maiMic(y, x) === (e.nume === 'min') ? y : x)))
    }
    case 'suma':
      return unul(info.sumaScrisa(e))
    case 'extrem': {
      // argmax dă un loc, nu un număr calculat din termeni
      if (e.fel === 'argmax' || e.fel === 'argmin') return dinValoare(info.valoare(e), String)
      const t = toate((info.termeni(e) ?? []).map(rational))
      return t?.length ? unul(t.reduce((x, y) => (maiMic(y, x) === (e.fel === 'min') ? y : x))) : null
    }
    case 'cmp':
    case 'logic':
      return null
  }
}

// Expresia și rezultatul ei, amândouă cum sunt scrise, sunt chiar egale.
export function scriseEgal(e: Expr, rezultat: Valoare, info: InfoScris): boolean {
  const [a, b] = [valoareScrisa(e, info), dinValoare(rezultat, info.numar)]
  return !!a && !!b && a.d.length === b.d.length && a.d.every((x, k) => egale(x, b.d[k]))
}

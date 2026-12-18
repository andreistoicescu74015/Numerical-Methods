// Intrari aleatoare cu samanta fixa pentru datele de test ale inregistrarilor (campul `teste`):
// matrice pe clasele cerute de algoritmi, la orice marime, scrise separat de motor. Butonul
// "aleator" al aplicatiei are generatorul lui, cu intregi mici, in src/natura.ts; `cuNatura` si
// `nenul` il folosesc pe acela.
import { genereaza, type Aleator } from '../natura'

export type M = number[][]

// generator cu samanta (mulberry32), ca un test picat sa pice la fel si a doua oara
export function generator(samanta: number): () => number {
  let a = samanta >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const ori = (A: M, B: M): M => A.map((r) => B[0].map((_, j) => r.reduce((s, a, k) => s + a * B[k][j], 0)))
export const transpusa = (A: M): M => (A.length ? A[0].map((_, j) => A.map((r) => r[j])) : [])
export const unitate = (n: number): M => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)))
export const peVector = (A: M, x: number[]): number[] => A.map((r) => r.reduce((s, a, j) => s + a * x[j], 0))
export const inferioara = (F: M, unitara: boolean): M => F.map((r, i) => r.map((a, j) => (j < i ? a : j === i ? (unitara ? 1 : a) : 0)))
export const superioara = (F: M, unitara: boolean): M => F.map((r, i) => r.map((a, j) => (j > i ? a : j === i ? (unitara ? 1 : a) : 0)))

export const aleatoare = (m: number, n: number, rnd: () => number): M => Array.from({ length: m }, () => Array.from({ length: n }, () => 2 * rnd() - 1))
export const vector = (n: number, rnd: () => number): number[] => Array.from({ length: n }, () => 2 * rnd() - 1)

// strict diagonal dominanta pe linii: toate submatricele lider principale sunt nesingulare
export function dominanta(n: number, rnd: () => number): M {
  const A = aleatoare(n, n, rnd)
  A.forEach((r, i) => {
    r[i] = (rnd() < 0.5 ? -1 : 1) * (r.reduce((s, a, j) => s + (j === i ? 0 : Math.abs(a)), 0) + 1 + rnd())
  })
  return A
}

// banda de latime inferioara r si superioara q, strict diagonal dominanta: A[k] nesingulare
export function banda(n: number, r: number, q: number, rnd: () => number): M {
  const A = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i - j <= r && j - i <= q ? 2 * rnd() - 1 : 0)))
  A.forEach((l, i) => {
    l[i] = (rnd() < 0.5 ? -1 : 1) * (l.reduce((s, a, j) => s + (j === i ? 0 : Math.abs(a)), 0) + 1 + rnd())
  })
  return A
}

// simetrica si pozitiv definita: B Bᵀ + n I, cu simetria exacta
export function pozitivDefinita(n: number, rnd: () => number): M {
  const B = aleatoare(n, n, rnd)
  const A = ori(B, transpusa(B))
  for (let i = 0; i < n; i++) {
    A[i][i] += n
    for (let j = 0; j < i; j++) A[i][j] = A[j][i]
  }
  return A
}

// reflector I - 2vvᵀ/vᵀv: o matrice ortogonala oarecare
export function ortogonala(n: number, rnd: () => number): M {
  const v = vector(n, rnd)
  const vv = v.reduce((s, a) => s + a * a, 0)
  return unitate(n).map((r, i) => r.map((e, j) => e - (2 * v[i] * v[j]) / vv))
}

// simetrica, cu valorile proprii date: Q diag(valori) Qᵀ
export function cuSpectru(valori: number[], rnd: () => number): M {
  const Q = ortogonala(valori.length, rnd)
  const A = ori(ori(Q, valori.map((v, i) => valori.map((_, j) => (i === j ? v : 0)))), transpusa(Q))
  for (let i = 0; i < A.length; i++) for (let j = 0; j < i; j++) A[i][j] = A[j][i]
  return A
}

// o matrice cu natura data, cum o genereaza "aleator"; `latimi` pentru naturile de tip banda
export const cuNatura = (natura: Aleator | undefined, forma: [number, number], rnd: () => number, latimi?: [number, number]): M => genereaza({ tip: 'matrice', natura, forma, latimi }, rnd) as M
// un vector nenul, cum il genereaza "aleator"
export const nenul = (n: number, rnd: () => number): number[] => genereaza({ tip: 'vector', natura: 'nenul', forma: [n, 1] }, rnd) as number[]

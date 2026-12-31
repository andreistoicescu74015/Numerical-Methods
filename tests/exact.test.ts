// Soluția exactă a unui sistem mic, cu numerele așa cum sunt scrise: verifică ecuațiile fără nicio rotunjire, spune
// când matricea este singulară și când nu se calculează. Etaloanele de la matricea Hilbert sunt calculate separat, cu fracțiile din Python.
import { describe, expect, it } from 'vitest'
import { eroareRelativa, inDubla, rezolvaExact, type RezultatExact } from '../src/motor/exact'
import { norma2, rezolva } from '../src/motor/numeric'
import { matriceDin, vectorDin } from '../src/motor/valori'
import { generator, type M } from './ajutor'

const exact = (A: M, b: number[]) => rezolvaExact(matriceDin(A), vectorDin(b))
const solutie = (A: M, b: number[]) => {
  const r = exact(A, b)
  if (r.fel !== 'solutie') throw new Error(r.fel)
  return r
}
const inNumere = (r: Extract<RezultatExact, { fel: 'solutie' }>) => r.numaratori.map((p) => inDubla(p, r.numitor))
const hilbert = (n: number): M => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => 1 / (i + j + 1)))
// b cu soluția (1, ..., 1), adunat în dublă precizie de la stânga la dreapta
const sume = (A: M) => A.map((l) => l.reduce((s, x) => s + x, 0))
// numărul scris, înmulțit cu 10³⁰: întreg pentru numerele de mai jos, care se scriu fără exponent
const intreg = (x: number) => {
  const [inainte, dupa = ''] = String(x).split('.')
  return BigInt(inainte + dupa.padEnd(30, '0'))
}
const verificaEcuatiile = (A: M, b: number[]) => {
  const { numaratori, numitor } = solutie(A, b)
  A.forEach((l, i) => expect(l.reduce((s, a, j) => s + intreg(a) * numaratori[j], 0n), `ecuația ${i + 1}`).toBe(intreg(b[i]) * numitor))
}

describe('soluția exactă', () => {
  it('verifică fiecare ecuație, fără rotunjiri, și când pivoții de pe diagonală sunt nuli', () => {
    const rnd = generator(11)
    for (let n = 1; n <= 8; n++)
      for (let runda = 0; runda < 5; runda++) {
        const A = Array.from({ length: n }, () => Array.from({ length: n }, () => (rnd() < 0.3 ? 0 : 2 * rnd() - 1)))
        const b = A.map(() => 2 * rnd() - 1)
        // câteva dintre matricele rare sunt singulare: rangul lor este mai mic și în structură
        if (exact(A, b).fel === 'solutie') verificaEcuatiile(A, b)
        else expect(rezolva(matriceDin(A), vectorDin(b))).toBeNull()
      }
    verificaEcuatiile([[0, 1, 0], [0, 0, 1], [1, 0, 0]], [2, 3, 5])
    expect(inNumere(solutie([[0, 1, 0], [0, 0, 1], [1, 0, 0]], [2, 3, 5]))).toEqual([5, 2, 3])
    verificaEcuatiile(hilbert(12), sume(hilbert(12)))
  })

  it('dă (1, 1) acolo unde eliminarea în dublă precizie dă (0, 2)', () => {
    const A = [[80000001, 80000000], [80000000, 79999999]]
    const b = [160000001, 159999999]
    expect(inNumere(solutie(A, b))).toEqual([1, 1])
    expect(rezolva(matriceDin(A), vectorDin(b))!.d[1]).toBe(2)
    expect(eroareRelativa(rezolva(matriceDin(A), vectorDin(b))!.d, solutie(A, b))).toBeCloseTo(1, 6)
  })

  it('pe matricea Hilbert arată eroarea pe care eliminarea cu pivotare nu o vede la ea însăși', () => {
    for (const [n, etalon] of [[8, 6.759563616790237e-07], [10, 0.00011738935121467424], [12, 0.41426934621595796]]) {
      const [A, b] = [hilbert(n), sume(hilbert(n))]
      expect(eroareRelativa(rezolva(matriceDin(A), vectorDin(b))!.d, solutie(A, b)) / etalon, `n = ${n}`).toBeCloseTo(1, 12)
    }
  })

  it('spune când matricea este singulară, pentru numerele scrise, și dacă sistemul are soluții', () => {
    const [cu, fara] = [{ fel: 'singulara', compatibil: true }, { fel: 'singulara', compatibil: false }]
    expect([exact([[1, 2], [2, 4]], [3, 6]), exact([[1, 2], [2, 4]], [3, 7])]).toEqual([cu, fara])
    expect([exact([[0]], [0]), exact([[0]], [1])]).toEqual([cu, fara])
    // coloana fără pivot este prima, din mijloc sau ultima
    expect([exact([[0, 1], [0, 2]], [1, 2]), exact([[1, 1, 0], [1, 1, 1], [2, 2, 1]], [1, 2, 3]), exact([[1, 2, 3], [4, 5, 6], [7, 8, 9]], [6, 15, 25])]).toEqual([cu, cu, fara])
    // 0.1 · 0.9 = 0.3 · 0.3: singulară, deși numerele vecine păstrate în dublă precizie nu sunt proporționale
    expect(0.3 / 0.1).not.toBe(0.9 / 0.3)
    expect([exact([[0.1, 0.3], [0.3, 0.9]], [0.4, 1.2]), exact([[0.1, 0.7], [0.3, 2.1]], [0.8, 2.4])]).toEqual([cu, cu])
    const N = [[0.1, 0.2, 0.3], [0.4, 0.5, 0.6], [0.7, 0.8, 0.9]]
    expect([exact(N, [0.6, 1.5, 2.4]), exact(N, [1, 0, 0])]).toEqual([cu, fara])
    expect(inNumere(solutie([[0.1]], [0.3]))).toEqual([3])
  })

  it('citește și numerele scrise cu exponent', () => {
    expect(inNumere(solutie([[1e-20, 1], [1, 1]], [1, 2]))).toEqual([1, 1])
    expect(inNumere(solutie([[1.5e-7, 0], [0, -2.5e22]], [3e-7, 5e21]))).toEqual([2, -0.2])
    expect(inNumere(solutie([[5e-324]], [1e-323]))).toEqual([2])
  })

  it('nu calculează un sistem prea mare, unul care nu este pătrat sau unul cu un element infinit', () => {
    const unitate = (n: number, x = 1) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? x : 0)))
    const unu = (n: number) => Array<number>(n).fill(1)
    expect(exact(unitate(20), unu(20)).fel).toBe('solutie')
    // prea multe numere, oricât de scurte
    expect(exact(unitate(100), unu(100)).fel).toBe('necalculata')
    // ordin mic, dar numere cu mii de cifre binare
    const intins = (n: number) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => ((i + j) % 2 ? 1e-300 : 1e300)))
    expect(exact(intins(20), unu(20)).fel).toBe('necalculata')
    expect(exact([[1, 2, 3], [4, 5, 6]], [1, 2]).fel).toBe('necalculata')
    expect(exact([[1, 2], [3, 4]], [1, 2, 3]).fel).toBe('necalculata')
    for (const x of [Infinity, NaN]) expect(exact([[x, 1], [1, 1]], [1, 1]).fel).toBe('necalculata')
  })
})

describe('eroarea față de soluția exactă', () => {
  it('se calculează fără rotunjiri: pentru 3x = 1, x = 0.333... are eroarea relativă 2⁻⁵⁴', () => {
    expect(eroareRelativa([1 / 3], solutie([[3]], [1]))).toBe(2 ** -54)
    expect(eroareRelativa([0.5, 0.25], solutie([[2, 0], [0, 4]], [1, 1]))).toBe(0)
    expect(eroareRelativa([1, -1], solutie([[-1, 0], [0, 1]], [2, 0]))).toBe(1.5)
  })

  it('se poate lua și în altă normă: x = (3, 4), x* = (3, 0)', () => {
    const s = solutie([[1, 0], [0, 1]], [3, 0])
    expect([eroareRelativa([3, 4], s), eroareRelativa([3, 5], s, norma2)]).toEqual([4 / 3, 5 / 3])
    expect(eroareRelativa([2, 2], s, norma2)).toBeCloseTo(Math.sqrt(5) / 3, 15)
  })

  it('cu soluția nulă rămâne mărimea lui x; un x care nu este finit are eroarea infinită', () => {
    expect(eroareRelativa([0, 0], solutie([[2, 1], [1, 3]], [0, 0]))).toBe(0)
    expect(eroareRelativa([0, -0.25], solutie([[2, 1], [1, 3]], [0, 0]))).toBe(0.25)
    expect(eroareRelativa([Infinity], solutie([[2]], [1]))).toBe(Infinity)
    expect(eroareRelativa([1, NaN], solutie([[2, 1], [1, 3]], [1, 1]))).toBe(Infinity)
  })
})

describe('un raport de întregi în dublă precizie', () => {
  it('se rotunjește la fel ca împărțirea a două numere întregi, cu semnul lui', () => {
    const rnd = generator(3)
    const mare = () => Math.floor(rnd() * 2 ** 32) * 2 ** 20 + Math.floor(rnd() * 2 ** 20) + 1
    for (let k = 0; k < 2000; k++) {
      const [a, b] = [(rnd() < 0.5 ? -1 : 1) * mare(), Math.ceil(mare() / 2 ** Math.floor(rnd() * 50))]
      expect(inDubla(BigInt(a), BigInt(b)), `${a} / ${b}`).toBe(a / b)
      expect(inDubla(BigInt(a), -BigInt(b))).toBe(-a / b)
    }
  })

  it('merge și când întregii nu încap în dubla precizie', () => {
    expect(inDubla(3n * 10n ** 500n, 4n * 10n ** 500n)).toBe(0.75)
    expect(inDubla(1n, 10n ** 300n)).toBe(1e-300)
    expect(inDubla(1n, 2n ** 1074n)).toBe(5e-324)
    expect(inDubla(0n, 7n)).toBe(0)
    // cel mai mare număr finit, mijlocul de după el și două rapoarte aproape de el
    const mare = BigInt(Number.MAX_VALUE)
    expect([inDubla(mare, 1n), inDubla(mare + 2n ** 970n - 1n, 1n), inDubla(mare + 2n ** 970n, 1n)]).toEqual([Number.MAX_VALUE, Number.MAX_VALUE, Infinity])
    expect(inDubla(-(10n ** 309n), 6n)).toBe(Number('-1.666666666666666666666666e308'))
    // sub 2⁻¹⁰²² se rotunjește o singură dată: 2.5 · 2⁻¹⁰⁷⁴ este la mijloc, iar restul îl duce în sus
    expect([inDubla(5n, 2n ** 1075n), inDubla(5n * 2n ** 90n + 1n, 2n ** 1165n)]).toEqual([1e-323, 1.5e-323])
    // 2⁵³ + 1 este la mijloc între două numere în dublă precizie; restul cât de mic îl duce la cel de sus
    expect(inDubla(2n ** 53n + 1n, 1n)).toBe(2 ** 53)
    expect(inDubla((2n ** 53n + 1n) * 2n ** 200n + 1n, 2n ** 200n)).toBe(2 ** 53 + 2)
  })
})

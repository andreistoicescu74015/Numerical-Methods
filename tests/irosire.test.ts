// Munca irosită: flopii cu un operand exact zero, numărați de interpretor lângă ceilalți.
import { describe, expect, it } from 'vitest'
import { BIBLIOTECA, algoritm, intrariBaza } from '../src/biblioteca'
import { urma, type Intrari, type Rezultat } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { banda, generator, ori, ruleaza, superioara, transpusa, vector, type M } from './ajutor'

const utili = (r: Rezultat) => r.flopi - r.irositi
const cont = (sursa: string, intrari: Intrari): [number, number] => {
  const r = urma(parseaza(sursa), intrari)
  expect(r.final, r.eroare).toBe('gata')
  return [r.flopi, r.irositi]
}
const exemplu = (id: string): Intrari => Object.fromEntries(algoritm(id)!.intrari.map((i) => [i.nume, i.exemplu]))

// T = L Lᵀ, cu L inferior bidiagonală: tridiagonală, simetrică și pozitiv definită
function tridiagonalaSpd(n: number, rnd: () => number): M {
  const L = banda(n, 1, 0, rnd)
  return ori(L, transpusa(L))
}

// matrice m x n cu zerouri puse la întâmplare, fără alte zerouri
const rara = (m: number, n: number, rnd: () => number): M => Array.from({ length: m }, () => Array.from({ length: n }, () => (rnd() < 0.4 ? 0 : 1 + rnd())))

// O sumă de produse are nevoie, pentru p produse nenule, de p înmulțiri și p - 1 adunări.
const sumaUtila = (x: number[], y: number[]): number => Math.max(2 * x.filter((a, k) => a !== 0 && y[k] !== 0).length - 1, 0)
const coloana = (A: M, j: number): number[] => A.map((r) => r[j])

describe('flopii cu un operand zero', () => {
  it('între numere: 0 · x, x + 0, 0 - x și 0 / x, dar nu x · y sau x / y', () => {
    const x = [0, 2, 3]
    for (const [sursa, irositi] of [
      ['y ← x_1 x_2', 1],
      ['y ← x_2 x_1', 1],
      ['y ← x_2 + x_1', 1],
      ['y ← x_1 - x_2', 1],
      ['y ← x_1 / x_2', 1],
      ['y ← x_2 x_3', 0],
      ['y ← x_2 / x_3', 0],
      ['y ← x_2 - x_2', 0],
    ] as const)
      expect(cont(sursa, { x }), sursa).toEqual([1, irositi])
  })

  it('o sumă, un produs scalar și o normă irosesc la fel', () => {
    const x = [0, 1, 0, 2]
    // 4 înmulțiri și 3 adunări; două produse nenule cer 2 înmulțiri și o adunare
    expect(cont('s ← Σ_{i=1}^{n} x_i y_i', { x, y: [5, 5, 5, 5] })).toEqual([7, 4])
    expect(cont('s ← x^T y', { x, y: [5, 5, 5, 5] })).toEqual([7, 4])
    expect(cont('s ← ‖x‖', { x })).toEqual([7, 4])
    expect(cont('s ← ‖x‖', { x: [0, 0] })).toEqual([3, 3])
  })

  it('operațiile dintre tablouri: fiecare element cu zerourile lui', () => {
    const rnd = generator(6)
    for (const [m, l, n] of [[3, 4, 2], [4, 3, 5]]) {
      const [A, B, C] = [rara(m, l, rnd), rara(l, n, rnd), rara(m, l, rnd)]
      const [x, y] = [rara(1, l, rnd)[0], rara(1, m, rnd)[0]]
      const suma = (a: number[]) => a.reduce((s, v) => s + v, 0)
      const cu = (sursa: string, intrari: Intrari, flopi: number, folositori: number) => expect(cont(sursa, intrari), sursa).toEqual([flopi, flopi - folositori])
      cu('z ← A x', { A, x }, m * (2 * l - 1), suma(A.map((r) => sumaUtila(r, x))))
      cu('z ← y^T A', { A, y }, l * (2 * m - 1), suma(x.map((_, j) => sumaUtila(y, coloana(A, j)))))
      cu('Z ← A B', { A, B }, m * n * (2 * l - 1), suma(A.flatMap((r) => B[0].map((_, j) => sumaUtila(r, coloana(B, j))))))
      cu('Z ← y x^T', { y, x }, m * l, y.filter(Boolean).length * x.filter(Boolean).length)
      cu('Z ← A + C', { A, C }, m * l, A.flatMap((r, i) => r.filter((a, j) => a !== 0 && C[i][j] !== 0)).length)
      cu('Z ← 3 * A', { A }, m * l, A.flat().filter(Boolean).length)
      cu('Z ← A / 3', { A }, m * l, A.flat().filter(Boolean).length)
      cu('Z ← 0 * A', { A }, m * l, 0)
      cu('s ← ‖A‖_F', { A }, 2 * m * l - 1, sumaUtila(A.flat(), A.flat()))
    }
  })

  it('aritmetica pe indici și contoare nu iese nici la flopi, nici la irosiți', () => {
    // o atribuire, o condiție, un argument de apel, o sumă fără termeni
    expect(cont('k ← 0\nk ← k + 1', { x: [1] })).toEqual([0, 0])
    expect(cont('k ← 0\ndacă k + 1 > 0 atunci\n    y ← x_1', { x: [1] })).toEqual([0, 0])
    expect(cont('y ← x_1 - Σ_{j=1}^{0} x_j', { x: [1] })).toEqual([0, 0])
    const intrari = exemplu('UTRISb')
    expect(cont('x ← UTRISb(U, b, q + 0)', intrari)).toEqual(cont('x ← UTRISb(U, b, q)', intrari))
  })

  it('un apel aduce flopii irosiți în algoritmul apelat', () => {
    const intrari = exemplu('UTRISb')
    const singur = ruleaza('UTRIS', { U: intrari.U, b: intrari.b })
    expect(singur.irositi).toBeGreaterThan(0)
    expect(cont('x ← UTRIS(U, b)', { U: intrari.U, b: intrari.b })).toEqual([singur.flopi, singur.irositi])
  })

  it('fiecare pas ține irosiții de până la el, ca flopii', () => {
    for (const alg of BIBLIOTECA) {
      const rez = ruleaza(alg.id, exemplu(alg.id))
      let [flopi, irositi] = [0, 0]
      for (const p of rez.pasi) {
        expect(p.irositi - irositi, alg.id).toBeGreaterThanOrEqual(0)
        expect(p.irositi - irositi, alg.id).toBeLessThanOrEqual(p.flopi - flopi)
        ;[flopi, irositi] = [p.flopi, p.irositi]
      }
      expect([flopi, irositi], alg.id).toEqual([rez.flopi, rez.irositi])
    }
  })
})

describe('flopii folositori ai algoritmului pentru matrice oarecare sunt cei ai variantei', () => {
  it('G pe o tridiagonală 5 x 5: 70 de flopi, din care 58 irosiți; restul cât Gb', () => {
    const A = banda(5, 1, 1, generator(1))
    const g = ruleaza('G', { A })
    expect([g.flopi, g.irositi]).toEqual([70, 58])
    expect(utili(g)).toBe(ruleaza('Gb', { A, r: 1, q: 1 }).flopi)
  })

  it('CHOL pe o tridiagonală pozitiv definită 4 x 4: 26 de flopi, din care 17 irosiți; restul 3n - 3', () => {
    const c = ruleaza('CHOL', { A: tridiagonalaSpd(4, generator(2)) })
    expect([c.flopi, c.irositi]).toEqual([26, 17])
    expect(utili(c)).toBe(3 * 4 - 3)
    for (const n of [2, 3, 6, 9]) expect(utili(ruleaza('CHOL', { A: tridiagonalaSpd(n, generator(n)) })), `n = ${n}`).toBe(3 * n - 3)
  })

  // o variantă pe zerouri spune ce poziții sunt zero; celelalte variante nu câștigă din zerouri
  const variante = BIBLIOTECA.filter((a) => a.varianta && a.zerouri)

  it('perechile din bibliotecă sunt cel puțin cele pe bandă', () => {
    expect(variante.map((a) => a.id)).toEqual(expect.arrayContaining(['Gb', 'GPPb', 'UTRISb']))
  })

  for (const v of variante)
    it(`${v.id} și ${v.varianta!.baza}`, () => {
      for (const n of [4, 5, 8, 12]) {
        const intrari = v.teste.cost.intrari(n, generator(n))
        const baza = algoritm(v.varianta!.baza)!
        expect(utili(ruleaza(baza.id, intrariBaza(v.varianta!, baza, intrari))), `n = ${n}`).toBe(utili(ruleaza(v.id, intrari)))
      }
    })

  it('și pe o bandă cu lățimi diferite, r = 2 și q = 1', () => {
    for (const n of [4, 5, 8, 12]) {
      const rnd = generator(100 + n)
      const [A, b] = [banda(n, 2, 1, rnd), vector(n, rnd)]
      expect(utili(ruleaza('G', { A }))).toBe(utili(ruleaza('Gb', { A, r: 2, q: 1 })))
      // cu diagonala mică, pivotul vine de sub ea
      const P = A.map((r, i) => r.map((x, j) => (i === j ? x / 100 : x)))
      const gpp = ruleaza('GPP', { A: P })
      expect(gpp.stare.p.d.some((p, k) => p !== k + 1)).toBe(true)
      expect(utili(gpp)).toBe(utili(ruleaza('GPPb', { A: P, r: 2, q: 1 })))
      const U = superioara(banda(n, 0, 2, rnd), false)
      expect(utili(ruleaza('UTRIS', { U, b }))).toBe(utili(ruleaza('UTRISb', { U, b, q: 2 })))
    }
  })
})

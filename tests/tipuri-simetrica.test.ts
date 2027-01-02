// Ce spune pagina matricei simetrice despre cele zece operații, pe rândul fiecăreia, și câteva lucruri spuse în motive, pe
// care testul comun nu le calculează.
import { expect, it } from 'vitest'
import { genereaza } from '../src/natura'
import { randOperatie } from '../src/tipuri'
import { OPERATII, type Matrice, type OperatieTip } from '../src/tipuri/_forma'
import { calculeaza, determinant } from '../src/tipuri/_operatii'
import cuValoareDominanta from '../src/tipuri/cuValoareDominanta'
import dominanta from '../src/tipuri/dominanta'
import lider from '../src/tipuri/lider'
import tip from '../src/tipuri/simetrica'
import spd from '../src/tipuri/spd'
import { generator, ruleaza } from './ajutor'
import { LIMBI } from './nume-naturi'

it.each([
  ['ro', {
    transpusa: 'se păstrează',
    suma: 'se păstrează',
    produs: 'depinde | se păstrează dacă AB = BA',
    inversa: 'se păstrează | când se poate face: A nesingulară',
    G: 'nu se păstrează | când se poate face: A cu submatricele lider nesingulare | se poate opri',
    GPP: 'nu se păstrează | pentru A nesingulară',
    ldlt: 'nu se păstrează | când se poate face: A cu submatricele lider nesingulare | se poate opri',
    cholesky: 'nu se păstrează | când se poate face: A simetrică și pozitiv definită | se poate opri',
    qr: 'nu se păstrează | pentru A nesingulară',
    pasQR: 'se păstrează | pentru A nesingulară',
  }],
  ['en', {
    transpusa: 'is kept',
    suma: 'is kept',
    produs: 'depends | is kept if AB = BA',
    inversa: 'is kept | when it can be done: A nonsingular',
    G: 'is not kept | when it can be done: A with nonsingular leading submatrices | can stop',
    GPP: 'is not kept | for A nonsingular',
    ldlt: 'is not kept | when it can be done: A with nonsingular leading submatrices | can stop',
    cholesky: 'is not kept | when it can be done: A symmetric and positive definite | can stop',
    qr: 'is not kept | for A nonsingular',
    pasQR: 'is kept | for A nonsingular',
  }],
] as const)('se păstrează simetria? rândurile celor zece operații, %s', (l, randuri) => {
  const rand = (o: OperatieTip) => {
    const r = randOperatie(tip, o)
    return [r.raspuns, ...r.conditii, r.nota].flatMap((x) => x?.[l] ?? []).join(' | ')
  }
  expect(Object.fromEntries((Object.keys(OPERATII) as OperatieTip[]).map((o) => [o, rand(o)]))).toEqual(randuri)
})

// [1 i; i −1] este egală cu transpusa ei, are pătratul 0, deci numai valoarea proprie 0, și nu este 0: nu are o bază de
// vectori proprii. De aceea paginile care vorbesc despre valori proprii, semne sau matrice ortogonale spun "reale".
it('paginile spun că matricele sunt reale', () => {
  for (const { id, notatie } of [tip, spd, dominanta, lider, cuValoareDominanta]) expect([/real/.test(notatie.ro), /\breal\b/.test(notatie.en)], id).toEqual([true, true])
  const { ro, en } = tip.fapte.find((f) => f.ce === 'valoriProprii')!.text
  expect([ro.includes('matrice reală și simetrică'), en.includes('real symmetric matrix')]).toEqual([true, true])
})

it('un pivot foarte mic: sistemul din motiv, rezolvat cu factorii LDLᵀ, dă (0, 1) în loc de (1, 1)', () => {
  const putere = (s: string) => Number(s.replace('10⁻²⁰', '1e-20'))
  const { motiv } = tip.fapte.find((f) => f.ce === 'sistem')!
  for (const l of LIMBI) {
    const [, a, b, iese] = motiv[l].match(/A = \[([^\]]+)\] (?:și|and) b = \(([^)]+)\).* x = \(([^)]+)\)/)!
    const A = a.split('; ').map((r) => r.split(' ').map(putere))
    const [b1, b2] = b.split(', ').map(Number)
    // soluția: x_1 din ecuația a doua, x_2 din prima
    expect([A[1], b2, b1 - A[0][0] * b2]).toEqual([[1, 0], 1, 1])
    const l21 = A[1][0] / A[0][0]
    const d2 = A[1][1] - l21 * A[0][1]
    const y2 = b2 - l21 * b1
    const x2 = y2 / d2
    expect([b1 / A[0][0] - l21 * x2, x2]).toEqual(iese.split(', ').map(Number))
  }
})

it('motivele: DAD rămâne simetrică, un pivot este câtul a doi minori, iar Cholesky recunoaște una pozitiv definită', () => {
  const rnd = generator(11)
  const produs = (A: Matrice, B: Matrice) => calculeaza('produs', A, B)!.X!
  for (let k = 0; k < 40; k++) {
    const A = genereaza({ tip: 'matrice', natura: 'simetrica', forma: [4, 4] }, rnd) as Matrice
    const D = genereaza({ tip: 'matrice', natura: 'diagonala', forma: [4, 4] }, rnd) as Matrice
    const S = produs(produs(D, A), D)
    expect(calculeaza('transpusa', S)!.X).toEqual(S)
    const minor = (r: number) => (r ? determinant(A.slice(0, r).map((l) => l.slice(0, r))) : 1)
    const f = calculeaza('ldlt', A)
    if (f) f.D!.forEach((l, i) => expect(l[i] * minor(i)).toBeCloseTo(minor(i + 1), 6))
    // CHOL ajunge la capăt exact când toți minorii lideri sunt pozitivi
    expect(ruleaza('CHOL', { A }).final === 'gata').toBe([1, 2, 3, 4].every((r) => minor(r) > 1e-9))
  }
})

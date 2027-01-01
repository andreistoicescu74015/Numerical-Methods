// Ce spune pagina matricelor strict diagonal dominante despre cele zece operații, pe rândul fiecăreia, costurile ei față de
// rulări și ce spun motivele despre dominanța pe coloane, care nu este o natură.
import { describe, expect, it } from 'vitest'
import { are, matriceIteratie, oricare, razaSpectrala } from '../src/natura'
import { randOperatie } from '../src/tipuri'
import { OPERATII, type Matrice, type OperatieTip } from '../src/tipuri/_forma'
import { calculeaza } from '../src/tipuri/_operatii'
import tip from '../src/tipuri/dominanta'
import { dominanta, generator, ruleaza, transpusa } from './ajutor'
import { LIMBI } from './nume-naturi'
import { costDupa } from './pagina-tip'

it.each([
  ['ro', {
    transpusa: 'nu se păstrează',
    suma: 'depinde | se păstrează dacă elementele diagonale ale lui A și B au același semn pe fiecare linie',
    produs: 'depinde | se păstrează la DA, cu D diagonală, dacă D are diagonala nenulă',
    inversa: 'nu se păstrează',
    G: 'nu se păstrează',
    GPP: 'nu se păstrează',
    ldlt: 'nu se păstrează | când se poate face: A simetrică',
    cholesky: 'nu se păstrează | când se poate face: A simetrică și pozitiv definită',
    qr: 'nu se păstrează',
    pasQR: 'nu se păstrează',
  }],
  ['en', {
    transpusa: 'is not kept',
    suma: 'depends | is kept if the diagonal entries of A and B have the same sign in every row',
    produs: 'depends | is kept for DA, with D diagonal, if D has a nonzero diagonal',
    inversa: 'is not kept',
    G: 'is not kept',
    GPP: 'is not kept',
    ldlt: 'is not kept | when it can be done: A symmetric',
    cholesky: 'is not kept | when it can be done: A symmetric and positive definite',
    qr: 'is not kept',
    pasQR: 'is not kept',
  }],
] as const)('se păstrează dominanța? rândurile celor zece operații, %s', (l, randuri) => {
  const rand = (o: OperatieTip) => {
    const r = randOperatie(tip, o)
    return [r.raspuns, ...r.conditii, r.nota].flatMap((x) => x?.[l] ?? []).join(' | ')
  }
  expect(Object.fromEntries((Object.keys(OPERATII) as OperatieTip[]).map((o) => [o, rand(o)]))).toEqual(randuri)
})

describe('costul unui sistem', () => {
  const fapt = tip.fapte.find((f) => f.text.ro.includes('algoritmul S_G:'))!
  it.each([2, 5, 9])('n = %i: aceiași flopi cu și fără pivotare, față de rulările lui G și GPP', (n) => {
    const A = dominanta(n, generator(n))
    const [ro, en] = LIMBI.map((l) => costDupa(fapt.text[l], l === 'ro' ? 'triangularizarea' : 'the triangularization', l))
    expect(en).toBe(ro)
    expect(fapt.numere![ro](n)).toBe(ruleaza('G', { A }).flopi)
    expect(ruleaza('GPP', { A }).flopi).toBe(ruleaza('G', { A }).flopi)
  })
})

describe('ce spun motivele', () => {
  const rnd = generator(21)
  const deProba = Array.from({ length: 60 }, (_, k) => oricare('dominanta', [2 + (k % 5), 2 + (k % 5)], rnd) as Matrice)

  it('pe coloane, Jacobi și Gauss-Seidel converg, iar L de la LDLᵀ și de la Cholesky este dominant', () => {
    for (const A of deProba) for (const metoda of ['jacobi', 'gs'] as const) expect(razaSpectrala(matriceIteratie(transpusa(A), metoda))).toBeLessThan(1)
    for (const A of [[[5, 0, 4], [0, 5, 4], [4, 4, 9]], [[25, 20], [20, 25]]])
      for (const o of ['ldlt', 'cholesky'] as const) expect(are('dominanta', transpusa(calculeaza(o, A)!.L!)), o).toBe(true)
  })

  it('exemplele: 3/2, o scalare a coloanelor, una pozitiv definită care nu este dominantă', () => {
    expect(calculeaza('G', [[2, 1], [3, 4]])!.L![1][0]).toBe(3 / 2)
    const nu = [[2, 3], [1, 6]]
    expect([are('dominanta', nu), are('dominanta', nu.map(([a, b]) => [a, b / 3]))]).toEqual([false, true])
    expect([are('spd', [[1, 2], [2, 5]]), are('dominanta', [[1, 2], [2, 5]])]).toEqual([true, false])
  })
})

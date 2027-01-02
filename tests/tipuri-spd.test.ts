// Ce spune pagina matricelor pozitiv definite despre cele zece operații, pe rândul fiecăreia și pentru fiecare fel, costurile
// ei față de rulări și exemplele din motive, pe care testul comun nu le calculează.
import { describe, expect, it } from 'vitest'
import { are, oricare } from '../src/natura'
import { randOperatie } from '../src/tipuri'
import { OPERATII, type OperatieTip } from '../src/tipuri/_forma'
import { calculeaza } from '../src/tipuri/_operatii'
import tip from '../src/tipuri/spd'
import { generator, pozitivDefinita, ruleaza } from './ajutor'
import { LIMBI } from './nume-naturi'
import { costDupa, valoare } from './pagina-tip'

const DEFINITA = {
  ro: {
    transpusa: 'se păstrează',
    suma: 'se păstrează',
    produs: 'depinde | se păstrează dacă AB = BA',
    inversa: 'se păstrează',
    G: 'nu se păstrează',
    GPP: 'nu se păstrează',
    ldlt: 'nu se păstrează',
    cholesky: 'nu se păstrează',
    qr: 'nu se păstrează',
    pasQR: 'se păstrează',
  },
  en: {
    transpusa: 'is kept',
    suma: 'is kept',
    produs: 'depends | is kept if AB = BA',
    inversa: 'is kept',
    G: 'is not kept',
    GPP: 'is not kept',
    ldlt: 'is not kept',
    cholesky: 'is not kept',
    qr: 'is not kept',
    pasQR: 'is kept',
  },
}
const DOAR = { ro: 'enunțuri doar despre: definită', en: 'statements only about: definite' }
const SEMIDEFINITA = {
  ro: {
    ...DEFINITA.ro,
    inversa: 'se păstrează | când se poate face: A nesingulară',
    G: 'nu se păstrează | când se poate face: A cu submatricele lider nesingulare | se poate opri',
    GPP: 'nu se păstrează | pentru A cu submatricele lider nesingulare',
    ldlt: 'nu se păstrează | când se poate face: A cu submatricele lider nesingulare',
    cholesky: 'se poate opri',
    qr: DOAR.ro,
    pasQR: DOAR.ro,
  },
  en: {
    ...DEFINITA.en,
    inversa: 'is kept | when it can be done: A nonsingular',
    G: 'is not kept | when it can be done: A with nonsingular leading submatrices | can stop',
    GPP: 'is not kept | for A with nonsingular leading submatrices',
    ldlt: 'is not kept | when it can be done: A with nonsingular leading submatrices',
    cholesky: 'can stop',
    qr: DOAR.en,
    pasQR: DOAR.en,
  },
}
// Pe rândul paginii contează doar tipul din titlu, deci el este cel al felului "definită".
it.each([
  [undefined, DEFINITA],
  ['spd', DEFINITA],
  ['semidefinita', SEMIDEFINITA],
] as const)('se păstrează tipul? rândurile celor zece operații, felul %s', (fel, randuri) => {
  for (const l of LIMBI) {
    const rand = (o: OperatieTip) => {
      const r = randOperatie(tip, o, fel)
      return [r.raspuns, ...r.conditii, r.nota].flatMap((x) => x?.[l] ?? []).join(' | ')
    }
    expect(Object.fromEntries((Object.keys(OPERATII) as OperatieTip[]).map((o) => [o, rand(o)]))).toEqual(randuri[l])
  }
})

describe('costurile unui sistem', () => {
  const fapt = tip.fapte.find((f) => f.text.ro.includes('algoritmul CHOL'))!
  const cost = (dupa: Record<'ro' | 'en', string>) => {
    const [ro, en] = LIMBI.map((l) => costDupa(fapt.text[l], dupa[l], l))
    expect(en).toBe(ro)
    return ro
  }
  const inferioara = (A: number[][]) => A.map((l, i) => l.map((x, j) => (j > i ? 0 : x)))

  it.each([1, 2, 5, 9])('n = %i: factorizarea și cele două substituții, numărate pe CHOL, LTRIS și UTRIS', (n) => {
    const A = pozitivDefinita(n, generator(n))
    const b = Array<number>(n).fill(1)
    const L = calculeaza('cholesky', A)!.L!
    expect(fapt.numere![cost({ ro: 'algoritmul CHOL', en: 'algorithm CHOL' })](n)).toBe(ruleaza('CHOL', { A }).flopi)
    const substitutii = ruleaza('LTRIS', { L: inferioara(L), b }).flopi + ruleaza('UTRIS', { U: calculeaza('transpusa', L)!.X!, b }).flopi
    expect(valoare(cost({ ro: 'Lᵀx = y', en: 'Lᵀx = y' }), n)).toBe(substitutii)
    expect(fapt.numere![cost({ ro: 'Eliminarea ar cere', en: 'Elimination would take' })](n)).toBe(ruleaza('G', { A }).flopi)
  })
})

it('produsul a două definite poate da un număr negativ: matricele și vectorul se citesc din motiv', () => {
  const numere = (s: string) => s.split(/[;,] ?/).map((l) => l.trim().split(' ').map((x) => Number(x.replace('−', '-'))))
  const motiv = tip.afirmatii.find((a) => a.operatie === 'produs' && a.nuAre)!.motiv
  for (const l of LIMBI) {
    const [, A, B, x, cat] = motiv[l].match(/A = \[([^\]]+)\], B = \[([^\]]+)\] (?:și|and) x = \(([^)]+)\), xᵀ\(AB\)x = (−?\d+)/)!
    expect([numere(A), numere(B)].map((M) => are('spd', M))).toEqual([true, true])
    const ori = (M: number[][], N: number[][]) => calculeaza('produs', M, N)!.X!
    expect(ori([numere(x).flat()], ori(ori(numere(A), numere(B)), numere(x)))).toEqual(numere(cat))
  }
})

it('la eliminare un element anume poate crește, deci motivele vorbesc despre cel mai mare în modul', () => {
  const A = [[2, 1, 1], [1, 2, 0], [1, 0, 2]]
  expect([are('spd', A), calculeaza('G', A)!.U![1]]).toEqual([true, [0, 1.5, -0.5]])
  for (const { motiv } of tip.afirmatii) expect(`${motiv.ro} ${motiv.en}`).not.toMatch(/elementele nu cresc|the entries do not grow/)
})

it('Cholesky: √a_kk mărginește elementele liniei k a lui L, nu și pe ale altei linii', () => {
  const L = calculeaza('cholesky', [[1, 0], [0, 100]])!.L!
  expect(L).toEqual([[1, 0], [0, 10]])
  const { ro, en } = tip.afirmatii.find((a) => a.operatie === 'cholesky' && a.are)!.motiv
  expect([ro.includes('niciun element de pe linia k nu trece'), en.includes('no entry of row k exceeds')]).toEqual([true, true])
})

it('semnele lui D hotărăsc numai când factorizarea LDLᵀ există: [0 1; 1 0] nu are una', () => {
  const A = [[0, 1], [1, 0]]
  expect([calculeaza('ldlt', A), are('simetrica', A), are('spd', A)]).toEqual([null, true, false])
  const { ro, en } = tip.afirmatii.find((a) => a.operatie === 'ldlt' && a.are)!.motiv
  expect([/când o matrice simetrică are o factorizare/.test(ro), /when a symmetric matrix has an/.test(en)]).toEqual([true, true])
})

it('D din LDLᵀ este pozitiv semidefinită când A este, iar pivoții la care se împarte sunt pozitivi', () => {
  const rnd = generator(41)
  let singulare = 0
  for (let k = 0; k < 200; k++) {
    const A = oricare('semidefinita', [3, 3], rnd) as number[][]
    if (!are('lider', A)) continue
    const D = calculeaza('ldlt', A)!.D!
    expect([are('semidefinita', D), D[0][0] > 0, D[1][1] > 0]).toEqual([true, true, true])
    if (D[2][2] === 0) singulare++
  }
  expect(singulare).toBeGreaterThan(0)
})

it('exemplele din motive: Jacobi diverge, condițiile de pe elemente nu ajung, iar una semidefinită se scrie LLᵀ', () => {
  const A = [[5, 4, 4], [4, 5, 4], [4, 4, 5]]
  expect(are('spd', A)).toBe(true)
  // un pas Jacobi asupra erorii (1, 1, 1)
  expect(A.map((l, i) => -l.reduce((s, x, j) => (j === i ? s : s + x), 0) / l[i])).toEqual([-8 / 5, -8 / 5, -8 / 5])

  const E = [[10, 9, 9], [9, 10, -9], [9, -9, 10]]
  const x = [-1, 1, 1]
  expect(E.every((l, i) => l[i] > 0 && l.every((e, j) => j === i || e * e < l[i] * E[j][j]))).toBe(true)
  expect(E.reduce((s, l, i) => s + x[i] * l.reduce((t, e, j) => t + e * x[j], 0), 0)).toBe(-24)

  const L = [[1, 0], [1, 0]]
  expect(calculeaza('produs', L, calculeaza('transpusa', L)!.X!)!.X).toEqual([[1, 1], [1, 1]])
})

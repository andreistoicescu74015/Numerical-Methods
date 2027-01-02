// Ce spune pagina matricelor cu o valoare proprie dominantă despre cele zece operații, pe rândul fiecăreia, și verificarea ei:
// un da este definiția, fără valori proprii calculate, și la o valoare care se repetă.
import { expect, it } from 'vitest'
import { esteDeTip, desenTip, randOperatie, textConfirmare } from '../src/tipuri'
import { OPERATII, type OperatieTip } from '../src/tipuri/_forma'
import { calculeaza, determinant } from '../src/tipuri/_operatii'
import tip from '../src/tipuri/cuValoareDominanta'
import { ruleaza, vec } from './ajutor'
import { LIMBI } from './nume-naturi'

it.each([
  ['ro', {
    transpusa: 'se păstrează',
    suma: 'nu se păstrează',
    produs: 'depinde | se păstrează dacă B = A',
    inversa: 'nu se păstrează | când se poate face: A nesingulară',
    G: 'depinde | se păstrează dacă A este simetrică și pozitiv definită | când se poate face: A cu submatricele lider nesingulare',
    GPP: 'nu se păstrează | pentru A nesingulară',
    ldlt: 'depinde | se păstrează dacă A este simetrică și pozitiv definită | când se poate face: A simetrică, cu submatricele lider nesingulare',
    cholesky: 'se păstrează | când se poate face: A simetrică și pozitiv definită',
    qr: 'nu se păstrează | pentru A nesingulară',
    pasQR: 'se păstrează | pentru A nesingulară',
  }],
  ['en', {
    transpusa: 'is kept',
    suma: 'is not kept',
    produs: 'depends | is kept if B = A',
    inversa: 'is not kept | when it can be done: A nonsingular',
    G: 'depends | is kept if A is symmetric and positive definite | when it can be done: A with nonsingular leading submatrices',
    GPP: 'is not kept | for A nonsingular',
    ldlt: 'depends | is kept if A is symmetric and positive definite | when it can be done: A symmetric, with nonsingular leading submatrices',
    cholesky: 'is kept | when it can be done: A symmetric and positive definite',
    qr: 'is not kept | for A nonsingular',
    pasQR: 'is kept | for A nonsingular',
  }],
] as const)('rândurile celor zece operații, %s', (l, randuri) => {
  const rand = (o: OperatieTip) => {
    const r = randOperatie(tip, o)
    return [r.raspuns, ...r.conditii, r.nota].flatMap((x) => x?.[l] ?? []).join(' | ')
  }
  expect(Object.fromEntries((Object.keys(OPERATII) as OperatieTip[]).map((o) => [o, rand(o)]))).toEqual(randuri)
})

it('verificarea: da și la o valoare care se repetă, nu la λ și −λ, la o pereche complexă și la toate 0; textul nu are numere', () => {
  const raspuns = (...matrice: number[][][]) => matrice.map((A) => esteDeTip(tip, A))
  expect(raspuns([[1, 0], [0, 1]], [[2, 1], [0, 2]], [[2, 0, 0], [0, 2, 0], [0, 0, 1]])).toEqual(['da', 'da', 'da'])
  expect(raspuns([[0, 1], [1, 0]], [[0, -1], [1, 0]], [[0, 1], [0, 0]])).toEqual(['nu', 'nu', 'nu'])
  for (const l of LIMBI) expect(textConfirmare(tip, 'cuValoareDominanta', l, 'A')).not.toMatch(/\d/)
  // tipul nu se vede din zerouri, deci pagina nu are desen
  const d = desenTip('cuValoareDominanta', 5)!
  expect([d.nenul.flat().every(Boolean), d.simetric]).toEqual([true, false])
})

it('exemplele au valorile proprii scrise lângă ele', () => {
  const radacina = (A: number[][], ...valori: number[]) => valori.every((x) => Math.abs(determinant(A.map((l, i) => l.map((e, j) => (i === j ? e - x : e))))) < 1e-9)
  const [r2, r5] = [Math.sqrt(2), Math.sqrt(5)]
  expect(radacina([[1, 1], [2, 1]], 1 + r2, 1 - r2)).toBe(true)
  expect(radacina([[1, 1], [1, 0]], (1 + r5) / 2, (1 - r5) / 2)).toBe(true)
  expect(radacina([[1, 0], [2, 4]], 4, 1)).toBe(true)
  expect(radacina([[3, 0], [4, 5]], 5, 3) && radacina(calculeaza('pasQR', [[3, 0], [4, 5]])!.X!, 5, 3)).toBe(true)
})

it('un factor poate avea chiar valorile proprii ale lui A, deci motivele spun că în general nu le are', () => {
  // A = U = R la una superior triunghiulară, A = D la una diagonală, A = PA când liniile schimbate sunt egale, l_11² = λ_1 la diag(4, 1)
  const A = [[2, 1], [0, 1]]
  expect([calculeaza('G', A)!.U, calculeaza('qr', A)!.R]).toEqual([A, A])
  expect(calculeaza('ldlt', [[2, 0], [0, 1]])!.D).toEqual([[2, 0], [0, 1]])
  expect(calculeaza('produs', [[0, 1], [1, 0]], [[1, 1], [1, 1]])!.X).toEqual([[1, 1], [1, 1]])
  expect(calculeaza('cholesky', [[4, 0], [0, 1]])!.L).toEqual([[2, 0], [0, 1]])
  for (const a of tip.afirmatii) {
    if (!['G', 'GPP', 'ldlt', 'qr', 'pasQR'].includes(a.operatie)) continue
    expect(a.motiv.ro, a.operatie).toMatch(/în general|pot schimba/)
    expect(a.motiv.en, a.operatie).toMatch(/in general|can change/)
  }
  const { ro, en } = tip.afirmatii.find((a) => a.operatie === 'cholesky')!.motiv
  expect([ro.includes('nu este radicalul'), en.includes('not the square root')]).toEqual([false, false])
})

it('o deplasare reală desparte λ de −λ, nu și o pereche complexă; la metoda puterii inverse, μ trebuie să fie mult mai aproape de una', () => {
  const minus = (A: number[][], m: number) => A.map((l, i) => l.map((x, j) => (i === j ? x - m : x)))
  const da = (A: number[][]) => esteDeTip(tip, A)
  for (const m of [-3, -0.5, 0.25, 1, 2]) expect([da(minus([[0, 1], [1, 0]], m)), da(minus([[0, -1], [1, 0]], m))], `μ = ${m}`).toEqual(['da', 'nu'])
  // valorile proprii 1 și 1.5: de la μ = 1.25, la mijloc, inversa are −4 și 4; de la μ = 1.125, −8 și 8/3
  const inversa = (m: number) => calculeaza('inversa', minus([[1, 0], [0, 1.5]], m))!.X!
  expect([inversa(1.25), da(inversa(1.25)), da(inversa(1.125))]).toEqual([[[-4, 0], [0, 4]], 'nu', 'da'])
  const { ro, en } = tip.afirmatii.find((a) => a.operatie === 'inversa')!.motiv
  for (const [l, pereche, aproape] of [['ro', 'nu se desparte așa', ro.includes('mult mai aproape de o valoare proprie decât')], ['en', 'is not separated this way', en.includes('much closer to one eigenvalue than')]] as const)
    expect([tip.rost[l].includes(pereche), aproape]).toEqual([true, true])
})

it('când |λ_1| < 1 partea lui λ_1 scade și ea, iar diferența față de cealaltă la fel: ce crește oricât este raportul, și pe el îl spune începutul paginii', () => {
  let y = [[1], [1]]
  const diferente: number[] = []
  for (let k = 0; k < 20; k++) {
    y = calculeaza('produs', [[0.5, 0], [0, 0.25]], y)!.X!
    diferente.push(y[0][0] - y[1][0])
  }
  expect([y[0][0] < 1e-5, y[0][0] / y[1][0], Math.max(...diferente), diferente[19] < 1e-5]).toEqual([true, 2 ** 20, 0.25, true])
  expect([/crește/.test(tip.rost.ro), /grows/.test(tip.rost.en)]).toEqual([false, false])
  expect([tip.rost.ro.includes('de oricâte ori mai mare decât celelalte'), tip.rost.en.includes('larger than the others by any factor')]).toEqual([true, true])
})

it('o populație cu nașteri la o singură vârstă nu are o valoare proprie dominantă și trece mereu prin aceleași numere, deci începutul paginii pune condiția', () => {
  const ani = (A: number[][], cati: number) => {
    let y = [[6], [6], [6]]
    for (let k = 0; k < cati; k++) y = calculeaza('produs', A, y)!.X!
    return y.map(([x]) => x)
  }
  const oVarsta = [[0, 0, 6], [1 / 2, 0, 0], [0, 1 / 3, 0]]
  expect([esteDeTip(tip, oVarsta), ...[1, 2, 3, 4].map((k) => ani(oVarsta, k))]).toEqual(['nu', [36, 3, 2], [12, 18, 1], [6, 6, 6], [36, 3, 2]])
  // cu nașteri la două vârste vecine are una, iar părțile fiecărei vârste din întreg se așază
  const douaVarste = [[0, 2, 3], [1 / 2, 0, 0], [0, 1 / 3, 0]]
  const parti = (y: number[]) => y.map((x) => x / y.reduce((s, z) => s + z, 0))
  expect(esteDeTip(tip, douaVarste)).toBe('da')
  parti(ani(douaVarste, 80)).forEach((x, i) => expect(x).toBeCloseTo(parti(ani(douaVarste, 81))[i], 9))
  expect([tip.rost.ro.includes('Când A are o valoare proprie dominantă, comportarea după mult timp'), tip.rost.en.includes('When A has a dominant eigenvalue, the long-term behaviour')]).toEqual([true, true])
})

it('metoda puterii, pe algoritmul MP: un vector propriu al lui λ_1 = 3, și când λ_1 este negativă', () => {
  for (const s of [1, -1]) {
    const A = [[2, 1], [1, 2]].map((l) => l.map((x) => s * x))
    const [a, b] = vec(ruleaza('MP', { A, y: [1, 0], tol: 1e-12, maxiter: 200 }), 'y')
    expect(Math.abs(a - b)).toBeLessThan(1e-5)
  }
})

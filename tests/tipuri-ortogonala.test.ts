// Ce spune pagina matricei ortogonale și nu vede testul comun: rândurile celor zece operații, determinantul unei rotații și
// al unui reflector, costurile lor și cele două cazuri rare ale sumei.
import { describe, expect, it } from 'vitest'
import { are } from '../src/natura'
import { randOperatie } from '../src/tipuri'
import { OPERATII, type OperatieTip } from '../src/tipuri/_forma'
import { calculeaza, determinant, valoriProprii } from '../src/tipuri/_operatii'
import tip from '../src/tipuri/ortogonala'
import { generator, norma, ori, ortogonala, peVector, transpusa, vector } from './ajutor'
import { LIMBI } from './nume-naturi'
import { costDupa, valoare } from './pagina-tip'

type M = number[][]

it.each([
  ['ro', {
    transpusa: 'se păstrează',
    suma: 'nu se păstrează',
    produs: 'se păstrează',
    inversa: 'se păstrează',
    G: 'nu se păstrează | când se poate face: V cu submatricele lider nesingulare | se poate opri',
    GPP: 'nu se păstrează',
    ldlt: 'nu se păstrează | când se poate face: V simetrică, cu submatricele lider nesingulare',
    cholesky: `fără enunț | ${tip.faraAfirmatie.cholesky!.ro}`,
    qr: 'se păstrează',
    pasQR: 'se păstrează',
  }],
  ['en', {
    transpusa: 'is kept',
    suma: 'is not kept',
    produs: 'is kept',
    inversa: 'is kept',
    G: 'is not kept | when it can be done: V with nonsingular leading submatrices | can stop',
    GPP: 'is not kept',
    ldlt: 'is not kept | when it can be done: V symmetric, with nonsingular leading submatrices',
    cholesky: `no statement | ${tip.faraAfirmatie.cholesky!.en}`,
    qr: 'is kept',
    pasQR: 'is kept',
  }],
] as const)('se păstrează tipul? rândurile celor zece operații, %s', (l, randuri) => {
  const rand = (o: OperatieTip) => {
    const r = randOperatie(tip, o)
    return [r.raspuns, ...r.conditii, r.nota].flatMap((x) => x?.[l] ?? []).join(' | ')
  }
  expect(Object.fromEntries((Object.keys(OPERATII) as OperatieTip[]).map((o) => [o, rand(o)]))).toEqual(randuri)
})

describe('ipotezele fără de care un text al paginii ar fi fals', () => {
  it('numărul de condiționare este 1 și la o matrice dreptunghiulară: motivul vorbește doar despre cele pătrate', () => {
    const M = [[1, 0], [0, 1], [0, 0]]
    expect(valoriProprii(ori(transpusa(M), M))).toEqual([1, 1])
    const { motiv } = tip.fapte.find((f) => f.ce === 'dvs')!
    expect([motiv.ro.includes('dar la nicio altă matrice pătrată'), motiv.en.includes('but for no other square matrix')]).toEqual([true, true])
  })

  it('la eroarea vectorului se adaugă rotunjirile numerelor din V și cele ale înmulțirii: pe un vector fără nicio eroare se văd amândouă', () => {
    const [c, s] = [0.6, 0.8]
    const y = peVector([[c, -s], [s, c]], [1, 1])
    // 2⁶⁰x este întreg pentru fiecare număr de aici, deci sumele se fac exact
    const intreg = (x: number) => BigInt(x * 2 ** 60)
    // prima componentă: înmulțirea nu rotunjește nimic, și totuși nu este −1/5, pentru că 3/5 și 4/5 sunt rotunjite
    expect(intreg(y[0])).toBe(intreg(c) - intreg(s))
    expect(5n * intreg(y[0])).not.toBe(-(2n ** 60n))
    // a doua: rotunjește și înmulțirea
    expect(intreg(y[1])).not.toBe(intreg(s) + intreg(c))
    expect(norma(y.map((e, i) => e - [-0.2, 1.4][i]))).toBeLessThan(1e-15)
    expect([tip.rost.ro.includes('numai rotunjiri: ale numerelor care dau matricea V și ale înmulțirii'), tip.rost.en.includes('only rounding is added to it: that of the numbers that give the matrix V and that of the multiplication')]).toEqual([true, true])
  })
})

// că valorile proprii sunt toate 1 nu ajunge: [1 1; 0 1] le are și nu este I
it('singura matrice ortogonală, simetrică și pozitiv definită este I, pentru că orice ortogonală simetrică are (V + I)(V − I) = 0', () => {
  const rnd = generator(31)
  const plusI = (A: M, x: number) => A.map((l, i) => l.map((e, j) => e + (i === j ? x : 0)))
  for (let k = 0; k < 30; k++) {
    const u = vector(4, rnd)
    const beta = u.reduce((s, z) => s + z * z, 0) / 2
    const V = u.map((x, i) => u.map((y, j) => (i === j ? 1 : 0) - (x * y) / beta))
    ori(plusI(V, 1), plusI(V, -1)).flat().forEach((x) => expect(x).toBeCloseTo(0, 12))
  }
  for (const l of LIMBI) expect(tip.faraAfirmatie.cholesky![l]).toContain('(V + I)(V − I) = 0')
})

describe('o rotație și un reflector', () => {
  const rnd = generator(12)
  // I, cu [c s; −s c] pe liniile și coloanele k și i
  const rotatie = (n: number, k: number, i: number, unghi: number): M => {
    const P: M = Array.from({ length: n }, (_, a) => Array.from({ length: n }, (_, b) => (a === b ? 1 : 0)))
    ;[P[k][k], P[k][i], P[i][k], P[i][i]] = [Math.cos(unghi), Math.sin(unghi), -Math.sin(unghi), Math.cos(unghi)]
    return P
  }
  // β = ‖u‖²/2 și flopii lui
  const betaDin = (u: number[]) => {
    let [flopi, s] = [0, 0]
    u.forEach((z, i) => ((flopi += i ? 2 : 1), (s = i ? s + z * z : z * z)))
    return { beta: s / 2, flopi: flopi + 1 }
  }
  // y ← x − νu, cu ν = uᵀx/β, iar β este știut; numără flopii
  const cuReflector = (u: number[], x: number[]) => {
    const { beta } = betaDin(u)
    let [flopi, s] = [0, 0]
    u.forEach((z, i) => ((flopi += i ? 2 : 1), (s = i ? s + z * x[i] : z * x[i])))
    const nu = s / beta
    flopi++
    return { y: x.map((z, i) => ((flopi += 2), z - nu * u[i])), flopi }
  }
  const matriceaReflectorului = (u: number[]): M => transpusa(u.map((_, j) => cuReflector(u, u.map((_, i) => (i === j ? 1 : 0))).y))

  it.each([2, 3, 5])('n = %i: au determinantul 1, respectiv −1, iar costurile din text sunt cele numărate', (n) => {
    const P = rotatie(n, 0, n - 1, 1.1)
    const [u, x] = [vector(n, rnd), vector(n, rnd)]
    const U = matriceaReflectorului(u)
    expect([are('ortogonala', P), are('ortogonala', U), are('simetrica', U.map((l) => l.map((e) => Math.round(e * 1e12) / 1e12)))]).toEqual([true, true, true])
    // numărul scris în text înaintea fiecăreia
    const semnul = tip.fapte.find((f) => f.ce === 'determinant')!.text
    const scris = (l: 'ro' | 'en', dupa: RegExp) => Number(semnul[l].match(dupa)![1].replace('−', '-'))
    for (const [l, rotatia, reflectorul] of [['ro', /(−?1) pentru o rotație/, /(−?1) pentru un reflector/], ['en', /(−?1) for a rotation/, /(−?1) for a reflector/]] as const) {
      expect(determinant(P)).toBeCloseTo(scris(l, rotatia), 12)
      expect(determinant(U)).toBeCloseTo(scris(l, reflectorul), 12)
    }
    const { y, flopi } = cuReflector(u, x)
    peVector(U, x).forEach((e, i) => expect(y[i]).toBeCloseTo(e, 12))
    expect(norma(y)).toBeCloseTo(norma(x), 12)
    const cost = tip.fapte.find((f) => f.ce === 'produsVector')!.text
    for (const l of LIMBI) {
      expect(valoare(costDupa(cost[l], 'reflector', l), n)).toBe(flopi)
      // doar din u, β cere încă 2n flopi, deci textul spune că este și el știut
      expect(betaDin(u).flopi).toBe(2 * n)
      expect(cost[l]).toContain(l === 'ro' ? 'cu u și β știute' : 'with u and β known')
      // două componente, fiecare cx + sy
      expect(valoare(costDupa(cost[l], l === 'ro' ? 'rotație' : 'rotation', l), n)).toBe(2 * 3)
    }
  })

  it('I plus rotația cu 120 de grade este rotația cu 60 de grade, deci o sumă poate fi și ea ortogonală', () => {
    const [grade120, grade60] = [rotatie(2, 0, 1, (2 * Math.PI) / 3), rotatie(2, 0, 1, Math.PI / 3)]
    const S = calculeaza('suma', [[1, 0], [0, 1]], grade120)!.X!
    S.forEach((l, i) => l.forEach((x, j) => expect(x).toBeCloseTo(grade60[i][j], 12)))
    expect(are('ortogonala', S)).toBe(true)
  })

  it('un pas QR nu duce valorile proprii pe diagonală: ele au modulul 1, iar acolo unul este mai mic, dacă V nu este diagonală', () => {
    const { motiv } = tip.afirmatii.find((a) => a.operatie === 'pasQR')!
    expect([motiv.ro.includes('dacă V nu este deja diagonală'), motiv.en.includes('unless V is already diagonal')]).toEqual([true, true])
    const celMaiMic = (A: M) => Math.min(...A.map((l, i) => Math.abs(l[i])))
    for (let k = 0; k < 50; k++) {
      const V = ortogonala(4, rnd)
      const X = calculeaza('pasQR', V)!.X!
      expect(celMaiMic(V)).toBeLessThan(1 - 1e-9)
      expect(celMaiMic(X)).toBeCloseTo(celMaiMic(V), 9)
    }
    expect(calculeaza('pasQR', [[1, 0], [0, -1]])!.X).toEqual([[1, 0], [0, -1]])
  })

  it('factorul U este ortogonal doar când V este diagonală: pe matrice pline nu iese niciodată', () => {
    for (let k = 0; k < 50; k++) {
      const V = ortogonala(4, rnd)
      for (const o of ['G', 'GPP'] as const) expect(are('ortogonala', calculeaza(o, V)!.U!)).toBe(false)
    }
    // o permutare cu semne: PV este diagonală
    expect(are('ortogonala', calculeaza('GPP', [[0, -1, 0], [0, 0, 1], [1, 0, 0]])!.U!)).toBe(true)
  })
})

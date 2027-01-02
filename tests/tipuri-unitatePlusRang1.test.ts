// Ce spune pagina matricei I + uvᵀ și nu vede testul comun: rândurile celor zece operații, costurile numărate pe calcule
// scrise din u și v, și unde se termină forma: suma de la n = 4 în sus, produsul fără u sau v comun.
import { describe, expect, it } from 'vitest'
import { are, rang } from '../src/natura'
import { randOperatie } from '../src/tipuri'
import { OPERATII, type OperatieTip } from '../src/tipuri/_forma'
import { calculeaza, determinant } from '../src/tipuri/_operatii'
import tip from '../src/tipuri/unitatePlusRang1'
import { generator, peVector, pozitivDefinita, transpusa, type M } from './ajutor'
import { LIMBI } from './nume-naturi'
import { costDupa, valoare } from './pagina-tip'

it.each([
  ['ro', {
    transpusa: 'se păstrează',
    suma: 'nu se păstrează',
    produs: 'depinde | se păstrează dacă A și B au același u sau același v',
    inversa: 'se păstrează | când se poate face: A nesingulară',
    G: 'nu se păstrează | când se poate face: A cu submatricele lider nesingulare | se poate opri',
    GPP: 'nu se păstrează | pentru A nesingulară',
    ldlt: 'nu se păstrează | când se poate face: A simetrică, cu submatricele lider nesingulare',
    cholesky: 'nu se păstrează | când se poate face: A simetrică și pozitiv definită',
    qr: 'nu se păstrează | pentru A nesingulară',
    pasQR: 'se păstrează | pentru A nesingulară',
  }],
  ['en', {
    transpusa: 'is kept',
    suma: 'is not kept',
    produs: 'depends | is kept if A and B have the same u or the same v',
    inversa: 'is kept | when it can be done: A nonsingular',
    G: 'is not kept | when it can be done: A with nonsingular leading submatrices | can stop',
    GPP: 'is not kept | for A nonsingular',
    ldlt: 'is not kept | when it can be done: A symmetric, with nonsingular leading submatrices',
    cholesky: 'is not kept | when it can be done: A symmetric and positive definite',
    qr: 'is not kept | for A nonsingular',
    pasQR: 'is kept | for A nonsingular',
  }],
] as const)('se păstrează tipul? rândurile celor zece operații, %s', (l, randuri) => {
  const rand = (o: OperatieTip) => {
    const r = randOperatie(tip, o)
    return [r.raspuns, ...r.conditii, r.nota].flatMap((x) => x?.[l] ?? []).join(' | ')
  }
  expect(Object.fromEntries((Object.keys(OPERATII) as OperatieTip[]).map((o) => [o, rand(o)]))).toEqual(randuri)
})

const rnd = generator(5)
const intregi = (n: number) => Array.from({ length: n }, () => 1 + Math.floor(rnd() * 4))
const formata = (u: number[], v: number[]): M => u.map((x, i) => v.map((y, j) => (i === j ? 1 : 0) + x * y))

// Calcule care își numără flopii.
function numarator() {
  let flopi = 0
  const cu = (f: number, x: number) => ((flopi += f), x)
  const scalar = (x: number[], y: number[]) => x.reduce((s, e, i) => (i ? cu(2, s + e * y[i]) : cu(1, e * y[0])), 0)
  return { cu, scalar, flopi: () => flopi }
}
const text = (cuvinte: string) => [...tip.afirmatii, ...tip.fapte].find((s) => s.text.ro.includes(cuvinte))!.text

describe('costurile din text, numărate pe calculele scrise din u și v', () => {
  it.each([1, 2, 5, 8])('n = %i', (n) => {
    const [u, v, b] = [intregi(n), intregi(n), intregi(n)]
    const A = formata(u, v)
    const spus = (cuvinte: string, dupa: Record<'ro' | 'en', string>, flopi: number) => {
      for (const l of LIMBI) expect(valoare(costDupa(text(cuvinte)[l], dupa[l], l), n), `${cuvinte}, ${l}`).toBe(flopi)
    }
    // y = x + (vᵀx)u
    const y = numarator()
    const s = y.scalar(v, b)
    peVector(A, b).forEach((e, i) => expect(y.cu(2, b[i] + s * u[i])).toBe(e))
    spus('Produsul y = Ax', { ro: 'costă', en: 'takes' }, y.flopi())
    // det A = 1 + vᵀu
    const d = numarator()
    expect(d.cu(1, 1 + d.scalar(v, u))).toBeCloseTo(determinant(A), 6)
    spus('Determinantul matricei', { ro: 'calculat în', en: 'computed in' }, d.flopi())
    // x = b − (vᵀb/(1 + vᵀu))u
    const x = numarator()
    const t = x.cu(1, x.scalar(v, b) / x.cu(1, 1 + x.scalar(v, u)))
    peVector(A, b.map((e, i) => x.cu(2, e - t * u[i]))).forEach((e, i) => expect(e).toBeCloseTo(b[i], 9))
    spus('un sistem Ax = b', { ro: 'direct din u, v și b', en: 'directly from u, v and b' }, x.flopi())
    // MA = M + (Mu)vᵀ
    const m = numarator()
    const P = formata(b, u)
    const MA = P.map((l) => ((r) => l.map((e, j) => m.cu(2, e + r * v[j])))(m.scalar(l, u)))
    expect(MA).toEqual(calculeaza('produs', P, A)!.X)
    spus('o matrice pătrată M', { ro: 'din u și v în', en: 'from u and v in' }, m.flopi())
    // AM = M + u(vᵀM): întâi linia vᵀM, cu același cost
    const s2 = numarator()
    const linia = transpusa(P).map((c) => s2.scalar(v, c))
    expect(P.map((l, i) => l.map((e, j) => s2.cu(2, e + u[i] * linia[j])))).toEqual(calculeaza('produs', A, P)!.X)
    spus('o matrice pătrată M', { ro: 'din u și v în', en: 'from u and v in' }, s2.flopi())
    const { motiv } = tip.afirmatii.find((a) => a.cu?.litera === 'M')!
    expect([motiv.ro.includes('sau linia vᵀM, la AM'), motiv.en.includes('or the row vᵀM, for AM')]).toEqual([true, true])
  })

  // `intaiV`: întâi noul v_i, apoi elementul factorului, v_k înmulțit cu el; altfel elementul iese din vechiul v_i
  const factorul = (w: number[], intaiV: boolean) => {
    const r = numarator()
    let radicali = 0
    const [L, v] = [w.map(() => w.map(() => 0)), [...w]]
    for (let k = 0; k < w.length; k++) {
      L[k][k] = Math.sqrt(r.cu(2, 1 + v[k] * v[k]))
      radicali++
      for (let i = k + 1; i < w.length; i++) {
        if (!intaiV) L[i][k] = r.cu(2, (v[k] * v[i]) / L[k][k])
        v[i] = r.cu(1, v[i] / L[k][k])
        if (intaiV) L[i][k] = r.cu(1, v[k] * v[i])
      }
    }
    return { L, flopi: r.flopi(), radicali }
  }
  it.each([1, 2, 5, 8])('n = %i: factorul Cholesky al lui I + uvᵀ cu u = v, pe coloane, în cele două ordini', (n) => {
    const w = intregi(n)
    const [scurt, lung] = [factorul(w, true), factorul(w, false)]
    for (const { L } of [scurt, lung]) calculeaza('cholesky', formata(w, w))!.L!.forEach((l, i) => l.forEach((e, j) => expect(L[i][j]).toBeCloseTo(e, 10)))
    const { motiv } = tip.fapte.find((f) => f.text.ro.includes('Dacă u = v'))!
    for (const l of LIMBI) {
      expect(valoare(costDupa(text('Dacă u = v')[l], l === 'ro' ? 'ajung' : 'Cholesky factor', l), n)).toBe(scurt.flopi)
      // "aproximativ 3n²/2": numărul exact este n(3n + 1)/2
      expect(valoare(costDupa(motiv[l], l === 'ro' ? 'trei operații pe linie' : 'three operations per row', l), n) + n / 2).toBe(lung.flopi)
    }
    expect([scurt.radicali, lung.radicali]).toEqual([n, n])
  })
})

describe('factorul Cholesky al lui M + aaᵀ, din cel al lui M', () => {
  // l_kk și a_k devin radicalul sumei pătratelor lor și 0, cu o rotație care schimbă coloana k a lui L și vectorul a
  const actualizat = (L: M, a: number[]) => {
    const r = numarator()
    const [X, b] = [L.map((l) => [...l]), [...a]]
    for (let k = 0; k < b.length; k++) {
      const d = Math.sqrt(r.cu(3, X[k][k] ** 2 + b[k] ** 2))
      const [c, s] = [r.cu(1, X[k][k] / d), r.cu(1, b[k] / d)]
      X[k][k] = d
      for (let i = k + 1; i < b.length; i++) [X[i][k], b[i]] = [r.cu(3, c * X[i][k] + s * b[i]), r.cu(3, c * b[i] - s * X[i][k])]
    }
    return { X, flopi: r.flopi() }
  }
  const suma = (n: number, f: (k: number) => number) => Array.from({ length: n }, (_, k) => f(k + 1)).reduce((s, x) => s + x, 0)
  it('înmulțirea cu factorul lui I + wwᵀ costă cam cât o factorizare de la început, iar din L și a ies aceleași elemente în O(n²)', () => {
    for (const n of [1, 2, 5, 8]) {
      const [A, a] = [pozitivDefinita(n, rnd), intregi(n)]
      const nou = calculeaza('cholesky', A.map((l, i) => l.map((x, j) => x + a[i] * a[j])))!.L!
      actualizat(calculeaza('cholesky', A)!.L!, a).X.forEach((l, i) => l.forEach((x, j) => expect(x).toBeCloseTo(nou[i][j], 8)))
      // elementul (i, j) al produsului: i − j + 1 înmulțiri și i − j adunări; la Cholesky, suma de la coloana j are j − 1 produse
      const produsul = suma(n, (i) => suma(i, (j) => 2 * (i - j) + 1))
      const factorizarea = suma(n, (i) => suma(i, (j) => 2 * (j - 1) + (i > j ? 1 : 0)))
      expect(produsul).toBe(factorizarea + n)
    }
    const cost = (n: number) => actualizat(formata(Array(n).fill(0), Array(n).fill(0)), intregi(n)).flopi
    expect(cost(200) / cost(100)).toBeCloseTo(4, 1)
    expect([tip.rost.ro.includes('același produs se calculează și direct din L și a'), tip.rost.en.includes('the same product is also computed directly from L and a')]).toEqual([true, true])
    // produsul numărat mai sus este cel al matricelor, nu al elementelor din același loc, care cere doar n(n + 1)/2 înmulțiri
    expect([tip.rost.ro.includes('Înmulțirea celor două matrice triunghiulare ar costa cam cât o factorizare'), tip.rost.en.includes('Multiplying the two triangular matrices would take about as much as a factorization')]).toEqual([true, true])
  })
})

describe('unde se termină forma I + uvᵀ', () => {
  const areForma = (A: M) => are('unitatePlusRang1', A)
  it('inversa are vectorul spus în text, v; u poate rămâne și el: un reflector este propria lui inversă', () => {
    const { text: spus } = tip.afirmatii.find((a) => a.operatie === 'inversa')!
    expect([spus.ro.match(/cu același ([uv])/)?.[1], spus.en.match(/with the same ([uv])/)?.[1]]).toEqual(['v', 'v'])
    for (const n of [2, 3, 5]) {
      const [u, v] = [intregi(n), intregi(n)]
      const s = u.reduce((t, x, i) => t + x * v[i], 0)
      calculeaza('inversa', formata(u, v))!.X!.forEach((l, i) => l.forEach((x, j) => expect(x).toBeCloseTo((i === j ? 1 : 0) - (u[i] / (1 + s)) * v[j], 10)))
    }
    // I − uuᵀ/β, cu u = (1, 1) și β = 1
    expect(calculeaza('inversa', formata([-1, -1], [1, 1]))!.X).toEqual(formata([-1, -1], [1, 1]))
  })

  it('L din A = LU are numai 1 pe diagonală: la n = 2 are mereu forma, iar de la n = 3 o pierde prin rangul lui L − I, nu prin diagonală', () => {
    for (let k = 0; k < 50; k++) expect(areForma(calculeaza('G', formata(intregi(2), intregi(2)))!.L!)).toBe(true)
    const L = calculeaza('G', formata([1, 1, 1], [1, 1, 1]))!.L!
    expect([L.map((l, i) => l[i]), areForma(L), rang(L.map((l, i) => l.map((x, j) => x - (i === j ? 1 : 0))))]).toEqual([[1, 1, 1], false, 2])
    const { motiv } = tip.fapte.find((f) => f.titlu?.ro === 'Când este și triunghiulară')!
    expect([motiv.ro.includes('De aceea factorul U din A = LU, factorul R din A = QR și factorul Cholesky nu au'), motiv.en.includes('This is why the factor U of A = LU, the factor R of A = QR and the Cholesky factor usually do not')]).toEqual([true, true])
  })

  it('A[k] o are mereu, cu primele k componente ale lui u și v, de unde determinantul ei, α_k', () => {
    const [u, v] = [intregi(5), intregi(5)]
    const A = formata(u, v)
    for (let k = 1; k <= 5; k++) {
      const Ak = A.slice(0, k).map((l) => l.slice(0, k))
      expect(Ak).toEqual(formata(u.slice(0, k), v.slice(0, k)))
      expect(determinant(Ak)).toBeCloseTo(u.slice(0, k).reduce((s, x, i) => s + x * v[i], 1), 8)
    }
    expect([tip.notatie.ro.includes('este tot de forma I + uvᵀ, cu primele k componente ale celor doi vectori'), tip.notatie.en.includes('it is of the form I + uvᵀ too, with the first k components of the two vectors')]).toEqual([true, true])
  })

  it('suma a două matrice nu o mai are niciodată de la n = 4 în sus; la n = 3 o poate avea', () => {
    for (let k = 0; k < 200; k++)
      for (const n of [4, 5]) expect(areForma(calculeaza('suma', formata(intregi(n), intregi(n)), formata(intregi(n), intregi(n)))!.X!)).toBe(false)
    // A + B − I = I + uvᵀ + wzᵀ = e_3 e_3ᵀ
    const [e1, e2] = [[1, 0, 0], [0, 1, 0]]
    expect(areForma(calculeaza('suma', formata(e1.map((x) => -x), e1), formata(e2.map((x) => -x), e2))!.X!)).toBe(true)
  })

  it('produsul o are numai când A și B au același u sau același v', () => {
    for (let k = 0; k < 300; k++) {
      const [a, b, c, d] = [0, 1, 2, 3].map(() => intregi(3))
      const paraleli = (x: number[], y: number[]) => x.every((e, i) => e * y[0] === y[i] * x[0])
      expect(areForma(calculeaza('produs', formata(a, c), formata(b, d))!.X!)).toBe(paraleli(a, b) || paraleli(c, d))
    }
  })
})

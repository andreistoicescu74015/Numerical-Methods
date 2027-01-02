// Ce spune pagina matricei nesingulare și nu vede testul comun: rândurile celor zece operații, și ale fiecărui fel, matricea
// din `rost`, costurile după algoritmi și distanța până la cea mai apropiată matrice singulară.
import { describe, expect, it } from 'vitest'
import { algoritm } from '../src/biblioteca'
import { are, oricare } from '../src/natura'
import { randOperatie } from '../src/tipuri'
import { OPERATII, type OperatieTip } from '../src/tipuri/_forma'
import { calculeaza, valoriProprii } from '../src/tipuri/_operatii'
import tip from '../src/tipuri/nesingulara'
import { det, generator, matrice, ori, ruleaza, transpusa } from './ajutor'
import { LIMBI } from './nume-naturi'

type M = number[][]
const lider = { ro: 'când se poate face: A cu submatricele lider nesingulare', en: 'when it can be done: A with nonsingular leading submatrices' }
const lideriSimetrica = { ro: 'când se poate face: A simetrică, cu submatricele lider nesingulare', en: 'when it can be done: A symmetric, with nonsingular leading submatrices' }
const rand = (o: OperatieTip, l: 'ro' | 'en', fel?: string) => {
  const r = randOperatie(tip, o, fel)
  return [r.raspuns, ...r.conditii, r.nota].flatMap((x) => x?.[l] ?? []).join(' | ')
}
const toate = (l: 'ro' | 'en', fel?: string) => Object.fromEntries((Object.keys(OPERATII) as OperatieTip[]).map((o) => [o, rand(o, l, fel)]))

it.each([
  ['ro', 'se păstrează', 'nu se păstrează', 'se poate opri', 'când se poate face: A simetrică și pozitiv definită'],
  ['en', 'is kept', 'is not kept', 'can stop', 'when it can be done: A symmetric and positive definite'],
] as const)('se păstrează tipul? rândurile celor zece operații, %s', (l, da, nu, opri, spd) => {
  const randuri = {
    transpusa: da,
    suma: nu,
    produs: da,
    inversa: da,
    G: `${da} | ${lider[l]} | ${opri}`,
    GPP: da,
    ldlt: `${da} | ${lideriSimetrica[l]} | ${opri}`,
    cholesky: `${da} | ${spd}`,
    qr: da,
    pasQR: da,
  }
  expect(toate(l)).toEqual(randuri)
  // comutatorul pe "nesingulară" spune același lucru ca pagina: acesta este tipul din titlu
  expect(toate(l, 'nesingulara')).toEqual(randuri)
})

it.each([
  ['ro', 'se păstrează', 'nu se păstrează', 'se poate opri', 'enunțuri doar despre: nesingulară', 'la AM și MA, cu M pătrată'],
  ['en', 'is kept', 'is not kept', 'can stop', 'statements only about: nonsingular', 'for AM and MA, with M square'],
] as const)('rândurile unei matrice singulare, %s', (l, da, nu, opri, doar, cuOricare) => {
  expect(toate(l, 'singulara')).toEqual({
    transpusa: da,
    suma: nu,
    // cu oricare altă matrice pătrată, nu doar cu una singulară
    produs: `${da} | ${cuOricare}`,
    // enunțul de sub rând spune că nu are inversă
    inversa: '',
    // U și D sunt singulare, dar L, cu 1 pe diagonală, nu este la nicio matrice
    G: `${nu} | ${lider[l]}`,
    GPP: opri,
    ldlt: `${nu} | ${lideriSimetrica[l]}`,
    // enunțul de sub rând spune că se oprește pe orice matrice singulară și simetrică
    cholesky: opri,
    qr: doar,
    pasQR: doar,
  })
  for (const o of ['inversa', 'cholesky'] as const) expect(randOperatie(tip, o, 'singulara').afirmatii.map((a) => [a.nuMerge, a.daca?.length]), o).toEqual([[true, 1]])
  const singulari = (o: OperatieTip) => randOperatie(tip, o, 'singulara').afirmatii.flatMap((a) => a.are ?? [])
  expect([singulari('G'), singulari('ldlt')]).toEqual([[{ factor: 'U', natura: 'singulara' }], [{ factor: 'D', natura: 'singulara' }]])
})

describe('ce spun textele, pe matrice anume', () => {
  it('[1 2 3; 4 5 6; 7 8 9] este singulară, dar ultimul pivot al lui GPP iese foarte mic, nu 0', () => {
    const A = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
    for (const l of LIMBI) expect(tip.rost[l]).toContain('[1 2 3; 4 5 6; 7 8 9]')
    expect(are('singulara', A)).toBe(true)
    const u33 = Math.abs(matrice(ruleaza('GPP', { A }), 'A')[2][2])
    expect(u33).toBeGreaterThan(0)
    expect(u33).toBeLessThan(1e-14)
  })

  it('GPP și S_GPP ajung sigur la capăt pe o matrice nesingulară numai în calcul exact', () => {
    // determinantul exact al lui [1 t; 3 1] este 1 − 3t, iar t = 1/3 rotunjit dă 2⁻⁵⁴; ultimul pivot calculat este 0
    const A = [[1, 1 / 3], [3, 1]]
    expect(matrice(ruleaza('GPP', { A }), 'A')[1][1]).toBe(0)
    expect(() => ruleaza('S_GPP', { A, b: [1, 2] })).toThrow()
    expect([tip.rost.ro.includes('În calcul exact, pe o matrice nesingulară'), tip.rost.en.includes('In exact arithmetic, on a nonsingular matrix')]).toEqual([true, true])
  })

  it('Cholesky se oprește pe [1 2; 2 4] pentru că factorul are, prin definiție, diagonala pozitivă: cu l_22 = 0, matricea este un produs LLᵀ', () => {
    const L = [[1, 0], [2, 0]]
    const { exemplu, motiv } = tip.afirmatii.find((a) => a.operatie === 'cholesky' && a.nuMerge)!
    expect(ori(L, transpusa(L))).toEqual(exemplu!.A)
    expect(ruleaza('CHOL', { A: exemplu!.A }).final).toBe('stop')
    expect([motiv.ro.includes('are, prin definiție, diagonala pozitivă'), motiv.en.includes('has, by definition, a positive diagonal')]).toEqual([true, true])
    for (const l of LIMBI) expect(exemplu!.text![l]).toContain('= 0: l_22')
  })

  it('orice matrice nesingulară este suma a două singulare: prima linie și celelalte', () => {
    const rnd = generator(3)
    for (const n of [2, 3, 5]) {
      const A = oricare('nesingulara', [n, n], rnd) as M
      const [B, C] = [0, 1].map((k) => A.map((l, i) => (Number(i > 0) === k ? l : l.map(() => 0))))
      expect([are('singulara', B), are('singulara', C), calculeaza('suma', B, C)!.X]).toEqual([true, true, A])
    }
  })

  it('pe o matrice de rang cel mult n − 2, eliminarea cu pivotare parțială se oprește sigur', () => {
    const rnd = generator(8)
    for (let k = 0; k < 40; k++) {
      const [u, v] = [0, 1].map(() => Array.from({ length: 4 }, () => [Math.floor(rnd() * 5) - 2, Math.floor(rnd() * 5) - 2]))
      expect(calculeaza('GPP', ori(u, transpusa(v)))).toBeNull()
    }
  })

  it('distanța până la cea mai apropiată matrice singulară este σ_n', () => {
    const rnd = generator(21)
    for (const n of [2, 3, 4]) {
      const A = oricare('nesingulara', [n, n], rnd) as M
      const sigma = Math.sqrt(valoriProprii(ori(transpusa(A), A))[0])
      // vectorul z cu ‖Az‖ = σ_n, prin iterații inverse pe AᵀA; A − (Az)zᵀ îl duce în 0
      const G = calculeaza('inversa', ori(transpusa(A), A))!.X!
      let z = Array.from({ length: n }, (_, i) => 1 + i / 7)
      for (let k = 0; k < 3000; k++) {
        const y = G.map((l) => l.reduce((s, x, j) => s + x * z[j], 0))
        z = y.map((x) => x / Math.hypot(...y))
      }
      const Az = A.map((l) => l.reduce((s, x, j) => s + x * z[j], 0))
      expect(Math.hypot(...Az)).toBeCloseTo(sigma, 6)
      expect(det(A.map((l, i) => l.map((x, j) => x - Az[i] * z[j])))).toBeCloseTo(0, 6)
    }
  })

  it('numărul de condiționare spune distanța față de mărimea matricei: înmulțită cu 10⁻⁶, matricea este mai aproape de una singulară, iar numărul rămâne', () => {
    const A = [[2, 1], [1, 1]]
    const sigma = (M: M) => valoriProprii(ori(transpusa(M), M)).map(Math.sqrt)
    const [[mic, mare], [mic2, mare2]] = [sigma(A), sigma(A.map((l) => l.map((x) => x * 1e-6)))]
    expect(mic2 / mic).toBeCloseTo(1e-6, 12)
    expect(mare2 / mic2).toBeCloseTo(mare / mic, 6)
    const { motiv } = tip.fapte.find((f) => f.ce === 'dvs')!
    expect([tip.rost.ro.includes('față de mărimea ei, spune numărul de condiționare'), tip.rost.en.includes('relative to its size, is told by the condition number')]).toEqual([true, true])
    for (const l of LIMBI) expect(motiv[l]).toContain('σ_n/σ_1')
  })

  it('o valoare proprie a inversei apare de câte ori apare λ: det(A⁻¹ − μI) este produsul diferențelor 1/λ − μ', () => {
    // valorile proprii 1, 1 și 2; din vectorii proprii singuri, inversa ar putea avea 1, 1/2 și 1/2
    const A = [[1, 3, -1], [0, 1, 2], [0, 0, 2]]
    const X = calculeaza('inversa', A)!.X!
    for (const m of [3, -2, 0.25]) expect(det(X.map((l, i) => l.map((x, j) => x - (i === j ? m : 0))))).toBeCloseTo((1 - m) ** 2 * (1 / 2 - m), 12)
    const { motiv } = tip.fapte.find((f) => f.ce === 'valoriProprii')!
    for (const l of LIMBI) expect(motiv[l]).toContain('A⁻¹ − μI = −μA⁻¹(A − (1/μ)I)')
  })

  it('costul lui S_GPP este ≈ 2n³/3, iar al lui INV_GPP ≈ 2n³, cum scrie pagina, care îi socotește pe aceiași pași', () => {
    const n = 1000
    const f = tip.fapte.find((x) => x.numere?.['2n³/3'])!
    expect(f.numere!['2n³/3'](n) / algoritm('S_GPP')!.estimare({ forme: { A: [n, n], b: [n, 1] }, scalari: {}, iteratii: 0 })).toBeCloseTo(1, 2)
    // inversa: eliminarea, inversa lui U și pașii aplicați pe coloanele ei, cum face INV_GPP
    expect(f.numere!['2n³'](n) / algoritm('INV_GPP')!.estimare({ forme: { A: [n, n] }, scalari: {}, iteratii: 0 })).toBeCloseTo(1, 2)
  })
})

// Ce spune pagina matricelor cu submatricele lider nesingulare despre cele zece operații, pe rândul fiecăreia, costul unui
// sistem față de rulare și exemplul pe care dubla precizie strică soluția.
import { expect, it } from 'vitest'
import { oricare } from '../src/natura'
import { randOperatie } from '../src/tipuri'
import { OPERATII, type Matrice, type OperatieTip } from '../src/tipuri/_forma'
import { calculeaza, determinant } from '../src/tipuri/_operatii'
import tip from '../src/tipuri/lider'
import simetrica from '../src/tipuri/simetrica'
import spd from '../src/tipuri/spd'
import { dominanta, generator, ruleaza, vec } from './ajutor'
import { LIMBI } from './nume-naturi'
import { costDupa } from './pagina-tip'

it.each([
  ['ro', {
    transpusa: 'se păstrează',
    suma: 'nu se păstrează',
    produs: 'depinde | se păstrează la AU, cu U superior triunghiulară, dacă U are diagonala nenulă; la LA, cu L inferior triunghiulară, dacă L are diagonala nenulă',
    inversa: 'nu se păstrează | când se poate face: A nesingulară',
    G: 'se păstrează',
    GPP: 'se păstrează',
    ldlt: 'se păstrează | când se poate face: A simetrică',
    cholesky: 'se păstrează | când se poate face: A simetrică și pozitiv definită | se poate opri',
    qr: 'se păstrează | pentru A nesingulară',
    pasQR: 'nu se păstrează | pentru A nesingulară',
  }],
  ['en', {
    transpusa: 'is kept',
    suma: 'is not kept',
    produs: 'depends | is kept for AU, with U upper triangular, if U has a nonzero diagonal; for LA, with L lower triangular, if L has a nonzero diagonal',
    inversa: 'is not kept | when it can be done: A nonsingular',
    G: 'is kept',
    GPP: 'is kept',
    ldlt: 'is kept | when it can be done: A symmetric',
    cholesky: 'is kept | when it can be done: A symmetric and positive definite | can stop',
    qr: 'is kept | for A nonsingular',
    pasQR: 'is not kept | for A nonsingular',
  }],
] as const)('rândurile celor zece operații, %s', (l, randuri) => {
  const rand = (o: OperatieTip) => {
    const r = randOperatie(tip, o)
    return [r.raspuns, ...r.conditii, r.nota].flatMap((x) => x?.[l] ?? []).join(' | ')
  }
  expect(Object.fromEntries((Object.keys(OPERATII) as OperatieTip[]).map((o) => [o, rand(o)]))).toEqual(randuri)
})

it('un sistem: costul scris este al triangularizării, iar pe [10⁻²⁰ 1; 1 1] fără pivotare iese (0, 1)', () => {
  const fapt = tip.fapte.find((f) => f.ce === 'sistem')!
  for (const n of [2, 5, 9]) {
    const [ro, en] = LIMBI.map((l) => costDupa(fapt.text[l], 'S_G', l))
    expect(en).toBe(ro)
    expect(fapt.numere![ro](n)).toBe(ruleaza('G', { A: dominanta(n, generator(n)) }).flopi)
  }
  const sistem = { A: [[1e-20, 1], [1, 1]], b: [1, 2] }
  expect(vec(ruleaza('S_G', sistem), 'x')).toEqual([0, 1])
  for (const x of vec(ruleaza('S_GPP', sistem), 'x')) expect(x).toBeCloseTo(1, 12)
})

it('un text care dă pivotul k ca det A[k] / det A[k−1] spune și ce este det A[0], de care are nevoie la k = 1', () => {
  let cate = 0
  for (const t of [tip, simetrica, spd])
    for (const x of [t.rost, ...[...t.afirmatii, ...t.fapte].map((s) => s.motiv)])
      for (const l of LIMBI) {
        if (!x[l].includes('det A[k−1]')) continue
        cate++
        expect(x[l], `${t.id}: ${x[l]}`).toContain('det A[0] = 1')
      }
  expect(cate).toBeGreaterThan(0)
})

it('motivele: colțul inversei ține de blocul din dreapta jos al lui A, iar P are colțurile nesingulare numai când este I', () => {
  const rnd = generator(31)
  let schimbari = 0
  for (let k = 0; k < 60; k++) {
    const A = oricare('nesingulara', [4, 4], rnd) as Matrice
    const X = calculeaza('inversa', A)!.X!
    for (const r of [1, 2, 3]) expect(determinant(A) * determinant(X.slice(0, r).map((l) => l.slice(0, r)))).toBeCloseTo(determinant(A.slice(r).map((l) => l.slice(r))), 5)
    const P = calculeaza('GPP', A)!.P!
    const unitate = P.every((l, i) => l[i] === 1)
    if (!unitate) schimbari++
    expect([1, 2, 3].every((r) => determinant(P.slice(0, r).map((l) => l.slice(0, r))) !== 0)).toBe(unitate)
  }
  expect(schimbari).toBeGreaterThan(0)
})

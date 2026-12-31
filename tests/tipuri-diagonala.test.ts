// Ce spune pagina diagonală și nu vede testul comun: rândurile celor zece operații, celălalt produs din exemplu, partea
// "și invers" a legăturii cu matricele triunghiulare. Și că sistemele nu sunt trimise la un algoritm pentru benzi.
import { expect, it } from 'vitest'
import { are, oricare } from '../src/natura'
import { algoritmiiTipului, randOperatie } from '../src/tipuri'
import { OPERATII, type Matrice, type OperatieTip } from '../src/tipuri/_forma'
import tip from '../src/tipuri/diagonala'
import { generator, ori } from './ajutor'

it.each([
  ['ro', {
    transpusa: 'se păstrează',
    suma: 'se păstrează',
    produs: 'se păstrează',
    inversa: 'se păstrează | când se poate face: D nesingulară',
    G: 'se păstrează | când se poate face: D cu submatricele lider nesingulare',
    GPP: 'se păstrează | pentru D nesingulară',
    ldlt: `fără enunț | ${tip.faraAfirmatie.ldlt!.ro}`,
    cholesky: 'se păstrează | când se poate face: D simetrică și pozitiv definită',
    qr: 'se păstrează | pentru D nesingulară',
    pasQR: 'se păstrează | pentru D nesingulară',
  }],
  ['en', {
    transpusa: 'is kept',
    suma: 'is kept',
    produs: 'is kept',
    inversa: 'is kept | when it can be done: D nonsingular',
    G: 'is kept | when it can be done: D with nonsingular leading submatrices',
    GPP: 'is kept | for D nonsingular',
    ldlt: `no statement | ${tip.faraAfirmatie.ldlt!.en}`,
    cholesky: 'is kept | when it can be done: D symmetric and positive definite',
    qr: 'is kept | for D nonsingular',
    pasQR: 'is kept | for D nonsingular',
  }],
] as const)('se păstrează tipul? rândurile celor zece operații, %s', (l, randuri) => {
  const rand = (o: OperatieTip) => {
    const r = randOperatie(tip, o)
    return [r.raspuns, ...r.conditii, r.nota].flatMap((x) => x?.[l] ?? []).join(' | ')
  }
  expect(Object.fromEntries((Object.keys(OPERATII) as OperatieTip[]).map((o) => [o, rand(o)]))).toEqual(randuri)
})

it('exemplul cu DM spune în cuvinte și produsul MD', () => {
  const { A, B, text } = tip.afirmatii.find((a) => a.cu)!.exemplu!
  for (const l of ['ro', 'en'] as const) expect(text![l]).toContain(`MD = [${ori(B!, A).map((r) => r.join(' ')).join('; ')}]`)
})

it('o matrice este diagonală exact când este și inferior, și superior triunghiulară', () => {
  const rnd = generator(7)
  for (const id of ['patrata', 'inferior', 'superior', 'diagonala', 'tridiagonala'])
    for (let k = 0; k < 40; k++) {
      const A = oricare(id, [1 + (k % 5), 1 + (k % 5)], rnd) as Matrice
      expect(are('diagonala', A)).toBe(are('inferior', A) && are('superior', A))
    }
})

it('un sistem se rezolvă ecuație cu ecuație: nici textele, nici lista algoritmilor nu trimit la eliminarea pentru benzi', () => {
  expect(JSON.stringify(tip)).not.toMatch(/\bG(?:PP)?b\b/)
  for (const id of ['Gb', 'GPPb']) expect(algoritmiiTipului(tip).map((a) => a.id)).not.toContain(id)
})

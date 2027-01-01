// La capetele intrarilor (o matrice 1 × 1, o singura coloana in B) textul unui invariant spune acelasi lucru ca
// formula lui: rularea este la capat, iar o coloana este la singular.
import { describe, expect, it } from 'vitest'
import { algoritm } from '../src/biblioteca'
import { invariant } from '../src/invarianti'
import { urma, type Intrari } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'

function laSfarsit(id: string, intrari: Intrari) {
  const alg = algoritm(id)!
  const program = parseaza(alg.sursa)
  const rez = urma(program, intrari)
  expect(rez.final).toBe('gata')
  const { tex, text } = invariant(alg, program, rez, intrari, rez.pasi.length - 1)!
  return { tex, ro: text.ro, en: text.en }
}

describe('textul invariantului la capetele intrărilor', () => {
  it('LDLT pe o matrice 1 × 1 nu are niciun pas de făcut, deci D = A și A = LDLᵀ', () => {
    const un = laSfarsit('LDLT', { A: [[7]] })
    expect(un.tex).toBe('D = A')
    expect([un.ro, un.en]).toEqual([expect.stringMatching(/^Toți pașii s-au încheiat: .* A = LDLᵀ\./), expect.stringMatching(/^All steps are complete: .* A = LDLᵀ\./)])
  })

  it('SM_LU cu o singură coloană în B vorbește despre ea la singular', () => {
    const A = [[1, 2], [3, 4]]
    expect(laSfarsit('SM_LU', { A, B: [[5], [6]] })).toEqual({ tex: 'AX = B', ro: 'Singura coloană a lui X este gata: AX = B.', en: 'The only column of X is done: AX = B.' })
    expect(laSfarsit('SM_LU', { A, B: [[5, 1], [6, 1]] })).toEqual({ tex: 'AX = B', ro: 'Toate coloanele lui X sunt gata: AX = B.', en: 'All columns of X are done: AX = B.' })
  })
})

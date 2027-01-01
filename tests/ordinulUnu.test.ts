// Pe o matrice 1 × 1 un pas QR nu are nicio rotatie, iar algoritmul QR niciun pas: la sfarsitul rularii, textul
// invariantului nu anunta ceva ce urmeaza.
import { describe, expect, it } from 'vitest'
import { algoritm } from '../src/biblioteca'
import { invariant } from '../src/invarianti'
import { urma, type Intrari } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'

describe('invariantul unei matrice de ordinul 1', () => {
  it.each<[string, Intrari, string, string]>([
    ['IT_QRE', { H: [[7]] }, 'nu este nicio rotație de făcut', 'no rotation to make'],
    ['QRE', { A: [[7]], tol: 1e-10, maxiter: 5 }, 'nu este niciun pas QR de făcut', 'no QR step to make'],
  ])('%s spune că nu este nimic de făcut, nu că nu s-a făcut încă', (id, intrari, ro, en) => {
    const alg = algoritm(id)!
    const program = parseaza(alg.sursa)
    const rez = urma(program, intrari)
    expect(rez.final).toBe('gata')
    const { text } = invariant(alg, program, rez, intrari, rez.pasi.length - 1)!
    expect([text.ro, text.en]).toEqual([expect.stringContaining(ro), expect.stringContaining(en)])
    expect(`${text.ro} ${text.en}`).not.toMatch(/încă|\byet\b/)
  })
})

// Verificarea algoritmilor cu pivotare pe rulări alese: un algoritm greșit se vede, iar unul corect nu este acuzat.
import { describe, expect, it } from 'vitest'
import { algoritm } from '../src/biblioteca'
import { urma, type Intrari } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { PRAG, verifica } from '../src/motor/verificare'
import { aleatoare, generator, ori } from './ajutor'

const randuri = (id: string, v: Intrari, { cifre, schimba = (s) => s }: { cifre?: number; schimba?: (s: string) => string } = {}) => {
  const a = algoritm(id)!
  const rez = urma(parseaza(schimba(a.sursa)), v, { cifre })
  return { final: rez.final, rez, trec: verifica(a, v, rez.stare, rez.scalari, cifre).map((r) => r.valoare <= (r.prag ?? PRAG)) }
}

describe('verificarea lui GPC', () => {
  it('un pivot care nu este cel mai mare din blocul lui se vede și când este cel mai mare din coloana și din linia lui', () => {
    const A = [[2, 1, 1], [1, 5, 0], [1, 0, 9]]
    expect(randuri('GPC', { A }).trec).toEqual([true, true])
    // căutarea nu mai schimbă alegerea: pivoții rămân 2 și 4.5, iar blocurile lor au 9 și 8.44
    const fara = randuri('GPC', { A }, { schimba: (s) => s.replace('|a_ij| > |a_{i_k, j_k}|', '|a_ij| > 1000 |a_{i_k, j_k}|') })
    expect([fara.rez.stare.p.d, fara.rez.stare.q.d, fara.trec]).toEqual([[1, 2], [1, 2], [true, false]])
  })

  it('o rulare corectă cu puține cifre trece și când blocul rămas este cât rotunjirile', () => {
    const rnd = generator(21)
    let terminate = 0
    for (let t = 0; t < 40; t++) {
      // rangul 2, plus elemente de ordinul 10⁻³
      const zgomot = aleatoare(4, 4, rnd)
      const A = ori(aleatoare(4, 2, rnd), aleatoare(2, 4, rnd)).map((l, i) => l.map((x, j) => x + 1e-3 * zgomot[i][j]))
      const r = randuri('GPC', { A }, { cifre: 3 })
      if (r.final !== 'gata') continue
      terminate++
      expect(r.trec, JSON.stringify(A)).toEqual([true, true])
    }
    expect(terminate).toBeGreaterThan(30)
  })
})

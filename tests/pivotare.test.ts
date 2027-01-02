// Verificarea algoritmilor cu pivotare pe rulări alese: un algoritm greșit se vede, iar unul corect nu este acuzat.
import { describe, expect, it } from 'vitest'
import { BIBLIOTECA, algoritm } from '../src/biblioteca'
import { inventar } from '../src/motor/emitator'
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
    // căutarea nu mai schimbă alegerea: pivoții rămân 2 și 4.5, iar blocurile lor au 9 și 8.5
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

it('un algoritm scrie o relație cu unul pe care îl apelează doar ca altă metodă pentru aceeași problemă: apelul se citește din pseudocod, comparația nu', () => {
  const scrise = BIBLIOTECA.flatMap((a) => {
    const { apeluri } = inventar(parseaza(a.sursa))
    return a.fisa!.legaturi.filter((l) => apeluri.has(l.cu) && !(l.fel === 'metoda' && algoritm(l.cu)!.fisa!.problema === a.fisa!.problema)).map((l) => `${a.id}: ${l.cu}`)
  })
  expect(scrise).toEqual([])
})

describe('verificarea lui DET_GPP', () => {
  const diag = (d: number[]) => d.map((x, i) => d.map((_, j) => (i === j ? x : 0)))

  it('un determinant corect trece și când pivoții sunt foarte mari și foarte mici, în orice ordine; unul greșit cu 10⁻⁶ din el nu', () => {
    // la cel mai mare număr reprezentabil, log2 iese rotunjit 1024, iar 2^1024 depășește
    for (const d of [[1e100, 1e200, 1e-250, 1e-250], [1e-100, 1e-150, 1e200, 1e200], [1e-250, 1e-50, 1e250, 1e250], [Number.MAX_VALUE, 1]]) {
      const A = diag(d)
      const { rez, trec } = randuri('DET_GPP', { A })
      expect([rez.final, trec], d.join(', ')).toEqual(['gata', [true, true]])
      const gresit = verifica(algoritm('DET_GPP')!, { A }, rez.stare, { ...rez.scalari, det: rez.scalari.det * (1 - 1e-6) })
      expect(gresit.map((r) => r.valoare > PRAG), d.join(', ')).toEqual([true, true])
    }
  })

  it('un determinant nenul care iese 0, reprezentabil (10⁻²⁰⁰) sau nu (10⁻⁴⁰⁰), se vede', () => {
    for (const d of [[1e-200, 1e-200, 1e200], [1e-200, 1e-200]]) {
      const A = diag(d)
      const { rez } = randuri('DET_GPP', { A })
      expect([rez.final, rez.scalari.det]).toEqual(['gata', 0])
      expect(verifica(algoritm('DET_GPP')!, { A }, rez.stare, rez.scalari).map((r) => r.valoare), d.join(', ')).toEqual([1, 1])
    }
  })
})

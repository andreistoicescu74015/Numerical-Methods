// Ce spune pagina tridiagonală și se poate număra pe algoritmii bibliotecii: costurile, față de flopii rulării lor. Și
// condițiile ei pe o matrice pe care dubla precizie nu o poate judeca.
import { describe, expect, it } from 'vitest'
import { algoritm } from '../src/biblioteca'
import { auIpotezele } from '../src/tipuri/_operatii'
import tip from '../src/tipuri/tridiagonala'
import { ruleaza } from './ajutor'

type M = number[][]
const T = (n: number): M => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 4 : Math.abs(i - j) === 1 ? 1 : 0)))
// numărătoarea unui număr de pe pagină, la un n dat
const numara = (cheie: string, n: number): number => {
  const f = [...tip.afirmatii, ...tip.fapte].find((s) => s.numere?.[cheie])
  if (!f) throw new Error(`pagina nu spune "${cheie}"`)
  return f.numere![cheie](n)
}

describe('costurile de pe pagina tridiagonală', () => {
  it.each([2, 3, 5, 9])('n = %i: factorizarea și substituția înapoi, numărate pe Gb, GPPb și UTRISb', (n) => {
    const inapoi = (q: number) => ruleaza('UTRISb', { U: T(n).map((l, i) => l.map((x, j) => (i > j ? 0 : x))), b: Array(n).fill(1), q }).flopi
    const [gb, gppb] = ['Gb', 'GPPb'].map((id) => ruleaza(id, { A: T(n), r: 1, q: 1 }).flopi)
    expect([gb, inapoi(1), gppb, inapoi(Math.min(2, n - 1))]).toEqual(['3n − 3', '3n − 2', '5n − 7', '5n − 6'].map((x) => numara(x, n)))
    // Ly = b, cu L cu 1 pe diagonală și un multiplicator pe coloană, nu are algoritm în bibliotecă: 2 flopi pe linie
    expect([gb + 2 * (n - 1) + inapoi(1), gppb + 2 * (n - 1) + inapoi(Math.min(2, n - 1))]).toEqual(['8n − 7', '12n − 15'].map((x) => numara(x, n)))
  })

  it('n = 1000: eliminarea unei matrice pline, după formula lui S_GPP', () => {
    expect(numara('670000000', 1000) / algoritm('S_GPP')!.estimare({ forme: { A: [1000, 1000], b: [1000, 1] }, scalari: {}, iteratii: 0 })).toBeCloseTo(1, 2)
  })

  it('Cholesky pe o tridiagonală: flopii factorizării sunt cei ai eliminării, plus n radicali', () => {
    // CHOL trece și prin zerouri, deci se numără pasul: la k, un pătrat și o scădere, apoi o împărțire
    const pas = (n: number) => 3 * (n - 1)
    for (const n of [2, 5]) expect(pas(n)).toBe(numara('3n − 3', n))
  })
})

it('eliminarea se oprește când T[k] este singulară, nu și când este doar foarte aproape de una singulară', () => {
  const oprire = tip.afirmatii.find((a) => a.nuMerge)!
  const cu = (t11: number) => auIpotezele('tridiagonala', oprire, [[t11, 1, 0], [1, 0, 1], [0, 1, 1]])
  expect([cu(0), cu(1e-10), cu(1)]).toEqual([true, false, false])
})

// Algoritmii care scriu inversa peste matrice (LINV, UINV, INV_GPP): ce nu vad testele care merg pe orice fisa.
import { describe, expect, it } from 'vitest'
import { algoritm } from '../src/biblioteca'
import { moment } from '../src/moment'
import { urma, type Intrari } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { linii, type Matrice } from '../src/motor/valori'

const ruleaza = (id: string, intrari: Intrari, sursa = algoritm(id)!.sursa) => {
  const program = parseaza(sursa)
  const rez = urma(program, intrari)
  return { program, rez }
}

describe('inversele scrise peste matrice', () => {
  it('INV_GPP: matricele etapelor sunt M_k, din multiplicatorii salvați în g, și P_k, la fiecare trecere', () => {
    const fisa = algoritm('INV_GPP')!.fisa!
    const exemplu = fisa.exemple[0].valori
    const { program, rez } = ruleaza('INV_GPP', exemplu)
    const [Mk, Pk] = fisa.etape.flatMap((e) => (e.matrice ? [e.matrice] : []))
    expect([Mk.nume, Pk.nume]).toEqual(['M_k', 'P_k'])
    const la = (linie: number, k: number) => {
      const m = moment(fisa, program, rez, exemplu, rez.pasi.findIndex((p) => p.linie === linie && p.scalari.k === k))
      return [Mk, Pk].map((v) => { const g = v.calcul(m) as Matrice | null; return g && linii(g) })
    }
    // multiplicatorii sunt μ_32 = 0.75, μ_21 = 0.25 si μ_31 = 0, iar p = (3, 3)
    expect(la(14, 2)).toEqual([[[1, 0, 0], [0, 1, 0], [0, -0.75, 1]], [[1, 0, 0], [0, 0, 1], [0, 1, 0]]])
    expect(la(14, 1)).toEqual([[[1, 0, 0], [-0.25, 1, 0], [-0, 0, 1]], [[0, 0, 1], [0, 1, 0], [1, 0, 0]]])
    // la k = 1, dupa primul multiplicator salvat, M_1 nu se stie inca
    expect(la(7, 1)[0]).toBeNull()
  })
})

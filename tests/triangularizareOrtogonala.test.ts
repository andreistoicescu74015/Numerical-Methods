// Fisele care aduc o matrice la forma triunghiulara cu reflectori nescalati sau cu rotatii: TORT, CMMP, ORTHT_H, ORTHT_HROT.
import { describe, expect, it } from 'vitest'
import { algoritm } from '../src/biblioteca'
import type { Fisa, Moment } from '../src/biblioteca/fisa'
import { moment } from '../src/moment'
import { urma, type Intrari } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { linii, type Matrice } from '../src/motor/valori'
import { abatere, ori, transpusa, unitate, type M } from './ajutor'

const FISE = ['TORT', 'CMMP', 'ORTHT_H', 'ORTHT_HROT'].map((id) => algoritm(id)!.fisa!)

// momentele unei rulari, pas cu pas, cu linia fiecaruia
function momente(f: Fisa, valori: Intrari): { linie: number; m: Moment }[] {
  const program = parseaza(f.sursa)
  const rez = urma(program, valori)
  return rez.pasi.map(({ linie }, k) => ({ linie, m: moment(f, program, rez, valori, k) }))
}
const tabloul = (v: ReturnType<NonNullable<Fisa['vederi']>[number]['calcul']>): M | null => v && linii(('tablou' in v ? v.tablou : v) as Matrice)
const neortogonala = (Q: M): number => abatere(ori(transpusa(Q), Q), unitate(Q[0].length))

describe('triangularizarea ortogonală', () => {
  it.each(FISE.map((f) => [f.id, f] as const))('%s: Q și matricea pasului, cât timp se arată, sunt ortogonale la fiecare pas al fiecărui exemplu', (_, f) => {
    const ortogonale = new Set<string>()
    for (const e of f.exemple)
      momente(f, e.valori).forEach(({ linie, m }, k) => {
        for (const v of [f.vederi!.find((x) => x.nume === 'Q')!, ...f.etape.flatMap((s) => (s.matrice && s.linii[0] <= linie && linie <= s.linii[1] ? [s.matrice] : []))]) {
          const Q = tabloul(v.calcul(m))
          if (!Q) continue
          ortogonale.add(v.nume)
          expect(neortogonala(Q), `${e.id}, pasul ${k + 1}, linia ${linie}: ${v.nume}`).toBeLessThan(1e-12)
        }
      })
    expect(ortogonale.size).toBe(2)
  })

  it('CMMP: Q arătată este deja întreagă când k pornește din nou de la 1, deci textul ei nu numește pasul k și nu amână A = QR', () => {
    const f = algoritm('CMMP')!.fisa!
    const [Q] = f.vederi!
    for (const e of f.exemple.filter((x) => x.final !== 'eroare')) {
      const aratate = momente(f, e.valori).flatMap(({ m }) => (Q.calcul(m) ? [{ Q: tabloul(Q.calcul(m))!, R: linii(m.stare.R as Matrice) }] : []))
      expect(aratate.length, e.id).toBeGreaterThan(3)
      for (const x of aratate) expect(abatere(ori(x.Q, x.R), e.valori.A as M), e.id).toBeLessThan(1e-13)
    }
    expect(`${Q.text.ro} ${Q.text.en}`).not.toMatch(/U_k|la final|at the end/)
  })
})

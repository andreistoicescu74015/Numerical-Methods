// Fisele care aduc o matrice la forma triunghiulara cu reflectori nescalati sau cu rotatii: TORT, CMMP, ORTHT_H, ORTHT_HROT.
import { describe, expect, it } from 'vitest'
import { algoritm } from '../src/biblioteca'
import type { Fisa, Moment } from '../src/biblioteca/fisa'
import { granite, moment } from '../src/moment'
import { urma, type Intrari } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { linii, type Matrice } from '../src/motor/valori'
import { verifica } from '../src/motor/verificare'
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

  it('componentele vectorilor Householder din U sunt valori păstrate la toate trei, deci au aceeași culoare, cea din legendă', () => {
    for (const id of ['TORT', 'CMMP', 'ORTHT_H']) {
      const f = algoritm(id)!.fisa!
      const { m } = momente(f, f.exemple[0].valori).at(-1)!
      const nenule = linii(m.stare.U as Matrice).flatMap((l, i) => l.flatMap((x, j) => (x === 0 ? [] : [`${i + 1}:${j + 1}`])))
      expect(nenule.length, id).toBeGreaterThan(0)
      expect([...m.pastrate('U')].filter((c) => nenule.includes(c)).sort(), id).toEqual(nenule)
    }
  })

  it('un pas sărit sau lipsă se vede, deși cu U_k = I produsul QR rămâne A: verificarea cere zerouri sub diagonala lui R, iar invariantul, în coloanele terminate', () => {
    const A = [[2, 3], [-1, 1], [2, -1]]
    const H = [[3, 0, 3], [4, 5, 4], [0, 4, 5], [0, 0, 4]]
    // pseudocodul stricat, intrarile si daca enuntul invariantului este fals: cand lipseste ultimul pas, el este adevarat
    // pentru pasii facuti
    const cazuri: [string, [string, string][], Intrari, boolean][] = [
      ['TORT', [['pentru k = 1 : p', 'pentru k = 1 : p-1']], { A }, false],
      ['TORT', [['σ ← sgn(a_kk) √', 'σ ← 0 · √']], { A }, true],
      // sgn(0) = 0
      ['TORT', [['    dacă σ = 0 atunci', '    dacă a_kk = 0 atunci σ ← 0\n    dacă σ = 0 atunci']], { A: [[0], [3], [4]] }, true],
      ['ORTHT_HROT', [['h_kk / ρ', '1'], ['h_{k+1,k} / ρ', '0'], ['r_kk = ρ', 'r_kk = h_kk'], ['h_{k+1,k} ← 0', 'h_{k+1,k} ← h_{k+1,k}']], { H }, true],
    ]
    for (const [id, schimbari, valori, fals] of cazuri) {
      const f = algoritm(id)!.fisa!
      const masoara = (sursa: string) => {
        const program = parseaza(sursa)
        const rez = urma(program, valori)
        expect(rez.final, sursa).toBe('gata')
        return {
          reziduu: Math.max(...verifica(algoritm(id)!, valori, rez.stare, rez.scalari).map((v) => v.valoare)),
          invariant: Math.max(...granite(program, rez, f.bucla).map((g) => f.invariant!.abatere(moment(f, program, rez, valori, g.pas)))),
        }
      }
      const stricata = schimbari.reduce((s, [bun, rau]) => {
        expect(s.split(bun), bun).toHaveLength(2)
        return s.replace(bun, rau)
      }, f.sursa)
      const [bine, rau] = [masoara(f.sursa), masoara(stricata)]
      expect([bine.reziduu < 1e-14, bine.invariant < 1e-14], id).toEqual([true, true])
      expect([rau.reziduu > 0.1, rau.invariant > 0.1], stricata).toEqual([true, fals])
    }
  })
})

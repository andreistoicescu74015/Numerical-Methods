// Fisele care aduc o matrice la forma triunghiulara cu reflectori nescalati sau cu rotatii: TORT, CMMP, ORTHT_H, ORTHT_HROT.
import { describe, expect, it } from 'vitest'
import { algoritm } from '../src/biblioteca'
import type { Fisa, Moment } from '../src/biblioteca/fisa'
import { granite, moment } from '../src/moment'
import { urma, type Intrari } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { linii, type Matrice } from '../src/motor/valori'
import { verifica } from '../src/motor/verificare'
import { abatere, aleatoare, generator, ori, ruleaza, transpusa, unitate, vector, type M } from './ajutor'

const FISE = ['TORT', 'CMMP', 'ORTHT_H', 'ORTHT_HROT'].map((id) => algoritm(id)!.fisa!)

// momentele unei rulari, pas cu pas, cu linia fiecaruia; valorile pastrate sunt cele numite in fisa, ca pe pagina
function momente(f: Fisa, valori: Intrari): { linie: number; m: Moment }[] {
  const program = parseaza(f.sursa)
  const rez = urma(program, valori, { pastrate: f.pastrate })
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

  it('R arătată la sfârșit este cea verificată, și când sub diagonală au rămas elemente nenule', () => {
    const cuResturi = ['TORT', 'ORTHT_H', 'ORTHT_HROT'].flatMap((id) => {
      const f = algoritm(id)!.fisa!
      const [{ nume }] = f.intrari
      return f.exemple.filter((e) => e.final !== 'eroare').flatMap((e) => {
        const { m } = momente(f, e.valori).at(-1)!
        const R = linii(m.stare[nume] as Matrice)
        expect(tabloul(f.vederi!.find((v) => v.nume === 'R')!.calcul(m)), `${id} ${e.id}`).toEqual(R)
        return R.some((l, i) => l.some((x, j) => j < i && x !== 0)) ? [`${id} ${e.id}`] : []
      })
    })
    expect(cuResturi).toEqual(['TORT foarte-mici', 'ORTHT_H plina', 'ORTHT_HROT plina'])
  })

  it('R arată 0 sub diagonala unei coloane neterminate, și cât timp tabloul are acolo elementele de anulat', () => {
    for (const id of ['TORT', 'ORTHT_H', 'ORTHT_HROT']) {
      const f = algoritm(id)!.fisa!
      const vedere = f.vederi!.find((v) => v.nume === 'R')!
      let deAnulat = 0
      momente(f, f.exemple[0].valori).forEach(({ m }, k) => {
        const tablou = linii(m.stare[f.intrari[0].nume] as Matrice)
        tabloul(vedere.calcul(m))!.forEach((l, i) =>
          l.forEach((x, j) => {
            if (i <= j || j < m.completi) return
            expect(x, `${id}, pasul ${k + 1}: r_${i + 1}${j + 1}`).toBe(0)
            if (tablou[i][j] !== 0) deAnulat++
          }),
        )
      })
      expect(deAnulat, id).toBeGreaterThan(0)
    }
  })

  it('Q arătată cuprinde matricea pasului k de la linia care îi termină scalarii, β_k sau s_k, și nu se schimbă la alta', () => {
    for (const [id, linia] of [['TORT', 10], ['ORTHT_H', 6], ['ORTHT_HROT', 5]] as const) {
      const f = algoritm(id)!.fisa!
      const trepte = momente(f, f.exemple[0].valori).map(({ linie, m }) => ({ linie, Q: tabloul(f.vederi!.find((v) => v.nume === 'Q')!.calcul(m)) }))
      const schimbari = trepte.filter(({ Q }, k) => k > 0 && Q && trepte[k - 1].Q && abatere(Q, trepte[k - 1].Q!) > 0)
      const pasi = trepte.filter(({ linie }) => linie === linia)
      expect(pasi.length, id).toBeGreaterThan(1)
      expect(schimbari, id).toEqual(pasi)
    }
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

  it('flopii din "ce se câștigă" sunt cei numărați, iar textele spun de unde vin', () => {
    const rnd = generator(2027)
    // flopii liniilor date ale pseudocodului, adunati peste toti pasii
    const peLinii = (id: string, intrari: Intrari, ...care: number[]) => {
      const { pasi } = ruleaza(id, intrari)
      return pasi.reduce((s, p, k) => s + (!care.length || care.includes(p.linie) ? p.flopi - (pasi[k - 1]?.flopi ?? 0) : 0), 0)
    }
    for (const [m, n] of [[2, 1], [3, 2], [7, 4], [9, 8]]) {
      const [A, b] = [aleatoare(m, n, rnd), vector(m, rnd)]
      const impartiri = m * n - (n * (n - 1)) / 2
      expect(peLinii('QR', { A }, 8), 'împărțirile la σ').toBe(impartiri)
      // produsul σ u_kk sta langa o adunare pe care o are si QR, 1 + a_kk
      expect(peLinii('TORT', { A }, 7, 10) - peLinii('QR', { A }, 9), 'produsele σ u_kk').toBe(n)
      expect(peLinii('QR', { A }) - peLinii('TORT', { A })).toBe(impartiri - n)
      expect(impartiri - n).toBe(m * n - n ** 2 / 2 - n / 2)
      expect(peLinii('SQR', { A, b }) - peLinii('CMMP', { A, b })).toBe(m * n - n ** 2 / 2 + 2 * m - (5 * n) / 2 - 1)
      const H = algoritm('ORTHT_H')!.fisa!.teste.cost!.intrari(n, rnd).H as M
      const qr = peLinii('QR', { A: H })
      expect(qr).toBeCloseTo((4 * n ** 3) / 3 + (7 * n ** 2) / 2 + (13 * n) / 6, 9)
      if (n === 8) expect([qr, peLinii('ORTHT_H', { H }), peLinii('ORTHT_HROT', { H })]).toEqual([924, 272, 208])
    }
    const castig = (id: string) => algoritm(id)!.fisa!.legaturi[0].castig!
    for (const l of ['ro', 'en'] as const) {
      expect(castig('ORTHT_H')[l]).toContain('4n³/3 + 7n²/2')
      expect(castig('TORT')[l]).toContain('m − k + 1')
      expect(castig('TORT')[l]).toContain('σ u_kk')
    }
  })

  it('ORTHT_H și ORTHT_HROT: la fiecare mărime pe care o numește "precizie", rularea se termină cum spune textul', () => {
    // linia la care se opreste rularea: a lui σ sau ρ, apoi a primei impartiri la β_k sau la ρ
    for (const [id, norma, impartirea] of [['ORTHT_H', 3, 10], ['ORTHT_HROT', 3, 4]] as const) {
      const f = algoritm(id)!.fisa!
      for (const l of ['ro', 'en'] as const) expect(f.precizie![l].match(/10[⁻⁰¹²³⁴-⁹]+/g), id).toEqual(['10²⁰⁰', '10⁻¹⁷⁰', '10⁻¹⁶¹'])
      const la = (c: number) => {
        const H = [[1, 1], [2, 3], [0, 1]].map((r) => r.map((x) => x * c))
        const rez = urma(parseaza(f.sursa), { H })
        return { H, rez, opritaLa: rez.final === 'eroare' ? rez.pasi.at(-1)!.linie : null }
      }
      expect([la(1e200).opritaLa, la(1e-170).opritaLa], id).toEqual([norma, impartirea])
      const { H, rez } = la(1e-161)
      expect(rez.final, id).toBe('gata')
      const [{ valoare }] = verifica(algoritm(id)!, { H }, rez.stare, rez.scalari)
      expect([valoare > 1e-4, valoare < 1e-1], `${id}: ${valoare}`).toEqual([true, true])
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
      ['ORTHT_H', [['pentru k = 1 : n', 'pentru k = 1 : n-1']], { H }, false],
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

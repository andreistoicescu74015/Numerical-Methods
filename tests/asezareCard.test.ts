// Așezarea cardului de pași: formele rândurilor, înălțimea comună și formulele scrise pentru el.
import katex from 'katex'
import { beforeEach, describe, expect, it } from 'vitest'
import { aseaza, aseazaPlan, celulaExemplu, formulaEtapei, inaltimeIteratii, latimeTex, MAXIM, MINIM, scrieValori, texRand, type Cuvinte } from '../src/asezareCard'
import { BIBLIOTECA, algoritm } from '../src/biblioteca'
import { cardIteratie, carduri } from '../src/bloc'
import { urma, type Intrari } from '../src/motor/interpretor'
import { setLimba } from '../src/motor/mesaje'
import { parseaza } from '../src/motor/parser'
import { opriri } from '../src/niveluri'
import { notiune } from '../src/notiuni'

const CUVINTE: Record<'ro' | 'en', Cuvinte> = {
  ro: { inainte: 'înainte', dupa: 'după', gol: 'nimic de adunat' },
  en: { inainte: 'before', dupa: 'after', gol: 'nothing to add' },
}
const RO = CUVINTE.ro
const scrie = (x: number) => String(Number(x.toPrecision(4)))
const CINCI = [[1, 2, 0, 0, 0], [3, 1, 1, 0, 0], [0, 4, 1, 2, 0], [0, 0, 1, 3, 1], [0, 0, 0, 2, 1]]

function rulare(id: string, intrari: Intrari = algoritm(id)!.fisa!.exemple[0].valori, cifre?: number) {
  const { sursa, etape, bucla } = algoritm(id)!.fisa!
  const program = parseaza(sursa)
  const rez = urma(program, intrari, { culori: true, cifre })
  const { tact: tacte, iteratie } = opriri(program, rez, etape)
  const date = { program, intrari, rez, etape, tacte, cifre, bucla }
  return { ...date, iteratie, carduri: carduri(date) }
}

beforeEach(() => setLimba('ro'))

describe('așezarea', () => {
  it('GPP pe exemplul lui are 184 px la ambele lățimi, iar tactul 4 își arată matricele', () => {
    const { carduri: c } = rulare('GPP')
    for (const latime of [528, 608]) {
      const a = aseaza(c, { latime, cuvinte: RO })
      expect(a.inaltime).toBe(184)
      expect(a.randuri[4]).toEqual([{ forma: 'numere', element: null }])
    }
  })

  it('un bloc care nu încape se scrie pe nume, cu un element calculat', () => {
    const { carduri: c } = rulare('GPP', { A: CINCI })
    const a = aseaza(c, { latime: 608, cuvinte: RO })
    expect(a.randuri[4]).toEqual([{ forma: 'nume', element: 'intreg' }])
    expect(celulaExemplu(c[4], a.randuri[4])).toEqual({ nume: 'A', i: 2, j: 2 })
    // în cardul îngust nu încape lângă numele lui, deci pierde forma cu litere; mai îngust încă, lipsește
    expect(aseaza(c, { latime: 440, cuvinte: RO }).randuri[4]).toEqual([{ forma: 'nume', element: 'numere' }])
    expect(aseaza(c, { latime: 320, cuvinte: RO }).randuri[4]).toEqual([{ forma: 'nume', element: null }])
    // ultimul bloc 2 x 2 are din nou numere
    expect(a.randuri[12]).toEqual([{ forma: 'numere', element: null }])
    expect(celulaExemplu(c[12], a.randuri[12])).toBeNull()
  })

  it('rândul principal își păstrează numerele, celelalte se scurtează', () => {
    // r ← A x - b; e ← ‖r‖ / ‖b‖; k ← k + 1
    const { carduri: c } = rulare('JACOBI')
    expect(aseaza(c, { latime: 608, cuvinte: RO }).randuri[4].map((r) => r.forma)).toEqual(['numere', 'rezultat', 'intreg'])
    expect(aseaza(c, { latime: 528, cuvinte: RO }).randuri[1].map((r) => r.forma)).toEqual(['numere', 'rezultat', 'intreg'])
  })

  it('un tablou cu fracții este mai înalt, deci trece mai devreme la nume', () => {
    const { carduri: c } = rulare('QR')
    const rar = (tex: string) => tex.replaceAll(' \\\\ ', ' \\\\[0.4em] ')
    const cuFractii = c.map((x) => ({
      ...x,
      randuri: x.randuri.map((r) => ({ ...r, parti: r.parti && { ...r.parti, numere: r.parti.numere.map((b) => ({ ...b, tex: rar(b.tex) })), rezultat: r.parti.rezultat && { ...r.parti.rezultat, tex: rar(r.parti.rezultat.tex) } } })),
    }))
    expect(aseaza(c, { latime: 608, cuvinte: RO }).randuri[3][1].forma).toBe('numere')
    expect(aseaza(cuFractii, { latime: 608, cuvinte: RO }).randuri[3][1].forma).toBe('nume')
    // locul numelor se ia după el, nu după un tablou cu zecimale
    expect(texRand(cuFractii[3].randuri[1], 'numere', RO)).toMatch(/^\\vphantom\{\\begin\{bmatrix\} 0 \\\\\[0\.4em\] 0 \\\\\[0\.4em\] 0 \\end/)
  })

  it('când nici formele scurte nu încap, ultimele rânduri se numără', () => {
    const { carduri: c } = rulare('QR', { A: [[2, 3, 1, 4, 1], [-1, 1, 2, 1, 3], [2, -1, 1, 2, 2], [1, 2, 5, 1, 1], [1, 1, 2, 3, 7]] })
    expect(c[3].randuri).toHaveLength(4)
    const a = aseaza(c, { latime: 380, benzi: c.map(() => 78), cuvinte: RO })
    // trei rânduri de text sub o bandă de 78 px: două operații și "și încă N"
    expect(a.randuri[3]).toHaveLength(2)
    expect(a.inaltime).toBeLessThanOrEqual(MAXIM)
  })

  it.each(BIBLIOTECA.map((a) => a.id))('%s: o singură înălțime, de cel mult 230 px, cu cel puțin un rând pe card', (id) => {
    const alg = algoritm(id)!.fisa!
    const seturi: Intrari[] = alg.exemple.map((e) => e.valori)
    for (const intrari of seturi) {
      const r = rulare(id, intrari)
      for (const latime of [358, 528, 608]) {
        const a = aseaza(r.carduri, { latime, cuvinte: RO })
        expect(a.inaltime).toBeGreaterThanOrEqual(MINIM)
        expect(a.inaltime).toBeLessThanOrEqual(MAXIM)
        a.randuri.forEach((l, k) => expect(l.length > 0).toBe(r.carduri[k].randuri.length > 0))
      }
    }
  })

  it('estimează lățimea formulelor la cel mult 15% de cea desenată', () => {
    // lățimile, în em, măsurate în Edge
    const masurate: [string, number][] = [
      ['\\htmlClass{rol-scris}{a_{33}} \\leftarrow \\htmlClass{rol-citit}{a_{33}} - \\htmlClass{rol-citit}{\\mu_{32}}\\,\\htmlClass{rol-citit}{a_{23}} = 0.995 - 0.5 \\cdot \\left(-0.5\\right) = 1.245', 21.41],
      ['A \\leftarrow M_k A', 4.46],
      ['\\mu_{ik} = a_{ik} / a_{kk}, \\quad i = k+1 : n', 12.51],
      ['\\begin{bmatrix} 2 & -0.5 \\\\ 1 & 0.995 \\end{bmatrix}', 4.83],
    ]
    for (const [tex, w] of masurate) expect(Math.abs(latimeTex(tex) / w - 1), tex).toBeLessThan(0.15)
  })

  it('planul: eticheta unei noțiuni rămâne cât timp formula încape lângă ea', () => {
    const plan = (id: string, latime: number) => aseazaPlan(algoritm(id)!.fisa!.etape.map((e) => ({ tex: e.tex, notiuni: (e.notiuni ?? []).map((n) => ({ nume: notiune(n)!.titlu.ro })) })), latime)
    expect(plan('GPP', 608)).toEqual({ randuri: Array.from({ length: 4 }, () => ({ scara: 1, notiuni: true })), inaltime: 184 })
    const ingust = plan('Gb', 528).randuri[1]
    expect(ingust.notiuni).toBe(false)
    for (const a of BIBLIOTECA) expect(plan(a.id, 528).inaltime).toBeLessThanOrEqual(MAXIM)
  })

  it('iterația: 198 px la JACOBI, 184 la GPP', () => {
    const inalt = (id: string) => {
      const r = rulare(id)
      return inaltimeIteratii(r.iteratie.filter((o) => o.fel === 'lucru').map((o) => cardIteratie(r, o)), r.etape, 608, scrie)
    }
    expect(inalt('JACOBI')).toBe(198)
    expect(inalt('GPP')).toBe(184)
    for (const a of BIBLIOTECA) expect(inalt(a.id), a.id).toBeLessThanOrEqual(MAXIM)
  })

  it('un bloc prea lat nu se scrie pe rândul iterației, iar cele dinainte doar când încap și ele', () => {
    const tablou = (n: number, inainte = false) => {
      const d = Array.from({ length: n }, (_, k) => k / 7)
      return scrieValori({ fel: 'tablou', nume: 'x', i: 1, m: n, n: 1, dupa: d, ...(inainte ? { inainte: d } : {}) }, scrie)
    }
    expect(tablou(3)).toEqual({ dupa: '[0; 0.1429; 0.2857]' })
    expect(tablou(3, true)).toEqual({ inainte: '[0; 0.1429; 0.2857]', dupa: '[0; 0.1429; 0.2857]' })
    expect(tablou(5, true)).toEqual({ dupa: '[0; 0.1429; 0.2857; 0.4286; 0.5714]' })
    expect(tablou(8)).toBeNull()
    expect(scrieValori({ fel: 'numar', tex: 'e', inainte: 1, dupa: [0.5] }, scrie)).toEqual({ inainte: '1', dupa: '0.5' })
  })
})

describe('formulele cardului', () => {
  it.each(BIBLIOTECA.map((a) => a.id))('%s: sunt LaTeX valid în toate formele, în ambele limbi', (id) => {
    const o = { throwOnError: true, trust: true, strict: false } as const
    const vazute = new Set<string>()
    const incearca = (tex: string) => {
      if (vazute.has(tex)) return
      vazute.add(tex)
      expect(() => katex.renderToString(tex, o), tex).not.toThrow()
    }
    for (const limba of ['ro', 'en'] as const) {
      setLimba(limba)
      for (const cifre of [undefined, 3])
        for (const c of rulare(id, undefined, cifre).carduri.slice(0, 40)) {
          if (c.faraRanduri) incearca(c.faraRanduri.tex)
          if (c.matrice) incearca(c.matrice.nume)
          for (const r of c.randuri) {
            for (const f of ['intreg', 'numere', 'rezultat', 'nume'] as const) incearca(texRand(r, f, CUVINTE[limba]))
            if (r.element) for (const f of ['intreg', 'numere'] as const) incearca(texRand(r.element, f, CUVINTE[limba]))
          }
        }
    }
    for (const e of algoritm(id)!.fisa!.etape) incearca(formulaEtapei(e.tex))
  })

  it('un număr negativ de lângă un tablou își ține parantezele mici', () => {
    const [r] = rulare('G', { A: [[-3, 1, 2], [1, 4, 1], [2, 1, 5]] }).carduri[1].randuri
    expect(texRand(r, 'numere', RO)).toContain('{(-3)}')
    expect(texRand(r, 'numere', RO)).not.toContain('\\left(')
  })

  it('semnul ≈ al motorului rămâne în toate formele', () => {
    const [r] = rulare('GPP').carduri[8].randuri
    const cu = { ...r, parti: { ...r.parti!, semn: '\\approx' } }
    for (const f of ['intreg', 'numere', 'rezultat'] as const) expect(texRand(cu, f, RO)).toBe(texRand(r, f, RO).replace(/ = (?!.* = )/, ' \\approx '))
  })

  it('cu t cifre, doar valoarea rotunjită este marcată ca scrisă', () => {
    const r = rulare('G', { A: [[3, 1], [1, 1]] }, 3).carduri[1].randuri[0]
    expect(texRand(r, 'intreg', RO)).toMatch(/= 0\.3333333333 \\;\\xrightarrow\{\\text\{rotunjit la 3 cifre\}\}\\; \\htmlClass\{rol-scris\}\{0\.333\}$/)
  })
})

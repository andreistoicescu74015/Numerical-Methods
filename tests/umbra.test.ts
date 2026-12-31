// Cifrele corecte ale rulării cu t cifre, față de aceeași rulare în dublă precizie. Exemplul din curs cu
// pivotul 10⁻⁴ spune ce trebuie să se vadă: rotunjirile nevinovate rămân cu toate cifrele, iar x_1 de la
// S_G nu are niciuna.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { algoritm, BIBLIOTECA } from '../src/biblioteca'
import { generator } from '../src/biblioteca/generatoare'
import { stareLa, urma, type Intrari } from '../src/motor/interpretor'
import { setLimba } from '../src/motor/mesaje'
import { parseaza } from '../src/motor/parser'
import { TEXTE_UMBRA } from '../src/texte/umbra'
import { cifreCorecte, stratCifre, umbra, type Umbra } from '../src/umbra'
import { greseliText, TIPARE } from './tipare'

// rularea cu t cifre, implicit 3, a unui algoritm (id) sau a unui pseudocod, cu umbra ei
function cuUmbra(sursa: string, intrari: Intrari, cifre = 3) {
  const program = parseaza(algoritm(sursa)?.sursa ?? sursa)
  const rez = urma(program, intrari, { cifre })
  return { rez, dublu: urma(program, intrari), u: umbra({ program, intrari, rez, cifre })! }
}
const exemplul = (id: string): Intrari => Object.fromEntries(algoritm(id)!.intrari.map((i) => [i.nume, i.exemplu]))
const cifrele = (u: Umbra, k: number, tablou: string) => [...u.la(k)!.get(tablou)!.values()].map((c) => c.cifre)
const PIVOT_MIC = { A: [[1e-4, 1], [1, 1]], b: [1, 2] }

describe('câte cifre corecte are o valoare', () => {
  it('se numără după jumătatea unității fiecărei cifre: 3.14 are trei cifre din 3.14159, iar 0.334 două din 1/3', () => {
    for (const [x, exact, cifre] of [[3.14, 3.14159, 3], [0.333, 1 / 3, 3], [0.334, 1 / 3, 2], [-10000, -9999, 3], [1, 0.9999, 3], [1, 1.9, 0], [0, 1.0001, 0], [0.1, 0.0292, 0], [-2, 2, 0], [1.01, 1, 2], [0.999, 1, 3]])
      expect(cifreCorecte(x, exact, 3, 1), `${x} față de ${exact}`).toBe(cifre)
  })

  it('o singură rotunjire la t cifre le păstrează pe toate t, iar o abatere cu o unitate la ultima pierde cel mult una', () => {
    const rnd = generator(5)
    const numere = Array.from({ length: 2000 }, () => (rnd() < 0.5 ? -1 : 1) * 10 ** (12 * rnd() - 6))
    // jumătăți: 10.25 se rotunjește la 10.3, iar scăderea în dublă precizie dă puțin peste 0.05
    for (const y of [...numere, 10.25, 1.125, 0.0625, 9.995, 1000, 0.001])
      for (const t of [2, 3, 4, 5, 6, 8]) {
        const x = Number(y.toPrecision(t))
        expect(cifreCorecte(x, y, t, 1), `${y} cu ${t} cifre`).toBe(t)
        const unitate = 10 ** (Math.floor(Math.log10(Math.abs(x))) + 1 - t)
        for (const alt of [x - unitate, x + unitate]) expect(cifreCorecte(alt, y, t, 1), `${alt} față de ${y}, cu ${t} cifre`).toBeGreaterThanOrEqual(t - 1)
      }
  })

  it('un 1 ieșit 0.9999999999999998 în dublă precizie se judecă tot ca 1', () => {
    for (const x of [1.01, 0.999, 1.1, 0]) expect(cifreCorecte(x, 1 - 2 ** -52, 3, 1), `${x}`).toBe(cifreCorecte(x, 1, 3, 1))
  })

  it('față de 0, abaterea se judecă după cel mai mare element al intrărilor', () => {
    expect(cifreCorecte(0, 0, 3, 1)).toBe(3)
    expect(cifreCorecte(0.02, 0, 3, 1)).toBe(2)
    expect(cifreCorecte(0.02, 0, 3, 100)).toBe(3)
    expect(cifreCorecte(2, 0, 3, 1)).toBe(0)
  })
})

describe('umbra unei rulări cu t cifre', () => {
  it('fără pivotare, exemplul cu pivotul 10⁻⁴ pierde toate cifrele lui x_1 la pasul 16, linia 14; cu pivotare, nimic', () => {
    const g = cuUmbra('S_G', PIVOT_MIC)
    const final = g.rez.pasi.length - 1
    expect([cifrele(g.u, final, 'A'), cifrele(g.u, final, 'b'), cifrele(g.u, final, 'x')]).toEqual([[3, 3, 3, 3], [3, 3], [0, 3]])
    expect(g.u.la(final)!.get('x')!.get('1:1')!.exact).toBeCloseTo(1.0001, 7)
    expect(g.u.salt).toBe(15)
    expect(g.rez.pasi[15].linie).toBe(14)
    // până la salt, cea mai mare eroare este cea a unei rotunjiri
    for (const { pas, eroare } of g.u.curba) expect(eroare, `pasul ${pas + 1}`)[pas < 15 ? 'toBeLessThan' : 'toBeGreaterThan'](pas < 15 ? 0.005 : 0.9)

    const gpp = cuUmbra('S_GPP', PIVOT_MIC)
    for (const [nume, celule] of gpp.u.la(gpp.rez.pasi.length - 1)!) for (const [c, x] of celule) expect(x.cifre, `${nume}(${c})`).toBe(3)
    expect(gpp.u.salt).toBeNull()
  })

  it('în dublă precizie nu este ce compara', () => {
    const program = parseaza(algoritm('S_G')!.sursa)
    expect(umbra({ program, intrari: PIVOT_MIC, rez: urma(program, PIVOT_MIC), cifre: 0 })).toBeNull()
  })

  it('înaintea primului pas arată intrările, nu ce scrie pasul 1', () => {
    const y = [1 / 3, 2]
    const { u, rez } = cuUmbra('MP', { ...exemplul('MP'), A: [[2, 1], [1, 3]], y })
    expect(rez.pasi[0].scrieri.length + Object.keys(rez.pasi[0].noi ?? {}).length).toBeGreaterThan(0)
    expect([...u.la(-1)!.get('y')!.values()]).toEqual(y.map((exact) => ({ cifre: 3, exact })))
    expect(u.la(0)!.get('y')!.get('1:1')!.exact).toBeCloseTo(1 / 3 / Math.hypot(1 / 3, 2))
  })

  it('un zero ratat de rotunjirile rulării cu 16 cifre rămâne un zero', () => {
    // 0.1 + 0.2 - 0.3 este 0 cu 3 cifre și 5.6e-17 în dublă precizie
    const { u, dublu } = cuUmbra('x_1 ← x_1 + 0.2 - 0.3', { x: [0.1] })
    expect(dublu.stare.x.d[0]).not.toBe(0)
    expect(u.la(0)!.get('x')!.get('1:1')).toEqual({ cifre: 3, exact: dublu.stare.x.d[0] })
    expect(u.curba).toEqual([{ pas: 0, eroare: 0 }])
  })

  it('un pseudocod fără tablouri între intrări are și el o scară', () => {
    // cu 3 cifre 0.333 + 0.333 + 0.333 - 1 este -0.001, iar cu 16 iese chiar 0
    const { u, dublu } = cuUmbra('fie x[1]\nx_1 ← 1 / a + 1 / a + 1 / a - 1', { a: 3 })
    expect(dublu.stare.x.d).toEqual([0])
    expect(u.curba.at(-1)!.eroare).toBeCloseTo(0.001, 12)
  })

  it('după alt pivot nu mai compară nimic, iar curba se oprește acolo', () => {
    const { u, rez } = cuUmbra('GPP', { A: [[1.001, 1], [1.002, 3]] })
    expect(u.alaturare.desprindere).toEqual({ pas: 2, fel: 'celule' })
    expect(u.la(1)).not.toBeNull()
    for (let k = 2; k < rez.pasi.length; k++) expect(u.la(k), `pasul ${k + 1}`).toBeNull()
    expect(u.curba.every((p) => p.pas < 2)).toBe(true)
  })

  it('după ce rularea cu 16 cifre s-a încheiat, o metodă iterativă se compară cu rezultatul ei', () => {
    const { u, rez, dublu } = cuUmbra('JACOBI', algoritm('JACOBI')!.teste.cost.intrari(5, generator(3)))
    expect(u.alaturare.dupa).toBe('rezultat')
    const x = [...u.la(rez.pasi.length - 1)!.get('x')!.values()]
    expect(x.map((c) => c.exact)).toEqual(dublu.stare.x.d)
    // cu 3 cifre iterația nu mai câștigă cifre, dar soluția are măcar una corectă pe fiecare componentă
    expect(Math.min(...x.map((c) => c.cifre))).toBeGreaterThanOrEqual(1)
    expect(u.curba.at(-1)!.pas).toBeGreaterThan(u.alaturare.comuni)
  })

  it('un tablou pe care rularea cu 16 cifre nu l-a mai făcut lipsește, restul rămân', () => {
    const { u, rez, dublu } = cuUmbra(
      `cât timp x_1 > 1.007
    fie y[1]
    y_1 ← x_1
    x_1 ← (x_1 + 1) / 2`,
      { x: [1.0051] },
    )
    expect(rez.stare.y).toBeDefined()
    expect(dublu.stare.y).toBeUndefined()
    expect([...u.la(rez.pasi.length - 1)!.keys()]).toEqual(['x'])
  })

  it('pe exemplul fiecărui algoritm, fiecare celulă a pașilor comuni are cifrele ei și valoarea cu 16 cifre', () => {
    for (const a of BIBLIOTECA) {
      const { u, rez, dublu } = cuUmbra(a.id, exemplul(a.id))
      for (let k = 0; k < u.alaturare.comuni; k += Math.max(1, Math.floor(u.alaturare.comuni / 20))) {
        const la = u.la(k)!
        const y = stareLa(dublu, k)
        expect([...la.keys()].sort(), `${a.id}, pasul ${k + 1}`).toEqual(Object.keys(y).sort())
        for (const [nume, celule] of la) {
          expect([...celule.values()].map((c) => c.exact), `${a.id}, ${nume}, pasul ${k + 1}`).toEqual(y[nume].d)
          for (const c of celule.values()) expect([0, 1, 2, 3], `${a.id}, ${nume}, pasul ${k + 1}`).toContain(c.cifre)
        }
      }
      // curba are câte un punct la fiecare pas care scrie, cât timp este cu ce compara
      const scriu = rez.pasi.flatMap((p, k) => ((p.scrieri.length || p.noi) && u.la(k) ? [k] : []))
      expect(u.curba.map((p) => p.pas), a.id).toEqual(scriu)
      for (const p of u.curba) expect(Number.isFinite(p.eroare), `${a.id}, pasul ${p.pas + 1}`).toBe(true)
    }
  })
})

describe('banda și nota unei celule', () => {
  afterEach(() => setLimba('ro'))
  const cu = (cifre: number[]): Umbra => ({ alaturare: { comuni: 1, desprindere: null, dupa: 'nimic' }, la: (k) => (k === 0 ? new Map([['A', new Map(cifre.map((c, i) => [`${i + 1}:1`, { cifre: c, exact: 1.0001 }]))]]) : null), curba: [], salt: null })
  const clase = (t: number, cifre: number[]) => cifre.map((_, i) => stratCifre(cu(cifre), 0, 'A', t).clasa(i + 1, 1))

  it('patru trepte: niciuna, cel mult jumătate, mai mult de jumătate, toate', () => {
    expect(clase(3, [0, 1, 2, 3])).toEqual(['cifre-0', 'cifre-1', 'cifre-2', 'cifre-3'])
    expect(clase(2, [0, 1, 2])).toEqual(['cifre-0', 'cifre-1', 'cifre-3'])
    expect(clase(8, [0, 1, 4, 5, 7, 8])).toEqual(['cifre-0', 'cifre-1', 'cifre-1', 'cifre-2', 'cifre-2', 'cifre-3'])
  })

  it('fiecare treaptă are stilul și textul ei din legendă', () => {
    const css = readFileSync(join(__dirname, '..', 'src', 'umbra.css'), 'utf8')
    const latimi = [0, 1, 2, 3].map((k) => css.match(new RegExp(`\\.celula\\.cifre-${k} \\{\\s*--corecte: (\\d+)%`))?.[1])
    expect(latimi).toEqual(['0', '33', '67', '100'])
    // culoarea benzii este cea a numărului, măsurată pe fondul fiecărui rol în tests/culori.test.ts
    expect(css).toContain('--banda: var(--text);')
    for (const k of [0, 1, 2, 3] as const) expect(TEXTE_UMBRA[`treapta${k}`].ro).not.toBe('')
  })

  it('nota spune câte cifre și valoarea cu 16 cifre, în limba aplicației', () => {
    const { u, rez } = cuUmbra('S_G', PIVOT_MIC)
    const x = stratCifre(u, rez.pasi.length - 1, 'x', 3)
    expect(x.nota(1, 1)).toMatch(/^nicio cifră corectă din 3; cu 16 cifre: 1\.0001\d*$/)
    expect(x.nota(2, 1)).toMatch(/^3 cifre corecte din 3; cu 16 cifre: 0\.9998\d*$/)
    expect(stratCifre(cu([1]), 0, 'A', 3).nota(1, 1)).toBe('1 cifră corectă din 3; cu 16 cifre: 1.0001')
    setLimba('en')
    expect(stratCifre(cu([0, 1, 2]), 0, 'A', 3).nota(1, 1)).toBe('no correct digit out of 3; with 16 digits: 1.0001')
    expect(stratCifre(cu([0, 1, 2]), 0, 'A', 3).nota(3, 1)).toBe('2 correct digits out of 3; with 16 digits: 1.0001')
  })

  it('când nu este ce compara, stratul nu pune nimic', () => {
    for (const s of [stratCifre(cu([3]), 1, 'A', 3), stratCifre(cu([3]), 0, 'B', 3)]) expect([s.clasa(1, 1), s.nota(1, 1)]).toEqual([undefined, undefined])
  })

  it('textele au aceleași argumente în amândouă limbile și respectă regulile textelor', () => {
    const argumente = (s: string) => [...s.matchAll(/\{(\d)/g)].map((m) => m[1]).sort()
    for (const [cheie, t] of Object.entries(TEXTE_UMBRA)) {
      expect(argumente(t.ro), cheie).toEqual(argumente(t.en))
      for (const l of ['ro', 'en'] as const) {
        expect(greseliText(t[l], l), cheie).toEqual([])
        expect(t[l], cheie).not.toMatch(TIPARE.stil)
      }
    }
  })
})

// Afișarea ca fracție: ce valori se recunosc, ce rămâne zecimal și dacă textul încape în celulă.
import { describe, expect, it } from 'vitest'
import { BIBLIOTECA } from '../src/biblioteca'
import { fmtCelula } from '../src/componente/Grila'
import { fractie, scrieFractie } from '../src/fractie'
import { urma } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { matrice, ruleaza } from './ajutor'

const cmmdc = (a: number, b: number): number => (b ? cmmdc(b, a % b) : a)
// câte caractere încap într-o celulă a grilei
const LATIME = 7

describe('fracția unei valori', () => {
  it('găsește orice fracție ireductibilă cu numitorul de cel mult 99 și numărătorul de cel mult 999, cu semnul ei', () => {
    const gresite: string[] = []
    for (let q = 1; q <= 99; q++)
      for (let p = 1; p <= 999; p++) {
        if (cmmdc(p, q) > 1) continue
        for (const s of [1, -1]) {
          const f = fractie((s * p) / q)
          if (f?.p !== s * p || f.q !== q) gresite.push(`${s * p}/${q}`)
        }
      }
    expect(gresite).toEqual([])
    expect(fractie(0)).toEqual({ p: 0, q: 1 })
  })

  it('peste margini nu mai este fracție, oricât de bine s-ar potrivi', () => {
    expect(fractie(1 / 100)).toBeNull()
    expect(fractie(1000 / 3)).toBeNull()
    // cât o valoare din exemplul lui MPI, unde sistemul este aproape singular
    expect(fractie(-42708581499 / 35)).toBeNull()
    expect(fractie(1 / 100, 100)).toEqual({ p: 1, q: 100 })
    expect(fractie(1000 / 3, 99, 1000)).toEqual({ p: 1000, q: 3 })
  })

  it('trece peste rotunjirile unui calcul, dar nu ia o valoare apropiată drept fracție', () => {
    // valori calculate de aplicație, cu ultimele cifre rotunjite
    expect(fractie(0.6666666666666665)).toEqual({ p: 2, q: 3 })
    expect(fractie(0.04166666666666674)).toEqual({ p: 1, q: 24 })
    expect(fractie(0.051020408163264364)).toEqual({ p: 5, q: 98 })
    // 1/3 calculat cu 3, 4 și 8 cifre, apoi numere care nu sunt raționale
    for (const x of [0.333, 0.3333, 0.33333333, Math.PI, Math.SQRT1_2]) expect(fractie(x), String(x)).toBeNull()
    // restul lăsat de rotunjiri în locul unui zero nu este zero
    expect(fractie(4.440892098500626e-16)).toBeNull()
  })

  it('nu există pentru NaN și infinit', () => {
    for (const x of [NaN, Infinity, -Infinity]) expect(fractie(x), String(x)).toBeNull()
  })
})

describe('textul unei celule', () => {
  it('eliminarea se citește ca pe hârtie: multiplicatorii și U sunt fracții, întregii rămân întregi', () => {
    const A = [
      [3, 1, 2],
      [1, 4, 1],
      [2, 1, 5],
    ]
    expect(matrice(ruleaza('G', { A }), 'A').map((l) => l.map(scrieFractie))).toEqual([
      ['3', '1', '2'],
      ['1/3', '11/3', '1/3'],
      ['2/3', '1/11', '40/11'],
    ])
    expect([-1 / 3, 0.5, -2.25, 1.9999999999999996].map(scrieFractie)).toEqual(['-1/3', '1/2', '-9/4', '2'])
  })

  it('unde nu este fracție, rămâne scrierea zecimală a celulei', () => {
    for (const x of [0, 1000, 123456789, 0.01, 0.009497, Math.SQRT2, 1e-16, NaN, Infinity, -Infinity]) expect(scrieFractie(x)).toBe(fmtCelula(x))
  })

  it('pe exemplele bibliotecii, fiecare valoare scrisă încape în celulă', () => {
    const texte = new Set<string>()
    for (const a of BIBLIOTECA) {
      const rez = urma(parseaza(a.sursa), Object.fromEntries(a.intrari.map((i) => [i.nume, i.exemplu])))
      for (const p of rez.pasi) {
        for (const w of p.scrieri) texte.add(scrieFractie(w.nou))
        for (const x of Object.values(p.noi ?? {})) for (const v of x.nou.d) texte.add(scrieFractie(v))
      }
    }
    expect([...texte].filter((t) => t.length > LATIME)).toEqual([])
    expect(texte).toContain('1/3')
  })
})

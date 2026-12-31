// Contractul intrărilor (src/contract.ts): starea ipotezelor pe valorile scrise și ce se întâmplă fără ele.
import { describe, expect, it } from 'vitest'
import { BIBLIOTECA, algoritm, type Algoritm } from '../src/biblioteca'
import { incalcate } from '../src/biblioteca/deduse'
import type { Fisa, Ipoteza } from '../src/biblioteca/fisa'
import { starileIpotezelor } from '../src/contract'
import { definitiiDin, type Definitie } from '../src/intrari'
import type { Intrari } from '../src/motor/interpretor'
import { natura } from '../src/natura'
import { definitiiPe } from '../src/relatii'
import { CONTRACT, textCapat } from '../src/texte/contract'
import { greseliText } from './tipare'

const al = (id: string): Algoritm => algoritm(id)!
const cuA = (id: string, A: number[][], restul: Intrari = {}): Definitie[] => {
  const a = al(id)
  const exemplu = Object.fromEntries(a.intrari.map((i) => [i.nume, i.exemplu]))
  return definitiiPe(a, { ...exemplu, [a.intrari.find((i) => i.tip === 'matrice')!.nume]: A, ...restul })
}

describe('starea ipotezelor pe valorile scrise', () => {
  const stari = (id: string, d: Definitie[]) => Object.fromEntries(starileIpotezelor(al(id), d).map((s) => [`${s.intrare} ${s.ipoteza.natura ?? 'text'}`, s.stare]))

  it('fiecare ipoteză pe rândul ei, și cele suficiente; exemplul de pornire le respectă pe toate cele cerute', () => {
    for (const a of BIBLIOTECA)
      for (const s of starileIpotezelor(a, definitiiDin(a))) {
        if (s.ipoteza.suficienta) continue
        expect(s.stare, `${a.id}: ${s.intrare} ${s.enunt.ro}`).toBe(s.ipoteza.natura ? 'tine' : 'necunoscut')
      }
    expect(stari('Gb', cuA('Gb', [[0, 1, 1], [1, 1, 1], [0, 1, 1]], { r: 1, q: 1 }))).toEqual({ 'A banda': 'incalcata', 'A lider': 'incalcata', 'r latime': 'tine', 'q latime': 'tine' })
  })

  it('o matrice la limită nu este nici în ipoteză, nici în afara ei', () => {
    const [s] = starileIpotezelor(al('GPP'), cuA('GPP', [[3, 1, 0], [1, 1 / 3, 1], [1, 1 / 3, 2]]))
    expect([s.stare, s.abatere?.laLimita]).toEqual(['laLimita', true])
    expect(CONTRACT.laLimitaExplicat.ro).toContain('în dublă precizie nu se poate hotărî')
    expect(CONTRACT.laLimitaExplicat.en).toContain('double precision cannot decide')
  })

  it('o formă greșită oprește algoritmul înainte de primul pas, alte abateri nu', () => {
    const prima = (id: string, A: number[][]) => starileIpotezelor(al(id), cuA(id, A))[0]
    expect(prima('GPP', [[1, 2, 3], [4, 5, 6]])).toMatchObject({ stare: 'incalcata', abatere: { cheie: 'naturaPatrata' }, blocheaza: true })
    expect(prima('SQR', [[1, 2], [3, 4]])).toMatchObject({ stare: 'incalcata', blocheaza: true })
    expect(prima('GPP', [[1, 2], [2, 4]]).blocheaza).toBeUndefined()
  })

  it('o valoare nescrisă încă nu are verdict, nici pentru ea, nici pentru cele care depind de ea', () => {
    const d = definitiiDin(al('KACZMARZ')).map((x) => (x.nume === 'A' ? { ...x, text: '1 a' } : x))
    expect(stari('KACZMARZ', d)).toMatchObject({ 'A liniiNenule': 'necunoscut', 'b compatibil': 'necunoscut', 'tol toleranta': 'tine' })
    const fara = definitiiDin(al('Gb')).map((x) => (x.nume === 'r' ? { ...x, text: '' } : x))
    expect(stari('Gb', fara)).toMatchObject({ 'A banda': 'necunoscut', 'r latime': 'necunoscut', 'q latime': 'tine' })
  })

  it('condiția despre raza spectrală se socotește, cu numărul ei', () => {
    const raza = (id: string, A: number[][]) => starileIpotezelor(al(id), cuA(id, A, { b: A.map(() => 1), x: A.map(() => 0) })).find((s) => !s.ipoteza.natura)!
    // D⁻¹N = [0 -2; -3 0], cu raza √6; pentru L⁻¹U este 6
    expect(raza('JACOBI', [[1, 2], [3, 1]])).toMatchObject({ stare: 'incalcata', rho: expect.closeTo(Math.sqrt(6), 3) })
    expect(raza('GS', [[1, 2], [3, 1]])).toMatchObject({ stare: 'incalcata', rho: expect.closeTo(6, 2) })
    expect(raza('JACOBI', [[4, 1], [1, 4]])).toMatchObject({ stare: 'tine', rho: expect.closeTo(0.25, 3) })
    expect(raza('JACOBI', [[1, 1], [1, 1]]).stare).toBe('laLimita')
    const cuZero = raza('JACOBI', [[0, 1], [1, 1]])
    expect([cuZero.stare, cuZero.rho]).toEqual(['necunoscut', undefined])
  })

  it('"fără ea" arată exemplele fișei care o încalcă și cum se încheie, din rulare', () => {
    for (const a of BIBLIOTECA) {
      const f = a.fisa as Fisa
      for (const s of starileIpotezelor(a, definitiiDin(a))) {
        const deduse = (h: Ipoteza) => f.exemple.filter((e) => incalcate(f, e.valori, natura).some((x) => x.ipoteza === h))
        if (!s.ipoteza.suficienta) expect(s.fara.map((x) => x.exemplu.id), `${a.id}: ${s.enunt.ro}`).toEqual(deduse(s.ipoteza).map((e) => e.id))
        for (const x of s.fara) expect(x.capat.final, `${a.id}: ${x.exemplu.id}`).toBe(x.exemplu.final)
      }
    }
    const nesingulara = starileIpotezelor(al('GPP'), definitiiDin(al('GPP')))[0]
    expect(nesingulara.fara.map((x) => textCapat('ro', x.capat))).toEqual(['ajunge la capăt, iar rezultatul trece verificarea', 'se oprește la linia 9: împărțire la zero'])
  })

  it('la o condiție suficientă se văd exemplele fără ea care respectă tot ce se cere: unele reușesc, altele nu', () => {
    const dominanta = starileIpotezelor(al('JACOBI'), definitiiDin(al('JACOBI'))).find((s) => s.ipoteza.natura === 'dominanta')!
    const finaluri = dominanta.fara.map((x) => x.exemplu.final)
    expect(finaluri).toContain('gata')
    expect(finaluri).toContain('stop')
    expect(dominanta.fara.map((x) => x.exemplu.id)).not.toContain('zero-pe-diagonala')
  })
})

describe('textele', () => {
  const limbi = ['ro', 'en'] as const

  it('nu numesc un slide, o pagină sau o sursă, iar cele două limbi au aceleași argumente', () => {
    for (const [cheie, t] of Object.entries(CONTRACT)) {
      for (const l of limbi) expect(greseliText(t[l], l), cheie).toEqual([])
      const args = (s: string) => [...new Set(s.match(/\{\d+/g))].sort()
      expect(args(t.en), cheie).toEqual(args(t.ro))
    }
  })
})

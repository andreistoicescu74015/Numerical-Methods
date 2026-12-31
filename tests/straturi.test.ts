// Straturile unei grile: cum se adună, treptele mărimilor și culorile lor, poziția cu care pornește comutatorul.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { BIBLIOTECA } from '../src/biblioteca'
import { setLimba } from '../src/motor/mesaje'
import { parseaza } from '../src/motor/parser'
import { matriceDin, vectorDin } from '../src/motor/valori'
import type { Tema } from '../src/preferinte'
import { compune, esteZgomot, lentilaDePornire, PALETA_MARIMI, scara, stratExemplu, stratMarimi, textTreapta, treaptaMarime, type Strat } from '../src/straturi'
import { TEXTE_LENTILE } from '../src/texte/lentile'
import { TIPARE } from './tipare'

describe('mai multe straturi pe aceeași celulă', () => {
  it('textul și fondul sunt ale ultimului care le are, clasele și notele se adună în ordine', () => {
    const semne: Strat = { text: () => '×', clasa: () => 'semn-nenul', nota: () => 'nenul' }
    const banda: Strat = { clasa: (i) => (i === 1 ? 'cifre-3' : undefined), nota: (i) => (i === 1 ? '3 cifre' : undefined) }
    const fond: Strat = { fond: (_, j) => (j === 1 ? '#000000' : undefined) }
    expect(compune([semne, banda, fond], 1, 1)).toEqual({ text: '×', fond: '#000000', clase: ['semn-nenul', 'cifre-3'], note: ['nenul', '3 cifre'] })
    expect(compune([semne, banda, fond], 2, 2)).toEqual({ text: '×', fond: undefined, clase: ['semn-nenul'], note: ['nenul'] })
    expect(compune([fond, { fond: () => '#ffffff' }], 1, 1).fond).toBe('#ffffff')
    expect(compune([], 1, 1)).toEqual({ text: undefined, fond: undefined, clase: [], note: [] })
  })

  it('elementul din exemplul cardului: o clasă și o notă, doar pe celula lui', () => {
    const s = stratExemplu(2, 3)
    expect(compune([s], 2, 3)).toMatchObject({ clase: ['exemplu'], note: [TEXTE_LENTILE.exemplu.ro] })
    expect(compune([s], 3, 2)).toMatchObject({ clase: [], note: [] })
  })
})

describe('mărimile', () => {
  it('treapta spune de câte ori este mai mic decât cel mai mare element, iar la prag trece în cea de jos', () => {
    expect([1, 0.11, 0.1, 0.011, 0.01, 0.001, 0.0002, 1e-4, 1e-9, 0].map((x) => treaptaMarime(x, 1))).toEqual([5, 5, 4, 4, 3, 2, 2, 1, 1, 0])
    // 0.07 este o zecime din 0.7, dar în dublă precizie 10 · 0.07 iese puțin peste 0.7
    expect(10 * 0.07).toBeGreaterThan(0.7)
    expect(treaptaMarime(-0.07, 0.7)).toBe(4)
    expect(treaptaMarime(NaN, 1)).toBe(0)
  })

  it('fondul și nota unei celule, față de cel mai mare element al tabloului ei', () => {
    const s = stratMarimi(matriceDin([[-200, 0.3, 0], [1e-5, 1e-14, 20]]), 'luminos')
    const [p0, p1, , p3, p4, p5] = PALETA_MARIMI.luminos
    expect([1, 2].map((i) => [1, 2, 3].map((j) => s.fond!(i, j)))).toEqual([[p5, p3, p0], [p1, p0, p4]])
    expect([1, 2].map((i) => [1, 2, 3].map((j) => s.nota!(i, j)))).toEqual([
      ['peste 1/10 din cel mai mare element al tabloului, în modul', 'peste 1/1000 din cel mai mare element al tabloului, în modul', 'zero'],
      ['cel mult 1/10000 din cel mai mare element al tabloului, în modul', 'zero, până la erorile de rotunjire', 'peste 1/100 din cel mai mare element al tabloului, în modul'],
    ])
    // un strat de fond nu scrie nimic în celulă: numărul rămâne
    expect(s.text).toBeUndefined()
    expect(stratMarimi(vectorDin([0, 0]), 'intunecat').fond!(2, 1)).toBe(PALETA_MARIMI.intunecat[0])
  })

  it('nota este în limba aleasă, cu aceleași trepte ca legenda', () => {
    try {
      setLimba('en')
      expect([0, 1, 2, 5].map(textTreapta)).toEqual(['zero', 'at most 1/10000', 'above 1/10000', 'above 1/10'])
      expect(stratMarimi(vectorDin([5]), 'luminos').nota!(1, 1)).toBe('above 1/10 of the largest entry of the array, in absolute value')
    } finally {
      setLimba('ro')
    }
  })

  it('un rest al rotunjirilor se judecă față de cel mai mare element, luat cel puțin 1', () => {
    expect(scara([0.5, -0.25])).toBe(1)
    expect(scara([-3e5, Infinity])).toBe(3e5)
    expect([1e-16, 1e-13, 0].map((x) => esteZgomot(x, 1))).toEqual([true, false, false])
    expect(esteZgomot(1e-10, 1e4)).toBe(true)
  })
})

describe('culorile mărimilor', () => {
  const liniar = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  const lum = (hex: string) => liniar(hex).reduce((s, x, i) => s + x * [0.2126, 0.7152, 0.0722][i], 0)
  const contrast = (a: string, b: string) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05)
  // luminozitatea din OKLab, x 100: ce rămâne dintr-o culoare fără nuanță, la daltonism și la tipar
  const luminozitate = (hex: string) => {
    const [r, g, b] = liniar(hex)
    return 100 * (0.2104542553 * Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b) + 0.793617785 * Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b) - 0.0040720468 * Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b))
  }
  const css = readFileSync(join(__dirname, '..', 'src', 'index.css'), 'utf8')
  const culoare = (tema: Tema, nume: string) => new RegExp(`${nume}:\\s*(#[0-9a-f]{6})`).exec(css.slice(css.indexOf(tema === 'luminos' ? ':root {' : "[data-tema='intunecat'] {")).split('}')[0])![1]

  for (const tema of ['luminos', 'intunecat'] as const)
    it(`tema ${tema}: numărul și conturul fiecărui rol se văd pe orice treaptă, iar treptele se deosebesc prin luminozitate`, () => {
      const trepte = PALETA_MARIMI[tema]
      for (const fond of trepte) {
        expect(contrast(culoare(tema, '--text'), fond), fond).toBeGreaterThanOrEqual(4.5)
        // conturul are 3:1 față de scenă, măsurat în tests/culori.test.ts; aici se cere să nu se piardă în celulă
        for (const c of ['--c-scris', '--c-pivot', '--c-citit', '--c-gata', '--c-mult']) expect(contrast(culoare(tema, c), fond), `${c} pe ${fond}`).toBeGreaterThanOrEqual(2.2)
      }
      const semn = tema === 'luminos' ? -1 : 1
      for (let k = 1; k < trepte.length; k++) expect(semn * (luminozitate(trepte[k]) - luminozitate(trepte[k - 1])), `${trepte[k - 1]} și ${trepte[k]}`).toBeGreaterThanOrEqual(4)
    })
})

describe('poziția cu care pornește comutatorul', () => {
  const pornire = (sursa: string) => lentilaDePornire(null, parseaza(sursa))

  it('zerouri declarate înseamnă Structură, la fiecare algoritm care le declară și numai la ei', () => {
    const laPornire = new Map(BIBLIOTECA.map((a) => [a.id, lentilaDePornire(a, parseaza(a.sursa))]))
    const peStructura = BIBLIOTECA.filter((a) => laPornire.get(a.id) === 'structura').map((a) => a.id)
    expect(peStructura).toEqual(BIBLIOTECA.filter((a) => [a.zerouri ?? []].flat().length > 0).map((a) => a.id))
    expect(peStructura).toEqual(expect.arrayContaining(['UTRISb', 'Gb', 'GPPb']))
    // fără zerouri declarate și fără o matrice dusă de la o iterație la alta, Valori
    for (const id of ['matmul', 'UTRIS', 'G', 'GPP', 'LU', 'CHOL', 'JACOBI', 'QR', 'SQR', 'MP', 'MPI']) expect(laPornire.get(id), id).toBe('valori')
  })

  it('o matrice dusă de la o iterație la alta înseamnă Mărimi', () => {
    const intrare = [{ nume: 'A', tip: 'matrice' as const, exemplu: [[1]], descriere: { ro: '', en: '' } }]
    // șirul QR, scris cu matrice întregi și cu blocuri
    expect(lentilaDePornire({ intrari: intrare }, parseaza('k ← 0\ncât timp k < 9\n    μ ← A(1, 1)\n    A ← A A\n    k ← k + 1'))).toBe('marimi')
    expect(pornire('m ← 3\ncât timp m > 1\n    W ← H(1:m, 1:m)^T\n    H(1:m, 1:m) ← W\n    dacă |h_{m,m-1}| < tol atunci\n        m ← m - 1')).toBe('marimi')
    expect(pornire('e ← 1\ncât timp e > tol\n    pentru i = 1 : n\n        a_ii ↔ a_{i,1}')).toBe('marimi')
  })

  it('nu și o matrice făcută din nou la fiecare iterație, un vector sau o matrice schimbată într-o buclă "pentru"', () => {
    expect(pornire('fie B[n,n]\ncât timp e > tol\n    b_ij ← μ - a_ij\n    e ← b_nn')).toBe('valori')
    expect(pornire('cât timp e > tol\n    x_i ← 2 x_i\n    e ← x_1')).toBe('valori')
    expect(pornire('pentru k = 1 : n\n    a_kk ← 2 a_kk')).toBe('valori')
  })
})

describe('textele', () => {
  it('au aceleași argumente în cele două limbi, fără semne străine de tastatură și fără trimiteri la surse', () => {
    for (const [cheie, t] of Object.entries(TEXTE_LENTILE)) {
      const argumente = (s: string) => [...s.matchAll(/\{(\d)/g)].map((m) => m[1]).sort().join()
      expect(argumente(t.ro), cheie).toBe(argumente(t.en))
      for (const s of [t.ro, t.en]) expect(s, cheie).not.toMatch(TIPARE.stil)
    }
  })
})

// Cazurile de margine ale interpretorului: depășirile.
import { describe, expect, it } from 'vitest'
import { urma } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'

describe('o depășire oprește rularea', () => {
  const mare = 1e160
  const w = [mare, mare]
  for (const [sursa, intrari] of [
    ['r ← ‖w‖', { w }],
    ['r ← w^T w', { w }],
    ['r ← Σ_{i=1}^{n} w_i', { w: [1e308, 1e308] }],
    ['z ← A w', { A: [w, [1, 1]], w }],
    ['z ← w^T A', { A: [w, w], w }],
    ['Z ← A A', { A: [w, w] }],
    ['Z ← w w^T', { w }],
    ['z ← w_1 * w', { w }],
    ['z ← w / t', { w: [1e308, 1], t: 1e-10 }],
    ['z ← w + w', { w: [1e308, 1] }],
    ['z ← w - v', { w: [1e308, 1], v: [-1e308, 1] }],
    ['r ← ‖A‖_F', { A: [w, w] }],
  ] as const)
    it(sursa, () => {
      const rez = urma(parseaza(`k ← 1\n${sursa}`), JSON.parse(JSON.stringify(intrari)))
      expect(rez.final).toBe('eroare')
      expect(rez.eroare).toBe('linia 2: rezultat infinit sau nedefinit')
    })

  it('și când abia rotunjirea la t cifre trece de cel mai mare număr', () => {
    // suma este 1.79 · 10³⁰⁸, iar la două cifre 1.8 · 10³⁰⁸, care nu mai încape
    const intrari = { w: [8.9e307], v: [9e307] }
    expect(urma(parseaza('z ← w + v'), intrari).final).toBe('gata')
    expect(urma(parseaza('z ← w + v'), intrari, { cifre: 2 }).final).toBe('eroare')
  })
})

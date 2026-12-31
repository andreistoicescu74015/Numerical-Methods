// Exportul MATLAB al apelurilor in lant si al unui algoritm apelat care iese inainte de sfarsit. Biblioteca este
// inlocuita cu algoritmi ai testului, ca rezultatul sa nu depinda de ce algoritmi are ea.
import { describe, expect, it, vi } from 'vitest'
import { urma } from '../src/motor/interpretor'
import { emiteMatlab } from '../src/motor/matlab'
import { parseaza } from '../src/motor/parser'

const LANT = vi.hoisted(() => [
  { id: 'IES', sursa: 'k ← 1\ndacă c > 0 atunci ieși\nx ← 2 c', intrari: [{ nume: 'c', tip: 'scalar' }], iesiri: ['x', 'k'] },
  { id: 'SEMN', sursa: '[x, k] ← IES(c)    % din IES\nt ← sgn(x)', intrari: [{ nume: 'c', tip: 'scalar' }], iesiri: ['t'] },
  { id: 'SUMA', sursa: 'a ← SEMN(c)\nb ← SEMN(c + 1)\nt ← a + b', intrari: [{ nume: 'c', tip: 'scalar' }], iesiri: ['t'] },
])

vi.mock('../src/biblioteca', () => ({ BIBLIOTECA: LANT, algoritm: (id: string) => LANT.find((a) => a.id === id) }))

const emite = (sursa: string, nume = 'program') => emiteMatlab(sursa, { nume, intrari: [{ nume: 'c', tip: 'scalar' }] })

describe('exportul MATLAB al apelurilor în lanț', () => {
  it('fișierul are funcția programului, apoi fiecare algoritm la care se ajunge, o singură dată', () => {
    const cod = emite('s ← SUMA(c)\nr ← SEMN(s)').cod
    expect(cod.match(/^function .*$/gm)).toEqual(['function [s, r] = program(c)', 'function [x, k] = IES(c)', 'function t = SEMN(c)', 'function t = SUMA(c)', 'function s = sgn(x)'])
    expect(cod).toContain('    [x, k] = IES(c);    % din IES\n')
  })

  it('un program cu numele unui algoritm la care se ajunge prin alt apel primește alt nume', () => {
    expect(emite('s ← SUMA(c)', 'IES').linii[0]).toBe('function s = IES_program(c)')
  })

  it('ieșirea fără valoare a unui algoritm apelat rămâne o eroare în MATLAB, ca în interpretor; cea a programului este []', () => {
    const apelat = emite('[x, k] ← IES(c)').cod
    expect(apelat).not.toContain('[]')
    expect(urma(parseaza('[x, k] ← IES(c)'), { c: 1 }).final).toBe('eroare')
    expect(emite(LANT[0].sursa, 'IES').cod).toContain('    x = [];    % ramane []')
    expect(urma(parseaza(LANT[0].sursa), { c: 1 }).final).toBe('gata')
  })
})

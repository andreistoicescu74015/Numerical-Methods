// Codul Python al pasului dublu QR compară valorile proprii ale lui H′ cu ale lui H și când două perechi complexe au
// aceeași parte reală: ordinea lor în două liste sortate vine din rotunjiri, deci nu trebuie să conteze.
import { spawnSync } from 'node:child_process'
import { describe, expect, it } from 'vitest'
import { algoritm } from '../src/biblioteca'
import { urma } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { emitePython } from '../src/motor/python'
import type { Vector } from '../src/motor/valori'

const faraPython = spawnSync('python', ['-c', 'import numpy'], { encoding: 'utf8' }).status !== 0

const ori = (A: number[][], B: number[][]) => A.map((l) => B[0].map((_, j) => l.reduce((s, x, k) => s + x * B[k][j], 0)))
// Matricea companion a lui (x² + 1)(x² + 4), cu valorile proprii ±i și ±2i
const C = [[0, -5, 0, -4], [1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0]]
// TCT⁻¹, cu T superior triunghiulară unitate: tot întreagă, superior Hessenberg și fără zerouri pe subdiagonală
function asemenea(k: number): number[][] {
  const [a, b, c] = [(k % 3) - 1, (Math.floor(k / 3) % 3) - 1, (k % 2) + 1]
  const T = [[1, a, b, c], [0, 1, c, a], [0, 0, 1, b], [0, 0, 0, 1]]
  const inversa: number[][] = T.map((_, i) => T.map((__, j) => (i === j ? 1 : 0)))
  for (let i = 3; i >= 0; i--) for (let j = i + 1; j < 4; j++) inversa[i] = inversa[i].map((x, q) => x - T[i][j] * inversa[j][q])
  return ori(ori(T, C), inversa)
}

describe('codul Python al pasului dublu QR', () => {
  it.skipIf(faraPython)('nu depinde de ordinea în care ies două perechi complexe cu aceeași parte reală', () => {
    const coduri = Array.from({ length: 18 }, (_, k) => asemenea(k)).flatMap((H) => {
      const w = Array.from((urma(parseaza(algoritm('VD2')!.sursa), { H }).stare.w as Vector).d)
      return ([['IT_QR2E', { H }], ['IT_QR2', { H, w }]] as const).map(([id, exemplu]) => {
        const a = algoritm(id)!
        return emitePython(parseaza(a.sursa), { nume: id, intrari: a.intrari.map((i) => ({ nume: i.nume, tip: i.tip })), iesiri: a.iesiri, patrata: true, exemplu, numpy: a.numpy }).cod
      })
    })
    const python = spawnSync('python', ['-X', 'utf8', '-'], { input: `import json\nfor cod in json.loads(${JSON.stringify(JSON.stringify(coduri))}):\n    exec(compile(cod, "export", "exec"), {"__name__": "__main__"})\n`, encoding: 'utf8' })
    expect(python.status, python.stderr).toBe(0)
    const diferente = [...python.stdout.matchAll(/^diferenta maxima fata de NumPy: (.*)$/gm)].map((m) => Number(m[1]))
    // una la IT_QR2E, trei la IT_QR2
    expect(diferente).toHaveLength(18 * 4)
    expect(Math.max(...diferente)).toBeLessThan(1e-9)
  })
})

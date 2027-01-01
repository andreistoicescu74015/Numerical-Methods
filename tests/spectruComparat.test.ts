// Comparatia cu valorile proprii calculate separat nu da o alarma falsa: nici cand doua perechi complexe au aceeasi
// parte reala, deci ordinea lor in doua liste vine din rotunjiri, nici cand valoarea proprie cautata este 0.
import { spawnSync } from 'node:child_process'
import { describe, expect, it } from 'vitest'
import { algoritm } from '../src/biblioteca'
import { urma } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { emitePython } from '../src/motor/python'
import type { Matrice } from '../src/motor/valori'
import { verifica } from '../src/motor/verificare'

const faraPython = spawnSync('python', ['-c', 'import numpy'], { encoding: 'utf8' }).status !== 0

const ori = (A: number[][], B: number[][]) => A.map((l) => B[0].map((_, j) => l.reduce((s, x, k) => s + x * B[k][j], 0)))
// T P T⁻¹, cu valorile proprii ±i si ±2i ale lui P: T = L U, cu unu pe diagonale, deci inversa ei este intreaga
const PERECHI = [[0, -1, 0, 0], [1, 0, 0, 0], [0, 0, 0, -2], [0, 0, 2, 0]]
function asemenea(k: number): number[][] {
  const [a, b, c] = [(k % 3) - 1, (Math.floor(k / 3) % 3) - 1, (k % 2) + 1]
  const L = [[1, 0, 0, 0], [a, 1, 0, 0], [0, b, 1, 0], [c, 0, a, 1]]
  const U = [[1, b, 0, c], [0, 1, c, 0], [0, 0, 1, b], [0, 0, 0, 1]]
  const inversa = (T: number[][], jos: boolean) => {
    const X: number[][] = T.map((_, i) => T.map((__, j) => (i === j ? 1 : 0)))
    const ordine = jos ? [0, 1, 2, 3] : [3, 2, 1, 0]
    for (const i of ordine) for (const j of ordine.slice(0, ordine.indexOf(i))) X[i] = X[i].map((x, q) => x - T[i][j] * X[j][q])
    return X
  }
  return ori(ori(ori(L, U), PERECHI), ori(inversa(U, false), inversa(L, true)))
}

const linii = (M: Matrice) => Array.from({ length: M.m }, (_, i) => Array.from(M.d.slice(i * M.n, (i + 1) * M.n)))

describe('valorile proprii comparate cu cele calculate separat', () => {
  it.skipIf(faraPython)('codul Python al lui HQR și cel al lui IT_QRE nu depind de ordinea în care ies două perechi complexe cu aceeași parte reală', () => {
    const coduri = Array.from({ length: 18 }, (_, k) => asemenea(k)).flatMap((A) => {
      const H = linii(urma(parseaza(algoritm('HQR')!.sursa), { A }).stare.A as Matrice)
      return ([['HQR', { A }], ['IT_QRE', { H }]] as const).map(([id, exemplu]) => {
        const a = algoritm(id)!
        return emitePython(parseaza(a.sursa), { nume: id, intrari: a.intrari.map((i) => ({ nume: i.nume, tip: i.tip })), iesiri: a.iesiri, patrata: true, exemplu, numpy: a.numpy }).cod
      })
    })
    const python = spawnSync('python', ['-X', 'utf8', '-'], { input: `import json\nfor cod in json.loads(${JSON.stringify(JSON.stringify(coduri))}):\n    exec(compile(cod, "export", "exec"), {"__name__": "__main__"})\n`, encoding: 'utf8' })
    expect(python.status, python.stderr).toBe(0)
    const diferente = [...python.stdout.matchAll(/^diferenta maxima fata de NumPy: (.*)$/gm)].map((m) => Number(m[1]))
    // trei la HQR, doua la IT_QRE
    expect(diferente).toHaveLength(18 * 5)
    expect(Math.max(...diferente)).toBeLessThan(1e-9)
  })

  it('distanța lui MPI_C până la valoarea proprie cea mai apropiată de μ este mică și când acea valoare este 0', () => {
    const alg = algoritm('MPI_C')!
    // matrice singulare, cu 0 mai aproape de μ decat celelalte valori proprii
    for (const [A, μ] of [[[[1, 1], [1, 1]], 0.25], [[[3, 1], [6, 2]], 0.2], [[[1, 2], [2, 4]], 0.3]] as const) {
      const intrari = { A: A.map((l) => [...l]), y: [1, 0], μ, tol: 1e-10, maxiter: 50 }
      const rez = urma(parseaza(alg.sursa), intrari)
      const eroare = verifica(alg, intrari, rez.stare, rez.scalari).find((r) => r.fel === 'eroare')
      expect([rez.final, eroare!.valoare < 1e-4], `${JSON.stringify(A)}: ${eroare!.valoare}`).toEqual(['gata', true])
    }
  })
})

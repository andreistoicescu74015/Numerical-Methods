// Comparatia cu valorile proprii calculate separat nu da o alarma falsa: nici cand doua perechi complexe au aceeasi
// parte reala, deci ordinea lor in doua liste vine din rotunjiri, nici cand valoarea proprie cautata este 0. O da insa cand
// o valoare proprie lipseste din oricare dintre cele doua liste.
import { spawnSync } from 'node:child_process'
import { describe, expect, it } from 'vitest'
import { algoritm } from '../src/biblioteca'
import { urma } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { emitePython } from '../src/motor/python'
import type { Matrice, Vector } from '../src/motor/valori'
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

function codPython(id: string, exemplu: Record<string, number[][]>): string {
  const a = algoritm(id)!
  return emitePython(parseaza(a.sursa), { nume: id, intrari: a.intrari.map((i) => ({ nume: i.nume, tip: i.tip })), iesiri: a.iesiri, patrata: true, exemplu, numpy: a.numpy }).cod
}
// diferentele tiparite de fiecare cod, in ordine; cea a valorilor proprii este ultima
function diferente(coduri: string[]): number[][] {
  const python = spawnSync('python', ['-X', 'utf8', '-'], { input: `import json\nfor cod in json.loads(${JSON.stringify(JSON.stringify(coduri))}):\n    exec(compile(cod, "export", "exec"), {"__name__": "__main__"})\n    print("sfarsit")\n`, encoding: 'utf8' })
  expect(python.status, python.stderr).toBe(0)
  return python.stdout.split('sfarsit').slice(0, -1).map((t) => [...t.matchAll(/^diferenta maxima fata de NumPy: (.*)$/gm)].map((m) => Number(m[1])))
}

describe('valorile proprii comparate cu cele calculate separat', () => {
  it.skipIf(faraPython)('codul Python al lui HQR și cel al lui IT_QRE nu depind de ordinea în care ies două perechi complexe cu aceeași parte reală', () => {
    const coduri = Array.from({ length: 18 }, (_, k) => asemenea(k)).flatMap((A) => {
      const H = linii(urma(parseaza(algoritm('HQR')!.sursa), { A }).stare.A as Matrice)
      return [codPython('HQR', { A }), codPython('IT_QRE', { H })]
    })
    const toate = diferente(coduri).flat()
    // trei la HQR, doua la IT_QRE
    expect(toate).toHaveLength(18 * 5)
    expect(Math.max(...toate)).toBeLessThan(1e-9)
  })

  it.skipIf(faraPython)('același cod arată o valoare proprie care lipsește din H și una care este doar în H', () => {
    const diag = (d: number[]) => d.map((x, i) => d.map((_, j) => (i === j ? x : 0)))
    // inainte de comparatie, rezultatul este inlocuit cu o matrice gresita: fiecare valoare a unei liste este si in cealalta, dar 5 nu
    const cazuri = [[[1, 2, 5], [1, 2, 2]], [[1, 2, 2], [1, 2, 5]]].flatMap(([intrare, gresit]) =>
      [codPython('HQR', { A: diag(intrare) }), codPython('IT_QRE', { H: diag(intrare) })].map((cod) => cod.replace(/^( *)dist = .*?eigvals\((\w+)\).*$/m, (linie, loc, H) => `${loc}${H} = np.diag([${gresit}])\n${linie}`)))
    expect(diferente(cazuri).map((d) => d.at(-1))).toEqual([3, 3, 3, 3].map((x) => expect.closeTo(x, 9)))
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

  it('distanța aceasta este împărțită la ‖A‖_F, cum spune rândul ei', () => {
    const alg = algoritm('MPI_C')!
    // valorile proprii 1 si 3, ‖A‖_F = √10; cu tol mare, rularea se opreste inca departe de 1
    const intrari = { A: [[2, 1], [1, 2]], y: [1, 0], μ: 1.4, tol: 1e-2, maxiter: 50 }
    const rez = urma(parseaza(alg.sursa), intrari)
    const y = (rez.stare.y as Vector).d
    const distanta = Math.abs(2 * y[0] * y[0] + 2 * y[0] * y[1] + 2 * y[1] * y[1] - 1)
    expect([rez.final, distanta > 1e-4]).toEqual(['gata', true])
    expect(verifica(alg, intrari, rez.stare, rez.scalari).find((r) => r.fel === 'eroare')!.valoare * Math.sqrt(10)).toBeCloseTo(distanta, 9)
  })
})

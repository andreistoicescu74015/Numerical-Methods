// Ce nu văd testele comune la pasul dublu QR, cu deplasare explicită și implicită.
import { spawnSync } from 'node:child_process'
import { describe, expect, it } from 'vitest'
import { algoritm } from '../src/biblioteca'
import { subSubdiagonala } from '../src/biblioteca/proprii/_pasDublu'
import { invariant } from '../src/invarianti'
import { granite } from '../src/moment'
import { urma } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { emitePython } from '../src/motor/python'
import type { Matrice, Vector } from '../src/motor/valori'
import { verifica } from '../src/motor/verificare'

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

// codul lui IT_QR2E și al lui IT_QR2, cel din urmă cu w dat de VD2, pentru aceeași H
function coduri(H: number[][]): string[] {
  const w = Array.from((urma(parseaza(algoritm('VD2')!.sursa), { H }).stare.w as Vector).d)
  return ([['IT_QR2E', { H }], ['IT_QR2', { H, w }]] as const).map(([id, exemplu]) => {
    const a = algoritm(id)!
    return emitePython(parseaza(a.sursa), { nume: id, intrari: a.intrari.map((i) => ({ nume: i.nume, tip: i.tip })), iesiri: a.iesiri, patrata: true, exemplu, numpy: a.numpy }).cod
  })
}
// diferențele tipărite de fiecare cod, în ordine; cea a valorilor proprii este ultima
function diferente(toate: string[]): number[][] {
  const python = spawnSync('python', ['-X', 'utf8', '-'], { input: `import json\nfor cod in json.loads(${JSON.stringify(JSON.stringify(toate))}):\n    exec(compile(cod, "export", "exec"), {"__name__": "__main__"})\n    print("sfarsit")\n`, encoding: 'utf8' })
  expect(python.status, python.stderr).toBe(0)
  return python.stdout.split('sfarsit').slice(0, -1).map((t) => [...t.matchAll(/^diferenta maxima fata de NumPy: (.*)$/gm)].map((m) => Number(m[1])))
}

// El compară valorile proprii ale lui H′ cu ale lui H. Ordinea a două perechi complexe cu aceeași parte reală vine din
// rotunjiri, deci nu trebuie să conteze; o valoare proprie care lipsește din una dintre cele două liste trebuie să se vadă.
describe('codul Python al pasului dublu QR', () => {
  it.skipIf(faraPython)('nu depinde de ordinea în care ies două perechi complexe cu aceeași parte reală', () => {
    const toate = diferente(Array.from({ length: 18 }, (_, k) => asemenea(k)).flatMap(coduri)).flat()
    // una la IT_QR2E, trei la IT_QR2
    expect(toate).toHaveLength(18 * 4)
    expect(Math.max(...toate)).toBeLessThan(1e-9)
  })

  it.skipIf(faraPython)('arată o valoare proprie care lipsește din H′ și una care este doar în H′', () => {
    // înainte de comparație, H′ este înlocuită cu o matrice greșită: fiecare valoare a unei liste este și în cealaltă, dar 5 nu
    const cazuri = [[[1, 2, 5], [1, 2, 2]], [[1, 2, 2], [1, 2, 5]]].flatMap(([intrare, gresit]) =>
      coduri(intrare.map((x, i) => intrare.map((_, j) => (i === j ? x : 0)))).map((cod) => cod.replace(/^( *)dist = .*?eigvals\((\w+)\).*$/m, (linie, loc, H) => `${loc}${H} = np.diag([${gresit}])\n${linie}`)))
    expect(diferente(cazuri).map((d) => d.at(-1))).toEqual([3, 3, 3, 3].map((x) => expect.closeTo(x, 9)))
  })
})

describe('IT_QR2E când zerourile lui H′ ies mult mai mari decât rotunjirile', () => {
  it('invariantul ține la fiecare limită dintre pași: nu le judecă', () => {
    const alg = algoritm('IT_QR2E')!
    const intrari = { H: alg.fisa!.exemple.find((e) => e.id === 'blocuri-egale')!.valori.H as number[][] }
    const program = parseaza(alg.sursa)
    const rez = urma(program, intrari)
    expect(subSubdiagonala(rez.stare.H as Matrice)).toBeGreaterThan(1e-8)
    const abateri = granite(program, rez).map((g) => invariant(alg, program, rez, intrari, g.pas)!.abatere)
    expect(abateri).toHaveLength(4)
    expect(Math.max(...abateri)).toBeLessThan(1e-12)
  })
})

describe('verificarea lui IT_QR2E', () => {
  it('dă un număr pe fiecare rând și când produsul dintre mărimea lui H și cea a termenilor lui M iese 0', () => {
    const alg = algoritm('IT_QR2E')!
    // H are ordinul 2⁻⁴⁰⁰, iar termenii lui M, 2⁻⁸⁰⁰: 2⁻¹²⁰⁰ nu încape în dubla precizie
    const intrari = { H: [[4, 1, 2], [3, 1, -1], [0, 1, 1]].map((l) => l.map((x) => x * 2 ** -400)) }
    const rez = urma(parseaza(alg.sursa), intrari)
    expect(verifica(alg, intrari, rez.stare, rez.scalari).filter((r) => !Number.isFinite(r.valoare)).map((r) => r.text.ro)).toEqual([])
  })
})

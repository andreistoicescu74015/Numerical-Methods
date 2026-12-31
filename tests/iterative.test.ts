// Metodele iterative pentru Ax = b: ce verifică rularea lor și ce arată matricele din formulă.
import { describe, expect, it } from 'vitest'
import { algoritm } from '../src/biblioteca'
import type { Valori } from '../src/biblioteca/fisa'
import { stareLa, urma } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { verifica } from '../src/motor/verificare'
import { matriceIteratie, razaSpectrala } from '../src/natura'
import { vederi } from '../src/vederi'

const ruleaza = (id: string, valori: Valori) => {
  const alg = algoritm(id)!
  const program = parseaza(alg.sursa)
  return { alg, program, rez: urma(program, valori) }
}
// un exemplu al fișei, după id
const exemplu = (id: string, cheie: string): Valori => algoritm(id)!.fisa!.exemple.find((e) => e.id === cheie)!.valori
// x și reziduul relativ la pornire și după fiecare trecere
const treceri = (id: string, valori: Valori) => {
  const { rez } = ruleaza(id, valori)
  return { rez, x: rez.pasi.flatMap((p, k) => (p.iteratie ? [[...stareLa(rez, k).x.d]] : [])), e: rez.pasi.flatMap((p) => p.iteratie?.stanga ?? []) }
}
const cifre = (x: number, c = 3) => Number(x.toPrecision(c))
const pornire = (id: string): Valori => Object.fromEntries(algoritm(id)!.intrari.map((i) => [i.nume, i.exemplu]))

describe('verificarea unei metode iterative', () => {
  it('promite testul de oprire; distanța până la soluția directă este o eroare, nu un reziduu și nici o valoare de citit', () => {
    for (const id of ['JACOBI', 'GS', 'KACZMARZ']) {
      const { alg, rez } = ruleaza(id, pornire(id))
      const randuri = verifica(alg, pornire(id), rez.stare, rez.scalari)
      expect(randuri.map((r) => r.fel), id).toEqual(['reziduu', 'valoare', 'eroare'])
      expect(randuri[0].valoare, id).toBeLessThanOrEqual(randuri[0].prag!)
    }
  })
})

describe('matricele din formula unei metode iterative', () => {
  it('B și c lipsesc când A are un zero pe diagonală: D și L nu au inversă, iar grilele ar arăta ∞', () => {
    for (const id of ['JACOBI', 'GS']) {
      const numele = (v: Valori) => {
        const { alg, program, rez } = ruleaza(id, v)
        return rez.pasi.map((_, k) => vederi(alg, program, rez, v, k).map((x) => x.nume).join())
      }
      expect(new Set(numele(exemplu(id, 'zero-pe-diagonala'))), id).toEqual(new Set(['']))
      expect(new Set(numele(pornire(id))), id).toEqual(new Set(['B,c']))
    }
  })
})

describe('numerele din explicațiile exemplelor', () => {
  it('Jacobi pe [2 1; 5 7]: 12 treceri, cu reziduul înmulțit cu 5/14 la fiecare două', () => {
    const { rez, x, e } = treceri('JACOBI', pornire('JACOBI'))
    expect(rez.scalari.k).toBe(12)
    expect(x[1]).toEqual([5, expect.closeTo(8 / 7, 12)])
    expect(x[2]).toEqual([expect.closeTo(69 / 14, 12), expect.closeTo(-12 / 7, 12)])
    expect(x[12].map((v) => cifre(v, 4))).toEqual([7.098, -3.213])
    expect(e.slice(0, 5).map((v) => cifre(v))).toEqual([0.473, 1.17, 0.169, 0.419, 0.0604])
    for (let k = 2; k < e.length; k++) expect(e[k] / e[k - 2]).toBeCloseTo(5 / 14, 9)
  })

  it('Jacobi: cu ecuațiile schimbate între ele, sistemul cu un zero pe diagonală se rezolvă în două treceri', () => {
    const v = exemplu('JACOBI', 'zero-pe-diagonala') as { A: number[][]; b: number[] }
    const { rez, x } = treceri('JACOBI', { ...v, A: [...v.A].reverse(), b: [...v.b].reverse() })
    expect([rez.final, rez.scalari.k, x.at(-1)]).toEqual(['gata', 2, [1, 1]])
  })
  it('Gauss-Seidel pe [16 3; 7 -11]: 7 treceri, iar de la a doua reziduul scade de 8.4 ori', () => {
    const { rez, x, e } = treceri('GS', pornire('GS'))
    expect(rez.scalari.k).toBe(7)
    expect([x[1], x[2], x[7]].map((l) => l.map((v) => cifre(v, 4)))).toEqual([[0.5, -0.8636], [0.8494, -0.6413], [0.8122, -0.665]])
    for (let k = 2; k < e.length; k++) expect(cifre(e[k - 1] / e[k], 2)).toBe(8.4)
    expect(treceri('GS', exemplu('GS', 'pozitiv-definita')).rez.scalari.k).toBe(70)
    const v = exemplu('GS', 'zero-pe-diagonala') as { A: number[][]; b: number[] }
    expect(treceri('GS', { ...v, A: [...v.A].reverse(), b: [...v.b].reverse() }).rez.scalari.k).toBe(1)
  })

  it('labirintul: 18 treceri; chiar sărind peste zerouri, ele costă mai mult decât S_GPP', () => {
    const v = exemplu('GS', 'labirint')
    const { rez, x } = treceri('GS', v)
    const A = v.A as number[][]
    const direct = ruleaza('S_GPP', v).rez
    expect([rez.scalari.k, rez.flopi, direct.flopi]).toEqual([18, 7961, 805])
    expect(Math.max(...x[18].map((t, i) => Math.abs(t - direct.stare.x.d[i])))).toBeLessThan(1.2e-4)
    expect([x[18][0], x[18][7], x[18][8]].map((t) => t.toFixed(2))).toEqual(['0.09', '0.52', '0.52'])
    // o trecere care sare peste zerouri: o înmulțire și o scădere de element nenul, o împărțire pe linie
    const nenule = A.flat().filter((t) => t !== 0).length
    expect([100 - nenule, 2 * (nenule - 10) + 10, 18 * 82]).toEqual([54, 82, 1476])
    expect(A.every((l, i) => l.every((t, j) => t === A[j][i]))).toBe(true)
  })

  it('Gauss-Seidel față de Jacobi: raza spectrală la pătrat la două necunoscute, dar nu la mai multe', () => {
    const rho = (A: number[][], metoda: 'jacobi' | 'gs') => razaSpectrala(matriceIteratie(A, metoda))
    for (const A of [[[2, 1], [5, 7]], [[16, 3], [7, -11]], [[1, 2], [3, 1]]]) expect(rho(A, 'gs')).toBeCloseTo(rho(A, 'jacobi') ** 2, 3)
    const A = [[1, 2, -2], [1, 1, 1], [2, 2, 1]]
    expect([rho(A, 'jacobi'), cifre(rho(A, 'gs'))]).toEqual([0, 2])
    // același sistem, aceeași toleranță: 12 treceri Jacobi, 6 Gauss-Seidel
    expect(treceri('GS', pornire('JACOBI')).rez.scalari.k).toBe(6)
  })
})

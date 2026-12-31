// Metodele iterative pentru Ax = b: ce verifică rularea lor și ce arată matricele din formulă.
import { describe, expect, it } from 'vitest'
import { algoritm } from '../src/biblioteca'
import type { Valori } from '../src/biblioteca/fisa'
import { stareLa, urma } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { verifica } from '../src/motor/verificare'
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
    for (const id of ['JACOBI']) {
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
})

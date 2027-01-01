// Faptele pe care se sprijina textul "Când îl alegi" al lui MPI_C, dupa regula din alegere.test.ts: testul tine textul intreg, in
// amandoua limbile, deci unul schimbat pica si faptul lui se verifica din nou.
import { describe, expect, it } from 'vitest'
import { algoritm } from '../src/biblioteca'
import type { Intrari } from '../src/motor/interpretor'
import { cuSpectru, generator, peVector, ruleaza, vec, vector } from './ajutor'

describe('deplasarea constantă', () => {
  it('MPI_C: ajunge la valoarea proprie cea mai apropiată de μ, iar MPI uneori la alta; cu μ departe, MPI face de regulă mai puține iterații', () => {
    const { alegere } = algoritm('MPI_C')!.fisa!
    expect([alegere!.ro, alegere!.en]).toEqual([
      'Când se știe o aproximare μ a valorii proprii căutate: de regulă ajunge la cea mai apropiată de μ, dacă este una singură. MPI poate găsi alta, dar, cu μ departe, face de regulă mai puține iterații.',
      'When an approximation μ of the sought eigenvalue is known: as a rule it reaches the one closest to μ, if only one is. MPI may find another, but with μ far away it takes, as a rule, fewer iterations.',
    ])
    const rnd = generator(2027)
    const gasita = (id: string, intrari: Intrari) => {
      const rez = ruleaza(id, intrari)
      const y = vec(rez, 'y')
      return { gata: rez.final === 'gata', i: rez.scalari.i, lambda: peVector(intrari.A as number[][], y).reduce((s, x, k) => s + x * y[k], 0) }
    }
    // valorile proprii 1, 2, ..., n, iar μ in dreapta lui k: la 0.1 de el, apoi la 0.4, aproape de mijlocul drumului pana la k + 1
    const numar = { rulari: 0, alta: 0, maiPutine: 0 }
    for (let n = 2; n <= 6; n++)
      for (let k = 1; k < n; k++)
        for (let runda = 0; runda < 2; runda++) {
          const A = cuSpectru(Array.from({ length: n }, (_, j) => j + 1), rnd)
          const intrari = { A, y: vector(n, rnd), tol: 1e-10, maxiter: 400 }
          const [aproape, departe, mpi] = [gasita('MPI_C', { ...intrari, μ: k + 0.1 }), gasita('MPI_C', { ...intrari, μ: k + 0.4 }), gasita('MPI', intrari)]
          expect([aproape.gata, departe.gata, mpi.gata], `n = ${n}, k = ${k}`).toEqual([true, true, true])
          expect([aproape.lambda, departe.lambda], `n = ${n}, k = ${k}`).toEqual([expect.closeTo(k, 3), expect.closeTo(k, 3)])
          numar.rulari++
          if (Math.abs(mpi.lambda - k) > 1e-3) numar.alta++
          if (mpi.i < departe.i) numar.maiPutine++
        }
    expect([numar.alta > 0, numar.maiPutine > 0.9 * numar.rulari], JSON.stringify(numar)).toEqual([true, true])
    // doua la aceeasi distanta de μ: nu ajunge la niciuna
    expect(ruleaza('MPI_C', { A: [[2, 1], [1, 2]], y: [1, 0], μ: 2, tol: 1e-10, maxiter: 50 }).final).toBe('stop')
  })
})

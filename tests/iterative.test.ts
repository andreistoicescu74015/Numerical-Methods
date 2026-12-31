// Metodele iterative pentru Ax = b: ce verifică rularea lor și ce arată matricele din formulă.
import { describe, expect, it } from 'vitest'
import { algoritm } from '../src/biblioteca'
import type { Valori } from '../src/biblioteca/fisa'
import { urma } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { verifica } from '../src/motor/verificare'

const ruleaza = (id: string, valori: Valori) => {
  const alg = algoritm(id)!
  const program = parseaza(alg.sursa)
  return { alg, program, rez: urma(program, valori) }
}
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

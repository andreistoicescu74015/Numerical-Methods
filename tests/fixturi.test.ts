// Oracolul Python si fixture-urile, cate un fisier pe algoritm: fiecare algoritm din biblioteca
// are oracolul lui (python/mn/alg/<ID>.py) si cazurile lui (tests/fixtures/<ID>.json), si niciun
// fisier nu ramane fara pereche.
import { describe, expect, it } from 'vitest'
import { BIBLIOTECA } from '../src/biblioteca'
import fixturi, { FIXTURI } from './fixturi'

// modulele oracol; cele cu numele inceput cu "_" tin ce impart oracolele
const ORACOLE = Object.keys(import.meta.glob('../python/mn/alg/*.py'))
  .map((cale) => cale.slice('../python/mn/alg/'.length, -'.py'.length))
  .filter((nume) => !nume.startsWith('_'))

describe('fixture-urile oracolului Python', () => {
  it('fiecare algoritm din bibliotecă are un modul oracol și un fișier de fixture, și invers', () => {
    const ids = BIBLIOTECA.map((a) => a.id).sort()
    expect([...ORACOLE].sort()).toEqual(ids)
    expect(Object.keys(FIXTURI).sort()).toEqual(ids)
  })

  it('un fișier de fixture ține doar cazurile algoritmului din numele lui, cel puțin unul, fiecare cu intrări și ieșiri', () => {
    for (const [id, cazuri] of Object.entries(FIXTURI)) {
      expect(cazuri.length, id).toBeGreaterThan(0)
      for (const caz of cazuri) {
        expect(caz.algoritm, `${id}: ${caz.descriere}`).toBe(id)
        expect(caz.descriere, id).toBeTruthy()
        expect(Object.keys(caz.intrari).length, `${id}: ${caz.descriere}`).toBeGreaterThan(0)
        expect(Object.keys(caz.iesiri).length, `${id}: ${caz.descriere}`).toBeGreaterThan(0)
      }
    }
  })

  it('testele primesc toate cazurile, din toate fișierele', () => {
    expect(fixturi.cazuri).toHaveLength(Object.values(FIXTURI).reduce((s, c) => s + c.length, 0))
    expect(new Set(fixturi.cazuri.map((c) => c.algoritm))).toEqual(new Set(Object.keys(FIXTURI)))
  })
})

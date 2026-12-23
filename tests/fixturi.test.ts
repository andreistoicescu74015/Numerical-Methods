// Oracolul Python si fixture-urile, cate un fisier pe algoritm: fiecare algoritm din biblioteca
// are oracolul lui (python/mn/alg/<ID>.py) si cazurile lui (tests/fixtures/<ID>.json), niciun
// fisier nu ramane fara pereche, iar cazurile sunt cele pe care oracolul le da acum.
import { spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { BIBLIOTECA } from '../src/biblioteca'
import fixturi, { FIXTURI, type Caz } from './fixturi'

const RADACINA = join(__dirname, '..')

// testul care ruleaza generatorul se sare cand nu exista Python cu NumPy
const faraPython = spawnSync('python', ['-c', 'import numpy'], { encoding: 'utf8' }).status !== 0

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

  it.skipIf(faraPython)('fișierele sunt la zi: oracolul dă și acum aceleași cazuri, cu aceleași intrări și aceleași rezultate (cere Python cu NumPy)', () => {
    // Generatorul scrie in tests/fixtures de langa folderul lui. O copie a lui, rulata cu oracolele din
    // arbore, scrie langa copie, in python/generat, pe care git il ignora: fisierele din arbore raman neatinse.
    const lucru = join(RADACINA, 'python', 'generat', 'fixturi')
    const generator = join(lucru, 'python', 'genereaza_fixturi.py')
    rmSync(lucru, { recursive: true, force: true })
    mkdirSync(join(lucru, 'python'), { recursive: true })
    copyFileSync(join(RADACINA, 'python', 'genereaza_fixturi.py'), generator)
    const python = spawnSync('python', ['-X', 'utf8', generator], { encoding: 'utf8', cwd: lucru, env: { ...process.env, PYTHONPATH: join(RADACINA, 'python') } })
    expect(python.status, python.stderr).toBe(0)
    const noi = join(lucru, 'tests', 'fixtures')
    const vechi = join(RADACINA, 'tests', 'fixtures')
    expect(readdirSync(vechi).sort()).toEqual(readdirSync(noi).sort())
    const citeste = (cale: string) => JSON.parse(readFileSync(cale, 'utf8')) as { sursa: string; cazuri: Caz[] }
    for (const fisier of readdirSync(noi)) {
      const nou = citeste(join(noi, fisier))
      // Intrarile sunt scrise in oracol, deci se compara exact. Un rezultat calculat poate avea alte ultime
      // cifre pe alt procesor (la MP, x64 si arm64 difera cu 6·10⁻¹⁷), deci se compara la 10 zecimale.
      const cazuri = nou.cazuri.map((c) => ({ ...c, iesiri: JSON.parse(JSON.stringify(c.iesiri), (_, v) => (typeof v === 'number' ? expect.closeTo(v, 10) : v)) }))
      expect(citeste(join(vechi, fisier)), `${fisier} nu e la zi; se scrie din nou cu "npm run fixturi"`).toEqual({ ...nou, cazuri })
    }
  })
})

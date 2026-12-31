// Exercitiile de adaptare: solutia fiecaruia trece toate cerintele, algoritmul nemodificat nu trece
// (atinge zerourile si face mai multi flopi), iar o solutie gresita este prinsa.
import { describe, expect, it } from 'vitest'
import { ADAPTARI, verificaAdaptare } from '../src/adaptari'
import { algoritm } from '../src/biblioteca'
import { proprietati } from '../src/natura'
import { TIPARE, greseliSursa, greseliText, netradus, propozitii } from './tipare'

describe('exercițiile de adaptare la structură', () => {
  it('soluția fiecărui exercițiu dă același rezultat, atinge ținta de flopi și nu atinge zerourile', () => {
    for (const a of ADAPTARI) {
      const v = verificaAdaptare(a, a.solutie)
      expect(v.eroare, a.id).toBeUndefined()
      expect(v.corecte, a.id).toBe(v.intrari)
      // tinta este numarul exact de flopi al solutiei
      expect(v.flopi, a.id).toBe(v.tinta)
      expect(v.zerouriAtinse, a.id).toBe(0)
      expect(v.reusit, a.id).toBe(true)
    }
  })

  it('flopii și ținta se numără pe exemplul de pe ecran, nu pe cel al exercițiului', () => {
    for (const a of ADAPTARI) {
      const mare = a.aleatoare(7, () => 0.5)
      const v = verificaAdaptare(a, a.solutie, mare)
      const n = (mare[a.matrice] as number[][]).length
      expect(n, a.id).toBe(7)
      expect(v.tinta, a.id).toBe(a.tinta(7))
      expect(v.flopi, a.id).toBe(a.tinta(7))
    }
  })

  it('algoritmul de pornire, nemodificat, dă rezultatul corect, dar atinge zerourile și face mai mulți flopi', () => {
    for (const a of ADAPTARI) {
      const v = verificaAdaptare(a, algoritm(a.pornire)!.sursa)
      expect(v.corecte, a.id).toBe(v.intrari)
      expect(v.zerouriAtinse, a.id).toBeGreaterThan(0)
      expect(v.flopi, a.id).toBeGreaterThan(v.tinta)
      expect(v.reusit, a.id).toBe(false)
    }
  })

  it('o soluție care taie prea mult dă alt rezultat, deși rulează până la capăt cu mai puțini flopi; una care se oprește cu o eroare sau are o greșeală de sintaxă e semnalată', () => {
    // G pentru Hessenberg scurtat ca pentru o matrice tridiagonala: linia pivotului este plina, deci
    // elementele de dupa coloana k+1 raman neactualizate. Ruleaza pana la capat pe toate intrarile, face
    // mai putini flopi decat tinta si nu atinge zerourile: il respinge doar compararea rezultatului.
    const hess = ADAPTARI.find((a) => a.id === 'G-Hessenberg')!
    const scurta = hess.solutie.replace('    pentru j = k+1 : n', '    pentru j = k+1 : min(k+1, n)')
    const v = verificaAdaptare(hess, scurta)
    expect(v.eroare).toBeUndefined()
    expect(v.corecte).toBeLessThan(v.intrari)
    expect(v.flopi).toBeLessThan(v.tinta)
    expect(v.zerouriAtinse).toBe(0)
    expect(v.reusit).toBe(false)
    const tri = ADAPTARI.find((a) => a.id === 'G-tridiagonala')!
    // fara actualizarea liniei de sub pivot, pe una dintre intrari un pivot ramane zero
    const fara = tri.solutie.replace('            a_ij ← a_ij - μ_ik a_kj', '            a_ij ← a_ij')
    const oprita = verificaAdaptare(tri, fara)
    expect(oprita.eroare).toContain('împărțire la zero')
    expect(oprita.corecte).toBeLessThan(oprita.intrari)
    expect(oprita.reusit).toBe(false)
    expect(verificaAdaptare(tri, 'pentru k = 1 :').eroare).toBeTruthy()
  })

  it('textele nu numesc o pagină, un slide sau o sursă; problema din care vine exercițiul stă doar în rândul ei', () => {
    for (const a of ADAPTARI) {
      for (const t of [a.titlu, a.enunt, a.indiciu, a.tintaText]) for (const l of ['ro', 'en'] as const) expect(greseliText(t[l], l), a.id).toEqual([])
      for (const l of ['ro', 'en'] as const) expect(greseliSursa(a.curs[l], l), a.id).toEqual([])
      expect([a.curs.ro, a.curs.en], a.id).toEqual([expect.stringMatching(/^cartea cursului, Problema \d+\.\d+ [a-z]$/), expect.stringMatching(/^the course book, Problem \d+\.\d+ [a-z]$/)])
      for (const t of [a.titlu, a.enunt, a.curs, a.indiciu, a.tintaText]) {
        expect(`${t.ro} ${t.en}`, a.id).not.toMatch(TIPARE.stil)
        expect([netradus(t), propozitii(t.en).length], `${a.id}: ${t.ro}`).toEqual([false, propozitii(t.ro).length])
      }
    }
  })

  it('exemplele afișate au structura cerută și submatricele lider nesingulare unde se cere', () => {
    for (const a of ADAPTARI) {
      const M = a.exemplu[a.matrice] as number[][]
      M.forEach((l, i) => l.forEach((x, j) => (a.zero(i + 1, j + 1) ? expect(x, `${a.id} (${i + 1}, ${j + 1})`).toBe(0) : null)))
      if (a.pornire === 'G') expect(proprietati(M).map((p) => p.cheie), a.id).toContain('propLider')
    }
  })
})

// Legăturile unei noțiuni: aceleași date citite din amândouă capetele, fiecare cu ținta ei, pe toate noțiunile.
import { describe, expect, it } from 'vitest'
import { BIBLIOTECA } from '../src/biblioteca'
import { CAPITOLELE } from '../src/capitole'
import { legaturi } from '../src/legaturi-notiuni'
import { NOTIUNI, notiune } from '../src/notiuni'

const TOATE = NOTIUNI.map((n) => ({ id: n.id, ...legaturi(n.id) }))
const dupaId = new Map(TOATE.map((l) => [l.id, l]))
const ORDINEA = CAPITOLELE.flatMap((c) => c.sectiuni.flatMap((s) => s.notiuni))

describe('legăturile unei noțiuni', () => {
  it('fiecare duce la o noțiune sau la un algoritm care există, o singură dată, și niciodată la ea însăși', () => {
    for (const { id, sprijina, duceLa, algoritmi } of TOATE) {
      for (const lista of [sprijina, duceLa]) {
        expect(lista.filter((x) => !notiune(x) || x === id), id).toEqual([])
        expect(new Set(lista).size, id).toBe(lista.length)
      }
      expect(algoritmi.filter((a) => !BIBLIOTECA.some((x) => x.id === a)), id).toEqual([])
    }
  })

  it('"se sprijină pe" și "duce la" sunt aceleași perechi, citite din cele două capete', () => {
    const perechi = (din: 'sprijina' | 'duceLa') => TOATE.flatMap((l) => l[din].map((x) => (din === 'sprijina' ? `${l.id} pe ${x}` : `${x} pe ${l.id}`))).sort()
    expect(perechi('duceLa')).toEqual(perechi('sprijina'))
    expect(perechi('sprijina').length).toBe(NOTIUNI.reduce((s, n) => s + n.cere.length, 0))
    expect(dupaId.get('triunghiulara')!.duceLa).toContain('banda')
    expect(dupaId.get('banda')!.sprijina).toContain('triunghiulara')
  })

  it('"duce la" începe cu ce urmează după ea în capitole, apoi se întoarce la început', () => {
    const n = ORDINEA.length
    for (const { id, duceLa } of TOATE) {
      const departe = duceLa.map((x) => (ORDINEA.indexOf(x) - ORDINEA.indexOf(id) + n) % n)
      expect(departe, id).toEqual([...departe].sort((a, b) => a - b))
    }
    // eliminarea este în capitolul III, iar banda, care se sprijină pe ea, în I
    const { duceLa } = dupaId.get('eliminare')!
    expect(duceLa[0]).toBe('ite')
    expect(duceLa.indexOf('factorizare')).toBeGreaterThan(0)
    expect(duceLa.indexOf('banda')).toBeGreaterThan(duceLa.indexOf('factorizare'))
  })

  it('fiecare noțiune are un loc într-un capitol, în secțiunea care o numește', () => {
    for (const { id, loc } of TOATE) {
      expect(loc, id).toBeDefined()
      expect(loc.sectiune.notiuni, id).toContain(id)
      expect(CAPITOLELE.find((c) => c.curs === loc.curs)!.sectiuni, id).toContain(loc.sectiune)
    }
    const { curs, sectiune } = dupaId.get('banda')!.loc
    expect([curs, sectiune.id]).toEqual(['I', 'zerouri'])
  })

  it('algoritmii sunt cei care o numesc în fișă sau la o etapă, în ordinea bibliotecii', () => {
    for (const a of BIBLIOTECA) for (const { id, algoritmi } of TOATE) expect(algoritmi.includes(a.id), `${id}, ${a.id}`).toBe(a.notiuni.includes(id))
    for (const { id, algoritmi } of TOATE) expect(algoritmi, id).toEqual(BIBLIOTECA.map((a) => a.id).filter((a) => algoritmi.includes(a)))
    // la GPP pivotul este numit doar de o etapă
    expect(BIBLIOTECA.find((a) => a.id === 'GPP')!.fisa!.notiuni).not.toContain('pivot')
    expect(dupaId.get('pivot')!.algoritmi).toContain('GPP')
  })
})

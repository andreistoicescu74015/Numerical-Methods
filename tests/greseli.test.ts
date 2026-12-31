// Greselile surselor, din toate cele trei locuri in care se scriu: fisele algoritmilor, notiunile si lista celor fara
// loc. Se ruleaza pe tot ce aduna src/toate-greselile.ts, deci un algoritm sau o notiune noua nu cere nicio schimbare aici.
import { describe, expect, it } from 'vitest'
import { BIBLIOTECA } from '../src/biblioteca'
import { FARA_LOC, type Greseala } from '../src/greseli'
import { NOTIUNI } from '../src/notiuni'
import type { Sursa } from '../src/surse'
import TITLURI from '../src/titluri-slide.json'
import { despreEvaluare, greseli, loculAratat } from '../src/toate-greselile'
import { TIPARE, autoriNumiti, greseliSursa, intreaga } from './tipare'

// fiecare greseala asa cum este scrisa, cu locul din aplicatie de care tine
const SCRISE: [string, Greseala][] = [
  ...BIBLIOTECA.flatMap((a) => (a.fisa?.fataDeSursa ?? []).flatMap((d): [string, Greseala][] => (d.greseala ? [[`algoritmul ${a.id}`, d.greseala]] : []))),
  ...NOTIUNI.flatMap((n) => (n.greseli ?? []).map((g): [string, Greseala] => [`noțiunea ${n.id}`, g])),
  ...FARA_LOC.map((g): [string, Greseala] => ['fără loc', g]),
]
const LIMBI = ['ro', 'en'] as const
const citate = (t: string) => [...t.matchAll(/"([^"]+)"/g)].map((m) => m[1])
// sursa omite ceva: nu este niciun fragment de citat, iar textul spune ce lipseste
const omisiune = (g: Greseala) => /(?<!\p{L})lipse(?:ște|sc)(?!\p{L})/u.test(g.scrie.ro) && /(?<!\p{L})(?:is|are) missing(?!\p{L})/u.test(g.scrie.en)

describe('toate greșelile surselor', () => {
  it('fiecare apare o dată, sub sursa ei, cu algoritmul sau noțiunea la care se vede', () => {
    expect([BIBLIOTECA.some((a) => a.fisa?.fataDeSursa.some((d) => d.greseala)), NOTIUNI.some((n) => n.greseli), FARA_LOC.length > 0]).toEqual([true, true, true])
    const adunate = greseli().flatMap((s) => s.greseli.map((g) => ({ ...g, sursa: s.sursa })))
    expect(adunate.length).toBe(SCRISE.length)
    for (const [unde, { loc, scrie, corect }] of SCRISE) {
      const aici = adunate.filter((x) => x.scrie === scrie)
      expect(aici, `${unde}: ${scrie.ro}`).toEqual([{ sursa: loc.doc === 'slide' ? loc.curs : loc.doc, loc: loculAratat(loc), scrie, corect, la: expect.toSatisfy((la) => (la ? `${la.fel === 'algoritm' ? 'algoritmul' : 'noțiunea'} ${la.id}` : 'fără loc') === unde) }])
    }
  })

  it('sursele vin în ordinea cursurilor, apoi cartea, seminarul și laboratorul, fiecare cu cel puțin o greșeală', () => {
    const ordinea = ['I', 'II', 'III', 'IV', 'V', 'VI', 'carte', 'seminar', 'laborator']
    const surse = greseli().map((s) => s.sursa)
    expect(surse).toEqual(ordinea.filter((s) => surse.some((x) => x === s)))
    for (const s of greseli()) expect(s.greseli.length, s.sursa).toBeGreaterThan(0)
    expect(greseli().find((s) => s.sursa === 'III')!.titlu).toEqual({ ro: 'Cursul III', en: 'Course III' })
  })

  it('locul arătat este cursul cu titlul slide-ului; la carte și la seminar, numărul', () => {
    const slide = (titlu: string): Sursa => ({ doc: 'slide', curs: 'III', titlu })
    expect(loculAratat(slide('Metoda Jacobi'))).toEqual({ ro: 'Cursul III, "Metoda Jacobi"', en: 'Course III, "Metoda Jacobi"' })
    expect(loculAratat(slide('"radicalul" unei matrice')).ro).toBe('Cursul III, "\'radicalul\' unei matrice"')
    expect(loculAratat({ doc: 'carte', loc: 'Tabelul 4.1' })).toEqual({ ro: 'Cartea cursului, Tabelul 4.1', en: 'The course book, Table 4.1' })
    expect(loculAratat({ doc: 'seminar', nr: 2, loc: 'Problema 2.5' }).en).toBe('Seminar 2, Problem 2.5')
  })

  it('titlul unui slide despre evaluare nu se arată: rămâne doar cursul', () => {
    for (const titlu of ['Teme colocviu - cerinta', 'COLOCVIUL', 'Examenul', 'Nota', 'NOTĂ', 'Colloquium', 'Exam - topics', 'Final examination', 'Grades']) expect(loculAratat({ doc: 'slide', curs: 'IV', titlu }), titlu).toEqual({ ro: 'Cursul IV', en: 'Course IV' })
    // dintre titlurile celor sase cursuri, doar acestea
    expect(Object.values(TITLURI).flat().filter(despreEvaluare)).toEqual(['Algoritmii ce trebuie invatati pentru examen', 'Teme colocviu - cerinta', 'Tema - colocviu', 'Algoritmii ce trebuie invatati pentru examen: inmultire'])
  })

  it('titlul unei teme nu se arată: spune ce este de făcut, nu despre ce este', () => {
    const ascuns = (titlu: string) => loculAratat({ doc: 'slide', curs: 'II', titlu }).ro === 'Cursul II'
    for (const titlu of ['Tema', 'TEMĂ', 'Tema - Banach inversion lemma', 'Exemplu reflector - tema']) expect(ascuns(titlu.normalize('NFC')), titlu).toBe(true)
    expect(Object.values(TITLURI).flat().filter((x) => ascuns(x) && !despreEvaluare(x))).toEqual(['Tema - Banach inversion lemma', 'Exemplu reflector - tema', 'Tema - teorema Courant-Fischer - aplicatie', 'Tema'])
    // cuvantul intreg, nu o parte a altuia
    for (const titlu of ['Sisteme liniare de ecuatii', 'Teorema Courant-Fischer']) expect(ascuns(titlu), titlu).toBe(false)
    for (const s of greseli()) for (const g of s.greseli) expect(g.loc.ro).not.toMatch(/(?<!\p{L})tem[ae](?!\p{L})/iu)
  })

  it('niciun text arătat nu vorbește despre evaluare', () => {
    for (const s of greseli())
      for (const g of s.greseli)
        for (const t of [s.titlu, g.loc, g.scrie, g.corect]) {
          // "nota 11 din capitolul 4" este o notă a cărții
          expect(despreEvaluare(s.sursa === 'carte' ? t.ro.replace(/(?<!\p{L})nota(?!\p{L})/giu, '') : t.ro), t.ro).toBe(false)
          expect(despreEvaluare(t.en) || /\bgrade\b/i.test(t.en), t.en).toBe(false)
        }
  })
})

describe('forma unei greșeli', () => {
  it('are locul, ce scrie sursa și ce este corect, în propoziții întregi, în ambele limbi, fără pagini și fără cuvântul "slide"', () => {
    for (const n of NOTIUNI) if (n.greseli) expect(n.greseli.length, n.id).toBeGreaterThan(0)
    for (const [unde, g] of SCRISE) {
      for (const t of [g.scrie, g.corect]) {
        for (const l of LIMBI) {
          expect(greseliSursa(t[l], l), unde).toEqual([])
          expect(intreaga(t[l]), `${unde}: ${t[l]}`).toBe(true)
        }
        expect([t.ro.trim() !== '', t.en.trim() !== ''], unde).toEqual([true, true])
        expect(`${t.ro} ${t.en}`, unde).not.toMatch(TIPARE.stil)
        expect(autoriNumiti(t.en, 'en'), `${unde}: ${t.ro}`).toBe(autoriNumiti(t.ro, 'ro'))
      }
      expect(g.corect.ro, unde).not.toBe(g.scrie.ro)
    }
  })

  it('"corect" nu repetă eticheta "Corect" pe care o pune pagina', () => {
    for (const [unde, g] of SCRISE) for (const t of [g.corect.ro, g.corect.en]) expect(t, unde).not.toMatch(/^(?:(?:este|the|it is) )?corr?ect/i)
  })

  it('ce citează din sursă este la fel în ambele limbi', () => {
    for (const [unde, g] of SCRISE) expect(citate(g.scrie.en), unde).toEqual(citate(g.scrie.ro))
  })

  it('"scrie" are fragmentul greșit între ghilimele sau, la o omisiune, spune ce lipsește', () => {
    const faraCitat = SCRISE.filter(([, g]) => !citate(g.scrie.ro).length && !omisiune(g)).map(([unde, g]) => `${unde} | ${loculAratat(g.loc).ro} | ${g.scrie.ro.slice(0, 60)}`)
    expect(faraCitat, 'nu au citatul din sursă').toEqual([])
  })

  it('este scrisă o singură dată, chiar dacă o ating mai mulți algoritmi sau mai multe noțiuni', () => {
    const chei = SCRISE.map(([, g]) => JSON.stringify([g.loc, g.scrie.ro]))
    expect(chei.filter((c, k) => chei.indexOf(c) !== k)).toEqual([])
    // scrisa de doi autori, cu alte cuvinte in jur: acelasi loc, iar tot ce citeaza una este si in citatele celeilalte
    const lipite = (g: Greseala) => citate(g.scrie.ro).map((c) => c.replace(/\s+/g, ''))
    const cuprinsa = (a: Greseala, b: Greseala) => lipite(a).length > 0 && lipite(a).every((x) => lipite(b).some((y) => y.includes(x)))
    const perechi = SCRISE.flatMap(([unde, g], k) =>
      SCRISE.slice(k + 1)
        .filter(([, h]) => JSON.stringify(g.loc) === JSON.stringify(h.loc) && (cuprinsa(g, h) || cuprinsa(h, g)))
        .map(([altul]) => `${unde} și ${altul}: ${g.scrie.ro}`),
    )
    expect(perechi).toEqual([])
  })
})

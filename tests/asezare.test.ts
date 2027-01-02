// Cum stau grilele în scenă: aceleași cazuri ca la 1440 și la 1280 de pixeli, unde scena are 38, respectiv 33 rem.
import { describe, expect, it } from 'vitest'
import { algoritm } from '../src/biblioteca'
import { latimeGrila } from '../src/componente/Grila'
import type { Intrari } from '../src/motor/interpretor'
import { asazaFormula, asazaRularea, type DeAsezat } from '../src/pagina/asezare'
import { deriva, latimiFormula } from '../src/pagina/deriva'
import { problema, rulata } from './rulare'

const LARG = 38
const INGUST = 33
const COMUTATOARE = { ro: 11.65, en: 13.65 }

function pagina(id: string, valori?: Intrari) {
  const r = rulata(problema(id, valori))
  const alg = algoritm(id)!
  const d = deriva(r, alg, 0)
  const grile = new Map([...d.latimi].map(([nume, latimi]): [string, DeAsezat] => [nume, { latimi, loc: d.margini.get(nume)?.loc }]))
  const formula = [...latimiFormula(r, alg, d.opriri).values()].map((latimi) => ({ latimi }))
  return { grile, formula, rulare: (loc: number, limba: 'ro' | 'en' = 'ro') => asazaRularea(grile, d.sistemulRularii, COMUTATOARE[limba], loc) }
}
const TRIDIAGONALA = [[1, 2, 0, 0, 0], [3, 1, 1, 0, 0], [0, 4, 1, 2, 0], [0, 0, 1, 3, 1], [0, 0, 0, 2, 1]]
const plina = (n: number) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 7 * n : ((3 * i + 5 * j) % 11) - 5)))

describe('grilele algoritmului', () => {
  it('trei linii: celule obișnuite și comutatoarele la dreapta, la amândouă lățimile', () => {
    for (const loc of [LARG, INGUST]) expect(pagina('GPP').rulare(loc)).toEqual({ compacta: false, spatiu: 1.25, randuri: false, derulata: null, alaturi: true })
    // în engleză comutatoarele sunt mai late: grilele se apropie ca ele să rămână alături
    const en = pagina('GPP').rulare(INGUST, 'en')
    expect([en.alaturi, en.compacta]).toEqual([true, false])
    expect(en.spatiu).toBeLessThan(1.25)
  })

  it('cinci linii, cu p și b: comutatoarele trec deasupra, iar la 1280 celulele se micșorează', () => {
    // GPP nu cere b; pe pagină studentul îl adaugă la intrări
    const p = pagina('GPP', { A: TRIDIAGONALA, b: [3, 5, 7, 5, 3] })
    expect(p.rulare(LARG)).toMatchObject({ compacta: false, alaturi: false, derulata: null })
    expect(p.rulare(INGUST)).toMatchObject({ compacta: true, alaturi: false, derulata: null })
  })

  it('un sistem: la 1280 grilele se apropie înainte să se micșoreze', () => {
    const j = pagina('JACOBI')
    expect(j.rulare(LARG)).toEqual({ compacta: false, spatiu: 1.25, randuri: false, derulata: null, alaturi: false })
    const ingust = j.rulare(INGUST)
    expect(ingust.compacta).toBe(false)
    expect(ingust.spatiu).toBeLessThan(1.25)
    // semnele ecuației și spațiul de lângă ele țin și ele loc: aceleași grile, fără ele, ar sta mai rar
    expect(asazaRularea(j.grile, null, COMUTATOARE.ro, INGUST).spatiu).toBeGreaterThan(ingust.spatiu)
  })

  it('un sistem oprit înainte să își creeze necunoscuta are și el trei grile de așezat', () => {
    // a_11 = 0, deci S_G se oprește la primul multiplicator; x stă gol între A și b
    const oprit = (n: number) => pagina('S_G', { A: Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i + j === 0 ? 0 : i === j ? n + 1 : 1))), b: Array.from({ length: n }, (_, i) => i + 1) })
    expect([...oprit(4).grile.keys()].sort()).toEqual(['A', 'b', 'x'])
    // comutatoarele stau lângă grile numai dacă încap toate trei: la 2 linii da, la 4 nu
    expect([oprit(2).rulare(INGUST).alaturi, oprit(4).rulare(INGUST).alaturi, oprit(4).rulare(LARG).alaturi, oprit(5).rulare(LARG).alaturi]).toEqual([true, false, true, false])
  })

  it('când nici celulele mici nu încap pe un rând, matricea cea mai lată se derulează în cutia ei, cât timp rămâne lizibilă', () => {
    const p = pagina('GPP', { A: plina(8), b: plina(8)[0] })
    expect(p.rulare(INGUST)).toEqual({ compacta: true, spatiu: 0.4, randuri: false, derulata: 'A', alaturi: false })
    // pe un telefon nu ar mai rămâne loc pentru ea: grilele trec pe mai multe rânduri
    expect(p.rulare(18)).toEqual({ compacta: true, spatiu: 0.75, randuri: true, derulata: null, alaturi: false })
  })

  it('o matrice cu mai puțin de 6 coloane rămâne întreagă: celelalte grile trec pe alt rând, cât timp ecuația încape pe al ei', () => {
    const peRanduri = { compacta: true, spatiu: 0.75, randuri: true, derulata: null, alaturi: false }
    // MPI, cu 4 linii: A, apoi B · z = y
    for (const loc of [LARG, INGUST]) expect(pagina('MPI').rulare(loc)).toEqual(peRanduri)
    // S_GPP: A · x = b, apoi p
    const sGpp = (n: number) => pagina('S_GPP', { A: plina(n), b: Array.from({ length: n }, (_, i) => i + 1) })
    expect(sGpp(5).rulare(LARG)).toEqual(peRanduri)
    // ecuația are nevoie și de semnele ei, și de spațiile de lângă ele: 1.2 + 4 · 0.6 rem
    const ecuatia = ['A', 'x', 'b'].reduce((s, nume) => s + latimeGrila(sGpp(5).grile.get(nume)!.latimi, sGpp(5).grile.get(nume)!.loc, true), 0)
    expect([3.5, 3.7].map((x) => sGpp(5).rulare(ecuatia + x).derulata)).toEqual(['A', null])
    // de la 6 în sus, A se derulează, și când singură pe rândul ei ar încăpea
    const sase = pagina('GPP', { A: plina(6), b: [1, 2, 3, 4, 5, 6] })
    expect(latimeGrila(sase.grile.get('A')!.latimi, sase.grile.get('A')!.loc, true)).toBeLessThan(INGUST)
    expect(sase.rulare(INGUST).derulata).toBe('A')
    // se derulează și una mai mică, dacă nu încape pe rândul ei: ecuația întreagă sau, pe un telefon, chiar matricea
    expect(sGpp(5).rulare(30).derulata).toBe('A')
    expect(pagina('G', { A: plina(5) }).rulare(18).derulata).toBe('A')
  })

  it('ce încape după regulă chiar încape: suma lățimilor și a spațiilor nu trece de scenă', () => {
    for (const id of ['G', 'S_GPP', 'QR', 'KACZMARZ', 'MP', 'MPI'])
      for (const loc of [20, INGUST, LARG, 60]) {
        const { grile, rulare } = pagina(id)
        const a = rulare(loc)
        const lat = [...grile.values()].reduce((s, g) => s + latimeGrila(g.latimi, g.loc, a.compacta), 0) + a.spatiu * (grile.size - 1)
        if (a.spatiu < 0.75 && !a.derulata) expect(lat, `${id}, ${loc}`).toBeLessThanOrEqual(loc)
        if (a.alaturi) expect(lat + COMUTATOARE.ro, `${id}, ${loc}`).toBeLessThanOrEqual(loc)
      }
  })
})

describe('matricele din formulă', () => {
  it('L, U și P: la 1440 fiecare cu textul ei dedesubt, la 1280 cu celule mici și cu textele sub toate', () => {
    const { formula } = pagina('GPP')
    expect(formula).toHaveLength(3)
    const larg = asazaFormula(formula, LARG)
    expect(larg).toMatchObject({ compacta: false, texte: 'sub' })
    expect(larg.spatiu).toBeGreaterThan(3)
    expect(asazaFormula(formula, INGUST)).toEqual({ compacta: true, spatiu: 1.6, texte: 'jos' })
  })

  it('B și c: rămâne loc la dreapta lor pentru texte, la amândouă lățimile', () => {
    for (const loc of [LARG, INGUST]) expect(asazaFormula(pagina('JACOBI').formula, loc)).toEqual({ compacta: false, spatiu: 1.6, texte: 'dreapta' })
  })

  it('una singură primește și ea un text mai lat decât ea doar când are loc; o grilă îngustă nu ține textul sub ea', () => {
    // 5 coloane de 7 caractere: 25.2 rem
    expect(asazaFormula([{ latimi: [7, 7, 7, 7, 7] }], 30)).toEqual({ compacta: false, spatiu: 1.6, texte: 'sub' })
    expect(asazaFormula([{ latimi: [1] }, { latimi: [7, 7, 7] }], 24)).toEqual({ compacta: false, spatiu: 1.6, texte: 'jos' })
  })
})

it('lățimile matricelor din formulă țin toată rularea: numele apar toate, cu cel mai lung text al fiecărei coloane', () => {
  const l = (id: string) => {
    const r = rulata(problema(id))
    const alg = algoritm(id)!
    return latimiFormula(r, alg, deriva(r, alg, 0).opriri)
  }
  // la început U este A, [0.01 1 1; 1 2 0; 2 0 1], iar la sfârșit are -0.5 și 1.245
  expect(l('GPP').get('U')).toEqual([4, 1, 5])
  expect([...l('GPP').keys()].sort()).toEqual(['L', 'P', 'U'])
  // la MPI matricea sistemului există doar în buclă
  expect(l('MPI').size).toBe(1)
  expect(l('LTRIS').size).toBe(0)
})

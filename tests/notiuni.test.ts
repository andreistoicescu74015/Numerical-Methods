// Notiunile adunate din src/notiuni/<grup>.ts: ordinea, grupurile, si id-urile de notiuni numite
// de o inregistrare a bibliotecii sau de campul `cere` al altei notiuni, care trebuie sa existe;
// graful `cere`, locurile din `sursa` si formulele asa cum le randeaza panoul.
import katex from 'katex'
import { describe, expect, it } from 'vitest'
import { BIBLIOTECA } from '../src/biblioteca'
import { bucatiFormula } from '../src/componente/Formula'
import { FARA_LOC, type Greseala } from '../src/greseli'
import { GRUPURI, NOTIUNI, notiune } from '../src/notiuni'
import { EXEMPLUL, randSursa } from '../src/notiuni/_sursa'
import { textSursa, type Sursa } from '../src/surse'
import TITLURI from '../src/titluri-slide.json'
import { TIPARE, autoriNumiti, greseliSursa, greseliText } from './tipare'

// Titlul scris aici si cel scos din PDF difera prin exponenti, semne si spatii.
const norma = (t: string) => t.replace(/[ᵐ×ˣⁿ]/g, (c) => ({ 'ᵐ': 'm', '×': 'x', 'ˣ': 'x', 'ⁿ': 'n' })[c]!).normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g, '')
const titluDinCurs = (s: Sursa) => s.doc !== 'slide' || (TITLURI as Record<string, string[]>)[s.curs].map(norma).includes(norma(s.titlu))
// un cuvant din `loc` fara forma engleza ar ramane in romana in interfata engleza
const ramasInRomana = (s: Sursa) => (textSursa(s).en.match(/[ăâîșț]\p{L}*|\p{L}*(?:ul|ele|iile)(?!\p{L})/giu) ?? [])

// greselile de la notiuni si cele fara loc, cu id-ul notiunii
const GRESELI: [string, Greseala][] = [...NOTIUNI.flatMap((n) => (n.greseli ?? []).map((g): [string, Greseala] => [n.id, g])), ...FARA_LOC.map((g): [string, Greseala] => ['fără loc', g])]

describe('noțiunile', () => {
  it('fiecare fișier din src/notiuni este un grup, iar noțiunile stau grup după grup, în ordinea grupurilor', () => {
    const fisiere = Object.keys(import.meta.glob('../src/notiuni/*.ts'))
      .map((cale) => cale.slice('../src/notiuni/'.length, -'.ts'.length))
      .filter((nume) => !nume.startsWith('_') && nume !== 'index')
    expect(GRUPURI.map((g) => g.id).sort()).toEqual(fisiere.sort())
    for (const g of GRUPURI) expect([g.titlu.ro, g.titlu.en].every(Boolean), g.id).toBe(true)
    // lista este grupurile puse cap la cap: cum o arata panoul, grup dupa grup
    expect(NOTIUNI.map((n) => n.id)).toEqual(GRUPURI.flatMap((g) => NOTIUNI.filter((n) => n.grup === g.id).map((n) => n.id)))
    expect(new Set(NOTIUNI.map((n) => n.id)).size).toBe(NOTIUNI.length)
    for (const n of NOTIUNI) expect(notiune(n.id), n.id).toBe(n)
  })

  it('fiecare noțiune numită de o înregistrare a bibliotecii există', () => {
    for (const alg of BIBLIOTECA) for (const id of alg.notiuni) expect(notiune(id), `${alg.id} numește noțiunea "${id}"`).toBeDefined()
  })

  it('"cere" numește alte noțiuni care există, fiecare o singură dată', () => {
    for (const n of NOTIUNI) {
      for (const id of n.cere) {
        expect(notiune(id), `${n.id} cere noțiunea "${id}"`).toBeDefined()
        expect(id, `${n.id} se cere pe ea însăși`).not.toBe(n.id)
      }
      expect(new Set(n.cere).size, n.id).toBe(n.cere.length)
    }
  })

  it('graful "cere" nu are cicluri', () => {
    // 1 = pe drumul curent, 2 = terminata; intoarce ciclul gasit, ca text
    const stare = new Map<string, number>()
    const drum: string[] = []
    const viziteaza = (id: string): string | null => {
      if (stare.get(id) === 2) return null
      if (stare.get(id) === 1) return [...drum.slice(drum.indexOf(id)), id].join(' > ')
      stare.set(id, 1)
      drum.push(id)
      for (const cerut of notiune(id)?.cere ?? []) {
        const ciclu = viziteaza(cerut)
        if (ciclu) return ciclu
      }
      drum.pop()
      stare.set(id, 2)
      return null
    }
    for (const n of NOTIUNI) expect(viziteaza(n.id), n.id).toBeNull()
  })

  it('într-un grup, o noțiune stă după cele din același grup pe care le cere: panoul se citește de sus în jos', () => {
    for (const g of GRUPURI) {
      const citite = new Set<string>()
      for (const n of NOTIUNI.filter((x) => x.grup === g.id)) {
        expect(n.cere.filter((id) => notiune(id)?.grup === g.id && !citite.has(id)), `${n.id} stă înaintea lor`).toEqual([])
        citite.add(n.id)
      }
    }
  })

  it('fiecare noțiune are un loc, afară de cea despre culorile aplicației', () => {
    expect(NOTIUNI.filter((n) => n.sursa.length === 0).map((n) => n.id)).toEqual(['culori'])
  })

  it('titlul fiecărui slide numit este al unui slide din cursul lui, iar locul are forma engleză', () => {
    for (const [id, s] of [...NOTIUNI.flatMap((n) => n.sursa.map((x): [string, Sursa] => [n.id, x])), ...GRESELI.map(([id, g]): [string, Sursa] => [id, g.loc])]) {
      expect(titluDinCurs(s), `${id}: ${JSON.stringify(s)}`).toBe(true)
      expect(ramasInRomana(s), `${id}: ${textSursa(s).en}`).toEqual([])
    }
  })

  it('un loc scris de două ori are alt "pentru"; exemplul din sursă cere un exemplu', () => {
    for (const n of NOTIUNI) {
      const chei = n.sursa.map((s) => JSON.stringify(s))
      expect(new Set(chei).size, n.id).toBe(chei.length)
      if (n.sursa.some((s) => s.pentru === EXEMPLUL)) expect(n.exemplu, n.id).toBeDefined()
    }
  })

  it('rândul "Sursa" strânge cursurile, spune fiecare loc o dată și nu arată pagini sau slide-uri', () => {
    const slide = (curs: 'I' | 'II' | 'IV', titlu: string) => ({ doc: 'slide' as const, curs, titlu })
    expect(randSursa([slide('II', 'b'), slide('I', 'a'), slide('II', 'c'), { doc: 'seminar', nr: 1, loc: 'secțiunea 1.1.2' }])).toEqual({
      ro: 'Cursurile I și II; Seminarul 1, secțiunea 1.1.2.',
      en: 'Courses I and II; Seminar 1, section 1.1.2.',
    })
    expect(randSursa([slide('IV', 'a'), { doc: 'carte', loc: 'secțiunea 3.8', pentru: { ro: 'Stabilitatea', en: 'Stability' } }, { ...slide('IV', 'b'), pentru: EXEMPLUL }]).ro).toBe('Cursul IV. Stabilitatea: cartea cursului, secțiunea 3.8. Exemplul: Cursul IV.')
    expect(randSursa([{ doc: 'carte', loc: 'Teorema 2.9' }]).ro).toBe('Cartea cursului, Teorema 2.9.')
    for (const n of NOTIUNI) for (const l of ['ro', 'en'] as const) expect(greseliSursa(randSursa(n.sursa)[l], l), n.id).toEqual([])
  })

  it('textele spun faptele ca atare, în ambele limbi: nicio sursă numită în afara rândului "Sursa"', () => {
    for (const n of NOTIUNI)
      for (const t of [n.titlu, n.text, ...(n.exemplu ? [n.exemplu] : []), ...(n.demonstratie ?? []).map((p) => p.text)]) {
        for (const l of ['ro', 'en'] as const) expect(greseliText(t[l], l), n.id).toEqual([])
        expect([t.ro.trim() !== '', t.en.trim() !== ''], n.id).toEqual([true, true])
        expect(`${t.ro} ${t.en}`, n.id).not.toMatch(TIPARE.stil)
        expect(autoriNumiti(t.en, 'en'), `${n.id}: ${t.ro}`).toBe(autoriNumiti(t.ro, 'ro'))
        // un exemplu porneste de la datele lui, nu de la locul din care este
        expect(`${t.ro} ${t.en}`, n.id).not.toMatch(/[Ee]xemplul din curs|course example/)
      }
  })

  it('o demonstrație spune întâi ce demonstrează, apoi are cel puțin doi pași, dintre care unul cu o formulă', () => {
    const cu = NOTIUNI.filter((n) => n.demonstratie)
    expect(cu.length).toBeGreaterThan(0)
    for (const n of cu) {
      expect(n.demonstratie![0].text.ro, n.id).toMatch(/^De demonstrat: /)
      expect(n.demonstratie![0].text.en, n.id).toMatch(/^To prove: /)
      expect(n.demonstratie!.length, n.id).toBeGreaterThan(2)
      expect(n.demonstratie!.some((p) => p.formula), n.id).toBe(true)
    }
  })

  it('o noțiune numită între ghilimele de un text există, cu titlul ei în limba textului', () => {
    const titluri = { ro: new Set(NOTIUNI.map((n) => n.titlu.ro)), en: new Set(NOTIUNI.map((n) => n.titlu.en)) }
    const numite = (t: string, l: 'ro' | 'en') => [...t.matchAll(l === 'ro' ? /noțiunea "([^"]+)"/g : /notion "([^"]+)"/g)].map((m) => m[1])
    for (const n of NOTIUNI) for (const l of ['ro', 'en'] as const) for (const titlu of numite(n.text[l], l)) expect(titluri[l].has(titlu), `${n.id}: ${titlu}`).toBe(true)
  })

  it('o greșeală a unei surse are locul, ce scrie și ce este corect, în ambele limbi, fără pagini și fără cuvântul "slide"', () => {
    expect(FARA_LOC.length).toBeGreaterThan(0)
    expect(NOTIUNI.some((n) => n.greseli)).toBe(true)
    for (const n of NOTIUNI) if (n.greseli) expect(n.greseli.length, n.id).toBeGreaterThan(0)
    for (const [id, g] of GRESELI) {
      for (const t of [g.scrie, g.corect]) {
        for (const l of ['ro', 'en'] as const) expect(greseliSursa(t[l], l), id).toEqual([])
        expect([t.ro.trim() !== '', t.en.trim() !== ''], id).toEqual([true, true])
        expect(`${t.ro} ${t.en}`, id).not.toMatch(TIPARE.stil)
        expect(autoriNumiti(t.en, 'en'), `${id}: ${t.ro}`).toBe(autoriNumiti(t.ro, 'ro'))
      }
      expect(g.corect.ro, id).not.toBe(g.scrie.ro)
    }
  })

  it('ce citează o greșeală din sursă este la fel în ambele limbi', () => {
    const citate = (t: string) => [...t.matchAll(/"([^"]+)"/g)].map((m) => m[1])
    expect(GRESELI.some(([, g]) => citate(g.scrie.ro).length > 0)).toBe(true)
    for (const [id, g] of GRESELI) expect(citate(g.scrie.en), id).toEqual(citate(g.scrie.ro))
  })

  it('o greșeală este scrisă o singură dată, chiar dacă o ating mai multe noțiuni', () => {
    const chei = GRESELI.map(([, g]) => JSON.stringify([g.loc, g.scrie.ro]))
    expect(chei.filter((c, k) => chei.indexOf(c) !== k)).toEqual([])
  })

  it('formula fiecărei noțiuni rămâne LaTeX valid în bucățile în care o taie panoul', () => {
    // panoul randeaza separat fiecare bucata dintre semnele "=" de pe primul nivel; un "=" lasat
    // in afara acoladelor intr-un mediu (cases, bmatrix) ar rupe mediul in doua
    for (const n of NOTIUNI)
      for (const bucata of [n.formula, ...(n.demonstratie ?? []).map((p) => p.formula)].flatMap((f) => (f ? bucatiFormula(f) : [])))
        expect(() => katex.renderToString(bucata, { throwOnError: true, trust: true, strict: false, displayMode: true }), `${n.id}: ${bucata}`).not.toThrow()
  })
})

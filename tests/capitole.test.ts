// Capitolele adunate din src/capitole/<curs>.ts: fiecare notiune la locul ei, in ordinea in care se sprijina una pe
// alta, algoritmii cursului asezati pe sectiuni si textele de legatura in cele doua limbi.
import { describe, expect, it } from 'vitest'
import { BIBLIOTECA, CAPITOLE, algoritm } from '../src/biblioteca'
import { CAPITOLELE, CURSURI, cuAlgoritmi, type Capitolul, type Curs, type FisierCapitol, type SectiuneCapitol } from '../src/capitole'
import { NOTIUNI, notiune, type Notiune } from '../src/notiuni'
import { TIPARE, autoriNumiti, greseliText, netradus, propozitii } from './tipare'

// fisierele, cum sunt scrise: in ele un algoritm este la o sectiune doar daca ea il numeste
const FISIERE = import.meta.glob<FisierCapitol>(['../src/capitole/*.ts', '!../src/capitole/_*.ts', '!../src/capitole/index.ts'], { eager: true, import: 'default' })
const SECTIUNI = CAPITOLELE.flatMap((c) => c.sectiuni.map((s): [string, SectiuneCapitol] => [`${c.curs}, ${s.id}`, s]))
const cursul = (capitol: string) => CAPITOLE.find((c) => c.id === capitol)?.curs

// Cate notiuni monteaza deodata pagina, care deschide o sectiune o data. Un capitol are zeci de notiuni, iar
// toate la un loc, cu formulele lor, incarca pagina la fiecare desenare.
const CEL_MULT = 8

type DeAsezat = Pick<Notiune, 'id' | 'sursa' | 'cere'>
type Asezate = { curs: Curs; sectiuni: Pick<SectiuneCapitol, 'notiuni'>[] }[]

// Capitolul unei notiuni este cel al primului slide din `sursa`. Un curs fara fisier de capitol nu se judeca: o
// notiune care are un loc in el il poate astepta, chiar daca primul ei slide este din alt curs. O notiune fara niciun
// slide sta la capitolul in care este nevoie de ea si asteapta cat timp nu sunt scrise toate.
function gresitAsezate(notiuni: DeAsezat[], capitole: Asezate): string[] {
  const scris = (c: Curs) => capitole.some((x) => x.curs === c)
  return notiuni.flatMap((n) => {
    const unde = capitole.flatMap((c) => c.sectiuni.flatMap((s) => s.notiuni.filter((id) => id === n.id).map(() => c.curs)))
    const cursuri = n.sursa.flatMap((s) => (s.doc === 'slide' ? [s.curs] : []))
    if (unde.length > 1) return [`${n.id}: de ${unde.length} ori`]
    if (unde.length === 0) return (cursuri.length ? cursuri : CURSURI).every(scris) ? [`${n.id}: în nicio secțiune`] : []
    return cursuri.length && scris(cursuri[0]) && unde[0] !== cursuri[0] ? [`${n.id}: în capitolul ${unde[0]}, deși primul slide este din cursul ${cursuri[0]}`] : []
  })
}

// legaturile `cere` calcate inauntrul unui capitol
function inainteaCelorCerute(notiuni: DeAsezat[], capitole: Asezate): string[] {
  const cere = new Map(notiuni.map((n) => [n.id, n.cere]))
  return capitole.flatMap((c) => {
    const ordinea = c.sectiuni.flatMap((s) => s.notiuni)
    return ordinea.flatMap((id, k) => (cere.get(id) ?? []).filter((x) => ordinea.indexOf(x) > k).map((x) => `${c.curs}: ${id} înaintea lui ${x}`))
  })
}

describe('capitolele', () => {
  it('fiecare fișier din src/capitole este un capitol, în ordinea cursurilor, cu titlul din catalogul algoritmilor', () => {
    const cursuri = Object.keys(FISIERE).map((cale) => cale.slice('../src/capitole/'.length, -'.ts'.length))
    expect(CAPITOLELE.map((c) => c.curs)).toEqual(CURSURI.filter((c) => cursuri.includes(c)))
    expect(cursuri.length).toBeGreaterThan(0)
    expect(CAPITOLELE.length).toBe(cursuri.length)
    for (const c of CAPITOLELE) {
      const catalog = CAPITOLE.find((x) => x.curs === c.curs)
      if (catalog) expect(c.titlu, c.curs).toBe(catalog.titlu)
    }
  })

  it('fiecare noțiune a unui curs cu capitol este într-o singură secțiune, a capitolului ei', () => {
    for (const [unde, s] of SECTIUNI) for (const id of s.notiuni) expect(notiune(id), `${unde}: ${id}`).toBeDefined()
    expect(gresitAsezate(NOTIUNI, CAPITOLELE)).toEqual([])
  })

  it('într-un capitol, o noțiune vine după cele pe care se sprijină', () => {
    expect(inainteaCelorCerute(NOTIUNI, CAPITOLELE)).toEqual([])
  })

  it('un curs fără fișier de capitol nu se judecă, iar o greșeală de așezare se vede', () => {
    const slide = (...cursuri: Curs[]): DeAsezat['sursa'] => cursuri.map((curs) => ({ doc: 'slide', curs, titlu: 'x' }))
    const carte: DeAsezat['sursa'] = [{ doc: 'carte', loc: 'secțiunea 1' }]
    const n = (id: string, sursa: DeAsezat['sursa'], cere: string[] = []): DeAsezat => ({ id, sursa, cere })
    const capitole: Asezate = [
      { curs: 'I', sectiuni: [{ notiuni: ['a', 'b'] }, { notiuni: ['c'] }] },
      { curs: 'II', sectiuni: [{ notiuni: ['d'] }] },
    ]
    const bune = [n('a', slide('I')), n('b', [...carte, ...slide('I', 'V')], ['a', 'd']), n('c', carte), n('d', slide('V'))]
    // notiunile unor cursuri fara capitol: de acolo, si de acolo, sau fara slide
    const noi = [n('x', slide('V'), ['a']), n('y', slide('I', 'V'), ['b']), n('z', carte, ['d'])]
    expect(gresitAsezate([...bune, ...noi], capitole)).toEqual([])
    expect(inainteaCelorCerute([...bune, ...noi], capitole)).toEqual([])
    expect(gresitAsezate([n('x', slide('I', 'II'))], capitole)).toEqual(['x: în nicio secțiune'])
    expect(gresitAsezate([n('a', slide('II'))], capitole)).toEqual(['a: în capitolul I, deși primul slide este din cursul II'])
    expect(gresitAsezate([n('a', slide('I'))], [...capitole, { curs: 'III', sectiuni: [{ notiuni: ['a'] }] }])).toEqual(['a: de 2 ori'])
    expect(gresitAsezate([n('z', carte)], CURSURI.map((curs) => ({ curs, sectiuni: [] })))).toEqual(['z: în nicio secțiune'])
    expect(inainteaCelorCerute([n('a', slide('I'), ['c'])], capitole)).toEqual(['I: a înaintea lui c'])
  })

  it('fiecare algoritm al unui curs cu capitol este la o singură secțiune', () => {
    for (const c of CAPITOLELE) {
      const aleCursului = BIBLIOTECA.filter((a) => cursul(a.capitol) === c.curs).map((a) => a.id)
      expect(c.sectiuni.flatMap((s) => s.algoritmi).sort(), c.curs).toEqual(aleCursului.sort())
    }
  })

  it('un algoritm numit de o secțiune are în fișa lui una dintre noțiunile ei, sau una care se sprijină pe ea', () => {
    for (const f of Object.values(FISIERE))
      for (const s of f.sectiuni)
        for (const id of s.algoritmi) {
          const aleFisei = algoritm(id)?.notiuni ?? []
          expect([...aleFisei, ...aleFisei.flatMap((n) => notiune(n)!.cere)].some((n) => s.notiuni.includes(n)), `${f.curs}, ${s.id}: ${id}`).toBe(true)
        }
  })

  it('un algoritm nou se așază singur la ultima secțiune cu o noțiune din fișa lui, altfel la prima cu una pe care se sprijină ele', () => {
    const sectiune = (id: string, notiuni: string[], algoritmi: string[] = []): SectiuneCapitol => ({ id, titlu: { ro: '', en: '' }, text: { ro: '', en: '' }, notiuni, algoritmi })
    const sectiuni = [sectiune('1', ['a']), sectiune('2', ['b', 'c'], ['NUMIT']), sectiune('3', ['d']), sectiune('4', ['e'])]
    // x este o notiune a altui capitol, care se sprijina pe y, iar y pe d si pe e
    const cere = (id: string) => ({ x: ['y'], y: ['e', 'd'] })[id] ?? []
    const algoritmi = [
      { id: 'NOU', notiuni: ['x', 'c', 'a'] },
      { id: 'NUMIT', notiuni: ['a', 'e'] },
      { id: 'DEPARTE', notiuni: ['x'] },
    ]
    expect(cuAlgoritmi(sectiuni, algoritmi, cere).map((s) => s.algoritmi)).toEqual([[], ['NUMIT', 'NOU'], ['DEPARTE'], []])
  })

  it('un capitol se deschide fără toate noțiunile deodată: secțiuni mici, cu chei diferite', () => {
    for (const c of CAPITOLELE) expect(new Set(c.sectiuni.map((s) => s.id)).size, c.curs).toBe(c.sectiuni.length)
    for (const [unde, s] of SECTIUNI) {
      expect(s.id, unde).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
      expect(s.notiuni.length, unde).toBeGreaterThan(0)
      expect(s.notiuni.length, unde).toBeLessThanOrEqual(CEL_MULT)
    }
  })

  it('introducerile și textele de legătură spun același lucru în ambele limbi, fără nicio sursă numită', () => {
    const texte = (c: Capitolul) => [c.titlu, c.introducere, ...c.sectiuni.flatMap((s) => [s.titlu, s.text])]
    for (const c of CAPITOLELE)
      for (const t of texte(c)) {
        for (const l of ['ro', 'en'] as const) expect(greseliText(t[l], l), c.curs).toEqual([])
        expect(`${t.ro} ${t.en}`, c.curs).not.toMatch(TIPARE.stil)
        expect([t.ro.trim() !== '', t.en.trim() !== '', netradus(t)], `${c.curs}: ${t.ro}`).toEqual([true, true, false])
        expect(autoriNumiti(t.en, 'en'), `${c.curs}: ${t.ro}`).toBe(autoriNumiti(t.ro, 'ro'))
        expect(propozitii(t.en).length, `${c.curs}: ${t.ro}`).toBe(propozitii(t.ro).length)
      }
    for (const [unde, s] of SECTIUNI) {
      const cate = propozitii(s.text.ro).length
      expect(cate, unde).toBeGreaterThanOrEqual(2)
      expect(cate, unde).toBeLessThanOrEqual(4)
    }
  })
})

// Locul unei informații în text: fiecare cuvânt din `loc` are forma engleză, altfel ar rămâne în română în
// interfața engleză. Locurile fișelor sunt verificate și în tests/fisa.test.ts, câte o fișă.
import { describe, expect, it } from 'vitest'
import { BIBLIOTECA } from '../src/biblioteca'
import { surseFisa } from '../src/biblioteca/deduse'
import { FARA_LOC } from '../src/greseli'
import { NATURI } from '../src/natura'
import { NOTIUNI } from '../src/notiuni'
import { cuvinteFaraEngleza, textSursa, type Sursa } from '../src/surse'

const inEngleza = (loc: string) => textSursa({ doc: 'carte', loc }).en

describe('locurile din surse', () => {
  it('cuvintele cu care dosarele numesc un loc se traduc, la singular și la plural, cu majuscula lor', () => {
    const PERECHI: Record<string, string> = {
      'Algoritmul 2.15': 'Algorithm 2.15',
      'Algoritmii 1.12-1.14': 'Algorithms 1.12-1.14',
      'Observația 2.1': 'Remark 2.1',
      'Propoziția 1.3': 'Proposition 1.3',
      'Anexa 2.1': 'Appendix 2.1',
      'Definiția 4.1': 'Definition 4.1',
      'Corolarul 2.1': 'Corollary 2.1',
      'secțiunile 2.8 și 2.9': 'sections 2.8 and 2.9',
      'Secțiunea 2.8': 'Section 2.8',
      'nota 19': 'note 19',
      'punctul 3 din Problema 2.29': 'point 3 of Problem 2.29',
      'relațiile (2.3)': 'relations (2.3)',
      'tabelul 4.3': 'table 4.3',
      'exercițiul 3': 'exercise 3',
      'sarcina B.3': 'task B.3',
    }
    for (const [ro, en] of Object.entries(PERECHI)) {
      expect(inEngleza(ro)).toBe(`the course book, ${en}`)
      expect(cuvinteFaraEngleza(ro)).toEqual([])
    }
    // un cuvânt care lipsește din listă este găsit, iar notația nu este un cuvânt
    expect(cuvinteFaraEngleza('Addenda 2.1, P 2.29 c')).toEqual(['Addenda'])
  })

  it('niciun loc al unei fișe, al unei noțiuni, al unei greșeli sau al unei naturi nu are un cuvânt fără forma engleză', () => {
    const locuri: Sursa[] = [
      ...BIBLIOTECA.flatMap((a) => (a.fisa ? surseFisa(a.fisa) : [])),
      ...NOTIUNI.flatMap((n) => [...n.sursa, ...(n.greseli ?? []).map((g) => g.loc)]),
      ...FARA_LOC.map((g) => g.loc),
      ...NATURI.flatMap((d) => (d.implica ?? []).flatMap((i) => i.sursa ?? [])),
    ]
    expect(locuri.length).toBeGreaterThan(200)
    expect(locuri.flatMap((s) => (s.doc === 'slide' ? [] : cuvinteFaraEngleza(s.loc).map((c) => `${s.loc}: ${c}`)))).toEqual([])
  })
})

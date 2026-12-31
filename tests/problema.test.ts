// `executa`, funcția din spatele butonului "Rulează": ce rulează, ce refuză și ce spune când nu poate.
import { describe, expect, it } from 'vitest'
import { algoritm } from '../src/biblioteca'
import { text } from '../src/i18n'
import { eSursa, esteProblema, executa, problemaNoua, problemaPe, sursaIn, sursaTradusa, type StareProblema } from '../src/pagina/problema'
import { definitiiCu, problema, propriu, rulata } from './rulare'

describe('rularea unei probleme', () => {
  it('dă urma, intrările ca valori și problema din care vine', () => {
    const p = problema('G')
    const r = rulata(p)
    expect(r.rez.final).toBe('gata')
    expect(r.rez.pasi).toHaveLength(22)
    expect(r.intrari).toEqual({ A: [[1, 2, 1], [2, 1, 2], [1, 1, 2]] })
    expect(r.din).toBe(p)
  })

  it('calculează cu precizia problemei: S_G cu 3 cifre dă soluția falsă din curs, în dublă precizie pe cea bună', () => {
    const p = problema('S_G')
    expect(p.cifre).toBe(3)
    expect(rulata(p).rez.stare.x.d).toEqual([0, 1])
    const [x1, x2] = rulata({ ...p, cifre: 0 }).rez.stare.x.d
    expect(x1).toBeCloseTo(1.0001, 4)
    expect(x2).toBeCloseTo(0.9999, 4)
  })

  it('un algoritm din bibliotecă este oprit la dimensiuni care nu se potrivesc, cu motivul în limba cerută', () => {
    const p = problema('LTRIS', { L: [[2, 0], [1, 3]], b: [1, 2, 3] })
    const mesaj = (limba: 'ro' | 'en') => {
      const r = executa(p, limba)
      return r.fel === 'eroare' ? [r.linie, r.mesaj] : null
    }
    expect(mesaj('ro')).toEqual([null, 'Nu pot rula: b trebuie să aibă 2 elemente, câte linii are L; are 3.'])
    expect(mesaj('en')).toEqual([null, 'Cannot run: b must have 2 entries, as many as L has rows; it has 3.'])
    // un pseudocod editat nu mai este algoritmul din bibliotecă, deci hotărăște interpretorul
    expect(executa({ ...p, sursa: 'x ← b' }, 'ro').fel).toBe('rulat')
  })

  it('o greșeală de sintaxă spune linia, una dintr-o intrare doar motivul', () => {
    expect(executa(propriu('x ← 1\npentru i = 1 : 2\ny ← 1'), 'ro')).toMatchObject({ fel: 'eroare', linie: 2 })
    const r = executa({ ...propriu('x ← 1'), definitii: [...definitiiCu({ a: 1 }), ...definitiiCu({ a: 2 })] }, 'ro')
    expect(r).toMatchObject({ fel: 'eroare', linie: null })
    expect(r.fel === 'eroare' && r.mesaj).toContain('a')
  })
})

describe('algoritmul apelat la un pas, deschis cu intrările apelului', () => {
  const A = [[2, 1], [1, 2]]
  const p = problemaPe({ id: 'Gb', intrari: { A, r: 1, q: 1 }, date: new Set(['r']) }, 3, 'ro')!

  it('are pseudocodul din bibliotecă, valorile apelului și precizia de până atunci', () => {
    expect(p).toMatchObject({ id: 'Gb', sursa: algoritm('Gb')!.sursa, definitii: definitiiCu({ A, r: 1, q: 1 }), cifre: 3 })
    expect(problemaPe({ id: 'nimic', intrari: {} }, 0, 'ro')).toBeNull()
  })

  it('un scalar întreg care ținea date la apelant ține date și aici, cât timp intrările sunt cele ale apelului', () => {
    const flopi = (schimbare: Partial<StareProblema>) => rulata({ ...p, sursa: 's ← r + q', ...schimbare }).rez.flopi
    expect(flopi({})).toBe(1)
    // un contor plus un contor nu este un flop
    expect(flopi({ apel: undefined })).toBe(0)
    expect(flopi({ definitii: definitiiCu({ A, r: 1, q: 2 }) })).toBe(0)
    expect(flopi({ definitii: definitiiCu({ A, r: 1, q: 1 }) })).toBe(1)
  })
})

describe('problema cu care pornește un id', () => {
  const fara = () => ({ sursa: '', definitii: [] })

  it('un algoritm pornește cu exemplul și precizia lui, în limba cerută', () => {
    expect(problemaNoua('S_G', 'ro', fara)).toEqual(problema('S_G'))
    expect(problemaNoua('S_G', 'en', fara).sursa).toContain('for k = 1 : n-1')
    expect(problemaNoua('G', 'ro', fara).cifre).toBe(0)
  })

  it('un exercițiu de adaptare pornește cu pseudocodul algoritmului de bază și cu structura pe matricea lui', () => {
    const p = problemaNoua('adaptare:LTRIS-bidiagonala', 'ro', fara)
    expect(p.sursa).toBe(algoritm('LTRIS')!.sursa)
    expect(p.definitii.map((d) => [d.nume, d.tip, d.structura])).toEqual([['L', 'matrice', 'bidiagonalaInf'], ['b', 'vector', undefined]])
    expect(executa(p, 'ro').fel).toBe('rulat')
  })

  it('pseudocodul propriu vine din ce s-a păstrat, în dublă precizie', () => {
    const pastrat = { sursa: 'x ← 1', definitii: definitiiCu({ a: 2 }) }
    expect(problemaNoua('propriu', 'ro', () => pastrat)).toEqual({ id: 'propriu', ...pastrat, cifre: 0 })
    // șablonul păstrat când pagina era în engleză se deschide în limba de acum
    const sablon = { sursa: text('en', 'propriuSablon'), definitii: [] }
    expect(problemaNoua('propriu', 'ro', () => sablon).sursa).toBe(text('ro', 'propriuSablon'))
  })

  it('un id necunoscut nu este o problemă', () => {
    expect(['G', 'propriu', 'adaptare:G-tridiagonala', 'adaptare:nimic', 'g', ''].map(esteProblema)).toEqual([true, true, true, false, false, false])
  })
})

it('la schimbarea limbii se traduce doar ce nu a scris studentul', () => {
  const g = problema('G')
  const en = sursaIn(algoritm('G')!, 'en')
  expect(sursaTradusa(g, 'en')).toBe(en)
  expect(sursaTradusa({ ...g, sursa: en }, 'ro')).toBe(g.sursa)
  expect(sursaTradusa({ ...g, id: 'adaptare:G-tridiagonala' }, 'en')).toBe(en)
  expect(sursaTradusa({ ...g, sursa: `${g.sursa}\n% al meu` }, 'en')).toBe(`${g.sursa}\n% al meu`)
  expect(sursaTradusa(propriu(text('ro', 'propriuSablon')), 'en')).toBe(text('en', 'propriuSablon'))
  expect(sursaTradusa(propriu('pentru i = 1 : 2\n    s ← i'), 'en')).toBe('pentru i = 1 : 2\n    s ← i')
})

it('pseudocodul din bibliotecă se recunoaște în amândouă limbile, dar nu și editat', () => {
  const a = algoritm('MPI')!
  const en = sursaIn(a, 'en')
  expect(en).not.toBe(sursaIn(a, 'ro'))
  expect(eSursa(a, sursaIn(a, 'ro'))).toBe(true)
  expect(eSursa(a, en)).toBe(true)
  expect(eSursa(a, `${a.sursa} `)).toBe(false)
})

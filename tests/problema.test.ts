// `executa`, funcția din spatele butonului "Rulează": ce rulează, ce refuză și ce spune când nu poate.
import { describe, expect, it } from 'vitest'
import { algoritm } from '../src/biblioteca'
import { eSursa, executa, sursaIn } from '../src/pagina/problema'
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

it('pseudocodul din bibliotecă se recunoaște în amândouă limbile, dar nu și editat', () => {
  const a = algoritm('MPI')!
  const en = sursaIn(a, 'en')
  expect(en).not.toBe(sursaIn(a, 'ro'))
  expect(eSursa(a, sursaIn(a, 'ro'))).toBe(true)
  expect(eSursa(a, en)).toBe(true)
  expect(eSursa(a, `${a.sursa} `)).toBe(false)
})

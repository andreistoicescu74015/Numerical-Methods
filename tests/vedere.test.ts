// @vitest-environment jsdom
// Ce citește pagina la deschidere din adresă și din localStorage.
import { beforeEach, describe, expect, it } from 'vitest'
import { text } from '../src/i18n'
import { citesteInceputul, citestePropriu } from '../src/pagina/vedere'

const la = (adresa: string) => {
  window.history.replaceState(null, '', adresa)
  return citesteInceputul()
}

beforeEach(() => localStorage.clear())

describe('adresa', () => {
  it('fără parametri pornește G, de la primul pas, cu precizia algoritmului și cu întrebările pornite', () => {
    expect(la('/')).toEqual({ id: 'G', cifre: null, pas: 0, notiune: null, fila: null, intrebari: true })
  })

  it('primește algoritmul, precizia, pasul, noțiunea și fila', () => {
    expect(la('/?algoritm=S_G&cifre=0&pas=12&notiune=pivot&fila=cod')).toEqual({ id: 'S_G', cifre: 0, pas: 11, notiune: 'pivot', fila: 'cod', intrebari: true })
    expect(la('/?algoritm=adaptare%3AG-tridiagonala').id).toBe('adaptare:G-tridiagonala')
  })

  it('o valoare care nu există nu schimbă nimic', () => {
    expect(la('/?algoritm=Nimic&cifre=7&pas=-3&notiune=nimic&fila=nimic')).toEqual({ id: 'G', cifre: null, pas: 0, notiune: null, fila: null, intrebari: true })
    expect(la('/?pas=2.5').pas).toBe(0)
  })

  it('la un pas din mijloc, o noțiune cere fila în care stă; la primul pas este deja în față', () => {
    expect(['/?notiune=pivot', '/?pas=1&notiune=pivot', '/?pas=2&notiune=pivot', '/?pas=2&notiune=nimic'].map((a) => la(a).fila)).toEqual([null, null, 'despre', null])
  })
})

it('modul fără întrebări rămâne de data trecută', () => {
  localStorage.setItem('mn.intrebari', '0')
  expect(la('/').intrebari).toBe(false)
})

it('pseudocodul propriu este cel păstrat; o valoare stricată se înlocuiește cu șablonul limbii', () => {
  const pastrat = { sursa: 'x ← 1', definitii: [{ nume: 'a', tip: 'scalar', text: '2' }] }
  localStorage.setItem('mn.propriu', JSON.stringify(pastrat))
  expect(citestePropriu('ro')).toEqual(pastrat)
  for (const stricat of ['{', '{"sursa": 3, "definitii": []}', '{"sursa": "x"}']) {
    localStorage.setItem('mn.propriu', stricat)
    expect(citestePropriu('en').sursa).toBe(text('en', 'propriuSablon'))
    expect(citestePropriu('en').definitii.map((d) => d.nume)).toEqual(['A', 'x', 'b'])
  }
})

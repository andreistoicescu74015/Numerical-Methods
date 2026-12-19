// @vitest-environment jsdom
// Campul `dimensiune` al unei intrari cand urmeaza lungimea unui vector ('lungime') sau ordinul unei
// matrice ('ordin'): abaterea, blocarea rularii, valorile generate si ce arata interfata. Niciun
// algoritm din biblioteca nu le foloseste inca, deci listele de intrari sunt facute aici.
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, describe, expect, it } from 'vitest'
import type { Algoritm, Intrare } from '../src/biblioteca'
import { Intrari } from '../src/componente/Intrari'
import { abatereDimensiune, aleatoare, blocaj, forma, textAbatere, textDinValoare, type Definitie } from '../src/intrari'
import { Preferinte } from '../src/preferinte'
import { toateAleatoare } from '../src/teste'
import { generator } from './ajutor'

const D = { ro: '', en: '' }

// y are lungimea lui x, ca la SAXPY si DOT
const VECTORI: Intrare[] = [
  { nume: 'x', tip: 'vector', exemplu: [1, 2, 3], descriere: D },
  { nume: 'y', tip: 'vector', exemplu: [4, 5, 6], descriere: D, dimensiune: ['x', 'lungime'] },
]

// U are ordinul lui L, ca la inmultirea a doua matrice triunghiulare
const MATRICE: Intrare[] = [
  { nume: 'L', tip: 'matrice', exemplu: [[1, 0, 0], [2, 1, 0], [3, 4, 1]], descriere: D, natura: 'patrata' },
  { nume: 'U', tip: 'matrice', exemplu: [[1, 2, 3], [0, 4, 5], [0, 0, 6]], descriere: D, dimensiune: ['L', 'ordin'] },
]

// definitiile cu exemplele, sau cu valorile date in locul lor
const definitii = (cerute: Intrare[], altele: Record<string, Intrare['exemplu']> = {}): Definitie[] => cerute.map((i) => ({ nume: i.nume, tip: i.tip, text: textDinValoare(altele[i.nume] ?? i.exemplu) }))

describe('dimensiunea luată de la altă intrare', () => {
  it('un vector cu altă lungime decât vectorul pe care îl urmează este semnalat și oprește rularea', () => {
    expect(abatereDimensiune(definitii(VECTORI), 1, VECTORI)).toBeNull()
    const scurt = definitii(VECTORI, { y: [4, 5] })
    const a = abatereDimensiune(scurt, 1, VECTORI)!
    expect(a).toEqual({ cheie: 'naturaLungimeVector', args: [3, 'x', 2] })
    expect(textAbatere('ro', a, 'y')).toBe('y trebuie să aibă 3 elemente, câte are x; are 2.')
    expect(textAbatere('en', a, 'y')).toBe('y must have 3 entries, as many as x has; it has 2.')
    expect(blocaj(scurt, VECTORI)).toEqual({ nume: 'y', abatere: a })
    // vectorul urmat nu este judecat dupa cel care il urmeaza
    expect(abatereDimensiune(scurt, 0, VECTORI)).toBeNull()
    // cat timp textul vectorului urmat nu este o valoare, nu e nimic de comparat
    const faraX = scurt.map((d) => (d.nume === 'x' ? { ...d, text: '1 a' } : d))
    expect(abatereDimensiune(faraX, 1, VECTORI)).toBeNull()
  })

  it('o matrice de alt ordin decât matricea pe care o urmează este semnalată, la linii sau la coloane, și oprește rularea', () => {
    expect(abatereDimensiune(definitii(MATRICE), 1, MATRICE)).toBeNull()
    const mica = definitii(MATRICE, { U: [[1, 2], [0, 3]] })
    const a = abatereDimensiune(mica, 1, MATRICE)!
    expect(a).toEqual({ cheie: 'naturaOrdin', args: [3, 'L', 2, 2] })
    expect(textAbatere('ro', a, 'U')).toBe('U trebuie să fie pătrată de ordin 3, ca L; are 2 linii și 2 coloane.')
    expect(textAbatere('en', a, 'U')).toBe('U must be square of order 3, like L; it has 2 rows and 2 columns.')
    expect(blocaj(mica, MATRICE)).toEqual({ nume: 'U', abatere: a })
    // numarul de linii este cel bun, dar lipseste o coloana
    const ingusta = definitii(MATRICE, { U: [[1, 2], [0, 3], [0, 0]] })
    expect(abatereDimensiune(ingusta, 1, MATRICE)).toEqual({ cheie: 'naturaOrdin', args: [3, 'L', 3, 2] })
  })

  it('"aleator" și butoanele de dimensiune duc lungimea vectorului urmat la cel care îl urmează', () => {
    const lungi = aleatoare(definitii(VECTORI), 0, VECTORI, generator(1), { forma: [5, 1] })
    expect(lungi.map(forma)).toEqual([[5, 1], [5, 1]])
    // "aleator" pe y ii da lungimea lui x, oricare ar fi cea scrisa, si il lasa pe x cum era
    const noi = aleatoare(definitii(VECTORI, { y: [4, 5] }), 1, VECTORI, generator(2))
    expect(forma(noi[1])).toEqual([3, 1])
    expect(noi[0].text).toBe('1 2 3')
  })

  it('"aleator", butoanele de dimensiune și meniul de tip duc ordinul matricei urmate la cea care o urmează', () => {
    const mari = aleatoare(definitii(MATRICE), 0, MATRICE, generator(3), { forma: [4, 4] })
    expect(mari.map(forma)).toEqual([[4, 4], [4, 4]])
    // "aleator" pe U ii da ordinul lui L, la linii si la coloane, oricare ar fi forma scrisa
    const lata = definitii(MATRICE, { U: [[1, 2, 3, 4, 5], [6, 7, 8, 9, 10]] })
    expect(forma(aleatoare(lata, 1, MATRICE, generator(4))[1])).toEqual([3, 3])
    // un tip ales din meniu pastreaza ordinul
    const mica = definitii(MATRICE, { U: [[1, 2], [0, 3]] })
    const superioara = aleatoare(mica, 1, MATRICE, generator(5), { structura: 'superior' })
    expect(forma(superioara[1])).toEqual([3, 3])
    expect(abatereDimensiune(superioara, 1, MATRICE)).toBeNull()
  })

  it('bateria de teste generează intrările cu dimensiunile legate, oricare ar fi formele cerute', () => {
    const alg = (intrari: Intrare[]) => ({ intrari }) as Algoritm
    expect(toateAleatoare(alg(VECTORI), { x: [4, 1], y: [2, 1] }, generator(6)).map(forma)).toEqual([[4, 1], [4, 1]])
    expect(toateAleatoare(alg(MATRICE), { L: [2, 2], U: [5, 3] }, generator(7)).map(forma)).toEqual([[2, 2], [2, 2]])
  })
})

describe('intrările cu dimensiunea legată, în interfață', () => {
  beforeEach(() => {
    localStorage.clear()
    document.body.innerHTML = ''
    window.history.replaceState(null, '', '/')
  })

  // blocurile intrarilor, in ordinea definitiilor
  async function monteaza(defs: Definitie[], cerute: Intrare[]): Promise<HTMLElement[]> {
    const gazda = document.createElement('div')
    document.body.appendChild(gazda)
    await act(async () => {
      createRoot(gazda).render(
        <Preferinte>
          <Intrari definitii={defs} cerute={cerute} onChange={() => {}} onAleator={() => {}} />
        </Preferinte>,
      )
    })
    return [...gazda.querySelectorAll<HTMLElement>('.intrare')]
  }

  it('vectorul care urmează alt vector nu are butoane de lungime și își spune abaterea', async () => {
    const [x, y] = await monteaza(definitii(VECTORI, { y: [4, 5] }), VECTORI)
    expect(x.querySelectorAll('.dim button')).toHaveLength(2)
    expect(y.querySelector('.forma-intrare')).toBeNull()
    expect(y.querySelector('.avertisment')?.textContent).toBe('y trebuie să aibă 3 elemente, câte are x; are 2.')
  })

  it('matricea care ia ordinul alteia își păstrează meniul de tip, fără butoane de dimensiune', async () => {
    const [L, U] = await monteaza(definitii(MATRICE), MATRICE)
    expect(L.querySelectorAll('.dim button')).toHaveLength(2)
    expect(U.querySelector('.tip-matrice select')).not.toBeNull()
    expect(U.querySelectorAll('.dim button')).toHaveLength(0)
  })
})

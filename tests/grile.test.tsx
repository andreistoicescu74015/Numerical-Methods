// @vitest-environment jsdom
// Grilele paginii: ce arată celulele la fiecare poziție a comutatorului, legenda ei și cum stau grilele în scenă.
import { EditorView } from '@codemirror/view'
import { act } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { BIBLIOTECA } from '../src/biblioteca'
import { PALETA_MARIMI, lentilaDePornire } from '../src/straturi'
import { parseaza } from '../src/motor/parser'
import { SEMNE } from '../src/structura'
import { TEXTE_STRUCTURA } from '../src/texte/structura'
import { alege, apasa, comanda, faraIntrebari, intreaba, laPas, monteaza, pozitie } from './pagina'
import { definitiiCu } from './rulare'

const la = (adresa: string) => {
  window.history.replaceState(null, '', adresa)
  return monteaza()
}
// pseudocodul propriu, pus ca data trecută
const propriu = (sursa: string, valori: Parameters<typeof definitiiCu>[0]) => {
  localStorage.setItem('mn.propriu', JSON.stringify({ sursa, definitii: definitiiCu(valori) }))
  return la('/?algoritm=propriu')
}
const pozitia = (gazda: HTMLElement) => gazda.querySelector('.lentile [aria-pressed="true"]')!.textContent
const celule = (gazda: HTMLElement, nume: string, unde = '.grile:not(.vederi-grile)') => [...gazda.querySelectorAll<HTMLElement>(`${unde} .celule[aria-label^="${nume},"] [role="cell"]`)]
const semne = (gazda: HTMLElement, nume: string) => celule(gazda, nume).map((c) => c.textContent).join('')
const rgb = (h: string) => `rgb(${[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(', ')})`

beforeEach(() => {
  localStorage.clear()
  document.body.innerHTML = ''
  window.history.replaceState(null, '', '/')
})

describe('comutatorul grilelor', () => {
  it('pornește pe poziția potrivită algoritmului; cea aleasă ține peste pași și rulări, până la alt algoritm', async () => {
    const gazda = await la('/?algoritm=G')
    await faraIntrebari(gazda)
    expect(pozitia(gazda)).toBe('Valori')
    await apasa(gazda, 'Mărimi')
    await comanda(gazda, 'pasInainte')
    await apasa(gazda, 'Rulează')
    expect(pozitia(gazda)).toBe('Mărimi')
    // un algoritm cu zerouri știute dinainte pornește pe structură
    const cuZerouri = BIBLIOTECA.find((a) => lentilaDePornire(a, parseaza(a.sursa)) === 'structura')!
    await alege(gazda, cuZerouri.id)
    expect(pozitia(gazda)).toBe('Structură')
    // cu pseudocodul schimbat, zerourile declarate nu mai sunt ale lui
    const editor = EditorView.findFromDOM(gazda.querySelector<HTMLElement>('.cm-editor')!)!
    await act(async () => editor.dispatch({ changes: { from: editor.state.doc.length, insert: '\ns ← 0' } }))
    await apasa(gazda, 'Rulează')
    expect(pozitia(gazda)).toBe('Valori')
    await alege(gazda, 'G')
    expect(pozitia(gazda)).toBe('Valori')
  })

  it('Structură: semnele în locul numerelor, cele schimbate de pas marcate, iar matricele din formulă cu numerele lor', async () => {
    const gazda = await la('/?algoritm=G')
    await faraIntrebari(gazda)
    expect(semne(gazda, 'A')).toBe('121212112')
    await apasa(gazda, 'Structură')
    expect(semne(gazda, 'A')).toBe('×××××××××')
    // a_21 devine multiplicator: un zero făcut acum, cu o valoare păstrată în locul lui
    while (!semne(gazda, 'A').includes('∅')) await comanda(gazda, 'pasInainte')
    expect(semne(gazda, 'A')).toBe('×××∅×××××')
    expect(celule(gazda, 'A')[3].title).toContain(TEXTE_STRUCTURA.nou.ro)
    await comanda(gazda, 'pasInainte')
    expect(semne(gazda, 'A')).toBe('×××0×××××')
    expect(celule(gazda, 'L', '.vederi-grile').map((c) => c.textContent).slice(0, 4)).toEqual(['1', '0', '0', '2'])
    // legenda spune semnele, în amândouă limbile
    const legenda = () => [...gazda.querySelectorAll('.legenda.semne li')].map((l) => l.textContent)
    expect(legenda()).toEqual((['nenul', 'zero', 'umplut', 'nou'] as const).map((x) => SEMNE[x] + TEXTE_STRUCTURA[x].ro))
    expect(gazda.querySelector('.legenda-explicatii')!.textContent).toContain(TEXTE_STRUCTURA.legenda.ro)
    await apasa(gazda, 'EN')
    expect(legenda()[3]).toBe(SEMNE.nou + TEXTE_STRUCTURA.nou.en)
  })

  it('când semnele sunt citite din valorile rulării, pagina o spune, dar numai în poziția Structură', async () => {
    // pe numere puțin schimbate condiția nu mai este adevărată, deci nicio rulare vecină nu face aceiași pași
    const gazda = await propriu('dacă a_11 = 1 atunci\n    a_12 ← 0', { A: [[1, 2], [3, 4]] })
    const spune = () => gazda.textContent!.includes(TEXTE_STRUCTURA.proprii.ro)
    expect(spune()).toBe(false)
    await apasa(gazda, 'Structură')
    expect(spune()).toBe(true)
    await apasa(gazda, 'Valori')
    expect(spune()).toBe(false)
  })

  it('Mărimi: fondul spune cât din cel mai mare element este fiecare, iar rolului îi rămâne conturul, și în legendă', async () => {
    const gazda = await propriu('s ← a_11\ns ← a_21', { A: [[1000, 50], [5, 0]] })
    await faraIntrebari(gazda)
    await laPas(gazda, 2)
    await apasa(gazda, 'Mărimi')
    // 1000 este cel mai mare; 50 este peste 1/100 din el, 5 peste 1/1000, apoi zeroul
    await vi.waitFor(() => expect(celule(gazda, 'A').map((c) => c.style.backgroundColor)).toEqual([5, 4, 3, 0].map((x) => rgb(PALETA_MARIMI.luminos[x]))))
    expect(celule(gazda, 'A')[2].className).toContain('rol-citit')
    expect(celule(gazda, 'A').map((c) => c.textContent)).toEqual(['1000', '50', '5', '0'])
    const mostre = () => [...gazda.querySelectorAll<HTMLElement>('.legenda [class*="rol-"]')].map((c) => c.style.backgroundColor)
    expect(mostre().every((x) => x === '')).toBe(true)
    expect(gazda.querySelector('.legenda-marimi')).not.toBeNull()
    await apasa(gazda, 'Valori')
    expect(mostre().some((x) => x === '')).toBe(false)
    expect(gazda.querySelector('.legenda-marimi')).toBeNull()
  })

  it('cât rezultatul pasului este ascuns, fondurile sunt cele de dinaintea lui: altfel ar arăta cât de mare este', async () => {
    const gazda = await propriu('a_11 ← 100 a_12\na_12 ← 100 a_11', { A: [[1, 10]] })
    await apasa(gazda, 'Mărimi')
    const note = () => celule(gazda, 'A').map((c) => c.title.split('\n')[1])
    const treapta = (x: string) => `${x} din cel mai mare element al tabloului, în modul`
    // primul pas, ascuns: 10 este încă cel mai mare; arătat, a_11 = 1000
    expect(intreaba(gazda)).toBe(true)
    expect(note()).toEqual([undefined, treapta('peste 1/10')])
    await comanda(gazda, 'pasInainte')
    expect(note()).toEqual([treapta('peste 1/10'), treapta('peste 1/1000')])
    // al doilea: a_11 = 1000 este cel mai mare până când a_12 = 100000 se arată
    await comanda(gazda, 'pasInainte')
    expect([pozitie(gazda)!.pas, intreaba(gazda)]).toEqual([2, true])
    expect(note()).toEqual([treapta('peste 1/10'), undefined])
    await comanda(gazda, 'pasInainte')
    expect(note()[0]).toBe(treapta('peste 1/1000'))
  })
})

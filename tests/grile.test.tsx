// @vitest-environment jsdom
// Grilele paginii: ce arată celulele la fiecare poziție a comutatorului, legenda ei și cum stau grilele în scenă.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { EditorView } from '@codemirror/view'
import { act } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { BIBLIOTECA, algoritm } from '../src/biblioteca'
import { text } from '../src/i18n'
import { PALETA_MARIMI, lentilaDePornire } from '../src/straturi'
import { parseaza } from '../src/motor/parser'
import { SEMNE } from '../src/structura'
import { TEXTE_STRUCTURA } from '../src/texte/structura'
import { alege, apasa, comanda, faraIntrebari, intreaba, laPas, monteaza, pozitie } from './pagina'
import { definitiiCu } from './rulare'
import { cumSeVede } from './scris'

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

// Pagina cu o scenă de `px` pixeli între marginile ei de 16, cu o bară de derulare de `bara`: jsdom nu așază nimic și nu
// citește index.css, unde marginea din dreapta se îngustează cu --bara. `f` primește o funcție care dă scenei altă lățime.
async function cuScenaDe<T>(px: number, bara: number, f: (schimba: (px: number) => Promise<void>) => Promise<T>): Promise<T> {
  let masoara = () => {}
  Object.assign(globalThis, {
    ResizeObserver: class {
      masoara: () => void
      constructor(m: () => void) {
        this.masoara = m
      }
      observe(el: Element) {
        if (el.classList.contains('scena')) masoara = this.masoara
      }
      disconnect() {}
    },
  })
  const [afara, inauntru] = [vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get'), vi.spyOn(Element.prototype, 'clientWidth', 'get')]
  const pune = (px: number) => {
    afara.mockReturnValue(px + 32)
    inauntru.mockReturnValue(px + 32 - bara)
  }
  pune(px)
  const stil = window.getComputedStyle.bind(window)
  vi.spyOn(window, 'getComputedStyle').mockImplementation((el) => {
    if (el === document.documentElement) return { fontSize: '16px' } as CSSStyleDeclaration
    if (!el.classList.contains('scena')) return stil(el)
    return { paddingLeft: '16px', paddingRight: `${16 - parseFloat((el as HTMLElement).style.getPropertyValue('--bara') || '0')}px` } as CSSStyleDeclaration
  })
  try {
    return await f(async (px) => {
      pune(px)
      await act(async () => masoara())
    })
  } finally {
    vi.restoreAllMocks()
    Reflect.deleteProperty(globalThis, 'ResizeObserver')
  }
}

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
    // titlul butonului spune același lucru despre L și U și despre o celulă fără valoare, ca p_2 în testul următor
    const titlul = () => gazda.querySelector<HTMLElement>('.lentile [aria-pressed="true"]')!.title
    expect(titlul()).toMatch(/^în tablourile algoritmului, .* rămâne goală cât el nu are valoare; .*; matricele din formulă își păstrează numerele$/)
    // legenda spune semnele, în amândouă limbile
    const legenda = () => [...gazda.querySelectorAll('.legenda.semne li')].map((l) => l.textContent)
    expect(legenda()).toEqual((['nenul', 'zero', 'umplut', 'nou'] as const).map((x) => SEMNE[x] + TEXTE_STRUCTURA[x].ro))
    const explicatii = () => gazda.querySelector('.legenda-explicatii')!.textContent
    expect(explicatii()).toContain(TEXTE_STRUCTURA.legenda.ro)
    // și că L și U își păstrează numerele, cât se văd
    expect(explicatii()).toContain(text('ro', 'legendaFormula'))
    const bifa = gazda.querySelector<HTMLInputElement>('.comutatoare .bifa input')!
    await act(async () => bifa.click())
    expect(explicatii()).not.toContain(text('ro', 'legendaFormula'))
    await act(async () => bifa.click())
    await apasa(gazda, 'EN')
    expect(legenda()[3]).toBe(SEMNE.nou + TEXTE_STRUCTURA.nou.en)
    expect(titlul()).toMatch(/^in the arrays of the algorithm, .* stays empty while the entry has no value; .*; the matrices of the formula keep their numbers$/)
    expect(explicatii()).toContain(text('en', 'legendaFormula'))
    await apasa(gazda, 'Magnitudes')
    expect(explicatii()).not.toContain(text('en', 'legendaFormula'))
  })

  it('Structură: o celulă declarată cu "fie" și încă nescrisă este goală, nu un zero, iar în Valori își arată 0', async () => {
    const gazda = await la('/?algoritm=GPP&pas=24')
    await faraIntrebari(gazda)
    await act(async () => gazda.querySelector<HTMLInputElement>('.comutatoare .bifa input')!.click())
    const legenda = () => [...gazda.querySelectorAll('.legenda li')].map((l) => l.textContent).includes('încă necalculat')
    expect([semne(gazda, 'p'), legenda()]).toEqual(['30', false])
    await apasa(gazda, 'Structură')
    // p_1 = 3; p_2 nu este încă ales
    expect([semne(gazda, 'p'), celule(gazda, 'p')[1].title, legenda()]).toEqual(['×', 'p(2): încă necalculat', true])
    await comanda(gazda, 'laSfarsit')
    expect([semne(gazda, 'p'), legenda()]).toEqual(['××', false])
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

describe('așezarea grilelor', () => {
  const nume = (gazda: HTMLElement, unde: string) => [...gazda.querySelectorAll(`${unde} figcaption`)].map((f) => f.firstChild!.textContent!.trim())
  const texte = (gazda: HTMLElement) => [...gazda.querySelectorAll('.explicatie')].map((x) => x.textContent)

  it('L, U și P, în ordinea aceasta, fiecare cu explicația ei o singură dată; P de la ROTG, care nu este a unor permutări, rămâne la locul ei', async () => {
    const gazda = await la('/?algoritm=GPP')
    expect(nume(gazda, '.vederi-grile')).toEqual(['L', 'U', 'P'])
    const dinFisa = new Map(algoritm('GPP')!.fisa!.vederi!.map((v) => [v.nume, cumSeVede(v.text.ro)]))
    expect(texte(gazda)).toEqual(['L', 'U', 'P'].map((x) => dinFisa.get(x)))
    await alege(gazda, 'ROTG')
    // aici matricele apar abia pe parcurs, dar bifa lor este pe loc de la început
    expect([nume(gazda, '.vederi-grile').length, !!gazda.querySelector('.comutatoare .bifa')]).toEqual([0, true])
    await comanda(gazda, 'laSfarsit')
    expect(nume(gazda, '.vederi-grile')).toEqual(algoritm('ROTG')!.fisa!.vederi!.map((v) => v.nume))
  })

  it('în lista de explicații numele grilei se scrie o singură dată, și când textul începe cu el', async () => {
    const gazda = await la('/?algoritm=JACOBI')
    await laPas(gazda, 20)
    // "B = D⁻¹N, matricea de iterație..." și "c = D⁻¹b"
    expect(gazda.querySelector('.explicatii.dreapta')).not.toBeNull()
    expect(texte(gazda)[0]).toMatch(/^B = D−1N, /)
    expect(texte(gazda)[1]).toBe('c = D−1b')
  })

  it('comutatoarele stau lângă grile când au loc, altfel deasupra lor, iar așezarea ține toată rularea', async () => {
    const gazda = await la('/?algoritm=GPP')
    await faraIntrebari(gazda)
    const alaturi = () => gazda.querySelector('.grilele-rularii')!.classList.contains('alaturi')
    expect(alaturi()).toBe(true)
    // x și p apar pe parcurs, dar locul lor este socotit de la început
    await alege(gazda, 'S_GPP')
    expect(alaturi()).toBe(false)
    const spatiu = () => gazda.querySelector<HTMLElement>('.grile:not(.vederi-grile)')!.style.columnGap
    const inceput = spatiu()
    for (const capat of ['laSfarsit', 'pasInapoi'] as const) {
      await comanda(gazda, capat)
      expect([alaturi(), spatiu()]).toEqual([false, inceput])
    }
  })

  it('regulile de stil fără care grilele ar ieși din scenă, s-ar acoperi sau ar fi tăiate pe hârtie', () => {
    const css = readFileSync(join(__dirname, '../src/index.css'), 'utf8').replace(/\/\*[^]*?\*\//g, '')
    const reguli = (sursa: string, selector: string) => [...sursa.matchAll(/([^{}]*)\{([^{}]*)\}/g)].filter((m) => m[1].split(',').some((s) => s.trim() === selector)).map((m) => m[2]).join('')
    const [ecran, hartie] = [css.slice(0, css.indexOf('@media print')), css.slice(css.indexOf('@media print'))]
    for (const [sursa, selector, regula] of [
      // comutatoarele, primele în pagină, stau la dreapta fără row-reverse, care ar scoate grilele la stânga
      [ecran, '.grilele-rularii.alaturi', 'flex-direction: row;'],
      [ecran, '.alaturi .comutatoare', 'order: 1;'],
      // lângă o matrice derulată, ecuația rămâne pe un rând; pe hârtie nimic nu se derulează
      [ecran, '.pe-un-rand .rand-ecuatie', 'flex-wrap: nowrap;'],
      [hartie, '.pe-un-rand .rand-ecuatie', 'flex-wrap: wrap;'],
      [hartie, '.cutie-grila.derulata', 'overflow: visible;'],
      // celulele derulate trec pe sub fâșia numerelor liniilor, iar numele coloanelor nu trec peste ea
      [ecran, '.derulata .celule::before', "content: '';"],
      [ecran, '.derulata .celule::before', 'background: var(--fundal);'],
      [ecran, '.derulata', 'isolation: isolate;'],
      // o explicație nu se rupe între cele două coloane de sub grile
      [ecran, '.explicatii.jos .explicatie', 'break-inside: avoid;'],
    ])
      expect(reguli(sursa, selector), selector).toContain(regula)
    // celelalte grile lasă deasupra lor chiar înălțimea titlului ecuației
    const rem = (selector: string, proprietate: string) => parseFloat(reguli(ecran, selector).split(`${proprietate}: `)[1])
    expect(rem('.cu-titlu > .cutie-grila', 'margin-top')).toBeCloseTo(rem('.titlu-ecuatie', 'height') + rem('.titlu-ecuatie', 'margin-bottom'), 9)
  })

  it('bara de derulare a scenei stă în marginea ei din dreapta: grilele au același loc cu ea și fără ea', async () => {
    const masurata = (bara: number) =>
      cuScenaDe(528, bara, async () => {
        const gazda = await la('/?algoritm=JACOBI')
        return [gazda.querySelector<HTMLElement>('.scena')!.style.getPropertyValue('--bara'), gazda.querySelector<HTMLElement>('.grile')!.style.columnGap, gazda.querySelectorAll('.grila.compacta').length]
      })
    expect(await masurata(0)).toEqual(['0px', '0.55rem', 0])
    expect(await masurata(15)).toEqual(['15px', '0.55rem', 0])
    const regula = /\n\.scena \{([^}]*)\}/.exec(readFileSync(join(__dirname, '../src/index.css'), 'utf8'))![1]
    expect(regula).toMatch(/padding: [^;]*1rem - var\(--bara/)
    expect(regula).toContain('scrollbar-gutter: stable')
  })

  it('titlul ecuației stă pe rândul lui, nu între grile, și celelalte grile îi lasă locul de la primul pas', async () => {
    const gazda = await la('/?algoritm=MPI')
    await comanda(gazda, 'laSfarsit')
    const ecuatie = gazda.querySelector('.ecuatie')!
    expect([...ecuatie.children].map((c) => c.className)).toEqual(['titlu-ecuatie', 'rand-ecuatie'])
    expect(nume(gazda, '.rand-ecuatie')).toEqual(['B', 'z', 'y'])
    // aici A are rândul ei, deci nu are cui lăsa loc
    expect(gazda.querySelector('.cu-titlu')).toBeNull()
    // pe o scenă destul de lată, A stă pe rândul ecuației; înainte de fie B[n,n] titlul nu există încă
    await cuScenaDe(1088, 15, async () => {
      const larga = await la('/?algoritm=MPI')
      expect([larga.querySelector('.titlu-ecuatie'), !!larga.querySelector('.grile.cu-titlu')]).toEqual([null, true])
      await alege(larga, 'S_G')
      expect(larga.querySelector('.cu-titlu')).toBeNull()
    })
  })

  it('o matrice din formulă care primește coloane pe parcurs își ține locul lor de la început', async () => {
    const gazda = await la('/?algoritm=QR')
    await faraIntrebari(gazda)
    const u = () => [...gazda.querySelectorAll<HTMLElement>('.vedere')].find((v) => v.querySelector('figcaption')!.textContent!.startsWith('u '))
    await laPas(gazda, 23)
    const [forma, loc] = [u()!.querySelector('figcaption span')!.textContent, parseFloat(u()!.style.minWidth)]
    await laPas(gazda, 24)
    expect([forma, u()!.querySelector('figcaption span')!.textContent]).toEqual(['3 × 1', '3 × 2'])
    expect(parseFloat(u()!.style.minWidth)).toBe(loc)
    // două coloane, de cel puțin 2.75 rem, și numerele liniilor
    expect(loc).toBeGreaterThan(2 * 2.75 + 1.25)
  })

  it('o matrice prea lată se derulează în cutia ei, cu vectorii lângă ea', async () => {
    const n = 12
    const gazda = await propriu('s ← a_11', { A: Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => 1 / (i + j + 1))), b: Array(n).fill(1) })
    const cutii = [...gazda.querySelectorAll('.cutie-grila')].map((c) => [c.querySelector('figcaption')!.firstChild!.textContent!.trim(), c.classList.contains('derulata'), c.querySelector('.grila')!.classList.contains('compacta')])
    expect(cutii).toEqual([['A', true, true], ['b', false, true]])
    expect(gazda.querySelector('.grile')!.classList.contains('pe-un-rand')).toBe(true)
  })

  it('în cutia derulată, numerele liniilor și numele indicilor merg cu cât s-a derulat, deci rămân la vedere', async () => {
    const n = 12
    const gazda = await propriu('s ← a_11', { A: Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => 1 / (i + j + 1))) })
    const cutie = gazda.querySelector<HTMLElement>('.cutie-grila.derulata')!
    cutie.scrollLeft = 30
    await act(async () => cutie.dispatchEvent(new Event('scroll')))
    expect(cutie.style.getPropertyValue('--derulat')).toBe('30px')
    // și când locul s-a schimbat fără niciun eveniment, ca la o fereastră lărgită și apoi îngustată la loc
    cutie.scrollLeft = 10
    await faraIntrebari(gazda)
    await comanda(gazda, 'pasInainte')
    expect(cutie.style.getPropertyValue('--derulat')).toBe('10px')
    const css = readFileSync(join(__dirname, '../src/index.css'), 'utf8')
    expect(css).toMatch(/\.derulata \.margine\.linii,\s*\.derulata \.rand > \.indice:first-child \{[^}]*translateX\(var\(--derulat/)
    // pe hârtie cutia nu se derulează, deci nici ele nu se mută
    expect(css.slice(css.indexOf('@media print'))).toMatch(/\.cutie-grila\.derulata \{[^}]*--derulat: 0px !important/)
  })

  it('cutia derulată urmează pasul: celula scrisă de el ajunge în vedere, la dreapta și înapoi la stânga', async () => {
    // jsdom nu așază nimic: cutia are 200 px, coloana j a lui A stă la 60 (j - 1), minus cât s-a derulat, iar numerele
    // liniilor stau pe loc, în primii 50 px
    const spion = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      const j = Number(/^A\(\d+,(\d+)\)/.exec(this.getAttribute('aria-label') ?? '')?.[1])
      const x = j ? 60 * (j - 1) - this.closest('.cutie-grila')!.scrollLeft : 0
      return new DOMRect(x, 0, j ? 60 : this.getAttribute('role') === 'rowheader' ? 50 : 200, 30)
    })
    try {
      const n = 12
      const gazda = await propriu('a_{1, 11} ← 1\na_{1, 2} ← 1', { A: Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => 1 / (i + j + 1))) })
      await faraIntrebari(gazda)
      const derulat = () => gazda.querySelector('.cutie-grila.derulata')!.scrollLeft
      // coloana 11 se încheie la 660
      expect(derulat()).toBe(460)
      await comanda(gazda, 'pasInainte')
      // coloana 2 începe la 60, iar locul numerelor se termină la 50
      expect(derulat()).toBe(10)
      // la altă lățime a scenei, ca în modul prezentare, celula se aduce din nou în vedere
      await cuScenaDe(608, 15, async (schimba) => {
        const alta = await propriu('a_{1, 11} ← 1', { A: Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => 1 / (i + j + 1))) })
        const cutie = alta.querySelector('.cutie-grila.derulata')!
        cutie.scrollLeft = 0
        await schimba(500)
        expect(cutie.scrollLeft).toBe(460)
      })
    } finally {
      spion.mockRestore()
    }
  })
})

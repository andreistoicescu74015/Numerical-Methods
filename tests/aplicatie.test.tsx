// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { EditorView } from '@codemirror/view'
import { act } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as biblioteca from '../src/biblioteca'
import { BIBLIOTECA, CATALOG, algoritm, type Algoritm } from '../src/biblioteca'
import type { Fisa, Legatura } from '../src/biblioteca/fisa'
import { CostPeN } from '../src/componente/CostPeN'
import { natura } from '../src/natura'
import { NOTIUNI } from '../src/notiuni'
import { Preferinte } from '../src/preferinte'
import * as relatii from '../src/relatii'
import { PRECIZII } from '../src/stare-pagina'
import { alege, alegeFila, algoritmAles, apasa, arePanou, campRaspuns, comanda, comutaPanoul, faraIntrebari, formula, intreaba, laPas, monteaza, panou, pozitie, raspunde, scrieIn, stare } from './pagina'

// celulele grilelor algoritmului, fara matricele din formula (L, U, Q...) de sub ele
const celule = (gazda: HTMLElement, clasa = '') => gazda.querySelectorAll(`.grile:not(.vederi-grile) .grila .celula${clasa}`)

beforeEach(() => {
  localStorage.clear()
  document.body.innerHTML = ''
  // aplicatia isi scrie alegerile in adresa; fiecare test porneste de la una goala
  window.history.replaceState(null, '', '/')
})

describe('aplicația montată', () => {
  it('pornește cu eliminarea gaussiană: grila 3x3, formula primului pas, linia curentă în editor', async () => {
    const gazda = await monteaza()
    expect(celule(gazda)).toHaveLength(9)
    expect(gazda.querySelector('.grila figcaption')?.textContent).toContain('A')
    expect(gazda.querySelector('.katex')).not.toBeNull()
    expect(pozitie(gazda)?.pas).toBe(1)
    expect(gazda.querySelector('.cm-editor')).not.toBeNull()
    expect(gazda.querySelector('.cm-linie-curenta')).not.toBeNull()
  })

  it('pagina unui test se închide odată cu el: cea a testului dinainte nu mai ascultă tastele și nu mai scrie nimic', async () => {
    // tasta E schimbă modul exercițiu, pe care pagina îl păstrează în localStorage
    await act(async () => {
      document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'e', bubbles: true }))
    })
    expect(localStorage).toHaveLength(0)
  })

  it('un calcul apare întâi cu "?" în formulă și în celulă, iar pasul următor îl arată', async () => {
    const gazda = await monteaza()
    await comanda(gazda, 'pasInainte')
    await comanda(gazda, 'pasInainte')
    expect(pozitie(gazda)).toEqual({ pas: 3, din: 22 })
    expect(stare(gazda)).toContain('linia 4')
    expect(gazda.querySelector('.katex .rol-pivot')?.textContent).toContain('a')
    expect(gazda.querySelector('.cm-linie-curenta')?.textContent).toContain('a_ik ← μ_ik')
    expect(intreaba(gazda)).toBe(true)
    expect(celule(gazda, '.rol-scris')[0].textContent).toBe('?')
    expect(celule(gazda, '.rol-scris')[0].getAttribute('aria-label')).toBe('A(2,1) = ?, se scrie acum')

    await comanda(gazda, 'pasInainte')
    expect(pozitie(gazda)).toEqual({ pas: 3, din: 22 })
    expect(intreaba(gazda)).toBe(false)
    expect(celule(gazda, '.rol-scris')[0].textContent).toBe('2')

    // un pas inapoi ascunde din nou rezultatul, inca unul trece la pasul dinainte
    await comanda(gazda, 'pasInapoi')
    expect(intreaba(gazda)).toBe(true)
    await comanda(gazda, 'pasInapoi')
    expect(pozitie(gazda)).toEqual({ pas: 2, din: 22 })
  })

  it('butonul "Arată rezultatul" și bifa scot semnul întrebării', async () => {
    const gazda = await monteaza()
    await comanda(gazda, 'urmatoareaScriere')
    expect(intreaba(gazda)).toBe(true)
    await apasa(gazda, 'Arată rezultatul')
    expect(intreaba(gazda)).toBe(false)
    await comanda(gazda, 'urmatoareaScriere')
    expect(intreaba(gazda)).toBe(true)
    await faraIntrebari(gazda)
    expect(intreaba(gazda)).toBe(false)
    expect(localStorage.getItem('mn.intrebari')).toBe('0')
    await comanda(gazda, 'urmatoareaScriere')
    expect(intreaba(gazda)).toBe(false)
  })

  it('schimbarea algoritmului încarcă alt pseudocod și alte intrări', async () => {
    const gazda = await monteaza()
    await alege(gazda, 'QR')
    // A si, dupa "fie", vectorul β
    expect(gazda.querySelectorAll('.grile:not(.vederi-grile) .grila')).toHaveLength(1)
    expect(celule(gazda)).toHaveLength(6)
    expect(panou(gazda, 'despre').querySelector('.descriere')?.textContent).toContain('Householder')
  })

  it('pseudocod propriu: șablonul scrie o operație între tablouri, iar o intrare adăugată apare în grile', async () => {
    const gazda = await monteaza()
    await alege(gazda, 'propriu')
    expect(panou(gazda, 'despre').querySelector('.descriere')?.textContent).toContain('pseudocodul')
    expect(pozitie(gazda)?.pas).toBe(1)
    expect(gazda.querySelector('.cm-editor')?.textContent).toContain('r ← b - A x')
    // primul pas: produs matrice-vector si scadere, cu matricele scrise intregi in formula
    expect(gazda.querySelectorAll('.pas .formula .mtable').length).toBeGreaterThanOrEqual(3)
    expect(gazda.querySelector('.operatii-pas')?.textContent).toContain('produs matrice-vector')
    expect(gazda.querySelector('.operatii-pas')?.textContent).toContain('3 × 3, vector de 3 → vector de 3')
    expect(gazda.querySelector('.operatii-pas')?.textContent).toContain('scădere element cu element')
    // lista programului se deduce din urma: liniile cu operatii intre tablouri
    expect([...panou(gazda, 'operatii').querySelectorAll('ol li')].map((li) => li.querySelector('.linii')?.textContent)).toEqual(['linia 3', 'linia 4'])
    expect(panou(gazda, 'operatii').querySelector('ol li.curenta .text')?.textContent).toBe('produs matrice-vector, scădere element cu element')

    await apasa(gazda, '+ vector')
    const nume = [...gazda.querySelectorAll<HTMLInputElement>('.intrare .nume')]
    expect(nume.map((x) => x.value)).toEqual(['A', 'x', 'b', 'y'])
    const valori = [...gazda.querySelectorAll<HTMLTextAreaElement>('.intrare.vector textarea')].at(-1)!
    await scrieIn(valori, '5 6 7')
    await apasa(gazda, 'Rulează')
    expect(gazda.querySelectorAll('.grile:not(.vederi-grile) .grila figcaption').length).toBe(5)
    expect(celule(gazda)).toHaveLength(21)
    expect(JSON.parse(localStorage.getItem('mn.propriu')!).definitii).toHaveLength(4)
  })

  it('pseudocod propriu cu eroare de sintaxă: mesajul spune linia', async () => {
    const gazda = await monteaza()
    await alege(gazda, 'propriu')
    localStorage.setItem('mn.propriu', JSON.stringify({ sursa: 'pentru i = 1 : n\nx ← 1', definitii: [] }))
    await alege(gazda, 'G')
    await alege(gazda, 'propriu')
    expect(gazda.querySelector('.eroare')?.textContent).toContain('linia 1')
    expect(gazda.querySelector('.cm-linie-eroare')).not.toBeNull()
  })

  it('celulele scrise mai demult devin „gata”, iar la sfârșit apare verificarea cu reziduuri ok', async () => {
    const gazda = await monteaza()
    await faraIntrebari(gazda)
    expect(panou(gazda, 'verificare').textContent).toContain('apare la ultimul pas')
    await laPas(gazda, 4)
    expect(celule(gazda, '.rol-mult')).toHaveLength(1)
    await laPas(gazda, 12)
    expect(celule(gazda, '.rol-gata').length).toBeGreaterThan(0)
    await comanda(gazda, 'laSfarsit')
    // prima linie a lui U nu e scrisa niciodata, dar e folosita: e si ea "gata", ca restul lui U
    expect(celule(gazda, '.rol-gata')).toHaveLength(6)
    expect(celule(gazda, '.rol-mult')).toHaveLength(3)
    const randuri = [...panou(gazda, 'verificare').querySelectorAll('tbody tr')]
    expect(randuri.length).toBeGreaterThan(0)
    expect(randuri.every((r) => r.classList.contains('ok'))).toBe(true)
    expect(gazda.querySelector('.mesaj.gata')?.textContent).toBe('algoritmul s-a terminat')
  })

  it('titlul verificării spune și eroarea: un reziduu sub prag nu este singur lângă un x greșit', async () => {
    window.history.pushState({}, '', '/?algoritm=S_GPP')
    const gazda = await monteaza()
    // soluția exactă este (0, 0.1); 1 + 10⁻¹⁵ se păstrează ca 1 + 1.11·10⁻¹⁵, deci x_2 iese aproape 0.09
    await scrieIn(gazda.querySelector<HTMLTextAreaElement>('.intrare.matrice textarea')!, '1 1\n1 1.000000000000001')
    await scrieIn(gazda.querySelector<HTMLTextAreaElement>('.intrare.vector textarea')!, '0.1 0.1000000000000001')
    await apasa(gazda, 'Rulează')
    await comanda(gazda, 'laSfarsit')
    expect(panou(gazda, 'verificare').querySelector('summary .rezumat')?.textContent).toMatch(/^reziduu ok, eroare 0\.\d+$/)
    // numărul stă într-o bucată care nu se rupe la capătul rândului
    expect(panou(gazda, 'verificare').querySelector('summary .rezumat span')?.textContent).toMatch(/^0\.\d+$/)
    expect(readFileSync(join(__dirname, '../src/index.css'), 'utf8')).toMatch(/\.panou\.verificare \.rezumat span \{\s*white-space: nowrap;/)
  })

  it('panoul de verificare se deschide singur la ultimul pas, nu și la un algoritm ales de pe ultimul pas al altui program', async () => {
    const gazda = await monteaza()
    expect(panou(gazda, 'verificare').open).toBe(false)
    await alege(gazda, 'propriu')
    await comanda(gazda, 'laSfarsit')
    await alege(gazda, 'G')
    expect(pozitie(gazda)?.pas).toBe(1)
    expect(panou(gazda, 'verificare').open).toBe(false)
    await comanda(gazda, 'laSfarsit')
    expect(panou(gazda, 'verificare').open).toBe(true)
  })

  it('un tablou doar citit nu devine "gata": la LTRIS, L și b rămân neatinse, iar x se termină', async () => {
    const gazda = await monteaza()
    await alege(gazda, 'LTRIS')
    await comanda(gazda, 'laSfarsit')
    const grila = (nume: string) => [...gazda.querySelectorAll('.grile:not(.vederi-grile) .grila .celule')].find((g) => g.getAttribute('aria-label')?.startsWith(`${nume},`))!
    expect(grila('L').querySelectorAll('.rol-gata')).toHaveLength(0)
    expect(grila('b').querySelectorAll('.rol-gata')).toHaveLength(0)
    expect(grila('x').querySelectorAll('.rol-gata')).toHaveLength(3)
  })

  it('pivotul pasului k este roșu și cât se scade linia lui, nu verde; devine "gata" când k trece mai departe', { timeout: 20000 }, async () => {
    window.history.pushState({}, '', '/?algoritm=GPP&pas=17')
    try {
      const gazda = await monteaza()
      await faraIntrebari(gazda)
      const a11 = () => celule(gazda)[0].getAttribute('aria-label')
      // a_22 ← a_22 - μ_21 a_12
      expect(gazda.querySelector('.pas .linie code')?.textContent).toBe('a_ij ← a_ij - μ_ik a_kj')
      expect(a11()).toBe('A(1,1) = 2, împărțitor sau pivot')
      expect(celule(gazda)[0].classList.contains('rol-pivot')).toBe(true)
      while (gazda.querySelector('.pas .linie code')?.textContent !== 'pentru k = 1 : n-1') {
        expect(a11()).toBe('A(1,1) = 2, împărțitor sau pivot')
        await comanda(gazda, 'pasInainte')
      }
      expect(a11()).toBe('A(1,1) = 2, gata')
      await comanda(gazda, 'laSfarsit')
      expect(celule(gazda, '.rol-pivot')).toHaveLength(0)
    } finally {
      window.history.pushState({}, '', '/')
    }
  })

  it('pivotul rămâne roșu și la pasul care îl citește; la interschimbare are culoarea scrierii', { timeout: 20000 }, async () => {
    // MPI: linia 13 alege b_21, linia 14 il compara cu 0, linia 16 il aduce in b_11
    window.history.pushState({}, '', '/?algoritm=MPI&pas=51')
    try {
      const gazda = await monteaza()
      await faraIntrebari(gazda)
      const linie = () => gazda.querySelector('.pas .linie .nr')?.textContent
      const celula = (i: number) => celule(gazda, `[aria-label^="B(${i},1)"]`)[0].getAttribute('aria-label')
      const vazut: string[] = []
      while (linie() !== 'linia 17') {
        vazut.push(`${linie()}: ${celula(1)}; ${celula(2)}`)
        await comanda(gazda, 'pasInainte')
      }
      expect(vazut.filter((x, k) => x !== vazut[k - 1])).toEqual([
        'linia 13: B(1,1) = 0, se citește acum; B(2,1) = -1, împărțitor sau pivot',
        'linia 14: B(1,1) = 0; B(2,1) = -1, împărțitor sau pivot',
        'linia 15: B(1,1) = 0; B(2,1) = -1, împărțitor sau pivot',
        'linia 16: B(1,1) = -1, se scrie acum; B(2,1) = 0, se scrie acum',
        'linia 15: B(1,1) = -1, împărțitor sau pivot; B(2,1) = 0',
        'linia 16: B(1,1) = -1, împărțitor sau pivot; B(2,1) = 0',
        'linia 15: B(1,1) = -1, împărțitor sau pivot; B(2,1) = 0',
        'linia 16: B(1,1) = -1, împărțitor sau pivot; B(2,1) = 0',
        'linia 15: B(1,1) = -1, împărțitor sau pivot; B(2,1) = 0',
        'linia 16: B(1,1) = -1, împărțitor sau pivot; B(2,1) = 0',
      ])
    } finally {
      window.history.pushState({}, '', '/')
    }
  })

  // doi algoritmi, al doilea parcurs pas cu pas: sub incarcare, limita implicita de 5 s nu ajunge
  it('într-o rulare oprită nicio celulă nu e "gata": ce lipsește din urmă nu spune că valoarea e finală', { timeout: 20000 }, async () => {
    const gazda = await monteaza()
    await faraIntrebari(gazda)
    const etichete = () => [...celule(gazda)].map((c) => c.getAttribute('aria-label'))
    await alege(gazda, 'CHOL')
    await apasa(gazda, 'simetrică, dar nu pozitiv definită')
    await comanda(gazda, 'laSfarsit')
    expect(gazda.querySelector('.mesaj.stop')?.textContent).toBe('A nu este pozitiv definită')
    // α = a_22 - l_21² = -3: a_22 a fost citit, dar l_22 nu s-a mai calculat
    expect(etichete()).toEqual(['A(1,1) = 1', 'A(1,2) = 2', 'A(2,1) = 2', 'A(2,2) = 1'])

    // G: al doilea pivot iese 0, iar a_32, a_33 au doar valorile de dupa pasul 1; pasul 2 le-ar fi schimbat
    await alege(gazda, 'G')
    await scrieIn(gazda.querySelector<HTMLTextAreaElement>('.intrare.matrice textarea')!, '1 1 1\n1 1 2\n1 2 5')
    await apasa(gazda, 'Rulează')
    const total = pozitie(gazda)!.din
    for (let pas = 1; pas < total; pas++) {
      expect(celule(gazda, '.rol-gata'), `pasul ${pas}`).toHaveLength(0)
      await comanda(gazda, 'pasInainte')
    }
    expect(gazda.querySelector('.mesaj.eroare')?.textContent).toBe('linia 4: împărțire la zero')
    // impartitorul la care s-a oprit este rosu
    expect(etichete().slice(4)).toEqual(['A(2,2) = 0, împărțitor sau pivot', 'A(2,3) = 1', 'A(3,1) = 1, multiplicator sau vector Householder', 'A(3,2) = 1', 'A(3,3) = 4'])
  })

  it('panoul de cod Python arată traducerea NumPy a programului curent', async () => {
    const gazda = await monteaza()
    const p = panou(gazda, 'python')
    expect(p.querySelector('pre')).toBeNull()
    await comutaPanoul(gazda, 'python')
    expect(p.querySelector('pre')?.textContent).toContain('import numpy as np')
    expect(p.querySelector('pre')?.textContent).toContain('def G(A):')
    expect(p.querySelector('pre')?.textContent).toContain('    for k in range(n - 1):')
    expect(p.querySelector('pre')?.textContent).toContain('A[i, k] = A[i, k] / A[k, k]')
    expect(p.querySelector('pre')?.textContent).toContain('    return A')
  })

  it('butonul „aleator” păstrează dimensiunile și rulează: grila arată valorile noi, de la primul pas', async () => {
    const gazda = await monteaza()
    await comanda(gazda, 'urmatoareaScriere')
    await apasa(gazda, 'aleator')
    const text = gazda.querySelector<HTMLTextAreaElement>('.intrare.matrice textarea')!.value
    const linii = text.split('\n')
    expect(linii).toHaveLength(3)
    expect(linii.every((l) => l.split(' ').length === 3)).toBe(true)
    expect([...celule(gazda)].map((c) => c.textContent).join(' ')).toBe(linii.join(' '))
    expect(pozitie(gazda)?.pas).toBe(1)
    expect(gazda.querySelector('.invechit')).toBeNull()
    expect(gazda.querySelector('.avertisment')).toBeNull()
    await apasa(gazda, 'exemplul inițial')
    expect(gazda.querySelector<HTMLTextAreaElement>('.intrare.matrice textarea')!.value).toBe('1 2 1\n2 1 2\n1 1 2')
    expect(celule(gazda)[1].textContent).toBe('2')
  })

  it('„aleator” respectă natura intrării: U rămâne superior triunghiulară, cu diagonala nenulă', async () => {
    const gazda = await monteaza()
    await alege(gazda, 'UTRIS')
    for (let k = 0; k < 5; k++) {
      await apasa(gazda, 'aleator')
      const U = gazda.querySelector<HTMLTextAreaElement>('.intrare.matrice textarea')!.value.split('\n').map((l) => l.split(' ').map(Number))
      expect(U).toHaveLength(3)
      U.forEach((l, i) => l.forEach((x, j) => (j < i ? expect(x).toBe(0) : j === i ? expect(x).not.toBe(0) : undefined)))
      await comanda(gazda, 'laSfarsit')
      expect(panou(gazda, 'verificare').querySelector('tbody tr')?.classList.contains('ok')).toBe(true)
    }
  })

  it('o intrare scrisă de mână care nu are natura cerută primește un avertisment, iar grilele rămase în urmă sunt semnalate', async () => {
    const gazda = await monteaza()
    await alege(gazda, 'UTRIS')
    expect(gazda.querySelector('.avertisment')).toBeNull()
    expect(gazda.querySelector('.invechit')).toBeNull()
    await scrieIn(gazda.querySelector<HTMLTextAreaElement>('.intrare.matrice textarea')!, '2 1 -1\n5 3 2\n0 0 4')
    expect(gazda.querySelector('.avertisment')?.textContent).toBe(
      'U nu este superior triunghiulară: elementul (2, 1) este 5, iar sub diagonală trebuie să fie doar zerouri.',
    )
    // grila arata inca rularea dinainte
    expect(celule(gazda)[3].textContent).toBe('0')
    expect(gazda.querySelector('.invechit')?.textContent).toContain('rularea dinainte')
    await apasa(gazda, 'Rulează din nou')
    expect(celule(gazda)[3].textContent).toBe('5')
    expect(gazda.querySelector('.invechit')).toBeNull()
    await apasa(gazda, 'EN')
    expect(gazda.querySelector('.avertisment')?.textContent).toContain('U is not upper triangular: entry (2, 1) is 5, and below the diagonal there must be only zeros.')
  })

  it('o intrare redenumită, cât timp nu s-a rulat, nu mișcă grilele și nu intră în card: ele arată rularea dinainte', async () => {
    const gazda = await monteaza()
    await alege(gazda, 'JACOBI')
    await faraIntrebari(gazda)
    await laPas(gazda, 10)
    const nume = () => [...gazda.querySelectorAll('.grile:not(.vederi-grile) .grila figcaption')].map((f) => f.textContent)
    const card = () => gazda.querySelector('.pas .linie')?.textContent
    const [grile, inainte] = [nume(), card()]
    for (const [vechi, nou] of [['A', 'M'], ['tol', 'prag']]) await scrieIn([...gazda.querySelectorAll<HTMLInputElement>('.intrare .nume')].find((x) => x.value === vechi)!, nou)
    expect(gazda.querySelector('.invechit')).not.toBeNull()
    expect(nume()).toEqual(grile)
    expect(card()).toBe(inainte)
  })

  it('„>>” sare la următoarea scriere, iar linia curentă are valorile indicilor', async () => {
    const gazda = await monteaza()
    await comanda(gazda, 'urmatoareaScriere')
    expect(pozitie(gazda)).toEqual({ pas: 3, din: 22 })
    expect(gazda.querySelector('.cm-anotare')?.textContent).toBe('k = 1, i = 2')
    await comanda(gazda, 'urmatoareaScriere')
    expect(pozitie(gazda)).toEqual({ pas: 5, din: 22 })
    await comanda(gazda, 'scriereaAnterioara')
    expect(pozitie(gazda)).toEqual({ pas: 3, din: 22 })
    await comanda(gazda, 'laSfarsit')
    expect(celule(gazda, '.rol-mult')).toHaveLength(3)
  })

  it('lista operațiilor pe matrice marchează etapa pasului curent', async () => {
    const gazda = await monteaza()
    const etape = () => [...panou(gazda, 'operatii').querySelectorAll('ol li')]
    expect(panou(gazda, 'operatii').textContent).toContain('Operații pe matrice')
    expect(etape()).toHaveLength(2)
    expect(etape().some((li) => li.classList.contains('curenta'))).toBe(false)
    await comanda(gazda, 'urmatoareaScriere')
    expect(etape()[0].classList.contains('curenta')).toBe(true)
    expect(etape()[0].querySelector('.linii')?.textContent).toBe('liniile 3-4')
    expect(etape()[0].querySelector('.text')?.textContent).toContain('multiplicatorii pasului k')
    expect(etape()[1].classList.contains('curenta')).toBe(false)
    // lista de referinta cu ce se poate scrie intre tablouri
    expect(panou(gazda, 'operatii').querySelector('details')?.textContent).toContain('produs exterior')
  })

  it('meniul de algoritmi are câte un grup pentru fiecare grup cu algoritmi, în ordinea catalogului, și niciun grup gol', async () => {
    const gazda = await monteaza()
    const grupuri = [...gazda.querySelectorAll<HTMLOptGroupElement>('header select optgroup')]
    expect(grupuri.map((g) => g.label)).toEqual([...CATALOG.flatMap((c) => c.grupuri.map((g) => g.grup.titlu.ro)), 'Exerciții de adaptare'])
    expect(grupuri.every((g) => g.querySelectorAll('option').length > 0)).toBe(true)
    const algoritmi = [...gazda.querySelectorAll<HTMLOptionElement>('header select option')].map((o) => o.value).filter((v) => !v.includes(':') && v !== 'propriu')
    expect(algoritmi).toEqual(CATALOG.flatMap((c) => c.grupuri.flatMap((g) => g.algoritmi.map((a) => a.id))))
  })

  it('metodele iterative: panoul de convergență crește cu urma și compară costul cu metoda directă', async () => {
    const gazda = await monteaza()
    await alege(gazda, 'JACOBI')
    expect(gazda.querySelector('header select optgroup[label="Metode iterative pentru sisteme liniare"]')).not.toBeNull()
    expect(panou(gazda, 'convergenta').textContent).toContain('Convergență')
    expect(panou(gazda, 'convergenta').querySelectorAll('circle')).toHaveLength(0)
    // rezumatul spune relatia adevarata: ">" cat timp bucla continua, "≤" la evaluarea care o opreste
    await faraIntrebari(gazda)
    const rezumat = () => panou(gazda, 'convergenta').querySelector('summary .rezumat')?.textContent
    for (let k = 0; k < 10 && !rezumat(); k++) await comanda(gazda, 'pasInainte')
    expect(rezumat()).toBe('0.4734 > 0.001')
    await comanda(gazda, 'laSfarsit')
    expect(panou(gazda, 'convergenta').querySelector('summary .rezumat')?.textContent).toBe('9.82e-4 ≤ 0.001')
    // 12 iteratii: conditia buclei se evalueaza de 13 ori
    expect(panou(gazda, 'convergenta').querySelectorAll('circle')).toHaveLength(13)
    expect(panou(gazda, 'convergenta').querySelectorAll('tbody tr')).toHaveLength(13)
    expect(panou(gazda, 'convergenta').textContent).toContain('costă ≈ 13 flopi')
    const randuri = [...panou(gazda, 'verificare').querySelectorAll('tbody tr')]
    expect(randuri[0].classList.contains('ok')).toBe(true)
    expect(randuri[1].textContent).toContain('12')
    expect(randuri[2].textContent).toContain('eroarea față de x*, soluția exactă a sistemului')
  })

  it('cu toleranța zero, un reziduu exact nul trece verificarea', async () => {
    const gazda = await monteaza()
    await alege(gazda, 'JACOBI')
    const camp = (nume: string) => [...gazda.querySelectorAll<HTMLElement>('.intrare')].find((x) => x.querySelector<HTMLInputElement>('.nume')?.value === nume)!
    await scrieIn(camp('A').querySelector('textarea')!, '2 0\n0 4')
    await scrieIn(camp('b').querySelector('textarea')!, '2 4')
    await scrieIn(camp('x').querySelector('textarea')!, '0 0')
    await scrieIn(camp('tol').querySelector<HTMLInputElement>('input:not(.nume)')!, '0')
    await apasa(gazda, 'Rulează')
    await comanda(gazda, 'laSfarsit')
    expect(gazda.querySelector('.mesaj.gata')).not.toBeNull()
    expect(panou(gazda, 'verificare').querySelector('tbody tr')?.classList.contains('ok')).toBe(true)
    // zero are treapta lui pe scara logaritmica
    expect([...panou(gazda, 'convergenta').querySelectorAll('.gradatie')].some((x) => x.textContent === '0')).toBe(true)
  })

  it('schimbarea limbii după ce textul din editor s-a schimbat nu lasă un semn de întrebare fără pas', async () => {
    const gazda = await monteaza()
    await comanda(gazda, 'urmatoareaScriere')
    expect(intreaba(gazda)).toBe(true)
    await scrieIn(gazda.querySelector<HTMLTextAreaElement>('.intrare.matrice textarea')!, '5')
    await apasa(gazda, 'EN')
    expect(pozitie(gazda)).toEqual({ pas: 2, din: 2 })
    expect([...gazda.querySelectorAll('button')].some((b) => b.textContent === 'Show the result')).toBe(false)
  })

  it('un pivot nul: avertisment la intrare, apoi pasul de eroare arată împărțirea care nu s-a putut face', async () => {
    const gazda = await monteaza()
    await scrieIn(gazda.querySelector<HTMLTextAreaElement>('.intrare.matrice textarea')!, '0 1\n1 0')
    expect(gazda.querySelector('.avertisment')?.textContent).toContain('Submatricea lider principală A[1] (colțul din stânga sus, de 1 x 1) este singulară')
    await apasa(gazda, 'Rulează')
    await comanda(gazda, 'laSfarsit')
    expect(gazda.querySelector('.mesaj.eroare')?.textContent).toBe('linia 4: împărțire la zero')
    expect(formula(gazda)).toContain('1/0')
  })

  it('Jacobi pe o matrice fără dominanță: notă la intrare, iar un reziduu uriaș se scrie scurt și despărțit de ceilalți scalari', async () => {
    const gazda = await monteaza()
    await alege(gazda, 'JACOBI')
    expect(gazda.querySelector('.avertisment')).toBeNull()
    await scrieIn(gazda.querySelector<HTMLTextAreaElement>('.intrare.matrice textarea')!, '1 2\n3 1')
    expect(gazda.querySelector('.avertisment.usor')?.textContent).toContain('A nu este strict diagonal dominantă')
    await apasa(gazda, 'Rulează')
    await comanda(gazda, 'laSfarsit')
    expect(gazda.querySelector('.mesaj.stop')?.textContent).toBe('nu a convers în maxiter iterații')
    // e = 6⁵⁰/√2 ≈ 5.715·10³⁸, socotit de mana:
    // 6⁵⁰: (D⁻¹N)² = 6I pentru [1 2; 3 1], deci doua treceri inmultesc reziduul cu 6, iar pana la maxiter sunt 100 de treceri;
    // 1/√2: reziduul de pornire, cu x = (1, 1) si b = (11, 13): ‖Ax - b‖ / ‖b‖ = ‖(-8, -9)‖ / ‖(11, 13)‖ = √145 / √290.
    // In card numarul are loc in 7 caractere, cat intr-o celula: "5.72e+38" are 8, deci ramane cu o singura zecimala.
    expect(gazda.querySelector('.pas .valori')?.textContent).toBe('e = 5.7e+38, k = 100, i = 2')
  })

  it('nota de convergență: raza spectrală sub 1, peste 1, sau prea aproape de 1 ca să hotărască', async () => {
    const gazda = await monteaza()
    await alege(gazda, 'JACOBI')
    // la [a b; c d], D⁻¹N are valorile proprii ±√(bc/(ad)); matricea singulară [1 3; 3 9] are raza exact 1
    for (const [A, sfarsit] of [
      ['1 2\n0.1 1', 'aici ea este ≈ 0.447, deci metoda converge.'],
      ['1 2\n3 1', 'aici ea este ≈ 2.45, deci nici această condiție nu este îndeplinită.'],
      ['1 3\n3 9', 'aici ea este ≈ 1, prea aproape de 1 ca să arate dacă metoda converge.'],
      // [1 2; r²/2 1] are raza r; lângă 1 ea se scrie cu patru cifre, ca numărul să susțină ce urmează după el
      ...([[0.998, '0.998, deci metoda converge.'], [0.9995, '0.9995, deci metoda converge.'], [1.0005, '1.001, prea aproape de 1 '], [1.002, '1.002, deci nici această'], [1.0049, '1.005, deci nici această'], [1.02, '1.02, deci nici această']] as const).map(([r, text]) => [`1 2\n${r ** 2 / 2} 1`, `aici ea este ≈ ${text}`]),
    ]) {
      await scrieIn(gazda.querySelector<HTMLTextAreaElement>('.intrare.matrice textarea')!, A)
      expect(gazda.querySelector('.avertisment.usor')?.textContent, A).toContain(sfarsit)
    }
  })

  it('modul exercițiu: răspunsul scris la un pas ascuns se verifică, iar rezultatul apare cu verdictul și scorul', async () => {
    const gazda = await monteaza()
    await comanda(gazda, 'urmatoareaScriere')
    // a_21 ← μ_21 = a_21 / a_11 = 2 / 1 = ?
    expect(intreaba(gazda)).toBe(true)
    await raspunde(gazda, '2')
    expect(gazda.querySelector('.verdict')?.textContent).toBe('Corect. Corecte: 1 din 1.')
    expect(intreaba(gazda)).toBe(false)
    await comanda(gazda, 'urmatoareaScriere')
    await raspunde(gazda, '5')
    expect(gazda.querySelector('.verdict.gresit')?.textContent).toContain('Corecte: 1 din 2.')
    // un text care nu e numar nu se numara
    await comanda(gazda, 'urmatoareaScriere')
    await raspunde(gazda, 'doi')
    expect(gazda.querySelector('.raspuns .necitit')?.textContent).toBe('scrie un număr, de exemplu 0.5 sau 1/2')
    expect(intreaba(gazda)).toBe(true)
  })

  it('modul exercițiu pe o condiție: adevărat sau fals', async () => {
    const gazda = await monteaza()
    await alege(gazda, 'JACOBI')
    while (!gazda.querySelector('.cm-linie-curenta')?.textContent?.includes('cât timp')) await comanda(gazda, 'pasInainte')
    expect(campRaspuns(gazda)?.placeholder).toBe('adevărat sau fals')
    await raspunde(gazda, 'da')
    expect(gazda.querySelector('.verdict.corect')).not.toBeNull()
  })

  it('aritmetica cu 3 cifre: S_G pe exemplul din curs dă x = (0, 1), soluția falsă de pe slide; în dublă precizie, soluția corectă', async () => {
    const gazda = await monteaza()
    await alege(gazda, 'S_G')
    const precizie = gazda.querySelector<HTMLSelectElement>('.precizie select')!
    expect(precizie.value).toBe('3')
    await comanda(gazda, 'laSfarsit')
    expect(stare(gazda)).toContain('cu 3 cifre')
    const x = () => [...gazda.querySelectorAll('.grila')].find((g) => g.querySelector('figcaption')?.textContent?.startsWith('x'))!
    expect([...x().querySelectorAll('.celula')].map((c) => c.textContent)).toEqual(['0', '1'])
    expect(panou(gazda, 'verificare').querySelector('tbody tr')?.classList.contains('ok')).toBe(false)
    await scrieIn(precizie, '0')
    await comanda(gazda, 'laSfarsit')
    expect([...x().querySelectorAll('.celula')].map((c) => c.textContent)).toEqual(['1', '0.9999'])
    expect(panou(gazda, 'verificare').querySelector('tbody tr')?.classList.contains('ok')).toBe(true)
    // alt algoritm revine la dubla precizie
    await alege(gazda, 'G')
    expect(gazda.querySelector<HTMLSelectElement>('.precizie select')!.value).toBe('0')
  })

  it('Gb: zerourile din afara benzii sunt hașurate și explicate în legendă, iar costul se compară cu G pe aceeași matrice', async () => {
    const gazda = await monteaza()
    await alege(gazda, 'Gb')
    // 5 x 5 tridiagonala: 25 - 13 = 12 zerouri stiute
    expect(gazda.querySelectorAll('.celula.zero-stiut:not([aria-hidden])')).toHaveLength(12)
    expect(gazda.querySelector('.legenda-rand')?.textContent).toContain('zero știut dinainte')
    expect(panou(gazda, 'despre').querySelector('.cost-acum')?.textContent).toContain('Pe aceleași intrări, algoritmul G (eliminare gaussiană) numără 70 de flopi.')
    // pe tot parcursul, nicio celula hasurata nu e citita sau scrisa
    await faraIntrebari(gazda)
    while (!gazda.querySelector('.mesaj.gata')) {
      await comanda(gazda, 'pasInainte')
      expect(gazda.querySelectorAll('.celula.zero-stiut.rol-citit, .celula.zero-stiut.rol-scris')).toHaveLength(0)
    }
  }, 30000)

  it('un element din afara benzii care nu este 0 se arată cu valoarea lui, fără eticheta de zero știut', async () => {
    const gazda = await monteaza()
    await alege(gazda, 'Gb')
    // r = 1, dar a_31 = 2: Gb nu îl citește, deci rămâne 2 până la sfârșit
    await scrieIn(gazda.querySelector<HTMLTextAreaElement>('.intrare.matrice textarea')!, '2 1 0 0\n4 3 1 0\n2 3 4 1\n0 0 2 3')
    await apasa(gazda, 'Rulează')
    // Gb pornește cu semnele structurii
    await apasa(gazda, 'Valori')
    const celula = (i: number) => celule(gazda, `[aria-label^="A(${i},1)"]`)[0]
    for (const capat of ['laInceput', 'laSfarsit'] as const) {
      await comanda(gazda, capat)
      expect(celula(3).getAttribute('aria-label')).toBe('A(3,1) = 2')
      expect(celula(3).classList.contains('zero-stiut')).toBe(false)
      expect(celula(4).getAttribute('aria-label')).toBe('A(4,1) = 0, zero știut dinainte')
      expect(celula(4).classList.contains('zero-stiut')).toBe(true)
    }
  })

  it('vederea geometrică apare pentru un sistem cu două necunoscute și urmează pașii', async () => {
    const gazda = await monteaza()
    expect(arePanou(gazda, 'geometrie')).toBe(false)
    await alege(gazda, 'KACZMARZ')
    expect(arePanou(gazda, 'geometrie')).toBe(true)
    expect(panou(gazda, 'geometrie').querySelectorAll('svg .dreapta')).toHaveLength(2)
    expect(panou(gazda, 'geometrie').querySelector('svg .solutie')).not.toBeNull()
    await comanda(gazda, 'laSfarsit')
    expect(panou(gazda, 'geometrie').querySelectorAll('svg .punct').length).toBeGreaterThan(3)
    expect(panou(gazda, 'geometrie').querySelector('svg')?.getAttribute('aria-label')).toContain('aproximarea curentă este (')
    await alege(gazda, 'MP')
    // exemplul din curs este 4 x 4, fara desen; pe o matrice 2 x 2 apare cercul unitate
    expect(arePanou(gazda, 'geometrie')).toBe(false)
    const intrare = (nume: string) => [...gazda.querySelectorAll<HTMLElement>('.intrare')].find((x) => x.querySelector<HTMLInputElement>('.nume')?.value === nume)!
    await scrieIn(intrare('A').querySelector('textarea')!, '2 1\n1 2')
    await scrieIn(intrare('y').querySelector('textarea')!, '1 0')
    await apasa(gazda, 'Rulează')
    expect(panou(gazda, 'geometrie').querySelector('.cerc')).not.toBeNull()
    // o matrice 3 x 3 nu se poate desena in plan
    await alege(gazda, 'G')
    expect(arePanou(gazda, 'geometrie')).toBe(false)
  })

  it('dimensiuni care nu se potrivesc: avertisment la intrare și rularea refuzată, cu motivul', async () => {
    const gazda = await monteaza()
    await alege(gazda, 'matmul')
    const B = [...gazda.querySelectorAll<HTMLElement>('.intrare')].find((x) => x.querySelector<HTMLInputElement>('.nume')?.value === 'B')!
    await scrieIn(B.querySelector('textarea')!, '1 0 2\n2 1 0\n1 1 1')
    expect(B.querySelector('.avertisment')?.textContent).toBe('B trebuie să aibă 2 linii, câte coloane are A; are 3.')
    await apasa(gazda, 'Rulează')
    expect(gazda.querySelector('p.eroare')?.textContent).toBe('Nu pot rula: B trebuie să aibă 2 linii, câte coloane are A; are 3.')
    expect(gazda.querySelector('.grila')).toBeNull()
    // "aleator" pe B ii da numarul de linii cerut
    await apasa(gazda, 'aleator', 1)
    expect(B.querySelector('textarea')!.value.split('\n')).toHaveLength(2)
    expect(gazda.querySelector('p.eroare')).toBeNull()
  })

  it('o rulare care se oprește cu o eroare sau cu stop o anunță de la primul pas, cu un buton spre locul ei', async () => {
    const gazda = await monteaza()
    await scrieIn(gazda.querySelector<HTMLTextAreaElement>('.intrare.matrice textarea')!, '0 1\n1 0')
    await apasa(gazda, 'Rulează')
    expect(gazda.querySelector('.oprire')?.textContent).toContain('Rularea se oprește cu o eroare la pasul 3: linia 4: împărțire la zero')
    await apasa(gazda, 'du-mă acolo')
    expect(pozitie(gazda)).toEqual({ pas: 3, din: 3 })
    expect(gazda.querySelector('.oprire')).toBeNull()
  })

  it('săgețile pe meniul de algoritmi merg prin pași, nu schimbă algoritmul; spațiul pe un buton nu pornește redarea', async () => {
    const gazda = await monteaza()
    const meniu = gazda.querySelector<HTMLSelectElement>('header select')!
    meniu.focus()
    await act(async () => {
      meniu.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))
    })
    expect(meniu.value).toBe('G')
    expect(pozitie(gazda)).toEqual({ pas: 2, din: 22 })
    const buton = [...gazda.querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent === 'aleator')!
    buton.focus()
    await act(async () => {
      buton.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }))
    })
    expect([...gazda.querySelectorAll('button')].some((b) => b.textContent === 'Pauză')).toBe(false)
  })

  it('PageDown și PageUp, tastele telecomenzii de prezentare, fac un pas ca săgețile, doar în modul prezentare', { timeout: 20000 }, async () => {
    const gazda = await monteaza()
    const pas = () => pozitie(gazda)?.pas
    const tasta = async (key: string, tinta: Element = document.body) => {
      const e = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
      await act(async () => {
        tinta.dispatchEvent(e)
      })
      return e.defaultPrevented
    }
    // in afara modului prezentare, PageDown ramane al paginii, care se poate derula
    expect(await tasta('PageDown')).toBe(false)
    expect(pas()).toBe(1)
    await tasta('p')
    expect(document.documentElement.classList.contains('prezentare')).toBe(true)
    const oprita = await tasta('PageDown')
    expect(pas()).toBe(2)
    // pagina nu se mai si deruleaza
    expect(oprita).toBe(true)
    await tasta('PageDown')
    expect(pas()).toBe(3)
    // pasul 3 calculeaza ceva: ca la sageata, intai se arata rezultatul, apoi se trece mai departe
    expect(intreaba(gazda)).toBe(true)
    await tasta('PageDown')
    expect(pas()).toBe(3)
    expect(intreaba(gazda)).toBe(false)
    await tasta('PageUp')
    await tasta('PageUp')
    expect(pas()).toBe(2)
    // si cand meniul de algoritmi a ramas cu focusul, unde browserul ar schimba algoritmul
    const meniu = gazda.querySelector<HTMLSelectElement>('header select')!
    expect(await tasta('PageDown', meniu)).toBe(true)
    expect(pas()).toBe(3)
    // la fel pe cursorul urmei, pe care PageDown l-ar duce inapoi cu o zecime
    expect(await tasta('PageDown', gazda.querySelector('.comenzi input[type="range"]')!)).toBe(true)
    expect(intreaba(gazda)).toBe(false)
    // in editor si in campuri tastele raman ale lor
    expect(await tasta('PageDown', gazda.querySelector('.intrare textarea')!)).toBe(false)
    expect(pas()).toBe(3)
    await tasta('p')
    expect(document.documentElement.classList.contains('prezentare')).toBe(false)
  })

  it('„păstrează la alt algoritm”: de la S_G la S_GPP rămân intrările și precizia, ca rezultatele să se compare', async () => {
    const gazda = await monteaza()
    await alege(gazda, 'S_G')
    const bifa = [...gazda.querySelectorAll<HTMLLabelElement>('.titlu-intrari label')][0].querySelector('input')!
    await act(async () => {
      bifa.click()
    })
    await alege(gazda, 'S_GPP')
    expect(gazda.querySelector<HTMLTextAreaElement>('.intrare.matrice textarea')!.value).toBe('0.0001 1\n1 1')
    expect(gazda.querySelector<HTMLSelectElement>('.precizie select')!.value).toBe('3')
    await comanda(gazda, 'laSfarsit')
    const x = [...gazda.querySelectorAll('.grila')].find((g) => g.querySelector('figcaption')?.textContent?.startsWith('x'))!
    expect([...x.querySelectorAll('.celula')].map((c) => c.textContent)).toEqual(['1', '1'])
  })

  it('cu 3 cifre, formula arată și valoarea dinainte de rotunjire', async () => {
    const gazda = await monteaza()
    await alege(gazda, 'S_G')
    await faraIntrebari(gazda)
    while (!formula(gazda).includes('rotunjit')) await comanda(gazda, 'pasInainte')
    expect(formula(gazda)).toContain('−9999')
    expect(formula(gazda)).toContain('rotunjit la 3 cifre')
  })

  it('un zero ratat de rotunjiri apare ca ≈0, cu valoarea exactă în titlul celulei', async () => {
    const gazda = await monteaza()
    await alege(gazda, 'SQR')
    await comanda(gazda, 'laSfarsit')
    const x = [...gazda.querySelectorAll('.grila')].find((g) => g.querySelector('figcaption')?.textContent?.startsWith('x'))!
    const celule = [...x.querySelectorAll<HTMLElement>('.celula')]
    expect(celule[1].textContent).toBe('≈0')
    expect(Math.abs(Number(celule[1].title.split('= ')[1]))).toBeLessThan(1e-14)
  })

  it('grila se citește ca tabel, iar legenda are contururile rolurilor', async () => {
    const gazda = await monteaza()
    const tabel = gazda.querySelector('.grila [role="table"]')!
    expect(tabel.getAttribute('aria-label')).toBe('A, 3 × 3')
    expect(tabel.querySelectorAll('[role="row"]')).toHaveLength(4)
    expect(tabel.querySelectorAll('[role="cell"]')).toHaveLength(9)
    expect(tabel.querySelector('[role="cell"]')?.getAttribute('aria-label')).toBe('A(1,1) = 1')
    // la inceput multiplicatorii din L nu sunt calculati: dupa roluri, legenda are si celula goala
    expect([...gazda.querySelectorAll('.legenda .celula')].map((c) => c.className)).toEqual(['celula rol-pivot', 'celula rol-scris', 'celula rol-citit', 'celula rol-gata', 'celula rol-mult', 'celula goala'])
    expect(gazda.querySelector('.comenzi button[aria-label="un pas înainte (săgeată dreapta)"]')).not.toBeNull()
  })

  it('numele indicilor stau pe marginile grilelor algoritmului, la linia și coloana lor, și urmează pașii; matricele din formulă nu le au', async () => {
    // GPP: a_33 ← a_33 - μ_31 a_13
    window.history.pushState({}, '', '/?algoritm=GPP&pas=24')
    const gazda = await monteaza()
    await faraIntrebari(gazda)
    const A = () => gazda.querySelector<HTMLElement>('.grile:not(.vederi-grile) .celule[aria-label^="A,"]')!
    const nume = (axa: string) => [...A().querySelectorAll<HTMLElement>(`.margine.${axa}`)].map((x) => `${x.dataset.nume} ${axa === 'linii' ? x.style.gridRow : x.style.gridColumn}`)
    // linia 1 a grilei este cea a numerelor coloanelor
    expect([nume('linii'), nume('coloane')]).toEqual([['k 2 / 3', 'i 4 / 5'], ['k 2 / 3', 'j 4 / 5']])
    expect(A().querySelectorAll('[role="rowheader"]')[2].getAttribute('aria-label')).toBe('3: i')
    // antetul lui k = 2 nu atinge nicio celulă, dar locul numelor rămâne
    const loc = A().style.paddingTop
    await comanda(gazda, 'pasInainte')
    expect([nume('linii'), nume('coloane'), A().style.paddingTop]).toEqual([[], [], loc])
    expect(gazda.querySelectorAll('.vederi-grile .grila').length).toBeGreaterThan(0)
    expect(gazda.querySelector('.vederi-grile .cu-margini')).toBeNull()
    // în ecuație, locul de deasupra este același la toate trei, și la necunoscuta care nu există încă
    await alege(gazda, 'S_G')
    const sus = [...gazda.querySelectorAll<HTMLElement>('.ecuatie .celule')].map((g) => g.style.paddingTop)
    expect(sus).toHaveLength(3)
    expect(new Set(sus)).toEqual(new Set([loc]))
  })

  it('eticheta unei noțiuni deschide panoul și o marchează', async () => {
    const gazda = await monteaza()
    expect(panou(gazda, 'notiuni').open).toBe(false)
    await apasa(gazda, 'Pivotul și pivotarea parțială')
    expect(panou(gazda, 'notiuni').open).toBe(true)
    expect(gazda.querySelector('#notiune-pivot')?.classList.contains('aleasa')).toBe(true)
    expect(gazda.querySelector('#notiune-pivot h4')?.textContent).toBe('Pivotul și pivotarea parțială')
  })

  it('panoul de noțiuni închis nu ține nicio noțiune în pagină; titlul lui, o etichetă sau ?notiune le aduc', async () => {
    const articole = (gazda: HTMLElement) => panou(gazda, 'notiuni').querySelectorAll('article').length
    const gazda = await monteaza()
    expect(articole(gazda)).toBe(0)
    await comutaPanoul(gazda, 'notiuni')
    expect(articole(gazda)).toBe(NOTIUNI.length)
    await comutaPanoul(gazda, 'notiuni', false)
    expect(articole(gazda)).toBe(0)
    await apasa(gazda, 'Pivotul și pivotarea parțială')
    expect(panou(gazda, 'notiuni').querySelector('#notiune-pivot')).not.toBeNull()

    window.history.replaceState(null, '', '/?notiune=pivot')
    expect(articole(await monteaza())).toBe(NOTIUNI.length)
  })

  it('o matrice mare oprește animațiile, dar pașii rămân', async () => {
    const mare = Array.from({ length: 13 }, (_, i) => Array.from({ length: 13 }, (_, j) => (i === j ? 9 : 1)).join(' ')).join('\n')
    localStorage.setItem('mn.propriu', JSON.stringify({ sursa: 's ← 0\npentru i = 1 : n\n    s ← s + a_ii', definitii: [{ nume: 'A', tip: 'matrice', text: mare }] }))
    const gazda = await monteaza()
    await alege(gazda, 'propriu')
    expect(celule(gazda, '.static')).toHaveLength(169)
    expect(gazda.querySelector('.scena .matrice-mare')?.textContent).toContain('animațiile sunt oprite')
    // un program doar pe elemente nu are operatii intre tablouri de aratat
    expect(panou(gazda, 'operatii').textContent).toContain('lucrează doar pe elemente')
  })

  it('parametrii din adresă aleg algoritmul și pasul', async () => {
    window.history.pushState({}, '', '/?algoritm=S_GPP&pas=5')
    try {
      const gazda = await monteaza()
      expect(algoritmAles(gazda)).toBe('S_GPP')
      expect(pozitie(gazda)?.pas).toBe(5)
    } finally {
      window.history.pushState({}, '', '/')
    }
  })

  it('butonul EN traduce interfața și mesajele urmei, butonul de temă schimbă atributul', async () => {
    const gazda = await monteaza()
    await apasa(gazda, 'EN')
    expect(gazda.querySelector('h1')?.textContent).toBe('Algorithm visualizer for Numerical Methods')
    expect(stare(gazda)).toContain('step 1 of 22')
    expect(gazda.querySelector('header select option')?.textContent).toContain('Matrix-vector')
    expect(panou(gazda, 'operatii').querySelector('h2')?.textContent).toBe('Matrix operations')
    expect(localStorage.getItem('mn.limba')).toBe('en')

    // pseudocodul din biblioteca trece si el in engleza, cu aceleasi linii
    expect(gazda.querySelector('.cm-content')?.textContent).toContain('for k = 1 : n-1')
    expect(gazda.querySelector('.cm-content')?.textContent).toContain('μ over A')
    // adresa tine limba aleasa, pentru o reincarcare
    expect(window.location.search).toContain('limba=en')

    await apasa(gazda, 'Dark theme')
    expect(document.documentElement.dataset.tema).toBe('intunecat')
    expect(localStorage.getItem('mn.tema')).toBe('intunecat')
    await apasa(gazda, 'Light theme')
    expect(document.documentElement.dataset.tema).toBe('luminos')
  })

  it('meniul de tip și butoanele de dimensiune generează matricea cerută, iar rândul de proprietăți o descrie', async () => {
    const gazda = await monteaza()
    // exemplul de la G: proprietatile lui apar sub matrice
    expect(gazda.querySelector('.intrare .proprietati')?.textContent).toContain('submatricele lider principale de ordin cel mult 2 nesingulare')
    await scrieIn(gazda.querySelector<HTMLSelectElement>('.tip-matrice select')!, 'tridiagonala')
    const A = () => gazda.querySelector<HTMLTextAreaElement>('.intrare.matrice textarea')!.value.split('\n').map((l) => l.trim().split(/\s+/).map(Number))
    // butonul spune ce generează tipul ales, nu doar numele lui
    expect([...gazda.querySelectorAll('button')].find((b) => b.textContent === 'aleator')!.title).toBe(natura('tridiagonala')!.aleator!.ro)
    expect(A()).toHaveLength(3)
    expect(A()[0][2]).toBe(0)
    expect(A()[2][0]).toBe(0)
    expect(gazda.querySelector('.intrare .proprietati')?.textContent).toContain('tridiagonală')
    // G cere o matrice patrata: un singur control, ordinul
    const plus = gazda.querySelector<HTMLButtonElement>('.forma-intrare button[aria-label="ordinul: cu unu mai mult"]')!
    await act(async () => {
      plus.click()
    })
    expect(A()).toHaveLength(4)
    expect(A().every((l) => l.length === 4)).toBe(true)
    // tipul ales ramane: matricea noua e tot tridiagonala, iar rularea a pornit pe ea
    expect(A()[0][3]).toBe(0)
    expect(gazda.querySelectorAll('.grila')[0].querySelectorAll('.celula').length).toBe(16)
  })

  it('un contraexemplu din curs încarcă valorile lui și rulează: G se oprește la pivotul nul', async () => {
    const gazda = await monteaza()
    expect(gazda.querySelector('.contraexemple summary')?.textContent).toBe('Contraexemple și cazuri limită (1)')
    await apasa(gazda, 'pivot nul, deși A este nesingulară')
    expect(gazda.querySelector<HTMLTextAreaElement>('.intrare.matrice textarea')!.value).toBe('0 1 2\n1 1 1\n2 1 3')
    // rularea se opreste la impartirea la pivotul nul, iar scena anunta oprirea
    expect(gazda.querySelector('.oprire')?.textContent).toContain('împărțire la zero')
  })

  // montarea si drumul pana la ultimul pas dureaza peste o secunda: sub incarcare, limita implicita de 5 s nu ajunge
  it('panoul "Ce rămâne adevărat" verifică invariantul lui G pe valorile din grilă', { timeout: 20000 }, async () => {
    const gazda = await monteaza()
    const p = () => panou(gazda, 'invariant')
    expect(p().textContent).toMatch(/niciun pas/i)
    await act(async () => {
      document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }))
    })
    expect(p().textContent).toContain('La ieșirea din buclă, după 2 pași:')
    expect(p().querySelector('.verificat')?.className).toBe('verificat ok')
    expect(p().querySelector('summary .rezumat')?.textContent).toBe('2 pași compleți · ok')
  })

  it('invariantul numește pasul prin variabila buclei, cu singularul la un singur pas', async () => {
    // pasul 16 al urmei este antetul buclei exterioare pentru k = 2
    window.history.pushState({}, '', '/?algoritm=G&pas=16')
    try {
      const gazda = await monteaza()
      const p = panou(gazda, 'invariant')
      expect(p.textContent).toContain('La începutul pasului k = 2, după 1 pas complet:')
      expect(p.querySelector('summary .rezumat')?.textContent).toBe('1 pas complet · ok')
    } finally {
      window.history.pushState({}, '', '/')
    }
  })

  it('panoul de condiționare încarcă matricea Hilbert din carte și arată κ∞ ≈ 748', async () => {
    const gazda = await monteaza()
    await alege(gazda, 'S_GPP')
    const p = () => panou(gazda, 'conditionare')
    // inchis, experimentul nu ruleaza
    expect(p().querySelector('table')).toBeNull()
    await comutaPanoul(gazda, 'conditionare')
    expect(p().textContent).toContain('κ∞(A) = ‖A−1‖∞ ‖A‖∞')
    await apasa(gazda, 'matricea Hilbert H3 (hij = 1/(i + j − 1)): κ∞ ≈ 748')
    expect(gazda.querySelector<HTMLTextAreaElement>('.intrare.matrice textarea')!.value.split('\n')[0]).toBe('1 0.5 0.3333333333333333')
    const randuri = [...p().querySelectorAll('tbody tr')].map((r) => [...r.querySelectorAll('td')].map((c) => c.textContent))
    expect(Number(randuri[2][1])).toBeCloseTo(748, 0)
    // b este ales ca marginea sa fie atinsa: x se schimba de κ∞ ori mai mult decat b
    expect(p().textContent).toContain('de 748 ori cea a lui b')
  })

  it('un exercițiu de adaptare pornește de la G, iar soluția lui trece toate cerințele', async () => {
    const gazda = await monteaza()
    await alege(gazda, 'adaptare:G-tridiagonala')
    const p = () => panou(gazda, 'adaptare')
    expect(p().textContent).toContain('A este tridiagonală')
    // "aleator" si dimensiunile pastreaza structura exercitiului
    expect(gazda.querySelector<HTMLSelectElement>('.tip-matrice select')!.value).toBe('tridiagonala')
    // pseudocodul de pornire este G nemodificat: rezultat corect, dar atinge zerourile
    expect(gazda.querySelector('.cm-content')?.textContent).toContain('pentru j = k+1 : n')
    const cerinte = () => [...p().querySelectorAll('.cerinte li')].map((li) => li.className)
    expect(cerinte()).toEqual(['ok', 'rau', 'rau'])
    await apasa(gazda, 'pune soluția în editor și rulează')
    expect(cerinte()).toEqual(['ok', 'ok', 'ok'])
    expect(p().textContent).toContain('Adaptare reușită')
    expect(window.location.search).toContain('algoritm=adaptare%3AG-tridiagonala')
    // in modul exercitiu se arata si invariantul algoritmului de pornire
    expect(arePanou(gazda, 'invariant')).toBe(true)
  })

  it('în exercițiul LTRIS, butonul de dimensiune mărește L și vectorul b împreună', async () => {
    const gazda = await monteaza()
    await alege(gazda, 'adaptare:LTRIS-bidiagonala')
    const plus = gazda.querySelector<HTMLButtonElement>('.forma-intrare button[aria-label="ordinul: cu unu mai mult"]')!
    await act(async () => {
      plus.click()
    })
    const L = gazda.querySelector<HTMLTextAreaElement>('.intrare.matrice textarea')!.value.split('\n')
    const b = gazda.querySelector<HTMLTextAreaElement>('.intrare.vector textarea')!.value.trim().split(/\s+/)
    expect(L).toHaveLength(6)
    expect(b).toHaveLength(6)
    expect(gazda.querySelector('.oprire')).toBeNull()
  })

  it('panoul de cost în funcție de n desenează flopii numărați lângă formulă, doar când e deschis', async () => {
    const gazda = await monteaza()
    const p = panou(gazda, 'cost-n')
    // inchis, nu ruleaza nimic
    expect(p.querySelector('.grafic')).toBeNull()
    await comutaPanoul(gazda, 'cost-n')
    expect(p.querySelectorAll('.grafic svg .punct')).toHaveLength(7)
    expect(p.querySelector('.legenda-cost')?.textContent).toContain('formula: ≈ 2n3/3 flopi')
    const randuri = [...p.querySelectorAll('tbody tr')].map((r) => [...r.querySelectorAll('td')].map((c) => c.textContent))
    // n = 3: G numara 13 flopi, iar formula da 2·27/3 = 18
    expect(randuri[1].slice(0, 3)).toEqual(['3', '13', '18'])
  })

  it('panoul de complexitate la scară scrie formula aflată din pseudocod, o verifică pe rulare și compară cu perechile din curs', async () => {
    const gazda = await monteaza()
    const p = panou(gazda, 'scalare')
    // inchis, nu numara nimic
    expect(p.querySelector('.formula')).toBeNull()
    await comutaPanoul(gazda, 'scalare')
    // G: N(n) = 2n³/3 − n²/2 − n/6, exact pe rularea curenta (n = 3, 13 flopi)
    expect(p.querySelector('.formula')?.textContent).toContain('N(n)=')
    const ajutoare = [...p.querySelectorAll('p.ajutor')].map((a) => a.textContent)
    expect(ajutoare.some((a) => a?.includes('Termenul dominant este 2n³/3: costul crește ca n³, deci la un n de 10 ori mai mare sunt de 1000 de ori mai multe operații.'))).toBe(true)
    expect(ajutoare.some((a) => a?.includes('La intrările curente (n = 3) formula dă exact flopii numărați de rulare: 13 flopi.'))).toBe(true)
    // tabelul la n mari: n = 10⁶ cere 2/3 · 10¹⁸ flopi
    const randuri = [...p.querySelectorAll('.scalare-tabel tbody tr')].map((r) => [...r.querySelectorAll('td')].map((c) => c.textContent))
    expect(randuri.map((r) => r[0])).toEqual(['3 (acum)', '10', '100', '1 000', '10 000', '100 000', '10⁶'])
    expect(randuri[6][1]).toBe('6.67·10¹⁷')
    // seriile implicite sunt primele trei rude ale lui G
    const legenda = () => [...p.querySelectorAll('.legenda-cost li')].map((l) => l.textContent?.trim())
    const rude = relatii.relatii('G').slice(0, 3).map((r) => r.alg)
    expect(legenda()).toEqual(['G', ...rude.map((a) => a.nume.ro)])
    expect(p.querySelectorAll('.grafic svg polyline.serie')).toHaveLength(4)
    // perechile din curs, alese in locul lor, daca nu sunt chiar ele
    const bifa = (id: string) => [...p.querySelectorAll('.scalare-serii label')].find((l) => l.textContent?.trim() === algoritm(id)!.titlu.ro)!.querySelector('input')!
    const dinCurs = ['GPP', 'LU', 'CHOL']
    for (const a of rude) if (!dinCurs.includes(a.id)) await act(async () => bifa(a.id).click())
    for (const id of dinCurs) if (!bifa(id).checked) await act(async () => bifa(id).click())
    expect(legenda().sort()).toEqual(['CHOL', 'G', 'GPP', 'LU'])
    // GPP numara aceiasi flopi ca G (comparatiile pivotarii nu sunt flopi); Cholesky, jumatate
    const praguri = [...p.querySelectorAll('.scalare-praguri li')].map((l) => l.textContent)
    expect(praguri).toContain('G și GPP costă la fel.')
    expect(praguri).toContain('G nu costă mai puțin decât CHOL la niciun n între 2 și 10⁹.')
  })

  it('comparația arată matricele rezultat mici una lângă alta, în locul formei lor', async () => {
    const gazda = await monteaza()
    const p = panou(gazda, 'comparatie')
    expect([...p.querySelectorAll('.matrice-comparate figcaption')].map((f) => f.textContent)).toEqual(['G', 'GPP'])
    expect(p.querySelectorAll('.matrice-comparate .katex')).toHaveLength(2)
    expect([...p.querySelectorAll('tbody tr')].some((r) => r.textContent?.startsWith('rezultat'))).toBe(false)
  })

  it('comparația spune de ce lipsește diferența când pivotarea a schimbat linii, și scrie numărul când nu a schimbat', async () => {
    const gazda = await monteaza()
    const p = () => panou(gazda, 'comparatie').textContent
    // exemplul lui G: GPP aduce linia 2 sus
    expect(p()).toContain('Liniile celor două rezultate A sunt în altă ordine, pentru că pivotarea a făcut alte interschimbări: elementele de pe aceeași poziție nu înseamnă același lucru')
    expect(p()).not.toContain('Cea mai mare diferență')
    await apasa(gazda, 'EN')
    expect(p()).toContain('The rows of the two results A are in a different order, because pivoting made different swaps: entries at the same position do not mean the same thing')
    await apasa(gazda, 'RO')
    await scrieIn(gazda.querySelector<HTMLTextAreaElement>('.intrare.matrice textarea')!, '2 1\n1 3')
    await apasa(gazda, 'Rulează')
    expect(p()).toContain('Cea mai mare diferență dintre cele două rezultate A: 0.')
    expect(p()).not.toContain('în altă ordine')
  })

  it('panoul de comparație rulează aceleași intrări cu GPP și trece la el păstrând intrările', async () => {
    const gazda = await monteaza()
    await apasa(gazda, 'pivot nul, deși A este nesingulară')
    const p = panou(gazda, 'comparatie')
    expect(p.querySelector('select')?.value).toBe('GPP')
    const randuri = [...p.querySelectorAll('tbody tr')].map((r) => [...r.querySelectorAll('td')].map((c) => c.textContent))
    expect(randuri[0][1]).toContain('eroare')
    expect(randuri[0][2]).toBe('până la capăt')
    await apasa(gazda, 'Treci la GPP, cu aceleași intrări')
    expect(algoritmAles(gazda)).toBe('GPP')
    expect(gazda.querySelector<HTMLTextAreaElement>('.intrare.matrice textarea')!.value).toBe('0 1 2\n1 1 1\n2 1 3')
    expect(gazda.querySelector('.oprire')).toBeNull()
  })

  it('comparația cu un algoritm care își numește altfel intrările are și ea butonul, care îl deschide cu ele calculate', async () => {
    // Citit de la coadă la cap, sistemul U x = b este unul inferior triunghiular, L y = c, cu y = (x_3, x_2, x_1).
    // Relația o dă testul, ca el să nu țină de ce scriu fișele.
    const invers = <T,>(v: T[]) => [...v].reverse()
    const legatura: Legatura = {
      cu: 'LTRIS',
      fel: 'oglinda',
      schimbare: { ro: 'de la ultima linie la prima', en: 'from the last row to the first' },
      intrari: ({ U, b }) => ({ L: invers((U as number[][]).map(invers)), b: invers(b as number[]) }),
    }
    const cuRelatia = relatii.leaga(BIBLIOTECA.map((a) => (a.id === 'UTRIS' ? { ...a, fisa: { ...a.fisa, legaturi: [legatura] } as Fisa } : a)))
    const spion = vi.spyOn(relatii, 'relatii').mockImplementation(cuRelatia)
    try {
      const gazda = await monteaza()
      await alege(gazda, 'UTRIS')
      const alte = panou(gazda, 'comparatie').querySelector<HTMLSelectElement>('select')!
      expect(alte.value).toBe('LTRIS')
      await apasa(gazda, 'Treci la LTRIS, cu aceleași intrări')
      expect(algoritmAles(gazda)).toBe('LTRIS')
      const valori = [...gazda.querySelectorAll<HTMLTextAreaElement>('.intrare textarea')].map((x) => x.value)
      expect(valori).toEqual(['4 0 0\n2 3 0\n-1 1 2', '8 11 3'])
      // U = [2 1 -1; 0 3 2; 0 0 4], b = (3, 11, 8): x_3 = 2, x_2 = 7/3, x_1 = 4/3
      await comanda(gazda, 'laSfarsit')
      const x = [...gazda.querySelectorAll('.grila')].find((g) => g.querySelector('figcaption')?.textContent?.startsWith('x'))!
      expect([...x.querySelectorAll('.celula')].map((c) => c.textContent)).toEqual(['2', '2.333', '1.333'])
    } finally {
      spion.mockRestore()
    }
  })

  it('precizia din adresă: doar valorile din meniu, iar dubla precizie aleasă la S_G rămâne în adresă', async () => {
    const precizie = (gazda: HTMLElement) => gazda.querySelector<HTMLSelectElement>('.precizie select')!
    window.history.pushState({}, '', '/?algoritm=G&cifre=7')
    try {
      const gazda = await monteaza()
      // lista din meniu este cea după care se citesc adresa, lecțiile și exemplele fișelor
      expect([...precizie(gazda).options].map((o) => Number(o.value))).toEqual(PRECIZII)
      expect(precizie(gazda).value).toBe('0')
      expect(stare(gazda)).not.toContain('7 cifre')
      await alege(gazda, 'S_G')
      expect(precizie(gazda).value).toBe('3')
      await scrieIn(precizie(gazda), '0')
      expect(new URLSearchParams(window.location.search).get('cifre')).toBe('0')
    } finally {
      window.history.pushState({}, '', '/')
    }
    window.history.pushState({}, '', '/?algoritm=S_G&cifre=0')
    try {
      expect(precizie(await monteaza()).value).toBe('0')
    } finally {
      window.history.pushState({}, '', '/')
    }
  })

  it('?notiune=pivot deschide panoul de noțiuni la acea noțiune', async () => {
    window.history.pushState({}, '', '/?notiune=pivot')
    try {
      const gazda = await monteaza()
      expect(panou(gazda, 'notiuni').open).toBe(true)
      expect(gazda.querySelector('#notiune-pivot')?.className).toBe('aleasa')
    } finally {
      window.history.pushState({}, '', '/')
    }
  })

  it('scorul exercițiului: un pas se numără o singură dată, iar schimbarea limbii nu îl șterge', async () => {
    const gazda = await monteaza()
    const raspunde = async (valoare: string) => {
      await scrieIn(campRaspuns(gazda)!, valoare)
      await apasa(gazda, 'Verifică')
    }
    await comanda(gazda, 'urmatoareaScriere')
    await raspunde('2')
    expect(gazda.querySelector('.verdict')?.textContent).toBe('Corect. Corecte: 1 din 1.')
    // un pas înapoi ascunde din nou rezultatul aceluiași pas; al doilea răspuns nu se mai numără
    await comanda(gazda, 'pasInapoi')
    expect(campRaspuns(gazda)).not.toBeNull()
    await raspunde('2')
    expect(gazda.querySelector('.verdict')?.textContent).toBe('Corect. Corecte: 1 din 1.')
    await apasa(gazda, 'EN')
    expect(gazda.querySelector('.verdict')?.textContent).toBe('Correct. Correct: 1 of 1.')
  })

  it('pseudocodul propriu: șablonul urmează limba, iar precizia pornește dublă și după S_G', async () => {
    const gazda = await monteaza()
    await alege(gazda, 'S_G')
    await alege(gazda, 'propriu')
    expect(gazda.querySelector<HTMLSelectElement>('.precizie select')!.value).toBe('0')
    expect(gazda.querySelector('.cm-content')?.textContent).toContain('Scrie aici pseudocodul')
    await apasa(gazda, 'EN')
    expect(gazda.querySelector('.cm-content')?.textContent).toContain('Write your pseudocode here')
  })

  it('pasul din adresă se folosește o dată, chiar dacă prima rulare nu reușește', async () => {
    localStorage.setItem('mn.propriu', JSON.stringify({ sursa: 'pentru i = 1 : n\nx ← 1', definitii: [] }))
    window.history.pushState({}, '', '/?algoritm=propriu&pas=6')
    try {
      const gazda = await monteaza()
      expect(gazda.querySelector('.eroare')).not.toBeNull()
      await alege(gazda, 'G')
      expect(pozitie(gazda)?.pas).toBe(1)
    } finally {
      window.history.pushState({}, '', '/')
    }
  })

  it('în exercițiul de adaptare, mesajul unei erori de rulare urmează limba', async () => {
    const gazda = await monteaza()
    await alege(gazda, 'adaptare:G-tridiagonala')
    const editor = EditorView.findFromDOM(gazda.querySelector<HTMLElement>('.cm-editor')!)!
    await act(async () => {
      editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: 'x ← 1 / 0' } })
    })
    await apasa(gazda, 'Rulează')
    const p = () => panou(gazda, 'adaptare').textContent
    expect(p()).toContain('împărțire la zero')
    await apasa(gazda, 'EN')
    expect(p()).toContain('division by zero')
  })

  it('comparația MP cu MPI suprapune curbele e_k ale celor două rulări, pe iterații sau pe flopi, cu tabel', async () => {
    const gazda = await monteaza()
    await alege(gazda, 'MP')
    const p = panou(gazda, 'comparatie')
    expect(p.querySelector('select')?.value).toBe('MPI')
    const curbe = p.querySelector('.curbe')!
    expect(curbe).not.toBeNull()
    expect(curbe.querySelectorAll('svg polyline.serie')).toHaveLength(2)
    // 24 de evaluari la MP, 6 la MPI, ca in tabelul 4.1 din carte
    expect(curbe.querySelectorAll('.grafic circle.punct')).toHaveLength(24)
    expect(curbe.querySelectorAll('.grafic rect.punct.a-doua')).toHaveLength(6)
    expect([...curbe.querySelectorAll('.grafic text.eticheta')].map((e) => e.textContent)).toEqual(['MP', 'MPI'])
    expect(curbe.querySelector('.grafic svg')?.getAttribute('aria-label')).toBe('curbele de convergență: MP cu 23 de iterații, MPI cu 5 iterații')
    expect(curbe.querySelectorAll('tbody tr')).toHaveLength(24)
    const randuri = [...curbe.querySelectorAll('tbody tr')].map((r) => [...r.querySelectorAll('td')].map((c) => c.textContent))
    expect(randuri[0][0]).toBe('0')
    expect(randuri[23][3]).toBe('–')
    expect(curbe.textContent).toContain('pragul, 1e-15')
    // pe axa flopilor, eticheta axei se schimba
    const texte = () => [...curbe.querySelectorAll('.grafic text.gradatie')].map((e) => e.textContent)
    expect(texte()).toContain('iterația')
    await scrieIn(curbe.querySelector('select')!, 'flopi')
    expect(texte()).toContain('flopi')
    expect(texte()).not.toContain('iterația')
    // G nu are iteratii: fara curbe
    await alege(gazda, 'G')
    expect(panou(gazda, 'comparatie').querySelector('.curbe')).toBeNull()
  })

  it('costul în funcție de n pune a doua serie pentru perechile din curs: Cholesky lângă G, cu raportul în tabel', async () => {
    const gazda = await monteaza()
    await alege(gazda, 'CHOL')
    const p = panou(gazda, 'cost-n')
    await comutaPanoul(gazda, 'cost-n')
    expect(p.querySelectorAll('.grafic svg circle.punct')).toHaveLength(7)
    expect(p.querySelectorAll('.grafic svg rect.punct.a-doua')).toHaveLength(7)
    expect(p.querySelector('.legenda-cost')?.textContent).toContain('flopi numărați de G, pe aceleași intrări')
    expect([...p.querySelectorAll('.grafic text.eticheta')].map((e) => e.textContent)).toEqual(['G', 'CHOL', 'formula'])
    expect([...p.querySelectorAll('thead th')].map((e) => e.textContent)).toEqual(['n', 'CHOL', 'formula', 'numărați / formulă', 'G', 'CHOL / G'])
    const randuri = [...p.querySelectorAll('tbody tr')].map((r) => [...r.querySelectorAll('td')].map((c) => c.textContent))
    // n = 8: G numara 308 flopi, raportul ≈ 0.5
    expect(randuri[6][4]).toBe('308')
    expect(Number(randuri[6][5])).toBeGreaterThan(0.4)
    expect(Number(randuri[6][5])).toBeLessThan(0.7)
    expect(p.textContent).toContain('de două ori mai puține decât eliminarea gaussiană')
    // G nu are pereche: graficul ramane cu o serie si patru coloane
    await alege(gazda, 'G')
    await alegeFila(gazda, 'incearca')
    expect(panou(gazda, 'cost-n').querySelectorAll('.grafic svg rect.punct.a-doua')).toHaveLength(0)
    expect(panou(gazda, 'cost-n').querySelectorAll('thead th')).toHaveLength(4)
  })

  it('sistemul Ax = b stă în scenă ca ecuație: grilele L · x = b, linia i încadrată și ecuația i scrisă în card', async () => {
    const gazda = await monteaza()
    expect(gazda.querySelector('.ecuatie')).toBeNull()
    await alege(gazda, 'LTRIS')
    const ecuatie = gazda.querySelector('.ecuatie')!
    expect([...ecuatie.querySelectorAll('.grila figcaption')].map((f) => f.firstChild?.textContent?.trim())).toEqual(['L', 'x', 'b'])
    expect([...ecuatie.querySelectorAll('.op')].map((o) => o.textContent)).toEqual(['·', '='])
    // x ← b nu lucreaza pe o ecuatie anume
    expect(gazda.querySelector('.rand.ec')).toBeNull()
    expect(gazda.querySelector('.ecuatie-card')).toBeNull()
    await faraIntrebari(gazda)
    await comanda(gazda, 'pasInainte')
    // antetul "pentru i = 1 : n": ecuatia 1 in cele trei grile si in card
    expect(gazda.querySelectorAll('.ecuatie .rand.ec')).toHaveLength(3)
    expect(gazda.querySelector('.grila .indice.ec')?.textContent).toBe('1')
    expect(gazda.querySelector('.ecuatie-card .nr')?.textContent).toBe('ec. 1')
    expect(gazda.querySelector('.ecuatie-card annotation')?.textContent).toBe('2\\,x_{1} = 2')
    await comanda(gazda, 'laSfarsit')
    // pasul final nu are linie de cod, deci nici ecuatie marcata; cu un pas inapoi, x_3 ← x_3 / l_33 cu ecuatia 3 satisfacuta de x
    expect(gazda.querySelector('.ecuatie-card')).toBeNull()
    expect(gazda.querySelector('.rand.ec')).toBeNull()
    await comanda(gazda, 'pasInapoi')
    expect(gazda.querySelector('.ecuatie-card .nr')?.textContent).toBe('ec. 3')
    expect(gazda.querySelector('.ecuatie-card .cu-valori.satisfacuta')).not.toBeNull()
    expect(gazda.querySelector('.ecuatie-card .cu-valori')?.textContent).toContain('cu x curent:')
    // MPI: titlul (μI − A) z = y peste grilele B, z, y, de cand exista B (fie B[n,n], linia 2)
    await alege(gazda, 'MPI')
    expect(gazda.querySelector('.ecuatie')).toBeNull()
    await comanda(gazda, 'laSfarsit')
    expect(gazda.querySelector('.ecuatie .titlu-ecuatie annotation')?.textContent).toBe('(\\mu I - A)\\, z = y')
    expect([...gazda.querySelectorAll('.ecuatie .grila figcaption')].map((f) => f.firstChild?.textContent?.trim())).toEqual(['B', 'z', 'y'])
    // S_G: x nu exista pana la x ← b, deci locul lui este gol; la sfarsit grila e acolo
    await alege(gazda, 'S_G')
    const goale = () => [...gazda.querySelectorAll('.ecuatie .grila')].map((g) => g.querySelectorAll('.celula.goala').length)
    expect(goale()).toEqual([0, 2, 0])
    const x = gazda.querySelectorAll('.ecuatie .grila')[1]
    expect([x.querySelector('figcaption')!.textContent, x.querySelector('[role="cell"]')!.getAttribute('aria-label')]).toEqual(['x 2', 'x(1): încă necalculat'])
    // legenda o spune și cu matricele din formulă ascunse, care au și ele celule goale
    await act(async () => gazda.querySelector<HTMLInputElement>('.comutatoare .bifa input')!.click())
    expect([...gazda.querySelectorAll('.legenda li')].map((l) => l.textContent)).toContain('încă necalculat')
    await comanda(gazda, 'laSfarsit')
    expect(goale()).toEqual([0, 0, 0])
  })

  it('SQR: titlul fazei deasupra grilelor și vederea geometrică pentru două necunoscute', async () => {
    const gazda = await monteaza()
    await alege(gazda, 'SQR')
    expect(gazda.querySelector('.faza .nr')?.textContent).toBe('faza 1 din 3')
    expect(gazda.querySelector('.faza annotation')?.textContent).toBe('Q^T A = R')
    // trei ecuatii ca drepte, solutia CMMP, fara x pana nu e calculat
    expect(panou(gazda, 'geometrie').querySelectorAll('svg .dreapta')).toHaveLength(3)
    expect(panou(gazda, 'geometrie').querySelector('svg .solutie')).not.toBeNull()
    expect(panou(gazda, 'geometrie').querySelector('svg .punct.curent')).toBeNull()
    expect(panou(gazda, 'geometrie').textContent).toContain('soluția CMMP x*, (0.667, 0)')
    await comanda(gazda, 'laSfarsit')
    // pasul final nu are linie, deci nici faza; x calculat ramane in desen
    expect(gazda.querySelector('.faza')).toBeNull()
    expect(panou(gazda, 'geometrie').querySelectorAll('svg .punct.curent')).toHaveLength(1)
    expect(panou(gazda, 'geometrie').querySelector('svg')?.getAttribute('aria-label')).toContain('x calculat de algoritm: (0.667,')
    await comanda(gazda, 'pasInapoi')
    expect(gazda.querySelector('.faza .nr')?.textContent).toBe('faza 3 din 3')
    expect(gazda.querySelector('.faza annotation')?.textContent).toBe("R' x = d'")
    // QR singur nu are faze
    await alege(gazda, 'QR')
    expect(gazda.querySelector('.faza')).toBeNull()
  })

  it('pseudocodul propriu apelează un algoritm din bibliotecă ca un pas, iar cardul îl deschide cu aceste intrări', async () => {
    const gazda = await monteaza()
    await alege(gazda, 'propriu')
    await faraIntrebari(gazda)
    await comanda(gazda, 'laSfarsit')
    // sablonul se incheie cu y ← S_GPP(A, b): pasul dinaintea celui final este apelul
    await comanda(gazda, 'pasInapoi')
    expect(stare(gazda)).toContain('linia 8')
    expect(gazda.querySelector('.apel-card')?.textContent).toContain('apel S_GPP:')
    expect(gazda.querySelector('.pas .formula annotation')?.textContent).toBe('y \\leftarrow \\mathrm{S\\_GPP}(A, b)')
    expect(celule(gazda, '.rol-scris')).toHaveLength(3)
    expect(celule(gazda, '.rol-citit')).toHaveLength(12)
    await apasa(gazda, 'deschide S_GPP cu aceste intrări')
    expect(algoritmAles(gazda)).toBe('S_GPP')
    expect([...gazda.querySelectorAll<HTMLInputElement>('.intrare .nume')].map((x) => x.value)).toEqual(['A', 'b'])
    expect(gazda.querySelector<HTMLTextAreaElement>('.intrare.matrice textarea')!.value).toBe('4 1 0\n1 3 1\n0 1 2')
    expect(pozitie(gazda)?.pas).toBe(1)
  })

  it('algoritmul deschis din card numără flopii scriși acolo și când argumentele au valori întregi', async () => {
    // Niciun algoritm din bibliotecă nu face calcule între scalarii lui de intrare, deci testul pune în locul lui
    // matvec o rotație aplicată unei perechi de numere. x = (0, 5) dă c = 0 și s = 1, care sunt date, nu contoare.
    const intrari = ['c', 's', 'a', 'b'].map((nume) => ({ nume, tip: 'scalar' as const, exemplu: 1, descriere: { ro: '', en: '' } }))
    const rotatie: Algoritm = { ...algoritm('matvec')!, fisa: undefined, sursa: 't ← c a + s b\nb ← c b - s a\na ← t', intrari, iesiri: ['a', 'b'], estimare: () => 6, numpy: undefined }
    const spion = vi.spyOn(biblioteca, 'algoritm').mockImplementation((id) => (id === 'matvec' ? rotatie : BIBLIOTECA.find((a) => a.id === id)))
    try {
      localStorage.setItem('mn.propriu', JSON.stringify({ sursa: 'r ← ‖x‖\nc ← x_1 / r\ns ← x_2 / r\n[u, v] ← matvec(c, s, x_1, x_2)', definitii: [{ nume: 'x', tip: 'vector', text: '0 5' }] }))
      const gazda = await monteaza()
      await alege(gazda, 'propriu')
      await faraIntrebari(gazda)
      await comanda(gazda, 'laSfarsit')
      await comanda(gazda, 'pasInapoi')
      expect(gazda.querySelector('.apel-card')?.textContent).toContain('6 flopi')
      await apasa(gazda, 'deschide matvec cu aceste intrări')
      expect([...gazda.querySelectorAll<HTMLInputElement>('.intrare input:not(.nume)')].map((x) => x.value)).toEqual(['0', '1', '0', '5'])
      await comanda(gazda, 'laSfarsit')
      expect(stare(gazda)).toContain('6 flopi')
    } finally {
      spion.mockRestore()
    }
  })

  // doi algoritmi incarcati si dusi pana la ultimul pas: sub incarcare, limita implicita de 5 s nu ajunge
  it('grilele din formulă primesc lățimea coloanelor după valorile lor, ca textul să nu fie tăiat', { timeout: 20000 }, async () => {
    const gazda = await monteaza()
    // Fiecare grila din formula, pe coloane: cate caractere i se rezerva (din stilul grilei) si cat de
    // lung e cel mai lung text din coloana. Niciun text nu are voie sa treaca de latimea coloanei lui.
    const grile = () =>
      Object.fromEntries(
        [...gazda.querySelectorAll<HTMLElement>('.vederi-grile .grila .celule')].map((g) => {
          const nume = g.getAttribute('aria-label')!.split(',')[0]
          const rezervat = [...g.style.gridTemplateColumns.matchAll(/(\d+)ch/g)].map((x) => Number(x[1]))
          const randuri = [...g.querySelectorAll('.rand')].map((r) => [...r.querySelectorAll('.celula')].map((c) => c.textContent!.length)).filter((r) => r.length > 0)
          const lung = randuri[0].map((_, j) => Math.max(...randuri.map((r) => r[j])))
          expect(rezervat, nume).toHaveLength(lung.length)
          lung.forEach((l, j) => expect(rezervat[j], `${nume}, coloana ${j + 1}`).toBeGreaterThanOrEqual(l))
          return [nume, { rezervat, lung }] as const
        }),
      )
    await alege(gazda, 'QR')
    await comanda(gazda, 'laSfarsit')
    const qr = grile()
    // Q are elemente ca -0.6667, de 7 caractere
    expect(Math.max(...qr.Q.lung)).toBe(7)
    // R are -3 si -1 pe prima linie si -3.162 pe a doua: a doua coloana primeste mai mult decat prima
    expect(qr.R.lung).toEqual([2, 6])
    expect(qr.R.rezervat[0]).toBeLessThan(qr.R.rezervat[1])
    // c = D⁻¹b de la Jacobi este un vector, deci o singura coloana: 5.5 deasupra lui 1.857
    await alege(gazda, 'JACOBI')
    await comanda(gazda, 'laSfarsit')
    expect(grile().c.lung).toEqual([5])
  })

  it('matricele din formulă: un element încă necalculat este o celulă goală, nu un 0, explicată în legendă, iar la sfârșit nu rămâne niciuna', { timeout: 20000 }, async () => {
    // pasul 8 al lui Cholesky scrie l_31: prima coloana a lui L este calculata, celelalte nu
    window.history.pushState({}, '', '/?algoritm=CHOL&pas=8')
    try {
      const gazda = await monteaza()
      const vedere = (nume: string) => [...gazda.querySelectorAll<HTMLElement>('.vederi-grile .grila .celule')].find((g) => g.getAttribute('aria-label')?.startsWith(`${nume},`))!
      const celuleL = () => [...vedere('L').querySelectorAll('.celula')]
      // deasupra diagonalei stau zerourile lui L
      expect(celuleL().map((c) => c.textContent)).toEqual(['2', '0', '0', '1', '', '0', '1', '', ''])
      expect(celuleL()[4].getAttribute('aria-label')).toBe('L(2,2): încă necalculat')
      expect(celuleL()[1].getAttribute('aria-label')).toBe('L(1,2) = 0')
      expect(vedere('Lᵀ').querySelectorAll('.celula.goala')).toHaveLength(3)
      // legenda spune ce este o celula goala cat timp una se vede
      const legenda = () => [...gazda.querySelectorAll('.legenda li')].map((l) => l.textContent)
      const explicatii = () => gazda.querySelector('.legenda-explicatii')!.textContent
      expect(legenda()).toContain('încă necalculat')
      expect(explicatii()).toContain('nu are încă valoare (celulă goală, contur întrerupt)')
      const bifa = gazda.querySelector<HTMLInputElement>('.comutatoare .bifa input')!
      await act(async () => bifa.click())
      expect(legenda()).not.toContain('încă necalculat')
      await act(async () => bifa.click())
      await apasa(gazda, 'EN')
      expect(celuleL()[4].getAttribute('aria-label')).toBe('L(2,2): not computed yet')
      expect(legenda()).toContain('not computed yet')
      // cat rezultatul unui pas e ascuns, nici L nu il arata: pasul 12 scrie l_22
      while (pozitie(gazda)!.pas !== 12) await comanda(gazda, 'pasInainte')
      expect(intreaba(gazda)).toBe(true)
      expect(celuleL()[4].textContent).toBe('')
      await comanda(gazda, 'pasInainte')
      expect(intreaba(gazda)).toBe(false)
      expect(celuleL()[4].textContent).toBe('2')
      await comanda(gazda, 'laSfarsit')
      expect(gazda.querySelectorAll('.vederi-grile .celula.goala')).toHaveLength(0)
      expect(legenda()).not.toContain('not computed yet')
      expect(celuleL().map((c) => c.textContent)).toEqual(['2', '0', '0', '1', '2', '0', '1', '1', '2'])
    } finally {
      window.history.pushState({}, '', '/')
    }
  })
})

it('panoul de cost spune de la ce n pornesc punctele lui, în amândouă limbile', () => {
  const ajutor = (id: string, limba: string, sursa = algoritm(id)!.sursa) => {
    localStorage.setItem('mn.limba', limba)
    const gazda = document.createElement('div')
    gazda.innerHTML = renderToStaticMarkup(
      <Preferinte>
        <CostPeN alg={{ ...algoritm(id)!, sursa }} intrari={{}} deschis />
      </Preferinte>,
    )
    return gazda.querySelector('.ajutor')!.textContent
  }
  // la n = 2 linia n - 2 nu există, deci prima rulare încheiată este cea de la n = 3
  const deLa3 = 'pentru k = 1 : n\n    a_kk ← a_{n-2,1} a_kk'
  // QR are textul celor care lucrează cu m = n + 1 linii
  for (const id of ['G', 'QR']) {
    expect(ajutor(id, 'ro')).toContain('pentru n de la 2 la 8')
    expect(ajutor(id, 'en')).toContain('for n from 2 to 8')
    expect(ajutor(id, 'ro', deLa3)).toContain('pentru n de la 3 la 8')
    expect(ajutor(id, 'en', deLa3)).toContain('for n from 3 to 8')
  }
})

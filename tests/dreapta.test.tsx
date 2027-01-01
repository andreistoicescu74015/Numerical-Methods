// @vitest-environment jsdom
// Coloana din dreapta: filele, cine le aduce în față și ce se vede din ele.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { EditorView } from '@codemirror/view'
import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { BIBLIOTECA, algoritm } from '../src/biblioteca'
import { relatii } from '../src/relatii'
import { bucati } from '../src/scriere'
import { loculAratat } from '../src/toate-greselile'
import { alege, alegeFila, algoritmAles, apasa, butonFila, comanda, comutaPanoul, faraIntrebari, filaInFata, laPas, monteaza, panou, pozitie, scrieIn, seVede, type Fila } from './pagina'
import { cumSeVede } from './scris'

const la = (adresa: string) => {
  window.history.replaceState(null, '', adresa)
  return monteaza()
}
const adresa = () => new URLSearchParams(window.location.search)
const tasta = async (tinta: Element, key: string, altele: KeyboardEventInit = {}) => {
  const e = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...altele })
  await act(async () => tinta.dispatchEvent(e))
  return e.defaultPrevented
}

beforeEach(() => {
  localStorage.clear()
  document.body.innerHTML = ''
  window.history.replaceState(null, '', '/')
})

describe('filele', () => {
  it('sunt patru, în ordine; una singură este în față, iar celelalte rămân în pagină, ascunse', async () => {
    const gazda = await monteaza()
    const file = [...gazda.querySelectorAll<HTMLElement>('[role="tablist"] [role="tab"]')]
    expect(file.map((f) => f.textContent)).toEqual(['Despre', 'Pas', 'Încearcă', 'Cod'])
    for (const fila of ['despre', 'pas', 'incearca', 'cod'] as const) {
      await alegeFila(gazda, fila)
      expect(file.map((f) => f.getAttribute('aria-selected'))).toEqual(file.map((f) => String(f.id === `fila-${fila}`)))
      const continut = [...gazda.querySelectorAll<HTMLElement>('[role="tabpanel"]')]
      // fiecare filă numește partea ei, iar partea numește fila
      expect(continut.map((c) => [c.id, c.getAttribute('aria-labelledby')])).toEqual(file.map((f) => [f.getAttribute('aria-controls'), f.id]))
      expect(continut.filter((c) => !c.hidden).map((c) => c.id)).toEqual([`continut-${fila}`])
    }
    // și cele ascunse au panourile lor
    const panouri = (fila: Fila) => [...gazda.querySelectorAll(`#continut-${fila} > .panou`)].map((p) => p.className.replace('panou ', ''))
    expect(panouri('despre')).toEqual(['despre', 'notiuni'])
    expect(panouri('pas')).toEqual(['operatii', 'invariant'])
    expect(panouri('incearca')).toEqual(['verificare', 'cost-n', 'scalare', 'comparatie'])
    expect(panouri('cod')).toEqual(['python'])
  })

  it('tastatura: doar fila din față primește Tab; săgețile trec la vecina ei, în cerc, Home și End la capete, iar pasul rămâne', async () => {
    const gazda = await monteaza()
    const cuTab = () => [...gazda.querySelectorAll<HTMLElement>('[role="tab"]')].filter((f) => f.tabIndex === 0).map((f) => f.id)
    expect(cuTab()).toEqual(['fila-despre'])
    butonFila(gazda, 'despre').focus()
    const drum: (Fila | string)[] = []
    for (const t of ['ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowLeft', 'Home', 'End']) {
      expect(await tasta(document.activeElement!, t)).toBe(true)
      expect(document.activeElement).toBe(butonFila(gazda, filaInFata(gazda)))
      expect(cuTab()).toEqual([document.activeElement!.id])
      drum.push(filaInFata(gazda))
    }
    expect(drum).toEqual(['pas', 'incearca', 'cod', 'despre', 'cod', 'despre', 'cod'])
    expect(pozitie(gazda)?.pas).toBe(1)
    // Alt + săgeată este a browserului: pagina dinainte
    expect(await tasta(document.activeElement!, 'ArrowLeft', { altKey: true })).toBe(false)
    expect(filaInFata(gazda)).toBe('cod')
  })

  it('după un clic pe o filă, săgețile merg prin pași, și când se scrisese într-un câmp', async () => {
    const gazda = await monteaza()
    await faraIntrebari(gazda)
    const camp = gazda.querySelector<HTMLTextAreaElement>('.intrare textarea')!
    camp.focus()
    const apasare = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
    butonFila(gazda, 'cod').dispatchEvent(apasare)
    // fila nu primește focusul de la mouse
    expect(apasare.defaultPrevented).toBe(true)
    await alegeFila(gazda, 'cod')
    await tasta(document.activeElement!, 'ArrowRight')
    expect(pozitie(gazda)?.pas).toBe(2)
    expect(filaInFata(gazda)).toBe('cod')
  })

  it('conținutul filei din față se ajunge cu Tab, iar un clic pe textul lui nu îi lasă focusul', async () => {
    const gazda = await monteaza()
    const continut = panou(gazda, 'despre').parentElement!
    expect(continut.tabIndex).toBe(0)
    continut.focus()
    expect(document.activeElement).toBe(continut)
    await act(async () => panou(gazda, 'despre').querySelector<HTMLElement>('.descriere')!.click())
    expect(document.activeElement).toBe(document.body)
    // un titlu dinăuntru, apăsat, își păstrează focusul
    const titlu = panou(gazda, 'despre').querySelector<HTMLElement>('.exemplu-initial summary')!
    titlu.focus()
    await act(async () => titlu.click())
    expect(document.activeElement).toBe(titlu)
  })

  it('cât timp studentul nu a ales: Despre la pasul de pornire, Pas de la primul pas înainte', async () => {
    const gazda = await monteaza()
    await faraIntrebari(gazda)
    expect(filaInFata(gazda)).toBe('despre')
    await comanda(gazda, 'pasInainte')
    expect(filaInFata(gazda)).toBe('pas')
    await alege(gazda, 'GPP')
    expect(filaInFata(gazda)).toBe('despre')
    await laPas(gazda, 9)
    expect(filaInFata(gazda)).toBe('pas')
    // alegerea paginii nu trece în adresă: la deschidere ar fi luată drept a studentului
    expect(adresa().get('fila')).toBeNull()
  })

  it('fila aleasă rămâne la alt pas și la o rulare nouă, iar adresa o ține; alt algoritm se deschide iar la Despre', async () => {
    const gazda = await monteaza()
    await faraIntrebari(gazda)
    await alegeFila(gazda, 'cod')
    expect(adresa().get('fila')).toBe('cod')
    for (const f of [() => comanda(gazda, 'pasInainte'), () => apasa(gazda, 'Rulează'), () => apasa(gazda, 'aleator')]) {
      await f()
      expect(filaInFata(gazda)).toBe('cod')
    }
    expect(adresa().get('fila')).toBe('cod')
    await alege(gazda, 'QR')
    expect([filaInFata(gazda), adresa().get('fila')]).toEqual(['despre', null])
    await comanda(gazda, 'pasInainte')
    expect(filaInFata(gazda)).toBe('pas')

    const alta = await la('/?algoritm=GPP&fila=incearca')
    expect(filaInFata(alta)).toBe('incearca')
    await comanda(alta, 'pasInainte')
    expect(filaInFata(alta)).toBe('incearca')
  })

  it('un clic pe numele unei file o alege, și când pagina o arăta deja: rămâne la pașii următori și în adresă', async () => {
    const gazda = await monteaza()
    await faraIntrebari(gazda)
    await alegeFila(gazda, 'despre')
    expect(adresa().get('fila')).toBe('despre')
    await comanda(gazda, 'pasInainte')
    expect(filaInFata(gazda)).toBe('despre')
    // la ultimul pas pagina aduce în față verificarea; aleasă după nume, ea rămâne și după un pas înapoi
    await comanda(gazda, 'laSfarsit')
    expect(filaInFata(gazda)).toBe('incearca')
    await alegeFila(gazda, 'incearca')
    await comanda(gazda, 'pasInapoi')
    expect([filaInFata(gazda), adresa().get('fila')]).toEqual(['incearca', 'incearca'])
    // la fel cu altă filă aleasă între timp, și peste o filă doar ținută de un clic în ea
    await alegeFila(gazda, 'cod')
    await comanda(gazda, 'laSfarsit')
    await alegeFila(gazda, 'pas')
    await alegeFila(gazda, 'incearca')
    await comanda(gazda, 'laInceput')
    expect(filaInFata(gazda)).toBe('incearca')
    // fără nicio alegere, verificarea adusă de pagină pleacă odată cu pasul
    await alege(gazda, 'GPP')
    await comanda(gazda, 'laSfarsit')
    await act(async () => panou(gazda, 'verificare').querySelector<HTMLElement>('td')!.click())
    await apasa(gazda, 'Rulează')
    await alegeFila(gazda, 'incearca')
    await comanda(gazda, 'pasInainte')
    expect(filaInFata(gazda)).toBe('incearca')
  })

  it('fila în care lucrează studentul rămâne în față și când o adusese pagina: un exemplu din Condiționare rulează cu ea deschisă', async () => {
    const gazda = await la('/?algoritm=S_GPP')
    await faraIntrebari(gazda)
    await comanda(gazda, 'laSfarsit')
    expect(filaInFata(gazda)).toBe('incearca')
    const p = panou(gazda, 'conditionare')
    await act(async () => {
      p.open = true
      p.dispatchEvent(new Event('toggle'))
    })
    await apasa(gazda, cumSeVede('matricea Hilbert H₃ (h_ij = 1/(i + j − 1)): κ∞ ≈ 748'))
    expect([pozitie(gazda)?.pas, filaInFata(gazda)]).toEqual([1, 'incearca'])
    expect(seVede(panou(gazda, 'conditionare').querySelector('table')!)).toBe(true)
    // la primul pas se citește ce face el
    await comanda(gazda, 'pasInainte')
    expect(filaInFata(gazda)).toBe('pas')
    // un algoritm deschis din fila aceasta se deschide ca oricare altul
    await apasa(gazda, 'Treci la S_G, cu aceleași intrări')
    expect([algoritmAles(gazda), filaInFata(gazda)]).toEqual(['S_G', 'despre'])
    // în Despre, un clic nu ține fila în față la primul pas
    await act(async () => panou(gazda, 'despre').querySelector<HTMLElement>('.exemplu-initial summary')!.click())
    await comanda(gazda, 'pasInainte')
    expect(filaInFata(gazda)).toBe('pas')
  })

  it('un clic în verificare o ține în față peste o rulare nouă, dar numai până la primul pas', async () => {
    const gazda = await la('/?algoritm=S_GPP')
    await faraIntrebari(gazda)
    const clic = async () => {
      await comanda(gazda, 'laSfarsit')
      await act(async () => panou(gazda, 'verificare').querySelector<HTMLElement>('td')!.click())
      expect(filaInFata(gazda)).toBe('incearca')
    }
    await clic()
    await comanda(gazda, 'pasInapoi')
    expect(filaInFata(gazda)).toBe('pas')
    await comanda(gazda, 'laInceput')
    expect(filaInFata(gazda)).toBe('despre')
    await clic()
    await apasa(gazda, 'Rulează')
    expect([pozitie(gazda)?.pas, filaInFata(gazda)]).toEqual([1, 'incearca'])
    await comanda(gazda, 'pasInainte')
    expect(filaInFata(gazda)).toBe('pas')
    // nicio filă nu a fost aleasă după nume, deci adresa nu are niciuna
    expect(adresa().get('fila')).toBeNull()
    // alta, aleasă după nume, vine în față și peste cea ținută
    await clic()
    await alegeFila(gazda, 'cod')
    expect(filaInFata(gazda)).toBe('cod')
  })

  it('un clic în verificarea adusă de pagină, sau un exemplu rulat de acolo, nu ia locul filei alese', async () => {
    const gazda = await la('/?algoritm=S_GPP')
    await faraIntrebari(gazda)
    await alegeFila(gazda, 'cod')
    await comanda(gazda, 'laSfarsit')
    await act(async () => panou(gazda, 'verificare').querySelector<HTMLElement>('td')!.click())
    await comanda(gazda, 'pasInapoi')
    expect(filaInFata(gazda)).toBe('cod')
    await comanda(gazda, 'laSfarsit')
    const p = panou(gazda, 'conditionare')
    await act(async () => {
      p.open = true
      p.dispatchEvent(new Event('toggle'))
    })
    await act(async () => p.querySelector<HTMLButtonElement>('.exemple-carte button')!.click())
    expect([pozitie(gazda)?.pas, filaInFata(gazda), adresa().get('fila')]).toEqual([1, 'incearca', 'cod'])
    await comanda(gazda, 'pasInainte')
    expect([filaInFata(gazda), adresa().get('fila')]).toEqual(['cod', 'cod'])
  })

  it('ce s-a ales într-un panou rămâne și după ce fila lui a fost ascunsă, iar un experiment nu rulează cât nu se vede', async () => {
    const gazda = await monteaza()
    await comutaPanoul(gazda, 'comparatie')
    await comutaPanoul(gazda, 'cost-n')
    const alta = () => panou(gazda, 'comparatie').querySelector('select')!
    await act(async () => {
      alta().value = 'CHOL'
      alta().dispatchEvent(new Event('change', { bubbles: true }))
    })
    expect(panou(gazda, 'cost-n').querySelector('.grafic')).not.toBeNull()
    await alegeFila(gazda, 'pas')
    expect(panou(gazda, 'cost-n').querySelector('.grafic')).toBeNull()
    await alegeFila(gazda, 'incearca')
    expect(panou(gazda, 'cost-n').querySelector('.grafic')).not.toBeNull()
    expect(alta().value).toBe('CHOL')
  })

  it('un exercițiu de adaptare se deschide cu cerințele lui în față, orice filă ar fi fost aleasă, și după fiecare rulare', async () => {
    const gazda = await monteaza()
    await alegeFila(gazda, 'pas')
    await alege(gazda, 'adaptare:G-tridiagonala')
    expect(seVede(panou(gazda, 'adaptare').querySelector('.cerinte')!)).toBe(true)
    await comanda(gazda, 'pasInainte')
    expect(filaInFata(gazda)).toBe('pas')
    // și după un clic în Pas sau cu altă filă aleasă
    for (const f of [() => act(async () => panou(gazda, 'operatii').querySelector('summary')!.click()), () => alegeFila(gazda, 'cod')]) {
      await f()
      await comanda(gazda, 'pasInainte')
      expect(filaInFata(gazda)).not.toBe('despre')
      await apasa(gazda, 'Rulează')
      expect(seVede(panou(gazda, 'adaptare').querySelector('.cerinte')!)).toBe(true)
      await comanda(gazda, 'pasInainte')
    }
  })

  it('codul se vede de la primul clic pe fila lui și nu se generează cât ea este ascunsă', async () => {
    const gazda = await monteaza()
    expect(panou(gazda, 'python').querySelector('pre')).toBeNull()
    await alegeFila(gazda, 'cod')
    expect(seVede(panou(gazda, 'python').querySelector('pre')!)).toBe(true)
  })

  it('titlul codului spune fișierul limbajului ales, iar alegerea rămâne la alt algoritm și în adresă', async () => {
    const titlu = (gazda: HTMLElement) => panou(gazda, 'python').querySelector('summary')!.textContent
    const cod = (gazda: HTMLElement) => panou(gazda, 'python').querySelector('pre')!.textContent
    const gazda = await monteaza()
    await alegeFila(gazda, 'cod')
    expect(titlu(gazda)).toBe('CodG.py')
    await apasa(gazda, 'MATLAB')
    expect([titlu(gazda), adresa().get('cod')]).toEqual(['CodG.m', 'matlab'])
    expect(cod(gazda)).toContain('function A = G(A)')
    await alege(gazda, 'GPP')
    expect(titlu(gazda)).toBe('CodGPP.m')

    const alta = await la('/?algoritm=QR&fila=cod&cod=matlab')
    expect(titlu(alta)).toBe('CodQR.m')
    expect(cod(alta)).toContain('QR(A)')
    await apasa(alta, 'Python')
    expect([titlu(alta), adresa().get('cod')]).toEqual(['CodQR.py', null])
  })

  it('o noțiune cerută în adresă se vede la orice pas s-ar deschide pagina, fără să treacă drept alegerea studentului', { timeout: 60_000 }, async () => {
    for (const a of ['/?notiune=pivot', '/?algoritm=GPP&pas=9&notiune=pivot', '/?algoritm=GPP&pas=9999&notiune=pivot']) {
      const gazda = await la(a)
      const aleasa = panou(gazda, 'notiuni').querySelector('article.aleasa')!
      expect([filaInFata(gazda), aleasa.id, seVede(aleasa), adresa().get('fila')], a).toEqual(['despre', 'notiune-pivot', true, null])
      await faraIntrebari(gazda)
      await comanda(gazda, 'pasInapoi')
      expect(filaInFata(gazda), a).toBe(a.includes('pas') ? 'pas' : 'despre')
    }
  })
})

it('pe hârtie apar toate filele, cu panourile deschise; doar un panou închis lipsește', async () => {
  const gazda = await la('/?algoritm=GPP')
  const css = readFileSync(join(__dirname, '../src/index.css'), 'utf8').replace(/\/\*[^]*?\*\//g, '')
  const tipar = css.slice(css.indexOf('@media print')).split(/\n\}/)[0]
  const ascunse = [...tipar.matchAll(/([^{}]+)\{\s*display: none;\s*\}/g)].map((m) => m[1].trim())
  expect(ascunse.some((s) => gazda.querySelector('.file')!.matches(s))).toBe(true)
  const apar = [...gazda.querySelectorAll('.sertar .panou')].filter((p) => !ascunse.some((s) => p.matches(s)))
  expect(apar.map((p) => p.className)).toEqual(['panou despre', 'panou operatii'])
})

describe('fila Despre', () => {
  const despre = (gazda: HTMLElement) => panou(gazda, 'despre')
  const texte = (gazda: HTMLElement, sel: string) => [...despre(gazda).querySelectorAll(sel)].map((x) => x.textContent)

  it('are numele algoritmului, blocul de reținut, ce calculează, cât de precis, ce obții și sursa, în ordinea aceasta', async () => {
    const gazda = await la('/?algoritm=GPP')
    const f = algoritm('GPP')!.fisa!
    expect(texte(gazda, 'h2, h3')).toEqual([cumSeVede(f.titlu.ro), 'De reținut', 'Ce calculează', 'Cât de precis', 'Ce obții', 'Sursa'])
    expect(texte(gazda, '.de-retinut dt').slice(0, 5)).toEqual(['Calculează', 'Merge pe', 'Cost', 'Rude', 'În biblioteci'])
    expect(texte(gazda, '.descriere')).toEqual([cumSeVede(f.descriere.ro)])
    // întreagă: prima propoziție singură poate spune altceva decât amândouă
    expect(texte(gazda, '.precizia')).toEqual([cumSeVede(f.precizie!.ro)])
    expect(texte(gazda, '.iesiri > div')).toEqual([`A${cumSeVede(f.variabile.A.ro)}`, `p${cumSeVede(f.variabile.p.ro)}`])
    // exemplul cu care pornește, explicat, și ce diferă față de sursă, pe liniile lui
    expect(texte(gazda, '.exemplu-initial')).toEqual([`Exemplul inițial: ${cumSeVede(f.exemple[0].titlu.ro)}${cumSeVede(f.exemple[0].explicatie.ro)}`])
    expect(texte(gazda, '.sursa > p')[0]).toMatch(/^Pseudocodul: Cursul III\. .* Exemplul: Cursul III\.$/)
    expect(texte(gazda, '.sursa summary')).toEqual([`Ce diferă aici (${f.fataDeSursa.length})`])
    // o greșeală a sursei: locul ei, ce scrie acolo, apoi ce este corect
    const { greseala } = f.fataDeSursa[1]
    expect(texte(gazda, '.sursa li')).toEqual([`liniile 1-2: ${f.fataDeSursa[0].text!.ro}`, `${loculAratat(greseala!.loc).ro}: ${greseala!.scrie.ro}Corect: ${greseala!.corect.ro}`].map(cumSeVede))
    // blocul trece și el în engleză, cu mesajele motorului cu tot
    await apasa(gazda, 'EN')
    expect(texte(gazda, '[data-rand="calculeaza"] dd')).toEqual([cumSeVede(`${f.rezumat.en}.`)])
    expect(texte(gazda, '[data-rand="mergePe"] dd')[0]).toContain('stops at line 9 (division by zero)')
    expect(texte(gazda, 'h2, h3')).toEqual([cumSeVede(f.titlu.en), 'To remember', 'What it computes', 'Accuracy', 'What you get', 'Source'])
  })

  it('"Când îl alegi" este ultimul rând al blocului, în limba aleasă, și lipsește la o fișă fără el', async () => {
    const f = algoritm('GPP')!.fisa!
    const alegere = f.alegere
    const randuri = (gazda: HTMLElement) => [...despre(gazda).querySelectorAll('.rand-retinut')].map((r) => [r.querySelector('dt')!.textContent, r.querySelector('dd')!.textContent])
    try {
      delete f.alegere
      const fara = await la('/?algoritm=GPP')
      expect(randuri(fara).map(([eticheta]) => eticheta)).not.toContain('Când îl alegi')
      f.alegere = { ro: 'Când a_kk poate ieși 0.', en: 'When a_kk can come out 0.' }
      const gazda = await la('/?algoritm=GPP')
      expect(randuri(gazda).at(-1)).toEqual(['Când îl alegi', 'Când akk poate ieși 0.'])
      await apasa(gazda, 'EN')
      expect(randuri(gazda).at(-1)).toEqual(['When to choose it', 'When akk can come out 0.'])
      // eticheta engleză umple coloana ei: între ea și text rămâne un spațiu
      expect(readFileSync(join(__dirname, '../src/index.css'), 'utf8')).toMatch(/\.rand-retinut \{[^}]*column-gap: 0\.5rem;/)
    } finally {
      if (alegere) f.alegere = alegere
      else delete f.alegere
    }
  })

  it('un text lung își arată prima propoziție; restul se deschide la cerere', async () => {
    const gazda = await la('/?algoritm=GPP')
    const castig = cumSeVede(algoritm('GPP')!.fisa!.legaturi[0].castig!.ro)
    const rand = despre(gazda).querySelector('[data-rand="rude"] p')!
    const buton = rand.querySelector('.mai-mult')!
    expect(rand.textContent).toBe(`Față de G: ${castig.split('. ')[0]}. mai mult`)
    expect([buton.getAttribute('aria-expanded'), buton.getAttribute('aria-label')]).toEqual(['false', 'mai mult: Față de G'])
    await act(async () => (buton as HTMLButtonElement).click())
    expect(rand.textContent).toBe(`Față de G: ${castig} mai puțin`)
    expect(buton.getAttribute('aria-expanded')).toBe('true')
    // ce mai spune fișa despre o funcție de bibliotecă stă sub apelul ei, care o anunță; fără notă, apelul e singur
    expect(texte(gazda, '[data-rand="biblioteci"] summary')).toEqual(['scipy.linalg.lu_factor(A), cu o notă'])
    // și LU se compară cu G: textul lui pornește scurtat
    await alege(gazda, 'LU')
    expect(texte(gazda, '[data-rand="rude"] .mai-mult')).toEqual(['mai mult'])
  })

  it('niciun indice nu rămâne scris cu "_" sau "^" în textele algoritmului, ale contraexemplelor, ale fazei și ale matricelor din formulă', { timeout: 60000 }, async () => {
    const gazda = await monteaza()
    // textele citite la fiecare algoritm; codul, câmpurile și noțiunile, care au testul lor, nu sunt între ele
    const PARTI = '.panou.despre, .contraexemple, .faza .text, .vedere .explicatie'
    const vazute = new Set<string>()
    for (const { id } of BIBLIOTECA) {
      await alege(gazda, id)
      for (const parte of gazda.querySelectorAll(PARTI)) {
        const brute: string[] = []
        const noduri = document.createTreeWalker(parte, NodeFilter.SHOW_TEXT)
        while (noduri.nextNode()) if (!noduri.currentNode.parentElement!.closest('code')) brute.push(noduri.currentNode.textContent!)
        if (parte.querySelector('sub, sup')) vazute.add(PARTI.split(', ').find((s) => parte.matches(s))!)
        expect(brute.filter((x) => bucati(x).some((b) => b.fel !== 'text')), id).toEqual([])
      }
    }
    expect([...vazute].sort()).toEqual(PARTI.split(', ').sort())
  })

  it('un text care nu ține doar cu prima propoziție se vede întreg', async () => {
    const gazda = await la('/?algoritm=LU')
    const { legaturi } = algoritm('LU')!.fisa!
    expect(texte(gazda, '[data-rand="rude"] p').slice(0, 2)).toEqual([`Față de G: ${legaturi[0].castig!.ro.split('. ')[0]}. mai mult`, `Față de GPP: ${legaturi[1].castig!.ro}`].map(cumSeVede))
    // SQR nu se compară cu QR, ci îl cuprinde
    await alege(gazda, 'SQR')
    expect(texte(gazda, '[data-rand="rude"] p')[0]).toMatch(/^Se sprijină pe QR: /)
  })

  it('o rudă care își scrie ea relația apare doar cu numele: textul ei este scris pentru pagina ei', async () => {
    // fiecare algoritm despre care vorbește altă fișă; în pagină, primul text al fiecărei relații inverse
    const tinte = BIBLIOTECA.filter((a) => relatii(a.id).some((r) => r.inversa))
    expect(tinte.map((a) => a.id)).toEqual(expect.arrayContaining(['G', 'S_G', 'GPP']))
    const gazda = await monteaza()
    for (const { id } of tinte) {
      await alege(gazda, id)
      const rand = despre(gazda).querySelector('[data-rand="rude"]')!.textContent!
      for (const { alg, castig } of relatii(id).filter((r) => r.inversa)) {
        expect(rand, id).toContain(alg.nume.ro)
        for (const propozitie of cumSeVede(castig?.ro ?? '').split('. ').filter(Boolean)) expect(rand, `${id}, din fișa lui ${alg.id}`).not.toContain(propozitie)
      }
    }
  })

  it('o rudă se deschide din bloc, ca din meniu: cu "păstrează", pe matricea scrisă', async () => {
    const gazda = await la('/?algoritm=GPP')
    const A = () => gazda.querySelector<HTMLTextAreaElement>('.intrare.matrice textarea')!.value
    await scrieIn(gazda.querySelector<HTMLTextAreaElement>('.intrare.matrice textarea')!, '2 1\n1 3')
    await apasa(gazda, 'G')
    expect([algoritmAles(gazda), A() === '2 1\n1 3']).toEqual(['G', false])
    expect(texte(gazda, 'h2')).toEqual([algoritm('G')!.titlu.ro])
    await act(async () => gazda.querySelector<HTMLInputElement>('.titlu-intrari input')!.click())
    await scrieIn(gazda.querySelector<HTMLTextAreaElement>('.intrare.matrice textarea')!, '2 1\n1 3')
    await apasa(gazda, 'GPP')
    expect([algoritmAles(gazda), A()]).toEqual(['GPP', '2 1\n1 3'])
  })

  it('costul pe intrările scrise se arată doar pentru pseudocodul algoritmului, nu pentru unul schimbat', async () => {
    const gazda = await la('/?algoritm=GPP')
    expect(texte(gazda, '.cost-acum')).toHaveLength(1)
    const editor = EditorView.findFromDOM(gazda.querySelector<HTMLElement>('.cm-editor')!)!
    await act(async () => editor.dispatch({ changes: { from: editor.state.doc.length, insert: '\ns ← 0' } }))
    await apasa(gazda, 'Rulează')
    expect(pozitie(gazda)).not.toBeNull()
    expect(texte(gazda, '.cost-acum')).toEqual([])
  })

  it('alt algoritm se citește de la început, și când a fost ales cu altă filă în față; o filă la care se revine rămâne unde era', async () => {
    const gazda = await la('/?algoritm=GPP')
    const derulat = despre(gazda).parentElement!
    // ca în browser, un element ascuns își păstrează derularea și nu primește alta
    let sus = 0
    Object.defineProperty(derulat, 'scrollTop', { get: () => sus, set: (x: number) => (derulat.hidden ? undefined : (sus = x)) })
    derulat.scrollTop = 300
    await apasa(gazda, 'GPPb')
    expect(sus).toBe(0)
    derulat.scrollTop = 300
    await alegeFila(gazda, 'cod')
    await alegeFila(gazda, 'despre')
    expect(sus).toBe(300)
    await alegeFila(gazda, 'cod')
    await alege(gazda, 'QR')
    await alegeFila(gazda, 'despre')
    expect(sus).toBe(0)
  })

  it('o noțiune se aduce în vedere o singură dată, când este cerută, nu la fiecare întoarcere în filă', async () => {
    const aduse: string[] = []
    const veche = Element.prototype.scrollIntoView
    Element.prototype.scrollIntoView = function (this: Element) {
      aduse.push(this.id)
    }
    const clipa = () => act(async () => new Promise((r) => setTimeout(r, 80)))
    try {
      const gazda = await la('/?algoritm=GPP')
      const eticheta = () => despre(gazda).querySelector<HTMLButtonElement>('.chip')!
      await act(async () => eticheta().click())
      await clipa()
      expect(aduse).toHaveLength(1)
      await alegeFila(gazda, 'cod')
      await alegeFila(gazda, 'despre')
      await clipa()
      expect(aduse).toHaveLength(1)
      // aceeași noțiune, cerută din nou
      await act(async () => eticheta().click())
      await clipa()
      expect(aduse).toEqual([aduse[0], aduse[0]])
    } finally {
      Element.prototype.scrollIntoView = veche
    }
  })
})

describe('verificarea de la ultimul pas', () => {
  const randuri = (gazda: HTMLElement) => [...panou(gazda, 'verificare').querySelectorAll('tbody tr')]

  it('se vede singură la ultimul pas, oricare ar fi fila aleasă, iar la plecare revine fila dinainte', async () => {
    const gazda = await monteaza()
    await comanda(gazda, 'laSfarsit')
    expect(randuri(gazda).length).toBeGreaterThan(0)
    expect(randuri(gazda).every(seVede)).toBe(true)
    await comanda(gazda, 'laInceput')
    expect(filaInFata(gazda)).toBe('despre')
    await alegeFila(gazda, 'cod')
    await comanda(gazda, 'laSfarsit')
    expect(randuri(gazda).every(seVede)).toBe(true)
    // la ultimul pas, studentul poate alege altă filă
    await alegeFila(gazda, 'pas')
    expect(filaInFata(gazda)).toBe('pas')
    await comanda(gazda, 'laInceput')
    expect(filaInFata(gazda)).toBe('pas')
    await comanda(gazda, 'laSfarsit')
    expect(filaInFata(gazda)).toBe('incearca')
    expect(adresa().get('fila')).toBe('pas')
  })

  it('nu ia locul filei numite de adresa cu care s-a deschis pagina', async () => {
    const gazda = await la('/?algoritm=GPP&pas=9999&fila=cod')
    expect(pozitie(gazda)).toEqual({ pas: 37, din: 37 })
    expect(filaInFata(gazda)).toBe('cod')
    expect(filaInFata(await la('/?algoritm=GPP&pas=9999'))).toBe('incearca')
  })

  describe('legătura din cardul final', () => {
    const veche = Element.prototype.scrollIntoView
    afterEach(() => {
      Element.prototype.scrollIntoView = veche
    })

    it('duce la un panou care se vede deja când pagina derulează la el', async () => {
      const adus: [string, boolean][] = []
      Element.prototype.scrollIntoView = vi.fn(function (this: Element) {
        adus.push([this.id, seVede(this)])
      })
      const gazda = await monteaza()
      await comanda(gazda, 'laSfarsit')
      await alegeFila(gazda, 'cod')
      await act(async () => gazda.querySelector<HTMLAnchorElement>('.catre-verificare a')!.click())
      expect(adus).toEqual([['panou-verificare', true]])
      expect(randuri(gazda).every(seVede)).toBe(true)
    })

    it('duce la verificare și din pagina deschisă la ultimul pas cu o noțiune în față', async () => {
      Element.prototype.scrollIntoView = () => {}
      const gazda = await la('/?algoritm=GPP&pas=9999&notiune=pivot')
      expect(filaInFata(gazda)).toBe('despre')
      await act(async () => gazda.querySelector<HTMLAnchorElement>('.catre-verificare a')!.click())
      expect(filaInFata(gazda)).toBe('incearca')
      expect(randuri(gazda).every(seVede)).toBe(true)
    })
  })
})

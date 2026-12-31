// Părțile paginii, așa cum le găsesc testele de interfață: algoritmul ales, un panou, pasul curent,
// întrebarea. Când așezarea se schimbă, se schimbă ajutorul de aici, nu fiecare test.
import { act, createElement } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach } from 'vitest'
import App from '../src/App'
import { text, type CheieText } from '../src/i18n'
import type { Fila } from '../src/stare-pagina'

// jsdom nu măsoară text; CodeMirror cere aceste două metode pe Range la fiecare cadru.
const dreptunghi = { x: 0, y: 0, width: 0, height: 0, top: 0, left: 0, right: 0, bottom: 0, toJSON: () => ({}) } as DOMRect
Range.prototype.getBoundingClientRect = () => dreptunghi
Range.prototype.getClientRects = () => ({ length: 0, item: () => null, [Symbol.iterator]: [][Symbol.iterator] }) as unknown as DOMRectList

const montate: Root[] = []

export async function monteaza() {
  const gazda = document.createElement('div')
  document.body.appendChild(gazda)
  await act(async () => {
    const radacina = createRoot(gazda)
    montate.push(radacina)
    radacina.render(createElement(App))
  })
  return gazda
}

// Pagina se demontează după fiecare test. Altfel ar asculta mai departe tastele și ar scrie în adresă și în
// localStorage în timpul testului următor.
afterEach(async () => {
  await act(async () => montate.splice(0).forEach((r) => r.unmount()))
})

// React ascultă setter-ul nativ, nu proprietatea suprascrisă de el pe element.
export async function scrieIn(el: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement, valoare: string) {
  const prototip = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement : el instanceof HTMLSelectElement ? HTMLSelectElement : HTMLInputElement
  Object.getOwnPropertyDescriptor(prototip.prototype, 'value')!.set!.call(el, valoare)
  await act(async () => {
    el.dispatchEvent(new Event(el instanceof HTMLSelectElement ? 'change' : 'input', { bubbles: true }))
  })
}

export async function apasa(gazda: HTMLElement, text: string, al = 0) {
  const b = [...gazda.querySelectorAll<HTMLButtonElement>('button')].filter((x) => x.textContent === text)[al]
  if (!b) throw new Error(`nu există butonul "${text}"`)
  await act(async () => {
    b.click()
  })
}

// Un buton din bara de parcurgere, după eticheta lui accesibilă, în oricare dintre limbi.
export async function comanda(gazda: HTMLElement, cheie: CheieText) {
  const b = [...gazda.querySelectorAll<HTMLButtonElement>('.comenzi button')].find((x) => x.getAttribute('aria-label') === text('ro', cheie) || x.getAttribute('aria-label') === text('en', cheie))
  if (!b) throw new Error(`nu există comanda "${cheie}"`)
  await act(async () => {
    b.click()
  })
}

// ---------------------------------------------------------------- algoritmul

const meniu = (gazda: HTMLElement) => gazda.querySelector<HTMLSelectElement>('header select')!

// un algoritm din bibliotecă, 'propriu' sau 'adaptare:<id>'
export const alege = (gazda: HTMLElement, id: string) => scrieIn(meniu(gazda), id)
export const algoritmAles = (gazda: HTMLElement) => meniu(gazda).value

// ---------------------------------------------------------------- filele din dreapta

export type { Fila }

export const butonFila = (gazda: HTMLElement, fila: Fila) => gazda.querySelector<HTMLButtonElement>(`[role="tab"]#fila-${fila}`)!

export const filaInFata = (gazda: HTMLElement) => gazda.querySelector('[role="tab"][aria-selected="true"]')!.id.replace('fila-', '') as Fila

export const alegeFila = (gazda: HTMLElement, fila: Fila) => act(async () => butonFila(gazda, fila).click())

// ---------------------------------------------------------------- panourile

export type Panou = 'adaptare' | 'despre' | 'operatii' | 'invariant' | 'convergenta' | 'geometrie' | 'verificare' | 'conditionare' | 'cost-n' | 'scalare' | 'comparatie' | 'python' | 'notiuni'

// în afară de "despre", care nu se pliază
const cauta = (gazda: HTMLElement, nume: Panou) => gazda.querySelector<HTMLDetailsElement>(`.panou.${nume}`)

export const arePanou = (gazda: HTMLElement, nume: Panou) => cauta(gazda, nume) !== null

export function panou(gazda: HTMLElement, nume: Panou): HTMLDetailsElement {
  const p = cauta(gazda, nume)
  if (!p) throw new Error(`nu există panoul "${nume}"`)
  return p
}

// Un panou se deschide din fila lui, adusă în față dacă nu este deja.
export async function comutaPanoul(gazda: HTMLElement, nume: Panou, deschis = true) {
  const p = panou(gazda, nume)
  const fila = p.closest('[role="tabpanel"]')!.id.replace('continut-', '') as Fila
  if (filaInFata(gazda) !== fila) await alegeFila(gazda, fila)
  await act(async () => {
    p.open = deschis
    p.dispatchEvent(new Event('toggle'))
  })
}

// Elementul se vede: nu este într-o parte ascunsă a paginii și nici într-un panou închis, în afară de titlul lui.
export function seVede(el: Element): boolean {
  if (el.closest('[hidden]')) return false
  const inchis = el.parentElement?.closest('details:not([open])')
  return !inchis || !!inchis.querySelector('summary')?.contains(el)
}

// ---------------------------------------------------------------- pasul

// rândul de sus al cardului: pasul, linia, flopii și precizia
export const stare = (gazda: HTMLElement) => gazda.querySelector('.stare')?.textContent ?? ''

// pasul curent, de la 1, și lungimea urmei; null când nu există nicio urmă
export function pozitie(gazda: HTMLElement): { pas: number; din: number } | null {
  const m = /^(?:pasul (\d+) din|step (\d+) of) (\d+)/.exec(stare(gazda))
  return m && { pas: Number(m[1] ?? m[2]), din: Number(m[3]) }
}

// sare la pasul `nr` (de la 1) cu cursorul de pe urmă; rezultatul lui se vede, în afară de primul
export const laPas = (gazda: HTMLElement, nr: number) => scrieIn(gazda.querySelector<HTMLInputElement>('.comenzi input[type="range"]')!, String(nr - 1))

export const formula = (gazda: HTMLElement) => gazda.querySelector('.pas .formula')?.textContent ?? ''

// ---------------------------------------------------------------- întrebarea

// rezultatul pasului curent este ascuns sub "?"
export const intreaba = (gazda: HTMLElement) => formula(gazda).includes('?')

// Trece pe modul parcurgere, ca un pas înainte să fie un pas al urmei, fără "?".
export const faraIntrebari = (gazda: HTMLElement) => apasa(gazda, 'Parcurgere')

export const campRaspuns = (gazda: HTMLElement) => gazda.querySelector<HTMLInputElement>('.raspuns input')

export async function raspunde(gazda: HTMLElement, valoare: string) {
  await scrieIn(campRaspuns(gazda)!, valoare)
  await apasa(gazda, 'Verifică')
}

// @vitest-environment jsdom
// Comutatorul "Valori, Structură, Mărimi" și legenda poziției Mărimi, desenate, în ambele limbi.
import { act, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, describe, expect, it } from 'vitest'
import { LegendaMarimi, Lentile } from '../src/componente/Lentile'
import { Preferinte } from '../src/preferinte'
import { PALETA_MARIMI, type Lentila } from '../src/straturi'

beforeEach(() => {
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  window.history.replaceState(null, '', '/')
})

describe('comutatorul și legenda mărimilor', () => {
  async function deseneaza(ce: ReactNode): Promise<HTMLElement> {
    const gazda = document.createElement('div')
    await act(async () => createRoot(gazda).render(<Preferinte>{ce}</Preferinte>))
    return gazda
  }

  it('are trei butoane, cel ales apăsat, și spune ce s-a ales', async () => {
    const alese: Lentila[] = []
    const g = await deseneaza(<Lentile lentila="valori" onLentila={(l) => alese.push(l)} />)
    const butoane = [...g.querySelectorAll('button')]
    expect(butoane.map((b) => [b.textContent, b.getAttribute('aria-pressed')])).toEqual([['Valori', 'true'], ['Structură', 'false'], ['Mărimi', 'false']])
    expect(g.querySelector('[role="group"]')!.getAttribute('aria-label')).toBe('ce arată celulele grilelor')
    butoane.forEach((b) => b.click())
    expect(alese).toEqual(['valori', 'structura', 'marimi'])
  })

  it('în engleză', async () => {
    localStorage.setItem('mn.limba', 'en')
    const g = await deseneaza(<Lentile lentila="marimi" onLentila={() => {}} />)
    expect([...g.querySelectorAll('button')].map((b) => `${b.textContent} ${b.getAttribute('aria-pressed')}`)).toEqual(['Values false', 'Structure false', 'Magnitudes true'])
    expect((await deseneaza(<LegendaMarimi />)).textContent).toBe('fraction of the largest entry, in absolute value:above 1/10above 1/100above 1/1000above 1/10000at most 1/10000zero')
  })

  it('legenda mărimilor are fondurile din grilă, de la cel mai plin la zero, în tema aleasă', async () => {
    for (const tema of ['luminos', 'intunecat'] as const) {
      localStorage.setItem('mn.tema', tema)
      const g = await deseneaza(<LegendaMarimi />)
      const fonduri = [...g.querySelectorAll<HTMLElement>('li .celula')].map((c) => c.style.backgroundColor)
      expect(fonduri).toEqual(PALETA_MARIMI[tema].map((h) => `rgb(${[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(', ')})`).reverse())
      expect([...g.querySelectorAll('li')].map((l) => l.textContent)).toEqual(['peste 1/10', 'peste 1/100', 'peste 1/1000', 'peste 1/10000', 'cel mult 1/10000', 'zero'])
    }
  })
})

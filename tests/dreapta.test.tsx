// @vitest-environment jsdom
// Coloana din dreapta: ce se vede din ea și cine schimbă ce se vede.
import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { comanda, monteaza, panou, seVede } from './pagina'

beforeEach(() => {
  localStorage.clear()
  document.body.innerHTML = ''
  window.history.replaceState(null, '', '/')
})

describe('verificarea de la ultimul pas', () => {
  const randuri = (gazda: HTMLElement) => [...panou(gazda, 'verificare').querySelectorAll('tbody tr')]

  it('se vede singură la ultimul pas', async () => {
    const gazda = await monteaza()
    await comanda(gazda, 'laSfarsit')
    expect(randuri(gazda).length).toBeGreaterThan(0)
    expect(randuri(gazda).every(seVede)).toBe(true)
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
      await act(async () => gazda.querySelector<HTMLAnchorElement>('.catre-verificare a')!.click())
      expect(adus).toEqual([['panou-verificare', true]])
      expect(randuri(gazda).every(seVede)).toBe(true)
    })
  })
})

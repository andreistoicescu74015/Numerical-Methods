// @vitest-environment jsdom
// Harta flopilor pe celule și rândul muncii irosite, desenate, în ambele limbi.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { act, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, describe, expect, it } from 'vitest'
import { algoritm } from '../src/biblioteca'
import { HartaFlopiDesen, RandIrosire } from '../src/componente/HartaFlopi'
import { urma, type Intrari } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { Preferinte } from '../src/preferinte'
import { IROSIRE } from '../src/texte/irosire'
import { TIPARE } from './tipare'

async function deseneaza(ce: ReactNode): Promise<HTMLElement> {
  const gazda = document.createElement('div')
  await act(async () => {
    createRoot(gazda).render(<Preferinte>{ce}</Preferinte>)
  })
  return gazda
}

const ruleaza = (sursa: string, intrari: Intrari) => urma(parseaza(sursa), intrari)
const G = algoritm('G')!.sursa
const celule = (g: HTMLElement) => [...g.querySelectorAll('td')]

beforeEach(() => {
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  window.history.replaceState(null, '', '/')
})

describe('harta flopilor', () => {
  it('scrie în fiecare celulă câți flopi a costat, pe un fond cu atât mai plin', async () => {
    const g = await deseneaza(<HartaFlopiDesen rez={ruleaza(G, { A: [[1, 2, 1], [2, 1, 2], [1, 1, 2]] })} tablou="A" />)
    expect([...g.querySelectorAll('tbody tr')].map((r) => [...r.querySelectorAll('td')].map((c) => c.textContent).join(' '))).toEqual(['0 0 0', '1 2 2', '1 3 4'])
    expect([0, 3, 4, 8].map((k) => celule(g)[k].style.getPropertyValue('--parte'))).toEqual(['0%', '16%', '33%', '65%'])
    expect(celule(g).map((c) => c.className === 'zero')).toEqual([true, true, true, false, false, false, false, false, false])
    expect(celule(g)[8].title).toBe('A(3,3): 4 flopi')
    expect([...g.querySelectorAll('th[scope="col"]')].map((c) => c.textContent)).toEqual(['1', '2', '3'])
    expect(g.querySelector('p')?.textContent).toBe('Pentru elementele lui A: 13 flopi din 13.')
  })

  it('un vector are o singură coloană, iar flopii care nu cad pe celule se spun', async () => {
    const rez = ruleaza('y ← y / ‖y‖', { y: [1, 2, 2] })
    const g = await deseneaza(<HartaFlopiDesen rez={rez} tablou="y" />)
    expect(celule(g).map((c) => [c.textContent, c.title])).toEqual([1, 2, 3].map((i) => ['1', `y(${i}): 1 flop`]))
    expect(g.querySelector('thead')).toBeNull()
    expect(g.querySelector('p')?.textContent).toBe('Pentru elementele lui y: 3 flopi din 8. Pentru numere, tablouri intermediare și algoritmi apelați: 5 flopi.')
    // un tablou la care nu s-a lucrat are celule goale de culoare; unul care nu este în rulare nu se desenează
    const x = await deseneaza(<HartaFlopiDesen rez={ruleaza('s ← x_1 x_2', { x: [1, 2] })} tablou="x" />)
    expect(celule(x).map((c) => c.style.getPropertyValue('--parte'))).toEqual(['0%', '0%'])
    expect((await deseneaza(<HartaFlopiDesen rez={rez} tablou="A" />)).querySelector('.harta-flopi')).toBeNull()
  })

  it('numărul se citește și pe fondul cel mai plin, în ambele teme (cel puțin 4.5:1)', () => {
    const css = (f: string) => readFileSync(join(__dirname, '..', 'src', f), 'utf8')
    // proporția din componentă este cea mai mare pe care o primește foaia de stil
    const plin = Number(/PLIN = (\d+)/.exec(css('componente/HartaFlopi.tsx'))![1]) / 100
    expect(css('componente/HartaFlopi.css')).toContain('color-mix(in srgb, var(--serie) var(--parte), var(--panou))')
    const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    const lum = (c: number[]) => c.map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)).reduce((s, x, i) => s + x * [0.2126, 0.7152, 0.0722][i], 0)
    const contrast = (a: number[], b: number[]) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05)
    const index = css('index.css')
    for (const tema of [':root {', "[data-tema='intunecat'] {"]) {
      const bloc = index.slice(index.indexOf(tema)).split('}')[0]
      const culoare = (nume: string) => rgb(new RegExp(`${nume}:\\s*(#[0-9a-f]{6})`).exec(bloc)![1])
      const fond = culoare('--serie').map((s, i) => plin * s + (1 - plin) * culoare('--panou')[i])
      expect(contrast(culoare('--text'), fond), tema).toBeGreaterThanOrEqual(4.5)
    }
  })
})

describe('rândul muncii irosite', () => {
  const T = [[2, 1, 0, 0, 0], [1, 2, 1, 0, 0], [0, 1, 2, 1, 0], [0, 0, 1, 2, 1], [0, 0, 0, 1, 2]]

  it('spune câți flopi au avut un operand zero și cât rămâne', async () => {
    const g = await deseneaza(<RandIrosire rez={ruleaza(G, { A: T })} />)
    expect(g.textContent).toMatch(/^Flopi cu un operand zero: 58 din 70\. .* ar face restul: 12 flopi\.$/)
    const plina = await deseneaza(<RandIrosire rez={ruleaza(G, { A: [[1, 2], [3, 4]] })} />)
    expect(plina.textContent).toBe('Niciun flop nu a avut un operand zero.')
  })

  it('în engleză, cu aceleași numere', async () => {
    localStorage.setItem('mn.limba', 'en')
    const g = await deseneaza(<RandIrosire rez={ruleaza(G, { A: T })} />)
    expect(g.textContent).toMatch(/^Flops with a zero operand: 58 out of 70\. .* would do the rest: 12 flops\.$/)
    const h = await deseneaza(<HartaFlopiDesen rez={ruleaza(G, { A: T })} tablou="A" />)
    expect(h.querySelector('figcaption')?.textContent).toBe('A: how many flops each entry cost')
  })

  it('textele au aceleași argumente în cele două limbi și doar semne de pe tastatură', () => {
    for (const [cheie, t] of Object.entries(IROSIRE)) {
      const argumente = (s: string) => [...s.matchAll(/\{(\d)/g)].map((m) => m[1]).sort().join()
      expect(argumente(t.ro), cheie).toBe(argumente(t.en))
      for (const s of [t.ro, t.en]) expect(s, cheie).not.toMatch(TIPARE.stil)
    }
  })
})

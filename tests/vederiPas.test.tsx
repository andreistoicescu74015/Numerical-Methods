// @vitest-environment jsdom
// Vederile filei "Pas": numele dreptelor suprapuse din desenul în plan.
import { act, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, describe, expect, it } from 'vitest'
import { algoritm } from '../src/biblioteca'
import type { Forma, Scena } from '../src/biblioteca/fisa'
import { ScenaPlana } from '../src/componente/ScenaPlana'
import { Preferinte } from '../src/preferinte'

async function deseneaza(ce: ReactNode): Promise<HTMLElement> {
  const gazda = document.createElement('div')
  await act(async () => {
    createRoot(gazda).render(<Preferinte>{ce}</Preferinte>)
  })
  return gazda
}
const apasa = (el: Element) => act(async () => void el.dispatchEvent(new MouseEvent('click', { bubbles: true })))

beforeEach(() => {
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  window.history.replaceState(null, '', '/')
})

describe('numele dreptelor din desenul în plan', () => {
  const scena: Scena = { titlu: { ro: 'drepte', en: 'lines' }, text: { ro: 'Ecuațiile.', en: 'The equations.' }, forme: () => [] }
  const ecuatii = (...l: [number, number, number][]): Forma[] => l.map(([p, q, b], i) => ({ fel: 'dreapta', a: [p, q], b, rol: 'data', nume: `${i + 1}` }))
  const etichete = async (forme: Forma[]) => [...(await deseneaza(<ScenaPlana scena={scena} forme={forme} cuTitlu={false} />)).querySelectorAll('svg g .gradatie')].map((x) => x.textContent)

  it('ecuațiile cu aceeași dreaptă au o singură etichetă', async () => {
    expect(await etichete(ecuatii([1, 2, 4], [2, 4, 8], [1, -1, 1]))).toEqual(['ec. 1, 2', 'ec. 3'])
    expect(await etichete(ecuatii([1, 0, 2], [0, 1, 1], [-3, 0, -6]))).toEqual(['ec. 1, 3', 'ec. 2'])
  })

  it('dreptele paralele și ecuația fără coeficienți nu se adună', async () => {
    expect(await etichete(ecuatii([1, 1, 1], [2, 2, 4]))).toEqual(['ec. 1', 'ec. 2'])
    expect(await etichete(ecuatii([1, 2, 4], [0, 0, 0]))).toEqual(['ec. 1'])
  })
})

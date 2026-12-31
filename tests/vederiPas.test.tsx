// @vitest-environment jsdom
// Vederile filei "Pas": pragul convergenței; numele dreptelor suprapuse din desenul în plan.
import { act, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, describe, expect, it } from 'vitest'
import { algoritm } from '../src/biblioteca'
import type { Forma, Scena } from '../src/biblioteca/fisa'
import type { Algoritm } from '../src/biblioteca/tipuri'
import { Convergenta } from '../src/componente/Convergenta'
import { ScenaPlana } from '../src/componente/ScenaPlana'
import { evaluari } from '../src/motor/analiza'
import { urma, type Intrari } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { Preferinte } from '../src/preferinte'

async function deseneaza(ce: ReactNode): Promise<HTMLElement> {
  const gazda = document.createElement('div')
  await act(async () => {
    createRoot(gazda).render(<Preferinte>{ce}</Preferinte>)
  })
  return gazda
}
const apasa = (el: Element) => act(async () => void el.dispatchEvent(new MouseEvent('click', { bubbles: true })))

interface Rulare {
  alg: Algoritm | null
  sursa?: string
  intrari: Intrari
  cifre?: number
}
const ruleaza = ({ alg, sursa, intrari, cifre }: Rulare) => {
  const program = parseaza(sursa ?? alg!.sursa)
  return { alg, program, intrari, rez: urma(program, intrari, { cifre }), cifre: cifre ?? 0 }
}
const peExemplu = (id: string, ex?: string) => {
  const alg = algoritm(id)!
  const e = alg.fisa!.exemple.find((x) => x.id === ex) ?? alg.fisa!.exemple[0]
  return ruleaza({ alg, intrari: e.valori, cifre: e.cifre })
}
type Rulat = ReturnType<typeof ruleaza>

beforeEach(() => {
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  window.history.replaceState(null, '', '/')
})

describe('convergența', () => {
  it('pragul este desenat, cu numele și valoarea lui deasupra', async () => {
    const r = peExemplu('JACOBI')
    const e = evaluari(r.rez.pasi)
    const g = await deseneaza(<Convergenta puncte={e} vazute={7} onPas={() => {}} />)
    expect(g.querySelectorAll('line.prag')).toHaveLength(1)
    const n = g.querySelector('.nume-prag')!
    expect(n.textContent).toContain('tol')
    expect(n.textContent).toMatch(/ = 0\.001$/)
    expect(n.classList.contains('dedesubt')).toBe(false)
    expect([...g.querySelectorAll('.punct')].map((p) => p.getAttribute('r'))).toEqual(['4', '4', '4', '4', '4', '4', '6'])
    expect(g.querySelector('.gradatie.curenta')?.textContent).toBe('6')
  })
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

// @vitest-environment jsdom
// Panoul "Noțiuni": ce arata sub textul unei notiuni.
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Notiuni } from '../src/componente/Notiuni'
import { Preferinte } from '../src/preferinte'

// cele peste o suta de formule ale panoului nu sunt privite aici
vi.mock('../src/componente/Formula', () => ({ Formula: ({ tex }: { tex: string }) => tex }))

async function monteaza() {
  const gazda = document.createElement('div')
  document.body.appendChild(gazda)
  await act(async () => {
    createRoot(gazda).render(
      <Preferinte>
        <Notiuni tinta={null} cerere={0} />
      </Preferinte>,
    )
  })
  return (id: string) => gazda.querySelector(`#notiune-${id}`)!
}

beforeEach(() => {
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
  document.body.innerHTML = ''
  localStorage.clear()
  window.history.replaceState(null, '', '/')
})

describe('panoul noțiunilor', () => {
  it('arată de unde este noțiunea, sub ea; o noțiune despre aplicație nu are rândul', async () => {
    const notiune = await monteaza()
    expect(notiune('banda').querySelector('.sursa')?.textContent).toContain('Sursa: Cursul I; Seminarul 1, secțiunea 1.1.2.')
    expect(notiune('culori').querySelector('.sursa')).toBeNull()
  })

  it('demonstrația stă pliată sub text, pas cu pas', async () => {
    const notiune = await monteaza()
    const dem = notiune('cholesky').querySelector<HTMLDetailsElement>('details.demonstratie')!
    expect(dem.open).toBe(false)
    expect(dem.querySelector('summary')?.textContent).toBe('Demonstrația')
    expect(dem.querySelectorAll('p')[0].textContent).toMatch(/^De demonstrat: o matrice simetrică A/)
    expect(notiune('vector').querySelector('details')).toBeNull()
  })

  it('rândul este în limba interfeței', async () => {
    window.history.replaceState(null, '', '/?limba=en')
    expect((await monteaza())('banda').querySelector('.sursa')?.textContent).toContain('Source: Course I; Seminar 1, section 1.1.2.')
  })
})

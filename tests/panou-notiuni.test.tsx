// @vitest-environment jsdom
// Panoul "Noțiuni": ce arata sub textul unei notiuni.
import { act, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { CorpNotiune } from '../src/componente/CorpNotiune'
import { Notiuni } from '../src/componente/Notiuni'
import { notiune as notiuneaCuId } from '../src/notiuni'
import { Preferinte } from '../src/preferinte'
import { cumSeVede } from './scris'

// cele peste o suta de formule ale panoului nu sunt privite aici
vi.mock('../src/componente/Formula', () => ({ Formula: ({ tex }: { tex: string }) => tex }))

async function arata(continut: ReactNode) {
  const gazda = document.createElement('div')
  document.body.appendChild(gazda)
  await act(async () => {
    createRoot(gazda).render(<Preferinte>{continut}</Preferinte>)
  })
  return gazda
}
async function monteaza() {
  const gazda = await arata(<Notiuni tinta={null} cerere={0} />)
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

  it('tabelul stă între text și exemplu, cu capul și prima coloană ca titluri, în limba interfeței', async () => {
    const { tabel } = notiuneaCuId('rezolvitori')!
    for (const limba of ['ro', 'en'] as const) {
      window.history.replaceState(null, '', `/?limba=${limba}`)
      document.body.innerHTML = ''
      const corp = (await monteaza())('rezolvitori')
      const table = corp.querySelector('table')!
      expect([...table.querySelectorAll('thead th[scope="col"]')].map((c) => c.textContent)).toEqual(tabel!.cap.map((c) => cumSeVede(c[limba])))
      expect([...table.querySelectorAll('tbody tr')].map((r) => [...r.children].map((c) => c.textContent))).toEqual(tabel!.randuri.map((r) => r.map((c) => cumSeVede(c[limba]))))
      expect([...table.querySelectorAll('tbody tr')].every((r) => r.children[0].matches('th[scope="row"]') && r.querySelectorAll('td').length === tabel!.cap.length - 1)).toBe(true)
      expect([table.parentElement!.previousElementSibling?.tagName, table.parentElement!.nextElementSibling?.className]).toEqual(['P', 'exemplu'])
    }
    expect((await arata(<CorpNotiune notiune={notiuneaCuId('vector')!} />)).querySelector('table')).toBeNull()
  })

  it('demonstrația stă pliată sub text, pas cu pas', async () => {
    const notiune = await monteaza()
    const dem = notiune('cholesky').querySelector<HTMLDetailsElement>('details.demonstratie')!
    expect(dem.open).toBe(false)
    expect(dem.querySelector('summary')?.textContent).toBe('Demonstrația')
    expect(dem.querySelectorAll('p')[0].textContent).toMatch(/^De demonstrat: o matrice simetrică A/)
    expect(notiune('vector').querySelector('details')).toBeNull()
  })

  it('greșelile surselor se deschid la cerere, sub locul noțiunii, cu numărul lor', async () => {
    const notiune = await monteaza()
    const greseli = notiune('norma_p').querySelector<HTMLDetailsElement>('details.greseli')!
    expect(greseli.open).toBe(false)
    expect(greseli.querySelector('summary')?.textContent).toBe(`Greșeli din materiale (${notiuneaCuId('norma_p')!.greseli!.length})`)
    // indicele este un element al lui, nu un semn din text
    expect(greseli.querySelector('p sub')?.textContent).toBe('0')
    expect(greseli.querySelector('p')?.textContent).toMatch(/^Cursul I: "Pentru p = 0 seminorma ‖x‖0.*"\.Corect: ‖x‖0 nu este nici măcar o seminormă/)
    expect(notiune('vector').querySelector('.greseli')).toBeNull()
  })

  it('corpul unei noțiuni se arată și în afara panoului, la fel, fără titlu', async () => {
    const inPanou = (await monteaza())('cholesky')
    const singur = await arata(<CorpNotiune notiune={notiuneaCuId('cholesky')!} />)
    expect(singur.querySelector('h4')).toBeNull()
    expect(inPanou.innerHTML).toBe(`${inPanou.querySelector('h4')!.outerHTML}${singur.innerHTML}`)
  })

  it('rândul este în limba interfeței', async () => {
    window.history.replaceState(null, '', '/?limba=en')
    expect((await monteaza())('banda').querySelector('.sursa')?.textContent).toContain('Source: Course I; Seminar 1, section 1.1.2.')
  })
})

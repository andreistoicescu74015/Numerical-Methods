// @vitest-environment jsdom
// Panoul de cod: alegerea dintre Python și MATLAB, textul arătat, fișierul descărcat și apelul de copiat.
import { act, useState, type ComponentProps } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { algoritm } from '../src/biblioteca'
import { CodTradus, type Limbaj } from '../src/componente/CodTradus'
import { definitiiDin } from '../src/intrari'
import { emiteMatlab } from '../src/motor/matlab'
import { Preferinte } from '../src/preferinte'
import { TEXTE_MATLAB } from '../src/texte/matlab'
import { TIPARE } from './tipare'

const montate: Root[] = []
let gazda: HTMLElement
let radacina: Root

// limbajul ales îl ține pagina; aici, cine arată panoul
function Panou(p: Omit<ComponentProps<typeof CodTradus>, 'limbaj' | 'onLimbaj'>) {
  const [limbaj, setLimbaj] = useState<Limbaj>('python')
  return <CodTradus {...p} limbaj={limbaj} onLimbaj={setLimbaj} />
}

const arata = (id: string, extra: { nume?: string; sursa?: string; cifre?: number; deschis?: boolean } = {}) => {
  const alg = algoritm(id)!
  return act(async () =>
    radacina.render(
      <Preferinte>
        <Panou nume={extra.nume ?? alg.id} sursa={extra.sursa ?? alg.sursa} definitii={definitiiDin(alg)} iesiri={alg.iesiri} patrata numpy={alg.numpy} cifre={extra.cifre ?? 0} deschis={extra.deschis ?? true} />
      </Preferinte>,
    ),
  )
}
const buton = (text: string) => [...gazda.querySelectorAll('button')].find((b) => b.textContent === text)!
const apasa = (text: string) => act(async () => buton(text).click())
const blocuri = () => [...gazda.querySelectorAll('pre')].map((p) => p.textContent)

beforeEach(() => {
  localStorage.clear()
  window.history.replaceState(null, '', '/')
  gazda = document.createElement('div')
  document.body.append(gazda)
  radacina = createRoot(gazda)
  montate.push(radacina)
})
afterEach(async () => {
  await act(async () => montate.splice(0).forEach((r) => r.unmount()))
  gazda.remove()
  vi.restoreAllMocks()
})

describe('panoul de cod', () => {
  it('arată întâi Python, iar la alegerea lui MATLAB funcția, numele fișierului și apelul; alegerea rămâne la alt algoritm', async () => {
    await arata('GPP')
    expect(buton('Python').getAttribute('aria-pressed')).toBe('true')
    expect(blocuri()).toHaveLength(1)
    expect(blocuri()[0]).toContain('def GPP(A):')

    await apasa('MATLAB')
    expect(buton('MATLAB').getAttribute('aria-pressed')).toBe('true')
    expect(buton('Python').getAttribute('aria-pressed')).toBe('false')
    expect(blocuri()[0]).toContain('function [A, p] = GPP(A)\n')
    expect(blocuri()[0]).not.toContain('import numpy')
    expect(blocuri()[1]).toBe('A = [0.01 1 1; 1 2 0; 2 0 1];\n[A_rez, p] = GPP(A)')
    expect(gazda.textContent).toContain('GPP.m')

    await arata('MP')
    expect(blocuri()[0]).toContain('function [y, i] = MP(A, y, tol, maxiter)\n')
    await apasa('Python')
    expect(blocuri()[0]).toContain('def MP(A, y, tol, maxiter):')
  })

  it('fișierul descărcat are numele funcției, chiar când numele programului nu este valid în MATLAB', async () => {
    const descarcate: string[] = []
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      descarcate.push(this.download)
    })
    URL.createObjectURL = () => 'blob:proba'
    URL.revokeObjectURL = () => {}
    await arata('G')
    await apasa('descarcă')
    await apasa('MATLAB')
    await apasa('descarcă')
    await arata('G', { nume: '2-pași' })
    await apasa('descarcă')
    expect(descarcate).toEqual(['G.py', 'G.m', 'x2mpasi.m'])
    expect(blocuri()[0]).toContain('function A = x2mpasi(A)\n')
  })

  it('copiază fișierul sau doar apelul', async () => {
    const scris: string[] = []
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (t: string) => void scris.push(t) } })
    await arata('G')
    await apasa('MATLAB')
    await apasa('copiază')
    await apasa('copiază apelul')
    expect(scris).toEqual(blocuri())
    Reflect.deleteProperty(navigator, 'clipboard')
  })

  it('un pseudocod cu greșeli dă mesajul ca un comentariu al limbajului ales, fără apel; nota despre cifre numește limbajul', async () => {
    await arata('G', { sursa: 'pentru k = 1 : n', cifre: 3 })
    expect(blocuri()[0]).toMatch(/^# /)
    expect(gazda.textContent).toContain('Python calculează în dublă precizie')
    await apasa('MATLAB')
    expect(blocuri()).toHaveLength(1)
    expect(blocuri()[0]).toMatch(/^% /)
    expect(gazda.textContent).toContain('MATLAB calculează în dublă precizie; rotunjirea la 3 cifre')
  })

  it('în engleză, textele și codul sunt în engleză; închis, panoul nu generează nimic', async () => {
    window.history.replaceState(null, '', '/?limba=en')
    await arata('G')
    await apasa('MATLAB')
    expect(gazda.textContent).toContain('The file must be named G.m')
    expect(blocuri()[0]).toContain('% The example from the visualizer:\n')
    await arata('G', { deschis: false })
    expect(gazda.innerHTML).toBe('')
  })

  it('textele au amândouă limbile, fără semne tipografice și fără trimiteri la surse', () => {
    for (const [cheie, text] of Object.entries(TEXTE_MATLAB))
      for (const limba of ['ro', 'en'] as const) {
        expect(text[limba], cheie).not.toMatch(TIPARE.stil)
        expect(text[limba], cheie).not.toMatch(TIPARE.autor[limba])
        expect(text[limba], cheie).not.toMatch(TIPARE.pagina[limba])
      }
  })

  it('exemplul din antetul fișierului este chiar apelul de copiat', () => {
    const alg = algoritm('UTRIS')!
    const r = emiteMatlab(alg.sursa, { nume: alg.id, intrari: alg.intrari, iesiri: alg.iesiri, patrata: true, exemplu: Object.fromEntries(alg.intrari.map((i) => [i.nume, i.exemplu])) })
    for (const l of r.exemplu) expect(r.cod).toContain(`\n%     ${l}\n`)
  })
})

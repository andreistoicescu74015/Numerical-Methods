// @vitest-environment jsdom
// Bara lecției și butoanele cu care începe una, desenate, în ambele limbi.
import { act, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { BaraLectie, IncepeLectie, type PropsBaraLectie } from '../src/componente/Lectie'
import { scrieLectie, type Lectie } from '../src/lectie'
import { Preferinte, usePreferinte } from '../src/preferinte'

const LECTIA: Lectie = {
  versiune: 1,
  titlu: 'Pivotul mic',
  stari: [
    { stare: { algoritm: 'S_G', cifre: 3 }, nota: 'x_1 iese 0' },
    { stare: { algoritm: 'S_GPP', cifre: 3 }, nota: '' },
    { stare: { algoritm: 'GPP' }, nota: 'factorii' },
  ],
}

let limba: (l: 'ro' | 'en') => void
function Limba() {
  limba = usePreferinte().setLimba
  return null
}

async function deseneaza(ce: ReactNode) {
  const gazda = document.createElement('div')
  const radacina = createRoot(gazda)
  const pune = (x: ReactNode) =>
    act(async () => {
      radacina.render(
        <Preferinte>
          <Limba />
          {x}
        </Preferinte>,
      )
    })
  await pune(ce)
  return { gazda, pune }
}

const butoane = (g: HTMLElement) => [...g.querySelectorAll<HTMLButtonElement>('button')]
const buton = (g: HTMLElement, nume: string) => butoane(g).find((b) => (b.getAttribute('aria-label') ?? b.textContent) === nume)!
const apasa = (g: HTMLElement, nume: string) => act(async () => buton(g, nume).click())
const scrieIn = (camp: HTMLInputElement, text: string) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(camp, text)
    camp.dispatchEvent(new Event('input', { bubbles: true }))
  })

beforeEach(() => {
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  window.history.replaceState(null, '', '/')
})

describe('bara lecției', () => {
  const props = (peste: Partial<PropsBaraLectie> = {}): PropsBaraLectie => ({ lectie: LECTIA, la: 1, onLa: vi.fn(), onAdauga: vi.fn(), onInchide: vi.fn(), ...peste })

  it('arată titlul, nota și locul, și duce la alt exemplu', async () => {
    const p = props({ la: 0 })
    const { gazda, pune } = await deseneaza(<BaraLectie {...p} />)
    expect(gazda.querySelector('section')!.getAttribute('aria-label')).toBe('Lecția: Pivotul mic')
    expect(gazda.querySelector('.lectie-text')!.textContent).toBe('Pivotul mic x_1 iese 0')
    expect(gazda.querySelector('[aria-current="step"]')!.getAttribute('aria-label')).toBe('exemplul 1 din 3')
    expect(buton(gazda, 'exemplul dinainte').disabled).toBe(true)
    await apasa(gazda, 'exemplul următor')
    await apasa(gazda, 'exemplul 3 din 3')
    // exemplul de acum se deschide din nou, cum a fost pregătit
    await apasa(gazda, 'exemplul 1 din 3')
    expect(vi.mocked(p.onLa).mock.calls).toEqual([[1], [2], [0]])
    await pune(<BaraLectie {...p} la={2} />)
    expect(buton(gazda, 'exemplul următor').disabled).toBe(true)
    await apasa(gazda, 'exemplul dinainte')
    expect(p.onLa).toHaveBeenLastCalledWith(1)
    await apasa(gazda, 'adaugă ce este pe ecran')
    await apasa(gazda, 'închide lecția')
    expect([p.onAdauga, p.onInchide].map((f) => vi.mocked(f).mock.calls.length)).toEqual([1, 1])
    await act(async () => limba('en'))
    expect(gazda.querySelector('[aria-current="step"]')!.getAttribute('aria-label')).toBe('example 3 of 3')
  })

  it('fără onSchimba doar se citește', async () => {
    const { gazda } = await deseneaza(<BaraLectie {...props({ da: { fisier: vi.fn() } })} />)
    expect(gazda.querySelector('input')).toBeNull()
    expect(butoane(gazda).map((b) => b.textContent)).toEqual(['', '1', '2', '3', '', 'adaugă ce este pe ecran', 'închide lecția'])
  })

  it('scrie titlul și nota exemplului de acum și scoate un exemplu', async () => {
    const onSchimba = vi.fn<NonNullable<PropsBaraLectie['onSchimba']>>()
    const { gazda, pune } = await deseneaza(<BaraLectie {...props({ onSchimba })} />)
    expect(gazda.querySelector('input')).toBeNull()
    await apasa(gazda, 'modifică')
    const [titlu, nota] = gazda.querySelectorAll('input')
    await scrieIn(titlu, 'Alt titlu')
    expect(onSchimba).toHaveBeenLastCalledWith({ ...LECTIA, titlu: 'Alt titlu' }, 1)
    await scrieIn(nota, 'cu pivotare')
    expect(onSchimba).toHaveBeenLastCalledWith({ ...LECTIA, stari: [LECTIA.stari[0], { ...LECTIA.stari[1], nota: 'cu pivotare' }, LECTIA.stari[2]] }, 1)
    await apasa(gazda, 'scoate exemplul')
    expect(onSchimba).toHaveBeenLastCalledWith({ ...LECTIA, stari: [LECTIA.stari[0], LECTIA.stari[2]] }, 1)
    // scos cel de la urmă, locul trece la cel dinainte; scos singurul, rămâne o lecție goală
    await pune(<BaraLectie {...props({ onSchimba, la: 2 })} />)
    await apasa(gazda, 'scoate exemplul')
    expect(onSchimba).toHaveBeenLastCalledWith({ ...LECTIA, stari: LECTIA.stari.slice(0, 2) }, 1)
    await pune(<BaraLectie {...props({ onSchimba, la: 0, lectie: { ...LECTIA, stari: LECTIA.stari.slice(0, 1) } })} />)
    await apasa(gazda, 'scoate exemplul')
    expect(onSchimba).toHaveBeenLastCalledWith({ ...LECTIA, stari: [] }, 0)
    await pune(<BaraLectie {...props({ onSchimba, la: 0, lectie: { ...LECTIA, stari: [] } })} />)
    expect(gazda.querySelectorAll('input')).toHaveLength(1)
    expect(['exemplul dinainte', 'exemplul următor', 'scoate exemplul'].map((n) => buton(gazda, n).disabled)).toEqual([true, true, true])
    await apasa(gazda, 'gata')
    expect(gazda.querySelector('input')).toBeNull()
  })

  it('dă lecția mai departe doar în formele primite', async () => {
    const da = { legatura: vi.fn(async () => {}), fisier: vi.fn(), aplicatia: vi.fn() }
    const { gazda, pune } = await deseneaza(<BaraLectie {...props({ onSchimba: vi.fn(), da })} />)
    expect(buton(gazda, 'salvează lecția')).toBeUndefined()
    await apasa(gazda, 'modifică')
    for (const nume of ['copiază legătura', 'salvează lecția', 'salvează aplicația cu lecția']) await apasa(gazda, nume)
    expect(Object.values(da).map((f) => f.mock.calls.length)).toEqual([1, 1, 1])
    expect(buton(gazda, 'legătură copiată')).toBeDefined()
    await pune(<BaraLectie {...props({ onSchimba: vi.fn(), da: { fisier: da.fisier } })} />)
    expect(butoane(gazda).map((b) => b.textContent)).not.toContain('salvează aplicația cu lecția')
  })
})

describe('începutul unei lecții', () => {
  const alege = (g: HTMLElement, continut: string) =>
    act(async () => {
      const camp = g.querySelector<HTMLInputElement>('input[type="file"]')!
      Object.defineProperty(camp, 'files', { configurable: true, value: [{ text: async () => continut }] })
      camp.dispatchEvent(new Event('change', { bubbles: true }))
    })

  it('una nouă, sau una dintr-un fișier; un fișier greșit spune de ce', async () => {
    const [onNoua, onLectie] = [vi.fn(), vi.fn()]
    const { gazda } = await deseneaza(<IncepeLectie onNoua={onNoua} onLectie={onLectie} />)
    await apasa(gazda, 'lecție nouă')
    expect(onNoua).toHaveBeenCalledOnce()
    await alege(gazda, 'print("nu e o lecție")')
    expect(gazda.querySelector('[role="alert"]')!.textContent).toBe('Nu este o lecție a acestei aplicații.')
    await act(async () => limba('en'))
    expect(gazda.querySelector('[role="alert"]')!.textContent).toBe('This is not a lesson of this app.')
    expect(onLectie).not.toHaveBeenCalled()
    await alege(gazda, scrieLectie(LECTIA))
    expect(onLectie).toHaveBeenCalledExactlyOnceWith(LECTIA)
    expect(gazda.querySelector('[role="alert"]')).toBeNull()
  })
})

// @vitest-environment jsdom
// Cardul de pași la nivelurile tact și iterație: ce se citește pe el și ce face fiecare buton.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { act, cloneElement, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { aseaza, aseazaPlan } from '../src/asezareCard'
import { algoritm } from '../src/biblioteca'
import { cardIteratie, carduri, pozitiaIteratiei } from '../src/bloc'
import { CardIteratie, CardPlan, CardTact, RamaCard } from '../src/componente/CardTact'
import { urma, type Intrari } from '../src/motor/interpretor'
import { setLimba } from '../src/motor/mesaje'
import { parseaza } from '../src/motor/parser'
import { opriri, pasMare } from '../src/niveluri'
import { notiune } from '../src/notiuni'
import { Preferinte } from '../src/preferinte'
import { CARD } from '../src/texte/cardTact'

const CUVINTE = { inainte: CARD.inainte.ro, dupa: CARD.dupa.ro, gol: CARD.produsGol.ro }

function rulare(id: string, intrari: Intrari = algoritm(id)!.fisa!.exemple[0].valori) {
  const { fisa } = algoritm(id)!
  const { etape, bucla } = fisa!
  const program = parseaza(fisa!.sursa)
  const rez = urma(program, intrari, { culori: true })
  const { tact: tacte, iteratie } = opriri(program, rez, etape)
  const date = { program, intrari, rez, etape, tacte, bucla }
  return { ...date, iteratie, carduri: carduri(date) }
}

// cardul tactului k, cum îl va lega pagina
function tact(id: string, k: number, d: { latime?: number; intrari?: Intrari; onElement?: () => void; banda?: ReactNode; redare?: boolean } = {}) {
  const r = rulare(id, d.intrari)
  const { randuri, inaltime } = aseaza(r.carduri, { latime: d.latime ?? 608, cuvinte: CUVINTE })
  const o = r.tacte[k]
  return (
    <CardTact
      card={r.carduri[k]}
      pozitie={o.fel === 'final' ? null : { nr: k, din: r.tacte.filter((x) => x.fel === 'lucru').length }}
      flopi={{ aici: pasMare(r.rez, o).flopi, total: r.rez.pasi[o.pana].flopi }}
      randuri={randuri[k]}
      inaltime={inaltime}
      banda={d.banda}
      redare={d.redare}
      onElement={d.onElement}
    />
  )
}

function iteratie(id: string, k: number) {
  const r = rulare(id)
  const o = r.iteratie[k]
  return (
    <CardIteratie
      card={cardIteratie(r, o)}
      pozitie={pozitiaIteratiei(r.iteratie, k)}
      flopi={{ aici: pasMare(r.rez, o).flopi, total: r.rez.pasi[o.pana].flopi }}
      etape={r.etape}
      inaltime={198}
    />
  )
}

async function deseneaza(ce: ReactNode): Promise<{ g: HTMLElement; din: (x: ReactNode) => Promise<void> }> {
  const g = document.createElement('div')
  const radacina = createRoot(g)
  const din = (x: ReactNode) => act(async () => radacina.render(<Preferinte>{x}</Preferinte>))
  await din(ce)
  return { g, din }
}
// textul pe care îl vede cititorul: KaTeX scrie formula și ca MathML, ascuns, cu sursa ei
const text = (e: Element | null): string => {
  const c = e?.cloneNode(true) as Element
  c?.querySelectorAll('.katex-mathml').forEach((x) => x.remove())
  return (c?.textContent ?? '').replace(/[\u200b\u00a0]/g, '')
}

beforeEach(() => {
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  window.history.replaceState(null, '', '/')
  setLimba('ro')
})

describe('cardul tactului', () => {
  it('scrie a câta operație este, cât a costat și operația cu numele fiecărui operand', async () => {
    const { g } = await deseneaza(tact('GPP', 4))
    expect(text(g.querySelector('.card-cap p'))).toBe('tactul 4 din 8 · 8 flopi aici · 10 până acum')
    const sursa = g.querySelector('.card-rand annotation')!.textContent!.replaceAll('\\nobreak ', '')
    expect([...sursa.matchAll(/\\htmlClass\{card-nume [\w-]+\}\{((?:[^{}]|\{[^{}]*\})*)\}/g)].map((m) => m[1])).toEqual(['\\text{înainte}', '\\mu(2{:}3,\\,1)', 'a(1,\\,2{:}3)', '\\text{după}'])
    expect((g.firstElementChild as HTMLElement).style.minHeight).toBe('184px')
  })

  it('arată matricea etapei la cerere, iar alegerea rămâne la tactul următor', async () => {
    const { g, din } = await deseneaza(tact('GPP', 2))
    const butoane = () => [...g.querySelectorAll('.card-comutator button')] as HTMLButtonElement[]
    expect(butoane().map((b) => b.getAttribute('aria-pressed'))).toEqual(['true', 'false'])
    expect(g.querySelector('.card-matrice')).toBeNull()
    await act(async () => butoane()[1].click())
    expect(text(g.querySelector('.card-matrice p'))).toBe(algoritm('GPP')!.fisa!.etape[1].matrice!.text.ro)
    expect(g.querySelector('.card-matrice annotation')!.textContent).toContain('P_{1} = \\begin{bmatrix} 0 & 0 & 1 \\\\ 0 & 1 & 0 \\\\ 1 & 0 & 0 \\end{bmatrix}')
    await din(tact('GPP', 4))
    expect(g.querySelector('.card-matrice annotation')!.textContent).toContain('M_{1} = \\begin{bmatrix} 1 & 0 & 0 \\\\ -0.5 & 1 & 0')
    await din(cloneElement(tact('GPP', 4), { numar: (v: number) => `<${v}>` }))
    expect(g.querySelector('.card-matrice annotation')!.textContent).toContain('<-0.5> & <1>')
    // o etapă fără matrice arată operația și nu are comutator
    await din(tact('GPP', 5))
    expect(butoane()).toHaveLength(0)
    expect(g.querySelectorAll('.card-rand')).toHaveLength(2)
    await din(tact('GPP', 6))
    expect(g.querySelector('.card-matrice')).not.toBeNull()
    await act(async () => butoane()[0].click())
    expect(g.querySelector('.card-matrice')).toBeNull()
  })

  it('spune ce s-a interschimbat, sau că nimic nu s-a mutat', async () => {
    const { g, din } = await deseneaza(tact('GPP', 2))
    expect(text(g.querySelector('.card-fraza'))).toBe('liniile 1 și 3 se schimbă')
    await din(tact('GPP', 6))
    expect(text(g.querySelector('.card-corp'))).toBe('linia 2 rămâne pe loc')
    await din(tact('S_GPP', 10))
    expect(text(g.querySelector('.card-fraza'))).toBe('elementul 2 rămâne pe loc')
  })

  it('spune ce face un tact fără calcule', async () => {
    const { g, din } = await deseneaza(tact('QR', 7))
    expect(text(g.querySelector('.card-corp'))).toBe('nimic de făcut: bucla nu are nicio valoare de luat:j=3:2')
    await din(tact('matmul', 3))
    expect(text(g.querySelector('.card-corp'))).toBe('bucla trece la altă valoare:j←2')
  })

  it('numără rândurile care nu încap și coboară la elemente', async () => {
    const onElement = vi.fn()
    const { g, din } = await deseneaza(tact('MPI', 4, { onElement }))
    const buton = g.querySelector<HTMLButtonElement>('button.card-inca')!
    expect(text(buton)).toBe('și încă 34 de instrucțiuni')
    await act(async () => buton.click())
    expect(onElement).toHaveBeenCalledOnce()
    // fără drum în jos rămâne doar numărul
    await din(tact('MPI', 4))
    expect(g.querySelector('button.card-inca')).toBeNull()
    expect(text(g.querySelector('.card-inca'))).toBe('și încă 34 de instrucțiuni')
  })

  it('ține banda în afara regiunii citite la fiecare pas, iar redarea nu întrerupe cititorul', async () => {
    const { g, din } = await deseneaza(tact('GPP', 4, { banda: <p>etapa 4</p> }))
    const vii = () => [...g.querySelectorAll('[aria-live]')]
    expect(vii()).toHaveLength(2)
    expect(vii().every((x) => !x.querySelector('.card-banda') && !x.closest('.card-banda') && x.getAttribute('aria-live') === 'polite')).toBe(true)
    expect(text(g.querySelector('.card-banda'))).toBe('etapa 4')
    await din(tact('GPP', 4, { redare: true }))
    expect(vii().map((x) => x.getAttribute('aria-live'))).toEqual(['off', 'off'])
    expect(g.querySelector('.card-banda')).toBeNull()
  })

  it('la încheiere lasă locul verificării, iar rama primește comutatorul nivelului element', async () => {
    const r = rulare('GPP')
    const { g, din } = await deseneaza(
      <CardTact card={r.carduri[9]} pozitie={null} flopi={{ aici: 0, total: 13 }} randuri={[]} inaltime={184}>
        <p>verificat</p>
      </CardTact>,
    )
    expect(text(g)).toBe('încheierea · 0 flopi aici · 13 până acumverificat')
    await din(
      <RamaCard titlu="pasul 24 din 37" dreapta={<button type="button">Exercițiu</button>}>
        <p>formula</p>
      </RamaCard>,
    )
    expect(text(g.querySelector('.card-cap'))).toBe('pasul 24 din 37Exercițiu')
  })
})

describe('planul etapelor', () => {
  it('are câte un rând pe etapă, cu noțiunile ei ca butoane', async () => {
    const onNotiune = vi.fn()
    const etape = algoritm('GPP')!.fisa!.etape.map((e) => ({ linii: e.linii, tex: e.tex, notiuni: (e.notiuni ?? []).map((id) => ({ id, nume: notiune(id)!.titlu.ro })) }))
    const { randuri, inaltime } = aseazaPlan(etape, 608)
    const { g, din } = await deseneaza(<CardPlan etape={etape} randuri={randuri} nivel="tact" din={8} inaltime={inaltime} onNotiune={onNotiune} />)
    expect(text(g.querySelector('.card-cap'))).toBe('tactul 0 din 8 · intrările, așa cum sunt scrise')
    expect([...g.querySelectorAll('li')].map((l) => [...l.querySelectorAll('.card-eticheta')].map(text))).toEqual([['etapa 1', 'liniile 4-5'], ['etapa 2', 'liniile 6-7'], ['etapa 3', 'liniile 8-9'], ['etapa 4', 'liniile 10-12']])
    const butoane = [...g.querySelectorAll<HTMLButtonElement>('.card-notiune')]
    expect(butoane).toHaveLength(3)
    await act(async () => butoane[2].click())
    expect(onNotiune).toHaveBeenCalledWith('eliminare')
    await din(<CardPlan etape={null} randuri={[]} nivel="iteratie" din={2} inaltime={184} onNotiune={onNotiune} />)
    expect(text(g)).toBe(`iterația 0 din 2 · intrările, așa cum sunt scrise${CARD.faraEtape.ro}`)
  })
})

describe('cardul iterației', () => {
  const randuri = (g: HTMLElement) => [...g.querySelectorAll('li')].map((l) => [...l.querySelectorAll('.card-eticheta')].map(text).concat(text(l.querySelector('.card-dreapta')!.lastElementChild)))

  it('JACOBI, iterația 6: câte un rând pe etapă, cu valorile dinainte și de după, apoi condiția buclei', async () => {
    const { g, din } = await deseneaza(iteratie('JACOBI', 7))
    expect(text(g.querySelector('.card-cap'))).toBe('iterația 6 din 12 · 21 de flopi aici · 141 până acum')
    expect(randuri(g)).toEqual([
      ['etapa 2', 'liniile 5-6', '[6.833; -3.03]'],
      ['etapa 3', 'linia 7', '[6.842; -2.665] → [6.833; -3.03]'],
      ['etapa 4', 'linia 8', '0.1498 → 0.02157'],
      ['bucla', 'linia 3', '0.02157 > 0.001, deci urmează iterația 7'],
    ])
    await din(iteratie('JACOBI', 13))
    expect(randuri(g).at(-1)![2]).toMatch(/^\S+ > 0\.001 este fals, deci bucla se încheie$/)
    // oprirea dinaintea buclei nu este o iterație
    await din(iteratie('JACOBI', 1))
    expect(text(g.querySelector('.card-cap strong'))).toBe('înainte de buclă')
  })

  it('GPP, iterația 1, și un tact gol', async () => {
    const { g, din } = await deseneaza(iteratie('GPP', 1))
    expect(randuri(g).map((r) => r[2])).toEqual(['ik = 3', 'liniile 1 și 3 se schimbă', '[0.5; 0.005]', '[2 -0.5; 1 0.995]'])
    await din(iteratie('QR', 2))
    // liniile sunt ale etapei, nu doar cele care s-au executat
    expect(randuri(g)[2]).toEqual(['etapa 3', 'liniile 11-13', 'nimic de făcut, j=3:2'])
  })
})

describe('textele și stilul', () => {
  it('cardul în engleză spune același lucru', async () => {
    window.history.replaceState(null, '', '/?limba=en')
    const { g, din } = await deseneaza(tact('GPP', 2))
    expect(text(g.querySelector('.card-cap p'))).toBe('beat 2 of 8 · 0 flops here · 0 so far')
    expect(text(g.querySelector('.card-fraza'))).toBe('rows 1 and 3 are swapped')
    await din(iteratie('JACOBI', 7))
    expect(text(g.querySelector('li:last-child .card-fraza'))).toBe('0.02157 > 0.001, so iteration 7 follows')
  })

  it('textul șters se citește pe fondul benzii, în ambele teme', () => {
    const index = readFileSync(join(import.meta.dirname, '../src/index.css'), 'utf8')
    const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    const lum = (c: number[]) => c.map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)).reduce((s, x, i) => s + x * [0.2126, 0.7152, 0.0722][i], 0)
    for (const tema of [':root {', "[data-tema='intunecat'] {"]) {
      const bloc = index.slice(index.indexOf(tema)).split('}')[0]
      const culoare = (nume: string) => lum(rgb(new RegExp(`${nume}:\\s*(#[0-9a-f]{6})`).exec(bloc)![1]))
      for (const nume of ['--text', '--text-sters']) {
        const [a, b] = [culoare(nume), culoare('--f-linie')].sort((x, y) => y - x)
        expect((a + 0.05) / (b + 0.05), `${tema} ${nume}`).toBeGreaterThanOrEqual(4.5)
      }
    }
  })
})

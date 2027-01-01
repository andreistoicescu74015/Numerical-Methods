// @vitest-environment jsdom
// Banda etapei: ce scrie la fiecare fișă și ce se strânge când nu încape, în ordinea lui.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { act, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { latimeTex } from '../src/asezareCard'
import { BIBLIOTECA, algoritm } from '../src/biblioteca'
import { BandaEtapei, aseazaEtapa, etapeBanda, useBanda, type EtapaBanda, type Masuri } from '../src/componente/BandaEtapei'
import { RamaCard } from '../src/componente/CardTact'
import { setLimba } from '../src/motor/mesaje'
import { notiune } from '../src/notiuni'
import { Preferinte } from '../src/preferinte'

// ---------------------------------------------------------------- un browser care măsoară

// textul pe care îl vede cititorul: KaTeX scrie formula și ca MathML, ascuns, cu sursa ei
const text = (e: Element | null | undefined): string => {
  const c = e?.cloneNode(true) as Element
  c?.querySelectorAll('.katex-mathml').forEach((x) => x.remove())
  return (c?.textContent ?? '').replace(/[\u200b\u00a0]/g, '')
}
const sursa = (f: Element): string => f.querySelector('annotation')!.textContent!.replaceAll('\\nobreak ', '')

// jsdom nu așază nimic. Aici o literă are câțiva pixeli, iar o formulă, lățimea estimată din comenzile ei: la formulele lungi ale
// fișelor, la câțiva pixeli de cea din browser.
let litera = 1
function marime(this: Element): DOMRect {
  const r = (width: number, height = 20) => ({ width: width * litera, height: height * litera }) as DOMRect
  const scris = text(this)
  if (this.matches('.formula-mica')) return sursa(this).includes('cases') ? r(166, 71) : r(18 * latimeTex(sursa(this)), 21.7)
  if (this.matches('p')) {
    const card = parseFloat((this.closest('[style*="--card"]') as HTMLElement).style.getPropertyValue('--card'))
    return r(0, 20 * Math.ceil((scris.length * 5.85 * litera) / (card - 34)))
  }
  return r(this.matches('.card-notiune') ? scris.length * 5.4 + 24 : scris.length * 5.7)
}

function Gazda({ etape, nr, oprire = 1, latime, onNotiune = () => {} }: { etape: EtapaBanda[]; nr: number; oprire?: number; latime: number; onNotiune?: (id: string) => void }) {
  // ca în pagină: o listă nouă la fiecare desenare
  const { asezare, masura } = useBanda([...etape], latime)
  return (
    <>
      {masura}
      <RamaCard titlu="tactul" banda={<BandaEtapei etape={etape} nr={nr} asezare={asezare} oprire={oprire} onNotiune={onNotiune} />}>
        <p className="corp">numerele</p>
      </RamaCard>
    </>
  )
}

async function deseneaza(ce: ReactNode) {
  const g = document.createElement('div')
  document.body.append(g)
  const radacina = createRoot(g)
  const din = (x: ReactNode) => act(async () => radacina.render(<Preferinte>{x}</Preferinte>))
  await din(ce)
  const banda = () => g.querySelector<HTMLElement>('.banda')!
  return {
    g,
    din,
    banda,
    inaltime: () => parseFloat(banda().style.height) + 1,
    // rândurile benzii, cu formulele scrise ca LaTeX
    formule: () => [...banda().querySelectorAll('.banda-rand')].map((r) => [...r.querySelectorAll('.formula-mica')].map(sursa)),
    etichete: () => [...banda().querySelectorAll('.card-notiune')].map(text),
    propozitia: () => text(banda().querySelector('p')),
    buton: () => banda().querySelector<HTMLButtonElement>('button.banda-buton'),
  }
}
const apasa = (el: Element | null) => act(async () => void el!.dispatchEvent(new MouseEvent('click', { bubbles: true })))
const ale = (id: string, limba: 'ro' | 'en' = 'ro') => etapeBanda(algoritm(id)!.fisa!.etape, limba)
const etapa = (x: Partial<EtapaBanda>): EtapaBanda => ({ linii: [1, 2], tex: 'x \\leftarrow y', text: 'o copie', notiuni: [], ...x })

beforeEach(() => {
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  window.history.replaceState(null, '', '/')
  setLimba('ro')
  litera = 1
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(marime)
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  document.body.replaceChildren()
})

// ---------------------------------------------------------------- din fișă

describe.each(BIBLIOTECA.map((a) => a.id))('%s: banda vine din fișă', (id) => {
  it.each([
    [528, 'ro'],
    [608, 'ro'],
    [528, 'en'],
    [608, 'en'],
  ] as const)('la %i px, în %s, fiecare etapă are poziția, formula întreagă, noțiunile și propoziția ei', async (latime, limba) => {
    window.history.replaceState(null, '', `/?limba=${limba}`)
    const { etape } = algoritm(id)!.fisa!
    const lista = ale(id, limba)
    const d = await deseneaza(<Gazda etape={lista} nr={0} latime={latime} />)
    const inalta = d.inaltime()
    for (const [nr, e] of etape.entries()) {
      await d.din(<Gazda etape={lista} nr={nr} oprire={nr + 1} latime={latime} />)
      const [de, la] = e.linii
      const linii = limba === 'ro' ? (de === la ? `linia ${de}` : `liniile ${de}-${la}`) : de === la ? `line ${de}` : `lines ${de}-${la}`
      expect(text(d.banda().querySelector('.banda-pozitie'))).toBe(`${limba === 'ro' ? `etapa ${nr + 1} din` : `stage ${nr + 1} of`} ${etape.length}, ${linii}`)
      // toate bucățile formulei, în ordine, oricum s-ar rupe
      const bucati = e.tex.split(/\\q?quad\b/).map((b) => b.trim())
      const scrise = d.formule().flat()
      expect(scrise).toHaveLength(bucati.length)
      scrise.forEach((f, k) => expect(latimeTex(f)).toBeLessThanOrEqual(latimeTex(bucati[k]) + 0.01))
      // o singură înălțime pe rulare
      expect(d.inaltime()).toBe(inalta)
      if (d.buton()) await apasa(d.buton())
      expect(d.etichete()).toEqual((e.notiuni ?? []).map((n) => text(Object.assign(document.createElement('i'), { textContent: notiune(n)!.titlu[limba] }))))
      // indicii se scriu jos, deci din text pleacă "_" și parantezele lor
      const litere = (s: string) => s.normalize('NFKD').replace(/[_^(){}\s]/g, '')
      expect(litere(d.propozitia())).toBe(litere(e.text[limba]))
    }
  })
})

// ---------------------------------------------------------------- ce se strânge

describe('ce nu încape', () => {
  it('formula stă lângă poziție cât încape și trece pe rândul ei când nu', async () => {
    const d = await deseneaza(<Gazda etape={ale('GPP')} nr={1} latime={528} />)
    expect(d.formule()).toEqual([['A \\leftarrow P_k A']])
    await d.din(<Gazda etape={ale('G')} nr={1} latime={608} />)
    expect(d.formule().map((r) => r.length)).toEqual([0, 2])
    expect(d.formule()[1][1]).toBe('i = k+1 : n')
  })

  it('o formulă mai lată decât rândul se rupe înaintea condițiilor ei, fără virgulă', async () => {
    const d = await deseneaza(<Gazda etape={ale('Gb')} nr={1} latime={528} />)
    const [sus, relatia, conditii] = d.formule()
    expect(sus).toEqual([])
    expect(relatia).toEqual(['A(i,\\; k+1\\!:\\!q_1) \\leftarrow A(i,\\; k+1\\!:\\!q_1) - \\mu_{ik}\\, A(k,\\; k+1\\!:\\!q_1)'])
    expect(conditii).toEqual(['i = k+1 : \\min(k+r,\\, n),\\ q_1 = \\min(k+q,\\, n)'])
    // pe un singur rând, virgula rămâne
    await d.din(<Gazda etape={ale('G')} nr={1} latime={608} />)
    expect(d.formule()[1][0]).toMatch(/,$/)
  })

  it('o bucată care tot nu încape se micșorează cât trebuie, cel mult până la 0.7', async () => {
    const scara = (b: HTMLElement) => Number(b.querySelector<HTMLElement>('.banda-rand.banda-formula')!.style.getPropertyValue('--scara'))
    const d = await deseneaza(<Gazda etape={ale('LU')} nr={1} latime={528} />)
    expect(scara(d.banda())).toBeGreaterThan(0.85)
    expect(scara(d.banda())).toBeLessThan(1)
    await d.din(<Gazda etape={ale('LU')} nr={1} latime={608} />)
    expect(scara(d.banda())).toBe(1)
    await d.din(<Gazda etape={[etapa({ tex: Array.from({ length: 30 }, (_, k) => `x_{${k}}`).join(' + ') })]} nr={0} latime={528} />)
    expect(scara(d.banda())).toBe(0.7)
  })

  it('a doua noțiune devine "+1" doar când nu încap amândouă', async () => {
    const d = await deseneaza(<Gazda etape={ale('G')} nr={1} latime={608} />)
    expect(d.etichete()).toEqual(['Eliminarea gaussiană', '+1'])
    expect(d.banda().querySelector('.banda-plus')!.getAttribute('aria-label')).toBe('+1: Matrice inferior triunghiulară elementară (ITE)')
    await d.din(<Gazda etape={ale('S_G')} nr={0} latime={528} />)
    expect(d.etichete()).toEqual(['Eliminarea gaussiană', 'Pivotul și pivotarea parțială'])
    expect(d.buton()).toBeNull()
  })

  it('o singură noțiune prea lungă rămâne, scurtată de stil, iar "mai mult" o arată întreagă', async () => {
    const d = await deseneaza(<Gazda etape={[etapa({ notiuni: [{ id: 'qr', nume: 'o noțiune cu un nume '.repeat(4) }] })]} nr={0} latime={528} />)
    expect(d.etichete()).toHaveLength(1)
    expect(text(d.buton())).toContain('mai mult')
  })

  it('o propoziție mai lungă decât un rând se oprește înaintea primului ";"', async () => {
    const d = await deseneaza(<Gazda etape={ale('GPP')} nr={1} latime={608} />)
    expect(d.propozitia()).toBe('liniile k și ik se interschimbă de la coloana k încolo')
    // una care încape rămâne întreagă, cu ";" cu tot
    await d.din(<Gazda etape={ale('CHOL')} nr={0} latime={528} />)
    expect(d.propozitia()).toBe('elementul diagonal; algoritmul continuă doar dacă α > 0')
    expect(d.buton()).toBeNull()
  })

  it('";" dintre liniile unei matrice nu taie propoziția', async () => {
    const lunga = 'pentru matricea [2 1; 5 7] prima parte a propoziției merge până aici; restul se citește doar după ce banda este desfăcută'
    const d = await deseneaza(<Gazda etape={[etapa({ text: lunga })]} nr={0} latime={528} />)
    expect(d.propozitia()).toBe('pentru matricea [2 1; 5 7] prima parte a propoziției merge până aici')
  })

  it('o propoziție lungă fără ";" rămâne întreagă, pe câte rânduri îi trebuie, iar banda crește', async () => {
    const lunga = 'o propoziție fără niciun loc în care să poată fi tăiată, '.repeat(3)
    const d = await deseneaza(<Gazda etape={[etapa({ text: lunga })]} nr={0} latime={528} />)
    expect(d.propozitia()).toBe(lunga)
    expect(d.buton()).toBeNull()
    expect(d.inaltime()).toBe(58 + 20 * 2)
  })

  it('o etapă fără formulă are doar poziția și propoziția', async () => {
    const d = await deseneaza(<Gazda etape={[etapa({ tex: '' })]} nr={0} latime={528} />)
    expect(d.formule()).toEqual([[]])
    expect(d.banda().querySelector('.banda-formula')).toBeNull()
    expect(d.inaltime()).toBe(58)
    // și când noțiunile nu lasă loc lângă poziție
    await d.din(<Gazda etape={[etapa({ tex: '', notiuni: [{ id: 'a', nume: 'un nume lung de noțiune' }, { id: 'b', nume: 'încă un nume lung de noțiune' }] })]} nr={0} latime={428} />)
    expect(d.etichete().at(-1)).toBe('+1')
    expect(d.inaltime()).toBe(58)
  })
})

describe('"mai mult"', () => {
  const G2 = <Gazda etape={ale('G')} nr={1} latime={608} />

  it('arată propoziția întreagă și toate noțiunile, iar locul benzii în card rămâne același', async () => {
    const d = await deseneaza(G2)
    const inainte = d.inaltime()
    expect(d.buton()!.getAttribute('aria-expanded')).toBe('false')
    await apasa(d.buton())
    expect(d.buton()!.getAttribute('aria-expanded')).toBe('true')
    expect(text(d.buton())).toContain('mai puțin')
    expect(d.etichete()).toEqual(['Eliminarea gaussiană', 'Matrice inferior triunghiulară elementară (ITE)'])
    expect(d.propozitia()).toBe('din orice linie de sub pivot se scade linia pivotului înmulțită cu multiplicatorul ei; în forma matriceală, A ← Mk A')
    expect(d.banda().querySelector('.banda-strat')!.classList.contains('desfacuta')).toBe(true)
    expect(d.inaltime()).toBe(inainte)
    await apasa(d.buton())
    expect(d.etichete()).toEqual(['Eliminarea gaussiană', '+1'])
  })

  it('pentru un cititor de ecran, butonul spune despre ce este mai mult, iar "+1", că desface ceva', async () => {
    const nume = (d: Awaited<ReturnType<typeof deseneaza>>) => [d.buton()!.getAttribute('aria-label'), d.buton()!.getAttribute('aria-expanded')]
    const d = await deseneaza(G2)
    const plus = d.banda().querySelector('.banda-plus')!
    expect([plus.getAttribute('aria-label'), plus.getAttribute('aria-expanded')]).toEqual(['+1: Matrice inferior triunghiulară elementară (ITE)', 'false'])
    expect(nume(d)).toEqual(['mai mult despre etapa 2', 'false'])
    await apasa(d.buton())
    expect(nume(d)).toEqual(['mai puțin despre etapa 2', 'true'])
    window.history.replaceState(null, '', '/?limba=en')
    expect(nume(await deseneaza(<Gazda etape={ale('G', 'en')} nr={1} latime={608} />))).toEqual(['more about stage 2', 'false'])
  })

  it('"+1" face același lucru și lasă tastatura pe buton, deci Esc strânge banda la loc', async () => {
    const d = await deseneaza(G2)
    await apasa(d.banda().querySelector('.banda-plus'))
    expect(d.buton()!.getAttribute('aria-expanded')).toBe('true')
    expect(document.activeElement).toBe(d.buton())
  })

  it('Esc pe noțiunea care dispare trece tastatura pe buton', async () => {
    const d = await deseneaza(G2)
    await apasa(d.buton())
    const aDoua = d.banda().querySelectorAll<HTMLButtonElement>('button.card-notiune')[1]
    aDoua.focus()
    await act(async () => void aDoua.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })))
    expect(aDoua.isConnected).toBe(false)
    expect(document.activeElement).toBe(d.buton())
  })

  it('se strânge cu Esc, fără ca tasta să ajungă și la pagină', async () => {
    const d = await deseneaza(G2)
    const pagina = vi.fn()
    window.addEventListener('keydown', pagina)
    const esc = () => act(async () => void d.buton()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })))
    await apasa(d.buton())
    await esc()
    expect(d.buton()!.getAttribute('aria-expanded')).toBe('false')
    expect(pagina).not.toHaveBeenCalled()
    await esc()
    expect(pagina).toHaveBeenCalledOnce()
    window.removeEventListener('keydown', pagina)
  })

  it('se strânge la altă oprire și la alt algoritm, și rămâne strânsă la întoarcere', async () => {
    const d = await deseneaza(G2)
    const deschisa = () => d.buton()!.getAttribute('aria-expanded')
    await apasa(d.buton())
    await d.din(<Gazda etape={ale('G')} nr={1} oprire={3} latime={608} />)
    expect(deschisa()).toBe('false')
    await d.din(G2)
    expect(deschisa()).toBe('false')
    await apasa(d.buton())
    await d.din(<Gazda etape={ale('Gb')} nr={1} latime={608} />)
    expect(deschisa()).toBe('false')
    // etapa 2 a lui S_GPP are textul celei a lui GPP
    await d.din(<Gazda etape={ale('GPP')} nr={1} latime={608} />)
    await apasa(d.buton())
    await d.din(<Gazda etape={ale('S_GPP')} nr={1} latime={608} />)
    expect(ale('S_GPP')[1].text).toBe(ale('GPP')[1].text)
    expect(deschisa()).toBe('false')
    // la alt exemplu, oprirea cu același număr poate fi în altă etapă
    await d.din(<Gazda etape={ale('JACOBI')} nr={1} latime={528} />)
    await apasa(d.buton())
    expect(deschisa()).toBe('true')
    await d.din(<Gazda etape={ale('JACOBI')} nr={2} latime={528} />)
    expect(deschisa()).toBe('false')
  })

  it('o noțiune se deschide cu id-ul ei', async () => {
    const onNotiune = vi.fn()
    const d = await deseneaza(<Gazda etape={ale('G')} nr={1} latime={608} onNotiune={onNotiune} />)
    await apasa(d.buton())
    await apasa(d.banda().querySelectorAll('.card-notiune')[1])
    expect(onNotiune.mock.calls).toEqual([[algoritm('G')!.fisa!.etape[1].notiuni![1]]])
  })
})

// ---------------------------------------------------------------- mărimile

// lățimile și înălțimile măsurate în browser pe trei etape desenate; capetele: "+1" 37.7, "mai mult" 59.4
const CAPETE = { plus: 37.7, buton: 59.4 }
const MASURATE: [string, Masuri, number][] = [
  ['GPP, etapa 2', { pozitie: 148.5, formula: [{ latime: 70, inaltime: 21.7 }], etichete: [], intreaga: 60, prima: 20 }, 58],
  ['G, etapa 2', { pozitie: 148.5, formula: [{ latime: 368.8, inaltime: 21.7 }, { latime: 90.7, inaltime: 21.7 }], etichete: [140.5, 278.4], intreaga: 40, prima: 20 }, 82],
  ['Gb, etapa 2', { pozitie: 148.5, formula: [{ latime: 386.5, inaltime: 21.7 }, { latime: 322.7, inaltime: 21.7 }], etichete: [140.5], intreaga: 60, prima: 20 }, 106],
]

describe('înălțimea benzii', () => {
  it('"mai mult" se apasă pe toată înălțimea rândului lui, fără să-l înalțe', () => {
    const css = readFileSync(join(__dirname, '../src/componente/BandaEtapei.css'), 'utf8')
    const inalt = (clasa: string) => Number(new RegExp(`^\\.${clasa} \\{[^}]*min-height: ([\\d.]+)rem`, 'm').exec(css)?.[1])
    expect([inalt('banda-rand'), inalt('banda-buton')]).toEqual([1.5, 1.5])
  })

  it.each(MASURATE)('%s: cea desenată, la amândouă lățimile', (_, m, inaltime) => {
    for (const latime of [528, 608]) expect(aseazaEtapa(m, { ...CAPETE, loc: latime - 34 }).inaltime).toBe(inaltime)
  })

  it('o formulă înaltă își ia înălțimea ei', () => {
    const [, m] = MASURATE[0]
    expect(aseazaEtapa({ ...m, formula: [{ latime: 165.8, inaltime: 71 }] }, { ...CAPETE, loc: 494 }).inaltime).toBe(58 + 71 - 24)
  })

  it('este una pe toată rularea, a etapei celei mai înalte', async () => {
    const d = await deseneaza(<Gazda etape={ale('ROTG')} nr={0} latime={608} />)
    const toate = [d.inaltime()]
    for (let nr = 1; nr < 6; nr++) {
      await d.din(<Gazda etape={ale('ROTG')} nr={nr} latime={608} />)
      toate.push(d.inaltime())
    }
    // etapa 5 are o formulă cu trei cazuri
    expect(new Set(toate)).toEqual(new Set([58 + 71 - 24]))
  })

  it('se socotește din nou când se schimbă mărimea literei sau se încarcă fonturile', async () => {
    let schimbata = () => {}
    vi.stubGlobal('ResizeObserver', class { constructor(f: () => void) { schimbata = f } observe() {} disconnect() {} })
    const d = await deseneaza(<Gazda etape={ale('GPP')} nr={3} latime={528} />)
    expect(d.formule()).toHaveLength(1)
    litera = 1.4
    await act(async () => schimbata())
    expect(d.formule()).toHaveLength(2)
  })
})

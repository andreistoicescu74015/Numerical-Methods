// @vitest-environment jsdom
// Pagina care strânge greșelile surselor, pe toate greșelile de azi, în amândouă limbile: ce arată, stările ei și
// drumul la un algoritm sau la o noțiune și înapoi.
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { PaginaGreseli, randuriCuprins, type PropsPaginaGreseli } from '../src/componente/PaginaGreseli'
import { formateaza } from '../src/i18n'
import { notiune } from '../src/notiuni'
import { Preferinte } from '../src/preferinte'
import { TEXTE_GRESELI } from '../src/texte/greseli'
import { despreEvaluare, greseli, type GresealaAratata } from '../src/toate-greselile'
import { cumSeVede } from './scris'
import { TIPARE, greseliSursa } from './tipare'

type Limba = 'ro' | 'en'
const LIMBI = ['ro', 'en'] as const
const SURSE = greseli()
const TOATE = SURSE.flatMap((s) => s.greseli)
const t = (l: Limba, cheie: keyof typeof TEXTE_GRESELI, ...args: (string | number)[]) => formateaza(l, TEXTE_GRESELI[cheie][l], ...args)
// textul unei părți, fără semnul care ține ghilimelele lipite de citat
const citit = (e: Element) => e.textContent!.replaceAll('\u2060', '')
const numele = (la: NonNullable<GresealaAratata['la']>, l: Limba) => (la.fel === 'algoritm' ? t(l, 'algoritmul', la.id) : t(l, 'notiunea', cumSeVede(notiune(la.id)!.titlu[l])))

// jsdom nu așază nimic. Aici introducerea are 100 px, numele unei surse 40, o intrare `inalt`, iar fereastra listei `fereastra`.
let inalt = 90
let fereastra = 600
beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, 'offsetHeight', { configurable: true, get: () => inalt })
  Object.defineProperty(HTMLElement.prototype, 'clientHeight', { configurable: true, get: () => fereastra })
  Object.defineProperty(HTMLElement.prototype, 'offsetTop', {
    configurable: true,
    get(this: HTMLElement) {
      let sus = 100
      for (const e of this.closest('.greseli-lista')?.querySelectorAll('section, li') ?? []) {
        if (e === this) return sus
        sus += e.matches('li') ? inalt : 40
      }
      return 0
    },
  })
})

let montata: Root | null = null
const demonteaza = () => act(async () => montata?.unmount())
async function monteaza(limba: Limba, props: Partial<PropsPaginaGreseli> = {}) {
  window.history.replaceState(null, '', `/?limba=${limba}`)
  const gazda = document.body.appendChild(document.createElement('div'))
  await act(async () => {
    montata = createRoot(gazda)
    montata.render(
      <Preferinte>
        <PaginaGreseli surse={SURSE} inapoi={{ nume: 'GPP, tactul 4', mergi: () => {} }} onLa={() => {}} {...props} />
      </Preferinte>,
    )
  })
  const lista = gazda.querySelector<HTMLElement>('.greseli-lista')!
  return {
    lista,
    intrarea: (id: string) => lista.querySelector<HTMLElement>(`#greseala-${id}`)!,
    grupa: (id: string) => lista.querySelector<HTMLElement>(`#greseli-${id}`)!,
    sus: () => gazda.querySelector('.greseli-sus p')!.textContent,
    inapoi: gazda.querySelector<HTMLButtonElement>('.greseli-sus button')!,
    cuprins: () => [...gazda.querySelectorAll<HTMLButtonElement>('nav button')],
    // rândul marcat în cuprins: numele, apoi câte intrări are
    marcat: () => [...gazda.querySelectorAll('nav [aria-current]')].map((b) => [...b.children].map((x) => x.textContent)),
    deruleaza: (la: number) =>
      act(async () => {
        lista.scrollTop = la
        lista.dispatchEvent(new Event('scroll'))
      }),
    // o tastă apăsată pe ce are focusul; ce face browserul cu ea se vede din `prevenita`
    tasta: async (key: string, shiftKey = false) => {
      const e = new KeyboardEvent('keydown', { key, shiftKey, bubbles: true, cancelable: true })
      await act(async () => document.activeElement!.dispatchEvent(e))
      return { prevenita: e.defaultPrevented }
    },
    // un clic în cuprins, din tastatură sau cu mausul; browserul anunță singur derularea, aici o anunță testul
    apasa: (b: HTMLElement, cuMausul = false) =>
      act(async () => {
        b.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: cuMausul ? 1 : 0 }))
        lista.dispatchEvent(new Event('scroll'))
      }),
  }
}

beforeEach(() => {
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  inalt = 90
  fereastra = 600
})
afterEach(async () => {
  await demonteaza()
  document.body.innerHTML = ''
})

describe('ce arată pagina, pe toate greșelile', () => {
  it.each(LIMBI)('fiecare apare o dată, în grupa sursei ei, cu locul la care se vede (%s)', async (l) => {
    const { lista } = await monteaza(l)
    expect(lista.querySelectorAll('li').length).toBe(TOATE.length)
    expect([...lista.querySelectorAll('section')].map((s) => s.querySelector('h3')!.textContent)).toEqual(SURSE.map((s) => s.titlu[l]))
    for (const s of SURSE) {
      const aratate = [...lista.querySelectorAll(`#greseli-${s.sursa} li`)].map((li) => [...li.children].map(citit))
      expect(aratate, s.titlu.ro).toEqual(
        s.greseli.map((g) => [
          t(l, g.scrie.ro.includes('"') ? 'scrie' : 'lipseste'),
          cumSeVede(g.scrie[l]),
          cumSeVede(g.loc[l]),
          t(l, 'corect'),
          cumSeVede(g.corect[l]),
          g.la ? `${t(l, 'seVede')} ${numele(g.la, l)}\u00a0›` : t(l, 'doarAici'),
        ]),
      )
    }
  })

  it.each(LIMBI)('citatul sursei este îngroșat, cu ghilimelele lui; o intrare fără citat spune ce lipsește (%s)', async (l) => {
    const { lista } = await monteaza(l)
    const ingrosate = [...lista.querySelectorAll('li')].map((li) => [...li.children[1].querySelectorAll('strong')].map(citit))
    expect(ingrosate).toEqual(TOATE.map((g) => [...g.scrie[l].matchAll(/"[^"]+"/g)].map((m) => cumSeVede(m[0]))))
    const fara = TOATE.filter((_, k) => !ingrosate[k].length)
    expect(fara.length).toBeGreaterThan(0)
    for (const g of fara) expect(g.scrie[l]).toMatch(l === 'ro' ? /(?<!\p{L})lipse(?:ște|sc)(?!\p{L})/u : /(?:is|are) missing/)
  })

  it.each(LIMBI)('numerele se socotesc: rândul de sus, capul fiecărei grupe, cuprinsul (%s)', async (l) => {
    const p = await monteaza(l)
    expect(p.sus()).toBe(t(l, 'toate', TOATE.length, SURSE.length))
    expect([...p.lista.querySelectorAll('.cap span')].map((x) => x.textContent)).toEqual(SURSE.map((s) => t(l, 'cate', s.greseli.length)))
    for (const s of SURSE) {
      await p.apasa(p.cuprins().find((b) => b.firstChild!.textContent === s.titlu[l])!)
      expect(p.sus()).toBe(t(l, 'aici', s.titlu[l], 1, s.greseli.length))
      // toate sursele, iar sub cea deschisă fiecare algoritm și fiecare noțiune o dată, cu intrările lui
      const ale = [...new Set(s.greseli.map((g) => (!g.la ? t(l, 'nicaieri') : g.la.fel === 'algoritm' ? g.la.id : cumSeVede(notiune(g.la.id)!.titlu[l]))))]
      const cate = ale.map((nume) => s.greseli.filter((g) => (!g.la ? t(l, 'nicaieri') : g.la.fel === 'algoritm' ? g.la.id : cumSeVede(notiune(g.la.id)!.titlu[l])) === nume).length)
      expect(p.cuprins().map((b) => [...b.children].map((x) => x.textContent))).toEqual(SURSE.flatMap((x) => [[x.titlu[l], String(x.greseli.length)], ...(x === s ? ale.map((nume, k) => [nume, String(cate[k])]) : [])]))
    }
  })

  it('sub numele cărții scrie că unele greșeli ale ei stau la alte surse, ceea ce spun chiar textele lor', async () => {
    const { lista } = await monteaza('ro')
    expect([...lista.querySelectorAll('.nota')].map((x) => [x.closest('section')!.id, x.textContent])).toEqual([['greseli-carte', TEXTE_GRESELI.carteaSiAltundeva.ro]])
    expect(SURSE.filter((s) => s.sursa !== 'carte').flatMap((s) => s.greseli.filter((g) => /la fel scrie cartea cursului/i.test(g.scrie.ro))).length).toBeGreaterThan(0)
  })

  it('niciun text nu vorbește despre evaluare, nu numește o pagină sau un slide', async () => {
    for (const l of LIMBI) {
      const { lista } = await monteaza(l)
      for (const e of document.querySelectorAll('.greseli-sus > *, nav button, h2, h3, .introducere, .nota, .cap span, li > *')) {
        // "nota 11 din capitolul 4" este o notă a cărții
        const text = lista.querySelector('#greseli-carte')!.contains(e) && l === 'ro' ? citit(e).replace(/(?<!\p{L})nota(?!\p{L})/giu, '') : citit(e)
        expect(despreEvaluare(text), text).toBe(false)
        expect(greseliSursa(text, l), text).toEqual([])
      }
      await demonteaza()
    }
    for (const x of Object.values(TEXTE_GRESELI)) for (const l of LIMBI) expect([despreEvaluare(x[l]), greseliSursa(x[l], l), TIPARE.stil.test(x[l])], x[l]).toEqual([false, [], false])
  })
})

describe('stările paginii', () => {
  it('la deschidere: câte greșeli sunt, prima sursă marcată și deschisă în cuprins, tastele pornesc din listă', async () => {
    const p = await monteaza('ro')
    // "de" se pune doar când ultimele două cifre fac cel puțin 20 sau sunt 00: 308 greșeli, 320 de greșeli
    const de = TOATE.length % 100 >= 20 || (TOATE.length >= 100 && TOATE.length % 100 === 0) ? ' de' : ''
    expect(p.sus()).toBe(`${TOATE.length}${de} greșeli din ${SURSE.length} surse`)
    expect(p.marcat()).toEqual([[SURSE[0].titlu.ro, String(SURSE[0].greseli.length)]])
    expect(p.lista.contains(document.activeElement)).toBe(true)
    // introducerea încă se vede
    await p.deruleaza(p.grupa(SURSE[0].sursa).offsetTop - 5)
    expect(p.marcat()).toEqual([[SURSE[0].titlu.ro, String(SURSE[0].greseli.length)]])
  })

  it('în listă: numărul primei intrări care se vede întreagă și algoritmul sau noțiunea ei, marcată în cuprins', async () => {
    const p = await monteaza('ro')
    const III = SURSE.find((s) => s.sursa === 'III')!
    await p.apasa(p.cuprins().find((b) => b.textContent === `Cursul III${III.greseli.length}`)!)
    expect(p.lista.scrollTop).toBe(p.grupa('III').offsetTop)
    expect([p.sus(), p.marcat()]).toEqual([`Cursul III, greșeala 1 din ${III.greseli.length}`, [['GPP', '1']]])

    // un rând al unui algoritm duce la prima lui intrare; cel dintâi, la numele sursei, de deasupra ei
    await p.apasa(p.cuprins().find((b) => b.textContent === 'GPP1')!)
    expect(p.lista.scrollTop).toBe(p.grupa('III').offsetTop)
    const gs = randuriCuprins(III.greseli).find((r) => r.la?.id === 'GS')!
    await p.apasa(p.cuprins().find((b) => b.textContent === `GS${gs.cate}`)!)
    expect(p.lista.scrollTop).toBe(p.intrarea(`III-${gs.prima + 1}`).offsetTop)
    expect([p.sus(), p.marcat()]).toEqual([`Cursul III, greșeala ${gs.prima + 1} din ${III.greseli.length}`, [['GS', String(gs.cate)]]])

    // o intrare tăiată de marginea de sus nu este cea la care se citește
    await p.deruleaza(p.lista.scrollTop + 10)
    expect([p.sus(), p.marcat()]).toEqual([`Cursul III, greșeala ${gs.prima + 2} din ${III.greseli.length}`, [['GS', String(gs.cate)]]])
    // nici un rest de pixel, la o scară a ecranului, nu o taie
    await p.deruleaza(p.intrarea(`III-${gs.prima + 1}`).offsetTop + 0.4)
    expect(p.sus()).toBe(`Cursul III, greșeala ${gs.prima + 1} din ${III.greseli.length}`)
  })

  it('cuprinsul care nu încape aduce la vedere doar rândul marcat, nu toată grupa lui', async () => {
    const aduse: [Element, unknown][] = []
    HTMLElement.prototype.scrollIntoView = function (cum) {
      aduse.push([this, cum])
    }
    try {
      const p = await monteaza('ro')
      await p.deruleaza(p.intrarea('carte-79').offsetTop)
      expect(aduse.at(-1)).toEqual([document.querySelector('nav li [aria-current]'), { block: 'nearest' }])
      expect(aduse.every(([e]) => e.matches('button'))).toBe(true)
    } finally {
      Reflect.deleteProperty(HTMLElement.prototype, 'scrollIntoView')
    }
  })

  it('la întoarcerea de la un algoritm sau de la o noțiune, lista este unde era, iar intrarea are chenar', async () => {
    for (const fel of ['algoritm', 'notiune'] as const) {
      const s = SURSE.find((x) => x.sursa === 'III')!
      const nr = s.greseli.findIndex((g) => g.la?.fel === fel) + 1
      const { la } = s.greseli[nr - 1]
      const onLa = vi.fn<PropsPaginaGreseli['onLa']>()
      const p = await monteaza('ro', { onLa })
      const derulat = p.intrarea(`III-${nr}`).offsetTop - 130
      await p.deruleaza(derulat)
      const [marcat, sus] = [p.marcat(), p.sus()]
      await act(async () => p.intrarea(`III-${nr}`).querySelector('button')!.click())
      expect(onLa.mock.calls).toEqual([[la, { sursa: 'III', nr, sus: 130 }]])
      await demonteaza()

      const q = await monteaza('ro', { intors: onLa.mock.calls[0][1] })
      expect(q.lista.scrollTop).toBe(derulat)
      expect(q.marcat()).toEqual(marcat)
      expect(q.sus()).toBe(`${sus} · te-ai întors de la ${numele(la!, 'ro')}`)
      expect([...q.lista.querySelectorAll('.chenar')]).toEqual([q.intrarea(`III-${nr}`)])
      expect(document.activeElement).toBe(q.intrarea(`III-${nr}`))
      await demonteaza()
    }
  })

  it('spune de unde s-a întors cititorul doar cât se vede intrarea', async () => {
    const p = await monteaza('ro', { intors: { sursa: 'III', nr: 3, sus: 100 } })
    const spune = () => p.sus()!.includes('te-ai întors de la')
    const sus = p.intrarea('III-3').offsetTop
    expect(spune()).toBe(true)
    for (const [derulat, seVede] of [
      [sus + inalt - 5, true],
      [sus + inalt + 5, false],
      [sus - fereastra + 5, true],
      [sus - fereastra - 5, false],
    ] as const) {
      await p.deruleaza(derulat)
      expect(spune(), String(derulat - sus)).toBe(seVede)
    }
  })

  it('o intrare mai înaltă decât fereastra este cea citită cât timp o umple', async () => {
    fereastra = 60
    const p = await monteaza('ro')
    await p.deruleaza(p.intrarea('III-3').offsetTop + 20)
    expect(p.sus()).toMatch(/^Cursul III, greșeala 3 din /)
    // de aici începe următoarea
    await p.deruleaza(p.intrarea('III-3').offsetTop + 40)
    expect(p.sus()).toMatch(/^Cursul III, greșeala 4 din /)
  })

  it('când textele ocupă alte rânduri, în altă limbă sau în altă fereastră, locul din listă rămâne', async () => {
    let schimbata = () => {}
    vi.stubGlobal('ResizeObserver', class { constructor(f: () => void) { schimbata = f } observe() {} disconnect() {} })
    try {
      const p = await monteaza('ro')
      await p.deruleaza(p.intrarea('carte-20').offsetTop - 30)
      const sus = p.sus()
      inalt = 120
      await act(async () => schimbata())
      expect([p.lista.scrollTop, p.sus()]).toEqual([p.intrarea('carte-20').offsetTop - 30, sus])
      // la început nu este nimic de ținut
      await p.deruleaza(0)
      inalt = 90
      await act(async () => schimbata())
      expect(p.lista.scrollTop).toBe(0)
    } finally {
      vi.unstubAllGlobals()
    }
  })
})

describe('tastatura', () => {
  it('un rând al cuprinsului dă focusul intrării lui, iar o sursă numelui ei: de acolo derulează tastele', async () => {
    const p = await monteaza('ro')
    const rand = (inceput: string) => p.cuprins().find((b) => b.textContent!.startsWith(inceput))!
    await p.apasa(rand('Cartea cursului'))
    expect(document.activeElement).toBe(p.grupa('carte').querySelector('h3'))
    const r = randuriCuprins(SURSE.find((s) => s.sursa === 'carte')!.greseli).find((x) => x.la?.fel === 'notiune')!
    await p.apasa(rand(cumSeVede(notiune(r.la!.id)!.titlu.ro)))
    expect(document.activeElement).toBe(p.intrarea(`carte-${r.prima + 1}`))
  })

  it('este cel mult un chenar: la intrarea de la întoarcere, apoi la cea deschisă din cuprins cu tastatura, nu cu mausul', async () => {
    const p = await monteaza('ro', { intors: { sursa: 'III', nr: 1, sus: 100 } })
    const cuChenar = () => [...document.querySelectorAll('.chenar')]
    const rand = (inceput: string) => p.cuprins().find((b) => b.textContent!.startsWith(inceput))!
    const lu = `III-${randuriCuprins(SURSE.find((s) => s.sursa === 'III')!.greseli).find((r) => r.la?.id === 'LU')!.prima + 1}`
    expect(cuChenar()).toEqual([p.intrarea('III-1')])
    expect(p.sus()).toContain('te-ai întors de la')
    // altă intrare deschisă, cu cea dintâi încă la vedere: chenarul trece la ea, iar rândul de sus nu mai vorbește de întoarcere
    await p.apasa(rand('LU'))
    expect(cuChenar()).toEqual([p.intrarea(lu)])
    await p.deruleaza(p.intrarea('III-1').offsetTop)
    expect(p.sus()).not.toContain('te-ai întors de la')
    await p.apasa(rand('Cursul III'))
    expect(cuChenar()).toEqual([p.grupa('III').querySelector('h3')])
    await p.apasa(rand('LU'), true)
    expect(document.activeElement).toBe(p.intrarea(lu))
    expect(cuChenar()).toEqual([])
  })

  it('Tab pleacă de la intrarea la care se citește, de oriunde a rămas focusul', async () => {
    const p = await monteaza('ro')
    const legatura = (id: string) => p.intrarea(id).querySelector('button')!
    // de la titlu, după o derulare
    await p.deruleaza(p.intrarea('III-10').offsetTop)
    expect(await p.tasta('Tab')).toEqual({ prevenita: false })
    expect(document.activeElement).toBe(p.intrarea('III-10'))
    // de la o legătură care se vede, la vecina ei, cum face browserul
    act(() => legatura('III-11').focus())
    await p.tasta('Tab')
    expect(document.activeElement).toBe(legatura('III-11'))
    // de la una care nu se mai vede
    await p.deruleaza(p.intrarea('carte-30').offsetTop)
    await p.tasta('Tab')
    expect(document.activeElement).toBe(p.intrarea('carte-30'))
    // din cuprins: de pe ultimul rând se intră în listă, de pe celelalte se merge mai departe prin cuprins
    act(() => p.cuprins()[0].focus())
    await p.tasta('Tab')
    expect(document.activeElement).toBe(p.cuprins()[0])
    act(() => p.cuprins().at(-1)!.focus())
    await p.tasta('Tab')
    expect(document.activeElement).toBe(p.intrarea('carte-30'))
    // la început, de la titlu
    await p.deruleaza(0)
    await p.tasta('Tab')
    expect(document.activeElement).toBe(p.lista.querySelector('h2'))
  })

  it('după o întoarcere, Tab pleacă de la intrarea cu chenar, oriunde ar sta ea în fereastră', async () => {
    for (const sus of [0, 300, 500]) {
      const p = await monteaza('ro', { intors: { sursa: 'carte', nr: 55, sus } })
      expect(await p.tasta('Tab')).toEqual({ prevenita: false })
      expect(document.activeElement, String(sus)).toBe(p.intrarea('carte-55'))
      // derulată afară, nu mai este locul de plecare
      await p.deruleaza(p.intrarea('carte-70').offsetTop)
      await p.tasta('Tab')
      expect(document.activeElement).toBe(p.intrarea('carte-70'))
      await demonteaza()
    }
  })

  it('Shift+Tab de pe o intrare sau de pe un titlu duce la rândul marcat în cuprins, iar de pe o legătură, la cea dinainte', async () => {
    const p = await monteaza('ro')
    await p.apasa(p.cuprins().find((b) => b.textContent!.startsWith('Seminarul'))!)
    expect(await p.tasta('Tab', true)).toEqual({ prevenita: true })
    expect(document.activeElement).toBe(document.querySelector('nav [aria-current]'))
    act(() => p.intrarea('seminar-1').querySelector('button')!.focus())
    expect(await p.tasta('Tab', true)).toEqual({ prevenita: false })
    expect(document.activeElement).toBe(p.intrarea('seminar-1').querySelector('button'))
  })
})

describe('drumurile din pagină', () => {
  it('butonul de sus duce înapoi și spune unde', async () => {
    const mergi = vi.fn()
    const p = await monteaza('en', { inapoi: { nume: 'the catalogue', mergi } })
    expect(p.inapoi.textContent).toBe('back to the catalogue ×')
    await act(async () => p.inapoi.click())
    expect(mergi).toHaveBeenCalledOnce()
  })

  it.each(LIMBI)('numai o intrare fără loc în aplicație nu are legătură, iar locul ei spune de ce (%s)', async (l) => {
    const { lista } = await monteaza(l)
    const intrari = [...lista.querySelectorAll('li')]
    expect(intrari.map((li) => li.querySelector('button') !== null)).toEqual(TOATE.map((g) => g.la !== null))
    const spuse = new Set(intrari.filter((li) => !li.querySelector('button')).map((li) => li.lastElementChild!.textContent))
    expect([...spuse]).toEqual([{ ro: 'nu apare în altă parte a aplicației', en: 'appears nowhere else in the app' }[l]])
  })
})

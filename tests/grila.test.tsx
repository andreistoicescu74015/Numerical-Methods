// @vitest-environment jsdom
// Grila cu straturi, cu numele indicilor pe margini și cu altă scriere a numerelor, în ambele limbi. Fără
// proprietățile noi, HTML-ul ei este cel de dinaintea lor.
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { BIBLIOTECA, algoritm, type Algoritm } from '../src/biblioteca'
import { fmtCelula, Grila } from '../src/componente/Grila'
import { scrieFractie } from '../src/fractie'
import { latimiColoane, latimiTablou, marginiOpriri } from '../src/margini'
import { stareLa, urma, type Celula } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { matriceDin, type Tablou } from '../src/motor/valori'
import { opriri, pasMare, stareInitiala } from '../src/niveluri'
import { PALETA } from '../src/paleta'
import { Preferinte } from '../src/preferinte'
import { PALETA_MARIMI, stratExemplu, stratMarimi, type Lentila, type Strat } from '../src/straturi'
import { film, stratStructura } from '../src/structura'

type Prop = Parameters<typeof Grila>[0]
const DE_BAZA = { nume: 'A', celule: [], pasIdx: 0, intrebare: false, durata: 0, animat: false }

const html = (p: Partial<Prop> & { tablou: Tablou }) =>
  renderToStaticMarkup(
    <Preferinte>
      <Grila {...DE_BAZA} {...p} />
    </Preferinte>,
  )
function grila(p: Partial<Prop> & { tablou: Tablou }): HTMLElement {
  const g = document.createElement('div')
  g.innerHTML = html(p)
  return g
}
const celula = (g: HTMLElement, i: number, j: number) => g.querySelectorAll('.rand')[i].querySelectorAll<HTMLElement>('.celula')[j - 1]
const nume = (g: HTMLElement) => [...g.querySelectorAll<HTMLElement>('.margine')].map((m) => `${m.classList[1]} ${m.dataset.nume}${m.classList.contains('acolada') ? ` ${m.style.gridRow || m.style.gridColumn}` : ''}`)

function ruleaza(id: string) {
  const a = algoritm(id)!
  const program = parseaza(a.sursa)
  const intrari = Object.fromEntries((a as Algoritm).intrari.map((i) => [i.nume, i.exemplu]))
  const rez = urma(program, intrari)
  return { program, intrari, rez, o: opriri(program, rez, a.etape) }
}

const A = matriceDin([[1 / 3, 2], [0, -1e-15]])
const CITITE: Celula[] = [{ nume: 'A', i: 1, j: 1, rol: 'citit' }, { nume: 'A', i: 1, j: 2, rol: 'scris' }]

beforeEach(() => {
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  localStorage.setItem('mn.tema', 'luminos')
  window.history.replaceState(null, '', '/')
})

describe('grila fără proprietățile noi', () => {
  it('are HTML-ul de dinaintea lor', () => {
    expect(html({ tablou: matriceDin([[1.5, 2]]), celule: [{ nume: 'A', i: 1, j: 1, rol: 'citit' }], mult: new Set(['1:1', '1:2']), latimi: [3, 1], ecuatie: 1 })).toBe(
      '<figure class="grila"><figcaption>A <span>1 × 2</span></figcaption>' +
        '<div class="celule" role="table" aria-label="A, 1 × 2" style="grid-template-columns:var(--indice) max(var(--cel-min), 3ch + 1.1rem) max(var(--cel-min), 1ch + 1.1rem)">' +
        '<div class="rand" role="row"><div class="indice" role="presentation"></div><div class="indice" role="columnheader">1</div><div class="indice" role="columnheader">2</div></div>' +
        '<div class="rand ec" role="row"><div class="indice ec" role="rowheader">1</div>' +
        '<div class="celula rol-citit static" role="cell" aria-label="A(1,1) = 1.5, se citește acum" title="A(1,1) = 1.5" style="background-color:#9cbeff">1.5</div>' +
        '<div class="celula rol-mult static" role="cell" aria-label="A(1,2) = 2, multiplicator sau vector Householder" title="A(1,2) = 2" style="background-color:#ecd9ff">2</div></div></div></figure>',
    )
  })
})

describe('numele indicilor pe margini', () => {
  const { program, rez, o } = ruleaza('GPP')
  const margini = marginiOpriri(program, rez, o, 'tact')
  const A3 = stareLa(rez, o.tact[4].pana).A
  const g = () => grila({ tablou: A3, margini: margini[4].get('A') })

  it('la GPP, tactul 4: k, acolada lui i și i_k în afara ei, la stânga; k și acolada lui j, deasupra', () => {
    expect(nume(g())).toEqual(['linii k', 'linii i 3 / 5', 'linii i_k', 'coloane k', 'coloane j 3 / 5'])
    const pozitia = (n: string) => g().querySelector<HTMLElement>(`.margine.linii[data-nume="${n}"]`)!.style
    // i_k pornește de la marginea grilei, iar k și i de după el
    expect([pozitia('i_k').left, pozitia('i_k').gridRow]).toEqual(['0rem', '4 / 5'])
    expect(parseFloat(pozitia('i').left)).toBe(parseFloat(pozitia('i_k').width))
    expect(pozitia('k').left).toBe(pozitia('i').left)
  })

  it('stau în atribut, în afara cititorului de ecran, și în eticheta numărului; textul rămâne numai numărul', () => {
    const x = g()
    const antete = [...x.querySelectorAll<HTMLElement>('[role="rowheader"], [role="columnheader"]')]
    expect(antete.map((e) => e.textContent)).toEqual(['1', '2', '3', '1', '2', '3'])
    expect(antete.map((e) => e.getAttribute('aria-label'))).toEqual(['1: k', '2: j', '3: j', '1: k', '2: i', '3: i, i_k'])
    for (const m of x.querySelectorAll('.margine')) expect([m.textContent, m.getAttribute('aria-hidden')]).toEqual(['', 'true'])
    expect(x.textContent).toBe(grila({ tablou: A3 }).textContent)
  })

  it('locul lor rămâne și când nu este niciun nume, iar un vector are doar rândul de deasupra', () => {
    const style = (k: number, t: string, tablou: Tablou) => grila({ nume: t, tablou, margini: margini[k].get(t) }).querySelector<HTMLElement>('.celule')!
    const inainte = style(0, 'A', stareInitiala(rez).A)
    expect(inainte.querySelectorAll('.margine')).toHaveLength(0)
    expect(inainte.getAttribute('style')).toBe(style(4, 'A', A3).getAttribute('style'))
    expect(parseFloat(inainte.style.paddingLeft)).toBeGreaterThan(0)
    const p = style(4, 'p', stareLa(rez, o.tact[4].pana).p)
    expect([parseFloat(p.style.paddingLeft), p.style.paddingTop]).toEqual([0, inainte.style.paddingTop])
    expect(p.className).toBe('celule cu-margini')
  })
})

describe('straturile pe grilă', () => {
  const semn: Strat = { text: () => '×', fond: () => '#123456', clasa: () => 'semn-nenul', nota: () => 'nenul' }

  it('schimbă ce se scrie și fondul, adaugă clasa și nota; conturul rămâne al rolului', () => {
    const c = celula(grila({ tablou: A, celule: CITITE, straturi: [semn] }), 1, 1)
    expect(c.textContent).toBe('×')
    expect(c.className).toBe('celula rol-citit semn-nenul static')
    expect(c.style.backgroundColor).toBe('rgb(18, 52, 86)')
    // numărul din spatele semnului se aude și se vede în titlu
    expect(c.getAttribute('aria-label')).toBe('A(1,1) = 0.3333, se citește acum, nenul')
    expect(c.title).toBe(`A(1,1) = ${1 / 3}\nnenul`)
  })

  it('o celulă ascunsă sub "?" și una fără valoare nu primesc nimic de la straturi', () => {
    const g = grila({ tablou: A, celule: CITITE, straturi: [semn], intrebare: true, necalculate: new Set(['2:1']) })
    const fara = grila({ tablou: A, celule: CITITE, intrebare: true, necalculate: new Set(['2:1']) })
    expect(celula(g, 1, 2).outerHTML).toBe(celula(fara, 1, 2).outerHTML)
    expect(celula(g, 1, 2).textContent).toBe('?')
    expect(celula(g, 2, 1).outerHTML).toBe(celula(fara, 2, 1).outerHTML)
    expect(celula(g, 2, 1).className).toBe('celula goala')
    // celelalte celule le au
    expect(celula(g, 2, 2).textContent).toBe('×')
  })

  it('un multiplicator care se citește acum își păstrează litera, cu straturi date', () => {
    const p = { tablou: A, celule: CITITE, mult: new Set(['1:1', '1:2', '2:1']) }
    const c = celula(grila({ ...p, straturi: [] }), 1, 1)
    expect(c.className).toBe('celula rol-citit pastrat static')
    expect(c.getAttribute('aria-label')).toBe('A(1,1) = 0.3333, se citește acum, multiplicator sau vector Householder')
    expect(celula(grila({ ...p, straturi: [], householder: new Set(['1:1']) }), 1, 1).className).toBe('celula rol-citit pastrat householder static')
    // celula care se scrie acum nu mai ține multiplicatorul vechi, iar una neatinsă îl are prin rolul ei
    const g = grila({ ...p, straturi: [] })
    expect([celula(g, 1, 2).className, celula(g, 2, 1).className]).toEqual(['celula rol-scris static', 'celula rol-mult static'])
  })

  it('cu animație, fondul și semnul stratului ajung și la o celulă care se scrie', async () => {
    const gazda = document.createElement('div')
    await act(async () => {
      createRoot(gazda).render(
        <Preferinte>
          <Grila {...DE_BAZA} tablou={A} celule={CITITE} straturi={[semn, stratExemplu(1, 2)]} animat />
        </Preferinte>,
      )
    })
    const c = celula(gazda, 1, 2)
    expect([c.textContent, c.className]).toEqual(['×', 'celula rol-scris semn-nenul exemplu'])
    // animația pune fondul la primul ei cadru
    await vi.waitFor(() => expect(c.style.backgroundColor).toBe('rgb(18, 52, 86)'))
  })
})

describe('scrierea numerelor', () => {
  it('este cea dată, și în etichetă; un zero ratat de rotunjiri rămâne ≈0', () => {
    const g = grila({ tablou: A, scrie: scrieFractie })
    expect([celula(g, 1, 1).textContent, celula(g, 2, 2).textContent]).toEqual(['1/3', '≈0'])
    expect(celula(g, 1, 1).getAttribute('aria-label')).toBe('A(1,1) = 1/3')
    expect(celula(g, 1, 1).title).toBe(`A(1,1) = ${1 / 3}`)
  })
})

describe('cele trei poziții ale comutatorului, pe toată biblioteca', () => {
  const LENTILE: Lentila[] = ['valori', 'structura', 'marimi']
  // câte caractere sunt rezervate în fiecare coloană, din stilul grilei
  const rezervat = (g: HTMLElement) => [...g.querySelector<HTMLElement>('.celule')!.style.gridTemplateColumns.matchAll(/(\d+)ch/g)].map((x) => Number(x[1]))

  it('niciun text nu trece de lățimea coloanei lui, zecimal sau fracție, iar rolul rămâne pe contur la toate', { timeout: 120_000 }, () => {
    let celule = 0
    for (const a of BIBLIOTECA) {
      const { program, intrari, rez, o } = ruleaza(a.id)
      const f = film({ program, intrari, rez })
      for (const scrie of [fmtCelula, scrieFractie]) {
        const latimi = latimiColoane(rez, scrie)
        for (const oprire of [o.tact[0], ...o.tact.slice(1, 9), o.tact.at(-1)!]) {
          const { celule: atinse } = pasMare(rez, oprire)
          for (const [t, tablou] of Object.entries(oprire.fel === 'inceput' ? stareInitiala(rez) : stareLa(rez, oprire.pana))) {
            const roluri = LENTILE.map((lentila) => {
              const straturi = lentila === 'structura' ? [stratStructura(f.la(oprire, t)!)] : lentila === 'marimi' ? [stratMarimi(tablou, 'luminos')] : []
              const g = grila({ nume: t, tablou, celule: atinse, latimi: latimi.get(t), scrie, straturi })
              const loc = rezervat(g)
              const ale = [...g.querySelectorAll<HTMLElement>('.celula')]
              ale.forEach((c, k) => {
                celule++
                if (c.textContent!.length > loc[k % loc.length]) throw new Error(`${a.id}, ${lentila}, ${c.title}: "${c.textContent}" în ${loc[k % loc.length]} caractere`)
              })
              // fondul este al rolului peste tot, în afară de Mărimi
              const rgb = (hex: string) => `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`
              const fonduri = new Set((lentila === 'marimi' ? PALETA_MARIMI.luminos : Object.values(PALETA.luminos)).map(rgb))
              for (const c of ale) if (!fonduri.has(c.style.backgroundColor)) throw new Error(`${a.id}, ${lentila}, ${c.title}: fondul ${c.style.backgroundColor}`)
              return ale.map((c) => /rol-\w+/.exec(c.className)![0])
            })
            expect(roluri[1], `${a.id}, ${t}`).toEqual(roluri[0])
            expect(roluri[2], `${a.id}, ${t}`).toEqual(roluri[0])
          }
        }
      }
    }
    expect(celule).toBeGreaterThan(10_000)
  })

  it('o matrice din formulă primește lățimile după valorile ei, cu aceeași scriere', () => {
    const t = matriceDin([[-2 / 3, 1]])
    expect(rezervat(grila({ tablou: t, latimi: latimiTablou(t, scrieFractie), scrie: scrieFractie }))).toEqual([4, 1])
  })

  it('grila compactă are coloane mai înguste și clasa ei', () => {
    const g = grila({ tablou: A, latimi: [6, 7], compacta: true })
    expect(g.querySelector('figure')!.className).toBe('grila compacta')
    expect(g.querySelector<HTMLElement>('.celule')!.style.gridTemplateColumns).toContain('7ch + 0.8rem')
  })
})

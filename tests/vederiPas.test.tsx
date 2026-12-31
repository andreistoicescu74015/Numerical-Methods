// @vitest-environment jsdom
// Vederile filei "Pas": curba unei mărimi cu pragul ei; formula invariantului cu numere; pragul
// convergenței; numele dreptelor suprapuse din desenul în plan.
import { act, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, describe, expect, it } from 'vitest'
import { BIBLIOTECA, algoritm } from '../src/biblioteca'
import type { Forma, Marime, Moment, Scena, Text } from '../src/biblioteca/fisa'
import type { Algoritm } from '../src/biblioteca/tipuri'
import { Convergenta } from '../src/componente/Convergenta'
import { CurbaPasi, puncteMarime, type PunctCurba } from '../src/componente/CurbaPasi'
import { ScenaPlana } from '../src/componente/ScenaPlana'
import { granite, moment } from '../src/moment'
import { evaluari } from '../src/motor/analiza'
import { urma, type Intrari } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { Preferinte } from '../src/preferinte'
import { incape, latimeProdus, produsCuNumere, type Egalitate, type MatriceScrisa } from '../src/produs'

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

describe('formula invariantului cu numere', () => {
  const scris = (l: MatriceScrisa[]) => l.map((m) => `[${m.linii.map((r) => r.join(' ')).join('; ')}]`).join(' ')
  const laPas = (r: Rulat, completi: number) => {
    const g = granite(r.program, r.rez, r.alg!.fisa!.bucla)
    return produsCuNumere(r.alg!, r, g, g.find((x) => x.completi === completi)!)
  }

  it('la al doilea pas, fiecare etapă are matricea ei', () => {
    const [g] = laPas(peExemplu('G'), 2)!
    expect(scris(g.stanga)).toBe('[1 2 1; 0 -3 0; 0 0 1]')
    expect(scris(g.dreapta)).toBe('[1 0 0; 0 1 0; 0 -0.3333 1] [1 0 0; -2 1 0; -1 0 1] [1 2 1; 2 1 2; 1 1 2]')
    // LU are două egalități, cu blocurile gata; CHOL, factorul al doilea transpus
    expect(laPas(peExemplu('LU'), 2)!.map((e) => `${scris(e.stanga)} = ${scris(e.dreapta)}`)).toEqual(['[1 2; 2 1; 1 1] = [1 0; 2 -3; 1 -1] [1 2; 0 1]', '[1 2 1; 2 1 2] = [1 0; 2 -3] [1 2 1; 0 1 0]'])
    expect(scris(laPas(peExemplu('CHOL'), 2)![0].dreapta)).toBe('[2 0; 1 2; 1 1] [2 1; 0 2]')
  })

  it('numerele arătate respectă egalitatea, la fiecare pas al fiecărui exemplu', () => {
    const ori = (A: number[][], B: number[][]) => A.map((l) => B[0].map((_, j) => l.reduce((s, x, k) => s + x * B[k][j], 0)))
    const valori = (m: MatriceScrisa) => m.linii.map((l) => l.map((x) => Number(x.replace('≈0', '0'))))
    const cu = new Set<string>()
    for (const a of BIBLIOTECA)
      for (const ex of a.fisa?.invariant ? a.fisa.exemple : []) {
        const r = peExemplu(a.id, ex.id)
        const g = granite(r.program, r.rez, a.fisa!.bucla)
        for (const x of g.slice(0, 12))
          for (const e of produsCuNumere(a, r, g, x) ?? []) {
            cu.add(a.id)
            const [S, D] = [e.stanga, e.dreapta].map((p) => p.map(valori).reduce(ori))
            const scara = Math.max(1, ...[...e.stanga, ...e.dreapta].flatMap((m) => valori(m).flat().map(Math.abs)))
            // patru cifre în fiecare factor, iar la o rulare cu puține cifre și rotunjirile ei
            const prag = scara * (r.cifre ? 10 ** (2 - r.cifre) : 3e-3)
            S.forEach((l, i) => l.forEach((v, j) => expect(Math.abs(v - D[i][j]), `${a.id} ${ex.id}, ${x.completi}: ${scris(e.stanga)} = ${scris(e.dreapta)}`).toBeLessThanOrEqual(prag)))
          }
      }
    // la MP și MPI formula nu este un produs
    expect(BIBLIOTECA.filter((a) => a.fisa?.invariant && !cu.has(a.id)).map((a) => a.id)).toEqual(['MP', 'MPI'])
  })

  it('apare doar cât încape: cel mult două rânduri și patru linii', () => {
    // al doilea pas al lui GPP are cinci factori
    expect(laPas(peExemplu('GPP'), 2)).toBeNull()
    expect(laPas(peExemplu('GPP'), 0)).toBeNull()
    const gpp = (n: number) => ruleaza({ alg: algoritm('GPP')!, intrari: { A: Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 4 : 1))) } })
    expect(laPas(gpp(5), 1)).toBeNull()
    const m = (n: number, x = '1'): MatriceScrisa => ({ linii: Array.from({ length: n }, () => Array(n).fill(x)), zerouri: 0 })
    const e = (stanga: MatriceScrisa[], dreapta: MatriceScrisa[]): Egalitate => ({ stanga, dreapta })
    expect(incape([e([m(4)], [m(4), m(4)])])).toBe(true)
    expect(incape([e([m(5)], [m(5), m(5)])])).toBe(false)
    expect(incape([e([m(3)], [m(3, '-0.3333'), m(3, '-0.3333')])])).toBe(false)
    // două egalități au câte un rând fiecare
    expect(incape([e([m(2)], [m(2), m(2)]), e([m(2)], [m(2), m(2)])])).toBe(true)
    expect(incape([e([m(2)], [m(2), m(2)]), e([m(3, '-0.25')], [m(3, '-0.25'), m(3)])])).toBe(false)
    expect(latimeProdus([m(1, '-0.5')])).toBeCloseTo(0.9 + 0.78 + 0.28 + 1, 10)
  })
})

describe('curba unei mărimi', () => {
  const t = (ro: string, en: string): Text => ({ ro, en })
  // elementele de sub diagonală scad cu câte o cincime și o zecime la fiecare pas
  const sursa = 'pentru k = 1 : 5\n    a_21 ← a_21 / 5\n    a_32 ← a_32 / 10'
  const r = ruleaza({ alg: null, sursa, intrari: { A: [[4, 1, 0], [1, 3, 1], [0, 1, 2]] } })
  const momente = granite(r.program, r.rez).map(({ pas }) => ({ pas, moment: moment({}, r.program, r.rez, r.intrari, pas) }))
  const el = (m: Moment, i: number, j: number) => (m.stare.A.tip === 'matrice' ? m.stare.A.d[(i - 1) * 3 + j - 1] : NaN)
  const sub: Marime = { nume: '|h_{i+1,i}|', text: t('elementele de sub diagonală', 'the entries below the diagonal'), valoare: (m) => [el(m, 2, 1), el(m, 3, 2)] }
  const tol = (valoare: NonNullable<Marime['prag']>['valoare']) => ({ nume: '\\mathit{tol}', valoare })
  const curba = (m: Marime, pana: number, onPas = (_: number) => {}, puncte: PunctCurba[] = puncteMarime(m, momente)) =>
    deseneaza(<CurbaPasi puncte={puncte} pana={pana} nume={m.nume} text={m.text.ro} prag={m.prag?.nume} logaritmic={m.logaritmic} axaX="pasul" onPas={onPas} />)
  const linii = (g: HTMLElement, sel: string) => [...g.querySelectorAll(sel)].map((l) => l.getAttribute('class'))
  const eticheta = (g: HTMLElement) => g.querySelector('.nume-prag')?.textContent

  it('punctele sunt la granițele buclei, cu câte o valoare pentru fiecare element', () => {
    const p = puncteMarime({ ...sub, prag: tol(() => 1e-3) }, momente)
    expect(p.map((x) => x.x)).toEqual([0, 1, 2, 3, 4, 5])
    expect(p.map((x) => x.pas)).toEqual(momente.map((x) => x.pas))
    expect(p[2].valori.map((v) => +v!.toPrecision(10))).toEqual([0.04, 0.01])
    expect(p[2].praguri).toEqual([0.001])
    // o valoare infinită, una care lipsește și una care nu se poate calcula nu se desenează
    expect(puncteMarime({ ...sub, valoare: () => Infinity }, momente)[0]).toMatchObject({ valori: [null], praguri: [] })
    expect(puncteMarime({ ...sub, valoare: () => null }, momente)[0].valori).toEqual([null])
    expect(puncteMarime({ ...sub, valoare: () => { throw new Error('A este un număr') } }, momente)[0].valori).toEqual([null])
  })

  it('o listă de valori dă câte o curbă pentru fiecare, cu un prag comun, desenat și numit', async () => {
    const g = await curba({ ...sub, prag: tol(() => 1e-3) }, Infinity)
    expect(linii(g, '.grafic .curba')).toEqual(['curba s-1', 'curba s-2'])
    expect(linii(g, '.grafic polyline')).toEqual(['serie', 'serie'])
    expect(linii(g, 'line.prag')).toEqual(['prag'])
    expect(eticheta(g)).toContain('tol')
    expect(eticheta(g)).toMatch(/ = 0\.001$/)
    // valorile scad de la 1 la 1e-5: axa este logaritmică
    expect([...g.querySelectorAll('.gradatie')].map((x) => x.textContent)).toContain('10⁻⁴')
    expect(g.textContent).toContain('Pe scară logaritmică.')
    expect([...g.querySelectorAll('.legenda-curbe li')].map((x) => x.textContent?.trim())).toEqual(['1: 3.2e-4', '2: 1e-5'])
    expect([...g.querySelectorAll('svg .eticheta')].map((x) => x.textContent).sort()).toEqual(['1', '2'])
    expect(g.querySelector('svg[role="img"]')?.getAttribute('aria-label')).toBe('grafic cu 2 curbe, fiecare cu 6 valori; ultimele sunt 3.2e-4, 1e-5; pragul este 0.001')
  })

  it('praguri diferite sunt linii diferite, fiecare în culoarea curbei ei; praguri egale, una singură', async () => {
    const g = await curba({ ...sub, prag: tol((m) => [el(m, 1, 1) * 1e-3, el(m, 2, 2) * 1e-3]) }, Infinity)
    expect(linii(g, 'line.prag')).toEqual(['prag s-1', 'prag s-2'])
    expect(eticheta(g)).toMatch(/tol$/)
    expect([...g.querySelectorAll('.legenda-curbe li')].map((x) => x.textContent?.trim())).toEqual(['1: 3.2e-4, pragul 0.004', '2: 1e-5, pragul 0.003'])
    expect(linii(await curba({ ...sub, prag: tol(() => [1e-3, 1e-3]) }, Infinity), 'line.prag')).toEqual(['prag'])
    // un prag care se schimbă de la un pas la altul își urmează valorile
    const mobil = await curba({ ...sub, prag: tol((m) => (m.completi + 1) * 1e-3) }, Infinity)
    expect(mobil.querySelectorAll('line.prag')).toHaveLength(0)
    expect(mobil.querySelector('polyline.prag')?.getAttribute('points')?.split(' ')).toHaveLength(6)
    expect(await curba(sub, Infinity).then(eticheta)).toBeUndefined()
  })

  it('se vede până la oprirea curentă, care este marcată, pe axa întregii rulări', async () => {
    const [una] = [{ ...sub, valoare: (m: Moment) => el(m, 2, 1), prag: tol(() => 1e-3) }]
    const g = await curba(una, momente[3].pas)
    const puncte = [...g.querySelectorAll('.punct')]
    expect(puncte.map((p) => p.getAttribute('r'))).toEqual(['4', '4', '4', '6'])
    expect(g.querySelector('.gradatie.curenta')?.textContent).toBe('3')
    const oprire = g.querySelector('.rigla.oprire')!
    expect(oprire.getAttribute('x1')).toBe(puncte[3].getAttribute('cx'))
    expect(g.querySelector('svg .eticheta')?.textContent).toBe('0.008')
    // aceeași axă ca la sfârșit
    const capat = [...(await curba(una, Infinity)).querySelectorAll('.punct')]
    expect(capat.slice(0, 4).map((p) => [p.getAttribute('cx'), p.getAttribute('cy')])).toEqual(puncte.map((p) => [p.getAttribute('cx'), p.getAttribute('cy')]))
    // tabelul are aceleași valori
    expect([...g.querySelectorAll('tbody tr')].map((l) => [...l.querySelectorAll('td')].map((c) => c.textContent))).toEqual([['0', '1', '0.001'], ['1', '0.2', '0.001'], ['2', '0.04', '0.001'], ['3', '0.008', '0.001']])
  })

  it('o valoare care lipsește întrerupe curba, iar o mărime fără nicio valoare are doar textul', async () => {
    const g = await curba({ ...sub, valoare: (m) => (m.completi === 2 ? null : el(m, 2, 1)) }, Infinity)
    expect(g.querySelectorAll('.serie')).toHaveLength(2)
    expect(g.querySelectorAll('.punct')).toHaveLength(5)
    const goala = await curba({ ...sub, valoare: () => null }, Infinity)
    expect(goala.querySelector('.grafic')).toBeNull()
    expect(goala.textContent).toContain('elementele de sub diagonală.')
  })

  it('scara cerută de fișă este logaritmică și la valori apropiate', async () => {
    const m: Marime = { ...sub, valoare: (x) => 2 + x.completi }
    expect((await curba(m, Infinity)).textContent).not.toContain('logaritmică')
    expect((await curba({ ...m, logaritmic: true }, Infinity)).textContent).toContain('Pe scară logaritmică.')
  })

  it('un clic pe grafic duce la pasul urmei din locul acela', async () => {
    const ceruti: number[] = []
    const g = await curba(sub, Infinity, (k) => ceruti.push(k))
    await apasa(g.querySelectorAll('.lovire')[2])
    expect(ceruti).toEqual([momente[2].pas])
  })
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

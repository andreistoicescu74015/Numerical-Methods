// @vitest-environment jsdom
// Vederile filei "Pas": un singur desen odată, la fiecare algoritm; curba unei mărimi cu pragul ei; formula
// invariantului cu numere; numele dreptelor suprapuse din desenul în plan.
import { act, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, describe, expect, it } from 'vitest'
import { BIBLIOTECA, algoritm } from '../src/biblioteca'
import type { Forma, Marime, Moment, Scena, Text } from '../src/biblioteca/fisa'
import type { Algoritm } from '../src/biblioteca/tipuri'
import { Convergenta } from '../src/componente/Convergenta'
import { CurbaPasi, puncteMarime, type PunctCurba } from '../src/componente/CurbaPasi'
import { ScenaPlana } from '../src/componente/ScenaPlana'
import { VederiPas } from '../src/componente/VederiPas'
import { granite, moment } from '../src/moment'
import { evaluari } from '../src/motor/analiza'
import { urma, type Intrari } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { Preferinte } from '../src/preferinte'
import { incape, latimeProdus, produsCuNumere, type Egalitate, type MatriceScrisa } from '../src/produs'
import { NUME_MARIMI } from '../src/texte/vederiPas'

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

// vederile unei rulări la pasul k (de la 0; lipsă: ultimul), cu alegerea ținută ca în pagină
function Pagina({ r, k, dinBiblioteca = true, ascuns = false, pornire = null, onPas = () => {} }: { r: Rulat; k?: number; dinBiblioteca?: boolean; ascuns?: boolean; pornire?: string | null; onPas?: (k: number) => void }) {
  const [aleasa, setAleasa] = useState(pornire)
  return <VederiPas {...r} dinBiblioteca={dinBiblioteca} iteratii={evaluari(r.rez.pasi)} k={k ?? r.rez.pasi.length - 1} ascuns={ascuns} aleasa={aleasa} onAlege={setAleasa} onPas={onPas} />
}

// desenele aflate în pagină, după felul lor
const DESENE = { convergenta: '.convergenta .grafic', invariant: '.invariant', marime: '.curba-pasi', plan: '.scena-plana' }
const montate = (g: HTMLElement) => Object.entries(DESENE).flatMap(([fel, sel]) => [...g.querySelectorAll(sel)].map(() => fel))
const pastile = (g: HTMLElement) => [...g.querySelectorAll<HTMLButtonElement>('.pastila')]
const nume = (g: HTMLElement) => (pastile(g).length ? pastile(g).map((b) => b.textContent) : [...g.querySelectorAll('.vederi-pas > h2')].map((h) => h.textContent))

beforeEach(() => {
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  window.history.replaceState(null, '', '/')
})

const INV = 'Ce rămâne adevărat'
const GAMA = 'Factorul de creștere'
const CONV = 'Convergență'
const RAY = 'Câtul Rayleigh'
const PLAN = 'În plan'
// vederile câtorva algoritmi, scrise de mână, pe exemplul de pornire sau pe cel cu două necunoscute; prima este cea din
// față
const VEDERI: [string, string | undefined, string[]][] = [
  ['matvec', undefined, []],
  ['matmul', undefined, []],
  ['LTRIS', undefined, [INV]],
  ['UTRIS', undefined, [INV]],
  ['UTRISb', undefined, [INV]],
  ['G', undefined, [INV, GAMA]],
  ['Gb', undefined, [INV]],
  ['GPP', undefined, [INV, GAMA]],
  ['GPPb', undefined, [INV]],
  ['LU', undefined, [INV]],
  ['CHOL', undefined, [INV]],
  ['S_G', undefined, [INV, GAMA]],
  ['S_GPP', undefined, [INV, GAMA]],
  ['JACOBI', undefined, [CONV, PLAN]],
  ['GS', undefined, [CONV, PLAN]],
  ['KACZMARZ', undefined, [CONV, PLAN]],
  ['RFG', undefined, []],
  ['RFG', 'in-plan', [PLAN]],
  ['QR', undefined, [INV]],
  ['SQR', undefined, [INV, PLAN]],
  ['MP', undefined, [CONV, INV, RAY]],
  ['MP', 'in-plan', [CONV, INV, RAY, PLAN]],
  ['MPI', undefined, [CONV, INV, RAY]],
  ['MPI', 'in-plan', [CONV, INV, RAY, PLAN]],
]
const FEL: Record<string, string> = { [INV]: 'invariant', [GAMA]: 'marime', [CONV]: 'convergenta', [RAY]: 'marime', [PLAN]: 'plan' }

describe('vederile filei Pas', () => {
  it.each(BIBLIOTECA.map((a) => a.id))('%s, la fiecare exemplu: vederile pe care le are fișa, câte una odată', async (id) => {
    const alg = algoritm(id)!
    const fisa = alg.fisa!
    for (const ex of fisa.exemple) {
      const r = peExemplu(id, ex.id)
      const limite = granite(r.program, r.rez, fisa.bucla)
      const inceput = moment(fisa, r.program, r.rez, r.intrari, 0)
      const asteptate = [
        ...(evaluari(r.rez.pasi).length > 1 ? ['convergenta'] : []),
        ...(fisa.invariant ? ['invariant'] : []),
        ...(limite.length > 1 ? (fisa.urmarite ?? []).map(() => 'marime') : []),
        ...(fisa.scene ?? []).filter((s) => s.forme(inceput)).map(() => 'plan'),
      ]
      const g = await deseneaza(<Pagina r={r} />)
      expect(nume(g), ex.id).toHaveLength(asteptate.length)
      for (const [i, fel] of asteptate.entries()) {
        if (i > 0) await apasa(pastile(g)[i])
        expect(montate(g), `${ex.id}, ${fel}`).toEqual([fel])
      }
    }
  })

  it.each(VEDERI.map((v) => [v[1] ? `${v[0]}, ${v[1]}` : v[0], ...v] as const))('%s: un singur desen odată, la fiecare vedere', async (_, id, ex, asteptate) => {
    const g = await deseneaza(<Pagina r={peExemplu(id, ex)} />)
    expect(nume(g)).toEqual(asteptate)
    // cu o singură vedere nu sunt butoane; fără niciuna, nu este nici panoul
    expect(pastile(g)).toHaveLength(asteptate.length > 1 ? asteptate.length : 0)
    if (!asteptate.length) expect(g.innerHTML).toBe('')
    for (const [i, v] of asteptate.entries()) {
      if (i > 0) await apasa(pastile(g)[i])
      expect(montate(g), v).toEqual([FEL[v]])
      if (asteptate.length > 1) expect(pastile(g).map((b) => b.getAttribute('aria-pressed'))).toEqual(asteptate.map((x) => String(x === v)))
    }
  })

  it('alegerea rămâne la alt pas, iar la un algoritm care nu o are este în față prima', async () => {
    const r = peExemplu('JACOBI')
    for (const k of [0, 40, r.rez.pasi.length - 1]) expect(montate(await deseneaza(<Pagina r={r} k={k} pornire="plan" />))).toEqual(['plan'])
    expect(montate(await deseneaza(<Pagina r={peExemplu('GPP')} pornire="plan" />))).toEqual(['invariant'])
  })

  it('un pseudocod modificat păstrează invariantul și convergența, iar unul propriu, doar convergența', async () => {
    const mp = peExemplu('MP', 'in-plan')
    expect(nume(await deseneaza(<Pagina r={mp} dinBiblioteca={false} />))).toEqual([CONV, INV])
    expect(nume(await deseneaza(<Pagina r={{ ...mp, alg: null }} dinBiblioteca={false} />))).toEqual([CONV])
    const gpp = peExemplu('GPP')
    expect((await deseneaza(<Pagina r={{ ...gpp, alg: null }} dinBiblioteca={false} />)).innerHTML).toBe('')
  })

  it('un pseudocod care nu mai are tablourile formulei spune că proprietatea nu se poate verifica', async () => {
    const r = ruleaza({ alg: algoritm('GPP')!, sursa: 'pentru k = 1 : 2\n    b_k ← 2 b_k', intrari: { b: [1, 2] } })
    const g = await deseneaza(<Pagina r={r} dinBiblioteca={false} />)
    expect(g.textContent).toBe(`${INV}Pe acest pseudocod și pe aceste intrări, proprietatea nu se poate verifica.`)
  })

  it('numele unei mărimi: cel scurt, la toate mărimile bibliotecii; altfel, formula ei', async () => {
    for (const a of BIBLIOTECA) for (const m of a.fisa?.urmarite ?? []) expect(NUME_MARIMI[m.nume], a.id).toBeDefined()
    const r = peExemplu('G')
    const fisa = { ...r.alg!.fisa!, urmarite: [{ ...r.alg!.fisa!.urmarite![0], nume: '|h_{21}|' }] }
    const g = await deseneaza(<Pagina r={{ ...r, alg: { ...r.alg!, fisa } }} />)
    expect(pastile(g)[1].querySelector('.katex')).not.toBeNull()
  })

  it('în engleză are aceleași vederi', async () => {
    localStorage.setItem('mn.limba', 'en')
    expect(nume(await deseneaza(<Pagina r={peExemplu('MP', 'in-plan')} />))).toEqual(['Convergence', 'What stays true', 'Rayleigh quotient', 'In the plane'])
    expect(nume(await deseneaza(<Pagina r={peExemplu('GPP')} />))[1]).toBe('Growth factor')
  })
})

describe('ce se vede la sfârșitul unei opriri', () => {
  const tex = (g: HTMLElement) => g.querySelector('.invariant .formula annotation')!.textContent!.replace(/\\displaystyle |[{}]|\\,/g, '')
  const verificat = (g: HTMLElement) => g.querySelector('.verificat')!.textContent

  it('GPP: după ultimul pas al lui k = 1 este A_2, verificată pe grilă; înaintea lui, A_1, verificată la începutul pasului', async () => {
    const r = peExemplu('GPP')
    // pasul 24 al urmei încheie prima trecere; al 25-lea este antetul lui k = 2
    expect(tex(await deseneaza(<Pagina r={r} k={23} />))).toBe('A_2 = M_1 P_1 A')
    expect(verificat(await deseneaza(<Pagina r={r} k={23} />))).toBe('Verificat pe valorile din grilă: abaterea 0, ok.')
    const inainte = await deseneaza(<Pagina r={r} k={22} />)
    expect(tex(inainte)).toBe('A_1 = A')
    expect(verificat(inainte)).toBe('Verificat pe valorile de la începutul pasului k = 1: abaterea 0, ok.')
    // cât timp rezultatul pasului este ascuns, enunțul de după el nu se arată
    expect(tex(await deseneaza(<Pagina r={r} k={23} ascuns />))).toBe('A_1 = A')
    // înaintea primului pas, unde grila are matricea scrisă de student
    expect(tex(await deseneaza(<Pagina r={r} k={-1} />))).toBe('A_1 = A')
  })

  it('după buclă, când algoritmul lucrează mai departe, enunțul este al ieșirii din ea', async () => {
    const g = await deseneaza(<Pagina r={peExemplu('S_GPP')} />)
    expect(verificat(g)).toBe('Verificat pe valorile de la ieșirea din buclă: abaterea 0, ok.')
  })

  it('introducerea, limita verificată și locul din curs nu sunt în vedere', async () => {
    const g = await deseneaza(<Pagina r={peExemplu('GPP')} />)
    expect(g.textContent).not.toMatch(/La ieșirea din buclă, după|În curs|demonstrația sau deducerea/)
    expect(g.querySelector('.invariant button')).toBeNull()
  })

  it('JACOBI: după ultimul pas al unei iterații, curba are și valoarea cu care se evaluează condiția', async () => {
    const r = peExemplu('JACOBI')
    const [, , a] = evaluari(r.rez.pasi)
    const cate = async (k: number, ascuns = false) => (await deseneaza(<Pagina r={r} k={k} ascuns={ascuns} />)).querySelectorAll('.punct').length
    expect([await cate(a.pas), await cate(a.pas - 1), await cate(a.pas - 1, true), await cate(a.pas - 2), await cate(-1)]).toEqual([3, 3, 2, 2, 0])
  })
})

describe('formula invariantului cu numere', () => {
  const scris = (l: MatriceScrisa[]) => l.map((m) => `[${m.linii.map((r) => r.join(' ')).join('; ')}]`).join(' ')
  const laPas = (r: Rulat, completi: number) => {
    const g = granite(r.program, r.rez, r.alg!.fisa!.bucla)
    return produsCuNumere(r.alg!, r, g, g.find((x) => x.completi === completi)!)
  }

  it('GPP la sfârșitul primului pas, ca în desen, cu zerourile făcute în chenar', async () => {
    const [e] = laPas(peExemplu('GPP'), 1)!
    expect(scris(e.stanga)).toBe('[2 0 1; 0 2 -0.5; 0 1 0.995]')
    expect(scris(e.dreapta)).toBe('[1 0 0; -0.5 1 0; -0.005 0 1] [0 0 1; 0 1 0; 1 0 0] [0.01 1 1; 1 2 0; 2 0 1]')
    const g = await deseneaza(<Pagina r={peExemplu('GPP')} k={23} />)
    expect(g.querySelector('.produs')?.getAttribute('aria-label')).toBe(`${scris(e.stanga)} = ${scris(e.dreapta)}`)
    const chenare = [...g.querySelectorAll<HTMLElement>('.produs-zerouri')]
    expect(chenare.map((c) => c.style.gridArea)).toEqual(['2 / 1 / -1'])
    expect(chenare[0].closest('.produs-matrice')).toBe(g.querySelector('.produs-matrice'))
  })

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
    for (const id of ['LTRIS', 'UTRIS', 'UTRISb', 'G', 'Gb', 'GPP', 'GPPb', 'S_G', 'S_GPP', 'LU', 'CHOL', 'QR', 'SQR']) expect(cu.has(id), id).toBe(true)
    for (const id of ['MP', 'MPI']) expect(cu.has(id), id).toBe(false)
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

  it('o egalitate pe care numerele nu o respectă nu se scrie, iar una cu puține cifre are "≈"', async () => {
    const gresit = peExemplu('LTRIS', 'element-deasupra-diagonalei')
    const g = await deseneaza(<Pagina r={gresit} />)
    expect(g.querySelector('.verificat')?.className).toBe('verificat rau')
    expect(g.querySelector('.produs')).toBeNull()
    const treiCifre = await deseneaza(<Pagina r={peExemplu('S_G', 'pivot-mic-3-cifre')} />)
    expect(treiCifre.querySelector('.produs')?.getAttribute('aria-label')).toBe('[0.0001 1; 0 -10000] ≈ [1 0; -10000 1] [0.0001 1; 1 1]')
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

  it('factorul de creștere al lui S_G cu un pivot mic, în vederea lui', async () => {
    const g = await deseneaza(<Pagina r={peExemplu('S_G', 'pivot-mic-dubla-precizie')} pornire="marime" />)
    expect([...g.querySelectorAll('tbody tr')].map((l) => l.textContent)).toEqual(['01', '19999'])
    expect(g.textContent).toContain('pași încheiați ai buclei')
    expect((await deseneaza(<Pagina r={peExemplu('MP')} pornire="marime" />)).querySelector('th')?.textContent).toBe('iterația')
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

  it('comparația cu metoda directă numără flopii până la iterația arătată', async () => {
    const r = peExemplu('JACOBI')
    const e = evaluari(r.rez.pasi)
    expect((await deseneaza(<Pagina r={r} k={e[6].pas - 1} />)).textContent).toContain(`Până la această iterație: ${e[6].flopi} de flopi`)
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

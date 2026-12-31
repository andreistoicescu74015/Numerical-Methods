// @vitest-environment jsdom
// Vederile filei "Pas": un singur desen odată, la fiecare algoritm; curba unei mărimi cu pragul ei; formula
// invariantului cu numere; numele dreptelor suprapuse din desenul în plan.
import { act, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, describe, expect, it } from 'vitest'
import { BIBLIOTECA, algoritm } from '../src/biblioteca'
import type { Forma, Marime, Moment, Scena, Text } from '../src/biblioteca/fisa'
import type { Algoritm } from '../src/biblioteca/tipuri'
import { Convergenta, axaValori, cadru, etichetaPragului, gradatiiX, loculValorii } from '../src/componente/Convergenta'
import { CurbaPasi, puncteMarime, type PunctCurba } from '../src/componente/CurbaPasi'
import { ScenaPlana } from '../src/componente/ScenaPlana'
import { VederiPas } from '../src/componente/VederiPas'
import { granite, moment } from '../src/moment'
import { evaluari } from '../src/motor/analiza'
import { stareLa, urma, type Intrari } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { Preferinte } from '../src/preferinte'
import { iese, incape, latimeProdus, produsCuNumere, type Egalitate, type MatriceScrisa } from '../src/produs'
import { NUME_MARIMI } from '../src/texte/vederiPas'
import { cumSeVede } from './scris'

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

  it('indicii și exponenții textelor sunt scriși jos și sus, la fiecare vedere', async () => {
    let cate = 0
    for (const [id, ex] of VEDERI) {
      const g = await deseneaza(<Pagina r={peExemplu(id, ex)} />)
      for (let i = 0; i < Math.max(1, pastile(g).length); i++) {
        if (i > 0) await apasa(pastile(g)[i])
        const fara = g.cloneNode(true) as HTMLElement
        fara.querySelectorAll('.katex').forEach((x) => x.remove())
        // a_ik, x₁, 2ⁿ⁻¹; numele S_GPP rămâne cum este
        expect(fara.textContent, `${id} ${i}`).not.toMatch(/[a-zα-ω]_|[²³¹⁰-ⁿ₀-ₜ]/)
        cate += fara.querySelectorAll('sub, sup, tspan').length
      }
    }
    expect(cate).toBeGreaterThan(100)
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

  it('o buclă fără niciun pas nu are o curbă de arătat', async () => {
    const g = await deseneaza(<Pagina r={ruleaza({ alg: algoritm('G')!, intrari: { A: [[3]] } })} />)
    expect(nume(g)).toEqual([INV])
    expect(g.querySelector('.moment')?.textContent?.trim()).toBe('Bucla nu are niciun pas de făcut:')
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
  // rândul de deasupra formulei, care spune de când este enunțul; null când grila arată chiar matricea lui
  const deCand = (g: HTMLElement) => g.querySelector('.moment')?.textContent?.trim() ?? null

  it('GPP: după ultimul pas al lui k = 1 este A_2, verificată pe grilă; înaintea lui, A_1, verificată la începutul pasului', async () => {
    const r = peExemplu('GPP')
    // pasul 24 al urmei încheie prima trecere; al 25-lea este antetul lui k = 2
    expect(tex(await deseneaza(<Pagina r={r} k={23} />))).toBe('A_2 = M_1 P_1 A')
    const la = await deseneaza(<Pagina r={r} k={23} />)
    expect([deCand(la), verificat(la)]).toEqual([null, 'Verificat pe valorile din grilă: abaterea 0, ok.'])
    const inainte = await deseneaza(<Pagina r={r} k={22} />)
    expect(tex(inainte)).toBe('A_1 = A')
    expect([deCand(inainte), verificat(inainte)]).toEqual(['La începutul pasului k = 1:', 'Verificat pe valorile de atunci: abaterea 0, ok.'])
    // cât timp rezultatul pasului este ascuns, enunțul de după el nu se arată
    expect(tex(await deseneaza(<Pagina r={r} k={23} ascuns />))).toBe('A_1 = A')
    // înaintea primului pas, unde grila are matricea scrisă de student
    expect(tex(await deseneaza(<Pagina r={r} k={-1} />))).toBe('A_1 = A')
  })

  it('de câte ori grila nu mai este matricea din enunț, rândul de deasupra spune de când este el', async () => {
    for (const id of ['G', 'Gb', 'GPP', 'GPPb', 'S_G', 'S_GPP', 'QR', 'SQR']) {
      const r = peExemplu(id)
      const limite = granite(r.program, r.rez, r.alg!.fisa!.bucla)
      const A = (k: number) => JSON.stringify(stareLa(r.rez, k).A.d)
      for (let k = limite[0].pas; k < r.rez.pasi.length; k++) {
        const limita = limite.filter((x) => x.pas <= k + 1).at(-1)!
        if (A(k) === A(limita.pas)) continue
        const g = await deseneaza(<Pagina r={r} k={k} />)
        expect(deCand(g), `${id}, pasul ${k + 1}`).toMatch(limita.final ? /^La ieșirea din buclă:$/ : new RegExp(`^La începutul pasului k = ${limita.completi + 1}:$`))
      }
    }
  })

  it('pasul de după buclă, când scrie, ține de starea verificată', async () => {
    const alg = algoritm('G')!
    const r = ruleaza({ alg, sursa: `${alg.sursa}\nb_1 ← 2 b_1\nb_2 ← 2 b_2`, intrari: { ...alg.fisa!.exemple[0].valori, b: [1, 2] } })
    const { pas } = granite(r.program, r.rez).at(-1)!
    expect(r.rez.pasi[pas].scrieri).toHaveLength(1)
    const la = async (k: number) => deCand(await deseneaza(<Pagina r={r} k={k} dinBiblioteca={false} />))
    expect([await la(pas), await la(pas + 1)]).toEqual([null, 'La ieșirea din buclă:'])
  })

  it('formula nu se rupe după minusul unui capăt de interval', async () => {
    const g = await deseneaza(<Pagina r={peExemplu('UTRIS')} k={7} />)
    expect(g.querySelector('.invariant .formula annotation')!.textContent).toContain('b(n\\!-\\nobreak\\!1')
  })

  it('la o buclă "cât timp" se numără iterațiile, în ambele limbi', async () => {
    const r = peExemplu('MP')
    // z ← A y din a doua iterație: grila are deja alt z
    const limita = granite(r.program, r.rez)[1].pas
    const k = r.rez.pasi.findIndex((p, j) => j > limita && (p.scrieri.length > 0 || !!p.noi))
    const ro = await deseneaza(<Pagina r={r} k={k} pornire="invariant" />)
    expect([deCand(ro), verificat(ro)]).toEqual(['La începutul iterației 2:', 'Verificat pe valorile de atunci: abaterea 0, ok.'])
    localStorage.setItem('mn.limba', 'en')
    const en = await deseneaza(<Pagina r={r} k={k} pornire="invariant" />)
    expect([deCand(en), verificat(en)]).toEqual(['At the start of iteration 2:', 'Checked on the values at that moment: deviation 0, ok.'])
    const gpp = await deseneaza(<Pagina r={peExemplu('GPP')} k={22} />)
    expect(deCand(gpp)).toBe('At the start of step k = 1:')
    const dupa = await deseneaza(<Pagina r={peExemplu('S_GPP')} />)
    expect(deCand(dupa)).toBe('On leaving the loop:')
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
    // UTRIS merge de jos în sus: după doi pași, blocul n-1:n
    const [u] = laPas(peExemplu('UTRIS'), 2)!
    expect(`${scris(u.stanga)} = ${scris(u.dreapta)}`).toBe('[3 2; 0 4] [2.333; 2] = [11; 8]')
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
            // față de partea din stânga, nu de factori: aceștia pot fi oricât de mari
            const prag = Math.max(...S.flat().map(Math.abs)) * (r.cifre ? 10 ** (1 - r.cifre) : 2e-3)
            S.forEach((l, i) => l.forEach((v, j) => expect(Math.abs(v - D[i][j]), `${a.id} ${ex.id}, ${x.completi}: ${scris(e.stanga)} = ${scris(e.dreapta)}`).toBeLessThanOrEqual(prag)))
          }
      }
    // la MP și MPI formula nu este un produs
    for (const id of ['LTRIS', 'UTRIS', 'UTRISb', 'G', 'Gb', 'GPP', 'GPPb', 'S_G', 'S_GPP', 'LU', 'CHOL', 'QR', 'SQR']) expect(cu.has(id), id).toBe(true)
    for (const id of ['MP', 'MPI']) expect(cu.has(id), id).toBe(false)
  })

  it('o egalitate falsă nu se arată, oricât de mari sunt factorii', () => {
    const lu = (A: number[][], completi: number, cifre?: number) => laPas(ruleaza({ alg: algoritm('LU')!, intrari: { A }, cifre }), completi)
    // LU cu un pivot foarte mic: produsul celor doi factori calculați are 0 pe poziția (2, 2), nu 1
    for (const c of [1, 2]) expect(laPas(peExemplu('LU', 'pivot-mic'), c)).toBeNull()
    expect(lu([[1e-4, 1], [1, 1]], 2, 3)).toBeNull()
    // aici factorii calculați sunt buni, dar cele patru cifre scrise dau 10¹⁰ − 10¹⁰ = 0
    expect(lu([[1e-10, 1], [1, 1]], 1)).not.toBeNull()
    expect(lu([[1e-10, 1], [1, 1]], 2)).toBeNull()
    // la fel când în stânga este matricea curentă: A_2 = M_1 A
    const g = ruleaza({ alg: algoritm('G')!, intrari: { A: [[1e-10, 1.2345], [1, 12345678901]] } })
    expect(laPas(g, 1)).toBeNull()
  })

  it('numerele scrise se pot abate cu 0.002 din cel mai mare din stânga, iar cu t cifre, cu 10^(1-t)', () => {
    const m = (...linii: number[][]): MatriceScrisa => ({ linii: linii.map((l) => l.map(String)), zerouri: 0 })
    const e = (stanga: number, dreapta: number): Egalitate => ({ stanga: [m([1000, stanga])], dreapta: [m([1]), m([1000, dreapta])] })
    expect([iese(e(5, 6.9), 0), iese(e(5, 7.1), 0), iese(e(5, -7.1), 0)]).toEqual([true, false, false])
    expect([iese(e(5, 14), 3), iese(e(5, 16), 3), iese(e(5, 7.1), 6)]).toEqual([true, false, false])
    // factori care nu se potrivesc, sau o valoare care nu este un număr
    expect(iese({ stanga: [m([1, 2])], dreapta: [m([1, 2]), m([1, 2])] }, 0)).toBe(false)
    expect(iese({ stanga: [{ linii: [['∞']], zerouri: 0 }], dreapta: [m([1]), { linii: [['∞']], zerouri: 0 }] }, 0)).toBe(false)
  })

  it('un zero ratat de rotunjiri se scrie ca în grilă', () => {
    const r = ruleaza({ alg: algoritm('G')!, intrari: { A: [[1, 1e-16], [1, 1]] } })
    expect(scris(laPas(r, 1)![0].dreapta)).toBe('[1 0; -1 1] [1 ≈0; 1 1]')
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
    expect([...g.querySelectorAll('.gradatie')].map((x) => x.textContent)).toContain(cumSeVede('10⁻⁴'))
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

  it('o singură curbă cu două praguri nu are legendă, deci valorile lor stau lângă nume', async () => {
    const una: Marime = { ...sub, valoare: (m) => el(m, 2, 1), prag: tol(() => [1e-3, 1e-2]) }
    const g = await curba(una, Infinity)
    expect(g.querySelectorAll('line.prag')).toHaveLength(2)
    expect(g.querySelector('.legenda-curbe')).toBeNull()
    expect(eticheta(g)).toMatch(/ = 0\.001, 0\.01$/)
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
    expect(g.querySelector('svg[role="img"]')?.getAttribute('aria-label')).toBe('grafic cu 5 valori; ultima este 3.2e-4')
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

  it('un prag scris ca număr în pseudocod își arată valoarea o singură dată', async () => {
    const eticheta = async (sursa: string) => {
      const e = evaluari(urma(parseaza(sursa), { b: [1] }).pasi)
      return (await deseneaza(<Convergenta puncte={e} vazute={2} onPas={() => {}} />)).querySelector('.nume-prag')!
    }
    for (const [sursa, valoare] of [['e ← 1\ncât timp e > 0.001\n    e ← e / 3', '0.001'], ['k ← 5\ncât timp k > 0\n    k ← k - 1', '0'], ['e ← 1\ncât timp e > 1e-6\n    e ← e / 3', '1e-6']]) {
      const n = await eticheta(sursa)
      expect(n.textContent, sursa).toBe(valoare)
      expect(n.querySelector('.katex')).toBeNull()
    }
    // o expresie are și formula, și valoarea ei
    const expresie = await eticheta('e ← 1\ns ← 5\ncât timp e > 0.001 * s\n    e ← e / 3')
    expect(expresie.querySelector('annotation')?.textContent).toContain('0.001 \\cdot s')
    expect(expresie.textContent).toMatch(/ = 0\.005$/)
  })

  it('comparația cu metoda directă numără flopii până la iterația arătată', async () => {
    const r = peExemplu('JACOBI')
    const e = evaluari(r.rez.pasi)
    expect((await deseneaza(<Pagina r={r} k={e[6].pas - 1} />)).textContent).toContain(`Până la această iterație: ${e[6].flopi} de flopi`)
  })
})

describe('locul etichetelor pe un grafic', () => {
  // un grafic de 222 px, cât are coloana unei ferestre de 1100 px: de la 34 la 210, cu înălțimile de la 14 la 154
  const L = 222
  const c = cadru(L, axaValori([1, 1e-4]))
  const linie = (...p: [number, number][]) => p.map(([x, y]) => ({ x, y }))
  const prag = (y: number[], ...curbe: { x: number; y: number }[][]) => etichetaPragului('\\mathit{tol}', '0.001', y, curbe, L, c)

  it('pragul are eticheta deasupra liniei lui; unde trece curba sau nu este loc, sub ea, apoi la dreapta', () => {
    expect([c.sus, c.stanga, c.H - c.jos]).toEqual([14, 35.2, 154])
    const jos = linie([35, 20], [210, 60])
    expect(prag([119], jos)).toMatchObject({ nume: '\\mathit{tol}', valoare: '0.001', dedesubt: false, cutie: { y0: 99, y1: 117 } })
    // curba trece prin locul de deasupra, chiar dacă niciun punct al ei nu este acolo
    expect(prag([119], linie([35, 70], [100, 108], [210, 110]))).toMatchObject({ dedesubt: true, cutie: { y0: 121, y1: 139 } })
    expect(prag([25], linie([35, 100], [210, 120])).dedesubt).toBe(true)
    // când trece și pe dedesubt, sau acolo sunt gradațiile axei, stă la capătul din dreapta al liniei
    const dreapta = { dedesubt: false, cutie: { x1: 210 } }
    expect(prag([119], linie([35, 100], [100, 140], [210, 150]))).toMatchObject(dreapta)
    expect(prag([150], linie([35, 135], [100, 140], [140, 40], [210, 20]))).toMatchObject(dreapta)
    // fără niciun loc liber, rămâne la al ei
    expect(prag([84], linie([35, 60], [60, 110], [100, 60], [140, 110], [210, 60]))).toMatchObject({ dedesubt: false, cutie: { x0: 38.2 } })
    // la mai multe praguri stă deasupra celui mai de sus sau sub cel mai de jos
    expect(prag([119, 90], jos).cutie.y1).toBe(88)
    expect(prag([119, 90], linie([35, 70], [100, 88], [210, 89])).cutie.y0).toBe(121)
  })

  it('valoarea stă la dreapta punctului, cât are loc acolo', () => {
    expect(loculValorii(linie([35, 20], [100, 60]), '0.007702', L, c)).toEqual({ x: 110, y: 60, ancora: 'start' })
    // la capăt este la stânga punctului și nu iese din grafic
    for (const y of [14, 60, 150])
      for (const p of [linie([35, 20], [210, y]), linie([35, 150], [210, y]), linie([35, y], [210, y])]) {
        const v = loculValorii(p, '0.007702', L, c)
        expect(v.ancora).toBe('end')
        expect(v.x).toBeLessThanOrEqual(L)
        expect(v.y - 8).toBeGreaterThanOrEqual(0)
        expect(v.y).toBeLessThanOrEqual(154)
      }
  })

  it('la capăt, valoarea stă sub o curbă care coboară și nu este tăiată de niciuna', () => {
    expect(loculValorii(linie([35, 20], [210, 100]), '9.82e-4', L, c)).toEqual({ x: 202, y: 118, ancora: 'end' })
    // la fundul graficului nu mai are loc sub ea: urcă deasupra curbei
    const lina = loculValorii(linie([35, 20], [210, 150]), '3.33e-16', L, c)
    expect(lina.y).toBeLessThan(150 - 56 * (130 / 175))
  })

  it('valoarea ocolește eticheta pragului', () => {
    // JACOBI la iterația 8, într-o fereastră de 1100 px: sub punct, unde curba lasă loc, este deja "tol = 0.001"
    const curba = linie([35, 40], [50, 30], [65, 58], [80, 44], [95, 74], [110, 60], [125, 88], [140, 74], [155, 97])
    const e = prag([119], curba)
    const fara = loculValorii(curba, '0.007702', L, c)
    expect(fara).toEqual({ x: 147, y: 115, ancora: 'end' })
    const cu = loculValorii(curba, '0.007702', L, c, e.cutie)
    const atinge = (v: { x: number; y: number }) => v.x - 56 < e.cutie.x1 && v.y + 8 > e.cutie.y0 && v.y - 8 < e.cutie.y1
    expect([atinge(fara), atinge(cu)]).toEqual([true, false])
    // și la dreapta, când pragul se mută odată cu iterațiile
    expect(loculValorii(linie([35, 20], [60, 60]), '0.007702', L, c).ancora).toBe('start')
    expect(loculValorii(linie([35, 20], [60, 60]), '0.007702', L, c, { x0: 38, x1: 120, y0: 50, y1: 68 }).ancora).toBe('end')
  })

  it('gradația pasului curent este mereu pe axă, fără vecina peste care ar cădea', () => {
    const toate = Array.from({ length: 13 }, (_, k) => k)
    expect(gradatiiX(toate, undefined, 14)).toEqual([0, 2, 4, 6, 8, 10, 12])
    expect(gradatiiX(toate, 6, 14)).toEqual([0, 2, 4, 6, 8, 10, 12])
    // 7 ar cădea peste 6 și peste 8, la 14 px de el; la 20 px încap
    expect(gradatiiX(toate, 7, 14)).toEqual([0, 2, 4, 7, 10, 12])
    expect(gradatiiX(toate, 7, 20)).toEqual([0, 2, 4, 6, 7, 8, 10, 12])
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

  it('dreptele paralele, cele apropiate și ecuația fără coeficienți nu se adună', async () => {
    expect(await etichete(ecuatii([1, 2, 4], [1, 2.05, 4]))).toEqual(['ec. 1', 'ec. 2'])
    expect(await etichete(ecuatii([1, 1, 1], [2, 2, 4]))).toEqual(['ec. 1', 'ec. 2'])
    expect(await etichete(ecuatii([1, 2, 4], [0, 0, 0]))).toEqual(['ec. 1'])
  })
})

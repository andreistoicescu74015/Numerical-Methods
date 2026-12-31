// @vitest-environment jsdom
// Desenele în plan ale fișelor: ajutoarele din src/biblioteca/plan.ts dau, la fiecare pas, aceleași forme ca
// desenul după fel al înregistrărilor vechi, iar componenta le desenează cu aceleași numere, cu legenda scrisă
// de fișă.
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, describe, expect, it } from 'vitest'
import { algoritm } from '../src/biblioteca'
import type { Forma, Punct, Scena, Text, Valori } from '../src/biblioteca/fisa'
import { celeMaiMiciPatrate, drumulAproximarilor, reflexia, vectorPeCerc } from '../src/biblioteca/plan'
import { Geometrie, areGeometrie, type FelGeometrie } from '../src/componente/Geometrie'
import { moment } from '../src/moment'
import { urma, type Intrari } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { Preferinte } from '../src/preferinte'
import { TIPARE, greseliText, netradus } from './tipare'

const t = (ro: string, en: string): Text => ({ ro, en })

const LEGENDA_SISTEM = {
  data: t('ecuațiile, ca drepte', 'the equations, as lines'),
  curent: t('aproximarea curentă este', 'the current approximation is'),
  vechi: t('drumul aproximărilor, de la pornire', 'the path of the approximations, from the start'),
  rezultat: t('soluția,', 'the solution,'),
}
const TITLU_SISTEM = t('drumul aproximărilor printre dreptele ecuațiilor', 'the path of the approximations among the lines of the equations')
const LEGENDA_Y = { curent: t('y la pasul curent este', 'y at the current step is'), vechi: t('y la pașii dinainte', 'y at the earlier steps') }

// Scenele celor șapte algoritmi cu desen, scrise ca în fișele lor.
const SCENE: Record<string, Scena[]> = {
  JACOBI: [
    {
      titlu: TITLU_SISTEM,
      text: t(
        'Fiecare ecuație a_i1 x₁ + a_i2 x₂ = b_i este o dreaptă; când sistemul are o singură soluție, ea este punctul în care se taie cele două. Punctele sunt aproximările x de la pornire până la pasul curent; la Jacobi, o trecere schimbă ambele componente deodată.',
        'Each equation a_i1 x₁ + a_i2 x₂ = b_i is a line; when the system has a single solution, it is the point where the two lines meet. The dots are the approximations x from the start up to the current step; in Jacobi, one sweep changes both components at once.',
      ),
      legenda: LEGENDA_SISTEM,
      forme: drumulAproximarilor('A', 'b', 'x'),
    },
  ],
  GS: [
    {
      titlu: TITLU_SISTEM,
      text: t(
        'Fiecare ecuație a_i1 x₁ + a_i2 x₂ = b_i este o dreaptă; când sistemul are o singură soluție, ea este punctul în care se taie cele două. La Gauss-Seidel, x₁ se schimbă înaintea lui x₂, deci drumul merge orizontal, apoi vertical: fiecare mișcare duce x pe dreapta unei ecuații.',
        'Each equation a_i1 x₁ + a_i2 x₂ = b_i is a line; when the system has a single solution, it is the point where the two lines meet. In Gauss-Seidel, x₁ changes before x₂, so the path goes horizontally, then vertically: each move takes x onto the line of one equation.',
      ),
      legenda: LEGENDA_SISTEM,
      forme: drumulAproximarilor('A', 'b', 'x'),
    },
  ],
  KACZMARZ: [
    {
      titlu: TITLU_SISTEM,
      text: t(
        'Fiecare ecuație a_i1 x₁ + a_i2 x₂ = b_i este o dreaptă; când sistemul are o singură soluție, ea este punctul prin care trec toate dreptele. La Kaczmarz, fiecare pas duce x pe dreapta unei ecuații pe drumul cel mai scurt, adică perpendicular pe ea.',
        'Each equation a_i1 x₁ + a_i2 x₂ = b_i is a line; when the system has a single solution, it is the point through which all the lines pass. In Kaczmarz, each step takes x onto the line of one equation along the shortest path, that is perpendicular to it.',
      ),
      legenda: LEGENDA_SISTEM,
      forme: drumulAproximarilor('A', 'b', 'x'),
    },
  ],
  SQR: [
    {
      titlu: t('soluția CMMP printre dreptele ecuațiilor', 'the least squares solution among the lines of the equations'),
      text: t(
        'Fiecare ecuație a_i1 x₁ + a_i2 x₂ = b_i este o dreaptă. Cu m > n dreptele nu trec, de regulă, prin același punct, deci sistemul nu are soluție. Când coloanele lui A sunt liniar independente, un singur punct face ‖b − Ax‖ cât mai mic: soluția CMMP x*, cercul gol, calculată aici separat. Punctul plin apare când algoritmul a calculat x. În Rᵐ, Ax* este proiecția ortogonală a lui b pe Im A.',
        'Each equation a_i1 x₁ + a_i2 x₂ = b_i is a line. With m > n the lines do not, as a rule, pass through one point, so the system has no solution. When the columns of A are linearly independent, a single point makes ‖b − Ax‖ as small as possible: the least squares solution x*, the hollow circle, computed here separately. The filled dot appears when the algorithm has computed x. In Rᵐ, Ax* is the orthogonal projection of b onto Im A.',
      ),
      legenda: {
        data: t('ecuațiile, ca drepte', 'the equations, as lines'),
        curent: t('x calculat de algoritm:', 'x computed by the algorithm:'),
        rezultat: t('soluția CMMP x*,', 'the least squares solution x*,'),
      },
      forme: celeMaiMiciPatrate('A', 'b', 'x'),
    },
  ],
  RFG: [
    {
      titlu: t('reflexia lui x', 'the reflection of x'),
      text: t(
        'Reflectorul oglindește x față de dreapta întreruptă, perpendiculară pe vectorul Householder u (săgeata punctată). Aici u este desenat ca x + σe₁, iar algoritmul îl ține împărțit la σ: dreapta pe care stă este aceeași. Imaginea U₁x = (−σ, 0) este pe axa x₁, deci a doua componentă a devenit zero. Oglinda, u și imaginea apar când algoritmul a calculat β.',
        'The reflector mirrors x across the dashed line, perpendicular to the Householder vector u (the dotted arrow). Here u is drawn as x + σe₁, while the algorithm keeps it divided by σ: the line it lies on is the same. The image U₁x = (−σ, 0) is on the x₁ axis, so the second component has become zero. The mirror, u and the image appear when the algorithm has computed β.',
      ),
      legenda: { ajutor: t('dreapta față de care oglindește reflectorul', 'the line the reflector mirrors across') },
      forme: reflexia('x', 'k', 'β'),
    },
  ],
  MP: [
    {
      titlu: t('y pe cercul unitate', 'y on the unit circle'),
      text: t(
        'y are norma 1, deci vârful lui stă pe cercul de rază 1. Linia plină este direcția vectorului propriu dominant, iar cea întreruptă, a celuilalt vector propriu. Dacă pornirea are o componentă pe linia plină, y se rotește spre ea; când λ₁ < 0, y își schimbă și sensul la fiecare iterație.',
        'y has norm 1, so its tip sits on the circle of radius 1. The solid line is the direction of the dominant eigenvector, and the dashed one that of the other eigenvector. If the start has a component along the solid line, y turns towards it; when λ₁ < 0, the sense of y also flips at every iteration.',
      ),
      legenda: { rezultat: t('direcția vectorului propriu dominant', 'the direction of the dominant eigenvector'), ...LEGENDA_Y },
      forme: vectorPeCerc('A', 'y', 'cuDominanta'),
    },
    {
      titlu: t('y pe cercul unitate, fără valoare proprie dominantă', 'y on the unit circle, with no dominant eigenvalue'),
      text: t(
        'y are norma 1, deci vârful lui stă pe cercul de rază 1. A nu are o valoare proprie dominantă, deci ipoteza metodei puterii nu este îndeplinită: y poate să nu se apropie de nicio direcție.',
        'y has norm 1, so its tip sits on the circle of radius 1. A has no dominant eigenvalue, so the hypothesis of the power method does not hold: y may not approach any direction.',
      ),
      legenda: LEGENDA_Y,
      forme: vectorPeCerc('A', 'y', 'faraDominanta'),
    },
  ],
  MPI: [
    {
      titlu: t('y pe cercul unitate', 'y on the unit circle'),
      text: t(
        'y are norma 1, deci vârful lui stă pe cercul de rază 1. Liniile sunt direcțiile vectorilor proprii; când A are o valoare proprie dominantă, linia plină este a ei. Dacă iterația converge, y se apropie de vectorul propriu al valorii proprii de care se apropie μ, care poate fi oricare dintre cele două.',
        'y has norm 1, so its tip sits on the circle of radius 1. The lines are the directions of the eigenvectors; when A has a dominant eigenvalue, the solid line is the one of that eigenvalue. If the iteration converges, y approaches the eigenvector of the eigenvalue that μ approaches, which can be either of the two.',
      ),
      legenda: { rezultat: t('direcțiile vectorilor proprii', 'the directions of the eigenvectors'), ...LEGENDA_Y },
      forme: vectorPeCerc('A', 'y', 'propriiReale'),
    },
    {
      titlu: t('y pe cercul unitate, cu valori proprii complexe', 'y on the unit circle, with complex eigenvalues'),
      text: t(
        'y are norma 1, deci vârful lui stă pe cercul de rază 1. A nu are valori proprii reale, deci nu există vectori proprii reali spre care y să se întoarcă, iar iterația nu converge.',
        'y has norm 1, so its tip sits on the circle of radius 1. A has no real eigenvalues, so there are no real eigenvectors for y to turn towards, and the iteration does not converge.',
      ),
      legenda: LEGENDA_Y,
      forme: vectorPeCerc('A', 'y', 'propriiComplexe'),
    },
  ],
}

// Felul desenului vechi și, pe lângă exemplul și contraexemplele din bibliotecă, intrări care ajung în fiecare caz
// al desenului: exemplele unora nu au două necunoscute.
const FEL: Record<string, { fel: FelGeometrie; plan: Valori[] }> = {
  JACOBI: { fel: 'jacobi', plan: [{ A: [[2, 1], [4, 2]], b: [3, 5], x: [0, 0], tol: 1e-6, maxiter: 4 }] },
  GS: { fel: 'gs', plan: [{ A: [[4, 1], [1, 3]], b: [1, 2], x: [40, -30], tol: 1e-6, maxiter: 50 }] },
  KACZMARZ: { fel: 'kaczmarz', plan: [{ A: [[1, 1], [1, -1], [2, 1]], b: [3, -1, 4], x: [0, 0], tol: 1e-6, maxiter: 50 }] },
  SQR: { fel: 'cmmp', plan: [{ A: [[1, 1], [1, 2], [1, 3], [1, 4]], b: [2, 1, 4, 3] }, { A: [[1, 2], [1, 2], [2, 4]], b: [1, 2, 3] }] },
  RFG: { fel: 'reflector', plan: [[3, 4], [-3, 4], [0, 2], [2, 0], [0, 0], [-1, -0.5]].map((x) => ({ x, k: 1 })) },
  MP: {
    fel: 'putere',
    plan: [
      { A: [[2, 1], [1, 2]], y: [1, 0], tol: 1e-6, maxiter: 50 },
      { A: [[-3, 1], [0, 1]], y: [2, 1], tol: 1e-6, maxiter: 50 },
      { A: [[1, 0], [0, 5]], y: [1, 1], tol: 1e-6, maxiter: 50 },
      { A: [[3, 0], [2, 1]], y: [0, 1], tol: 1e-6, maxiter: 50 },
      { A: [[0, -1], [1, 0]], y: [1, 0], tol: 1e-6, maxiter: 5 },
      { A: [[2, 1], [0, 2]], y: [1, 1], tol: 1e-6, maxiter: 5 },
      { A: [[3, 0], [0, 3]], y: [1, 2], tol: 1e-6, maxiter: 5 },
      { A: [[0, 1], [0, 0]], y: [1, 1], tol: 1e-6, maxiter: 5 },
    ],
  },
  MPI: {
    fel: 'putereInversa',
    plan: [
      { A: [[2, 1], [1, 3]], y: [1, 0], tol: 1e-6, maxiter: 50 },
      { A: [[2, 1], [1, 2]], y: [1, 0], tol: 1e-6, maxiter: 5 },
      { A: [[0, 1], [1, 0]], y: [2, 1], tol: 1e-6, maxiter: 20 },
      { A: [[0, -1], [1, 0]], y: [1, 0], tol: 1e-6, maxiter: 5 },
      { A: [[2, 1], [1, 3]], y: [0, 0], tol: 1e-6, maxiter: 50 },
      { A: [[2, 1], [0, 2]], y: [1, 1], tol: 1e-6, maxiter: 5 },
      { A: [[3, 0], [0, 3]], y: [1, 2], tol: 1e-6, maxiter: 5 },
    ],
  },
}

function ruleaza(id: string, valori: Valori) {
  const program = parseaza(algoritm(id)!.sursa)
  return { program, rez: urma(program, valori as Intrari), intrari: valori as Intrari }
}
type Rulare = ReturnType<typeof ruleaza>
const forme = (id: string, r: Rulare, k: number): (Forma[] | null)[] => SCENE[id].map((s) => s.forme(moment({}, r.program, r.rez, r.intrari, k)))
// formele scenei care se poate desena la ultimul pas
const laSfarsit = (id: string, valori: Valori): Forma[] => {
  const r = ruleaza(id, valori)
  const pline = forme(id, r, r.rez.pasi.length - 1).filter((f) => f !== null)
  expect(pline).toHaveLength(1)
  return pline[0]
}

const html = (fel: FelGeometrie | Scena[], r: Rulare, k: number, ascuns = false): string =>
  renderToStaticMarkup(
    <Preferinte>
      <Geometrie fel={fel} {...r} k={k} ascuns={ascuns} />
    </Preferinte>,
  )
const desen = (...a: Parameters<typeof html>): HTMLElement => {
  const gazda = document.createElement('div')
  gazda.innerHTML = html(...a)
  return gazda
}
const eticheta = (g: HTMLElement) => g.querySelector('svg')!.getAttribute('aria-label')
const legenda = (g: HTMLElement) => [...g.querySelectorAll('li')].map((l) => l.textContent!.trim())

beforeEach(() => {
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  window.history.replaceState(null, '', '/')
})

// Se scoate odată cu desenul după fel din Geometrie.tsx.
describe('la fiecare pas, scena dă desenul de azi', () => {
  // clasa de azi a unei forme și cea după fel și rol
  const CLASE: Record<string, string> = {
    dreapta: 'dreapta data', oglinda: 'dreapta constructie', propriu: 'dreapta rezultat', 'propriu al-doilea': 'dreapta rezultat', drum: 'franta vechi', cerc: 'cerc constructie',
    punct: 'punct vechi', 'punct afara': 'punct vechi afara', 'sageata veche': 'sageata vechi', 'gradatie eticheta-dreapta': 'gradatie',
    'sageata intrare': 'sageata data', 'varf intrare': 'varf data', 'sageata imagine': 'sageata rezultat', 'varf imagine': 'varf rezultat', 'sageata householder': 'sageata constructie', 'varf householder': 'varf constructie',
  }
  // Elementele desenului, în ordine, cu numerele până la a milioana parte dintr-un pixel. Se citesc din HTML ca
  // text: sunt mii de desene.
  type Element = { tag: string; clasa: string; text: string } & Partial<Record<'x1' | 'y1' | 'x2' | 'y2', string>>
  const elemente = (html: string) =>
    [...html.slice(html.indexOf('<svg'), html.indexOf('</svg>')).matchAll(/<(\w+)([^>]*)>([^<]*)/g)].slice(1).map(([, tag, atribute, text]): Element => {
      const { class: clasa = '', ...rest } = Object.fromEntries([...atribute.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, nume, v]) => [nume, v.replace(/-?\d+(\.\d+)?(e-?\d+)?/g, (x) => (Math.round(Number(x) * 1e6) / 1e6 + 0).toString())]))
      return { tag, clasa: CLASE[clasa] ?? clasa, text, ...rest }
    })
  const afara = (html: string) => html.match(/role="status">([^<]*)/)?.[1]
  // Oglinda de azi trece de marginile desenului, iar cea nouă se oprește la ele: aceeași dreaptă, alte capete.
  const eOglinda = (e: Element) => e.clasa === 'dreapta constructie'
  const dreapta = (e: Element): Punct => {
    const [x, y] = [Number(e.x2) - Number(e.x1), Number(e.y2) - Number(e.y1)]
    const n = Math.hypot(x, y) * (x < 0 || (Math.abs(x) < 1e-6 && y < 0) ? -1 : 1)
    return [x / n, y / n]
  }

  // Desenului de azi îi lipsesc ecuații la drepte paralele (coloane dependente), deși legenda și textul vorbesc de ele:
  // fără o soluție în jurul căreia să se facă cadrul, el cuprinde doar originea și drumul lui x. La JACOBI și KACZMARZ
  // din x = 0, primul pas nu are nicio dreaptă, iar KACZMARZ nu o arată pe a doua până nu ajunge la ea. La SQR, x
  // lipsește până la sfârșit, deci și dreptele. Pașii aceștia nu se compară: cadrul este altul, deci și numerele.
  const paralele = (A: number[][]) => A.every((l) => A.every((q) => Math.abs(l[0] * q[1] - l[1] * q[0]) < 1e-12))

  // O valoare proprie dublă are o singură direcție, sau pe toate (A = λI). Desenul de azi nu pune niciuna la MP, unde
  // scrie că nu există o valoare dominantă, iar la MPI o pune de două ori, ca și cum ar fi doi vectori proprii. Aici se
  // compară celelalte forme, iar direcțiile se numără.
  const directiiDubla = (id: string, A: number[][]): number | null => {
    if (!id.startsWith('MP')) return null
    const [[p, q], [r, s]] = A
    if ((p - s) ** 2 + 4 * q * r !== 0) return null
    return (q === 0 && r === 0) || (id === 'MP' && p + s === 0) ? 0 : 1
  }
  const eDirectie = (e: Element) => e.clasa === 'dreapta rezultat'

  for (const [id, { fel, plan }] of Object.entries(FEL))
    it(id, () => {
      const a = algoritm(id)!
      const dinBiblioteca: Valori[] = [Object.fromEntries(a.intrari.map((i) => [i.nume, i.exemplu])) as Valori, ...(a.contraexemple ?? []).map((e) => e.valori as Valori)]
      let desenate = 0
      let faraEcuatii = 0
      for (const valori of [...dinBiblioteca, ...plan]) {
        const r = ruleaza(id, valori)
        const are = areGeometrie(fel, r.intrari, r.program, r.rez)
        expect(areGeometrie(SCENE[id], r.intrari, r.program, r.rez), JSON.stringify(valori)).toBe(are)
        const A = valori.A as number[][]
        if (!are) continue
        const directii = directiiDubla(id, A)
        // mulți pași nu schimbă desenul: o pereche deja comparată nu se mai compară
        const vazute = new Set<string>()
        for (let k = 0; k < r.rez.pasi.length; k++)
          for (const ascuns of [false, true]) {
            const [vechi, nou] = [html(fel, r, k, ascuns), html(SCENE[id], r, k, ascuns)]
            if (vazute.has(vechi + nou)) continue
            vazute.add(vechi + nou)
            const unde = `${JSON.stringify(valori)}, pasul ${k + 1}${ascuns ? ', ascuns' : ''}`
            const [ev, en] = [elemente(vechi), elemente(nou)]
            const [restV, restN] = [ev, en].map((l) => l.filter((e) => !eOglinda(e) && (directii === null || !eDirectie(e))))
            if (directii !== null) {
              expect(en.filter(eDirectie), unde).toHaveLength(directii)
              if (id === 'MPI' && directii > 0) expect(en.filter(eDirectie)[0], unde).toEqual(ev.filter(eDirectie)[0])
            }
            expect(ev.length, unde).toBeGreaterThan(3)
            const ecuatii = (l: Element[]) => l.filter((e) => e.clasa === 'dreapta data').length
            const cate = ['putere', 'putereInversa', 'reflector'].includes(fel) ? 0 : A.filter((l) => l.some((x) => x !== 0)).length
            expect(ecuatii(en), unde).toBe(cate)
            if (ecuatii(ev) < cate) {
              expect(paralele(A), unde).toBe(true)
              faraEcuatii++
              continue
            }
            expect(restN, unde).toHaveLength(restV.length)
            restN.forEach((e, i) => expect(JSON.stringify(e), unde).toBe(JSON.stringify(restV[i])))
            const [ov, on] = [ev.filter(eOglinda), en.filter(eOglinda)]
            expect(on, unde).toHaveLength(ov.length)
            ov.forEach((o, i) => {
              dreapta(o).forEach((x, j) => expect(dreapta(on[i])[j], unde).toBeCloseTo(x, 5))
              // amândouă trec prin origine
              const axa = (tag: 'x1' | 'y1') => Number(ev.filter((e) => e.clasa === 'axa').map((e) => e[tag])[tag === 'y1' ? 0 : 1])
              const [x, y] = [axa('x1') - Number(on[i].x1), axa('y1') - Number(on[i].y1)]
              expect(x * dreapta(o)[1] - y * dreapta(o)[0], unde).toBeCloseTo(0, 3)
            })
            expect(afara(nou), unde).toBe(afara(vechi))
            desenate++
          }
      }
      expect(desenate).toBeGreaterThan(4)
      expect(faraEcuatii > 0).toBe(['JACOBI', 'KACZMARZ', 'SQR'].includes(id))
    })
})

describe('formele, cu numerele lor', () => {
  const puncte = (f: Forma[], rol: string) => f.flatMap((x) => (x.fel === 'punct' && x.rol === rol ? [x.la] : []))

  it('drumul aproximărilor: pornirea, fiecare schimbare a lui x și soluția', () => {
    // 2x + y = 11, 5x + 7y = 13: x ← (11 - 1)/2, y ← (13 - 5)/7
    const f = laSfarsit('JACOBI', { A: [[2, 1], [5, 7]], b: [11, 13], x: [1, 1], tol: 1e-3, maxiter: 100 })
    expect(f.filter((x) => x.fel === 'dreapta')).toEqual([{ fel: 'dreapta', a: [2, 1], b: 11, rol: 'data', nume: '1' }, { fel: 'dreapta', a: [5, 7], b: 13, rol: 'data', nume: '2' }])
    expect(puncte(f, 'vechi').slice(0, 2)).toEqual([[1, 1], [5, 8 / 7]])
    const [[x, y]] = puncte(f, 'rezultat')
    expect([x, y]).toEqual([expect.closeTo(64 / 9, 10), expect.closeTo(-29 / 9, 10)])
    // drumul trece prin toate punctele, iar ultimul este cel curent
    expect(f.flatMap((x) => (x.fel === 'linie' ? x.puncte : []))).toEqual([...puncte(f, 'vechi'), ...puncte(f, 'curent')])
  })

  it('un sistem fără soluție nu are pe desen o soluție, nici când are mai multe ecuații', () => {
    const fara = { x: [0, 0], tol: 1e-6, maxiter: 3 }
    expect(puncte(laSfarsit('KACZMARZ', { A: [[1, 1], [1, 1]], b: [1, 3], ...fara }), 'rezultat')).toEqual([])
    expect(puncte(laSfarsit('KACZMARZ', { A: [[1, 0], [0, 1], [1, 1]], b: [1, 1, 3], ...fara }), 'rezultat')).toEqual([])
    expect(puncte(laSfarsit('KACZMARZ', { A: [[1, 0], [0, 1], [1, 1]], b: [1, 1, 2], ...fara }), 'rezultat')).toEqual([[expect.closeTo(1, 12), expect.closeTo(1, 12)]])
  })

  it('elementele mici nu trec drept coloane dependente, iar cele mari nu ascund o dependență', () => {
    const solutie = (A: number[][], b: number[]) => puncte(laSfarsit('SQR', { A, b }), 'rezultat')
    for (const s of [1, 5e-4, 1e-8, 1e8]) {
      expect(solutie([[s, 0], [0, s], [0, 0]], [s, 2 * s, s]), `${s}`).toEqual([[expect.closeTo(1, 10), expect.closeTo(2, 10)]])
      const r = ruleaza('SQR', { A: [[s, 2 * s], [s, 2 * s], [2 * s, 4 * s]], b: [1, 2, 3] })
      expect(puncte(forme('SQR', r, 0)[0]!, 'rezultat'), `${s}`).toEqual([])
    }
    // o coloană nulă
    expect(puncte(forme('SQR', ruleaza('SQR', { A: [[1, 0], [2, 0], [2, 0]], b: [1, 2, 3] }), 0)[0]!, 'rezultat')).toEqual([])
  })

  it('CMMP: x apare când are amândouă componentele, peste soluția calculată separat', () => {
    const r = ruleaza('SQR', { A: [[2, 3], [-1, 1], [2, -1]], b: [1, 2, 3] })
    const curent = r.rez.pasi.map((_, k) => puncte(forme('SQR', r, k)[0]!, 'curent'))
    const scrieri = r.rez.pasi.flatMap((p, k) => (p.scrieri.some((w) => w.nume === 'x') ? [k] : []))
    expect(scrieri).toHaveLength(2)
    expect(curent.findIndex((c) => c.length > 0)).toBe(scrieri[1])
    expect(curent.at(-1)).toEqual([[expect.closeTo(2 / 3, 12), expect.closeTo(0, 12)]])
    expect(puncte(forme('SQR', r, 0)[0]!, 'rezultat')).toEqual([[expect.closeTo(2 / 3, 12), expect.closeTo(0, 12)]])
  })

  it('reflexia: imaginea lui (3, 4) este (-5, 0), iar oglinda este perpendiculară pe u = (8, 4)', () => {
    expect(laSfarsit('RFG', { x: [3, 4], k: 1 })).toEqual([
      { fel: 'dreapta', a: [8, 4], b: 0, rol: 'ajutor' },
      { fel: 'vector', la: [3, 4], rol: 'data', nume: 'x' },
      { fel: 'vector', la: [-5, 0], rol: 'rezultat', nume: 'U₁x' },
      { fel: 'vector', la: [8, 4], rol: 'ajutor', nume: 'u' },
    ])
  })

  const directii = (id: string, A: number[][], y = [1, 0.5]) => {
    const r = ruleaza(id, { A, y, tol: 1e-6, maxiter: 5 })
    return forme(id, r, 0).map((f) => f && f.flatMap((x) => (x.fel === 'dreapta' ? [[x.a[1], -x.a[0]]] : [])))
  }
  const u = Math.SQRT1_2

  it('direcțiile proprii: cea dominantă prima; fără o valoare dominantă, a doua scenă, fără direcții', () => {
    const aproape = (d: number[][]) => d.map((v) => v.map((x) => expect.closeTo(x, 10)))
    expect(directii('MP', [[2, 1], [1, 2]])).toEqual([aproape([[u, u], [u, -u]]), null])
    expect(directii('MP', [[1, 0], [0, -4]])).toEqual([aproape([[0, 1], [1, 0]]), null])
    expect(directii('MP', [[2e-10, 1e-10], [1e-10, 2e-10]])).toEqual([aproape([[u, u], [u, -u]]), null])
    expect(directii('MP', [[0, 1], [1, 0]])).toEqual([null, []])
    expect(directii('MP', [[0, -1], [1, 0]])).toEqual([null, []])
    // metoda puterii inverse are nevoie doar de valori proprii reale
    expect(directii('MPI', [[0, 1], [1, 0]])).toEqual([aproape([[u, u], [u, -u]]), null])
    expect(directii('MPI', [[0, -1], [1, 0]])).toEqual([null, []])
  })

  it('o valoare proprie dublă este dominantă, dacă nu este 0: o singură direcție, sau niciuna când le are pe toate', () => {
    expect(directii('MP', [[2, 1], [0, 2]])).toEqual([[[1, expect.closeTo(0, 12)]], null])
    // 0.3 și 0.1 nu se scriu exact, iar discriminantul lor iese aproape 0
    expect(directii('MP', [[0.3, 0.1], [-0.1, 0.1]])).toEqual([[[expect.closeTo(u, 6), expect.closeTo(-u, 6)]], null])
    expect(directii('MP', [[2, 0], [0, 2]])).toEqual([[], null])
    expect(directii('MP', [[0, 1], [0, 0]])).toEqual([null, []])
  })
})

describe('componenta', () => {
  const EXEMPLU = { A: [[2, 1], [1, 3]], b: [5, 10], x: [0, 0], tol: 1e-3, maxiter: 100 }

  it('scrie coordonatele după textul din legendă al rolurilor cu un singur loc, în ambele limbi', async () => {
    const r = ruleaza('KACZMARZ', EXEMPLU)
    const g = desen(SCENE.KACZMARZ, r, r.rez.pasi.length - 1)
    expect(legenda(g)).toEqual(['ecuațiile, ca drepte', 'aproximarea curentă este (1.01, 3)', 'drumul aproximărilor, de la pornire', 'soluția, (1, 3)'])
    expect(eticheta(g)).toBe('aproximarea curentă este (1.01, 3)')
    expect([...g.querySelectorAll('svg g text')].map((x) => x.textContent)).toEqual(['ec. 1', 'ec. 2'])
    localStorage.setItem('mn.limba', 'en')
    const en = desen(SCENE.KACZMARZ, r, r.rez.pasi.length - 1)
    expect(legenda(en)).toEqual(['the equations, as lines', 'the current approximation is (1.01, 3)', 'the path of the approximations, from the start', 'the solution, (1, 3)'])
    expect(eticheta(en)).toBe('the current approximation is (1.01, 3)')
    expect([...en.querySelectorAll('svg g text')].map((x) => x.textContent)).toEqual(['eq. 1', 'eq. 2'])
  })

  it('un rol care nu este pe desen nu are rând în legendă, iar descrierea fără un punct curent este textul scenei', () => {
    const r = ruleaza('SQR', { A: [[2, 3], [-1, 1], [2, -1]], b: [1, 2, 3] })
    const inceput = desen(SCENE.SQR, r, 0)
    expect(legenda(inceput)).toEqual(['ecuațiile, ca drepte', 'soluția CMMP x*, (0.667, 0)'])
    expect(eticheta(inceput)).toBe(SCENE.SQR[0].text.ro)
    const sfarsit = desen(SCENE.SQR, r, r.rez.pasi.length - 1)
    expect(legenda(sfarsit)).toHaveLength(3)
    expect(eticheta(sfarsit)).toContain('x calculat de algoritm: (0.667,')
    // la pornire nu există încă un drum
    expect(legenda(desen(SCENE.KACZMARZ, ruleaza('KACZMARZ', EXEMPLU), 0))).toEqual(['ecuațiile, ca drepte', 'aproximarea curentă este (0, 0)', 'soluția, (1, 3)'])
  })

  it('cât timp rezultatul pasului este ascuns, desenul este cel de dinaintea lui', () => {
    const r = ruleaza('KACZMARZ', EXEMPLU)
    const k = r.rez.pasi.findIndex((p) => p.noi?.x || p.scrieri.some((w) => w.nume === 'x'))
    expect(eticheta(desen(SCENE.KACZMARZ, r, k, true))).toBe('aproximarea curentă este (0, 0)')
    expect(eticheta(desen(SCENE.KACZMARZ, r, k))).not.toBe('aproximarea curentă este (0, 0)')
    // la primul pas, vectorul de pornire, înainte de normare
    const mp = ruleaza('MP', { A: [[2, 1], [1, 2]], y: [3, 0], tol: 1e-6, maxiter: 5 })
    expect(desen(SCENE.MP, mp, 0, true).querySelectorAll('svg .sageata')).toHaveLength(1)
    expect(desen(SCENE.MP, mp, 0).querySelectorAll('svg .sageata')).toHaveLength(2)
    // un singur vector dinainte nu își scrie locul: la pasul următor sunt mai mulți
    expect(legenda(desen(SCENE.MP, mp, 0))).toEqual(['direcția vectorului propriu dominant', 'y la pasul curent este (1, 0)', 'y la pașii dinainte'])
  })

  it('dintre două scene se desenează cele cu forme, iar titlul apare doar când sunt mai multe', () => {
    const r = ruleaza('MP', { A: [[0, 1], [1, 0]], y: [1, 0], tol: 1e-6, maxiter: 5 })
    const una = desen(SCENE.MP, r, 3)
    expect(una.querySelectorAll('svg')).toHaveLength(1)
    expect(una.querySelector('p')!.textContent).toBe(SCENE.MP[1].text.ro)
    expect(una.querySelector('.titlu-scena')).toBeNull()
    const doua = desen([SCENE.MP[1], { ...SCENE.MP[1], titlu: t('încă un desen', 'one more drawing') }], r, 3)
    expect([...doua.querySelectorAll('.titlu-scena')].map((x) => x.textContent)).toEqual([SCENE.MP[1].titlu.ro, 'încă un desen'])
    expect(areGeometrie([SCENE.MP[0]], r.intrari, r.program, r.rez)).toBe(false)
  })

  it('o aproximare care iese din desen este un pătrat gol pe margine, cu locul ei scris dedesubt', () => {
    const r = ruleaza('JACOBI', { A: [[1, 2], [3, 1]], b: [3, 4], x: [0, 0], tol: 1e-6, maxiter: 30 })
    const g = desen(SCENE.JACOBI, r, r.rez.pasi.length - 1)
    const p = g.querySelector('rect.punct.curent.afara')!
    const [x, y] = ['x', 'y'].map((a) => Number(p.getAttribute(a)) + 4)
    expect(Math.min(x, 360 - x, y, 300 - y)).toBeLessThan(10)
    expect(Math.min(x, 360 - x, y, 300 - y)).toBeGreaterThan(0)
    expect(g.querySelector('p.afara')!.textContent).toMatch(/^Aproximarea curentă, \(.*\d{9}, .*\), a ieșit din desen/)
  })

  it('fiecare ecuație se vede la fiecare pas, și când dreptele sunt paralele sau departe de origine', () => {
    const pornire = { x: [0, 0], tol: 1e-6, maxiter: 4 }
    const cazuri: [string, Valori, number][] = [
      ['KACZMARZ', { A: [[1, 1], [1, 1]], b: [1, 3], ...pornire }, 2],
      ['KACZMARZ', { A: [[1, 2], [0, 0]], b: [5, 0], ...pornire }, 1],
      ['JACOBI', { A: [[2, 1], [4, 2]], b: [3, 5], ...pornire }, 2],
      ['JACOBI', { A: [[2, 1], [4, 2]], b: [3, 5], ...pornire, x: [30, -20] }, 2],
      ['SQR', { A: [[1, 0], [2, 0], [2, 0]], b: [1, 2, 3] }, 3],
      ['SQR', { A: [[3, 1], [1, 1 / 3], [1, 1 / 3]], b: [1, 2, 3] }, 3],
      ['SQR', { A: [[1, 1], [2, 2], [3, 3]], b: [0, 0, 0] }, 3],
      // soluția CMMP este în origine, iar dreptele sunt la 100 de ea
      ['SQR', { A: [[1, 0], [-1, 0], [0, 1], [0, -1]], b: [100, 100, 100, 100] }, 4],
    ]
    for (const [id, valori, cate] of cazuri) {
      const r = ruleaza(id, valori)
      for (let k = 0; k < r.rez.pasi.length; k++) {
        const linii = [...desen(SCENE[id], r, k).querySelectorAll('svg line.dreapta')]
        expect(linii, `${JSON.stringify(valori)}, pasul ${k + 1}`).toHaveLength(cate)
        for (const l of linii) expect(Math.hypot(...['x', 'y'].map((a) => Number(l.getAttribute(`${a}1`)) - Number(l.getAttribute(`${a}2`)))), JSON.stringify(valori)).toBeGreaterThan(100)
      }
    }
  })

  it('o dreaptă care trece prin două colțuri ale desenului se vede toată', () => {
    // cadrul este de 6/5 ori mai lat decât înalt, iar o dreaptă prin mijloc cu panta -5/6 îl taie în colțuri
    const s: Scena = { titlu: t('a', 'a'), text: t('a', 'a'), forme: () => [{ fel: 'punct', la: [1, 1], rol: 'data' }, { fel: 'punct', la: [-1, -1], rol: 'data' }, { fel: 'dreapta', a: [5, 6], b: 0, rol: 'data' }] }
    const l = desen([s], ruleaza('KACZMARZ', EXEMPLU), 0).querySelector('line.dreapta')!
    expect(['x1', 'y1', 'x2', 'y2'].map((a) => Math.round(Number(l.getAttribute(a))))).toEqual([0, 0, 360, 300])
  })

  it('fiecare fel de formă, cu fiecare rol, se desenează în cadru', async () => {
    const ROLURI = ['data', 'curent', 'vechi', 'rezultat', 'ajutor'] as const
    const toate = ROLURI.flatMap((rol): Forma[] => [
      { fel: 'punct', la: [2, 1], rol },
      { fel: 'vector', din: [1, 1], la: [3, 2], rol, nume: 'v' },
      { fel: 'dreapta', a: [1, 2], b: 2, rol, nume: 'd' },
      { fel: 'linie', puncte: [[0, 0], [5, 1], [2, 6]], rol },
      { fel: 'cerc', centru: [1, 0], raza: 2, rol },
    ])
    const gazda = document.createElement('div')
    const r = ruleaza('KACZMARZ', EXEMPLU)
    await act(async () => {
      createRoot(gazda).render(
        <Preferinte>
          <Geometrie fel={[{ titlu: t('a', 'a'), text: t('a', 'a'), forme: () => toate }]} {...r} k={0} ascuns={false} />
        </Preferinte>,
      )
    })
    for (const [selector, cate] of [['.punct', 4], ['.solutie', 1], ['.sageata', 5], ['.dreapta', 5], ['.franta', 5], ['.cerc', 5]] as const) expect(gazda.querySelectorAll(`svg ${selector}`), selector).toHaveLength(cate)
    expect(gazda.querySelector('svg .afara')).toBeNull()
    for (const p of gazda.querySelectorAll('svg polyline')) for (const xy of p.getAttribute('points')!.split(' ')) xy.split(',').forEach((v, i) => expect([Number(v) >= 0, Number(v) <= [360, 300][i]]).toEqual([true, true]))
    expect(gazda.querySelector('ul')).toBeNull()
  })
})

it('textele scenelor spun faptele ca atare, în ambele limbi', () => {
  for (const s of Object.values(SCENE).flat())
    for (const x of [s.titlu, s.text, ...Object.values(s.legenda ?? {})]) {
      for (const l of ['ro', 'en'] as const) expect(greseliText(x[l], l)).toEqual([])
      expect(netradus(x), x.ro).toBe(false)
      expect(`${x.ro} ${x.en}`).not.toMatch(TIPARE.stil)
    }
})

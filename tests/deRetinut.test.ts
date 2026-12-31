// Blocul "De reținut": ce rând vine din ce câmp al fișei și când lipsește.
import { beforeEach, describe, expect, it } from 'vitest'
import { BIBLIOTECA, algoritm, type Algoritm } from '../src/biblioteca'
import type { Fisa } from '../src/biblioteca/fisa'
import { setLimba } from '../src/motor/mesaje'
import { deRetinut } from '../src/pagina/deRetinut'

const alg = (id: string) => algoritm(id)!
const cu = (id: string, schimbare: Partial<Fisa>): Algoritm => ({ ...alg(id), fisa: { ...alg(id).fisa!, ...schimbare } })

// mesajul cu care se oprește un exemplu este în limba motorului, pe care în pagină o pune `Preferinte`
beforeEach(() => setLimba('ro'))

describe('blocul "De reținut"', () => {
  it('ce calculează, costul, precizia și bibliotecile sunt câmpurile fișei, în limba cerută', () => {
    const f = alg('GPP').fisa!
    for (const limba of ['ro', 'en'] as const) {
      const r = deRetinut(alg('GPP'), limba)
      expect([r.calculeaza, r.cost, r.precizie]).toEqual([`${f.rezumat[limba]}.`, `${f.cost[limba]}.`, f.precizie![limba]])
      expect(r.biblioteci).toBe(f.echivalent)
    }
  })

  it('"Merge pe" spune fiecare cerință și ce se întâmplă pe exemplele fișei care nu o respectă', () => {
    expect(deRetinut(alg('GPP'), 'ro').mergePe).toEqual([
      'A, n × n, nesingulară; altfel, de exemplu, ajunge la capăt, iar rezultatul trece verificarea ("matrice singulară") sau se oprește la linia 9: împărțire la zero ("singulară, cu o coloană nulă").',
    ])
    setLimba('en')
    expect(deRetinut(alg('GPP'), 'en').mergePe).toEqual([
      'A, n × n, nonsingular; otherwise, for example, it reaches the end, and the result passes the check ("singular matrix") or stops at line 9: division by zero ("singular, with a zero column").',
    ])
    setLimba('ro')
    // forma se scrie o singură dată, la prima cerință a intrării; un vector apare doar când i se cere ceva
    expect(deRetinut(alg('S_G'), 'ro').mergePe).toEqual([
      'A, n × n, nesingulară; altfel, de exemplu, se oprește la linia 15: împărțire la zero ("matrice singulară").',
      'A, cu submatricele lider principale A[k] nesingulare (A[k] = primele k linii și coloane, k = 1 : n-1); altfel, de exemplu, se oprește la linia 4: împărțire la zero ("pivot nul").',
    ])
    expect(deRetinut(alg('KACZMARZ'), 'ro').mergePe[1]).toBe(
      'b, lungime m, nenul, pentru care Ax = b are soluție; altfel, de exemplu, se oprește la linia 3: nu a convers în maxiter treceri ("sistem fără soluție") sau se oprește la linia 1: împărțire la zero ("termen liber nul").',
    )
    // exemplele care se încheie la fel stau împreună, iar unul cu cifrele lui rulează cu ele: cu 3 cifre, 1.001 este 1
    const { exemple } = alg('GPP').fisa!
    const singulara = exemple.find((e) => e.id === 'singulara')!
    const alta = { ...singulara, titlu: { ro: 'două linii egale', en: '' }, valori: { A: [[1, 1, 0], [1, 1.001, 1], [1, 1.001, 1]] } }
    const cuTrei = { ...alta, titlu: { ro: 'cu 3 cifre', en: '' }, cifre: 3 }
    expect(deRetinut(cu('GPP', { exemple: [exemple[0], singulara, alta, cuTrei] }), 'ro').mergePe[0]).toMatch(/trece verificarea \("matrice singulară", "două linii egale"\) sau se oprește la linia 9: împărțire la zero \("cu 3 cifre"\)\.$/)
    // o matrice fără nicio cerință rămâne cu forma ei
    expect(deRetinut(alg('matmul'), 'ro').mergePe).toEqual(['A, m × l.', 'B, l × n, cu atâtea linii câte coloane are A.'])
  })

  it('un exemplu care nu respectă două cerințe stă la prima, cât timp a doua are unul al ei', () => {
    // "element nenul sub diagonală" strică și triunghiul, și banda
    const [superior, , banda] = deRetinut(alg('UTRISb'), 'ro').mergePe
    expect(superior).toContain('superior triunghiulară; altfel, de exemplu, ajunge la capăt fără niciun semnal, dar rezultatul nu trece verificarea ("element nenul sub diagonală").')
    expect(banda).toBe('U, bandă; altfel, de exemplu, ajunge la capăt fără niciun semnal, dar rezultatul nu trece verificarea ("element nenul deasupra benzii").')
    const doarUnul = cu('UTRISb', { exemple: alg('UTRISb').fisa!.exemple.filter((e) => e.id !== 'element-in-afara-benzii') as Fisa['exemple'] })
    expect(deRetinut(doarUnul, 'ro').mergePe[2]).toContain('("element nenul sub diagonală")')
  })

  it('condițiile suficiente se spun doar la o metodă iterativă, unde sunt despre convergență', () => {
    expect(deRetinut(alg('JACOBI'), 'ro').mergePe.at(-1)).toMatch(/^Condiții suficiente de convergență, fiecare de ajuns singură dacă intrările respectă ce li se cere: A strict diagonal dominantă pe linii; A cu raza spectrală /)
    const [A, ...restul] = alg('JACOBI').fisa!.intrari
    const una = cu('JACOBI', { intrari: [{ ...A, ipoteze: A.ipoteze!.slice(0, 2) }, ...restul] })
    expect(deRetinut(una, 'en').mergePe.at(-1)).toBe('A sufficient condition for convergence, when the inputs meet their requirements: A strictly row diagonally dominant.')
    expect(deRetinut({ ...una, fisa: { ...una.fisa!, fel: 'direct' } }, 'ro').mergePe.at(-1)).toMatch(/^b, /)
  })

  it('rudele: întâi cele din fișă, cu ce se câștigă, apoi cele ale căror fișe vorbesc despre el, după fel', () => {
    const { fata, altele } = deRetinut(alg('GPP'), 'ro')
    const [G] = alg('GPP').fisa!.legaturi
    expect(fata).toEqual([{ ruda: alg('G'), castig: G.castig!.ro }])
    // doar cele de azi: o fișă nouă poate vorbi și ea despre GPP
    const deAzi = ['LU', 'QR', 'Gb', 'GPPb']
    expect(altele.map((x) => [x.fel, x.rude.map((a) => a.id).filter((id) => deAzi.includes(id))]).filter(([, ids]) => ids.length)).toEqual([
      ['Prin altă metodă', ['LU', 'QR', 'Gb']],
      ['Pentru o matrice cu structură', ['GPPb']],
    ])
    // o relație fără câștig scris spune ce este altfel
    expect(deRetinut(cu('GPP', { legaturi: [{ ...G, castig: undefined }] }), 'en').fata[0].castig).toBe(G.schimbare.en)
  })

  it('un rând fără câmp lipsește, iar un algoritm fără fișă rămâne cu costul', () => {
    const gol = deRetinut(cu('RFG', { precizie: undefined, echivalent: undefined }), 'ro')
    expect([gol.mergePe, gol.precizie, gol.fata, gol.biblioteci]).toEqual([[], null, [], []])
    expect(deRetinut({ ...alg('RFG'), fisa: undefined }, 'ro')).toMatchObject({ calculeaza: null, mergePe: [], cost: `${alg('RFG').cost.ro}.`, precizie: null, fata: [], biblioteci: [] })
  })

  it('la fiecare algoritm, fiecare cerință despre o matrice sau un vector are rândul ei', () => {
    for (const a of BIBLIOTECA) {
      const cerute = a.fisa!.intrari.filter((i) => i.tip !== 'scalar').flatMap((i) => (i.ipoteze ?? []).filter((h) => !h.suficienta))
      expect(deRetinut(a, 'ro').mergePe.length, a.id).toBeGreaterThanOrEqual(cerute.length)
      for (const x of [...deRetinut(a, 'ro').mergePe, ...deRetinut(a, 'en').mergePe]) expect(x, a.id).toMatch(/[^.]\.$/)
    }
  })
})

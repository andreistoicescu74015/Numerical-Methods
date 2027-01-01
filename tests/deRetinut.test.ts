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
  it('ce calculează, costul și bibliotecile sunt câmpurile fișei, în limba cerută', () => {
    const f = alg('GPP').fisa!
    for (const limba of ['ro', 'en'] as const) {
      const r = deRetinut(alg('GPP'), limba)
      expect([r.calculeaza, r.cost]).toEqual([`${f.rezumat[limba]}.`, `${f.cost[limba]}.`])
      expect(r.biblioteci).toBe(f.echivalent)
    }
  })

  it('"Când îl alegi" este câmpul fișei, în limba cerută, și lipsește fără el', () => {
    const alegere = { ro: 'Când A este nesingulară.', en: 'When A is nonsingular.' }
    expect([deRetinut(cu('GPP', { alegere }), 'ro').alegere, deRetinut(cu('GPP', { alegere }), 'en').alegere]).toEqual([alegere.ro, alegere.en])
    expect(deRetinut(cu('GPP', { alegere: undefined }), 'ro').alegere).toBeNull()
  })

  it('"Merge pe" spune fiecare cerință și ce se întâmplă pe exemplele fișei care nu o respectă', () => {
    expect(deRetinut(alg('GPP'), 'ro').mergePe).toEqual([
      'A, n × n, nesingulară; altfel, de exemplu, se termină fără niciun semnal sau se oprește la linia 9 (împărțire la zero).',
    ])
    setLimba('en')
    expect(deRetinut(alg('GPP'), 'en').mergePe).toEqual([
      'A, n × n, nonsingular; otherwise, for example, it finishes with no signal or stops at line 9 (division by zero).',
    ])
    setLimba('ro')
    // forma se scrie o singură dată, la prima cerință a intrării; un vector apare doar când i se cere ceva
    expect(deRetinut(alg('S_G'), 'ro').mergePe).toEqual([
      'A, n × n, nesingulară; altfel, de exemplu, se oprește la linia 15 (împărțire la zero).',
      'A, cu submatricele lider principale A[k] nesingulare (A[k] = primele k linii și coloane, k = 1 : n-1); altfel, de exemplu, se oprește la linia 4 (împărțire la zero).',
    ])
    expect(deRetinut(alg('KACZMARZ'), 'ro').mergePe[1]).toBe(
      'b, lungime m, nenul, pentru care Ax = b are soluție; altfel, de exemplu, se oprește la linia 3 (nu a convers în maxiter treceri) sau se oprește la linia 1 (împărțire la zero).',
    )
    // două exemple care se încheie la fel dau un singur text, iar unul cu cifrele lui rulează cu ele: cu 3 cifre, 1.001 este 1
    const { exemple } = alg('GPP').fisa!
    const singulara = exemple.find((e) => e.id === 'singulara')!
    const alta = { ...singulara, valori: { A: [[1, 1, 0], [1, 1.001, 1], [1, 1.001, 1]] } }
    const fara = (...e: typeof exemple[number][]) => deRetinut(cu('GPP', { exemple: [exemple[0], ...e] }), 'ro').mergePe[0].split('de exemplu, ')[1]
    expect(fara(singulara, alta)).toBe('se termină fără niciun semnal.')
    expect(fara()).toBeUndefined()
    // la CHOL_TRID sunt patru feluri: "sau" stă o singură dată, înaintea ultimului
    expect(deRetinut(alg('CHOL_TRID'), 'ro').mergePe[1]).toMatch(/de exemplu, se oprește la linia 5 \(.+?\), dă fără semnal un rezultat greșit, se oprește la linia 7 \(.+?\) sau se termină fără niciun semnal\.$/)
    expect(fara(singulara, { ...alta, cifre: 3 })).toBe('se termină fără niciun semnal sau se oprește la linia 9 (împărțire la zero).')
    // o matrice fără nicio cerință rămâne cu forma ei
    expect(deRetinut(alg('matmul'), 'ro').mergePe).toEqual(['A, m × l.', 'B, l × n, cu atâtea linii câte coloane are A.'])
  })

  it('un exemplu care nu respectă două cerințe stă la prima, cât timp a doua are unul al ei', () => {
    // "element nenul sub diagonală" strică și triunghiul, și banda; "element nul pe diagonală", doar diagonala
    const { exemple } = alg('UTRISb').fisa!
    const fara = (...scoase: string[]) => deRetinut(cu('UTRISb', { exemple: exemple.filter((e) => !scoase.includes(e.id)) as Fisa['exemple'] }), 'ro').mergePe
    const gresit = 'dă fără semnal un rezultat greșit.'
    expect(fara()).toEqual([`U, n × n, cu lățimea superioară a benzii q, superior triunghiulară; altfel, de exemplu, ${gresit}`, 'U, cu diagonala nenulă; altfel, de exemplu, se oprește la linia 5 (împărțire la zero).', `U, bandă; altfel, de exemplu, ${gresit}`])
    expect(fara('element-in-afara-benzii')[2]).toBe(`U, bandă; altfel, de exemplu, ${gresit}`)
    // elementul din afara benzii se înmulțește aici cu x_3 = 0, deci rezultatul iese bun: banda spune doar de exemplul ei
    const faraUrmare = exemple.map((e) => (e.id === 'element-in-afara-benzii' ? { ...e, valori: { U: [[2, 1, 5], [0, 3, 1], [0, 0, 4]], b: [3, 3, 0], q: 1 } } : e)) as Fisa['exemple']
    expect(deRetinut(cu('UTRISb', { exemple: faraUrmare }), 'ro').mergePe[2]).toBe('U, bandă; altfel, de exemplu, se termină fără niciun semnal.')
  })

  it('condițiile suficiente se spun doar la o metodă iterativă, unde sunt despre convergență', () => {
    expect(deRetinut(alg('JACOBI'), 'ro').mergePe.at(-1)).toMatch(/^Condiții suficiente de convergență, fiecare de ajuns singură dacă intrările respectă ce li se cere: A strict diagonal dominantă pe linii; A cu raza spectrală /)
    const [A, ...restul] = alg('JACOBI').fisa!.intrari
    const una = cu('JACOBI', { intrari: [{ ...A, ipoteze: A.ipoteze!.slice(0, 2) }, ...restul] })
    expect(deRetinut(una, 'en').mergePe.at(-1)).toBe('A sufficient condition for convergence, when the inputs meet their requirements: A strictly row diagonally dominant.')
    expect(deRetinut({ ...una, fisa: { ...una.fisa!, fel: 'direct' } }, 'ro').mergePe.at(-1)).toMatch(/^b, /)
  })

  it('la o metodă iterativă fără condiții de convergență spune când cerințele nu ajung', () => {
    // cele trei opriri respectă tot ce se cere: y (1, 0) sare între (1, 0) și (0, −1), iar μ poate cădea chiar pe o valoare proprie
    expect(deRetinut(alg('MPI'), 'ro').mergePe.at(-1)).toMatch(/^Cerințele nu garantează convergența: și când sunt respectate toate, algoritmul, de exemplu, se oprește la linia 23 \(.+\) sau se oprește la linia 4 \(nu a convers în maxiter iterații\)\.$/)
    // o cerință scrisă doar ca text nu se poate verifica: rândul apare doar unde ea a fost citită, altfel ar putea fi fals
    const [A, ...restul] = alg('MP').fisa!.intrari
    const { exemple } = alg('MP').fisa!
    const cuOprire = [exemple[0], { ...exemple[0], valori: { ...exemple[0].valori, maxiter: 1 }, final: 'stop' as const }] as Fisa['exemple']
    const rand = (ipoteze: typeof A.ipoteze) => deRetinut(cu('MP', { exemple: cuOprire, intrari: [{ ...A, ipoteze }, ...restul] }), 'ro').mergePe.at(-1)
    expect(rand(A.ipoteze)).toBe('Cerințele nu garantează convergența: și când sunt respectate toate, algoritmul, de exemplu, se oprește la linia 3 (nu a convers în maxiter iterații).')
    expect(rand([...A.ipoteze!, { text: { ro: 'cu elemente reale', en: 'with real entries' } }])).toMatch(/^y, /)
  })

  it('la metoda puterii, pornirea fără componentă dominantă nu trece drept bună: se termină, dar la alt vector propriu', () => {
    expect(deRetinut(alg('MP'), 'ro').mergePe.at(-1)).toMatch(/; altfel, de exemplu, dă fără semnal un rezultat greșit\.$/)
  })

  it('rudele: întâi cele din fișă, cu ce se câștigă, apoi cele ale căror fișe vorbesc despre el, după fel', () => {
    const { fata, altele } = deRetinut(alg('GPP'), 'ro')
    const [G] = alg('GPP').fisa!.legaturi
    expect(fata).toEqual([{ ruda: alg('G'), fel: 'metoda', castig: G.castig!.ro, scurt: true }])
    // doar cele de azi: o fișă nouă poate vorbi și ea despre GPP
    const deAzi = ['LU', 'QR', 'Gb', 'GPPb']
    expect(altele.map((x) => [x.fel, x.rude.map((y) => y.id).filter((id) => deAzi.includes(id))]).filter(([, ids]) => ids.length)).toEqual([
      ['Prin altă metodă', ['LU', 'QR', 'Gb']],
      ['Pentru o matrice cu structură', ['GPPb']],
    ])
    // o relație fără câștig scris spune ce este altfel
    expect(deRetinut(cu('GPP', { legaturi: [{ ...G, castig: undefined }] }), 'en').fata[0].castig).toBe(G.schimbare.en)
  })

  it('textul unei relații se vede întreg, în afară de cele citite și trecute pe listă: o fișă nouă nu își poate ascunde prețul', () => {
    const scurte = BIBLIOTECA.flatMap((a) => deRetinut(a, 'ro').fata.filter((x) => x.scurt).map((x) => [`${a.id}/${x.ruda.id}`, x.castig.split('. ').length > 1]))
    const lista = ['UTRISb/UTRIS', 'GPP/G', 'LU/G', 'CHOL/G', 'CHOL/LU', 'CHOL_TRID/CHOL', 'JACOBI/S_GPP', 'GS/S_GPP']
    // fiecare pereche de pe listă există și are ce scurta
    expect(Object.fromEntries(scurte)).toEqual(Object.fromEntries(lista.map((x) => [x, true])))
    // LU și S_LU se opresc și pe matrice nesingulare
    for (const [id, cu] of [['LU', 'GPP'], ['S_LU', 'S_GPP']]) expect(deRetinut(alg(id), 'ro').fata.find((x) => x.ruda.id === cu)).toMatchObject({ scurt: false, castig: expect.stringContaining(`dar ${id} se oprește`) })
  })

  it('un rând fără câmp lipsește, iar un algoritm fără fișă rămâne cu costul', () => {
    const gol = deRetinut(cu('RFG', { echivalent: undefined }), 'ro')
    expect([gol.mergePe, gol.fata, gol.biblioteci]).toEqual([[], [], []])
    expect(deRetinut({ ...alg('RFG'), fisa: undefined }, 'ro')).toMatchObject({ calculeaza: null, mergePe: [], cost: `${alg('RFG').cost.ro}.`, fata: [], biblioteci: [] })
  })

  it('la fiecare algoritm, fiecare cerință despre o matrice sau un vector are rândul ei', () => {
    for (const a of BIBLIOTECA) {
      const cerute = a.fisa!.intrari.filter((i) => i.tip !== 'scalar').flatMap((i) => (i.ipoteze ?? []).filter((h) => !h.suficienta))
      expect(deRetinut(a, 'ro').mergePe.length, a.id).toBeGreaterThanOrEqual(cerute.length)
      for (const x of [...deRetinut(a, 'ro').mergePe, ...deRetinut(a, 'en').mergePe]) {
        expect(x, a.id).toMatch(/[^.]\.$/)
        expect(x, a.id).not.toMatch(/undefined|\{\d/)
      }
    }
  })
})

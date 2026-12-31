import { describe, expect, it } from 'vitest'
import { variabilePeLinie } from '../src/motor/analiza'
import type { Instr } from '../src/motor/ast'
import { BIBLIOTECA, algoritm, type Algoritm } from '../src/biblioteca'
import { CADRU, stareLa, urma, type Optiuni } from '../src/motor/interpretor'
import { norm, parseaza } from '../src/motor/parser'
import { valoareDinText, virgulaZecimala } from '../src/intrari'

function intrariExemplu(alg: Algoritm) {
  return Object.fromEntries(alg.intrari.map((i) => [i.nume, i.exemplu]))
}

describe('diferențele și cadrele refac starea de la orice pas', () => {
  for (const alg of BIBLIOTECA) {
    it(`${alg.id}: stareLa coincide cu instantaneele complete`, () => {
      const program = parseaza(alg.sursa)
      const cadre = urma(program, intrariExemplu(alg))
      const toate = urma(program, intrariExemplu(alg), { instantanee: 'toate' })
      expect(cadre.pasi.length).toBe(toate.pasi.length)
      const cuCadru = cadre.pasi.filter((p) => p.stare).length
      expect(cuCadru).toBe(Math.ceil(cadre.pasi.length / CADRU))
      for (let k = 0; k < toate.pasi.length; k++) expect(stareLa(cadre, k), `pasul ${k}`).toEqual(toate.pasi[k].stare)
      expect(stareLa(cadre, cadre.pasi.length - 1)).toEqual(cadre.stare)
    })
  }

  it('un program lung trece de un cadru', () => {
    const A = Array.from({ length: 8 }, (_, i) => Array.from({ length: 8 }, (_, j) => (i === j ? 10 : (i * 3 + j) % 5)))
    const program = parseaza(algoritm('G')!.sursa)
    const cadre = urma(program, { A })
    const toate = urma(program, { A }, { instantanee: 'toate' })
    expect(cadre.pasi.length).toBeGreaterThan(CADRU)
    for (const k of [0, 1, CADRU - 1, CADRU, CADRU + 1, 250, cadre.pasi.length - 1]) expect(stareLa(cadre, k)).toEqual(toate.pasi[k].stare)
  })
})

describe('felul pașilor și rolurile', () => {
  it('matvec: fie marchează celulele noi, anteturile nu scriu nimic', () => {
    const alg = algoritm('matvec')!
    const rez = urma(parseaza(alg.sursa), intrariExemplu(alg))
    expect(rez.pasi[0].fel).toBe('fie')
    expect(rez.pasi[0].celule.filter((c) => c.rol === 'scris')).toHaveLength(4)
    expect(rez.pasi[0].noi?.y.nou.n).toBe(4)
    expect(rez.pasi[1].fel).toBe('antet')
    expect(rez.pasi[1].celule).toHaveLength(0)
    expect(rez.pasi.at(-1)?.fel).toBe('final')
  })

  it('G: scrierile etichetate cu μ sunt multiplicatori, celelalte nu', () => {
    const alg = algoritm('G')!
    const rez = urma(parseaza(alg.sursa), intrariExemplu(alg))
    const scrieri = rez.pasi.filter((p) => p.fel === 'atrib')
    expect(scrieri[0].celule.find((c) => c.rol === 'scris')?.mult).toBe(true)
    expect(scrieri[2].celule.find((c) => c.rol === 'scris')?.mult).toBeUndefined()
  })

  // celulele marcate la sfârșitul rulării ca valori păstrate, cu litera lor
  const marcate = (alg: Algoritm, optiuni: Optiuni = { pastrate: alg.fisa?.pastrate }) => {
    const ultime = new Map<string, string>()
    for (const p of urma(parseaza(alg.sursa), intrariExemplu(alg), optiuni).pasi)
      for (const c of p.celule) if (c.rol === 'scris') ultime.set(`${c.nume}:${c.i}:${c.j ?? ''}`, c.mult ? c.litera! : '')
    return Object.fromEntries([...ultime].filter(([, litera]) => litera))
  }

  it('etichetele valorilor păstrate sunt cele din fișă: la LU, u_kj este un element al lui U', () => {
    expect(marcate(algoritm('LU')!)).toEqual({})
    // fără fișă, ca într-un pseudocod scris de student, u rămâne o componentă a unui vector Householder
    expect(marcate(algoritm('LU')!, {})).toEqual({ 'A:1:2': 'u', 'A:1:3': 'u', 'A:2:3': 'u' })
    expect(marcate(algoritm('GPP')!)).toEqual({ 'A:2:1': 'μ', 'A:3:1': 'μ', 'A:3:2': 'μ' })
    expect(marcate(algoritm('QR')!)).toEqual({ 'β:1:': 'u', 'β:2:': 'u', 'A:2:1': 'u', 'A:3:1': 'u', 'A:3:2': 'u' })
    expect(marcate(algoritm('G')!, { pastrate: ['M'] })).toEqual({})
  })

  it('o fișă cu eticheta u sau v spune ce valori păstrează: literele acestea numesc și elemente ale unui factor', () => {
    const etichete = (instr: Instr[]): string[] => instr.flatMap((s) => (s.tip === 'atrib' ? (s.eticheta ? [norm(s.eticheta.nume)] : []) : s.tip === 'daca' ? etichete([...s.atunci, ...(s.altfel ?? [])]) : 'corp' in s ? etichete(s.corp) : []))
    const cu = BIBLIOTECA.flatMap((a) => (a.fisa ? [{ id: a.id, etichete: etichete(parseaza(a.sursa).instr), pastrate: a.fisa.pastrate }] : []))
    const nehotarate = cu.filter((a) => a.etichete.some((e) => e === 'u' || e === 'v') && !a.pastrate)
    expect(nehotarate.map((a) => a.id)).toEqual([])
    // iar ce numește câmpul este o etichetă a pseudocodului
    for (const a of cu) for (const e of a.pastrate ?? []) expect(a.etichete, a.id).toContain(e)
    expect(cu.filter((a) => a.pastrate).map((a) => a.id)).toEqual(expect.arrayContaining(['LU', 'RFG', 'QR', 'SQR']))
  })

  it('pivotul pasului k rămâne pivot până când bucla lui k trece mai departe, și merge cu valoarea lui la interschimbare', () => {
    // celula pivotului la fiecare pas, ca "A11", si linia de pseudocod a pasului
    const drum = (id: string, intrari = intrariExemplu(algoritm(id)!)) =>
      urma(parseaza(algoritm(id)!.sursa), intrari).pasi.map((p) => `${p.linie}:${(p.pivot ?? []).map((c) => `${c.nume}${c.i}${c.j ?? ''}`).join()}`)
    // pe exemplul de pe slide argmax alege a_31 (linia 4), interschimbarea il aduce in a_11 (linia 7),
    // iar impartirile si scaderile pasului 1 (liniile 8-12) il au pe tot parcursul ca pivot
    const gpp = drum('GPP')
    const pas2 = gpp.indexOf('3:', 3)
    expect(gpp.slice(0, 6)).toEqual(['2:', '3:', '4:A31', '5:A31', '6:A31', '7:A11'])
    expect(new Set(gpp.slice(5, pas2).map((x) => x.split(':')[1]))).toEqual(new Set(['A11']))
    expect(gpp.slice(pas2 + 1, -1).every((x) => x.endsWith(':A22'))).toBe(true)
    expect(gpp.at(-1)).toBe('0:')
    // Cholesky: l_kk de la prima impartire pana la sfarsitul pasului k; pasul al treilea nu imparte
    expect(drum('CHOL').filter((x) => x.startsWith('2:'))).toEqual(['2:', '2:', '2:'])
    expect(drum('CHOL').filter((x) => x.startsWith('6:'))).toEqual(['6:', '6:A11', '6:', '6:'])
    // la substitutie si la Jacobi impartirea este ultima din pasul i: antetul urmator nu mai are pivot
    for (const id of ['LTRIS', 'UTRIS', 'JACOBI', 'GS']) for (const x of drum(id)) if (!x.endsWith(':')) expect(algoritm(id)!.sursa.split('\n')[Number(x.split(':')[0]) - 1], id).toContain('/')
    // un impartitor ai carui indici nu tin de o bucla este pivot doar la pasul lui, prin rolul celulei
    const fara = urma(parseaza('y ← 6 / x_1\nz ← y + 1'), { x: [3, 4] })
    expect(fara.pasi[0].celule).toEqual([{ nume: 'x', i: 1, j: undefined, rol: 'pivot' }])
    expect(fara.pasi.every((p) => p.pivot === undefined)).toBe(true)
    // la o impartire la zero, pasul opririi arata impartitorul
    const oprit = urma(parseaza(algoritm('S_G')!.sursa), { A: [[1, 2], [2, 4]], b: [3, 6] })
    expect(oprit.final).toBe('eroare')
    expect(oprit.pasi.at(-1)!.pivot).toEqual([{ nume: 'A', i: 2, j: 2, rol: 'pivot' }])
    // o iesire din mijlocul buclei incheie programul: nu mai este niciun pivot
    const iesit = urma(parseaza('pentru k = 1 : n\n    s ← 1 / a_kk\n    dacă k = 1 atunci ieși'), { A: [[2, 0], [0, 4]] })
    expect(iesit.final).toBe('gata')
    expect(iesit.pasi.map((p) => !!p.pivot)).toEqual([false, true, true, false])
    // o celula rescrisa nu mai tine elementul ales; un impartitor cu indicele buclei de pe linia lui
    // (i = 1 : 2) nu mai este pivot dupa ea
    const pivoti = (sursa: string) => urma(parseaza(sursa), { A: [[2, 4], [8, 5]], x: [3, 9] }).pasi.map((p) => p.pivot?.map((c) => `${c.nume}${c.i}${c.j ?? ''}`).join() ?? '')
    expect(pivoti('pentru k = 1 : 1\n    i_k ← argmax_{i=k:2} |x_i|\n    x_{i_k} ← 0\n    s ← 0')).toEqual(['', 'x2', '', '', ''])
    expect(pivoti('pentru k = 1 : 1\n    x_i ← x_i / a_ki, i = 1 : 2\n    s ← 0')).toEqual(['', 'A11', 'A12', '', ''])
    // un tablou inlocuit intreg, de un apel sau de "fie", are altceva la locul pivotului
    expect(pivoti('pentru k = 1 : 1\n    i_k ← argmax_{i=k:2} |a_ik|\n    [A, p] ← GPP(A)\n    s ← k')).toEqual(['', 'A21', '', '', ''])
    expect(pivoti('pentru k = 1 : 1\n    s ← 1 / a_kk\n    fie A[2,2]\n    s ← k')).toEqual(['', 'A11', '', '', ''])
    // inlocuirea altui tablou nu il atinge
    expect(pivoti('pentru k = 1 : 1\n    s ← 1 / a_kk\n    fie y[2]\n    s ← k')).toEqual(['', 'A11', 'A11', 'A11', ''])
  })

  it('GPP: interschimbarea are felul ei și două scrieri cu valorile vechi', () => {
    const alg = algoritm('GPP')!
    const rez = urma(parseaza(alg.sursa), intrariExemplu(alg))
    const schimb = rez.pasi.find((p) => p.fel === 'schimb')!
    expect(schimb.scrieri).toHaveLength(2)
    expect(schimb.scrieri[0].vechi).toBe(schimb.scrieri[1].nou)
    expect(schimb.scrieri[1].vechi).toBe(schimb.scrieri[0].nou)
  })

  it('MP: formula numerică scrie vectorii coloană și matricea întreagă', () => {
    const alg = algoritm('MP')!
    const rez = urma(parseaza(alg.sursa), intrariExemplu(alg))
    const y = '\\begin{bmatrix} 1 \\\\ 0 \\\\ 0 \\\\ 0 \\end{bmatrix}'
    expect(rez.pasi[0].formula).toBe(`y \\leftarrow y / \\left\\|y\\right\\| = ${y} / \\left\\|${y}\\right\\| = ${y}`)
    const matvec = rez.pasi.find((p) => p.linie === 4)!
    expect(matvec.formula).toBe(`z \\leftarrow A\\,y = \\begin{bmatrix} 2 & 3 & 2 & -6 \\\\ 1 & 0 & 0 & 0 \\\\ 0 & 1 & 0 & 0 \\\\ 0 & 0 & 1 & 0 \\end{bmatrix} \\cdot ${y} = \\begin{bmatrix} 2 \\\\ 1 \\\\ 0 \\\\ 0 \\end{bmatrix}`)
  })
})

describe('variabilele fiecărei linii', () => {
  it('G: ținta, eticheta și expresia, în ordinea apariției', () => {
    const v = variabilePeLinie(parseaza(algoritm('G')!.sursa))
    expect(v.get(2)).toEqual(['k', 'n'])
    expect(v.get(4)).toEqual(['i', 'k'])
    expect(v.get(7)).toEqual(['i', 'j', 'k'])
  })

  it('variabila sumei nu apare, dar limitele ei da', () => {
    const v = variabilePeLinie(parseaza('s ← Σ_{j=1}^{k-1} l_ij l_kj'))
    expect(v.get(1)).toEqual(['k', 'i'])
  })
})

describe('virgula zecimală în intrări', () => {
  it('se recunoaște când nu e separator', () => {
    expect(virgulaZecimala('0,5')).toBe('0.5')
    expect(virgulaZecimala('0,5 1,25 -2')).toBe('0.5 1.25 -2')
    expect(virgulaZecimala('1,2,3')).toBe('1,2,3')
    expect(virgulaZecimala('1, 2, 3')).toBe('1, 2, 3')
    expect(virgulaZecimala('1 2 3')).toBe('1 2 3')
  })

  it('Infinity și numerele prea mari pentru virgula mobilă nu sunt valori de intrare', () => {
    expect(() => valoareDinText('matrice', 'A', 'Infinity 1\n1 1')).toThrow('"Infinity" nu este număr')
    expect(() => valoareDinText('vector', 'x', '1e400 1')).toThrow('"1e400" nu este număr')
    expect(valoareDinText('vector', 'x', '1e300 1')).toEqual([1e300, 1])
  })
})

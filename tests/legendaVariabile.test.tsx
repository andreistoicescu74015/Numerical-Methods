// @vitest-environment jsdom
// Legenda variabilelor: ce rânduri are la o oprire, valorile lor și ce scrie fișa despre ele.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, describe, expect, it } from 'vitest'
import { BIBLIOTECA, algoritm } from '../src/biblioteca'
import { fmtCelula } from '../src/componente/Grila'
import { LegendaVariabile, randuriVariabile, type RandVariabila } from '../src/componente/LegendaVariabile'
import { scrieFractie } from '../src/fractie'
import { moment } from '../src/moment'
import { urma, type Intrari } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { opriri, type Nivel } from '../src/niveluri'
import { Preferinte } from '../src/preferinte'

function rulare(id: string, { intrari, cifre }: { intrari?: Intrari; cifre?: number } = {}) {
  const fisa = algoritm(id)!.fisa!
  const program = parseaza(fisa.sursa)
  const date = intrari ?? fisa.exemple[0].valori
  const rez = urma(program, date, { cifre: cifre ?? fisa.exemple[0].cifre })
  const toate = opriri(program, rez, fisa.etape)
  const randuri = (nivel: Nivel, k: number, alte: { ascuns?: boolean; scrie?: (x: number) => string } = {}) => {
    const oprire = toate[nivel].at(k)!
    return randuriVariabile({ fisa, rez, intrari: date, oprire, elemente: toate.element, moment: moment(fisa, program, rez, date, oprire.pana), ascuns: false, ...alte })
  }
  return { fisa, program, rez, date, toate, randuri }
}
// un rând pe scurt: numele și valoarea, "(3, 0*)" cu steluță la ce nu este încă calculat; null: valorile sunt în grilă
const scurt = (r: RandVariabila[]) => r.map(({ nume, valori }) => [nume, valori ? valori.map((v) => `${v.text}${v.calculata ? '' : '*'}`).join(' ') : null])

async function deseneaza(randuri: RandVariabila[]): Promise<HTMLElement> {
  const g = document.createElement('div')
  await act(async () => {
    createRoot(g).render(
      <Preferinte>
        <LegendaVariabile randuri={randuri} />
      </Preferinte>,
    )
  })
  return g
}
const citite = (g: HTMLElement) => [...g.querySelectorAll('dl > div')].map((r) => [...r.children].map((x) => x.textContent))

beforeEach(() => {
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  window.history.replaceState(null, '', '/')
})

describe('rândurile', () => {
  it('GPP, tactul 4: indicele buclei, scalarul și vectorul, ca în desen, fără A, care este o intrare', async () => {
    const r = rulare('GPP').randuri('tact', 4)
    expect(scurt(r)).toEqual([['k', '1'], ['i_k', '3'], ['p', '3 0*']])
    const g = await deseneaza(r)
    expect(citite(g)).toEqual([
      ['k', '1', 'indice de buclă'],
      ['i_k', '3', 'linia celui mai mare element, în modul, din coloana k, de la diagonală în jos'],
      ['p', '(3, 0)', 'pk este linia adusă pe locul k la pasul k; k, dacă nu s-a schimbat nimicp2 nu are o valoare calculată'],
    ])
    expect([...g.querySelectorAll('.necalculata')].map((x) => x.textContent)).toEqual(['0'])
  })

  it('mai multe poziții necalculate se numesc toate, cu acordul lor', async () => {
    const A = [[2, 1, 0, 0, 1], [1, 3, 1, 0, 0], [0, 1, 4, 1, 0], [0, 0, 1, 5, 1], [1, 0, 0, 1, 6]]
    const r = rulare('GPP', { intrari: { A } }).randuri('tact', 4)
    const scris = []
    for (const limba of ['ro', 'en']) {
      window.history.replaceState(null, '', `/?limba=${limba}`)
      scris.push((await deseneaza(r)).querySelector('.necalculat')!.textContent)
    }
    expect(scris).toEqual(['p2, p3, p4 nu au o valoare calculată', 'p2, p3, p4 have no computed value'])
  })

  it('o poziție la care rularea oprită nu a mai ajuns nu este anunțată ca și cum ar urma', async () => {
    // coloana 1 este zero, deci împărțirea la pivot oprește rularea la k = 1
    const d = rulare('GPP', { intrari: { A: [[0, 1, 2], [0, 3, 4], [0, 5, 7]] } })
    const r = d.randuri('tact', -1)
    expect(d.rez.final).toBe('eroare')
    expect(scurt(r)).toContainEqual(['p', '1 0*'])
    const scris = []
    for (const limba of ['ro', 'en']) {
      window.history.replaceState(null, '', `/?limba=${limba}`)
      scris.push((await deseneaza(r)).querySelector('.necalculat')!.textContent)
    }
    expect(scris).toEqual(['p2 nu are o valoare calculată', 'p2 has no computed value'])
  })

  it('JACOBI: întâi scalarii, apoi tablourile; x, o intrare, lipsește', () => {
    const r = rulare('JACOBI').randuri('iteratie', 7)
    expect(r.map((x) => [x.nume, x.fel, !!x.valori])).toEqual([['e', 'scalar', true], ['k', 'scalar', true], ['r', 'tablou', false], ['y', 'tablou', false]])
  })

  it('doar un vector de poziții se scrie pe rând; altul se vede în grilă, și când are numere întregi', async () => {
    const d = rulare('QR')
    expect(citite(await deseneaza(d.randuri('tact', -2))).find(([n]) => n === 'β')![1]).toBe('în grilă')
    const exemplul = (id: string, nr: number) => rulare(id, { intrari: algoritm(id)!.fisa!.exemple[nr].valori })
    // soluția cu numere între 1 și n; reziduul unei rulări care diverge, cu numere întregi peste 10⁵
    const [x, r] = [exemplul('UTRISb', 0), exemplul('JACOBI', algoritm('JACOBI')!.fisa!.exemple.findIndex((e) => e.id === 'raza-peste-1'))]
    expect(x.rez.stare.x.d.every((v) => Number.isInteger(v) && v >= 1 && v <= x.rez.stare.x.d.length)).toBe(true)
    expect(r.rez.stare.r.d.every((v) => Number.isInteger(v) && Math.abs(v) > 1e5)).toBe(true)
    // la fiecare oprire, deci nici sub o întrebare nu se citește ce trebuie aflat
    // x = (0.4, 0.2), întors de un apel, care nu spune ai cui sunt flopii lui
    const apel = rulare('S_LU', { intrari: { A: [[2, 1], [1, 3]], b: [1, 1] } })
    for (const [de, nume] of [[x, 'x'], [r, 'r'], [r, 'y'], [rulare('matvec'), 'y'], [apel, 'x']] as const)
      for (const k of de.toate.element.keys()) expect(scurt(de.randuri('element', k, { ascuns: true })).find(([n]) => n === nume)?.[1] ?? null, `${nume}, pasul ${k}`).toBeNull()
  })

  it('un vector de poziții are numere întregi între 1 și mărimea celui mai mare tablou', () => {
    const descriere = { ro: 'textul', en: 'the text' }
    // valorile de la sfârșit ale tabloului făcut de pseudocod; null: în grilă
    const pe = (sursa: string, intrari: Intrari, nume = 'x') => {
      const program = parseaza(sursa)
      const rez = urma(program, intrari)
      const { element } = opriri(program, rez, null)
      const fisa = { ...algoritm('GPP')!.fisa!, variabile: { [nume]: descriere } }
      return scurt(randuriVariabile({ fisa, rez, intrari, oprire: element.at(-1)!, elemente: element, moment: moment(fisa, program, rez, intrari, element.at(-1)!.pana), ascuns: false }))[0][1]
    }
    const copie = (b: number[], alte: Intrari = {}) => pe('x ← b', { b, ...alte })
    expect(copie([2, 1])).toBe('2 1')
    expect([copie([1.5, 2]), copie([0, 1]), copie([3, 1])]).toEqual([null, null, null])
    // 3 este o linie sau o coloană a lui A
    expect([copie([3, 1], { A: [[1, 2, 3], [4, 5, 6]] }), copie([3, 1], { A: [[1, 2], [3, 4], [5, 6]] })]).toEqual(['3 1', '3 1'])
    // o matrice, și un vector în care nu s-a scris nimic
    expect(pe('B ← A', { A: [[1, 2], [2, 1]] }, 'B')).toBeNull()
    expect(pe('fie y[2]\nx ← b', { b: [2, 1] }, 'y')).toBeNull()
  })

  it('un vector de poziții întors de un apel se scrie și el pe rând', () => {
    const program = parseaza('[U, p] ← GPP(A)')
    const date = { A: [[0, 1], [2, 3]] }
    const rez = urma(program, date)
    const { element } = opriri(program, rez, null)
    const descriere = { ro: 'permutarea', en: 'the permutation' }
    const fisa = { ...algoritm('GPP')!.fisa!, variabile: { U: descriere, p: descriere } }
    const r = randuriVariabile({ fisa, rez, intrari: date, oprire: element[1], elemente: element, moment: moment(fisa, program, rez, date, 0), ascuns: false })
    expect(scurt(r)).toEqual([['U', null], ['p', '2']])
  })

  it('la nivelul element apar indicii tuturor buclelor în care este pasul', () => {
    const d = rulare('GPP')
    const k = d.toate.element.findIndex((o) => o.bucle.length === 3)
    expect(d.randuri('element', k).filter((x) => x.fel === 'indice').map((x) => x.nume)).toEqual(['k', 'j', 'i'])
  })

  it('un scalar rămas de la alt pas al buclei spune de la care, ca textul lui despre k să fie adevărat', async () => {
    const d = rulare('S_GPP', { intrari: { A: [[1, 2, 1], [2, 1, 1], [4, 1, 3]], b: [4, 4, 8] } })
    const i_k = (nivel: Nivel, k: number) => {
      const { valori, la } = d.randuri(nivel, k).find((x) => x.nume === 'i_k')!
      return [valori![0].text, la]
    }
    const la = (f: (o: (typeof d.toate.tact)[number]) => boolean) => d.toate.tact.findIndex(f)
    // eliminarea de la k = 1: linia 3 are cel mai mare element al coloanei 1
    expect(i_k('tact', la((o) => o.etapa === 3))).toEqual(['3', undefined])
    // a doua buclă după k, pasul 1: valoarea este a ultimei eliminări, k = 2
    const [b1, b2] = [1, 2].map((k) => la((o) => o.etapa === 4 && o.bucle[0].valoare === k))
    expect([i_k('tact', b1), i_k('tact', b2)]).toEqual([['3', 'k = 2'], ['3', undefined]])
    // după bucle, nici legenda nu mai are un k
    expect(i_k('tact', -1)).toEqual(['3', 'k = 2'])
    // la element, antetul buclei are deja k = 2, iar i_k este încă al lui k = 1
    const antet = d.toate.element.findIndex((o) => d.rez.pasi[o.pana]?.fel === 'antet' && o.linii[0] === 3 && o.bucle[0].valoare === 2)
    expect(i_k('element', antet)).toEqual(['3', 'k = 1'])
    // altă valoare a lui k nu este altă iterație
    expect(d.randuri('element', antet).find((x) => x.nume === 'i_k')!.dinainte).toBeUndefined()

    const scris = async (limba: 'ro' | 'en') => {
      window.history.replaceState(null, '', `/?limba=${limba}`)
      return citite(await deseneaza(d.randuri('tact', b1))).find(([n]) => n === 'i_k')![2]
    }
    expect(await scris('ro')).toBe('la k = 2: linia celui mai mare element, în modul, din coloana k, de la diagonală în jos')
    expect(await scris('en')).toBe('at k = 2: the row of the largest entry, in absolute value, of column k, on or below the diagonal')
  })

  it('un scalar dintr-o buclă interioară încheiată spune și indicele ei', () => {
    const d = rulare('QR')
    const ν = (k: number) => d.randuri('tact', k).find((x) => x.nume === 'ν')
    const la = (etapa: number, k: number) => d.toate.tact.findIndex((o) => o.etapa === etapa && o.bucle[0].valoare === k)
    expect(ν(la(1, 1))).toBeUndefined()
    // A are două coloane, deci la k = 2 nu se mai calculează niciun ν
    expect([ν(la(3, 1))!.la, ν(la(0, 2))!.la]).toEqual(['j = 2', 'k = 1, j = 2'])
    // s nu s-a scris într-o buclă
    expect(d.randuri('tact', -1).find((x) => x.nume === 's')!.la).toBeUndefined()
  })

  it('un scalar rămas dintr-o iterație anterioară o spune, și când indicele are aceeași valoare', async () => {
    const d = rulare('MPI', { intrari: { A: [[2, 1], [1, 3]], y: [1, 0], tol: 1e-6, maxiter: 30 } })
    const unde = (nivel: Nivel, linie: number, trecere: number) =>
      d.toate[nivel].findIndex((o) => o.pana >= 0 && d.rez.pasi[o.pana].linie === linie && o.bucle[0]?.valoare === trecere)
    const l_k = (nivel: Nivel, k: number) => {
      const { la, dinainte } = d.randuri(nivel, k).find((x) => x.nume === 'l_k')!
      return [la, dinainte]
    }
    // y^T z, în a doua iterație: eliminarea ei nu a început
    expect(l_k('tact', unde('tact', 6, 2))).toEqual(['k = 1', true])
    // antetul eliminării are deja k = 1, același cu al ultimului l_k; linia 13 îl scrie pe al lui
    const antet = unde('element', 12, 2)
    expect(d.randuri('element', antet).find((x) => x.nume === 'k')!.valori![0].text).toBe('1')
    expect([l_k('element', antet), l_k('element', antet + 1)]).toEqual([['k = 1', true], [undefined, undefined]])
    // după eliminare, în aceeași iterație, și după buclă, unde nicio iterație nu mai este în lucru
    expect([l_k('tact', unde('tact', 30, 1)), l_k('tact', -1)]).toEqual([['k = 1', undefined], ['k = 1', undefined]])
    // e nu numește niciun indice: textul lui spune singur de la ce iterație este
    expect(d.randuri('element', antet).find((x) => x.nume === 'e')).not.toHaveProperty('dinainte', true)

    const scris = []
    for (const limba of ['ro', 'en']) {
      window.history.replaceState(null, '', `/?limba=${limba}`)
      scris.push((await deseneaza(d.randuri('element', antet))).querySelector('.la-pasul')!.textContent)
    }
    expect(scris).toEqual(['la k = 1, într-o iterație anterioară: ', 'at k = 1, in an earlier iteration: '])
  })

  it('un text care nu numește indicele rămâne singur', () => {
    const program = parseaza('s ← 0\npentru i = 1 : 3\n    s ← s + i\nt ← s')
    const rez = urma(program, {})
    const { element } = opriri(program, rez, null)
    const la = (en: string, ro = en) => {
      const fisa = { ...algoritm('GPP')!.fisa!, variabile: { s: { ro, en } } }
      return randuriVariabile({ fisa, rez, intrari: {}, oprire: element.at(-1)!, elemente: element, moment: null, ascuns: false })[0].la
    }
    expect(['the sum so far', 'the sum of the first i numbers', 'the sum up to a_ii', 'the sum in l_ki'].map((en) => la(en))).toEqual([undefined, 'i = 3', 'i = 3', 'i = 3'])
    // o literă dintr-un cuvânt nu este indicele, iar în română "i" este și pronume
    expect([la('the sum in total'), la('the digits of pi'), la('the sum so far', 'suma, cât i s-a adunat')]).toEqual([undefined, undefined, undefined])
  })

  it('un scalar apare după ce îl scrie pseudocodul, nu cu valoarea dată dinainte lui m și n', () => {
    // B are mai multe coloane decât A; prima linie scrie m, apoi l, apoi n
    const d = rulare('matmul', { intrari: { A: [[1, 2], [3, 4], [5, 6]], B: [[1, 0, 2], [0, 1, 1]] } })
    const scalari = (k: number) => scurt(d.randuri('element', k).filter((x) => x.fel === 'scalar'))
    expect([1, 2, 3].map(scalari)).toEqual([[['m', '3']], [['m', '3'], ['l', '2']], [['m', '3'], ['l', '2'], ['n', '3']]])
  })

  it('înainte de primul pas nu este nimic de arătat', async () => {
    const r = rulare('GPP').randuri('tact', 0)
    expect(r).toEqual([])
    expect((await deseneaza(r)).innerHTML).toBe('')
  })

  it('un rezultat încă ascuns rămâne "?", scalar sau componentă', () => {
    const d = rulare('GPP')
    const pas = (f: (p: (typeof d.rez.pasi)[number]) => boolean) => d.toate.element.findIndex((o) => o.pana >= 0 && f(d.rez.pasi[o.pana]))
    const scalar = pas((p) => p.scalarScris?.nume === 'i_k')
    expect(scurt(d.randuri('element', scalar, { ascuns: true }))).toContainEqual(['i_k', '?'])
    expect(scurt(d.randuri('element', scalar))).toContainEqual(['i_k', '3'])
    const componenta = pas((p) => p.scrieri.some((w) => w.nume === 'p'))
    expect(scurt(d.randuri('element', componenta, { ascuns: true }))).toContainEqual(['p', '? 0*'])
  })

  it('numerele se scriu ca în grile', () => {
    const d = rulare('ROTG', { intrari: { x: [3, 4] } })
    expect(scurt(d.randuri('tact', 4))).toContainEqual(['c', '0.6'])
    expect(scurt(d.randuri('tact', 4, { scrie: scrieFractie }))).toContainEqual(['c', '3/5'])
  })

  it('un pseudocod fără fișă are numele și valorile scalarilor pe care îi scrie, fără intrări', async () => {
    const d = rulare('UTRISb')
    const sursa = 's ← 0\npentru i = 1 : q\n    s ← s + i\nfie x[n]\nm ← s'
    const program = parseaza(sursa)
    const rez = urma(program, d.date)
    const { tact, element } = opriri(program, rez, null)
    const la = (k: number) => randuriVariabile({ fisa: null, rez, intrari: d.date, oprire: tact.at(k)!, elemente: element, moment: null, ascuns: false })
    const r = la(2)
    expect(scurt(r)).toEqual([['i', '1'], ['s', '1']])
    // după buclă, indicele ei este un scalar ca oricare altul
    expect(scurt(la(-1))).toContainEqual(['i', String(d.date.q)])
    // un m scris chiar de pseudocod este al lui
    expect(scurt(la(-1)).map(([n]) => n)).toContain('m')
    expect(citite(await deseneaza(r))[1]).toEqual(['s', '1', ''])
  })
})

it('coloana valorilor are o lățime dată, în care încape orice număr din grile, ca textul să nu se mute de la o oprire la alta', () => {
  const css = readFileSync(join(__dirname, '../src/componente/LegendaVariabile.css'), 'utf8')
  const coloana = Number(/grid-template-columns: max-content ([\d.]+)rem minmax\(0, 1fr\)/.exec(css)?.[1])
  const litera = Number(/font-size: ([\d.]+)rem/.exec(css)![1])
  // un semn al lui IBM Plex Mono are 0.6em
  for (const scris of [fmtCelula(-1 / 3), fmtCelula(-1.234e-5), scrieFractie(-123 / 97)]) expect(scris.length * 0.6 * litera, scris).toBeLessThanOrEqual(coloana)
})

describe.each(BIBLIOTECA.map((a) => a.id))('%s', (id) => {
  it('fiecare variabilă a fișei care nu este intrare are rândul ei, cu textul din fișă, în amândouă limbile', async () => {
    const d = rulare(id)
    const asteptate = Object.keys(d.fisa.variabile).filter((n) => !(n in d.date))
    const vazute = new Map<string, RandVariabila>()
    for (const k of d.toate.tact.keys()) for (const r of d.randuri('tact', k)) vazute.set(r.nume, r)
    for (const n of asteptate) expect(vazute.get(n)?.text, n).toBe(d.fisa.variabile[n])
    // un rând fără text în fișă este al unui indice de buclă
    for (const r of vazute.values()) expect(r.fel === 'indice', r.nume).toBe(!r.text)
    const ultimul = d.randuri('tact', -2)
    for (const limba of ['ro', 'en'] as const) {
      window.history.replaceState(null, '', `/?limba=${limba}`)
      const scrise = citite(await deseneaza(ultimul))
      expect(scrise).toHaveLength(ultimul.length)
      for (const [k, r] of ultimul.entries()) if (r.fel === 'indice') expect(scrise[k][2]).toBe({ ro: 'indice de buclă', en: 'loop index' }[limba])
    }
  })
})

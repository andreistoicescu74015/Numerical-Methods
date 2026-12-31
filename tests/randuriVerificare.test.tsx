// @vitest-environment jsdom
// Rândurile de verificare cu felul lor: ce promite algoritmul se judecă, distanța până la răspuns nu, pentru că
// ține și de condiționare. La S_G și S_GPP, eroarea lui x se măsoară față de soluția exactă a sistemului.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { act, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, describe, expect, it } from 'vitest'
import { algoritm } from '../src/biblioteca'
import { RanduriVerificare, Verificare, rezumatVerificare } from '../src/componente/Verificare'
import { inversa, normaInf } from '../src/conditionare'
import { urma, type Intrari } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { PRAG, verifica, type Verificare as Rand } from '../src/motor/verificare'
import { Preferinte } from '../src/preferinte'
import { EXPLICATII_FEL, FELURI, VERIFICARE } from '../src/texte/verificare'
import { cumSeVede } from './scris'
import { TIPARE, greseliText, intreaga, propozitii } from './tipare'

async function deseneaza(ce: ReactNode): Promise<HTMLElement> {
  const gazda = document.createElement('div')
  await act(async () => {
    createRoot(gazda).render(<Preferinte>{ce}</Preferinte>)
  })
  return gazda
}

const randuri = (id: string, intrari: Intrari, cifre?: number): Rand[] => {
  const alg = algoritm(id)!
  const rez = urma(parseaza(alg.sursa), intrari, { cifre })
  expect(rez.final).toBe('gata')
  return verifica(alg, intrari, rez.stare, rez.scalari, cifre)
}
const exemplul = (id: string, exemplu: string): [string, Intrari, number | undefined] => {
  const e = algoritm(id)!.fisa!.exemple.find((x) => x.id === exemplu)!
  return [id, e.valori, e.cifre]
}
const hilbert = (n: number) => {
  const A = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => 1 / (i + j + 1)))
  return { A, b: A.map((l) => l.reduce((s, x) => s + x, 0)) }
}
const linii = (g: HTMLElement) => [...g.querySelectorAll('tr')].map((r) => [r.className, ...[...r.querySelectorAll('td')].map((c) => c.textContent)])

beforeEach(() => {
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  window.history.replaceState(null, '', '/')
})

describe('eroarea față de soluția exactă', () => {
  it('pe matricea Hilbert de ordinul 10, S_GPP ține reziduul de ordinul 10⁻¹⁶ și are eroarea de ordinul 10⁻⁴, care nu este roșie', async () => {
    const r = randuri('S_GPP', hilbert(10))
    expect(r.map((x) => x.fel)).toEqual(['reziduu', 'eroare'])
    expect(r[0].valoare).toBeLessThan(1e-15)
    expect(r[1].valoare).toBeCloseTo(1.1739e-4, 8)
    const [reziduul, eroarea] = linii(await deseneaza(<RanduriVerificare randuri={r} />))
    expect([reziduul[0], reziduul[1], reziduul[4]]).toEqual(['ok', 'reziduu', 'ok, ≤ 1e-9'])
    expect([eroarea[0], eroarea[1], eroarea[3], eroarea[4]]).toEqual(['rand-eroare', 'eroare', '1.17e-4', 'depinde și de condiționare'])
  })

  it('exemplul cu reziduul 0 și soluția greșită își arată eroarea, și în titlul panoului', async () => {
    const r = randuri(...exemplul('S_GPP', 'reziduu-nul'))
    expect(r.map((x) => [x.fel, x.valoare])).toEqual([['reziduu', 0], ['eroare', 1]])
    expect([rezumatVerificare(r, 'ro'), rezumatVerificare(r, 'en')]).toEqual(['reziduu ok, eroare 1', 'residual ok, error 1'])
  })

  it('la S_G cu un pivot mic, reziduul este cel care spune că algoritmul a greșit', async () => {
    const r = randuri(...exemplul('S_G', 'pivot-mic-3-cifre'))
    expect(linii(await deseneaza(<RanduriVerificare randuri={r} />)).map((l) => [l[0], l[3]])).toEqual([['rau', '0.5'], ['rand-eroare', '1']])
    expect(rezumatVerificare(r, 'ro')).toBe('reziduu prea mare, eroare 1')
    // cu 16 cifre, același sistem se rezolvă bine
    expect(randuri('S_G', { A: [[0.0001, 1], [1, 1]], b: [1, 2] })[1].valoare).toBeLessThan(1e-12)
  })

  it('un reziduu sub prag nu apără algoritmul: S_G greșește x pe sisteme pe care S_GPP le rezolvă bine', async () => {
    const kappa = (A: number[][]) => normaInf(A) * normaInf(inversa(A)!)
    // Bine condiționat, cu 3 cifre: pivotul 0.004 pierde ecuația a doua. Soluția este (4, 6), iar S_G dă (0, 6).
    const A = [[0.004, 7], [-1, 0]]
    const b = [42.016, -4]
    expect(kappa(A)).toBeCloseTo(7, 1)
    const [g, gpp] = ['S_G', 'S_GPP'].map((id) => randuri(id, { A, b }, 3))
    expect(linii(await deseneaza(<RanduriVerificare randuri={g} />)).map((l) => [l[0], l[3], l[4]])).toEqual([['ok', '0.0952018', 'ok, ≤ 0.1'], ['rand-eroare', '0.666667', 'depinde și de condiționare']])
    expect(gpp.map((x) => x.valoare)).toEqual([0, 0])
    // În dublă precizie: reziduul este de un milion de ori peste rotunjiri, iar eroarea la fel de mult peste a lui S_GPP.
    const B = [[1e-6, 2, 3], [1, 2, 1], [1, 2, 1.000001]]
    const [h, hpp] = ['S_G', 'S_GPP'].map((id) => randuri(id, { A: B, b: [5.000001, 4, 4.000001] }))
    expect(h[0].valoare).toBeLessThan(PRAG)
    expect(h[0].valoare).toBeGreaterThan(1e5 * hpp[0].valoare)
    expect(h[1].valoare).toBeGreaterThan(1e5 * hpp[1].valoare)
    // ce rămâne adevărat la toate patru: eroarea este cel mult de κ(A) ori reziduul; la S_GPP, cel mult de κ(A) ori rotunjirea
    expect(g[1].valoare).toBeLessThanOrEqual(kappa(A) * g[0].valoare)
    expect(h[1].valoare).toBeLessThanOrEqual(kappa(B) * h[0].valoare)
    expect(hpp[1].valoare).toBeLessThanOrEqual(kappa(B) * 1e-16)
    // Propozițiile nu scot vina algoritmului. Cu t cifre pragul este doar de zece ori peste ordinul rotunjirilor, deci
    // "mult peste" nu s-ar putea întâmpla acolo.
    expect(g[0].prag! / 10 ** (1 - 3)).toBeCloseTo(10, 12)
    expect(g[0].valoare).toBeGreaterThan(10 ** (1 - 3))
    expect(EXPLICATII_FEL.eroare[1].ro).toContain('sub prag, dar peste acest ordin, eroarea poate veni')
    expect(EXPLICATII_FEL.eroare[1].en).toContain('under the threshold but above that order, the error can')
    expect(EXPLICATII_FEL.eroare[1].ro).toMatch(/eroarea poate veni și din algoritm, de exemplu din eliminarea fără pivotare/)
    expect(EXPLICATII_FEL.eroare[1].en).toMatch(/the error can also come from the algorithm, for example from elimination without pivoting/)
  })

  it('o matrice singulară, pe care rotunjirile o lasă să ajungă la capăt, nu are față de ce să fie comparată', async () => {
    const N = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
    const r = randuri('S_GPP', { A: N, b: [6, 15, 24] })
    const [, eroarea] = linii(await deseneaza(<RanduriVerificare randuri={r} />))
    expect(eroarea[2]).toMatch(/^A este singulară: .* o infinitate de soluții/)
    // doar felul și textul, pe toată lățimea: nu este nicio valoare
    expect([eroarea[0], eroarea.length]).toEqual(['rand-eroare', 3])
    expect(rezumatVerificare(r, 'ro')).toBe('reziduu ok, fără soluție unică')
    // Aceleași numere împărțite la 10: pe hârtie singulară, dar nu și cu numerele vecine păstrate în dublă precizie, a
    // căror soluție, (2, -1, 2), ar da o eroare de 100% la un x care verifică sistemul scris.
    const zecimi = randuri('S_G', { A: N.map((l) => l.map((x) => x / 10)), b: [0.6, 1.5, 2.4] })
    expect(zecimi[0].valoare).toBeLessThan(1e-15)
    expect([zecimi[1].valoare, zecimi[1].text.ro]).toEqual([NaN, r[1].text.ro])
    // un sistem fără nicio soluție: titlul nu spune doar că ea nu este unică
    const fara = randuri('S_G', { A: N.map((l) => l.map((x) => x / 10)), b: [1, 0, 0] })
    expect(fara[1].text.ro).toContain('nu are nicio soluție')
    expect([rezumatVerificare(fara, 'ro'), rezumatVerificare(fara, 'en')]).toEqual([expect.stringMatching(/^reziduu .+, fără soluție$/), expect.stringMatching(/^residual .+, no solution$/)])
  })

  it('la un sistem triunghiular, eroarea este tot față de sistemul scris, cu toate elementele matricei', async () => {
    // x_2 = 1/3, iar x_1 = b_1 - 10¹⁶/3 iese 1 în loc de 2/3, cu un reziduu de ordinul rotunjirilor
    const u = randuri('UTRIS', { U: [[1, 1e16], [0, 3]], b: [3333333333333334, 1] })
    expect(u.map((x) => x.fel)).toEqual(['reziduu', 'eroare'])
    expect(u[0].valoare).toBeLessThan(1e-15)
    expect(u[1].valoare).toBeCloseTo(0.5, 12)
    // un element pe care substituția nu îl citește: x iese al altui sistem, iar soluția celui scris este (1.4, 1.2), (2.4, 0.2)
    // sau (1, 1, 1)
    for (const [id, exemplu, eroare] of [['LTRIS', 'element-deasupra-diagonalei', 0.6 / 1.4], ['UTRIS', 'element-sub-diagonala', 0.8 / 2.4], ['UTRISb', 'element-in-afara-benzii', 1]] as const) expect(randuri(...exemplul(id, exemplu))[1].valoare, id).toBeCloseTo(eroare, 12)
    // cu elementul necitit, matricea scrisă poate fi singulară, deși diagonala nu are niciun 0
    expect(randuri('LTRIS', { L: [[1, 1], [1, 1]], b: [2, 2] })[1].text.ro).toMatch(/^L este singulară: .* o infinitate de soluții/)
    expect(randuri('UTRISb', { U: [[1, 1], [1, 1]], b: [2, 1], q: 1 })[1].text.en).toMatch(/^U is singular: .* has no solution/)
  })

  it('un sistem prea mare pentru calculul exact rămâne cu reziduul', () => {
    const n = 18
    const A = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1e300 : i < j ? 1e-300 : 0)))
    expect(randuri('S_GPP', { A, b: Array<number>(n).fill(1) }).map((x) => x.fel)).toEqual(['reziduu'])
  })
})

describe('felul unui rând', () => {
  const text = { ro: 'rândul', en: 'row' }
  const TOATE: Rand[] = [
    { text, fel: 'valoare', valoare: 12 },
    { text, fel: 'eroare', valoare: Infinity },
    { text, fel: 'reziduu', valoare: 1e-3, prag: 1e-3 },
    { text, fel: 'reziduu', valoare: NaN },
    { text, fel: 'eroare', valoare: 1e10 },
  ]

  it('doar un reziduu este bun sau rău; o eroare, oricât de mare, și o valoare nu se judecă', async () => {
    const l = linii(await deseneaza(<RanduriVerificare randuri={TOATE} />))
    expect(l.map((x) => x[0])).toEqual(['rand-valoare', 'rand-eroare', 'ok', 'rau', 'rand-eroare'])
    expect(l.map((x) => x[1])).toEqual(['valoare', 'eroare', 'reziduu', 'reziduu', 'eroare'])
    expect(l.map((x) => x[4])).toEqual(['', 'depinde și de condiționare', 'ok, ≤ 0.001', 'prea mare', 'depinde și de condiționare'])
  })

  it('titlul are eroarea cu trei cifre, iar rândul pe toate', async () => {
    const r: Rand[] = [TOATE[2], { text, fel: 'eroare', valoare: 0.00197436 }]
    expect(rezumatVerificare(r, 'ro')).toBe('reziduu ok, eroare 0.00197')
    expect(linii(await deseneaza(<RanduriVerificare randuri={r} />))[1][3]).toBe('0.00197436')
    // foaia de stil nu taie titlul verificării, cum le taie pe celelalte
    const css = readFileSync(join(__dirname, '../src/index.css'), 'utf8')
    expect(css.match(/\.panou\.verificare \.rezumat \{([^}]*)\}/)?.[1]).toMatch(/max-width: none;\s+white-space: normal;/)
  })

  it('fără rânduri de eroare, titlul panoului rămâne "ok" sau "prea mare"', () => {
    expect(rezumatVerificare([TOATE[0], TOATE[2]], 'ro')).toBe('ok')
    expect(rezumatVerificare([TOATE[2], TOATE[3]], 'en')).toBe('too large')
  })

  it('panoul explică o dată fiecare fel care apare, în limba aleasă', async () => {
    const panou = (r: Rand[]) => <Verificare randuri={r} stare="gata" cifre={0} onFinal={() => {}} />
    const explicate = (g: HTMLElement) => [...g.querySelectorAll('p')].map((p) => p.textContent)
    expect(explicate(await deseneaza(panou(TOATE)))).toEqual([...EXPLICATII_FEL.reziduu, ...EXPLICATII_FEL.eroare, ...EXPLICATII_FEL.valoare].map((t) => cumSeVede(t.ro)))
    localStorage.setItem('mn.limba', 'en')
    const g = await deseneaza(panou([TOATE[2]]))
    expect(explicate(g)).toEqual(EXPLICATII_FEL.reziduu.map((t) => cumSeVede(t.en)))
    expect(linii(g)[0].slice(1)).toEqual(['residual', 'row', '0.001', 'ok, ≤ 0.001'])
  })

  it('indicii și exponenții din rânduri, din explicații și din pragul cu t cifre se așază jos și sus', async () => {
    localStorage.clear()
    const r = randuri(...exemplul('S_GPP', 'reziduu-nul'))
    const g = await deseneaza(<Verificare randuri={r} stare="gata" cifre={3} onFinal={() => {}} />)
    const cu = (sel: string) => [...g.querySelectorAll(sel)].map((x) => [...x.querySelectorAll('sub, sup')].map((y) => `${y.tagName} ${y.textContent}`))
    // ‖b - Ax‖∞ / ‖b‖∞
    expect(cu('tr')[0]).toEqual(['SUB ∞', 'SUB ∞'])
    expect(cu('p').flat()).toEqual(expect.arrayContaining(['SUP −9', 'SUP −16', 'SUP 2 − 3', 'SUP 1 − 3']))
  })
})

describe('textele', () => {
  it('sunt propoziții întregi, la fel de multe în cele două limbi, fără să trimită la o sursă', () => {
    for (const [fel, t] of Object.entries(EXPLICATII_FEL).flatMap(([f, alineate]) => alineate.map((t) => [f, t] as const))) {
      expect(propozitii(t.ro).length, fel).toBe(propozitii(t.en).length)
      for (const l of ['ro', 'en'] as const) {
        expect(propozitii(t[l]).every(intreaga), fel).toBe(true)
        expect(greseliText(t[l], l), fel).toEqual([])
      }
    }
    for (const t of [...Object.values(FELURI), ...Object.values(EXPLICATII_FEL).flat(), ...Object.values(VERIFICARE)]) for (const s of [t.ro, t.en]) expect(s).not.toMatch(TIPARE.stil)
  })

  it('pragul numit este cel folosit', () => {
    expect(PRAG).toBe(1e-9)
    for (const s of Object.values(EXPLICATII_FEL.reziduu[0])) expect(s).toContain('10⁻⁹')
  })
})

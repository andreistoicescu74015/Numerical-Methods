// @vitest-environment jsdom
// Rândurile de verificare cu felul lor: ce promite algoritmul se judecă, distanța până la răspuns nu, pentru că
// ține și de condiționare. La S_G și S_GPP, eroarea lui x se măsoară față de soluția exactă a sistemului.
import { act, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, describe, expect, it } from 'vitest'
import { algoritm } from '../src/biblioteca'
import { RanduriVerificare, Verificare, rezumatVerificare } from '../src/componente/Verificare'
import { urma, type Intrari } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { PRAG, verifica, type Verificare as Rand } from '../src/motor/verificare'
import { Preferinte } from '../src/preferinte'
import { EXPLICATII_FEL, FELURI, VERIFICARE } from '../src/texte/verificare'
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
    expect([reziduul[0], reziduul[1], reziduul[4]]).toEqual(['ok', 'reziduu', 'ok'])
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

  it('o matrice singulară, pe care rotunjirile o lasă să ajungă la capăt, nu are față de ce să fie comparată', async () => {
    const N = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
    const r = randuri('S_GPP', { A: N, b: [6, 15, 24] })
    const [, eroarea] = linii(await deseneaza(<RanduriVerificare randuri={r} />))
    expect(eroarea[2]).toMatch(/^A este singulară: .* o infinitate de soluții/)
    expect([eroarea[0], eroarea[3], eroarea[4]]).toEqual(['rand-eroare', '', ''])
    expect(rezumatVerificare(r, 'ro')).toBe('reziduu ok')
    // Aceleași numere împărțite la 10: pe hârtie singulară, dar nu și cu numerele vecine păstrate în dublă precizie, a
    // căror soluție, (2, -1, 2), ar da o eroare de 100% la un x care verifică sistemul scris.
    const zecimi = randuri('S_G', { A: N.map((l) => l.map((x) => x / 10)), b: [0.6, 1.5, 2.4] })
    expect(zecimi[0].valoare).toBeLessThan(1e-15)
    expect([zecimi[1].valoare, zecimi[1].text.ro]).toEqual([NaN, r[1].text.ro])
    expect(randuri('S_G', { A: N.map((l) => l.map((x) => x / 10)), b: [1, 0, 0] })[1].text.ro).toContain('nu are nicio soluție')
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
    expect(l.map((x) => x[4])).toEqual(['', 'depinde și de condiționare', 'ok', 'prea mare', 'depinde și de condiționare'])
  })

  it('fără rânduri de eroare, titlul panoului rămâne "ok" sau "prea mare"', () => {
    expect(rezumatVerificare([TOATE[0], TOATE[2]], 'ro')).toBe('ok')
    expect(rezumatVerificare([TOATE[2], TOATE[3]], 'en')).toBe('too large')
  })

  it('panoul explică o dată fiecare fel care apare, în limba aleasă', async () => {
    const panou = (r: Rand[]) => <Verificare randuri={r} stare="gata" cifre={0} onFinal={() => {}} />
    const explicate = (g: HTMLElement) => [...g.querySelectorAll('p')].map((p) => p.textContent)
    expect(explicate(await deseneaza(panou(TOATE)))).toEqual([EXPLICATII_FEL.reziduu.ro, EXPLICATII_FEL.eroare.ro, EXPLICATII_FEL.valoare.ro])
    localStorage.setItem('mn.limba', 'en')
    const g = await deseneaza(panou([TOATE[2]]))
    expect(explicate(g)).toEqual([EXPLICATII_FEL.reziduu.en])
    expect(linii(g)[0].slice(1)).toEqual(['residual', 'row', '0.001', 'ok'])
  })
})

describe('textele', () => {
  it('sunt propoziții întregi, la fel de multe în cele două limbi, fără să trimită la o sursă', () => {
    for (const [fel, t] of Object.entries(EXPLICATII_FEL)) {
      expect(propozitii(t.ro).length, fel).toBe(propozitii(t.en).length)
      for (const l of ['ro', 'en'] as const) {
        expect(propozitii(t[l]).every(intreaga), fel).toBe(true)
        expect(greseliText(t[l], l), fel).toEqual([])
      }
    }
    for (const t of [...Object.values(FELURI), ...Object.values(EXPLICATII_FEL), ...Object.values(VERIFICARE)]) for (const s of [t.ro, t.en]) expect(s).not.toMatch(TIPARE.stil)
  })

  it('pragul numit este cel folosit', () => {
    expect(PRAG).toBe(1e-9)
    for (const s of Object.values(EXPLICATII_FEL.reziduu)) expect(s).toContain('10⁻⁹')
  })
})

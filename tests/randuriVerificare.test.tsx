// @vitest-environment jsdom
// Rândurile de verificare cu felul lor: ce promite algoritmul se judecă, distanța până la răspuns nu, pentru că
// ține și de condiționare.
import { act, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, describe, expect, it } from 'vitest'
import { RanduriVerificare, Verificare, rezumatVerificare } from '../src/componente/Verificare'
import { PRAG, type Verificare as Rand } from '../src/motor/verificare'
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

const linii = (g: HTMLElement) => [...g.querySelectorAll('tr')].map((r) => [r.className, ...[...r.querySelectorAll('td')].map((c) => c.textContent)])

beforeEach(() => {
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  window.history.replaceState(null, '', '/')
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

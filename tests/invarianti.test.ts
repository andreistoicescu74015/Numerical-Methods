// Ce ramane adevarat dupa fiecare pas complet: pe intrari aleatoare cu natura ceruta, invariantul
// din curs se verifica la fiecare limita dintre pasi; o linie de pseudocod stricata il face sa pice.
import { describe, expect, it } from 'vitest'
import { invariant, limite } from '../src/invarianti'
import { BIBLIOTECA, algoritm } from '../src/biblioteca'
import { urma, type Intrari } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { genereaza, type Aleator } from '../src/natura'
import { generator } from './ajutor'

const mat = (natura: Aleator | undefined, forma: [number, number], rnd: () => number, latimi?: [number, number]) => genereaza({ tip: 'matrice', natura, forma, latimi }, rnd) as number[][]
const vec = (n: number, rnd: () => number) => genereaza({ tip: 'vector', natura: 'nenul', forma: [n, 1] }, rnd) as number[]

// Intrarile fiecarui algoritm cu invariant si numarul de pasi ai buclei exterioare, din
// inregistrarea lui (campul `teste.invariant`); fiecare algoritm isi genereaza intrarile din samanta
// data, deci un algoritm nou nu le schimba pe ale celorlalti.
function cazuri(samanta: number): { id: string; intrari: Intrari; pasi: number }[] {
  return BIBLIOTECA.filter((a) => a.invariant).map((a) => ({ id: a.id, intrari: a.teste.invariant!.intrari(generator(samanta)), pasi: a.teste.invariant!.pasi }))
}

// abaterea invariantului la fiecare limita dintre pasi si cea mai mare dintre ele
function abateri(id: string, sursa: string, intrari: Intrari) {
  const program = parseaza(sursa)
  const rez = urma(program, intrari, { instantanee: 'toate' })
  const lim = limite(program, rez)
  const peLimite = lim.map((l) => invariant(algoritm(id)!, program, rez, intrari, l.pas)!.abatere)
  return { rez, lim, peLimite, max: Math.max(...peLimite) }
}

describe('ce rămâne adevărat după fiecare pas', () => {
  it('fiecare algoritm cu invariant își aduce cazul de verificat', () => {
    for (const a of BIBLIOTECA.filter((x) => x.invariant)) expect(a.teste.invariant, a.id).toBeDefined()
  })

  it('invariantul din curs se verifică la fiecare limită dintre pași, pe intrări aleatoare', () => {
    for (const samanta of [1, 2, 3]) {
      for (const c of cazuri(samanta)) {
        const { rez, lim, max } = abateri(c.id, algoritm(c.id)!.sursa, c.intrari)
        const unde = `${c.id}, sămânța ${samanta}`
        expect(rez.final, unde).toBe('gata')
        // o limita la inceputul fiecarui pas, plus iesirea din bucla
        expect(lim.map((l) => l.complete), unde).toEqual(Array.from({ length: c.pasi + 1 }, (_, i) => i))
        expect(lim.at(-1)!.final, unde).toBe(true)
        expect(max, unde).toBeLessThan(1e-10)
      }
    }
  })

  it('după un singur pas, enunțul e la singular, în ambele limbi', () => {
    for (const c of cazuri(4)) {
      const program = parseaza(algoritm(c.id)!.sursa)
      const rez = urma(program, c.intrari)
      const inv = invariant(algoritm(c.id)!, program, rez, c.intrari, limite(program, rez)[1].pas)!
      expect(inv.complete, c.id).toBe(1)
      const text = `${inv.text.ro} ${inv.text.en}`.replaceAll('{0}', '1')
      expect(text, c.id).not.toMatch(/(primele|primii|ultimele|first|last) 1\b/i)
    }
  })

  it('o linie stricată în G, CHOL sau QR face invariantul să pice; la CHOL, și când greșeala e doar în ultima coloană a lui L', () => {
    const rnd = generator(7)
    const strica = (id: string, linie: string, stricata: string, intrari: Intrari) => {
      const sursa = algoritm(id)!.sursa
      expect(sursa, id).toContain(linie)
      return abateri(id, sursa.replace(linie, stricata), intrari).max
    }
    expect(strica('G', 'a_ij ← a_ij - μ_ik a_kj', 'a_ij ← a_ij - 0.9 μ_ik a_kj', { A: mat('lider', [4, 4], rnd) })).toBeGreaterThan(1e-6)
    const spd = { A: mat('spd', [4, 4], rnd) }
    expect(strica('CHOL', 'a_kk ← l_kk = √α', 'a_kk ← l_kk = √α + 0.01', spd)).toBeGreaterThan(1e-6)
    // (k ≥ n) este 1 doar la ultimul pas: se strica doar l_nn, deci primele n - 1 coloane raman bune la
    // toate limitele, iar abaterea apare abia la ultima, in ultima coloana a lui A = LLᵀ
    const doarUltima = abateri('CHOL', algoritm('CHOL')!.sursa.replace('a_kk ← l_kk = √α', 'a_kk ← l_kk = √α + 0.01 * (k ≥ n)'), spd).peLimite
    expect(Math.max(...doarUltima.slice(0, -1))).toBeLessThan(1e-12)
    expect(doarUltima.at(-1)).toBeGreaterThan(1e-6)
    expect(strica('QR', 'ν ← (Σ_{i=k}^{m} u_ik a_ij) / β_k', 'ν ← (Σ_{i=k}^{m} u_ik a_ij)', { A: mat('oarecare', [5, 3], rnd) })).toBeGreaterThan(1e-6)
    expect(strica('LTRIS', 'x_i ← x_i / l_ii', 'x_i ← x_i / (2 l_ii)', { L: mat('inferior', [4, 4], rnd), b: vec(4, rnd) })).toBeGreaterThan(1e-6)
  })

  it('pe exemplul de la G, după primul pas: zerouri sub pivot, iar enunțul spune A^(2) = M_1 A', () => {
    const alg = algoritm('G')!
    const program = parseaza(alg.sursa)
    const intrari = { A: [[1, 2, 1], [2, 1, 2], [1, 1, 2]] }
    const rez = urma(program, intrari)
    const al2lea = limite(program, rez)[1]
    const inv = invariant(alg, program, rez, intrari, al2lea.pas)!
    expect(inv.complete).toBe(1)
    expect(inv.tex).toBe('A_{2} = M_{1}\\, A')
    expect(inv.abatere).toBeLessThan(1e-12)
  })

  it('o rulare oprită corect în buclă rămâne la începutul pasului la care s-a oprit, fără alarmă', () => {
    // CHOL pe o matrice care nu e pozitiv definita se opreste la pasul 2
    const program = parseaza(algoritm('CHOL')!.sursa)
    const intrari = { A: [[1, 2], [2, 1]] }
    const rez = urma(program, intrari)
    expect(rez.final).toBe('stop')
    const ultima = limite(program, rez).at(-1)!
    expect(ultima).toMatchObject({ complete: 1, final: false })
    expect(invariant(algoritm('CHOL')!, program, rez, intrari, rez.pasi.length - 1)!.abatere).toBeLessThan(1e-12)
  })

  it('fără alarme false când elementele cresc: S_G pe 3 cifre, un pivot de 1e-7, o diagonală de 1e-3', () => {
    const pePas = (id: string, intrari: Intrari, cifre?: number) => {
      const program = parseaza(algoritm(id)!.sursa)
      const rez = urma(program, intrari, { cifre })
      return Math.max(...limite(program, rez).map((l) => invariant(algoritm(id)!, program, rez, intrari, l.pas)!.abatere))
    }
    // exemplul din curs, cu 3 cifre: pragul pentru 3 cifre este 10^(2-3) = 0.1
    expect(pePas('S_G', { A: [[0.0001, 1], [1, 1]], b: [1, 2] }, 3)).toBeLessThan(0.1)
    const A = [[1e-7, 0.546, 0.832, -0.131], [0.409, 0.888, -0.972, -0.237], [0.244, 0.935, 0.031, 0.966], [0.538, -0.032, -0.041, -0.159]]
    expect(pePas('G', { A })).toBeLessThan(1e-9)
    const L = [[1e-3, 0, 0, 0], [0.5, 1e-3, 0, 0], [0.5, 0.9, 1e-3, 0], [0.8, 0.8, 0.7, 1e-3]]
    expect(pePas('LTRIS', { L, b: [-0.8, 0.8, 0.6, 0.8] })).toBeLessThan(1e-9)
  })

  it('pe un pseudocod modificat care iese din tablouri, invariantul nu aruncă excepții', () => {
    // LTRIS cu i = 1 : n+1 se opreste cu eroare la i = 4: invariantul ramane la cei 3 pasi compleți
    const ltris = parseaza(algoritm('LTRIS')!.sursa.replace('pentru i = 1 : n', 'pentru i = 1 : n+1'))
    const intrari = { L: [[2, 0, 0], [1, 3, 0], [-1, 2, 4]], b: [2, 7, 9] }
    const rez = urma(ltris, intrari)
    expect(rez.final).toBe('eroare')
    const inv = invariant(algoritm('LTRIS')!, ltris, rez, intrari, rez.pasi.length - 1)!
    expect(inv.complete).toBe(3)
    expect(inv.abatere).toBeLessThan(1e-12)
    // GPP cu k = 1 : n citeste p_n, care nu exista; nicio limita nu arunca
    const gpp = parseaza(algoritm('GPP')!.sursa.replace('pentru k = 1 : n-1', 'pentru k = 1 : n'))
    const A = { A: [[1, 2, 1], [2, 1, 2], [1, 1, 2]] }
    const r2 = urma(gpp, A)
    for (let k = 0; k < r2.pasi.length; k++) expect(() => invariant(algoritm('GPP')!, gpp, r2, A, k)).not.toThrow()
  })

  it('după ultimul pas, la Cholesky și la substituții, enunțul devine identitatea întreagă', () => {
    const cazuri: [string, Intrari, string][] = [
      ['CHOL', { A: [[4, 2, 2], [2, 5, 3], [2, 3, 6]] }, 'A = LL^T'],
      ['LU', { A: [[1, 2, 1], [2, 1, 2], [1, 1, 2]] }, 'A = LU'],
      ['LTRIS', { L: [[2, 0, 0], [1, 3, 0], [-1, 2, 4]], b: [2, 7, 9] }, 'Lx = b'],
    ]
    for (const [id, intrari, tex] of cazuri) {
      const program = parseaza(algoritm(id)!.sursa)
      const rez = urma(program, intrari)
      const ultima = limite(program, rez).at(-1)!
      const inv = invariant(algoritm(id)!, program, rez, intrari, ultima.pas)!
      expect(inv.final, id).toBe(true)
      expect(inv.tex, id).toBe(tex)
      expect(inv.abatere, id).toBeLessThan(1e-12)
    }
  })
})

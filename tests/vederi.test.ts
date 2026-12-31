// Matricele din formula, calculate din starea curenta: la final factorii refac A (LU = A, PA = LU,
// LLᵀ = A, QR = A), iar in timpul rularii L A_(k+1) = A; B si c sunt cele de pe slide-uri.
import { describe, expect, it } from 'vitest'
import { limite } from '../src/invarianti'
import { algoritm } from '../src/biblioteca'
import { stareLa, urma, type Intrari } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { linii, type Matrice } from '../src/motor/valori'
import { vederi, type Vedere } from '../src/vederi'
import { abatere, ori, transpusa, unitate, type M } from './ajutor'

function ruleaza(id: string, intrari: Intrari) {
  const program = parseaza(algoritm(id)!.sursa)
  const rez = urma(program, intrari)
  expect(rez.final).toBe('gata')
  const la = (k: number) => vederi(algoritm(id)!, program, rez, intrari, k)
  return { program, rez, la, final: la(rez.pasi.length - 1) }
}
const mat = (v: Vedere[], nume: string): M => linii(v.find((x) => x.nume === nume)!.tablou as Matrice)
const TOL = 1e-9

describe('matricele din formulă', () => {
  const A3 = [
    [1, 2, 1],
    [2, 1, 2],
    [1, 1, 2],
  ]

  it('G: la final LU = A, iar după primul pas L A_(2) = A', () => {
    const r = ruleaza('G', { A: A3 })
    expect(abatere(ori(mat(r.final, 'L'), mat(r.final, 'U')), A3)).toBeLessThan(TOL)
    const dupaUnPas = limite(r.program, r.rez).find((l) => l.complete === 1)!
    const v = r.la(dupaUnPas.pas)
    expect(abatere(ori(mat(v, 'L'), mat(v, 'U')), A3)).toBeLessThan(TOL)
    // L are deocamdata o singura coloana de multiplicatori
    expect(mat(v, 'L')[2][1]).toBe(0)
    expect(mat(v, 'L')[1][0]).toBe(2)
  })

  it('GPP pe exemplul de pe slide: PA = LU, cu L din multiplicatorii permutați; și pe o matrice cu o interschimbare după pasul lor', () => {
    // P A: liniile interschimbate in ordinea pasilor
    const permutata = (A: M, p: number[]): M => {
      const PA = A.map((l) => [...l])
      p.forEach((pk, k) => {
        if (pk > 0 && pk - 1 !== k) [PA[k], PA[pk - 1]] = [PA[pk - 1], PA[k]]
      })
      return PA
    }
    const A = [
      [0.01, 1, 1],
      [1, 2, 0],
      [2, 0, 1],
    ]
    const r = ruleaza('GPP', { A })
    expect(abatere(ori(mat(r.final, 'L'), mat(r.final, 'U')), permutata(A, (r.rez.stare.p as { d: number[] }).d))).toBeLessThan(TOL)
    // Pe slide se interschimba doar la pasul 1. Aici si la pasul 2: pasul 1 aduce sus linia 3 si scrie
    // multiplicatorii 4/8 si 2/8; pasul 2 schimba liniile 2 si 3 doar de la coloana 2 incolo, deci in
    // grila ei raman in ordinea 1/2, 1/4, iar in L trebuie sa stea in ordinea 1/4, 1/2.
    const B = [
      [2, 1, 1],
      [4, 3, 3],
      [8, 7, 9],
    ]
    const s = ruleaza('GPP', { A: B })
    const p = (s.rez.stare.p as { d: number[] }).d
    expect(p).toEqual([3, 3])
    expect(mat(s.final, 'L').map((l) => l[0])).toEqual([1, 0.25, 0.5])
    expect(abatere(ori(mat(s.final, 'L'), mat(s.final, 'U')), permutata(B, p))).toBeLessThan(TOL)
  })

  it('Crout și Cholesky refac A la final', () => {
    const lu = ruleaza('LU', { A: A3 })
    expect(abatere(ori(mat(lu.final, 'L'), mat(lu.final, 'U')), A3)).toBeLessThan(TOL)
    const spd = [
      [4, 2, 2],
      [2, 5, 3],
      [2, 3, 6],
    ]
    const ch = ruleaza('CHOL', { A: spd })
    expect(abatere(ori(mat(ch.final, 'L'), mat(ch.final, 'Lᵀ')), spd)).toBeLessThan(TOL)
    expect(abatere(mat(ch.final, 'Lᵀ'), transpusa(mat(ch.final, 'L')))).toBe(0)
  })

  it('QR: Q R = A și QᵀQ = I, cu vectorii Householder pe coloane', () => {
    const A = [
      [2, 3],
      [-1, 1],
      [2, -1],
    ]
    const r = ruleaza('QR', { A })
    const Q = mat(r.final, 'Q')
    const R = mat(r.final, 'R')
    expect(abatere(ori(Q, R), A)).toBeLessThan(TOL)
    expect(abatere(ori(transpusa(Q), Q), unitate(3))).toBeLessThan(TOL)
    const u = mat(r.final, 'u')
    expect(u[0][0]).toBeCloseTo(5 / 3, 12)
    expect(u[1][0]).toBeCloseTo(-1 / 3, 12)
    expect(u[0][1]).toBe(0)
  })

  it('SQR: cât a_kk ține locul lui β_k (liniile 17-19), R rămâne cu elementul diagonal pus deoparte în t', () => {
    const A = [
      [2, 3],
      [-1, 1],
      [2, -1],
    ]
    const r = ruleaza('SQR', { A, b: [1, 2, 3] })
    const R = mat(r.final, 'R')
    expect(R[0][0]).toBeCloseTo(-3, 12)
    expect(R[1][1]).toBeCloseTo(-Math.sqrt(10), 12)
    // la pasul liniei 17, a_11 tine β_1 = 5/3, iar r_11 este tot -3
    const pas17 = r.rez.pasi.findIndex((p) => p.linie === 17)
    expect(stareLa(r.rez, pas17).A.d[0]).toBeCloseTo(5 / 3, 12)
    expect(mat(r.la(pas17), 'R')[0][0]).toBeCloseTo(-3, 12)
    // de la iesirea din prima bucla R este cea finala, la fiecare pas al celorlalte doua
    const dupaQR = r.rez.pasi.findIndex((p) => p.linie === 15)
    for (let k = dupaQR; k < r.rez.pasi.length; k++) expect(abatere(mat(r.la(k), 'R'), R), `pasul ${k + 1}, linia ${r.rez.pasi[k].linie}`).toBe(0)
  })

  const goale = (v: Vedere[], nume: string) => [...(v.find((x) => x.nume === nume)!.necalculate ?? [])].sort()

  it('un element încă necalculat este gol, nu 0, și apare de când e scris: la Cholesky, Crout și QR se scriu 0 doar zerourile triunghiului', () => {
    const spd = [
      [4, 2, 2],
      [2, 5, 3],
      [2, 3, 6],
    ]
    const ch = ruleaza('CHOL', { A: spd })
    // la primul pas tot triunghiul inferior e gol, iar deasupra diagonalei L are zerouri adevarate
    expect(goale(ch.la(0), 'L')).toEqual(['1:1', '2:1', '2:2', '3:1', '3:2', '3:3'])
    expect(mat(ch.la(0), 'L')[0][1]).toBe(0)
    // pasul 6 al urmei scrie l_21: l_11 si l_21 au valoare, l_31 din aceeasi coloana inca nu
    expect(ch.rez.pasi[5].linie).toBe(7)
    expect(goale(ch.la(5), 'L')).toEqual(['2:2', '3:1', '3:2', '3:3'])
    expect(goale(ch.la(5), 'Lᵀ')).toEqual(['1:3', '2:2', '2:3', '3:3'])
    expect(mat(ch.la(5), 'L').map((l) => l[0])).toEqual([2, 1, 0])

    // Crout: L are diagonala calculata, U o are 1 din definitie
    const lu = ruleaza('LU', { A: A3 })
    expect(goale(lu.la(0), 'L')).toEqual(['1:1', '2:1', '2:2', '3:1', '3:2', '3:3'])
    expect(goale(lu.la(0), 'U')).toEqual(['1:2', '1:3', '2:3'])
    expect(mat(lu.la(0), 'U').map((l, i) => l[i])).toEqual([1, 1, 1])

    // QR: la pasul 12 al urmei a_11 tine u_11, deci r_11 este gol; linia 13 scrie r_12, apoi linia 14 r_11
    const qr = ruleaza('QR', { A: [[2, 3], [-1, 1], [2, -1]] })
    expect(goale(qr.la(11), 'R')).toEqual(['1:1', '1:2', '2:2'])
    expect(mat(qr.la(11), 'R')[1][0]).toBe(0)
    const linia = (nr: number) => qr.rez.pasi.findIndex((p) => p.linie === nr)
    expect(goale(qr.la(linia(13)), 'R')).toEqual(['1:1', '2:2'])
    expect(mat(qr.la(linia(13)), 'R')[0][1]).toBeCloseTo(-1, 12)
    expect(goale(qr.la(linia(14)), 'R')).toEqual(['2:2'])
    expect(mat(qr.la(linia(14)), 'R')[0][0]).toBeCloseTo(-3, 12)
  })

  it('la eliminare, un multiplicator necalculat este gol: zero scrie doar deasupra diagonalei și unde algoritmul nu are ce elimina', () => {
    // G: tot triunghiul de sub diagonala e gol la inceput; pasul 3 al urmei scrie μ_21
    const g = ruleaza('G', { A: A3 })
    expect(goale(g.la(0), 'L')).toEqual(['2:1', '3:1', '3:2'])
    expect(mat(g.la(0), 'L')).toEqual([[1, 0, 0], [0, 1, 0], [0, 0, 1]])
    expect(goale(g.la(2), 'L')).toEqual(['3:1', '3:2'])
    expect(mat(g.la(2), 'L')[1][0]).toBe(2)
    // un multiplicator calculat care iese 0 este un 0, nu un gol
    const cuZero = ruleaza('G', { A: [[1, 2], [0, 3]] })
    expect(goale(cuZero.la(2), 'L')).toEqual([])
    // Gb, r = 1: l_31, din afara benzii, este zero stiut de la inceput
    const T = [[1, 3, 0], [2, 1, 1], [0, 1, 4]]
    expect(goale(ruleaza('Gb', { A: T, r: 1, q: 1 }).la(0), 'L')).toEqual(['2:1', '3:2'])
    // GPPb pe aceeasi matrice: l_31 nu se stie dinainte, pentru ca interschimbarea pasului 2 aduce acolo
    // multiplicatorul lui l_21; dupa pasul 1 in care nu s-a calculat este 0
    const gppb = ruleaza('GPPb', { A: [[2, 1, 0], [1, 0, 1], [0, 1, 4]], r: 1, q: 1 })
    expect(goale(gppb.la(0), 'L')).toEqual(['2:1', '3:1', '3:2'])
    const unPas = limite(gppb.program, gppb.rez).find((l) => l.complete === 1)!.pas
    expect(goale(gppb.la(unPas), 'L')).toEqual(['3:2'])
    expect(mat(gppb.la(unPas), 'L').map((l) => l[0])).toEqual([1, 0.5, 0])
    expect((gppb.rez.stare.p as { d: number[] }).d).toEqual([1, 3])
    expect(mat(gppb.final, 'L').map((l) => l[0])).toEqual([1, 0, 0.5])
  })

  it('o valoare arătată într-un factor este cea finală, golurile doar se umplu, iar la sfârșit nu rămâne niciunul', () => {
    const plina = [[4, 2, 2, 0], [2, 5, 3, 1], [2, 3, 6, 2], [0, 1, 2, 7]]
    const inalta = [[2, 3, 1], [-1, 1, 0], [2, -1, 4], [1, 1, 1]]
    const banda = [[4, 1, 0, 0], [2, 5, 1, 0], [0, 1, 6, 2], [0, 0, 2, 7]]
    const cazuri: [string, Intrari, string[]][] = [
      ['CHOL', { A: plina }, ['L', 'Lᵀ']],
      ['LU', { A: plina }, ['L', 'U']],
      ['QR', { A: plina }, ['R']],
      ['QR', { A: inalta }, ['R']],
      ['SQR', { A: inalta, b: [1, 2, 3, 4] }, ['R']],
      ['G', { A: plina }, ['L']],
      ['S_G', { A: plina, b: [1, 2, 3, 4] }, ['L']],
      ['Gb', { A: banda, r: 1, q: 1 }, ['L']],
    ]
    for (const [id, intrari, factori] of cazuri) {
      const r = ruleaza(id, intrari)
      for (const nume of factori) {
        const la_sfarsit = mat(r.final, nume)
        let inainte: string[] | null = null
        for (let k = 0; k < r.rez.pasi.length; k++) {
          const v = r.la(k)
          // R apare de cand exista β
          if (v.length === 0) continue
          const g = goale(v, nume)
          if (inainte) for (const x of g) expect(inainte, `${id}, ${nume}, pasul ${k + 1}`).toContain(x)
          inainte = g
          mat(v, nume).forEach((l, i) => l.forEach((x, j) => (g.includes(`${i + 1}:${j + 1}`) ? undefined : expect(x, `${id}, ${nume}(${i + 1},${j + 1}), pasul ${k + 1}`).toBe(la_sfarsit[i][j]))))
        }
        expect(inainte, `${id}, ${nume}`).toEqual([])
      }
    }
    // cu pivotare, multiplicatorii calculati isi schimba linia la interschimbari, dar golurile tot doar se umplu
    for (const [id, intrari] of [['GPP', { A: [[2, 1, 1], [4, 3, 3], [8, 7, 9]] }], ['GPPb', { A: banda, r: 1, q: 1 }], ['S_GPP', { A: plina, b: [1, 2, 3, 4] }]] as [string, Intrari][]) {
      const r = ruleaza(id, intrari)
      // L apare de cand exista p
      const cate = r.rez.pasi.flatMap((_, k) => (r.la(k).length ? [goale(r.la(k), 'L').length] : []))
      expect(cate[0], id).toBeGreaterThan(0)
      expect(cate.every((x, k) => k === 0 || x <= cate[k - 1]), id).toBe(true)
      expect(cate.at(-1), id).toBe(0)
    }
  })

  it('QR cu o coloană nulă de la diagonală în jos: β_k = 0 nu are reflector, dar cei de după el rămân, deci QR = A', () => {
    for (const A of [[[0, 1], [0, 2], [0, 2]], [[1, 1, 1], [0, 0, 1], [0, 0, 2], [0, 0, 2]], [[1, 2], [1, 2], [1, 2]]]) {
      const r = ruleaza('QR', { A })
      expect((r.rez.stare['β'] as { d: number[] }).d.some((b) => Math.abs(b) < 1e-12), JSON.stringify(A)).toBe(true)
      expect(abatere(ori(mat(r.final, 'Q'), mat(r.final, 'R')), A), JSON.stringify(A)).toBeLessThan(TOL)
    }
    // u_1 = 0, iar u_2 este cel al coloanei 2, cu β_2 pe diagonala
    const r = ruleaza('QR', { A: [[0, 1], [0, 2], [0, 2]] })
    const u = mat(r.final, 'u')
    expect(u.map((l) => l[0])).toEqual([0, 0, 0])
    expect(u[1][1]).toBeCloseTo(1 + 1 / Math.SQRT2, 12)
  })

  it('QR pe o matrice pătrată sau lată: la ieșirea din buclă și ultima linie a lui R este terminată, deci Q R = A', () => {
    const patrata = [
      [2, 1, 0, 1],
      [1, 3, 1, 0],
      [0, 1, 4, 1],
      [1, 0, 1, 5],
    ]
    const lata = [
      [1, 2, 3, 4],
      [2, 1, 0, 1],
    ]
    for (const A of [patrata, lata]) {
      const r = ruleaza('QR', { A })
      const R = mat(r.final, 'R')
      expect(R.at(-1)!.at(-1)).toBe(linii(r.rez.stare.A as Matrice).at(-1)!.at(-1))
      expect(abatere(ori(mat(r.final, 'Q'), R), A)).toBeLessThan(TOL)
      expect(r.final.find((v) => v.nume === 'R')!.necalculate?.size).toBe(0)
      // inainte de ultimul pas al buclei, ultima linie nu este inca a lui R
      const ultimul = limite(r.program, r.rez).filter((l) => !l.final).at(-1)!.pas
      expect([...r.la(ultimul).find((v) => v.nume === 'R')!.necalculate!]).toContain(`${A.length}:${A.length}`)
    }
  })

  it('Jacobi și Gauss-Seidel: B și c de pe slide-uri', () => {
    const j = ruleaza('JACOBI', { A: [[2, 1], [5, 7]], b: [11, 13], x: [1, 1], tol: 1e-3, maxiter: 100 })
    expect(abatere(mat(j.final, 'B'), [[0, -1 / 2], [-5 / 7, 0]])).toBeLessThan(TOL)
    expect((j.final.find((v) => v.nume === 'c')!.tablou as { d: number[] }).d).toEqual([11 / 2, 13 / 7])
    const g = ruleaza('GS', { A: [[16, 3], [7, -11]], b: [11, 13], x: [1, 1], tol: 1e-6, maxiter: 100 })
    expect(abatere(mat(g.final, 'B'), [[0, -0.1875], [0, -21 / 176]])).toBeLessThan(TOL)
  })

  it('MPI: μI − A la iterația curentă; RFG: U_k x are zerouri sub k', () => {
    const A = [
      [2, 3, 2, -6],
      [1, 0, 0, 0],
      [0, 1, 0, 0],
      [0, 0, 1, 0],
    ]
    const r = ruleaza('MPI', { A, y: [1, 0, 0, 0], tol: 1e-15, maxiter: 50 })
    const B = mat(r.final, 'μI−A')
    const mu = r.rez.scalari['μ']
    expect(B[0][0]).toBeCloseTo(mu - 2, 12)
    expect(B[1][0]).toBe(-1)
    const f = ruleaza('RFG', { x: [2, -1, 2], k: 1 })
    const U = mat(f.final, 'U')
    const Ux = U.map((l) => l.reduce((s, v, i) => s + v * [2, -1, 2][i], 0))
    expect(Ux[0]).toBeCloseTo(-3, 12)
    expect(Math.abs(Ux[1]) + Math.abs(Ux[2])).toBeLessThan(TOL)
  })

  it('GPP cu A dată ca scalar sau ca vector: rularea se oprește, iar vederile lipsesc, fără excepție', () => {
    const gpp = algoritm('GPP')!
    const program = parseaza(gpp.sursa)
    for (const A of [5, [1, 2]]) {
      const rez = urma(program, { A })
      expect(rez.final).toBe('eroare')
      expect(vederi(gpp, program, rez, { A }, rez.pasi.length - 1)).toEqual([])
    }
  })

  it('algoritmii fără factorizare nu au vederi', () => {
    expect(ruleaza('matvec', { A: [[1, 2], [3, 4]], x: [1, 1] }).final).toEqual([])
    expect(ruleaza('LTRIS', { L: [[2, 0], [1, 3]], b: [2, 4] }).final).toEqual([])
  })
})

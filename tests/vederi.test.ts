// Matricele din formula, calculate din starea curenta: la final factorii refac A (LU = A, PA = LU,
// LLᵀ = A, QR = A), iar in timpul rularii L A_(k+1) = A; B si c sunt cele de pe slide-uri.
import { describe, expect, it } from 'vitest'
import { BIBLIOTECA, algoritm } from '../src/biblioteca'
import * as f from '../src/biblioteca/factori'
import type { Fisa, Vedere as FisaVedere } from '../src/biblioteca/fisa'
import { invariant } from '../src/invarianti'
import { granite, moment } from '../src/moment'
import { stareLa, urma, type Intrari } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { linii, type Matrice, type Tablou } from '../src/motor/valori'
import { opriri } from '../src/niveluri'
import { vederi, type Vedere } from '../src/vederi'
import { abatere, aleatoare, generator, ori, transpusa, unitate, type M } from './ajutor'
import { TIPARE, greseliText } from './tipare'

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
    const dupaUnPas = granite(r.program, r.rez).find((g) => g.completi === 1)!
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
    const unPas = granite(gppb.program, gppb.rez).find((g) => g.completi === 1)!.pas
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
      const ultimul = granite(r.program, r.rez).filter((g) => !g.final).at(-1)!.pas
      expect([...r.la(ultimul).find((v) => v.nume === 'R')!.necalculate!]).toContain(`${A.length}:${A.length}`)
    }
  })

  it('QR: în pasul în curs, un element al lui R apare exact când se scrie, și când reflectorul nu îi schimbă valoarea', () => {
    const rnd = generator(11)
    // coloane ortogonale (ν = 0), r_11 = β_1 = 2, o coloana nula, formele patrata si lata
    const matrici: M[] = [[[1, 1], [1, -1], [0, 0]], [[-2, 1, 1], [0, 3, 1], [0, 4, 1], [0, 0, 1]], [[1, 1, 1], [0, 0, 1], [0, 0, 2], [0, 0, 2]], aleatoare(4, 4, rnd), aleatoare(2, 4, rnd), aleatoare(5, 3, rnd)]
    for (const [id, A] of [...matrici.map((A) => ['QR', A] as const), ...matrici.filter((A) => A.length > A[0].length).map((A) => ['SQR', A] as const)]) {
      const intrari: Intrari = id === 'QR' ? { A } : { A, b: A.map((_, i) => i + 1) }
      const program = parseaza(algoritm(id)!.sursa)
      const rez = urma(program, intrari)
      const [m, n] = [A.length, A[0].length]
      const g = granite(program, rez)
      let cuR = 0
      rez.pasi.forEach((_, k) => {
        const R = vederi(algoritm(id)!, program, rez, intrari, k).find((v) => v.nume === 'R')
        if (!R) return
        cuR++
        const { pas, completi } = g.filter((x) => x.pas <= k).at(-1) ?? { pas: 0, completi: 0 }
        const terminate = completi === Math.min(m - 1, n) ? m : completi
        // celulele scrise de la inceputul pasului, fara componentele lui u
        const scrise = new Set(rez.pasi.slice(pas, k + 1).flatMap((p) => p.celule.filter((c) => c.nume === 'A' && c.rol === 'scris' && !c.mult).map((c) => `${c.i}:${c.j}`)))
        const gol = (i: number, j: number) => j >= i && i > terminate && !(i === completi + 1 && scrise.has(`${i}:${j}`))
        const asteptate = A.flatMap((l, i) => l.flatMap((_, j) => (gol(i + 1, j + 1) ? [`${i + 1}:${j + 1}`] : [])))
        expect([...R.necalculate!].sort(), `${id} ${JSON.stringify(A)}, pasul ${k + 1}, linia ${rez.pasi[k].linie}`).toEqual(asteptate.sort())
      })
      expect(cuR, id).toBeGreaterThan(m * n)
    }
  })

  it('QR cu reflectorul aplicat de la ultima coloană spre prima: elementele liniei lui R apar în ordinea în care se scriu', () => {
    const A = aleatoare(4, 4, generator(5))
    const program = parseaza(algoritm('QR')!.sursa.replace('pentru j = k+1 : n', 'pentru j = n : -1 : k+1'))
    const rez = urma(program, { A })
    expect(rez.final).toBe('gata')
    const aparute: string[] = []
    rez.pasi.forEach((_, k) => {
      const R = vederi(algoritm('QR')!, program, rez, { A }, k).find((v) => v.nume === 'R')
      if (R) for (let j = 1; j <= 4; j++) for (let i = 1; i <= j; i++) if (!R.necalculate!.has(`${i}:${j}`) && !aparute.includes(`${i}:${j}`)) aparute.push(`${i}:${j}`)
    })
    expect(aparute).toEqual(['1:4', '1:3', '1:2', '1:1', '2:4', '2:3', '2:2', '3:4', '3:3', '4:4'])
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
    // textul numeste sistemul care se rezolva la iteratia curenta
    expect(r.final.find((v) => v.nume === 'μI−A')!.text).toEqual({
      ro: 'matricea sistemului (μI − A) z = y la iterația curentă, înainte de eliminare',
      en: 'the matrix of the system (μI − A) z = y at the current iteration, before the elimination',
    })
    const f = ruleaza('RFG', { x: [2, -1, 2], k: 1 })
    const U = mat(f.final, 'U')
    const Ux = U.map((l) => l.reduce((s, v, i) => s + v * [2, -1, 2][i], 0))
    expect(Ux[0]).toBeCloseTo(-3, 12)
    expect(Math.abs(Ux[1]) + Math.abs(Ux[2])).toBeLessThan(TOL)
  })

  it('la o matrice bandă, M_k se vede la fiecare pas k, de când sunt calculați multiplicatorii din bandă, iar U de după pas este M_k P_k ori U dinainte', () => {
    const [r, q] = [1, 2]
    const A = [[1, 2, 3, 0, 0], [4, 1, 2, 1, 0], [0, 3, 1, 2, 2], [0, 0, 5, 1, 1], [0, 0, 0, 2, 3]]
    for (const id of ['Gb', 'GPPb']) {
      const { program, rez } = ruleaza(id, { A, r, q })
      const zero = [algoritm(id)!.zerouri!].flat()[0].zero
      const p = id === 'GPPb' ? 'p' : undefined
      const [M, U] = [f.matriceMk('A', zero), f.factoriEliminare('A', p, zero).find((v) => v.nume === 'U')!]
      const la = (v: FisaVedere, k: number) => { const g = v.calcul(moment({}, program, rez, { A, r, q }, k)); return g && linii(('tablou' in g ? g.tablou : g) as Matrice) }
      const g = granite(program, rez)
      expect(g.at(-1)!.completi).toBe(4)
      for (let k = 1; k < g.length; k++) {
        const [inainte, dupa] = [g[k - 1].pas, g[k].pas]
        const Mk = la(M, dupa - 1)
        expect(Mk, `${id}, pasul ${k}`).not.toBeNull()
        const Pk = p ? la(f.matricePk('A', p), dupa - 1)! : unitate(5)
        expect(abatere(ori(Mk!, ori(Pk, la(U, inainte)!)), la(U, dupa)!), `${id}, pasul ${k}`).toBeLessThan(TOL)
        // la inceputul pasului multiplicatorul din banda nu este inca impartit
        expect(la(M, inainte), `${id}, începutul pasului ${k}`).toBeNull()
      }
    }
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

  it('o declarație nu calculează nicio poziție: "scrise" și "drum" pornesc după ea, iar P_k lipsește până la linia care scrie p_k', () => {
    const gpp = algoritm('GPP')!
    const intrari = { A: [[1, 2], [3, 4]] }
    const program = parseaza(gpp.sursa)
    const rez = urma(program, intrari)
    const la = (k: number) => moment({}, program, rez, intrari, k)
    expect(rez.pasi[0].fel).toBe('fie')
    expect([...la(0).scrise('p')]).toEqual([])
    expect(la(0).drum('p')).toEqual([])
    const linia5 = rez.pasi.findIndex((p) => p.linie === 5)
    const P = f.matricePk('A', 'p')
    for (let k = 0; k < linia5; k++) expect(P.calcul(la(k)), `pasul ${k + 1}`).toBeNull()
    expect(P.calcul(la(linia5))).toMatchObject({ d: [0, 1, 1, 0] })
    expect([[...la(linia5).scrise('p')], la(linia5).drum('p')]).toEqual([['1:1'], [[2]]])
    // tabloul declarat este gol pana la prima scriere, iar o declaratie din bucla il goleste din nou
    const L = `fie L[n,n]
pentru k = 1 : 2
    l_kk ← a_kk
    fie L[n,n]`
    const pL = parseaza(L)
    const rL = urma(pL, intrari)
    expect(rL.pasi.map((_, k) => moment({}, pL, rL, intrari, k).scrise('L').size)).toEqual([0, 0, 1, 0, 0, 1, 0, 0])
  })

  it('"scriseInPas" ține doar ce s-a calculat de la începutul pasului în curs, iar înainte de buclă și după ea, ce s-a calculat acolo', () => {
    const intrari = { x: [0, 0, 0] }
    const program = parseaza(`x_1 ← 9
pentru k = 1 : 2
    x_k ← k
    x_{k+1} ← k
    fie y[2]
    y_k ← k
x_3 ← 5`)
    const rez = urma(program, intrari)
    expect(rez.final).toBe('gata')
    const la = (k: number, t: string) => { const m = moment({}, program, rez, intrari, k); return [[...m.scriseInPas(t)].sort().join(' '), [...m.scrise(t)].sort().join(' ')] }
    expect(rez.pasi.map((p, k) => [p.linie, ...la(k, 'x')])).toEqual([
      [1, '1:1', '1:1'],
      [2, '', '1:1'], [3, '1:1', '1:1'], [4, '1:1 2:1', '1:1 2:1'], [5, '1:1 2:1', '1:1 2:1'], [6, '1:1 2:1', '1:1 2:1'],
      [2, '', '1:1 2:1'], [3, '2:1', '1:1 2:1'], [4, '2:1 3:1', '1:1 2:1 3:1'], [5, '2:1 3:1', '1:1 2:1 3:1'], [6, '2:1 3:1', '1:1 2:1 3:1'],
      [7, '3:1', '1:1 2:1 3:1'], [rez.pasi.at(-1)!.linie, '3:1', '1:1 2:1 3:1'],
    ])
    // declaratia din bucla face tabloul din nou
    expect(rez.pasi.map((_, k) => la(k, 'y')[0])).toEqual(['', '', '', '', '', '1:1', '', '', '', '', '2:1', '', ''])
  })

  it('factorul de creștere: fără pivotare un pivot mic îl face oricât de mare, cu pivotare parțială ajunge cel mult la 2ⁿ⁻¹, iar multiplicatorii nu intră în el', () => {
    const curba = (id: string, A: M, nume = 'A') => {
      const program = parseaza(algoritm(id)!.sursa.replace(/(?<!\p{L})[Aa](?!\p{L})/gu, (c) => (nume === 'A' ? c : c === 'A' ? nume : nume.toLowerCase())))
      const rez = urma(program, { [nume]: A })
      expect(rez.final).toBe('gata')
      const x = f.factorCrestere(nume, undefined, id === 'GPP' ? 'partiala' : undefined)
      return rez.pasi.map((_, k) => x.valoare(moment({}, program, rez, { [nume]: A }, k)) as number)
    }
    // multiplicatorul este 10⁴, iar elementul nou 1 − 10⁴
    const mic = [[1e-4, 1], [1, 1]]
    expect([curba('G', mic)[0], curba('G', mic).at(-1)]).toEqual([1, 9999])
    expect(Math.max(...curba('GPP', mic))).toBe(1)
    // matricea pe care ultima coloana se dubleaza la fiecare pas
    const margine = [[1, 0, 0, 1], [-1, 1, 0, 1], [-1, -1, 1, 1], [-1, -1, -1, 1]]
    expect(Math.max(...curba('GPP', margine))).toBe(8)
    expect(curba('GPP', margine, 'H')).toEqual(curba('GPP', margine))
    // fata de cel mai mare element al lui A, nu fata de 1; fara niciun element nenul nu are sens
    expect(Math.max(...curba('GPP', margine.map((l) => l.map((x) => 5 * x))))).toBe(8)
    expect(f.factorCrestere('A').valoare(moment({}, parseaza('x ← a_11'), urma(parseaza('x ← a_11'), { A: [[0]] }), { A: [[0]] }, 0))).toBeNull()
    expect([f.factorCrestere('H').nume, f.factorCrestere('A').text.ro.endsWith('fără pivotare γ poate fi oricât de mare.'), f.factorCrestere('A', undefined, 'partiala').text.en.endsWith('with partial pivoting γ is at most 2ⁿ⁻¹.')]).toEqual(['\\max_{i,j} |h^{(k)}_{ij}| \\,/\\, \\max_{i,j} |h_{ij}|', true, true])
  })

  // Matricea unei etape (M_k, P_k, U_k) este cea cu care se inmulteste, nu doar una cu numere: la fiecare trecere
  // printr-o bucla de pe primul nivel, un tablou schimbat de etapele cu matrice iese din cel dinainte inmultit cu
  // matricele lor, in ordinea in care se trece prin etape. Fisa nu spune de care parte se inmulteste, deci se incearca
  // amandoua, aceeasi la fiecare trecere printr-o etapa. Valorile pastrate (μ, u) stau in locul unor zerouri.
  const CU_MATRICE = BIBLIOTECA.filter((a) => a.fisa?.etape.some((e) => e.matrice))
  it.each(CU_MATRICE.map((a) => a.id))('%s: matricea unei etape, înmulțită cu matricea dinaintea trecerii, o dă pe cea de după', (id) => {
    const fisa = algoritm(id)!.fisa!
    const program = parseaza(fisa.sursa)
    const coloane = (t: Tablou): M => (t.tip === 'matrice' ? linii(t) : t.d.map((x) => [x]))
    // pe un exemplu care da alt rezultat matricea de intrare incalca o ipoteza (nu este banda), deci si egalitatea
    const intrari = [...fisa.exemple.filter((e) => e.final === 'gata').map((e) => e.valori), fisa.teste.cost.intrari(5, generator(2)), ...(fisa.teste.invariant ? [fisa.teste.invariant.intrari(generator(3))] : [])] as Intrari[]
    let verificate = 0
    for (const v of intrari) {
      const rez = urma(program, v)
      expect(rez.final).toBe('gata')
      const la = (k: number) => moment(fisa, program, rez, v, k)
      const { iteratie, tact } = opriri(program, rez, fisa.etape)
      for (const trecere of iteratie.filter((o) => o.fel === 'lucru' && o.bucle.length)) {
        const factori = tact.filter((t) => t.de >= trecere.de && t.pana <= trecere.pana && t.etapa !== null && fisa.etape[t.etapa].matrice).map((t) => {
          // matricea, dupa ce i s-au calculat toate numerele; lipseste cand pasul nu inmulteste cu nimic (β_k = 0)
          const pasi = Array.from({ length: t.pana - t.de + 1 }, (_, k) => t.pana - k)
          const g = pasi.map((k) => fisa.etape[t.etapa!].matrice!.calcul(la(k))).find((x) => x)
          return { etapa: t.etapa!, N: g ? coloane('tablou' in g ? g.tablou : g) : null, scrise: new Set(rez.pasi.slice(t.de, t.pana + 1).flatMap((p) => p.scrieri.map((w) => w.nume))) }
        })
        const dupa = la(trecere.pana)
        // urma nu are un moment dinaintea primului pas: acolo sunt intrarile
        const deLaIntrare = () => ({ stare: Object.fromEntries(Object.entries(dupa.intrari).flatMap(([n, t]) => (typeof t === 'object' ? [[n, t]] : []))), pastrate: () => new Set<string>() })
        const inainte = trecere.de > 0 ? la(trecere.de - 1) : deLaIntrare()
        const curata = (m: Pick<typeof dupa, 'stare' | 'pastrate'>, nume: string): M => { const p = m.pastrate(nume); return coloane(m.stare[nume]).map((l, i) => l.map((x, j) => (p.has(`${i + 1}:${j + 1}`) ? 0 : x))) }
        for (const nume of new Set(factori.flatMap((x) => [...x.scrise]))) {
          if (!inainte.stare[nume]) continue
          const [X, Y] = [curata(inainte, nume), curata(dupa, nume)]
          if (abatere(X, Y) === 0) continue
          const aici = factori.filter((x) => x.scrise.has(nume))
          const etape = [...new Set(aici.map((x) => x.etapa))]
          const posibile = Array.from({ length: 2 ** etape.length }, (_, parti) =>
            aici.reduce<M | null>((W, { N, etapa }) => {
              if (!W || !N) return W
              const [A, B] = (parti >> etape.indexOf(etapa)) & 1 ? [W, N] : [N, W]
              return A[0].length === B.length ? ori(A, B) : null
            }, X),
          )
          expect(Math.min(...posibile.map((W) => (W && W[0].length === Y[0].length ? abatere(W, Y) : Infinity))) / Math.max(1, ...X.flat().map(Math.abs)), `${nume}, pașii ${trecere.de + 1}-${trecere.pana + 1}, ${JSON.stringify(v)}`).toBeLessThan(1e-9)
          verificate++
        }
      }
    }
    expect(verificate).toBeGreaterThan(0)
  })

  // Ajutoarele din src/biblioteca/factori.ts, chemate cu numele din pseudocodul bibliotecii, apoi cu altele: pe
  // acelasi pseudocod, cu tablourile redenumite, dau la fiecare pas aceleasi matrice, aceleasi celule goale si
  // acelasi invariant, cu noile nume in formule si in texte.
  describe('ajutoarele citesc tablourile după numele primit', () => {
    const S = { doc: 'slide', curs: 'III', titlu: '' } as const
    const [plina, inalta] = [[[4, 2, 2], [2, 5, 3], [2, 3, 6]], [[2, 3], [-1, 1], [2, -1]]]
    const iterativ = { A: [[4, 1, 0], [1, 5, 2], [0, 2, 6]], b: [1, 2, 3], x: [1, 1, 1], tol: 1e-3, maxiter: 50 }
    // algoritmul, intrarile, numele noi, ce scrie o fisa; `z` da numele de acum al unui tablou
    const cazuri: [string, Intrari, Record<string, string>, (z: (nume: string) => string) => Pick<Fisa, 'vederi' | 'invariant'>][] = [
      ['G', { A: plina }, { A: 'H' }, (z) => ({ vederi: f.factoriEliminare(z('A')), invariant: f.invariantEliminare(z('A'), S) })],
      ['GPP', { A: [[2, 1, 1], [4, 3, 3], [8, 7, 9]] }, { A: 'H', p: 's' }, (z) => ({ vederi: f.factoriEliminare(z('A'), z('p')), invariant: f.invariantEliminare(z('A'), S, z('p')) })],
      ['LU', { A: plina }, { A: 'H' }, (z) => ({ vederi: f.factoriCrout(z('A')), invariant: f.invariantCrout(z('A'), S) })],
      ['CHOL', { A: plina }, { A: 'H' }, (z) => ({ vederi: f.factoriCholesky(z('A')), invariant: f.invariantCholesky(z('A'), S) })],
      ['QR', { A: inalta }, { A: 'H', β: 'γ' }, (z) => ({ vederi: f.factoriQR(z('A'), z('β')), invariant: f.invariantQR(z('A'), z('β'), S) })],
      ['SQR', { A: inalta, b: [1, 2, 3] }, { A: 'H', β: 'γ', t: 'w' }, (z) => ({ vederi: f.factoriQR(z('A'), z('β'), z('t')), invariant: f.invariantQR(z('A'), z('β'), S) })],
      ['RFG', { x: [2, -1, 2, 1], k: 2 }, { x: 'y', β: 'γ', k: 'p' }, (z) => ({ vederi: [f.matriceReflector(z('x'), z('β'), z('k'))] })],
      ['MPI', { A: [[2, 1], [1, 3]], y: [1, 0], tol: 1e-6, maxiter: 50 }, { A: 'H', μ: 'λ', z: 'w', y: 'v' }, (z) => ({ vederi: [f.matriceDeplasata(z('A'), z('μ'), z('z'), z('y'))] })],
      ['JACOBI', iterativ, { A: 'H', b: 'd' }, (z) => ({ vederi: f.factoriIteratie('jacobi', z('A'), z('b')) })],
      ['GS', iterativ, { A: 'H', b: 'd' }, (z) => ({ vederi: f.factoriIteratie('gs', z('A'), z('b')) })],
      ['LTRIS', { L: [[2, 0, 0], [1, 3, 0], [-1, 2, 4]], b: [2, 7, 9] }, { L: 'T', x: 'z', b: 'd' }, (z) => ({ invariant: f.invariantInainte(z('L'), z('x'), z('b'), S) })],
      ['UTRIS', { U: [[2, 1, -1], [0, 3, 2], [0, 0, 4]], b: [2, 7, 9] }, { U: 'T', x: 'z', b: 'd' }, (z) => ({ invariant: f.invariantInapoi(z('U'), z('x'), z('b'), S) })],
    ]

    it.each(cazuri)('%s', (id, intrari, nume, scrie) => {
      const inlocuieste = (t: string, cu: string[][]) => cu.reduce((s, [de, la]) => s.replace(new RegExp(`(?<!\\p{L})${de}(?!\\p{L})`, 'gu'), la), t)
      // in pseudocod, elementele unei matrice au litera ei mica: H si h_ij
      const inPseudocod = (t: string) => inlocuieste(t, Object.entries(nume).flatMap(([de, la]) => (de === de.toLowerCase() ? [[de, la]] : [[de, la], [de.toLowerCase(), la.toLowerCase()]])))
      const inTex = (t: string) => t.replace(/\\[a-zA-Z]+|\p{L}/gu, (c) => nume[c] ?? c)
      // in texte, numele stau si in produse scrise legat: PA = LU, μI − A
      const legate = Object.entries(nume).flatMap(([de, la]) => [[de, la], [`P${de}`, `P${la}`], [`${de}I`, `${la}I`]])
      const inText = (t: { ro: string; en: string }) => ({ ro: inlocuieste(t.ro, legate), en: inlocuieste(t.en, legate) })
      // elementele unei matrice, a_ij, au litera ei mica; "a" singur este un cuvant
      const mici = Object.fromEntries(Object.entries(nume).flatMap(([de, la]) => (de === de.toLowerCase() ? [] : [[de.toLowerCase(), la.toLowerCase()]])))
      const elementeTex = (t: string) => t.replace(/\\[a-zA-Z]+|(?<!\p{L})\p{Ll}(?=_)/gu, (c) => mici[c] ?? c)
      const elemente = (t: { ro: string; en: string }) => ({ ro: elementeTex(t.ro), en: elementeTex(t.en) })
      const cu = (sursa: string, date: Intrari, fisa: Pick<Fisa, 'vederi' | 'invariant'>) => {
        const program = parseaza(sursa)
        const rez = urma(program, date)
        expect(rez.final).toBe('gata')
        const alg = { fisa: fisa as Fisa }
        return rez.pasi.map((_, k) => ({ v: vederi(alg, program, rez, date, k), i: invariant(alg, program, rez, date, k) }))
      }
      const { sursa } = algoritm(id)!
      const vechi = cu(sursa, intrari, scrie((x) => x))
      const nou = cu(inPseudocod(sursa), Object.fromEntries(Object.entries(intrari).map(([n, v]) => [nume[n] ?? n, v])), scrie((x) => nume[x] ?? x))
      expect(nou.length).toBe(vechi.length)
      vechi.forEach(({ v, i }, k) => {
        expect(nou[k].v, `pasul ${k + 1}`).toEqual(v.map((x) => ({ ...x, nume: inTex(x.nume), text: inText(x.text) })))
        if (i) expect(nou[k].i, `pasul ${k + 1}`).toMatchObject({ complete: i.complete, final: i.final, abatere: i.abatere, tex: inTex(i.tex), text: inText(i.text), seMentine: { text: elemente(inText(i.seMentine!.text)), formula: elementeTex(inTex(i.seMentine!.formula!)) } })
      })
      // textele vederilor nu numesc o sursa si nu au semnele pe care proiectul nu le foloseste
      for (const { text } of vechi.at(-1)!.v) expect([...greseliText(text.ro, 'ro'), ...greseliText(text.en, 'en'), TIPARE.stil.test(text.ro + text.en)], text.ro).toEqual([false])
      const { vederi: cuVederi, invariant: cuInvariant } = scrie((x) => x)
      expect([vechi.some((x) => x.v.length > 0), vechi.some((x) => x.i)]).toEqual([!!cuVederi, !!cuInvariant])
    })
  })

  describe('eliminarea făcută de un algoritm apelat sau pe o copie', () => {
    const L4 = [[2, 1, 0, 0], [4, 3, 1, 0], [0, 3, 4, 1], [0, 0, 2, 3]]
    // algoritmul care apeleaza, intrarile si vederile lui; bucla lui nu numara pasii eliminarii
    const cazuri: [string, string, Intrari, FisaVedere[]][] = [
      ['GPP', '[U, p] ← GPP(A)\ndet ← 1\npentru k = 1 : n\n    det ← det · u_kk', { A: [[1, 2, 1], [2, 1, 2], [1, 1, 3]] }, f.factoriEliminare('U', 'p', undefined, 'A')],
      ['GPPb, cu multiplicatori doar în bandă', '[U, p] ← GPPb(A, r, q)\nx ← u_nn', { A: L4, r: 1, q: 1 }, f.factoriEliminare('U', 'p', undefined, 'A')],
      ['Gb', 'U ← Gb(A, r, q)\nx ← u_nn', { A: L4, r: 1, q: 1 }, f.factoriEliminare('U', undefined, undefined, 'A')],
      ['G peste intrare', 'A ← G(A)\nx ← a_nn', { A: [[2, 1, 1], [4, 3, 3], [8, 7, 9]] }, f.factoriEliminare('A')],
    ]
    it.each(cazuri)('%s: L, U și P sunt întregi de la pasul apelului, cu PA = LU și U superior triunghiulară', (_, sursa, intrari, lista) => {
      const program = parseaza(sursa)
      const rez = urma(program, intrari)
      expect(rez.final).toBe('gata')
      rez.pasi.forEach((_p, k) => {
        const v = vederi({ fisa: { vederi: lista } as Fisa }, program, rez, intrari, k)
        const [L, U] = [mat(v, 'L'), mat(v, 'U')]
        const A = intrari.A as M
        expect(abatere(ori(L, U), lista.length === 3 ? ori(mat(v, 'P'), A) : A), `pasul ${k + 1}`).toBeLessThan(TOL)
        expect(U.flatMap((l, i) => l.slice(0, i)).every((x) => x === 0)).toBe(true)
        expect(v.find((x) => x.nume === 'L')!.necalculate!.size).toBe(0)
      })
      const textL = lista.find((v) => v.nume === 'L')!.text
      for (const l of ['ro', 'en'] as const) expect(textL[l]).toContain(lista.length === 3 ? 'PA = LU' : ' A = LU')
    })

    it('un tablou care nu există încă, sau deloc, lasă vederea fără ce arăta, în loc să arunce', () => {
      const toate = [
        ...f.factoriEliminare('X', 'y'), ...f.factoriEliminare('X'), f.matricePk('X', 'y'), f.matriceMk('X'), ...f.factoriCrout('X'), ...f.factoriCholesky('X'),
        ...f.factoriQR('X', 'y'), f.matriceReflector('y', 'β', 'k'), f.matriceDeplasata('X', 'μ', 'z', 'y'), ...f.factoriIteratie('jacobi', 'X', 'y'),
      ]
      // GPP apelat se opreste la o coloana nula, deci U nu apare niciodata; U ← A il face abia la linia 2
      const cade = { A: [[0, 1], [0, 2]] }
      const program = parseaza('[U, p] ← GPP(A)')
      const rez = urma(program, cade)
      expect(rez.final).toBe('eroare')
      const x = moment({}, program, rez, cade, rez.pasi.length - 1)
      for (const v of [...toate, ...f.factoriEliminare('U', 'p')]) expect(v.calcul(x), v.nume).toBeNull()
      const copie = parseaza('α ← a_11\nU ← A')
      const rC = urma(copie, { A: L4 })
      const la = (k: number) => f.factoriEliminare('U', undefined, undefined, 'A').map((v) => v.calcul(moment({}, copie, rC, { A: L4 }, k)) !== null)
      expect([la(0), la(1)]).toEqual([[false, false], [true, true]])
    })
  })

  it('algoritmii fără factorizare nu au vederi', () => {
    expect(ruleaza('matvec', { A: [[1, 2], [3, 4]], x: [1, 1] }).final).toEqual([])
    expect(ruleaza('LTRIS', { L: [[2, 0], [1, 3]], b: [2, 4] }).final).toEqual([])
  })
})

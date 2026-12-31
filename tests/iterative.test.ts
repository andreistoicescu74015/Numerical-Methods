// Metodele iterative pentru Ax = b: ce verifică rularea lor, ce arată matricele din formulă și numerele din texte.
import { describe, expect, it } from 'vitest'
import { algoritm } from '../src/biblioteca'
import type { Valori } from '../src/biblioteca/fisa'
import { moment } from '../src/moment'
import { stareLa, urma } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { verifica } from '../src/motor/verificare'
import { matriceIteratie, proprietati, razaSpectrala } from '../src/natura'
import { vederi } from '../src/vederi'
import { generator } from './ajutor'

const ruleaza = (id: string, valori: Valori) => {
  const alg = algoritm(id)!
  const program = parseaza(alg.sursa)
  return { alg, program, rez: urma(program, valori) }
}
// un exemplu al fișei, după id
const exemplu = (id: string, cheie: string): Valori => algoritm(id)!.fisa!.exemple.find((e) => e.id === cheie)!.valori
// x și reziduul relativ la pornire și după fiecare trecere
const treceri = (id: string, valori: Valori) => {
  const { rez } = ruleaza(id, valori)
  return { rez, x: rez.pasi.flatMap((p, k) => (p.iteratie ? [[...stareLa(rez, k).x.d]] : [])), e: rez.pasi.flatMap((p) => p.iteratie?.stanga ?? []) }
}
const cifre = (x: number, c = 3) => Number(x.toPrecision(c))
// distanța până la soluția `sol`, la pornire și după fiecare trecere
const distante = (x: number[][], sol: number[]) => x.map((v) => Math.hypot(...v.map((t, i) => t - sol[i])))
const pornire = (id: string): Valori => Object.fromEntries(algoritm(id)!.intrari.map((i) => [i.nume, i.exemplu]))

describe('verificarea unei metode iterative', () => {
  it('promite testul de oprire; distanța până la soluția exactă este o eroare, nu un reziduu și nici o valoare de citit', () => {
    for (const id of ['JACOBI', 'GS', 'KACZMARZ']) {
      const { alg, rez } = ruleaza(id, pornire(id))
      const randuri = verifica(alg, pornire(id), rez.stare, rez.scalari)
      expect(randuri.map((r) => r.fel), id).toEqual(['reziduu', 'valoare', 'eroare'])
      expect(randuri[0].valoare, id).toBeLessThanOrEqual(randuri[0].prag!)
    }
  })

  it('eroarea se măsoară în norma 2, față de soluția exactă, și când eliminarea cu rotunjiri este ea însăși greșită', () => {
    const eroarea = (id: string, valori: Valori) => {
      const { alg, rez } = ruleaza(id, valori)
      expect(rez.final, id).toBe('gata')
      return { x: rez.stare.x.d, rand: verifica(alg, valori, rez.stare, rez.scalari)[2] }
    }
    const { x, rand } = eroarea('JACOBI', { A: [[4, 1], [1, 3]], b: [6, 7], x: [1, 0], tol: 1e-3, maxiter: 100 })
    expect(rand.valoare).toBeCloseTo(Math.hypot(x[0] - 1, x[1] - 2) / Math.hypot(1, 2), 15)
    // soluția este (1, 1), din care pornește și metoda; eliminarea în dublă precizie dă (0, 2)
    const rau = { A: [[80000001, 80000000], [80000000, 79999999]], b: [160000001, 159999999], x: [1, 1], tol: 1e-9, maxiter: 10 }
    expect(eroarea('KACZMARZ', rau).rand.valoare).toBe(0)
  })

  it('Kaczmarz pe un sistem singular cu soluții ajunge la cea mai apropiată de pornire, iar rândul spune că nu este singura', () => {
    const N = { A: [[1, 2, 3], [4, 5, 6], [7, 8, 9]], b: [6, 15, 24], tol: 1e-9, maxiter: 2000 }
    // Ker A este dat de (1, -2, 1), deci soluțiile sunt (1, 1, 1) + t (1, -2, 1); cea de normă minimă este (1, 1, 1)
    for (const [start, limita] of [[[0, 0, 0], [1, 1, 1]], [[1, -2, 1], [2, -1, 2]]]) {
      const { alg, rez } = ruleaza('KACZMARZ', { ...N, x: start })
      expect(rez.final).toBe('gata')
      rez.stare.x.d.forEach((v, i) => expect(v).toBeCloseTo(limita[i], 6))
      const rand = verifica(alg, { ...N, x: start }, rez.stare, rez.scalari)[2]
      expect([rand.fel, rand.valoare]).toEqual(['eroare', NaN])
      expect(rand.text.ro).toMatch(/^A este singulară: .* o infinitate de soluții/)
    }
    // un sistem care nu este pătrat nu are rândul
    const drept = { A: [[1, 0], [0, 1], [1, 1]], b: [1, 2, 3], x: [0, 0], tol: 1e-9, maxiter: 100 }
    const { alg, rez } = ruleaza('KACZMARZ', drept)
    expect(verifica(alg, drept, rez.stare, rez.scalari)).toHaveLength(2)
  })
})

describe('matricele din formula unei metode iterative', () => {
  it('B și c lipsesc când A are un zero pe diagonală: D și L nu au inversă, iar grilele ar arăta ∞', () => {
    for (const id of ['JACOBI', 'GS']) {
      const numele = (v: Valori) => {
        const { alg, program, rez } = ruleaza(id, v)
        return rez.pasi.map((_, k) => vederi(alg, program, rez, v, k).map((x) => x.nume).join())
      }
      expect(new Set(numele(exemplu(id, 'zero-pe-diagonala'))), id).toEqual(new Set(['']))
      expect(new Set(numele(pornire(id))), id).toEqual(new Set(['B,c']))
    }
  })
})

describe('desenul în plan al metodelor iterative', () => {
  // aproximările desenate la sfârșitul rulării: a_1 x₁ + a_2 x₂ - b, pentru ecuația la care s-a oprit fiecare
  const drumul = (id: string, v: Valori) => {
    const { alg, program, rez } = ruleaza(id, v)
    const forme = alg.fisa!.scene![0].forme(moment(alg.fisa!, program, rez, v, rez.pasi.length - 1))!
    return forme.flatMap((f) => (f.fel === 'linie' ? f.puncte : []))
  }
  const abatere = (v: Valori, i: number, [x, y]: number[]) => {
    const [[p, q], b] = [(v.A as number[][])[i], (v.b as number[])[i]]
    return Math.abs(p * x + q * y - b) / Math.hypot(p, q)
  }

  it('Gauss-Seidel merge orizontal, apoi vertical, iar Kaczmarz perpendicular, de fiecare dată până pe dreapta ecuației', () => {
    for (const id of ['GS', 'KACZMARZ']) {
      const v = pornire(id)
      const p = drumul(id, v)
      expect(p.length, id).toBeGreaterThan(10)
      for (let k = 1; k < p.length; k++) {
        const i = (k - 1) % 2
        expect(abatere(v, i, p[k]), `${id}, mișcarea ${k}`).toBeLessThan(1e-9)
        const [dx, dy] = [p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]]
        const [a1, a2] = (v.A as number[][])[i]
        expect(Math.abs(id === 'GS' ? [dy, dx][i] : dx * a2 - dy * a1), `${id}, mișcarea ${k}`).toBeLessThan(1e-9)
      }
    }
  })

  it('Jacobi schimbă ambele componente deodată: un punct pe trecere', () => {
    expect(drumul('JACOBI', pornire('JACOBI'))).toEqual(treceri('JACOBI', pornire('JACOBI')).x)
  })
})

describe('numerele din explicațiile exemplelor', () => {
  it('Jacobi pe [2 1; 5 7]: 12 treceri, cu reziduul înmulțit cu 5/14 la fiecare două', () => {
    const { rez, x, e } = treceri('JACOBI', pornire('JACOBI'))
    expect(rez.scalari.k).toBe(12)
    expect(x[1]).toEqual([5, expect.closeTo(8 / 7, 12)])
    expect(x[2]).toEqual([expect.closeTo(69 / 14, 12), expect.closeTo(-12 / 7, 12)])
    expect(x[12].map((v) => cifre(v, 4))).toEqual([7.098, -3.213])
    expect(e.slice(0, 5).map((v) => cifre(v))).toEqual([0.473, 1.17, 0.169, 0.419, 0.0604])
    for (let k = 2; k < e.length; k++) expect(e[k] / e[k - 2]).toBeCloseTo(5 / 14, 9)
    expect([...ruleaza('S_GPP', pornire('JACOBI')).rez.stare.x.d]).toEqual([expect.closeTo(64 / 9, 12), expect.closeTo(-29 / 9, 12)])
  })

  it('Jacobi: distanța până la soluție se înmulțește cu 6 și cu 0.1 la două treceri, cu 1.8 la una', () => {
    for (const [cheie, sol, pas, factor] of [['raza-peste-1', [1, 1], 2, 6], ['nedominanta-converge', [1, 1], 2, 0.1], ['pozitiv-definita', [1 / 2.8, 1 / 2.8, 1 / 2.8], 1, 1.8]] as const) {
      const d = distante(treceri('JACOBI', exemplu('JACOBI', cheie)).x, [...sol])
      for (let k = pas; k < 9; k++) expect(d[k] / d[k - pas], `${cheie}, trecerea ${k}`).toBeCloseTo(factor, 5)
    }
    // prima aproximare este mai departe decât pornirea, pe o matrice pe care metoda converge
    const { x } = treceri('JACOBI', exemplu('JACOBI', 'nedominanta-converge'))
    expect(x[1]).toEqual([11, 1.01])
  })

  it('Jacobi: cu ecuațiile schimbate între ele, sistemul cu un zero pe diagonală se rezolvă în două treceri', () => {
    const v = exemplu('JACOBI', 'zero-pe-diagonala') as { A: number[][]; b: number[] }
    const { rez, x } = treceri('JACOBI', { ...v, A: [...v.A].reverse(), b: [...v.b].reverse() })
    expect([rez.final, rez.scalari.k, x.at(-1)]).toEqual(['gata', 2, [1, 1]])
  })

  it('Gauss-Seidel pe [16 3; 7 -11]: 7 treceri, iar de la a doua reziduul scade de 8.4 ori', () => {
    const { rez, x, e } = treceri('GS', pornire('GS'))
    expect(rez.scalari.k).toBe(7)
    expect([x[1], x[2], x[7]].map((l) => l.map((v) => cifre(v, 4)))).toEqual([[0.5, -0.8636], [0.8494, -0.6413], [0.8122, -0.665]])
    for (let k = 2; k < e.length; k++) expect(cifre(e[k - 1] / e[k], 2)).toBe(8.4)
    const spd = exemplu('GS', 'pozitiv-definita')
    const { rez: lent } = treceri('GS', spd)
    expect([lent.scalari.k, lent.scalari.e < 1e-6, cifre(razaSpectrala(matriceIteratie(spd.A as number[][], 'gs')))]).toEqual([70, true, 0.854])
    const d = distante(treceri('GS', exemplu('GS', 'raza-peste-1')).x, [1, 1])
    for (let k = 2; k < 9; k++) expect(d[k] / d[k - 1]).toBeCloseTo(6, 9)
    const v = exemplu('GS', 'zero-pe-diagonala') as { A: number[][]; b: number[] }
    expect(treceri('GS', { ...v, A: [...v.A].reverse(), b: [...v.b].reverse() }).rez.scalari.k).toBe(1)
  })

  it('labirintul: 18 treceri; chiar sărind peste zerouri, ele costă mai mult decât S_GPP', () => {
    const v = exemplu('GS', 'labirint')
    const { rez, x, e } = treceri('GS', v)
    const A = v.A as number[][]
    const direct = ruleaza('S_GPP', v).rez
    expect([rez.scalari.k, rez.flopi, direct.flopi]).toEqual([18, 7961, 805])
    // toleranța 2 · 10⁻⁴ stă între reziduurile relative de după 17 și după 18 treceri
    expect([e[17], e[18]].map((t) => cifre(t, 2))).toEqual([2.6e-4, 1.6e-4])
    expect([direct.stare.x.d[3], direct.stare.x.d[5]].map((t) => t.toFixed(3))).toEqual(['0.298', '0.298'])
    // converge pentru că este pozitiv definită: pe linia 5, 6 este egal cu suma celorlalte module
    expect(proprietati(A).map((t) => t.cheie)).toEqual(expect.arrayContaining(['propSimetrica', 'propSpd']))
    expect(A.flatMap((l, i) => (l[i] > l.reduce((t, v, j) => t + (j === i ? 0 : Math.abs(v)), 0) ? [] : [i + 1]))).toEqual([5])
    expect(Math.max(...x[18].map((t, i) => Math.abs(t - direct.stare.x.d[i])))).toBeLessThan(1.2e-4)
    expect([x[18][0], x[18][7], x[18][8]].map((t) => t.toFixed(2))).toEqual(['0.09', '0.52', '0.52'])
    // o trecere care sare peste zerouri: o înmulțire și o scădere de element nenul, o împărțire pe linie
    const nenule = A.flat().filter((t) => t !== 0).length
    expect([100 - nenule, 2 * (nenule - 10) + 10, 18 * 82]).toEqual([54, 82, 1476])
    expect(A.every((l, i) => l.every((t, j) => t === A[j][i]))).toBe(true)
  })

  it('Gauss-Seidel față de Jacobi: raza spectrală la pătrat la două necunoscute, dar nu la mai multe', () => {
    const rho = (A: number[][], metoda: 'jacobi' | 'gs') => razaSpectrala(matriceIteratie(A, metoda))
    for (const A of [[[2, 1], [5, 7]], [[16, 3], [7, -11]], [[1, 2], [3, 1]]]) expect(rho(A, 'gs')).toBeCloseTo(rho(A, 'jacobi') ** 2, 3)
    const A = [[1, 2, -2], [1, 1, 1], [2, 2, 1]]
    expect([rho(A, 'jacobi'), cifre(rho(A, 'gs'))]).toEqual([0, 2])
    // același sistem, aceeași toleranță: 12 treceri Jacobi, 6 Gauss-Seidel
    expect(treceri('GS', pornire('JACOBI')).rez.scalari.k).toBe(6)
  })
  it('Kaczmarz: distanța până la soluție se înjumătățește la fiecare trecere între două drepte la 45°', () => {
    const { rez, x } = treceri('KACZMARZ', pornire('KACZMARZ'))
    expect(rez.scalari.k).toBe(9)
    const pasi = rez.pasi.flatMap((p, k) => (p.linie === 6 ? [stareLa(rez, k).x.d.map((v) => cifre(v, 12))] : []))
    expect(pasi.slice(0, 2)).toEqual([[2, 1], [2.5, 2.5]])
    const pana = x.map(([a, b]) => Math.hypot(a - 1, b - 3))
    for (let k = 1; k < pana.length; k++) expect(pana[k] / pana[k - 1]).toBeCloseTo(0.5, 9)
  })

  it('Kaczmarz: fără soluție reziduul rămâne 0.63; eroarea perpendiculară scade abia la al treilea pas', () => {
    const fara = treceri('KACZMARZ', exemplu('KACZMARZ', 'fara-solutie'))
    expect(fara.e.slice(1).every((v) => cifre(v, 2) === 0.63)).toBe(true)
    expect(fara.x.slice(1).every((v) => v.every((t) => cifre(t, 12) === 1.5))).toBe(true)
    const { rez } = treceri('KACZMARZ', exemplu('KACZMARZ', 'pasi-pe-loc'))
    const erori = rez.pasi.flatMap((p, k) => (p.linie === 6 ? [Math.hypot(...stareLa(rez, k).x.d.map((v, i) => v - [1, 2, 3][i]))] : []))
    expect(erori.slice(0, 3).map((v) => cifre(v))).toEqual([1, 1, 0.816])
    expect(rez.scalari.k).toBe(46)
    for (const cheie of ['linie-nula', 'b-nul']) expect(ruleaza('KACZMARZ', exemplu('KACZMARZ', cheie)).rez.final, cheie).toBe('eroare')
  })

  it('Kaczmarz pe două ecuații cu trei necunoscute: din 0, soluția de normă minimă; din altă pornire, altă soluție', () => {
    const v = exemplu('KACZMARZ', 'subdeterminat')
    const spre = (x: number[]) => treceri('KACZMARZ', { ...v, x, tol: 1e-12, maxiter: 200 }).rez.stare.x.d
    spre([0, 0, 0]).forEach((t, i) => expect(t).toBeCloseTo([1, 2, 1][i], 9))
    spre([1, 1, 1]).forEach((t, i) => expect(t).toBeCloseTo([4 / 3, 5 / 3, 4 / 3][i], 9))
    expect(Math.hypot(1, 2, 1)).toBeLessThan(Math.hypot(0, 3, 0))
  })

  it('Kaczmarz: 18 treceri unde Jacobi și Gauss-Seidel diverg, 99 în loc de 18 pe labirint', () => {
    for (const id of ['JACOBI', 'GS']) expect(treceri(id, exemplu('GS', 'raza-peste-1')).rez.final, id).toBe('stop')
    for (const [cheie, k] of [['raza-peste-1', 18], ['labirint', 99]] as const) {
      const { rez } = treceri('KACZMARZ', exemplu('GS', cheie))
      expect([rez.final, rez.scalari.k], cheie).toEqual(['gata', k])
    }
  })

  it('Kaczmarz între două drepte aproape paralele: 200 de treceri nu ajung, deși în calcul exact converge', () => {
    const { rez, x } = treceri('KACZMARZ', { A: [[1, 1], [1, 1.1]], b: [3, 3.2], x: [0, 0], tol: 1e-6, maxiter: 200 })
    expect(rez.final).toBe('stop')
    // o trecere înmulțește distanța cu pătratul cosinusului unghiului dintre drepte
    const d = distante(x, [1, 2])
    for (let k = 2; k < d.length; k++) expect(d[k] / d[k - 1]).toBeCloseTo(2.1 ** 2 / (2 * 2.21), 9)
  })

  it('flopii unei treceri fără testul de oprire: ≈ 6n² la Kaczmarz, ≈ 2n² la Jacobi', () => {
    const pe = (id: string, linii: number[]) => {
      const { alg, rez } = ruleaza(id, { ...algoritm('KACZMARZ')!.teste.cost.intrari(24, generator(3)), maxiter: 1 })
      expect(alg.id).toBe(id)
      return rez.pasi.reduce((s, p, k) => s + (linii.includes(p.linie) ? p.flopi - (rez.pasi[k - 1]?.flopi ?? 0) : 0), 0) / 24 ** 2
    }
    expect(pe('KACZMARZ', [5, 6])).toBeCloseTo(6, 0)
    expect(pe('JACOBI', [6])).toBeCloseTo(2, 0)
  })
})

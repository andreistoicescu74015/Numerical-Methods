// Munca irosită: flopii cu un operand exact zero, numărați de interpretor lângă ceilalți, restul
// folositor și harta flopilor pe celule.
import { describe, expect, it } from 'vitest'
import { BIBLIOTECA, algoritm, type Algoritm } from '../src/biblioteca'
import { hartaFlopilor, irosire, restulUtil, vecine, type HartaFlopi } from '../src/irosire'
import { urma, type Intrari, type Rezultat } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { baza, relatii } from '../src/relatii'
import { banda, generator, ori, ruleaza, superioara, transpusa, vector, type M } from './ajutor'

const utili = (r: Rezultat) => r.flopi - r.irositi
const cont = (sursa: string, intrari: Intrari): [number, number] => {
  const r = urma(parseaza(sursa), intrari)
  expect(r.final, r.eroare).toBe('gata')
  return [r.flopi, r.irositi]
}
const exemplu = (id: string): Intrari => Object.fromEntries(algoritm(id)!.intrari.map((i) => [i.nume, i.exemplu]))

// T = L Lᵀ, cu L inferior bidiagonală: tridiagonală, simetrică și pozitiv definită
function tridiagonalaSpd(n: number, rnd: () => number): M {
  const L = banda(n, 1, 0, rnd)
  return ori(L, transpusa(L))
}

// matrice m x n cu zerouri puse la întâmplare, fără alte zerouri
const rara = (m: number, n: number, rnd: () => number): M => Array.from({ length: m }, () => Array.from({ length: n }, () => (rnd() < 0.4 ? 0 : 1 + rnd())))

// O sumă de produse are nevoie, pentru p produse nenule, de p înmulțiri și p - 1 adunări.
const sumaUtila = (x: number[], y: number[]): number => Math.max(2 * x.filter((a, k) => a !== 0 && y[k] !== 0).length - 1, 0)
const coloana = (A: M, j: number): number[] => A.map((r) => r[j])

describe('flopii cu un operand zero', () => {
  it('între numere: 0 · x, x + 0, 0 - x și 0 / x, dar nu x · y sau x / y', () => {
    const x = [0, 2, 3]
    for (const [sursa, irositi] of [
      ['y ← x_1 x_2', 1],
      ['y ← x_2 x_1', 1],
      ['y ← x_2 + x_1', 1],
      ['y ← x_1 - x_2', 1],
      ['y ← x_1 / x_2', 1],
      ['y ← x_2 x_3', 0],
      ['y ← x_2 / x_3', 0],
      ['y ← x_2 - x_2', 0],
    ] as const)
      expect(cont(sursa, { x }), sursa).toEqual([1, irositi])
  })

  it('o sumă, un produs scalar și o normă irosesc la fel', () => {
    const x = [0, 1, 0, 2]
    // 4 înmulțiri și 3 adunări; două produse nenule cer 2 înmulțiri și o adunare
    expect(cont('s ← Σ_{i=1}^{n} x_i y_i', { x, y: [5, 5, 5, 5] })).toEqual([7, 4])
    expect(cont('s ← x^T y', { x, y: [5, 5, 5, 5] })).toEqual([7, 4])
    expect(cont('s ← ‖x‖', { x })).toEqual([7, 4])
    expect(cont('s ← ‖x‖', { x: [0, 0] })).toEqual([3, 3])
  })

  it('operațiile dintre tablouri: fiecare element cu zerourile lui', () => {
    const rnd = generator(6)
    for (const [m, l, n] of [[3, 4, 2], [4, 3, 5]]) {
      const [A, B, C] = [rara(m, l, rnd), rara(l, n, rnd), rara(m, l, rnd)]
      const [x, y] = [rara(1, l, rnd)[0], rara(1, m, rnd)[0]]
      const suma = (a: number[]) => a.reduce((s, v) => s + v, 0)
      const cu = (sursa: string, intrari: Intrari, flopi: number, folositori: number) => expect(cont(sursa, intrari), sursa).toEqual([flopi, flopi - folositori])
      cu('z ← A x', { A, x }, m * (2 * l - 1), suma(A.map((r) => sumaUtila(r, x))))
      cu('z ← y^T A', { A, y }, l * (2 * m - 1), suma(x.map((_, j) => sumaUtila(y, coloana(A, j)))))
      cu('Z ← A B', { A, B }, m * n * (2 * l - 1), suma(A.flatMap((r) => B[0].map((_, j) => sumaUtila(r, coloana(B, j))))))
      cu('Z ← y x^T', { y, x }, m * l, y.filter(Boolean).length * x.filter(Boolean).length)
      cu('Z ← A + C', { A, C }, m * l, A.flatMap((r, i) => r.filter((a, j) => a !== 0 && C[i][j] !== 0)).length)
      cu('Z ← 3 * A', { A }, m * l, A.flat().filter(Boolean).length)
      cu('Z ← A / 3', { A }, m * l, A.flat().filter(Boolean).length)
      cu('Z ← 0 * A', { A }, m * l, 0)
      cu('s ← ‖A‖_F', { A }, 2 * m * l - 1, sumaUtila(A.flat(), A.flat()))
    }
  })

  it('aritmetica pe indici și contoare nu iese nici la flopi, nici la irosiți', () => {
    // o atribuire, o condiție, un argument de apel, o sumă fără termeni
    expect(cont('k ← 0\nk ← k + 1', { x: [1] })).toEqual([0, 0])
    expect(cont('k ← 0\ndacă k + 1 > 0 atunci\n    y ← x_1', { x: [1] })).toEqual([0, 0])
    expect(cont('y ← x_1 - Σ_{j=1}^{0} x_j', { x: [1] })).toEqual([0, 0])
    const intrari = exemplu('UTRISb')
    expect(cont('x ← UTRISb(U, b, q + 0)', intrari)).toEqual(cont('x ← UTRISb(U, b, q)', intrari))
  })

  it('un apel aduce flopii irosiți în algoritmul apelat', () => {
    const intrari = exemplu('UTRISb')
    const singur = ruleaza('UTRIS', { U: intrari.U, b: intrari.b })
    expect(singur.irositi).toBeGreaterThan(0)
    expect(cont('x ← UTRIS(U, b)', { U: intrari.U, b: intrari.b })).toEqual([singur.flopi, singur.irositi])
  })

  it('fiecare pas ține irosiții de până la el, ca flopii', () => {
    for (const alg of BIBLIOTECA) {
      const rez = ruleaza(alg.id, exemplu(alg.id))
      let [flopi, irositi] = [0, 0]
      for (const p of rez.pasi) {
        expect(p.irositi - irositi, alg.id).toBeGreaterThanOrEqual(0)
        expect(p.irositi - irositi, alg.id).toBeLessThanOrEqual(p.flopi - flopi)
        ;[flopi, irositi] = [p.flopi, p.irositi]
      }
      expect([flopi, irositi], alg.id).toEqual([rez.flopi, rez.irositi])
    }
  })
})

describe('flopii folositori ai algoritmului pentru matrice oarecare și costul variantei', () => {
  it('G pe o tridiagonală 5 x 5: 70 de flopi, din care 58 irosiți; restul cât Gb', () => {
    const A = banda(5, 1, 1, generator(1))
    const g = ruleaza('G', { A })
    expect([g.flopi, g.irositi]).toEqual([70, 58])
    expect(utili(g)).toBe(ruleaza('Gb', { A, r: 1, q: 1 }).flopi)
  })

  it('CHOL pe o tridiagonală pozitiv definită 4 x 4: 26 de flopi, din care 17 irosiți; restul 3n - 3', () => {
    const c = ruleaza('CHOL', { A: tridiagonalaSpd(4, generator(2)) })
    expect([c.flopi, c.irositi]).toEqual([26, 17])
    expect(utili(c)).toBe(3 * 4 - 3)
    for (const n of [2, 3, 6, 9]) expect(utili(ruleaza('CHOL', { A: tridiagonalaSpd(n, generator(n)) })), `n = ${n}`).toBe(3 * n - 3)
  })

  it('Gb, GPPb și UTRISb pe o bandă cu lățimi diferite, r = 2 și q = 1: restul bazei este cât varianta', () => {
    for (const n of [4, 5, 8, 12]) {
      const rnd = generator(100 + n)
      const [A, b] = [banda(n, 2, 1, rnd), vector(n, rnd)]
      expect(utili(ruleaza('G', { A }))).toBe(utili(ruleaza('Gb', { A, r: 2, q: 1 })))
      // cu diagonala mică, pivotul vine de sub ea
      const P = A.map((r, i) => r.map((x, j) => (i === j ? x / 100 : x)))
      const gpp = ruleaza('GPP', { A: P })
      expect(gpp.stare.p.d.some((p, k) => p !== k + 1)).toBe(true)
      expect(utili(gpp)).toBe(utili(ruleaza('GPPb', { A: P, r: 2, q: 1 })))
      const U = superioara(banda(n, 0, 2, rnd), false)
      expect(utili(ruleaza('UTRIS', { U, b }))).toBe(utili(ruleaza('UTRISb', { U, b, q: 2 })))
    }
  })

  // La celelalte perechi flopii folositori ai bazei sunt doar o margine pentru cei ai variantei: ea poate face mai
  // puțini, când merge pe alt drum (o rotație în loc de un reflector) sau când structura nu este una de zerouri
  // (I + uvᵀ). Perechile sunt relațiile 'structura' scrise de variantă; o formă veche are doar baza ei.
  const baze = (v: Algoritm, intrari: Intrari) => {
    const scrise = relatii(v.id).filter((r) => r.fel === 'structura' && !r.inversa)
    return scrise.length > 0 ? scrise.map((r) => ({ alg: r.alg, intrari: r.intrari(intrari) })) : [baza(v, intrari) ?? []].flat()
  }
  const variante = BIBLIOTECA.filter((a) => baze(a, exemplu(a.id)).length > 0)

  it('perechile din bibliotecă sunt cel puțin cele pe bandă', () => {
    expect(variante.map((a) => a.id)).toEqual(expect.arrayContaining(['Gb', 'GPPb', 'UTRISb']))
  })

  for (const v of variante)
    it(`${v.id} costă mai puțin decât ${baze(v, exemplu(v.id)).map((b) => b.alg.id).join(' și ')} și nu are mai mulți flopi folositori`, () => {
      for (const n of [4, 5, 8, 12]) {
        const intrari = v.teste.cost.intrari(n, generator(n))
        const aici = ruleaza(v.id, intrari)
        for (const b of baze(v, intrari)) {
          const acolo = ruleaza(b.alg.id, b.intrari!)
          expect([aici.final, acolo.final], `${b.alg.id}, n = ${n}`).toEqual(['gata', 'gata'])
          expect(aici.flopi, `${b.alg.id}, n = ${n}`).toBeLessThan(acolo.flopi)
          expect(utili(aici), `${b.alg.id}, n = ${n}`).toBeLessThanOrEqual(utili(acolo))
        }
      }
    })
})

describe('irosire', () => {
  it('spune totalul și pașii la care s-a lucrat cu un zero', () => {
    // [1 1 0; 1 2 1; 0 1 2]: la k = 1, linia 3 și coloana 3 au zerouri
    const rez = ruleaza('G', { A: [[1, 1, 0], [1, 2, 1], [0, 1, 2]] })
    const r = irosire(rez)
    // a_31 / a_11 = 0 / 1, apoi 0 · 1 și 1 - 0 la a_32, 1 · 0 și 1 - 0 la a_23, 0 · 0 și 2 - 0 la a_33
    expect(r).toMatchObject({ flopi: 13, irositi: 7 })
    const pasi = r.pasi.map((k) => rez.pasi[k])
    expect(pasi.map((p) => p.celule.filter((c) => c.rol === 'scris').map((c) => `${c.i}${c.j}`).join())).toEqual(['31', '32', '23', '33'])
  })
})

describe('restulUtil', () => {
  const G = parseaza(algoritm('G')!.sursa)

  it('nu ia drept structură un zero dat de o potrivire între valori', () => {
    // după pasul 1, a_23 = 1 - 1 · 1 = 0, deși matricea este plină
    const A = [[1, 1, 1], [1, 2, 1], [1, 3, 5]]
    expect(utili(ruleaza('G', { A }))).toBe(11)
    expect(restulUtil(G, { A })).toBe(13)
  })

  it('pe o matrice cu structură dă costul variantei', () => {
    const A = [[2, 1, 0, 0], [1, 2, 1, 0], [0, 1, 2, 1], [0, 0, 1, 2]]
    expect(restulUtil(G, { A })).toBe(9)
    expect(restulUtil(parseaza(algoritm('CHOL')!.sursa), { A })).toBe(9)
  })

  it('la o egalitate de pivoți caută valori care aleg aceeași linie', () => {
    // Coloana 1 are trei elemente egale: GPP o ia pe prima linie, care are un zero, iar o valoare
    // vecină poate lua oricare linie, cu alt număr de flopi folositori. a_32 = 1 - 1 · 1 = 0 este un
    // zero din întâmplare, deci nici numărul de pe valorile date nu este cel căutat.
    const A = [[1, 1, 0], [1, 3, 1], [1, 1, 5]]
    const program = parseaza(algoritm('GPP')!.sursa)
    const cu = (intrari: Intrari) => utili(urma(program, intrari))
    expect([cu({ A }), cu(vecine({ A }, 1))]).toEqual([6, 12])
    // la k = 1, două împărțiri și doi flopi la a_22 și a_32; la k = 2, o împărțire și doi flopi la a_33
    expect(restulUtil(program, { A })).toBe(9)
  })

  it('când nicio rulare vecină nu face aceiași pași, numără pe valorile date', () => {
    // elementele lui p sunt indici: o valoare vecină nu mai este întreagă
    expect(restulUtil(parseaza('y ← x_{p_1} * x_2'), { x: [0, 3], p: [1, 2] })).toBe(0)
  })

  it('valorile vecine păstrează zerourile, simetria și scalarii', () => {
    const v = vecine({ A: [[4, 1, 0], [1, 3, 2], [0, 2, 5]], b: [0, 7], q: 1, tol: 1e-6 }, 3) as { A: M; b: number[]; q: number; tol: number }
    expect(v.A).toEqual(transpusa(v.A))
    expect(v.A[0][2]).toBe(0)
    expect(v.A[0][0]).not.toBe(4)
    expect(v.A[0][0]).toBeCloseTo(4, 1)
    expect(v.b[0]).toBe(0)
    expect(v.b[1]).not.toBe(7)
    expect([v.q, v.tol]).toEqual([1, 1e-6])
  })
})

describe('hartaFlopilor', () => {
  const harta = (sursa: string, intrari: Intrari) => {
    const rez = urma(parseaza(sursa), intrari)
    expect(rez.final, rez.eroare).toBe('gata')
    return hartaFlopilor(rez)
  }
  const total = (h: HartaFlopi) => [...h.tablouri.values()].flat().reduce((s, x) => s + x, h.peScalari)

  it('la G, fiecare celulă are împărțirea ei și câte doi flopi la fiecare pas de dinainte', () => {
    const h = hartaFlopilor(ruleaza('G', { A: [[1, 2, 1], [2, 1, 2], [1, 1, 2]] }))
    expect(h.tablouri.get('A')).toEqual([0, 0, 0, 1, 2, 2, 1, 3, 4])
    expect(h.peScalari).toBe(0)
  })

  it('o operație între tablouri costă la fel fiecare element, iar norma nu cade pe niciunul', () => {
    const A = [[1, 2, 3], [4, 5, 6]]
    // z_i: un produs scalar de lungime 3 și o scădere
    expect(harta('z ← A x - b', { A, x: [1, 1, 1], b: [1, 1] }).tablouri.get('z')).toEqual([6, 6])
    const normat = harta('y ← y / ‖y‖', { y: [1, 2, 2] })
    expect([normat.tablouri.get('y'), normat.peScalari]).toEqual([[1, 1, 1], 5])
    // linia u^T A este intermediară: 3 elemente a câte 3 flopi; produsul exterior și scăderea sunt ale lui A
    const reflexie = harta('A ← A - u * (u^T A)', { A, u: [1, 1] })
    expect([reflexie.tablouri.get('A'), reflexie.peScalari]).toEqual([[2, 2, 2, 2, 2, 2], 9])
    const scalar = harta('s ← ‖y‖', { y: [1, 2, 2] })
    expect([scalar.tablouri.get('y'), scalar.peScalari]).toEqual([[0, 0, 0], 5])
  })

  it('flopii unui algoritm apelat nu cad pe celulele apelantului', () => {
    const { U, b } = exemplu('UTRISb')
    // nici cei cinci ai argumentului b + b, care nu ajunge în niciun tablou de aici
    const h = harta('x ← UTRIS(U, b + b)\nx_1 ← 2 x_1', { U, b })
    expect(h.tablouri.get('x')).toEqual([1, 0, 0, 0, 0])
    expect(h.peScalari).toBe(5 + ruleaza('UTRIS', { U, b }).flopi)
  })

  it('un tablou înlocuit cu unul mai mic nu pierde flopii celulelor care au dispărut', () => {
    const h = harta('fie z[3]\nz ← 2 * x\nfie z[1]\nz ← 2 * y', { x: [1, 2, 3], y: [4] })
    expect([h.tablouri.get('z'), h.peScalari]).toEqual([[2], 2])
  })

  it('pe toată biblioteca, celulele și restul adună exact flopii rulării, în numere întregi', () => {
    for (const alg of BIBLIOTECA) {
      const rez = ruleaza(alg.id, exemplu(alg.id))
      const h = hartaFlopilor(rez)
      expect(total(h), alg.id).toBe(rez.flopi)
      for (const v of [h.peScalari, ...[...h.tablouri.values()].flat()]) expect(Number.isInteger(v) && v >= 0, alg.id).toBe(true)
    }
  })
})

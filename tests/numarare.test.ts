// Numărătoarea fără calcul dă exact flopii pe care îi numără interpretorul, pe fiecare algoritm
// din bibliotecă (exemplele lui și intrări aleatoare), pe pseudocod propriu cu apeluri și pe
// ramurile „dacă”; buclele „cât timp” se numără cu iterațiile date.
import { describe, expect, it } from 'vitest'
import { nrIteratii } from '../src/comparatie'
import { BIBLIOTECA, algoritm } from '../src/biblioteca'
import type { Intrari } from '../src/motor/interpretor'
import { urma } from '../src/motor/interpretor'
import { formeDin, numara } from '../src/motor/numarare'
import { parseaza } from '../src/motor/parser'
import { aleatoare, banda, cuSpectru, dominanta, generator, inferioara, peVector, pozitivDefinita, ruleaza, superioara, vector } from './ajutor'

const exemplu = (id: string): Intrari => Object.fromEntries(algoritm(id)!.intrari.map((i) => [i.nume, i.exemplu]))

// intrări de mărime n pentru fiecare algoritm, pe clasa de matrice pe care merge
const CAZURI: Record<string, (n: number, rnd: () => number) => Intrari> = {
  matvec: (n, r) => ({ A: aleatoare(n + 1, n, r), x: vector(n, r) }),
  matmul: (n, r) => ({ A: aleatoare(n, n + 2, r), B: aleatoare(n + 2, n, r) }),
  LTRIS: (n, r) => ({ L: inferioara(dominanta(n, r), false), b: vector(n, r) }),
  UTRIS: (n, r) => ({ U: superioara(dominanta(n, r), false), b: vector(n, r) }),
  G: (n, r) => ({ A: dominanta(n, r) }),
  GPP: (n, r) => ({ A: aleatoare(n, n, r) }),
  S_GPP: (n, r) => ({ A: aleatoare(n, n, r), b: vector(n, r) }),
  S_G: (n, r) => ({ A: dominanta(n, r), b: vector(n, r) }),
  Gb: (n, r) => ({ A: banda(n, 2, 1, r), r: 2, q: 1 }),
  GPPb: (n, r) => ({ A: banda(n, 2, 1, r), r: 2, q: 1 }),
  UTRISb: (n, r) => ({ U: superioara(banda(n, 0, 2, r), false), b: vector(n, r), q: 2 }),
  LU: (n, r) => ({ A: dominanta(n, r) }),
  CHOL: (n, r) => ({ A: pozitivDefinita(n, r) }),
  JACOBI: (n, r) => ({ A: dominanta(n, r), b: vector(n, r), x: Array<number>(n).fill(0), tol: 1e-8, maxiter: 500 }),
  GS: (n, r) => ({ A: dominanta(n, r), b: vector(n, r), x: Array<number>(n).fill(0), tol: 1e-8, maxiter: 500 }),
  KACZMARZ: (n, r) => {
    const A = dominanta(n, r)
    return { A, b: peVector(A, vector(n, r)), x: Array<number>(n).fill(0), tol: 1e-6, maxiter: 500 }
  },
  RFG: (n, r) => ({ x: vector(n, r), k: 2 }),
  QR: (n, r) => ({ A: aleatoare(2 * n, n, r) }),
  SQR: (n, r) => ({ A: aleatoare(2 * n, n, r), b: vector(2 * n, r) }),
  MP: (n, r) => ({ A: cuSpectru([5, 2, ...Array.from({ length: n - 2 }, (_, k) => 1 / (k + 1))], r), y: vector(n, r), tol: 1e-10, maxiter: 500 }),
  MPI: (n, r) => ({ A: cuSpectru([5, 2, ...Array.from({ length: n - 2 }, (_, k) => 1 / (k + 1))], r), y: vector(n, r), tol: 1e-10, maxiter: 500 }),
}

// flopii rulării și numărătoarea fără calcul pe aceleași intrări, cu iterațiile rulării
function amandoua(id: string, intrari: Intrari) {
  const rez = ruleaza(id, intrari)
  expect(rez.final, id).toBe('gata')
  const n = numara(parseaza(algoritm(id)!.sursa), formeDin(intrari), nrIteratii(rez))
  return { rulare: rez.flopi, numarat: n.flopi, n }
}

describe('numărătoarea fără calcul', () => {
  it('fiecare algoritm din bibliotecă are un caz de măsurat', () => {
    expect(Object.keys(CAZURI).sort()).toEqual(BIBLIOTECA.map((a) => a.id).sort())
  })

  it('pe exemplul fiecărui algoritm numără exact flopii rulării', () => {
    for (const a of BIBLIOTECA) {
      const { rulare, numarat } = amandoua(a.id, exemplu(a.id))
      expect(numarat, a.id).toBe(rulare)
    }
  })

  it('pe intrări aleatoare de mărime 5 și 7 numără exact flopii rulării', () => {
    for (const id of Object.keys(CAZURI))
      for (const n of [5, 7]) {
        const { rulare, numarat } = amandoua(id, CAZURI[id](n, generator(n)))
        expect(numarat, `${id}, n = ${n}`).toBe(rulare)
      }
  })

  it('spune ce a presupus: bucle „cât timp” la metodele iterative, nicio ramură aleasă după cost în bibliotecă', () => {
    for (const a of BIBLIOTECA) {
      const { n } = amandoua(a.id, exemplu(a.id))
      expect(n.catTimp, a.id).toBe(a.fel === 'iterativ')
      expect(n.ramuraAleasa, a.id).toBe(false)
      expect(n.oprit, a.id).toBe(false)
      expect(n.indiceDinDate, a.id).toBe(false)
    }
  })

  it('flopii pe linii se adună la total și cad pe liniile care calculează', () => {
    const { n } = amandoua('G', exemplu('G'))
    expect(Object.values(n.peLinii).reduce((s, x) => s + x, 0)).toBe(n.flopi)
    // linia 4: n(n − 1)/2 împărțiri; linia 7: restul
    expect(n.peLinii[4]).toBe(3)
    expect(n.peLinii[7]).toBe(n.flopi - 3)
    expect(n.peLinii[2]).toBeUndefined()
  })

  it('numără elementele tablourilor, cu cele create prin „fie”', () => {
    expect(numara(parseaza(algoritm('matvec')!.sursa), { A: { tip: 'matrice', m: 4, n: 3 }, x: { tip: 'vector', n: 3 } }, 0).elemente).toBe(12 + 3 + 4)
  })

  it('pseudocodul propriu cu un apel din bibliotecă numără apelul la linia lui', () => {
    const sursa = `r ← A x - b
y ← S_GPP(A, b)
e ← ‖y - x‖`
    const intrari: Intrari = { A: [[2, 1], [1, 3]], x: [1, 1], b: [3, 4] }
    const rez = urma(parseaza(sursa), intrari)
    expect(rez.final).toBe('gata')
    const n = numara(parseaza(sursa), formeDin(intrari), 0)
    expect(n.flopi).toBe(rez.flopi)
    expect(n.peLinii[1]).toBe(2 * 3 + 2)
    expect(n.peLinii[2]).toBe(ruleaza('S_GPP', { A: intrari.A, b: intrari.b }).flopi)
    expect(n.peLinii[3]).toBe(2 + 3)
  })

  it('o ramură „dacă” pe date: se ia cea care nu oprește, iar între două care continuă, cea mai scumpă', () => {
    const cuStop = parseaza(`s ← a_11 + a_12
dacă s > 0 atunci stop 'gata'
t ← s * s`)
    const n1 = numara(cuStop, { A: { tip: 'matrice', m: 2, n: 2 } }, 0)
    expect(n1.flopi).toBe(2)
    expect(n1.ramuraAleasa).toBe(false)
    const douaRamuri = parseaza(`s ← a_11 + a_12
dacă s > 0 atunci
    t ← s * s
altfel
    t ← s * s + s`)
    const n2 = numara(douaRamuri, { A: { tip: 'matrice', m: 2, n: 2 } }, 0)
    expect(n2.flopi).toBe(3)
    expect(n2.ramuraAleasa).toBe(true)
    // o condiție pe contoare se știe: ramura ei se urmează întocmai
    const peContor = parseaza(`k ← 3
dacă k > 2 atunci
    t ← a_11 * a_12
altfel
    t ← a_11 * a_12 + a_11`)
    const n3 = numara(peContor, { A: { tip: 'matrice', m: 2, n: 2 } }, 0)
    expect(n3.flopi).toBe(1)
    expect(n3.ramuraAleasa).toBe(false)
  })

  it('o buclă „cât timp” pe date se numără de iter ori, plus evaluarea finală a condiției', () => {
    const p = parseaza(`e ← ‖x‖
cât timp e > tol
    x ← x / 2
    e ← ‖x‖`)
    const forme = { x: { tip: 'vector' as const, n: 4 }, tol: { tip: 'scalar' as const, v: 0.5 } }
    expect(numara(p, forme, 0).flopi).toBe(7)
    expect(numara(p, forme, 3).flopi).toBe(7 + 3 * (4 + 7))
    expect(numara(p, forme, 3).catTimp).toBe(true)
  })

  it('cazuri la margine, numărate ca interpretorul', () => {
    const A: Intrari = { A: [[1, 2], [3, 4]], x: [1, 1], b: [5, 6] }
    const acelasi = (sursa: string, intrari: Intrari = A) => {
      const rez = urma(parseaza(sursa), intrari)
      expect(rez.final, sursa).toBe('gata')
      const n = numara(parseaza(sursa), formeDin(intrari), nrIteratii(rez))
      expect(n.flopi, sursa).toBe(rez.flopi)
      return n
    }
    // o sumă goală negată nu mai e suma goală: scăderea se numără
    acelasi('s ← b_1 - (-Σ_{j=1}^{0} x_j)')
    // variabila de buclă ia locul vectorului cu același nume: rămân A, x și b
    expect(acelasi('r ← A x\npentru r = 1 : n\n    t ← a_11 * r').elemente).toBe(8)
    // un literal cu zecimale rămâne număr cunoscut: 2.5 · 2 = 5 nu e flop, iar h = 0.5 n = 1 nici
    acelasi('x ← 2.5 * 2\nh ← 0.5 n\nt ← h a_11')
    // argumentul lui linii(·) se numără
    acelasi('s ← linii(A x) + a_11')
    // ramura neluată de rulare poate numi ceva nedefinit
    acelasi("e ← ‖x‖\ndacă e > tol atunci\n    y ← A x\naltfel\n    z ← B x", { ...A, tol: 0.5 })
  })

  it('poziția dată de argmax e nesigură: contează doar când ajunge într-o limită sau într-o condiție', () => {
    const x: Intrari = { x: [1, 5, 2] }
    const liber = numara(parseaza('p ← argmax_{i=1:n} |x_i|\nt ← x_p / 2'), formeDin(x), 0)
    expect(liber.indiceDinDate).toBe(false)
    const limita = numara(parseaza('p ← argmax_{i=1:n} |x_i|\npentru i = p : n\n    x_i ← x_i / 2'), formeDin(x), 0)
    expect(limita.indiceDinDate).toBe(true)
    // o condiție pe o poziție nesigură e pe date: se ia ramura mai scumpă
    const conditie = numara(parseaza('p ← argmax_{i=1:n} |x_i|\ndacă p ≠ 1 atunci\n    x ← x / 2\naltfel\n    t ← x_1 / 2'), formeDin(x), 0)
    expect(conditie.flopi).toBe(3)
    expect(conditie.ramuraAleasa).toBe(true)
  })

  it('o buclă „cât timp” pe contoare nu cere iter; apelul unui algoritm iterativ, da', () => {
    const contor = numara(parseaza('k ← 0\ncât timp k < n\n    k ← k + 1\n    x ← x / 2'), { x: { tip: 'vector', n: 4 } }, 7)
    expect(contor.catTimp).toBe(false)
    expect(contor.liniiCatTimp).toEqual([])
    expect(contor.flopi).toBe(16)
    const peDate = numara(parseaza('e ← ‖x‖\ncât timp e > tol\n    x ← x / 2\n    e ← ‖x‖'), { x: { tip: 'vector', n: 4 }, tol: { tip: 'scalar', v: 0.5 } }, 150000)
    expect(peDate.liniiCatTimp).toEqual([2])
    expect(peDate.flopi).toBe(7 + 150000 * 11)
    const apel = numara(parseaza('[y, k] ← JACOBI(A, b, x, tol, maxiter)'), { A: { tip: 'matrice', m: 2, n: 2 }, b: { tip: 'vector', n: 2 }, x: { tip: 'vector', n: 2 }, tol: { tip: 'scalar', v: 0.001 }, maxiter: { tip: 'scalar', v: 100 } }, 3)
    expect(apel.apelIterativ).toBe(true)
    expect(apel.catTimp).toBe(true)
  })

  it('ține minte cel mai mare scalar de intrare dintr-o limită', () => {
    expect(numara(parseaza(algoritm('Gb')!.sursa), formeDin({ A: Array.from({ length: 6 }, () => Array<number>(6).fill(1)), r: 2, q: 1 }), 0).limite).toBe(2)
    expect(numara(parseaza(algoritm('G')!.sursa), formeDin(exemplu('G')), 0).limite).toBe(0)
  })

  it('într-o comparație fiecare parte se judecă singură: k + 1 nu e flop nici lângă un element de tablou', () => {
    const acelasi = (sursa: string, intrari: Intrari, flopi: number) => {
      const rez = urma(parseaza(sursa), intrari)
      expect(rez.final, sursa).toBe('gata')
      expect(rez.flopi, sursa).toBe(flopi)
      expect(numara(parseaza(sursa), formeDin(intrari), nrIteratii(rez)).flopi, sursa).toBe(flopi)
    }
    // p_k = k + 1 nu costă nimic: rămân cele n − 1 adunări s + x_k
    acelasi('s ← 0\npentru k = 1 : n-1\n    dacă p_k = k+1 atunci\n        s ← s + x_k', { x: [1, 2, 3, 4], p: [2, 3, 4] }, 3)
    // partea care citește date își numără operația: x_k + 1 da, k + 1 nu
    acelasi('s ← 0\npentru k = 1 : n\n    dacă x_k + 1 > k + 1 atunci\n        s ← s + x_k', { x: [2, 3, 4] }, 6)
    // la fel în condiția unei bucle "cât timp": două iterații a câte două împărțiri
    acelasi('k ← 0\ncât timp x_1 > k + 1\n    x ← x / 2\n    k ← k + 1', { x: [8, 4] }, 4)
    // poziția dată de argmax nu e o dată: i ≠ n − 1 nu costă nimic
    acelasi('i ← argmax_{j=1:n} |x_j|\ndacă i ≠ n - 1 atunci\n    t ← x_i / 2', { x: [5, 1, 2] }, 1)
  })

  it('aritmetica pe indici nu e flop: s ← min(m − 1, n), k ← k + 1', () => {
    const p = parseaza(`s ← min(m-1, n)
k ← 0
pentru i = 1 : s
    k ← k + 1
t ← a_11 / 2`)
    expect(numara(p, { A: { tip: 'matrice', m: 4, n: 3 } }, 0).flopi).toBe(1)
  })
})

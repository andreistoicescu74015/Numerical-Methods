// Costul in functie de n: punctele exista pentru fiecare algoritm direct din biblioteca, formulele
// exacte cad pe puncte, iar cele cu termenul dominant se apropie de ele cand n creste.
import { describe, expect, it, vi } from 'vitest'
import { BIBLIOTECA, algoritm, type Algoritm } from '../src/biblioteca'
import { DIMENSIUNI, areCostPeN, costuriPeN, perecheCost } from '../src/costuri'
import { intrariDinDefinitii } from '../src/intrari'
import type { Instr } from '../src/motor/ast'
import { dimensiuniForme, formeDin, numara } from '../src/motor/numarare'
import { parseaza } from '../src/motor/parser'
import { natura } from '../src/natura'
import { formeDeTest, toateAleatoare } from '../src/teste'
import { acceptaOrdinul, generator } from './ajutor'

const exemplu = (id: string) => Object.fromEntries(algoritm(id)!.intrari.map((i) => [i.nume, i.exemplu]))
// pseudocodul are o bucla "cat timp", la orice adancime
const areCatTimp = (instr: Instr[]): boolean => instr.some((s) => s.tip === 'cattimp' || (s.tip === 'pentru' && areCatTimp(s.corp)) || (s.tip === 'daca' && (areCatTimp(s.atunci) || areCatTimp(s.altfel ?? []))))
// costul depinde de un numar de iteratii: ale unei bucle "cat timp" a lui sau ale unui algoritm iterativ pe care il
// apeleaza, cum cere si tests/numarare.test.ts
const felul = (a: Algoritm): Algoritm['fel'] => {
  const program = parseaza(a.sursa)
  const apel = numara(program, formeDin(Object.fromEntries(a.intrari.map((i) => [i.nume, i.exemplu]))), 0).apelIterativ
  return apel || areCatTimp(program.instr) ? 'iterativ' : 'direct'
}
// cel mai mic n dintre formele pe care isi declara algoritmul testele
const nDeTest = (a: Algoritm): number => Math.min(...formeDeTest(a).map((f, k) => dimensiuniForme(formeDin(intrariDinDefinitii(toateAleatoare(a, f, generator(k + 1))))).n))

describe('costul în funcție de n', () => {
  it('fiecare algoritm direct are un punct pentru fiecare n pe care îl acceptă, cu flopi care cresc', () => {
    for (const a of BIBLIOTECA.filter(areCostPeN)) {
      const p = costuriPeN(a, exemplu(a.id))
      // de la primul punct nu mai lipseste niciun n acceptat de algoritm, iar el accepta formele pe care este testat
      const puncte = p.map((x) => x.n)
      expect(puncte, a.id).toEqual(DIMENSIUNI.filter((n) => n >= p[0].n && (puncte.includes(n) || acceptaOrdinul(a, n))))
      expect(p[0].n, a.id).toBeLessThanOrEqual(Math.max(DIMENSIUNI[0], nDeTest(a)))
      for (let k = 1; k < p.length; k++) expect(p[k].flopi, `${a.id}, n = ${p[k].n}`).toBeGreaterThan(p[k - 1].flopi)
    }
    // fara panou raman algoritmii iterativi si cei cu cost constant
    for (const a of BIBLIOTECA) {
      expect(a.fel, a.id).toBe(felul(a))
      expect(areCostPeN(a), a.id).toBe(a.fel === 'direct' && a.teste.cost.ordin > 0)
    }
  })

  it('un algoritm este iterativ și când bucla "cât timp" este în algoritmul pe care îl apelează', () => {
    const cuApel = (id: string, sursa: string) => felul({ ...algoritm(id)!, sursa })
    expect(cuApel('JACOBI', '[y, k] ← JACOBI(A, b, x, tol, maxiter)')).toBe('iterativ')
    expect(cuApel('S_GPP', 'x ← S_GPP(A, b)')).toBe('direct')
  })

  it('punctele încep de la cel mai mic n acceptat: intrările generate cu alt ordin nu dau un punct', () => {
    // prima intrare este o matrice la CHOL si un vector la RFG
    for (const [id, nume] of [['CHOL', 'spd'], ['RFG', 'nenul']]) {
      const [prima, ...altele] = algoritm(id)!.intrari
      const alg = { ...algoritm(id)!, intrari: [{ ...prima, natura: nume, aleator: undefined }, ...altele] }
      expect(costuriPeN(alg, exemplu(id), null).map((x) => x.n), id).toEqual(DIMENSIUNI)
      // aceeasi natura, dar care nu are nimic sub ordinul 3
      const n = natura(nume) as unknown as { genereaza: (g: { forma: number[] }, rnd: () => number) => number[] }
      const { genereaza } = n
      const deLa3 = vi.spyOn(n, 'genereaza').mockImplementation((g, rnd) => genereaza({ ...g, forma: g.forma.map((d) => Math.max(d, 3)) }, rnd))
      try {
        expect(costuriPeN(alg, exemplu(id), null).map((x) => x.n), id).toEqual([3, 4, 5, 6, 7, 8])
      } finally {
        deLa3.mockRestore()
      }
    }
  })

  it('un cost care nu depinde de n nu are un grafic în funcție de n și nici o a doua serie', () => {
    const CHOL = algoritm('CHOL')!
    const constant = { ...CHOL, teste: { ...CHOL.teste, cost: { ...CHOL.teste.cost, ordin: 0 } } }
    expect([areCostPeN(CHOL), areCostPeN(constant)]).toEqual([true, false])
    expect([perecheCost(CHOL)?.alg.id, perecheCost(constant)]).toEqual(['G', null])
  })

  it('formulele exacte cad pe puncte: n² la substituții, 2mn la produsul matrice-vector, 2n³ la produsul de matrice', () => {
    for (const id of ['LTRIS', 'UTRIS', 'matvec', 'matmul']) for (const p of costuriPeN(algoritm(id)!, exemplu(id))) expect(p.flopi, `${id}, n = ${p.n}`).toBe(p.formula)
  })

  it('la eliminare, diferența relativă față de 2n³/3 scade când n crește', () => {
    const p = costuriPeN(algoritm('G')!, exemplu('G'))
    const rel = p.map((x) => Math.abs(x.flopi - x.formula) / x.flopi)
    expect(rel.at(-1)!).toBeLessThan(rel[1])
  })

  it('perechile din curs au a doua serie: varianta bandă față de algoritmul plin, Cholesky și QR față de G', () => {
    const PERECHI: Record<string, string> = { Gb: 'G', GPPb: 'GPP', UTRISb: 'UTRIS', CHOL: 'G', QR: 'G' }
    for (const [id, cu] of Object.entries(PERECHI)) expect(perecheCost(algoritm(id)!)?.alg.id, id).toBe(cu)
    // despre G vorbesc fisele celorlalti, iar GPP si LU numara aceiasi flopi ca el
    for (const id of ['G', 'GPP', 'LU']) expect(perecheCost(algoritm(id)!), id).toBeNull()
    // orice serie a bibliotecii este intreaga: panoul nu o arata cu puncte lipsa; perechea nu face niciun flop doar
    // unde nici algoritmul nu are ce calcula (la n = 2 orice matrice este deja Hessenberg)
    for (const a of BIBLIOTECA.filter((x) => perecheCost(x)))
      for (const x of costuriPeN(a, exemplu(a.id))) expect(x.pereche, `${a.id}, n = ${x.n}`).toBeGreaterThanOrEqual(Math.min(x.flopi, 1))
    for (const id of Object.keys(PERECHI)) {
      const p = costuriPeN(algoritm(id)!, exemplu(id))
      expect(p.map((x) => x.n), id).toEqual(DIMENSIUNI)
      // perechea ruleaza pe aceleasi intrari; doar QR (m > n) nu poate da matricea lui lui G
      for (const x of p) expect(x.aceleasi, `${id}, n = ${x.n}`).toBe(id !== 'QR')
    }
    // UTRIS numara exact n²; cu q = 1, UTRISb numara 3n − 2
    for (const x of costuriPeN(algoritm('UTRISb')!, exemplu('UTRISb'))) {
      expect(x.pereche).toBe(x.n ** 2)
      expect(x.flopi).toBe(3 * x.n - 2)
    }
    const ultim = (id: string) => costuriPeN(algoritm(id)!, exemplu(id)).at(-1)!
    // Cholesky: ≈ n³/3 fata de ≈ 2n³/3; QR cu m = n + 1: raportul formulelor este 2 + 3/n
    const chol = ultim('CHOL')
    expect(chol.flopi / chol.pereche!).toBeGreaterThan(0.4)
    expect(chol.flopi / chol.pereche!).toBeLessThan(0.7)
    const qrToate = costuriPeN(algoritm('QR')!, exemplu('QR'))
    const qr = qrToate.at(-1)!
    expect(qr.flopi / qr.pereche!).toBeGreaterThan(2 + 3 / 8)
    expect(qr.flopi / qr.pereche!).toBeLessThanOrEqual(3)
    // raportul numarat scade spre cel al formulelor cand n creste
    for (let k = 1; k < qrToate.length; k++) expect(qrToate[k].flopi / qrToate[k].pereche!).toBeLessThan(qrToate[k - 1].flopi / qrToate[k - 1].pereche!)
    // o matrice tridiagonala: ≈ 3n fata de ≈ 2n³/3
    const gb = ultim('Gb')
    expect(gb.flopi / gb.pereche!).toBeLessThan(0.2)
    // perechea numara la fel ca algoritmul ei rulat singur, la acelasi n
    expect(costuriPeN(algoritm('CHOL')!, exemplu('CHOL')).map((x) => x.pereche)).toEqual(costuriPeN(algoritm('G')!, exemplu('G')).map((x) => x.flopi))
  })
})

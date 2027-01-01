// Estimatorul de complexitate: formula de cost din biblioteca (termenul dominant din curs),
// evaluata pentru intrarile date, fata de flopii numarati de interpretor. Trei verificari:
// formulele exacte coincid cu numaratoarea, estimarea se apropie de ea cand n creste, iar ordinul
// masurat prin dublarea lui n este cel din formula (n, n² sau n³, ori 0 la un cost constant). Intrarile de marime n si ordinul
// sunt in inregistrarea fiecarui algoritm (campul `teste.cost`), iar masuratorile le face bateria din
// src/teste.ts.
import { describe, expect, it } from 'vitest'
import { BIBLIOTECA, algoritm, marimiDin, type Algoritm } from '../src/biblioteca'
import { cuNatura } from '../src/biblioteca/generatoare'
import { N_EXACT, N_MARE, N_MIC, masoara, testeaza, type Masurat, type RaportTeste } from '../src/teste'
import { aleatoare, banda, dominanta, generator, ruleaza, superioara } from './ajutor'

// partea de cost a bateriei, rulata o singura data pentru fiecare algoritm
const rapoarte = new Map<string, RaportTeste>()
function raport(id: string): RaportTeste {
  let r = rapoarte.get(id)
  if (!r) rapoarte.set(id, (r = testeaza(algoritm(id)!, { parti: ['cost'] })))
  return r
}

// o masuratoare a bateriei, pe o rulare terminata
function terminat(m: Masurat, id: string): Masurat {
  expect(m.final, `${id}, n = ${m.n}`).toBe('gata')
  return m
}
const dinBaterie = (id: string, n: number) => terminat(raport(id).masurari.find((m) => m.n === n)!, id)
const masurat = (id: string, n: number) => terminat(masoara(algoritm(id)!, n), id)

// un algoritm al testului, cu pseudocodul si costul lui; intrarile A si x si restul sunt ale lui matvec
const alTestului = (sursa: string, cost: { ordin: number; exact?: boolean }, estimare: Algoritm['estimare']): Algoritm => {
  const baza = algoritm('matvec')!
  return { ...baza, sursa, estimare, teste: { ...baza.teste, cost: { ...cost, intrari: baza.teste.cost.intrari } } }
}
// randurile bateriei intregi care nu trec, cu primul caz al fiecaruia
const picate = (a: Algoritm) => testeaza(a, { runde: 3 }).randuri.filter((x) => !x.trece).map((x) => `${x.text.ro}: ${x.primul}`)

describe('estimatorul de complexitate', () => {
  it('fiecare algoritm din bibliotecă are un caz de măsurat', () => {
    for (const a of BIBLIOTECA) {
      expect(typeof a.teste.cost.intrari, a.id).toBe('function')
      // 0: costul nu depinde de n
      expect(a.teste.cost.ordin, a.id).toBeGreaterThanOrEqual(0)
    }
  })

  it('formulele exacte: 2mn pentru matvec, 2mnl pentru matmul, n² pentru substituții, n(n-1)(4n+1)/6 pentru G, formula pe iterații pentru MPI', () => {
    for (const id of ['matvec', 'matmul', 'LTRIS', 'UTRIS', 'Gb', 'GPPb', 'UTRISb', 'MPI']) expect(algoritm(id)!.teste.cost.exact, id).toBe(true)
    expect(N_EXACT).toEqual([1, 2, 3, 7, 12])
    const exacte = BIBLIOTECA.filter((x) => x.teste.cost.exact)
    const oprite: string[] = []
    for (const n of N_EXACT) {
      for (const a of exacte) {
        // o rulare oprita la mijlocul unei iteratii nu are costul formulei
        if (a.teste.stopAdmis && raport(a.id).masurari.find((m) => m.n === n)!.final === 'stop') {
          oprite.push(`${a.id}, n = ${n}`)
          continue
        }
        const m = dinBaterie(a.id, n)
        expect(m.flopi, `${a.id}, n = ${n}`).toBe(m.estimat)
      }
      expect(masurat('G', n).flopi, `G, n = ${n}`).toBe((n * (n - 1) * (4 * n + 1)) / 6)
      // pivotarea adauga doar comparatii, care nu sunt flopi
      expect(masurat('GPP', n).flopi, `GPP, n = ${n}`).toBe(masurat('G', n).flopi)
    }
    // la n = 1, y este chiar vectorul propriu: μ = a_11, sistemul e singular, iar MPI se opreste mereu
    expect(oprite.filter((x) => x.startsWith('MPI,'))).toEqual(['MPI, n = 1'])
    // orice formula exacta se confrunta cu rulari terminate la mai mult de jumatate din marimi
    for (const a of exacte) expect(oprite.filter((x) => x.startsWith(`${a.id},`)).length, a.id).toBeLessThan(N_EXACT.length / 2)
    const dreptunghiulara = { A: aleatoare(5, 3, generator(1)), x: [1, 2, 3] }
    expect(ruleaza('matvec', dreptunghiulara).flopi).toBe(2 * 5 * 3)
    expect(ruleaza('matmul', { A: aleatoare(4, 2, generator(2)), B: aleatoare(2, 5, generator(3)) }).flopi).toBe(2 * 4 * 5 * 2)
  })

  for (const alg of BIBLIOTECA) {
    const { ordin } = alg.teste.cost
    it(`${alg.id}: estimarea se apropie de flopii numărați când n crește, iar ordinul măsurat este ${ordin}`, () => {
      expect([N_MIC, N_MARE]).toEqual([12, 24])
      const mic = dinBaterie(alg.id, N_MIC)
      const mare = dinBaterie(alg.id, N_MARE)
      // un algoritm care doar compara si muta are 0 flopi numarati si 0 estimati: nicio abatere
      const abatere = (x: { flopi: number; estimat: number }) => (x.flopi === x.estimat ? 0 : Math.abs(x.flopi / x.estimat - 1))
      // la n = 24 termenul dominant explica cel putin 88% din cost
      expect(abatere(mare), `${alg.id}: ${mare.flopi} numărați, ${Math.round(mare.estimat)} estimați`).toBeLessThan(0.12)
      // termenii lasati deoparte au un ordin mai mic: la dublarea lui n, abaterea scade
      if (abatere(mic) > 0) expect(abatere(mare), alg.id).toBeLessThan(0.7 * abatere(mic))
      const peIteratie = (x: { flopi: number; iteratii: number }) => x.flopi / Math.max(x.iteratii, 1)
      const masurat = peIteratie(mic) === peIteratie(mare) ? 0 : Math.log2(peIteratie(mare) / peIteratie(mic))
      expect(masurat, alg.id).toBeGreaterThan(ordin - 0.3)
      expect(masurat, alg.id).toBeLessThan(ordin + 0.3)
      // verdictul bateriei, cu aceleasi praguri, este acelasi
      expect(raport(alg.id).randuri.filter((x) => !x.trece).map((x) => `${x.text.ro}: ${x.primul}`), alg.id).toEqual([])
    })
  }

  it('iterațiile sunt ale primei bucle "cât timp": cea dinăuntru nu le schimbă', () => {
    const sursa = `k ← 0
cât timp k < 3
    y ← A x
    i ← 0
    cât timp i < n
        i ← i + 1
    k ← k + 1`
    const alg = alTestului(sursa, { ordin: 2, exact: true }, (x) => x.iteratii * (2 * x.forme.A[0] * x.forme.A[1] - x.forme.A[0]))
    expect(masoara(alg, 12)).toMatchObject({ iteratii: 3, flopi: 3 * 276, estimat: 3 * 276 })
    expect(picate(alg)).toEqual([])
  })

  it('un algoritm care doar compară are costul 0 și ordinul 0', () => {
    const alg = alTestului('p ← 1\npentru i = 2 : n\n    dacă x_i > x_p atunci p ← i\ny ← A(:, p)', { ordin: 0, exact: true }, () => 0)
    const raport = testeaza(alg, { parti: ['cost'] })
    expect(raport.randuri.map((x) => [x.fel, x.valoare, x.trece])).toEqual([['costExact', 0, true], ['costAproape', 0, true], ['costOrdin', 0, true]])
    // un ordin declarat mai mare decat cel masurat nu trece
    expect(testeaza({ ...alg, teste: { ...alg.teste, cost: { ...alg.teste.cost, ordin: 1 } } }, { parti: ['cost'] }).trece).toBe(false)
  })

  it('formula poate citi scalarii de la sfârșitul rulării: un cost care depinde de date', () => {
    // un produs A x pentru fiecare element pozitiv al lui x; pe intrarile de masurat costul sunt n
    const sursa = `r ← 0
pentru i = 1 : n
    dacă x_i > 0 atunci r ← r + 1
y ← A x
pentru k = 2 : r
    y ← A x`
    const deBaza = alTestului(sursa, { ordin: 3, exact: true }, (x) => Math.max(x.finale!.r, 1) * (2 * x.forme.A[0] * x.forme.A[1] - x.forme.A[0]))
    const { cost } = deBaza.teste
    const alg = { ...deBaza, teste: { ...deBaza.teste, cost: { ...cost, intrari: (n: number, rnd: () => number) => ({ ...cost.intrari(n, rnd), x: Array<number>(n).fill(1) }) } } }
    expect(masoara(alg, 12)).toMatchObject({ flopi: 12 * 276, estimat: 12 * 276 })
    expect(picate(alg)).toEqual([])
  })

  it('Gb pe o matrice superior Hessenberg: n² − 1 flopi, cât spune câștigul față de G', () => {
    for (const n of N_EXACT) {
      const intrari = { A: banda(n, 1, n - 1, generator(n)), r: 1, q: n - 1 }
      const { final, flopi } = ruleaza('Gb', intrari)
      expect([final, flopi, algoritm('Gb')!.estimare(marimiDin(intrari))], `n = ${n}`).toEqual(['gata', n * n - 1, n * n - 1])
    }
    expect(algoritm('Gb')!.fisa!.legaturi.find((l) => l.cu === 'G')!.castig!.ro).toContain('n² − 1 flopi')
  })

  it('un sistem bandă cu Gb, multiplicatorii aplicați lui b și UTRISb: cel mult câți flopi spune câștigul lui Gb, care numește lățimile', () => {
    for (const [n, r, q] of [[8, 1, 1], [12, 2, 1], [16, 3, 5], [15, 1, 4]]) {
      const rnd = generator(n)
      const gb = ruleaza('Gb', { A: cuNatura('bandaLider', [n, n], rnd, [r, q]), r, q })
      const U = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (j < i ? 0 : gb.stare.A.d[i * n + j])))
      const x = ruleaza('UTRISb', { U, b: Array<number>(n).fill(1), q })
      // o înmulțire și o scădere pentru fiecare multiplicator
      const peB = Array.from({ length: n - 1 }, (_, k) => 2 * Math.min(r, n - 1 - k)).reduce((s, c) => s + c, 0)
      expect([gb.final, x.final], `n = ${n}`).toEqual(['gata', 'gata'])
      expect(gb.flopi + peB + x.flopi, `n = ${n}, r = ${r}, q = ${q}`).toBeLessThanOrEqual(n * (2 * r * q + 3 * r + 2 * q + 1))
    }
    const { castig } = algoritm('Gb')!.fisa!.legaturi.find((l) => l.cu === 'G')!
    expect([castig!.ro, castig!.en]).toEqual([expect.stringMatching(/un sistem Ax = b cu A nesingulară, bandă de lățimi r și q, .* n\(2rq \+ 3r \+ 2q \+ 1\) flopi/), expect.stringMatching(/banded with widths r and q, .* n\(2rq \+ 3r \+ 2q \+ 1\) flops/)])
  })

  it('QR față de eliminare, la m = n: costul se apropie de dublu doar când n crește, cum spune câștigul', () => {
    const raport = (n: number) => ruleaza('QR', { A: aleatoare(n, n, generator(n)) }).flopi / ruleaza('G', { A: dominanta(n, generator(n)) }).flopi
    const [mic, mediu, mare] = [3, 10, 60].map(raport)
    expect([mic > 3, mediu > 2.3, mare > 2 && mare < 2.1]).toEqual([true, true, true])
    const { castig } = algoritm('QR')!.fisa!.legaturi.find((l) => l.cu === 'GPP')!
    expect([castig!.ro, castig!.en]).toEqual([expect.stringContaining('când m = n este mare, costul este puțin peste dublu'), expect.stringContaining('when m = n is large the cost is slightly more than double')])
  })

  it('UTRISb cu q = 1: 3n − 2 flopi, cât spune câștigul față de UTRIS', () => {
    for (const n of N_EXACT) expect(ruleaza('UTRISb', { U: superioara(banda(n, 0, 1, generator(n)), false), b: Array<number>(n).fill(1), q: 1 }).flopi, `n = ${n}`).toBe(3 * n - 2)
    const [{ castig }] = algoritm('UTRISb')!.fisa!.legaturi
    expect([castig!.ro, castig!.en]).toEqual([expect.stringContaining('costul este 3n − 2 flopi'), expect.stringContaining('the cost is 3n − 2 flops')])
  })

  it('QR pe o matrice lată: formula cu rolurile lui m și n schimbate', () => {
    const A = aleatoare(12, 24, generator(5))
    const flopi = ruleaza('QR', { A }).flopi
    const estimat = algoritm('QR')!.estimare(marimiDin({ A }))
    expect(estimat).toBe(2 * (24 * 12 * 12 - 12 ** 3 / 3))
    expect(Math.abs(flopi / estimat - 1)).toBeLessThan(0.12)
  })
})

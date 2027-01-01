// Faptele pe care se sprijina textele "Când îl alegi" (campul `alegere` al fisei): fiecare test ruleaza algoritmul acolo unde
// textul spune sa fie ales si, langa el, un caz unde faptul nu mai tine. Testul incepe cu cuvintele pe care le verifica, in
// amandoua limbile, textul intreg: unul schimbat oriunde pica, iar faptul lui se verifica din nou.
import { describe, expect, it } from 'vitest'
import { algoritm } from '../src/biblioteca'
import { cuNatura } from '../src/biblioteca/generatoare'
import type { Marimi } from '../src/biblioteca/tipuri'
import { BANDA_PIVOT_NUL, SPD_NEDOMINANTA } from '../src/contraexemple'
import { urma, type Intrari } from '../src/motor/interpretor'
import { reflector, rezolva } from '../src/motor/numeric'
import { parseaza } from '../src/motor/parser'
import { linii, matriceDin, vectorDin } from '../src/motor/valori'
import { abatere, abatereV, aleatoare, banda, coloana, cuSpectru, cuVectoriProprii, det, dominanta, generator, inferioara, maxim, norma, ori, peVector, pozitivDefinita, ruleaza, superioara, transpusa, unitate, matrice, vec, vector, type M } from './ajutor'

const spune = (id: string, ro: string, en: string) => {
  const { alegere } = algoritm(id)!.fisa!
  expect([alegere!.ro, alegere!.en], id).toEqual([ro, en])
}
// de la ordinul 2 la 9, cate 25 de matrice
const pentruToate = (f: (n: number, rnd: () => number, unde: string) => void) => {
  const rnd = generator(2027)
  for (let n = 2; n <= 9; n++) for (let k = 0; k < 25; k++) f(n, rnd, `n = ${n}, runda ${k}`)
}
// dominanta pe linii cu foarte putin, ca elementele sa creasca pana aproape de dublu, si cu linii de marimi diferite
const abiaDominanta = (n: number, rnd: () => number): M =>
  aleatoare(n, n, rnd).map((l, i) => {
    const [suma, marime] = [l.reduce((s, x, j) => (j === i ? s : s + Math.abs(x)), 0), 10 ** (3 * rnd())]
    return l.map((x, j) => marime * (j === i ? Math.sign(x || 1) * 1.001 * suma : x))
  })
// dublul, cu loc pentru rotunjiri
const DUBLUL = 2 + 1e-12
const subDiagonala = (F: M) => maxim(F.map((l, i) => l.slice(0, i)))
const nenule = (F: M) => F.flat().filter((x) => x !== 0).length
const flopi = (id: string, intrari: Intrari) => ruleaza(id, intrari).flopi
// una la fiecare conditie, iar la argmax cu una mai putin decat elementele dintre care alege
const comparatii = (id: string, intrari: Intrari) => ruleaza(id, intrari).pasi.reduce((s, p) => s + (p.fel === 'conditie' ? 1 : p.formula?.includes('argmax') ? p.celule.length - 1 : 0), 0)
const tridiagonala = (n: number): M => unitate(n).map((l, i) => l.map((_, j) => (i === j ? 4 : Math.abs(i - j) === 1 ? -1 : 0)))
// laplacianul unei grile de 4 × 4, cu cele mai multe elemente 0
const GRILA: M = unitate(16).map((l, i) => l.map((_, j) => (i === j ? 4 : (Math.abs(i - j) === 1 && Math.floor(i / 4) === Math.floor(j / 4)) || Math.abs(i - j) === 4 ? -1 : 0)))
// produsul Ax calculat doar cu elementele nenule
const peNenule = (A: M, x: number[]) => A.map((l) => l.reduce((s, a, j) => (a === 0 ? s : s + a * x[j]), 0))

describe('faptele din "Când îl alegi"', () => {
  it('ce spune "Când îl alegi" nu mai spune o dată câștigul din aceeași fișă', () => {
    for (const [id, cu, ro, en] of [
      ['GPPb', 'Gb', 'cel mult 1 în modul', 'at most 1 in absolute value'],
      ['ROTG', 'RFG', 'doar două linii', 'only two rows'],
      ['GS', 'JACOBI', 'pozitiv definită', 'positive definite'],
      ['KACZMARZ', 'GS', 'din orice pornire', 'from any start'],
      ['KACZMARZ', 'S_GPP', 'o singură linie a lui A', 'a single row of A'],
      ['CHOL_TRID', 'Gb', '2n − 1', '2n − 1'],
    ]) {
      const { alegere, legaturi } = algoritm(id)!.fisa!
      const { castig } = legaturi.find((l) => l.cu === cu)!
      expect([alegere!.ro, alegere!.en], id).toEqual([expect.stringContaining(ro), expect.stringContaining(en)])
      expect([castig!.ro, castig!.en], `${id} și ${cu}`).toEqual([expect.not.stringContaining(ro), expect.not.stringContaining(en)])
    }
    // ce înseamnă convergența pătratică și unde lipsește spune doar câștigul
    const { alegere, legaturi } = algoritm('MPI')!.fisa!
    expect([alegere!.ro, legaturi[0].castig!.ro]).toEqual([expect.not.stringContaining('pătratică'), expect.stringContaining('pătratică')])
  })

  it('G, S_G: cu |a_jj| mai mare decât suma celorlalte module, pe linii sau pe coloane, |u_ij| nu trece de dublul celui mai mare |a_ij|, chiar și fără pivotare; pe o matrice oarecare, da', () => {
    for (const id of ['G', 'S_G']) spune(id, 'Când pe fiecare linie sau pe fiecare coloană a lui A, |a_jj| depășește suma modulelor celorlalte elemente: în calcul exact, |u_ij| este cel mult dublul celui mai mare |a_ij|, chiar și fără pivotare.', 'When in every row or in every column of A, |a_jj| exceeds the sum of the absolute values of the other entries: in exact arithmetic, |u_ij| is at most twice the largest |a_ij|, even without pivoting.')
    pentruToate((n, rnd, unde) => {
      for (const A of [abiaDominanta(n, rnd), transpusa(abiaDominanta(n, rnd))])
        for (const [id, intrari] of [['G', { A }], ['S_G', { A, b: vector(n, rnd) }]] as const) expect(maxim(superioara(matrice(ruleaza(id, intrari), 'A'), false)), `${id}, ${unde}`).toBeLessThanOrEqual(DUBLUL * maxim(A))
    })
    // dublul este atins la limita; multiplicatorii, scrisi sub diagonala, pot fi oricat de mari cand dominanta este pe linii
    expect(maxim(superioara(matrice(ruleaza('G', { A: [[1.001, 1], [-1, 1.001]] }), 'A'), false))).toBeGreaterThan(1.99)
    expect(matrice(ruleaza('G', { A: [[1e-3, 0], [1, 2]] }), 'A')).toEqual([[1e-3, 0], [1000, 2]])
    expect(maxim(superioara(matrice(ruleaza('G', { A: [[1e-3, 1], [1, 1]] }), 'A'), false))).toBe(999)
  })

  it('Gb: pe o matrice bandă cu |a_jj| mai mare decât suma celorlalte module din coloană, GPPb dă aceiași factori, iar la r = q = 1 face 5n − 7 flopi, nu 3n − 3; fără dominanță, Gb se poate opri', () => {
    spune('Gb', 'Când A este bandă și pe fiecare coloană j, |a_jj| este mai mare decât suma modulelor celorlalte elemente: în calcul exact, GPPb dă aceiași factori, dar cu r = q = 1 face ≈ 5n flopi, nu ≈ 3n.', 'When A is banded and in every column j, |a_jj| exceeds the sum of the absolute values of the other entries: in exact arithmetic, GPPb gives the same factors, but for r = q = 1 in ≈ 5n flops, not ≈ 3n.')
    pentruToate((n, rnd, unde) => {
      for (const [r, q] of [[1, 1], [2, 1], [1, 3]]) {
        const A = transpusa(banda(n, q, r, rnd))
        const [gb, gppb] = [ruleaza('Gb', { A, r, q }), ruleaza('GPPb', { A, r, q })]
        expect(abatere(matrice(gb, 'A'), matrice(gppb, 'A')), unde).toBe(0)
        expect(vec(gppb, 'p'), unde).toEqual(Array.from({ length: n - 1 }, (_, k) => k + 1))
        if (r === 1 && q === 1) expect([gb.flopi, gppb.flopi], unde).toEqual([3 * n - 3, 5 * n - 7])
      }
    })
    const A = BANDA_PIVOT_NUL
    expect(() => ruleaza('Gb', { A, r: 1, q: 1 })).toThrow()
    expect(ruleaza('GPPb', { A, r: 1, q: 1 }).final).toBe('gata')
  })

  it('GPP, S_GPP, GPPb: pe o matrice oarecare multiplicatorii rămân cel mult 1, cu ≈ n²/2 comparații, nu ≈ n³/3, și cu aceiași flopi la orice A de ordinul n; GPPb merge și unde Gb se oprește la un pivot nul', () => {
    spune('GPP', 'Când despre A se știe doar că este nesingulară, nu și că este bandă sau simetrică și pozitiv definită: multiplicatorii rămân cel mult 1 în modul, cu ≈ n²/2 comparații, față de ≈ n³/3 la GPC.', 'When A is only known to be nonsingular, not to be banded or symmetric and positive definite: the multipliers stay at most 1 in absolute value, with ≈ n²/2 comparisons, against ≈ n³/3 with GPC.')
    spune('S_GPP', 'Când despre A se știe doar că este nesingulară: multiplicatorii rămân cel mult 1 în modul, cu ≈ n²/2 comparații, față de ≈ n³/3 la S_GPC, iar numărul de flopi depinde doar de n.', 'When A is only known to be nonsingular: the multipliers stay at most 1 in absolute value, with ≈ n²/2 comparisons, against ≈ n³/3 with S_GPC, and the number of flops depends only on n.')
    spune('GPPb', 'Când despre A se știe doar că este bandă și nesingulară: multiplicatorii rămân cel mult 1 în modul, pe când Gb se poate opri la un pivot nul.', 'When A is only known to be banded and nonsingular: the multipliers stay at most 1 in absolute value, while Gb can stop at a zero pivot.')
    // fara pivotare, multiplicatorii trec de 1 pe aceleasi matrice
    let mari = 0
    let oprite = 0
    pentruToate((n, rnd, unde) => {
      const A = aleatoare(n, n, rnd)
      const b = vector(n, rnd)
      expect(subDiagonala(matrice(ruleaza('GPP', { A }), 'A')), unde).toBeLessThanOrEqual(1)
      expect(subDiagonala(matrice(ruleaza('S_GPP', { A, b }), 'A')), unde).toBeLessThanOrEqual(1)
      if (subDiagonala(matrice(ruleaza('G', { A }), 'A')) > 1) mari++
      expect([comparatii('GPP', { A }), comparatii('S_GPP', { A, b }), comparatii('GPC', { A })], unde).toEqual([(n * (n - 1)) / 2, (n * (n - 1)) / 2, (n * (n + 1) * (2 * n + 1)) / 6 - 1])
      expect(flopi('S_GPP', { A, b }), unde).toBe(flopi('S_GPP', { A: unitate(n), b: Array(n).fill(1) }))
      const [r, q] = [1 + Math.floor(2 * rnd()), 1 + Math.floor(2 * rnd())]
      const B = A.map((l, i) => l.map((x, j) => (i - j > r || j - i > q ? 0 : x)))
      // cu primul pivot 0, matricea este aproape mereu tot nesingulara
      B[0][0] = 0
      const rez = ruleaza('GPPb', { A: B, r, q })
      expect([rez.final, subDiagonala(matrice(rez, 'A')) <= 1], unde).toEqual(['gata', true])
      if (Math.abs(det(B)) > 1e-9) {
        oprite++
        expect(() => ruleaza('Gb', { A: B, r, q }), unde).toThrow()
      }
    })
    expect(mari).toBeGreaterThan(150)
    expect(oprite).toBeGreaterThan(150)
    // S_GPC nu compara nimic in afara apelului lui GPC
    expect([algoritm('S_GPC')!.sursa.includes('GPC(A)'), comparatii('S_GPC', { A: [[1, 2], [3, 4]], b: [1, 1] })]).toEqual([true, 0])
    const mare = { A: aleatoare(40, 40, generator(40)) }
    expect(comparatii('GPP', mare) / (40 ** 2 / 2)).toBeCloseTo(1, 1)
    expect(comparatii('GPC', mare) / (40 ** 3 / 3)).toBeCloseTo(1, 1)
    // la metodele iterative, flopii se schimba cu fiecare dintre ele: A, b si tol
    const start: Intrari & { A: M } = { A: [[4, 1], [2, 5]], b: [1, 2], x: [0, 0], tol: 1e-3, maxiter: 500 }
    for (const id of ['JACOBI', 'GS', 'KACZMARZ'])
      for (const [nume, v] of Object.entries({ A: [[4, 3], [3, 5]], b: [4, 2], tol: 1e-9 })) expect(flopi(id, { ...start, [nume]: v }), `${id}, ${nume}`).not.toBe(flopi(id, start))
  })

  it('GPC, S_GPC: unde elementele cresc la GPP cât permite marginea lui, la GPC rămân sub a lui; cu 3 cifre, S_GPC dă (1, 1) pe sistemul pe care S_GPP îl greșește', () => {
    spune('GPC', 'Când se cere mai multă siguranță decât dă GPP: la n = 100, marginea creșterii elementelor este, în calcul exact, ≈ 3570, nu ≈ 6 · 10²⁹. Altfel GPP face doar ≈ n²/2 comparații, nu ≈ n³/3.', 'When more safety is needed than GPP gives: at n = 100, the bound on the growth of the entries is, in exact arithmetic, ≈ 3570, not ≈ 6 · 10²⁹. Otherwise GPP makes only ≈ n²/2 comparisons, not ≈ n³/3.')
    spune('S_GPC', 'Când se cere mai multă siguranță decât dă S_GPP: pentru x_1 + 10⁴x_2 = 10⁴, x_1 + x_2 = 2, cu 3 cifre, iese (1, 1), nu (0, 1). Altfel S_GPP face ≈ n²/2 comparații, nu ≈ n³/3.', 'When more safety is needed than S_GPP gives: for x_1 + 10⁴x_2 = 10⁴, x_1 + x_2 = 2, with 3 digits, (1, 1) comes out, not (0, 1). Otherwise S_GPP makes ≈ n²/2 comparisons, not ≈ n³/3.')
    const margine = (n: number) => Math.sqrt(Array.from({ length: n - 1 }, (_, k) => (k + 2) ** (1 / (k + 1))).reduce((p, x) => p * x, n))
    expect([margine(100), 2 ** 99 / 1e29]).toEqual([expect.closeTo(3570, 0), expect.closeTo(6, 0)])
    const cresterea = (id: string, A: M) => maxim(superioara(matrice(ruleaza(id, { A }), 'A'), false)) / maxim(A)
    for (const n of [4, 8, 12]) {
      const A = unitate(n).map((l, i) => l.map((x, j) => (j === n - 1 ? 1 : j < i ? -1 : x)))
      expect([cresterea('GPP', A), cresterea('GPC', A)], `n = ${n}`).toEqual([2 ** (n - 1), 2])
    }
    const x = (id: string, cifre?: number) => vec(urma(parseaza(algoritm(id)!.sursa), { A: [[1, 1e4], [1, 1]], b: [1e4, 2] }, { cifre }), 'x')
    expect([x('S_GPC', 3), x('S_GPP', 3)]).toEqual([[1, 1], [0, 1]])
    // greseala vine din rotunjirea la 3 cifre: in dubla precizie dau amandoua solutia
    for (const id of ['S_GPC', 'S_GPP']) expect(abatereV(x(id), [1e4 / 9999, 9998 / 9999]), id).toBeLessThan(1e-11)
  })

  it('LU, S_LU: cu |a_jj| mai mare decât suma celorlalte module, pe linii sau pe coloane, |l_ij| nu trece de dublul celui mai mare |a_ij|, chiar și fără pivotare; pe o matrice oarecare, da', () => {
    for (const id of ['LU', 'S_LU']) spune(id, 'Când pe fiecare linie sau pe fiecare coloană a lui A, |a_jj| depășește suma modulelor celorlalte elemente: în calcul exact, |l_ij| este cel mult dublul celui mai mare |a_ij|, chiar și fără pivotare.', 'When in every row or in every column of A, |a_jj| exceeds the sum of the absolute values of the other entries: in exact arithmetic, |l_ij| is at most twice the largest |a_ij|, even without pivoting.')
    pentruToate((n, rnd, unde) => {
      for (const A of [abiaDominanta(n, rnd), transpusa(abiaDominanta(n, rnd))]) {
        const L = inferioara(matrice(ruleaza('LU', { A }), 'A'), false)
        expect(maxim(L), unde).toBeLessThanOrEqual(DUBLUL * maxim(A))
        expect(maxim(matrice(ruleaza('S_LU', { A, b: vector(n, rnd) }), 'L')), unde).toBe(maxim(L))
      }
    })
    expect(maxim(inferioara(matrice(ruleaza('LU', { A: [[1.001, 1], [-1, 1.001]] }), 'A'), false))).toBeGreaterThan(1.99)
    expect(maxim(inferioara(matrice(ruleaza('LU', { A: [[1e-3, 1], [1, 1]] }), 'A'), false))).toBe(999)
  })

  it('CHOL: pe o matrice simetrică și pozitiv definită face jumătate din flopii lui G când n crește, iar elementele nu cresc la niciuna: |l_ij| ≤ √a_ii și |u_ij| ≤ max a_ii; pe una care nu este pozitiv definită se oprește', () => {
    spune('CHOL', 'Când A este simetrică și pozitiv definită: face ≈ n³/3 flopi, față de ≈ 2n³/3 la eliminarea gaussiană, iar pe o astfel de matrice niciuna nu are nevoie de pivotare.', 'When A is symmetric and positive definite: it takes ≈ n³/3 flops, against ≈ 2n³/3 for Gaussian elimination, and on such a matrix neither needs pivoting.')
    let mari = 0
    pentruToate((n, rnd, unde) => {
      // cu liniile si coloanele inmultite cu numere de marimi foarte diferite, multiplicatorii lui G sunt mari, dar U nu
      const d = Array.from({ length: n }, () => 10 ** (4 * rnd() - 2))
      const A = pozitivDefinita(n, rnd).map((l, i) => l.map((v, j) => d[i] * v * d[j]))
      const rez = ruleaza('CHOL', { A })
      const F = matrice(ruleaza('G', { A }), 'A')
      expect(maxim(superioara(F, false)), unde).toBeLessThanOrEqual((1 + 1e-12) * maxim(A))
      if (subDiagonala(F) > 1) mari++
      expect(rez.final, unde).toBe('gata')
      inferioara(matrice(rez, 'A'), false).forEach((l, i) => expect(Math.abs(norma(l) / Math.sqrt(A[i][i]) - 1), unde).toBeLessThan(1e-12))
    })
    expect(mari).toBeGreaterThan(100)
    const A = pozitivDefinita(40, generator(40))
    expect(flopi('CHOL', { A }) / (40 ** 3 / 3)).toBeCloseTo(1, 0)
    expect(flopi('G', { A }) / ((2 * 40 ** 3) / 3)).toBeCloseTo(1, 1)
    expect(flopi('CHOL', { A }) / flopi('G', { A })).toBeCloseTo(0.5, 1)
    expect(ruleaza('CHOL', { A: [[1, 2], [2, 1]] }).final).toBe('stop')
  })

  it('LDLT: pe o matrice simetrică ce nu este pozitiv definită, CHOL se oprește, iar LDLT dă A = LDLᵀ dacă primii n − 1 pivoți sunt nenuli; un pivot strică factorii când este mic față de ce are sub el, nu când este mic în sine', () => {
    spune('LDLT', 'Când A este simetrică, dar nu pozitiv definită: în calcul exact CHOL se oprește, iar LDLT merge dacă primii n − 1 pivoți sunt nenuli. Un pivot mic față de elementele de sub el poate strica factorii.', 'When A is symmetric but not positive definite: in exact arithmetic CHOL stops, while LDLT runs if the first n − 1 pivots are nonzero. A pivot small against the entries below it can spoil the factors.')
    const produs = (A: M) => {
      const F = matrice(ruleaza('LDLT', { A }), 'A')
      const L = inferioara(F, true)
      return { d: F.map((l, i) => l[i]), A: ori(L, transpusa(L).map((l, i) => l.map((x) => F[i][i] * x))) }
    }
    let nedefinite = 0
    pentruToate((n, rnd, unde) => {
      // cu numere intregi, deci LDLT le calculeaza exact
      const A = cuNatura('simetricaLider', [n, n], rnd)
      const r = produs(A)
      expect(r.A, unde).toEqual(A)
      const pozitiva = r.d.every((d) => d > 0)
      if (!pozitiva) nedefinite++
      expect(ruleaza('CHOL', { A }).final, unde).toBe(pozitiva ? 'gata' : 'stop')
    })
    expect(nedefinite).toBeGreaterThan(150)
    // un pivot nul opreste rularea, in afara de ultimul
    expect(() => ruleaza('LDLT', { A: [[0, 1], [1, 0]] })).toThrow()
    expect(produs([[1, 2], [2, 4]])).toEqual({ d: [1, 0], A: [[1, 2], [2, 4]] })
    expect(produs([[1e-20, 1e-20], [1e-20, -1]]).A).toEqual([[1e-20, 1e-20], [1e-20, -1]])
    expect(produs([[1e-20, 1], [1, 1]]).A).toEqual([[1e-20, 1], [1, 0]])
  })

  it('S_CHOL: face mai puțini flopi decât S_GPP de la n = 4 încolo, iar când n crește, aproape jumătate; cei n radicali, care nu sunt flopi, îi spun câștigurile', () => {
    spune('S_CHOL', 'Când A este simetrică și pozitiv definită, iar n ≥ 4: S_CHOL face mai puțini flopi decât S_GPP, iar când n este mare, de aproape două ori mai puțini.', 'When A is symmetric and positive definite, and n ≥ 4: S_CHOL takes fewer flops than S_GPP, and only a little more than half as many when n is large.')
    const radical = algoritm('CHOL')!.sursa.split('\n').findIndex((l) => l.includes('√')) + 1
    pentruToate((n, rnd, unde) => {
      const [A, b] = [pozitivDefinita(n, rnd), vector(n, rnd)]
      const [schol, sgpp] = [flopi('S_CHOL', { A, b }), flopi('S_GPP', { A, b })]
      expect(schol < sgpp, unde).toBe(n >= 4)
      expect(ruleaza('CHOL', { A }).pasi.filter((p) => p.linie === radical), unde).toHaveLength(n)
      // numarati si radicalii, la n = 4 este egalitate
      if (n === 4) expect([schol, schol + n]).toEqual([58, sgpp])
    })
    const marimi: Marimi = { forme: { A: [2000, 2000] }, scalari: {}, iteratii: 0 }
    const raport = algoritm('S_CHOL')!.fisa!.estimare(marimi) / algoritm('S_GPP')!.fisa!.estimare(marimi)
    expect([raport > 0.5, raport < 0.51]).toEqual([true, true])
    for (const { cu, castig } of algoritm('S_CHOL')!.fisa!.legaturi) expect([castig!.ro, castig!.en], cu).toEqual([expect.stringContaining('n radicali'), expect.stringContaining('n square roots')])
    expect(ruleaza('S_CHOL', { A: [[1, 2], [2, 1]], b: [3, 3] }).final).toBe('stop')
  })

  it('CAINVB: un singur sistem dă cᵀA⁻¹b cu ≈ 2n³/3 flopi, iar inversa cere ≈ 2n³; când se cer toate elementele, câte un sistem pentru fiecare coloană cere mai mult decât inversa', () => {
    spune('CAINVB', 'Când din A⁻¹ ai nevoie doar de numărul cᵀA⁻¹b: sistemul cere ≈ 2n³/3 flopi, iar inversa, ≈ 2n³. Dacă se cer toate elementele lui A⁻¹, se calculează inversa.', 'When all you need from A⁻¹ is the number cᵀA⁻¹b: the system takes ≈ 2n³/3 flops, and the inverse ≈ 2n³. If all the entries of A⁻¹ are asked for, the inverse is computed.')
    // Inversa, cu o singura factorizare: coloana j a lui L⁻¹ are j − 1 zerouri in fata, deci se rezolva doar sistemul ramas.
    const inversa = (A: M) => {
      const n = A.length
      const gpp = ruleaza('GPP', { A })
      const F = matrice(gpp, 'A')
      let cost = gpp.flopi
      const coloane = A.map((_, j) => {
        const y = ruleaza('LTRIS', { L: inferioara(F, true).slice(j).map((l) => l.slice(j)), b: unitate(n - j)[0] })
        const x = ruleaza('UTRIS', { U: superioara(F, false), b: [...Array(j).fill(0), ...vec(y, 'x')] })
        cost += y.flopi + x.flopi
        return vec(x, 'x')
      })
      return { cost, X: transpusa(coloane) }
    }
    pentruToate((n, rnd, unde) => {
      // dominanta pe coloane: GPP nu face nicio interschimbare
      const A = transpusa(dominanta(n, rnd))
      const [b, c] = [vector(n, rnd), vector(n, rnd)]
      const { cost, X } = inversa(A)
      expect(abatere(ori(A, X), unitate(n)), unde).toBeLessThan(1e-12)
      const rez = ruleaza('CAINVB', { A, b, c })
      expect(Math.abs(rez.scalari.α - c.reduce((s, x, i) => s + x * peVector(X, b)[i], 0)), unde).toBeLessThan(1e-12)
      // chiar 2n³, cu impartirile la diagonala de 1 a lui L numarate si ele
      expect([cost, rez.flopi < cost, n * flopi('S_GPP', { A, b }) > cost], unde).toEqual([2 * n ** 3, true, true])
    })
    const A = transpusa(dominanta(40, generator(40)))
    expect(flopi('CAINVB', { A, b: A[0], c: A[1] }) / 40 ** 3).toBeCloseTo(2 / 3, 1)
  })

  it('INV_GPP: pentru A⁻¹b și pentru cᵀA⁻¹b ajunge un singur sistem, de aproximativ trei ori mai ieftin când n este mare, nu și la n = 3; când se cer toate elementele, câte un sistem pentru fiecare coloană cere mai mult decât inversa', () => {
    spune('INV_GPP', 'Când se cer chiar elementele inversei. Pentru x = A⁻¹b sau pentru numărul cᵀA⁻¹b ajunge un singur sistem cu A, de aproximativ trei ori mai ieftin când n este mare.', 'When the entries of the inverse themselves are needed. For x = A⁻¹b or for the number cᵀA⁻¹b a single system with A is enough, about three times cheaper when n is large.')
    pentruToate((n, rnd, unde) => {
      const A = dominanta(n, rnd)
      const [b, c] = [vector(n, rnd), vector(n, rnd)]
      const inversa = ruleaza('INV_GPP', { A })
      const x = peVector(matrice(inversa, 'A'), b)
      expect(abatereV(vec(ruleaza('S_GPP', { A, b }), 'x'), x), unde).toBeLessThan(1e-12)
      expect(Math.abs(ruleaza('CAINVB', { A, b, c }).scalari.α - c.reduce((s, v, i) => s + v * x[i], 0)), unde).toBeLessThan(1e-12)
      expect(n * flopi('S_GPP', { A, b }), unde).toBeGreaterThan(inversa.flopi)
    })
    const raport = (n: number) => {
      const [inversa, sistem] = ['INV_GPP', 'S_GPP'].map((id) => algoritm(id)!.estimare({ forme: { A: [n, n] }, scalari: {}, iteratii: 0 }))
      return inversa / sistem
    }
    expect(raport(500)).toBeCloseTo(3, 1)
    expect(raport(3)).toBeLessThan(1.5)
  })

  it('CHOL_TRID: de păstrat sunt 2n − 1 numere, cât are L, față de cele 3n − 2 pe care le lasă Gb', () => {
    spune('CHOL_TRID', 'Când T este tridiagonală, simetrică și pozitiv definită, iar memoria contează: de păstrat sunt 2n − 1 numere, față de 3n − 2 la Gb.', 'When T is tridiagonal, symmetric and positive definite, and memory matters: there are 2n − 1 numbers to store, against 3n − 2 with Gb.')
    for (const n of [2, 5, 12]) {
      const T = tridiagonala(n)
      expect(nenule(inferioara(matrice(ruleaza('CHOL_TRID', { T }), 'T'), false))).toBe(2 * n - 1)
      // si T, simetrica, se pastreaza cu diagonala si cu cea de sub ea
      expect(nenule(inferioara(T, false))).toBe(2 * n - 1)
      expect(nenule(matrice(ruleaza('Gb', { A: T, r: 1, q: 1 }), 'A'))).toBe(3 * n - 2)
    }
  })

  it('JACOBI: pe o matrice strict diagonal dominantă pe linii converge din orice pornire; o trecere citește doar x vechi, deci componentele se pot calcula în orice ordine, și dă același rezultat fără zerouri; la GS, ordinea contează', () => {
    spune('JACOBI', 'Când A este mare și strict diagonal dominantă pe linii, cu multe zerouri, peste care o trecere poate sări: în calcul exact converge din orice pornire, iar componentele noi se pot calcula deodată.', 'When A is large and strictly row diagonally dominant, with many zeros, which a sweep can skip: in exact arithmetic it converges from any start, and the new components of x can all be computed at once.')
    const invers = <T>(x: T[]): T[] => [...x].reverse()
    const trecere = (id: string, A: M, b: number[], x: number[]) => vec(ruleaza(id, { A, b, x, tol: 0, maxiter: 1 }), 'x')
    let altfel = 0
    pentruToate((n, rnd, unde) => {
      const A = dominanta(n, rnd)
      const [b, x] = [vector(n, rnd), vector(n, rnd)]
      for (const marime of [1, 1e6]) expect(ruleaza('JACOBI', { A, b, x: x.map((v) => marime * v), tol: 1e-9, maxiter: 5000 }).final, unde).toBe('gata')
      // ecuatiile si necunoscutele luate de la ultima la prima
      const deLaCoada = (id: string) => invers(trecere(id, invers(A.map(invers)), invers(b), invers(x)))
      expect(abatereV(deLaCoada('JACOBI'), trecere('JACOBI', A, b, x)), unde).toBeLessThan(1e-12)
      if (abatereV(deLaCoada('GS'), trecere('GS', A, b, x)) > 1e-6) altfel++
    })
    expect(altfel).toBe(200)
    const [b, x] = [vector(16, generator(1)), vector(16, generator(2))]
    expect(nenule(GRILA)).toBe(64)
    const fara0 = GRILA.map((l, i) => (b[i] - l.reduce((s, a, j) => (j === i || a === 0 ? s : s + a * x[j]), 0)) / l[i])
    expect(abatereV(trecere('JACOBI', GRILA, b, x), fara0)).toBeLessThan(1e-14)
  })

  it('GS: pe o matrice simetrică și pozitiv definită converge din orice pornire, iar Jacobi poate să diveargă; o trecere dă același rezultat fără zerouri', () => {
    spune('GS', 'Când A este mare, simetrică și pozitiv definită, cu multe zerouri, peste care o trecere poate sări: în calcul exact converge din orice pornire, pe când Jacobi poate să diveargă.', 'When A is large, symmetric and positive definite, with many zeros, which a sweep can skip: in exact arithmetic it converges from any start, while Jacobi can diverge.')
    pentruToate((n, rnd, unde) => {
      const x = vector(n, rnd).map((v) => 1000 * v)
      expect(ruleaza('GS', { A: pozitivDefinita(n, rnd), b: vector(n, rnd), x, tol: 1e-9, maxiter: 5000 }).final, unde).toBe('gata')
    })
    const sistem = { A: SPD_NEDOMINANTA, b: [1, 1, 1], tol: 1e-6, maxiter: 300 }
    const rnd = generator(7)
    for (let k = 0; k < 20; k++) expect(ruleaza('GS', { ...sistem, x: vector(3, rnd) }).final).toBe('gata')
    const jacobi = ruleaza('JACOBI', { ...sistem, x: [0, 0, 0] })
    expect(jacobi.final).toBe('stop')
    expect(maxim([vec(jacobi, 'x')])).toBeGreaterThan(1e6)
    // pe grila, cu doar cele 64 de elemente nenule
    const [b, x] = [vector(16, generator(1)), vector(16, generator(2))]
    const y = [...x]
    GRILA.forEach((l, i) => (y[i] = (b[i] - l.reduce((s, a, j) => (j === i || a === 0 ? s : s + a * y[j]), 0)) / l[i]))
    expect(abatereV(vec(ruleaza('GS', { A: GRILA, b, x, tol: 0, maxiter: 1 }), 'x'), y)).toBeLessThan(1e-14)
  })

  it('KACZMARZ: pe un sistem dreptunghiular cu soluție converge din orice pornire, iar un pas citește doar linia i; GS nu merge pe el', () => {
    spune('KACZMARZ', 'Când A este dreptunghiulară, fără linii nule, iar Ax = b are soluție: în calcul exact converge din orice pornire, citind la un pas o singură linie a lui A.', 'When A is rectangular, with no zero rows, and Ax = b has a solution: in exact arithmetic it converges from any start, reading a single row of A at a step.')
    const rnd = generator(11)
    for (const [m, n] of [[2, 3], [3, 2], [2, 5], [5, 2], [6, 2], [3, 6]])
      for (let k = 0; k < 10; k++) {
        const A = aleatoare(m, n, rnd)
        const rez = ruleaza('KACZMARZ', { A, b: peVector(A, vector(n, rnd)), x: vector(n, rnd).map((v) => 10 * v), tol: 1e-6, maxiter: 20000 })
        expect(rez.final, `${m} x ${n}, runda ${k}`).toBe('gata')
      }
    const pas = algoritm('KACZMARZ')!.sursa.split('\n').filter((l) => l.startsWith('        '))
    expect(pas).toHaveLength(2)
    expect(pas.flatMap((l) => l.match(/A(?:\([^)]*\))?/g) ?? [])).toEqual(['A(i, :)', 'A(i, :)', 'A(i, :)'])
    const lat = { A: [[1, 1, 0], [0, 1, 1]], b: [2, 2], x: [0, 0, 0], tol: 1e-6, maxiter: 100 }
    expect(ruleaza('KACZMARZ', lat).final).toBe('gata')
    expect(() => ruleaza('GS', lat)).toThrow()
    // fara solutie nu converge
    expect(ruleaza('KACZMARZ', { ...lat, A: [[1, 1], [1, 1], [1, 2]], b: [1, 3, 2], x: [0, 0] }).final).toBe('stop')
  })

  it('RFG, ROTG: un reflector anulează tot ce este sub poziția k și poate schimba toate liniile de acolo; o rotație anulează un singur element și schimbă doar două linii', () => {
    spune('RFG', 'Când sunt de anulat toate componentele unui vector de sub o poziție dată: un singur reflector le face 0 pe toate, pe când ROTG anulează câte una.', 'When all the components of a vector below a given position are to be annihilated: a single reflector makes them all 0, while ROTG annihilates one at a time.')
    spune('ROTG', 'Când este de anulat un singur element al unei coloane, nu toate de sub o poziție: aplicată la stânga, rotația schimbă doar două linii, pe când reflectorul dat de RFG poate schimba și altele.', 'When a single entry of a column is to be annihilated, not all those below a position: applied from the left, the rotation changes only two rows, while the reflector given by RFG can change others too.')
    const reflectorul = (x: number[], k: number) => {
      const rez = ruleaza('RFG', { x, k })
      const u = vec(rez, 'x').map((v, i) => (i < k - 1 ? 0 : i === k - 1 ? rez.scalari.β : v))
      return linii(reflector(vectorDin(u), rez.scalari.β))
    }
    // rotatia care anuleaza componenta j a lui x cu ajutorul componentei i, ca matrice de ordinul lui x
    const rotatia = (x: number[], i: number, j: number) => {
      const { c, s } = ruleaza('ROTG', { x: [x[i], x[j]] }).scalari
      return unitate(x.length).map((l, p) => l.map((e, q) => (p === i ? (q === i ? c : q === j ? s : 0) : p === j ? (q === i ? -s : q === j ? c : 0) : e)))
    }
    expect(abatereV(peVector(reflectorul([3, 4, 12], 1), [3, 4, 12]), [-13, 0, 0])).toBeLessThan(1e-14)
    expect(abatereV(peVector(rotatia([3, 4, 12], 0, 1), [3, 4, 12]), [5, 0, 12])).toBeLessThan(1e-14)
    pentruToate((n, rnd, unde) => {
      const x = vector(n, rnd)
      for (let k = 1; k < n; k++) expect(maxim([peVector(reflectorul(x, k), x).slice(k)]), unde).toBeLessThan(1e-12)
      // o coloana plina: cate o rotatie pentru fiecare zero
      let y = x
      for (let j = 1; j < n; j++) {
        y = peVector(rotatia(y, 0, j), y)
        expect(y.slice(1).filter((v) => Math.abs(v) < 1e-12), unde).toHaveLength(j)
      }
      // (n, n-1) al unei matrice Hessenberg: liniile dinainte, cu zerourile lor, nu se schimba, iar elementul devine 0
      const H = aleatoare(n, n, rnd).map((l, i) => l.map((v, j) => (i - j > 1 ? 0 : v)))
      const dupa = ori(rotatia(coloana(H, n - 2), n - 2, n - 1), H)
      expect(dupa.slice(0, n - 2), unde).toEqual(H.slice(0, n - 2))
      expect(Math.abs(dupa[n - 1][n - 2]), unde).toBeLessThan(1e-12)
      // elementul (n, 1) al unei matrice pline: rotatia schimba liniile 1 si n, reflectorul pe toate
      const A = aleatoare(n, n, rnd)
      const schimbate = (P: M) => ori(P, A).flatMap((l, i) => (abatereV(l, A[i]) > 1e-9 ? [i + 1] : []))
      expect([schimbate(rotatia(coloana(A, 0), 0, n - 1)), schimbate(reflectorul(coloana(A, 0), 1))], unde).toEqual([[1, n], A.map((_, i) => i + 1)])
    })
    // cand celelalte elemente de sub pozitie sunt deja 0, si reflectorul schimba doar doua linii
    const U = reflectorul([3, 0, 0, 4], 1)
    expect([0, 3].map((i) => U[i][i] === 1)).toEqual([false, false])
    expect(U.slice(1, 3)).toEqual(unitate(4).slice(1, 3))
  })

  it('QR: reflectorii aplicați lui A și b păstrează norma reziduului, deci x rămâne același; matricele eliminării schimbă norma și pe x; cu coloane dependente, x nu este unul singur', () => {
    spune('QR', 'Când se cere x cu ‖b − Ax‖ minimă, cu m > n și coloane liniar independente: reflectorii aplicați lui A și b păstrează norma, deci x rămâne același; matricele eliminării, în general, nu o păstrează.', 'When the x with ‖b − Ax‖ minimal is asked for, with m > n and linearly independent columns: reflectors applied to A and b keep the norm, so x stays the same; elimination in general does not keep it.')
    const minim = (A: M, b: number[]) => rezolva(matriceDin(ori(transpusa(A), A)), vectorDin(peVector(transpusa(A), b)))!.d
    const rest = (A: M, b: number[], x: number[]) => norma(peVector(A, x).map((v, i) => b[i] - v))
    pentruToate((n, rnd, unde) => {
      const m = n + 2
      const [A, b, x] = [aleatoare(m, n, rnd), vector(m, rnd), vector(n, rnd)]
      const rez = ruleaza('QR', { A })
      const [F, beta] = [matrice(rez, 'A'), vec(rez, 'β')]
      const d = beta.reduce((v, bk, k) => peVector(linii(reflector(vectorDin(Array.from({ length: m }, (_, i) => (i < k ? 0 : i === k ? bk : F[i][k]))), bk)), v), b)
      const R = superioara(F, false)
      expect(Math.abs(rest(R, d, x) - rest(A, b, x)), unde).toBeLessThan(1e-12)
    })
    // R si d = Uᵀb dau acelasi x ca A si b
    const [A, b] = [[[3, 1], [4, 2], [0, 5]], [1, 2, 3]]
    const sqr = ruleaza('SQR', { A, b })
    expect(abatereV(vec(sqr, 'x'), minim(A, b))).toBeLessThan(1e-12)
    // A = (1, 1), b = (1, 0): x = 1/2; un pas de eliminare duce la (1, 0) si (1, -1), unde x este 1
    expect([minim([[1], [1]], [1, 0]), minim([[1], [0]], [1, -1])]).toEqual([[0.5], [1]])
    expect([rest([[1], [1]], [1, 0], [0]), rest([[1], [0]], [1, -1], [0])]).toEqual([1, Math.SQRT2])
    // cu coloanele egale, x = (2, 0) si x = (0, 2) dau aceeasi norma, cea minima, iar SQR se opreste
    const egale = [[1, 1], [1, 1], [1, 1]]
    expect([[2, 0], [0, 2]].map((x) => peVector(transpusa(egale), peVector(egale, x).map((v, i) => b[i] - v)))).toEqual([[0, 0], [0, 0]])
    expect(() => ruleaza('SQR', { A: egale, b })).toThrow()
  })

  it('MP: cu celelalte valori proprii de zece ori mai mici și cea dominantă fără repetare ajung puține iterații din orice pornire la întâmplare; cu una apropiată sau cu cea dominantă repetată, multe; produsul Ay nu are nevoie de zerouri', () => {
    spune('MP', 'Când se cere un vector propriu al valorii dominante, care nu se repetă, iar celelalte au modulul mult mai mic: în general converge repede din aproape orice pornire, iar Ay poate sări peste zerouri.', 'When an eigenvector of the dominant eigenvalue is sought, this value does not repeat and the others are far smaller in modulus: it usually converges fast from almost any start, and Ay can skip zeros.')
    let [repede, incet] = [0, 1000]
    pentruToate((n, rnd, unde) => {
      const samanta = Math.floor(rnd() * 1e6)
      const y = vector(n, rnd)
      const cu = (l2: number) => {
        const A = cuSpectru([10, ...Array.from({ length: n - 1 }, (_, k) => (k % 2 ? -l2 : l2))], generator(samanta))
        const rez = ruleaza('MP', { A, y, tol: 1e-12, maxiter: 2000 })
        const v = vec(rez, 'y')
        expect([rez.final, norma(peVector(A, v).map((z, i) => z - 10 * v[i])) < 1e-3], unde).toEqual(['gata', true])
        return rez.scalari.i
      }
      repede = Math.max(repede, cu(1))
      incet = Math.min(incet, cu(9.5))
    })
    expect(repede).toBeLessThanOrEqual(12)
    expect(incet).toBeGreaterThan(50)
    // si pe o matrice care nu este simetrica, cu un bloc Jordan al valorii 1, de ordinul n - 1, in locul celorlalte valori
    pentruToate((n, rnd, unde) => {
      if (n > 6) return
      const { T, invers } = cuVectoriProprii(Array(n).fill(1), rnd)
      const J = unitate(n).map((l, i) => l.map((v, j) => (i === 0 ? 10 * v : j === i + 1 ? 1 : v)))
      const A = ori(ori(T, J), invers)
      const rez = ruleaza('MP', { A, y: vector(n, rnd), tol: 1e-12, maxiter: 200 })
      expect([rez.final, norma(peVector(A, vec(rez, 'y')).map((z, i) => z - 10 * vec(rez, 'y')[i])) < 1e-3 * norma(A.flat())], unde).toEqual(['gata', true])
      expect(rez.scalari.i, unde).toBeLessThanOrEqual(20)
    })
    // 10 se repeta si are un singur vector propriu, e_1: la oprire, y este inca departe de el
    const repetata = ruleaza('MP', { A: [[10, 1, 0], [0, 10, 0], [0, 0, 1]], y: [1, 1, 1], tol: 1e-6, maxiter: 200 })
    expect([repetata.final, repetata.scalari.i > 50, Math.abs(vec(repetata, 'y')[1]) > 0.1]).toEqual(['gata', true, true])
    const y = vector(16, generator(3))
    expect(abatereV(peNenule(GRILA, y), peVector(GRILA, y))).toBe(0)
    // "aproape": pornita chiar dintr-un vector al altei valori, ramane acolo
    expect(vec(ruleaza('MP', { A: [[10, 0], [0, 1]], y: [0, 1], tol: 1e-6, maxiter: 50 }), 'y')).toEqual([0, 1])
  })

  it('MPI: aproape de un vector propriu, al oricărei valori, eroarea scade cu pătratul ei și puține iterații ajung la el, pe când MP ajunge la cel dominant; la o valoare fără destui vectori proprii scade doar liniar', () => {
    spune('MPI', 'Când y este deja aproape de un vector propriu, al oricărei valori proprii: în general ajung puține iterații până la el, pe când metoda puterii se îndreaptă spre unul al valorii dominante.', 'When y is already near an eigenvector, of any eigenvalue: in general few iterations are enough to reach it, while the power method heads for one of the dominant eigenvalue.')
    // distanta de la y, de norma 1, la dreapta vectorului v
    const departare = (y: number[], v: number[]) => {
      const e = v.map((x) => x / norma(v))
      const proiectie = y.reduce((s, x, i) => s + x * e[i], 0)
      return norma(y.map((x, i) => x - proiectie * e[i]))
    }
    // dupa o singura iteratie pornita din v + δ w
    const dupaUna = (A: M, v: number[], w: number[], delta: number) => departare(vec(ruleaza('MPI', { A, y: v.map((x, i) => x + delta * w[i]), tol: 0, maxiter: 0 }), 'y'), v)
    const raport = (A: M, v: number[], w: number[]) => dupaUna(A, v, w, 1e-3) / dupaUna(A, v, w, 1e-4)
    pentruToate((n, rnd, unde) => {
      if (n > 6) return
      const { A, T } = cuVectoriProprii(Array.from({ length: n }, (_, i) => 10 * (i + 1)), rnd)
      const v = coloana(T, Math.floor(rnd() * n))
      const w = vector(n, rnd)
      // de zece ori mai aproape la pornire: eroarea de o suta de ori mai mica dupa o iteratie, sau mai mult
      expect(raport(A, v, w), unde).toBeGreaterThan(60)
      const y = v.map((x, i) => x + 1e-3 * w[i])
      const rez = ruleaza('MPI', { A, y, tol: 1e-10, maxiter: 50 })
      // la un μ egal cu valoarea proprie sistemul este singular, iar y este deja bun
      expect(rez.scalari.i, unde).toBeLessThanOrEqual(4)
      expect(departare(vec(rez, 'y'), v), unde).toBeLessThan(1e-7)
      // cu tol mai mare, MP se poate opri chiar langa v, unde doi vectori consecutivi aproape coincid
      expect(departare(vec(ruleaza('MP', { A, y, tol: 0, maxiter: 300 }), 'y'), coloana(T, n - 1)), unde).toBeLessThan(1e-3)
    })
    // [2 1; 0 2]: eroarea scade cam la jumatate, oricat de aproape este pornirea
    expect(raport([[2, 1], [0, 2]], [1, 0], [0, 1])).toBeCloseTo(10, 0)
    // departe de orice vector propriu poate ajunge la altul decat cel dominant, pe care il gaseste MP
    const departe = { A: [[2, 1], [1, 3]], y: [1, 0], tol: 1e-10, maxiter: 100 }
    const lambda = (id: string) => {
      const y = vec(ruleaza(id, departe), 'y')
      return y.reduce((s, x, i) => s + x * peVector(departe.A, y)[i], 0)
    }
    expect([lambda('MP'), lambda('MPI')]).toEqual([expect.closeTo((5 + Math.sqrt(5)) / 2, 6), expect.closeTo((5 - Math.sqrt(5)) / 2, 6)])
  })
})

import { SPD_NEDOMINANTA } from '../../contraexemple'
import { iterativ } from '../../motor/verificare'
import { fataDeSolve, MAXITER } from '../comun'
import * as gen from '../generatoare'
import type { Algoritm } from '../tipuri'
import { GPP_DIRECT, PORNIRE, REZIDUU_PORNIRE, TEST_OPRIRE, TOLERANTA } from './_comun'

const alg: Algoritm = {
  id: 'JACOBI',
  capitol: 'sisteme',
  grup: 'iterative',
  ordine: 10,
  fel: 'iterativ',
  notiuni: ['metode_iterative', 'jacobi', 'criteriu_oprire', 'conditionare', 'norma'],
  titlu: { ro: 'Jacobi', en: 'Jacobi' },
  nume: { ro: 'Jacobi', en: 'Jacobi' },
  descriere: {
    ro: 'Rezolvă Ax = b prin aproximări succesive. La fiecare trecere, ecuația i se rezolvă pentru x_i, cu celelalte necunoscute luate din trecerea precedentă. Valorile noi se strâng în y și îl înlocuiesc pe x abia la sfârșitul trecerii. Trecerile se repetă până când reziduul relativ ‖Ax − b‖ / ‖b‖ scade sub tol.',
    en: 'Solves Ax = b by successive approximations. In each sweep, equation i is solved for x_i, with the other unknowns taken from the previous sweep. The new values are collected in y and replace x only at the end of the sweep. The sweeps are repeated until the relative residual ‖Ax − b‖ / ‖b‖ drops below tol.',
  },
  origine: 'slide',
  curs: {
    ro: 'Curs III, slide-urile "Metoda Jacobi" și "Metoda Jacobi - exemplu". Primul dă formula iterației și condițiile de convergență, al doilea spune că se continuă până când norma ‖Ax − b‖ este mică; bucla, raportarea la ‖b‖ și numărul maxim de iterații sunt scrise aici, după modelul algoritmului MP. Exemplul este cel de pe al doilea slide și dă aceleași valori.',
    en: 'Course III, slides "Metoda Jacobi" and "Metoda Jacobi - exemplu". The first gives the iteration formula and the convergence conditions, the second says it continues until the norm ‖Ax − b‖ is small; the loop, the scaling by ‖b‖ and the maximum number of iterations are written here, after the model of algorithm MP. The example is the one on the second slide and gives the same values.',
  },
  cost: { ro: '≈ 2n² flopi pe iterație, plus ≈ 2n² pentru reziduu', en: '≈ 2n² flops per iteration, plus ≈ 2n² for the residual' },
  // reziduul se calculeaza o data la pornire si o data dupa fiecare iteratie
  estimare: (x) => (4 * x.iteratii + 2) * x.forme.A[0] ** 2,
  forma: 'D\\, x^{(k+1)} = N x^{(k)} + b, \\qquad A = D - N, \\quad D = \\operatorname{diag}(a_{11}, \\dots, a_{nn})',
  etape: [
    { linii: [2, 2], tex: 'r = A x - b, \\qquad e = \\|r\\| / \\|b\\|', text: REZIDUU_PORNIRE },
    {
      linii: [5, 6],
      tex: 'y_i = \\Bigl(b_i - \\sum_{j \\ne i} a_{ij}\\, x_j\\Bigr) / a_{ii}',
      text: { ro: 'ecuația i rezolvată pentru x_i, cu celelalte necunoscute din trecerea precedentă', en: 'equation i solved for x_i, with the other unknowns from the previous sweep' },
    },
    {
      linii: [7, 7],
      tex: 'x \\leftarrow y',
      text: { ro: 'noua aproximare o înlocuiește pe cea veche abia după ce toate componentele au fost calculate', en: 'the new approximation replaces the old one only after all components have been computed' },
    },
    { linii: [8, 8], tex: 'r = A x - b, \\qquad e = \\|r\\| / \\|b\\|', text: TEST_OPRIRE },
  ],
  practic: {
    ro: 'Are nevoie de toate elementele diagonale nenule. Cursul dă două condiții de convergență: raza spectrală a matricei D⁻¹N să fie sub 1, sau A să fie strict diagonal dominantă (pe fiecare linie, |a_ii| mai mare decât suma modulelor celorlalte elemente); butonul "aleator" generează astfel de matrice. Reziduul nu scade neapărat la fiecare trecere: pe exemplul din curs, D⁻¹N = [0 −1/2; −5/7 0] are valorile proprii ±√(5/14) ≈ ±0.6, deci eroarea se înmulțește cu 5/14 abia din două în două treceri, iar graficul convergenței urcă și coboară. Cursul recomandă metodele directe pentru n < 500 și pe cele iterative pentru sisteme foarte mari. Un reziduu mic spune că Ax este aproape de b; cât de aproape este x de soluție depinde și de condiționarea lui A.',
    en: 'It needs all diagonal entries to be nonzero. The course gives two convergence conditions: the spectral radius of the matrix D⁻¹N is below 1, or A is strictly diagonally dominant (in every row, |a_ii| exceeds the sum of the absolute values of the other entries); the "random" button generates such matrices. The residual does not necessarily shrink at every sweep: on the course example, D⁻¹N = [0 −1/2; −5/7 0] has the eigenvalues ±√(5/14) ≈ ±0.6, so the error is multiplied by 5/14 only every two sweeps, and the convergence chart goes up and down. The course recommends direct methods for n < 500 and iterative ones for very large systems. A small residual says that Ax is close to b; how close x is to the solution also depends on the conditioning of A.',
  },
  iesiri: ['x', 'k'],
  numpy: fataDeSolve('A', '{x}'),
  direct: GPP_DIRECT,
  ecuatie: { A: 'A', x: 'x', b: 'b', linie: 'i' },
  sursa: `fie y[n]
r ← A x - b; e ← ‖r‖ / ‖b‖; k ← 0
cât timp e > tol    % bucla nu este pe slide
    dacă k ≥ maxiter atunci stop 'nu a convers în maxiter iterații'
    pentru i = 1 : n
        y_i ← (b_i - Σ_{j=1}^{i-1} a_ij x_j - Σ_{j=i+1}^{n} a_ij x_j) / a_ii
    x ← y
    r ← A x - b; e ← ‖r‖ / ‖b‖; k ← k + 1`,
  intrari: [
    { nume: 'A', tip: 'matrice', exemplu: [[2, 1], [5, 7]], descriere: { ro: 'n × n, cu diagonala nenulă', en: 'n × n, with a nonzero diagonal' }, natura: 'diagonalaNenula', aleator: 'dominanta', garantie: 'dominanta' },
    { nume: 'b', tip: 'vector', exemplu: [11, 13], descriere: { ro: 'lungime n, nenul', en: 'length n, nonzero' }, natura: 'nenul', dimensiune: ['A', 'linii'] },
    { nume: 'x', tip: 'vector', exemplu: [1, 1], descriere: PORNIRE, dimensiune: ['A', 'coloane'] },
    { nume: 'tol', tip: 'scalar', exemplu: 1e-3, descriere: TOLERANTA, natura: 'toleranta' },
    { nume: 'maxiter', tip: 'scalar', exemplu: 100, descriere: MAXITER, natura: 'iteratii' },
  ],
  vederi: 'jacobi',
  geometrie: 'jacobi',
  perechi: ['GS', 'KACZMARZ', 'S_GPP'],
  contraexemple: [
    {
      titlu: { ro: 'ρ(D⁻¹N) > 1: diverge', en: 'ρ(D⁻¹N) > 1: diverges' },
      explicatie: {
        ro: 'A nu este diagonal dominantă, iar ρ(D⁻¹N) = √6 ≈ 2.45 > 1: niciuna dintre condițiile de pe slide-ul "Metoda Jacobi" nu e îndeplinită, aproximările se depărtează de soluție și bucla se oprește la maxiter.',
        en: 'A is not diagonally dominant and ρ(D⁻¹N) = √6 ≈ 2.45 > 1: neither condition on the slide "Metoda Jacobi" holds, the approximations move away from the solution and the loop stops at maxiter.',
      },
      valori: { A: [[1, 2], [3, 1]], b: [3, 4], x: [0, 0], tol: 1e-6, maxiter: 30 },
      final: 'stop',
    },
    {
      titlu: { ro: 'nu e dominantă, dar converge', en: 'not dominant, but converges' },
      explicatie: {
        ro: 'A nu este diagonal dominantă, dar ρ(D⁻¹N) = √0.1 ≈ 0.32 < 1, cealaltă condiție de pe slide, deci metoda converge. Prima aproximare iese departe de soluție și revine: depărtarea de la un pas nu arată singură divergența.',
        en: 'A is not diagonally dominant, but ρ(D⁻¹N) = √0.1 ≈ 0.32 < 1, the other condition on the slide, so the method converges. The first approximation lands far from the solution and comes back: moving away at one step does not by itself show divergence.',
      },
      valori: { A: [[1, 10], [0.01, 1]], b: [11, 1.01], x: [0, 0], tol: 1e-6, maxiter: 100 },
      final: 'gata',
    },
    {
      titlu: { ro: 'pozitiv definită: Jacobi diverge', en: 'positive definite: Jacobi diverges' },
      explicatie: {
        ro: 'A este simetrică și pozitiv definită, dar pentru Jacobi slide-ul nu dă condiția aceasta: ρ(D⁻¹N) = 1.8 > 1 și metoda diverge. Gauss-Seidel pe aceeași matrice converge (slide-ul "Metoda Gauss-Seidel").',
        en: 'A is symmetric positive definite, but for Jacobi the slide does not give this condition: ρ(D⁻¹N) = 1.8 > 1 and the method diverges. Gauss-Seidel on the same matrix converges (slide "Metoda Gauss-Seidel").',
      },
      valori: { A: SPD_NEDOMINANTA, b: [1, 1, 1], x: [0, 0, 0], tol: 1e-6, maxiter: 40 },
      final: 'stop',
    },
  ],
  verifica: (d) => iterativ(d),
  teste: {
    cost: { intrari: (n, r) => ({ A: gen.dominanta(n, r), b: gen.vector(n, r), x: Array<number>(n).fill(0), tol: 1e-8, maxiter: 500 }), ordin: 2 },
  },
}

export default alg

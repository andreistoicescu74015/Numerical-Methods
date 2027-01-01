import { SPD_NEDOMINANTA } from '../../contraexemple'
import { iterativ } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { fataDeSolve, MAXITER } from '../comun'
import type { Fisa } from '../fisa'
import * as gen from '../generatoare'
import { COMUNE, desen, FATA_DE_S_GPP, iteratie, MESAJ_ITERATII, NUMAI_ATUNCI, OPRIRE_CURS, PORNIRE, REPETARE, REZIDUU_PORNIRE, TEST_OPRIRE, TOLERANTA } from './_iterative'

const METODA: Sursa = { doc: 'slide', curs: 'III', titlu: 'Metoda Jacobi' }
const EXEMPLU: Sursa = { doc: 'slide', curs: 'III', titlu: 'Metoda Jacobi - exemplu' }

const fisa: Fisa = {
  id: 'JACOBI',
  capitol: 'sisteme',
  grup: 'iterative',
  ordine: 10,
  fel: 'iterativ',
  problema: 'sistem',
  titlu: { ro: 'JACOBI, metoda Jacobi', en: 'JACOBI, the Jacobi method' },
  nume: { ro: 'Jacobi', en: 'Jacobi' },
  rezumat: { ro: 'x din Ax = b, cu x_i doar din x vechi', en: 'x from Ax = b, x_i only from the old x' },
  descriere: {
    ro: `Rezolvă Ax = b prin aproximări succesive. La fiecare iterație, adică la fiecare trecere prin toate ecuațiile, ecuația i se rezolvă pentru x_i, cu celelalte necunoscute luate din trecerea precedentă. Valorile noi se strâng în y și îl înlocuiesc pe x abia la sfârșitul trecerii. ${REPETARE.ro}`,
    en: `Solves Ax = b by successive approximations. In each iteration, that is in each sweep through all equations, equation i is solved for x_i, with the other unknowns taken from the previous sweep. The new values are collected in y and replace x only at the end of the sweep. ${REPETARE.en}`,
  },
  alegere: {
    ro: 'Când A este mare și strict diagonal dominantă pe linii, cu multe zerouri, peste care o trecere poate sări: în calcul exact converge din orice pornire, iar componentele noi se pot calcula deodată.',
    en: 'When A is large and strictly row diagonally dominant, with many zeros, which a sweep can skip: in exact arithmetic it converges from any start, and the new components of x can all be computed at once.',
  },

  surse: [
    { ...METODA, ce: 'teorie', pentru: { ro: 'Formula iterației și convergența', en: 'The iteration formula and the convergence' } },
    { ...EXEMPLU, ce: 'teorie', pentru: { ro: 'Testul de oprire', en: 'The stopping test' } },
  ],
  fataDeSursa: [
    {
      linii: [1, 4],
      text: { ro: `Linii adăugate: declarația lui y, reziduul de pornire și bucla. ${OPRIRE_CURS.ro}`, en: `Added lines: the declaration of y, the starting residual and the loop. ${OPRIRE_CURS.en}` },
    },
    {
      linii: [5, 6],
      text: {
        ro: 'Formula lui x_i se aplică pe rând pentru i = 1 : n, iar suma după j ≠ i este scrisă ca două sume, cu j < i și cu j > i. În curs este una singură.',
        en: 'The formula of x_i is applied in turn for i = 1 : n, and the sum over j ≠ i is written as two sums, with j < i and with j > i. In the course it is a single one.',
      },
    },
    {
      linii: [7, 8],
      text: {
        ro: 'Linii adăugate: aproximarea nouă, din y, trece în x, apoi se calculează reziduul ei, pentru testul de oprire. În curs, cele două aproximări sunt termeni ai unui șir, x⁽ᵏ⁾ și x⁽ᵏ⁺¹⁾.',
        en: 'Added lines: the new approximation, from y, goes into x, then its residual is computed, for the stopping test. In the course, the two approximations are terms of a sequence, x⁽ᵏ⁾ and x⁽ᵏ⁺¹⁾.',
      },
    },
    {
      text: {
        ro: 'În curs, la descompunerea A = D − N se spune doar că D este diagonala lui A. Rezultă N = D − A: elementele din afara diagonalei lui A, cu semnul schimbat, ca în D⁻¹N = [0 −1/2; −5/7 0] din exemplu.',
        en: 'In the course, for the splitting A = D − N, only D is described, as the diagonal of A. It follows that N = D − A: the entries of A off the diagonal, with the opposite sign, as in D⁻¹N = [0 −1/2; −5/7 0] of the example.',
      },
    },
    {
      greseala: {
        loc: METODA,
        scrie: {
          ro: 'În curs scrie "In metoda Jocabi se considera urmatoarea descompunere a lui A".',
          en: 'The course writes "In metoda Jocabi se considera urmatoarea descompunere a lui A" (in the Jocabi method the following splitting of A is considered).',
        },
        corect: {
          ro: 'Numele este Jacobi.',
          en: 'The name is Jacobi.',
        },
      },
    },
  ],

  sursa: `fie y[n]
r ← A x - b; e ← ‖r‖ / ‖b‖; k ← 0
cât timp e > tol
    dacă k ≥ maxiter atunci stop 'nu a convers în maxiter iterații'
    pentru i = 1 : n
        y_i ← (b_i - Σ_{j=1}^{i-1} a_ij x_j - Σ_{j=i+1}^{n} a_ij x_j) / a_ii
    x ← y
    r ← A x - b; e ← ‖r‖ / ‖b‖; k ← k + 1`,
  traduceri: MESAJ_ITERATII,
  variabile: {
    ...COMUNE,
    y: { ro: 'componentele calculate în trecerea curentă, cât timp x le mai ține pe cele dinainte', en: 'the components computed in the current sweep, while x still holds the earlier ones' },
  },

  intrari: [
    {
      nume: 'A',
      tip: 'matrice',
      descriere: { ro: 'n × n', en: 'n × n' },
      ipoteze: [
        { natura: 'diagonalaNenula', sursa: METODA },
        { natura: 'dominanta', suficienta: true, sursa: METODA },
        {
          text: {
            ro: `cu raza spectrală ρ(D⁻¹N) sub 1, unde D este diagonala lui A, iar N = D − A; ${NUMAI_ATUNCI.ro}`,
            en: `with the spectral radius ρ(D⁻¹N) below 1, where D is the diagonal of A and N = D − A; ${NUMAI_ATUNCI.en}`,
          },
          suficienta: true,
          sursa: METODA,
        },
      ],
      aleator: 'dominanta',
    },
    { nume: 'b', tip: 'vector', descriere: { ro: 'lungime n', en: 'length n' }, ipoteze: [{ natura: 'nenul' }], dimensiune: ['A', 'linii'] },
    { nume: 'x', tip: 'vector', descriere: PORNIRE, dimensiune: ['A', 'coloane'] },
    { nume: 'tol', tip: 'scalar', descriere: TOLERANTA, ipoteze: [{ natura: 'toleranta' }] },
    { nume: 'maxiter', tip: 'scalar', descriere: MAXITER, ipoteze: [{ natura: 'iteratii' }] },
  ],
  exemple: [
    {
      id: 'dominanta',
      titlu: { ro: 'strict diagonal dominantă: converge', en: 'strictly diagonally dominant: converges' },
      explicatie: {
        ro: 'A = [2 1; 5 7] este strict diagonal dominantă, deci metoda converge din orice pornire. Cu b = (11, 13) și x pornit din (1, 1), x trece prin (5, 8/7) și (69/14, −12/7), iar după 12 treceri este ≈ (7.098, −3.213), lângă soluția (64/9, −29/9) ≈ (7.111, −3.222). Reziduul relativ nu scade la fiecare trecere, ci urcă și coboară: pornește de la 0.473 și trece prin 1.17, 0.169, 0.419 și 0.0604. Aici (D⁻¹N)² = (5/14) I, deci el se înmulțește cu 5/14 la fiecare două treceri.',
        en: 'A = [2 1; 5 7] is strictly diagonally dominant, so the method converges from any start. With b = (11, 13) and x started at (1, 1), x goes through (5, 8/7) and (69/14, −12/7), and after 12 sweeps it is ≈ (7.098, −3.213), next to the solution (64/9, −29/9) ≈ (7.111, −3.222). The relative residual does not decrease at every sweep, it goes up and down: it starts at 0.473 and goes through 1.17, 0.169, 0.419 and 0.0604. Here (D⁻¹N)² = (5/14) I, so it is multiplied by 5/14 every two sweeps.',
      },
      valori: { A: [[2, 1], [5, 7]], b: [11, 13], x: [1, 1], tol: 1e-3, maxiter: 100 },
      sursa: EXEMPLU,
      final: 'gata',
    },
    {
      id: 'raza-peste-1',
      titlu: { ro: 'ρ(D⁻¹N) > 1: diverge', en: 'ρ(D⁻¹N) > 1: diverges' },
      explicatie: {
        ro: 'A nu este strict diagonal dominantă, iar D⁻¹N = [0 −2; −3 0] are raza spectrală √6 ≈ 2.45, peste 1. Distanța până la soluția (1, 1) se înmulțește cu 6 la fiecare două treceri, iar bucla se oprește la maxiter.',
        en: 'A is not strictly diagonally dominant, and D⁻¹N = [0 −2; −3 0] has the spectral radius √6 ≈ 2.45, above 1. The distance to the solution (1, 1) is multiplied by 6 every two sweeps, and the loop stops at maxiter.',
      },
      valori: { A: [[1, 2], [3, 1]], b: [3, 4], x: [0, 0], tol: 1e-6, maxiter: 30 },
      final: 'stop',
    },
    {
      id: 'nedominanta-converge',
      titlu: { ro: 'nu e dominantă, dar converge', en: 'not dominant, but converges' },
      explicatie: {
        ro: 'A nu este strict diagonal dominantă, dar D⁻¹N = [0 −10; −0.01 0] are raza spectrală √0.1 ≈ 0.32, sub 1, deci metoda converge: dominanța este suficientă, nu și necesară. Prima aproximare, (11, 1.01), este mai departe de soluția (1, 1) decât pornirea (0, 0), apoi distanța se înmulțește cu 0.1 la fiecare două treceri. Depărtarea de la un pas nu arată singură divergența.',
        en: 'A is not strictly diagonally dominant, but D⁻¹N = [0 −10; −0.01 0] has the spectral radius √0.1 ≈ 0.32, below 1, so the method converges: dominance is sufficient, not necessary. The first approximation, (11, 1.01), is farther from the solution (1, 1) than the start (0, 0), then the distance is multiplied by 0.1 every two sweeps. Moving away at one step does not by itself show divergence.',
      },
      valori: { A: [[1, 10], [0.01, 1]], b: [11, 1.01], x: [0, 0], tol: 1e-6, maxiter: 100 },
      final: 'gata',
    },
    {
      id: 'pozitiv-definita',
      titlu: { ro: 'pozitiv definită: Jacobi diverge', en: 'positive definite: Jacobi diverges' },
      explicatie: {
        ro: 'A este simetrică și pozitiv definită, cu valorile proprii 2.8, 0.1 și 0.1. Condiția aceasta ajunge pentru Gauss-Seidel, care converge pe aceeași matrice, dar nu și pentru Jacobi: ρ(D⁻¹N) = 1.8, peste 1. Componentele lui x trec dintr-o parte în alta a soluției, iar distanța până la ea se înmulțește cu 1.8 la fiecare trecere.',
        en: 'A is symmetric and positive definite, with the eigenvalues 2.8, 0.1 and 0.1. This condition is enough for Gauss-Seidel, which converges on the same matrix, but not for Jacobi: ρ(D⁻¹N) = 1.8, above 1. The components of x jump from one side of the solution to the other, and the distance to it is multiplied by 1.8 at every sweep.',
      },
      valori: { A: SPD_NEDOMINANTA, b: [1, 1, 1], x: [0, 0, 0], tol: 1e-6, maxiter: 40 },
      final: 'stop',
    },
    {
      id: 'zero-pe-diagonala',
      titlu: { ro: 'un zero pe diagonală', en: 'a zero on the diagonal' },
      explicatie: {
        ro: 'Ecuația 2 nu îl conține pe x_2, deci nu se poate rezolva pentru el: algoritmul se oprește la împărțirea la a_22 = 0. A este totuși nesingulară, cu soluția (1, 1). Cu cele două ecuații schimbate între ele, diagonala devine (1, 1), iar metoda ajunge la soluție în două treceri. Fără această schimbare D nu are inversă, deci matricea de iterație D⁻¹N nu există.',
        en: 'Equation 2 does not contain x_2, so it cannot be solved for it: the algorithm stops at the division by a_22 = 0. A is nonsingular nonetheless, with the solution (1, 1). With the two equations swapped, the diagonal becomes (1, 1) and the method reaches the solution in two sweeps. Without this swap D has no inverse, so the iteration matrix D⁻¹N does not exist.',
      },
      valori: { A: [[2, 1], [1, 0]], b: [3, 1], x: [0, 0], tol: 1e-6, maxiter: 30 },
      final: 'eroare',
    },
    {
      id: 'b-nul',
      titlu: { ro: 'termen liber nul', en: 'zero right-hand side' },
      explicatie: {
        ro: 'Testul de oprire împarte la ‖b‖ = 0, deci algoritmul se oprește înaintea primei treceri. Când b = 0 și A este nesingulară, singura soluție este x = 0 și nu este nimic de calculat.',
        en: 'The stopping test divides by ‖b‖ = 0, so the algorithm stops before the first sweep. When b = 0 and A is nonsingular, the only solution is x = 0 and there is nothing to compute.',
      },
      valori: { A: [[2, 1], [5, 7]], b: [0, 0], x: [1, 1], tol: 1e-3, maxiter: 100 },
      final: 'eroare',
    },
  ],
  iesiri: ['x', 'k'],

  cost: { ro: '≈ 2n² flopi pe iterație, plus ≈ 2n² pentru reziduu', en: '≈ 2n² flops per iteration, plus ≈ 2n² for the residual' },
  // reziduul se calculeaza o data la pornire si o data dupa fiecare iteratie
  estimare: (x) => (4 * x.iteratii + 2) * x.forme.A[0] ** 2,

  forma: 'D\\, x^{(k+1)} = N x^{(k)} + b, \\qquad A = D - N, \\quad D = \\operatorname{diag}(a_{11}, \\dots, a_{nn})',
  etape: [
    { linii: [2, 2], tex: 'r = A x - b, \\qquad e = \\|r\\| / \\|b\\|', text: REZIDUU_PORNIRE, notiuni: ['norma'] },
    {
      linii: [5, 6],
      tex: 'y_i = \\Bigl(b_i - \\sum_{j \\ne i} a_{ij}\\, x_j\\Bigr) / a_{ii}',
      text: {
        ro: 'ecuația i rezolvată pentru x_i, cu celelalte necunoscute din trecerea precedentă; în forma matriceală, N are elementele din afara diagonalei lui A, cu semnul schimbat',
        en: 'equation i solved for x_i, with the other unknowns from the previous sweep; in the matrix form, N has the entries of A off the diagonal, with the opposite sign',
      },
      notiuni: ['jacobi'],
    },
    {
      linii: [7, 7],
      tex: 'x \\leftarrow y',
      text: { ro: 'noua aproximare ia locul celei vechi abia la sfârșitul trecerii; până atunci, componentele ei stau în y', en: 'the new approximation replaces the old one only at the end of the sweep; until then, its components stay in y' },
    },
    { linii: [8, 8], tex: 'r = A x - b, \\qquad e = \\|r\\| / \\|b\\|', text: TEST_OPRIRE, notiuni: ['criteriu_oprire', 'conditionare'] },
  ],
  notiuni: ['metode_iterative', 'diagonal_dominanta', 'eroare_iteratie'],

  legaturi: [FATA_DE_S_GPP],

  vederi: iteratie('jacobi'),
  scene: desen({
    ro: 'Fiecare ecuație a_i1 x₁ + a_i2 x₂ = b_i este o dreaptă; când sistemul are o singură soluție, ea este punctul în care se taie cele două. Punctele sunt aproximările x de la pornire până la pasul curent; la Jacobi, o trecere schimbă ambele componente deodată.',
    en: 'Each equation a_i1 x₁ + a_i2 x₂ = b_i is a line; when the system has a single solution, it is the point where the two lines meet. The dots are the approximations x from the start up to the current step; in Jacobi, one sweep changes both components at once.',
  }),
  ecuatie: { A: 'A', x: 'x', b: 'b', linie: 'i' },

  numpy: fataDeSolve('A', '{x}'),
  verifica: (d) => iterativ(d),
  teste: {
    cost: { intrari: (n, r) => ({ A: gen.dominanta(n, r), b: gen.vector(n, r), x: Array<number>(n).fill(0), tol: 1e-8, maxiter: 500 }), ordin: 2 },
    // o iteratie care ajunge la capat a gasit solutia, oricum ar fi scrisa, deci linia stricata nu trebuie sa convearga
    stricat: ['(b_i - Σ_{j=1}^{i-1}', '(b_i + Σ_{j=1}^{i-1}'],
  },
}

export default fisa

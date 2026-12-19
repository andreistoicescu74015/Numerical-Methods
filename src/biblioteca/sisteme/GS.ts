import { SPD_NEDOMINANTA } from '../../contraexemple'
import { iterativ } from '../../motor/verificare'
import { fataDeSolve, MAXITER } from '../comun'
import * as gen from '../generatoare'
import type { Algoritm } from '../tipuri'
import { GPP_DIRECT, PORNIRE, REZIDUU_PORNIRE, TEST_OPRIRE, TOLERANTA } from './_comun'

const alg: Algoritm = {
  id: 'GS',
  capitol: 'sisteme',
  grup: 'iterative',
  ordine: 20,
  fel: 'iterativ',
  notiuni: ['metode_iterative', 'gauss_seidel', 'criteriu_oprire', 'conditionare', 'norma'],
  titlu: { ro: 'Gauss-Seidel', en: 'Gauss-Seidel' },
  nume: { ro: 'Gauss-Seidel', en: 'Gauss-Seidel' },
  descriere: {
    ro: 'Ca metoda Jacobi, dar fiecare componentă nouă se folosește imediat: la ecuația i, necunoscutele x_1, ..., x_(i-1) au deja valorile din trecerea curentă. De aceea x se actualizează pe loc, fără un al doilea vector.',
    en: 'Like the Jacobi method, but every new component is used at once: in equation i, the unknowns x_1, ..., x_(i-1) already hold the values of the current sweep. This is why x is updated in place, without a second vector.',
  },
  origine: 'slide',
  curs: {
    ro: 'Curs III, slide-ul "Metoda Gauss-Seidel". Slide-ul dă formula iterației; bucla și testul de oprire sunt scrise aici ca la Jacobi. Exemplul este cel din slide, unde valorile apar cu două zecimale.',
    en: 'Course III, slide "Metoda Gauss-Seidel". The slide gives the iteration formula; the loop and the stopping test are written here as for Jacobi. The example is the one on the slide, where the values appear with two decimals.',
  },
  cost: { ro: '≈ 2n² flopi pe iterație, plus ≈ 2n² pentru reziduu', en: '≈ 2n² flops per iteration, plus ≈ 2n² for the residual' },
  // reziduul se calculeaza o data la pornire si o data dupa fiecare iteratie
  estimare: (x) => (4 * x.iteratii + 2) * x.forme.A[0] ** 2,
  forma: 'L\\, x^{(k+1)} = U x^{(k)} + b, \\qquad A = L - U',
  etape: [
    { linii: [1, 1], tex: 'r = A x - b, \\qquad e = \\|r\\| / \\|b\\|', text: REZIDUU_PORNIRE },
    {
      linii: [4, 5],
      tex: 'x_i^{(k+1)} = \\Bigl(b_i - \\sum_{j=1}^{i-1} a_{ij}\\, x_j^{(k+1)} - \\sum_{j=i+1}^{n} a_{ij}\\, x_j^{(k)}\\Bigr) / a_{ii}',
      text: {
        ro: 'ecuația i rezolvată pentru x_i; în forma matriceală, L este triunghiul inferior al lui A cu tot cu diagonală, iar U este minus partea de deasupra diagonalei',
        en: 'equation i solved for x_i; in the matrix form, L is the lower triangle of A including the diagonal and U is minus the part above the diagonal',
      },
    },
    { linii: [6, 6], tex: 'r = A x - b, \\qquad e = \\|r\\| / \\|b\\|', text: TEST_OPRIRE },
  ],
  practic: {
    ro: 'Are nevoie de toate elementele diagonale nenule. Cursul dă trei condiții de convergență: raza spectrală a matricei L⁻¹U să fie sub 1, A să fie pozitiv definită, sau A să fie strict diagonal dominantă; butonul "aleator" generează matrice strict diagonal dominante. În aplicația din curs, un sistem 10 x 10 cu multe zerouri, Gauss-Seidel pornit din zero ajunge la soluție în 18 iterații, iar slide-ul notează că, datorită zerourilor din A, este mai avantajoasă decât GPP.',
    en: 'It needs all diagonal entries to be nonzero. The course gives three convergence conditions: the spectral radius of the matrix L⁻¹U is below 1, A is positive definite, or A is strictly diagonally dominant; the "random" button generates strictly diagonally dominant matrices. In the application of the course, a 10 x 10 system with many zeros, Gauss-Seidel started from zero reaches the solution in 18 iterations, and the slide notes that, owing to the zeros in A, it is more advantageous than GPP.',
  },
  iesiri: ['x', 'k'],
  numpy: fataDeSolve('A', '{x}'),
  direct: GPP_DIRECT,
  ecuatie: { A: 'A', x: 'x', b: 'b', linie: 'i' },
  sursa: `r ← A x - b; e ← ‖r‖ / ‖b‖; k ← 0
cât timp e > tol    % bucla nu este pe slide
    dacă k ≥ maxiter atunci stop 'nu a convers în maxiter iterații'
    pentru i = 1 : n
        x_i ← (b_i - Σ_{j=1}^{i-1} a_ij x_j - Σ_{j=i+1}^{n} a_ij x_j) / a_ii
    r ← A x - b; e ← ‖r‖ / ‖b‖; k ← k + 1`,
  intrari: [
    { nume: 'A', tip: 'matrice', exemplu: [[16, 3], [7, -11]], descriere: { ro: 'n × n, cu diagonala nenulă', en: 'n × n, with a nonzero diagonal' }, natura: 'diagonalaNenula', aleator: 'dominanta', garantie: 'dominantaSauSpd' },
    { nume: 'b', tip: 'vector', exemplu: [11, 13], descriere: { ro: 'lungime n, nenul', en: 'length n, nonzero' }, natura: 'nenul', dimensiune: ['A', 'linii'] },
    { nume: 'x', tip: 'vector', exemplu: [1, 1], descriere: PORNIRE, dimensiune: ['A', 'coloane'] },
    { nume: 'tol', tip: 'scalar', exemplu: 1e-6, descriere: TOLERANTA, natura: 'toleranta' },
    { nume: 'maxiter', tip: 'scalar', exemplu: 100, descriere: MAXITER, natura: 'iteratii' },
  ],
  vederi: 'gs',
  geometrie: 'gs',
  perechi: ['JACOBI', 'KACZMARZ', 'S_GPP'],
  contraexemple: [
    {
      titlu: { ro: 'ρ(L⁻¹U) > 1: diverge', en: 'ρ(L⁻¹U) > 1: diverges' },
      explicatie: {
        ro: 'A nu este diagonal dominantă și nici pozitiv definită, iar ρ(L⁻¹U) = 6 > 1: metoda diverge și bucla se oprește la maxiter.',
        en: 'A is neither diagonally dominant nor positive definite, and ρ(L⁻¹U) = 6 > 1: the method diverges and the loop stops at maxiter.',
      },
      valori: { A: [[1, 2], [3, 1]], b: [3, 4], x: [0, 0], tol: 1e-6, maxiter: 30 },
      final: 'stop',
    },
    {
      titlu: { ro: 'pozitiv definită, nu dominantă: converge', en: 'positive definite, not dominant: converges' },
      explicatie: {
        ro: 'A este simetrică și pozitiv definită, una dintre condițiile de pe slide-ul "Metoda Gauss-Seidel", deși nu e diagonal dominantă: metoda converge. Jacobi pe aceeași matrice diverge.',
        en: 'A is symmetric positive definite, one of the conditions on the slide "Metoda Gauss-Seidel", although it is not diagonally dominant: the method converges. Jacobi on the same matrix diverges.',
      },
      valori: { A: SPD_NEDOMINANTA, b: [1, 1, 1], x: [0, 0, 0], tol: 1e-6, maxiter: 500 },
      final: 'gata',
    },
  ],
  verifica: (d) => iterativ(d),
  teste: {
    cost: { intrari: (n, r) => ({ A: gen.dominanta(n, r), b: gen.vector(n, r), x: Array<number>(n).fill(0), tol: 1e-8, maxiter: 500 }), ordin: 2 },
  },
}

export default alg

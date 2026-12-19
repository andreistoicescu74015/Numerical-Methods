import { inferior, produs, transpusa } from '../../motor/numeric'
import { matrice, reziduu } from '../../motor/verificare'
import { dif } from '../comun'
import * as gen from '../generatoare'
import type { Algoritm } from '../tipuri'

const alg: Algoritm = {
  id: 'CHOL',
  capitol: 'sisteme',
  grup: 'factorizari',
  ordine: 20,
  fel: 'direct',
  notiuni: ['pozitiv_definita', 'cholesky', 'factorizare', 'transpusa'],
  titlu: { ro: 'CHOL, factorizare Cholesky', en: 'CHOL, Cholesky factorization' },
  nume: { ro: 'CHOL', en: 'CHOL' },
  descriere: {
    ro: 'Pentru o matrice simetrică și pozitiv definită, scrie A = LLᵀ cu L inferior triunghiulară. La pasul k se calculează întâi elementul diagonal l_kk, printr-un radical, apoi restul coloanei k. L se scrie peste triunghiul inferior al lui A. Dacă numărul de sub radical iese α ≤ 0, A nu este pozitiv definită și algoritmul se oprește.',
    en: 'For a symmetric positive definite matrix, writes A = LLᵀ with L lower triangular. At step k it first computes the diagonal entry l_kk, by a square root, then the rest of column k. L overwrites the lower triangle of A. If the number under the square root comes out α ≤ 0, A is not positive definite and the algorithm stops.',
  },
  origine: 'slide',
  curs: {
    ro: 'Curs III, slide-ul "Algoritm factorizare Cholesky", Algoritmul CHOL, rând cu rând; cele două linii "Tipărește" și "Stop" de pe slide sunt aici una singură, stop cu mesaj. Exemplul din slide-uri este 2 x 2; aici este unul 3 x 3 la care L iese cu numere întregi.',
    en: 'Course III, slide "Algoritm factorizare Cholesky", Algorithm CHOL, line by line; the two slide lines "Tipareste" (print) and "Stop" are a single line here, stop with the message. The example in the slides is 2 x 2; here it is a 3 x 3 one for which L comes out with integer entries.',
  },
  cost: { ro: '≈ n³/3 flopi și n radicali', en: '≈ n³/3 flops and n square roots' },
  estimare: (x) => x.forme.A[0] ** 3 / 3,
  forma: 'A = L L^T',
  etape: [
    {
      linii: [3, 5],
      tex: 'l_{kk} = \\sqrt{a_{kk} - \\sum_{j=1}^{k-1} l_{kj}^2}',
      text: { ro: 'elementul diagonal; algoritmul continuă doar dacă α > 0', en: 'the diagonal entry; the algorithm goes on only when α > 0' },
    },
    {
      linii: [6, 7],
      tex: 'l_{ik} = \\Bigl(a_{ik} - \\sum_{j=1}^{k-1} l_{ij}\\, l_{kj}\\Bigr) / l_{kk}, \\quad i = k+1 : n',
      text: { ro: 'restul coloanei k a lui L', en: 'the rest of column k of L' },
    },
  ],
  practic: {
    ro: 'Cursul notează că face de două ori mai puține operații decât eliminarea gaussiană. Nu are nevoie de pivotare: cartea cursului arată că algoritmul este numeric stabil, mai bine decât eliminarea gaussiană cu pivotare completă. Factorizarea există dacă și numai dacă A este pozitiv definită, deci algoritmul este și un test de pozitiv definire. Teorema din curs spune și că L este unic când i se cer elementele diagonale pozitive, ceea ce radicalul asigură; de aceea numpy.linalg.cholesky întoarce același L. Se citește doar triunghiul inferior al lui A. Sistemul Ax = b se rezolvă apoi cu Ly = b și Lᵀx = y.',
    en: 'The course notes that it performs half as many operations as Gaussian elimination. It needs no pivoting: the book of the course shows that the algorithm is numerically stable, better than Gaussian elimination with complete pivoting. The factorization exists if and only if A is positive definite, so the algorithm is also a test for positive definiteness. The theorem of the course also says that L is unique once its diagonal entries are required to be positive, which the square root ensures; this is why numpy.linalg.cholesky returns the same L. Only the lower triangle of A is read. The system Ax = b is then solved with Ly = b and Lᵀx = y.',
  },
  iesiri: ['A'],
  numpy: ['print("np.linalg.cholesky(A) =", np.linalg.cholesky(A), sep="\\n")', dif('np.tril({A})', 'np.linalg.cholesky(A)')],
  sursa: `L peste A
pentru k = 1 : n
    α ← a_kk - Σ_{j=1}^{k-1} l_kj^2
    dacă α ≤ 0 atunci stop 'A nu este pozitiv definită'
    a_kk ← l_kk = √α
    pentru i = k+1 : n
        a_ik ← l_ik = (a_ik - Σ_{j=1}^{k-1} l_ij l_kj) / l_kk`,
  intrari: [{ nume: 'A', tip: 'matrice', exemplu: [[4, 2, 2], [2, 5, 3], [2, 3, 6]], descriere: { ro: 'n × n, simetrică și pozitiv definită', en: 'n × n, symmetric and positive definite' }, natura: 'spd' }],
  invariant: 'cholesky',
  vederi: 'cholesky',
  perechi: ['G', 'LU'],
  perecheCost: {
    cu: 'G',
    nota: {
      ro: 'A doua serie: {1} pe aceeași matrice. Cursul (slide-ul "Sisteme simetrice pozitiv definite"): CHOL necesită ≈ n³/3 operații, de două ori mai puține decât eliminarea gaussiană, cu ≈ 2n³/3; raportul din tabel se apropie de 1/2 când n crește.',
      en: 'The second series: {1} on the same matrix. The course (slide "Sisteme simetrice pozitiv definite"): CHOL takes ≈ n³/3 operations, half as many as Gaussian elimination, with ≈ 2n³/3; the ratio in the table approaches 1/2 as n grows.',
    },
  },
  contraexemple: [
    {
      titlu: { ro: 'simetrică, dar nu pozitiv definită', en: 'symmetric, but not positive definite' },
      explicatie: {
        ro: 'La pasul 2, α = 1 − 2² = −3 ≤ 0: A nu este pozitiv definită și algoritmul se oprește (slide-ul "Algoritm factorizare Cholesky").',
        en: 'At step 2, α = 1 − 2² = −3 ≤ 0: A is not positive definite and the algorithm stops (slide "Algoritm factorizare Cholesky").',
      },
      valori: { A: [[1, 2], [2, 1]] },
      final: 'stop',
    },
  ],
  verifica: (d) => {
    const L = inferior(matrice(d, 'A', 'stare'), true)
    return [reziduu({ ro: 'LLᵀ față de A', en: 'LLᵀ against A' }, produs(L, transpusa(L)), matrice(d, 'A', 'intrari'))]
  },
  teste: {
    cost: { intrari: (n, r) => ({ A: gen.pozitivDefinita(n, r) }), ordin: 3 },
    invariant: { intrari: (r) => ({ A: gen.cuNatura('spd', [5, 5], r) }), pasi: 5 },
  },
}

export default alg

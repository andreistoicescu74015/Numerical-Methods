import { inferior, produs, transpusa } from '../../motor/numeric'
import { matrice, reziduu } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { dif } from '../comun'
import { factoriCholesky, invariantCholesky } from '../factori'
import type { Fisa } from '../fisa'
import * as gen from '../generatoare'

const ALGORITM: Sursa = { doc: 'slide', curs: 'III', titlu: 'Algoritm factorizare Cholesky' }
const TEOREMA: Sursa = { doc: 'slide', curs: 'III', titlu: 'Sisteme simetrice pozitiv definite' }
const EXEMPLU: Sursa = { doc: 'slide', curs: 'III', titlu: 'Factorizare Cholesky - exemplu' }

const fisa: Fisa = {
  id: 'CHOL',
  capitol: 'sisteme',
  grup: 'factorizari',
  ordine: 20,
  fel: 'direct',
  problema: 'factorizare',
  titlu: { ro: 'CHOL, factorizare Cholesky', en: 'CHOL, Cholesky factorization' },
  nume: { ro: 'CHOL', en: 'CHOL' },
  rezumat: { ro: 'A = LLᵀ, cu A pozitiv definită', en: 'A = LLᵀ, with A positive definite' },
  descriere: {
    ro: 'Pentru o matrice simetrică și pozitiv definită, scrie A = LLᵀ cu L inferior triunghiulară, cu diagonala pozitivă. La pasul k se calculează întâi elementul diagonal l_kk, printr-un radical, apoi restul coloanei k. Se citește doar triunghiul inferior al lui A, iar L se scrie peste el. În calcul exact, un număr α ≤ 0 sub radical arată că A nu este pozitiv definită, iar algoritmul se oprește.',
    en: 'For a symmetric positive definite matrix, writes A = LLᵀ with L lower triangular, with a positive diagonal. At step k it first computes the diagonal entry l_kk, by a square root, then the rest of column k. Only the lower triangle of A is read, and L overwrites it. In exact arithmetic, a number α ≤ 0 under the square root shows that A is not positive definite, and the algorithm stops.',
  },
  precizie: {
    ro: 'În dublă precizie, α poate ieși ≤ 0 și la o matrice pozitiv definită foarte rău condiționată, iar algoritmul spune atunci, greșit, că nu este. Așa se întâmplă la matricea Hilbert de ordinul 13, cu elementele 1/(i + j − 1): la ultimul pas α ar trebui să fie pozitiv, de ordinul 10⁻¹⁵, dar, cu suma calculată întâi și scăzută la urmă, ca aici, iese ≈ −7 · 10⁻¹⁶.',
    en: 'In double precision α can come out ≤ 0 also for a very ill-conditioned positive definite matrix, and the algorithm then says, wrongly, that it is not. This happens on the Hilbert matrix of order 13, with the entries 1/(i + j − 1): at the last step α should be positive, of the order of 10⁻¹⁵, but, with the sum computed first and subtracted at the end, as here, it comes out ≈ −7 · 10⁻¹⁶.',
  },
  alegere: {
    ro: 'Când A este simetrică și pozitiv definită: face ≈ n³/3 flopi, față de ≈ 2n³/3 la eliminarea gaussiană, iar pe o astfel de matrice niciuna nu are nevoie de pivotare.',
    en: 'When A is symmetric and positive definite: it takes ≈ n³/3 flops, against ≈ 2n³/3 for Gaussian elimination, and on such a matrix neither needs pivoting.',
  },
  echivalent: [
    {
      apel: 'numpy.linalg.cholesky(A)',
      diferenta: {
        ro: 'Întoarce L într-o matrice nouă, cu zerouri deasupra diagonalei; aici, deasupra diagonalei rămân elementele lui A. Citește și ea doar triunghiul inferior, iar când factorizarea nu se poate încheia, ridică excepția LinAlgError. Rotunjirile ei sunt altele decât aici: în NumPy 2.4.6, pe matricele Hilbert de ordinul 13 și 14, la care algoritmul se oprește, ea ajunge la capăt.',
        en: 'It returns L in a new matrix, with zeros above the diagonal; here the entries of A stay above the diagonal. It also reads only the lower triangle, and when the factorization cannot be completed it raises the exception LinAlgError. Its roundings differ from those made here: in NumPy 2.4.6, on the Hilbert matrices of orders 13 and 14, where the algorithm stops, it runs to the end.',
      },
    },
    {
      apel: 'scipy.linalg.cholesky(A)',
      diferenta: {
        ro: 'Întoarce factorul superior R = Lᵀ, cu A = RᵀR, și citește triunghiul superior al lui A. Cu lower=True întoarce L și citește triunghiul inferior.',
        en: 'It returns the upper factor R = Lᵀ, with A = RᵀR, and reads the upper triangle of A. With lower=True it returns L and reads the lower triangle.',
      },
    },
  ],

  surse: [
    { ...ALGORITM, ce: 'pseudocod' },
    { ...TEOREMA, ce: 'teorie', pentru: { ro: 'Existența și unicitatea lui L', en: 'Existence and uniqueness of L' } },
    { ...TEOREMA, ce: 'cost' },
  ],
  fataDeSursa: [
    {
      linii: [1, 1],
      text: {
        ro: 'Linie adăugată: declarația. În curs, antetul algoritmului spune în cuvinte că L se scrie peste triunghiul inferior al lui A.',
        en: 'Added line: the declaration. In the course, the header of the algorithm says in words that L overwrites the lower triangle of A.',
      },
    },
    {
      linii: [4, 4],
      text: {
        ro: 'În curs, mesajul și oprirea sunt două linii, "Tipărește" și "Stop"; aici sunt una singură, stop cu mesajul.',
        en: 'In the course the message and the stop are two lines, "Tipărește" (print) and "Stop"; here they are a single one, stop with the message.',
      },
    },
    {
      text: {
        ro: 'Antetul din curs cere doar A simetrică, iar algoritmul stabilește dacă este și pozitiv definită. Aici pozitiv definirea este scrisă ca ipoteză, pentru că fără ea factorizarea nu există.',
        en: 'The header in the course asks only for A symmetric, and the algorithm establishes whether it is also positive definite. Here positive definiteness is written as a hypothesis, because without it the factorization does not exist.',
      },
    },
  ],

  sursa: `L peste A
pentru k = 1 : n
    α ← a_kk - Σ_{j=1}^{k-1} l_kj^2
    dacă α ≤ 0 atunci stop 'A nu este pozitiv definită'
    a_kk ← l_kk = √α
    pentru i = k+1 : n
        a_ik ← l_ik = (a_ik - Σ_{j=1}^{k-1} l_ij l_kj) / l_kk`,
  traduceri: { "'A nu este pozitiv definită'": "'A is not positive definite'" },
  variabile: {
    A: { ro: 'L în triunghiul inferior, cu diagonala; deasupra ei, elementele lui A, neschimbate', en: 'L in the lower triangle, with the diagonal; above it, the entries of A, unchanged' },
    α: { ro: 'numărul de sub radical la pasul k: l_kk² în calcul exact, pozitiv cât timp A este pozitiv definită', en: 'the number under the square root at step k: l_kk² in exact arithmetic, positive as long as A is positive definite' },
  },

  intrari: [{ nume: 'A', tip: 'matrice', descriere: { ro: 'n × n', en: 'n × n' }, ipoteze: [{ natura: 'spd', sursa: TEOREMA }] }],
  exemple: [
    {
      id: 'factor-intreg',
      titlu: { ro: 'factor cu numere întregi', en: 'factor with integer entries' },
      explicatie: {
        ro: 'La pasul 1, l_11 = √4 = 2, iar restul coloanei 1 se împarte la el: l_21 = l_31 = 1. La pasul 2, α = 5 − 1² = 4, deci l_22 = 2, și l_32 = (3 − 1 · 1)/2 = 1. La pasul 3, α = 6 − 1² − 1² = 4 și l_33 = 2. Iese L = [2 0 0; 1 2 0; 1 1 2].',
        en: 'At step 1, l_11 = √4 = 2, and the rest of column 1 is divided by it: l_21 = l_31 = 1. At step 2, α = 5 − 1² = 4, so l_22 = 2, and l_32 = (3 − 1 · 1)/2 = 1. At step 3, α = 6 − 1² − 1² = 4 and l_33 = 2. The result is L = [2 0 0; 1 2 0; 1 1 2].',
      },
      valori: { A: [[4, 2, 2], [2, 5, 3], [2, 3, 6]] },
      final: 'gata',
    },
    {
      id: 'factor-cu-radicali',
      titlu: { ro: 'factor cu radicali', en: 'factor with square roots' },
      explicatie: {
        ro: 'l_11 = √3 ≈ 1.732 și l_21 = 1/√3 ≈ 0.577, apoi α = 3 − 1/3 = 8/3 și l_22 = √(8/3) ≈ 1.633. Amândouă valorile lui α, 3 și 8/3, sunt pozitive, deci A este pozitiv definită.',
        en: 'l_11 = √3 ≈ 1.732 and l_21 = 1/√3 ≈ 0.577, then α = 3 − 1/3 = 8/3 and l_22 = √(8/3) ≈ 1.633. Both values of α, 3 and 8/3, are positive, so A is positive definite.',
      },
      valori: { A: [[3, 1], [1, 3]] },
      sursa: EXEMPLU,
      final: 'gata',
    },
    {
      id: 'nedefinita',
      titlu: { ro: 'simetrică, dar nu pozitiv definită', en: 'symmetric, but not positive definite' },
      explicatie: {
        ro: 'La pasul 2, α = 1 − 2² = −3 ≤ 0: A nu este pozitiv definită, iar algoritmul se oprește. Se vede și din definiție: pentru x = (1, −1), xᵀAx = −2.',
        en: 'At step 2, α = 1 − 2² = −3 ≤ 0: A is not positive definite, and the algorithm stops. The definition shows it too: for x = (1, −1), xᵀAx = −2.',
      },
      valori: { A: [[1, 2], [2, 1]] },
      final: 'stop',
    },
    {
      id: 'nesimetrica',
      titlu: { ro: 'matrice nesimetrică', en: 'nonsymmetric matrix' },
      explicatie: {
        ro: 'Algoritmul citește doar triunghiul inferior, deci nu vede că a_12 = 1 diferă de a_21 = 2. Ajunge la capăt cu L = [2 0; 1 2], dar LLᵀ = [4 2; 2 5], nu A.',
        en: 'The algorithm reads only the lower triangle, so it does not see that a_12 = 1 differs from a_21 = 2. It runs to the end with L = [2 0; 1 2], but LLᵀ = [4 2; 2 5], not A.',
      },
      valori: { A: [[4, 1], [2, 5]] },
      final: 'altRezultat',
    },
    {
      id: 'oprita-de-rotunjiri',
      titlu: { ro: 'oprită de rotunjiri, cu 3 cifre', en: 'stopped by rounding, with 3 digits' },
      explicatie: {
        ro: 'A este pozitiv definită: a_11 = 1, iar determinantul este 1.3 − 1.14² = 0.0004. Cu 3 cifre, 1.14² = 1.2996 se rotunjește la 1.3, deci la pasul 2 iese α = 0, iar algoritmul spune greșit că A nu este pozitiv definită. În dublă precizie ajunge la capăt, cu l_22 = 0.02.',
        en: 'A is positive definite: a_11 = 1, and the determinant is 1.3 − 1.14² = 0.0004. With 3 digits, 1.14² = 1.2996 is rounded to 1.3, so at step 2 α = 0 comes out, and the algorithm wrongly says that A is not positive definite. In double precision it runs to the end, with l_22 = 0.02.',
      },
      valori: { A: [[1, 1.14], [1.14, 1.3]] },
      cifre: 3,
      final: 'stop',
    },
  ],
  iesiri: ['A'],

  cost: { ro: '≈ n³/3 flopi și n radicali', en: '≈ n³/3 flops and n square roots' },
  estimare: (x) => x.forme.A[0] ** 3 / 3,

  forma: 'A = L L^T',
  etape: [
    {
      linii: [3, 5],
      tex: 'l_{kk} = \\sqrt{a_{kk} - \\sum_{j=1}^{k-1} l_{kj}^2}',
      text: { ro: 'elementul diagonal; algoritmul continuă doar dacă α > 0', en: 'the diagonal entry; the algorithm goes on only when α > 0' },
      notiuni: ['pozitiv_definita'],
    },
    {
      linii: [6, 7],
      tex: 'l_{ik} = \\Bigl(a_{ik} - \\sum_{j=1}^{k-1} l_{ij}\\, l_{kj}\\Bigr) / l_{kk}, \\quad i = k+1 : n',
      text: { ro: 'restul coloanei k a lui L', en: 'the rest of column k of L' },
      notiuni: ['factorizare_compacta'],
    },
  ],
  notiuni: ['cholesky', 'factorizare', 'transpusa', 'stabilitate_inversa', 'conditionare'],

  legaturi: [
    {
      cu: 'G',
      fel: 'metoda',
      schimbare: {
        ro: 'Folosește simetria: calculează un singur factor, L, din triunghiul inferior al lui A. Diagonala lui L iese din radicali, nu este 1.',
        en: 'It uses the symmetry: it computes a single factor, L, from the lower triangle of A. The diagonal of L comes from square roots, it is not 1.',
      },
      castig: {
        ro: '≈ n³/3 operații, de două ori mai puține decât eliminarea gaussiană: raportul flopilor numărați se apropie de 1/2 când n crește. Nu are nevoie de pivotare: suma pătratelor de pe linia i a lui L este a_ii, deci niciun element de pe ea nu depășește √a_ii în modul. Merge însă doar pe o matrice simetrică și pozitiv definită.',
        en: '≈ n³/3 operations, half as many as Gaussian elimination: the ratio of the counted flops approaches 1/2 as n grows. It needs no pivoting: the sum of the squares in row i of L is a_ii, so no entry of that row exceeds √a_ii in absolute value. It works, however, only on a symmetric positive definite matrix.',
      },
    },
    {
      cu: 'LU',
      fel: 'metoda',
      schimbare: {
        ro: 'Al doilea factor este transpusa primului, deci se calculează unul singur. În calcul exact, l_kk este radicalul lui l_kk de la LU.',
        en: 'The second factor is the transpose of the first, so a single one is computed. In exact arithmetic, l_kk is the square root of l_kk of LU.',
      },
      castig: {
        ro: '≈ n³/3 flopi în loc de ≈ 2n³/3 și, dacă din A se păstrează doar triunghiul inferior, aproximativ jumătate din memorie. LU merge și pe matrice care nu sunt simetrice sau pozitiv definite, cu submatricele lider principale A[1], ..., A[n−1] nesingulare.',
        en: '≈ n³/3 flops instead of ≈ 2n³/3 and, when only the lower triangle of A is kept, about half of the memory. LU also works on matrices that are not symmetric or positive definite, with nonsingular leading principal submatrices A[1], ..., A[n−1].',
      },
    },
  ],

  vederi: factoriCholesky('A'),
  invariant: invariantCholesky('A', TEOREMA),

  numpy: ['print("np.linalg.cholesky(A) =", np.linalg.cholesky(A), sep="\\n")', dif('np.tril({A})', 'np.linalg.cholesky(A)')],
  verifica: (d) => {
    const L = inferior(matrice(d, 'A', 'stare'), true)
    return [reziduu({ ro: 'LLᵀ față de A', en: 'LLᵀ against A' }, produs(L, transpusa(L)), matrice(d, 'A', 'intrari'))]
  },
  teste: {
    cost: { intrari: (n, r) => ({ A: gen.pozitivDefinita(n, r) }), ordin: 3 },
    invariant: { intrari: (r) => ({ A: gen.cuNatura('spd', [5, 5], r) }), pasi: 5 },
    stricat: ['l_ik = (a_ik - Σ', 'l_ik = (a_ik + Σ'],
  },
}

export default fisa

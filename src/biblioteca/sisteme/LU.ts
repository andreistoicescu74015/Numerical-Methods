import { PIVOT_NUL, PIVOT_NUL_TEXT } from '../../contraexemple'
import { inferior, produs, superior } from '../../motor/numeric'
import { matrice, reziduu } from '../../motor/verificare'
import { dif } from '../comun'
import * as gen from '../generatoare'
import type { Algoritm } from '../tipuri'
import { eliminare, LIDER } from './_comun'

const alg: Algoritm = {
  id: 'LU',
  capitol: 'sisteme',
  grup: 'factorizari',
  ordine: 10,
  fel: 'direct',
  notiuni: ['factorizare', 'lider', 'eliminare', 'triunghiulara'],
  titlu: { ro: 'LU, factorizare Crout', en: 'LU, Crout factorization' },
  nume: { ro: 'LU', en: 'LU' },
  descriere: {
    ro: 'Scrie A = LU, cu L inferior triunghiulară și U superior triunghiulară cu 1 pe diagonală. La pasul k se calculează coloana k a lui L, apoi linia k a lui U, din egalitatea A = LU citită element cu element. L și U se scriu peste A; diagonala de 1 a lui U nu se memorează.',
    en: 'Writes A = LU, with L lower triangular and U upper triangular with ones on the diagonal. At step k it computes column k of L, then row k of U, from the equality A = LU read entry by entry. L and U overwrite A; the unit diagonal of U is not stored.',
  },
  origine: 'slide',
  curs: {
    ro: 'Curs III, slide-ul "Factorizari LU compacte", Algoritmul Crout, rând cu rând. Slide-urile nu au un exemplu numeric pentru el; aici se folosește matricea de la algoritmul G.',
    en: 'Course III, slide "Factorizari LU compacte", the Crout algorithm, line by line. The slides have no numerical example for it; the matrix of algorithm G is used here.',
  },
  cost: { ro: '≈ 2n³/3 flopi', en: '≈ 2n³/3 flops' },
  estimare: eliminare('A'),
  forma: 'A = L U, \\qquad u_{kk} = 1',
  etape: [
    {
      linii: [3, 4],
      tex: 'L(k\\!:\\!n,\\, k) = A(k\\!:\\!n,\\, k) - L(k\\!:\\!n,\\, 1\\!:\\!k-1)\\; U(1\\!:\\!k-1,\\, k)',
      text: { ro: 'coloana k a lui L, din egalitatea A = LU citită pe coloana k', en: 'column k of L, from the equality A = LU read along column k' },
    },
    {
      linii: [5, 6],
      tex: 'U(k,\\, k+1\\!:\\!n) = \\bigl(A(k,\\, k+1\\!:\\!n) - L(k,\\, 1\\!:\\!k-1)\\; U(1\\!:\\!k-1,\\, k+1\\!:\\!n)\\bigr) / l_{kk}',
      text: { ro: 'linia k a lui U, din aceeași egalitate citită pe linia k', en: 'row k of U, from the same equality read along row k' },
    },
  ],
  practic: {
    ro: 'Teorema din curs: factorizarea există și este unică dacă și numai dacă submatricele lider principale A[k], k = 1 : n-1, sunt nesingulare. Varianta cu 1 pe diagonala lui L se numește Doolittle și este cea pe care o produce eliminarea gaussiană. Slide-ul "Factorizari LU compacte" le leagă: cu D = diag(U_Do), L_Cr = L_Do D și U_Cr = D⁻¹U_Do; dacă D se păstrează separat, A = LDU cu ambele triunghiulare unitate, factorizarea LDU definită în curs. După factorizare, Ax = b se rezolvă cu două substituții: Ly = b, apoi Ux = y. Fără pivotare, un l_kk mic are același efect ca un pivot mic la algoritmul G; scipy.linalg.lu factorizează cu pivotare parțială și întoarce P, L, U cu A = PLU; cursul scrie PA = LU, deci P din SciPy este transpusa permutării din curs.',
    en: 'The theorem of the course: the factorization exists and is unique if and only if the leading principal submatrices A[k], k = 1 : n-1, are nonsingular. The variant with ones on the diagonal of L is called Doolittle and is the one Gaussian elimination produces. The slide "Factorizari LU compacte" links the two: with D = diag(U_Do), L_Cr = L_Do D and U_Cr = D⁻¹U_Do; if D is kept apart, A = LDU with both triangular factors unit, the LDU factorization defined in the course. After the factorization, Ax = b is solved with two substitutions: Ly = b, then Ux = y. Without pivoting, a small l_kk has the same effect as a small pivot in algorithm G; scipy.linalg.lu factorizes with partial pivoting and returns P, L, U with A = PLU; the course writes PA = LU, so the P of SciPy is the transpose of the permutation in the course.',
  },
  iesiri: ['A'],
  numpy: [
    '# NumPy nu are factorizarea Crout: se verifica A = LU cu L, U luate din rezultat',
    'L = np.tril({A})',
    'U = np.triu({A}, 1) + np.eye(len(A))',
    dif('L @ U', 'A'),
  ],
  sursa: `L, U peste A
pentru k = 1 : n
    pentru i = k : n
        a_ik ← l_ik = a_ik - Σ_{s=1}^{k-1} l_is u_sk
    pentru j = k+1 : n
        a_kj ← u_kj = (a_kj - Σ_{s=1}^{k-1} l_ks u_sj) / l_kk`,
  intrari: [{ nume: 'A', tip: 'matrice', exemplu: [[1, 2, 1], [2, 1, 2], [1, 1, 2]], descriere: LIDER, natura: 'lider' }],
  invariant: 'crout',
  vederi: 'crout',
  perechi: ['G', 'GPP'],
  contraexemple: [{ titlu: { ro: 'pivot nul, deși A este nesingulară', en: 'zero pivot, although A is nonsingular' }, explicatie: PIVOT_NUL_TEXT, valori: { A: PIVOT_NUL }, final: 'eroare' }],
  verifica: (d) => {
    const F = matrice(d, 'A', 'stare')
    return [reziduu({ ro: 'LU față de A, cu U unitate', en: 'LU against A, with unit U' }, produs(inferior(F, true), superior(F, false, true)), matrice(d, 'A', 'intrari'))]
  },
  teste: {
    cost: { intrari: (n, r) => ({ A: gen.dominanta(n, r) }), ordin: 3 },
    invariant: { intrari: (r) => ({ A: gen.cuNatura('lider', [5, 5], r) }), pasi: 5 },
  },
}

export default alg

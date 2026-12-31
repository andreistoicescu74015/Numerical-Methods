import { PIVOT_NUL } from '../../contraexemple'
import { verificaQR } from '../../motor/verificare'
import { dif } from '../comun'
import { factoriQR, invariantQR } from '../factori'
import type { Fisa } from '../fisa'
import * as gen from '../generatoare'
import { ALGORITM_QR, DEOSEBIRI_QR, ETAPE_QR, EXEMPLU_QR, SURSA_QR, TRADUCERI_QR, TRIANGULARIZARE, VARIABILE_QR, triangularizare } from './_comun'

const fisa: Fisa = {
  id: 'QR',
  capitol: 'cmmp',
  grup: 'triangularizare',
  ordine: 10,
  fel: 'direct',
  problema: 'triangularizare',
  titlu: { ro: 'QR, triangularizare ortogonală', en: 'QR, orthogonal triangularization' },
  nume: { ro: 'QR', en: 'QR' },
  rezumat: { ro: 'QᵀA = R superior triunghiulară, cu Q ortogonală, din reflectori', en: 'QᵀA = R upper triangular, with Q orthogonal, from reflectors' },
  descriere: {
    ro: 'Aduce orice matrice A, m × n, la forma superior triunghiulară R prin înmulțiri cu reflectori Householder: U_s ··· U_1 A = R, deci A = QR cu Q = U_1 ··· U_s ortogonală. La pasul k se construiește reflectorul care anulează coloana k sub diagonală, ca în RFG, și se aplică pe coloanele rămase. R se scrie peste triunghiul superior al lui A, partea de sub diagonală a vectorului u_k în locul zerourilor, iar β_k = u_kk într-un vector separat. Matricea Q nu se formează: u_k și β_k ajung ca reflectorii să fie aplicați pe rând oricărui vector, de exemplu pentru Qᵀb.',
    en: 'Brings any matrix A, m × n, to upper triangular form R by multiplications with Householder reflectors: U_s ··· U_1 A = R, so A = QR with Q = U_1 ··· U_s orthogonal. At step k it builds the reflector that annihilates column k below the diagonal, as in RFG, and applies it to the remaining columns. R overwrites the upper triangle of A, the part of the vector u_k below the diagonal takes the place of the zeros, and β_k = u_kk goes into a separate vector. The matrix Q is not formed: u_k and β_k are enough to apply the reflectors in turn to any vector, for example to get Qᵀb.',
  },
  precizie: {
    ro: 'În calcul exact, o coloană care este combinație liniară a celor dinainte dă r_kk = 0. În dublă precizie r_kk iese atunci adesea de ordinul rotunjirilor, nu 0, deci o diagonală a lui R fără zerouri nu arată că A are coloanele liniar independente.',
    en: 'In exact arithmetic, a column that is a linear combination of the ones before it gives r_kk = 0. In double precision r_kk then often comes out of the order of the roundings, not 0, so a diagonal of R without zeros does not show that the columns of A are linearly independent.',
  },
  echivalent: [
    {
      apel: 'numpy.linalg.qr(A)',
      diferenta: {
        ro: 'Întoarce Q și R ca două matrice, cu Q de tip m × min(m, n), nu vectorii Householder și β. Linia k a lui R iese cu semnul opus când, la pasul k, coloana k este deja nulă sub diagonală, iar a_kk ≠ 0: funcția lasă coloana neschimbată, iar aici ea trece printr-un reflector.',
        en: 'It returns Q and R as two matrices, with Q of type m × min(m, n), not the Householder vectors and β. Row k of R comes out with the opposite sign when, at step k, column k is already zero below the diagonal and a_kk ≠ 0: the function leaves the column unchanged, while here it goes through a reflector.',
      },
    },
  ],

  surse: [
    { ...ALGORITM_QR, ce: 'pseudocod' },
    { ...TRIANGULARIZARE, ce: 'teorie' },
    { doc: 'carte', loc: 'relația (3.152)', ce: 'teorie', pentru: { ro: 'Stabilitatea', en: 'Stability' } },
    { ...TRIANGULARIZARE, ce: 'cost' },
  ],
  fataDeSursa: [
    ...DEOSEBIRI_QR,
    {
      linii: [3, 3],
      text: {
        ro: 'În curs, β_k nu primește nicio valoare când σ = 0, deși algoritmul GQR, care pornește de la ieșirea lui QR, testează β_k ≠ 0; corect este ca β_k să fie atunci 0, adică U_k = I.',
        en: 'In the course, β_k gets no value when σ = 0, although algorithm GQR, which starts from the output of QR, tests β_k ≠ 0; the correct value of β_k is then 0, that is U_k = I.',
      },
      greseala: ALGORITM_QR,
    },
    {
      linii: [6, 6],
      text: {
        ro: 'În curs, testul σ ≠ 0 este numerotat ca pasul 2 al algoritmului, în afara buclei după k; corect este al doilea pas din interiorul ei.',
        en: 'In the course, the test σ ≠ 0 is numbered as step 2 of the algorithm, outside the loop over k; it is correctly the second step inside it.',
      },
      greseala: ALGORITM_QR,
    },
    {
      text: {
        ro: 'În curs, la pasul 1 al demonstrației, reflectorul U_1 dă (U_1 a_1)_i = 0 pentru i = 2 : n; corect este i = 2 : m, pentru că a_1 are m componente.',
        en: 'In the course, at step 1 of the proof, the reflector U_1 gives (U_1 a_1)_i = 0 for i = 2 : n; the correct range is i = 2 : m, because a_1 has m components.',
      },
      greseala: TRIANGULARIZARE,
    },
  ],

  sursa: SURSA_QR,
  traduceri: TRADUCERI_QR,
  variabile: {
    A: { ro: 'R în triunghiul superior, cu diagonala; sub ea, în coloana k, restul vectorului Householder u_k', en: 'R in the upper triangle, with the diagonal; below it, in column k, the rest of the Householder vector u_k' },
    ...VARIABILE_QR,
    ν: { ro: 'ν = u_kᵀ A(:, j) / β_k: de câte ori se scade u_k din coloana j', en: 'ν = u_kᵀ A(:, j) / β_k: how many times u_k is subtracted from column j' },
  },

  intrari: [{ nume: 'A', tip: 'matrice', descriere: { ro: 'm × n', en: 'm × n' } }],
  exemple: [
    {
      id: 'inalta',
      titlu: { ro: 'mai multe linii decât coloane', en: 'more rows than columns' },
      explicatie: {
        ro: 'La pasul 1, σ = 3, u_1 = (5/3, −1/3, 2/3) și β_1 = 5/3, iar coloana 2 devine (−1, 1.8, −2.6). La pasul 2, σ = √10 și β_2 = 1 + 1.8/√10 ≈ 1.569. R iese [−3 −1; 0 −√10; 0 0].',
        en: 'At step 1, σ = 3, u_1 = (5/3, −1/3, 2/3) and β_1 = 5/3, and column 2 becomes (−1, 1.8, −2.6). At step 2, σ = √10 and β_2 = 1 + 1.8/√10 ≈ 1.569. R comes out [−3 −1; 0 −√10; 0 0].',
      },
      valori: { A: [[2, 3], [-1, 1], [2, -1]] },
      sursa: EXEMPLU_QR,
      final: 'gata',
    },
    {
      id: 'opreste-G',
      titlu: { ro: 'matricea care oprește G', en: 'the matrix that stops G' },
      explicatie: {
        ro: 'a_11 = 0, deci G se oprește la primul pivot. Aici se împarte la norma întregii coloane, σ = √5, așa că nu este nevoie de nicio interschimbare: r_11 = −√5 ≈ −2.236.',
        en: 'a_11 = 0, so G stops at the first pivot. Here the division is by the norm of the whole column, σ = √5, so no swap is needed: r_11 = −√5 ≈ −2.236.',
      },
      valori: { A: PIVOT_NUL },
      final: 'gata',
    },
    {
      id: 'coloana-nula',
      titlu: { ro: 'coloană nulă: β_1 = 0', en: 'zero column: β_1 = 0' },
      explicatie: {
        ro: 'La pasul 1, σ = 0: nu este nimic de anulat, pasul se sare, β_1 rămâne 0 și r_11 = 0. La pasul 2, σ = 5 și β_2 = 1.6, iar R iese [0 1; 0 −5; 0 0]. Algoritmul merge până la capăt, deși coloanele sunt liniar dependente.',
        en: 'At step 1, σ = 0: there is nothing to annihilate, the step is skipped, β_1 stays 0 and r_11 = 0. At step 2, σ = 5 and β_2 = 1.6, and R comes out [0 1; 0 −5; 0 0]. The algorithm runs to the end, although the columns are linearly dependent.',
      },
      valori: { A: [[0, 1], [0, 3], [0, 4]] },
      final: 'gata',
    },
    {
      id: 'lata',
      titlu: { ro: 'mai multe coloane decât linii', en: 'more columns than rows' },
      explicatie: {
        ro: 'm = 2 și n = 3, deci s = min(1, 3) = 1: ajunge un singur reflector. R iese [−5 −3 −2; 0 1 −1]: primele două coloane formează o matrice superior triunghiulară, iar a treia nu are zerouri impuse.',
        en: 'm = 2 and n = 3, so s = min(1, 3) = 1: a single reflector is enough. R comes out [−5 −3 −2; 0 1 −1]: the first two columns form an upper triangular matrix, and the third has no zeros imposed.',
      },
      valori: { A: [[3, 1, 2], [4, 3, 1]] },
      final: 'gata',
    },
  ],
  iesiri: ['A', 'β'],

  cost: { ro: '≈ 2(mn² − n³/3) flopi, pentru m ≥ n', en: '≈ 2(mn² − n³/3) flops, for m ≥ n' },
  estimare: triangularizare,

  forma: 'U_s \\cdots U_2 U_1 A = R, \\qquad U_k = I_m - \\dfrac{u_k u_k^T}{\\beta_k}, \\qquad s = \\min(m-1, n)',
  etape: ETAPE_QR,
  notiuni: ['ortogonala', 'qr', 'stabilitate_inversa'],

  legaturi: [
    {
      cu: 'G',
      fel: 'metoda',
      schimbare: {
        ro: 'Coloana k se anulează sub diagonală cu un reflector, o transformare ortogonală, în loc de multiplicatori; A = QR ia locul lui A = LU.',
        en: 'Column k is annihilated below the diagonal by a reflector, an orthogonal transformation, instead of multipliers; A = QR takes the place of A = LU.',
      },
      castig: {
        ro: 'Merge pe orice matrice, și dreptunghiulară, fără condiții asupra pivoților. Pentru m = n costă însă ≈ 4n³/3 flopi, dublul eliminării gaussiene, de aceea pentru un sistem pătrat se preferă de obicei eliminarea; pentru m = n + 1, față de o matrice n × n, raportul formulelor este 2 + 3/n.',
        en: 'It works on any matrix, rectangular ones too, with no conditions on the pivots. For m = n, however, it costs ≈ 4n³/3 flops, twice as much as Gaussian elimination, which is why elimination is usually preferred for a square system; for m = n + 1, against an n × n matrix, the ratio of the formulas is 2 + 3/n.',
      },
    },
    {
      cu: 'GPP',
      fel: 'metoda',
      schimbare: {
        ro: 'Nu se interschimbă linii: fiecare pas împarte la norma coloanei, nu la un pivot ales din ea.',
        en: 'No rows are swapped: every step divides by the norm of the column, not by a pivot chosen from it.',
      },
      castig: {
        ro: 'Pentru m ≥ n, R calculată este factorul exact al unei matrice A + ΔA, cu ‖ΔA‖_F cel mult de ordinul m n ε_M ‖A‖_F, unde ε_M este precizia mașinii; la GPP, marginea corespunzătoare este proporțională cu factorul de creștere. Costul, pentru m = n, este dublu.',
        en: 'For m ≥ n, the computed R is the exact factor of a matrix A + ΔA, with ‖ΔA‖_F at most of the order of m n ε_M ‖A‖_F, where ε_M is the machine precision; for GPP, the corresponding bound is proportional to the growth factor. The cost, for m = n, is double.',
      },
    },
  ],

  vederi: factoriQR('A', 'β'),
  invariant: invariantQR('A', 'β', TRIANGULARIZARE),
  liniaInPlus: true,

  numpy: [
    '# R din rezultat fata de cel din np.linalg.qr; liniile pot avea semn opus',
    'R = np.triu({A})[: min(A.shape)]',
    'print("np.linalg.qr(A)[1] =", np.linalg.qr(A)[1], sep="\\n")',
    dif('np.abs(R)', 'np.abs(np.linalg.qr(A)[1])'),
  ],
  verifica: (d) => verificaQR(d),
  teste: {
    forme: [{ A: [3, 2] }, { A: [4, 4] }, { A: [2, 4] }, { A: [5, 3] }],
    cost: { intrari: (n, r) => ({ A: gen.aleatoare(2 * n, n, r) }), ordin: 3 },
    invariant: { intrari: (r) => ({ A: gen.cuNatura('oarecare', [6, 4], r) }), pasi: 4 },
    stricat: ['a_ij - ν u_ik', 'a_ij + ν u_ik'],
  },
}

export default fisa

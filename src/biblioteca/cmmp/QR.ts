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
  problema: 'ortogonalizare',
  titlu: { ro: 'QR, triangularizare ortogonală', en: 'QR, orthogonal triangularization' },
  nume: { ro: 'QR', en: 'QR' },
  rezumat: { ro: 'QᵀA = R triunghiulară, din reflectori', en: 'QᵀA = R triangular, from reflectors' },
  descriere: {
    ro: 'Aduce orice matrice A, m × n, la forma superior triunghiulară R prin înmulțiri cu reflectori Householder: U_s ··· U_1 A = R, deci A = QR cu Q = U_1 ··· U_s ortogonală. La pasul k se construiește reflectorul care anulează coloana k sub diagonală, ca în RFG, și se aplică pe coloanele rămase. R se scrie peste triunghiul superior al lui A, partea de sub diagonală a vectorului u_k în locul zerourilor, iar β_k = u_kk într-un vector separat. Matricea Q nu se formează: u_k și β_k ajung ca reflectorii să fie aplicați pe rând oricărui vector, de exemplu pentru Qᵀb.',
    en: 'Brings any matrix A, m × n, to upper triangular form R by multiplications with Householder reflectors: U_s ··· U_1 A = R, so A = QR with Q = U_1 ··· U_s orthogonal. At step k it builds the reflector that annihilates column k below the diagonal, as in RFG, and applies it to the remaining columns. R overwrites the upper triangle of A, the part of the vector u_k below the diagonal takes the place of the zeros, and β_k = u_kk goes into a separate vector. The matrix Q is not formed: u_k and β_k are enough to apply the reflectors in turn to any vector, for example to get Qᵀb.',
  },
  precizie: {
    ro: 'În calcul exact, o coloană care este combinație liniară a celor dinainte dă r_kk = 0. În dublă precizie r_kk iese atunci adesea de ordinul rotunjirilor, nu 0, deci o diagonală a lui R fără zerouri nu arată că A are coloanele liniar independente.',
    en: 'In exact arithmetic, a column that is a linear combination of the ones before it gives r_kk = 0. In double precision r_kk then often comes out of the order of the roundings, not 0, so a diagonal of R without zeros does not show that the columns of A are linearly independent.',
  },
  alegere: {
    ro: 'Când se cere x cu ‖b − Ax‖ minimă, cu m > n și coloane liniar independente: reflectorii aplicați lui A și b păstrează norma, deci x rămâne același; matricele eliminării, în general, nu o păstrează.',
    en: 'When the x with ‖b − Ax‖ minimal is asked for, with m > n and linearly independent columns: reflectors applied to A and b keep the norm, so x stays the same; elimination in general does not keep it.',
  },
  echivalent: [
    {
      apel: 'numpy.linalg.qr(A)',
      diferenta: {
        ro: 'Întoarce Q și R ca două matrice, cu Q de tip m × min(m, n), nu vectorii Householder și β. Când primele min(m − 1, n) coloane sunt liniar independente, R este cea de aici până la semnul liniilor: linia k iese cu semnul opus când, la pasul k, coloana k este deja nulă sub diagonală, iar a_kk ≠ 0, pentru că funcția lasă coloana neschimbată, iar aici ea trece printr-un reflector. Când una dintre ele, coloana k, este combinație liniară a celor dinainte, reflectorul ei vine doar din rotunjiri, deci liniile lui R de la k în jos pot avea cu totul alte valori; RᵀR = AᵀA rămâne aceeași.',
        en: 'It returns Q and R as two matrices, with Q of type m × min(m, n), not the Householder vectors and β. When the first min(m − 1, n) columns are linearly independent, R is the one here up to the sign of its rows: row k comes out with the opposite sign when, at step k, column k is already zero below the diagonal and a_kk ≠ 0, because the function leaves the column unchanged, while here it goes through a reflector. When one of them, column k, is a linear combination of the ones before it, its reflector comes only from the roundings, so the rows of R from k down can have entirely different values; RᵀR = AᵀA stays the same.',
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
        ro: 'Vectorul β pornește cu zerouri, deci la un pas cu σ = 0 rămâne β_k = 0.',
        en: 'The vector β starts with zeros, so at a step with σ = 0 it keeps β_k = 0.',
      },
      greseala: {
        loc: ALGORITM_QR,
        scrie: {
          ro: 'În curs, din algoritmul QR lipsește valoarea lui β_k pentru pașii cu σ = 0, deși algoritmul GQR, care pornește de la ieșirea lui QR, testează β_k ≠ 0.',
          en: 'In the course, the value of β_k for the steps with σ = 0 is missing from algorithm QR, although algorithm GQR, which starts from the output of QR, tests β_k ≠ 0.',
        },
        corect: {
          ro: 'Valoarea lui β_k este atunci 0, adică U_k = I.',
          en: 'The value of β_k is then 0, that is U_k = I.',
        },
      },
    },
    {
      linii: [6, 6],
      greseala: {
        loc: ALGORITM_QR,
        scrie: {
          ro: 'În curs, linia "2. Daca σ ≠ 0 atunci σ = sgn(a_kk)σ" este numerotată ca al doilea pas al algoritmului, în afara buclei după k.',
          en: 'In the course, the line "2. Daca σ ≠ 0 atunci σ = sgn(a_kk)σ" (if σ ≠ 0 then σ = sgn(a_kk)σ) is numbered as the second step of the algorithm, outside the loop over k.',
        },
        corect: {
          ro: 'Locul ei este al doilea pas din interiorul buclei.',
          en: 'Its place is the second step inside the loop.',
        },
      },
    },
    {
      greseala: {
        loc: TRIANGULARIZARE,
        scrie: {
          ro: 'În curs, la pasul 1 al demonstrației, scrie "(U_1 a_1)_i = 0, pentru i = 2 : n".',
          en: 'The course writes, at step 1 of the proof, "(U_1 a_1)_i = 0, pentru i = 2 : n" (for i = 2 : n).',
        },
        corect: {
          ro: 'Este i = 2 : m, pentru că a_1 are m componente.',
          en: 'It is i = 2 : m, because a_1 has m components.',
        },
      },
    },
  ],

  sursa: SURSA_QR,
  pastrate: ['u'],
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
      id: 'coloana-dependenta',
      titlu: { ro: 'coloane dependente, urmate de alta', en: 'dependent columns, followed by another' },
      explicatie: {
        ro: 'A doua coloană este dublul primei, deci în calcul exact r_22 = 0; aici iese −1.26 · 10⁻¹⁵, iar reflectorul pasului 2 vine doar din rotunjiri. De aceea r_23 ≈ 1.244 și r_33 ≈ 6.822 nu au nicio cifră sigură: bine determinată este doar r_23² + r_33² = 529/11 ≈ 48.09. Cu NumPy 2.4.6, numpy.linalg.qr a dat 6.869 și 0.956, la fel de bune: A = QR și cu ele.',
        en: 'The second column is twice the first, so in exact arithmetic r_22 = 0; here it comes out −1.26 · 10⁻¹⁵, and the reflector of step 2 comes only from the roundings. This is why r_23 ≈ 1.244 and r_33 ≈ 6.822 have no digit that is certain: only r_23² + r_33² = 529/11 ≈ 48.09 is well determined. With NumPy 2.4.6, numpy.linalg.qr gave 6.869 and 0.956, equally good: A = QR with them too.',
      },
      valori: { A: [[-3, -6, -1], [2, 4, -5], [3, 6, 5]] },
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
        ro: 'Merge pe orice matrice, și dreptunghiulară, fără condiții asupra pivoților, dar pentru m = n costă ≈ 4n³/3 flopi, față de ≈ 2n³/3 la eliminarea gaussiană. Pentru o matrice cu o linie în plus, (n + 1) × n, raportul formulelor este 2 + 3/n, iar cel numărat este mai mare la n mic și se apropie de el când n crește.',
        en: 'It works on any matrix, rectangular ones too, with no conditions on the pivots, but for m = n it costs ≈ 4n³/3 flops, against ≈ 2n³/3 for Gaussian elimination. For a matrix with one more row, (n + 1) × n, the ratio of the formulas is 2 + 3/n, and the counted one is larger for small n and approaches it as n grows.',
      },
    },
    {
      cu: 'GPP',
      fel: 'metoda',
      schimbare: {
        ro: 'Nu se interschimbă linii: fiecare pas împarte la norma coloanei k de la diagonală în jos, nu la un pivot ales din ea.',
        en: 'No rows are swapped: every step divides by the norm of column k from the diagonal down, not by a pivot chosen from it.',
      },
      castig: {
        ro: 'Marginea erorilor de rotunjire nu depinde de cât cresc elementele în timpul calculului, spre deosebire de cea de la GPP, dar, când m = n este mare, costul este puțin peste dublu. Pentru m ≥ n, R calculată este factorul exact al unei matrice A + ΔA, cu ‖ΔA‖_F cel mult de ordinul m n ε_M ‖A‖_F, unde ε_M este precizia mașinii; la GPP, marginea corespunzătoare este proporțională cu factorul de creștere, adică de câte ori a ajuns cel mai mare element în modul mai mare decât la început.',
        en: 'The bound on the rounding errors does not depend on how much the entries grow during the computation, unlike that of GPP, but when m = n is large the cost is slightly more than double. For m ≥ n, the computed R is the exact factor of a matrix A + ΔA, with ‖ΔA‖_F at most of the order of m n ε_M ‖A‖_F, where ε_M is the machine precision; for GPP, the corresponding bound is proportional to the growth factor, that is how many times larger the largest entry in absolute value has become than at the start.',
      },
    },
  ],

  vederi: factoriQR('A', 'β'),
  invariant: invariantQR('A', 'β', TRIANGULARIZARE),
  liniaInPlus: true,

  numpy: [
    '# liniile lui R pot avea semn opus fata de np.linalg.qr, iar pe coloane dependente, alte valori;',
    '# R^T R = A^T A este aceeasi',
    'R = np.triu({A})[: min(A.shape)]',
    'R_np = np.linalg.qr(A)[1]',
    'print("np.linalg.qr(A)[1] =", R_np, sep="\\n")',
    dif('R.T @ R', 'R_np.T @ R_np'),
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

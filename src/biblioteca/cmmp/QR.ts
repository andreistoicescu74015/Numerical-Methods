import { verificaQR } from '../../motor/verificare'
import { dif } from '../comun'
import * as gen from '../generatoare'
import type { Algoritm } from '../tipuri'
import { ETAPE_QR, SURSA_QR, triangularizare } from './_comun'

const alg: Algoritm = {
  id: 'QR',
  capitol: 'cmmp',
  grup: 'triangularizare',
  ordine: 10,
  fel: 'direct',
  notiuni: ['ortogonala', 'norma', 'reflector', 'qr'],
  titlu: { ro: 'QR, triangularizare ortogonală', en: 'QR, orthogonal triangularization' },
  nume: { ro: 'QR', en: 'QR' },
  descriere: {
    ro: 'Aduce A la forma superior triunghiulară R prin înmulțiri cu reflectori Householder: U_s ··· U_1 A = R, deci A = QR cu Q = U_1 ··· U_s ortogonală. La pasul k se construiește reflectorul care anulează coloana k sub diagonală, ca în RFG, și se aplică pe coloanele rămase. R se scrie peste triunghiul superior al lui A, partea de sub diagonală a vectorului u_k în locul zerourilor, iar β_k = u_kk într-un vector separat.',
    en: 'Brings A to upper triangular form R by multiplications with Householder reflectors: U_s ··· U_1 A = R, so A = QR with Q = U_1 ··· U_s orthogonal. At step k it builds the reflector that annihilates column k below the diagonal, as in RFG, and applies it to the remaining columns. R overwrites the upper triangle of A, the part of the vector u_k below the diagonal takes the place of the zeros, and β_k = u_kk goes into a separate vector.',
  },
  origine: 'slide',
  curs: {
    ro: 'Curs IV, slide-ul "Triangularizare ortogonala", Algoritmul QR. O singură linie este în plus, a_kk ← u_kk = β_k: slide-ul ține u_kk doar în β_k ("se tine seama ca u_kk = β_k"), iar aici se scrie și în A până la sfârșitul pasului, ca sumele pe i = k : m să citească u direct din A, cum face Algoritmul SQR. Exemplul este cel din slide-uri și dă aceleași valori: u_1 = (5/3, −1/3, 2/3), β_1 = 5/3, R cu diagonala (−3, −√10).',
    en: 'Course IV, slide "Triangularizare ortogonala", Algorithm QR. A single line is added, a_kk ← u_kk = β_k: the slide keeps u_kk only in β_k ("se tine seama ca u_kk = β_k"), while here it is also written into A until the end of the step, so that the sums over i = k : m read u straight from A, as Algorithm SQR does. The example is the one in the slides and gives the same values: u_1 = (5/3, −1/3, 2/3), β_1 = 5/3, R with diagonal (−3, −√10).',
  },
  cost: { ro: '≈ 2(mn² − n³/3) flopi, pentru m ≥ n', en: '≈ 2(mn² − n³/3) flops, for m ≥ n' },
  estimare: triangularizare,
  forma: 'U_s \\cdots U_2 U_1 A = R, \\qquad U_k = I_m - \\dfrac{u_k u_k^T}{\\beta_k}, \\qquad s = \\min(m-1, n)',
  etape: ETAPE_QR,
  practic: {
    ro: 'Reflectorii sunt matrice ortogonale, deci păstrează norma coloanelor (cursul: ‖Ux‖ = ‖x‖); nu este nevoie de pivotare, iar cartea cursului arată că algoritmul este numeric stabil. Pentru o matrice pătrată costul este ≈ 4n³/3, dublu față de eliminarea gaussiană, de aceea cursul preferă eliminarea gaussiană în cazul pătrat; pentru problema celor mai mici pătrate cursul pornește de la ieșirea lui QR (Algoritmul SQR). Matricea Q nu se formează: se păstrează vectorii u_k și scalarii β_k, iar Qᵀb se calculează aplicând reflectorii pe rând. numpy.linalg.qr dă aceeași factorizare, cu liniile lui R eventual de semn opus.',
    en: 'Reflectors are orthogonal matrices, so they preserve the norm of the columns (the course: ‖Ux‖ = ‖x‖); no pivoting is needed, and the book of the course shows that the algorithm is numerically stable. For a square matrix the cost is ≈ 4n³/3, twice that of Gaussian elimination, which is why the course prefers Gaussian elimination in the square case; for the least squares problem the course starts from the output of QR (Algorithm SQR). The matrix Q is not formed: the vectors u_k and the scalars β_k are kept, and Qᵀb is computed by applying the reflectors in turn. numpy.linalg.qr gives the same factorization, with the rows of R possibly of opposite sign.',
  },
  iesiri: ['A', 'β'],
  numpy: [
    '# R din rezultat fata de cel din np.linalg.qr; liniile pot avea semn opus',
    'R = np.triu({A})[: min(A.shape)]',
    'print("np.linalg.qr(A)[1] =", np.linalg.qr(A)[1], sep="\\n")',
    dif('np.abs(R)', 'np.abs(np.linalg.qr(A)[1])'),
  ],
  sursa: SURSA_QR,
  intrari: [{ nume: 'A', tip: 'matrice', exemplu: [[2, 3], [-1, 1], [2, -1]], descriere: { ro: 'm × n', en: 'm × n' } }],
  liniaInPlus: true,
  invariant: 'qr',
  vederi: 'qr',
  perechi: ['G', 'GPP'],
  perecheCost: {
    cu: 'G',
    nota: {
      ro: 'A doua serie: {1} pe o matrice n × n a lui, pentru că aici QR cere m > n, iar G o matrice pătrată. Cursul (slide-ul "Triangularizare ortogonala"): QR costă ≈ 2(mn² − n³/3) operații, care pentru m = n se reduc la ≈ 4n³/3, dublul eliminării gaussiene; de aceea în cazul pătrat cursul preferă eliminarea gaussiană. Cu m = n + 1 raportul formulelor este 2 + 3/n, iar cel numărat, din tabel, scade spre el când n crește.',
      en: 'The second series: {1} on an n × n matrix of its own, because here QR requires m > n and G a square matrix. The course (slide "Triangularizare ortogonala"): QR costs ≈ 2(mn² − n³/3) operations, which for m = n reduce to ≈ 4n³/3, double Gaussian elimination; this is why the course prefers Gaussian elimination in the square case. With m = n + 1 the ratio of the formulas is 2 + 3/n, and the counted one, in the table, decreases towards it as n grows.',
    },
  },
  verifica: (d) => verificaQR(d),
  teste: {
    forme: [{ A: [3, 2] }, { A: [4, 4] }, { A: [2, 4] }, { A: [5, 3] }],
    cost: { intrari: (n, r) => ({ A: gen.aleatoare(2 * n, n, r) }), ordin: 3 },
    invariant: { intrari: (r) => ({ A: gen.cuNatura('oarecare', [6, 4], r) }), pasi: 4 },
  },
}

export default alg

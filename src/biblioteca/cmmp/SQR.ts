import { diferenta, matvec, norma2, normaMax, transpusa } from '../../motor/numeric'
import { vectorDin } from '../../motor/valori'
import { matrice, scara, vector, verificaQR } from '../../motor/verificare'
import { dif } from '../comun'
import * as gen from '../generatoare'
import type { Algoritm } from '../tipuri'
import { ETAPE_QR, SURSA_QR, triangularizare } from './_comun'

const alg: Algoritm = {
  id: 'SQR',
  capitol: 'cmmp',
  grup: 'ortogonal',
  ordine: 30,
  fel: 'direct',
  notiuni: ['qr', 'cmmp', 'reflector', 'substitutie', 'conditionare'],
  titlu: { ro: 'SQR, cele mai mici pătrate (CMMP)', en: 'SQR, least squares (CMMP)' },
  nume: { ro: 'SQR', en: 'SQR' },
  descriere: {
    ro: 'Pentru un sistem cu mai multe ecuații decât necunoscute (m > n), găsește x care face reziduul ‖b − Ax‖ cât mai mic. Întâi triangularizează A cu Algoritmul QR, apoi aplică aceiași reflectori pe b (d = Qᵀb) și rezolvă sistemul superior triunghiular format din primele n linii. Norma părții rămase din d, r = ‖d(n+1 : m)‖, este reziduul minim.',
    en: 'For a system with more equations than unknowns (m > n), finds the x that makes the residual ‖b − Ax‖ as small as possible. It first triangularizes A with Algorithm QR, then applies the same reflectors to b (d = Qᵀb) and solves the upper triangular system formed by the first n rows. The norm of the remaining part of d, r = ‖d(n+1 : m)‖, is the minimal residual.',
  },
  origine: 'compus',
  curs: {
    ro: 'Curs IV, slide-ul "Calculul solutiei CMMP: m > n", Algoritmul SQR, care pornește de la ieșirea Algoritmului QR; aici cele două sunt scrise unul după altul. Pe slide prima linie din buclă apare ca "t = a_kk = 0"; aici este t ← a_kk, valoarea pe care ultima linie o pune la loc. Linia cu r nu este în algoritm: vine din slide-ul de dinainte, unde reziduul minim este ‖d"‖. Exemplul este cel din slide: aici iese x = (2/3, 0) până la rotunjiri, iar slide-ul obține (0.65, 0.003) pentru că lucrează cu Qᵀ scris cu două zecimale. Slide-ul pornește de la ieșirea lui QR cu m ≥ n; aici se cere m > n, pentru că la m = n Algoritmul QR calculează doar s = n − 1 reflectori, iar bucla lui SQR ar citi β_n, care nu există. Panoul "Ce rămâne adevărat" urmărește doar prima buclă, triangularizarea.',
    en: 'Course IV, slide "Calculul solutiei CMMP: m > n", Algorithm SQR, which starts from the output of Algorithm QR; here the two are written one after the other. On the slide the first line of the loop appears as "t = a_kk = 0"; here it is t ← a_kk, the value the last line puts back. The line with r is not in the algorithm: it comes from the preceding slide, where the minimal residual is ‖d"‖. The example is the one on the slide: here x = (2/3, 0) up to rounding, and the slide gets (0.65, 0.003) because it works with Qᵀ written with two decimals. The slide starts from the output of QR with m ≥ n; here m > n is required, because for m = n Algorithm QR computes only s = n − 1 reflectors, and the loop of SQR would read β_n, which does not exist. The panel "What stays true" follows only the first loop, the triangularization.',
  },
  cost: { ro: '≈ 2(mn² − n³/3) flopi pentru triangularizare, plus ≈ 4mn − n² pentru b și substituție, numărați pe pseudocod', en: '≈ 2(mn² − n³/3) flops for the triangularization, plus ≈ 4mn − n² for b and the substitution, counted on the pseudocode' },
  // n reflectori aplicati pe b, cate ≈ 4(m − k + 1) flopi, si substitutia inapoi, n²
  estimare: (x) => triangularizare(x) + 4 * x.forme.A[0] * x.forme.A[1] - x.forme.A[1] ** 2,
  forma: '\\min_x \\|b - Ax\\|: \\qquad Q^T A = \\begin{bmatrix} R\' \\\\ 0 \\end{bmatrix}, \\qquad Q^T b = \\begin{bmatrix} d\' \\\\ d\'\' \\end{bmatrix}, \\qquad R\' x = d\'',
  etape: [
    ...ETAPE_QR,
    {
      linii: [15, 20],
      tex: 'b \\leftarrow U_k\\, b, \\quad k = 1 : n \\qquad (d = Q^T b)',
      text: {
        ro: 'reflectorii se aplică, în aceeași ordine, și termenului liber; cât se lucrează cu u_k, în a_kk stă u_kk = β_k, apoi elementul lui R se pune la loc',
        en: 'the reflectors are applied, in the same order, to the right-hand side as well; while u_k is in use, a_kk holds u_kk = β_k, then the entry of R is put back',
      },
    },
    {
      linii: [21, 23],
      tex: 'R\' x = d\', \\qquad d\' = d(1\\!:\\!n)',
      text: { ro: 'sistemul superior triunghiular se rezolvă prin substituție înapoi', en: 'the upper triangular system is solved by back substitution' },
    },
    {
      linii: [24, 24],
      tex: 'r = \\|d\'\'\\| = \\min_x \\|b - Ax\\|, \\qquad d\'\' = d(n+1\\!:\\!m)',
      text: { ro: 'partea lui d pe care niciun x nu o poate anula este reziduul minim', en: 'the part of d that no x can cancel is the minimal residual' },
    },
  ],
  practic: {
    ro: 'Teorema din curs: soluția este unică exact când A are coloanele liniar independente (A este monică), și atunci R′ din factorizarea QR este inversabilă (slide-ul "Factorizarea QR: m ≥ n"), deci împărțirile la a_kk din substituție sunt sigure. Regula de aur din curs: nu se formează AᵀA, care este rău condiționată; se lucrează direct pe A, cu reflectori. Tot cursul notează că, pentru A monică, sensibilitatea soluției poate crește cu pătratul numărului de condiționare. numpy.linalg.lstsq(A, b, rcond=None) rezolvă aceeași problemă și întoarce, pe lângă x, suma pătratelor reziduurilor, adică r².',
    en: 'The theorem of the course: the solution is unique exactly when A has linearly independent columns (A is monic), and then R′ of the QR factorization is invertible (slide "Factorizarea QR: m ≥ n"), so the divisions by a_kk in the substitution are safe. The golden rule of the course: AᵀA, which is ill conditioned, is not formed; one works directly on A, with reflectors. The course also notes that, for such A, the sensitivity of the solution can grow with the square of the condition number. numpy.linalg.lstsq(A, b, rcond=None) solves the same problem and returns, besides x, the sum of squared residuals, that is r².',
  },
  iesiri: ['x', 'r'],
  numpy: [
    'x_np = np.linalg.lstsq(A, b, rcond=None)[0]',
    'print("np.linalg.lstsq =", x_np)',
    dif('{x}', 'x_np'),
    'print("np.linalg.norm(b - A @ x_np) =", np.linalg.norm(b - A @ x_np))',
  ],
  faze: [
    {
      linii: [1, 14],
      tex: 'Q^T A = R',
      text: { ro: 'triangularizarea ortogonală: reflectorii U_1, …, U_n aduc A la forma superior triunghiulară (Algoritmul QR)', en: 'the orthogonal triangularization: the reflectors U_1, …, U_n bring A to upper triangular form (Algorithm QR)' },
    },
    {
      linii: [15, 20],
      tex: 'd = Q^T b',
      text: { ro: 'aceiași reflectori, aplicați în aceeași ordine termenului liber b', en: 'the same reflectors, applied in the same order to the right-hand side b' },
    },
    {
      linii: [21, 24],
      tex: "R' x = d'",
      text: { ro: 'sistemul superior triunghiular din primele n linii, prin substituție înapoi; norma restului lui d este reziduul minim', en: 'the upper triangular system of the first n rows, by back substitution; the norm of the rest of d is the minimal residual' },
    },
  ],
  sursa: `${SURSA_QR}
pentru k = 1 : n
    t ← a_kk    % pe slide: "t = a_kk = 0"
    a_kk ← u_kk = β_k
    ν ← (Σ_{i=k}^{m} u_ik b_i) / β_k
    b_i ← b_i - ν u_ik, i = k : m
    a_kk ← t
fie x[n]
pentru k = n : -1 : 1
    x_k ← (b_k - Σ_{j=k+1}^{n} a_kj x_j) / a_kk
r ← ‖b(n+1:m)‖    % din slide-ul de dinainte`,
  intrari: [
    { nume: 'A', tip: 'matrice', exemplu: [[2, 3], [-1, 1], [2, -1]], descriere: { ro: 'm × n, cu m > n și coloane liniar independente', en: 'm × n, with m > n and linearly independent columns' }, natura: 'coloaneIndependente' },
    { nume: 'b', tip: 'vector', exemplu: [1, 2, 3], descriere: { ro: 'lungime m', en: 'length m' }, dimensiune: ['A', 'linii'] },
  ],
  liniaInPlus: true,
  invariant: 'qr',
  vederi: 'qr',
  geometrie: 'cmmp',
  contraexemple: [
    {
      titlu: { ro: 'coloane dependente', en: 'dependent columns' },
      explicatie: {
        ro: 'A doua coloană este zero, deci coloanele nu sunt liniar independente și soluția CMMP nu este unică (teorema de pe slide-ul "Rezolvarea problemei CMMP: m > n": soluție unică exact când A este monică). La pasul 2 nu mai este nimic de anulat (σ = 0): reflectorul U_2 nu se construiește, β_2 rămâne 0, iar aplicarea lui pe b împarte la β_2 = 0 și rularea se oprește acolo; R are oricum r_22 = 0, deci nici substituția înapoi nu ar putea împărți la el.',
        en: 'The second column is zero, so the columns are not linearly independent and the least squares solution is not unique (the theorem on the slide "Rezolvarea problemei CMMP: m > n": a unique solution exactly when A has independent columns). At step 2 there is nothing left to annihilate (σ = 0): the reflector U_2 is not built, β_2 stays 0, and applying it to b divides by β_2 = 0, so the run stops there; R has r_22 = 0 anyway, so back substitution could not divide by it either.',
      },
      valori: { A: [[1, 0], [2, 0], [2, 0]], b: [1, 2, 3] },
      final: 'eroare',
    },
  ],
  verifica: (d) => {
    const A = matrice(d, 'A', 'intrari')
    const b = vector(d, 'b', 'intrari')
    const x = vector(d, 'x', 'stare')
    const rez = vectorDin(diferenta(b, matvec(A, x)))
    const ortogonal = normaMax(matvec(transpusa(A), rez).d) / scara(b.d)
    const r = d.scalari.r ?? Number.NaN
    return [
      ...verificaQR(d),
      { text: { ro: 'Aᵀ(b - Ax), reziduul e ortogonal pe Im A', en: 'Aᵀ(b - Ax), the residual is orthogonal to Im A' }, fel: 'reziduu', valoare: ortogonal },
      { text: { ro: '‖b - Ax‖ față de r', en: '‖b - Ax‖ against r' }, fel: 'reziduu', valoare: Math.abs(norma2(rez.d) - r) / scara(b.d) },
    ]
  },
  teste: {
    forme: [{ A: [3, 2], b: [3, 1] }, { A: [5, 3], b: [5, 1] }, { A: [4, 1], b: [4, 1] }],
    cost: { intrari: (n, r) => ({ A: gen.aleatoare(2 * n, n, r), b: gen.vector(2 * n, r) }), ordin: 3 },
    invariant: { intrari: (r) => ({ A: gen.cuNatura('coloaneIndependente', [6, 3], r), b: gen.nenul(6, r) }), pasi: 3 },
  },
}

export default alg

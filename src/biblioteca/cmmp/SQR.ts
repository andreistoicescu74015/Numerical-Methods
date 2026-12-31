import { diferenta, matvec, norma2, normaMax, transpusa } from '../../motor/numeric'
import { vectorDin } from '../../motor/valori'
import { matrice, scara, vector, verificaQR } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { dif } from '../comun'
import { factoriQR, invariantQR } from '../factori'
import type { Fisa } from '../fisa'
import * as gen from '../generatoare'
import { ALGORITM_QR, DEOSEBIRI_QR, ETAPE_QR, SURSA_QR, TRADUCERI_QR, TRIANGULARIZARE, VARIABILE_QR, reflectorulPasului, triangularizare } from './_comun'

const ALGORITM: Sursa = { doc: 'slide', curs: 'IV', titlu: 'Calculul solutiei CMMP: m > n' }
const TEOREMA: Sursa = { doc: 'slide', curs: 'IV', titlu: 'Rezolvarea problemei CMMP: m > n' }
const EXEMPLU: Sursa = { doc: 'slide', curs: 'IV', titlu: 'Problema CMMP - exemplul 1' }
const ALGORITM_CARTE: Sursa = { doc: 'carte', loc: 'Algoritmul 3.8' }

const fisa: Fisa = {
  id: 'SQR',
  capitol: 'cmmp',
  grup: 'cmmp',
  ordine: 10,
  fel: 'direct',
  problema: 'cmmp',
  titlu: { ro: 'SQR, cele mai mici pătrate (CMMP)', en: 'SQR, least squares (CMMP)' },
  nume: { ro: 'SQR', en: 'SQR' },
  rezumat: { ro: 'x cu ‖b − Ax‖ minimă, pentru m > n, din QᵀA = R', en: 'the x with ‖b − Ax‖ minimal, for m > n, from QᵀA = R' },
  descriere: {
    ro: 'Pentru un sistem cu mai multe ecuații decât necunoscute (m > n), găsește x care face reziduul ‖b − Ax‖ cât mai mic. Întâi triangularizează A cu algoritmul QR, apoi aplică aceiași reflectori pe b (d = Qᵀb) și rezolvă sistemul superior triunghiular format din primele n linii. Norma părții rămase din d, r = ‖d(n+1 : m)‖, este reziduul minim. Produsul AᵀA nu se formează, pentru că, în norma 2, numărul lui de condiționare este pătratul celui al lui A: κ(AᵀA) = κ(A)².',
    en: 'For a system with more equations than unknowns (m > n), finds the x that makes the residual ‖b − Ax‖ as small as possible. It first triangularizes A with algorithm QR, then applies the same reflectors to b (d = Qᵀb) and solves the upper triangular system formed by the first n rows. The norm of the remaining part of d, r = ‖d(n+1 : m)‖, is the minimal residual. The product AᵀA is not formed, because, in the 2-norm, its condition number is the square of that of A: κ(AᵀA) = κ(A)².',
  },
  precizie: {
    ro: 'x calculat este soluția exactă a aceleiași probleme cu A și b schimbate relativ cu cel mult de ordinul m n ε_M, unde ε_M este precizia mașinii. Când A este rău condiționată, el poate fi totuși departe de soluția adevărată.',
    en: 'The computed x is the exact solution of the same problem with A and b changed, relatively, by at most the order of m n ε_M, where ε_M is the machine precision. When A is ill conditioned, it can still be far from the true solution.',
  },
  echivalent: [
    {
      apel: 'numpy.linalg.lstsq(A, b, rcond=None)',
      diferenta: {
        ro: 'Întoarce, pe lângă x, suma pătratelor reziduurilor, adică r², rangul și valorile singulare ale lui A. Dacă A are coloane liniar dependente, nu se oprește: dă soluția de normă minimă, iar lista reziduurilor este goală.',
        en: 'It returns, besides x, the sum of squared residuals, that is r², the rank and the singular values of A. If A has linearly dependent columns, it does not stop: it gives the solution of minimal norm, and the list of residuals is empty.',
      },
    },
  ],

  surse: [
    { ...ALGORITM, ce: 'pseudocod' },
    { ...ALGORITM_QR, ce: 'teorie', pentru: { ro: 'Triangularizarea', en: 'The triangularization' } },
    { ...TEOREMA, ce: 'teorie', pentru: { ro: 'Când este soluția unică', en: 'When the solution is unique' } },
    { doc: 'carte', loc: 'Propoziția 3.5', ce: 'teorie', pentru: { ro: 'κ(AᵀA) = κ(A)²', en: 'κ(AᵀA) = κ(A)²' } },
    { doc: 'carte', loc: 'relația (3.153)', ce: 'teorie', pentru: { ro: 'Stabilitatea', en: 'Stability' } },
    { ...TRIANGULARIZARE, ce: 'cost', pentru: { ro: 'Costul triangularizării', en: 'The cost of the triangularization' } },
    { ...ALGORITM_CARTE, ce: 'cost', pentru: { ro: 'Costul rezolvării', en: 'The cost of the solution' } },
  ],
  fataDeSursa: [
    {
      linii: [1, 14],
      text: {
        ro: 'Întâi este scris întreg algoritmul QR, desfășurat. În curs, SQR pornește de la ieșirea lui.',
        en: 'The whole algorithm QR is written first, unfolded. In the course, SQR starts from its output.',
      },
    },
    ...DEOSEBIRI_QR,
    {
      linii: [15, 15],
      text: {
        ro: 'În curs, algoritmul este dat pentru m ≥ n; corect este m > n. La m = n, algoritmul QR din curs calculează doar s = n − 1 reflectori, iar bucla ar citi β_n, care nu există.',
        en: 'In the course, the algorithm is given for m ≥ n; the correct condition is m > n. For m = n, algorithm QR of the course computes only s = n − 1 reflectors, and the loop would read β_n, which does not exist.',
      },
      greseala: ALGORITM,
    },
    {
      linii: [16, 16],
      text: {
        ro: 'În curs scrie t = a_kk = 0; corect este t = a_kk, valoarea pe care ultima linie din buclă o pune la loc.',
        en: 'The course writes t = a_kk = 0; the correct form is t = a_kk, the value that the last line of the loop puts back.',
      },
      greseala: ALGORITM,
    },
    {
      linii: [18, 18],
      text: {
        ro: 'Cartea cursului cere doar ca A să aibă coloanele liniar independente, deci și o matrice pătrată nesingulară. La m = n ea ia însă β_n = 0, iar la k = n se împarte la el; corect este să se sară peste pașii cu β_k = 0.',
        en: 'The course book only asks A to have linearly independent columns, so a square nonsingular matrix as well. For m = n, however, it takes β_n = 0, and at k = n the division is by it; the correct way is to skip the steps with β_k = 0.',
      },
      greseala: ALGORITM_CARTE,
    },
    {
      linii: [21, 21],
      text: {
        ro: 'Linie adăugată: declarația vectorului x, de lungime n.',
        en: 'Added line: the declaration of the vector x, of length n.',
      },
    },
    {
      linii: [24, 24],
      text: {
        ro: 'Linie adăugată: r, norma reziduului minim. În curs ea apare în deducerea algoritmului, ca ‖d″‖.',
        en: 'Added line: r, the norm of the minimal residual. In the course it appears in the derivation of the algorithm, as ‖d″‖.',
      },
    },
    {
      text: {
        ro: 'În curs, exemplul dă x* = (0.65, 0.003), pentru că lucrează cu Qᵀ scrisă cu două zecimale; corect este x* = (2/3, 0).',
        en: 'In the course, the example gives x* = (0.65, 0.003), because it works with Qᵀ written with two decimals; the correct solution is x* = (2/3, 0).',
      },
      greseala: EXEMPLU,
    },
  ],

  sursa: `${SURSA_QR}
pentru k = 1 : n
    t ← a_kk    % r_kk, pus deoparte
    a_kk ← u_kk = β_k
    ν ← (Σ_{i=k}^{m} u_ik b_i) / β_k
    b_i ← b_i - ν u_ik, i = k : m
    a_kk ← t
fie x[n]
pentru k = n : -1 : 1
    x_k ← (b_k - Σ_{j=k+1}^{n} a_kj x_j) / a_kk
r ← ‖b(n+1:m)‖`,
  traduceri: { ...TRADUCERI_QR, '% r_kk, pus deoparte': '% r_kk, put aside' },
  variabile: {
    x: { ro: 'soluția în sensul celor mai mici pătrate', en: 'the least squares solution' },
    r: { ro: 'norma reziduului minim, ‖b − Ax‖', en: 'the norm of the minimal residual, ‖b − Ax‖' },
    ...VARIABILE_QR,
    ν: { ro: 'de câte ori se scade u_k din coloana j a lui A sau, în a doua buclă, din b', en: 'how many times u_k is subtracted from column j of A or, in the second loop, from b' },
    t: { ro: 'r_kk, pus deoparte cât timp a_kk ține u_kk = β_k', en: 'r_kk, put aside while a_kk holds u_kk = β_k' },
  },

  intrari: [
    { nume: 'A', tip: 'matrice', descriere: { ro: 'm × n', en: 'm × n' }, ipoteze: [{ natura: 'coloaneIndependente', sursa: TEOREMA }] },
    { nume: 'b', tip: 'vector', descriere: { ro: 'lungime m', en: 'length m' }, dimensiune: ['A', 'linii'] },
  ],
  exemple: [
    {
      id: 'trei-ecuatii',
      titlu: { ro: 'trei ecuații, două necunoscute', en: 'three equations, two unknowns' },
      explicatie: {
        ro: 'QᵀA = [−3 −1; 0 −√10; 0 0] și d = Qᵀb = (−2, 0, √10). Din −3x_1 − x_2 = −2 și −√10 x_2 = 0 rezultă x = (2/3, 0), iar r = √10 ≈ 3.162; zerourile exacte ies aici de ordinul rotunjirilor.',
        en: 'QᵀA = [−3 −1; 0 −√10; 0 0] and d = Qᵀb = (−2, 0, √10). From −3x_1 − x_2 = −2 and −√10 x_2 = 0 it follows that x = (2/3, 0), and r = √10 ≈ 3.162; the exact zeros come out here of the order of the roundings.',
      },
      valori: { A: [[2, 3], [-1, 1], [2, -1]], b: [1, 2, 3] },
      sursa: EXEMPLU,
      final: 'gata',
    },
    {
      id: 'coloane-dependente',
      titlu: { ro: 'coloane dependente', en: 'dependent columns' },
      explicatie: {
        ro: 'A doua coloană este zero, deci coloanele nu sunt liniar independente și x nu este unic. La pasul 2 nu mai este nimic de anulat (σ = 0): β_2 rămâne 0, iar aplicarea reflectorului pe b împarte la el și rularea se oprește. Și r_22 = 0, deci nici substituția înapoi nu ar putea împărți.',
        en: 'The second column is zero, so the columns are not linearly independent and x is not unique. At step 2 there is nothing left to annihilate (σ = 0): β_2 stays 0, and applying the reflector to b divides by it, so the run stops. Also r_22 = 0, so back substitution could not divide either.',
      },
      valori: { A: [[1, 0], [2, 0], [2, 0]], b: [1, 2, 3] },
      final: 'eroare',
    },
    {
      id: 'dependente-fara-oprire',
      titlu: { ro: 'coloane dependente, fără oprire', en: 'dependent columns, with no stop' },
      explicatie: {
        ro: 'A doua coloană este dublul primei, deci în calcul exact r_22 = 0. În dublă precizie iese r_22 ≈ 10⁻¹⁵, iar algoritmul ajunge la capăt fără niciun semnal: x are componente de ordinul 10¹⁵ și 10¹⁴, iar r ≈ 0.447, deși reziduul minim este 1/√2 ≈ 0.707.',
        en: 'The second column is twice the first, so in exact arithmetic r_22 = 0. In double precision r_22 comes out ≈ 10⁻¹⁵, and the algorithm runs to the end with no signal: x has components of the order of 10¹⁵ and 10¹⁴, and r ≈ 0.447, although the minimal residual is 1/√2 ≈ 0.707.',
      },
      valori: { A: [[1, 2], [1, 2], [2, 4]], b: [1, 2, 3] },
      final: 'altRezultat',
    },
    {
      id: 'gramian-singular',
      titlu: { ro: 'cu 4 cifre, AᵀA ar fi singulară', en: 'with 4 digits, AᵀA would be singular' },
      explicatie: {
        ro: 'Soluția exactă este (1, 2). Cu 4 cifre, SQR dă x = (1.001, 1.999). Cu aceleași 4 cifre, 1 + 0.01² = 1.0001 se rotunjește la 1, deci AᵀA calculată este [1 1; 1 1], singulară, și sistemul AᵀA x = Aᵀb nu mai are soluție unică: în norma 2, κ(A) ≈ 141, dar κ(AᵀA) ≈ 20 000.',
        en: 'The exact solution is (1, 2). With 4 digits, SQR gives x = (1.001, 1.999). With the same 4 digits, 1 + 0.01² = 1.0001 is rounded to 1, so the computed AᵀA is [1 1; 1 1], singular, and the system AᵀA x = Aᵀb no longer has a unique solution: in the 2-norm, κ(A) ≈ 141, but κ(AᵀA) ≈ 20 000.',
      },
      valori: { A: [[1, 1], [0.01, 0], [0, 0.01]], b: [3, 0.01, 0.02] },
      cifre: 4,
      final: 'gata',
    },
  ],
  iesiri: ['x', 'r'],

  cost: { ro: '≈ 2(mn² − n³/3) flopi pentru triangularizare, plus ≈ 4mn − n² pentru b și substituție', en: '≈ 2(mn² − n³/3) flops for the triangularization, plus ≈ 4mn − n² for b and the substitution' },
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
      matrice: reflectorulPasului,
    },
    {
      linii: [21, 23],
      tex: 'R\' x = d\', \\qquad d\' = d(1\\!:\\!n)',
      text: {
        ro: 'sistemul superior triunghiular se rezolvă prin substituție înapoi; când coloanele lui A sunt liniar independente, R′ este nesingulară, deci niciun a_kk nu este 0',
        en: 'the upper triangular system is solved by back substitution; when the columns of A are linearly independent, R′ is nonsingular, so no a_kk is 0',
      },
      notiuni: ['substitutie'],
    },
    {
      linii: [24, 24],
      tex: 'r = \\|d\'\'\\| = \\min_x \\|b - Ax\\|, \\qquad d\'\' = d(n+1\\!:\\!m)',
      text: { ro: 'partea lui d pe care niciun x nu o poate anula este reziduul minim', en: 'the part of d that no x can cancel is the minimal residual' },
      notiuni: ['proiectie_cmmp'],
    },
  ],
  faze: [
    {
      linii: [1, 14],
      tex: 'Q^T A = R',
      text: { ro: 'triangularizarea ortogonală: reflectorii U_1, ..., U_n aduc A la forma superior triunghiulară (algoritmul QR)', en: 'the orthogonal triangularization: the reflectors U_1, ..., U_n bring A to upper triangular form (algorithm QR)' },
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
  notiuni: ['cmmp', 'qr', 'gramian', 'conditionare_cmmp', 'stabilitate_inversa'],

  legaturi: [
    {
      cu: 'QR',
      fel: 'continua',
      schimbare: {
        ro: 'Cuprinde algoritmul QR, apoi aplică aceiași reflectori pe b și rezolvă sistemul superior triunghiular R′x = d′.',
        en: 'It contains algorithm QR, then applies the same reflectors to b and solves the upper triangular system R′x = d′.',
      },
      castig: {
        ro: 'După triangularizare, soluția cere doar ≈ 4mn − n² flopi, deci un alt termen liber, cu aceeași matrice A, nu cere o triangularizare nouă.',
        en: 'After the triangularization, the solution takes only ≈ 4mn − n² flops, so another right-hand side, with the same matrix A, needs no new triangularization.',
      },
    },
  ],

  vederi: factoriQR('A', 'β', 't'),
  invariant: invariantQR('A', 'β', TRIANGULARIZARE),
  liniaInPlus: true,

  numpy: [
    'x_np = np.linalg.lstsq(A, b, rcond=None)[0]',
    'print("np.linalg.lstsq =", x_np)',
    dif('{x}', 'x_np'),
    'print("np.linalg.norm(b - A @ x_np) =", np.linalg.norm(b - A @ x_np))',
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
    stricat: ['a_ij - ν u_ik', 'a_ij + ν u_ik'],
  },
}

export default fisa

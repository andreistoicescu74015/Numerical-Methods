import { identitate, produs, transpusa } from '../../motor/numeric'
import { linii, matriceDin, type Matrice } from '../../motor/valori'
import { matrice, reziduu, vector } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { dif } from '../comun'
import { cate, grila, la, matrice as tabel, vector as tablou } from '../factori'
import type { Fisa, Moment } from '../fisa'
import { EXEMPLU_QR, TRIANGULARIZARE, triangularizare } from './_comun'
import { dinQR, reflectorPastrat } from './_reflectori'

const FACTORIZARE: Sursa = { doc: 'slide', curs: 'IV', titlu: 'Factorizarea QR: m ≥ n' }
const CARTE: Sursa = { doc: 'carte', loc: 'secțiunea 3.4' }

// U_p ··· U_s inmultita cu `dreapta`, din coloanele lui A si din β; `dreapta` cu p > s ramane cum este
function cuReflectorii(A: Matrice, beta: number[], p: number, dreapta: Matrice): Matrice {
  const T = transpusa(A)
  let W = dreapta
  for (let k = Math.min(beta.length, A.m, A.n); k >= p; k--) W = produs(reflectorPastrat(linii(T)[k - 1], k, beta[k - 1]), W)
  return W
}
// β cu câte un scalar pentru fiecare reflector: unul care lipsește se reface din coloana k. Din ‖u_k‖² = 2β_k iese
// β_k = 1 + √(1 − r²), cu r norma părții de sub diagonală, deci 2 când acolo sunt doar zerouri. QR lasă β_k = 0 doar când
// norma de la diagonală în jos îi iese 0; atunci nu schimbă coloana, iar norma iese 0 și aici. Altfel a_kk = −σ ≠ 0.
function totBeta(A: Matrice, beta: number[]): number[] {
  const refacut = (k: number) => {
    const [d2, ...sub] = linii(A).slice(k - 1).map((l) => l[k - 1] ** 2)
    const r2 = sub.reduce((s, x) => s + x, 0)
    return d2 + r2 === 0 ? 0 : 1 + Math.sqrt(Math.max(0, 1 - r2))
  }
  return [...beta, ...Array.from({ length: Math.max(0, Math.min(A.m - 1, A.n) - beta.length) }, (_, i) => refacut(beta.length + i + 1))]
}
// primele n coloane ale matricei unitate de ordinul m
const unitateInalta = (m: number, n: number): Matrice => matriceDin(linii(identitate(m)).map((l) => l.slice(0, n)))
// Ce lasa QR din [2 3; −1 1; 2 −1]. −√10, elementul lui R′ pe care algoritmul nu il citeste, are 15 cifre, ca exemplul de
// pornire sa incapa in adresa.
const DATA_DE_QR = [[-3, -1], [-1 / 3, -3.16227766016838], [2 / 3, -2.6 / Math.sqrt(10)]]
const triunghiul = (A: number[][]): number[][] => A.map((l, i) => l.map((x, j) => (j < i ? 0 : x)))

// Dupa c pasi, prima coloana gata este p = n − c + 1; reflectorii folositi sunt U_p, ..., U_s.
const locul = (m: Moment) => {
  const n = tabel(m.intrari, 'A').n
  return { c: m.completi, n, p: n - m.completi + 1, s: tablou(m.intrari, 'β').n }
}

const fisa: Fisa = {
  id: 'GQR',
  capitol: 'cmmp',
  grup: 'triangularizare',
  ordine: 60,
  fel: 'direct',
  problema: 'ortogonalizare',
  titlu: { ro: 'GQR, formarea matricei Q′ din reflectorii lui QR', en: 'GQR, forming the matrix Q′ from the reflectors of QR' },
  nume: { ro: 'GQR', en: 'GQR' },
  rezumat: { ro: 'Q′ din A = Q′R′, din reflectori', en: 'Q′ of A = Q′R′, from reflectors' },
  descriere: {
    ro: 'Algoritmul QR nu formează matricea Q: lasă în coloana k a lui A, sub diagonală, vectorul Householder u_k fără prima lui componentă nenulă, iar pe aceasta, β_k, separat. GQR pornește de la această ieșire, pentru m ≥ n, și scrie în A primele n coloane ale lui Q = U_1 ··· U_s. Ele formează Q′, cu coloane ortonormale, din factorizarea A₀ = Q′R′, unde A₀ este matricea dată lui QR. Se pornește de la primele n coloane ale matricei unitate și se aplică reflectorii în ordine inversă, de la U_s la U_1. La pasul k, coloanele k + 1, ..., n sunt deja înmulțite cu reflectorii de după U_k și primesc reflectorul U_k, iar coloana k, care era e_k, devine e_k − u_k, sau rămâne e_k la un pas fără reflector: când β_k = 0 și, pentru m = n, la k = n. În ordinea aceasta, la pasul k, primele k − 1 coloane ale produsului sunt încă ale matricei unitate și U_k nu le schimbă, deci se calculează doar coloanele k, ..., n. R′, aflată în triunghiul superior al lui A, se pierde: dacă mai este nevoie de ea, se copiază înainte.',
    en: 'Algorithm QR does not form the matrix Q: it leaves in column k of A, below the diagonal, the Householder vector u_k without its first nonzero component, and that component, β_k, separately. GQR starts from this output, for m ≥ n, and writes into A the first n columns of Q = U_1 ··· U_s. They form Q′, with orthonormal columns, of the factorization A₀ = Q′R′, where A₀ is the matrix given to QR. It starts from the first n columns of the identity matrix and applies the reflectors in reverse order, from U_s to U_1. At step k, columns k + 1, ..., n are already multiplied by the reflectors after U_k and receive the reflector U_k, and column k, which was e_k, becomes e_k − u_k, or stays e_k at a step with no reflector: when β_k = 0 and, for m = n, at k = n. In this order, at step k, the first k − 1 columns of the product are still those of the identity matrix and U_k does not change them, so only columns k, ..., n are computed. R′, stored in the upper triangle of A, is lost: if it is still needed, it is copied beforehand.',
  },
  precizie: {
    ro: 'Când reflectorii sunt dați de QR, iar pătratele din normele calculate de el nu sunt nici prea mari, nici prea mici pentru a fi reprezentate cu toate cifrele, coloanele lui Q′ ies ortonormale până la rotunjiri chiar dacă ale lui A₀ sunt aproape dependente: Q′ calculată diferă, în norma Frobenius, de primele n coloane ale unei matrice ortogonale cu cel mult de ordinul m n ε_M √n, unde ε_M este precizia mașinii.',
    en: 'When the reflectors are given by QR, and the squares in the norms it computes are neither too large nor too small to be represented with all their digits, the columns of Q′ come out orthonormal up to rounding even if those of A₀ are close to dependent: the computed Q′ differs, in the Frobenius norm, from the first n columns of an orthogonal matrix by at most the order of m n ε_M √n, where ε_M is the machine precision.',
  },
  echivalent: [
    {
      apel: 'numpy.linalg.qr(A0)',
      diferenta: {
        ro: 'Face și triangularizarea: pornește de la matricea A₀, nu de la reflectori, și întoarce Q′ și R′. Când primele min(m − 1, n) coloane ale lui A₀ sunt liniar independente, Q′ este cea de aici până la semnul coloanelor. Când una dintre ele este combinație liniară a celor dinainte, coloanele lui Q′ de la ea încolo pot fi cu totul altele.',
        en: 'It does the triangularization too: it starts from the matrix A₀, not from the reflectors, and returns Q′ and R′. When the first min(m − 1, n) columns of A₀ are linearly independent, Q′ is the one here up to the sign of its columns. When one of them is a linear combination of the ones before it, the columns of Q′ from that one on can be entirely different.',
      },
    },
    {
      apel: 'scipy.linalg.lapack.dorgqr(V, β)',
      diferenta: {
        ro: 'Face același lucru, dar cu vectorii Householder împărțiți la β_k, ca prima lor componentă să fie 1: V are sub diagonală coloanele lui A împărțite la β_k, pentru β_k ≠ 0.',
        en: 'It does the same thing, but with the Householder vectors divided by β_k, so that their first component is 1: V has below the diagonal the columns of A divided by β_k, for β_k ≠ 0.',
      },
    },
  ],

  surse: [
    { ...TRIANGULARIZARE, ce: 'pseudocod' },
    { ...FACTORIZARE, ce: 'teorie' },
    { ...CARTE, ce: 'teorie', pentru: { ro: 'Ordinea inversă a reflectorilor', en: 'The reverse order of the reflectors' } },
    { doc: 'carte', loc: 'relația (3.150)', ce: 'teorie', pentru: { ro: 'Precizia', en: 'The accuracy' } },
    { doc: 'carte', loc: 'Algoritmul 3.6', ce: 'cost' },
  ],
  fataDeSursa: [
    {
      linii: [1, 1],
      text: {
        ro: 'Linie adăugată: declarația că u_ik se citește din A. În curs o spune antetul algoritmului QR, de la a cărui ieșire pornește GQR.',
        en: 'Added line: the declaration that u_ik is read from A. In the course the header of algorithm QR says it, and GQR starts from its output.',
      },
    },
    {
      linii: [4, 6],
      text: {
        ro: 'Linie adăugată: s, numărul de reflectori. În test intră și condiția k ≤ s: când m = n, la k = n nu este niciun reflector, iar pasul face ce face și pentru β_k = 0.',
        en: 'Added line: s, the number of reflectors. The test also has the condition k ≤ s: when m = n, there is no reflector at k = n, and the step does what it does for β_k = 0 too.',
      },
      greseala: {
        loc: TRIANGULARIZARE,
        scrie: {
          ro: 'În curs, algoritmul GQR este dat pentru "iesirea Alg. QR cu m ≥ n" și are bucla "Pentru k = n : −1 : 1".',
          en: 'In the course, algorithm GQR is given for "iesirea Alg. QR cu m ≥ n" (the output of algorithm QR with m ≥ n) and has the loop "Pentru k = n : −1 : 1" (for k = n : −1 : 1).',
        },
        corect: {
          ro: 'Pentru m = n, algoritmul QR din curs face doar s = n − 1 reflectori, deci bucla ar citi β_n, care nu există. Coloana n este atunci e_n, căreia i se aplică U_(n−1), ..., U_1.',
          en: 'For m = n, algorithm QR of the course makes only s = n − 1 reflectors, so the loop would read β_n, which does not exist. Column n is then e_n, to which U_(n−1), ..., U_1 are applied.',
        },
      },
    },
  ],

  sursa: `U peste A
pentru j = 2 : n
    a_ij ← 0, i = 1 : j-1
s ← lungime(β)
pentru k = n : -1 : 1
    dacă k ≤ s și β_k ≠ 0 atunci    % altfel U_k = I
        a_kk ← u_kk = β_k
        pentru j = k+1 : n
            ν ← (Σ_{i=k}^{m} u_ik a_ij) / β_k
            a_ij ← a_ij - ν u_ik, i = k : m
        a_ik ← -a_ik, i = k : m
        a_kk ← 1 + a_kk
    altfel
        a_ik ← 0, i = k+1 : m
        a_kk ← 1`,
  pastrate: ['u'],
  traduceri: { '% altfel U_k = I': '% otherwise U_k = I' },
  bucla: 5,
  variabile: {
    A: { ro: 'Q′, de tip m × n: primele n coloane ale lui Q', en: 'Q′, of type m × n: the first n columns of Q' },
    s: { ro: 'numărul de reflectori, cel mult m − 1', en: 'the number of reflectors, at most m − 1' },
    ν: { ro: 'ν = u_kᵀ A(:, j) / β_k: de câte ori se scade u_k din coloana j', en: 'ν = u_kᵀ A(:, j) / β_k: how many times u_k is subtracted from column j' },
  },

  intrari: [
    {
      nume: 'A',
      tip: 'matrice',
      descriere: { ro: 'dată de QR, cu vectorii u_k sub diagonală, m × n', en: 'given by QR, with the vectors u_k below the diagonal, m × n' },
      ipoteze: [{ natura: 'inalta', sursa: FACTORIZARE }, { natura: 'iesireQR', sursa: TRIANGULARIZARE }],
      cu: 'β',
      aleator: 'iesireQR',
      vineDin: { algoritm: 'QR', iesire: 'A' },
    },
    {
      nume: 'β',
      tip: 'vector',
      descriere: { ro: 'scalarii reflectorilor, dați de QR', en: 'the scalars of the reflectors, given by QR' },
      ipoteze: [{ natura: 'numarReflectori', sursa: TRIANGULARIZARE }],
      cu: 'A',
      vineDin: { algoritm: 'QR', iesire: 'β' },
    },
  ],
  exemple: [
    {
      id: 'inalta',
      titlu: { ro: 'mai multe linii decât coloane', en: 'more rows than columns' },
      explicatie: {
        ro: 'A și β sunt date de QR pe A₀ = [2 3; −1 1; 2 −1]. La k = 2, coloana 2 devine e_2 − u_2 = (0, −0.569, 0.822). La k = 1 ea primește U_1, cu ν ≈ 0.443, și ajunge (−0.738, −0.422, 0.527), iar coloana 1 devine e_1 − u_1 = (−2/3, 1/3, −2/3). Cu R′ = [−3 −1; 0 −√10], luată de la intrare, Q′R′ = A₀.',
        en: 'A and β are given by QR on A₀ = [2 3; −1 1; 2 −1]. At k = 2, column 2 becomes e_2 − u_2 = (0, −0.569, 0.822). At k = 1 it receives U_1, with ν ≈ 0.443, and turns into (−0.738, −0.422, 0.527), while column 1 becomes e_1 − u_1 = (−2/3, 1/3, −2/3). With R′ = [−3 −1; 0 −√10], taken from the input, Q′R′ = A₀.',
      },
      valori: { A: DATA_DE_QR, β: [5 / 3, 1 + 1.8 / Math.sqrt(10)] },
      sursa: EXEMPLU_QR,
      final: 'gata',
    },
    {
      id: 'patrata',
      titlu: { ro: 'pătrată: un reflector mai puțin decât coloane', en: 'square: one reflector fewer than columns' },
      explicatie: {
        ro: 'A și β sunt date de QR pe A₀ = [2 −1 1; −1 3 0; 2 4 0]. Cum m = n = 3, sunt doar doi reflectori. La k = 3 coloana 3 rămâne e_3, apoi U_2 și U_1 o transformă. Iese Q′ = 1/3 [−2 1 −2; 1 −2 −2; −2 −2 1], care este toată matricea Q, deci este ortogonală.',
        en: 'A and β are given by QR on A₀ = [2 −1 1; −1 3 0; 2 4 0]. Since m = n = 3, there are only two reflectors. At k = 3 column 3 stays e_3, then U_2 and U_1 transform it. The result is Q′ = 1/3 [−2 1 −2; 1 −2 −2; −2 −2 1], which is the whole matrix Q, so it is orthogonal.',
      },
      valori: { A: [[-3, -1, -2 / 3], [-1 / 3, -5, 1 / 3], [2 / 3, 0.8, -2 / 3]], β: [5 / 3, 1.6] },
      final: 'gata',
    },
    {
      id: 'coloana-nula',
      titlu: { ro: 'prima coloană nulă: β_1 = 0', en: 'zero first column: β_1 = 0' },
      explicatie: {
        ro: 'A și β sunt date de QR pe A₀ = [0 1; 0 3; 0 4], unde coloana 1 este nulă, cu tot cu a_11, deci β_1 = 0 și U_1 = I. La k = 2 coloana 2 devine (0, −0.6, −0.8), iar la k = 1 coloana 1 este e_1. Coloanele lui Q′ sunt ortonormale și Q′R′ = A₀, dar ele generează mai mult decât Im A₀, care are dimensiunea 1.',
        en: 'A and β are given by QR on A₀ = [0 1; 0 3; 0 4], where column 1 is zero, a_11 included, so β_1 = 0 and U_1 = I. At k = 2 column 2 becomes (0, −0.6, −0.8), and at k = 1 column 1 is e_1. The columns of Q′ are orthonormal and Q′R′ = A₀, but they generate more than Im A₀, which has dimension 1.',
      },
      valori: { A: [[0, 1], [0, -5], [0, 0.8]], β: [0, 1.6] },
      final: 'gata',
    },
    {
      id: 'lata',
      titlu: { ro: 'mai multe coloane decât linii', en: 'more columns than rows' },
      explicatie: {
        ro: 'A și β sunt date de QR pe A₀ = [3 1 2; 4 3 1]. Q are ordinul m = 2, deci nu are a treia coloană, iar algoritmul se oprește când o caută. Pentru m < n se dau doar primele m coloane ale lui A: [−5 −3; 0.8 1], cu β = (1.6), dă Q = [−0.6 −0.8; −0.8 0.6].',
        en: 'A and β are given by QR on A₀ = [3 1 2; 4 3 1]. Q has order m = 2, so it has no third column, and the algorithm stops when it looks for it. For m < n only the first m columns of A are given: [−5 −3; 0.8 1], with β = (1.6), gives Q = [−0.6 −0.8; −0.8 0.6].',
      },
      valori: { A: [[-5, -3, -2], [0.8, 1, -1]], β: [1.6] },
      final: 'eroare',
    },
    {
      id: 'matricea-initiala',
      titlu: { ro: 'matricea inițială în locul celei date de QR', en: 'the initial matrix in place of the one given by QR' },
      explicatie: {
        ro: 'A este chiar A₀ = [2 3; −1 1; 2 −1], cu β-ul bun. Cu β_1 = 5/3 pe prima poziție, jumătate din pătratul normei coloanei 1 este 3.889, nu 5/3, deci matricele I − u_k u_kᵀ/β_k nu mai sunt ortogonale. Algoritmul ajunge la capăt fără niciun semnal, dar coloana 1 iese (−2/3, 1, −2), cu norma 7/3 în loc de 1.',
        en: 'A is A₀ = [2 3; −1 1; 2 −1] itself, with the right β. With β_1 = 5/3 in the first position, half of the squared norm of column 1 is 3.889, not 5/3, so the matrices I − u_k u_kᵀ/β_k are no longer orthogonal. The algorithm runs to the end with no signal, but column 1 comes out (−2/3, 1, −2), with norm 7/3 instead of 1.',
      },
      valori: { A: [[2, 3], [-1, 1], [2, -1]], β: [5 / 3, 1 + 1.8 / Math.sqrt(10)] },
      final: 'altRezultat',
    },
    {
      id: 'un-beta-lipsa',
      titlu: { ro: 'β mai scurt decât numărul reflectorilor', en: 'β shorter than the number of reflectors' },
      explicatie: {
        ro: 'A este cea din exemplul cu 3 linii și 2 coloane, dar lipsește β_2, deci pasul k = 2 se face ca pentru U_2 = I. Q′ iese din primele două coloane ale lui U_1: ele sunt ortonormale, dar a doua coloană a lui Q′R′ este (−0.387, −3.285, 0.245), nu (3, 1, −1). Rularea ajunge la capăt fără nicio eroare; verificarea reface β_2 din coloana 2 a lui A și arată că Q′ nu este formată din primele două coloane ale produsului celor doi reflectori.',
        en: 'A is the one of the example with 3 rows and 2 columns, but β_2 is missing, so step k = 2 is done as for U_2 = I. Q′ is made of the first two columns of U_1: they are orthonormal, but the second column of Q′R′ is (−0.387, −3.285, 0.245), not (3, 1, −1). The run reaches its end with no error; the check rebuilds β_2 from column 2 of A and shows that Q′ is not made of the first two columns of the product of the two reflectors.',
      },
      valori: { A: DATA_DE_QR, β: [5 / 3] },
      final: 'altRezultat',
    },
  ],
  iesiri: ['A'],

  cost: { ro: '≈ 2(mn² − n³/3) flopi, cât triangularizarea făcută de QR', en: '≈ 2(mn² − n³/3) flops, as much as the triangularization done by QR' },
  estimare: triangularizare,

  forma: "Q' = U_1 U_2 \\cdots U_s \\begin{bmatrix} I_n \\\\ 0 \\end{bmatrix}, \\qquad U_k = I_m - \\dfrac{u_k u_k^T}{\\beta_k}, \\qquad A_0 = Q' R'",
  etape: [
    {
      linii: [2, 3],
      tex: "Q' \\leftarrow \\begin{bmatrix} I_n \\\\ 0 \\end{bmatrix}",
      text: {
        ro: 'deasupra diagonalei se pun zerourile primelor n coloane ale matricei unitate; diagonala și ce este sub ea se scriu abia la pasul fiecărei coloane, pentru că acolo stau încă vectorii u_k',
        en: 'the zeros of the first n columns of the identity matrix are put above the diagonal; the diagonal and what is below it are written only at the step of each column, because the vectors u_k are still there',
      },
      notiuni: ['identitate'],
    },
    {
      linii: [7, 7],
      tex: 'u_{kk} = \\beta_k',
      text: { ro: 'prima componentă nenulă a lui u_k se scrie în A cât se lucrează cu el', en: 'the first nonzero component of u_k is written into A while it is in use' },
    },
    {
      linii: [8, 10],
      tex: "Q'(k\\!:\\!m,\\, j) \\leftarrow Q'(k\\!:\\!m,\\, j) - \\nu\\, u_k(k\\!:\\!m), \\qquad \\nu = \\dfrac{u_k^T Q'(:,\\, j)}{\\beta_k}",
      text: { ro: 'reflectorul U_k aplicat pe coloanele j > k, scrise la pașii dinainte', en: 'the reflector U_k applied to the columns j > k, written at the earlier steps' },
      notiuni: ['reflector'],
    },
    {
      linii: [11, 12],
      tex: "Q'(:,\\, k) = U_k e_k = e_k - u_k",
      text: { ro: 'coloana k devine u_k cu semnul schimbat, plus 1 pe diagonală; pentru ea ν = 1, pentru că u_kk = β_k', en: 'column k becomes u_k with the sign changed, plus 1 on the diagonal; for it ν = 1, because u_kk = β_k' },
    },
    {
      linii: [14, 15],
      tex: "U_k = I: \\quad Q'(:,\\, k) = e_k",
      text: { ro: 'fără reflector la pasul k, coloana este cea a matricei unitate', en: 'with no reflector at step k, the column is that of the identity matrix' },
    },
  ],
  notiuni: ['factorizare_qr', 'baze_qr'],

  legaturi: [
    {
      cu: 'QR',
      fel: 'continua',
      schimbare: {
        ro: 'Pornește de la ieșirea lui QR și înmulțește reflectorii, ca să scrie primele n coloane ale lui Q ca matrice; QR le lasă sub formă de vectori u_k și scalari β_k.',
        en: 'It starts from the output of QR and multiplies the reflectors, to write the first n columns of Q as a matrix; QR leaves them as vectors u_k and scalars β_k.',
      },
      castig: {
        ro: 'GQR dă matricea Q′ scrisă întreagă, dar cu încă ≈ 2(mn² − n³/3) flopi, cât QR. Pentru un produs Qᵀb ea nu este necesară: reflectorii lui QR, aplicați pe rând lui b, ca la SQR, costă ≈ 4mn − 2n² flopi.',
        en: 'GQR gives the matrix Q′ written in full, but with another ≈ 2(mn² − n³/3) flops, as many as QR. For a product Qᵀb it is not needed: the reflectors of QR, applied in turn to b, as in SQR, cost ≈ 4mn − 2n² flops.',
      },
      // matricea de la care a pornit QR: A₀ = U_1 ··· U_s R, cu R in triunghiul superior al intrarii
      intrari: (v) => ({ A: linii(cuReflectorii(matriceDin(v.A as number[][]), v.β as number[], 1, matriceDin(triunghiul(v.A as number[][])))) }),
    },
  ],

  vederi: [
    {
      nume: 'U_k',
      text: { ro: 'matricea I − u_k u_kᵀ/β_k, cu care se înmulțesc coloanele j > k; algoritmul nu o formează', en: 'the matrix I − u_k u_kᵀ/β_k, by which the columns j > k are multiplied; the algorithm never forms it' },
      // vectorul se ia de la intrare: la sfarsitul pasului, in coloana k sta deja coloana lui Q′
      calcul: ({ intrari, scalari: { k } }) => {
        const F = tabel(intrari, 'A')
        return k === undefined || k > F.m ? null : reflectorPastrat(linii(transpusa(F))[k - 1], k, tablou(intrari, 'β').d[k - 1] ?? 0)
      },
    },
    {
      nume: 'Q′',
      text: { ro: 'coloanele deja scrise ale produsului; în celelalte, A ține încă vectorii Householder', en: 'the columns of the product written so far; in the others, A still holds the Householder vectors' },
      calcul: (m) => {
        const S = tabel(m.stare, 'A')
        return grila(S.m, S.n, (i, j) => (j > S.n - m.completi ? la(S, i, j) : null))
      },
    },
    {
      nume: 'R′',
      text: { ro: 'factorul triunghiular lăsat de QR, luat de la intrare: A₀ = Q′R′ la final; în A el se pierde', en: 'the triangular factor left by QR, taken from the input: A₀ = Q′R′ at the end; in A it is lost' },
      calcul: (m) => {
        const F = tabel(m.intrari, 'A')
        return grila(Math.min(F.m, F.n), F.n, (i, j) => (j < i ? 0 : la(F, i, j))).tablou
      },
    },
  ],
  invariant: {
    sursa: CARTE,
    seMentine: {
      text: {
        ro: 'La începutul pasului k, coloanele k + 1, ..., n ale lui A sunt ale produsului Q′_(k+1) = U_(k+1) ··· U_s [I_n; 0]. Reflectorii din el nu schimbă primele k linii, deci coloanele acestea au acolo zerouri, iar coloana k a produsului este încă e_k. Dacă U_k are un vector, instrucțiunea a_ij ← a_ij − ν u_ik îl aplică pe coloanele j > k, doar pe liniile k, ..., m: deasupra lor, u_k are zerouri. Pentru coloana k, ν = u_kᵀe_k/β_k = u_kk/β_k = 1, deci U_k e_k = e_k − u_k; instrucțiunile a_ik ← −a_ik și a_kk ← 1 + a_kk o scriu peste u_k, de care nu mai este nevoie. Dacă U_k = I, coloanele j > k rămân, iar coloana k se scrie e_k. Coloanele k, ..., n sunt astfel ale produsului Q′_k = U_k Q′_(k+1).',
        en: 'At the start of step k, columns k + 1, ..., n of A are those of the product Q′_(k+1) = U_(k+1) ··· U_s [I_n; 0]. The reflectors in it do not change the first k rows, so these columns have zeros there, and column k of the product is still e_k. If U_k has a vector, the instruction a_ij ← a_ij − ν u_ik applies it to the columns j > k, only on rows k, ..., m: above them, u_k has zeros. For column k, ν = u_kᵀe_k/β_k = u_kk/β_k = 1, so U_k e_k = e_k − u_k; the instructions a_ik ← −a_ik and a_kk ← 1 + a_kk write it over u_k, which is no longer needed. If U_k = I, the columns j > k stay, and column k is written as e_k. Columns k, ..., n are thus those of the product Q′_k = U_k Q′_(k+1).',
      },
      formula: "Q'_k = U_k Q'_{k+1}, \\qquad U_k e_k = e_k - u_k",
    },
    tex: (m) => {
      const { c, n, p, s } = locul(m)
      const factori = p > s ? '' : p === s ? `U_{${s}}` : p + 1 === s ? `U_{${p}} U_{${s}}` : `U_{${p}} \\cdots U_{${s}}`
      const produsul = `${factori} \\begin{bmatrix} I_n \\\\ 0 \\end{bmatrix}`
      if (c === 0) return `Q'_{${n + 1}} = \\begin{bmatrix} I_n \\\\ 0 \\end{bmatrix}`
      return c === n ? `A = Q' = ${produsul}` : `A(:,\\, ${p}\\!:\\!${n}) = Q'_{${p}}(:,\\, ${p}\\!:\\!${n}), \\qquad Q'_{${p}} = ${produsul}`
    },
    text: (m) => {
      const { c, n, p, s } = locul(m)
      if (c === 0)
        return {
          ro: 'Nicio coloană nu este încă scrisă: produsul pornește de la primele n coloane ale matricei unitate. Deasupra diagonalei A are deja zerourile lor, iar sub ea stau încă vectorii Householder.',
          en: 'No column is written yet: the product starts from the first n columns of the identity matrix. Above the diagonal A already has their zeros, and below it the Householder vectors are still there.',
        }
      if (c === n) return { ro: 'Toate coloanele sunt gata: A este Q′, adică primele n coloane ale lui Q = U_1 ··· U_s.', en: 'All columns are done: A is Q′, that is the first n columns of Q = U_1 ··· U_s.' }
      const produsul =
        p > s
          ? { ro: 'ale matricei de pornire, pentru că încă nu s-a aplicat niciun reflector', en: 'those of the starting matrix, because no reflector has been applied yet' }
          : p === s
            ? { ro: `ale produsului de până acum, în care a intrat doar reflectorul U_${s}`, en: `those of the product so far, which contains only the reflector U_${s}` }
            : { ro: `ale produsului de până acum, în care au intrat reflectorii de la U_${s} până la U_${p}`, en: `those of the product so far, which contains the reflectors from U_${s} down to U_${p}` }
      return {
        ro: `${cate(c, 'Ultima coloană a lui A este scrisă: elementele ei sunt', 'Ultimele {0} coloane ale lui A sunt scrise: elementele lor sunt')} ${produsul.ro}. ${cate(c, 'Pașii care urmează o mai pot schimba; deasupra liniei', 'Pașii care urmează le mai pot schimba; deasupra liniei')} ${p} ${cate(c, 'are', 'au')} doar zerouri. În celelalte coloane, sub diagonală, stau încă vectorii reflectorilor care urmează.`,
        en: `${cate(c, 'The last column of A is written: its entries are', 'The last {0} columns of A are written: their entries are')} ${produsul.en}. ${cate(c, 'The steps still to come can change it; above row', 'The steps still to come can change them; above row')} ${p} ${cate(c, 'it has', 'they have')} only zeros. In the other columns, below the diagonal, the vectors of the reflectors still to come are kept.`,
      }
    },
    abatere: (m) => {
      const [F, S, beta] = [tabel(m.intrari, 'A'), tabel(m.stare, 'A'), tablou(m.intrari, 'β').d]
      const { p } = locul(m)
      const W = cuReflectorii(F, beta, p, unitateInalta(F.m, F.n))
      // in coloanele de dinaintea lui p: zerouri deasupra diagonalei si, sub ea, ce era la intrare
      const asteptat = (i: number, j: number) => (j >= p ? la(W, i, j) : i < j ? 0 : la(F, i, j))
      let ab = 0
      for (let i = 1; i <= F.m; i++) for (let j = 1; j <= F.n; j++) ab = Math.max(ab, Math.abs(la(S, i, j) - asteptat(i, j)))
      return ab / Math.max(1, ...W.d.map(Math.abs), ...F.d.map(Math.abs))
    },
  },

  // cu o linie in plus β are n componente, cat numara costul la scara
  liniaInPlus: true,

  numpy: [
    '# Q = U_1 U_2 ... U_s, cu fiecare reflector format ca matrice',
    'Q = np.eye(A.shape[0])',
    'for k, b in enumerate(beta):',
    '    u = np.concatenate((np.zeros(k), [b], A[k + 1 :, k]))',
    '    Q = Q if b == 0 else Q @ (np.eye(len(u)) - np.outer(u, u) / b)',
    dif('{A}', 'Q[:, : A.shape[1]]'),
    '# coloanele lui Q′ sunt ortonormale',
    dif('{A}.T @ {A}', 'np.eye(A.shape[1])'),
    "# matricea de la care a pornit QR",
    'print("Q @ R =", {A} @ np.triu(A)[: A.shape[1]], sep="\\n")',
  ],
  verifica: (d) => {
    const [F, Q] = [matrice(d, 'A', 'intrari'), matrice(d, 'A', 'stare')]
    return [
      reziduu({ ro: 'Q′ᵀQ′ față de I', en: 'Q′ᵀQ′ against I' }, produs(transpusa(Q), Q), identitate(Q.n)),
      reziduu({ ro: 'Q′ față de primele n coloane ale produsului celor min(m − 1, n) reflectori, formați ca matrice', en: 'Q′ against the first n columns of the product of the min(m − 1, n) reflectors, formed as matrices' }, Q, cuReflectorii(F, totBeta(F, vector(d, 'β', 'intrari').d), 1, unitateInalta(F.m, F.n))),
    ]
  },
  teste: {
    forme: [{ A: [3, 2] }, { A: [4, 4] }, { A: [5, 3] }, { A: [4, 1] }],
    cost: { intrari: (n, r) => dinQR(2 * n, n, r), ordin: 3 },
    invariant: { intrari: (r) => dinQR(6, 4, r), pasi: 4 },
    stricat: ['a_kk ← 1 + a_kk', 'a_kk ← 1 - a_kk'],
  },
}

export default fisa

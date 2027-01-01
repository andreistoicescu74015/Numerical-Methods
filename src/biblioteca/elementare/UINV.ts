import type { Sursa } from '../../surse'
import { dif } from '../comun'
import type { Fisa } from '../fisa'
import * as gen from '../generatoare'
import { coloaneInversa, invariantInversa, verificaInversaTriunghiulara } from '../inverse'

const ALGORITM: Sursa = { doc: 'carte', loc: 'Algoritmul 1.22' }
const DERIVAREA: Sursa = { doc: 'carte', loc: 'secțiunea 1.9' }

const fisa: Fisa = {
  id: 'UINV',
  capitol: 'elementare',
  grup: 'triunghiulare',
  ordine: 50,
  fel: 'direct',
  problema: 'inversa',
  titlu: { ro: 'UINV, inversa unei matrice superior triunghiulare', en: 'UINV, inverse of an upper triangular matrix' },
  nume: { ro: 'UINV', en: 'UINV' },
  rezumat: { ro: 'U⁻¹, cu U superior triunghiulară', en: 'U⁻¹, with U upper triangular' },
  descriere: {
    ro: 'Calculează X = U⁻¹ când U este superior triunghiulară, cu diagonala nenulă, din egalitatea UX = I. Coloana j a lui X este soluția sistemului U x_j = e_j, unde e_j este coloana j a matricei unitate. Componentele lui e_j de după poziția j sunt 0, deci și ale soluției: X este tot superior triunghiulară. Restul coloanei se află prin substituție înapoi: întâi x_jj = 1 / u_jj, apoi, de jos în sus, fiecare x_ij de deasupra lui, din elementele coloanei j aflate deja. Fiecare element calculat se scrie peste elementul lui U de pe aceeași poziție. Nu se pierde nimic: coloanele se iau de la ultima la prima, iar la coloana j se citesc doar elemente ale lui U din coloanele 1, ..., j; cât timp se calculează coloana j, u_ij este citit doar la calculul lui x_ij, care îi ia apoi locul.',
    en: 'Computes X = U⁻¹ when U is upper triangular with a nonzero diagonal, from the equality UX = I. Column j of X is the solution of the system U x_j = e_j, where e_j is column j of the identity matrix. The components of e_j after position j are 0, so those of the solution are 0 too: X is also upper triangular. The rest of the column is found by back substitution: first x_jj = 1 / u_jj, then, from the bottom up, each x_ij above it, from the entries of column j already found. Every computed entry overwrites the entry of U in the same position. Nothing is lost: the columns are taken from the last to the first, and column j reads only entries of U from the columns 1, ..., j; while column j is being computed, u_ij is read only to compute x_ij, which then takes its place.',
  },
  echivalent: [
    {
      apel: 'scipy.linalg.inv(U, assume_a="upper triangular")',
      diferenta: {
        ro: 'Calculează aceeași inversă, într-o matrice nouă, cu zerouri sub diagonală; U rămâne neschimbată. Argumentul assume_a există din SciPy 1.17.',
        en: 'It computes the same inverse, in a new matrix, with zeros below the diagonal; U stays unchanged. The argument assume_a exists from SciPy 1.17 on.',
      },
    },
    {
      apel: 'scipy.linalg.lapack.dtrtri(U)',
      diferenta: {
        ro: 'Calculează aceeași inversă și întoarce perechea (X, info). Dacă u_ii = 0, nu se oprește cu o eroare: info este primul i cu u_ii = 0, iar X este chiar U.',
        en: 'It computes the same inverse and returns the pair (X, info). If u_ii = 0, it does not stop with an error: info is the first i with u_ii = 0, and X is U itself.',
      },
    },
  ],

  surse: [
    { ...ALGORITM, ce: 'pseudocod' },
    { ...DERIVAREA, ce: 'teorie', pentru: { ro: 'Derivarea', en: 'The derivation' } },
    { doc: 'slide', curs: 'II', titlu: 'Inversarea matricelor triunghiulare', ce: 'teorie', pentru: { ro: 'Ideea, pornind de la LINV', en: 'The idea, starting from LINV' } },
    { doc: 'laborator', nr: 3, loc: 'Algoritmul 3.8', ce: 'teorie', pentru: { ro: 'Același algoritm', en: 'The same algorithm' } },
    { ...ALGORITM, ce: 'cost' },
  ],
  fataDeSursa: [
    {
      linii: [1, 1],
      text: {
        ro: 'Linie adăugată: declarația că elementele lui X se scriu peste U. În cartea cursului, antetul algoritmului spune în cuvinte că inversa se calculează pe loc, în U.',
        en: 'Added line: the declaration that the entries of X are written over U. In the course book, the header of the algorithm says in words that the inverse is computed in place, in U.',
      },
    },
    {
      linii: [4, 5],
      text: {
        ro: 'În laborator, după x_jj urmează "dacă j = 1 atunci stop". Aici linia lipsește: la j = 1, bucla după i nu are nicio trecere.',
        en: 'In the laboratory, x_jj is followed by "dacă j = 1 atunci stop" (if j = 1 then stop). Here the line is missing: at j = 1, the loop over i has no pass.',
      },
    },
  ],

  sursa: `X peste U
pentru j = n : -1 : 1
    u_jj ← x_jj = 1 / u_jj
    pentru i = j-1 : -1 : 1
        u_ij ← x_ij = -(Σ_{k=i+1}^{j} u_ik x_kj) / u_ii`,
  variabile: {
    U: { ro: 'inversa lui U, în triunghiul superior, cu diagonala; sub diagonală rămân elementele de la intrare', en: 'the inverse of U, in the upper triangle, with the diagonal; below the diagonal the entries of the input stay' },
  },

  intrari: [
    {
      nume: 'U',
      tip: 'matrice',
      descriere: { ro: 'n × n', en: 'n × n' },
      ipoteze: [
        { natura: 'superior', sursa: DERIVAREA },
        { natura: 'diagonalaNenula', sursa: DERIVAREA },
      ],
    },
  ],
  exemple: [
    {
      id: 'inversa-3x3',
      titlu: { ro: 'inversă 3 × 3', en: '3 × 3 inverse' },
      explicatie: {
        ro: 'Se începe cu coloana 3: x_33 = 1/4, x_23 = −(2 · 1/4)/3 = −1/6 și x_13 = −(1 · (−1/6) − 1 · 1/4)/2 = 5/24. Coloana 2 este x_22 = 1/3 și x_12 = −(1 · 1/3)/2 = −1/6, iar coloana 1 are doar x_11 = 1/2. U este transpusa matricei cu care pornește LINV, iar inversa ei iese transpusa inversei de acolo: (Lᵀ)⁻¹ = (L⁻¹)ᵀ.',
        en: 'It starts with column 3: x_33 = 1/4, x_23 = −(2 · 1/4)/3 = −1/6 and x_13 = −(1 · (−1/6) − 1 · 1/4)/2 = 5/24. Column 2 is x_22 = 1/3 and x_12 = −(1 · 1/3)/2 = −1/6, and column 1 has only x_11 = 1/2. U is the transpose of the matrix with which LINV starts, and its inverse comes out as the transpose of the inverse there: (Lᵀ)⁻¹ = (L⁻¹)ᵀ.',
      },
      valori: { U: [[2, 1, -1], [0, 3, 2], [0, 0, 4]] },
      final: 'gata',
    },
    {
      id: 'zero-pe-diagonala',
      titlu: { ro: 'element nul pe diagonală', en: 'zero diagonal entry' },
      explicatie: {
        ro: 'u_22 = 0, deci U este singulară și nu are inversă. Algoritmul află x_33 = 1/2 și se oprește la x_23, unde împarte prima dată la u_22.',
        en: 'u_22 = 0, so U is singular and has no inverse. The algorithm finds x_33 = 1/2 and stops at x_23, where it first divides by u_22.',
      },
      valori: { U: [[1, 2, 3], [0, 0, 1], [0, 0, 2]] },
      final: 'eroare',
    },
    {
      id: 'element-sub-diagonala',
      titlu: { ro: 'element nenul sub diagonală', en: 'nonzero entry below the diagonal' },
      explicatie: {
        ro: 'u_21 = 1 nu este citit și nici schimbat, deci se inversează matricea [2 1; 0 3], iar grila ține la sfârșit [1/2 −1/6; 1 1/3]. Inversa matricei scrise este [0.6 −0.2; −0.2 0.4]. Algoritmul ajunge la capăt fără niciun semnal; greșeala se vede în verificare, unde UX este departe de I. INV_GPP se folosește tocmai de asta: apelează UINV pe o matrice care ține sub diagonală multiplicatorii eliminării, iar ei rămân neatinși.',
        en: 'u_21 = 1 is neither read nor changed, so the matrix [2 1; 0 3] is inverted, and the grid holds [1/2 −1/6; 1 1/3] at the end. The inverse of the matrix as written is [0.6 −0.2; −0.2 0.4]. The algorithm reaches the end with no signal; the error shows in the check, where UX is far from I. INV_GPP relies on exactly this: it calls UINV on a matrix that holds the multipliers of the elimination below the diagonal, and they stay untouched.',
      },
      valori: { U: [[2, 1], [1, 3]] },
      final: 'altRezultat',
    },
  ],
  iesiri: ['U'],

  cost: { ro: '(n³ + 2n)/3 ≈ n³/3 flopi', en: '(n³ + 2n)/3 ≈ n³/3 flops' },
  estimare: ({ forme: { U: [n] } }) => (n ** 3 + 2 * n) / 3,

  forma: 'U X = I_n, \\qquad X = U^{-1}',
  etape: [
    {
      linii: [3, 3],
      tex: 'x_{jj} = 1 / u_{jj}',
      text: {
        ro: 'x_jj vine din ecuația j a sistemului U x_j = e_j; ea este u_jj x_jj = 1, pentru că U este superior triunghiulară, iar elementele coloanei j de sub x_jj sunt 0',
        en: 'x_jj comes from equation j of the system U x_j = e_j; it is u_jj x_jj = 1, because U is upper triangular and the entries of column j below x_jj are 0',
      },
      notiuni: ['inversa_triunghiulara', 'baza_standard'],
    },
    {
      linii: [4, 5],
      tex: 'x_{ij} = -\\Bigl(\\sum_{k=i+1}^{j} u_{ik}\\, x_{kj}\\Bigr) / u_{ii}, \\quad i = j-1 : -1 : 1',
      text: {
        ro: 'ecuația i are termenul liber 0 și o singură necunoscută nouă, x_ij; celelalte, x_kj cu k de la i + 1 la j, sunt aflate deja',
        en: 'equation i has the right-hand side 0 and a single new unknown, x_ij; the others, x_kj with k from i + 1 to j, are already found',
      },
      notiuni: ['substitutie'],
    },
  ],
  notiuni: ['triunghiulara', 'identitate', 'memorie', 'flop', 'stabilitate_inversa'],

  legaturi: [
    {
      cu: 'INV_GPP',
      fel: 'structura',
      schimbare: {
        ro: 'U este deja triunghiulară, deci nu mai este nevoie de eliminare, de interschimbări și de vectorii p și g: coloana j a inversei se află direct, prin substituție, de la linia j în sus.',
        en: 'U is already triangular, so elimination, swaps and the vectors p and g are not needed: column j of the inverse is found directly, by substitution, from row j up.',
      },
      castig: {
        ro: 'UINV face (n³ + 2n)/3 flopi, față de 2n³ − 2n² + n la INV_GPP, dar cere ca matricea să fie superior triunghiulară. La n = 3 sunt 11 în loc de 39, la n = 8, 176 în loc de 904, iar când n este mare, de aproximativ șase ori mai puțini.',
        en: 'UINV takes (n³ + 2n)/3 flops, against 2n³ − 2n² + n for INV_GPP, but it requires an upper triangular matrix. That is 11 instead of 39 for n = 3, 176 instead of 904 for n = 8, and about six times fewer when n is large.',
      },
      intrari: { U: 'A' },
    },
    {
      cu: 'LINV',
      fel: 'oglinda',
      schimbare: {
        ro: 'Substituția merge înapoi, nu înainte, iar coloanele se iau de la ultima la prima, nu de la prima la ultima. Cu liniile și coloanele lui U luate în ordine inversă, matricea devine inferior triunghiulară, iar LINV dă, în calcul exact, aceeași inversă, tot cu liniile și coloanele în ordine inversă.',
        en: 'The substitution goes backwards, not forwards, and the columns are taken from the last to the first, not from the first to the last. With the rows and columns of U taken in reverse order, the matrix becomes lower triangular, and LINV gives, in exact arithmetic, the same inverse, also with its rows and columns in reverse order.',
      },
      castig: { ro: 'UINV și LINV au același cost, (n³ + 2n)/3 flopi.', en: 'UINV and LINV have the same cost, (n³ + 2n)/3 flops.' },
    },
  ],

  zerouri: { tablou: 'U', zero: (i, j) => i > j },
  vederi: [coloaneInversa('U', false)],
  invariant: invariantInversa('U', false, DERIVAREA),

  numpy: ['print("np.linalg.inv(U) =", np.linalg.inv(U), sep="\\n")', dif('{U}', 'np.linalg.inv(U)')],
  verifica: (d) => verificaInversaTriunghiulara(d, 'U'),
  teste: {
    cost: { intrari: (n, r) => ({ U: gen.superioara(gen.dominanta(n, r), false) }), ordin: 3, exact: true },
    invariant: { intrari: (r) => ({ U: gen.cuNatura('superior', [5, 5], r) }), pasi: 5 },
    // coloanele luate de la prima la ultima citesc elemente peste care s-a scris deja
    stricat: ['pentru j = n : -1 : 1', 'pentru j = 1 : n'],
  },
}

export default fisa

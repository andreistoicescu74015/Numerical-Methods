import type { Sursa } from '../../surse'
import { dif } from '../comun'
import type { Fisa } from '../fisa'
import * as gen from '../generatoare'
import { coloaneInversa, invariantInversa, verificaInversaTriunghiulara } from '../inverse'

const ALGORITM: Sursa = { doc: 'carte', loc: 'Algoritmul 1.21' }
const DERIVAREA: Sursa = { doc: 'slide', curs: 'II', titlu: 'Inversarea matricelor triunghiulare' }

const fisa: Fisa = {
  id: 'LINV',
  capitol: 'elementare',
  grup: 'triunghiulare',
  ordine: 40,
  fel: 'direct',
  problema: 'inversa',
  titlu: { ro: 'LINV, inversa unei matrice inferior triunghiulare', en: 'LINV, inverse of a lower triangular matrix' },
  nume: { ro: 'LINV', en: 'LINV' },
  rezumat: { ro: 'L⁻¹, cu L inferior triunghiulară', en: 'L⁻¹, with L lower triangular' },
  descriere: {
    ro: 'Calculează X = L⁻¹ când L este inferior triunghiulară, cu diagonala nenulă, din egalitatea LX = I. Coloana j a lui X este soluția sistemului L x_j = e_j, unde e_j este coloana j a matricei unitate. Primele j − 1 componente ale lui e_j sunt 0, deci și ale soluției: X este tot inferior triunghiulară. Restul coloanei se află prin substituție înainte: întâi x_jj = 1 / l_jj, apoi fiecare x_ij de sub el, din elementele coloanei j aflate deja. Fiecare element calculat se scrie peste elementul lui L de pe aceeași poziție. Nu se pierde nimic: coloanele se iau de la prima la ultima, iar la coloana j se citesc doar elemente ale lui L din coloanele j, ..., n; cât timp se calculează coloana j, l_ij este citit doar la calculul lui x_ij, care îi ia apoi locul.',
    en: 'Computes X = L⁻¹ when L is lower triangular with a nonzero diagonal, from the equality LX = I. Column j of X is the solution of the system L x_j = e_j, where e_j is column j of the identity matrix. The first j − 1 components of e_j are 0, so those of the solution are 0 too: X is also lower triangular. The rest of the column is found by forward substitution: first x_jj = 1 / l_jj, then each x_ij below it, from the entries of column j already found. Every computed entry overwrites the entry of L in the same position. Nothing is lost: the columns are taken from the first to the last, and column j reads only entries of L from the columns j, ..., n; while column j is being computed, l_ij is read only to compute x_ij, which then takes its place.',
  },
  echivalent: [
    {
      apel: 'scipy.linalg.inv(L, assume_a="lower triangular")',
      diferenta: {
        ro: 'Calculează aceeași inversă, într-o matrice nouă, cu zerouri deasupra diagonalei; L rămâne neschimbată. Argumentul assume_a există din SciPy 1.17.',
        en: 'It computes the same inverse, in a new matrix, with zeros above the diagonal; L stays unchanged. The argument assume_a exists from SciPy 1.17 on.',
      },
    },
    {
      apel: 'scipy.linalg.lapack.dtrtri(L, lower=1)',
      diferenta: {
        ro: 'Calculează aceeași inversă și întoarce perechea (X, info). Dacă l_ii = 0, nu se oprește cu o eroare: info este primul i cu l_ii = 0, iar X este chiar L.',
        en: 'It computes the same inverse and returns the pair (X, info). If l_ii = 0, it does not stop with an error: info is the first i with l_ii = 0, and X is L itself.',
      },
    },
  ],

  surse: [
    { ...ALGORITM, ce: 'pseudocod' },
    { ...DERIVAREA, ce: 'teorie', pentru: { ro: 'Derivarea și aceleași formule', en: 'The derivation and the same formulas' } },
    { doc: 'laborator', nr: 3, loc: 'Algoritmul 3.7', ce: 'teorie', pentru: { ro: 'Același algoritm', en: 'The same algorithm' } },
    { ...ALGORITM, ce: 'cost' },
  ],
  fataDeSursa: [
    {
      linii: [1, 1],
      text: {
        ro: 'Linie adăugată: declarația că elementele lui X se scriu peste L. În cartea cursului, antetul algoritmului spune în cuvinte că inversa se calculează pe loc, în L.',
        en: 'Added line: the declaration that the entries of X are written over L. In the course book, the header of the algorithm says in words that the inverse is computed in place, in L.',
      },
    },
    {
      linii: [3, 5],
      text: {
        ro: 'Formulele sunt și cele din curs, unde rezultatul este o matrice X, fără să se spună unde se memorează. Aici se scrie peste L, ca în cartea cursului.',
        en: 'The formulas are also those of the course, where the result is a matrix X, without saying where it is stored. Here it overwrites L, as in the course book.',
      },
    },
    {
      linii: [4, 5],
      text: {
        ro: 'În laborator, după x_jj urmează "dacă j = n atunci stop". Aici linia lipsește: la j = n, bucla după i nu are nicio trecere.',
        en: 'In the laboratory, x_jj is followed by "dacă j = n atunci stop" (if j = n then stop). Here the line is missing: at j = n, the loop over i has no pass.',
      },
    },
    {
      greseala: {
        loc: DERIVAREA,
        scrie: {
          ro: 'Despre costul algoritmului LINV, cursul scrie: "Numarul total de operatii este O(n³/3)!".',
          en: 'About the cost of algorithm LINV, the course writes: "Numarul total de operatii este O(n³/3)!" (the total number of operations is O(n³/3)).',
        },
        corect: {
          ro: 'Numărul de operații este ≈ n³/3. O constantă pusă în interiorul lui O nu spune nimic: O(n³/3) și O(n³) înseamnă același lucru.',
          en: 'The number of operations is ≈ n³/3. A constant put inside O says nothing: O(n³/3) and O(n³) mean the same thing.',
        },
      },
    },
  ],

  sursa: `X peste L
pentru j = 1 : n
    l_jj ← x_jj = 1 / l_jj
    pentru i = j+1 : n
        l_ij ← x_ij = -(Σ_{k=j}^{i-1} l_ik x_kj) / l_ii`,
  variabile: {
    L: { ro: 'inversa lui L, în triunghiul inferior, cu diagonala; deasupra diagonalei rămân elementele de la intrare', en: 'the inverse of L, in the lower triangle, with the diagonal; above the diagonal the entries of the input stay' },
  },

  intrari: [
    {
      nume: 'L',
      tip: 'matrice',
      descriere: { ro: 'n × n', en: 'n × n' },
      ipoteze: [
        { natura: 'inferior', sursa: DERIVAREA },
        { natura: 'diagonalaNenula', sursa: { doc: 'carte', loc: 'secțiunea 1.9' } },
      ],
    },
  ],
  exemple: [
    {
      id: 'inversa-3x3',
      titlu: { ro: 'inversă 3 × 3', en: '3 × 3 inverse' },
      explicatie: {
        ro: 'Coloana 1 este x_11 = 1/2, x_21 = −(1 · 1/2)/3 = −1/6 și x_31 = −(−1 · 1/2 + 2 · (−1/6))/4 = 5/24. Coloana 2 este x_22 = 1/3 și x_32 = −(2 · 1/3)/4 = −1/6, iar coloana 3 are doar x_33 = 1/4. Se fac 11 flopi, adică (n³ + 2n)/3 pentru n = 3.',
        en: 'Column 1 is x_11 = 1/2, x_21 = −(1 · 1/2)/3 = −1/6 and x_31 = −(−1 · 1/2 + 2 · (−1/6))/4 = 5/24. Column 2 is x_22 = 1/3 and x_32 = −(2 · 1/3)/4 = −1/6, and column 3 has only x_33 = 1/4. This takes 11 flops, that is (n³ + 2n)/3 for n = 3.',
      },
      valori: { L: [[2, 0, 0], [1, 3, 0], [-1, 2, 4]] },
      final: 'gata',
    },
    {
      id: 'zero-pe-diagonala',
      titlu: { ro: 'element nul pe diagonală', en: 'zero diagonal entry' },
      explicatie: {
        ro: 'l_22 = 0, deci L este singulară și nu are inversă. Algoritmul află x_11 = 1/2 și se oprește la x_21, unde împarte prima dată la l_22.',
        en: 'l_22 = 0, so L is singular and has no inverse. The algorithm finds x_11 = 1/2 and stops at x_21, where it first divides by l_22.',
      },
      valori: { L: [[2, 0, 0], [1, 0, 0], [1, 2, 3]] },
      final: 'eroare',
    },
    {
      id: 'element-deasupra-diagonalei',
      titlu: { ro: 'element nenul deasupra diagonalei', en: 'nonzero entry above the diagonal' },
      explicatie: {
        ro: 'l_12 = 1 nu este citit și nici schimbat, deci se inversează matricea [2 0; 1 3], iar grila ține la sfârșit [1/2 1; −1/6 1/3]. Inversa matricei scrise este [0.6 −0.2; −0.2 0.4]. Algoritmul ajunge la capăt fără niciun semnal; greșeala se vede în verificare, unde LX este departe de I.',
        en: 'l_12 = 1 is neither read nor changed, so the matrix [2 0; 1 3] is inverted, and the grid holds [1/2 1; −1/6 1/3] at the end. The inverse of the matrix as written is [0.6 −0.2; −0.2 0.4]. The algorithm reaches the end with no signal; the error shows in the check, where LX is far from I.',
      },
      valori: { L: [[2, 1], [1, 3]] },
      final: 'altRezultat',
    },
  ],
  iesiri: ['L'],

  cost: { ro: '(n³ + 2n)/3 ≈ n³/3 flopi', en: '(n³ + 2n)/3 ≈ n³/3 flops' },
  estimare: ({ forme: { L: [n] } }) => (n ** 3 + 2 * n) / 3,

  forma: 'L X = I_n, \\qquad X = L^{-1}',
  etape: [
    {
      linii: [3, 3],
      tex: 'x_{jj} = 1 / l_{jj}',
      text: {
        ro: 'x_jj vine din ecuația j a sistemului L x_j = e_j; ea este l_jj x_jj = 1, pentru că L este inferior triunghiulară, iar elementele coloanei j de deasupra lui x_jj sunt 0',
        en: 'x_jj comes from equation j of the system L x_j = e_j; it is l_jj x_jj = 1, because L is lower triangular and the entries of column j above x_jj are 0',
      },
      notiuni: ['inversa_triunghiulara', 'baza_standard'],
    },
    {
      linii: [4, 5],
      tex: 'x_{ij} = -\\Bigl(\\sum_{k=j}^{i-1} l_{ik}\\, x_{kj}\\Bigr) / l_{ii}, \\quad i = j+1 : n',
      text: {
        ro: 'ecuația i are termenul liber 0 și o singură necunoscută nouă, x_ij; celelalte, x_kj cu k de la j la i − 1, sunt aflate deja',
        en: 'equation i has the right-hand side 0 and a single new unknown, x_ij; the others, x_kj with k from j to i − 1, are already found',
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
        ro: 'L este deja triunghiulară, deci nu mai este nevoie de eliminare, de interschimbări și de vectorii p și g: coloana j a inversei se află direct, prin substituție, de la linia j în jos.',
        en: 'L is already triangular, so elimination, swaps and the vectors p and g are not needed: column j of the inverse is found directly, by substitution, from row j down.',
      },
      castig: {
        ro: 'LINV face (n³ + 2n)/3 flopi, față de 2n³ − 2n² + n la INV_GPP, dar cere ca matricea să fie inferior triunghiulară. La n = 3 sunt 11 în loc de 39, la n = 8, 176 în loc de 904, iar când n este mare, de aproximativ șase ori mai puțini.',
        en: 'LINV takes (n³ + 2n)/3 flops, against 2n³ − 2n² + n for INV_GPP, but it requires a lower triangular matrix. That is 11 instead of 39 for n = 3, 176 instead of 904 for n = 8, and about six times fewer when n is large.',
      },
      intrari: { L: 'A' },
    },
  ],

  zerouri: { tablou: 'L', zero: (i, j) => j > i },
  vederi: [coloaneInversa('L', true)],
  invariant: invariantInversa('L', true, DERIVAREA),

  numpy: ['print("np.linalg.inv(L) =", np.linalg.inv(L), sep="\\n")', dif('{L}', 'np.linalg.inv(L)')],
  verifica: (d) => verificaInversaTriunghiulara(d, 'L'),
  teste: {
    cost: { intrari: (n, r) => ({ L: gen.inferioara(gen.dominanta(n, r), false) }), ordin: 3, exact: true },
    invariant: { intrari: (r) => ({ L: gen.cuNatura('inferior', [5, 5], r) }), pasi: 5 },
    stricat: ['-(Σ', '(Σ'],
  },
}

export default fisa

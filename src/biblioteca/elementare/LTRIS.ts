import { matrice, sistem, vector } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { fataDeSolve } from '../comun'
import { invariantInainte } from '../factori'
import type { Fisa } from '../fisa'
import * as gen from '../generatoare'

const ALGORITM: Sursa = { doc: 'slide', curs: 'II', titlu: 'Rezolvarea sistemelor triunghiulare' }

const fisa: Fisa = {
  id: 'LTRIS',
  capitol: 'elementare',
  grup: 'triunghiulare',
  ordine: 10,
  fel: 'direct',
  problema: 'sistemTriunghiular',
  titlu: { ro: 'LTRIS, substituție înainte', en: 'LTRIS, forward substitution' },
  nume: { ro: 'LTRIS', en: 'LTRIS' },
  rezumat: { ro: 'soluția lui Lx = b, cu L inferior triunghiulară', en: 'the solution of Lx = b, with L lower triangular' },
  descriere: {
    ro: 'Rezolvă Lx = b când L este inferior triunghiulară. Prima ecuație are o singură necunoscută, x_1; fiecare ecuație următoare aduce o singură necunoscută nouă, care se află din cele de dinainte. După o factorizare A = LU, sistemul Ax = b se rezolvă în doi pași: întâi Ly = b, prin substituție înainte, apoi Ux = y.',
    en: 'Solves Lx = b when L is lower triangular. The first equation has a single unknown, x_1; each following equation brings one new unknown, found from the ones before it. After a factorization A = LU, the system Ax = b is solved in two steps: first Ly = b, by forward substitution, then Ux = y.',
  },
  echivalent: [
    {
      apel: 'scipy.linalg.solve_triangular(L, b, lower=True)',
      diferenta: {
        ro: 'Fără lower=True, funcția citește doar triunghiul superior al lui L, adică diagonala, și întoarce fără niciun semnal x_i = b_i / l_ii.',
        en: 'Without lower=True, the function reads only the upper triangle of L, that is the diagonal, and returns x_i = b_i / l_ii with no signal.',
      },
    },
  ],

  surse: [
    { ...ALGORITM, ce: 'pseudocod' },
    { doc: 'carte', loc: 'Algoritmul 1.16', ce: 'teorie', pentru: { ro: 'Același algoritm', en: 'The same algorithm' } },
    { doc: 'slide', curs: 'III', titlu: 'Rezolvarea sistemelor liniare utilizand factorizarea LU', ce: 'teorie', pentru: { ro: 'Folosirea după o factorizare', en: 'Use after a factorization' } },
    { ...ALGORITM, ce: 'cost' },
  ],
  fataDeSursa: [
    {
      greseala: {
        loc: { doc: 'slide', curs: 'II', titlu: 'Inversarea matricelor triunghiulare' },
        scrie: {
          ro: 'Pentru sistemul Lx = b, cursul scrie: "In Matlab utilizam comanda x = b/L".',
          en: 'For the system Lx = b, the course writes: "In Matlab utilizam comanda x = b/L" (in MATLAB we use the command x = b/L).',
        },
        corect: {
          ro: 'Comanda este x = L\\b. Cu b vector coloană, cu cel puțin două componente, b/L dă eroare de dimensiuni; pentru un vector linie c, c/L înseamnă cL⁻¹, adică soluția sistemului xL = c.',
          en: 'The command is x = L\\b. With b a column vector with at least two components, b/L gives a dimension error; for a row vector c, c/L means cL⁻¹, that is the solution of the system xL = c.',
        },
      },
    },
    {
      greseala: {
        loc: { doc: 'carte', loc: 'Algoritmul 1.17' },
        scrie: {
          ro: 'La versiunea pe coloane a algoritmului, cartea cursului pune în locul buclei interioare "Saxpy(−x(j), L(j + 1 : n, :), x(j + 1 : n))".',
          en: 'In the column version of the algorithm, the course book puts in place of the inner loop "Saxpy(−x(j), L(j + 1 : n, :), x(j + 1 : n))".',
        },
        corect: {
          ro: 'Al doilea argument este L(j + 1 : n, j), doar coloana j.',
          en: 'The second argument is L(j + 1 : n, j), column j only.',
        },
      },
    },
    {
      greseala: {
        loc: { doc: 'carte', loc: 'Problema 1.26' },
        scrie: {
          ro: 'Despre rezolvarea lui Lx = b cu produse scalare, cartea cursului scrie: "Varianta cu DOT este imediată din algoritmul 1.16 LINV".',
          en: 'About solving Lx = b with dot products, the course book writes: "Varianta cu DOT este imediată din algoritmul 1.16 LINV" (the version with DOT follows at once from Algorithm 1.16 LINV).',
        },
        corect: {
          ro: 'Algoritmul cu numărul acesta este LTRIS; LINV calculează inversa.',
          en: 'The algorithm with this number is LTRIS; LINV computes the inverse.',
        },
      },
    },
    {
      greseala: {
        loc: { doc: 'carte', loc: 'Problema 1.26' },
        scrie: {
          ro: 'Despre rezolvarea lui Lx = b cu operații Saxpy, cartea cursului scrie: "b(k + 1 : n) ← Saxpy(−x_k, L(k + 1 : n, k), b(k + 1, n))".',
          en: 'About solving Lx = b with Saxpy operations, the course book writes: "b(k + 1 : n) ← Saxpy(−x_k, L(k + 1 : n, k), b(k + 1, n))".',
        },
        corect: {
          ro: 'Ultimul argument este b(k + 1 : n), adică toate componentele de la k + 1 la n.',
          en: 'The last argument is b(k + 1 : n), that is all the components from k + 1 to n.',
        },
      },
    },
  ],

  sursa: `x ← b
pentru i = 1 : n
    pentru j = 1 : i-1
        x_i ← x_i - l_ij x_j
    x_i ← x_i / l_ii`,
  variabile: {
    x: { ro: 'soluția sistemului; până la pasul i, x_i ține b_i', en: 'the solution of the system; until step i, x_i holds b_i' },
  },

  intrari: [
    {
      nume: 'L',
      tip: 'matrice',
      descriere: { ro: 'n × n', en: 'n × n' },
      ipoteze: [
        { natura: 'inferior', sursa: ALGORITM },
        { natura: 'diagonalaNenula', sursa: { doc: 'carte', loc: 'secțiunea 1.9' } },
      ],
    },
    { nume: 'b', tip: 'vector', descriere: { ro: 'lungime n, termenul liber', en: 'length n, the right-hand side' }, dimensiune: ['L', 'linii'] },
  ],
  exemple: [
    {
      id: 'trei-ecuatii',
      titlu: { ro: 'trei ecuații', en: 'three equations' },
      explicatie: {
        ro: 'Prima ecuație dă x_1 = 2/2 = 1, a doua x_2 = (7 − 1)/3 = 2, iar a treia x_3 = (9 + 1 − 4)/4 = 1.5. Se fac 9 flopi, adică n² pentru n = 3.',
        en: 'The first equation gives x_1 = 2/2 = 1, the second x_2 = (7 − 1)/3 = 2, and the third x_3 = (9 + 1 − 4)/4 = 1.5. This takes 9 flops, that is n² for n = 3.',
      },
      valori: { L: [[2, 0, 0], [1, 3, 0], [-1, 2, 4]], b: [2, 7, 9] },
      final: 'gata',
    },
    {
      id: 'zero-pe-diagonala',
      titlu: { ro: 'element nul pe diagonală', en: 'zero diagonal entry' },
      explicatie: {
        ro: 'l_22 = 0, deci L este singulară. Cu x_1 = 1, a doua ecuație rămâne 0 · x_2 = 0: ea nu mai conține necunoscuta x_2, iar algoritmul se oprește la împărțirea la l_22.',
        en: 'l_22 = 0, so L is singular. With x_1 = 1, the second equation becomes 0 · x_2 = 0: it no longer contains the unknown x_2, and the algorithm stops at the division by l_22.',
      },
      valori: { L: [[2, 0, 0], [1, 0, 0], [1, 2, 3]], b: [2, 1, 6] },
      final: 'eroare',
    },
    {
      id: 'element-deasupra-diagonalei',
      titlu: { ro: 'element nenul deasupra diagonalei', en: 'nonzero entry above the diagonal' },
      explicatie: {
        ro: 'l_12 = 1 nu este citit niciodată, deci se rezolvă sistemul cu matricea [2 0; 1 3], iar x iese (2, 1). Soluția sistemului scris este (1.4, 1.2). Algoritmul ajunge la capăt fără niciun semnal; greșeala se vede în reziduul relativ ‖b − Lx‖∞ / ‖b‖∞, 0.2 în loc de 0.',
        en: 'l_12 = 1 is never read, so the system with the matrix [2 0; 1 3] is solved, and x comes out (2, 1). The solution of the system as written is (1.4, 1.2). The algorithm reaches the end with no signal; the error shows in the relative residual ‖b − Lx‖∞ / ‖b‖∞, 0.2 instead of 0.',
      },
      valori: { L: [[2, 1], [1, 3]], b: [4, 5] },
      final: 'altRezultat',
    },
  ],
  iesiri: ['x'],

  cost: { ro: 'n² flopi', en: 'n² flops' },
  estimare: (x) => x.forme.L[0] ** 2,

  forma: 'L x = b',
  etape: [
    {
      linii: [1, 1],
      tex: 'x \\leftarrow b',
      text: { ro: 'x pornește ca o copie a lui b, care rămâne neschimbat', en: 'x starts as a copy of b, which stays unchanged' },
    },
    {
      linii: [3, 4],
      tex: 'x_i \\leftarrow b_i - L(i,\\, 1\\!:\\!i-1)\\; x(1\\!:\\!i-1)',
      text: { ro: 'din b_i se scad necunoscutele deja aflate, înmulțite cu elementele liniei i', en: 'the unknowns already found, times the entries of row i, are subtracted from b_i' },
      notiuni: ['substitutie'],
    },
    {
      linii: [5, 5],
      tex: 'x_i \\leftarrow x_i / l_{ii}',
      text: { ro: 'împărțirea la elementul diagonal dă necunoscuta i', en: 'dividing by the diagonal entry gives unknown i' },
    },
  ],
  notiuni: ['triunghiulara', 'sistem_liniar', 'flop', 'inversa_triunghiulara', 'stabilitate_inversa'],

  legaturi: [],

  invariant: invariantInainte('L', 'x', 'b', ALGORITM),
  ecuatie: { A: 'L', x: 'x', b: 'b', linie: 'i' },
  conditionare: { matrice: 'L', citit: 'inferior', exemple: ['D'] },

  numpy: fataDeSolve('L', '{x}'),
  verifica: (d) => [sistem(matrice(d, 'L', 'intrari'), vector(d, 'x', 'stare'), vector(d, 'b', 'intrari'), 'L')],
  teste: {
    cost: { intrari: (n, r) => ({ L: gen.inferioara(gen.dominanta(n, r), false), b: gen.vector(n, r) }), ordin: 2, exact: true },
    invariant: { intrari: (r) => ({ L: gen.cuNatura('inferior', [5, 5], r), b: gen.nenul(5, r) }), pasi: 5 },
    stricat: ['x_i - l_ij x_j', 'x_i + l_ij x_j'],
  },
}

export default fisa

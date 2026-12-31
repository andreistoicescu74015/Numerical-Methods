import { matrice, sistem, vector } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { fataDeSolve } from '../comun'
import { invariantInapoi } from '../factori'
import type { Fisa } from '../fisa'
import * as gen from '../generatoare'

const ALGORITM: Sursa = { doc: 'slide', curs: 'II', titlu: 'Rezolvarea sistemelor triunghiulare' }

const fisa: Fisa = {
  id: 'UTRIS',
  capitol: 'elementare',
  grup: 'triunghiulare',
  ordine: 20,
  fel: 'direct',
  problema: 'sistemTriunghiular',
  titlu: { ro: 'UTRIS, substituție înapoi', en: 'UTRIS, back substitution' },
  nume: { ro: 'UTRIS', en: 'UTRIS' },
  rezumat: { ro: 'soluția lui Ux = b, cu U superior triunghiulară', en: 'the solution of Ux = b, with U upper triangular' },
  descriere: {
    ro: 'Rezolvă Ux = b când U este superior triunghiulară, de jos în sus: ultima ecuație dă x_n, apoi fiecare ecuație de deasupra aduce o singură necunoscută nouă. Este ultimul pas când un sistem este adus întâi la forma superior triunghiulară, prin eliminare gaussiană sau prin triangularizare ortogonală.',
    en: 'Solves Ux = b when U is upper triangular, from the bottom up: the last equation gives x_n, then each equation above it brings one new unknown. It is the last step when a system is first brought to upper triangular form, by Gaussian elimination or by orthogonal triangularization.',
  },
  echivalent: [{ apel: 'scipy.linalg.solve_triangular(U, b)' }],

  surse: [
    { ...ALGORITM, ce: 'pseudocod' },
    { doc: 'carte', loc: 'Algoritmul 1.18', ce: 'teorie', pentru: { ro: 'Același algoritm', en: 'The same algorithm' } },
    { doc: 'carte', loc: 'secțiunea 1.9', ce: 'cost' },
  ],
  fataDeSursa: [
    {
      greseala: {
        loc: ALGORITM,
        scrie: {
          ro: 'Cursul scrie: "prima ecuatie: x_n = b_n/U_nn".',
          en: 'The course writes: "prima ecuatie: x_n = b_n/U_nn" (first equation: x_n = b_n/U_nn).',
        },
        corect: {
          ro: 'Ea este ultima ecuație a sistemului; este prima doar în ordinea în care se rezolvă ecuațiile.',
          en: 'It is the last equation of the system; it is the first only in the order in which the equations are solved.',
        },
      },
    },
    {
      greseala: {
        loc: { doc: 'carte', loc: 'secțiunea 1.9' },
        scrie: {
          ro: 'Cartea cursului scrie: "Vom apela acest algoritm prin x = UTRIS(L, b)".',
          en: 'The course book writes: "Vom apela acest algoritm prin x = UTRIS(L, b)" (we will call this algorithm by x = UTRIS(L, b)).',
        },
        corect: {
          ro: 'Apelul este x = UTRIS(U, b), cu matricea superior triunghiulară.',
          en: 'The call is x = UTRIS(U, b), with the upper triangular matrix.',
        },
      },
    },
    {
      greseala: {
        loc: { doc: 'carte', loc: 'Algoritmul 1.19' },
        scrie: {
          ro: 'La versiunea pe coloane a algoritmului, cartea cursului numerotează la fel cele două instrucțiuni din bucla pe j: "1. x_j ← x_j/u_jj" și "1. Pentru i = 1 : j − 1".',
          en: 'In the column version of the algorithm, the course book gives the same number to the two instructions in the loop over j: "1. x_j ← x_j/u_jj" and "1. Pentru i = 1 : j − 1" (for i = 1 : j − 1).',
        },
        corect: {
          ro: 'Numărul celei de-a doua instrucțiuni este 2.',
          en: 'The number of the second instruction is 2.',
        },
      },
    },
    {
      greseala: {
        loc: { doc: 'seminar', nr: 2, loc: 'secțiunea 2.5' },
        scrie: {
          ro: 'Comentariul programului MATLAB UTRIS din seminar spune: "Fiind data o matrice superior triunghiulara patratica A (nxn) si un vector b, algoritmul calculeaza sistemul liniar Ax=b".',
          en: 'The comment of the MATLAB program UTRIS in the seminar says: "Fiind data o matrice superior triunghiulara patratica A (nxn) si un vector b, algoritmul calculeaza sistemul liniar Ax=b" (given a square upper triangular matrix A (nxn) and a vector b, the algorithm computes the linear system Ax=b).',
        },
        corect: {
          ro: 'Matricea pe care o primește programul este U, deci sistemul rezolvat este Ux = b.',
          en: 'The matrix the program receives is U, so the system solved is Ux = b.',
        },
      },
    },
    {
      greseala: {
        loc: { doc: 'seminar', nr: 2, loc: 'secțiunea 2.5' },
        scrie: {
          ro: 'În programul MATLAB UTRIS din seminar, x este făcut element cu element de "x(i) = s/U(i,i);" și iese vector linie, deci produsul U*x dă eroare de dimensiuni.',
          en: 'In the MATLAB program UTRIS in the seminar, x is built entry by entry by "x(i) = s/U(i,i);" and comes out as a row vector, so the product U*x gives a dimension error.',
        },
        corect: {
          ro: 'Înaintea buclei, x trebuie declarat ca vector coloană cu n componente.',
          en: 'Before the loop, x must be declared as a column vector with n components.',
        },
      },
    },
    {
      greseala: {
        loc: { doc: 'seminar', nr: 2, loc: 'secțiunea 2.5' },
        scrie: {
          ro: 'Când b nu are atâtea componente câte linii are U, programul MATLAB UTRIS din seminar se oprește cu mesajul "Nu exista solutie pentru", rămas neterminat.',
          en: 'When b does not have as many components as U has rows, the MATLAB program UTRIS in the seminar stops with the message "Nu exista solutie pentru" (there is no solution for), left unfinished.',
        },
        corect: {
          ro: 'Motivul opririi este lungimea greșită a lui b.',
          en: 'The reason for the stop is the wrong length of b.',
        },
      },
    },
    {
      greseala: {
        loc: { doc: 'seminar', nr: 2, loc: 'secțiunea 2.5' },
        scrie: {
          ro: 'Când U nu este pătrată, programul MATLAB UTRIS din seminar scrie: "x = [ ];%x devine o matrice nula".',
          en: 'When U is not square, the MATLAB program UTRIS in the seminar writes: "x = [ ];%x devine o matrice nula" (x becomes a zero matrix).',
        },
        corect: {
          ro: 'În MATLAB, [ ] este matricea vidă, cu 0 linii și 0 coloane, nu o matrice nulă.',
          en: 'In MATLAB, [ ] is the empty matrix, with 0 rows and 0 columns, not a zero matrix.',
        },
      },
    },
  ],

  sursa: `x ← b
pentru i = n : -1 : 1
    pentru j = i+1 : n
        x_i ← x_i - u_ij x_j
    x_i ← x_i / u_ii`,
  variabile: {
    x: { ro: 'soluția sistemului; până la pasul i, x_i ține b_i', en: 'the solution of the system; until step i, x_i holds b_i' },
  },

  intrari: [
    {
      nume: 'U',
      tip: 'matrice',
      descriere: { ro: 'n × n', en: 'n × n' },
      ipoteze: [
        { natura: 'superior', sursa: ALGORITM },
        { natura: 'diagonalaNenula', sursa: { doc: 'carte', loc: 'secțiunea 1.9' } },
      ],
    },
    { nume: 'b', tip: 'vector', descriere: { ro: 'lungime n, termenul liber', en: 'length n, the right-hand side' }, dimensiune: ['U', 'linii'] },
  ],
  exemple: [
    {
      id: 'trei-ecuatii',
      titlu: { ro: 'trei ecuații', en: 'three equations' },
      explicatie: {
        ro: 'Ultima ecuație dă x_3 = 8/4 = 2, a doua x_2 = (11 − 4)/3 = 7/3, iar prima x_1 = (3 − 7/3 + 2)/2 = 4/3. Se fac 9 flopi, adică n² pentru n = 3.',
        en: 'The last equation gives x_3 = 8/4 = 2, the second x_2 = (11 − 4)/3 = 7/3, and the first x_1 = (3 − 7/3 + 2)/2 = 4/3. This takes 9 flops, that is n² for n = 3.',
      },
      valori: { U: [[2, 1, -1], [0, 3, 2], [0, 0, 4]], b: [3, 11, 8] },
      final: 'gata',
    },
    {
      id: 'zero-pe-diagonala',
      titlu: { ro: 'element nul pe diagonală', en: 'zero diagonal entry' },
      explicatie: {
        ro: 'u_22 = 0, deci U este singulară. Cu x_3 = 1, a doua ecuație rămâne 0 · x_2 = 0: ea nu mai conține necunoscuta x_2, iar algoritmul se oprește la împărțirea la u_22.',
        en: 'u_22 = 0, so U is singular. With x_3 = 1, the second equation becomes 0 · x_2 = 0: it no longer contains the unknown x_2, and the algorithm stops at the division by u_22.',
      },
      valori: { U: [[1, 2, 3], [0, 0, 1], [0, 0, 2]], b: [6, 1, 2] },
      final: 'eroare',
    },
    {
      id: 'element-sub-diagonala',
      titlu: { ro: 'element nenul sub diagonală', en: 'nonzero entry below the diagonal' },
      explicatie: {
        ro: 'u_21 = 1 nu este citit niciodată, deci se rezolvă sistemul cu matricea [2 1; 0 3], iar x iese (2, 1). Soluția sistemului scris este (2.4, 0.2). Algoritmul ajunge la capăt fără niciun semnal; greșeala se vede în reziduul relativ ‖b − Ux‖∞ / ‖b‖∞, 0.4 în loc de 0.',
        en: 'u_21 = 1 is never read, so the system with the matrix [2 1; 0 3] is solved, and x comes out (2, 1). The solution of the system as written is (2.4, 0.2). The algorithm reaches the end with no signal; the error shows in the relative residual ‖b − Ux‖∞ / ‖b‖∞, 0.4 instead of 0.',
      },
      valori: { U: [[2, 1], [1, 3]], b: [5, 3] },
      final: 'altRezultat',
    },
  ],
  iesiri: ['x'],

  cost: { ro: 'n² flopi', en: 'n² flops' },
  estimare: (x) => x.forme.U[0] ** 2,

  forma: 'U x = b',
  etape: [
    {
      linii: [1, 1],
      tex: 'x \\leftarrow b',
      text: { ro: 'x pornește ca o copie a lui b, care rămâne neschimbat', en: 'x starts as a copy of b, which stays unchanged' },
    },
    {
      linii: [3, 4],
      tex: 'x_i \\leftarrow b_i - U(i,\\, i+1\\!:\\!n)\\; x(i+1\\!:\\!n)',
      text: { ro: 'din b_i se scad necunoscutele deja aflate, înmulțite cu elementele liniei i', en: 'the unknowns already found, times the entries of row i, are subtracted from b_i' },
      notiuni: ['substitutie'],
    },
    {
      linii: [5, 5],
      tex: 'x_i \\leftarrow x_i / u_{ii}',
      text: { ro: 'împărțirea la elementul diagonal dă necunoscuta i', en: 'dividing by the diagonal entry gives unknown i' },
    },
  ],
  notiuni: ['triunghiulara', 'sistem_liniar', 'flop', 'stabilitate_inversa'],

  legaturi: [
    {
      cu: 'LTRIS',
      fel: 'oglinda',
      schimbare: {
        ro: 'Ecuațiile se rezolvă de la ultima la prima, nu de la prima la ultima. Cu liniile și coloanele lui U și cu componentele lui b luate în ordine inversă, sistemul devine inferior triunghiular, iar LTRIS dă același x, scris de la coadă la cap.',
        en: 'The equations are solved from the last to the first, not from the first to the last. With the rows and columns of U and the components of b taken in reverse order, the system becomes lower triangular, and LTRIS gives the same x, written from the end to the start.',
      },
      castig: { ro: 'Costul este același, n² flopi.', en: 'The cost is the same, n² flops.' },
    },
  ],

  invariant: invariantInapoi('U', 'x', 'b', ALGORITM),
  ecuatie: { A: 'U', x: 'x', b: 'b', linie: 'i' },
  conditionare: { matrice: 'U', citit: 'superior', exemple: ['D', 'T'] },

  numpy: fataDeSolve('U', '{x}'),
  verifica: (d) => [sistem(matrice(d, 'U', 'intrari'), vector(d, 'x', 'stare'), vector(d, 'b', 'intrari'), 'U')],
  teste: {
    cost: { intrari: (n, r) => ({ U: gen.superioara(gen.dominanta(n, r), false), b: gen.vector(n, r) }), ordin: 2, exact: true },
    invariant: { intrari: (r) => ({ U: gen.cuNatura('superior', [5, 5], r), b: gen.nenul(5, r) }), pasi: 5 },
    stricat: ['x_i - u_ij x_j', 'x_i + u_ij x_j'],
  },
}

export default fisa

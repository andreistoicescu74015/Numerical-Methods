import { matvec } from '../../motor/numeric'
import { matrice, reziduu, scara, vector } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { dif } from '../comun'
import type { Fisa } from '../fisa'
import * as gen from '../generatoare'

const GAXPY: Sursa = { doc: 'carte', loc: 'Algoritmul 1.5' }

const fisa: Fisa = {
  id: 'matvec',
  capitol: 'elementare',
  grup: 'baza',
  ordine: 10,
  fel: 'direct',
  problema: 'produs',
  titlu: { ro: 'Înmulțire matrice-vector', en: 'Matrix-vector product' },
  nume: { ro: 'Înmulțire matrice-vector', en: 'Matrix-vector product' },
  rezumat: { ro: 'y = Ax, produsul dintre o matrice și un vector', en: 'y = Ax, the product of a matrix and a vector' },
  descriere: {
    ro: 'Calculează y = Ax. Fiecare y_i este produsul scalar dintre linia i a lui A și x: se adună a_ij x_j pentru j = 1 : n.',
    en: 'Computes y = Ax. Each y_i is the dot product of row i of A with x: the terms a_ij x_j are added for j = 1 : n.',
  },
  echivalent: [
    {
      apel: 'numpy.matmul(A, x)',
      diferenta: {
        ro: 'Se scrie și A @ x, iar pentru o matrice și un vector numpy.dot(A, x) dă același y. Calculul se face în cod compilat: la matrice de ordinul 100 până la 3000 a durat, la măsurare, de peste 200 de ori mai puțin decât aceleași bucle scrise în Python.',
        en: 'It is also written A @ x, and for a matrix and a vector numpy.dot(A, x) gives the same y. The computation runs in compiled code: on matrices of order 100 to 3000 it took, when measured, over 200 times less than the same loops written in Python.',
      },
    },
  ],

  surse: [
    { ...GAXPY, ce: 'pseudocod' },
    { doc: 'seminar', nr: 1, loc: 'Algoritmul 1.6', ce: 'teorie', pentru: { ro: 'Același algoritm', en: 'The same algorithm' } },
    { doc: 'seminar', nr: 1, loc: 'Problema 4', ce: 'cost' },
  ],
  fataDeSursa: [
    {
      linii: [1, 1],
      text: {
        ro: 'Linie adăugată: y se declară aici, cu m componente. Cartea cursului calculează y ← Ax + y, deci pornește de la un y care există deja.',
        en: 'Added line: y is declared here, with m components. The course book computes y ← Ax + y, so it starts from a y that already exists.',
      },
    },
    {
      linii: [3, 3],
      text: {
        ro: 'Linie adăugată: y_i pornește de la 0, ca rezultatul să fie Ax, nu Ax + y.',
        en: 'Added line: y_i starts from 0, so that the result is Ax, not Ax + y.',
      },
    },
    {
      greseala: {
        loc: { doc: 'carte', loc: 'secțiunea 1.3' },
        scrie: {
          ro: 'Despre cost, cartea cursului scrie: "Toți algoritmii de mai sus au 2n² operații".',
          en: 'About the cost, the course book writes: "Toți algoritmii de mai sus au 2n² operații" (all the algorithms above have 2n² operations).',
        },
        corect: {
          ro: 'Pentru o matrice cu m linii și n coloane sunt 2mn operații, adică 2n² doar când m = n.',
          en: 'For a matrix with m rows and n columns there are 2mn operations, that is 2n² only when m = n.',
        },
      },
    },
    {
      greseala: {
        loc: { doc: 'seminar', nr: 1, loc: 'Anexa B' },
        scrie: {
          ro: 'Programele MATLAB GAXPY1 și GAXPY2 din seminar opresc rularea la "if mb~=1", "if nc~=n" și "if mc~=1", unde mb și mc sunt numerele de linii ale lui b și c, iar nc este numărul de coloane ale lui b. Ele primesc deci vectori linie, iar un vector coloană cu cel puțin două componente este respins cu mesajul că nu este vector coloană.',
          en: 'The MATLAB programs GAXPY1 and GAXPY2 in the seminar stop the run at "if mb~=1", "if nc~=n" and "if mc~=1", where mb and mc are the numbers of rows of b and c, and nc is the number of columns of b. They therefore accept row vectors, and a column vector with at least two components is rejected with the message that it is not a column vector.',
        },
        corect: {
          ro: 'b are n linii și o coloană, iar c are m linii și o coloană.',
          en: 'b has n rows and one column, and c has m rows and one column.',
        },
      },
    },
    {
      greseala: {
        loc: { doc: 'seminar', nr: 1, loc: 'Anexa B' },
        scrie: {
          ro: 'În comentariile programelor MATLAB GAXPY1 și GAXPY2 din seminar, apelurile "[c]=GAXPY1(A,b)" și "[c]=GAXPY2(A,b)" nu îl dau pe c.',
          en: 'In the comments of the MATLAB programs GAXPY1 and GAXPY2 in the seminar, the calls "[c]=GAXPY1(A,b)" and "[c]=GAXPY2(A,b)" do not pass c.',
        },
        corect: {
          ro: 'Apelurile sunt GAXPY1(A,b,c), respectiv GAXPY2(A,b,c): fără c, MATLAB se oprește, pentru că programul îl citește.',
          en: 'The calls are GAXPY1(A,b,c) and GAXPY2(A,b,c): without c, MATLAB stops, because the program reads it.',
        },
      },
    },
  ],

  sursa: `fie y[m]
pentru i = 1 : m
    y_i ← 0
    pentru j = 1 : n
        y_i ← y_i + a_ij x_j`,
  variabile: {
    y: { ro: 'rezultatul Ax, câte o componentă pentru fiecare linie a lui A', en: 'the result Ax, one component for each row of A' },
  },

  intrari: [
    { nume: 'A', tip: 'matrice', descriere: { ro: 'm × n', en: 'm × n' } },
    { nume: 'x', tip: 'vector', descriere: { ro: 'lungime n, câte coloane are A', en: 'length n, the number of columns of A' }, dimensiune: ['A', 'coloane'] },
  ],
  exemple: [
    {
      id: 'patru-linii',
      titlu: { ro: 'patru linii și trei coloane', en: 'four rows and three columns' },
      explicatie: {
        ro: 'Prima componentă este 1 · 1 + 2 · 2 + 0 · 3 = 5. La fel, din celelalte trei linii ies 11, 7 și 12. Cu m = 4 și n = 3 se fac 2 · 4 · 3 = 24 de flopi.',
        en: 'The first component is 1 · 1 + 2 · 2 + 0 · 3 = 5. In the same way the other three rows give 11, 7 and 12. With m = 4 and n = 3 this takes 2 · 4 · 3 = 24 flops.',
      },
      valori: { A: [[1, 2, 0], [0, 1, 3], [4, 0, 1], [2, 2, 2]], x: [1, 2, 3] },
      final: 'gata',
    },
  ],
  iesiri: ['y'],

  cost: { ro: '2mn flopi', en: '2mn flops' },
  estimare: (x) => 2 * x.forme.A[0] * x.forme.A[1],

  forma: 'y = A x',
  etape: [
    {
      linii: [2, 5],
      tex: 'y_i = A(i, :)\\, x = \\sum_{j=1}^{n} a_{ij} x_j',
      text: { ro: 'componenta i a rezultatului: linia i a lui A înmulțită scalar cu x', en: 'component i of the result: row i of A dotted with x' },
      notiuni: ['produs_scalar'],
    },
  ],
  notiuni: ['vector', 'matrice', 'matvec', 'flop', 'matrice_structurata'],

  legaturi: [],

  numpy: ['print("A @ x =", A @ x)', dif('{y}', 'A @ x')],
  verifica: (d) => {
    const [A, x] = [matrice(d, 'A', 'intrari'), vector(d, 'x', 'intrari')]
    // Ax poate fi 0 sau foarte mic dupa o anulare, deci diferenta se raporteaza la A si x
    return [reziduu({ ro: 'y față de Ax, recalculat', en: 'y against Ax, recomputed' }, vector(d, 'y', 'stare'), matvec(A, x), scara(A.d) * scara(x.d))]
  },
  teste: {
    forme: [{ A: [4, 3], x: [3, 1] }, { A: [2, 5], x: [5, 1] }, { A: [1, 1], x: [1, 1] }],
    cost: { intrari: (n, r) => ({ A: gen.aleatoare(n, n, r), x: gen.vector(n, r) }), ordin: 2, exact: true },
    stricat: ['y_i + a_ij x_j', 'y_i - a_ij x_j'],
  },
}

export default fisa

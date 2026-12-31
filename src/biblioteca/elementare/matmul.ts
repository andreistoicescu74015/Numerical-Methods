import { produs } from '../../motor/numeric'
import { matrice, reziduu, scara } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { dif } from '../comun'
import type { Fisa } from '../fisa'
import * as gen from '../generatoare'

const PRODUS: Sursa = { doc: 'slide', curs: 'II', titlu: 'Inmultirea matricilor' }

const fisa: Fisa = {
  id: 'matmul',
  capitol: 'elementare',
  grup: 'baza',
  ordine: 20,
  fel: 'direct',
  problema: 'produs',
  titlu: { ro: 'Înmulțire matrice-matrice', en: 'Matrix-matrix product' },
  nume: { ro: 'Înmulțire matrice-matrice', en: 'Matrix-matrix product' },
  rezumat: { ro: 'C = AB, produsul a două matrice', en: 'C = AB, the product of two matrices' },
  descriere: {
    ro: 'Calculează C = AB. Elementul c_ij adună produsele a_ik b_kj pentru k = 1 : l, adică linia i din A înmulțită scalar cu coloana j din B.',
    en: 'Computes C = AB. Entry c_ij adds the products a_ik b_kj for k = 1 : l, that is row i of A dotted with column j of B.',
  },
  echivalent: [
    {
      apel: 'numpy.matmul(A, B)',
      diferenta: {
        ro: 'Se scrie și A @ B, iar pentru două matrice numpy.dot(A, B) dă același C. Calculul se face în cod compilat: la matrice de ordinul 200 a durat, la măsurare, de peste o mie de ori mai puțin decât aceleași bucle scrise în Python.',
        en: 'It is also written A @ B, and for two matrices numpy.dot(A, B) gives the same C. The computation runs in compiled code: on matrices of order 200 it took, when measured, over a thousand times less than the same loops written in Python.',
      },
    },
  ],

  surse: [
    { ...PRODUS, ce: 'pseudocod' },
    { doc: 'carte', loc: 'Algoritmul 1.10', ce: 'teorie', pentru: { ro: 'Același algoritm', en: 'The same algorithm' } },
    { ...PRODUS, ce: 'cost' },
  ],
  fataDeSursa: [
    {
      linii: [1, 1],
      text: {
        ro: 'Linie adăugată: dimensiunile m, l și n se citesc din A și B. În curs ele se văd din tipurile date ale matricelor: A de tip m × l și B de tip l × n.',
        en: 'Added line: the sizes m, l and n are read from A and B. In the course they can be read from the given types of the matrices: A of type m × l and B of type l × n.',
      },
    },
    {
      linii: [2, 2],
      text: {
        ro: 'În curs scrie C = 0. Aici C se declară cu "fie", care o umple cu zerouri.',
        en: 'The course writes C = 0. Here C is declared with "let", which fills it with zeros.',
      },
    },
    {
      text: {
        ro: 'Forma de aici este jik.',
        en: 'The form here is jik.',
      },
      greseala: {
        loc: { doc: 'carte', loc: 'secțiunea 1.4' },
        scrie: {
          ro: 'După formele jik, jki și kji, cartea cursului scrie: "Formele ijk, kij și ikj sunt, în această ordine, variante ale celor trei forme prezentate mai sus".',
          en: 'After the forms jik, jki and kji, the course book writes: "Formele ijk, kij și ikj sunt, în această ordine, variante ale celor trei forme prezentate mai sus" (the forms ijk, kij and ikj are, in this order, variants of the three forms presented above).',
        },
        corect: {
          ro: 'Numele unei forme dă buclele de la cea exterioară la cea interioară. O variantă schimbă între ele buclele i și j, deci ordinea este ijk, ikj, kij: din jki iese ikj, iar din kji iese kij.',
          en: 'The name of a form lists the loops from the outermost to the innermost. A variant swaps the loops i and j with each other, so the order is ijk, ikj, kij: jki turns into ikj, and kji into kij.',
        },
      },
    },
  ],

  sursa: `m ← linii(A); l ← coloane(A); n ← coloane(B)
fie C[m,n]
pentru j = 1 : n
    pentru i = 1 : m
        pentru k = 1 : l
            c_ij ← c_ij + a_ik b_kj`,
  variabile: {
    C: { ro: 'produsul AB', en: 'the product AB' },
    m: { ro: 'numărul de linii ale lui A, deci și ale lui C', en: 'the number of rows of A, hence of C too' },
    l: { ro: 'numărul de coloane ale lui A, egal cu numărul de linii ale lui B', en: 'the number of columns of A, equal to the number of rows of B' },
    n: { ro: 'numărul de coloane ale lui B, deci și ale lui C', en: 'the number of columns of B, hence of C too' },
  },

  intrari: [
    { nume: 'A', tip: 'matrice', descriere: { ro: 'm × l', en: 'm × l' } },
    { nume: 'B', tip: 'matrice', descriere: { ro: 'l × n, cu atâtea linii câte coloane are A', en: 'l × n, with as many rows as A has columns' }, dimensiune: ['A', 'coloane'] },
  ],
  exemple: [
    {
      id: 'trei-linii-trei-coloane',
      titlu: { ro: 'A de tip 3 × 2, B de tip 2 × 3', en: 'A of type 3 × 2, B of type 2 × 3' },
      explicatie: {
        ro: 'Primul element este c_11 = 1 · 1 + 2 · 2 = 5, iar C iese [5 2 2; 2 1 0; 5 1 6]. Cu m = n = 3 și l = 2 se fac 2 · 3 · 3 · 2 = 36 de flopi. Produsul în ordinea cealaltă, BA, este alt rezultat: aici are tipul 2 × 2.',
        en: 'The first entry is c_11 = 1 · 1 + 2 · 2 = 5, and C comes out [5 2 2; 2 1 0; 5 1 6]. With m = n = 3 and l = 2 this takes 2 · 3 · 3 · 2 = 36 flops. The product in the other order, BA, is a different result: here it has type 2 × 2.',
      },
      valori: { A: [[1, 2], [0, 1], [3, 1]], B: [[1, 0, 2], [2, 1, 0]] },
      final: 'gata',
    },
  ],
  iesiri: ['C'],

  cost: { ro: '2mnl flopi, adică 2n³ pentru matrice pătrate de ordin n', en: '2mnl flops, that is 2n³ for square matrices of order n' },
  estimare: (x) => 2 * x.forme.A[0] * x.forme.A[1] * x.forme.B[1],

  forma: 'C = A B',
  etape: [
    {
      linii: [3, 3],
      tex: 'C(:, j) = A\\, B(:, j)',
      text: { ro: 'coloana j a lui C este A înmulțită cu coloana j a lui B', en: 'column j of C is A times column j of B' },
      notiuni: ['matvec'],
    },
    {
      linii: [4, 6],
      tex: 'c_{ij} = A(i, :)\\, B(:, j) = \\sum_{k=1}^{l} a_{ik} b_{kj}',
      text: { ro: 'elementul (i, j): linia i din A înmulțită scalar cu coloana j din B', en: 'entry (i, j): row i of A dotted with column j of B' },
      notiuni: ['produs_scalar'],
    },
  ],
  notiuni: ['matrice', 'matmul', 'flop', 'ordinea_buclelor'],

  legaturi: [],

  numpy: ['print("A @ B =", A @ B, sep="\\n")', dif('{C}', 'A @ B')],
  verifica: (d) => {
    const [A, B] = [matrice(d, 'A', 'intrari'), matrice(d, 'B', 'intrari')]
    // AB poate fi 0 sau foarte mic dupa o anulare, deci diferenta se raporteaza la A si B
    return [reziduu({ ro: 'C față de AB, recalculat', en: 'C against AB, recomputed' }, matrice(d, 'C', 'stare'), produs(A, B), scara(A.d) * scara(B.d))]
  },
  teste: {
    forme: [{ A: [3, 2], B: [2, 3] }, { A: [2, 4], B: [4, 1] }],
    cost: { intrari: (n, r) => ({ A: gen.aleatoare(n, n, r), B: gen.aleatoare(n, n, r) }), ordin: 3, exact: true },
    stricat: ['c_ij + a_ik b_kj', 'c_ij - a_ik b_kj'],
  },
}

export default fisa

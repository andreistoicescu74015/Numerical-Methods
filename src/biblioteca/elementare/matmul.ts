import { produs } from '../../motor/numeric'
import { matrice, reziduu } from '../../motor/verificare'
import { dif } from '../comun'
import * as gen from '../generatoare'
import type { Algoritm } from '../tipuri'

const alg: Algoritm = {
  id: 'matmul',
  capitol: 'elementare',
  grup: 'baza',
  ordine: 20,
  fel: 'direct',
  notiuni: ['matrice', 'matmul', 'flop'],
  titlu: { ro: 'Înmulțire matrice-matrice', en: 'Matrix-matrix product' },
  nume: { ro: 'Înmulțire matrice-matrice', en: 'Matrix-matrix product' },
  descriere: {
    ro: 'Calculează C = AB. Elementul c_ij adună produsele a_ik b_kj pentru k = 1 : l, adică linia i din A înmulțită scalar cu coloana j din B.',
    en: 'Computes C = AB. Entry c_ij adds the products a_ik b_kj for k = 1 : l, that is row i of A dotted with column j of B.',
  },
  origine: 'slide',
  curs: {
    ro: 'Curs II, slide-ul "Inmultirea matricilor", cu buclele în aceeași ordine. Slide-ul scrie "C = 0"; aici dimensiunile se citesc din A și B, iar C se declară cu "fie", care o umple cu zerouri.',
    en: 'Course II, slide "Inmultirea matricilor", with the loops in the same order. The slide writes "C = 0"; here the sizes are read from A and B, and C is declared with "fie" (let), which fills it with zeros.',
  },
  cost: { ro: '2mnl flopi', en: '2mnl flops' },
  estimare: (x) => 2 * x.forme.A[0] * x.forme.A[1] * x.forme.B[1],
  forma: 'C = A B',
  etape: [
    {
      linii: [3, 3],
      tex: 'C(:, j) = A\\, B(:, j)',
      text: { ro: 'coloana j a lui C este A înmulțită cu coloana j a lui B', en: 'column j of C is A times column j of B' },
    },
    {
      linii: [4, 6],
      tex: 'c_{ij} = A(i, :)\\, B(:, j) = \\sum_{k=1}^{l} a_{ik} b_{kj}',
      text: { ro: 'elementul (i, j): linia i din A înmulțită scalar cu coloana j din B', en: 'entry (i, j): row i of A dotted with column j of B' },
    },
  ],
  practic: {
    ro: 'Pentru matrice pătrate costul este 2n³. În general AB ≠ BA. În NumPy: A @ B sau np.dot(A, B). Cursul observă că inversarea unei matrice costă tot ≈ 2n³, de aproximativ trei ori cât rezolvarea unui sistem de aceeași dimensiune, deci un sistem nu se rezolvă calculând A⁻¹.',
    en: 'For square matrices the cost is 2n³. In general AB ≠ BA. In NumPy: A @ B or np.dot(A, B). The course notes that inverting a matrix also costs ≈ 2n³, about three times as much as solving a system of the same size, so a system is not solved by computing A⁻¹.',
  },
  iesiri: ['C'],
  numpy: ['print("A @ B =", A @ B, sep="\\n")', dif('{C}', 'A @ B')],
  sursa: `m ← linii(A); l ← coloane(A); n ← coloane(B)
fie C[m,n]
pentru j = 1 : n
    pentru i = 1 : m
        pentru k = 1 : l
            c_ij ← c_ij + a_ik b_kj`,
  intrari: [
    { nume: 'A', tip: 'matrice', exemplu: [[1, 2], [0, 1], [3, 1]], descriere: { ro: 'm × l', en: 'm × l' } },
    { nume: 'B', tip: 'matrice', exemplu: [[1, 0, 2], [2, 1, 0]], descriere: { ro: 'l × n, cu atâtea linii câte coloane are A', en: 'l × n, with as many rows as A has columns' }, dimensiune: ['A', 'coloane'] },
  ],
  verifica: (d) => [reziduu({ ro: 'C față de AB, recalculat', en: 'C against AB, recomputed' }, matrice(d, 'C', 'stare'), produs(matrice(d, 'A', 'intrari'), matrice(d, 'B', 'intrari')))],
  teste: {
    forme: [{ A: [3, 2], B: [2, 3] }, { A: [2, 4], B: [4, 1] }],
    cost: { intrari: (n, r) => ({ A: gen.aleatoare(n, n, r), B: gen.aleatoare(n, n, r) }), ordin: 3, exact: true },
  },
}

export default alg

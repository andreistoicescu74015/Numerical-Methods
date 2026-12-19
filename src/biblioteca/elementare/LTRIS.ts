import { matrice, sistem, vector } from '../../motor/verificare'
import { fataDeSolve } from '../comun'
import * as gen from '../generatoare'
import type { Algoritm } from '../tipuri'

const alg: Algoritm = {
  id: 'LTRIS',
  capitol: 'elementare',
  grup: 'triunghiulare',
  ordine: 10,
  fel: 'direct',
  notiuni: ['triunghiulara', 'sistem_liniar', 'substitutie', 'flop'],
  titlu: { ro: 'LTRIS, substituție înainte', en: 'LTRIS, forward substitution' },
  nume: { ro: 'LTRIS', en: 'LTRIS' },
  descriere: {
    ro: 'Rezolvă Lx = b când L este inferior triunghiulară. Prima ecuație are o singură necunoscută, x_1; fiecare ecuație următoare aduce o singură necunoscută nouă, care se află din cele de dinainte. x pornește ca o copie a lui b.',
    en: 'Solves Lx = b when L is lower triangular. The first equation has a single unknown, x_1; each following equation brings one new unknown, found from the ones before it. x starts as a copy of b.',
  },
  origine: 'slide',
  curs: {
    ro: 'Curs II, slide-urile "Rezolvarea sistemelor triunghiulare", algoritmul LTRIS, rând cu rând.',
    en: 'Course II, slides "Rezolvarea sistemelor triunghiulare", algorithm LTRIS, line by line.',
  },
  cost: { ro: 'n² flopi', en: 'n² flops' },
  estimare: (x) => x.forme.L[0] ** 2,
  forma: 'L x = b',
  etape: [
    {
      linii: [3, 4],
      tex: 'x_i \\leftarrow b_i - L(i,\\, 1\\!:\\!i-1)\\; x(1\\!:\\!i-1)',
      text: { ro: 'din b_i se scad necunoscutele deja aflate, înmulțite cu elementele liniei i', en: 'the unknowns already found, times the entries of row i, are subtracted from b_i' },
    },
    {
      linii: [5, 5],
      tex: 'x_i \\leftarrow x_i / l_{ii}',
      text: { ro: 'împărțirea la elementul diagonal dă necunoscuta i', en: 'dividing by the diagonal entry gives unknown i' },
    },
  ],
  practic: {
    ro: 'L este nesingulară exact când toate elementele l_ii sunt nenule; un l_ii nul oprește algoritmul la împărțire. Se folosește după o factorizare: cu A = LU, sistemul Ax = b devine Ly = b, apoi Ux = y. Slide-ul "Inversarea matricelor triunghiulare" arată că inversa L⁻¹ (algoritmul LINV) costă O(n³/3) flopi, deci Lx = b se rezolvă prin substituție, cu n² flopi, nu prin inversare. Cartea cursului (pagina 102) notează că substituția este numeric stabilă: într-o rezolvare Ax = b, erorile vin mai ales din triangularizare. În SciPy: scipy.linalg.solve_triangular(L, b, lower=True).',
    en: 'L is nonsingular exactly when every l_ii is nonzero; a zero l_ii stops the algorithm at the division. It is used after a factorization: with A = LU, the system Ax = b becomes Ly = b, then Ux = y. The slide "Inversarea matricelor triunghiulare" shows that the inverse L⁻¹ (algorithm LINV) costs O(n³/3) flops, so Lx = b is solved by substitution, with n² flops, not by inversion. The book of the course (page 102) notes that substitution is numerically stable: when solving Ax = b, the errors come mostly from the triangularization. In SciPy: scipy.linalg.solve_triangular(L, b, lower=True).',
  },
  iesiri: ['x'],
  numpy: fataDeSolve('L', '{x}'),
  ecuatie: { A: 'L', x: 'x', b: 'b', linie: 'i' },
  sursa: `x ← b
pentru i = 1 : n
    pentru j = 1 : i-1
        x_i ← x_i - l_ij x_j
    x_i ← x_i / l_ii`,
  intrari: [
    { nume: 'L', tip: 'matrice', exemplu: [[2, 0, 0], [1, 3, 0], [-1, 2, 4]], descriere: { ro: 'n × n, inferior triunghiulară, cu diagonala nenulă', en: 'n × n, lower triangular, with a nonzero diagonal' }, natura: 'inferior' },
    { nume: 'b', tip: 'vector', exemplu: [2, 7, 9], descriere: { ro: 'lungime n', en: 'length n' }, dimensiune: ['L', 'linii'] },
  ],
  invariant: 'inainte',
  conditionare: { matrice: 'L', citit: 'inferior', exemple: ['D'] },
  contraexemple: [
    {
      titlu: { ro: 'element nul pe diagonală', en: 'zero diagonal entry' },
      explicatie: {
        ro: 'l_22 = 0: L este singulară, iar a doua ecuație nu mai conține necunoscuta x_2, deci împărțirea la l_22 nu se poate face.',
        en: 'l_22 = 0: L is singular, and the second equation no longer contains the unknown x_2, so the division by l_22 cannot be done.',
      },
      valori: { L: [[2, 0, 0], [1, 0, 0], [1, 2, 3]], b: [2, 1, 6] },
      final: 'eroare',
    },
  ],
  verifica: (d) => [sistem(matrice(d, 'L', 'intrari'), vector(d, 'x', 'stare'), vector(d, 'b', 'intrari'), 'L')],
  teste: {
    cost: { intrari: (n, r) => ({ L: gen.inferioara(gen.dominanta(n, r), false), b: gen.vector(n, r) }), ordin: 2, exact: true },
    invariant: { intrari: (r) => ({ L: gen.cuNatura('inferior', [5, 5], r), b: gen.nenul(5, r) }), pasi: 5 },
  },
}

export default alg

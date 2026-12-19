import { matrice, sistem, vector } from '../../motor/verificare'
import { fataDeSolve } from '../comun'
import * as gen from '../generatoare'
import type { Algoritm } from '../tipuri'

const alg: Algoritm = {
  id: 'UTRIS',
  capitol: 'elementare',
  grup: 'triunghiulare',
  ordine: 20,
  fel: 'direct',
  notiuni: ['triunghiulara', 'sistem_liniar', 'substitutie', 'flop'],
  titlu: { ro: 'UTRIS, substituție înapoi', en: 'UTRIS, back substitution' },
  nume: { ro: 'UTRIS', en: 'UTRIS' },
  descriere: {
    ro: 'Rezolvă Ux = b când U este superior triunghiulară, de jos în sus: ultima ecuație dă x_n, apoi fiecare ecuație de deasupra aduce o singură necunoscută nouă. x pornește ca o copie a lui b.',
    en: 'Solves Ux = b when U is upper triangular, from the bottom up: the last equation gives x_n, then each equation above it brings one new unknown. x starts as a copy of b.',
  },
  origine: 'slide',
  curs: {
    ro: 'Curs II, slide-ul "Rezolvarea sistemelor triunghiulare", algoritmul UTRIS, rând cu rând.',
    en: 'Course II, slide "Rezolvarea sistemelor triunghiulare", algorithm UTRIS, line by line.',
  },
  cost: { ro: 'n² flopi', en: 'n² flops' },
  estimare: (x) => x.forme.U[0] ** 2,
  forma: 'U x = b',
  etape: [
    {
      linii: [3, 4],
      tex: 'x_i \\leftarrow b_i - U(i,\\, i+1\\!:\\!n)\\; x(i+1\\!:\\!n)',
      text: { ro: 'din b_i se scad necunoscutele deja aflate, înmulțite cu elementele liniei i', en: 'the unknowns already found, times the entries of row i, are subtracted from b_i' },
    },
    {
      linii: [5, 5],
      tex: 'x_i \\leftarrow x_i / u_{ii}',
      text: { ro: 'împărțirea la elementul diagonal dă necunoscuta i', en: 'dividing by the diagonal entry gives unknown i' },
    },
  ],
  practic: {
    ro: 'Este ultimul pas după eliminarea gaussiană sau după triangularizarea ortogonală, care lasă de rezolvat un sistem superior triunghiular. U este nesingulară exact când toate elementele u_ii sunt nenule. Cartea cursului (pagina 102) notează că substituția este numeric stabilă: într-o rezolvare Ax = b, erorile vin mai ales din triangularizare. În SciPy: scipy.linalg.solve_triangular(U, b).',
    en: 'It is the last step after Gaussian elimination or orthogonal triangularization, which leave an upper triangular system to solve. U is nonsingular exactly when every u_ii is nonzero. The book of the course (page 102) notes that substitution is numerically stable: when solving Ax = b, the errors come mostly from the triangularization. In SciPy: scipy.linalg.solve_triangular(U, b).',
  },
  iesiri: ['x'],
  numpy: fataDeSolve('U', '{x}'),
  ecuatie: { A: 'U', x: 'x', b: 'b', linie: 'i' },
  sursa: `x ← b
pentru i = n : -1 : 1
    pentru j = i+1 : n
        x_i ← x_i - u_ij x_j
    x_i ← x_i / u_ii`,
  intrari: [
    { nume: 'U', tip: 'matrice', exemplu: [[2, 1, -1], [0, 3, 2], [0, 0, 4]], descriere: { ro: 'n × n, superior triunghiulară, cu diagonala nenulă', en: 'n × n, upper triangular, with a nonzero diagonal' }, natura: 'superior' },
    { nume: 'b', tip: 'vector', exemplu: [3, 11, 8], descriere: { ro: 'lungime n', en: 'length n' }, dimensiune: ['U', 'linii'] },
  ],
  invariant: 'inapoi',
  conditionare: { matrice: 'U', citit: 'superior', exemple: ['D', 'T'] },
  perechi: ['UTRISb'],
  contraexemple: [
    {
      titlu: { ro: 'element nul pe diagonală', en: 'zero diagonal entry' },
      explicatie: {
        ro: 'u_22 = 0: U este singulară, iar împărțirea la u_22 nu se poate face.',
        en: 'u_22 = 0: U is singular, and the division by u_22 cannot be done.',
      },
      valori: { U: [[1, 2, 3], [0, 0, 1], [0, 0, 2]], b: [6, 1, 2] },
      final: 'eroare',
    },
  ],
  verifica: (d) => [sistem(matrice(d, 'U', 'intrari'), vector(d, 'x', 'stare'), vector(d, 'b', 'intrari'), 'U')],
  teste: {
    cost: { intrari: (n, r) => ({ U: gen.superioara(gen.dominanta(n, r), false), b: gen.vector(n, r) }), ordin: 2, exact: true },
    invariant: { intrari: (r) => ({ U: gen.cuNatura('superior', [5, 5], r), b: gen.nenul(5, r) }), pasi: 5 },
  },
}

export default alg

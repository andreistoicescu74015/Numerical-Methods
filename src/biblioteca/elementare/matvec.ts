import { matvec } from '../../motor/numeric'
import { matrice, reziduu, vector } from '../../motor/verificare'
import { dif } from '../comun'
import * as gen from '../generatoare'
import type { Algoritm } from '../tipuri'

const alg: Algoritm = {
  id: 'matvec',
  capitol: 'elementare',
  grup: 'baza',
  ordine: 10,
  fel: 'direct',
  notiuni: ['vector', 'matrice', 'produs_scalar', 'matvec', 'flop'],
  titlu: { ro: 'Înmulțire matrice-vector', en: 'Matrix-vector product' },
  nume: { ro: 'Înmulțire matrice-vector', en: 'Matrix-vector product' },
  descriere: {
    ro: 'Calculează y = Ax. Fiecare y_i este produsul scalar dintre linia i a lui A și x: se adună a_ij x_j pentru j = 1 : n.',
    en: 'Computes y = Ax. Each y_i is the dot product of row i of A with x: the terms a_ij x_j are added for j = 1 : n.',
  },
  origine: 'carte',
  curs: {
    ro: 'Algoritmul 1.5 (Gaxpy) din cartea cursului (Dumitrescu, Popeea, Jora); slide-urile nu au un algoritm pentru y = Ax. Cartea calculează y ← Ax + y; aici y pornește de la 0.',
    en: 'Algorithm 1.5 (Gaxpy) in the book of the course (Dumitrescu, Popeea, Jora); the slides have no algorithm for y = Ax. The book computes y ← Ax + y; here y starts from 0.',
  },
  cost: { ro: '2mn flopi', en: '2mn flops' },
  estimare: (x) => 2 * x.forme.A[0] * x.forme.A[1],
  forma: 'y = A x',
  etape: [
    {
      linii: [2, 5],
      tex: 'y_i = A(i, :)\\, x = \\sum_{j=1}^{n} a_{ij} x_j',
      text: { ro: 'componenta i a rezultatului: linia i a lui A înmulțită scalar cu x', en: 'component i of the result: row i of A dotted with x' },
    },
  ],
  practic: {
    ro: 'În NumPy același rezultat este A @ x sau np.dot(A, x). Buclele arată ce se calculează; pe matrice mari se folosește operația din NumPy, care este mult mai rapidă. Dacă A are zerouri știute dinainte (de exemplu este triunghiulară), suma se face doar peste elementele care pot fi nenule.',
    en: 'In NumPy the same result is A @ x or np.dot(A, x). The loops show what is computed; on large matrices you use the NumPy operation, which is much faster. When A has zeros known in advance (for instance it is triangular), the sum runs only over the entries that can be nonzero.',
  },
  iesiri: ['y'],
  numpy: ['print("A @ x =", A @ x)', dif('{y}', 'A @ x')],
  sursa: `fie y[m]
pentru i = 1 : m
    y_i ← 0
    pentru j = 1 : n
        y_i ← y_i + a_ij x_j`,
  intrari: [
    { nume: 'A', tip: 'matrice', exemplu: [[1, 2, 0], [0, 1, 3], [4, 0, 1], [2, 2, 2]], descriere: { ro: 'm × n', en: 'm × n' } },
    { nume: 'x', tip: 'vector', exemplu: [1, 2, 3], descriere: { ro: 'lungime n, câte coloane are A', en: 'length n, the number of columns of A' }, dimensiune: ['A', 'coloane'] },
  ],
  verifica: (d) => [reziduu({ ro: 'y față de Ax, recalculat', en: 'y against Ax, recomputed' }, vector(d, 'y', 'stare'), matvec(matrice(d, 'A', 'intrari'), vector(d, 'x', 'intrari')))],
  teste: {
    forme: [{ A: [4, 3], x: [3, 1] }, { A: [2, 5], x: [5, 1] }, { A: [1, 1], x: [1, 1] }],
    cost: { intrari: (n, r) => ({ A: gen.aleatoare(n, n, r), x: gen.vector(n, r) }), ordin: 2, exact: true },
  },
}

export default alg

import { iterativ } from '../../motor/verificare'
import { fataDeSolve } from '../comun'
import * as gen from '../generatoare'
import type { Algoritm } from '../tipuri'
import { PORNIRE, REZIDUU_PORNIRE, TEST_OPRIRE, TOLERANTA } from './_comun'

const alg: Algoritm = {
  id: 'KACZMARZ',
  capitol: 'sisteme',
  grup: 'iterative',
  ordine: 30,
  fel: 'iterativ',
  notiuni: ['metode_iterative', 'kaczmarz', 'criteriu_oprire', 'produs_scalar', 'norma'],
  titlu: { ro: 'Kaczmarz', en: 'Kaczmarz' },
  nume: { ro: 'Kaczmarz', en: 'Kaczmarz' },
  descriere: {
    ro: 'Rezolvă Ax = b luând ecuațiile pe rând. Pasul pentru ecuația i mută x exact atât cât trebuie ca ea să fie satisfăcută: x ← x − α a_i, unde a_i este linia i a lui A, iar α = (a_iᵀx − b_i) / ‖a_i‖². Aici liniile se iau ciclic, iar reziduul se verifică după fiecare trecere prin toate.',
    en: 'Solves Ax = b by taking the equations one at a time. The step for equation i moves x exactly as far as needed for it to hold: x ← x − α a_i, where a_i is row i of A and α = (a_iᵀx − b_i) / ‖a_i‖². Here the rows are taken cyclically, and the residual is checked after each pass through all of them.',
  },
  origine: 'slide',
  curs: {
    ro: 'Curs III, slide-ul "Metoda Kaczmarz". Slide-ul dă formula actualizării, spune că linia se alege ciclic sau aleator și dă o margine de convergență; bucla și testul de oprire sunt scrise aici ca la Jacobi. Exemplul este ales pentru vizualizator.',
    en: 'Course III, slide "Metoda Kaczmarz". The slide gives the update formula, says the row is chosen cyclically or at random and gives a convergence bound; the loop and the stopping test are written here as for Jacobi. The example is chosen for the visualizer.',
  },
  cost: {
    ro: '≈ 6n flopi pe linie (4n dacă normele liniilor se calculează o singură dată), plus ≈ 2mn pentru reziduu',
    en: '≈ 6n flops per row (4n when the row norms are computed once), plus ≈ 2mn for the residual',
  },
  estimare: (x) => (8 * x.iteratii + 2) * x.forme.A[0] * x.forme.A[1],
  forma: 'x^{(k+1)} = x^{(k)} - \\dfrac{a_i^T x^{(k)} - b_i}{\\|a_i\\|^2}\\, a_i, \\qquad a_i^T = A(i, :)',
  etape: [
    { linii: [1, 1], tex: 'r = A x - b, \\qquad e = \\|r\\| / \\|b\\|', text: REZIDUU_PORNIRE },
    {
      linii: [5, 5],
      tex: '\\alpha = \\dfrac{A(i, :)\\, x - b_i}{\\|A(i, :)\\|^2}',
      text: { ro: 'cu cât greșește x ecuația i, împărțit la pătratul normei liniei', en: 'by how much x misses equation i, divided by the squared norm of the row' },
    },
    {
      linii: [6, 6],
      tex: 'x \\leftarrow x - \\alpha\\, A(i, :)^T',
      text: { ro: 'x se mută de-a lungul liniei i; după acest pas ecuația i este satisfăcută exact', en: 'x moves along row i; after this step equation i holds exactly' },
    },
    { linii: [7, 7], tex: 'r = A x - b, \\qquad e = \\|r\\| / \\|b\\|', text: TEST_OPRIRE },
  ],
  practic: {
    ro: 'Un pas folosește o singură linie a lui A și costă O(n) operații; cursul o numește una dintre cele mai eficiente metode pentru date foarte mari și notează că nu cere condiții asupra matricei, spre deosebire de Jacobi și Gauss-Seidel. Slide-ul dă convergența liniară ‖x^k − x*‖² ≤ (1 − λ_min(AᵀA)/‖A‖_F²)^k ‖x⁰ − x*‖², în care k numără actualizările pe câte o linie, nu trecerile prin toate liniile numărate aici. Un singur pas nu micșorează întotdeauna eroarea: din formula actualizării, ‖x_nou − x*‖² = ‖x − x*‖² − (a_iᵀ(x − x*))²/‖a_i‖², deci un pas pe o linie perpendiculară pe x − x* o lasă neschimbată. Sistemul trebuie să aibă soluție, altfel reziduul nu poate ajunge la zero, iar nicio linie nu poate fi nulă, pentru că se împarte la norma ei. Marginea are sens doar când λ_min(AᵀA) > 0, adică A are coloanele liniar independente (deci m ≥ n). Pentru m < n sistemul are o infinitate de soluții; cursul (slide-ul "Compressed sensing cont.") spune că și atunci se poate folosi Kaczmarz pentru soluția CMMP de normă minimă: pornit din x⁰ = 0, fiecare pas adună un multiplu al unei linii, deci x rămâne în spațiul liniilor lui A, unde soluția este unică și de normă minimă.',
    en: 'One step uses a single row of A and costs O(n) operations; the course calls it one of the most efficient methods for very large data and notes that it asks for no conditions on the matrix, unlike Jacobi and Gauss-Seidel. The slide gives the linear convergence ‖x^k − x*‖² ≤ (1 − λ_min(AᵀA)/‖A‖_F²)^k ‖x⁰ − x*‖², where k counts updates on one row each, not the passes through all rows counted here. A single step does not always reduce the error: from the update formula, ‖x_new − x*‖² = ‖x − x*‖² − (a_iᵀ(x − x*))²/‖a_i‖², so a step on a row perpendicular to x − x* leaves it unchanged. The system must have a solution, otherwise the residual cannot reach zero, and no row can be zero, because the step divides by its norm. The bound makes sense only when λ_min(AᵀA) > 0, that is when A has linearly independent columns (so m ≥ n). For m < n the system has infinitely many solutions; the course (slide "Compressed sensing cont.") says Kaczmarz can still be used for the least-squares solution of minimal norm: started from x⁰ = 0, every step adds a multiple of a row, so x stays in the row space of A, where the solution is unique and of minimal norm.',
  },
  iesiri: ['x', 'k'],
  numpy: [
    'print("norma reziduului:", np.linalg.norm(A @ {x} - b))',
    '# solutia e unica doar pentru o matrice patrata nesingulara',
    'if A.shape[0] == A.shape[1]:',
    ...fataDeSolve('A', '{x}').map((l) => `    ${l}`),
  ],
  ecuatie: { A: 'A', x: 'x', b: 'b', linie: 'i' },
  sursa: `r ← A x - b; e ← ‖r‖ / ‖b‖; k ← 0
cât timp e > tol    % bucla nu este pe slide
    dacă k ≥ maxiter atunci stop 'nu a convers în maxiter treceri'
    pentru i = 1 : m
        α ← (A(i, :) x - b_i) / ‖A(i, :)‖^2
        x ← x - α A(i, :)^T
    r ← A x - b; e ← ‖r‖ / ‖b‖; k ← k + 1`,
  intrari: [
    { nume: 'A', tip: 'matrice', exemplu: [[2, 1], [1, 3]], descriere: { ro: 'm × n, fără linii nule', en: 'm × n, with no zero rows' }, natura: 'liniiNenule', aleator: 'liniiDominante' },
    { nume: 'b', tip: 'vector', exemplu: [5, 10], descriere: { ro: 'lungime m, nenul, pentru care Ax = b are soluție', en: 'length m, nonzero, for which Ax = b has a solution' }, natura: 'compatibil', cu: 'A', dimensiune: ['A', 'linii'] },
    { nume: 'x', tip: 'vector', exemplu: [0, 0], descriere: PORNIRE, dimensiune: ['A', 'coloane'] },
    { nume: 'tol', tip: 'scalar', exemplu: 1e-3, descriere: TOLERANTA, natura: 'toleranta' },
    { nume: 'maxiter', tip: 'scalar', exemplu: 100, descriere: { ro: 'numărul maxim de treceri prin toate liniile', en: 'maximum number of passes through all rows' }, natura: 'iteratii' },
  ],
  geometrie: 'kaczmarz',
  perechi: ['GS', 'JACOBI', 'S_GPP'],
  contraexemple: [
    {
      titlu: { ro: 'sistem fără soluție', en: 'system without a solution' },
      explicatie: {
        ro: 'Cele două ecuații spun x_1 + x_2 = 1 și x_1 + x_2 = 3: dreptele sunt paralele și sistemul nu are soluție. Slide-ul "Metoda Kaczmarz" presupune o soluție x*; aici x sare între cele două drepte, reziduul nu ajunge la zero și bucla se oprește la maxiter.',
        en: 'The two equations say x_1 + x_2 = 1 and x_1 + x_2 = 3: the lines are parallel and the system has no solution. The slide "Metoda Kaczmarz" assumes a solution x*; here x jumps between the two lines, the residual does not reach zero and the loop stops at maxiter.',
      },
      valori: { A: [[1, 1], [1, 1]], b: [1, 3], x: [0, 0], tol: 1e-6, maxiter: 30 },
      final: 'stop',
    },
    {
      titlu: { ro: 'pași care nu micșorează eroarea', en: 'steps that do not reduce the error' },
      explicatie: {
        ro: 'Soluția este x* = (1, 2, 3), iar eroarea de pornire x − x* = (0, 0, 1) este perpendiculară pe primele două linii: primii doi pași nu schimbă x. Abia linia a treia o micșorează, apoi metoda converge.',
        en: 'The solution is x* = (1, 2, 3), and the starting error x − x* = (0, 0, 1) is perpendicular to the first two rows: the first two steps do not change x. Only the third row reduces it, then the method converges.',
      },
      valori: { A: [[1, 0, 0], [0, 1, 0], [1, 1, 1]], b: [1, 2, 6], x: [1, 2, 4], tol: 1e-9, maxiter: 200 },
      final: 'gata',
    },
  ],
  verifica: (d) => iterativ(d),
  teste: {
    forme: [{ A: [2, 2], b: [2, 1], x: [2, 1] }, { A: [3, 3], b: [3, 1], x: [3, 1] }, { A: [4, 2], b: [4, 1], x: [2, 1] }, { A: [2, 3], b: [2, 1], x: [3, 1] }],
    cost: {
      intrari: (n, r) => {
        const A = gen.dominanta(n, r)
        return { A, b: gen.peVector(A, gen.vector(n, r)), x: Array<number>(n).fill(0), tol: 1e-6, maxiter: 500 }
      },
      ordin: 2,
    },
  },
}

export default alg

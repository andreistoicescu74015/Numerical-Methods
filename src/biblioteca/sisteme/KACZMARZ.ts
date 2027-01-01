import { iterativ } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { fataDeSolve } from '../comun'
import type { Fisa } from '../fisa'
import * as gen from '../generatoare'
import { COMUNE, DE_LA_APROXIMARE, desen, PORNIRE, REPETARE, REZIDUU_ADAUGAT, REZIDUU_PORNIRE, TEST_OPRIRE, TOLERANTA } from './_iterative'

const METODA: Sursa = { doc: 'slide', curs: 'III', titlu: 'Metoda Kaczmarz' }
const SUBDETERMINAT: Sursa = { doc: 'slide', curs: 'IV', titlu: 'Compressed sensing cont.' }

const fisa: Fisa = {
  id: 'KACZMARZ',
  capitol: 'sisteme',
  grup: 'iterative',
  ordine: 30,
  fel: 'iterativ',
  problema: 'sistem',
  titlu: { ro: 'KACZMARZ, metoda Kaczmarz', en: 'KACZMARZ, the Kaczmarz method' },
  nume: { ro: 'Kaczmarz', en: 'Kaczmarz' },
  rezumat: { ro: 'x din Ax = b, prin proiecții', en: 'x from Ax = b, by projections' },
  descriere: {
    ro: `Rezolvă Ax = b luând ecuațiile pe rând. Pasul pentru ecuația i mută x exact atât cât trebuie ca ea să fie satisfăcută: x ← x − α a_i, unde a_iᵀ este linia i a lui A, iar α = (a_iᵀx − b_i) / ‖a_i‖². Liniile se iau în ordine, de la prima la ultima, iar reziduul se verifică după fiecare trecere prin toate. ${REPETARE.ro}`,
    en: `Solves Ax = b by taking the equations one at a time. The step for equation i moves x exactly as far as needed for it to hold: x ← x − α a_i, where a_iᵀ is row i of A and α = (a_iᵀx − b_i) / ‖a_i‖². The rows are taken in order, from the first to the last, and the residual is checked after each sweep through all of them. ${REPETARE.en}`,
  },
  alegere: {
    ro: 'Când A este dreptunghiulară, fără linii nule, iar Ax = b are soluție: în calcul exact converge din orice pornire, citind la un pas o singură linie a lui A.',
    en: 'When A is rectangular, with no zero rows, and Ax = b has a solution: in exact arithmetic it converges from any start, reading a single row of A at a step.',
  },

  surse: [
    { ...METODA, ce: 'teorie', pentru: { ro: 'Formula pasului', en: 'The formula of the step' } },
    { ...SUBDETERMINAT, ce: 'teorie', pentru: { ro: 'Sistemul cu mai puține ecuații decât necunoscute', en: 'The system with fewer equations than unknowns' } },
  ],
  fataDeSursa: [
    {
      linii: [1, 3],
      text: {
        ro: 'Linii adăugate: reziduul de pornire și bucla. Ea se oprește când ‖Ax − b‖ / ‖b‖ este cel mult tol, iar după maxiter treceri, cu un mesaj.',
        en: 'Added lines: the starting residual and the loop. It stops when ‖Ax − b‖ / ‖b‖ is at most tol and, after maxiter sweeps, with a message.',
      },
    },
    {
      linii: [4, 4],
      text: {
        ro: 'În curs, linia i a unui pas se alege ciclic sau la întâmplare, iar k numără pașii. Aici liniile se iau ciclic, iar k numără trecerile prin toate cele m linii.',
        en: 'In the course, the row i of a step is chosen cyclically or at random, and k counts the steps. Here the rows are taken cyclically, and k counts the sweeps through all m rows.',
      },
    },
    {
      linii: [5, 6],
      text: {
        ro: 'Pasul este scris pe două linii: coeficientul α, apoi noul x. În curs este o singură formulă.',
        en: 'The step is written on two lines: the coefficient α, then the new x. In the course it is a single formula.',
      },
    },
    { linii: [7, 7], text: REZIDUU_ADAUGAT },
    {
      text: {
        ro: 'În curs, metoda este dată și pentru soluția de normă minimă a unui sistem cu mai puține ecuații decât necunoscute, fără să se spună de unde se pornește. Ea se obține pornind din x = 0; din altă pornire poate ieși altă soluție.',
        en: 'In the course, the method is also given for the solution of minimal norm of a system with fewer equations than unknowns, without saying where to start from. It is obtained by starting from x = 0; another start can lead to another solution.',
      },
    },
  ],

  sursa: `r ← A x - b; e ← ‖r‖ / ‖b‖; k ← 0
cât timp e > tol
    dacă k ≥ maxiter atunci stop 'nu a convers în maxiter treceri'
    pentru i = 1 : m
        α ← (A(i, :) x - b_i) / ‖A(i, :)‖^2
        x ← x - α A(i, :)^T
    r ← A x - b; e ← ‖r‖ / ‖b‖; k ← k + 1`,
  traduceri: { "'nu a convers în maxiter treceri'": "'no convergence in maxiter sweeps'" },
  variabile: {
    ...COMUNE,
    α: { ro: 'coeficientul pasului: de câte ori se scade linia i din x, ca ecuația i să fie satisfăcută', en: 'the coefficient of the step: how many times row i is subtracted from x, so that equation i holds' },
  },

  intrari: [
    { nume: 'A', tip: 'matrice', descriere: { ro: 'm × n', en: 'm × n' }, ipoteze: [{ natura: 'liniiNenule' }], aleator: 'liniiDominante' },
    { nume: 'b', tip: 'vector', descriere: { ro: 'lungime m', en: 'length m' }, ipoteze: [{ natura: 'compatibil' }], cu: 'A', dimensiune: ['A', 'linii'] },
    { nume: 'x', tip: 'vector', descriere: PORNIRE, dimensiune: ['A', 'coloane'] },
    { nume: 'tol', tip: 'scalar', descriere: TOLERANTA, ipoteze: [{ natura: 'toleranta' }] },
    { nume: 'maxiter', tip: 'scalar', descriere: { ro: 'numărul maxim de treceri prin toate liniile', en: 'maximum number of sweeps through all rows' }, ipoteze: [{ natura: 'iteratii' }] },
  ],
  exemple: [
    {
      id: 'doua-drepte',
      titlu: { ro: 'două drepte la 45°', en: 'two lines at 45°' },
      explicatie: {
        ro: 'Primul pas duce x din (0, 0) în (2, 1), pe dreapta 2x_1 + x_2 = 5, iar al doilea în (2.5, 2.5), pe dreapta x_1 + 3x_2 = 10. Cele două drepte se taie sub un unghi de 45° în soluția (1, 3), iar distanța până la ea se înjumătățește la fiecare trecere. Reziduul relativ ajunge sub 10⁻³ după 9 treceri.',
        en: 'The first step takes x from (0, 0) to (2, 1), on the line 2x_1 + x_2 = 5, and the second to (2.5, 2.5), on the line x_1 + 3x_2 = 10. The two lines meet at an angle of 45° in the solution (1, 3), and the distance to it is halved at every sweep. The relative residual gets below 10⁻³ after 9 sweeps.',
      },
      valori: { A: [[2, 1], [1, 3]], b: [5, 10], x: [0, 0], tol: 1e-3, maxiter: 100 },
      final: 'gata',
    },
    {
      id: 'fara-solutie',
      titlu: { ro: 'sistem fără soluție', en: 'system without a solution' },
      explicatie: {
        ro: 'Cele două ecuații cer x_1 + x_2 = 1 și x_1 + x_2 = 3: dreptele sunt paralele și sistemul nu are soluție. x sare între (0.5, 0.5), pe prima dreaptă, și (1.5, 1.5), pe a doua, reziduul relativ rămâne ≈ 0.63, iar bucla se oprește la maxiter.',
        en: 'The two equations ask for x_1 + x_2 = 1 and x_1 + x_2 = 3: the lines are parallel and the system has no solution. x jumps between (0.5, 0.5), on the first line, and (1.5, 1.5), on the second, the relative residual stays ≈ 0.63, and the loop stops at maxiter.',
      },
      valori: { A: [[1, 1], [1, 1]], b: [1, 3], x: [0, 0], tol: 1e-6, maxiter: 30 },
      final: 'stop',
    },
    {
      id: 'linie-nula',
      titlu: { ro: 'o linie nulă', en: 'a zero row' },
      explicatie: {
        ro: 'Linia 2 a lui A este nulă, iar pasul ei împarte la ‖a_2‖² = 0: algoritmul se oprește în prima trecere. Ecuația 2 spune 0 = 0, deci nu cere nimic de la x și poate fi scoasă din sistem.',
        en: 'Row 2 of A is zero, and its step divides by ‖a_2‖² = 0: the algorithm stops in the first sweep. Equation 2 says 0 = 0, so it asks nothing of x and can be removed from the system.',
      },
      valori: { A: [[1, 2], [0, 0]], b: [5, 0], x: [0, 0], tol: 1e-6, maxiter: 30 },
      final: 'eroare',
    },
    {
      id: 'b-nul',
      titlu: { ro: 'termen liber nul', en: 'zero right-hand side' },
      explicatie: {
        ro: 'Testul de oprire împarte la ‖b‖ = 0, deci algoritmul se oprește înaintea primei treceri. Pașii metodei nu au nevoie de ‖b‖, dar aici A este nesingulară, deci singura soluție este x = 0 și nu este nimic de calculat.',
        en: 'The stopping test divides by ‖b‖ = 0, so the algorithm stops before the first sweep. The steps of the method do not need ‖b‖, but here A is nonsingular, so the only solution is x = 0 and there is nothing to compute.',
      },
      valori: { A: [[2, 1], [1, 3]], b: [0, 0], x: [1, 1], tol: 1e-3, maxiter: 100 },
      final: 'eroare',
    },
    {
      id: 'pasi-pe-loc',
      titlu: { ro: 'pași care nu micșorează eroarea', en: 'steps that do not reduce the error' },
      explicatie: {
        ro: 'Soluția este x* = (1, 2, 3), iar eroarea de pornire x − x* = (0, 0, 1) este perpendiculară pe primele două linii: primii doi pași nu schimbă x. Abia pasul pe linia a treia micșorează eroarea, de la 1 la √(2/3) ≈ 0.816, apoi metoda converge: reziduul relativ ajunge sub 10⁻⁹ după 46 de treceri.',
        en: 'The solution is x* = (1, 2, 3), and the starting error x − x* = (0, 0, 1) is perpendicular to the first two rows: the first two steps do not change x. Only the step on the third row reduces the error, from 1 to √(2/3) ≈ 0.816, then the method converges: the relative residual gets below 10⁻⁹ after 46 sweeps.',
      },
      valori: { A: [[1, 0, 0], [0, 1, 0], [1, 1, 1]], b: [1, 2, 6], x: [1, 2, 4], tol: 1e-9, maxiter: 200 },
      final: 'gata',
    },
    {
      id: 'subdeterminat',
      titlu: { ro: 'mai puține ecuații decât necunoscute', en: 'fewer equations than unknowns' },
      explicatie: {
        ro: 'Două ecuații cu trei necunoscute au o infinitate de soluții, de exemplu (1, 2, 1) și (0, 3, 0). Fiecare pas adună la x un multiplu al unei linii a lui A, deci, pornind din x = 0, x rămâne o combinație liniară a liniilor. O singură soluție este de forma aceasta, iar ea are cea mai mică normă euclidiană: x se apropie de (1, 2, 1). Pornind din (1, 1, 1), s-ar apropia de altă soluție, (4/3, 5/3, 4/3).',
        en: 'Two equations with three unknowns have infinitely many solutions, for example (1, 2, 1) and (0, 3, 0). Every step adds to x a multiple of a row of A, so, starting from x = 0, x stays a linear combination of the rows. A single solution has this form, and it is the one of smallest Euclidean norm: x approaches (1, 2, 1). Starting from (1, 1, 1), it would approach another solution, (4/3, 5/3, 4/3).',
      },
      valori: { A: [[1, 1, 0], [0, 1, 1]], b: [3, 3], x: [0, 0, 0], tol: 1e-6, maxiter: 100 },
      final: 'gata',
    },
  ],
  iesiri: ['x', 'k'],

  cost: {
    ro: '≈ 6n flopi pe linie (4n dacă normele liniilor se calculează o singură dată), plus ≈ 2mn pentru reziduu',
    en: '≈ 6n flops per row (4n when the row norms are computed once), plus ≈ 2mn for the residual',
  },
  // reziduul se calculeaza o data la pornire si o data dupa fiecare trecere
  estimare: (x) => (8 * x.iteratii + 2) * x.forme.A[0] * x.forme.A[1],

  forma: 'x^{(k+1)} = x^{(k)} - \\dfrac{a_i^T x^{(k)} - b_i}{\\|a_i\\|^2}\\, a_i, \\qquad a_i^T = A(i, :)',
  etape: [
    { linii: [1, 1], tex: 'r = A x - b, \\qquad e = \\|r\\| / \\|b\\|', text: REZIDUU_PORNIRE, notiuni: ['norma'] },
    {
      linii: [5, 5],
      tex: '\\alpha = \\dfrac{A(i, :)\\, x - b_i}{\\|A(i, :)\\|^2}',
      text: { ro: 'cu cât greșește x ecuația i, împărțit la pătratul normei liniei', en: 'by how much x misses equation i, divided by the squared norm of the row' },
      notiuni: ['produs_scalar'],
    },
    {
      linii: [6, 6],
      tex: 'x \\leftarrow x - \\alpha\\, A(i, :)^T',
      text: {
        ro: 'x se mută în direcția liniei i, ca ecuația i să fie satisfăcută; este drumul cel mai scurt până la punctele care o satisfac, iar în calcul exact x ajunge chiar într-unul din ele',
        en: 'x moves in the direction of row i, so that equation i holds; this is the shortest path to the points that satisfy it, and in exact arithmetic x reaches one of them',
      },
      notiuni: ['kaczmarz'],
    },
    { linii: [7, 7], tex: 'r = A x - b, \\qquad e = \\|r\\| / \\|b\\|', text: TEST_OPRIRE, notiuni: ['criteriu_oprire'] },
  ],
  notiuni: ['metode_iterative', 'convergenta_liniara', 'solutie_normala'],

  legaturi: [
    {
      cu: 'GS',
      fel: 'metoda',
      schimbare: {
        ro: 'La ecuația i, x se mută perpendicular pe dreapta (planul) ei, nu paralel cu axa lui x_i.',
        en: 'At equation i, x moves perpendicularly to its line (plane), not parallel to the axis of x_i.',
      },
      castig: {
        ro: 'În calcul exact converge din orice pornire pentru orice sistem care are soluție și nu are linii nule, dar poate fi mult mai lentă decât Gauss-Seidel. Limita este soluția cea mai apropiată de pornire, iar matricea nu trebuie să fie pătrată, cu diagonala nenulă sau dominantă. Între două drepte aproape paralele x înaintează foarte puțin la o trecere, iar pe sistemul de ordinul 10 al labirintului, unul dintre exemplele de la Gauss-Seidel, îi trebuie 99 de treceri în loc de 18 ca reziduul relativ să ajungă sub 2 · 10⁻⁴.',
        en: 'In exact arithmetic it converges from any start for every system that has a solution and no zero rows, but it can be much slower than Gauss-Seidel. The limit is the solution nearest to the start, and the matrix need not be square, with a nonzero diagonal or dominant. Between two nearly parallel lines x advances very little in a sweep, and on the system of order 10 of the maze, one of the examples of Gauss-Seidel, it needs 99 sweeps instead of 18 for the relative residual to get below 2 · 10⁻⁴.',
      },
    },
    {
      cu: 'JACOBI',
      fel: 'metoda',
      schimbare: {
        ro: 'Un pas schimbă tot vectorul x, ca ecuația i să fie satisfăcută, în loc să o rezolve doar pentru x_i.',
        en: 'A step changes the whole vector x, so that equation i holds, instead of solving it only for x_i.',
      },
      castig: {
        ro: 'Converge și pe sisteme pe care Jacobi diverge, dar o trecere costă, fără testul de oprire, ≈ 6mn flopi, pe o matrice pătrată de trei ori mai mult decât la Jacobi. Pentru A = [1 2; 3 1] și b = (3, 4), din x = 0, unde Jacobi diverge, reziduul relativ ajunge sub 10⁻⁶ în 18 treceri.',
        en: 'It also converges on systems on which Jacobi diverges, but without the stopping test a sweep costs ≈ 6mn flops, on a square matrix three times as much as for Jacobi. For A = [1 2; 3 1] and b = (3, 4), from x = 0, where Jacobi diverges, the relative residual gets below 10⁻⁶ in 18 sweeps.',
      },
    },
    {
      cu: 'S_GPP',
      fel: 'metoda',
      schimbare: DE_LA_APROXIMARE,
      castig: {
        ro: 'Merge și când A nu este pătrată sau are coloane dependente, cât timp sistemul are soluție și nicio linie a lui A nu este nulă, dar pe o matrice pătrată fără zerouri metoda Kaczmarz este mai ieftină doar când ajunge la tol în mai puțin de n/12 treceri. Un pas citește o singură linie a lui A, iar o trecere costă ≈ 8mn flopi cu tot cu testul de oprire.',
        en: 'It also works when A is not square or has dependent columns, as long as the system has a solution and no row of A is zero, but on a square matrix without zeros the Kaczmarz method is cheaper only when it reaches tol in fewer than n/12 sweeps. A step reads a single row of A, and a sweep costs ≈ 8mn flops together with the stopping test.',
      },
    },
  ],

  scene: desen({
    ro: 'O ecuație a_i1 x₁ + a_i2 x₂ = b_i cu cel puțin un coeficient nenul este o dreaptă; când sistemul are o singură soluție, ea este punctul prin care trec toate dreptele. La Kaczmarz, fiecare pas duce x pe dreapta unei ecuații pe drumul cel mai scurt, adică perpendicular pe ea.',
    en: 'An equation a_i1 x₁ + a_i2 x₂ = b_i with at least one nonzero coefficient is a line; when the system has a single solution, it is the point through which all the lines pass. In Kaczmarz, each step takes x onto the line of one equation along the shortest path, that is perpendicular to it.',
  }),
  ecuatie: { A: 'A', x: 'x', b: 'b', linie: 'i' },

  numpy: [
    'print("norma reziduului:", np.linalg.norm(A @ {x} - b))',
    '# solutia e unica doar pentru o matrice patrata nesingulara',
    'if A.shape[0] == A.shape[1]:',
    ...fataDeSolve('A', '{x}').map((l) => `    ${l}`),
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
    // o iteratie care ajunge la capat a gasit solutia, oricum ar fi scrisa, deci linia stricata nu trebuie sa convearga
    stricat: ['x - α A(i, :)^T', 'x + α A(i, :)^T'],
  },
}

export default fisa

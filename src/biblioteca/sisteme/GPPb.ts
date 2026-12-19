import { BANDA_PIVOT_NUL } from '../../contraexemple'
import { dif } from '../comun'
import * as gen from '../generatoare'
import type { Algoritm } from '../tipuri'
import { banda, NOTA_COST_BANDA } from './_comun'
import GPP from './GPP'

const alg: Algoritm = {
  id: 'GPPb',
  capitol: 'sisteme',
  grup: 'structura',
  ordine: 20,
  fel: 'direct',
  notiuni: ['banda', 'eliminare', 'pivot', 'indici'],
  titlu: { ro: 'GPPb, eliminare gaussiană cu pivotare parțială pentru matrice bandă', en: 'GPPb, Gaussian elimination with partial pivoting for banded matrices' },
  nume: { ro: 'GPPb', en: 'GPPb' },
  descriere: {
    ro: 'GPP adaptat la o matrice bandă: pivotul se caută doar de la diagonală până la r poziții sub ea, singurele care pot fi nenule în coloana k. După interschimbare, linia pivotului poate avea elemente nenule până la coloana k + q + r, deci actualizarea merge până acolo: banda de deasupra diagonalei se lărgește de la q la cel mult q + r.',
    en: 'GPP adapted to a banded matrix: the pivot is searched only from the diagonal down to r positions below it, the only ones that can be nonzero in column k. After the swap, the pivot row can have nonzero entries up to column k + q + r, so the update goes that far: the band above the diagonal widens from q to at most q + r.',
  },
  origine: 'carte',
  curs: {
    ro: 'Algoritmul 2.15 (GPPb) din cartea cursului, secțiunea 2.9 "Sisteme bandă". Cartea notează cu r1 = min(k + r, n) și q1 = min(k + q + r, n) ultima linie și ultima coloană atinse la pasul k; aici aceste limite sunt scrise direct în bucle, ca fiecare capăt să se vadă în bucla lui. Exemplul este ales ca pivotarea să mute linii și să lărgească banda.',
    en: 'Algorithm 2.15 (GPPb) in the book of the course, section 2.9 "Sisteme bandă". The book writes r1 = min(k + r, n) and q1 = min(k + q + r, n) for the last row and the last column touched at step k; here these bounds are written straight into the loops, so that each bound is seen in its own loop. The example is chosen so that pivoting moves rows and widens the band.',
  },
  cost: {
    ro: 'Σ r_k(2q_k + 1) flopi, cu r_k = min(r, n − k) și q_k = min(q + r, n − k), plus comparațiile pentru pivot; ≈ n(2r(q + r) + r) când r și q sunt mult mai mici decât n',
    en: 'Σ r_k(2q_k + 1) flops, with r_k = min(r, n − k) and q_k = min(q + r, n − k), plus the comparisons for the pivot; ≈ n(2r(q + r) + r) when r and q are much smaller than n',
  },
  estimare: (x) => banda(x.forme.A[0], x.scalari.r, x.scalari.q + x.scalari.r),
  forma: 'M_{n-1} P_{n-1} \\cdots M_1 P_1 A = U, \\qquad u_{ij} = 0 \\;\\text{pentru}\\; j - i > q + r',
  etape: [
    {
      linii: [4, 5],
      tex: '|a_{i_k k}| = \\max_{i = k : r_1} |a_{ik}|, \\qquad r_1 = \\min(k + r,\\, n)',
      text: { ro: 'pivotul se caută doar în banda coloanei k; p_k reține linia lui', en: 'the pivot is searched only within the band of column k; p_k records its row' },
    },
    {
      linii: [6, 7],
      tex: 'A(k,\\, k\\!:\\!q_1) \\leftrightarrow A(i_k,\\, k\\!:\\!q_1), \\qquad q_1 = \\min(k + q + r,\\, n)',
      text: { ro: 'interschimbarea aduce în linia k elemente până la coloana k + q + r', en: 'the swap brings into row k entries up to column k + q + r' },
    },
    {
      linii: [8, 12],
      tex: 'A \\leftarrow M_k A, \\quad \\text{doar blocul } A(k+1\\!:\\!r_1,\\; k+1\\!:\\!q_1)',
      text: { ro: 'multiplicatorii și actualizarea, limitate la bandă', en: 'the multipliers and the update, limited to the band' },
    },
  ],
  practic: {
    ro: 'Cartea (teorema 2.10): cu pivotare parțială, U este bandă cu cel mult q + r diagonale deasupra diagonalei principale, iar multiplicatorii rămân pe primele r poziții de sub ea; după permutări, L nu mai este însă bandă. Pivotarea completă ar distruge banda și cartea nu o recomandă aici. Cartea (paginile 107-108) notează că este destul ca r sau q să fie mult mai mic decât n pentru ca ambele variante să coste mult sub 2n³/3; descrierea arată și cât numără GPP pe aceeași matrice.',
    en: 'The book (theorem 2.10): with partial pivoting, U is banded with at most q + r diagonals above the main one, and the multipliers stay in the first r positions below it; after the permutations, however, L is no longer banded. Complete pivoting would destroy the band and the book does not recommend it here. The book (pages 107-108) notes that it is enough for r or q to be much smaller than n for both variants to cost far below 2n³/3; the description also shows how many GPP counts on the same matrix.',
  },
  iesiri: ['A', 'p'],
  numpy: [
    '# det(A) = (-1)^(numarul de interschimbari) * produsul diagonalei lui U',
    'semn = (-1) ** np.count_nonzero({p} != np.arange(len({p})))',
    'print("np.linalg.det(A) =", np.linalg.det(A))',
    dif('semn * np.prod(np.diag({A}))', 'np.linalg.det(A)'),
  ],
  varianta: { baza: 'GPP' },
  zerouri: { tablou: 'A', zero: (i, j, s) => i - j > s.r || j - i > s.q + s.r },
  sursa: `μ peste A
fie p[n-1]
pentru k = 1 : n-1
    i_k ← argmax_{i=k:min(k+r, n)} |a_ik|
    p_k ← i_k
    pentru j = k : min(k+q+r, n)
        a_kj ↔ a_{i_k, j}
    pentru i = k+1 : min(k+r, n)
        a_ik ← μ_ik = a_ik / a_kk
    pentru i = k+1 : min(k+r, n)
        pentru j = k+1 : min(k+q+r, n)
            a_ij ← a_ij - μ_ik a_kj`,
  intrari: [
    {
      nume: 'A',
      tip: 'matrice',
      exemplu: [[1, 2, 0, 0, 0], [3, 1, 1, 0, 0], [0, 4, 1, 2, 0], [0, 0, 1, 3, 1], [0, 0, 0, 2, 1]],
      descriere: { ro: 'n × n, bandă cu lățimile r și q, nesingulară', en: 'n × n, banded with widths r and q, nonsingular' },
      natura: 'bandaNesingulara',
      latimi: ['r', 'q'],
    },
    { nume: 'r', tip: 'scalar', exemplu: 1, descriere: { ro: 'câte diagonale nenule sunt sub diagonala principală', en: 'how many nonzero diagonals lie below the main diagonal' }, natura: 'latime', cu: 'A' },
    { nume: 'q', tip: 'scalar', exemplu: 1, descriere: { ro: 'câte diagonale nenule sunt deasupra ei', en: 'how many nonzero diagonals lie above it' }, natura: 'latime', cu: 'A' },
  ],
  matriceRezultat: 'eliminare',
  invariant: 'eliminarePP',
  vederi: 'eliminarePP',
  perechi: ['GPP', 'Gb'],
  perecheCost: { cu: 'GPP', nota: NOTA_COST_BANDA },
  contraexemple: [
    {
      titlu: { ro: 'matricea care oprește Gb', en: 'the matrix that stops Gb' },
      explicatie: {
        ro: 'Gb se oprește la pivotul nul de la pasul 1. GPPb aduce linia 2 în locul liniei 1, iar banda de deasupra diagonalei se lărgește de la q = 1 la q + r = 2 (cartea, teorema 2.10).',
        en: 'Gb stops at the zero pivot of step 1. GPPb brings row 2 in place of row 1, and the band above the diagonal widens from q = 1 to q + r = 2 (the book, theorem 2.10).',
      },
      valori: { A: BANDA_PIVOT_NUL, r: 1, q: 1 },
      final: 'gata',
    },
  ],
  // pe o matrice banda, elementele din afara benzii sunt zero, deci verificarile sunt cele ale algoritmului plin
  verifica: GPP.verifica,
  teste: {
    // pe o banda de latimi fixe costul creste liniar cu n
    cost: { intrari: (n, r) => ({ A: gen.banda(n, 2, 1, r), r: 2, q: 1 }), ordin: 1, exact: true },
    invariant: { intrari: (r) => ({ A: gen.cuNatura('bandaNesingulara', [5, 5], r, [1, 1]), r: 1, q: 1 }), pasi: 4 },
  },
}

export default alg

import { BANDA_PIVOT_NUL } from '../../contraexemple'
import { dif } from '../comun'
import * as gen from '../generatoare'
import type { Algoritm } from '../tipuri'
import { banda, NOTA_COST_BANDA } from './_comun'
import G from './G'

const alg: Algoritm = {
  id: 'Gb',
  capitol: 'sisteme',
  grup: 'structura',
  ordine: 10,
  fel: 'direct',
  notiuni: ['banda', 'eliminare', 'lider', 'flop'],
  titlu: { ro: 'Gb, eliminare gaussiană pentru matrice bandă', en: 'Gb, Gaussian elimination for banded matrices' },
  nume: { ro: 'Gb', en: 'Gb' },
  descriere: {
    ro: 'Algoritmul G adaptat la o matrice bandă, cu r diagonale nenule sub diagonala principală și q deasupra ei. Elementele din afara benzii sunt zero, iar eliminarea nu le schimbă, deci buclele se opresc la marginea benzii: la pasul k se calculează doar r multiplicatori, iar fiecare linie de sub pivot se actualizează doar pe q coloane. Cu r = q = 1 matricea este tridiagonală, iar cu r = 1 și q = n − 1 este superior Hessenberg.',
    en: 'Algorithm G adapted to a banded matrix, with r nonzero diagonals below the main diagonal and q above it. The entries outside the band are zero and elimination does not change them, so the loops stop at the edge of the band: at step k only r multipliers are computed, and each row below the pivot is updated on q columns only. With r = q = 1 the matrix is tridiagonal, and with r = 1 and q = n − 1 it is upper Hessenberg.',
  },
  origine: 'carte',
  curs: {
    ro: 'Algoritmul 2.14 (Gb) din cartea cursului, secțiunea 2.9 "Sisteme bandă", rând cu rând; definiția matricei bandă este cea din capitolul 1 al cărții (lățimea inferioară și cea superioară), iar slide-urile din cursul I definesc matricele tridiagonale și Hessenberg. Formula de cost nu este în carte, care o lasă cititorului; aici este numărată pe pseudocod. Exemplul este o matrice tridiagonală aleasă pentru vizualizator.',
    en: 'Algorithm 2.14 (Gb) in the book of the course, section 2.9 "Sisteme bandă", line by line; the definition of a banded matrix is the one in chapter 1 of the book (lower and upper bandwidth), and the slides of course I define tridiagonal and Hessenberg matrices. The cost formula is not in the book, which leaves it to the reader; here it is counted on the pseudocode. The example is a tridiagonal matrix chosen for the visualizer.',
  },
  cost: {
    ro: 'Σ r_k(2q_k + 1) flopi, cu r_k = min(r, n − k) și q_k = min(q, n − k); ≈ n(2rq + r) când r și q sunt mult mai mici decât n, deci ≈ 3n pentru o matrice tridiagonală',
    en: 'Σ r_k(2q_k + 1) flops, with r_k = min(r, n − k) and q_k = min(q, n − k); ≈ n(2rq + r) when r and q are much smaller than n, so ≈ 3n for a tridiagonal matrix',
  },
  estimare: (x) => banda(x.forme.A[0], x.scalari.r, x.scalari.q),
  forma: 'M_{n-1} \\cdots M_1 A = U, \\qquad a_{ij} = 0 \\;\\text{pentru}\\; i - j > r \\;\\text{sau}\\; j - i > q',
  etape: [
    {
      linii: [3, 4],
      tex: '\\mu_{ik} = a_{ik} / a_{kk}, \\quad i = k+1 : \\min(k+r,\\, n)',
      text: { ro: 'doar primele r elemente de sub pivot sunt nenule, deci sunt r multiplicatori', en: 'only the first r entries below the pivot are nonzero, so there are r multipliers' },
    },
    {
      linii: [5, 7],
      tex: 'A(i,\\; k+1\\!:\\!q_1) \\leftarrow A(i,\\; k+1\\!:\\!q_1) - \\mu_{ik}\\, A(k,\\; k+1\\!:\\!q_1), \\quad i = k+1 : \\min(k+r,\\, n),\\ q_1 = \\min(k+q,\\, n)',
      text: { ro: 'se modifică doar blocul de r x q de sub și din dreapta pivotului; restul matricei nu se atinge', en: 'only the r x q block below and to the right of the pivot changes; the rest of the matrix is not touched' },
    },
  ],
  practic: {
    ro: 'Cartea arată (teorema 2.9) că eliminarea fără pivotare păstrează structura: U este bandă cu q diagonale deasupra diagonalei principale, iar multiplicatorii stau doar pe primele r poziții de sub ea. Zerourile din afara benzii, marcate în grilă, nu se citesc și nu se scriu niciodată. Pentru o matrice tridiagonală costul scade de la ≈ 2n³/3 la ≈ 3n flopi; descrierea arată și cât numără algoritmul G pe aceeași matrice. Ca la G, un pivot nul sau mic este o problemă; cu pivotare, banda de deasupra diagonalei se lărgește (vezi GPPb). Cartea cursului (pagina 41) notează că o matrice tridiagonală se poate memora în trei vectori, câte unul pentru fiecare diagonală.',
    en: 'The book shows (theorem 2.9) that elimination without pivoting keeps the structure: U is banded with q diagonals above the main one, and the multipliers sit only in the first r positions below it. The zeros outside the band, marked in the grid, are never read or written. For a tridiagonal matrix the cost drops from ≈ 2n³/3 to ≈ 3n flops; the description also shows how many algorithm G counts on the same matrix. As with G, a zero or small pivot is a problem; with pivoting, the band above the diagonal widens (see GPPb). The book of the course (page 41) notes that a tridiagonal matrix can be stored in three vectors, one per diagonal.',
  },
  iesiri: ['A'],
  numpy: [
    '# NumPy nu are LU fara pivotare: se verifica A = LU cu L, U luate din rezultat',
    'L = np.tril({A}, -1) + np.eye(len(A))',
    'U = np.triu({A})',
    dif('L @ U', 'A'),
  ],
  varianta: { baza: 'G' },
  zerouri: { tablou: 'A', zero: (i, j, s) => i - j > s.r || j - i > s.q },
  sursa: `μ peste A
pentru k = 1 : n-1
    pentru i = k+1 : min(k+r, n)
        a_ik ← μ_ik = a_ik / a_kk
    pentru i = k+1 : min(k+r, n)
        pentru j = k+1 : min(k+q, n)
            a_ij ← a_ij - μ_ik a_kj`,
  intrari: [
    {
      nume: 'A',
      tip: 'matrice',
      exemplu: [[2, 1, 0, 0, 0], [4, 3, 1, 0, 0], [0, 3, 4, 1, 0], [0, 0, 2, 3, 1], [0, 0, 0, 1, 2]],
      descriere: { ro: 'n × n, bandă cu lățimile r și q, cu submatricele lider principale nesingulare', en: 'n × n, banded with widths r and q, with nonsingular leading principal submatrices' },
      natura: 'bandaLider',
      aleator: 'bandaLider',
      latimi: ['r', 'q'],
    },
    { nume: 'r', tip: 'scalar', exemplu: 1, descriere: { ro: 'câte diagonale nenule sunt sub diagonala principală', en: 'how many nonzero diagonals lie below the main diagonal' }, natura: 'latime', cu: 'A' },
    { nume: 'q', tip: 'scalar', exemplu: 1, descriere: { ro: 'câte diagonale nenule sunt deasupra ei', en: 'how many nonzero diagonals lie above it' }, natura: 'latime', cu: 'A' },
  ],
  matriceRezultat: 'eliminare',
  invariant: 'eliminare',
  vederi: 'eliminare',
  perechi: ['G', 'GPP'],
  perecheCost: { cu: 'G', nota: NOTA_COST_BANDA },
  contraexemple: [
    {
      titlu: { ro: 'pivot nul', en: 'zero pivot' },
      explicatie: {
        ro: 'a_11 = 0: fără pivotare, eliminarea nu poate împărți la primul pivot (cartea, teorema 2.9, cere A[k] nesingulare). GPPb pe aceeași matrice merge, cu banda lărgită.',
        en: 'a_11 = 0: without pivoting, elimination cannot divide by the first pivot (the book, theorem 2.9, needs nonsingular A[k]). GPPb on the same matrix works, with a wider band.',
      },
      valori: { A: BANDA_PIVOT_NUL, r: 1, q: 1 },
      final: 'eroare',
    },
  ],
  // pe o matrice banda, elementele din afara benzii sunt zero, deci verificarile sunt cele ale algoritmului plin
  verifica: G.verifica,
  teste: {
    // pe o banda de latimi fixe costul creste liniar cu n
    cost: { intrari: (n, r) => ({ A: gen.banda(n, 2, 1, r), r: 2, q: 1 }), ordin: 1, exact: true },
    invariant: { intrari: (r) => ({ A: gen.cuNatura('bandaLider', [5, 5], r, [1, 2]), r: 1, q: 2 }), pasi: 4 },
  },
}

export default alg

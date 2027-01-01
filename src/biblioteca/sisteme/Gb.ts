import { BANDA_PIVOT_NUL } from '../../contraexemple'
import type { Sursa } from '../../surse'
import { dif } from '../comun'
import { factoriEliminare, invariantEliminare, matriceMk } from '../factori'
import type { Fisa, Zerouri } from '../fisa'
import * as gen from '../generatoare'
import { banda } from './_comun'
import G from './G'

const ALGORITM: Sursa = { doc: 'carte', loc: 'Algoritmul 2.14' }

// elementele din afara benzii
const zero: Zerouri['zero'] = (i, j, s) => i - j > s.r || j - i > s.q

const fisa: Fisa = {
  id: 'Gb',
  capitol: 'sisteme',
  grup: 'eliminare',
  ordine: 20,
  fel: 'direct',
  problema: 'triangularizare',
  titlu: { ro: 'Gb, eliminare gaussiană pentru matrice bandă', en: 'Gb, Gaussian elimination for banded matrices' },
  nume: { ro: 'Gb', en: 'Gb' },
  rezumat: { ro: 'A = LU, fără pivotare, cu A bandă', en: 'A = LU, no pivoting, with A banded' },
  descriere: {
    ro: 'Algoritmul G adaptat la o matrice bandă: sub diagonala principală, doar primele r diagonale pot avea elemente nenule, iar deasupra ei, doar primele q. Elementele din afara benzii sunt zero, iar eliminarea nu le schimbă, deci buclele se opresc la marginea benzii: la pasul k se calculează cel mult r multiplicatori, iar pe linia fiecăruia se actualizează cel mult q coloane. Cu r = q = 1 matricea este tridiagonală, iar cu r = 1 și q = n − 1 este superior Hessenberg.',
    en: 'Algorithm G adapted to a banded matrix: below the main diagonal, only the first r diagonals can hold nonzero entries, and above it, only the first q. The entries outside the band are zero and elimination does not change them, so the loops stop at the edge of the band: at step k at most r multipliers are computed, and on the row of each one at most q columns are updated. With r = q = 1 the matrix is tridiagonal, and with r = 1 and q = n − 1 it is upper Hessenberg.',
  },
  alegere: {
    ro: 'Când A este bandă și pe fiecare coloană j, |a_jj| este mai mare decât suma modulelor celorlalte elemente: în calcul exact, GPPb dă aceiași factori, dar cu r = q = 1 face ≈ 5n flopi, nu ≈ 3n.',
    en: 'When A is banded and in every column j, |a_jj| exceeds the sum of the absolute values of the other entries: in exact arithmetic, GPPb gives the same factors, but for r = q = 1 in ≈ 5n flops, not ≈ 3n.',
  },

  surse: [
    { ...ALGORITM, ce: 'pseudocod' },
    { doc: 'carte', loc: 'Teorema 2.9', ce: 'teorie', pentru: { ro: 'Păstrarea benzii', en: 'Keeping the band' } },
    { doc: 'carte', loc: 'secțiunea 1.6', ce: 'teorie', pentru: { ro: 'Definițiile', en: 'Definitions' } },
  ],
  fataDeSursa: [
    {
      linii: [1, 1],
      text: {
        ro: 'Linie adăugată: declarația. În carte, antetul algoritmului numește doar ce se calculează, U și matricele M_k; că multiplicatorii se scriu peste A se vede din linia lor.',
        en: 'Added line: the declaration. In the book, the header of the algorithm names only what is computed, U and the matrices M_k; that the multipliers are written over A is seen from their line.',
      },
    },
    {
      text: {
        ro: 'Costul este numărat pe liniile de aici. În carte, formula lui este lăsată cititorului, cu observația că numărul de operații este ≪ 2n³/3 dacă r ≪ n sau q ≪ n.',
        en: 'The cost is counted on the lines here. In the book, its formula is left to the reader, with the remark that the number of operations is ≪ 2n³/3 if r ≪ n or q ≪ n.',
      },
    },
  ],

  sursa: `μ peste A
pentru k = 1 : n-1
    pentru i = k+1 : min(k+r, n)
        a_ik ← μ_ik = a_ik / a_kk
    pentru i = k+1 : min(k+r, n)
        pentru j = k+1 : min(k+q, n)
            a_ij ← a_ij - μ_ik a_kj`,
  variabile: {
    A: {
      ro: 'U pe diagonală și pe cele q diagonale de deasupra ei; multiplicatorii, pe cele r diagonale de sub ea; în afara benzii, zerourile de la intrare',
      en: 'U on the diagonal and on the q diagonals above it; the multipliers, on the r diagonals below it; outside the band, the zeros of the input',
    },
  },

  intrari: [
    {
      nume: 'A',
      tip: 'matrice',
      descriere: { ro: 'n × n, cu lățimile r și q', en: 'n × n, with widths r and q' },
      ipoteze: [
        { natura: 'banda', sursa: ALGORITM },
        { natura: 'lider', sursa: ALGORITM },
      ],
      aleator: 'bandaLider',
      latimi: ['r', 'q'],
    },
    {
      nume: 'r',
      tip: 'scalar',
      descriere: { ro: 'lățimea inferioară a benzii: sub diagonala principală, doar primele r diagonale pot avea elemente nenule (a_ij = 0 pentru i − j > r)', en: 'the lower width of the band: below the main diagonal, only the first r diagonals can hold nonzero entries (a_ij = 0 for i − j > r)' },
      ipoteze: [{ natura: 'latime' }],
      cu: 'A',
    },
    {
      nume: 'q',
      tip: 'scalar',
      descriere: { ro: 'lățimea superioară a benzii: deasupra diagonalei principale, doar primele q diagonale pot avea elemente nenule (a_ij = 0 pentru j − i > q)', en: 'the upper width of the band: above the main diagonal, only the first q diagonals can hold nonzero entries (a_ij = 0 for j − i > q)' },
      ipoteze: [{ natura: 'latime' }],
      cu: 'A',
    },
  ],
  exemple: [
    {
      id: 'tridiagonala',
      titlu: { ro: 'tridiagonală, cu multiplicatori întregi', en: 'tridiagonal, with integer multipliers' },
      explicatie: {
        ro: 'Fiecare pas are un singur multiplicator, pe rând 2, 3, 2 și 1, iar actualizarea schimbă un singur element, cel de pe diagonala liniei următoare. U iese cu 2, 1, 1, 1, 1 pe diagonală și 1 deasupra ei: 12 flopi, față de 70 la G pe aceeași matrice.',
        en: 'Each step has a single multiplier, in turn 2, 3, 2 and 1, and the update changes a single entry, the diagonal one of the next row. U comes out with 2, 1, 1, 1, 1 on the diagonal and 1 above it: 12 flops, against 70 for G on the same matrix.',
      },
      valori: { A: [[2, 1, 0, 0, 0], [4, 3, 1, 0, 0], [0, 3, 4, 1, 0], [0, 0, 2, 3, 1], [0, 0, 0, 1, 2]], r: 1, q: 1 },
      final: 'gata',
    },
    {
      id: 'pivot-nul',
      titlu: { ro: 'pivot nul', en: 'zero pivot' },
      explicatie: {
        ro: 'a_11 = 0, deci algoritmul se oprește la împărțirea la primul pivot, deși matricea este nesingulară. GPPb pe aceeași matrice merge până la capăt, cu banda de deasupra diagonalei lărgită.',
        en: 'a_11 = 0, so the algorithm stops at the division by the first pivot, although the matrix is nonsingular. GPPb on the same matrix runs to the end, with a wider band above the diagonal.',
      },
      valori: { A: BANDA_PIVOT_NUL, r: 1, q: 1 },
      final: 'eroare',
    },
    {
      id: 'r-prea-mic',
      titlu: { ro: 'r mai mic decât lățimea inferioară a benzii', en: 'r smaller than the lower width of the band' },
      explicatie: {
        ro: 'Matricea are două diagonale nenule sub cea principală, dar r este 1. Elementul a_31 = 2 nu este citit, deci rămâne neanulat pe poziția (3, 1), iar matricea obținută nu este superior triunghiulară. Rularea se termină fără niciun semnal; cu r = 2, A = LU.',
        en: 'The matrix has two nonzero diagonals below the main one, but r is 1. The entry a_31 = 2 is never read, so it stays, not annihilated, in position (3, 1), and the matrix obtained is not upper triangular. The run ends without any signal; with r = 2, A = LU.',
      },
      valori: { A: [[2, 1, 0, 0], [4, 3, 1, 0], [2, 3, 4, 1], [0, 0, 2, 3]], r: 1, q: 1 },
      final: 'altRezultat',
    },
  ],
  iesiri: ['A'],

  cost: {
    ro: 'Σ r_k(2q_k + 1) flopi, cu r_k = min(r, n − k) și q_k = min(q, n − k); ≈ n(2rq + r) când r și q sunt mult mai mici decât n, deci ≈ 3n pentru o matrice tridiagonală',
    en: 'Σ r_k(2q_k + 1) flops, with r_k = min(r, n − k) and q_k = min(q, n − k); ≈ n(2rq + r) when r and q are much smaller than n, so ≈ 3n for a tridiagonal matrix',
  },
  estimare: (x) => banda(x.forme.A[0], x.scalari.r, x.scalari.q),

  forma: 'M_{n-1} \\cdots M_1 A = U, \\qquad a_{ij} = 0 \\;\\; (i - j > r), \\qquad a_{ij} = 0 \\;\\; (j - i > q)',
  etape: [
    {
      linii: [3, 4],
      tex: '\\mu_{ik} = a_{ik} / a_{kk}, \\quad i = k+1 : \\min(k+r,\\, n)',
      text: { ro: 'multiplicatorii pasului k, cel mult r; sub pivot, doar primele r elemente pot fi nenule', en: 'the multipliers of step k, at most r; below the pivot, only the first r entries can be nonzero' },
      notiuni: ['pivot'],
    },
    {
      linii: [5, 7],
      tex: 'A(i,\\; k+1\\!:\\!q_1) \\leftarrow A(i,\\; k+1\\!:\\!q_1) - \\mu_{ik}\\, A(k,\\; k+1\\!:\\!q_1), \\quad i = k+1 : \\min(k+r,\\, n),\\ q_1 = \\min(k+q,\\, n)',
      text: {
        ro: 'actualizarea schimbă doar blocul de cel mult r × q de sub și din dreapta pivotului; împreună cu zerourile din coloana k, pasul face A ← M_k A; elementele din afara benzii nu se citesc și nu se scriu',
        en: 'the update changes only the block, at most r × q, below and right of the pivot; together with the zeros in column k, the step does A ← M_k A; the entries outside the band are neither read nor written',
      },
      notiuni: ['eliminare'],
      matrice: matriceMk('A', zero),
    },
  ],
  notiuni: ['banda', 'lider', 'flop', 'memorie', 'stabilitate', 'stabilitate_inversa'],

  legaturi: [
    {
      cu: 'G',
      fel: 'structura',
      schimbare: {
        ro: 'Buclele se opresc la marginea benzii, la linia min(k + r, n) și la coloana min(k + q, n), iar la actualizare matricea se parcurge pe linii, nu pe coloane.',
        en: 'The loops stop at the edge of the band, at row min(k + r, n) and at column min(k + q, n), and the update goes through the matrix by rows, not by columns.',
      },
      castig: {
        ro: 'Când r și q sunt mult mai mici decât n, costul scade de la ≈ 2n³/3 la ≈ n(2rq + r) flopi, ≈ 3n la o matrice tridiagonală. G tratează zerourile din afara benzii ca pe orice element. Costul lui Gb este mult sub 2n³/3 și când doar una dintre lățimi este mult mai mică decât n: la o matrice superior Hessenberg, cu r = 1 și q = n − 1, sunt n² − 1 flopi. Tot când r și q sunt mult mai mici decât n, un sistem Ax = b cu A nesingulară, bandă de lățimi r și q, pe care Gb merge până la capăt, se rezolvă mult mai ieftin decât cu S_G: Gb, apoi aceiași multiplicatori aplicați lui b, apoi UTRISb fac împreună cel mult n(2rq + 3r + 2q + 1) flopi, față de ≈ 2n³/3.',
        en: 'When r and q are much smaller than n, the cost drops from ≈ 2n³/3 to ≈ n(2rq + r) flops, ≈ 3n for a tridiagonal matrix. G treats the zeros outside the band like any entry. The cost of Gb is far below 2n³/3 also when only one of the widths is much smaller than n: for an upper Hessenberg matrix, with r = 1 and q = n − 1, there are n² − 1 flops. When r and q are much smaller than n, a system Ax = b with A nonsingular, banded with widths r and q, on which Gb runs to the end, is also solved much more cheaply than with S_G: Gb, then the same multipliers applied to b, then UTRISb take together at most n(2rq + 3r + 2q + 1) flops, against ≈ 2n³/3.',
      },
    },
    {
      cu: 'GPP',
      fel: 'metoda',
      schimbare: {
        ro: 'Pivotul este mereu a_kk, fără căutare și fără interschimbări de linii, iar calculele se fac doar în bandă.',
        en: 'The pivot is always a_kk, with no search and no row swaps, and only the band is computed.',
      },
      castig: {
        ro: 'Banda se păstrează, dar Gb se poate opri la un pivot nul și pe o matrice nesingulară, iar un pivot mic față de elementele de sub el dă multiplicatori mari, care pot mări erorile de rotunjire. Sub diagonala lui L, doar primele r diagonale pot avea elemente nenule, iar deasupra diagonalei lui U, doar primele q.',
        en: 'The band is kept, but Gb can stop at a zero pivot on a nonsingular matrix too, and a pivot that is small against the entries below it gives large multipliers, which can increase the rounding errors. Below the diagonal of L, only the first r diagonals can hold nonzero entries, and above the diagonal of U, only the first q.',
      },
    },
  ],

  zerouri: { tablou: 'A', zero },
  vederi: factoriEliminare('A', undefined, zero),
  invariant: invariantEliminare('A', { doc: 'slide', curs: 'III', titlu: 'Triangularizare prin eliminare gaussiana' }, undefined, ['r', 'q']),
  matriceRezultat: 'eliminare',

  numpy: [
    '# NumPy nu are LU fara pivotare: se verifica A = LU cu L, U luate din rezultat',
    'L = np.tril({A}, -1) + np.eye(len(A))',
    'U = np.triu({A})',
    dif('L @ U', 'A'),
  ],
  // pe o matrice banda, elementele din afara benzii sunt zero, deci verificarile sunt cele ale algoritmului plin
  verifica: G.verifica,
  teste: {
    // pe o banda de latimi fixe costul creste liniar cu n
    cost: { intrari: (n, r) => ({ A: gen.banda(n, 2, 1, r), r: 2, q: 1 }), ordin: 1, exact: true },
    invariant: { intrari: (r) => ({ A: gen.cuNatura('bandaLider', [5, 5], r, [1, 2]), r: 1, q: 2 }), pasi: 4 },
    stricat: ['a_ij - μ_ik a_kj', 'a_ij + μ_ik a_kj'],
  },
}

export default fisa

import { BANDA_PIVOT_NUL } from '../../contraexemple'
import type { Sursa } from '../../surse'
import { dif } from '../comun'
import { factoriEliminare, invariantEliminare, matriceMk, matricePk } from '../factori'
import type { Fisa, Zerouri } from '../fisa'
import * as gen from '../generatoare'
import { banda } from './_comun'
import GPP from './GPP'

const ALGORITM: Sursa = { doc: 'carte', loc: 'Algoritmul 2.15' }
const SISTEME_BANDA: Sursa = { doc: 'carte', loc: 'secțiunea 2.9' }

// elementele din afara benzii, largita de interschimbari la q + r deasupra diagonalei
const zero: Zerouri['zero'] = (i, j, s) => i - j > s.r || j - i > s.q + s.r

const fisa: Fisa = {
  id: 'GPPb',
  capitol: 'sisteme',
  grup: 'eliminare',
  ordine: 40,
  fel: 'direct',
  problema: 'triangularizare',
  titlu: { ro: 'GPPb, eliminare gaussiană cu pivotare parțială pentru matrice bandă', en: 'GPPb, Gaussian elimination with partial pivoting for banded matrices' },
  nume: { ro: 'GPPb', en: 'GPPb' },
  rezumat: { ro: 'PA = LU, cu A bandă', en: 'PA = LU, with A banded' },
  descriere: {
    ro: 'GPP adaptat la o matrice bandă: pivotul se caută doar de la diagonală până la r poziții sub ea, pentru că mai jos coloana k are zerouri. După interschimbare, linia pivotului poate avea elemente nenule până la coloana k + q + r, deci actualizarea merge până acolo: banda de deasupra diagonalei se lărgește de la q la cel mult q + r. Pivotarea completă nu se folosește aici, pentru că interschimbă și coloane, iar atunci banda, în general, nu se mai păstrează.',
    en: 'GPP adapted to a banded matrix: the pivot is searched only from the diagonal down to r positions below it, because column k has zeros further down. After the swap, the pivot row can have nonzero entries up to column k + q + r, so the update goes that far: the band above the diagonal widens from q to at most q + r. Complete pivoting is not used here, because it also swaps columns, and then the band is in general no longer kept.',
  },
  alegere: {
    ro: 'Când despre A se știe doar că este bandă și nesingulară: multiplicatorii rămân cel mult 1 în modul, iar banda se lărgește cu cel mult r diagonale.',
    en: 'When A is only known to be banded and nonsingular: the multipliers stay at most 1 in absolute value, and the band widens by at most r diagonals.',
  },
  echivalent: [
    {
      apel: 'scipy.linalg.lapack.dgbtrf(ab, r, q)',
      diferenta: {
        ro: 'Primește banda într-un tablou ab cu 2r + q + 1 linii, câte una pentru fiecare diagonală a benzii lărgite: a_ij stă pe linia r + q + 1 + i − j, în coloana j, numărate de la 1. Factorii ies într-un tablou de aceeași formă, cu multiplicatorii nemutați, ca aici, iar liniile aduse la pivot sunt numerotate de la 0. La un pivot nul nu se oprește: merge până la capăt și întoarce în info indicele k al primului u_kk nul.',
        en: 'It takes the band in an array ab with 2r + q + 1 rows, one for each diagonal of the widened band: a_ij sits in row r + q + 1 + i − j, column j, counted from 1. The factors come out in an array of the same shape, with the multipliers not moved, as here, and the rows brought to the pivot are numbered from 0. It does not stop at a zero pivot: it runs to the end and returns in info the index k of the first u_kk equal to 0.',
      },
    },
  ],

  surse: [
    { ...ALGORITM, ce: 'pseudocod' },
    { doc: 'carte', loc: 'Teorema 2.10', ce: 'teorie', pentru: { ro: 'Lărgirea benzii', en: 'The widening of the band' } },
    { ...SISTEME_BANDA, ce: 'teorie', pentru: { ro: 'Factorul L și pivotarea completă', en: 'The factor L and complete pivoting' } },
  ],
  fataDeSursa: [
    {
      linii: [1, 2],
      text: {
        ro: 'Linii adăugate: cele două declarații. În carte, antetul algoritmului spune în cuvinte că matricele M_k se memorează peste A, iar matricele P_k, în vectorul p.',
        en: 'Added lines: the two declarations. In the book, the header of the algorithm says in words that the matrices M_k are stored over A, and the matrices P_k in the vector p.',
      },
    },
    {
      linii: [4, 4],
      text: {
        ro: 'La egalitate, linia aleasă este cea cu indicele cel mai mic. În carte se cere doar o linie i_k, din k : r_1, pe care elementul din coloana k are modulul maxim.',
        en: 'On ties, the row chosen is the one with the smallest index. The book asks only for a row i_k, in k : r_1, on which the entry of column k has the largest absolute value.',
      },
    },
    {
      linii: [4, 11],
      text: {
        ro: 'Marginile benzii sunt scrise direct în capetele buclelor, pe liniile 4, 6, 8, 10 și 11. În carte, primul pas al buclei principale le dă întâi un nume: r_1 = min(k + r, n) și q_1 = min(k + q + r, n).',
        en: 'The edges of the band are written straight into the bounds of the loops, on lines 4, 6, 8, 10 and 11. In the book, the first step of the main loop names them first: r_1 = min(k + r, n) and q_1 = min(k + q + r, n).',
      },
    },
    {
      text: {
        ro: 'Costul este numărat pe liniile de aici. În carte, în locul unei formule stă comparația cu varianta fără pivotare, care costă mai puțin, și cu 2n³/3.',
        en: 'The cost is counted on the lines here. In the book, in place of a formula there is the comparison with the variant without pivoting, which costs less, and with 2n³/3.',
      },
    },
    {
      greseala: {
        loc: ALGORITM,
        scrie: {
          ro: 'În carte, sub algoritm, despre numărul de operații scrie "dacă r ≪ n sau q ≪ n, acesta este totuși ≪ 2n³/3".',
          en: 'In the book, below the algorithm, it says of the number of operations "dacă r ≪ n sau q ≪ n, acesta este totuși ≪ 2n³/3" (if r ≪ n or q ≪ n, it is still ≪ 2n³/3).',
        },
        corect: {
          ro: 'Condiția este doar r ≪ n. Cu q = 5 și r = n − 1, banda lărgită cuprinde tot triunghiul superior, iar costul este cel al algoritmului GPP: 0.999 din 2n³/3 la n = 1000.',
          en: 'The condition is only r ≪ n. With q = 5 and r = n − 1, the widened band covers the whole upper triangle, and the cost is that of algorithm GPP: 0.999 of 2n³/3 at n = 1000.',
        },
      },
    },
    {
      greseala: {
        loc: SISTEME_BANDA,
        scrie: {
          ro: 'În carte scrie "pivotarea parțială conduce la o matrice U superior triunghiulară bandă de lățime mai mare decât cea a matricei inițiale A".',
          en: 'The book says "pivotarea parțială conduce la o matrice U superior triunghiulară bandă de lățime mai mare decât cea a matricei inițiale A" (partial pivoting leads to a banded upper triangular matrix U, wider than the initial matrix A).',
        },
        corect: {
          ro: 'Lățimea poate crește, până la q + r. La matricea tridiagonală cu 9, 7, 5 și 3 pe diagonală și 1 pe cele două diagonale vecine nu se mută nicio linie, deci U are lățimea q a lui A.',
          en: 'The width can grow, up to q + r. For the tridiagonal matrix with 9, 7, 5 and 3 on the diagonal and 1 on the two neighbouring diagonals no row moves, so U has the width q of A.',
        },
      },
    },
    {
      greseala: {
        loc: SISTEME_BANDA,
        scrie: {
          ro: 'În carte, despre PA = LU, scrie "matricea inferior triunghiulară L nu mai este bandă".',
          en: 'In the book, about PA = LU, it says "matricea inferior triunghiulară L nu mai este bandă" (the lower triangular matrix L is no longer banded).',
        },
        corect: {
          ro: 'L poate să nu mai fie bandă. La matricea tridiagonală cu 9, 7, 5 și 3 pe diagonală și 1 pe cele două diagonale vecine nu se mută nicio linie, deci P = I, iar L rămâne bandă.',
          en: 'L may no longer be banded. For the tridiagonal matrix with 9, 7, 5 and 3 on the diagonal and 1 on the two neighbouring diagonals no row moves, so P = I and L stays banded.',
        },
      },
    },
    {
      greseala: {
        loc: SISTEME_BANDA,
        scrie: {
          ro: 'În carte scrie "pivotarea completă distruge structura bandă".',
          en: 'The book says "pivotarea completă distruge structura bandă" (complete pivoting destroys the band structure).',
        },
        corect: {
          ro: 'Pivotarea completă poate distruge banda. La matricea tridiagonală cu 9, 7, 5 și 3 pe diagonală și 1 pe cele două diagonale vecine, cel mai mare element este la fiecare pas chiar pe locul pivotului: nu se mută nicio linie și nicio coloană, iar banda se păstrează.',
          en: 'Complete pivoting can destroy the band. For the tridiagonal matrix with 9, 7, 5 and 3 on the diagonal and 1 on the two neighbouring diagonals, at every step the largest entry already sits in the place of the pivot: no row and no column moves, and the band is kept.',
        },
      },
    },
  ],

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
  variabile: {
    A: {
      ro: 'U pe diagonală și pe cele q + r diagonale de deasupra ei; multiplicatorii, pe cele r diagonale de sub ea; în rest, zerourile de la intrare',
      en: 'U on the diagonal and on the q + r diagonals above it; the multipliers, on the r diagonals below it; elsewhere, the zeros of the input',
    },
    p: { ro: 'p_k este linia adusă pe locul k la pasul k; k, dacă nu s-a schimbat nimic', en: 'p_k is the row brought to place k at step k; k, when nothing was swapped' },
    i_k: { ro: 'linia celui mai mare element, în modul, din coloana k, de la diagonală până la r poziții sub ea', en: 'the row of the largest entry, in absolute value, of column k, from the diagonal down to r positions below it' },
  },

  intrari: [
    {
      nume: 'A',
      tip: 'matrice',
      descriere: { ro: 'n × n, cu lățimile r și q', en: 'n × n, with widths r and q' },
      ipoteze: [
        { natura: 'banda', sursa: ALGORITM },
        { natura: 'nesingulara', sursa: ALGORITM },
      ],
      aleator: 'bandaNesingulara',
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
      id: 'muta-fiecare-linie',
      titlu: { ro: 'fiecare pas mută o linie', en: 'every step moves a row' },
      explicatie: {
        ro: 'La fiecare pas pivotul este elementul de sub diagonală, deci p = (2, 3, 4, 5). Banda de deasupra diagonalei se lărgește de la q = 1 la q + r = 2, iar în PA = LU toți multiplicatorii ajung pe ultima linie a lui L, care nu mai este bandă. Sunt 18 flopi, față de 70 la GPP pe aceeași matrice.',
        en: 'At every step the pivot is the entry below the diagonal, so p = (2, 3, 4, 5). The band above the diagonal widens from q = 1 to q + r = 2, and in PA = LU all the multipliers end up in the last row of L, which is no longer banded. It takes 18 flops, against 70 for GPP on the same matrix.',
      },
      valori: { A: [[1, 2, 0, 0, 0], [3, 1, 1, 0, 0], [0, 4, 1, 2, 0], [0, 0, 1, 3, 1], [0, 0, 0, 2, 1]], r: 1, q: 1 },
      final: 'gata',
    },
    {
      id: 'opreste-Gb',
      titlu: { ro: 'matricea care oprește Gb', en: 'the matrix that stops Gb' },
      explicatie: {
        ro: 'Gb se oprește la pivotul nul de la pasul 1. GPPb aduce linia 2 în locul liniei 1 și merge până la capăt; odată cu linia 2 urcă și a_23 = 1, care devine u_13, deci banda de deasupra diagonalei se lărgește de la q = 1 la q + r = 2.',
        en: 'Gb stops at the zero pivot of step 1. GPPb brings row 2 in place of row 1 and runs to the end; together with row 2 the entry a_23 = 1 also moves up and becomes u_13, so the band above the diagonal widens from q = 1 to q + r = 2.',
      },
      valori: { A: BANDA_PIVOT_NUL, r: 1, q: 1 },
      final: 'gata',
    },
    {
      id: 'singulara',
      titlu: { ro: 'matrice singulară', en: 'singular matrix' },
      explicatie: {
        ro: 'Suma elementelor de pe fiecare linie este 0, deci coloanele nu sunt liniar independente. GPPb merge până la capăt, dar U iese cu u_44 = 0, deci singulară, iar sistemul Ax = b nu are soluție unică. Nicio linie nu s-a mutat, așa că aici L este tot bandă.',
        en: 'The entries of every row add up to 0, so the columns are not linearly independent. GPPb runs to the end, but U comes out with u_44 = 0, hence singular, and the system Ax = b has no unique solution. No row has moved, so here L is still banded.',
      },
      valori: { A: [[1, -1, 0, 0], [-1, 2, -1, 0], [0, -1, 2, -1], [0, 0, -1, 1]], r: 1, q: 1 },
      final: 'gata',
    },
    {
      id: 'coloana-nula',
      titlu: { ro: 'singulară, cu o coloană nulă', en: 'singular, with a zero column' },
      explicatie: {
        ro: 'În prima coloană nu există niciun pivot nenul de adus: pivotul de la pasul 1 este 0, iar GPPb se oprește la împărțirea la el.',
        en: 'The first column has no nonzero pivot to bring up: the pivot of step 1 is 0, and GPPb stops at the division by it.',
      },
      valori: { A: [[0, 1, 0, 0], [0, 2, 1, 0], [0, 1, 1, 1], [0, 0, 1, 3]], r: 1, q: 1 },
      final: 'eroare',
    },
    {
      id: 'r-prea-mic',
      titlu: { ro: 'r mai mic decât lățimea inferioară a benzii', en: 'r smaller than the lower width of the band' },
      explicatie: {
        ro: 'Matricea are două diagonale nenule sub cea principală, dar r este 1. Elementul a_31 = 2 nu este citit, deci nu poate fi ales pivot și rămâne neanulat pe poziția (3, 1), iar matricea obținută nu este superior triunghiulară. Rularea se termină fără niciun semnal; cu r = 2, PA = LU.',
        en: 'The matrix has two nonzero diagonals below the main one, but r is 1. The entry a_31 = 2 is never read, so it cannot be chosen as pivot and stays, not annihilated, in position (3, 1), and the matrix obtained is not upper triangular. The run ends without any signal; with r = 2, PA = LU.',
      },
      valori: { A: [[2, 1, 0, 0], [4, 3, 1, 0], [2, 3, 4, 1], [0, 0, 2, 3]], r: 1, q: 1 },
      final: 'altRezultat',
    },
  ],
  iesiri: ['A', 'p'],

  cost: {
    ro: 'Σ r_k(2q_k + 1) flopi, cu r_k = min(r, n − k) și q_k = min(q + r, n − k), plus Σ r_k comparații pentru pivot, nenumărate ca flopi; ≈ n(2r(q + r) + r) flopi și ≈ nr comparații când r și q sunt mult mai mici decât n',
    en: 'Σ r_k(2q_k + 1) flops, with r_k = min(r, n − k) and q_k = min(q + r, n − k), plus Σ r_k comparisons for the pivot, not counted as flops; ≈ n(2r(q + r) + r) flops and ≈ nr comparisons when r and q are much smaller than n',
  },
  estimare: (x) => banda(x.forme.A[0], x.scalari.r, x.scalari.q + x.scalari.r),

  forma: 'M_{n-1} P_{n-1} \\cdots M_1 P_1 A = U, \\qquad u_{ij} = 0 \\;\\; (j - i > q + r)',
  etape: [
    {
      linii: [4, 5],
      tex: '|a_{i_k k}| = \\max_{i = k : r_1} |a_{ik}|, \\qquad r_1 = \\min(k + r,\\, n)',
      text: {
        ro: 'pivotul se caută doar în banda coloanei k; la egalitate se ia linia cu indicele cel mai mic; p_k reține linia lui',
        en: 'the pivot is searched only within the band of column k; on ties the row with the smallest index is taken; p_k records its row',
      },
      notiuni: ['pivot'],
    },
    {
      linii: [6, 7],
      tex: 'A(k,\\, k\\!:\\!q_1) \\leftrightarrow A(i_k,\\, k\\!:\\!q_1), \\qquad q_1 = \\min(k + q + r,\\, n)',
      text: {
        ro: 'liniile k și i_k se interschimbă de la coloana k încolo; este A ← P_k A, care poate aduce în linia k elemente nenule până la coloana k + q + r; multiplicatorii din coloanele dinainte rămân pe loc',
        en: 'rows k and i_k are swapped from column k onwards; this is A ← P_k A, which can bring into row k nonzero entries up to column k + q + r; the multipliers of the earlier columns stay in place',
      },
      matrice: matricePk('A', 'p'),
    },
    {
      linii: [8, 12],
      tex: '\\mu_{ik} = a_{ik} / a_{kk}, \\quad a_{ij} \\leftarrow a_{ij} - \\mu_{ik}\\, a_{kj}, \\quad i = k+1 : r_1,\\ j = k+1 : q_1',
      text: {
        ro: 'multiplicatorii, cu modulul cel mult 1, și actualizarea, limitate la bandă; împreună fac A ← M_k A',
        en: 'the multipliers, at most 1 in absolute value, and the update, limited to the band; together they do A ← M_k A',
      },
      notiuni: ['eliminare', 'stabilitate'],
      matrice: matriceMk('A', zero),
    },
  ],
  notiuni: ['banda', 'indici', 'stabilitate_inversa'],

  legaturi: [
    {
      cu: 'GPP',
      fel: 'structura',
      schimbare: {
        ro: 'Pivotul se caută doar până la linia min(k + r, n), iar interschimbarea și actualizarea se opresc la coloana min(k + q + r, n); la actualizare matricea se parcurge pe linii, nu pe coloane.',
        en: 'The pivot is searched only down to row min(k + r, n), and the swap and the update stop at column min(k + q + r, n); the update goes through the matrix by rows, not by columns.',
      },
      castig: {
        ro: 'Când r și q sunt mult mai mici decât n, costul scade de la ≈ 2n³/3 la ≈ n(2r(q + r) + r) flopi, ≈ 5n la o matrice tridiagonală. Interschimbările și factorii sunt aceiași. Lățimea r trebuie să fie mică: cu r apropiat de n, banda lărgită cuprinde aproape tot triunghiul superior oricât de mic ar fi q, iar costul este aproape cel al algoritmului GPP.',
        en: 'When r and q are much smaller than n, the cost drops from ≈ 2n³/3 to ≈ n(2r(q + r) + r) flops, ≈ 5n for a tridiagonal matrix. The swaps and the factors are the same. The width r has to be small: with r close to n, the widened band covers almost the whole upper triangle however small q is, and the cost is almost that of algorithm GPP.',
      },
    },
    {
      cu: 'Gb',
      fel: 'metoda',
      schimbare: {
        ro: 'Înaintea eliminării, la fiecare pas, linia celui mai mare element în modul din banda coloanei k se aduce pe locul pivotului.',
        en: 'Before the elimination, at every step, the row of the entry with the largest absolute value in the band of column k is brought to the place of the pivot.',
      },
      castig: {
        ro: 'În calcul exact merge până la capăt pe orice matrice bandă nesingulară, cu multiplicatori de cel mult 1 în modul, dar deasupra diagonalei lui U pot avea elemente nenule primele q + r diagonale, nu doar primele q. În PA = LU, matricea L nu mai este, în general, bandă: are cel mult r elemente nenule sub diagonală pe fiecare coloană, dar interschimbările următoare le pot muta mai jos.',
        en: 'In exact arithmetic it runs to the end on any nonsingular banded matrix, with multipliers of at most 1 in absolute value, but above the diagonal of U the first q + r diagonals can hold nonzero entries, not only the first q. In PA = LU, the matrix L is in general no longer banded: it has at most r nonzero entries below the diagonal in each column, but the later swaps can move them further down.',
      },
    },
  ],

  zerouri: { tablou: 'A', zero },
  vederi: factoriEliminare('A', 'p'),
  invariant: invariantEliminare('A', { doc: 'slide', curs: 'III', titlu: 'Algoritmul GPP - Eliminare gaussiana cu pivotare partiala' }, 'p', ['r', 'q']),
  matriceRezultat: 'eliminare',

  numpy: [
    '# det(A) = (-1)^(numarul de interschimbari) * produsul diagonalei lui U',
    'semn = (-1) ** np.count_nonzero({p} != np.arange(len({p})))',
    'print("np.linalg.det(A) =", np.linalg.det(A))',
    dif('semn * np.prod(np.diag({A}))', 'np.linalg.det(A)'),
  ],
  // pe o matrice banda, elementele din afara benzii sunt zero, deci verificarile sunt cele ale algoritmului plin
  verifica: GPP.verifica,
  teste: {
    // pe o banda de latimi fixe costul creste liniar cu n
    cost: { intrari: (n, r) => ({ A: gen.banda(n, 2, 1, r), r: 2, q: 1 }), ordin: 1, exact: true },
    invariant: { intrari: (r) => ({ A: gen.cuNatura('bandaNesingulara', [5, 5], r, [1, 1]), r: 1, q: 1 }), pasi: 4 },
    stricat: ['a_ij - μ_ik a_kj', 'a_ij + μ_ik a_kj'],
  },
}

export default fisa

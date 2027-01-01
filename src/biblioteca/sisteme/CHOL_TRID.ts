import { produs, transpusa } from '../../motor/numeric'
import { matrice, reziduu } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { dif } from '../comun'
import { cate, factoriCholesky, grila, invariantCholesky, la, matrice as tabloul } from '../factori'
import type { Fisa, Invariant } from '../fisa'
import * as gen from '../generatoare'

const PROBLEMA: Sursa = { doc: 'seminar', nr: 2, loc: 'Problema 2.8' }

// Formula si abaterea sunt cele de la CHOL, cu banda de latime 1; enuntul si motivul sunt ale matricei tridiagonale:
// din coloana k se calculeaza doar l_kk si l_{k+1,k}. Prima coloana este gata inaintea buclei.
const invariant: Invariant = {
  ...invariantCholesky('T', PROBLEMA, 1),
  text: (m) => {
    const c = m.completi + 1
    if (c >= tabloul(m.intrari, 'T').n) return { ro: 'Toate coloanele lui L sunt gata: dacă T este simetrică și tridiagonală, T = LLᵀ, cu L inferior bidiagonală.', en: 'All columns of L are done: if T is symmetric and tridiagonal, T = LLᵀ, with L lower bidiagonal.' }
    return {
      ro: `${cate(c, 'Prima coloană a lui L este gata', 'Primele {0} coloane ale lui L sunt gata')}: dacă T este simetrică și tridiagonală, în ${cate(c, 'prima coloană', 'primele {0} coloane')} este deja egală cu produsul LLᵀ, cu L inferior bidiagonală, iar restul lui L se calculează din coloanele următoare.`,
      en: `${cate(c, 'The first column of L is done', 'The first {0} columns of L are done')}: if T is symmetric and tridiagonal, in ${cate(c, 'the first column', 'the first {0} columns')} it already equals the product LLᵀ, with L lower bidiagonal, and the rest of L comes from the next columns.`,
    }
  },
  seMentine: {
    text: {
      ro: 'Pasul k folosește coloana k − 1 a lui L, care este gata, și elementele lui T din coloana k, cel diagonal și cel de sub el, peste care nu s-a scris încă. T fiind tridiagonală, pe linia k a lui L, înaintea diagonalei, doar elementul din coloana k − 1 poate fi nenul, deci ecuația lui t_kk din T = LLᵀ îl dă pe l_kk, scris peste t_kk (radicalul cere ca sub el să nu fie o valoare negativă). Pentru k < n și i = k + 1, în ecuația lui t_ik rămâne doar produsul l_ik l_kk, care îl dă pe l_ik, scris peste t_ik (împărțirea cere l_kk ≠ 0). Pentru i > k + 1, t_ik = 0 și l_ij = 0 pentru fiecare j < k, deci l_ik = 0, fără calcul. Pentru i < k, elementele din pozițiile (i, k) și (k, i) sunt egale în T, când ea este simetrică, și în LLᵀ, care este simetrică întotdeauna; (k, i) este într-una din primele k − 1 coloane, unde egalitatea ținea deja, iar coloanele acelea ale lui L nu s-au schimbat. T este deci egală cu LLᵀ în primele k coloane.',
      en: 'Step k uses column k − 1 of L, which is done, and the entries of T in column k, the diagonal one and the one below it, which have not been overwritten yet. Since T is tridiagonal, in row k of L, before the diagonal, only the entry in column k − 1 can be nonzero, so the equation of t_kk in T = LLᵀ gives l_kk, written over t_kk (the square root needs a value under it that is not negative). For k < n and i = k + 1, only the product l_ik l_kk remains in the equation of t_ik, which gives l_ik, written over t_ik (the division needs l_kk ≠ 0). For i > k + 1, t_ik = 0 and l_ij = 0 for every j < k, so l_ik = 0, with no computation. For i < k, the entries in positions (i, k) and (k, i) are equal in T, when it is symmetric, and in LLᵀ, which is always symmetric; (k, i) is in one of the first k − 1 columns, where the equality already held, and those columns of L have not changed. So T equals LLᵀ in the first k columns.',
    },
    formula: 't_{kk} = l_{k,k-1}^2 + l_{kk}^2, \\qquad t_{k+1,k} = l_{k+1,k}\\, l_{kk}',
  },
}

const fisa: Fisa = {
  id: 'CHOL_TRID',
  capitol: 'sisteme',
  grup: 'factorizari',
  ordine: 25,
  fel: 'direct',
  problema: 'factorizare',
  titlu: { ro: 'CHOL_TRID, factorizare Cholesky pe o matrice tridiagonală', en: 'CHOL_TRID, Cholesky factorization of a tridiagonal matrix' },
  nume: { ro: 'CHOL_TRID', en: 'CHOL_TRID' },
  rezumat: { ro: 'T = LLᵀ, cu T tridiagonală', en: 'T = LLᵀ, with T tridiagonal' },
  descriere: {
    ro: 'Factorizarea Cholesky T = LLᵀ pentru o matrice simetrică, tridiagonală (cu elemente nenule doar pe diagonală și pe cele două diagonale vecine) și pozitiv definită. L iese inferior bidiagonală: sub diagonală, pe coloana k < n, doar elementul l_{k+1,k} poate fi nenul. De aceea l_11 este radicalul lui t_11, iar de la k = 2 din suma de pătrate de la CHOL rămâne un singur termen: l_kk este radicalul lui t_kk − l_{k,k-1}². Suma de produse dispare: pentru k < n, l_{k+1,k} este t_{k+1,k} împărțit la l_kk. Se citesc doar diagonala și subdiagonala lui T, iar L se scrie peste ele.',
    en: 'The Cholesky factorization T = LLᵀ for a matrix that is symmetric, tridiagonal (with nonzero entries only on the diagonal and its two neighbouring diagonals) and positive definite. L comes out lower bidiagonal: below the diagonal, in column k < n, only the entry l_{k+1,k} can be nonzero. So l_11 is the square root of t_11, and from k = 2 on a single term remains from the sum of squares of CHOL: l_kk is the square root of t_kk − l_{k,k-1}². The sum of products disappears: for k < n, l_{k+1,k} is t_{k+1,k} divided by l_kk. Only the diagonal and the subdiagonal of T are read, and L overwrites them.',
  },
  precizie: {
    ro: 'Dacă T este simetrică și tridiagonală, rularea ajunge la capăt și nu apar depășiri, LLᵀ diferă de T, element cu element, cu cel mult de ordinul ε_M |t_ij|, unde ε_M este precizia mașinii, oricât de rău condiționată este T. Rotunjirile pot însă da un număr negativ sau 0 sub radical și la o matrice pozitiv definită: algoritmul se oprește atunci la radical sau la împărțire, iar un 0 la ultimul pas trece fără niciun semnal, cu l_nn = 0.',
    en: 'If T is symmetric and tridiagonal, the run reaches the end and no overflow or underflow occurs, LLᵀ differs from T, entry by entry, by at most the order of ε_M |t_ij|, where ε_M is the machine precision, however ill conditioned T is. Rounding can, however, give a negative number or 0 under the square root for a positive definite matrix too: the algorithm then stops at the root or at the division, and a 0 at the last step passes with no signal, with l_nn = 0.',
  },
  alegere: {
    ro: 'Când T este tridiagonală, simetrică și pozitiv definită, iar memoria contează: de păstrat sunt 2n − 1 numere, față de 3n − 2 la Gb.',
    en: 'When T is tridiagonal, symmetric and positive definite, and memory matters: there are 2n − 1 numbers to store, against 3n − 2 with Gb.',
  },
  echivalent: [
    {
      apel: 'scipy.linalg.cholesky_banded(ab, lower=True)',
      diferenta: {
        ro: 'Primește doar diagonala și subdiagonala lui T, pe cele două linii ale lui ab, și le întoarce la fel pe ale lui L. Când factorizarea nu se poate încheia, ridică excepția LinAlgError.',
        en: 'It takes only the diagonal and the subdiagonal of T, in the two rows of ab, and returns those of L in the same way. When the factorization cannot be completed, it raises the exception LinAlgError.',
      },
    },
    {
      apel: 'numpy.linalg.cholesky(T)',
      diferenta: {
        ro: 'Întoarce același L, până la rotunjiri, într-o matrice nouă, cu zerouri deasupra diagonalei, dar lucrează pe matricea plină.',
        en: 'It returns the same L, up to rounding, in a new matrix, with zeros above the diagonal, but it works on the full matrix.',
      },
    },
  ],

  surse: [
    { ...PROBLEMA, ce: 'pseudocod' },
    { doc: 'carte', loc: 'secțiunea 2.11', ce: 'teorie', pentru: { ro: 'Păstrarea benzii', en: 'Keeping the band' } },
    { doc: 'carte', loc: 'Problema 2.29', ce: 'problema' },
    { doc: 'laborator', nr: 3, loc: 'sarcina B.3', ce: 'problema' },
  ],
  fataDeSursa: [
    {
      linii: [1, 1],
      text: {
        ro: 'Linie adăugată: declarația. În seminar, antetul algoritmului spune în cuvinte că L suprascrie partea inferior triunghiulară a lui T.',
        en: 'Added line: the declaration. In the seminar, the header of the algorithm says in words that L overwrites the lower triangular part of T.',
      },
    },
    {
      linii: [3, 3],
      greseala: {
        loc: PROBLEMA,
        scrie: {
          ro: 'În seminar, la algoritmul CHOL_TRID lipsește condiția n ≥ 2, deși pasul 2 citește t_21.',
          en: 'In the seminar, the condition n ≥ 2 is missing from algorithm CHOL_TRID, although step 2 reads t_21.',
        },
        corect: {
          ro: 'Algoritmul cere n ≥ 2: la n = 1 elementul t_21 nu există, iar factorul este doar l_11 = √t_11.',
          en: 'The algorithm needs n ≥ 2: for n = 1 the entry t_21 does not exist, and the factor is just l_11 = √t_11.',
        },
      },
    },
    {
      linii: [6, 7],
      text: {
        ro: 'Împărțirea stă sub testul k < n; în pseudocodul din seminar vine după "dacă k = n atunci stop", iar în programul MATLAB de acolo stă, ca aici, sub testul k ≠ n. Aici stop înseamnă o rulare oprită, nu una terminată.',
        en: 'The division sits under the test k < n; in the pseudocode of the seminar it comes after "dacă k = n atunci stop" (if k = n then stop), and in the MATLAB program given there it sits, as here, under the test k ≠ n. Here stop means a stopped run, not a finished one.',
      },
    },
    {
      greseala: {
        loc: PROBLEMA,
        scrie: {
          ro: 'În seminar, la pasul k al derivării, scrie "l_ik = 0, i = k + 1 : n".',
          en: 'The seminar writes, at step k of the derivation, "l_ik = 0, i = k + 1 : n".',
        },
        corect: {
          ro: 'Este i = k + 2 : n: elementul l_{k+1,k}, de sub diagonală, este t_{k+1,k} / l_kk, nu 0.',
          en: 'It is i = k + 2 : n: the entry l_{k+1,k}, below the diagonal, is t_{k+1,k} / l_kk, not 0.',
        },
      },
    },
    {
      greseala: {
        loc: PROBLEMA,
        scrie: {
          ro: 'În seminar, pașii algoritmului sunt numerotați "1.", "2.", "4.".',
          en: 'In the seminar, the steps of the algorithm are numbered "1.", "2.", "4.".',
        },
        corect: {
          ro: 'Al treilea pas, bucla după k, are numărul 3; nu lipsește niciun pas.',
          en: 'The third step, the loop over k, has number 3; no step is missing.',
        },
      },
    },
  ],

  sursa: `L peste T
t_11 ← l_11 = √t_11
t_21 ← l_21 = t_21 / l_11
pentru k = 2 : n
    t_kk ← l_kk = √(t_kk - l_{k,k-1}^2)
    dacă k < n atunci    % ultima coloană are doar elementul diagonal
        t_{k+1,k} ← l_{k+1,k} = t_{k+1,k} / l_kk`,
  traduceri: { '% ultima coloană are doar elementul diagonal': '% the last column has only the diagonal entry' },
  variabile: {
    T: { ro: 'L pe diagonală și pe subdiagonală; deasupra diagonalei, elementele lui T, neschimbate', en: 'L on the diagonal and on the subdiagonal; above the diagonal, the entries of T, unchanged' },
  },

  intrari: [
    {
      nume: 'T',
      tip: 'matrice',
      descriere: { ro: 'n × n, n ≥ 2', en: 'n × n, n ≥ 2' },
      ipoteze: [
        { natura: 'tridiagonala', sursa: PROBLEMA },
        { natura: 'spd', sursa: PROBLEMA },
      ],
      aleator: 'tridiagonalaSpd',
    },
  ],
  exemple: [
    {
      id: 'factor-intreg',
      titlu: { ro: 'factor cu numere întregi', en: 'factor with integer entries' },
      explicatie: {
        ro: 'Prima coloană: l_11 = √4 = 2 și l_21 = 2/2 = 1. La k = 2, l_22 = √(10 − 1²) = 3 și l_32 = −6/3 = −2; la k = 3, l_33 = √(5 − 4) = 1 și l_43 = 3; la k = 4, l_44 = √(13 − 9) = 2. Sunt 9 flopi, față de 26 la CHOL pe aceeași matrice.',
        en: 'The first column: l_11 = √4 = 2 and l_21 = 2/2 = 1. At k = 2, l_22 = √(10 − 1²) = 3 and l_32 = −6/3 = −2; at k = 3, l_33 = √(5 − 4) = 1 and l_43 = 3; at k = 4, l_44 = √(13 − 9) = 2. This takes 9 flops, against 26 for CHOL on the same matrix.',
      },
      valori: { T: [[4, 2, 0, 0], [2, 10, -6, 0], [0, -6, 5, 3], [0, 0, 3, 13]] },
      final: 'gata',
    },
    {
      id: 'nedefinita',
      titlu: { ro: 'simetrică, dar nu pozitiv definită', en: 'symmetric, but not positive definite' },
      explicatie: {
        ro: 'La k = 2, sub radical iese 1 − 2² = −3, iar rularea se oprește la radical. CHOL se oprește pe aceeași matrice cu un mesaj, pentru că testează semnul înaintea radicalului; aici testul lipsește.',
        en: 'At k = 2, the number under the root is 1 − 2² = −3, and the run stops at the root. CHOL stops on the same matrix with a message, because it tests the sign before the root; here there is no such test.',
      },
      valori: { T: [[1, 2], [2, 1]] },
      final: 'eroare',
    },
    {
      id: 'nesimetrica',
      titlu: { ro: 'tridiagonală, dar nesimetrică', en: 'tridiagonal, but not symmetric' },
      explicatie: {
        ro: 'Algoritmul citește doar diagonala și subdiagonala, deci nu vede că t_12 = 1 diferă de t_21 = 2. Ajunge la capăt cu L = [2 0; 1 2], fără niciun semnal, dar LLᵀ = [4 2; 2 5], nu T.',
        en: 'The algorithm reads only the diagonal and the subdiagonal, so it does not see that t_12 = 1 differs from t_21 = 2. It runs to the end with L = [2 0; 1 2], with no signal, but LLᵀ = [4 2; 2 5], not T.',
      },
      valori: { T: [[4, 1], [2, 5]] },
      final: 'altRezultat',
    },
    {
      id: 'zero-inainte-de-ultimul-pas',
      titlu: { ro: 'zero înainte de ultimul pas', en: 'zero before the last step' },
      explicatie: {
        ro: 'T este pozitiv semidefinită și singulară, deci nu este pozitiv definită: la k = 2 iese l_22 = √(1 − 1²) = 0, iar l_32 = t_32/l_22 nu se poate calcula. Rularea se oprește la împărțire.',
        en: 'T is positive semidefinite and singular, so it is not positive definite: at k = 2, l_22 = √(1 − 1²) = 0 comes out, and l_32 = t_32/l_22 cannot be computed. The run stops at the division.',
      },
      valori: { T: [[1, 1, 0], [1, 1, 0], [0, 0, 2]] },
      final: 'eroare',
    },
    {
      id: 'semidefinita',
      titlu: { ro: 'zero la ultimul pas', en: 'zero at the last step' },
      explicatie: {
        ro: 'T este pozitiv semidefinită și singulară, deci nu este pozitiv definită: la ultimul pas iese l_22 = √(1 − 1²) = 0, iar rularea se termină fără niciun semnal. LLᵀ = T, dar L este singulară, deci un sistem cu ea nu are soluție unică.',
        en: 'T is positive semidefinite and singular, so it is not positive definite: at the last step l_22 = √(1 − 1²) = 0 comes out, and the run finishes with no signal. LLᵀ = T, but L is singular, so a system with it has no unique solution.',
      },
      valori: { T: [[4, 2], [2, 1]] },
      final: 'gata',
    },
    {
      id: 'plina',
      titlu: { ro: 'pozitiv definită, dar plină', en: 'positive definite, but full' },
      explicatie: {
        ro: 'Elementul t_31 = 2 nu este citit niciodată: rularea se termină fără niciun semnal, iar LLᵀ are 0 pe poziția (3, 1), deci nu este T.',
        en: 'The entry t_31 = 2 is never read: the run finishes with no signal, and LLᵀ has 0 in position (3, 1), so it is not T.',
      },
      valori: { T: [[4, 2, 2], [2, 5, 3], [2, 3, 6]] },
      final: 'altRezultat',
    },
    {
      id: 'zero-din-rotunjiri',
      titlu: { ro: 'zero din rotunjiri, cu 3 cifre', en: 'zero from rounding, with 3 digits' },
      explicatie: {
        ro: 'T este pozitiv definită: t_11 = 1, iar determinantul este 1.3 − 1.14² = 0.0004. Cu 3 cifre, 1.14² = 1.2996 se rotunjește la 1.3, deci l_22 iese 0 și rularea se termină fără niciun semnal; CHOL, care testează α ≤ 0, se oprește. În dublă precizie, l_22 = 0.02.',
        en: 'T is positive definite: t_11 = 1, and the determinant is 1.3 − 1.14² = 0.0004. With 3 digits, 1.14² = 1.2996 is rounded to 1.3, so l_22 comes out 0 and the run finishes with no signal; CHOL, which tests α ≤ 0, stops. In double precision, l_22 = 0.02.',
      },
      valori: { T: [[1, 1.14], [1.14, 1.3]] },
      cifre: 3,
      final: 'gata',
    },
  ],
  iesiri: ['T'],

  cost: { ro: '3n − 3 flopi și n radicali', en: '3n − 3 flops and n square roots' },
  estimare: (x) => 3 * x.forme.T[0] - 3,

  forma: 'T = L L^T, \\qquad t_{ij} = 0 \\;\\; (|i - j| > 1)',
  etape: [
    {
      linii: [2, 3],
      tex: 'l_{11} = \\sqrt{t_{11}}, \\qquad l_{21} = t_{21} / l_{11}',
      text: { ro: 'prima coloană a lui L: elementul diagonal și cel de sub el', en: 'the first column of L: the diagonal entry and the one below it' },
      notiuni: ['cholesky'],
    },
    {
      linii: [5, 5],
      tex: 'l_{kk} = \\sqrt{t_{kk} - l_{k,k-1}^2}',
      text: { ro: 'elementul diagonal; înaintea lui, pe linia k a lui L, doar l_{k,k-1} poate fi nenul', en: 'the diagonal entry; before it, in row k of L, only l_{k,k-1} can be nonzero' },
      notiuni: ['pozitiv_definita'],
    },
    {
      linii: [6, 7],
      tex: 'l_{k+1,k} = t_{k+1,k} / l_{kk}, \\quad k < n',
      text: { ro: 'singurul element de sub diagonală care poate fi nenul în coloana k; ultima coloană nu are unul', en: 'the only entry below the diagonal that can be nonzero in column k; the last column has none' },
      notiuni: ['bidiagonala'],
    },
  ],
  notiuni: ['banda', 'simetrica', 'tridiagonala_simetrica', 'factorizare_compacta', 'memorie'],

  legaturi: [
    {
      cu: 'CHOL',
      fel: 'structura',
      schimbare: {
        ro: 'Din suma de pătrate rămâne termenul j = k − 1, bucla coloanei k se reduce la linia k + 1, fără suma de produse, iar pasul k = 1 stă în fața buclei. Testul α ≤ 0 lipsește: pe o matrice care nu este pozitiv definită, rularea se oprește la radical sau la împărțire, ori se termină fără niciun semnal.',
        en: 'Only the term j = k − 1 remains from the sum of squares, the loop over column k reduces to row k + 1, without the sum of products, and step k = 1 comes before the loop. The test α ≤ 0 is missing: on a matrix that is not positive definite, the run stops at the root or at the division, or finishes with no signal.',
      },
      castig: {
        ro: '3n − 3 flopi în loc de n(n − 1)(2n + 5)/6, adică ≈ n³/3: la n = 8, 21 în loc de 196. Radicalii sunt tot n.',
        en: '3n − 3 flops instead of n(n − 1)(2n + 5)/6, that is ≈ n³/3: for n = 8, 21 instead of 196. The square roots are still n.',
      },
      intrari: { T: 'A' },
    },
    {
      cu: 'Gb',
      fel: 'metoda',
      schimbare: {
        ro: 'Cu r = q = 1, Gb triangularizează aceeași matrice fără radicali și dă doi factori, L cu 1 pe diagonală și U; aici se calculează unul singur, din simetrie.',
        en: 'With r = q = 1, Gb triangularizes the same matrix without square roots and gives two factors, L with ones on the diagonal and U; here a single one is computed, from the symmetry.',
      },
      castig: {
        ro: 'Flopii sunt aceiași, 3n − 3, și se adaugă n radicali; în schimb ajung 2n − 1 locații, pentru că T și L au doar două diagonale de păstrat.',
        en: 'The flops are the same, 3n − 3, and n square roots are added; in exchange 2n − 1 locations are enough, because T and L have only two diagonals to store.',
      },
      intrari: (v) => ({ A: v.T, r: 1, q: 1 }),
    },
  ],

  zerouri: { tablou: 'T', zero: (i, j) => Math.abs(i - j) > 1 },
  vederi: factoriCholesky('T', 1),
  invariant,

  numpy: ['print("np.linalg.cholesky(T) =", np.linalg.cholesky(T), sep="\\n")', dif('np.tril({T})', 'np.linalg.cholesky(T)')],
  verifica: (d) => {
    // doar cele doua diagonale ale lui L: ce se afla sub ele nu este calculat de algoritm
    const S = matrice(d, 'T', 'stare')
    const L = grila(S.n, S.n, (i, j) => (i === j || i === j + 1 ? la(S, i, j) : 0)).tablou
    return [reziduu({ ro: 'LLᵀ față de T', en: 'LLᵀ against T' }, produs(L, transpusa(L)), matrice(d, 'T', 'intrari'))]
  },
  teste: {
    // algoritmul cere n ≥ 2, deci la n = 1 se masoara matricea de ordin 2
    cost: { intrari: (n, r) => ({ T: gen.cuNatura('tridiagonalaSpd', [Math.max(n, 2), Math.max(n, 2)], r) }), ordin: 1, exact: true },
    invariant: { intrari: (r) => ({ T: gen.cuNatura('tridiagonalaSpd', [5, 5], r) }), pasi: 4 },
    stricat: ['t_kk - l_{k,k-1}^2', 't_kk + l_{k,k-1}^2'],
  },
}

export default fisa

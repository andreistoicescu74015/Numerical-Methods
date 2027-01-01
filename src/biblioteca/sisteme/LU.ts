import { PIVOT_NUL } from '../../contraexemple'
import { inferior, produs, superior } from '../../motor/numeric'
import { matrice, reziduu } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { dif } from '../comun'
import { factoriCrout, invariantCrout } from '../factori'
import type { Fisa } from '../fisa'
import * as gen from '../generatoare'
import { eliminare } from './_comun'

const ALGORITM: Sursa = { doc: 'slide', curs: 'III', titlu: 'Factorizari LU compacte' }
const TEOREMA: Sursa = { doc: 'slide', curs: 'III', titlu: 'Factorizari LU' }
const EXEMPLU: Sursa = { doc: 'slide', curs: 'III', titlu: 'Triangularizare prin eliminare gaussiana - exemplu' }
const COMPACTE: Sursa = { doc: 'carte', loc: 'secțiunea 2.4.2' }

const fisa: Fisa = {
  id: 'LU',
  capitol: 'sisteme',
  grup: 'factorizari',
  ordine: 10,
  fel: 'direct',
  problema: 'factorizare',
  titlu: { ro: 'LU, factorizare Crout', en: 'LU, Crout factorization' },
  nume: { ro: 'LU', en: 'LU' },
  rezumat: { ro: 'A = LU, cu 1 pe diagonala lui U', en: 'A = LU, with ones on the diagonal of U' },
  descriere: {
    ro: 'Scrie A = LU, cu L inferior triunghiulară și U superior triunghiulară cu 1 pe diagonală. La pasul k se calculează coloana k a lui L, apoi linia k a lui U, din egalitatea A = LU citită element cu element. L și U se scriu peste A; diagonala de 1 a lui U nu se memorează.',
    en: 'Writes A = LU, with L lower triangular and U upper triangular with ones on the diagonal. At step k it computes column k of L, then row k of U, from the equality A = LU read entry by entry. L and U overwrite A; the unit diagonal of U is not stored.',
  },
  precizie: {
    ro: 'Un element l_kk mic față de numerele pe care le împarte face elementele lui U foarte mari, iar erorile de rotunjire pot crește odată cu ele. Fără pivotare se întâmplă și pe o matrice bine condiționată: în dublă precizie, pentru A = [10⁻²⁰ 1; 1 1], produsul LU are pe poziția (2, 2) numărul 0 în loc de 1.',
    en: 'An entry l_kk that is small against the numbers it divides makes the entries of U very large, and the rounding errors can grow with them. Without pivoting this also happens on a well-conditioned matrix: in double precision, for A = [10⁻²⁰ 1; 1 1], the product LU has in position (2, 2) the number 0 instead of 1.',
  },
  alegere: {
    ro: 'Când pe fiecare linie sau pe fiecare coloană a lui A, |a_jj| depășește suma modulelor celorlalte elemente: în calcul exact, |l_ij| este cel mult dublul celui mai mare |a_ij|, chiar și fără pivotare.',
    en: 'When in every row or in every column of A, |a_jj| exceeds the sum of the absolute values of the other entries: in exact arithmetic, |l_ij| is at most twice the largest |a_ij|, even without pivoting.',
  },
  echivalent: [
    {
      apel: 'scipy.linalg.lu(A)',
      diferenta: {
        ro: 'Este altă factorizare: pivotează și pune 1 pe diagonala lui L, nu pe a lui U. Pivotarea este parțială, iar funcția întoarce P, L și U cu A = PLU, deci P de acolo este transpusa matricei de permutare din PA = LU.',
        en: 'It is another factorization: it pivots and puts the ones on the diagonal of L, not on that of U. The pivoting is partial, and the function returns P, L and U with A = PLU, so the P returned is the transpose of the permutation matrix in PA = LU.',
      },
    },
  ],

  surse: [
    { ...ALGORITM, ce: 'pseudocod' },
    { ...TEOREMA, ce: 'teorie', pentru: { ro: 'Existența și unicitatea', en: 'Existence and uniqueness' } },
    { ...COMPACTE, ce: 'teorie', pentru: { ro: 'Un element l_kk mic', en: 'A small entry l_kk' } },
    { ...ALGORITM, ce: 'cost' },
  ],
  fataDeSursa: [
    {
      linii: [1, 1],
      text: {
        ro: 'Linie adăugată: declarația. În curs, antetul algoritmului spune în cuvinte că L și U se memorează peste elementele lui A, în afară de diagonala lui U.',
        en: 'Added line: the declaration. In the course, the header of the algorithm says in words that L and U are stored over the entries of A, except for the diagonal of U.',
      },
    },
    {
      text: {
        ro: 'Algoritmul de aici calculează L și U direct din A, nu din factorizarea Doolittle, și merge și când doar A[1], ..., A[n−1] sunt nesingulare.',
        en: 'The algorithm here computes L and U straight from A, not from the Doolittle factorization, and also works when only A[1], ..., A[n−1] are nonsingular.',
      },
      greseala: {
        loc: ALGORITM,
        scrie: {
          ro: 'În curs, la trecerea de la factorizarea Doolittle la Crout, L_Cr = L_Do D și U_Cr = D⁻¹U_Do, cu D diagonala lui U_Do, lipsește condiția ca A să fie nesingulară.',
          en: 'In the course, at the passage from the Doolittle factorization to Crout, L_Cr = L_Do D and U_Cr = D⁻¹U_Do, with D the diagonal of U_Do, the condition that A is nonsingular is missing.',
        },
        corect: {
          ro: 'Trecerea cere ca A să fie nesingulară: altfel D nu are inversă.',
          en: 'The passage needs a nonsingular A: otherwise D has no inverse.',
        },
      },
    },
    {
      greseala: {
        loc: COMPACTE,
        scrie: {
          ro: 'La trecerea de la factorizarea Doolittle la Crout, cartea cursului scrie "D = diag(u_11, u_12, ..., u_nn)".',
          en: 'At the passage from the Doolittle factorization to Crout, the course book writes "D = diag(u_11, u_12, ..., u_nn)".',
        },
        corect: {
          ro: 'Este D = diag(u_11, u_22, ..., u_nn).',
          en: 'It is D = diag(u_11, u_22, ..., u_nn).',
        },
      },
    },
    {
      linii: [6, 6],
      greseala: {
        loc: COMPACTE,
        scrie: {
          ro: 'Cartea cursului scrie "algoritmul CROUT eșuează pe parcurs dacă se obține un l_kk = 0".',
          en: 'The course book writes "algoritmul CROUT eșuează pe parcurs dacă se obține un l_kk = 0" (algorithm CROUT fails along the way if some l_kk = 0 comes out).',
        },
        corect: {
          ro: 'Este adevărat doar pentru k < n: la l_nn nu se mai împarte, deci cu l_nn = 0 algoritmul ajunge la capăt.',
          en: 'This is true only for k < n: nothing is divided by l_nn, so with l_nn = 0 the algorithm runs to the end.',
        },
      },
    },
  ],

  sursa: `L, U peste A
pentru k = 1 : n
    pentru i = k : n
        a_ik ← l_ik = a_ik - Σ_{s=1}^{k-1} l_is u_sk
    pentru j = k+1 : n
        a_kj ← u_kj = (a_kj - Σ_{s=1}^{k-1} l_ks u_sj) / l_kk`,
  // u_kj este un element al lui U, nu o componenta a unui vector Householder
  pastrate: [],
  variabile: {
    A: { ro: 'L în triunghiul inferior, cu diagonala; deasupra ei, U fără diagonala de 1', en: 'L in the lower triangle, with the diagonal; above it, U without its diagonal of ones' },
  },

  intrari: [{ nume: 'A', tip: 'matrice', descriere: { ro: 'n × n', en: 'n × n' }, ipoteze: [{ natura: 'lider', sursa: TEOREMA }] }],
  exemple: [
    {
      id: 'factorizare-3x3',
      titlu: { ro: 'factorizare 3 × 3', en: '3 × 3 factorization' },
      explicatie: {
        ro: 'La pasul 1, coloana 1 a lui L este chiar coloana 1 a lui A, (1, 2, 1), iar restul liniei 1 a lui A, (2, 1), se împarte la l_11 = 1. La pasul 2 ies l_22 = 1 − 2 · 2 = −3, l_32 = 1 − 1 · 2 = −1 și u_23 = 0, iar la pasul 3, l_33 = 1. Deci L = [1 0 0; 2 −3 0; 1 −1 1] și U = [1 2 1; 0 1 0; 0 0 1].',
        en: 'At step 1, column 1 of L is column 1 of A itself, (1, 2, 1), and the rest of row 1 of A, (2, 1), is divided by l_11 = 1. At step 2 l_22 = 1 − 2 · 2 = −3, l_32 = 1 − 1 · 2 = −1 and u_23 = 0 come out, and at step 3, l_33 = 1. So L = [1 0 0; 2 −3 0; 1 −1 1] and U = [1 2 1; 0 1 0; 0 0 1].',
      },
      valori: { A: [[1, 2, 1], [2, 1, 2], [1, 1, 2]] },
      sursa: EXEMPLU,
      final: 'gata',
    },
    {
      id: 'singulara',
      titlu: { ro: 'singulară, dar cu factorizare', en: 'singular, yet with a factorization' },
      explicatie: {
        ro: 'Linia 2 este dublul liniei 1, deci A este singulară, dar A[1] = 1 este nesingulară: factorizarea cu 1 pe diagonala lui U există și este unică. Singularitatea se vede în l_22 = 4 − 2 · 2 = 0, la care algoritmul nu mai are ce să împartă. Ies L = [1 0; 2 0] și U = [1 2; 0 1].',
        en: 'Row 2 is twice row 1, so A is singular, but A[1] = 1 is nonsingular: the factorization with ones on the diagonal of U exists and is unique. The singularity shows in l_22 = 4 − 2 · 2 = 0, by which the algorithm has nothing left to divide. The result is L = [1 0; 2 0] and U = [1 2; 0 1].',
      },
      valori: { A: [[1, 2], [2, 4]] },
      final: 'gata',
    },
    {
      id: 'pivot-nul',
      titlu: { ro: 'pivot nul, deși A este nesingulară', en: 'zero pivot, although A is nonsingular' },
      explicatie: {
        ro: 'a_11 = 0, deci submatricea lider A[1] este singulară: l_11 = 0, iar restul liniei 1 nu se poate împărți la el. A este totuși nesingulară, iar GPP, care schimbă linii între ele, merge pe aceeași matrice până la capăt.',
        en: 'a_11 = 0, so the leading submatrix A[1] is singular: l_11 = 0, and the rest of row 1 cannot be divided by it. A is nonsingular nonetheless, and GPP, which swaps rows, runs to the end on the same matrix.',
      },
      valori: { A: PIVOT_NUL },
      final: 'eroare',
    },
    {
      id: 'pivot-mic',
      titlu: { ro: 'l_11 foarte mic, dar nenul', en: 'l_11 very small, but nonzero' },
      explicatie: {
        ro: 'l_11 = 10⁻²⁰ dă u_12 = 10²⁰, iar l_22 = 1 − 10²⁰ se rotunjește la −10²⁰: elementul a_22 = 1 se pierde. Algoritmul ajunge la capăt, dar produsul LU iese [10⁻²⁰ 1; 1 0], nu A. GPP, care aduce pivotul 1 din linia 2, factorizează corect aceeași matrice.',
        en: 'l_11 = 10⁻²⁰ gives u_12 = 10²⁰, and l_22 = 1 − 10²⁰ is rounded to −10²⁰: the entry a_22 = 1 is lost. The algorithm runs to the end, but the product LU comes out [10⁻²⁰ 1; 1 0], not A. GPP, which brings the pivot 1 from row 2, factorizes the same matrix correctly.',
      },
      valori: { A: [[1e-20, 1], [1, 1]] },
      final: 'altRezultat',
    },
  ],
  iesiri: ['A'],

  cost: { ro: '≈ 2n³/3 flopi', en: '≈ 2n³/3 flops' },
  estimare: eliminare('A'),

  forma: 'A = L U, \\qquad u_{kk} = 1',
  etape: [
    {
      linii: [3, 4],
      tex: 'L(k\\!:\\!n,\\, k) = A(k\\!:\\!n,\\, k) - L(k\\!:\\!n,\\, 1\\!:\\!k-1)\\; U(1\\!:\\!k-1,\\, k)',
      text: { ro: 'coloana k a lui L, din egalitatea A = LU citită pe coloana k', en: 'column k of L, from the equality A = LU read along column k' },
      notiuni: ['factorizare_compacta'],
    },
    {
      linii: [5, 6],
      tex: 'U(k,\\, k+1\\!:\\!n) = \\bigl(A(k,\\, k+1\\!:\\!n) - L(k,\\, 1\\!:\\!k-1)\\; U(1\\!:\\!k-1,\\, k+1\\!:\\!n)\\bigr) / l_{kk}',
      text: { ro: 'linia k a lui U, din aceeași egalitate citită pe linia k', en: 'row k of U, from the same equality read along row k' },
      notiuni: ['pivot'],
    },
  ],
  notiuni: ['factorizare', 'lider', 'eliminare', 'triunghiulara', 'conditionare'],

  legaturi: [
    {
      cu: 'G',
      fel: 'metoda',
      schimbare: {
        ro: 'Calculează L și U direct din egalitatea A = LU, câte o coloană a lui L și câte o linie a lui U, fără matricele intermediare ale eliminării. 1 stă pe diagonala lui U, nu pe a lui L.',
        en: 'It computes L and U straight from the equality A = LU, one column of L and one row of U at a time, without the intermediate matrices of the elimination. The ones are on the diagonal of U, not on that of L.',
      },
      castig: {
        ro: 'Flopii sunt aceiași, ≈ 2n³/3, dar fiecare element se scrie o singură dată, cu valoarea lui finală, pe când la G se rescrie la fiecare pas care îl atinge. În calcul exact, l_kk de la LU este chiar u_kk de la G, deci condiția pusă lui A este aceeași.',
        en: 'The flops are the same, ≈ 2n³/3, but each entry is written only once, with its final value, while in G it is rewritten at every step that reaches it. In exact arithmetic, l_kk of LU is exactly u_kk of G, so the condition put on A is the same.',
      },
    },
    {
      cu: 'GPP',
      fel: 'metoda',
      schimbare: {
        ro: 'Factorizează chiar A, nu PA: nu schimbă linii între ele. 1 stă pe diagonala lui U, nu pe a lui L.',
        en: 'It factorizes A itself, not PA: it swaps no rows. The ones are on the diagonal of U, not on that of L.',
      },
      castig: {
        ro: 'Flopii sunt aceiași, fără cele ≈ n²/2 comparații și fără vectorul p, dar LU se oprește la un l_kk nul, cu k < n, și pe matrice nesingulare. Un l_kk mic față de numerele pe care le împarte poate strica factorii. În calcul exact, GPP merge până la capăt pe orice matrice nesingulară.',
        en: 'The flops are the same, without the ≈ n²/2 comparisons and without the vector p, but LU stops at a zero l_kk, with k < n, also on nonsingular matrices. An l_kk that is small against the numbers it divides can spoil the factors. In exact arithmetic, GPP runs to the end on any nonsingular matrix.',
      },
    },
  ],

  vederi: factoriCrout('A'),
  invariant: invariantCrout('A', ALGORITM),
  matriceRezultat: 'crout',

  numpy: [
    '# NumPy nu are factorizarea Crout: se verifica A = LU cu L, U luate din rezultat',
    'L = np.tril({A})',
    'U = np.triu({A}, 1) + np.eye(len(A))',
    dif('L @ U', 'A'),
  ],
  verifica: (d) => {
    const F = matrice(d, 'A', 'stare')
    return [reziduu({ ro: 'LU față de A, cu U unitate', en: 'LU against A, with unit U' }, produs(inferior(F, true), superior(F, false, true)), matrice(d, 'A', 'intrari'))]
  },
  teste: {
    cost: { intrari: (n, r) => ({ A: gen.dominanta(n, r) }), ordin: 3 },
    invariant: { intrari: (r) => ({ A: gen.cuNatura('lider', [5, 5], r) }), pasi: 5 },
    stricat: ['l_ik = a_ik - Σ', 'l_ik = a_ik + Σ'],
  },
}

export default fisa

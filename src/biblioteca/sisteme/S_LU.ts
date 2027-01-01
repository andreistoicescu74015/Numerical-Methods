import { produs } from '../../motor/numeric'
import { matrice, reziduu, rezolvareDirecta } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { fataDeSolve } from '../comun'
import type { Fisa } from '../fisa'
import * as gen from '../generatoare'

const PASII: Sursa = { doc: 'slide', curs: 'III', titlu: 'Rezolvarea sistemelor liniare utilizand factorizarea LU' }
const ALGORITMUL_LU: Sursa = { doc: 'slide', curs: 'III', titlu: 'Factorizari LU compacte' }
const EXISTENTA: Sursa = { doc: 'slide', curs: 'III', titlu: 'Factorizari LU' }
const SISTEM: Sursa = { doc: 'slide', curs: 'III', titlu: 'Sisteme liniare de ecuatii' }
const COST: Sursa = { doc: 'carte', loc: 'secțiunea 2.5' }

const fisa: Fisa = {
  id: 'S_LU',
  capitol: 'sisteme',
  grup: 'rezolvare',
  ordine: 30,
  fel: 'direct',
  problema: 'sistem',
  titlu: { ro: 'S_LU, rezolvarea lui Ax = b cu factorizarea LU', en: 'S_LU, solving Ax = b with the LU factorization' },
  nume: { ro: 'S_LU', en: 'S_LU' },
  rezumat: { ro: 'x din Ax = b, cu A = LU (Crout)', en: 'x from Ax = b, with A = LU (Crout)' },
  descriere: {
    ro: 'Rezolvă Ax = b în trei pași. Întâi scrie A = LU cu algoritmul LU (factorizarea Crout). Sistemul este atunci L(Ux) = b: cu notația y = Ux, se rezolvă Ly = b prin substituție înainte, apoi Ux = y prin substituție înapoi. LU scrie amândoi factorii peste A, fără diagonala de 1 a lui U, deci, înaintea celor două sisteme, L și U se scot din A ca două matrice triunghiulare, iar pe diagonala lui U se pune 1.',
    en: 'Solves Ax = b in three steps. First it writes A = LU with algorithm LU (the Crout factorization). The system is then L(Ux) = b: with the notation y = Ux, it solves Ly = b by forward substitution, then Ux = y by back substitution. LU writes both factors over A, without the unit diagonal of U, so, before the two systems, L and U are taken out of A as two triangular matrices, and the diagonal of U is set to 1.',
  },
  precizie: {
    ro: 'Fără pivotare, un element l_kk mic față de numerele pe care le împarte face elementele lui U foarte mari, iar rotunjirile pot strica soluția și la un sistem bine condiționat. În dublă precizie, pentru A = [10⁻²⁰ 1; 1 1] și b = (1, 2), x iese (0, 1), deși soluția exactă este foarte aproape de (1, 1).',
    en: 'Without pivoting, an entry l_kk that is small against the numbers it divides makes the entries of U very large, and rounding can spoil the solution even of a well-conditioned system. In double precision, for A = [10⁻²⁰ 1; 1 1] and b = (1, 2), x comes out (0, 1), although the exact solution is very close to (1, 1).',
  },
  alegere: {
    ro: 'Când pe fiecare linie sau pe fiecare coloană a lui A, |a_jj| depășește suma modulelor celorlalte elemente: în calcul exact, |l_ij| este cel mult dublul celui mai mare |a_ij|, chiar și fără pivotare.',
    en: 'When in every row or in every column of A, |a_jj| exceeds the sum of the absolute values of the other entries: in exact arithmetic, |l_ij| is at most twice the largest |a_ij|, even without pivoting.',
  },
  echivalent: [
    {
      apel: 'scipy.linalg.lu_solve(scipy.linalg.lu_factor(A), b)',
      diferenta: {
        ro: 'Factorizează cu pivotare parțială, iar 1 stă pe diagonala lui L, nu pe a lui U. Factorii rămân într-o singură matrice: diagonala de 1 nu se memorează, iar lu_solve nu o citește. Perechea întoarsă de lu_factor se poate folosi din nou, pentru alt termen liber.',
        en: 'It factorizes with partial pivoting, and the ones are on the diagonal of L, not on that of U. The factors stay in a single matrix: the unit diagonal is not stored, and lu_solve does not read it. The pair returned by lu_factor can be used again, for another right-hand side.',
      },
    },
    {
      apel: 'numpy.linalg.solve(A, b)',
      diferenta: {
        ro: 'Factorizează cu pivotare parțială și rezolvă într-un singur apel, fără să întoarcă factorii.',
        en: 'It factorizes with partial pivoting and solves in a single call, without returning the factors.',
      },
    },
  ],

  surse: [
    { ...PASII, ce: 'teorie', pentru: { ro: 'Pașii', en: 'The steps' } },
    { ...ALGORITMUL_LU, ce: 'teorie', pentru: { ro: 'Factorizarea', en: 'The factorization' } },
    { doc: 'slide', curs: 'II', titlu: 'Rezolvarea sistemelor triunghiulare', ce: 'teorie', pentru: { ro: 'Substituțiile', en: 'The substitutions' } },
    { ...COST, ce: 'cost' },
    { doc: 'laborator', nr: 3, loc: 'sarcina A.2', ce: 'problema' },
  ],
  fataDeSursa: [
    {
      linii: [1, 1],
      text: {
        ro: 'În curs, primul pas este "A = LU (calculeaza factorizarea LU)", fără să fie numită una anume. Aici este factorizarea Crout, făcută de algoritmul LU, care scrie amândoi factorii peste A.',
        en: 'In the course, the first step is "A = LU (calculeaza factorizarea LU)" (compute the LU factorization), with no particular one named. Here it is the Crout factorization, done by algorithm LU, which writes both factors over A.',
      },
    },
    {
      linii: [2, 6],
      text: {
        ro: 'Linii adăugate: L și U se scot din A ca două matrice, pentru că LTRIS și UTRIS cer matrice triunghiulare, iar LU nu memorează diagonala de 1 a lui U. Chemat direct cu A, UTRIS ar împărți la l_kk în loc de 1 și ar da, fără niciun semnal, alt vector: pe exemplul de pornire (11/3, −1/3, 1) în loc de (1, 1, 1). În curs, pașii vorbesc despre L și U ca despre două matrice.',
        en: 'Added lines: L and U are taken out of A as two matrices, because LTRIS and UTRIS need triangular matrices, and LU does not store the unit diagonal of U. Called directly with A, UTRIS would divide by l_kk instead of 1 and return, with no signal, another vector: on the starting example (11/3, −1/3, 1) instead of (1, 1, 1). In the course, the steps speak of L and U as two matrices.',
      },
    },
    {
      linii: [7, 8],
      text: {
        ro: 'În curs, pașii sunt scriși în cuvinte: se rezolvă sistemul inferior triunghiular Ly = b, apoi cel superior triunghiular Ux = y. Aici sunt apelurile algoritmilor LTRIS și UTRIS.',
        en: 'In the course the steps are written in words: the lower triangular system Ly = b is solved, then the upper triangular one Ux = y. Here they are calls of the algorithms LTRIS and UTRIS.',
      },
    },
    {
      text: {
        ro: 'În curs, lângă pași nu este scrisă nicio condiție asupra lui A. Aici se cer amândouă: submatricele A[1], ..., A[n−1] nesingulare, ca A să aibă factorizarea, și A nesingulară, ca LTRIS să nu împartă la l_nn = 0.',
        en: 'In the course no condition on A is written next to the steps. Here both are required: the submatrices A[1], ..., A[n−1] nonsingular, so that A has the factorization, and A nonsingular, so that LTRIS does not divide by l_nn = 0.',
      },
    },
    {
      text: {
        ro: 'În cartea cursului, efortul de calcul este același ca în eliminarea gaussiană. Pe liniile de aici se numără cu n flopi mai mult decât la S_G: împărțirile la diagonala de 1 a lui U.',
        en: 'In the course book, the computational effort is the same as in Gaussian elimination. On the lines here n more flops are counted than for S_G: the divisions by the unit diagonal of U.',
      },
    },
  ],

  sursa: `A ← LU(A)
fie L[n, n], U[n, n]
pentru k = 1 : n
    l_ik ← a_ik, i = k : n
    u_kk ← 1    % LU nu memorează diagonala de 1 a lui U
    u_kj ← a_kj, j = k+1 : n
y ← LTRIS(L, b)
x ← UTRIS(U, y)`,
  traduceri: { '% LU nu memorează diagonala de 1 a lui U': '% LU does not store the unit diagonal of U' },
  variabile: {
    L: { ro: 'factorul inferior triunghiular al factorizării Crout, scos din A, cu zerouri deasupra diagonalei', en: 'the lower triangular factor of the Crout factorization, taken out of A, with zeros above the diagonal' },
    U: { ro: 'factorul superior triunghiular, scos din A, cu 1 pe diagonală și zerouri sub ea', en: 'the upper triangular factor, taken out of A, with ones on the diagonal and zeros below it' },
    y: { ro: 'soluția sistemului Ly = b, adică Ux', en: 'the solution of the system Ly = b, that is Ux' },
    x: { ro: 'soluția sistemului Ax = b', en: 'the solution of the system Ax = b' },
  },

  intrari: [
    {
      nume: 'A',
      tip: 'matrice',
      descriere: { ro: 'n × n', en: 'n × n' },
      ipoteze: [
        { natura: 'nesingulara', sursa: SISTEM },
        { natura: 'lider', sursa: EXISTENTA },
      ],
      // generatorul ei da si A nesingulara
      aleator: 'lider',
    },
    { nume: 'b', tip: 'vector', descriere: { ro: 'lungime n', en: 'length n' }, dimensiune: ['A', 'linii'] },
  ],
  exemple: [
    {
      id: 'sistem-3x3',
      titlu: { ro: 'sistem 3 × 3 cu soluția (1, 1, 1)', en: '3 × 3 system with the solution (1, 1, 1)' },
      explicatie: {
        ro: 'LU lasă în A matricea [1 2 1; 2 −3 0; 1 −1 1], din care L = [1 0 0; 2 −3 0; 1 −1 1] și U = [1 2 1; 0 1 0; 0 0 1]. Din Ly = b iese y = (4, 1, 1), iar din Ux = y iese x = (1, 1, 1). Sunt 31 de flopi: 13 la factorizare și câte 9 la fiecare sistem triunghiular.',
        en: 'LU leaves in A the matrix [1 2 1; 2 −3 0; 1 −1 1], from which L = [1 0 0; 2 −3 0; 1 −1 1] and U = [1 2 1; 0 1 0; 0 0 1]. Ly = b gives y = (4, 1, 1), and Ux = y gives x = (1, 1, 1). This takes 31 flops: 13 for the factorization and 9 for each triangular system.',
      },
      valori: { A: [[1, 2, 1], [2, 1, 2], [1, 1, 2]], b: [4, 5, 4] },
      final: 'gata',
    },
    {
      id: 'pivot-nul',
      titlu: { ro: 'fără factorizare LU, deși A este nesingulară', en: 'no LU factorization, although A is nonsingular' },
      explicatie: {
        ro: 'a_11 = 0, deci submatricea lider A[1] este singulară: algoritmul LU împarte la l_11 = 0 și se oprește. Sistemul are totuși soluție unică, x = (1, 1); S_GPP schimbă cele două ecuații între ele și o găsește.',
        en: 'a_11 = 0, so the leading submatrix A[1] is singular: algorithm LU divides by l_11 = 0 and stops. The system has a unique solution nonetheless, x = (1, 1); S_GPP swaps the two equations and finds it.',
      },
      valori: { A: [[0, 1], [1, 1]], b: [1, 2] },
      final: 'eroare',
    },
    {
      id: 'singulara',
      titlu: { ro: 'matrice singulară', en: 'singular matrix' },
      explicatie: {
        ro: 'A[1] = 1 este nesingulară, deci factorizarea ajunge la capăt, dar linia 2 este dublul liniei 1 și iese l_22 = 4 − 2 · 2 = 0: LTRIS nu poate împărți la el. Sistemul nu are soluție unică: orice x cu x_1 + 2x_2 = 3 îl verifică.',
        en: 'A[1] = 1 is nonsingular, so the factorization runs to the end, but row 2 is twice row 1 and l_22 = 4 − 2 · 2 = 0 comes out: LTRIS cannot divide by it. The system has no unique solution: any x with x_1 + 2x_2 = 3 satisfies it.',
      },
      valori: { A: [[1, 2], [2, 4]], b: [3, 6] },
      final: 'eroare',
    },
    {
      id: 'pivot-mic',
      titlu: { ro: 'l_11 foarte mic, dar nenul', en: 'l_11 very small, but nonzero' },
      explicatie: {
        ro: 'l_11 = 10⁻²⁰ dă u_12 = 10²⁰, iar l_22 = 1 − 10²⁰ se rotunjește la −10²⁰: elementul a_22 = 1 se pierde. Iese y = (10²⁰, 1), apoi x_2 = 1 și x_1 = 10²⁰ − 10²⁰ = 0. Algoritmul ajunge la capăt cu x = (0, 1), pe când soluția exactă diferă de (1, 1) cu aproximativ 10⁻²⁰.',
        en: 'l_11 = 10⁻²⁰ gives u_12 = 10²⁰, and l_22 = 1 − 10²⁰ is rounded to −10²⁰: the entry a_22 = 1 is lost. This gives y = (10²⁰, 1), then x_2 = 1 and x_1 = 10²⁰ − 10²⁰ = 0. The algorithm runs to the end with x = (0, 1), while the exact solution differs from (1, 1) by about 10⁻²⁰.',
      },
      valori: { A: [[1e-20, 1], [1, 1]], b: [1, 2] },
      final: 'altRezultat',
    },
  ],
  iesiri: ['x'],

  cost: { ro: 'n(n − 1)(4n + 1)/6 ≈ 2n³/3 flopi pentru factorizare, plus 2n² pentru cele două sisteme triunghiulare', en: 'n(n − 1)(4n + 1)/6 ≈ 2n³/3 flops for the factorization, plus 2n² for the two triangular systems' },
  estimare: ({ forme: { A: [n] } }) => (n * (n - 1) * (4 * n + 1)) / 6 + 2 * n * n,

  forma: 'A = LU, \\qquad Ax = b \\;\\Longleftrightarrow\\; Ly = b, \\;\\; Ux = y',
  etape: [
    {
      linii: [1, 1],
      tex: 'A = L U, \\qquad u_{kk} = 1',
      text: { ro: 'factorizarea Crout, făcută de algoritmul LU; L și U se scriu peste A, fără diagonala de 1 a lui U', en: 'the Crout factorization, done by algorithm LU; L and U overwrite A, without the unit diagonal of U' },
      notiuni: ['factorizare', 'factorizare_compacta'],
    },
    {
      linii: [2, 6],
      tex: 'l_{ik} = a_{ik} \\;\\; (i \\ge k), \\qquad u_{kk} = 1, \\qquad u_{kj} = a_{kj} \\;\\; (j > k)',
      text: { ro: 'L și U se scot din A, unde factorii stau unul lângă altul; L se ia cu diagonala ei, iar U de deasupra diagonalei; diagonala de 1 a lui U se scrie aici', en: 'L and U are taken out of A, where the factors sit side by side; L is taken with its diagonal, and U from above the diagonal; the unit diagonal of U is written here' },
      notiuni: ['triunghiulara_unitate'],
    },
    {
      linii: [7, 7],
      tex: 'L y = b',
      text: { ro: 'sistemul inferior triunghiular se rezolvă prin substituție înainte (LTRIS)', en: 'the lower triangular system is solved by forward substitution (LTRIS)' },
      notiuni: ['substitutie'],
    },
    {
      linii: [8, 8],
      tex: 'U x = y',
      text: { ro: 'sistemul superior triunghiular se rezolvă prin substituție înapoi (UTRIS)', en: 'the upper triangular system is solved by back substitution (UTRIS)' },
    },
  ],
  faze: [
    {
      linii: [1, 6],
      tex: 'A = LU',
      text: { ro: 'factorizarea Crout (algoritmul LU) și cei doi factori, scoși din A', en: 'the Crout factorization (algorithm LU) and the two factors, taken out of A' },
    },
    {
      linii: [7, 7],
      tex: 'Ly = b',
      text: { ro: 'substituția înainte (algoritmul LTRIS)', en: 'forward substitution (algorithm LTRIS)' },
    },
    {
      linii: [8, 8],
      tex: 'Ux = y',
      text: { ro: 'substituția înapoi (algoritmul UTRIS)', en: 'back substitution (algorithm UTRIS)' },
    },
  ],
  notiuni: ['sistem_liniar', 'lider', 'parte_dreapta_multipla', 'conditionare'],

  legaturi: [
    {
      cu: 'S_G',
      fel: 'metoda',
      schimbare: {
        ro: 'Calculează întâi factorii L și U, fără b, apoi rezolvă două sisteme triunghiulare; S_G aplică multiplicatorii pe b, apoi rezolvă un singur sistem. 1 stă pe diagonala lui U, nu pe a lui L.',
        en: 'It first computes the factors L and U, without b, then solves two triangular systems; S_G applies the multipliers to b, then solves a single system. The ones are on the diagonal of U, not on that of L.',
      },
      castig: {
        ro: 'S_LU costă cu n flopi mai mult, împărțirile la diagonala de 1 a lui U, și formează L și U ca două matrice în plus, pe când S_G lucrează pe loc, peste A și b. Cere aceleași condiții de la A și pierde cifre la fel când un pivot este mic. Nici pentru alt termen liber cu aceeași matrice nu câștigă: la S_LU se rezolvă din nou cele două sisteme, în 2n² flopi, iar la S_G se refac pașii pe b și substituția, în 2n² − n flopi.',
        en: 'S_LU costs n more flops, the divisions by the unit diagonal of U, and it forms L and U as two more matrices, while S_G works in place, over A and b. It asks the same conditions of A and loses digits in the same way when a pivot is small. It gains nothing for another right-hand side with the same matrix either: S_LU solves the two systems again, in 2n² flops, and S_G repeats the steps on b and the substitution, in 2n² − n flops.',
      },
    },
    {
      cu: 'S_GPP',
      fel: 'metoda',
      schimbare: {
        ro: 'Factorizează chiar A, nu PA: nu schimbă ecuații între ele.',
        en: 'It factorizes A itself, not PA: it swaps no equations.',
      },
      castig: {
        ro: 'Lipsesc cele ≈ n²/2 comparații și vectorul p, dar S_LU se oprește la un l_kk nul și pe sisteme cu soluție unică. Un l_kk mic față de numerele pe care le împarte poate strica soluția. În calcul exact, S_GPP rezolvă orice sistem cu A nesingulară.',
        en: 'The ≈ n²/2 comparisons and the vector p are not needed, but S_LU stops at a zero l_kk also on systems with a unique solution. An l_kk that is small against the numbers it divides can spoil the solution. In exact arithmetic, S_GPP solves any system with A nonsingular.',
      },
    },
  ],

  ecuatie: [
    { A: 'L', x: 'y', b: 'b' },
    { A: 'U', x: 'x', b: 'y' },
  ],
  conditionare: { matrice: 'A', exemple: ['D', 'T', 'H3'] },

  numpy: fataDeSolve('A', '{x}'),
  verifica: (d) => [...rezolvareDirecta(d), reziduu({ ro: 'LU față de A', en: 'LU against A' }, produs(matrice(d, 'L', 'stare'), matrice(d, 'U', 'stare')), matrice(d, 'A', 'intrari'))],
  teste: {
    cost: { intrari: (n, r) => ({ A: gen.dominanta(n, r), b: gen.vector(n, r) }), ordin: 3, exact: true },
    stricat: ['u_kk ← 1', 'u_kk ← a_kk'],
  },
}

export default fisa

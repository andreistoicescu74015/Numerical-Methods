import { produs } from '../../motor/numeric'
import { vectorDin, type Matrice, type Vector } from '../../motor/valori'
import { matrice, reziduu, sistem } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { dif } from '../comun'
import { cate, la, matrice as tabloul } from '../factori'
import type { Fisa, Invariant } from '../fisa'
import * as gen from '../generatoare'

const PASII: Sursa = { doc: 'slide', curs: 'III', titlu: 'Rezolvarea sistemelor liniare multiple utilizand LU' }
const ALGORITMUL_LU: Sursa = { doc: 'slide', curs: 'III', titlu: 'Factorizari LU compacte' }
const EXISTENTA: Sursa = { doc: 'slide', curs: 'III', titlu: 'Factorizari LU' }
const SISTEM: Sursa = { doc: 'slide', curs: 'III', titlu: 'Sisteme liniare de ecuatii' }
const SEMINAR: Sursa = { doc: 'seminar', nr: 2, loc: 'Problema 2.4' }
const PROGRAM: Sursa = { doc: 'seminar', nr: 2, loc: 'secțiunea 2.5' }

const coloana = (M: Matrice, j: number): Vector => vectorDin(Array.from({ length: M.m }, (_, i) => la(M, i + 1, j)))

// Fiecare pas rezolva un sistem intreg, deci dupa j pasi primele j coloane ale lui X sunt cele finale.
const invariant: Invariant = {
  tex: (m) => {
    const c = m.completi
    return c === 0 || c === tabloul(m.intrari, 'B').n ? 'AX = B' : `A\\, X(:, 1\\!:\\!${c}) = B(:, 1\\!:\\!${c})`
  },
  text: (m) => {
    const c = m.completi
    if (c === 0) return { ro: 'Nicio coloană a lui X nu este încă gata: AX = B este egalitatea pe care o construiește bucla.', en: 'No column of X is done yet: AX = B is the equality that the loop builds.' }
    if (c === tabloul(m.intrari, 'B').n) return { ro: `${cate(c, 'Singura coloană a lui X este gata', 'Toate coloanele lui X sunt gata')}: AX = B.`, en: `${cate(c, 'The only column of X is done', 'All columns of X are done')}: AX = B.` }
    return {
      ro: `${cate(c, 'Prima coloană a lui X este gata: este soluția sistemului cu prima coloană a lui B', 'Primele {0} coloane ale lui X sunt gata: sunt soluțiile sistemelor cu primele {0} coloane ale lui B')} ca termen liber.`,
      en: `${cate(c, 'The first column of X is done: it is the solution of the system with the first column of B', 'The first {0} columns of X are done: they are the solutions of the systems with the first {0} columns of B')} as the right-hand side.`,
    }
  },
  abatere: (m) => {
    const [A, B, X] = [tabloul(m.intrari, 'A'), tabloul(m.intrari, 'B'), tabloul(m.stare, 'X')]
    let ab = 0
    let scara = Math.max(1, ...B.d.map(Math.abs))
    for (let j = 1; j <= m.completi; j++)
      for (let i = 1; i <= A.m; i++) {
        let s = 0
        let modul = 0
        for (let k = 1; k <= A.n; k++) {
          const x = la(A, i, k) * la(X, k, j)
          s += x
          modul += Math.abs(x)
        }
        ab = Math.max(ab, Math.abs(s - la(B, i, j)))
        scara = Math.max(scara, modul)
      }
    return ab / scara
  },
  seMentine: {
    text: {
      ro: 'Pasul j citește doar coloana j a lui B și factorii L și U, calculați înaintea buclei, pe care niciun pas nu îi schimbă. LTRIS dă vectorul y cu Ly = B(:, j), iar UTRIS dă vectorul x cu Ux = y, deci Ax = L(Ux) = Ly = B(:, j). Instrucțiunea X(:, j) ← x scrie doar coloana j a lui X, așa că primele j − 1 coloane rămân soluțiile sistemelor lor.',
      en: 'Step j reads only column j of B and the factors L and U, computed before the loop, which no step changes. LTRIS gives the vector y with Ly = B(:, j), and UTRIS gives the vector x with Ux = y, so Ax = L(Ux) = Ly = B(:, j). The instruction X(:, j) ← x writes only column j of X, so the first j − 1 columns stay the solutions of their systems.',
    },
    formula: 'A\\, x_j = L\\,(U x_j) = L\\, y = b_j',
  },
}

const fisa: Fisa = {
  id: 'SM_LU',
  capitol: 'sisteme',
  grup: 'rezolvare',
  ordine: 36,
  fel: 'direct',
  problema: 'sistem',
  titlu: { ro: 'SM_LU, sisteme cu parte dreaptă multiplă, AX = B', en: 'SM_LU, systems with multiple right-hand sides, AX = B' },
  nume: { ro: 'SM_LU', en: 'SM_LU' },
  rezumat: { ro: 'X din AX = B, cu o singură factorizare', en: 'X from AX = B, with one factorization' },
  descriere: {
    ro: 'Rezolvă AX = B, cu B de tip n × p, adică p sisteme cu aceeași matrice A: coloana j a lui X este soluția sistemului care are ca termen liber coloana j a lui B. Factorizarea A = LU, făcută de algoritmul LU, nu depinde de B, deci se calculează o singură dată, iar L și U se scot din A ca două matrice triunghiulare. Apoi, pentru fiecare coloană, rămân două sisteme triunghiulare: Ly = b_j, rezolvat prin substituție înainte, și Ux_j = y, prin substituție înapoi (b_j și x_j sunt coloanele j ale lui B și X).',
    en: 'Solves AX = B, with B of type n × p, that is p systems with the same matrix A: column j of X is the solution of the system whose right-hand side is column j of B. The factorization A = LU, done by algorithm LU, does not depend on B, so it is computed only once, and L and U are taken out of A as two triangular matrices. Then two triangular systems remain for each column: Ly = b_j, solved by forward substitution, and Ux_j = y, by back substitution (b_j and x_j are columns j of B and X).',
  },
  precizie: {
    ro: 'Toate coloanele lui X se calculează din aceiași factori, iar fără pivotare un element l_kk mic față de numerele pe care le împarte îi poate strica, deci pot ieși greșite mai multe coloane deodată. În dublă precizie, pentru A = [10⁻²⁰ 1; 1 1] și B = [1 1; 2 0], X iese [0 0; 1 1], deși soluția exactă este foarte aproape de [1 −1; 1 1].',
    en: 'All columns of X are computed from the same factors, and without pivoting an entry l_kk that is small against the numbers it divides can spoil them, so several columns can come out wrong at once. In double precision, for A = [10⁻²⁰ 1; 1 1] and B = [1 1; 2 0], X comes out [0 0; 1 1], although the exact solution is very close to [1 −1; 1 1].',
  },
  echivalent: [
    {
      apel: 'numpy.linalg.solve(A, B)',
      diferenta: {
        ro: 'Factorizează și ea A o singură dată, dar cu pivotare parțială, și rezolvă toate sistemele într-un singur apel, fără să întoarcă factorii.',
        en: 'It also factorizes A only once, but with partial pivoting, and solves all the systems in a single call, without returning the factors.',
      },
    },
    {
      apel: 'scipy.linalg.lu_solve(scipy.linalg.lu_factor(A), B)',
      diferenta: {
        ro: 'Factorizează A o singură dată, cu pivotare parțială, iar 1 stă pe diagonala lui L, nu pe a lui U. Toată matricea B se dă într-un singur apel al lui lu_solve, nu câte o coloană.',
        en: 'It factorizes A only once, with partial pivoting, and the ones are on the diagonal of L, not on that of U. The whole matrix B goes into a single call of lu_solve, not one column at a time.',
      },
    },
  ],

  surse: [
    { ...PASII, ce: 'teorie', pentru: { ro: 'Pașii', en: 'The steps' } },
    { ...ALGORITMUL_LU, ce: 'teorie', pentru: { ro: 'Factorizarea', en: 'The factorization' } },
    { doc: 'slide', curs: 'II', titlu: 'Rezolvarea sistemelor triunghiulare', ce: 'teorie', pentru: { ro: 'Substituțiile', en: 'The substitutions' } },
    { doc: 'carte', loc: 'secțiunea 2.5', ce: 'cost' },
    { ...SEMINAR, ce: 'problema' },
    { doc: 'carte', loc: 'Problema 2.15', ce: 'problema' },
  ],
  fataDeSursa: [
    {
      linii: [1, 2],
      text: {
        ro: 'Linii adăugate: numărul p al sistemelor se citește din B, iar L, U și X se declară. În curs, p este dat în cuvinte: B este de tip n × p, iar x_j și b_j sunt coloanele j ale lui X și B.',
        en: 'Added lines: the number p of systems is read from B, and L, U and X are declared. In the course, p is given in words: B is of type n × p, and x_j and b_j are columns j of X and B.',
      },
    },
    {
      linii: [3, 3],
      text: {
        ro: 'În curs, primul pas este "A = LU (calculeaza factorizarea LU)", fără să fie numită una anume. Aici este factorizarea Crout, făcută de algoritmul LU, care scrie amândoi factorii peste A.',
        en: 'In the course, the first step is "A = LU (calculeaza factorizarea LU)" (compute the LU factorization), with no particular one named. Here it is the Crout factorization, done by algorithm LU, which writes both factors over A.',
      },
    },
    {
      linii: [4, 7],
      text: {
        ro: 'Linii adăugate: L și U se scot din A ca două matrice, pentru că LTRIS și UTRIS cer matrice triunghiulare, iar LU nu memorează diagonala de 1 a lui U. Chemat direct cu A, UTRIS ar împărți la l_kk în loc de 1 și ar da, fără niciun semnal, alt vector: pentru prima coloană a exemplului de pornire, (11/3, −1/3, 1) în loc de (1, 1, 1). Liniile stau înaintea buclei, deci se execută o singură dată. În curs, pașii vorbesc despre L și U ca despre două matrice.',
        en: 'Added lines: L and U are taken out of A as two matrices, because LTRIS and UTRIS need triangular matrices, and LU does not store the unit diagonal of U. Called directly with A, UTRIS would divide by l_kk instead of 1 and return, with no signal, another vector: for the first column of the starting example, (11/3, −1/3, 1) instead of (1, 1, 1). The lines stand before the loop, so they are executed only once. In the course, the steps speak of L and U as two matrices.',
      },
    },
    {
      linii: [9, 10],
      text: {
        ro: 'În curs, cei doi pași din buclă sunt scriși în cuvinte: se rezolvă sistemul inferior triunghiular Ly = b_j, apoi cel superior triunghiular Ux_j = y. Aici sunt apelurile algoritmilor LTRIS și UTRIS.',
        en: 'In the course the two steps of the loop are written in words: the lower triangular system Ly = b_j is solved, then the upper triangular one Ux_j = y. Here they are calls of the algorithms LTRIS and UTRIS.',
      },
    },
    {
      linii: [11, 11],
      text: {
        ro: 'Linie adăugată: soluția x se copiază în coloana j a lui X, pentru că rezultatul unui apel se pune într-un tablou întreg, nu într-o coloană. În curs, necunoscuta sistemului este direct x_j, coloana j a lui X.',
        en: 'Added line: the solution x is copied into column j of X, because the result of a call goes into a whole array, not into a column. In the course, the unknown of the system is x_j itself, column j of X.',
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
        ro: 'În curs, schema este comparată cu S_GPP chemat de p ori, câte o dată pentru fiecare coloană a lui B. Pe liniile de aici, la n = 8 și p = 4, SM_LU face 820 de flopi, iar cele patru apeluri ale lui S_GPP, 1712; pentru o singură coloană, S_GPP face cu n flopi mai puțin. În calcul exact, S_GPP merge pentru orice A nesingulară, iar SM_LU se oprește când una dintre submatricele A[1], ..., A[n−1] este singulară.',
        en: 'In the course, the scheme is compared with S_GPP called p times, once for each column of B. On the lines here, at n = 8 and p = 4, SM_LU takes 820 flops, and the four calls of S_GPP 1712; for a single column S_GPP takes n flops fewer. In exact arithmetic, S_GPP works for any nonsingular A, while SM_LU stops when one of the submatrices A[1], ..., A[n−1] is singular.',
      },
    },
    {
      greseala: {
        loc: SEMINAR,
        scrie: {
          ro: 'În seminar, unde AX = B se rezolvă cu GPP, după apelul "[M, U, p] = GPP(A)" termenul liber se schimbă cu "b_ij ← b_ij − u_ik b_kj".',
          en: 'In the seminar, where AX = B is solved with GPP, after the call "[M, U, p] = GPP(A)" the right-hand side changes by "b_ij ← b_ij − u_ik b_kj".',
        },
        corect: {
          ro: 'Se scade μ_ik b_kj, cu multiplicatorul μ_ik din M: U este superior triunghiulară, deci u_ik = 0 pentru i > k. Cu u_ik, pentru A = [1 2 1; 2 1 2; 1 1 2] și termenul liber (4, 5, 4) ar ieși (−17/6, 8/3, 4) în loc de (1, 1, 1).',
          en: 'The term subtracted is μ_ik b_kj, with the multiplier μ_ik from M: U is upper triangular, so u_ik = 0 for i > k. With u_ik, for A = [1 2 1; 2 1 2; 1 1 2] and the right-hand side (4, 5, 4), (−17/6, 8/3, 4) would come out instead of (1, 1, 1).',
        },
      },
    },
    {
      greseala: {
        loc: SEMINAR,
        scrie: {
          ro: 'În seminar, unde AX = B se rezolvă cu GPP, litera p numește și vectorul interschimbărilor, în "[M, U, p] = GPP(A)", și numărul coloanelor lui B, în "pentru j = 1 : p".',
          en: 'In the seminar, where AX = B is solved with GPP, the letter p names both the vector of swaps, in "[M, U, p] = GPP(A)", and the number of columns of B, in "pentru j = 1 : p" (for j = 1 : p).',
        },
        corect: {
          ro: 'Cele două mărimi au nevoie de nume diferite: p rămâne vectorul interschimbărilor, iar bucla trece prin cele r coloane ale lui B, j = 1 : r.',
          en: 'The two quantities need different names: p stays the vector of swaps, and the loop goes through the r columns of B, j = 1 : r.',
        },
      },
    },
    {
      greseala: {
        loc: PROGRAM,
        scrie: {
          ro: 'În programul MATLAB MMS din seminar, "[n,p]=size(B);" este urmată de "[M,U,p]=GPP(A);", iar bucla este "for j=1:p".',
          en: 'In the MATLAB program MMS of the seminar, "[n,p]=size(B);" is followed by "[M,U,p]=GPP(A);", and the loop is "for j=1:p".',
        },
        corect: {
          ro: 'Numărul coloanelor lui B are nevoie de alt nume decât p, în care GPP pune apoi vectorul interschimbărilor, cu n − 1 elemente. Pentru n ≥ 3, MATLAB R2025b se oprește la for cu o eroare, pentru că p nu mai este un număr.',
          en: 'The number of columns of B needs another name than p, into which GPP then puts the vector of swaps, with n − 1 entries. For n ≥ 3, MATLAB R2025b stops at the for with an error, because p is no longer a number.',
        },
      },
    },
    {
      greseala: {
        loc: PROGRAM,
        scrie: {
          ro: 'Programul MATLAB MMS din seminar cheamă "[M,U,p]=GPP(A);", dar funcția GPP de acolo are antetul "function [A,miu,p]=GPP(A)".',
          en: 'The MATLAB program MMS of the seminar calls "[M,U,p]=GPP(A);", but the function GPP given there has the header "function [A,miu,p]=GPP(A)".',
        },
        corect: {
          ro: 'Prima ieșire a funcției este matricea cu U în triunghiul superior, iar a doua, miu, ține multiplicatorii. Lui UTRIS trebuie să i se dea prima; în MMS primește multiplicatorii.',
          en: 'The first output of the function is the matrix with U in the upper triangle, and the second one, miu, holds the multipliers. UTRIS must be given the first one; in MMS it receives the multipliers.',
        },
      },
    },
    {
      greseala: {
        loc: PROGRAM,
        scrie: {
          ro: 'În programul MATLAB MMS din seminar, interschimbarea elementelor lui B este scrisă "B(k,j)=B(p(k),j);".',
          en: 'In the MATLAB program MMS of the seminar, the swap of the entries of B is written "B(k,j)=B(p(k),j);".',
        },
        corect: {
          ro: 'Instrucțiunea doar copiază un element peste celălalt; la o interschimbare, B(p(k),j) primește vechea valoare a lui B(k,j). Cu celelalte greșeli ale programului corectate, pentru A = [1 2 1; 2 1 2; 1 1 2] și termenul liber (4, 5, 4) iese (1, 5/3, 2/3) în loc de (1, 1, 1).',
          en: 'The instruction only copies one entry over the other; in a swap, B(p(k),j) receives the old value of B(k,j). With the other mistakes of the program corrected, for A = [1 2 1; 2 1 2; 1 1 2] and the right-hand side (4, 5, 4), (1, 5/3, 2/3) comes out instead of (1, 1, 1).',
        },
      },
    },
    {
      greseala: {
        loc: PROGRAM,
        scrie: {
          ro: 'În programul MATLAB MMS din seminar, "X(j)=UTRIS(U,B(j));" stă în bucla după k.',
          en: 'In the MATLAB program MMS of the seminar, "X(j)=UTRIS(U,B(j));" stands inside the loop over k.',
        },
        corect: {
          ro: 'Sistemul triunghiular se rezolvă o singură dată pentru fiecare coloană, după ce bucla după k s-a încheiat, și cu coloanele întregi, X(:,j) și B(:,j). X(j) și B(j) sunt câte un singur element.',
          en: 'The triangular system is solved only once for each column, after the loop over k has ended, and with the whole columns, X(:,j) and B(:,j). X(j) and B(j) are single entries.',
        },
      },
    },
  ],

  sursa: `p ← coloane(B)
fie L[n, n], U[n, n], X[n, p]
A ← LU(A)
pentru k = 1 : n
    l_ik ← a_ik, i = k : n
    u_kk ← 1    % LU nu memorează diagonala de 1 a lui U
    u_kj ← a_kj, j = k+1 : n
pentru j = 1 : p
    y ← LTRIS(L, B(:, j))
    x ← UTRIS(U, y)
    X(:, j) ← x`,
  traduceri: { '% LU nu memorează diagonala de 1 a lui U': '% LU does not store the unit diagonal of U' },
  // prima bucla scoate factorii din A
  bucla: 8,
  variabile: {
    p: { ro: 'numărul coloanelor lui B, adică al sistemelor', en: 'the number of columns of B, that is of systems' },
    L: { ro: 'factorul inferior triunghiular al factorizării Crout, scos din A, cu zerouri deasupra diagonalei', en: 'the lower triangular factor of the Crout factorization, taken out of A, with zeros above the diagonal' },
    U: { ro: 'factorul superior triunghiular, scos din A, cu 1 pe diagonală și zerouri sub ea', en: 'the upper triangular factor, taken out of A, with ones on the diagonal and zeros below it' },
    X: { ro: 'soluția ecuației AX = B: coloana j este soluția sistemului cu termenul liber B(:, j)', en: 'the solution of the equation AX = B: column j is the solution of the system with the right-hand side B(:, j)' },
    y: { ro: 'soluția sistemului inferior triunghiular al coloanei la care s-a ajuns', en: 'the solution of the lower triangular system of the column reached' },
    x: { ro: 'soluția sistemului superior triunghiular al aceleiași coloane, copiată apoi în X', en: 'the solution of the upper triangular system of the same column, then copied into X' },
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
    { nume: 'B', tip: 'matrice', descriere: { ro: 'n × p, cu câte un termen liber pe fiecare coloană', en: 'n × p, with one right-hand side in each column' }, dimensiune: ['A', 'coloane'] },
  ],
  exemple: [
    {
      id: 'doua-coloane',
      titlu: { ro: 'două sisteme cu aceeași matrice', en: 'two systems with the same matrix' },
      explicatie: {
        ro: 'Algoritmul LU se cheamă o singură dată: L = [1 0 0; 2 −3 0; 1 −1 1] și U = [1 2 1; 0 1 0; 0 0 1]. Pentru coloana 1 a lui B ies y = (4, 1, 1) și x = (1, 1, 1), iar pentru coloana 2, y = (1, 1, −1) și x = (0, 1, −1), deci X = [1 0; 1 1; 1 −1]. Sunt 49 de flopi: 13 la factorizare și câte 18 pentru fiecare coloană. S_LU, chemat de două ori, ar face 62.',
        en: 'Algorithm LU is called only once: L = [1 0 0; 2 −3 0; 1 −1 1] and U = [1 2 1; 0 1 0; 0 0 1]. Column 1 of B gives y = (4, 1, 1) and x = (1, 1, 1), and column 2 gives y = (1, 1, −1) and x = (0, 1, −1), so X = [1 0; 1 1; 1 −1]. This takes 49 flops: 13 for the factorization and 18 for each column. S_LU, called twice, would take 62.',
      },
      valori: { A: [[1, 2, 1], [2, 1, 2], [1, 1, 2]], B: [[4, 1], [5, -1], [4, -1]] },
      final: 'gata',
    },
    {
      id: 'inversa',
      titlu: { ro: 'B = I: soluția este inversa lui A', en: 'B = I: the solution is the inverse of A' },
      explicatie: {
        ro: 'Coloanele lui B sunt cele ale matricei unitate, deci AX = I, adică X = A⁻¹. În calcul exact X = [0 1 −1; 2/3 −1/3 0; −1/3 −1/3 1]; în dublă precizie, x_11 iese de ordinul 10⁻¹⁶, din rotunjirea lui 2/3 și 1/3. Sunt 67 de flopi: 13 la factorizare și câte 18 pentru fiecare dintre cele trei coloane.',
        en: 'The columns of B are those of the identity matrix, so AX = I, that is X = A⁻¹. In exact arithmetic X = [0 1 −1; 2/3 −1/3 0; −1/3 −1/3 1]; in double precision x_11 comes out of the order of 10⁻¹⁶, from the rounding of 2/3 and 1/3. This takes 67 flops: 13 for the factorization and 18 for each of the three columns.',
      },
      valori: { A: [[1, 2, 1], [2, 1, 2], [1, 1, 2]], B: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] },
      final: 'gata',
    },
    {
      id: 'pivot-nul',
      titlu: { ro: 'fără factorizare LU, deși A este nesingulară', en: 'no LU factorization, although A is nonsingular' },
      explicatie: {
        ro: 'a_11 = 0, deci submatricea lider A[1] este singulară: algoritmul LU împarte la l_11 = 0 și se oprește înaintea buclei, așa că nu se calculează nicio coloană a lui X. Fiecare dintre cele două sisteme are totuși soluție unică, (2, 1), respectiv (2, 2); S_GPP, chemat pentru fiecare coloană, le găsește.',
        en: 'a_11 = 0, so the leading submatrix A[1] is singular: algorithm LU divides by l_11 = 0 and stops before the loop, so no column of X is computed. Each of the two systems has a unique solution nonetheless, (2, 1) and (2, 2); S_GPP, called for each column, finds them.',
      },
      valori: { A: [[0, 1], [1, 1]], B: [[1, 2], [3, 4]] },
      final: 'eroare',
    },
    {
      id: 'singulara',
      titlu: { ro: 'matrice singulară', en: 'singular matrix' },
      explicatie: {
        ro: 'A[1] = 1 este nesingulară, deci factorizarea ajunge la capăt, dar linia 2 este dublul liniei 1 și iese l_22 = 4 − 2 · 2 = 0: LTRIS nu poate împărți la el, chiar de la prima coloană. Sistemul cu coloana 1 a lui B are o infinitate de soluții, iar cel cu coloana 2, niciuna.',
        en: 'A[1] = 1 is nonsingular, so the factorization runs to the end, but row 2 is twice row 1 and l_22 = 4 − 2 · 2 = 0 comes out: LTRIS cannot divide by it, already at the first column. The system with column 1 of B has infinitely many solutions, and the one with column 2 has none.',
      },
      valori: { A: [[1, 2], [2, 4]], B: [[3, 1], [6, 1]] },
      final: 'eroare',
    },
    {
      id: 'pivot-mic',
      titlu: { ro: 'l_11 foarte mic, dar nenul', en: 'l_11 very small, but nonzero' },
      explicatie: {
        ro: 'l_11 = 10⁻²⁰ dă u_12 = 10²⁰, iar l_22 = 1 − 10²⁰ se rotunjește la −10²⁰: elementul a_22 = 1 se pierde din factorizare, înainte să se fi citit vreo coloană a lui B. De aceea greșesc amândouă sistemele: ies (0, 1) și (0, 1), pe când soluțiile exacte sunt foarte aproape de (1, 1) și (−1, 1).',
        en: 'l_11 = 10⁻²⁰ gives u_12 = 10²⁰, and l_22 = 1 − 10²⁰ is rounded to −10²⁰: the entry a_22 = 1 is lost from the factorization, before any column of B has been read. This is why both systems go wrong: (0, 1) and (0, 1) come out, while the exact solutions are very close to (1, 1) and (−1, 1).',
      },
      valori: { A: [[1e-20, 1], [1, 1]], B: [[1, 1], [2, 0]] },
      final: 'altRezultat',
    },
  ],
  iesiri: ['X'],

  cost: { ro: 'n(n − 1)(4n + 1)/6 ≈ 2n³/3 flopi pentru factorizare, făcută o singură dată, plus 2n² pentru fiecare coloană a lui B', en: 'n(n − 1)(4n + 1)/6 ≈ 2n³/3 flops for the factorization, done only once, plus 2n² for each column of B' },
  estimare: ({ forme: { A: [n], B: [, p] } }) => (n * (n - 1) * (4 * n + 1)) / 6 + 2 * p * n * n,

  forma: 'AX = B \\;\\Longleftrightarrow\\; A x_j = b_j, \\;\\; j = 1 : p, \\qquad A = LU, \\quad L y = b_j, \\quad U x_j = y',
  etape: [
    {
      linii: [3, 3],
      tex: 'A = L U, \\qquad u_{kk} = 1',
      text: { ro: 'factorizarea Crout, făcută o singură dată pentru toate coloanele lui B; L și U se scriu peste A, fără diagonala de 1 a lui U', en: 'the Crout factorization, done only once for all the columns of B; L and U overwrite A, without the unit diagonal of U' },
      notiuni: ['factorizare', 'parte_dreapta_multipla'],
    },
    {
      linii: [4, 7],
      tex: 'l_{ik} = a_{ik} \\;\\; (i \\ge k), \\qquad u_{kk} = 1, \\qquad u_{kj} = a_{kj} \\;\\; (j > k)',
      text: { ro: 'L și U se scot din A, unde factorii stau unul lângă altul; L se ia cu diagonala ei, iar U de deasupra diagonalei; diagonala de 1 a lui U se scrie aici', en: 'L and U are taken out of A, where the factors sit side by side; L is taken with its diagonal, and U from above the diagonal; the unit diagonal of U is written here' },
      notiuni: ['triunghiulara_unitate'],
    },
    {
      linii: [9, 9],
      tex: 'L y = b_j',
      text: { ro: 'substituția înainte (LTRIS), cu coloana j a lui B ca termen liber', en: 'forward substitution (LTRIS), with column j of B as the right-hand side' },
      notiuni: ['substitutie'],
    },
    {
      linii: [10, 11],
      tex: 'U x_j = y',
      text: { ro: 'substituția înapoi (UTRIS); soluția este coloana j a lui X', en: 'back substitution (UTRIS); the solution is column j of X' },
    },
  ],
  faze: [
    {
      linii: [1, 7],
      tex: 'A = LU',
      text: { ro: 'factorizarea Crout (algoritmul LU) și cei doi factori, scoși din A', en: 'the Crout factorization (algorithm LU) and the two factors, taken out of A' },
    },
    {
      linii: [8, 11],
      tex: 'L y = b_j, \\quad U x_j = y',
      text: { ro: 'câte două sisteme triunghiulare pentru fiecare coloană a lui B (algoritmii LTRIS și UTRIS)', en: 'two triangular systems for each column of B (algorithms LTRIS and UTRIS)' },
    },
  ],
  notiuni: ['sistem_liniar', 'lider', 'factorizare_compacta', 'conditionare'],

  legaturi: [
    {
      cu: 'S_LU',
      fel: 'continua',
      schimbare: {
        ro: 'Face aceiași pași, dar rezolvarea celor două sisteme triunghiulare stă într-o buclă pe coloanele lui B, iar factorizarea rămâne în afara ei.',
        en: 'It takes the same steps, but the solution of the two triangular systems is in a loop over the columns of B, and the factorization stays outside it.',
      },
      castig: {
        ro: 'Pentru p coloane, SM_LU face n(n − 1)(4n + 1)/6 + 2pn² flopi, iar S_LU, chemat pentru fiecare coloană, reface factorizarea de p ori: la n = 8 și p = 4, 820 de flopi față de 1744. Pentru o singură coloană, amândoi fac la fel de mulți flopi.',
        en: 'For p columns, SM_LU takes n(n − 1)(4n + 1)/6 + 2pn² flops, and S_LU, called for each column, repeats the factorization p times: at n = 8 and p = 4, 820 flops against 1744. For a single column both take the same number of flops.',
      },
    },
  ],

  invariant,

  numpy: ['X_np = np.linalg.solve(A, B)', 'print("np.linalg.solve(A, B) =", X_np, sep="\\n")', dif('{X}', 'X_np')],
  verifica: (d) => {
    const [A, B, X] = [matrice(d, 'A', 'intrari'), matrice(d, 'B', 'intrari'), matrice(d, 'X', 'stare')]
    // fiecare coloana este un sistem al ei, deci se raporteaza la termenul ei liber
    const reziduuri = Array.from({ length: B.n }, (_, j) => sistem(A, coloana(X, j + 1), coloana(B, j + 1)).valoare)
    return [
      { text: { ro: '‖b_j - Ax_j‖∞ / ‖b_j‖∞, cel mai mare dintre coloanele lui X', en: '‖b_j - Ax_j‖∞ / ‖b_j‖∞, the largest over the columns of X' }, fel: 'reziduu', valoare: Math.max(...reziduuri) },
      reziduu({ ro: 'LU față de A', en: 'LU against A' }, produs(matrice(d, 'L', 'stare'), matrice(d, 'U', 'stare')), A),
    ]
  },
  teste: {
    forme: [
      { A: [2, 2], B: [2, 3] },
      { A: [3, 3], B: [3, 1] },
      { A: [4, 4], B: [4, 2] },
      { A: [5, 5], B: [5, 4] },
    ],
    cost: { intrari: (n, r) => ({ A: gen.dominanta(n, r), B: gen.aleatoare(n, 2, r) }), ordin: 3, exact: true },
    invariant: { intrari: (r) => ({ A: gen.cuNatura('lider', [5, 5], r), B: gen.aleatoare(5, 4, r) }), pasi: 4 },
    stricat: ['u_kk ← 1', 'u_kk ← a_kk'],
  },
}

export default fisa

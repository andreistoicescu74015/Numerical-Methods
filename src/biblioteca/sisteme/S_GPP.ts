import { SINGULARA } from '../../contraexemple'
import { rezolvareDirecta } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { fataDeSolve } from '../comun'
import { factoriEliminare, invariantEliminare } from '../factori'
import type { Fisa } from '../fisa'
import * as gen from '../generatoare'
import { eliminare, SURSA_GPP } from './_comun'
import GPP from './GPP'

const ALGORITM: Sursa = { doc: 'slide', curs: 'III', titlu: 'Rezolvarea sistemelor liniare utilizand GPP' }
const ALGORITMUL_GPP: Sursa = { doc: 'slide', curs: 'III', titlu: 'Algoritmul GPP - Eliminare gaussiana cu pivotare partiala' }
const ALGORITMUL_UTRIS: Sursa = { doc: 'slide', curs: 'II', titlu: 'Rezolvarea sistemelor triunghiulare' }
const INVERSA: Sursa = { doc: 'slide', curs: 'III', titlu: 'Calculul inversei unei matrice' }
const REZIDUUL: Sursa = { doc: 'carte', loc: 'secțiunea 2.7' }
const COST: Sursa = { doc: 'carte', loc: 'Algoritmul 2.9' }
const P_SISTEME: Sursa = { doc: 'slide', curs: 'III', titlu: 'Rezolvarea sistemelor liniare multiple utilizand LU' }
const EXEMPLU_G: Sursa = { doc: 'slide', curs: 'III', titlu: 'Rezolvarea sistemelor liniare - exemplu 2' }

const fisa: Fisa = {
  id: 'S_GPP',
  capitol: 'sisteme',
  grup: 'rezolvare',
  ordine: 20,
  fel: 'direct',
  problema: 'sistem',
  titlu: { ro: 'S_GPP, rezolvarea lui Ax = b cu GPP', en: 'S_GPP, solving Ax = b with GPP' },
  nume: { ro: 'S_GPP', en: 'S_GPP' },
  rezumat: { ro: 'x din Ax = b, cu pivotare parțială', en: 'x from Ax = b, with partial pivoting' },
  descriere: {
    ro: 'Rezolvă Ax = b în trei pași: triangularizează A cu GPP, aplică aceleași interschimbări și aceiași multiplicatori pe b, apoi rezolvă sistemul superior triunghiular rămas prin substituție înapoi. Multiplicatorii și U se scriu peste A, iar termenul liber transformat, peste b. A⁻¹ nu se calculează: inversa obținută tot din GPP, urmată de produsul A⁻¹b, ar costa ≈ 2n³ flopi, de 2.5 ori mai mult la n = 10 și de aproape trei ori când n este mare.',
    en: 'Solves Ax = b in three steps: it triangularizes A with GPP, applies the same swaps and the same multipliers to b, then solves the remaining upper triangular system by back substitution. The multipliers and U overwrite A, and the transformed right-hand side overwrites b. A⁻¹ is not computed: the inverse, also obtained from GPP, followed by the product A⁻¹b, would cost ≈ 2n³ flops, 2.5 times as much at n = 10 and almost three times when n is large.',
  },
  precizie: {
    ro: 'Un reziduu ‖b − Ax‖ mic nu înseamnă un x precis când A este rău condiționată: eroarea relativă poate fi de κ(A) ori reziduul relativ. În dublă precizie, pentru A = [80000001 80000000; 80000000 79999999] și b = (160000001, 159999999), reziduul calculat este 0, dar x iese ≈ (0, 2), deși soluția exactă este (1, 1).',
    en: 'A small residual ‖b − Ax‖ does not mean an accurate x when A is ill conditioned: the relative error can be κ(A) times the relative residual. In double precision, for A = [80000001 80000000; 80000000 79999999] and b = (160000001, 159999999), the computed residual is 0, but x comes out ≈ (0, 2), although the exact solution is (1, 1).',
  },
  alegere: {
    ro: 'Când despre A se știe doar că este nesingulară: multiplicatorii rămân cel mult 1 în modul, iar numărul de flopi depinde doar de n, pe când la metodele iterative depinde și de A, b și tol.',
    en: 'When A is only known to be nonsingular: the multipliers stay at most 1 in absolute value, and the number of flops depends only on n, while for the iterative methods it also depends on A, b and tol.',
  },
  echivalent: [
    {
      apel: 'numpy.linalg.solve(A, b)',
      diferenta: {
        ro: 'Folosește tot eliminarea cu pivotare parțială, dar lucrează pe copii, deci A și b rămân neschimbate. b poate fi și o matrice, cu câte un sistem pe fiecare coloană.',
        en: 'It also uses elimination with partial pivoting, but works on copies, so A and b stay unchanged. b can also be a matrix, with one system in each column.',
      },
    },
    {
      apel: 'scipy.linalg.solve(A, b, assume_a="gen")',
      diferenta: {
        ro: 'Face tot eliminarea cu pivotare parțială și estimează și numărul de condiționare al lui A: când A este foarte rău condiționată, dă avertismentul LinAlgWarning. Fără assume_a, SciPy 1.17.1 alege metoda după structura lui A, iar pentru o matrice simetrică și pozitiv definită folosește factorizarea Cholesky.',
        en: 'It also does elimination with partial pivoting and estimates the condition number of A as well: when A is very ill conditioned, it gives the warning LinAlgWarning. Without assume_a, SciPy 1.17.1 chooses the method by the structure of A, and for a symmetric positive definite matrix it uses the Cholesky factorization.',
      },
    },
  ],

  surse: [
    { ...ALGORITM, ce: 'pseudocod' },
    { ...ALGORITMUL_GPP, ce: 'teorie', pentru: { ro: 'Triangularizarea', en: 'The triangularization' } },
    { ...ALGORITMUL_UTRIS, ce: 'teorie', pentru: { ro: 'Substituția înapoi', en: 'Back substitution' } },
    { ...REZIDUUL, ce: 'teorie', pentru: { ro: 'Reziduul și eroarea', en: 'The residual and the error' } },
    { ...INVERSA, ce: 'teorie', pentru: { ro: 'Costul inversei', en: 'The cost of the inverse' } },
    { ...COST, ce: 'cost' },
  ],
  fataDeSursa: [
    {
      linii: [1, 12],
      text: {
        ro: 'În curs, triangularizarea este un singur apel, [M, U, p] = GPP(A). Aici algoritmul GPP este scris linie cu linie, cu multiplicatorii M și cu U peste A, ca fiecare celulă atinsă să se vadă pe parcurs.',
        en: 'In the course the triangularization is a single call, [M, U, p] = GPP(A). Here algorithm GPP is written line by line, with the multipliers M and with U over A, so that every cell touched can be seen along the way.',
      },
    },
    {
      linii: [17, 21],
      text: {
        ro: 'În curs, substituția este un apel, x = UTRIS(U, b); aici algoritmul UTRIS este scris linie cu linie. Forma cu apeluri se poate rula ca pseudocod propriu: [U, p] ← GPP(A), liniile 13-16 cu u_ik în loc de μ_ik, apoi x ← UTRIS(U, b).',
        en: 'In the course the substitution is a call, x = UTRIS(U, b); here algorithm UTRIS is written line by line. The form with calls can be run as your own pseudocode: [U, p] ← GPP(A), lines 13-16 with u_ik instead of μ_ik, then x ← UTRIS(U, b).',
      },
    },
    {
      greseala: {
        loc: P_SISTEME,
        scrie: {
          ro: 'Despre p sisteme cu aceeași matrice, cursul scrie "Utilizarea naiva de p ori a algoritmului S_GPP ar conduce la un efort de calcul de pn³/3 flopi, inacceptabil de mare".',
          en: 'About p systems with the same matrix, the course writes "Utilizarea naiva de p ori a algoritmului S_GPP ar conduce la un efort de calcul de pn³/3 flopi, inacceptabil de mare" (the naive use of S_GPP p times would take pn³/3 flops, unacceptably many).',
        },
        corect: {
          ro: 'O rezolvare cu S_GPP costă ≈ 2n³/3 flopi, deci p rezolvări costă ≈ 2pn³/3.',
          en: 'One solution with S_GPP costs ≈ 2n³/3 flops, so p solutions cost ≈ 2pn³/3.',
        },
      },
    },
    {
      greseala: {
        loc: { doc: 'carte', loc: 'secțiunea 2.5' },
        scrie: {
          ro: 'Cartea cursului scrie, despre p sisteme cu aceeași matrice, "Utilizarea naivă de p ori a algoritmului S_GPP ar conduce la un efort de calcul de pn³/3 flopi".',
          en: 'The course book writes, about p systems with the same matrix, "Utilizarea naivă de p ori a algoritmului S_GPP ar conduce la un efort de calcul de pn³/3 flopi" (the naive use of S_GPP p times would take pn³/3 flops).',
        },
        corect: {
          ro: 'Costul este ≈ 2pn³/3 flopi, pentru că o rezolvare cu S_GPP costă ≈ 2n³/3.',
          en: 'The cost is ≈ 2pn³/3 flops, because one solution with S_GPP costs ≈ 2n³/3.',
        },
      },
    },
  ],

  sursa: `μ, U peste A
fie p[n-1]
${SURSA_GPP}
pentru k = 1 : n-1
    b_k ↔ b_{p_k}
    pentru i = k+1 : n
        b_i ← b_i - μ_ik b_k
x ← b
pentru i = n : -1 : 1
    pentru j = i+1 : n
        x_i ← x_i - u_ij x_j
    x_i ← x_i / u_ii`,
  variabile: {
    p: GPP.variabile.p,
    i_k: GPP.variabile.i_k,
    x: { ro: 'soluția; pornește ca o copie a termenului liber transformat și se calculează de la ultima componentă la prima', en: 'the solution; it starts as a copy of the transformed right-hand side and is computed from the last component to the first' },
  },

  intrari: [
    { nume: 'A', tip: 'matrice', descriere: { ro: 'n × n', en: 'n × n' }, ipoteze: [{ natura: 'nesingulara', sursa: ALGORITM }] },
    { nume: 'b', tip: 'vector', descriere: { ro: 'lungime n', en: 'length n' }, dimensiune: ['A', 'linii'] },
  ],
  exemple: [
    {
      id: 'sistem-3x3',
      titlu: { ro: 'sistem 3 × 3 cu soluția (1, 1, 1)', en: '3 × 3 system with the solution (1, 1, 1)' },
      explicatie: {
        ro: 'La pasul 1 pivotul este 2, din linia 2: ecuațiile 1 și 2 se schimbă între ele, iar multiplicatorii sunt 0.5 și 0.5. La pasul 2 pivotul 1.5 rămâne pe loc, cu multiplicatorul 1/3. Rămâne sistemul cu U = [2 1 2; 0 1.5 0; 0 0 1] și termenul liber (5, 1.5, 1), din care iese x = (1, 1, 1).',
        en: 'At step 1 the pivot is 2, from row 2: equations 1 and 2 are swapped, and the multipliers are 0.5 and 0.5. At step 2 the pivot 1.5 stays in place, with the multiplier 1/3. What remains is the system with U = [2 1 2; 0 1.5 0; 0 0 1] and the right-hand side (5, 1.5, 1), which gives x = (1, 1, 1).',
      },
      valori: { A: [[1, 2, 1], [2, 1, 2], [1, 1, 2]], b: [4, 5, 4] },
      final: 'gata',
    },
    {
      id: 'pivot-mic-3-cifre',
      titlu: { ro: 'sistemul pe care S_G îl greșește, cu 3 cifre', en: 'the system that S_G gets wrong, with 3 digits' },
      explicatie: {
        ro: 'Cel mai mare element din coloana 1 este 1, din linia 2, deci cele două ecuații se schimbă între ele, iar multiplicatorul este 10⁻⁴. Cu 3 cifre, u_22 = 1 − 10⁻⁴ și termenul liber 1 − 2 · 10⁻⁴ se rotunjesc la 1, iar x iese (1, 1), aproape de soluția exactă, ≈ (1.0001, 0.9999).',
        en: 'The largest entry of column 1 is 1, from row 2, so the two equations are swapped, and the multiplier is 10⁻⁴. With 3 digits, u_22 = 1 − 10⁻⁴ and the right-hand side 1 − 2 · 10⁻⁴ are rounded to 1, and x comes out (1, 1), close to the exact solution, ≈ (1.0001, 0.9999).',
      },
      valori: { A: [[0.0001, 1], [1, 1]], b: [1, 2] },
      cifre: 3,
      sursa: EXEMPLU_G,
      final: 'gata',
    },
    {
      id: 'hilbert-3-cifre',
      titlu: { ro: 'rău condiționată: matricea Hilbert, cu 3 cifre', en: 'ill conditioned: the Hilbert matrix, with 3 digits' },
      explicatie: {
        ro: 'Elementele sunt 1/(i + j − 1), iar b este format din sumele liniilor, deci soluția exactă este (1, 1, 1). Cu 3 cifre, x iese (1.08, 0.494, 1.5), deși reziduul relativ este doar 0.0035. Aproape toată eroarea vine din rotunjirea datelor la 3 cifre: sistemul cu A și b rotunjite are soluția exactă ≈ (1.09, 0.488, 1.49), pentru că numărul de condiționare este mare, 748 în norma ∞.',
        en: 'The entries are 1/(i + j − 1), and b is made of the row sums, so the exact solution is (1, 1, 1). With 3 digits, x comes out (1.08, 0.494, 1.5), although the relative residual is only 0.0035. Almost all of the error comes from rounding the data to 3 digits: the system with A and b rounded has the exact solution ≈ (1.09, 0.488, 1.49), because the condition number is large, 748 in the ∞-norm.',
      },
      valori: { A: [[1, 1 / 2, 1 / 3], [1 / 2, 1 / 3, 1 / 4], [1 / 3, 1 / 4, 1 / 5]], b: [11 / 6, 13 / 12, 47 / 60] },
      cifre: 3,
      final: 'gata',
    },
    {
      id: 'singulara',
      titlu: { ro: 'matrice singulară', en: 'singular matrix' },
      explicatie: {
        ro: 'Linia 2 este dublul liniei 1, deci A este singulară: triangularizarea ajunge la capăt, dar cu u_33 = 0, iar substituția înapoi nu poate împărți la el. Sistemul nu are soluție unică: ecuația 2 este ecuația 1 înmulțită cu 2.',
        en: 'Row 2 is twice row 1, so A is singular: the triangularization runs to the end, but with u_33 = 0, and back substitution cannot divide by it. The system has no unique solution: equation 2 is equation 1 multiplied by 2.',
      },
      valori: { A: SINGULARA, b: [1, 2, 3] },
      final: 'eroare',
    },
    {
      id: 'reziduu-nul',
      titlu: { ro: 'reziduu 0, dar soluție greșită', en: 'residual 0, but a wrong solution' },
      explicatie: {
        ro: 'A are determinantul −1, deci este nesingulară, iar b este format din sumele liniilor, deci soluția exactă este (1, 1). În calcul exact, la pasul 2 u_22 și termenul liber sunt egale, ≈ −1.25 · 10⁻⁸. Amândouă ies din scăderea a două numere aproape egale, de ordinul 10⁸, așa că rotunjirile le strică: în dublă precizie ies ≈ −1.49 · 10⁻⁸ și ≈ −2.98 · 10⁻⁸, de unde x_2 = 2 și x_1 ≈ 0. Reziduul calculat este totuși 0: A este foarte rău condiționată, cu κ(A) ≈ 2.6 · 10¹⁶ în norma ∞.',
        en: 'A has the determinant −1, so it is nonsingular, and b is made of the row sums, so the exact solution is (1, 1). In exact arithmetic, u_22 and the right-hand side of step 2 are equal, ≈ −1.25 · 10⁻⁸. Both come from the subtraction of two almost equal numbers, of the order of 10⁸, so rounding spoils them: in double precision they come out ≈ −1.49 · 10⁻⁸ and ≈ −2.98 · 10⁻⁸, hence x_2 = 2 and x_1 ≈ 0. The computed residual is 0 nonetheless: A is very ill conditioned, with κ(A) ≈ 2.6 · 10¹⁶ in the ∞-norm.',
      },
      valori: { A: [[80000001, 80000000], [80000000, 79999999]], b: [160000001, 159999999] },
      final: 'gata',
    },
  ],
  iesiri: ['x'],

  cost: { ro: '≈ 2n³/3 flopi pentru triangularizare, plus ≈ 2n² pentru b și substituție', en: '≈ 2n³/3 flops for the triangularization, plus ≈ 2n² for b and the substitution' },
  estimare: (x) => eliminare('A')(x) + 2 * x.forme.A[0] ** 2,

  forma: 'Ax = b \\;\\Longleftrightarrow\\; Ux = M_{n-1} P_{n-1} \\cdots M_1 P_1\\, b',
  etape: [
    // liniile 3-12 sunt cele ale lui GPP, cu aceleasi numere
    ...GPP.etape,
    {
      linii: [13, 16],
      tex: 'b \\leftarrow M_k P_k\\, b, \\quad k = 1 : n-1',
      text: { ro: 'aceleași interschimbări și aceiași multiplicatori se aplică termenului liber', en: 'the same swaps and the same multipliers are applied to the right-hand side' },
      notiuni: ['parte_dreapta_multipla'],
    },
    {
      linii: [17, 21],
      tex: 'U x = b',
      text: { ro: 'sistemul superior triunghiular rămas se rezolvă prin substituție înapoi (UTRIS)', en: 'the remaining upper triangular system is solved by back substitution (UTRIS)' },
      notiuni: ['substitutie'],
    },
  ],
  notiuni: ['sistem_liniar', 'conditionare', 'stabilitate_inversa', 'calcul_inversa'],

  legaturi: [
    {
      cu: 'S_G',
      fel: 'metoda',
      schimbare: {
        ro: 'La fiecare pas, linia celui mai mare element în modul din coloană se aduce pe locul pivotului, iar aceleași interschimbări se fac și pe b.',
        en: 'At every step the row of the entry with the largest absolute value in the column is brought to the place of the pivot, and the same swaps are made on b.',
      },
      castig: {
        ro: 'În calcul exact rezolvă orice sistem cu A nesingulară, iar multiplicatorii rămân cel mult 1 în modul: pentru 10⁻⁴x_1 + x_2 = 1, x_1 + x_2 = 2, calculat cu 3 cifre, iese x = (1, 1), pe când S_G dă (0, 1). Flopii sunt aceiași; se adaugă ≈ n²/2 comparații.',
        en: 'In exact arithmetic it solves any system with A nonsingular, and the multipliers stay at most 1 in absolute value: for 10⁻⁴x_1 + x_2 = 1, x_1 + x_2 = 2, computed with 3 digits, x = (1, 1) comes out, while S_G gives (0, 1). The flops are the same; ≈ n²/2 comparisons are added.',
      },
    },
  ],

  vederi: factoriEliminare('A', 'p'),
  invariant: invariantEliminare('A', ALGORITMUL_GPP, 'p'),
  urmarite: GPP.urmarite,
  // dupa x ← b (linia 17) sistemul este U x = d, cu U in triunghiul superior al lui A
  ecuatie: { A: 'A', x: 'x', b: 'b', linie: 'i', deLaLinia: 17, triunghi: 'superior' },
  conditionare: { matrice: 'A', exemple: ['D', 'T', 'H3'] },

  numpy: fataDeSolve('A', '{x}'),
  verifica: (d) => rezolvareDirecta(d),
  teste: {
    cost: { intrari: (n, r) => ({ A: gen.aleatoare(n, n, r), b: gen.vector(n, r) }), ordin: 3 },
    invariant: { intrari: (r) => ({ A: gen.cuNatura('nesingulara', [5, 5], r), b: gen.nenul(5, r) }), pasi: 4 },
    stricat: ['a_ij - μ_ik a_kj', 'a_ij + μ_ik a_kj'],
  },
}

export default fisa

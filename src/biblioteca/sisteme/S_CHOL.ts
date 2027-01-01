import { inferior, produs, transpusa } from '../../motor/numeric'
import { matrice, reziduu, rezolvareDirecta } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { fataDeSolve } from '../comun'
import { grila, la, matrice as tabloul } from '../factori'
import type { Fisa, Vedere } from '../fisa'
import * as gen from '../generatoare'

const PASII: Sursa = { doc: 'slide', curs: 'III', titlu: 'Sisteme simetrice pozitiv definite' }
const ALGORITMUL_CHOL: Sursa = { doc: 'slide', curs: 'III', titlu: 'Algoritm factorizare Cholesky' }

// CHOL lasa L in triunghiul inferior al lui A; deasupra diagonalei raman elementele lui A. Pana la apel nu exista L.
const dupaCHOL = (f: (l: (i: number, j: number) => number, i: number, j: number) => number): Vedere['calcul'] => (m) => {
  if (!m.dinApel('A')) return null
  const S = tabloul(m.stare, 'A')
  const l = (i: number, j: number) => (i >= j ? la(S, i, j) : 0)
  return grila(S.n, S.n, (i, j) => f(l, i, j)).tablou
}

const fisa: Fisa = {
  id: 'S_CHOL',
  capitol: 'sisteme',
  grup: 'rezolvare',
  ordine: 32,
  fel: 'direct',
  problema: 'sistem',
  titlu: { ro: 'S_CHOL, rezolvarea unui sistem simetric pozitiv definit', en: 'S_CHOL, solving a symmetric positive definite system' },
  nume: { ro: 'S_CHOL', en: 'S_CHOL' },
  rezumat: { ro: 'x din Ax = b, cu A pozitiv definită', en: 'x from Ax = b, for A positive definite' },
  descriere: {
    ro: 'Rezolvă Ax = b când A este simetrică și pozitiv definită, în trei pași. Întâi scrie A = LLᵀ cu algoritmul CHOL, care lasă L în triunghiul inferior al lui A. Sistemul este atunci L(Lᵀx) = b: cu notația y = Lᵀx, se rezolvă Ly = b prin substituție înainte, apoi Lᵀx = y prin substituție înapoi. Un singur factor triunghiular servește amândurora: L pentru primul sistem și transpusa ei pentru al doilea. Dacă CHOL găsește că A nu este pozitiv definită, se oprește, iar S_CHOL se oprește odată cu el.',
    en: 'Solves Ax = b when A is symmetric and positive definite, in three steps. First it writes A = LLᵀ with algorithm CHOL, which leaves L in the lower triangle of A. The system is then L(Lᵀx) = b: with the notation y = Lᵀx, it solves Ly = b by forward substitution, then Lᵀx = y by back substitution. A single triangular factor serves both: L for the first system and its transpose for the second. If CHOL finds that A is not positive definite, it stops, and S_CHOL stops with it.',
  },
  precizie: {
    ro: 'Rotunjirile pot opri rularea și la o matrice pozitiv definită, când ea este aproape de una care nu este: pentru A = [1 1.14; 1.14 1.3], calculat cu 3 cifre, sub al doilea radical din CHOL iese 0 în loc de 0.0004, iar algoritmul spune greșit că A nu este pozitiv definită. Rotunjirile pot și ascunde că A nu este pozitiv definită: pentru A = [2 2; 2 2], care este singulară, în dublă precizie, sub al doilea radical din CHOL iese ≈ 4.4 · 10⁻¹⁶ în loc de 0, iar S_CHOL ajunge la capăt, fără niciun semnal, deși sistemul nu are soluție unică.',
    en: 'Rounding can stop the run also on a positive definite matrix, when it is close to one that is not: for A = [1 1.14; 1.14 1.3], computed with 3 digits, 0 comes out under the second square root of CHOL instead of 0.0004, and the algorithm wrongly says that A is not positive definite. Rounding can also hide that A is not positive definite: for A = [2 2; 2 2], which is singular, in double precision, ≈ 4.4 · 10⁻¹⁶ comes out under the second square root of CHOL instead of 0, and S_CHOL runs to the end, with no signal, although the system has no unique solution.',
  },
  alegere: {
    ro: 'Când A este simetrică și pozitiv definită, iar n ≥ 4: S_CHOL face mai puțini flopi decât S_GPP, iar când n este mare, de aproape două ori mai puțini.',
    en: 'When A is symmetric and positive definite, and n ≥ 4: S_CHOL takes fewer flops than S_GPP, and only a little more than half as many when n is large.',
  },
  echivalent: [
    {
      apel: 'scipy.linalg.cho_solve(scipy.linalg.cho_factor(A, lower=True), b)',
      diferenta: {
        ro: 'Face aceiași pași: cho_factor factorizează, iar cho_solve rezolvă cele două sisteme triunghiulare. Fără lower=True, cho_factor citește triunghiul superior al lui A și dă factorul Lᵀ. Când factorizarea nu se poate încheia, cho_factor ridică excepția LinAlgError.',
        en: 'It takes the same steps: cho_factor factorizes, and cho_solve solves the two triangular systems. Without lower=True, cho_factor reads the upper triangle of A and gives the factor Lᵀ. When the factorization cannot be completed, cho_factor raises the exception LinAlgError.',
      },
    },
    {
      apel: 'scipy.linalg.solve(A, b, assume_a="pos")',
      diferenta: {
        ro: 'Factorizează și rezolvă într-un singur apel, fără să întoarcă factorul. Citește triunghiul superior al lui A, iar cu lower=True, pe cel inferior.',
        en: 'It factorizes and solves in a single call, without returning the factor. It reads the upper triangle of A, and with lower=True the lower one.',
      },
    },
    {
      apel: 'numpy.linalg.solve(A, b)',
      diferenta: {
        ro: 'Dă același x, până la rotunjiri, dar nu folosește simetria: face eliminarea cu pivotare parțială, ca pentru orice matrice.',
        en: 'It gives the same x, up to rounding, but does not use the symmetry: it does elimination with partial pivoting, as for any matrix.',
      },
    },
  ],

  surse: [
    { ...PASII, ce: 'teorie', pentru: { ro: 'Pașii', en: 'The steps' } },
    { ...ALGORITMUL_CHOL, ce: 'teorie', pentru: { ro: 'Factorizarea', en: 'The factorization' } },
    { doc: 'slide', curs: 'II', titlu: 'Rezolvarea sistemelor triunghiulare', ce: 'teorie', pentru: { ro: 'Substituțiile', en: 'The substitutions' } },
    { ...PASII, ce: 'cost' },
    { doc: 'laborator', nr: 3, loc: 'sarcina A.2', ce: 'problema' },
  ],
  fataDeSursa: [
    {
      linii: [1, 1],
      text: {
        ro: 'Linie adăugată: declarația. L se citește din triunghiul inferior al lui A, unde o scrie CHOL.',
        en: 'Added line: the declaration. L is read from the lower triangle of A, where CHOL writes it.',
      },
    },
    {
      linii: [2, 4],
      text: {
        ro: 'În curs, pașii sunt scriși în cuvinte: se factorizează A = LLᵀ cu algoritmul CHOL, se rezolvă sistemul inferior triunghiular Ly = b, apoi cel superior triunghiular Lᵀx = y. Aici sunt apelurile algoritmilor CHOL, LTRIS și UTRIS.',
        en: 'In the course the steps are written in words: A = LLᵀ is factorized with algorithm CHOL, the lower triangular system Ly = b is solved, then the upper triangular one Lᵀx = y. Here they are calls of the algorithms CHOL, LTRIS and UTRIS.',
      },
    },
    {
      text: {
        ro: 'În curs scrie că se fac "de doua ori mai putine operatii" decât cu eliminarea gaussiană. Raportul este al termenilor dominanți, n³/3 față de 2n³/3. La cele două sisteme triunghiulare nu se câștigă nimic, deci, numărate și ele, pe liniile de aici sunt la n = 8 324 de flopi, față de 428 la S_GPP, iar la n = 3, 29 față de 28.',
        en: 'The course says that "de doua ori mai putine operatii" (half as many operations) are done as with Gaussian elimination. The ratio is that of the dominant terms, n³/3 against 2n³/3. Nothing is gained on the two triangular systems, so, with them counted too, the lines here take 324 flops for n = 8, against 428 for S_GPP, and for n = 3, 29 against 28.',
      },
    },
  ],

  sursa: `L peste A
A ← CHOL(A)
y ← LTRIS(L, b)
x ← UTRIS(L^T, y)`,
  variabile: {
    y: { ro: 'soluția sistemului Ly = b, adică Lᵀx', en: 'the solution of the system Ly = b, that is Lᵀx' },
    x: { ro: 'soluția sistemului Ax = b', en: 'the solution of the system Ax = b' },
  },

  intrari: [
    { nume: 'A', tip: 'matrice', descriere: { ro: 'n × n', en: 'n × n' }, ipoteze: [{ natura: 'spd', sursa: PASII }] },
    { nume: 'b', tip: 'vector', descriere: { ro: 'lungime n', en: 'length n' }, dimensiune: ['A', 'linii'] },
  ],
  exemple: [
    {
      id: 'sistem-3x3',
      titlu: { ro: 'sistem 3 × 3 cu soluția (1, 1, 1)', en: '3 × 3 system with the solution (1, 1, 1)' },
      explicatie: {
        ro: 'CHOL scrie L = [2 0 0; 1 2 0; 1 1 2] în triunghiul inferior al lui A. Din Ly = b iese y = (4, 3, 2), iar din Lᵀx = y iese x = (1, 1, 1). Sunt 29 de flopi, 11 la factorizare și câte 9 la fiecare sistem triunghiular, și 3 radicali.',
        en: 'CHOL writes L = [2 0 0; 1 2 0; 1 1 2] in the lower triangle of A. Ly = b gives y = (4, 3, 2), and Lᵀx = y gives x = (1, 1, 1). This takes 29 flops, 11 for the factorization and 9 for each triangular system, and 3 square roots.',
      },
      valori: { A: [[4, 2, 2], [2, 5, 3], [2, 3, 6]], b: [8, 10, 11] },
      final: 'gata',
    },
    {
      id: 'nedefinita',
      titlu: { ro: 'simetrică, dar nu pozitiv definită', en: 'symmetric, but not positive definite' },
      explicatie: {
        ro: 'La pasul 2, CHOL găsește α = 1 − 2² = −3 ≤ 0, deci A nu este pozitiv definită: se oprește, iar odată cu el și S_CHOL, înaintea celor două sisteme triunghiulare. A este totuși nesingulară, iar sistemul are soluția unică (1, 1), pe care S_GPP o găsește.',
        en: 'At step 2, CHOL finds α = 1 − 2² = −3 ≤ 0, so A is not positive definite: it stops, and S_CHOL stops with it, before the two triangular systems. A is nonsingular nonetheless, and the system has the unique solution (1, 1), which S_GPP finds.',
      },
      valori: { A: [[1, 2], [2, 1]], b: [3, 3] },
      final: 'stop',
    },
    {
      id: 'nesimetrica',
      titlu: { ro: 'matrice nesimetrică', en: 'nonsymmetric matrix' },
      explicatie: {
        ro: 'CHOL citește doar triunghiul inferior, deci nu vede că a_12 = 1 diferă de a_21 = 2. S_CHOL ajunge la capăt, fără niciun semnal, cu x = (0.6875, 1.125), soluția sistemului cu matricea [4 2; 2 5]. Soluția lui Ax = b este (1, 1).',
        en: 'CHOL reads only the lower triangle, so it does not see that a_12 = 1 differs from a_21 = 2. S_CHOL runs to the end, with no signal, with x = (0.6875, 1.125), the solution of the system with the matrix [4 2; 2 5]. The solution of Ax = b is (1, 1).',
      },
      valori: { A: [[4, 1], [2, 5]], b: [5, 7] },
      final: 'altRezultat',
    },
    {
      id: 'singulara',
      titlu: { ro: 'rotunjirile ascund că A este singulară', en: 'rounding hides that A is singular' },
      explicatie: {
        ro: 'A este simetrică, dar singulară, deci nu este pozitiv definită, iar sistemul nu are nicio soluție. În calcul exact, la pasul 2 CHOL ar găsi α = 2 − (√2)² = 0 și s-ar opri. În dublă precizie, l_21 = 2/√2 iese puțin mai mic decât √2, deci α ≈ 4.4 · 10⁻¹⁶ și l_22 ≈ 2.1 · 10⁻⁸: S_CHOL ajunge la capăt, fără niciun semnal, cu x ≈ (−2.25 · 10¹⁵, 2.25 · 10¹⁵). Pe același sistem, numpy.linalg.solve(A, b) ridică excepția LinAlgError: eliminarea dă u_22 = 2 − 1 · 2 = 0, calculat exact și în dublă precizie.',
        en: 'A is symmetric but singular, so it is not positive definite, and the system has no solution. In exact arithmetic, at step 2 CHOL would find α = 2 − (√2)² = 0 and stop. In double precision, l_21 = 2/√2 comes out slightly smaller than √2, so α ≈ 4.4 · 10⁻¹⁶ and l_22 ≈ 2.1 · 10⁻⁸: S_CHOL runs to the end, with no signal, with x ≈ (−2.25 · 10¹⁵, 2.25 · 10¹⁵). On the same system, numpy.linalg.solve(A, b) raises the exception LinAlgError: elimination gives u_22 = 2 − 1 · 2 = 0, computed exactly in double precision too.',
      },
      valori: { A: [[2, 2], [2, 2]], b: [1, 2] },
      final: 'altRezultat',
    },
    {
      id: 'oprita-de-rotunjiri',
      titlu: { ro: 'oprită de rotunjiri, cu 3 cifre', en: 'stopped by rounding, with 3 digits' },
      explicatie: {
        ro: 'A este pozitiv definită: a_11 = 1, iar determinantul este 1.3 − 1.14² = 0.0004, deci sistemul are soluția unică (1, 1). Cu 3 cifre, 1.14² = 1.2996 se rotunjește la 1.3, așa că CHOL găsește α = 0 la pasul 2 și se oprește. În dublă precizie, S_CHOL ajunge la capăt, cu l_22 = 0.02 și x ≈ (1, 1).',
        en: 'A is positive definite: a_11 = 1, and the determinant is 1.3 − 1.14² = 0.0004, so the system has the unique solution (1, 1). With 3 digits, 1.14² = 1.2996 is rounded to 1.3, so CHOL finds α = 0 at step 2 and stops. In double precision, S_CHOL runs to the end, with l_22 = 0.02 and x ≈ (1, 1).',
      },
      valori: { A: [[1, 1.14], [1.14, 1.3]], b: [2.14, 2.44] },
      cifre: 3,
      final: 'stop',
    },
  ],
  iesiri: ['x'],

  cost: { ro: 'n(n − 1)(2n + 5)/6 ≈ n³/3 flopi și n radicali pentru factorizare, plus 2n² pentru cele două sisteme triunghiulare', en: 'n(n − 1)(2n + 5)/6 ≈ n³/3 flops and n square roots for the factorization, plus 2n² for the two triangular systems' },
  estimare: ({ forme: { A: [n] } }) => (n * (n - 1) * (2 * n + 5)) / 6 + 2 * n * n,

  forma: 'A = L L^T, \\qquad Ax = b \\;\\Longleftrightarrow\\; Ly = b, \\;\\; L^T x = y',
  etape: [
    {
      linii: [2, 2],
      tex: 'A = L L^T',
      text: { ro: 'factorizarea Cholesky, făcută de algoritmul CHOL; L se scrie în triunghiul inferior al lui A, iar deasupra diagonalei rămân elementele lui A', en: 'the Cholesky factorization, done by algorithm CHOL; L is written in the lower triangle of A, and the entries of A stay above the diagonal' },
      notiuni: ['cholesky', 'pozitiv_definita'],
    },
    {
      linii: [3, 3],
      tex: 'L y = b',
      text: { ro: 'sistemul inferior triunghiular se rezolvă prin substituție înainte (LTRIS); LTRIS citește doar triunghiul inferior, deci chiar pe L', en: 'the lower triangular system is solved by forward substitution (LTRIS); LTRIS reads only the lower triangle, that is L itself' },
      notiuni: ['substitutie'],
    },
    {
      linii: [4, 4],
      tex: 'L^T x = y',
      text: { ro: 'sistemul superior triunghiular se rezolvă prin substituție înapoi (UTRIS); UTRIS citește doar triunghiul superior al transpusei, deci chiar pe Lᵀ', en: 'the upper triangular system is solved by back substitution (UTRIS); UTRIS reads only the upper triangle of the transpose, that is Lᵀ itself' },
      notiuni: ['transpusa'],
    },
  ],
  faze: [
    { linii: [1, 2], tex: 'A = LL^T', text: { ro: 'factorizarea Cholesky (algoritmul CHOL)', en: 'the Cholesky factorization (algorithm CHOL)' } },
    { linii: [3, 3], tex: 'Ly = b', text: { ro: 'substituția înainte (algoritmul LTRIS)', en: 'forward substitution (algorithm LTRIS)' } },
    { linii: [4, 4], tex: 'L^T x = y', text: { ro: 'substituția înapoi (algoritmul UTRIS)', en: 'back substitution (algorithm UTRIS)' } },
  ],
  notiuni: ['sistem_liniar', 'simetrica', 'parte_dreapta_multipla', 'stabilitate_inversa', 'conditionare'],

  legaturi: [
    {
      cu: 'S_LU',
      fel: 'structura',
      schimbare: {
        ro: 'CHOL ia locul factorizării Crout, iar Lᵀ, locul lui U: se calculează un singur factor, care rămâne în A. Factorii nu se mai scot din A ca două matrice, pentru că diagonala lui L este memorată și este aceeași în Lᵀ.',
        en: 'CHOL takes the place of the Crout factorization, and Lᵀ that of U: a single factor is computed, and it stays in A. The factors are no longer taken out of A as two matrices, because the diagonal of L is stored and is the same in Lᵀ.',
      },
      castig: {
        ro: 'S_CHOL factorizează A cu n(n − 1)(2n + 5)/6 ≈ n³/3 flopi, iar S_LU, cu n(n − 1)(4n + 1)/6 ≈ 2n³/3, dar S_CHOL extrage și n radicali. Cele două sisteme triunghiulare costă la fel: la n = 8, S_CHOL face în total 324 de flopi, iar S_LU, 436. S_LU formează două matrice în plus, L și U, pe când S_CHOL scrie L peste A.',
        en: 'S_CHOL factorizes A with n(n − 1)(2n + 5)/6 ≈ n³/3 flops, and S_LU with n(n − 1)(4n + 1)/6 ≈ 2n³/3, but S_CHOL also takes n square roots. The two triangular systems cost the same: at n = 8, S_CHOL takes 324 flops in all, and S_LU 436. S_LU forms two more matrices, L and U, while S_CHOL writes L over A.',
      },
    },
    {
      cu: 'S_GPP',
      fel: 'metoda',
      schimbare: {
        ro: 'Scrie A = LLᵀ din triunghiul inferior al lui A, fără să schimbe ecuații între ele; b se folosește abia în cele două sisteme triunghiulare. S_GPP lucrează pe toată matricea și aplică pe b interschimbările și multiplicatorii eliminării.',
        en: 'It writes A = LLᵀ from the lower triangle of A, without swapping equations; b is used only in the two triangular systems. S_GPP works on the whole matrix and applies to b the swaps and the multipliers of the elimination.',
      },
      castig: {
        ro: 'Factorizarea din S_CHOL face ≈ n³/3 flopi și n radicali în loc de ≈ 2n³/3 flopi, fără căutarea pivotului și fără vectorul p, dar S_CHOL cere A simetrică și pozitiv definită, pe când S_GPP rezolvă, în calcul exact, orice sistem cu A nesingulară. La n = 8, S_CHOL face 324 de flopi, iar S_GPP, 428.',
        en: 'The factorization in S_CHOL takes ≈ n³/3 flops and n square roots instead of ≈ 2n³/3 flops, without the search for the pivot and without the vector p, but S_CHOL needs A symmetric and positive definite, while S_GPP solves, in exact arithmetic, any system with A nonsingular. At n = 8, S_CHOL takes 324 flops, and S_GPP 428.',
      },
    },
  ],

  vederi: [
    {
      nume: 'L',
      text: { ro: 'factorul Cholesky, citit din triunghiul inferior al lui A: matricea lui Ly = b', en: 'the Cholesky factor, read from the lower triangle of A: the matrix of Ly = b' },
      calcul: dupaCHOL((l, i, j) => l(i, j)),
    },
    {
      nume: 'Lᵀ',
      text: { ro: 'transpusa lui L, al doilea factor: matricea lui Lᵀx = y', en: 'the transpose of L, the second factor: the matrix of Lᵀx = y' },
      calcul: dupaCHOL((l, i, j) => l(j, i)),
    },
  ],
  conditionare: { matrice: 'A', exemple: ['D', 'H3'] },

  numpy: fataDeSolve('A', '{x}'),
  verifica: (d) => {
    const L = inferior(matrice(d, 'A', 'stare'), true)
    return [...rezolvareDirecta(d), reziduu({ ro: 'LLᵀ față de A', en: 'LLᵀ against A' }, produs(L, transpusa(L)), matrice(d, 'A', 'intrari'))]
  },
  teste: {
    cost: { intrari: (n, r) => ({ A: gen.pozitivDefinita(n, r), b: gen.vector(n, r) }), ordin: 3, exact: true },
    stricat: ['UTRIS(L^T, y)', 'UTRIS(L^T, b)'],
  },
}

export default fisa

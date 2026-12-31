// Ce fac bibliotecile cu tipurile de matrice. Versiunile din texte sunt cele masurate: comportarea depinde de ele.
import type { GrupNotiuni } from './_tipuri'

const grup: GrupNotiuni = {
  id: 'biblioteci',
  ordine: 45,
  titlu: { ro: 'Funcții de bibliotecă', en: 'Library functions' },
  notiuni: [
    {
      id: 'rezolvitori',
      grup: 'biblioteci',
      titlu: { ro: 'Ce algoritm aleg MATLAB, SciPy și NumPy pentru Ax = b', en: 'Which algorithm MATLAB, SciPy and NumPy choose for Ax = b' },
      text: {
        ro: 'Un sistem Ax = b cu A pătrată se rezolvă cu o singură comandă: A\\b în MATLAB, scipy.linalg.solve(A, b) sau numpy.linalg.solve(A, b) în Python. Cea din NumPy face LU cu pivotare parțială la orice matrice. Celelalte două caută întâi un tip în elementele lui A, iar tabelul arată ce aleg: contează primul rând, de sus în jos, care se potrivește. L, U și D înseamnă triunghiulară (și bidiagonală) sau diagonală, T tridiagonală, H superior Hessenberg, P triunghiulară cu liniile sau coloanele amestecate, ca orice matrice de permutare, A ≻ 0 simetrică pozitiv definită, iar ultimul rând orice altă matrice. Prescurtarea subst. înseamnă substituție, iar LU(T) și LU(H) înseamnă eliminare cu pivotare parțială care sare peste zerourile structurii. LDLᵀ se face aici cu pivotare, iar D are blocuri de ordin 1 și 2. Săgeata arată un tip care nu este căutat. Tabelul este pentru o matrice plină, adică memorată întreagă, cu zerourile ei, în MATLAB R2025b și SciPy 1.17.1. În MATLAB, până la ordinul 16 inclusiv, se aplică doar primul rând, iar restul matricelor trec prin LU; în SciPy, T este căutată de la ordinul 4. Căutarea este exactă: un element de 10⁻³⁰⁰ în afara structurii, sau o diferență în ultima cifră între a_ij și a_ji, ajunge ca tipul să nu fie recunoscut. Banda mai lată, forma inferior Hessenberg, dominanța diagonală, ortogonalitatea și forma I + uvᵀ nu sunt căutate de niciuna. Structura se folosește atunci pe altă cale: la o bandă, iar în Python și la o superior Hessenberg, scipy.linalg.solve_banded, care primește doar diagonalele; la o bandă, în MATLAB, decomposition(A, \'banded\')\\b; la o inferior Hessenberg, în MATLAB, linsolve(A\', b, opts), cu opts.UHESS și opts.TRANSA adevărate; la una ortogonală, x = Aᵀb; la I + uvᵀ, x = b − αu, cu α = vᵀb/(1 + vᵀu). Cum scipy.linalg.solve copiază întâi toată matricea, la ordin mare merită cerut direct și un tip pe care îl recunoaște: cu solve_triangular, cu solve_banded, iar Cholesky cu cho_factor urmată de cho_solve.',
        en: 'A system Ax = b with A square is solved with a single command: A\\b in MATLAB, scipy.linalg.solve(A, b) or numpy.linalg.solve(A, b) in Python. The NumPy one does LU with partial pivoting on every matrix. The other two first look for a type in the entries of A, and the table shows what they choose: the first row that fits, from top to bottom, is the one that counts. L, U and D mean triangular (and bidiagonal) or diagonal, T tridiagonal, H upper Hessenberg, P triangular with its rows or columns shuffled, as every permutation matrix is, A ≻ 0 symmetric positive definite, and the last row any other matrix. The abbreviation subst. means substitution, and LU(T) and LU(H) mean elimination with partial pivoting that skips the zeros of the structure. LDLᵀ is done here with pivoting, and D has blocks of order 1 and 2. The arrow marks a type that is not looked for. The table is for a full matrix, that is one stored whole, with its zeros, in MATLAB R2025b and SciPy 1.17.1. In MATLAB, up to order 16 inclusive, only the first row applies, and the rest of the matrices go through LU; in SciPy, T is looked for from order 4 on. The search is exact: an entry of 10⁻³⁰⁰ outside the structure, or a difference in the last digit between a_ij and a_ji, is enough for the type not to be recognized. A wider band, the lower Hessenberg form, diagonal dominance, orthogonality and the form I + uvᵀ are not looked for by either. The structure is then used in another way: for a band, and in Python for an upper Hessenberg matrix too, scipy.linalg.solve_banded, which takes only the diagonals; for a band, in MATLAB, decomposition(A, \'banded\')\\b; for a lower Hessenberg matrix, in MATLAB, linsolve(A\', b, opts), with opts.UHESS and opts.TRANSA true; for an orthogonal one, x = Aᵀb; for I + uvᵀ, x = b − αu, with α = vᵀb/(1 + vᵀu). Since scipy.linalg.solve first copies the whole matrix, at large orders it pays to ask directly for a type it recognizes too: with solve_triangular, with solve_banded, and for Cholesky with cho_factor followed by cho_solve.',
      },
      // Un tabel pe tipuri: notatia tine loc de cuvinte, pentru ca formula este aceeasi in cele doua limbi. Acoladele
      // din jur tin panoul sa nu taie tabelul la "=".
      formula: '{\\begin{array}{l|ccc} & A \\backslash b & \\text{SciPy} & \\text{NumPy} \\\\ \\hline L,\\; U,\\; D & \\text{subst.} & \\text{subst.} & LU \\\\ T & LU(T) & LU(T) & LU \\\\ H & LU(H) & \\downarrow & LU \\\\ P & \\text{subst.} & \\downarrow & LU \\\\ A \\succ 0 & LL^T & LL^T & LU \\\\ A = A^T & LU & LDL^T & LU \\\\ A & LU & LU & LU \\end{array}}',
      exemplu: {
        ro: 'La ordinul 2000, pe un singur fir de execuție, A\\b a durat, la măsurare, de circa 100 de ori mai puțin la o matrice triunghiulară sau tridiagonală decât la una oarecare și de circa 20 de ori mai puțin la una superior Hessenberg; la una pozitiv definită câștigul a fost sub 2 ori, iar la o bandă cu câte două diagonale de fiecare parte a celei principale nu a fost niciunul. Cu scipy.linalg.solve, câștigul la una tridiagonală a fost de 5 până la 10 ori, iar cu solve_banded, de circa 1000 de ori. Pentru A = [1 2 3; 4 5 6; 7 8 9], singulară, și b = (1, 0, 0), sistemul nu are soluție, dar ultimul pivot iese, din cauza rotunjirilor, foarte mic în loc de 0, iar toate cele trei comenzi au întors, la măsurare, componente mai mari de 10¹⁵. MATLAB și SciPy avertizează, pentru că estimează 1/κ(A) și o găsesc sub circa 2 · 10⁻¹⁶; NumPy nu dă niciun semnal. Pentru A = [1 2; 2 4] și b = (1, 0), al doilea pivot iese exact 0: MATLAB avertizează și întoarce componente infinite, iar SciPy și NumPy ridică excepția LinAlgError.',
        en: 'At order 2000, on a single thread, A\\b took, when measured, about 100 times less for a triangular or tridiagonal matrix than for a general one, and about 20 times less for an upper Hessenberg one; for a positive definite one the gain was below 2 times, and for a band with two diagonals on each side of the main one there was none. With scipy.linalg.solve, the gain for a tridiagonal one was 5 to 10 times, and with solve_banded, about 1000 times. For A = [1 2 3; 4 5 6; 7 8 9], singular, and b = (1, 0, 0), the system has no solution, but the last pivot comes out, because of rounding, very small instead of 0, and all three commands returned, when measured, components larger than 10¹⁵. MATLAB and SciPy warn, because they estimate 1/κ(A) and find it below about 2 · 10⁻¹⁶; NumPy gives no signal. For A = [1 2; 2 4] and b = (1, 0), the second pivot comes out exactly 0: MATLAB warns and returns infinite components, and SciPy and NumPy raise the exception LinAlgError.',
      },
      greseli: [
        {
          loc: { doc: 'carte', loc: 'secțiunea 2.12' },
          scrie: {
            ro: 'La A\\B și la B/A, "algoritmul implementat este eliminarea gaussiană cu pivotare parțială, indiferent de tipul matricei".',
            en: 'For A\\B and for B/A, "algoritmul implementat este eliminarea gaussiană cu pivotare parțială, indiferent de tipul matricei" (the algorithm implemented is Gaussian elimination with partial pivoting, whatever the type of the matrix).',
          },
          corect: {
            ro: 'În MATLAB R2025b, A\\b depinde de tipul matricei: la una triunghiulară face substituție, iar de la ordinul 17 folosește și Cholesky sau eliminarea care sare peste zerourile unei matrice tridiagonale ori superior Hessenberg.',
            en: 'In MATLAB R2025b, A\\b depends on the type of the matrix: for a triangular one it does substitution, and from order 17 on it also uses Cholesky or the elimination that skips the zeros of a tridiagonal or upper Hessenberg matrix.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'III', titlu: 'Eliminare gaussiana cu pivotare completa', pentru: { ro: 'Pivotarea parțială din MATLAB', en: 'Partial pivoting in MATLAB' } },
        { doc: 'carte', loc: 'secțiunea 2.12', pentru: { ro: 'Operatorul A\\b', en: 'The operator A\\b' } },
      ],
      cere: ['factorizare', 'pivot', 'substitutie', 'cholesky', 'ldlt', 'permutare_elementara', 'unitate_plus_rang1', 'conditionare', 'matrice_structurata', 'bidiagonala', 'ortogonala', 'precizia_masinii'],
    },
  ],
}

export default grup

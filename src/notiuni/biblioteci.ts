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
        ro: 'Un sistem Ax = b cu A pătrată se rezolvă cu o singură comandă: A\\b în MATLAB, scipy.linalg.solve(A, b) sau numpy.linalg.solve(A, b) în Python. Cea din NumPy face LU cu pivotare parțială la orice matrice. Celelalte două caută întâi tipul matricei și aleg algoritmul după el, ca în tabel: contează primul rând, de sus în jos, care se potrivește, iar eliminările, cu LU printre ele, se fac tot cu pivotare parțială. Tabelul este măsurat, cu MATLAB R2025b și SciPy 1.17.1, pe matrice cu elemente reale memorate ca dense, adică întregi, cu zerourile lor. Până la ordinul 16 inclusiv, MATLAB recunoaște doar primul rând, iar restul matricelor trec prin LU. SciPy caută forma tridiagonală de la ordinul 4; sub el, la o tridiagonală contează doar simetria. SciPy 1.15 și 1.16 fac LDLᵀ și la o matrice pozitiv definită, iar versiunile dinaintea lor fac LU la orice matrice. Zerourile și simetria se verifică exact: ajunge un element de 10⁻³⁰⁰ în afara structurii, sau o diferență în ultima cifră între a_ij și a_ji, ca tipul să nu fie recunoscut. La o matrice simetrică se încearcă Cholesky, iar dacă factorizarea nu ajunge la capăt contează rândurile de mai jos. Nu sunt căutate banda mai lată decât cea tridiagonală, forma inferior Hessenberg, dominanța diagonală, ortogonalitatea și forma I + uvᵀ. Structura o folosește atunci doar cine o cere: la o bandă, scipy.linalg.solve(A, b, assume_a=\'banded\') sau, în MATLAB, decomposition(A, \'banded\')\\b; la o inferior Hessenberg, în MATLAB, linsolve(A\', b, opts), cu opts.UHESS și opts.TRANSA adevărate; la una ortogonală, x = Aᵀb; la I + uvᵀ, formula din noțiunea "Matricea unitate plus rang 1, I + uvᵀ". În Python, assume_a=\'banded\' se potrivește și la o superior Hessenberg, iar una inferior Hessenberg devine superior când liniile și coloanele ei se scriu în ordine inversă. Tot din scipy.linalg, solve_triangular, cu lower=True la o inferior triunghiulară, și solve_banded, care primește doar diagonalele, nu copiază întâi toată matricea, cum face solve, dar nici nu verifică tipul și nu avertizează când A este rău condiționată.',
        en: 'A system Ax = b with A square is solved with a single command: A\\b in MATLAB, scipy.linalg.solve(A, b) or numpy.linalg.solve(A, b) in Python. The NumPy one does LU with partial pivoting on every matrix. The other two first look for the type of the matrix and choose the algorithm by it, as in the table: the first row that fits, from top to bottom, is the one that counts, and the eliminations, LU among them, are done with partial pivoting too. The table is measured, with MATLAB R2025b and SciPy 1.17.1, on matrices with real entries stored as dense, that is whole, with their zeros. Up to order 16 inclusive, MATLAB recognizes only the first row, and the rest of the matrices go through LU. SciPy looks for the tridiagonal form from order 4 on; below it, for a tridiagonal matrix only the symmetry counts. SciPy 1.15 and 1.16 do LDLᵀ on a positive definite matrix too, and the versions before them do LU on every matrix. The zeros and the symmetry are checked exactly: an entry of 10⁻³⁰⁰ outside the structure, or a difference in the last digit between a_ij and a_ji, is enough for the type not to be recognized. On a symmetric matrix Cholesky is tried, and if the factorization does not run to the end the rows below count. A band wider than the tridiagonal one, the lower Hessenberg form, diagonal dominance, orthogonality and the form I + uvᵀ are not looked for. The structure is then used only by those who ask for it: for a band, scipy.linalg.solve(A, b, assume_a=\'banded\') or, in MATLAB, decomposition(A, \'banded\')\\b; for a lower Hessenberg matrix, in MATLAB, linsolve(A\', b, opts), with opts.UHESS and opts.TRANSA true; for an orthogonal one, x = Aᵀb; for I + uvᵀ, the formula of the notion "Identity plus rank 1, I + uvᵀ". In Python, assume_a=\'banded\' also suits an upper Hessenberg matrix, and a lower Hessenberg one becomes upper when its rows and columns are written in reverse order. Also from scipy.linalg, solve_triangular, with lower=True for a lower triangular matrix, and solve_banded, which takes only the diagonals, do not first copy the whole matrix, as solve does, but neither do they check the type, nor warn when A is ill conditioned.',
      },
      tabel: {
        cap: [{ ro: 'Matricea', en: 'The matrix' }, { ro: 'A\\b în MATLAB', en: 'A\\b in MATLAB' }, { ro: 'solve din SciPy', en: 'solve in SciPy' }],
        randuri: [
          [{ ro: 'triunghiulară, bidiagonală sau diagonală', en: 'triangular, bidiagonal or diagonal' }, { ro: 'substituție', en: 'substitution' }, { ro: 'substituție', en: 'substitution' }],
          [{ ro: 'tridiagonală', en: 'tridiagonal' }, { ro: 'eliminare pe cele trei diagonale', en: 'elimination on the three diagonals' }, { ro: 'eliminare pe cele trei diagonale', en: 'elimination on the three diagonals' }],
          [{ ro: 'superior Hessenberg', en: 'upper Hessenberg' }, { ro: 'eliminare cu o singură linie pe pas', en: 'elimination with a single row per step' }, { ro: 'LU', en: 'LU' }],
          [{ ro: 'triunghiulară cu liniile sau coloanele amestecate, ca o matrice de permutare', en: 'triangular with its rows or columns shuffled, like a permutation matrix' }, { ro: 'substituție', en: 'substitution' }, { ro: 'LU; dacă este simetrică, LDLᵀ cu pivotare', en: 'LU; if it is symmetric, LDLᵀ with pivoting' }],
          [{ ro: 'simetrică pozitiv definită', en: 'symmetric positive definite' }, { ro: 'Cholesky', en: 'Cholesky' }, { ro: 'Cholesky', en: 'Cholesky' }],
          [{ ro: 'simetrică negativ definită', en: 'symmetric negative definite' }, { ro: 'Cholesky pentru −A', en: 'Cholesky for −A' }, { ro: 'LDLᵀ cu pivotare', en: 'LDLᵀ with pivoting' }],
          [{ ro: 'altă matrice simetrică', en: 'any other symmetric matrix' }, { ro: 'LU', en: 'LU' }, { ro: 'LDLᵀ cu pivotare', en: 'LDLᵀ with pivoting' }],
          [{ ro: 'orice altă matrice', en: 'any other matrix' }, { ro: 'LU', en: 'LU' }, { ro: 'LU', en: 'LU' }],
        ],
      },
      exemplu: {
        ro: 'La ordinul n, LU costă ≈ 2n³/3 flopi, Cholesky jumătate, substituția n², iar eliminarea pe trei diagonale un număr proporțional cu n. La n = 2000, substituția face deci de peste 1000 de ori mai puțini flopi decât LU; la măsurare, pe un calculator, A\\b a durat de circa 100 de ori mai puțin. Pentru A = [1 2 3; 4 5 6; 7 8 9], singulară, și b = (1, 0, 0), sistemul nu are soluție, dar ultimul pivot iese, din cauza rotunjirilor, foarte mic în loc de 0, iar toate cele trei comenzi au întors, la măsurare, componente mai mari de 10¹⁵. MATLAB și SciPy avertizează, pentru că estimează 1/κ(A) și o găsesc sub circa 2 · 10⁻¹⁶; NumPy nu dă niciun semnal. Pentru A = [1 2; 2 4] și b = (1, 0), al doilea pivot iese exact 0: MATLAB avertizează și întoarce componente infinite, iar SciPy și NumPy ridică excepția LinAlgError.',
        en: 'At order n, LU costs ≈ 2n³/3 flops, Cholesky half of that, substitution n², and the elimination on three diagonals a number proportional to n. At n = 2000, substitution therefore takes over 1000 times fewer flops than LU; when measured, on one computer, A\\b took about 100 times less time. For A = [1 2 3; 4 5 6; 7 8 9], singular, and b = (1, 0, 0), the system has no solution, but the last pivot comes out, because of rounding, very small instead of 0, and all three commands returned, when measured, components larger than 10¹⁵. MATLAB and SciPy warn, because they estimate 1/κ(A) and find it below about 2 · 10⁻¹⁶; NumPy gives no signal. For A = [1 2; 2 4] and b = (1, 0), the second pivot comes out exactly 0: MATLAB warns and returns infinite components, and SciPy and NumPy raise the exception LinAlgError.',
      },
      greseli: [
        {
          loc: { doc: 'carte', loc: 'secțiunea 2.12' },
          scrie: {
            ro: 'La A\\B și la B/A, "algoritmul implementat este eliminarea gaussiană cu pivotare parțială, indiferent de tipul matricei".',
            en: 'For A\\B and for B/A, "algoritmul implementat este eliminarea gaussiană cu pivotare parțială, indiferent de tipul matricei" (the algorithm implemented is Gaussian elimination with partial pivoting, whatever the type of the matrix).',
          },
          corect: {
            ro: 'A\\B depinde de tipul matricei A, cum scria deja documentația MATLAB din anul 2000: la una triunghiulară face substituție, iar la una simetrică pozitiv definită, Cholesky. În MATLAB R2025b, la elemente reale, Cholesky se folosește de la ordinul 17.',
            en: 'A\\B depends on the type of the matrix A, as the MATLAB documentation of the year 2000 already said: for a triangular one it does substitution, and for a symmetric positive definite one, Cholesky. In MATLAB R2025b, for real entries, Cholesky is used from order 17 on.',
          },
        },
      ],
      sursa: [
        { doc: 'documentatie', biblioteca: 'MATLAB', versiune: 'R2025b', titlu: 'mldivide', pentru: { ro: 'Ordinea căutării și limita 16', en: 'The order of the search and the limit 16' } },
        { doc: 'documentatie', biblioteca: 'SciPy', versiune: '1.17.1', titlu: 'scipy.linalg.solve', pentru: { ro: 'Căutarea tipului și assume_a', en: 'The search for the type and assume_a' } },
        { doc: 'documentatie', biblioteca: 'NumPy', versiune: '2.4.6', titlu: 'numpy.linalg.solve', pentru: { ro: 'LU în NumPy', en: 'LU in NumPy' } },
      ],
      cere: ['factorizare', 'pivot', 'substitutie', 'cholesky', 'ldlt', 'permutare_elementara', 'unitate_plus_rang1', 'conditionare', 'matrice_structurata', 'bidiagonala', 'ortogonala', 'flop'],
    },
  ],
}

export default grup

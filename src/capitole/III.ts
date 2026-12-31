// Cursul III: sistemele de ecuatii liniare cu matrice patrata, prin metode directe si prin metode iterative.
import type { FisierCapitol } from './_forma'

const capitol: FisierCapitol = {
  curs: 'III',
  introducere: {
    ro: 'Un sistem de ecuații liniare, Ax = b, cere vectorul x pentru care toate ecuațiile sunt adevărate în același timp. Când A este nesingulară, soluția există și este una singură pentru orice b, iar întrebarea este cum se calculează cu puține operații și cu erori mici. Metodele directe aduc sistemul la unul sau două sisteme triunghiulare, cu un număr de operații cunoscut dinainte; ele se citesc primele, de la eliminarea gaussiană la factorizările LU și Cholesky. Metodele iterative, care construiesc un șir de aproximări, încheie capitolul.',
    en: 'A system of linear equations, Ax = b, asks for the vector x for which all the equations are true at the same time. When A is nonsingular, the solution exists and is unique for every b, and the question is how to compute it with few operations and small errors. The direct methods bring the system to one or two triangular systems, with a number of operations known in advance; they are read first, from Gaussian elimination to the LU and Cholesky factorizations. The iterative methods, which build a sequence of approximations, close the chapter.',
  },
  sectiuni: [
    {
      id: 'conditionare',
      titlu: { ro: 'Cât de sensibilă este soluția unui sistem', en: 'How sensitive the solution of a system is' },
      text: {
        ro: 'La unele matrice, o schimbare mică a lui A sau a lui b schimbă mult soluția sistemului Ax = b. Această sensibilitate se măsoară cu numărul de condiționare, κ(A) = ‖A‖·‖A⁻¹‖. Odată aleasă norma, el depinde doar de matricea A, nu de metoda cu care se rezolvă sistemul, deci se citește înaintea metodelor.',
        en: 'For some matrices, a small change of A or of b changes the solution of the system Ax = b a lot. This sensitivity is measured by the condition number, κ(A) = ‖A‖·‖A⁻¹‖. Once the norm is chosen, the condition number depends only on the matrix A, not on the method that solves the system, so it is read before the methods.',
      },
      notiuni: ['conditionare'],
      algoritmi: [],
    },
    {
      id: 'eliminare',
      titlu: { ro: 'Aducerea la forma triunghiulară', en: 'Bringing the system to triangular form' },
      text: {
        ro: 'Un sistem triunghiular fără zerouri pe diagonală se rezolvă prin substituție, deci ajunge ca sistemul dat să fie adus la această formă. Eliminarea gaussiană o face scăzând din fiecare linie de sub pivot un multiplu al liniei lui. Fiecare pas al ei este înmulțirea la stânga cu o matrice triunghiulară unitate, M_k; această scriere folosește mai departe la determinant și la inversă. Algoritmul G face eliminarea pe o matrice pătrată oarecare, cât timp niciun pivot la care împarte nu este 0, iar Gb face la fel pe o matrice bandă, oprindu-se la marginea benzii.',
        en: 'A triangular system without zeros on the diagonal is solved by substitution, so it is enough to bring the given system to this form. Gaussian elimination does it by subtracting, from every row below the pivot, a multiple of the pivot row. Each of its steps is a multiplication on the left by a unit triangular matrix, M_k; this form is used further on for the determinant and for the inverse. Algorithm G does the elimination on a general square matrix, as long as no pivot it divides by is 0, and Gb does the same on a banded matrix, stopping at the edge of the band.',
      },
      notiuni: ['eliminare', 'triunghiulara_unitate', 'ite'],
      algoritmi: ['G', 'Gb'],
    },
    {
      id: 'pivotare',
      titlu: { ro: 'Alegerea pivotului', en: 'Choosing the pivot' },
      text: {
        ro: 'Eliminarea împarte la pivot, deci se oprește când el este 0 și amplifică erorile de rotunjire când el este foarte mic față de elementele de sub el. Pivotarea aduce în locul lui elementul cu modulul cel mai mare: cea parțială îl caută în coloana pivotului, de la diagonală în jos, și schimbă linii între ele, cea completă îl caută în tot blocul rămas și schimbă și coloane. GPP și GPPb fac eliminarea cu pivotare parțială, al doilea pe o matrice bandă. S_G și S_GPP rezolvă un sistem de la început la sfârșit, primul fără pivotare, al doilea cu pivotare parțială.',
        en: 'Elimination divides by the pivot, so it stops when the pivot is 0 and amplifies the rounding errors when the pivot is very small compared with the entries below it. Pivoting brings the entry with the largest absolute value in its place: partial pivoting looks for it in the column of the pivot, from the diagonal down, and swaps rows, complete pivoting looks for it in the whole remaining block and swaps columns as well. GPP and GPPb do the elimination with partial pivoting, the second one on a banded matrix. S_G and S_GPP solve a system from beginning to end, the first without pivoting, the second with partial pivoting.',
      },
      notiuni: ['pivot', 'permutare_elementara', 'pivotare_completa'],
      algoritmi: ['GPP', 'GPPb', 'S_G', 'S_GPP'],
    },
    {
      id: 'factorizarea-lu',
      titlu: { ro: 'De la eliminare la factorizarea LU', en: 'From elimination to the LU factorization' },
      text: {
        ro: 'Când eliminarea fără pivotare ajunge la capăt, multiplicatorii ei, cu 1 pe diagonală, și matricea triunghiulară rămasă sunt chiar factorii lui A: A = LU; cu pivotare parțială iese, pentru orice matrice nesingulară, PA = LU, unde P este permutarea liniilor. Eliminarea fără pivotare ajunge la capăt exact când submatricele lider principale de ordin 1 până la n − 1 sunt nesingulare; motivul se vede cu determinantul, care vine de aceea primul. O pereche de factori se poate calcula și direct din egalitatea A = LU: algoritmul LU face așa, dar cu 1 pe diagonala lui U, nu pe a lui L, deci factorii lui sunt, în general, alții decât cei ai eliminării. Dacă zerourile se creează deasupra diagonalei, pornind de la ultima coloană, iese factorizarea A = UL, când blocurile din colțul din dreapta jos, de ordin 1 până la n − 1, sunt nesingulare.',
        en: 'When elimination without pivoting runs to the end, its multipliers, with 1 on the diagonal, and the triangular matrix that remains are the factors of A: A = LU; with partial pivoting, PA = LU comes out for every nonsingular matrix, where P is the permutation of the rows. Elimination without pivoting runs to the end exactly when the leading principal submatrices of order 1 to n − 1 are nonsingular; the reason is seen with the determinant, which therefore comes first. A pair of factors can also be computed directly from the equality A = LU: algorithm LU does so, but with 1 on the diagonal of U, not on that of L, so its factors are, in general, not those of the elimination. If the zeros are created above the diagonal, starting from the last column, the factorization A = UL comes out, when the blocks in the lower right corner, of order 1 to n − 1, are nonsingular.',
      },
      notiuni: ['determinant', 'lider', 'factorizare', 'factorizare_compacta', 'factorizare_ul'],
      algoritmi: ['LU'],
    },
    {
      id: 'aceeasi-matrice',
      titlu: { ro: 'Aceeași matrice, mai multe sisteme', en: 'One matrix, several systems' },
      text: {
        ro: 'Matricea se factorizează o singură dată, iar fiecare termen liber nou, adică fiecare b nou, costă doar două substituții. Inversa este cazul în care termenii liberi sunt coloanele matricei unitate. Ea costă de aproximativ trei ori cât rezolvarea unui sistem, deci se calculează doar când este cerută ea însăși.',
        en: 'The matrix is factorized only once, and each new right-hand side, that is, each new b, costs only two substitutions. The inverse is the case in which the right-hand sides are the columns of the identity matrix. It costs approximately three times as much as solving one system, so it is computed only when it is asked for itself.',
      },
      notiuni: ['parte_dreapta_multipla', 'calcul_inversa'],
      algoritmi: [],
    },
    {
      id: 'matrice-simetrice',
      titlu: { ro: 'Matrice simetrice: un singur factor', en: 'Symmetric matrices: a single factor' },
      text: {
        ro: 'La o matrice simetrică partea de sub diagonală este oglinda celei de deasupra, iar o factorizare care păstrează simetria calculează un singur factor triunghiular. Simetria se păstrează când fiecare transformare se aplică și pe linii, și pe coloane, adică prin congruențe. Factorizarea Cholesky, A = LLᵀ cu L inferior triunghiulară cu diagonala pozitivă, există doar pentru matrice pozitiv definite și costă aproximativ jumătate din cât costă LU. LDLᵀ se poate calcula și pentru matrice simetrice care nu sunt pozitiv definite, dacă submatricele lor lider principale sunt nesingulare; UUᵀ este perechea factorizării Cholesky, pentru aceleași matrice, cu factorul superior triunghiular.',
        en: 'In a symmetric matrix the part below the diagonal mirrors the part above it, and a factorization that keeps the symmetry computes a single triangular factor. The symmetry is kept when each transformation is applied both to the rows and to the columns, that is, by congruences. The Cholesky factorization, A = LLᵀ with L lower triangular with a positive diagonal, exists only for positive definite matrices and costs approximately half as much as LU. LDLᵀ can also be computed for symmetric matrices that are not positive definite, if their leading principal submatrices are nonsingular; UUᵀ is the counterpart of the Cholesky factorization, for the same matrices, with an upper triangular factor.',
      },
      notiuni: ['congruenta', 'cholesky', 'ldlt', 'factorizare_uut'],
      algoritmi: ['CHOL'],
    },
    {
      id: 'matrice-putin-schimbate',
      titlu: { ro: 'Factori pentru matrice puțin schimbate', en: 'Factors for slightly changed matrices' },
      text: {
        ro: 'Complementul Schur este partea care rămâne de factorizat după un pas de eliminare făcut pe blocuri, de aceea deschide secțiunea. Dacă A = LLᵀ primește o linie și o coloană, iar matricea bordată este tot pozitiv definită, factorul ei Cholesky se obține din L cu o singură substituție. O matrice I + uvᵀ este descrisă de doi vectori, deci operațiile cu ea se fac fără a o forma; I + wwᵀ este în plus pozitiv definită, iar pe factorul ei Cholesky se sprijină actualizarea de rang 1, care dă factorul lui A + aaᵀ din L cu un număr de operații de ordinul n², în loc de n³. Reflectorii și rotațiile, numiți la actualizarea de rang 1, sunt matrice ortogonale explicate în capitolul următor.',
        en: 'The Schur complement is the part that remains to be factorized after an elimination step done on blocks, which is why it opens the section. If A = LLᵀ receives a row and a column, and the bordered matrix is still positive definite, its Cholesky factor is obtained from L with a single substitution. A matrix I + uvᵀ is described by two vectors, so the operations with it are done without forming it; I + wwᵀ is also positive definite, and on its Cholesky factor rests the rank-1 update, which gives the factor of A + aaᵀ from L with a number of operations of order n², instead of n³. Reflectors and rotations, named in the notion on the rank-1 update, are orthogonal matrices explained in the next chapter.',
      },
      notiuni: ['complement_schur', 'bordare', 'unitate_plus_rang1', 'actualizare_rang1'],
      algoritmi: [],
    },
    {
      id: 'biblioteci',
      titlu: { ro: 'Ce aleg bibliotecile', en: 'What the libraries choose' },
      text: {
        ro: 'Câteva dintre metodele directe de până aici sunt deja scrise în MATLAB, SciPy și NumPy, sub o singură comandă pentru orice sistem cu matrice pătrată. MATLAB și SciPy recunosc unele tipuri de matrice și aleg algoritmul după ele, iar NumPy folosește mereu același algoritm. Secțiunea vine după factorizări, pentru că spune care dintre ele este folosită la fiecare tip și ce se cheamă când tipul nu este recunoscut.',
        en: 'Some of the direct methods seen so far are already written in MATLAB, SciPy and NumPy, under a single command for any system with a square matrix. MATLAB and SciPy recognize some types of matrices and choose the algorithm by them, while NumPy always uses the same algorithm. The section comes after the factorizations, because it says which of them is used for each type and what to call when the type is not recognized.',
      },
      notiuni: ['rezolvitori'],
      algoritmi: [],
    },
    {
      id: 'metode-iterative',
      titlu: { ro: 'Metode iterative', en: 'Iterative methods' },
      text: {
        ro: 'O metodă directă dă soluția abia după ultima operație; una iterativă pornește de la o aproximare și construiește un șir care se apropie de soluție când condițiile ei de convergență sunt îndeplinite. Numărul de iterații nu este cunoscut dinainte, deci fiecare metodă are nevoie de un criteriu de oprire. Dominanța diagonală strictă este o condiție suficientă, pentru Jacobi și pentru Gauss-Seidel, și se verifică direct pe elementele lui A, de aceea vine înaintea lor. Metoda Kaczmarz ia ecuațiile pe rând și mută aproximarea atât cât trebuie ca ecuația luată să fie satisfăcută.',
        en: 'A direct method gives the solution only after the last operation; an iterative one starts from an approximation and builds a sequence that approaches the solution when its convergence conditions hold. The number of iterations is not known in advance, so each method needs a stopping criterion. Strict diagonal dominance is a sufficient condition, for Jacobi and for Gauss-Seidel, and is checked directly on the entries of A, which is why it comes before them. The Kaczmarz method takes the equations in turn and moves the approximation just enough for the equation taken to be satisfied.',
      },
      notiuni: ['metode_iterative', 'criteriu_oprire', 'diagonal_dominanta', 'jacobi', 'gauss_seidel', 'kaczmarz'],
      algoritmi: ['JACOBI', 'GS', 'KACZMARZ'],
    },
    {
      id: 'viteza-convergentei',
      titlu: { ro: 'Cât de repede scade eroarea', en: 'How fast the error decreases' },
      text: {
        ro: 'La metodele Jacobi și Gauss-Seidel eroarea se înmulțește la fiecare iterație cu aceeași matrice B și tinde la 0 din orice pornire exact când raza spectrală a lui B, cel mai mare modul al valorilor ei proprii, este sub 1. Convergența este atunci, în general, liniară: în medie, fiecare iterație aduce aproximativ același număr de cifre corecte. Secțiunea vine după metode, pentru că exemplele ei folosesc metoda Jacobi. Metoda puterii, numită la convergența liniară, înmulțește repetat un vector cu matricea, ca direcția lui să se apropie de cea a unui vector propriu.',
        en: 'For the Jacobi and Gauss-Seidel methods the error is multiplied at each iteration by the same matrix B and tends to 0 from any start exactly when the spectral radius of B, the largest absolute value of its eigenvalues, is below 1. The convergence is then, in general, linear: on average, each iteration brings approximately the same number of correct digits. The section comes after the methods, because its examples use the Jacobi method. The power method, named in the notion on linear convergence, multiplies a vector repeatedly by the matrix, so that its direction approaches that of an eigenvector.',
      },
      notiuni: ['eroare_iteratie', 'convergenta_liniara'],
      algoritmi: [],
    },
  ],
}

export default capitol

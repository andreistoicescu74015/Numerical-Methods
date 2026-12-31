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
      id: 'problema',
      titlu: { ro: 'Sistemul și cât de sensibilă îi este soluția', en: 'The system and how sensitive its solution is' },
      text: {
        ro: 'Secțiunea spune ce problemă se rezolvă și cât de mult se schimbă soluția când datele se schimbă puțin. Această sensibilitate se măsoară cu numărul de condiționare, κ(A) = ‖A‖·‖A⁻¹‖, de aceea inversa vine prima. Odată aleasă norma, numărul de condiționare depinde doar de matricea A, nu de metoda cu care se rezolvă sistemul, deci se citește înaintea metodelor.',
        en: 'The section says which problem is solved and how much the solution changes when the data change slightly. This sensitivity is measured by the condition number, κ(A) = ‖A‖·‖A⁻¹‖, which is why the inverse comes first. Once the norm is chosen, the condition number depends only on the matrix A, not on the method that solves the system, so it is read before the methods.',
      },
      notiuni: ['identitate', 'sistem_liniar', 'conditionare'],
      algoritmi: [],
    },
    {
      id: 'eliminare',
      titlu: { ro: 'Aducerea la forma triunghiulară', en: 'Bringing the system to triangular form' },
      text: {
        ro: 'Un sistem triunghiular se rezolvă prin substituție, deci ajunge ca sistemul dat să fie adus la această formă. Eliminarea gaussiană o face scăzând din fiecare linie de sub pivot un multiplu al liniei lui. Fiecare pas al ei este înmulțirea la stânga cu o matrice triunghiulară unitate, M_k; această scriere folosește mai departe la determinant și la inversă. Algoritmul G face eliminarea pe o matrice oarecare, iar Gb, pe o matrice bandă, se oprește la marginea benzii.',
        en: 'A triangular system is solved by substitution, so it is enough to bring the given system to this form. Gaussian elimination does it by subtracting, from every row below the pivot, a multiple of the pivot row. Each of its steps is a multiplication on the left by a unit triangular matrix, M_k; this form is used further on for the determinant and for the inverse. Algorithm G does the elimination on a general matrix, and Gb, on a banded matrix, stops at the edge of the band.',
      },
      notiuni: ['eliminare', 'triunghiulara_unitate', 'ite'],
      algoritmi: ['G', 'Gb'],
    },
    {
      id: 'pivotare',
      titlu: { ro: 'Alegerea pivotului', en: 'Choosing the pivot' },
      text: {
        ro: 'Eliminarea împarte la pivot, deci se oprește când el este 0 și amplifică erorile de rotunjire când el este foarte mic față de elementele de sub el. Pivotarea aduce în locul lui elementul cu modulul cel mai mare: cea parțială îl caută în coloană și schimbă linii între ele, cea completă îl caută în tot blocul rămas și schimbă și coloane. GPP și GPPb fac eliminarea cu pivotare parțială, al doilea pe o matrice bandă. S_G și S_GPP rezolvă un sistem de la început la sfârșit, primul fără pivotare, al doilea cu pivotare parțială.',
        en: 'Elimination divides by the pivot, so it stops when the pivot is 0 and amplifies the rounding errors when the pivot is very small compared with the entries below it. Pivoting brings the entry with the largest absolute value in its place: partial pivoting looks for it in the column and swaps rows, complete pivoting looks for it in the whole remaining block and swaps columns as well. GPP and GPPb do the elimination with partial pivoting, the second one on a banded matrix. S_G and S_GPP solve a system from beginning to end, the first without pivoting, the second with partial pivoting.',
      },
      notiuni: ['pivot', 'permutare_elementara', 'pivotare_completa'],
      algoritmi: ['GPP', 'GPPb', 'S_G', 'S_GPP'],
    },
    {
      id: 'factorizarea-lu',
      titlu: { ro: 'De la eliminare la factorizarea LU', en: 'From elimination to the LU factorization' },
      text: {
        ro: 'Când eliminarea fără pivotare ajunge la capăt, multiplicatorii ei, cu 1 pe diagonală, și matricea triunghiulară rămasă sunt chiar factorii lui A: A = LU. Ea ajunge la capăt exact când submatricele lider principale de ordin 1 până la n − 1 sunt nesingulare; motivul se vede cu determinantul, care vine de aceea primul. Factorii se pot calcula și direct din egalitatea A = LU; algoritmul LU face așa, cu 1 pe diagonala lui U. Dacă zerourile se creează deasupra diagonalei, pornind de la ultima coloană, iese factorizarea A = UL.',
        en: 'When elimination without pivoting runs to the end, its multipliers, with 1 on the diagonal, and the triangular matrix that remains are the factors of A: A = LU. It runs to the end exactly when the leading principal submatrices of order 1 to n − 1 are nonsingular; the reason is seen with the determinant, which therefore comes first. The factors can also be computed directly from the equality A = LU; algorithm LU does so, with 1 on the diagonal of U. If the zeros are created above the diagonal, starting from the last column, the factorization A = UL comes out.',
      },
      notiuni: ['determinant', 'lider', 'factorizare', 'factorizare_compacta', 'factorizare_ul'],
      algoritmi: ['LU'],
    },
    {
      id: 'aceeasi-matrice',
      titlu: { ro: 'Aceeași matrice, mai multe sisteme', en: 'One matrix, several systems' },
      text: {
        ro: 'Matricea se factorizează o singură dată, iar fiecare termen liber nou costă doar două substituții. Inversa este cazul în care termenii liberi sunt coloanele matricei unitate. Ea costă de aproximativ trei ori cât rezolvarea unui sistem, deci se calculează doar când este cerută ea însăși.',
        en: 'The matrix is factorized only once, and each new right-hand side costs only two substitutions. The inverse is the case in which the right-hand sides are the columns of the identity matrix. It costs approximately three times as much as solving one system, so it is computed only when it is asked for itself.',
      },
      notiuni: ['parte_dreapta_multipla', 'calcul_inversa'],
      algoritmi: [],
    },
    {
      id: 'matrice-simetrice',
      titlu: { ro: 'Matrice simetrice: un singur factor', en: 'Symmetric matrices: a single factor' },
      text: {
        ro: 'La o matrice simetrică partea de sub diagonală este oglinda celei de deasupra, iar o factorizare care păstrează simetria calculează un singur factor triunghiular. Simetria se păstrează când fiecare transformare se aplică și pe linii, și pe coloane, adică prin congruențe. Factorizarea Cholesky, A = LLᵀ, există doar pentru matrice pozitiv definite și costă jumătate din cât costă LU. LDLᵀ se poate calcula și pentru matrice simetrice care nu sunt pozitiv definite, dacă submatricele lor lider principale sunt nesingulare.',
        en: 'In a symmetric matrix the part below the diagonal mirrors the part above it, and a factorization that keeps the symmetry computes a single triangular factor. The symmetry is kept when each transformation is applied both to the rows and to the columns, that is, by congruences. The Cholesky factorization, A = LLᵀ, exists only for positive definite matrices and costs half as much as LU. LDLᵀ can also be computed for symmetric matrices that are not positive definite, if their leading principal submatrices are nonsingular.',
      },
      notiuni: ['congruenta', 'cholesky', 'ldlt', 'factorizare_uut'],
      algoritmi: ['CHOL'],
    },
    {
      id: 'factori-cu-structura',
      titlu: { ro: 'Factori pentru matrice cu structură sau puțin schimbate', en: 'Factors for matrices with structure or changed slightly' },
      text: {
        ro: 'Factorul L al unei matrice superior Hessenberg și factorul Cholesky al uneia tridiagonale pozitiv definite sunt bidiagonali, deci un sistem cu unul dintre ei costă cel mult ≈ 3n flopi. Complementul Schur este partea care rămâne de factorizat după un pas de eliminare făcut pe blocuri, de aceea vine înaintea matricelor bordate și a actualizărilor de rang 1. La acestea factorul Cholesky nou se obține din cel cunoscut cu un număr de operații de ordinul n², fără o factorizare nouă, de ordinul n³. Reflectorii și rotațiile, numiți la actualizarea de rang 1, sunt matrice ortogonale explicate în capitolul următor.',
        en: 'The factor L of an upper Hessenberg matrix and the Cholesky factor of a positive definite tridiagonal one are bidiagonal, so a system with one of them costs at most ≈ 3n flops. The Schur complement is the part that remains to be factorized after an elimination step done on blocks, which is why it comes before the bordered matrices and the rank-1 updates. For these the new Cholesky factor is obtained from the known one with a number of operations of order n², without a new factorization, of order n³. Reflectors and rotations, named at the rank-1 update, are orthogonal matrices explained in the next chapter.',
      },
      notiuni: ['bidiagonala', 'complement_schur', 'bordare', 'actualizare_rang1', 'unitate_plus_rang1'],
      algoritmi: [],
    },
    {
      id: 'metode-iterative',
      titlu: { ro: 'Metode iterative', en: 'Iterative methods' },
      text: {
        ro: 'O metodă directă dă soluția abia după ultima operație; una iterativă pornește de la o aproximare și construiește un șir care se apropie de soluție când condițiile ei de convergență sunt îndeplinite. Dominanța diagonală este o astfel de condiție, pentru Jacobi și pentru Gauss-Seidel, și se verifică direct pe elementele lui A, de aceea vine înaintea lor. Numărul de iterații nu este cunoscut dinainte, deci fiecare metodă are nevoie de un criteriu de oprire. Metoda Kaczmarz ia ecuațiile pe rând și mută aproximarea atât cât trebuie ca ecuația luată să fie satisfăcută.',
        en: 'A direct method gives the solution only after the last operation; an iterative one starts from an approximation and builds a sequence that approaches the solution when its convergence conditions hold. Diagonal dominance is such a condition, for Jacobi and for Gauss-Seidel, and is checked directly on the entries of A, which is why it comes before them. The number of iterations is not known in advance, so each method needs a stopping criterion. The Kaczmarz method takes the equations in turn and moves the approximation just enough for the equation taken to be satisfied.',
      },
      notiuni: ['metode_iterative', 'diagonal_dominanta', 'jacobi', 'criteriu_oprire', 'gauss_seidel', 'kaczmarz'],
      algoritmi: ['JACOBI', 'GS', 'KACZMARZ'],
    },
    {
      id: 'viteza-convergentei',
      titlu: { ro: 'Cât de repede scade eroarea', en: 'How fast the error decreases' },
      text: {
        ro: 'La metodele Jacobi și Gauss-Seidel eroarea se înmulțește la fiecare iterație cu aceeași matrice B, iar raza spectrală a lui B, cel mai mare modul al valorilor ei proprii, hotărăște dacă ea tinde la 0 din orice pornire. De aici vine convergența liniară, la care fiecare iterație aduce aproximativ același număr de cifre corecte. Secțiunea vine după metode, pentru că exemplele ei folosesc metoda Jacobi. Metoda puterii, numită la convergența liniară, înmulțește repetat un vector cu matricea, ca direcția lui să se apropie de cea a unui vector propriu.',
        en: 'For the Jacobi and Gauss-Seidel methods the error is multiplied at each iteration by the same matrix B, and the spectral radius of B, the largest absolute value of its eigenvalues, decides whether it tends to 0 from any start. From here comes linear convergence, in which each iteration brings approximately the same number of correct digits. The section comes after the methods, because its examples use the Jacobi method. The power method, named at linear convergence, multiplies a vector repeatedly by the matrix, so that its direction approaches that of an eigenvector.',
      },
      notiuni: ['eroare_iteratie', 'convergenta_liniara'],
      algoritmi: [],
    },
  ],
}

export default capitol

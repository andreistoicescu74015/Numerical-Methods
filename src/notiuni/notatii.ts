import type { GrupNotiuni } from './_tipuri'

const grup: GrupNotiuni = {
  id: 'notatii',
  ordine: 10,
  titlu: { ro: 'Notații', en: 'Notation' },
  notiuni: [
    {
      id: 'vector',
      grup: 'notatii',
      titlu: { ro: 'Vector', en: 'Vector' },
      text: {
        ro: 'Un vector x din Rⁿ este o coloană de n numere; x_i este al i-lea număr. În curs vectorii sunt mereu coloane, iar xᵀ este același vector scris pe un rând.',
        en: 'A vector x in Rⁿ is a column of n numbers; x_i is the i-th one. In the course vectors are always columns, and xᵀ is the same vector written as a row.',
      },
      formula: 'x = \\begin{bmatrix} x_1 \\\\ \\vdots \\\\ x_n \\end{bmatrix}, \\qquad x^T = \\begin{bmatrix} x_1 & \\cdots & x_n \\end{bmatrix}',
    },
    {
      id: 'matrice',
      grup: 'notatii',
      titlu: { ro: 'Matrice și blocuri', en: 'Matrix and blocks' },
      text: {
        ro: 'O matrice A de tip m × n are m linii și n coloane; a_ij stă pe linia i, coloana j. A(i, :) este linia i, A(:, j) coloana j, iar A(i₁:i₂, j₁:j₂) blocul dintre liniile i₁..i₂ și coloanele j₁..j₂.',
        en: 'An m × n matrix A has m rows and n columns; a_ij sits in row i, column j. A(i, :) is row i, A(:, j) is column j, and A(i₁:i₂, j₁:j₂) is the block between rows i₁..i₂ and columns j₁..j₂.',
      },
      formula: 'A = \\begin{bmatrix} a_{11} & \\cdots & a_{1n} \\\\ \\vdots & & \\vdots \\\\ a_{m1} & \\cdots & a_{mn} \\end{bmatrix}',
    },
    {
      id: 'indici',
      grup: 'notatii',
      titlu: { ro: 'Indici și intervale', en: 'Indices and ranges' },
      text: {
        ro: 'Indicii pornesc de la 1. "i = 1 : n" înseamnă că i ia pe rând valorile 1, 2, ..., n; "i = n : -1 : 1" numără în jos. Un interval gol, ca j = 1 : 0, nu produce nicio iterație, iar o sumă pe el este 0. În Python și NumPy indicii pornesc de la 0: "i = 1 : n" devine range(n), deci i ia valorile 0, ..., n − 1, iar a_ij se scrie A[i, j] cu acești indici mutați cu 1 (elementul a_11 este A[0, 0]).',
        en: 'Indices start at 1. "i = 1 : n" means i takes the values 1, 2, ..., n in turn; "i = n : -1 : 1" counts down. An empty range such as j = 1 : 0 gives no iteration, and a sum over it is 0. In Python and NumPy indices start at 0: "i = 1 : n" becomes range(n), so i takes the values 0, ..., n − 1, and a_ij is written A[i, j] with these indices shifted by 1 (the entry a_11 is A[0, 0]).',
      },
    },
    {
      id: 'transpusa',
      grup: 'notatii',
      titlu: { ro: 'Transpusa și simetria', en: 'Transpose and symmetry' },
      text: {
        ro: 'Aᵀ schimbă liniile cu coloanele: elementul (i, j) al lui Aᵀ este a_ji. Regula de transpunere a unui produs inversează ordinea. O matrice este simetrică dacă A = Aᵀ.',
        en: 'Aᵀ swaps rows and columns: entry (i, j) of Aᵀ is a_ji. Transposing a product reverses the order. A matrix is symmetric when A = Aᵀ.',
      },
      formula: '(AB)^T = B^T A^T',
    },
    {
      id: 'triunghiulara',
      grup: 'notatii',
      titlu: { ro: 'Matrice triunghiulară', en: 'Triangular matrix' },
      text: {
        ro: 'L este inferior triunghiulară dacă are zerouri deasupra diagonalei (l_ij = 0 pentru i < j); U este superior triunghiulară dacă are zerouri sub diagonală. O matrice triunghiulară este nesingulară exact când niciun element de pe diagonală nu este 0, iar determinantul ei este produsul diagonalei.',
        en: 'L is lower triangular when it has zeros above the diagonal (l_ij = 0 for i < j); U is upper triangular when it has zeros below. A triangular matrix is nonsingular exactly when no diagonal entry is 0, and its determinant is the product of the diagonal.',
      },
      formula: 'L = \\begin{bmatrix} l_{11} & 0 & 0 \\\\ l_{21} & l_{22} & 0 \\\\ l_{31} & l_{32} & l_{33} \\end{bmatrix}, \\qquad U = \\begin{bmatrix} u_{11} & u_{12} & u_{13} \\\\ 0 & u_{22} & u_{23} \\\\ 0 & 0 & u_{33} \\end{bmatrix}',
    },
    {
      id: 'lider',
      grup: 'notatii',
      titlu: { ro: 'Submatrice lider principală', en: 'Leading principal submatrix' },
      text: {
        ro: 'A[k] este colțul din stânga sus al lui A: primele k linii și primele k coloane. Eliminarea gaussiană fără pivotare și factorizarea LU merg până la capăt exact când A[1], ..., A[n-1] sunt nesingulare: dacă A[k] este singulară, pivotul de la pasul k iese 0.',
        en: 'A[k] is the top left corner of A: the first k rows and the first k columns. Gaussian elimination without pivoting and the LU factorization run to the end exactly when A[1], ..., A[n-1] are nonsingular: if A[k] is singular, the pivot of step k comes out 0.',
      },
      formula: 'A^{[k]} = A(1\\!:\\!k,\\, 1\\!:\\!k)',
      exemplu: {
        ro: 'Exemplul din curs: pentru A = [1 2 1; 2 1 2; 1 1 2], A[1] = [1] și A[2] = [1 2; 2 1] au determinanții 1 și −3, deci eliminarea merge până la capăt.',
        en: 'The course example: for A = [1 2 1; 2 1 2; 1 1 2], A[1] = [1] and A[2] = [1 2; 2 1] have determinants 1 and −3, so elimination runs to the end.',
      },
    },
    {
      id: 'banda',
      grup: 'notatii',
      titlu: { ro: 'Matrice bandă, tridiagonală, Hessenberg', en: 'Banded, tridiagonal and Hessenberg matrices' },
      text: {
        ro: 'O matrice bandă are elementele nenule doar lângă diagonală: cel mult r diagonale sub ea și q deasupra, adică a_ij = 0 când i − j > r sau j − i > q. Tridiagonala are r = q = 1; superior Hessenberg are r = 1 și q = n − 1, deci zerouri doar sub prima subdiagonală. Cartea cursului arată că eliminarea gaussiană fără pivotare păstrează banda (U are q diagonale deasupra, multiplicatorii stau pe r poziții sub diagonală), deci buclele se pot opri la marginea benzii; cartea spune că atunci costul este mult sub 2n³/3, iar numărând buclele algoritmului Gb ies ≈ n(2rq + r) flopi. Cu pivotare parțială, banda de deasupra se poate lărgi până la q + r.',
        en: 'A banded matrix has its nonzero entries only near the diagonal: at most r diagonals below it and q above, that is a_ij = 0 when i − j > r or j − i > q. A tridiagonal matrix has r = q = 1; an upper Hessenberg one has r = 1 and q = n − 1, so zeros only below the first subdiagonal. The book of the course shows that Gaussian elimination without pivoting keeps the band (U has q diagonals above, the multipliers sit in r positions below the diagonal), so the loops can stop at the edge of the band; the book says the cost is then far below 2n³/3, and counting the loops of algorithm Gb gives ≈ n(2rq + r) flops. With partial pivoting, the band above can widen up to q + r.',
      },
      formula: 'a_{ij} = 0 \\;\\text{pentru}\\; i - j > r \\;\\text{sau}\\; j - i > q, \\qquad T = \\begin{bmatrix} \\times & \\times & 0 & 0 \\\\ \\times & \\times & \\times & 0 \\\\ 0 & \\times & \\times & \\times \\\\ 0 & 0 & \\times & \\times \\end{bmatrix}',
    },
    {
      id: 'identitate',
      grup: 'notatii',
      titlu: { ro: 'Matricea unitate și inversa', en: 'Identity and inverse' },
      text: {
        ro: 'I_n are 1 pe diagonală și 0 în rest; I A = A I = A. Inversa A⁻¹ există doar pentru matrice pătrate nesingulare și satisface A A⁻¹ = I. Cursul nu rezolvă sisteme calculând inversa: inversarea costă de aproximativ trei ori mai mult decât rezolvarea unui sistem de aceeași dimensiune, deci se înlocuiește, unde se poate, cu rezolvarea de sisteme.',
        en: 'I_n has 1 on the diagonal and 0 elsewhere; I A = A I = A. The inverse A⁻¹ exists only for square nonsingular matrices and satisfies A A⁻¹ = I. The course does not solve systems by computing the inverse: inversion costs about three times as much as solving a system of the same size, so it is replaced, wherever possible, by solving systems.',
      },
    },
    {
      id: 'pozitiv_definita',
      grup: 'notatii',
      titlu: { ro: 'Matrice pozitiv definită', en: 'Positive definite matrix' },
      text: {
        ro: 'O matrice simetrică A este pozitiv definită dacă xᵀAx > 0 pentru orice x ≠ 0. Echivalent, toate valorile proprii sunt strict pozitive. Exemplu tipic: AᵀA pentru o matrice A cu coloane liniar independente. Factorizarea Cholesky există doar pentru astfel de matrice și o și detectează: dacă α ≤ 0 la un pas, matricea nu e pozitiv definită.',
        en: 'A symmetric matrix A is positive definite when xᵀAx > 0 for every x ≠ 0. Equivalently, all its eigenvalues are strictly positive. A typical example is AᵀA for a matrix A with linearly independent columns. The Cholesky factorization exists only for such matrices and also detects them: if α ≤ 0 at some step, the matrix is not positive definite.',
      },
      formula: 'x^T A x > 0 \\quad \\forall x \\neq 0',
    },
    {
      id: 'ortogonala',
      grup: 'notatii',
      titlu: { ro: 'Matrice ortogonală', en: 'Orthogonal matrix' },
      text: {
        ro: 'Q este ortogonală dacă QᵀQ = I: coloanele ei au norma 1 și sunt perpendiculare două câte două, iar inversa este chiar transpusa. Înmulțirea cu Q nu schimbă lungimile, ‖Qx‖ = ‖x‖. Cartea cursului arată separat că triangularizarea ortogonală (Algoritmul QR) este numeric stabilă.',
        en: 'Q is orthogonal when QᵀQ = I: its columns have norm 1 and are pairwise perpendicular, and the inverse is the transpose itself. Multiplying by Q keeps lengths, ‖Qx‖ = ‖x‖. The book of the course shows separately that orthogonal triangularization (Algorithm QR) is numerically stable.',
      },
      formula: 'Q^T Q = I, \\qquad \\|Qx\\| = \\|x\\|',
    },
  ],
}

export default grup

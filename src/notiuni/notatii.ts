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
      sursa: {
        ro: 'Curs I, "Notatii", p. 11; Curs II, "Spatiul vectorial Rⁿ", p. 57; Suport seminar, Seminar 1, secțiunea 1.1.1, p. 1-2',
        en: 'Course I, "Notatii", p. 11; Course II, "Spatiul vectorial Rⁿ", p. 57; Seminar notes, Seminar 1, section 1.1.1, p. 1-2',
      },
      cere: [],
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
      sursa: {
        ro: 'Curs I, "Notatii", p. 12; Curs II, "Matrice in R^(m×n)", p. 60; Suport seminar, Seminar 1, secțiunea 1.1.1, p. 2',
        en: 'Course I, "Notatii", p. 12; Course II, "Matrice in R^(m×n)", p. 60; Seminar notes, Seminar 1, section 1.1.1, p. 2',
      },
      cere: ['vector'],
    },
    {
      id: 'indici',
      grup: 'notatii',
      titlu: { ro: 'Indici și intervale', en: 'Indices and ranges' },
      text: {
        ro: 'Indicii pornesc de la 1. "i = 1 : n" înseamnă că i ia pe rând valorile 1, 2, ..., n; "i = n : -1 : 1" numără în jos. Un interval gol, ca j = 1 : 0, nu produce nicio iterație, iar o sumă pe el este 0. În Python și NumPy indicii pornesc de la 0: "i = 1 : n" devine range(n), deci i ia valorile 0, ..., n − 1, iar a_ij se scrie A[i, j] cu acești indici mutați cu 1 (elementul a_11 este A[0, 0]).',
        en: 'Indices start at 1. "i = 1 : n" means i takes the values 1, 2, ..., n in turn; "i = n : -1 : 1" counts down. An empty range such as j = 1 : 0 gives no iteration, and a sum over it is 0. In Python and NumPy indices start at 0: "i = 1 : n" becomes range(n), so i takes the values 0, ..., n − 1, and a_ij is written A[i, j] with these indices shifted by 1 (the entry a_11 is A[0, 0]).',
      },
      sursa: {
        ro: 'Suport seminar, Seminar 1, secțiunea 1.1.1, p. 2; Curs II, "Rezolvarea sistemelor triunghiulare", p. 84-85. Partea despre Python și NumPy ține de aplicație, nu de curs',
        en: 'Seminar notes, Seminar 1, section 1.1.1, p. 2; Course II, "Rezolvarea sistemelor triunghiulare", p. 84-85. The part about Python and NumPy belongs to the app, not to the course',
      },
      cere: ['vector', 'matrice'],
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
      sursa: {
        ro: 'Curs II, "Matrice in R^(m×n)", p. 60 și 63; Curs I, "Notatii", p. 13',
        en: 'Course II, "Matrice in R^(m×n)", p. 60 and 63; Course I, "Notatii", p. 13',
      },
      cere: ['matrice', 'vector'],
    },
    {
      id: 'identitate',
      grup: 'notatii',
      titlu: { ro: 'Matricea unitate și inversa', en: 'Identity and inverse' },
      text: {
        ro: 'I_n are 1 pe diagonală și 0 în rest; I A = A I = A. Inversa unei matrice pătrate A este matricea A⁻¹ pentru care A A⁻¹ = A⁻¹ A = I. Nu orice matrice pătrată are inversă; cele care au una se numesc nesingulare. Sistemele nu se rezolvă calculând inversa: inversarea costă de aproximativ trei ori mai mult decât rezolvarea unui sistem de aceeași dimensiune, deci se înlocuiește, unde se poate, cu rezolvarea de sisteme.',
        en: 'I_n has 1 on the diagonal and 0 elsewhere; I A = A I = A. The inverse of a square matrix A is the matrix A⁻¹ for which A A⁻¹ = A⁻¹ A = I. Not every square matrix has an inverse; those that do are called nonsingular. Systems are not solved by computing the inverse: inversion costs about three times as much as solving a system of the same size, so it is replaced, wherever possible, by solving systems.',
      },
      sursa: {
        ro: 'Curs III, "Sisteme liniare de ecuatii", p. 94, și "Calculul inversei unei matrice", p. 148; Suport seminar, Seminar 2, secțiunea 2.1, p. 27-28',
        en: 'Course III, "Sisteme liniare de ecuatii", p. 94, and "Calculul inversei unei matrice", p. 148; Seminar notes, Seminar 2, section 2.1, p. 27-28',
      },
      cere: ['matrice', 'matmul'],
    },
    {
      id: 'nesingulara',
      grup: 'notatii',
      titlu: { ro: 'Matrice nesingulară (inversabilă)', en: 'Nonsingular (invertible) matrix' },
      text: {
        ro: 'O matrice pătrată A este nesingulară, sau inversabilă, dacă are inversă: există o matrice A⁻¹ cu A A⁻¹ = A⁻¹ A = I. Inversa este atunci unică. O matrice pătrată care nu are inversă se numește singulară. Următoarele afirmații despre o matrice pătrată A sunt echivalente, deci ajunge să fie verificată una dintre ele: A este nesingulară; ecuația Ax = b are exact o soluție pentru orice b, și anume x = A⁻¹b; singurul vector x cu Ax = 0 este x = 0; coloanele lui A sunt liniar independente; liniile lui A sunt liniar independente; determinantul lui A, descris în noțiunea "Determinantul", este nenul. Formula x = A⁻¹b spune care este soluția, nu cum se calculează: sistemele se rezolvă fără a calcula inversa.',
        en: 'A square matrix A is nonsingular, or invertible, when it has an inverse: there is a matrix A⁻¹ with A A⁻¹ = A⁻¹ A = I. The inverse is then unique. A square matrix that has no inverse is called singular. The following statements about a square matrix A are equivalent, so it is enough to check one of them: A is nonsingular; the equation Ax = b has exactly one solution for every b, namely x = A⁻¹b; the only vector x with Ax = 0 is x = 0; the columns of A are linearly independent; the rows of A are linearly independent; the determinant of A, described in the notion "The determinant", is nonzero. The formula x = A⁻¹b says what the solution is, not how it is computed: systems are solved without computing the inverse.',
      },
      formula: 'A A^{-1} = A^{-1} A = I_n, \\qquad Ax = b \\iff x = A^{-1} b',
      exemplu: {
        ro: 'A = [2 1; 1 1] este nesingulară, cu A⁻¹ = [1 −1; −1 2]. B = [1 2; 2 4] este singulară: coloana a doua este dublul primei, iar B · (2, −1) = (0, 0). De aceea Bx = (1, 0) nu are nicio soluție, iar Bx = (1, 2) are o infinitate, de exemplu (1, 0) și (3, −1).',
        en: 'A = [2 1; 1 1] is nonsingular, with A⁻¹ = [1 −1; −1 2]. B = [1 2; 2 4] is singular: the second column is twice the first, and B · (2, −1) = (0, 0). This is why Bx = (1, 0) has no solution, and Bx = (1, 2) has infinitely many, for example (1, 0) and (3, −1).',
      },
      sursa: {
        ro: 'Curs II, "Sisteme liniare de ecuatii", p. 81; Cartea cursului, secțiunea 1.4, p. 34, și secțiunea 1.9, Corolarul 1.1, p. 52, și p. 53; Suport seminar, Seminar 2, secțiunea 2.1, p. 27',
        en: 'Course II, "Sisteme liniare de ecuatii", p. 81; Course book, section 1.4, p. 34, and section 1.9, Corollary 1.1, p. 52, and p. 53; Seminar notes, Seminar 2, section 2.1, p. 27',
      },
      cere: ['identitate', 'matvec', 'independenta_liniara'],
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
      sursa: {
        ro: 'Curs I, "Notatii", p. 13; Curs II, "Matrice in R^(m×n)", p. 63, și "Rezolvarea sistemelor triunghiulare", p. 83-85; Curs III, "Calculul determinantului", p. 151; Suport seminar, Seminar 1, secțiunea 1.1.2, p. 3',
        en: 'Course I, "Notatii", p. 13; Course II, "Matrice in R^(m×n)", p. 63, and "Rezolvarea sistemelor triunghiulare", p. 83-85; Course III, "Calculul determinantului", p. 151; Seminar notes, Seminar 1, section 1.1.2, p. 3',
      },
      cere: ['matrice', 'nesingulara'],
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
      sursa: {
        ro: 'Curs III, "Triangularizare prin eliminare gaussiana", p. 104-106 și 111, și "Strategii de pivotare", p. 115; Suport seminar, Seminar 1, secțiunea 1.1.1, p. 2',
        en: 'Course III, "Triangularizare prin eliminare gaussiana", p. 104-106 and 111, and "Strategii de pivotare", p. 115; Seminar notes, Seminar 1, section 1.1.1, p. 2',
      },
      cere: ['matrice', 'eliminare', 'pivot', 'nesingulara'],
    },
    {
      id: 'banda',
      grup: 'notatii',
      titlu: { ro: 'Matrice bandă, tridiagonală, Hessenberg', en: 'Banded, tridiagonal and Hessenberg matrices' },
      text: {
        ro: 'O matrice bandă are elementele nenule doar lângă diagonală: cel mult r diagonale sub ea și q deasupra, adică a_ij = 0 când i − j > r sau j − i > q. Tridiagonala are r = q = 1; superior Hessenberg are r = 1 și q = n − 1, deci zerouri doar sub prima subdiagonală. Cartea cursului arată că eliminarea gaussiană fără pivotare păstrează banda (U are q diagonale deasupra, multiplicatorii stau pe r poziții sub diagonală), deci buclele se pot opri la marginea benzii; cartea spune că atunci costul este mult sub 2n³/3, iar numărând buclele algoritmului Gb ies ≈ n(2rq + r) flopi. Cu pivotare parțială, banda de deasupra se poate lărgi până la q + r.',
        en: 'A banded matrix has its nonzero entries only near the diagonal: at most r diagonals below it and q above, that is a_ij = 0 when i − j > r or j − i > q. A tridiagonal matrix has r = q = 1; an upper Hessenberg one has r = 1 and q = n − 1, so zeros only below the first subdiagonal. The course book shows that Gaussian elimination without pivoting keeps the band (U has q diagonals above, the multipliers sit in r positions below the diagonal), so the loops can stop at the edge of the band; the book says the cost is then far below 2n³/3, and counting the loops of algorithm Gb gives ≈ n(2rq + r) flops. With partial pivoting, the band above can widen up to q + r.',
      },
      formula: 'a_{ij} = 0 \\;\\; (i - j > r), \\qquad a_{ij} = 0 \\;\\; (j - i > q), \\qquad T = \\begin{bmatrix} \\times & \\times & 0 & 0 \\\\ \\times & \\times & \\times & 0 \\\\ 0 & \\times & \\times & \\times \\\\ 0 & 0 & \\times & \\times \\end{bmatrix}',
      sursa: {
        ro: 'Cartea cursului, secțiunea 1.6, p. 40 (definiția), și secțiunea 2.9, Teoremele 2.9 și 2.10, p. 106-107; Curs I, "Notatii", p. 14-15; Suport seminar, Seminar 1, secțiunea 1.1.2, p. 3',
        en: 'Course book, section 1.6, p. 40 (the definition), and section 2.9, Theorems 2.9 and 2.10, p. 106-107; Course I, "Notatii", p. 14-15; Seminar notes, Seminar 1, section 1.1.2, p. 3',
      },
      cere: ['matrice', 'triunghiulara', 'eliminare', 'pivot', 'flop'],
    },
    {
      id: 'baza_standard',
      grup: 'notatii',
      titlu: { ro: 'Baza standard și vectorul e_k', en: 'The standard basis and the vector e_k' },
      text: {
        ro: 'Vectorul e_k din Rⁿ are 1 pe poziția k și 0 în rest; este coloana k a matricei unitate I_n. Vectorii e_1, ..., e_n formează baza standard a lui Rⁿ: orice vector x se scrie x = x_1 e_1 + ... + x_n e_n. Înmulțirea cu e_k scoate o coloană sau o linie dintr-o matrice: A e_k este coloana k a lui A, iar e_kᵀA este linia k.',
        en: 'The vector e_k in Rⁿ has 1 in position k and 0 elsewhere; it is column k of the identity matrix I_n. The vectors e_1, ..., e_n form the standard basis of Rⁿ: every vector x is written x = x_1 e_1 + ... + x_n e_n. Multiplying by e_k takes a column or a row out of a matrix: A e_k is column k of A, and e_kᵀA is row k.',
      },
      formula: 'e_k = \\begin{bmatrix} 0 & \\cdots & 1 & \\cdots & 0 \\end{bmatrix}^T, \\qquad A e_k = A(:, k), \\qquad e_k^T A = A(k, :)',
      exemplu: {
        ro: 'Pentru A = [1 2; 3 4] și e_2 = (0, 1): A e_2 = (2, 4), coloana 2, iar e_2ᵀA = [3 4], linia 2.',
        en: 'For A = [1 2; 3 4] and e_2 = (0, 1): A e_2 = (2, 4), column 2, and e_2ᵀA = [3 4], row 2.',
      },
      sursa: {
        ro: 'Curs I, "Notatii", p. 11; Curs II, "Spatiul vectorial Rⁿ", p. 58, și "Inversarea matricelor triunghiulare", p. 86',
        en: 'Course I, "Notatii", p. 11; Course II, "Spatiul vectorial Rⁿ", p. 58, and "Inversarea matricelor triunghiulare", p. 86',
      },
      cere: ['vector', 'matrice', 'identitate'],
    },
    {
      id: 'pozitiv_definita',
      grup: 'notatii',
      titlu: { ro: 'Matrice pozitiv definită', en: 'Positive definite matrix' },
      text: {
        ro: 'O matrice simetrică A este pozitiv definită dacă xᵀAx > 0 pentru orice x ≠ 0. Echivalent, toate valorile proprii sunt strict pozitive. Exemplu tipic: AᵀA pentru o matrice A cu coloane liniar independente. Factorizarea Cholesky, A = LLᵀ cu L inferior triunghiulară cu diagonala pozitivă, există doar pentru astfel de matrice și le și recunoaște: la fiecare pas ea extrage radicalul unui număr α, din care iese un element diagonal al lui L; dacă α ≤ 0 la un pas, matricea nu este pozitiv definită.',
        en: 'A symmetric matrix A is positive definite when xᵀAx > 0 for every x ≠ 0. Equivalently, all its eigenvalues are strictly positive. A typical example is AᵀA for a matrix A with linearly independent columns. The Cholesky factorization, A = LLᵀ with L lower triangular with a positive diagonal, exists only for such matrices and also detects them: at every step it takes the square root of a number α, which gives a diagonal entry of L; if α ≤ 0 at some step, the matrix is not positive definite.',
      },
      formula: 'x^T A x > 0 \\quad \\forall x \\neq 0',
      sursa: {
        ro: 'Curs I, "Notatii", p. 13; Suport seminar, Seminar 1, secțiunea 1.1.2, p. 3; Cartea cursului, secțiunea 1.8, p. 47; Curs III, "Sisteme simetrice pozitiv definite", p. 157, și "Algoritm factorizare Cholesky", p. 160; Curs IV, "Legatura intre factorizarea QR si Cholesky", p. 217',
        en: 'Course I, "Notatii", p. 13; Seminar notes, Seminar 1, section 1.1.2, p. 3; Course book, section 1.8, p. 47; Course III, "Sisteme simetrice pozitiv definite", p. 157, and "Algoritm factorizare Cholesky", p. 160; Course IV, "Legatura intre factorizarea QR si Cholesky", p. 217',
      },
      cere: ['transpusa', 'valoare_proprie', 'independenta_liniara', 'triunghiulara'],
    },
    {
      id: 'ortogonala',
      grup: 'notatii',
      titlu: { ro: 'Matrice ortogonală', en: 'Orthogonal matrix' },
      text: {
        ro: 'Q este ortogonală dacă QᵀQ = I: coloanele ei au norma 1 și sunt perpendiculare două câte două, iar inversa este chiar transpusa. Înmulțirea cu Q nu schimbă lungimile, ‖Qx‖ = ‖x‖, și nici normele unei matrice: ‖QAZ‖ = ‖A‖ în norma spectrală și în norma Frobenius, pentru Q și Z ortogonale. Produsul a două matrice ortogonale este tot o matrice ortogonală; de aceea un șir de reflectori sau de rotații dă o matrice ortogonală. Cartea cursului arată separat că triangularizarea ortogonală (Algoritmul QR) este numeric stabilă.',
        en: 'Q is orthogonal when QᵀQ = I: its columns have norm 1 and are pairwise perpendicular, and the inverse is the transpose itself. Multiplying by Q keeps lengths, ‖Qx‖ = ‖x‖, and also the norms of a matrix: ‖QAZ‖ = ‖A‖ in the spectral norm and in the Frobenius norm, for orthogonal Q and Z. The product of two orthogonal matrices is again an orthogonal matrix; this is why a sequence of reflectors or rotations gives an orthogonal matrix. The course book shows separately that orthogonal triangularization (Algorithm QR) is numerically stable.',
      },
      formula: 'Q^T Q = I, \\qquad \\|Qx\\| = \\|x\\|, \\qquad \\|QAZ\\|_2 = \\|A\\|_2, \\quad \\|QAZ\\|_F = \\|A\\|_F',
      sursa: {
        ro: 'Curs I, "Notatii", p. 13; Curs II, "Matrice in R^(m×n)", p. 63-64; Curs IV, "Transformari ortogonale", p. 192; Cartea cursului, secțiunea 3.8, p. 185',
        en: 'Course I, "Notatii", p. 13; Course II, "Matrice in R^(m×n)", p. 63-64; Course IV, "Transformari ortogonale", p. 192; Course book, section 3.8, p. 185',
      },
      cere: ['matrice', 'transpusa', 'produs_scalar', 'norma', 'identitate', 'norma_matriceala'],
    },
  ],
}

export default grup

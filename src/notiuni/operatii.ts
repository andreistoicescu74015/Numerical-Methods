import type { GrupNotiuni } from './_tipuri'

const grup: GrupNotiuni = {
  id: 'operatii',
  ordine: 20,
  titlu: { ro: 'Operații de bază', en: 'Basic operations' },
  notiuni: [
    {
      id: 'produs_scalar',
      grup: 'operatii',
      titlu: { ro: 'Produs scalar și ortogonalitate', en: 'Dot product and orthogonality' },
      text: {
        ro: 'xᵀy adună produsele componentelor pereche: n înmulțiri și n - 1 adunări, adică 2n - 1 flopi (cartea cursului numără 2n, pentru că pornește suma de la 0). Doi vectori sunt ortogonali (perpendiculari) când xᵀy = 0. Cosinusul unghiului dintre ei este xᵀy împărțit la produsul normelor.',
        en: 'xᵀy adds the products of paired components: n multiplications and n - 1 additions, that is 2n - 1 flops (the book of the course counts 2n, because it starts the sum from 0). Two vectors are orthogonal (perpendicular) when xᵀy = 0. The cosine of the angle between them is xᵀy divided by the product of the norms.',
      },
      formula: 'x^T y = \\sum_{i=1}^{n} x_i y_i',
      exemplu: { ro: 'Pentru x = (1, 2, 3) și y = (4, 5, 6): 1·4 + 2·5 + 3·6 = 32.', en: 'For x = (1, 2, 3) and y = (4, 5, 6): 1·4 + 2·5 + 3·6 = 32.' },
    },
    {
      id: 'norma',
      grup: 'operatii',
      titlu: { ro: 'Normă', en: 'Norm' },
      text: {
        ro: 'Norma 2 (euclidiană) este lungimea vectorului, radicalul din suma pătratelor; un vector cu norma 1 se numește unitar, iar x / ‖x‖ îl normează. Cursul folosește și norma 1 (suma modulelor) și norma ∞ (cel mai mare modul). Pentru matrice, norma Frobenius ‖A‖_F este radicalul din suma pătratelor tuturor elementelor, iar ‖A‖ fără indice este în curs norma spectrală. În pseudocodul de aici ‖x‖ este norma 2 a unui vector și ‖A‖_F norma Frobenius; norma spectrală nu se calculează, deci ‖A‖ pe o matrice dă eroare.',
        en: 'The 2-norm (Euclidean) is the length of the vector, the square root of the sum of squares; a vector with norm 1 is a unit vector, and x / ‖x‖ normalizes it. The course also uses the 1-norm (sum of absolute values) and the ∞-norm (largest absolute value). For matrices, the Frobenius norm ‖A‖_F is the square root of the sum of squares of all entries, and ‖A‖ with no index is the spectral norm in the course. In the pseudocode here ‖x‖ is the 2-norm of a vector and ‖A‖_F the Frobenius norm; the spectral norm is not computed, so ‖A‖ on a matrix is an error.',
      },
      formula: '\\|x\\|_2 = \\sqrt{x^T x} = \\sqrt{x_1^2 + \\cdots + x_n^2}',
    },
    {
      id: 'matvec',
      grup: 'operatii',
      titlu: { ro: 'Produsul matrice-vector', en: 'Matrix-vector product' },
      text: {
        ro: 'y = Ax are m componente: y_i este produsul scalar dintre linia i a lui A și x. Privit pe coloane, y este suma coloanelor lui A înmulțite cu x_j. Costă 2mn flopi; dacă A are multe zerouri (triunghiulară, tridiagonală) buclele se scurtează.',
        en: 'y = Ax has m components: y_i is the dot product of row i of A with x. Seen by columns, y is the sum of the columns of A scaled by x_j. It costs 2mn flops; when A has many zeros (triangular, tridiagonal) the loops get shorter.',
      },
      formula: 'y_i = \\sum_{j=1}^{n} a_{ij} x_j, \\qquad y = \\sum_{j=1}^{n} x_j\\, A(:, j)',
    },
    {
      id: 'matmul',
      grup: 'operatii',
      titlu: { ro: 'Produsul matrice-matrice', en: 'Matrix-matrix product' },
      text: {
        ro: 'C = AB există doar dacă numărul de coloane ale lui A este egal cu numărul de linii ale lui B; c_ij este produsul scalar dintre linia i a lui A și coloana j a lui B. Costă 2mnl flopi, deci 2n³ pentru matrice pătrate. În general AB ≠ BA.',
        en: 'C = AB exists only when the number of columns of A equals the number of rows of B; c_ij is the dot product of row i of A with column j of B. It costs 2mnl flops, so 2n³ for square matrices. In general AB ≠ BA.',
      },
      formula: 'c_{ij} = \\sum_{k=1}^{l} a_{ik} b_{kj} = A(i, :)\\, B(:, j)',
    },
  ],
}

export default grup

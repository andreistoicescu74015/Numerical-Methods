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
        ro: 'xᵀy adună produsele componentelor pereche: n înmulțiri și n - 1 adunări, adică 2n - 1 flopi. O buclă care pornește suma de la 0 face o adunare în plus, deci 2n flopi. Doi vectori sunt ortogonali (perpendiculari) când xᵀy = 0. Cosinusul unghiului dintre ei este xᵀy împărțit la produsul normelor.',
        en: 'xᵀy adds the products of paired components: n multiplications and n - 1 additions, that is 2n - 1 flops. A loop that starts the sum from 0 does one more addition, so 2n flops. Two vectors are orthogonal (perpendicular) when xᵀy = 0. The cosine of the angle between them is xᵀy divided by the product of the norms.',
      },
      formula: 'x^T y = \\sum_{i=1}^{n} x_i y_i',
      exemplu: { ro: 'Pentru x = (1, 2, 3) și y = (4, 5, 6): 1·4 + 2·5 + 3·6 = 32.', en: 'For x = (1, 2, 3) and y = (4, 5, 6): 1·4 + 2·5 + 3·6 = 32.' },
      sursa: [
        { doc: 'slide', curs: 'I', titlu: 'Notatii' },
        { doc: 'slide', curs: 'II', titlu: 'Spatiul vectorial Rⁿ' },
        { doc: 'seminar', nr: 1, loc: 'secțiunea 1.3.1' },
        { doc: 'carte', loc: 'Algoritmul 1.2', pentru: { ro: 'Costul buclei', en: 'The cost of the loop' } },
      ],
      cere: ['vector', 'transpusa', 'flop'],
    },
    {
      id: 'norma',
      grup: 'operatii',
      titlu: { ro: 'Normă', en: 'Norm' },
      text: {
        ro: 'Norma 2 (euclidiană) este lungimea vectorului, radicalul din suma pătratelor; un vector cu norma 1 se numește unitar, iar x / ‖x‖ îl normează. Se folosesc și norma 1 (suma modulelor) și norma ∞ (cel mai mare modul). Pentru matrice, norma Frobenius ‖A‖_F este radicalul din suma pătratelor tuturor elementelor, iar ‖A‖ fără indice este de obicei norma spectrală, cel mai mare factor cu care A lungește un vector. În pseudocodul de aici ‖x‖ este norma 2 a unui vector și ‖A‖_F norma Frobenius; norma spectrală nu se calculează, deci ‖A‖ pe o matrice dă eroare.',
        en: 'The 2-norm (Euclidean) is the length of the vector, the square root of the sum of squares; a vector with norm 1 is a unit vector, and x / ‖x‖ normalizes it. The 1-norm (sum of absolute values) and the ∞-norm (largest absolute value) are used too. For matrices, the Frobenius norm ‖A‖_F is the square root of the sum of squares of all entries, and ‖A‖ with no index is usually the spectral norm, the largest factor by which A stretches a vector. In the pseudocode here ‖x‖ is the 2-norm of a vector and ‖A‖_F the Frobenius norm; the spectral norm is not computed, so ‖A‖ on a matrix is an error.',
      },
      formula: '\\|x\\|_2 = \\sqrt{x^T x} = \\sqrt{x_1^2 + \\cdots + x_n^2}',
      sursa: [
        { doc: 'slide', curs: 'I', titlu: 'Notatii' },
        { doc: 'slide', curs: 'II', titlu: 'Spatiul vectorial Rⁿ' },
        { doc: 'slide', curs: 'II', titlu: 'Matrice in R^(m×n)' },
      ],
      cere: ['vector', 'produs_scalar'],
    },
    {
      id: 'norma_p',
      grup: 'operatii',
      titlu: { ro: 'Normele p ale unui vector', en: 'The p-norms of a vector' },
      text: {
        ro: 'O normă este o funcție care măsoară mărimea unui vector și are proprietățile: ‖x‖ ≥ 0, cu ‖x‖ = 0 doar pentru x = 0, ‖αx‖ = |α| ‖x‖ și ‖x + y‖ ≤ ‖x‖ + ‖y‖ (inegalitatea triunghiului). Norma p, pentru p ≥ 1, este (|x_1|ᵖ + ... + |x_n|ᵖ)^(1/p): p = 1 dă suma modulelor, p = 2 norma euclidiană, iar p = ∞ cel mai mare modul. Oricare două dintre ele sunt echivalente, adică diferă cel mult printr-un factor care depinde doar de n; un șir de vectori care tinde la 0 într-o normă tinde deci la 0 în toate. Numărul de componente nenule, notat ‖x‖₀, nu este o normă; se folosește când se caută vectori rari.',
        en: 'A norm is a function that measures the size of a vector and has the properties: ‖x‖ ≥ 0, with ‖x‖ = 0 only for x = 0, ‖αx‖ = |α| ‖x‖ and ‖x + y‖ ≤ ‖x‖ + ‖y‖ (the triangle inequality). The p-norm, for p ≥ 1, is (|x_1|ᵖ + ... + |x_n|ᵖ)^(1/p): p = 1 gives the sum of absolute values, p = 2 the Euclidean norm, and p = ∞ the largest absolute value. Any two of them are equivalent, that is they differ at most by a factor that depends only on n; a sequence of vectors that tends to 0 in one norm therefore tends to 0 in all. The number of nonzero components, written ‖x‖₀, is not a norm; it is used when sparse vectors are sought.',
      },
      formula: '\\|x\\|_p = \\Bigl(\\sum_{i=1}^{n} |x_i|^p\\Bigr)^{1/p}, \\qquad \\|x\\|_\\infty = \\max_i |x_i|, \\qquad \\|x\\|_2 \\le \\|x\\|_1 \\le \\sqrt{n}\\, \\|x\\|_2, \\qquad \\|x\\|_\\infty \\le \\|x\\|_1 \\le n\\, \\|x\\|_\\infty',
      exemplu: {
        ro: 'Pentru x = (3, −4): ‖x‖₁ = 7, ‖x‖₂ = 5, ‖x‖_∞ = 4 și ‖x‖₀ = 2. Se verifică 5 ≤ 7 ≤ √2 · 5 ≈ 7.07 și 4 ≤ 7 ≤ 2 · 4.',
        en: 'For x = (3, −4): ‖x‖₁ = 7, ‖x‖₂ = 5, ‖x‖_∞ = 4 and ‖x‖₀ = 2. One checks 5 ≤ 7 ≤ √2 · 5 ≈ 7.07 and 4 ≤ 7 ≤ 2 · 4.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'I', titlu: 'Notatii' },
          scrie: {
            ro: '"Pentru p = 0 seminorma ‖x‖₀ = nr. de elemente nenule din x".',
            en: '"Pentru p = 0 seminorma ‖x‖₀ = nr. de elemente nenule din x" (for p = 0 the seminorm ‖x‖₀ = the number of nonzero entries of x).',
          },
          corect: {
            ro: '‖x‖₀ nu este nici măcar o seminormă, pentru că ‖αx‖₀ = ‖x‖₀ pentru orice α ≠ 0, în loc de |α| ‖x‖₀.',
            en: '‖x‖₀ is not even a seminorm, because ‖αx‖₀ = ‖x‖₀ for every α ≠ 0, instead of |α| ‖x‖₀.',
          },
        },
        {
          loc: { doc: 'slide', curs: 'II', titlu: 'Spatiul vectorial Rⁿ' },
          scrie: {
            ro: '"norma este o functie ce satisface urmatoarele conditii: ‖x‖ ≥ 0; ‖αx‖ = |α|‖x‖ ∀α ∈ R, x ∈ Rⁿ; ‖x + y‖ ≤ ‖x‖ + ‖y‖". Lipsește condiția ca ‖x‖ = 0 doar pentru x = 0.',
            en: '"norma este o functie ce satisface urmatoarele conditii: ‖x‖ ≥ 0; ‖αx‖ = |α|‖x‖ ∀α ∈ R, x ∈ Rⁿ; ‖x + y‖ ≤ ‖x‖ + ‖y‖" (a norm is a function that satisfies the conditions ‖x‖ ≥ 0; ‖αx‖ = |α|‖x‖ ∀α ∈ R, x ∈ Rⁿ; ‖x + y‖ ≤ ‖x‖ + ‖y‖). The condition that ‖x‖ = 0 only for x = 0 is missing.',
          },
          corect: {
            ro: 'O normă este 0 doar pentru x = 0. Fără această condiție, și |x_1| ar fi o normă pe R².',
            en: 'A norm is 0 only for x = 0. Without this condition, |x_1| would be a norm on R² too.',
          },
        },
        {
          loc: { doc: 'carte', loc: 'Problema 1.21' },
          scrie: {
            ro: 'Pentru ‖x‖_A = √(xᵀAx), cu A simetrică pozitiv definită: "Demonstrația inegalității ‖x + y‖_A ≤ ‖x‖_A‖y‖_A".',
            en: 'For ‖x‖_A = √(xᵀAx), with A symmetric positive definite: "Demonstrația inegalității ‖x + y‖_A ≤ ‖x‖_A‖y‖_A" (the proof of the inequality ‖x + y‖_A ≤ ‖x‖_A‖y‖_A).',
          },
          corect: {
            ro: 'Inegalitatea triunghiului are o sumă: ‖x + y‖_A ≤ ‖x‖_A + ‖y‖_A. Cu produsul nu este adevărată: pentru A = [1] și x = y = 1 ar spune 2 ≤ 1.',
            en: 'The triangle inequality has a sum: ‖x + y‖_A ≤ ‖x‖_A + ‖y‖_A. With the product it is not true: for A = [1] and x = y = 1 it would say 2 ≤ 1.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'I', titlu: 'Notatii' },
        { doc: 'slide', curs: 'II', titlu: 'Spatiul vectorial Rⁿ' },
      ],
      cere: ['vector', 'norma'],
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
      sursa: [
        { doc: 'seminar', nr: 1, loc: 'Problema 4' },
        { doc: 'slide', curs: 'II', titlu: 'Inmultirea matricilor' },
      ],
      cere: ['matrice', 'vector', 'produs_scalar', 'flop'],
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
      sursa: [
        { doc: 'slide', curs: 'II', titlu: 'Inmultirea matricilor' },
        { doc: 'seminar', nr: 1, loc: 'Problema 5' },
      ],
      cere: ['matrice', 'produs_scalar', 'matvec', 'flop'],
    },
    {
      id: 'norma_matriceala',
      grup: 'operatii',
      titlu: { ro: 'Norme de matrice', en: 'Matrix norms' },
      text: {
        ro: 'O normă de matrice măsoară mărimea unei matrice. Norma indusă de o normă de vectori este cel mai mare factor cu care A poate lungi un vector, max ‖Ax‖/‖x‖; de aici ‖Ax‖ ≤ ‖A‖ ‖x‖ și ‖AB‖ ≤ ‖A‖ ‖B‖. Norma 1 este cea mai mare sumă a modulelor de pe o coloană, norma ∞ cea mai mare sumă a modulelor de pe o linie, iar norma 2 (spectrală) este √λ_max(AᵀA). Norma Frobenius, radicalul din suma pătratelor tuturor elementelor, nu este indusă, dar satisface aceeași inegalitate pentru produs. Norma spectrală nu se citește din valorile proprii ale lui A: o matrice triunghiulară cu 1 pe diagonală are toate valorile proprii egale cu 1, dar norma ei poate fi oricât de mare.',
        en: 'A matrix norm measures the size of a matrix. The norm induced by a vector norm is the largest factor by which A can stretch a vector, max ‖Ax‖/‖x‖; hence ‖Ax‖ ≤ ‖A‖ ‖x‖ and ‖AB‖ ≤ ‖A‖ ‖B‖. The 1-norm is the largest sum of absolute values in a column, the ∞-norm the largest sum of absolute values in a row, and the 2-norm (spectral) is √λ_max(AᵀA). The Frobenius norm, the square root of the sum of squares of all entries, is not induced, but satisfies the same inequality for the product. The spectral norm cannot be read from the eigenvalues of A: a triangular matrix with 1 on the diagonal has all its eigenvalues equal to 1, yet its norm can be arbitrarily large.',
      },
      formula: '\\|A\\|_p = \\max_{x \\neq 0} \\frac{\\|Ax\\|_p}{\\|x\\|_p}, \\qquad \\|A\\|_1 = \\max_j \\sum_{i} |a_{ij}|, \\qquad \\|A\\|_\\infty = \\max_i \\sum_{j} |a_{ij}|, \\qquad \\|A\\|_F = \\sqrt{\\sum_{i,j} a_{ij}^2}',
      exemplu: {
        ro: 'Pentru A = [1 −2; 3 4]: ‖A‖₁ = 6 (coloana 2), ‖A‖_∞ = 7 (linia 2), ‖A‖_F = √30 ≈ 5.48 și ‖A‖₂ ≈ 5.12. Pentru L = [1 0; 10 1], cu ambele valori proprii egale cu 1, ‖L‖₂ ≈ 10.1.',
        en: 'For A = [1 −2; 3 4]: ‖A‖₁ = 6 (column 2), ‖A‖_∞ = 7 (row 2), ‖A‖_F = √30 ≈ 5.48 and ‖A‖₂ ≈ 5.12. For L = [1 0; 10 1], with both eigenvalues equal to 1, ‖L‖₂ ≈ 10.1.',
      },
      sursa: [
        { doc: 'slide', curs: 'I', titlu: 'Notatii' },
        { doc: 'slide', curs: 'II', titlu: 'Matrice in R^(m×n)' },
        { doc: 'seminar', nr: 1, loc: 'Problema 2' },
        { doc: 'carte', loc: 'secțiunea 1.5' },
        { doc: 'slide', curs: 'VI', titlu: 'Utilizari ale DVS - 1', pentru: { ro: 'Normele scrise cu valorile singulare', en: 'The norms written with the singular values' } },
      ],
      cere: ['norma', 'norma_p', 'matvec', 'valoare_proprie'],
    },
    {
      id: 'urma',
      grup: 'operatii',
      titlu: { ro: 'Urma și produsul scalar a două matrice', en: 'The trace and the inner product of two matrices' },
      text: {
        ro: 'Urma unei matrice pătrate, tr(A), este suma elementelor de pe diagonală. Produsul scalar a două matrice de același tip este ⟨A, B⟩ = tr(BᵀA), adică suma produselor elementelor de pe aceleași poziții, ca la doi vectori lungi. Norma Frobenius este norma dată de acest produs scalar: ‖A‖_F² = tr(AᵀA). Pentru un vector, ‖x‖² = xᵀx = tr(xxᵀ).',
        en: 'The trace of a square matrix, tr(A), is the sum of the entries on the diagonal. The inner product of two matrices of the same type is ⟨A, B⟩ = tr(BᵀA), that is the sum of the products of the entries in the same positions, as for two long vectors. The Frobenius norm is the norm given by this inner product: ‖A‖_F² = tr(AᵀA). For a vector, ‖x‖² = xᵀx = tr(xxᵀ).',
      },
      formula: '\\mathrm{tr}(A) = \\sum_{i=1}^{n} a_{ii}, \\qquad \\langle A, B \\rangle = \\mathrm{tr}(B^T A) = \\sum_{i,j} a_{ij}\\, b_{ij}',
      exemplu: {
        ro: 'Pentru A = [1 2; 3 4] și B = [0 1; 1 0]: tr(A) = 5, iar ⟨A, B⟩ = 1·0 + 2·1 + 3·1 + 4·0 = 5.',
        en: 'For A = [1 2; 3 4] and B = [0 1; 1 0]: tr(A) = 5, and ⟨A, B⟩ = 1·0 + 2·1 + 3·1 + 4·0 = 5.',
      },
      greseli: [
        {
          loc: { doc: 'seminar', nr: 1, loc: 'Problema 1.1' },
          scrie: {
            ro: '"Fie două matrice A, B ∈ Rᵐⁿˣⁿ", iar produsul lor scalar este "σ = Σ_(i=1:m) Σ_(j=1:n) a_ijb_ij".',
            en: '"Fie două matrice A, B ∈ Rᵐⁿˣⁿ" (let A, B ∈ Rᵐⁿˣⁿ be two matrices), and their inner product is "σ = Σ_(i=1:m) Σ_(j=1:n) a_ijb_ij".',
          },
          corect: {
            ro: 'A și B sunt din Rᵐˣⁿ, cum arată limitele sumei care dă produsul lor scalar: i = 1 : m și j = 1 : n.',
            en: 'A and B are in Rᵐˣⁿ, as the limits of the sum that gives their inner product show: i = 1 : m and j = 1 : n.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'I', titlu: 'Notatii' },
        { doc: 'slide', curs: 'II', titlu: 'Matrice in R^(m×n)' },
        { doc: 'slide', curs: 'II', titlu: 'Inmultirea matricilor' },
        { doc: 'carte', loc: 'secțiunea 1.5' },
        { doc: 'seminar', nr: 1, loc: 'Problema 2' },
      ],
      cere: ['matrice', 'transpusa', 'produs_scalar', 'norma'],
    },
    {
      id: 'bloc',
      grup: 'operatii',
      titlu: { ro: 'Matrice împărțită pe blocuri', en: 'Block-partitioned matrix' },
      text: {
        ro: 'O matrice se poate împărți în blocuri, tăind-o cu linii orizontale și verticale; fiecare bloc este o matrice mai mică. Dacă tăieturile se potrivesc, produsul se face cu aceeași regulă ca pe numere, dar cu blocuri: C_ij este suma produselor A_ik B_kj, în care ordinea factorilor trebuie păstrată. Pentru împărțirea în 2 × 2 blocuri regula cere 8 produse și 4 adunări de blocuri. Eliminarea și factorizările se pot scrie și ele pe blocuri. Determinantul nu se calculează însă cu regula de la matricele 2 × 2 de numere: pentru M = [A B; C D], cu blocul A pătrat și inversabil, det(M) = det(A) · det(D − CA⁻¹B), unde D − CA⁻¹B se numește complementul Schur al lui A.',
        en: 'A matrix can be split into blocks by cutting it with horizontal and vertical lines; each block is a smaller matrix. If the cuts match, the product follows the same rule as for numbers, but with blocks: C_ij is the sum of the products A_ik B_kj, in which the order of the factors must be kept. For the split into 2 × 2 blocks the rule takes 8 products and 4 additions of blocks. Elimination and the factorizations can be written on blocks too. The determinant, however, is not computed with the rule for 2 × 2 matrices of numbers: for M = [A B; C D], with the block A square and invertible, det(M) = det(A) · det(D − CA⁻¹B), where D − CA⁻¹B is called the Schur complement of A.',
      },
      formula: '\\begin{bmatrix} A_{11} & A_{12} \\\\ A_{21} & A_{22} \\end{bmatrix} \\begin{bmatrix} B_{11} & B_{12} \\\\ B_{21} & B_{22} \\end{bmatrix} = \\begin{bmatrix} A_{11}B_{11} + A_{12}B_{21} & A_{11}B_{12} + A_{12}B_{22} \\\\ A_{21}B_{11} + A_{22}B_{21} & A_{21}B_{12} + A_{22}B_{22} \\end{bmatrix}',
      sursa: [
        { doc: 'slide', curs: 'II', titlu: 'Inmultirea matricilor' },
        { doc: 'slide', curs: 'III', titlu: 'Cholesky pentru matrici cu structura - I' },
        { doc: 'slide', curs: 'III', titlu: 'Aplicatie - Schur complement' },
      ],
      cere: ['matrice', 'matmul', 'nesingulara', 'determinant'],
    },
    {
      id: 'exponent_inmultire',
      grup: 'operatii',
      titlu: { ro: 'Algoritmul Strassen și exponentul înmulțirii', en: 'The Strassen algorithm and the exponent of multiplication' },
      text: {
        ro: 'Produsul obișnuit a două matrice n × n costă 2n³ flopi, deci are exponentul 3. Algoritmul Strassen (1969) împarte matricele în 2 × 2 blocuri și calculează produsul cu 7 înmulțiri și 18 adunări de blocuri, în loc de 8 înmulțiri și 4 adunări. Aplicat o singură dată costă 14n³/8 + 18n²/4 flopi, mai puțin decât 2n³ pentru n > 18; aplicat recursiv, pe blocuri din ce în ce mai mici, costul satisface recurența N(n) = 7N(n/2) + 18n²/4, cu soluția O(n^(log₂7)), adică aproximativ O(n^2.81): fiecare nivel înlocuiește un produs cu 7 produse de dimensiune pe jumătate. Cel mai mic exponent posibil nu este cunoscut. Nu poate fi sub 2, pentru că rezultatul are n² elemente, iar algoritmul Strassen arată că este cel mult log₂7.',
        en: 'The ordinary product of two n × n matrices costs 2n³ flops, so it has exponent 3. The Strassen algorithm (1969) splits the matrices into 2 × 2 blocks and computes the product with 7 multiplications and 18 additions of blocks, instead of 8 multiplications and 4 additions. Applied once it costs 14n³/8 + 18n²/4 flops, less than 2n³ for n > 18; applied recursively, on smaller and smaller blocks, its cost satisfies the recurrence N(n) = 7N(n/2) + 18n²/4, with the solution O(n^(log₂7)), that is about O(n^2.81): every level replaces one product by 7 products of half the size. The smallest possible exponent is not known. It cannot be below 2, because the result has n² entries, and the Strassen algorithm shows that it is at most log₂7.',
      },
      formula: 'N_1(n) = \\frac{14 n^3}{8} + \\frac{18 n^2}{4} < 2n^3 \\;\\; (n > 18), \\qquad N(n) = 7\\, N(n/2) + \\frac{18 n^2}{4} \\;\\Longrightarrow\\; N(n) = \\mathcal{O}(n^{\\log_2 7}) \\approx \\mathcal{O}(n^{2.81})',
      exemplu: {
        ro: 'Pentru n = 20: un nivel de Strassen costă 14 · 8000/8 + 18 · 400/4 = 15 800 de flopi, față de 2 · 20³ = 16 000. La n = 18 cele două sunt egale, 11 664.',
        en: 'For n = 20: one level of Strassen costs 14 · 8000/8 + 18 · 400/4 = 15 800 flops, against 2 · 20³ = 16 000. At n = 18 the two are equal, 11 664.',
      },
      sursa: [
        { doc: 'slide', curs: 'I', titlu: 'Stabilitatea si eficienta algoritmilor' },
        { doc: 'slide', curs: 'II', titlu: 'Inmultirea matricilor' },
        { doc: 'carte', loc: 'secțiunea 1.7', pentru: { ro: 'Recurența costului', en: 'The recurrence of the cost' } },
      ],
      cere: ['bloc', 'matmul', 'flop', 'complexitate'],
    },
    {
      id: 'produs_exterior',
      grup: 'operatii',
      titlu: { ro: 'Produsul exterior și matricea de rang 1', en: 'The outer product and the rank-1 matrix' },
      text: {
        ro: 'Produsul exterior al vectorilor x din Rᵐ și y din Rⁿ este matricea xyᵀ de tip m × n, cu elementul (i, j) egal cu x_i y_j; costă mn înmulțiri. Toate coloanele ei sunt multipli ai lui x și toate liniile multipli ai lui yᵀ, deci pentru x și y nenuli are rangul 1; orice matrice de rang 1 se scrie așa. Produsul a două matrice este o sumă de produse exterioare: AB este suma după k a produselor dintre coloana k a lui A și linia k a lui B. A nu se confunda cu produsul scalar xᵀy, care este un număr.',
        en: 'The outer product of the vectors x in Rᵐ and y in Rⁿ is the m × n matrix xyᵀ, with entry (i, j) equal to x_i y_j; it costs mn multiplications. All its columns are multiples of x and all its rows multiples of yᵀ, so for nonzero x and y it has rank 1; every rank-1 matrix is written this way. The product of two matrices is a sum of outer products: AB is the sum over k of the products of column k of A with row k of B. It must not be confused with the dot product xᵀy, which is a number.',
      },
      formula: 'x y^T = \\begin{bmatrix} x_1 y_1 & \\cdots & x_1 y_n \\\\ \\vdots & & \\vdots \\\\ x_m y_1 & \\cdots & x_m y_n \\end{bmatrix}, \\qquad AB = \\sum_{k=1}^{l} A(:, k)\\, B(k, :)',
      exemplu: {
        ro: 'Pentru x = (1, 2) și y = (3, 4, 5): xyᵀ = [3 4 5; 6 8 10]. Linia a doua este dublul primei, deci rangul este 1.',
        en: 'For x = (1, 2) and y = (3, 4, 5): xyᵀ = [3 4 5; 6 8 10]. The second row is twice the first, so the rank is 1.',
      },
      sursa: [
        { doc: 'seminar', nr: 1, loc: 'secțiunea 1.3.2' },
        { doc: 'seminar', nr: 1, loc: 'Problema 5' },
        { doc: 'slide', curs: 'II', titlu: 'Inmultirea matricilor' },
      ],
      cere: ['vector', 'matrice', 'transpusa', 'rang', 'matmul'],
    },
    {
      id: 'estimator_nedeplasat',
      grup: 'operatii',
      titlu: { ro: 'Aproximarea Monte Carlo a unui produs', en: 'Monte Carlo approximation of a product' },
      text: {
        ro: 'Când o aproximare a produsului AB este de ajuns, se pot aduna doar câțiva dintre cei l termeni ai sumei AB = a_1 b_1ᵀ + ... + a_l b_lᵀ, unde a_i este coloana i a lui A și b_iᵀ linia i a lui B. Se alege la întâmplare un indice i, cu probabilitatea p_i, și se formează matricea X = a_i b_iᵀ / p_i; împărțirea la p_i face ca media lui X, luată după toate alegerile posibile, să fie exact AB. Un rezultat aleator cu această proprietate se numește estimator nedeplasat. Media C_s a s astfel de matrice alese independent, cu s mult mai mic decât l, rămâne nedeplasată, iar media pătratului distanței dintre C_s și AB, măsurată în norma Frobenius, scade ca 1/s; distanța tipică scade deci ca 1/√s.',
        en: 'When an approximation of the product AB is enough, only a few of the l terms of the sum AB = a_1 b_1ᵀ + ... + a_l b_lᵀ can be added, where a_i is column i of A and b_iᵀ is row i of B. An index i is chosen at random, with probability p_i, and the matrix X = a_i b_iᵀ / p_i is formed; dividing by p_i makes the mean of X, taken over all possible choices, exactly AB. A random result with this property is called an unbiased estimator. The mean C_s of s such matrices chosen independently, with s much smaller than l, stays unbiased, and the mean of the squared distance between C_s and AB, measured in the Frobenius norm, decreases like 1/s; the typical distance therefore decreases like 1/√s.',
      },
      formula: 'X_i = \\frac{a_i b_i^T}{p_i}, \\qquad \\mathbb{E}[X_i] = \\sum_{j=1}^{l} p_j\\, \\frac{a_j b_j^T}{p_j} = AB, \\qquad C_s = \\frac{1}{s} \\sum_{i=1}^{s} X_i',
      exemplu: {
        ro: 'Pentru A = [1 2; 3 4], B = [5 6; 7 8] și p = (1/2, 1/2): X este 2 a_1 b_1ᵀ = [10 12; 30 36] sau 2 a_2 b_2ᵀ = [28 32; 56 64], fiecare cu probabilitatea 1/2; media lor este [19 22; 43 50] = AB.',
        en: 'For A = [1 2; 3 4], B = [5 6; 7 8] and p = (1/2, 1/2): X is 2 a_1 b_1ᵀ = [10 12; 30 36] or 2 a_2 b_2ᵀ = [28 32; 56 64], each with probability 1/2; their mean is [19 22; 43 50] = AB.',
      },
      sursa: [
        { doc: 'slide', curs: 'II', titlu: 'Inmultirea matricilor' },
      ],
      cere: ['produs_exterior', 'matmul', 'norma'],
    },
    {
      id: 'importance_sampling',
      grup: 'operatii',
      titlu: { ro: 'Alegerea probabilităților (importance sampling)', en: 'Choosing the probabilities (importance sampling)' },
      text: {
        ro: 'Estimatorul Monte Carlo al produsului AB este nedeplasat pentru orice probabilități p_i > 0, dar cât de mult se împrăștie în jurul lui AB depinde de ele. Media pătratului distanței dintre X și AB, măsurată în norma Frobenius, este suma termenilor ‖a_j‖² ‖b_j‖² / p_j, minus ‖AB‖_F². Ea se mai scrie Trace(V[X]), urma matricei de covarianță V[X], care este media matricei (X − AB)(X − AB)ᵀ. Ea este cea mai mică atunci când p_i este proporțional cu ‖a_i‖ ‖b_i‖: termenii mari, care contribuie mult la produs, sunt aleși mai des. Această regulă se numește importance sampling.',
        en: 'The Monte Carlo estimator of the product AB is unbiased for any probabilities p_i > 0, but how much it spreads around AB depends on them. The mean of the squared distance between X and AB, measured in the Frobenius norm, is the sum of the terms ‖a_j‖² ‖b_j‖² / p_j, minus ‖AB‖_F². It is also written Trace(V[X]), the trace of the covariance matrix V[X], which is the mean of the matrix (X − AB)(X − AB)ᵀ. It is smallest when p_i is proportional to ‖a_i‖ ‖b_i‖: the large terms, which contribute much to the product, are chosen more often. This rule is called importance sampling.',
      },
      formula: 'p_i^* = \\frac{\\|a_i\\|\\, \\|b_i\\|}{\\sum_{j=1}^{l} \\|a_j\\|\\, \\|b_j\\|}, \\qquad \\mathbb{E}\\,\\|X - AB\\|_F^2 = \\sum_{j=1}^{l} \\frac{\\|a_j\\|^2\\, \\|b_j\\|^2}{p_j} - \\|AB\\|_F^2',
      exemplu: {
        ro: 'Pentru A = [1 2; 3 4] și B = [5 6; 7 8]: ‖a_1‖ ‖b_1‖ ≈ 24.70 și ‖a_2‖ ‖b_2‖ ≈ 47.54, deci p* ≈ (0.342, 0.658). Media pătratului distanței este ≈ 24.3 cu p*, față de 546 cu p = (1/2, 1/2).',
        en: 'For A = [1 2; 3 4] and B = [5 6; 7 8]: ‖a_1‖ ‖b_1‖ ≈ 24.70 and ‖a_2‖ ‖b_2‖ ≈ 47.54, so p* ≈ (0.342, 0.658). The mean of the squared distance is ≈ 24.3 with p*, against 546 with p = (1/2, 1/2).',
      },
      sursa: [
        { doc: 'slide', curs: 'II', titlu: 'Inmultirea matricilor' },
      ],
      cere: ['estimator_nedeplasat', 'norma', 'norma_matriceala', 'urma'],
    },
  ],
}

export default grup

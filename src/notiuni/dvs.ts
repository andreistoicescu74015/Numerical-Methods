import { EXEMPLUL } from './_sursa'
import type { GrupNotiuni } from './_tipuri'

const grup: GrupNotiuni = {
  id: 'dvs',
  ordine: 76,
  titlu: { ro: 'Descompunerea valorilor singulare', en: 'The singular value decomposition' },
  notiuni: [
    {
      id: 'dvs',
      grup: 'dvs',
      titlu: { ro: 'Descompunerea valorilor singulare (DVS)', en: 'The singular value decomposition (SVD)' },
      text: {
        ro: 'Orice matrice reală A de tip m × n, de orice formă și de orice rang, se scrie A = UΣVᵀ, unde U (m × m) și V (n × n) sunt matrice ortogonale, iar Σ (m × n) are 0 în afara diagonalei și, pe diagonală, numerele σ_1 ≥ σ_2 ≥ ... ≥ σ_p ≥ 0, cu p = min(m, n). Scrierea se numește descompunerea valorilor singulare (DVS), iar numerele σ_i sunt valorile singulare ale lui A. Dacă r este rangul lui A, primele r valori singulare sunt pozitive și celelalte sunt 0; rangul unei matrice este deci numărul valorilor ei singulare nenule. Valorile singulare sunt unic determinate de A, pe când matricele U și V nu sunt. Cea mai mare valoare singulară, σ_1 = ‖A‖₂, este cel mai mare factor cu care A lungește un vector. Descompunerea se calculează cu algoritmul DVS.',
        en: 'Every real matrix A of type m × n, of any shape and any rank, can be written A = UΣVᵀ, where U (m × m) and V (n × n) are orthogonal matrices, and Σ (m × n) has 0 outside its diagonal and, on the diagonal, the numbers σ_1 ≥ σ_2 ≥ ... ≥ σ_p ≥ 0, with p = min(m, n). This is the singular value decomposition (SVD, in Romanian DVS), and the numbers σ_i are the singular values of A. If r is the rank of A, the first r singular values are positive and the others are 0; the rank of a matrix is thus the number of its nonzero singular values. The singular values are uniquely determined by A, whereas the matrices U and V are not. The largest singular value, σ_1 = ‖A‖₂, is the largest factor by which A stretches a vector. The decomposition is computed by the SVD algorithm.',
      },
      formula: 'A = U \\Sigma V^T, \\qquad \\Sigma = \\begin{bmatrix} \\Sigma_1 & 0 \\\\ 0 & 0 \\end{bmatrix} \\in \\mathbb{R}^{m \\times n}, \\qquad \\Sigma_1 = \\mathrm{diag}(\\sigma_1, \\dots, \\sigma_r), \\qquad \\sigma_1 \\ge \\sigma_2 \\ge \\cdots \\ge \\sigma_r > 0',
      exemplu: {
        ro: 'A = [1.6 0.36 0.48; −1.2 0.48 0.64] = UΣVᵀ cu U = [0.8 0.6; −0.6 0.8], Σ = [2 0 0; 0 1 0] și Vᵀ = [1 0 0; 0 0.6 0.8; 0 0.8 −0.6]. Valorile singulare sunt 2 și 1, deci rangul este 2.',
        en: 'A = [1.6 0.36 0.48; −1.2 0.48 0.64] = UΣVᵀ with U = [0.8 0.6; −0.6 0.8], Σ = [2 0 0; 0 1 0] and Vᵀ = [1 0 0; 0 0.6 0.8; 0 0.8 −0.6]. The singular values are 2 and 1, so the rank is 2.',
      },
      demonstratie: [
        {
          text: {
            ro: 'De demonstrat: pentru orice matrice reală A de tip m × n există matrice ortogonale U și V pentru care A = UΣVᵀ, unde Σ are 0 în afara diagonalei și, pe diagonală, numerele σ_1 ≥ σ_2 ≥ ... ≥ σ_p ≥ 0, cu p = min(m, n).',
            en: 'To prove: for every real matrix A of type m × n there are orthogonal matrices U and V for which A = UΣVᵀ, where Σ has 0 off the diagonal and, on the diagonal, the numbers σ_1 ≥ σ_2 ≥ ... ≥ σ_p ≥ 0, with p = min(m, n).',
          },
        },
        {
          text: {
            ro: 'Dacă A = 0, se iau U = I_m, V = I_n și Σ = 0. Altfel, fie v_1 un vector de normă 1 pe care A îl lungește cel mai mult; el există, pentru că ‖Ax‖ este o funcție continuă pe sfera unitate, care este închisă și mărginită.',
            en: 'If A = 0, one takes U = I_m, V = I_n and Σ = 0. Otherwise, let v_1 be a vector of norm 1 that A stretches the most; it exists, because ‖Ax‖ is a continuous function on the unit sphere, which is closed and bounded.',
          },
          formula: '\\sigma_1 = \\|A\\|_2 = \\max_{\\|x\\| = 1} \\|Ax\\| = \\|A v_1\\| > 0',
        },
        {
          text: {
            ro: 'Vectorul u_1 = Av_1/σ_1 are norma 1. Se aleg matricele ortogonale U_1, cu u_1 pe prima coloană, și V_1, cu v_1 pe prima coloană. Prima coloană a lui U_1ᵀAV_1 este U_1ᵀAv_1 = σ_1U_1ᵀu_1 = σ_1e_1.',
            en: 'The vector u_1 = Av_1/σ_1 has norm 1. One chooses the orthogonal matrices U_1, with u_1 as its first column, and V_1, with v_1 as its first column. The first column of U_1ᵀAV_1 is U_1ᵀAv_1 = σ_1U_1ᵀu_1 = σ_1e_1.',
          },
          formula: 'B = U_1^T A\\, V_1 = \\begin{bmatrix} \\sigma_1 & w^T \\\\ 0 & A_2 \\end{bmatrix}',
        },
        {
          text: {
            ro: 'Și w este 0. Înmulțirile cu matrice ortogonale păstrează norma, deci ‖B‖₂ = σ_1. Prima componentă a lui B(σ_1, w) este σ_1² + ‖w‖², adică pătratul normei vectorului (σ_1, w), deci B lungește acest vector de cel puțin √(σ_1² + ‖w‖²) ori. Factorul nu poate depăși σ_1, deci w = 0.',
            en: 'And w is 0. Multiplications by orthogonal matrices keep the norm, so ‖B‖₂ = σ_1. The first component of B(σ_1, w) is σ_1² + ‖w‖², that is the squared norm of the vector (σ_1, w), so B stretches this vector at least √(σ_1² + ‖w‖²) times. The factor cannot exceed σ_1, so w = 0.',
          },
          formula: '\\sigma_1 = \\|B\\|_2 \\ge \\sqrt{\\sigma_1^2 + \\|w\\|^2} \\;\\Longrightarrow\\; w = 0',
        },
        {
          text: {
            ro: 'Rămâne blocul A_2, cu o linie și o coloană mai puțin. Pentru că ‖A_2‖₂ ≤ ‖B‖₂ = σ_1, același raționament aplicat lui A_2 dă o valoare σ_2 ≤ σ_1. După cel mult min(m, n) pași matricea este diagonală, cu valorile în ordine descrescătoare; U și V sunt produsele matricelor ortogonale folosite.',
            en: 'The block A_2 remains, with one row and one column less. Since ‖A_2‖₂ ≤ ‖B‖₂ = σ_1, the same argument applied to A_2 gives a value σ_2 ≤ σ_1. After at most min(m, n) steps the matrix is diagonal, with the values in decreasing order; U and V are the products of the orthogonal matrices used.',
          },
          formula: 'U = U_1 \\begin{bmatrix} 1 & 0 \\\\ 0 & U_2 \\end{bmatrix} \\cdots, \\qquad V = V_1 \\begin{bmatrix} 1 & 0 \\\\ 0 & V_2 \\end{bmatrix} \\cdots, \\qquad U^T A\\, V = \\Sigma',
        },
        {
          text: {
            ro: 'Demonstrația nu dă o metodă de calcul, pentru că nu arată cum se găsește v_1.',
            en: 'The proof gives no method of computation, because it does not show how to find v_1.',
          },
        },
      ],
      greseli: [
        {
          loc: { doc: 'slide', curs: 'VI', titlu: 'DVS' },
          scrie: {
            ro: '"Σ_1 = U_1ᵀAV_1 = [u_1ᵀAv_1 u_1ᵀAV̂_1; Û_1Av_1 Û_1AV̂_1]".',
            en: '"Σ_1 = U_1ᵀAV_1 = [u_1ᵀAv_1 u_1ᵀAV̂_1; Û_1Av_1 Û_1AV̂_1]".',
          },
          corect: {
            ro: 'Sunt Û_1ᵀAv_1 și Û_1ᵀAV̂_1: Û_1 are m linii și m − 1 coloane, deci produsul Û_1A nici nu este definit.',
            en: 'They are Û_1ᵀAv_1 and Û_1ᵀAV̂_1: Û_1 has m rows and m − 1 columns, so the product Û_1A is not even defined.',
          },
        },
        {
          loc: { doc: 'slide', curs: 'VI', titlu: 'DVS' },
          scrie: {
            ro: '"Ũ_kB_(k−1)Ṽ_k = [σ_k 0; 0 B_k]".',
            en: '"Ũ_kB_(k−1)Ṽ_k = [σ_k 0; 0 B_k]".',
          },
          corect: {
            ro: 'Este Ũ_kᵀB_(k−1)Ṽ_k = [σ_k 0; 0 B_k], ca în relația Σ_k = U_kᵀΣ_(k−1)V_k, în care U_k = diag(I, Ũ_k).',
            en: 'It is Ũ_kᵀB_(k−1)Ṽ_k = [σ_k 0; 0 B_k], as in the relation Σ_k = U_kᵀΣ_(k−1)V_k, where U_k = diag(I, Ũ_k).',
          },
        },
        {
          loc: { doc: 'carte', loc: 'Corolarul 5.2 și secțiunea 5.4.3' },
          scrie: {
            ro: '"A = UᴴΣV".',
            en: '"A = UᴴΣV".',
          },
          corect: {
            ro: 'Este A = UΣVᴴ, pentru că UᴴAV = Σ.',
            en: 'It is A = UΣVᴴ, because UᴴAV = Σ.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'VI', titlu: 'Descompunerea valorilor singulare - formulare' },
        { doc: 'slide', curs: 'VI', titlu: 'Descompunerea valorilor singulare (DVS) si rang' },
        { doc: 'slide', curs: 'VI', titlu: 'DVS' },
        { doc: 'slide', curs: 'VI', titlu: 'Utilizari ale DVS - 1' },
        { doc: 'carte', loc: 'Teorema 5.1' },
        { doc: 'carte', loc: 'Observația 5.1', pentru: { ro: 'Unicitatea descompunerii', en: 'The uniqueness of the decomposition' } },
        { doc: 'seminar', nr: 5, loc: 'secțiunea 5.1' },
        { doc: 'laborator', nr: 6, loc: 'Teorema 6.1' },
        { doc: 'slide', curs: 'VI', titlu: 'DVS', pentru: EXEMPLUL },
      ],
      cere: ['matrice', 'transpusa', 'ortogonala', 'diagonala', 'rang', 'norma_matriceala'],
    },
    {
      id: 'vectori_singulari',
      grup: 'dvs',
      titlu: { ro: 'Vectori singulari', en: 'Singular vectors' },
      text: {
        ro: 'În descompunerea A = UΣVᵀ, coloanele u_1, ..., u_m ale lui U se numesc vectori singulari la stânga, iar coloanele v_1, ..., v_n ale lui V vectori singulari la dreapta. Din AV = UΣ și AᵀU = VΣᵀ rezultă, pentru j = 1 : p cu p = min(m, n), relațiile A v_j = σ_j u_j și Aᵀ u_j = σ_j v_j: pentru σ_j ≠ 0, A duce direcția v_j în direcția u_j și înmulțește lungimile de pe ea cu σ_j. Relațiile seamănă cu Av = λv de la vectorii proprii, dar leagă două baze ortonormale diferite, una în Rⁿ și una în Rᵐ, și au sens și pentru matrice care nu sunt pătrate. Vectorii cu indice mai mare decât p nu au pereche: A v_j = 0, respectiv Aᵀ u_j = 0. Vectorii singulari nu sunt unici. Perechea (u_j, v_j) poate fi înlocuită cu (−u_j, −v_j); pentru σ_j ≠ 0, alegerea lui v_j îl fixează pe u_j = A v_j/σ_j. Vectorii care țin de valori singulare nule sau egale între ele, ca și cei fără pereche, se pot alege în mai multe feluri. De aceea două programe corecte pot da matrice U și V diferite pentru aceeași matrice A; valorile singulare trebuie însă să coincidă, în limita erorilor de rotunjire.',
        en: 'In the decomposition A = UΣVᵀ, the columns u_1, ..., u_m of U are called left singular vectors, and the columns v_1, ..., v_n of V right singular vectors. From AV = UΣ and AᵀU = VΣᵀ one gets, for j = 1 : p with p = min(m, n), the relations A v_j = σ_j u_j and Aᵀ u_j = σ_j v_j: for σ_j ≠ 0, A takes the direction v_j to the direction u_j and multiplies the lengths along it by σ_j. The relations resemble Av = λv for eigenvectors, but they link two different orthonormal bases, one in Rⁿ and one in Rᵐ, and they make sense for matrices that are not square too. The vectors with index larger than p have no partner: A v_j = 0 or, on the other side, Aᵀ u_j = 0. Singular vectors are not unique. The pair (u_j, v_j) can be replaced by (−u_j, −v_j); for σ_j ≠ 0, the choice of v_j fixes u_j = A v_j/σ_j. The vectors that belong to zero singular values or to equal ones, as well as those without a partner, can be chosen in several ways. This is why two correct programs can return different matrices U and V for the same matrix A; the singular values, however, must coincide, up to rounding errors.',
      },
      formula: 'A v_j = \\sigma_j u_j, \\qquad A^T u_j = \\sigma_j v_j, \\qquad j = 1 : \\min(m, n)',
      exemplu: {
        ro: 'A = [1.6 0.36 0.48; −1.2 0.48 0.64] are valorile singulare 2 și 1. Pentru v_1 = (1, 0, 0) și u_1 = (0.8, −0.6): A v_1 = (1.6, −1.2) = 2 u_1. Pentru v_2 = (0, 0.6, 0.8): A v_2 = (0.6, 0.8) = u_2. Al treilea vector, v_3 = (0, 0.8, −0.6), nu are pereche: A v_3 = (0, 0).',
        en: 'A = [1.6 0.36 0.48; −1.2 0.48 0.64] has the singular values 2 and 1. For v_1 = (1, 0, 0) and u_1 = (0.8, −0.6): A v_1 = (1.6, −1.2) = 2 u_1. For v_2 = (0, 0.6, 0.8): A v_2 = (0.6, 0.8) = u_2. The third vector, v_3 = (0, 0.8, −0.6), has no partner: A v_3 = (0, 0).',
      },
      sursa: [
        { doc: 'slide', curs: 'VI', titlu: 'Descompunerea valorilor singulare - formulare' },
        { doc: 'slide', curs: 'VI', titlu: 'Descompunerea valorilor singulare (DVS) si rang' },
        { doc: 'slide', curs: 'VI', titlu: 'DVS' },
        { doc: 'carte', loc: 'relația (5.16)' },
        { doc: 'carte', loc: 'Observația 5.1', pentru: { ro: 'Cât de unici sunt vectorii singulari', en: 'How unique the singular vectors are' } },
        { doc: 'laborator', nr: 6, loc: 'secțiunea 6.1.1' },
        { doc: 'slide', curs: 'VI', titlu: 'DVS', pentru: EXEMPLUL },
      ],
      cere: ['dvs', 'ortonormali', 'valoare_proprie', 'matvec'],
    },
    {
      id: 'geometrie_dvs',
      grup: 'dvs',
      titlu: { ro: 'Interpretarea geometrică a DVS', en: 'The geometric view of the SVD' },
      text: {
        ro: 'Înmulțirea cu A = UΣVᵀ se face în trei pași: Vᵀ trece vectorul în coordonatele bazei v_1, ..., v_n, fără să îi schimbe lungimea; Σ înmulțește coordonata j cu σ_j și trece de la n la m coordonate, renunțând la ultimele n − m dacă m < n sau adăugând zerouri dacă m > n; U așază rezultatul în Rᵐ, tot fără să schimbe lungimi. Pașii se pot vedea ca o rotație, o întindere sau o strângere de-a lungul axelor și încă o rotație; o matrice ortogonală poate fi însă și o rotație urmată de o oglindire. De aceea imaginea bilei unitate {x : ‖x‖ ≤ 1} este un elipsoid (în plan, o elipsă plină) aflat în Im A, cu semiaxele σ_i u_i, i = 1 : r, unde r este rangul lui A; semiaxele sunt segmentele de la centru la suprafață, pe direcțiile de simetrie. Cel mai mare factor cu care A lungește un vector este σ_1 = max ‖Ax‖/‖x‖, atins pentru x = v_1. Cel mai mic factor, min ‖Ax‖/‖x‖, este σ_n, atins pentru x = v_n, dacă m ≥ n. Dacă m < n, vectorii care au nenule doar coordonatele la care se renunță sunt duși în 0, deci minimul este 0, chiar când toate valorile singulare sunt pozitive.',
        en: 'Multiplying by A = UΣVᵀ takes three steps: Vᵀ expresses the vector in the coordinates of the basis v_1, ..., v_n, without changing its length; Σ multiplies coordinate j by σ_j and passes from n to m coordinates, dropping the last n − m if m < n or adding zeros if m > n; U places the result in Rᵐ, again without changing lengths. The steps can be seen as a rotation, a stretching or shrinking along the axes and another rotation; an orthogonal matrix, however, can also be a rotation followed by a reflection. This is why the image of the unit ball {x : ‖x‖ ≤ 1} is an ellipsoid (in the plane, a filled ellipse) lying in Im A, with the semi-axes σ_i u_i, i = 1 : r, where r is the rank of A; the semi-axes are the segments from the centre to the surface, along the directions of symmetry. The largest factor by which A stretches a vector is σ_1 = max ‖Ax‖/‖x‖, reached at x = v_1. The smallest factor, min ‖Ax‖/‖x‖, is σ_n, reached at x = v_n, if m ≥ n. If m < n, the vectors whose only nonzero coordinates are the dropped ones are taken to 0, so the minimum is 0, even when all the singular values are positive.',
      },
      formula: '\\sigma_1 = \\max_{x \\neq 0} \\frac{\\|Ax\\|}{\\|x\\|} = \\|A v_1\\|, \\qquad \\sigma_n = \\min_{x \\neq 0} \\frac{\\|Ax\\|}{\\|x\\|} = \\|A v_n\\| \\quad (m \\ge n)',
      exemplu: {
        ro: 'Pentru m = n = 2 și Σ = diag(2, 0.5), cercul unitate devine o elipsă cu semiaxele 2 și 0.5, pe direcțiile u_1 și u_2. Matricea A = [1.6 0.36 0.48; −1.2 0.48 0.64], de tip 2 × 3, are valorile singulare 2 și 1, dar min ‖Ax‖/‖x‖ = 0, atins pentru v_3 = (0, 0.8, −0.6): A v_3 = (0, 0).',
        en: 'For m = n = 2 and Σ = diag(2, 0.5), the unit circle becomes an ellipse with the semi-axes 2 and 0.5, along the directions u_1 and u_2. The matrix A = [1.6 0.36 0.48; −1.2 0.48 0.64], of type 2 × 3, has the singular values 2 and 1, but min ‖Ax‖/‖x‖ = 0, reached at v_3 = (0, 0.8, −0.6): A v_3 = (0, 0).',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'VI', titlu: 'Conditionarea valorilor singulare' },
          scrie: {
            ro: '"σ_min = min_(‖x‖=1) ‖Ax‖".',
            en: '"σ_min = min_(‖x‖=1) ‖Ax‖".',
          },
          corect: {
            ro: 'Relația cere m ≥ n, condiție care nu este scrisă. Pentru m < n minimul este 0: A = [1.6 0.36 0.48; −1.2 0.48 0.64] are σ_2 = 1, dar A(0, 0.8, −0.6) = 0.',
            en: 'The relation needs m ≥ n, a condition that is not written. For m < n the minimum is 0: A = [1.6 0.36 0.48; −1.2 0.48 0.64] has σ_2 = 1, but A(0, 0.8, −0.6) = 0.',
          },
        },
        {
          loc: { doc: 'carte', loc: 'Teorema 5.9' },
          scrie: {
            ro: '"Fie A ∈ Cⁿˣⁿ și σ(A) = {σ_1, σ_2, ..., σ_p}, p = min(m, n)".',
            en: '"Fie A ∈ Cⁿˣⁿ și σ(A) = {σ_1, σ_2, ..., σ_p}, p = min(m, n)" (let A ∈ Cⁿˣⁿ and σ(A) = {σ_1, σ_2, ..., σ_p}, p = min(m, n)).',
          },
          corect: {
            ro: 'A este din Cᵐˣⁿ, și în teoremele 5.10-5.12, iar relația pentru σ_min cere m ≥ n.',
            en: 'A is in Cᵐˣⁿ, also in theorems 5.10-5.12, and the relation for σ_min needs m ≥ n.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'VI', titlu: 'DVS - interpretare geometrica' },
        { doc: 'slide', curs: 'VI', titlu: 'Conditionarea valorilor singulare' },
        { doc: 'slide', curs: 'I', titlu: 'Aplicatii - descompunerea valorilor singulare' },
        { doc: 'carte', loc: 'figura 5.1' },
        { doc: 'carte', loc: 'Teorema 5.9' },
        { doc: 'slide', curs: 'I', titlu: 'Aplicatii - descompunerea valorilor singulare', pentru: EXEMPLUL },
      ],
      cere: ['dvs', 'vectori_singulari', 'norma_matriceala', 'imagine_nucleu'],
    },
    {
      id: 'suma_rang1_dvs',
      grup: 'dvs',
      titlu: { ro: 'DVS ca sumă de matrice de rang 1', en: 'The SVD as a sum of rank-1 matrices' },
      text: {
        ro: 'Desfăcând produsul UΣVᵀ, o matrice A de rang r se scrie ca o sumă de r matrice de rang 1: A = σ_1 u_1v_1ᵀ + ... + σ_r u_rv_rᵀ, câte una pentru fiecare valoare singulară nenulă. Matricele u_iv_iᵀ se numesc componentele principale ale lui A; la analiza componentelor principale (PCA) același nume îl au vectorii v_i. Termenii cu σ_i = 0 lipsesc, deci din U și V contează doar primele r coloane: A = U_1Σ_1V_1ᵀ, cu U_1 = U(:, 1 : r), V_1 = V(:, 1 : r) și Σ_1 = diag(σ_1, ..., σ_r). Pentru a reface A este destul să se memoreze cele r triplete (σ_i, u_i, v_i), adică r(m + n + 1) numere în loc de mn. Suma are cel mult min(m, n) termeni, pentru că rangul nu poate fi mai mare. Valorile singulare fiind ordonate descrescător, primii termeni cântăresc cel mai mult: de aici pornește aproximarea de rang mic.',
        en: 'Expanding the product UΣVᵀ, a matrix A of rank r is written as a sum of r rank-1 matrices: A = σ_1 u_1v_1ᵀ + ... + σ_r u_rv_rᵀ, one for each nonzero singular value. The matrices u_iv_iᵀ are called the principal components of A; in principal component analysis (PCA) the same name is given to the vectors v_i. The terms with σ_i = 0 are absent, so only the first r columns of U and V matter: A = U_1Σ_1V_1ᵀ, with U_1 = U(:, 1 : r), V_1 = V(:, 1 : r) and Σ_1 = diag(σ_1, ..., σ_r). To rebuild A it is enough to store the r triplets (σ_i, u_i, v_i), that is r(m + n + 1) numbers instead of mn. The sum has at most min(m, n) terms, because the rank cannot be larger. Since the singular values are in decreasing order, the first terms weigh the most: this is where low rank approximation starts.',
      },
      formula: 'A = \\sum_{i=1}^{r} \\sigma_i\\, u_i v_i^T = U_1 \\Sigma_1 V_1^T, \\qquad U_1 = U(:, 1:r), \\quad V_1 = V(:, 1:r)',
      exemplu: {
        ro: 'A = [1.6 0.36 0.48; −1.2 0.48 0.64], cu σ_1 = 2, σ_2 = 1, u_1 = (0.8, −0.6), v_1 = (1, 0, 0), u_2 = (0.6, 0.8) și v_2 = (0, 0.6, 0.8), se scrie A = 2 · u_1v_1ᵀ + 1 · u_2v_2ᵀ, unde u_1v_1ᵀ = [0.8 0 0; −0.6 0 0] și u_2v_2ᵀ = [0 0.36 0.48; 0 0.48 0.64]. Tripletele au 2 · (2 + 3 + 1) = 12 numere, mai multe decât cele 6 elemente ale lui A: memorie se câștigă doar când rangul este mic față de m și n.',
        en: 'A = [1.6 0.36 0.48; −1.2 0.48 0.64], with σ_1 = 2, σ_2 = 1, u_1 = (0.8, −0.6), v_1 = (1, 0, 0), u_2 = (0.6, 0.8) and v_2 = (0, 0.6, 0.8), is written A = 2 · u_1v_1ᵀ + 1 · u_2v_2ᵀ, where u_1v_1ᵀ = [0.8 0 0; −0.6 0 0] and u_2v_2ᵀ = [0 0.36 0.48; 0 0.48 0.64]. The triplets hold 2 · (2 + 3 + 1) = 12 numbers, more than the 6 entries of A: memory is saved only when the rank is small compared with m and n.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'VI', titlu: 'Aplicatia I - compresia imaginilor' },
          scrie: {
            ro: '"A = σ_1u_1v_1ᵀ + σ_2u_2v_2ᵀ + ... + σ_nu_nv_nᵀ".',
            en: '"A = σ_1u_1v_1ᵀ + σ_2u_2v_2ᵀ + ... + σ_nu_nv_nᵀ".',
          },
          corect: {
            ro: 'Suma are cel mult min(m, n) = 359 de termeni, nu n = 371: U are doar 359 de coloane, deci u_360 nu există.',
            en: 'The sum has at most min(m, n) = 359 terms, not n = 371: U has only 359 columns, so u_360 does not exist.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'VI', titlu: 'Descompunerea valorilor singulare - formulare' },
        { doc: 'slide', curs: 'VI', titlu: 'Aplicatia I - compresia imaginilor' },
        { doc: 'slide', curs: 'VI', titlu: 'DVS - interpretare geometrica' },
        { doc: 'carte', loc: 'Corolarul 5.1' },
        { doc: 'laborator', nr: 6, loc: 'relația (6.5)' },
        { doc: 'slide', curs: 'VI', titlu: 'DVS', pentru: EXEMPLUL },
      ],
      cere: ['dvs', 'vectori_singulari', 'produs_exterior', 'rang', 'componente_principale'],
    },
    {
      id: 'valori_proprii_dvs',
      grup: 'dvs',
      titlu: { ro: 'Valorile singulare și valorile proprii ale lui AᵀA', en: 'Singular values and the eigenvalues of AᵀA' },
      text: {
        ro: 'Din A = UΣVᵀ rezultă (AᵀA)V = V(ΣᵀΣ) și (AAᵀ)U = U(ΣΣᵀ): coloanele lui V sunt vectori proprii ai lui AᵀA, coloanele lui U sunt vectori proprii ai lui AAᵀ, iar valorile proprii nenule ale amândurora sunt σ_1², ..., σ_r². Valorile singulare nenule ale lui A sunt deci rădăcinile pătrate ale valorilor proprii nenule, ordonate descrescător, ale acestor două matrice simetrice pozitiv semidefinite. Legătura arată că valorile singulare sunt unic determinate și dă o cale de calcul de mână pentru matrice mici, pe cea mai mică dintre AᵀA și AAᵀ. Vectorii proprii se calculează dintr-o singură matrice, iar ceilalți se obțin din ei, pentru σ_j ≠ 0: u_j = A v_j/σ_j sau v_j = Aᵀ u_j/σ_j. Dacă U și V se iau separat, din vectorii proprii ai celor două matrice, alegerile (de exemplu semnele) pot să nu se potrivească, și atunci UΣVᵀ nu mai dă A. În calculul cu un număr limitat de cifre calea nu se recomandă: formarea lui AᵀA poate pierde valorile singulare mici. Aceeași legătură stă în spatele analizei componentelor principale: vectorii proprii ai lui XᵀX sunt vectorii singulari la dreapta ai matricei datelor X, deci se pot calcula fără a forma XᵀX.',
        en: 'From A = UΣVᵀ it follows that (AᵀA)V = V(ΣᵀΣ) and (AAᵀ)U = U(ΣΣᵀ): the columns of V are eigenvectors of AᵀA, the columns of U are eigenvectors of AAᵀ, and the nonzero eigenvalues of both are σ_1², ..., σ_r². The nonzero singular values of A are therefore the square roots of the nonzero eigenvalues, in decreasing order, of these two symmetric positive semidefinite matrices. The link shows that the singular values are uniquely determined and gives a way to compute by hand for small matrices, on the smaller of AᵀA and AAᵀ. The eigenvectors are computed from only one of the matrices, and the others are obtained from them, for σ_j ≠ 0: u_j = A v_j/σ_j or v_j = Aᵀ u_j/σ_j. If U and V are taken separately, from the eigenvectors of the two matrices, the choices (the signs, for example) may not match, and then UΣVᵀ no longer gives A. In computation with a limited number of digits this way is not recommended: forming AᵀA can lose the small singular values. The same link lies behind principal component analysis: the eigenvectors of XᵀX are the right singular vectors of the data matrix X, so they can be computed without forming XᵀX.',
      },
      formula: 'A^T A = V\\, (\\Sigma^T \\Sigma)\\, V^T, \\qquad A A^T = U\\, (\\Sigma \\Sigma^T)\\, U^T, \\qquad \\sigma_i = \\sqrt{\\lambda_i(A^T A)} = \\sqrt{\\lambda_i(A A^T)}, \\quad i = 1 : r',
      exemplu: {
        ro: 'Pentru A = [1.6 0.36 0.48; −1.2 0.48 0.64], AAᵀ = [2.92 −1.44; −1.44 2.08] are urma 5 și determinantul 4, deci valorile proprii 4 și 1; valorile singulare sunt √4 = 2 și √1 = 1. AᵀA, de ordin 3, are valorile proprii 4, 1 și 0. Vectorul propriu u_1 = (0.8, −0.6) al lui AAᵀ pentru 4 dă v_1 = Aᵀu_1/2 = (1, 0, 0). Și (−0.8, 0.6) este vector propriu pentru 4, dar pus în locul lui u_1, cu același v_1, face prima coloană a lui UΣVᵀ egală cu (−1.6, 1.2) în loc de (1.6, −1.2).',
        en: 'For A = [1.6 0.36 0.48; −1.2 0.48 0.64], AAᵀ = [2.92 −1.44; −1.44 2.08] has trace 5 and determinant 4, hence the eigenvalues 4 and 1; the singular values are √4 = 2 and √1 = 1. AᵀA, of order 3, has the eigenvalues 4, 1 and 0. The eigenvector u_1 = (0.8, −0.6) of AAᵀ for 4 gives v_1 = Aᵀu_1/2 = (1, 0, 0). The vector (−0.8, 0.6) is an eigenvector for 4 as well, but put in place of u_1, with the same v_1, it makes the first column of UΣVᵀ equal to (−1.6, 1.2) instead of (1.6, −1.2).',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'VI', titlu: 'Aplicatia VII - reducerea dimensiunii datelor folosind PCA' },
          scrie: {
            ro: '"XᵀX = VᵀΣ²V".',
            en: '"XᵀX = VᵀΣ²V".',
          },
          corect: {
            ro: 'Este XᵀX = V(ΣᵀΣ)Vᵀ: vectorii proprii sunt coloanele lui V, nu liniile.',
            en: 'It is XᵀX = V(ΣᵀΣ)Vᵀ: the eigenvectors are the columns of V, not its rows.',
          },
        },
        {
          loc: { doc: 'carte', loc: 'Teorema 5.2' },
          scrie: {
            ro: '"vectorii singulari (la dreapta) v_j = Ve_j, j = 1 : m".',
            en: '"vectorii singulari (la dreapta) v_j = Ve_j, j = 1 : m" (the right singular vectors v_j = Ve_j, j = 1 : m).',
          },
          corect: {
            ro: 'Sunt n, j = 1 : n, pentru că V este de ordin n.',
            en: 'There are n of them, j = 1 : n, because V is of order n.',
          },
        },
        {
          loc: { doc: 'carte', loc: 'Propoziția 5.1' },
          scrie: {
            ro: '"Ũ = (1/√2)U(1 : n, :), Û = U(n + 1 : m, :)".',
            en: '"Ũ = (1/√2)U(1 : n, :), Û = U(n + 1 : m, :)".',
          },
          corect: {
            ro: 'Se iau coloane, nu linii: Ũ = (1/√2) U(:, 1 : n) și Û = U(:, n + 1 : m). Doar așa blocurile au câte m linii și se potrivesc cu A.',
            en: 'Columns are taken, not rows: Ũ = (1/√2) U(:, 1 : n) and Û = U(:, n + 1 : m). Only then do the blocks have m rows each and fit A.',
          },
        },
        {
          loc: { doc: 'seminar', nr: 5, loc: 'Problema 5.4' },
          scrie: {
            ro: '"σ_i(A) = √(λ_i²(AᵀA))".',
            en: '"σ_i(A) = √(λ_i²(AᵀA))".',
          },
          corect: {
            ro: 'Este σ_i(A) = √(λ_i(AᵀA)): cu pătratul sub radical ar ieși σ_i², nu σ_i.',
            en: 'It is σ_i(A) = √(λ_i(AᵀA)): with the square under the root the result would be σ_i², not σ_i.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'VI', titlu: 'DVS' },
        { doc: 'slide', curs: 'VI', titlu: 'Algoritmul DVS' },
        { doc: 'slide', curs: 'VI', titlu: 'Aplicatia VII - reducerea dimensiunii datelor folosind PCA' },
        { doc: 'carte', loc: 'Teorema 5.2' },
        { doc: 'carte', loc: 'Observația 5.1', pentru: { ro: 'Valorile singulare sunt unic determinate', en: 'The singular values are uniquely determined' } },
        { doc: 'seminar', nr: 5, loc: 'secțiunea 5.1' },
        { doc: 'seminar', nr: 5, loc: 'Problema 5.14' },
        { doc: 'laborator', nr: 6, loc: 'Teorema 6.2' },
        { doc: 'slide', curs: 'VI', titlu: 'DVS', pentru: EXEMPLUL },
      ],
      cere: ['dvs', 'vectori_singulari', 'valoare_proprie', 'semidefinita', 'gramian', 'urma', 'determinant', 'teorema_spectrala', 'spectru_produs', 'componente_principale'],
    },
    {
      id: 'simetrica_dvs',
      grup: 'dvs',
      titlu: { ro: 'DVS a unei matrice simetrice', en: 'The SVD of a symmetric matrix' },
      text: {
        ro: 'Pentru o matrice simetrică, valorile singulare sunt modulele valorilor proprii: σ_i = |λ_i|, cu valorile proprii numerotate în ordinea descrescătoare a modulelor. Dacă A = QΛQᵀ, cu vectorii proprii ortonormali pe coloanele lui Q, în aceeași ordine, o DVS se obține cu V = Q și cu U egală cu Q în care coloanele valorilor proprii negative își schimbă semnul. Dacă A este în plus pozitiv semidefinită, toate valorile proprii sunt nenegative, deci se poate lua U = V, iar DVS devine descompunerea după vectorii proprii: A = VΣVᵀ. Când A este pozitiv definită, U = V în orice DVS a ei. Când A este semidefinită și singulară, vectorii care țin de valorile singulare nule se aleg separat în U și în V, deci un program poate întoarce U ≠ V, dar A = VΣVᵀ rămâne adevărată. Egalitatea σ_i = |λ_i| este adevărată și pentru orice matrice normală, chiar cu valori proprii complexe. Pentru o matrice pătrată oarecare, valorile singulare nu se pot citi din valorile proprii. Rămâne adevărat că o matrice pătrată are o valoare singulară nulă exact când are o valoare proprie nulă, adică exact când este singulară.',
        en: 'For a symmetric matrix, the singular values are the absolute values of the eigenvalues: σ_i = |λ_i|, with the eigenvalues numbered in decreasing order of absolute value. If A = QΛQᵀ, with the orthonormal eigenvectors in the columns of Q, in the same order, an SVD is obtained with V = Q and with U equal to Q in which the columns of the negative eigenvalues change sign. If A is in addition positive semidefinite, all the eigenvalues are nonnegative, so one can take U = V, and the SVD becomes the decomposition by eigenvectors: A = VΣVᵀ. When A is positive definite, U = V in every SVD of it. When A is semidefinite and singular, the vectors that belong to the zero singular values are chosen separately in U and in V, so a program can return U ≠ V, but A = VΣVᵀ stays true. The equality σ_i = |λ_i| also holds for every normal matrix, even with complex eigenvalues. For a general square matrix, the singular values cannot be read from the eigenvalues. It remains true that a square matrix has a zero singular value exactly when it has a zero eigenvalue, that is exactly when it is singular.',
      },
      formula: 'A = A^T: \\quad \\sigma_i = |\\lambda_i|, \\qquad A = A^T \\succeq 0: \\quad \\sigma_i = \\lambda_i, \\quad A = V \\Sigma V^T',
      exemplu: {
        ro: 'A = [1 2; 2 1] are valorile proprii 3 și −1, deci valorile singulare 3 și 1. Cu Q = (1/√2) · [1 1; 1 −1]: V = Q și U = (1/√2) · [1 −1; 1 1], adică Q cu a doua coloană cu semnul schimbat. Pentru diag(1, 0), semidefinită și singulară, și perechea U = diag(1, 1), V = diag(1, −1) dă o DVS. Matricea [6 3 1; 1 3 3; 3 −1 3], normală, dar nu simetrică, are valorile proprii 8 și 2 ± i√6 și valorile singulare 8, √10 și √10.',
        en: 'A = [1 2; 2 1] has the eigenvalues 3 and −1, hence the singular values 3 and 1. With Q = (1/√2) · [1 1; 1 −1]: V = Q and U = (1/√2) · [1 −1; 1 1], that is Q with the sign of its second column changed. For diag(1, 0), semidefinite and singular, the pair U = diag(1, 1), V = diag(1, −1) also gives an SVD. The matrix [6 3 1; 1 3 3; 3 −1 3], normal but not symmetric, has the eigenvalues 8 and 2 ± i√6 and the singular values 8, √10 and √10.',
      },
      sursa: [
        { doc: 'slide', curs: 'VI', titlu: 'Aplicatia V - "radicalul" unei matrice' },
        { doc: 'slide', curs: 'VI', titlu: 'Descompunerea valorilor singulare - formulare' },
        { doc: 'seminar', nr: 5, loc: 'Problema 5.3' },
        { doc: 'seminar', nr: 5, loc: 'Problema 5.4' },
        { doc: 'seminar', nr: 5, loc: 'Problema 5.15' },
        { doc: 'seminar', nr: 5, loc: 'Problema 5.16' },
        { doc: 'carte', loc: 'Problema 5.6' },
      ],
      cere: ['dvs', 'valori_proprii_dvs', 'simetrica', 'semidefinita', 'valoare_proprie', 'teorema_spectrala', 'normala'],
    },
    {
      id: 'radical_matrice',
      grup: 'dvs',
      titlu: { ro: 'Radicalul unei matrice pozitiv semidefinite', en: 'The square root of a positive semidefinite matrix' },
      text: {
        ro: 'Pentru o matrice simetrică pozitiv semidefinită A, radicalul A^(1/2) este matricea simetrică pozitiv semidefinită care, înmulțită cu ea însăși, dă A; există o singură astfel de matrice. Se calculează din DVS a lui A, care aici se scrie A = VΣVᵀ: A^(1/2) = VΣ^(1/2)Vᵀ, cu Σ^(1/2) = diag(√σ_1, ..., √σ_n). Din descompunerea spectrală A = QΛQᵀ se obține la fel, ca QΛ^(1/2)Qᵀ. Verificarea este directă: VΣ^(1/2)Vᵀ · VΣ^(1/2)Vᵀ = VΣVᵀ, pentru că VᵀV = I. A și A^(1/2) au o bază ortonormală comună de vectori proprii, coloanele lui V, deci comută. Radicalul generalizează rădăcina pătrată a unui număr nenegativ, iar condiția de pozitiv semidefinire joacă rolul alegerii rădăcinii nenegative: fără ea, pentru A ≠ 0, și alte matrice simetrice au pătratul A, de exemplu −A^(1/2). Radicalul nu trebuie confundat cu factorul Cholesky: și acesta satisface o relație asemănătoare, A = LLᵀ, dar L este inferior triunghiulară și, de regulă, nu este simetrică. Dacă A este pozitiv definită, radicalul este inversabil, iar inversa lui se notează A^(−1/2). Radicalul servește la simularea unei distribuții normale de medie μ și de covarianță K, adică una în care media lui x este μ, iar media lui (x − μ)(x − μ)ᵀ este K, o matrice simetrică pozitiv semidefinită. Dacă u are componente aleatoare independente, normale, de medie 0 și dispersie 1, se ia x = μ + K^(1/2)u. O funcție liniară de un astfel de vector u are tot o distribuție normală. Media lui u este 0, deci media lui x este μ; media lui uuᵀ este I, deci media lui (x − μ)(x − μ)ᵀ = K^(1/2)uuᵀK^(1/2) este K.',
        en: 'For a symmetric positive semidefinite matrix A, the square root A^(1/2) is the symmetric positive semidefinite matrix that, multiplied by itself, gives A; there is only one such matrix. It is computed from the SVD of A, which here is written A = VΣVᵀ: A^(1/2) = VΣ^(1/2)Vᵀ, with Σ^(1/2) = diag(√σ_1, ..., √σ_n). From the spectral decomposition A = QΛQᵀ it is obtained in the same way, as QΛ^(1/2)Qᵀ. The check is direct: VΣ^(1/2)Vᵀ · VΣ^(1/2)Vᵀ = VΣVᵀ, because VᵀV = I. A and A^(1/2) have a common orthonormal basis of eigenvectors, the columns of V, so they commute. The square root of a matrix generalizes the square root of a nonnegative number, and the positive semidefiniteness condition plays the part of choosing the nonnegative root: without it, for A ≠ 0, other symmetric matrices have the square A too, for example −A^(1/2). The square root must not be confused with the Cholesky factor: that one also satisfies a similar relation, A = LLᵀ, but L is lower triangular and, as a rule, not symmetric. If A is positive definite, the square root is invertible, and its inverse is written A^(−1/2). The square root is used to simulate a normal distribution with mean μ and covariance K, that is one in which the mean of x is μ and the mean of (x − μ)(x − μ)ᵀ is K, a symmetric positive semidefinite matrix. If u has independent random components, normal, with mean 0 and variance 1, one takes x = μ + K^(1/2)u. A linear function of such a vector u has a normal distribution too. The mean of u is 0, so the mean of x is μ; the mean of uuᵀ is I, so the mean of (x − μ)(x − μ)ᵀ = K^(1/2)uuᵀK^(1/2) is K.',
      },
      formula: 'A^{1/2} = V\\, \\Sigma^{1/2}\\, V^T, \\qquad \\Sigma^{1/2} = \\mathrm{diag}(\\sqrt{\\sigma_1}, \\dots, \\sqrt{\\sigma_n}), \\qquad A^{1/2} A^{1/2} = A',
      exemplu: {
        ro: 'A = [5 4; 4 5] are valorile proprii 9 și 1, cu vectorii proprii (1, 1)/√2 și (1, −1)/√2. Radicalul este A^(1/2) = [2 1; 1 2]: într-adevăr [2 1; 1 2] · [2 1; 1 2] = [5 4; 4 5]. Și matricea simetrică [1 2; 2 1] are pătratul [5 4; 4 5], dar valorile ei proprii sunt 3 și −1, deci nu este radicalul. Factorul Cholesky al lui A este L = [√5 0; 4/√5 3/√5], altă matrice. Cu A drept covarianță, x = μ + [2 1; 1 2]u: fiecare componentă a lui x are dispersia 2² + 1² = 5, iar covarianța lor este 2 · 1 + 1 · 2 = 4.',
        en: 'A = [5 4; 4 5] has the eigenvalues 9 and 1, with the eigenvectors (1, 1)/√2 and (1, −1)/√2. The square root is A^(1/2) = [2 1; 1 2]: indeed [2 1; 1 2] · [2 1; 1 2] = [5 4; 4 5]. The symmetric matrix [1 2; 2 1] also has the square [5 4; 4 5], but its eigenvalues are 3 and −1, so it is not the square root. The Cholesky factor of A is L = [√5 0; 4/√5 3/√5], a different matrix. With A as the covariance, x = μ + [2 1; 1 2]u: each component of x has the variance 2² + 1² = 5, and their covariance is 2 · 1 + 1 · 2 = 4.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'VI', titlu: 'Aplicatia V - "radicalul" unei matrice' },
          scrie: {
            ro: '"Atunci definim radicalul acestei matrici, A^(1/2), ca matricea simetrica ce satisface: A^(1/2) A^(1/2) = A".',
            en: '"Atunci definim radicalul acestei matrici, A^(1/2), ca matricea simetrica ce satisface: A^(1/2) A^(1/2) = A" (the square root is defined as the symmetric matrix that satisfies A^(1/2) A^(1/2) = A).',
          },
          corect: {
            ro: 'Definiția trebuie să ceară și ca A^(1/2) să fie pozitiv semidefinită; altfel nu este o singură matrice: [2 1; 1 2] și [1 2; 2 1] au amândouă pătratul [5 4; 4 5].',
            en: 'The definition must also ask A^(1/2) to be positive semidefinite; otherwise there is more than one such matrix: [2 1; 1 2] and [1 2; 2 1] both have the square [5 4; 4 5].',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'VI', titlu: 'Aplicatia V - "radicalul" unei matrice' },
        { doc: 'slide', curs: 'VI', titlu: 'Aplicatia VI - sampling din distributie normala' },
        { doc: 'slide', curs: 'VI', titlu: 'Tema', pentru: { ro: 'Notația A^(−1/2)', en: 'The notation A^(−1/2)' } },
      ],
      cere: ['simetrica_dvs', 'semidefinita', 'simetrica', 'pozitiv_definita', 'cholesky'],
    },
    {
      id: 'echivalenta_ortogonala',
      grup: 'dvs',
      titlu: { ro: 'Matrice ortogonal echivalente', en: 'Orthogonally equivalent matrices' },
      text: {
        ro: 'Două matrice A și B de tip m × n sunt ortogonal echivalente dacă B = TAW, cu T (m × m) și W (n × n) ortogonale. Matricele ortogonal echivalente au aceleași valori singulare: dacă A = UΣVᵀ, atunci B = (TU)Σ(WᵀV)ᵀ este o DVS a lui B. Spre deosebire de asemănarea ortogonală QᵀAQ, folosită la valorile proprii, aici cele două matrice de transformare sunt independente, iar A nu trebuie să fie pătrată; în schimb, valorile proprii ale unei matrice pătrate nu se păstrează, în general. DVS însăși este o echivalență ortogonală, UᵀAV = Σ, iar algoritmul DVS construiește un șir de matrice ortogonal echivalente cu A care tinde la o matrice diagonală. Cu aceeași scriere se găsesc valorile singulare ale unor matrice înrudite: Aᵀ are aceleași valori singulare ca A, αA le are pe |α|σ_i, iar o matrice ortogonală le are pe toate egale cu 1.',
        en: 'Two matrices A and B of type m × n are orthogonally equivalent when B = TAW, with T (m × m) and W (n × n) orthogonal. Orthogonally equivalent matrices have the same singular values: if A = UΣVᵀ, then B = (TU)Σ(WᵀV)ᵀ is an SVD of B. Unlike the orthogonal similarity QᵀAQ, used for eigenvalues, here the two transformation matrices are independent, and A need not be square; on the other hand, the eigenvalues of a square matrix are not preserved, in general. The SVD itself is an orthogonal equivalence, UᵀAV = Σ, and the SVD algorithm builds a sequence of matrices orthogonally equivalent to A that tends to a diagonal matrix. The same way of writing gives the singular values of some related matrices: Aᵀ has the same singular values as A, αA has |α|σ_i, and an orthogonal matrix has all of them equal to 1.',
      },
      formula: 'B = T A W, \\quad T^T T = I_m, \\; W^T W = I_n \\;\\Longrightarrow\\; \\sigma_i(B) = \\sigma_i(A), \\qquad \\sigma_i(A^T) = \\sigma_i(A), \\qquad \\sigma_i(\\alpha A) = |\\alpha|\\, \\sigma_i(A)',
      exemplu: {
        ro: 'Pentru A = diag(2, 1) și T = [0 −1; 1 0], rotația cu 90 de grade: B = TA = [0 −1; 2 0] are valorile singulare 2 și 1, ca A, dar valorile proprii sunt ±i√2, nu 2 și 1.',
        en: 'For A = diag(2, 1) and T = [0 −1; 1 0], the rotation by 90 degrees: B = TA = [0 −1; 2 0] has the singular values 2 and 1, like A, but its eigenvalues are ±i√2, not 2 and 1.',
      },
      greseli: [
        {
          loc: { doc: 'seminar', nr: 5, loc: 'Problema 5.1' },
          scrie: {
            ro: '"P ∈ Rᵐˣⁿ, Q ∈ Rᵐˣᵐ două matrice ortogonale".',
            en: '"P ∈ Rᵐˣⁿ, Q ∈ Rᵐˣᵐ două matrice ortogonale" (P ∈ Rᵐˣⁿ, Q ∈ Rᵐˣᵐ two orthogonal matrices).',
          },
          corect: {
            ro: 'P este din Rᵐˣᵐ și Q din Rⁿˣⁿ: o matrice ortogonală este pătrată, iar altfel produsul PAQ nu este definit.',
            en: 'P is in Rᵐˣᵐ and Q in Rⁿˣⁿ: an orthogonal matrix is square, and otherwise the product PAQ is not defined.',
          },
        },
        {
          loc: { doc: 'seminar', nr: 5, loc: 'Problema 5.5' },
          scrie: {
            ro: '"s_i = √(1 − c_i²) valorile singulare ale matricei R". Pentru invarianța valorilor singulare trimite la "problema rezolvată 4.1".',
            en: '"s_i = √(1 − c_i²) valorile singulare ale matricei R" (s_i = √(1 − c_i²) the singular values of the matrix R). For the invariance of the singular values it points to "problema rezolvată 4.1" (solved problem 4.1).',
          },
          corect: {
            ro: 'Sunt valorile singulare ale lui T, matricea liniilor eliminate, completate cu 0 până la n; ale lui R sunt c_i. Invarianța la transformări ortogonale, pentru care trimite la problema 4.1, este demonstrată în problema 5.1.',
            en: 'They are the singular values of T, the matrix of the removed rows, filled with 0 up to n of them; those of R are c_i. The invariance under orthogonal transformations, for which it refers to problem 4.1, is proved in problem 5.1.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'VI', titlu: 'Algoritmul DVS' },
        { doc: 'slide', curs: 'VI', titlu: 'DVS' },
        { doc: 'carte', loc: 'Definiția 5.2' },
        { doc: 'carte', loc: 'Problema 5.3' },
        { doc: 'carte', loc: 'Problema 5.7' },
        { doc: 'seminar', nr: 5, loc: 'Problema 5.1' },
        { doc: 'seminar', nr: 5, loc: 'Problema 5.5' },
        { doc: 'seminar', nr: 5, loc: 'Problema 5.9' },
        { doc: 'seminar', nr: 5, loc: 'Problema 5.18' },
      ],
      cere: ['dvs', 'ortogonala', 'valoare_proprie', 'asemanare'],
    },
    {
      id: 'norme_dvs',
      grup: 'dvs',
      titlu: { ro: 'Norme exprimate prin valorile singulare', en: 'Norms expressed through the singular values' },
      text: {
        ro: 'Normele unei matrice care nu se schimbă la înmulțirea cu matrice ortogonale se exprimă prin valorile singulare. Norma spectrală este cea mai mare valoare singulară, ‖A‖₂ = σ_1, iar norma Frobenius este radicalul din suma pătratelor lor, ‖A‖_F = √(σ_1² + ... + σ_r²). De aici ‖A‖₂ ≤ ‖A‖_F ≤ √r ‖A‖₂, cu r rangul lui A. Amândouă fac parte din familia normelor Schatten, |A|_p = (σ_1ᵖ + ... + σ_rᵖ)^(1/p) cu p ≥ 1: p = 2 dă norma Frobenius, p = ∞ (la limită) norma spectrală, iar p = 1 norma nucleară, suma valorilor singulare. Norma Schatten se notează aici |A|_p, ca să nu se confunde cu norma indusă ‖A‖_p: |A|_2 este norma Frobenius, pe când ‖A‖₂ este norma spectrală. Normele induse ‖A‖₁ și ‖A‖_∞ se pot schimba la înmulțirea cu matrice ortogonale, deci nu se pot exprima prin valorile singulare.',
        en: 'The norms of a matrix that do not change under multiplication by orthogonal matrices are expressed through the singular values. The spectral norm is the largest singular value, ‖A‖₂ = σ_1, and the Frobenius norm is the square root of the sum of their squares, ‖A‖_F = √(σ_1² + ... + σ_r²). Hence ‖A‖₂ ≤ ‖A‖_F ≤ √r ‖A‖₂, with r the rank of A. Both belong to the family of Schatten norms, |A|_p = (σ_1ᵖ + ... + σ_rᵖ)^(1/p) with p ≥ 1: p = 2 gives the Frobenius norm, p = ∞ (in the limit) the spectral norm, and p = 1 the nuclear norm, the sum of the singular values. The Schatten norm is written here |A|_p, so as not to be confused with the induced norm ‖A‖_p: |A|_2 is the Frobenius norm, whereas ‖A‖₂ is the spectral norm. The induced norms ‖A‖₁ and ‖A‖_∞ can change under multiplication by orthogonal matrices, so they cannot be expressed through the singular values.',
      },
      formula: '\\|A\\|_2 = \\sigma_1, \\qquad \\|A\\|_F = \\sqrt{\\sigma_1^2 + \\cdots + \\sigma_r^2}, \\qquad \\|A\\|_2 \\le \\|A\\|_F \\le \\sqrt{r}\\, \\|A\\|_2, \\qquad |A|_p = \\Bigl(\\sum_{i=1}^{r} \\sigma_i^p\\Bigr)^{1/p}, \\;\\; p \\ge 1',
      exemplu: {
        ro: 'A = [1.6 0.36 0.48; −1.2 0.48 0.64] are valorile singulare 2 și 1: ‖A‖₂ = 2 și ‖A‖_F = √(4 + 1) = √5 ≈ 2.24; suma pătratelor elementelor ei este tot 5. Se verifică 2 ≤ 2.24 ≤ √2 · 2 ≈ 2.83. Matricea unitate de ordin 2 și matricea ortogonală (1/√2) · [1 −1; 1 1] au aceleași valori singulare, 1 și 1, dar normele lor 1 și ∞ sunt 1 la prima și √2 la a doua.',
        en: 'A = [1.6 0.36 0.48; −1.2 0.48 0.64] has the singular values 2 and 1: ‖A‖₂ = 2 and ‖A‖_F = √(4 + 1) = √5 ≈ 2.24; the sum of the squares of its entries is 5 as well. One checks 2 ≤ 2.24 ≤ √2 · 2 ≈ 2.83. The identity matrix of order 2 and the orthogonal matrix (1/√2) · [1 −1; 1 1] have the same singular values, 1 and 1, but their norms 1 and ∞ are 1 for the first and √2 for the second.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'VI', titlu: 'Utilizari ale DVS - 1' },
          scrie: {
            ro: '"definim ‖A‖_p = (Σ_(i=1:r) σ_iᵖ)^(1/p)", fără condiție pe p, apoi "‖A‖₂ = √(σ_1² + ... + σ_r²) = ‖A‖_F" și "‖A‖_∞ = σ_1 = ‖A‖₂".',
            en: '"definim ‖A‖_p = (Σ_(i=1:r) σ_iᵖ)^(1/p)" (we define ‖A‖_p), with no condition on p, then "‖A‖₂ = √(σ_1² + ... + σ_r²) = ‖A‖_F" and "‖A‖_∞ = σ_1 = ‖A‖₂".',
          },
          corect: {
            ro: 'Semnul ‖A‖₂ are aici două înțelesuri: norma Frobenius în prima relație și norma spectrală în a doua. Norma Schatten cere alt semn, de exemplu |A|_p: |A|_2 = ‖A‖_F, |A|_∞ = ‖A‖₂. Ea este o normă numai pentru p ≥ 1: pentru p = 1/2, |diag(1, 0) + diag(0, 1)|_p = 4, iar suma celor două valori este 2.',
            en: 'The symbol ‖A‖₂ has two meanings here: the Frobenius norm in the first relation and the spectral norm in the second. The Schatten norm needs another symbol, for example |A|_p: |A|_2 = ‖A‖_F, |A|_∞ = ‖A‖₂. It is a norm only for p ≥ 1: for p = 1/2, |diag(1, 0) + diag(0, 1)|_p = 4, while the sum of the two values is 2.',
          },
        },
        {
          loc: { doc: 'seminar', nr: 5, loc: 'secțiunea 5.1' },
          scrie: {
            ro: '"σ_1 = ‖A‖₂ = max‖Ax‖₂ = ‖x‖ = 1".',
            en: '"σ_1 = ‖A‖₂ = max‖Ax‖₂ = ‖x‖ = 1".',
          },
          corect: {
            ro: 'σ_1 = ‖A‖₂ este maximul lui ‖Ax‖₂ pentru ‖x‖ = 1: condiția de sub max a fost tipărită ca o egalitate.',
            en: 'σ_1 = ‖A‖₂ is the maximum of ‖Ax‖₂ for ‖x‖ = 1: the condition under max was printed as an equality.',
          },
        },
        {
          loc: { doc: 'seminar', nr: 5, loc: 'Problema 5.2' },
          scrie: {
            ro: '"‖A‖_F = ‖Σ‖_F = √(σ_1² + σ_1² + ... + σ_r²)".',
            en: '"‖A‖_F = ‖Σ‖_F = √(σ_1² + σ_1² + ... + σ_r²)".',
          },
          corect: {
            ro: 'Al doilea termen este σ_2²: pentru valorile singulare 2 și 1 norma este √5, nu √8.',
            en: 'The second term is σ_2²: for the singular values 2 and 1 the norm is √5, not √8.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'VI', titlu: 'Utilizari ale DVS - 1' },
        { doc: 'slide', curs: 'VI', titlu: 'DVS' },
        { doc: 'slide', curs: 'VI', titlu: 'Comenzi Matlab ce utilizeaza DVS' },
        { doc: 'carte', loc: 'Propozițiile 5.3 și 5.4' },
        { doc: 'seminar', nr: 5, loc: 'secțiunea 5.1' },
        { doc: 'seminar', nr: 5, loc: 'Problema 5.2' },
        { doc: 'slide', curs: 'VI', titlu: 'DVS', pentru: EXEMPLUL },
      ],
      cere: ['dvs', 'norma_matriceala', 'norma', 'echivalenta_ortogonala'],
    },
    {
      id: 'norma_nucleara',
      grup: 'dvs',
      titlu: { ro: 'Norma nucleară', en: 'The nuclear norm' },
      text: {
        ro: 'Norma nucleară a unei matrice este suma valorilor ei singulare: ‖A‖_* = σ_1 + ... + σ_r. Este norma Schatten cu p = 1; se mai numește norma urmă și se mai notează ‖A‖_tr. Ca toate normele Schatten, nu se schimbă la înmulțirea cu matrice ortogonale. Rangul numără valorile singulare nenule, iar norma nucleară le adună, la fel cum norma 1 adună modulele componentelor unui vector în loc să numere componentele nenule. O funcție f este convexă dacă f(tX + (1 − t)Y) ≤ t f(X) + (1 − t) f(Y) pentru orice X, Y și orice t între 0 și 1; dacă o astfel de funcție se minimizează cu restricții liniare, orice minim local este și minim global. Rangul nu este o funcție convexă, pe când norma nucleară, fiind o normă, este. Când se caută o matrice X de rang minim cu restricții liniare, de exemplu cu unele elemente date, ca la completarea de matrice, înlocuirea rangului cu norma nucleară dă deci o problemă convexă. Înlocuirea se numește relaxare convexă; soluția ei nu are întotdeauna rangul minim. Problema obținută se poate scrie ca una de programare semidefinită (SDP): minimul unei funcții liniare, cu restricții liniare și cu condiția ca o matrice formată din necunoscute să fie pozitiv semidefinită.',
        en: 'The nuclear norm of a matrix is the sum of its singular values: ‖A‖_* = σ_1 + ... + σ_r. It is the Schatten norm with p = 1; it is also called the trace norm and also written ‖A‖_tr. Like all Schatten norms, it does not change under multiplication by orthogonal matrices. The rank counts the nonzero singular values, and the nuclear norm adds them, just as the 1-norm adds the absolute values of the components of a vector instead of counting the nonzero components. A function f is convex if f(tX + (1 − t)Y) ≤ t f(X) + (1 − t) f(Y) for all X, Y and every t between 0 and 1; if such a function is minimized under linear constraints, every local minimum is a global minimum as well. The rank is not a convex function, whereas the nuclear norm, being a norm, is. When a matrix X of minimal rank is sought under linear constraints, for example with some of its entries given, as in matrix completion, replacing the rank with the nuclear norm therefore gives a convex problem. The replacement is called convex relaxation; its solution does not always have the minimal rank. The resulting problem can be written as a semidefinite program (SDP): the minimum of a linear function, under linear constraints and with the condition that a matrix built from the unknowns be positive semidefinite.',
      },
      formula: '\\|A\\|_* = \\sum_{i=1}^{r} \\sigma_i = |A|_1 = \\|A\\|_{\\mathrm{tr}}',
      exemplu: {
        ro: 'A = [1.6 0.36 0.48; −1.2 0.48 0.64], cu valorile singulare 2 și 1, are ‖A‖_* = 2 + 1 = 3. Cu t = 1/2, o funcție convexă nu depășește, în media a două puncte, media valorilor ei din cele două puncte. Rangul nu are această proprietate: diag(1, 0) și diag(0, 1) au rangul 1, dar media lor, diag(0.5, 0.5), are rangul 2. Norma nucleară a mediei este 1, cât media normelor nucleare.',
        en: 'A = [1.6 0.36 0.48; −1.2 0.48 0.64], with the singular values 2 and 1, has ‖A‖_* = 2 + 1 = 3. With t = 1/2, a convex function does not exceed, at the mean of two points, the mean of its values at the two points. The rank does not have this property: diag(1, 0) and diag(0, 1) have rank 1, but their mean, diag(0.5, 0.5), has rank 2. The nuclear norm of the mean is 1, the same as the mean of the nuclear norms.',
      },
      sursa: [
        { doc: 'slide', curs: 'VI', titlu: 'Aplicatia II: matrix completion' },
        { doc: 'slide', curs: 'VI', titlu: 'Utilizari ale DVS - 1' },
        { doc: 'slide', curs: 'I', titlu: 'Aplicatia DVS 3: matrix completion' },
        { doc: 'slide', curs: 'IV', titlu: 'Matrix completion' },
        { doc: 'carte', loc: 'Propoziția 5.4' },
        { doc: 'slide', curs: 'VI', titlu: 'DVS', pentru: EXEMPLUL },
      ],
      cere: ['norme_dvs', 'dvs', 'rang', 'norma_p', 'solutie_rara', 'semidefinita'],
    },
    {
      id: 'conditionare_dvs',
      grup: 'dvs',
      titlu: { ro: 'Numărul de condiționare și distanța până la singularitate', en: 'The condition number and the distance to singularity' },
      text: {
        ro: 'Pentru o matrice pătrată nesingulară A de ordin n, valorile singulare ale inversei sunt inversele valorilor singulare ale lui A, deci ‖A⁻¹‖₂ = 1/σ_n. Numărul de condiționare κ(A) = ‖A‖ ‖A⁻¹‖, calculat în norma 2 și notat κ₂(A), este așadar raportul dintre cea mai mare și cea mai mică valoare singulară: κ₂(A) = σ_1/σ_n. Geometric, el arată cât de turtit este elipsoidul în care A duce sfera unitate. Valoarea singulară cea mai mică, σ_n, este distanța, în norma spectrală, de la A la cea mai apropiată matrice singulară: o matrice singulară X duce în 0 un vector x de normă 1, deci ‖A − X‖₂ ≥ ‖(A − X)x‖ = ‖Ax‖ ≥ σ_n, iar A − σ_n u_nv_nᵀ este singulară, pentru că duce v_n în 0, și se află chiar la distanța σ_n. Raportată la ‖A‖₂ = σ_1, distanța este 1/κ₂(A), deci o matrice rău condiționată, adică având κ₂(A) mare, este aproape singulară. Determinantul și valorile proprii nu măsoară această apropiere, cum se vede în exemplu. Pentru o matrice dreptunghiulară de tip m × n și de rang n, același raport σ_1/σ_n este numărul de condiționare ‖A‖₂ ‖A⁺‖₂ de la cele mai mici pătrate, pentru că ‖A⁺‖₂ = 1/σ_n.',
        en: 'For a square nonsingular matrix A of order n, the singular values of the inverse are the reciprocals of the singular values of A, hence ‖A⁻¹‖₂ = 1/σ_n. The condition number κ(A) = ‖A‖ ‖A⁻¹‖, computed in the 2-norm and written κ₂(A), is therefore the ratio of the largest to the smallest singular value: κ₂(A) = σ_1/σ_n. Geometrically, it shows how flat the ellipsoid is into which A takes the unit sphere. The smallest singular value, σ_n, is the distance, in the spectral norm, from A to the nearest singular matrix: a singular matrix X takes a vector x of norm 1 to 0, so ‖A − X‖₂ ≥ ‖(A − X)x‖ = ‖Ax‖ ≥ σ_n, and A − σ_n u_nv_nᵀ is singular, because it takes v_n to 0, and lies exactly at the distance σ_n. Relative to ‖A‖₂ = σ_1, the distance is 1/κ₂(A), so an ill-conditioned matrix, that is one with a large κ₂(A), is nearly singular. The determinant and the eigenvalues do not measure this closeness, as the example shows. For a rectangular matrix of type m × n and of rank n, the same ratio σ_1/σ_n is the condition number ‖A‖₂ ‖A⁺‖₂ of least squares, because ‖A⁺‖₂ = 1/σ_n.',
      },
      formula: '\\kappa_2(A) = \\|A\\|_2\\, \\|A^{-1}\\|_2 = \\frac{\\sigma_1}{\\sigma_n}, \\qquad \\min_{\\det X = 0} \\|A - X\\|_2 = \\sigma_n',
      exemplu: {
        ro: 'Matricea superior triunghiulară de ordin n cu 1 pe diagonală și −1 deasupra ei are determinantul 1 și toate valorile proprii egale cu 1, oricare ar fi n. Totuși, dacă elementul din colțul din stânga jos se schimbă din 0 în −1/2ⁿ⁻², matricea devine singulară, deci σ_n ≤ 1/2ⁿ⁻². Pentru n = 10, cea mai mică valoare singulară este ≈ 0.0029, sub marginea 1/256 ≈ 0.0039, iar κ₂(A) ≈ 1918.',
        en: 'The upper triangular matrix of order n with 1 on the diagonal and −1 above it has determinant 1 and all its eigenvalues equal to 1, whatever n is. Yet, if the entry in the bottom left corner is changed from 0 to −1/2ⁿ⁻², the matrix becomes singular, so σ_n ≤ 1/2ⁿ⁻². For n = 10, the smallest singular value is ≈ 0.0029, below the bound 1/256 ≈ 0.0039, and κ₂(A) ≈ 1918.',
      },
      sursa: [
        { doc: 'slide', curs: 'VI', titlu: 'Comenzi Matlab ce utilizeaza DVS' },
        { doc: 'slide', curs: 'VI', titlu: 'Aplicatiile DVS - rangul numeric' },
        { doc: 'slide', curs: 'I', titlu: 'Aplicatia DVS 2 - descompunerea valorilor singulare' },
        { doc: 'carte', loc: 'secțiunea 5.2.3' },
        { doc: 'seminar', nr: 5, loc: 'Problema 5.2' },
        { doc: 'carte', loc: 'Exemplul 5.5', pentru: EXEMPLUL },
      ],
      cere: ['dvs', 'vectori_singulari', 'conditionare', 'norme_dvs', 'geometrie_dvs', 'conditionare_cmmp', 'determinant'],
    },
    {
      id: 'pseudoinversa_dvs',
      grup: 'dvs',
      titlu: { ro: 'Pseudoinversa în cazul general (Moore-Penrose)', en: 'The pseudoinverse in the general case (Moore-Penrose)' },
      text: {
        ro: 'Pseudoinversa unei matrice A de tip m × n, de orice rang, este matricea X de tip n × m care îndeplinește cele patru condiții Moore-Penrose: AXA = A, XAX = X, iar AX și XA sunt simetrice. Orice matrice are exact o pseudoinversă, notată A⁺ (se întâlnesc și notațiile A^# și A†), iar DVS o dă direct: A⁺ = VΣ⁺Uᵀ, unde Σ⁺, de tip n × m, are pe diagonală 1/σ_1, ..., 1/σ_r și 0 în rest. Σ⁺ ține locul lui Σ⁻¹, care există doar când A este pătrată și nesingulară. Ca sumă, A⁺ = (1/σ_1) v_1u_1ᵀ + ... + (1/σ_r) v_ru_rᵀ: se inversează doar valorile singulare nenule, iar vectorii singulari la stânga și la dreapta își schimbă rolurile. Când rangul este maxim, formula dă aceleași matrice ca formulele directe: (AᵀA)⁻¹Aᵀ pentru A monică, Aᵀ(AAᵀ)⁻¹ pentru A epică și A⁻¹ pentru A inversabilă; ea rămâne valabilă și când rangul nu este maxim. Pseudoinversa are și o proprietate de minim: dintre toate matricele X care fac ‖AX − I_m‖_F minimă, A⁺ are cea mai mică normă Frobenius. În calcul, valorile singulare aflate sub o toleranță se consideră nule; altfel împărțirea la ele ar amplifica erorile.',
        en: 'The pseudoinverse of a matrix A of type m × n, of any rank, is the matrix X of type n × m that fulfils the four Moore-Penrose conditions: AXA = A, XAX = X, and AX and XA are symmetric. Every matrix has exactly one pseudoinverse, written A⁺ (the notations A^# and A† are also met), and the SVD gives it directly: A⁺ = VΣ⁺Uᵀ, where Σ⁺, of type n × m, has 1/σ_1, ..., 1/σ_r on its diagonal and 0 elsewhere. Σ⁺ takes the place of Σ⁻¹, which exists only when A is square and nonsingular. As a sum, A⁺ = (1/σ_1) v_1u_1ᵀ + ... + (1/σ_r) v_ru_rᵀ: only the nonzero singular values are inverted, and the left and right singular vectors swap roles. When the rank is full, the formula gives the same matrices as the direct formulas: (AᵀA)⁻¹Aᵀ for A monic, Aᵀ(AAᵀ)⁻¹ for A epic and A⁻¹ for A invertible; it stays valid when the rank is not full. The pseudoinverse also has a minimum property: among all the matrices X that make ‖AX − I_m‖_F minimal, A⁺ has the smallest Frobenius norm. In computation, the singular values below a tolerance are taken as zero; otherwise dividing by them would amplify the errors.',
      },
      formula: 'A^+ = V \\Sigma^+ U^T = \\sum_{i=1}^{r} \\frac{1}{\\sigma_i}\\, v_i u_i^T, \\qquad \\Sigma^+ = \\begin{bmatrix} \\Sigma_1^{-1} & 0 \\\\ 0 & 0 \\end{bmatrix} \\in \\mathbb{R}^{n \\times m}, \\qquad A X A = A, \\;\\; X A X = X, \\;\\; (AX)^T = AX, \\;\\; (XA)^T = XA',
      exemplu: {
        ro: 'A = [1 1; 1 1] are rangul 1, σ_1 = 2 și u_1 = v_1 = (1, 1)/√2. Atunci A⁺ = (1/2) v_1u_1ᵀ = [1/4 1/4; 1/4 1/4]; formulele cu (AᵀA)⁻¹ și (AAᵀ)⁻¹ nu se pot aplica, pentru că AᵀA și AAᵀ sunt singulare. Verificare: AA⁺ = [1/2 1/2; 1/2 1/2] și AA⁺A = A.',
        en: 'A = [1 1; 1 1] has rank 1, σ_1 = 2 and u_1 = v_1 = (1, 1)/√2. Then A⁺ = (1/2) v_1u_1ᵀ = [1/4 1/4; 1/4 1/4]; the formulas with (AᵀA)⁻¹ and (AAᵀ)⁻¹ cannot be applied, because AᵀA and AAᵀ are singular. Check: AA⁺ = [1/2 1/2; 1/2 1/2] and AA⁺A = A.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'I', titlu: 'Aplicatii - descompunerea valorilor singulare' },
          scrie: {
            ro: '"Pseudo-inversa unei matrici oarecare": "A† = VΣ⁻¹Uᵀ".',
            en: '"Pseudo-inversa unei matrici oarecare" (the pseudoinverse of an arbitrary matrix): "A† = VΣ⁻¹Uᵀ".',
          },
          corect: {
            ro: 'Este A⁺ = VΣ⁺Uᵀ, unde Σ⁺, de tip n × m, are pe diagonală 1/σ_1, ..., 1/σ_r și 0 în rest. Σ⁻¹ există doar pentru A pătrată și nesingulară.',
            en: 'It is A⁺ = VΣ⁺Uᵀ, where Σ⁺, of type n × m, has 1/σ_1, ..., 1/σ_r on the diagonal and 0 elsewhere. Σ⁻¹ exists only for a square nonsingular A.',
          },
        },
        {
          loc: { doc: 'carte', loc: 'relația (5.55)' },
          scrie: {
            ro: '"A⁺ = U_1Σ_1⁻¹V_1ᴴ".',
            en: '"A⁺ = U_1Σ_1⁻¹V_1ᴴ".',
          },
          corect: {
            ro: 'A⁺ = V_1Σ_1⁻¹U_1ᴴ, cum arată și suma v_ju_jᴴ/σ_j din aceeași relație. Pentru A de tip 5 × 3, A⁺ este de tip 3 × 5, iar forma tipărită dă o matrice 5 × 3.',
            en: 'A⁺ = V_1Σ_1⁻¹U_1ᴴ, as the sum of v_ju_jᴴ/σ_j in the same relation shows. For A of type 5 × 3, A⁺ is of type 3 × 5, while the printed form gives a 5 × 3 matrix.',
          },
        },
        {
          loc: { doc: 'carte', loc: 'Propoziția 5.5' },
          scrie: {
            ro: '"‖X‖_F = ‖[Σ_1⁻¹ 0; Y_12 Y_22]‖_F".',
            en: '"‖X‖_F = ‖[Σ_1⁻¹ 0; Y_12 Y_22]‖_F".',
          },
          corect: {
            ro: 'Pe linia a doua este Y_21, cum scrie relația dinainte, X = V[Σ_1⁻¹ 0; Y_21 Y_22]Uᴴ.',
            en: 'The second row has Y_21, as in the relation before it, X = V[Σ_1⁻¹ 0; Y_21 Y_22]Uᴴ.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'VI', titlu: 'Utilizari ale DVS - 2' },
        { doc: 'slide', curs: 'I', titlu: 'Aplicatii - descompunerea valorilor singulare' },
        { doc: 'carte', loc: 'Definiția 5.4' },
        { doc: 'carte', loc: 'Teorema 5.6' },
        { doc: 'carte', loc: 'Propoziția 5.5' },
        { doc: 'carte', loc: 'relația (5.55)' },
        { doc: 'carte', loc: 'Observația 5.7' },
        { doc: 'seminar', nr: 5, loc: 'secțiunea 5.1' },
      ],
      cere: ['dvs', 'suma_rang1_dvs', 'pseudoinversa', 'monica_epica', 'simetrica', 'norme_dvs'],
    },
    {
      id: 'subspatii_dvs',
      grup: 'dvs',
      titlu: { ro: 'Baze ortonormale și proiectori din DVS', en: 'Orthonormal bases and projectors from the SVD' },
      text: {
        ro: 'Pentru o matrice A de tip m × n, coloanele lui U și ale lui V dau baze ortonormale ale celor patru subspații legate de A: Im A, Ker Aᵀ, Im Aᵀ și Ker A. Cu r = rang A, se notează U_1 = U(:, 1 : r) și V_1 = V(:, 1 : r) primele r coloane, iar U_2 = U(:, r + 1 : m) și V_2 = V(:, r + 1 : n) coloanele rămase. Coloanele lui U_1 formează o bază a lui Im A, iar ale lui U_2 o bază a lui Ker Aᵀ; coloanele lui V_1 formează o bază a lui Im Aᵀ, iar ale lui V_2 o bază a lui Ker A. Din ele se scriu direct proiectorii ortogonali: P_1 = U_1U_1ᵀ = AA⁺ pe Im A, P_2 = U_2U_2ᵀ = I_m − AA⁺ pe Ker Aᵀ, P_3 = V_1V_1ᵀ = A⁺A pe Im Aᵀ și P_4 = V_2V_2ᵀ = I_n − A⁺A pe Ker A. Formula P = WWᵀ dă proiectorul ortogonal pe Im W doar când coloanele lui W sunt ortonormale; nu este destul să fie perpendiculare două câte două, ele trebuie să aibă și norma 1. Spre deosebire de bazele luate din factorizarea QR, care cer ca A să fie monică, acestea există pentru orice rang.',
        en: 'For a matrix A of type m × n, the columns of U and of V give orthonormal bases of the four subspaces tied to A: Im A, Ker Aᵀ, Im Aᵀ and Ker A. With r = rank A, let U_1 = U(:, 1 : r) and V_1 = V(:, 1 : r) denote the first r columns, and U_2 = U(:, r + 1 : m) and V_2 = V(:, r + 1 : n) the remaining ones. The columns of U_1 form a basis of Im A, and those of U_2 a basis of Ker Aᵀ; the columns of V_1 form a basis of Im Aᵀ, and those of V_2 a basis of Ker A. The orthogonal projectors are written directly from them: P_1 = U_1U_1ᵀ = AA⁺ onto Im A, P_2 = U_2U_2ᵀ = I_m − AA⁺ onto Ker Aᵀ, P_3 = V_1V_1ᵀ = A⁺A onto Im Aᵀ and P_4 = V_2V_2ᵀ = I_n − A⁺A onto Ker A. The formula P = WWᵀ gives the orthogonal projector onto Im W only when the columns of W are orthonormal; it is not enough for them to be pairwise perpendicular, they must also have norm 1. Unlike the bases taken from the QR factorization, which need A to be monic, these exist for every rank.',
      },
      formula: '\\mathrm{Im}\\,A = \\mathrm{Im}\\,U_1, \\quad \\mathrm{Ker}\\,A^T = \\mathrm{Im}\\,U_2, \\quad \\mathrm{Im}\\,A^T = \\mathrm{Im}\\,V_1, \\quad \\mathrm{Ker}\\,A = \\mathrm{Im}\\,V_2, \\qquad P_1 = U_1 U_1^T = A A^+, \\quad P_3 = V_1 V_1^T = A^+ A',
      exemplu: {
        ro: 'A = [0.96 1.28; 0.6912 0.9216; 0.2016 0.2688] are valorile singulare 2 și 0, cu u_1 = (0.8, 0.576, 0.168) și v_1 = (0.6, 0.8), deci rangul 1. Im A este dreapta lui u_1, Ker A este dreapta lui v_2 = (−0.8, 0.6), iar proiectorul pe Im Aᵀ este P_3 = v_1v_1ᵀ = [0.36 0.48; 0.48 0.64].',
        en: 'A = [0.96 1.28; 0.6912 0.9216; 0.2016 0.2688] has the singular values 2 and 0, with u_1 = (0.8, 0.576, 0.168) and v_1 = (0.6, 0.8), hence rank 1. Im A is the line of u_1, Ker A is the line of v_2 = (−0.8, 0.6), and the projector onto Im Aᵀ is P_3 = v_1v_1ᵀ = [0.36 0.48; 0.48 0.64].',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'VI', titlu: 'Utilizari ale DVS - 3' },
          scrie: {
            ro: '"Σ(1 : r, 1 : r)V(:, 1 : r) este epica".',
            en: '"Σ(1 : r, 1 : r)V(:, 1 : r) este epica" (Σ(1 : r, 1 : r)V(:, 1 : r) is epic).',
          },
          corect: {
            ro: 'Epică este Σ(1 : r, 1 : r)V(:, 1 : r)ᵀ. Fără transpunere, pentru r < n, produsul nu este definit.',
            en: 'Epic is Σ(1 : r, 1 : r)V(:, 1 : r)ᵀ. Without the transpose, for r < n, the product is not defined.',
          },
        },
        {
          loc: { doc: 'carte', loc: 'Propoziția 5.6' },
          scrie: {
            ro: '"Σ = UAVᴴ". Mai jos, complementul ortogonal al lui Im U_1 este luat în Cⁿ.',
            en: '"Σ = UAVᴴ". Further on, the orthogonal complement of Im U_1 is taken in Cⁿ.',
          },
          corect: {
            ro: 'Este Σ = UᴴAV, iar complementul este în Cᵐ, unde sunt coloanele lui U.',
            en: 'It is Σ = UᴴAV, and the complement is in Cᵐ, where the columns of U are.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'VI', titlu: 'Utilizari ale DVS - 3' },
        { doc: 'carte', loc: 'Propoziția 5.6' },
        { doc: 'carte', loc: 'Teorema 5.7' },
        { doc: 'carte', loc: 'relația (5.61)' },
        { doc: 'seminar', nr: 5, loc: 'secțiunea 5.1' },
        { doc: 'seminar', nr: 5, loc: 'Problema 5.19' },
        { doc: 'carte', loc: 'Exemplul 5.2', pentru: EXEMPLUL },
      ],
      cere: ['dvs', 'vectori_singulari', 'imagine_nucleu', 'ortonormali', 'proiector', 'pseudoinversa_dvs', 'baze_qr', 'monica_epica'],
    },
    {
      id: 'minimax_singulare',
      grup: 'dvs',
      titlu: { ro: 'Caracterizarea minimax și separarea valorilor singulare', en: 'The minimax characterization and the separation of the singular values' },
      text: {
        ro: 'Teorema Courant-Fischer, care descrie valorile proprii ale unei matrice simetrice prin minime și maxime luate pe subspații, are un corespondent pentru valorile singulare ale unei matrice A de tip m × n. El se obține aplicând teorema matricei AᵀA, pentru că ‖Ax‖² = xᵀ(AᵀA)x. Fie k între 1 și min(m, n). Pentru fiecare subspațiu de dimensiune k al lui Rⁿ se ia minimul raportului ‖Ax‖/‖x‖ pe vectorii lui nenuli; σ_k este cel mai mare dintre aceste minime. Totodată, pentru fiecare subspațiu de dimensiune n − k + 1 se ia maximul raportului; σ_k este cel mai mic dintre aceste maxime. Din teoremă rezultă separarea: dacă A_k este matricea formată din primele k coloane ale lui A, cu k < min(m, n), între două valori singulare consecutive ale matricei formate din primele k + 1 coloane se află una a lui A_k. Adăugarea unei coloane nu poate deci micșora cea mai mare valoare singulară și, cât timp k < min(m, n), nu o poate mări pe cea mai mică.',
        en: 'The Courant-Fischer theorem, which describes the eigenvalues of a symmetric matrix through minima and maxima taken over subspaces, has a counterpart for the singular values of a matrix A of type m × n. It is obtained by applying the theorem to the matrix AᵀA, because ‖Ax‖² = xᵀ(AᵀA)x. Let k be between 1 and min(m, n). For each subspace of dimension k of Rⁿ one takes the minimum of the ratio ‖Ax‖/‖x‖ over its nonzero vectors; σ_k is the largest of these minima. At the same time, for each subspace of dimension n − k + 1 one takes the maximum of the ratio; σ_k is the smallest of these maxima. The separation follows from the theorem: if A_k is the matrix made of the first k columns of A, with k < min(m, n), between two consecutive singular values of the matrix made of the first k + 1 columns there is one of A_k. Adding a column therefore cannot decrease the largest singular value and, as long as k < min(m, n), cannot increase the smallest one.',
      },
      formula: '\\sigma_k = \\max_{\\dim \\mathcal{V} = k} \\; \\min_{x \\in \\mathcal{V},\\, x \\neq 0} \\frac{\\|Ax\\|}{\\|x\\|} = \\min_{\\dim \\mathcal{V} = n - k + 1} \\; \\max_{x \\in \\mathcal{V},\\, x \\neq 0} \\frac{\\|Ax\\|}{\\|x\\|}, \\qquad \\sigma_1(A_{k+1}) \\ge \\sigma_1(A_k) \\ge \\sigma_2(A_{k+1}) \\ge \\cdots \\ge \\sigma_k(A_k) \\ge \\sigma_{k+1}(A_{k+1})',
      exemplu: {
        ro: 'Pentru A = diag(3, 1) și k = 1: pe fiecare dreaptă prin origine raportul este constant, iar cea mai mare valoare a lui, 3 = σ_1, se obține pe dreapta lui (1, 0). A doua formă ia subspațiile de dimensiune n − k + 1 = 2, deci doar tot planul, unde maximul raportului este tot 3. Separarea, pentru A = [1 1; 0 1]: A_1 = [1; 0] are valoarea singulară 1, iar A are 1.618 și 0.618, cu 1.618 ≥ 1 ≥ 0.618.',
        en: 'For A = diag(3, 1) and k = 1: on each line through the origin the ratio is constant, and its largest value, 3 = σ_1, is obtained on the line of (1, 0). The second form takes the subspaces of dimension n − k + 1 = 2, that is only the whole plane, where the maximum of the ratio is again 3. The separation, for A = [1 1; 0 1]: A_1 = [1; 0] has the singular value 1, and A has 1.618 and 0.618, with 1.618 ≥ 1 ≥ 0.618.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'VI', titlu: 'Conditionarea valorilor singulare' },
          scrie: {
            ro: '"min_(dim Υ = n − k) max_(x ∈ Υ) ‖Ax‖/‖x‖". La fel scrie cartea cursului.',
            en: '"min_(dim Υ = n − k) max_(x ∈ Υ) ‖Ax‖/‖x‖". The course book writes the same.',
          },
          corect: {
            ro: 'Dimensiunea este n − k + 1. Pentru diag(3, 1) și k = 1, cu n − k ar ieși 1 = σ_2, nu σ_1 = 3.',
            en: 'The dimension is n − k + 1. For diag(3, 1) and k = 1, n − k would give 1 = σ_2, not σ_1 = 3.',
          },
        },
        {
          loc: { doc: 'slide', curs: 'VI', titlu: 'Conditionarea valorilor singulare' },
          scrie: {
            ro: '"Courant-Fisher" și "σ_k(A) + σ_1E".',
            en: '"Courant-Fisher" and "σ_k(A) + σ_1E".',
          },
          corect: {
            ro: 'Este teorema Courant-Fischer, iar marginea este σ_k(A) + σ_1(E).',
            en: 'It is the Courant-Fischer theorem, and the bound is σ_k(A) + σ_1(E).',
          },
        },
        {
          loc: { doc: 'carte', loc: 'Teorema 5.11' },
          scrie: {
            ro: '"adăugarea unei coloane sau unei linii la o matrice dată are ca efect creșterea valorii singulare maxime (i.e. a normei spectrale) și scăderea valorii singulare minime".',
            en: '"adăugarea unei coloane sau unei linii la o matrice dată are ca efect creșterea valorii singulare maxime (i.e. a normei spectrale) și scăderea valorii singulare minime" (adding a column or a row to a given matrix increases the largest singular value and decreases the smallest one).',
          },
          corect: {
            ro: 'Cea maximă nu scade. Cea minimă nu poate crește cât timp numărul coloanelor (liniilor) de la care se pornește este mai mic decât min(m, n), cu m × n tipul matricei întregi; altfel poate: de la [1] la [1; 1] ea crește de la 1 la √2.',
            en: 'The largest one does not decrease. The smallest one cannot increase as long as the number of columns (rows) one starts from is smaller than min(m, n), with m × n the type of the whole matrix; otherwise it can: from [1] to [1; 1] it grows from 1 to √2.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'VI', titlu: 'Conditionarea valorilor singulare' },
        { doc: 'carte', loc: 'Teorema 5.10' },
        { doc: 'carte', loc: 'Teorema 5.11' },
      ],
      cere: ['dvs', 'geometrie_dvs', 'valori_proprii_dvs', 'baza', 'courant_fischer', 'separare_valori_proprii'],
    },
    {
      id: 'perturbatii_singulare',
      grup: 'dvs',
      titlu: { ro: 'Condiționarea valorilor singulare', en: 'Conditioning of the singular values' },
      text: {
        ro: 'Valorile singulare sunt bine condiționate: dacă la A se adună o matrice de perturbații E, fiecare valoare singulară se schimbă cu cel mult norma spectrală a lui E, |σ_k(A + E) − σ_k(A)| ≤ ‖E‖₂. În plus, suma pătratelor tuturor schimbărilor nu depășește pătratul normei Frobenius a lui E. Marginea este absolută: o valoare singulară mare are o eroare relativă mică, pe când una de mărimea lui ‖E‖₂ poate suferi o schimbare relativă mare și poate deveni chiar 0. De aceea rangul, care numără valorile singulare nenule, nu este stabil la perturbații, iar în calcul se folosește rangul numeric, adică numărul valorilor singulare mai mari decât o toleranță. Vectorii singulari nu au aceeași garanție: în cazul cel mai rău, schimbarea unui vector singular este de ordinul lui ‖E‖₂ împărțit la distanța dintre valoarea lui singulară și cea mai apropiată dintre celelalte (la o matrice care nu este pătrată se numără printre ele și 0), deci este mare când două valori singulare sunt apropiate.',
        en: 'The singular values are well conditioned: if a perturbation matrix E is added to A, every singular value changes by at most the spectral norm of E, |σ_k(A + E) − σ_k(A)| ≤ ‖E‖₂. In addition, the sum of the squares of all the changes does not exceed the square of the Frobenius norm of E. The bound is absolute: a large singular value has a small relative error, whereas one of the size of ‖E‖₂ can undergo a large relative change and can even become 0. This is why the rank, which counts the nonzero singular values, is not stable under perturbations, and in computation one uses the numerical rank, that is the number of singular values larger than a tolerance. The singular vectors have no such guarantee: in the worst case, the change of a singular vector is of the order of ‖E‖₂ divided by the distance between its singular value and the closest of the others (for a matrix that is not square, 0 is counted among them as well), so it is large when two singular values are close.',
      },
      formula: '|\\sigma_k(A + E) - \\sigma_k(A)| \\le \\sigma_1(E) = \\|E\\|_2, \\qquad \\sum_{j=1}^{p} \\bigl(\\sigma_j(A + E) - \\sigma_j(A)\\bigr)^2 \\le \\|E\\|_F^2',
      exemplu: {
        ro: 'La A = [1.6 0.36 0.48; −1.2 0.48 0.64], cu valorile singulare 2 și 1, se adună 0.001 în poziția (1, 3), deci ‖E‖₂ = ‖E‖_F = 0.001. Valorile singulare devin 2.0000002 și 1.00048; schimbările, 0.0000002 și 0.00048, sunt sub 0.001, iar radicalul din suma pătratelor lor este 0.00048, tot sub 0.001.',
        en: 'To A = [1.6 0.36 0.48; −1.2 0.48 0.64], with the singular values 2 and 1, one adds 0.001 in position (1, 3), so ‖E‖₂ = ‖E‖_F = 0.001. The singular values become 2.0000002 and 1.00048; the changes, 0.0000002 and 0.00048, are below 0.001, and the square root of the sum of their squares is 0.00048, also below 0.001.',
      },
      greseli: [
        {
          loc: { doc: 'carte', loc: 'relația (5.108)' },
          scrie: {
            ro: '"Σ_(j=1:p) (σ_j(A + E) − σ_j(E))² ≤ ‖E‖_F²".',
            en: '"Σ_(j=1:p) (σ_j(A + E) − σ_j(E))² ≤ ‖E‖_F²".',
          },
          corect: {
            ro: 'Se scade σ_j(A): Σ(σ_j(A + E) − σ_j(A))² ≤ ‖E‖_F². Pe datele din exemplul 5.4 suma tipărită este ≈ 5, iar ‖E‖_F² = 10⁻⁶.',
            en: 'σ_j(A) is subtracted: Σ(σ_j(A + E) − σ_j(A))² ≤ ‖E‖_F². On the data of example 5.4 the printed sum is ≈ 5, while ‖E‖_F² = 10⁻⁶.',
          },
        },
        {
          loc: { doc: 'carte', loc: 'Exemplul 5.4' },
          scrie: {
            ro: '"√((σ̂_1 − σ_1)² + (σ̂_2 − σ_2)²) ≈ 0.48 · 10⁻⁴".',
            en: '"√((σ̂_1 − σ_1)² + (σ̂_2 − σ_2)²) ≈ 0.48 · 10⁻⁴".',
          },
          corect: {
            ro: 'Este ≈ 0.48 · 10⁻³, cum dau și valorile din exemplu: σ̂_2 = 1.00048 și σ_2 = 1.',
            en: 'It is ≈ 0.48 · 10⁻³, as the values in the example give too: σ̂_2 = 1.00048 and σ_2 = 1.',
          },
        },
        {
          loc: { doc: 'carte', loc: 'secțiunea 5.4.3' },
          scrie: {
            ro: '"generat de vectorii singulari asociați setului λ_I".',
            en: '"generat de vectorii singulari asociați setului λ_I" (generated by the singular vectors associated with the set λ_I).',
          },
          corect: {
            ro: 'Setul este σ_I, de valori singulare, cum este definit în aceeași frază.',
            en: 'The set is σ_I, of singular values, as defined in the same sentence.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'VI', titlu: 'Conditionarea valorilor singulare' },
        { doc: 'carte', loc: 'Teorema 5.12' },
        { doc: 'carte', loc: 'Teorema 5.13' },
        { doc: 'carte', loc: 'secțiunea 5.4.2' },
        { doc: 'carte', loc: 'relațiile (5.111)-(5.114)', pentru: { ro: 'Vectorii singulari', en: 'The singular vectors' } },
        { doc: 'seminar', nr: 5, loc: 'secțiunea 5.1' },
        { doc: 'carte', loc: 'Exemplul 5.4', pentru: EXEMPLUL },
      ],
      cere: ['dvs', 'norme_dvs', 'conditionare', 'eroare_relativa', 'vectori_singulari', 'perturbatii_simetrice'],
    },
  ],
}

export default grup

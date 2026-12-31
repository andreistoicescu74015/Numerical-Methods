import { EXEMPLUL } from './_sursa'
import type { GrupNotiuni } from './_tipuri'

const grup: GrupNotiuni = {
  id: 'simetrice',
  ordine: 71,
  titlu: { ro: 'Matrice normale și simetrice', en: 'Normal and symmetric matrices' },
  notiuni: [
    {
      id: 'normala',
      grup: 'simetrice',
      titlu: { ro: 'Matrice normală', en: 'Normal matrix' },
      text: {
        ro: 'O matrice A este normală dacă AᴴA = AAᴴ; pentru o matrice reală, AᵀA = AAᵀ. Matricele reale simetrice, antisimetrice (Aᵀ = −A) și ortogonale sunt normale, dar există și matrice normale care nu sunt de niciunul dintre aceste feluri. O matrice este normală exact când are n vectori proprii ortogonali doi câte doi (în sensul xᴴy = 0), adică există o matrice unitară Q, cu vectori proprii pe coloane, astfel încât QᴴAQ = Λ este diagonală. Matricele normale sunt deci matricele unitar diagonalizabile; Q și Λ pot fi complexe chiar dacă A este reală. Dacă A este normală, fiecare valoare proprie a lui A + E se află la distanță de cel mult ‖E‖₂, norma spectrală a lui E, de o valoare proprie a lui A: se spune că valorile proprii sunt perfect condiționate. Aceasta este altceva decât numărul de condiționare κ(A) al sistemelor liniare, care poate fi oricât de mare și pentru o matrice normală. O transformare ortogonală de asemănare păstrează normalitatea, simetria și ortogonalitatea.',
        en: 'A matrix A is normal when AᴴA = AAᴴ; for a real matrix, AᵀA = AAᵀ. Real symmetric, skew-symmetric (Aᵀ = −A) and orthogonal matrices are normal, but there are also normal matrices of none of these kinds. A matrix is normal exactly when it has n pairwise orthogonal eigenvectors (in the sense xᴴy = 0), that is there is a unitary matrix Q, with eigenvectors as columns, such that QᴴAQ = Λ is diagonal. The normal matrices are thus the unitarily diagonalizable ones; Q and Λ can be complex even if A is real. If A is normal, every eigenvalue of A + E lies at a distance of at most ‖E‖₂, the spectral norm of E, from an eigenvalue of A: the eigenvalues are said to be perfectly conditioned. This is different from the condition number κ(A) of linear systems, which can be arbitrarily large for a normal matrix too. An orthogonal similarity transformation keeps normality, symmetry and orthogonality.',
      },
      formula: 'A^H A = A A^H \\iff Q^H A Q = \\Lambda = \\mathrm{diag}(\\lambda_1, \\dots, \\lambda_n), \\quad Q^H Q = I_n',
      exemplu: {
        ro: 'A = [1 −1; 1 1] nu este nici simetrică, nici antisimetrică, nici ortogonală, dar AᵀA = AAᵀ = 2I, deci este normală. Valorile ei proprii sunt 1 + i și 1 − i, cu vectorii proprii (1, −i) și (1, i), ortogonali în sensul complex: produsul lor scalar, calculat cu ᴴ, este 1 · 1 + i · i = 0.',
        en: 'A = [1 −1; 1 1] is neither symmetric, nor skew-symmetric, nor orthogonal, but AᵀA = AAᵀ = 2I, so it is normal. Its eigenvalues are 1 + i and 1 − i, with the eigenvectors (1, −i) and (1, i), orthogonal in the complex sense: their inner product, computed with ᴴ, is 1 · 1 + i · i = 0.',
      },
      greseli: [
        {
          loc: { doc: 'carte', loc: 'nota 11 din capitolul 4' },
          scrie: {
            ro: '"Matricele normale, care sunt unitar diagonalizabile (v. teorema 4.10)".',
            en: '"Matricele normale, care sunt unitar diagonalizabile (v. teorema 4.10)" (normal matrices, which are unitarily diagonalizable, see theorem 4.10).',
          },
          corect: {
            ro: 'Trimiterea corectă este la teorema 4.1; teorema 4.10 este ρ(A) ≤ ‖A‖.',
            en: 'The right reference is theorem 4.1; theorem 4.10 is ρ(A) ≤ ‖A‖.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Matrici normale - caz real/complex' },
        { doc: 'slide', curs: 'V', titlu: 'Matrici normale - proprietati' },
        { doc: 'slide', curs: 'V', titlu: 'Matrici reale diagonalizabile' },
        { doc: 'slide', curs: 'II', titlu: 'Matrice in R^(m×n)' },
        { doc: 'carte', loc: 'Teorema 4.1' },
        { doc: 'carte', loc: 'Observația 4.2', pentru: { ro: 'Păstrarea normalității', en: 'Keeping normality' } },
        { doc: 'carte', loc: 'secțiunea 4.10.1', pentru: { ro: 'Condiționarea valorilor proprii', en: 'The conditioning of the eigenvalues' } },
        { doc: 'slide', curs: 'V', titlu: 'Matrici normale - proprietati', pentru: EXEMPLUL },
      ],
      cere: ['transpusa_conjugata', 'diagonalizabila', 'ortonormali'],
    },
    {
      id: 'teorema_spectrala',
      grup: 'simetrice',
      titlu: { ro: 'Teorema spectrală pentru matrice simetrice', en: 'The spectral theorem for symmetric matrices' },
      text: {
        ro: 'Teorema spectrală: o matrice reală A este simetrică exact când are n vectori proprii reali, ortogonali doi câte doi, și toate valorile proprii reale. Cu vectorii proprii, de normă 1, drept coloane ale unei matrice ortogonale Q, QᵀAQ = Λ este diagonală, adică A = QΛQᵀ; această scriere se numește descompunerea spectrală a lui A. Și o valoare proprie care se repetă de k ori are k vectori proprii ortogonali, deci o matrice simetrică este întotdeauna diagonalizabilă. Pe teoremă se sprijină algoritmul QR simetric, analiza componentelor principale și împărțirea nodurilor unui graf în grupuri, cu matricea lui Laplace.',
        en: 'The spectral theorem: a real matrix A is symmetric exactly when it has n real, pairwise orthogonal eigenvectors and all its eigenvalues are real. With the eigenvectors, of norm 1, as the columns of an orthogonal matrix Q, QᵀAQ = Λ is diagonal, that is A = QΛQᵀ; this form is called the spectral decomposition of A. Even an eigenvalue that repeats k times has k orthogonal eigenvectors, so a symmetric matrix is always diagonalizable. The theorem is the basis of the symmetric QR algorithm, of principal component analysis and of the splitting of the nodes of a graph into groups, with its Laplacian matrix.',
      },
      formula: 'A = A^T \\iff A = Q \\Lambda Q^T, \\quad Q^T Q = I_n, \\quad \\Lambda = \\mathrm{diag}(\\lambda_1, \\dots, \\lambda_n) \\in \\mathbb{R}^{n \\times n}',
      exemplu: {
        ro: 'A = [2 1; 1 2] = QΛQᵀ cu Λ = diag(3, 1) și Q = (1/√2) · [1 1; 1 −1]: coloanele lui Q sunt vectorii proprii q_1 = (1, 1)/√2 și q_2 = (1, −1)/√2, perpendiculari și de normă 1. Scris pe termeni, A = 3 · q_1q_1ᵀ + 1 · q_2q_2ᵀ.',
        en: 'A = [2 1; 1 2] = QΛQᵀ with Λ = diag(3, 1) and Q = (1/√2) · [1 1; 1 −1]: the columns of Q are the eigenvectors q_1 = (1, 1)/√2 and q_2 = (1, −1)/√2, perpendicular and of norm 1. Written term by term, A = 3 · q_1q_1ᵀ + 1 · q_2q_2ᵀ.',
      },
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Matrici simetrice - Teorema Spectrala' },
        { doc: 'slide', curs: 'V', titlu: 'Algoritm QR simetric' },
        { doc: 'slide', curs: 'V', titlu: 'Aplicatie 2: Graph Clustering' },
        { doc: 'seminar', nr: 4, loc: 'Problema 4.7' },
        { doc: 'carte', loc: 'Teorema 4.2' },
      ],
      cere: ['simetrica', 'ortogonala', 'normala'],
    },
    {
      id: 'cat_rayleigh',
      grup: 'simetrice',
      titlu: { ro: 'Câtul Rayleigh', en: 'The Rayleigh quotient' },
      text: {
        ro: 'Câtul Rayleigh al unui vector real x ≠ 0 este numărul μ(x) = xᵀAx / xᵀx; pentru x de normă 1, μ(x) = xᵀAx. Pentru un vector complex, ᵀ se înlocuiește cu ᴴ (transpunere și conjugare). Dacă x este vector propriu, câtul este chiar valoarea proprie asociată: așa se află λ când se cunoaște x. Pentru un x oarecare, μ(x) este numărul μ care face cât mai scurt vectorul Ax − μx; de aceea se ia ca aproximare a unei valori proprii, iar aproximarea este bună când x este aproape de un vector propriu. Pentru A simetrică, cu valorile proprii ordonate λ_1 ≥ ... ≥ λ_n, câtul este o medie ponderată a lor, cu ponderile egale cu pătratele coeficienților lui x/‖x‖ într-o bază ortonormală de vectori proprii; de aceea rămâne între λ_n și λ_1, iar cele două margini sunt atinse pe vectorii proprii corespunzători. Câtul Rayleigh dă valoarea proprie la metoda puterii, iar la metoda puterii inverse și în algoritmul QR dă deplasarea, numărul care se scade de pe diagonala matricei ca să grăbească convergența.',
        en: 'The Rayleigh quotient of a real vector x ≠ 0 is the number μ(x) = xᵀAx / xᵀx; for x of norm 1, μ(x) = xᵀAx. For a complex vector, ᵀ is replaced by ᴴ (transposition and conjugation). If x is an eigenvector, the quotient is the associated eigenvalue itself: this is how λ is found when x is known. For an arbitrary x, μ(x) is the number μ that makes the vector Ax − μx as short as possible; this is why it is taken as an approximation of an eigenvalue, and the approximation is good when x is close to an eigenvector. For a symmetric A, with the eigenvalues ordered λ_1 ≥ ... ≥ λ_n, the quotient is a weighted mean of them, the weights being the squares of the coefficients of x/‖x‖ in an orthonormal basis of eigenvectors; so it stays between λ_n and λ_1, and the two bounds are reached at the corresponding eigenvectors. The Rayleigh quotient gives the eigenvalue in the power method, while in the inverse power method and in the QR algorithm it gives the shift, the number subtracted from the diagonal of the matrix to speed up convergence.',
      },
      formula: '\\mu(x) = \\frac{x^T A x}{x^T x}, \\qquad \\lambda_n \\le \\mu(x) \\le \\lambda_1 \\quad (A = A^T)',
      exemplu: {
        ro: 'Pentru A = [2 1; 1 2]: μ(1, 1) = 6/2 = 3 = λ_1, μ(1, −1) = 2/2 = 1 = λ_2 și μ(1, 0) = 2, între ele. Pentru matricea nesimetrică [1 4; 0 2], cu valorile proprii 1 și 2, μ(1, 1) = 7/2 iese din intervalul dintre ele: fără simetrie marginile nu mai sunt valabile.',
        en: 'For A = [2 1; 1 2]: μ(1, 1) = 6/2 = 3 = λ_1, μ(1, −1) = 2/2 = 1 = λ_2 and μ(1, 0) = 2, between them. For the nonsymmetric matrix [1 4; 0 2], with the eigenvalues 1 and 2, μ(1, 1) = 7/2 falls outside the interval between them: without symmetry the bounds no longer hold.',
      },
      greseli: [
        {
          loc: { doc: 'carte', loc: 'secțiunea 4.1.4' },
          scrie: {
            ro: 'Câtul Rayleigh este "funcția reală de n variabile complexe μ : C \\ {0}", cu valori în R, "definită de μ(x) = xᴴAx / xᴴx".',
            en: 'The Rayleigh quotient is "funcția reală de n variabile complexe μ : C \\ {0}" (the real function of n complex variables μ on C \\ {0}), with values in R, "definită de μ(x) = xᴴAx / xᴴx" (defined by this formula).',
          },
          corect: {
            ro: 'Funcția este definită pe Cⁿ \\ {0}: x este un vector cu n componente.',
            en: 'The function is defined on Cⁿ \\ {0}: x is a vector with n components.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Valori proprii - matrici simetrice' },
        { doc: 'slide', curs: 'V', titlu: 'Forma Schur' },
        { doc: 'slide', curs: 'V', titlu: 'Metoda puterii inverse' },
        { doc: 'slide', curs: 'V', titlu: 'Exemple numerice MP/MPI' },
        { doc: 'seminar', nr: 4, loc: 'Problema 4.5' },
        { doc: 'laborator', nr: 5, loc: 'secțiunea 5.2' },
        { doc: 'carte', loc: 'Teorema 4.3' },
        { doc: 'carte', loc: 'secțiunea 4.3.2', pentru: { ro: 'Cel mai scurt vector Ax − μx', en: 'The shortest vector Ax − μx' } },
      ],
      cere: ['valoare_proprie', 'produs_scalar', 'teorema_spectrala'],
    },
    {
      id: 'componente_principale',
      grup: 'simetrice',
      titlu: { ro: 'Analiza componentelor principale (PCA)', en: 'Principal component analysis (PCA)' },
      text: {
        ro: 'Analiza componentelor principale (PCA) descrie N date, vectori din Rⁿ, prin câte r < n numere, pierzând cât mai puțin. Din fiecare dată se scade media lor, iar diferențele se pun pe liniile unei matrice X, de tip N × n. Matricea simetrică XᵀX este, până la un factor constant, matricea de covarianță a datelor. Fie λ_1 ≥ ... ≥ λ_n ≥ 0 valorile ei proprii și v_1, ..., v_n vectorii proprii ortonormali asociați, numiți componente principale. Pe direcția v_1 datele sunt cel mai împrăștiate: pentru v de normă 1, câtul Rayleigh vᵀXᵀXv = ‖Xv‖² este suma pătratelor proiecțiilor lor pe v, iar valoarea lui cea mai mare, λ_1, se atinge pentru v = v_1; v_2 are aceeași proprietate printre vectorii perpendiculari pe v_1, și tot așa. Numărul xᵀv_i este scorul datei x pe componenta i, iar T = XV conține toate scorurile. Reducerea păstrează primele r scoruri: x ≈ (xᵀv_1)v_1 + ... + (xᵀv_r)v_r. Numărul r se alege după procentul de informație (λ_1 + ... + λ_r)/(λ_1 + ... + λ_n), partea care se păstrează din suma pătratelor elementelor lui X. Cu valorile singulare σ_i = √λ_i ale lui X, același procent se scrie cu σ_i²; se folosește și raportul scris chiar cu σ_i, care dă alte numere. Numele de componentă principală are mai multe sensuri: aici este vectorul v_i; se numesc așa și scorurile Xv_i, valorile necorelate în care se transformă datele, iar la descompunerea valorilor singulare matricea de rang 1 u_iv_iᵀ.',
        en: 'Principal component analysis (PCA) describes N data, vectors of Rⁿ, by r < n numbers each, losing as little as possible. Their mean is subtracted from every datum, and the differences are put on the rows of a matrix X, of type N × n. The symmetric matrix XᵀX is, up to a constant factor, the covariance matrix of the data. Let λ_1 ≥ ... ≥ λ_n ≥ 0 be its eigenvalues and v_1, ..., v_n the associated orthonormal eigenvectors, called principal components. Along the direction v_1 the data are the most spread out: for v of norm 1, the Rayleigh quotient vᵀXᵀXv = ‖Xv‖² is the sum of the squares of their projections on v, and its largest value, λ_1, is reached for v = v_1; v_2 has the same property among the vectors perpendicular to v_1, and so on. The number xᵀv_i is the score of the datum x on component i, and T = XV holds all the scores. The reduction keeps the first r scores: x ≈ (xᵀv_1)v_1 + ... + (xᵀv_r)v_r. The number r is chosen by the percentage of information (λ_1 + ... + λ_r)/(λ_1 + ... + λ_n), the part that is kept of the sum of the squares of the entries of X. With the singular values σ_i = √λ_i of X, the same percentage is written with σ_i²; the ratio written with σ_i themselves is used too, and it gives other numbers. The name principal component has several meanings: here it is the vector v_i; the scores Xv_i, the uncorrelated values into which the data are converted, are also called so, and, in the singular value decomposition, the rank-1 matrix u_iv_iᵀ.',
      },
      formula: 'X^T X = V \\Lambda V^T, \\qquad T = X V, \\qquad x \\approx \\sum_{i=1}^{r} (x^T v_i)\\, v_i, \\qquad \\frac{\\lambda_1 + \\dots + \\lambda_r}{\\lambda_1 + \\dots + \\lambda_n}',
      exemplu: {
        ro: 'Datele (2, 2), (−2, −2), (1, −1) și (−1, 1) au media 0 și sunt liniile lui X. Matricea XᵀX = [10 6; 6 10] are valorile proprii 16 și 4, cu v_1 = (1, 1)/√2 și v_2 = (1, −1)/√2. Cu r = 1, data (2, 2), de scor 2√2, se păstrează exact, iar (1, −1), de scor 0, devine (0, 0). Prima componentă are 16/20 = 80% din suma valorilor proprii, dar 4/6 ≈ 67% din suma valorilor singulare, care sunt 4 și 2.',
        en: 'The data (2, 2), (−2, −2), (1, −1) and (−1, 1) have mean 0 and are the rows of X. The matrix XᵀX = [10 6; 6 10] has the eigenvalues 16 and 4, with v_1 = (1, 1)/√2 and v_2 = (1, −1)/√2. With r = 1, the datum (2, 2), of score 2√2, is kept exactly, and (1, −1), of score 0, becomes (0, 0). The first component holds 16/20 = 80% of the sum of the eigenvalues, but 4/6 ≈ 67% of the sum of the singular values, which are 4 and 2.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'VI', titlu: 'Aplicatia VII - reducerea dimensiunii datelor folosind PCA' },
          scrie: {
            ro: '"primele 2 PCA-uri contin 98,7% din informatie ((σ_1 + σ_2)/Σ_(i=1:4) σ_i ≈ 0.987)!", pentru datele Iris, 150 de flori cu câte 4 măsurători.',
            en: '"primele 2 PCA-uri contin 98,7% din informatie ((σ_1 + σ_2)/Σ_(i=1:4) σ_i ≈ 0.987)!" (the first 2 principal components hold 98.7% of the information), for the Iris data, 150 flowers with 4 measurements each.',
          },
          corect: {
            ro: 'Pe datele centrate, raportul (σ_1 + σ_2)/Σ_(i=1:4) σ_i este 0.854, nu 0.987. Partea păstrată din suma pătratelor datelor este raportul pătratelor, (σ_1² + σ_2²)/Σ_(i=1:4) σ_i² = 0.978, același cu raportul valorilor proprii λ_i = σ_i² din Cursul V.',
            en: 'On the centred data, the ratio (σ_1 + σ_2)/Σ_(i=1:4) σ_i is 0.854, not 0.987. The part kept of the sum of the squares of the data is the ratio of the squares, (σ_1² + σ_2²)/Σ_(i=1:4) σ_i² = 0.978, the same as the ratio of the eigenvalues λ_i = σ_i² in Course V.',
          },
        },
        {
          loc: { doc: 'slide', curs: 'VI', titlu: 'Aplicatia VII - reducerea dimensiunii datelor folosind PCA (etapa de preprocesare in Big Data analysis)' },
          scrie: {
            ro: '"avem un set de m date {x_1, ..., x_N} ⊆ Rⁿ".',
            en: '"avem un set de m date {x_1, ..., x_N} ⊆ Rⁿ" (we have a set of m data {x_1, ..., x_N} ⊆ Rⁿ).',
          },
          corect: {
            ro: 'Sunt N date, iar X, care le are pe linii, este de tip N × n.',
            en: 'There are N data, and X, which has them as rows, is of type N × n.',
          },
        },
        {
          loc: { doc: 'slide', curs: 'VI', titlu: 'Aplicatia VII - reducerea dimensiunii datelor folosind PCA' },
          scrie: {
            ro: '"T = XV = UΣ ∈ Rᵐˣⁿ".',
            en: '"T = XV = UΣ ∈ Rᵐˣⁿ".',
          },
          corect: {
            ro: 'T este de tip N × n, ca X: are câte o linie pentru fiecare dintre cele N date.',
            en: 'T is of type N × n, like X: it has one row for each of the N data.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Aplicatia III: analiza componentelor principale' },
        { doc: 'slide', curs: 'V', titlu: 'Aplicatia III: calculul primei componente' },
        { doc: 'slide', curs: 'V', titlu: 'Aplicatie 1: analiza componentelor principale' },
        { doc: 'slide', curs: 'V', titlu: 'Analiza componentelor principale' },
        { doc: 'slide', curs: 'V', titlu: 'Reducerea dimensiuni datelor via PCA' },
        { doc: 'slide', curs: 'V', titlu: 'Recunoastere faciala folosind PCA' },
        { doc: 'slide', curs: 'VI', titlu: 'Descompunerea valorilor singulare - formulare', pentru: { ro: 'Scrierea cu valorile singulare', en: 'The form with the singular values' } },
        { doc: 'slide', curs: 'VI', titlu: 'Aplicatia VII - reducerea dimensiunii datelor folosind PCA', pentru: { ro: 'Scrierea cu valorile singulare', en: 'The form with the singular values' } },
      ],
      cere: ['teorema_spectrala', 'cat_rayleigh', 'semidefinita', 'ortonormali'],
    },
    {
      id: 'laplacian_graf',
      grup: 'simetrice',
      titlu: { ro: 'Matricea lui Laplace și împărțirea unui graf în grupuri', en: 'The Laplacian matrix and the splitting of a graph into groups' },
      text: {
        ro: 'Un graf are noduri și legături între perechi de noduri. Matricea lui de adiacență A are a_ij = 1 dacă nodurile i și j sunt legate și 0 în rest, iar matricea diagonală D are pe diagonală numărul de legături ale fiecărui nod. Matricea lui Laplace, L = D − A, este simetrică, iar xᵀLx este suma pătratelor (x_i − x_j)², luată pe legături. De aceea L este pozitiv semidefinită și Le = 0, cu e vectorul care are toate componentele 1: cea mai mică valoare proprie este 0. Următoarea, λ_2, este nenulă exact când graful este conex, adică din orice nod se poate ajunge în oricare altul. Vectorul ei propriu v_2 este perpendicular pe e, deci are componente de ambele semne. Dintre vectorii de normă 1 perpendiculari pe e, el face suma xᵀLx cea mai mică, deci nodurile legate primesc componente apropiate: semnele lui împart nodurile în două grupuri cu puține legături între ele (o componentă nulă merge în oricare grup). Pentru mai multe grupuri se folosesc și vectorii proprii următori. Numărul legăturilor tăiate nu este întotdeauna cel mai mic posibil.',
        en: 'A graph has nodes and links between pairs of nodes. Its adjacency matrix A has a_ij = 1 when nodes i and j are linked and 0 otherwise, and the diagonal matrix D has on its diagonal the number of links of each node. The Laplacian matrix, L = D − A, is symmetric, and xᵀLx is the sum of the squares (x_i − x_j)², taken over the links. Hence L is positive semidefinite and Le = 0, with e the vector whose components are all 1: the smallest eigenvalue is 0. The next one, λ_2, is nonzero exactly when the graph is connected, that is, every node can be reached from any other. Its eigenvector v_2 is perpendicular to e, so it has components of both signs. Among the vectors of norm 1 perpendicular to e, it makes the sum xᵀLx smallest, so linked nodes receive close components: its signs split the nodes into two groups with few links between them (a zero component goes into either group). For more groups the next eigenvectors are used too. The number of links cut is not always the smallest possible.',
      },
      formula: 'L = D - A, \\qquad x^T L x = \\sum_{(i, j)} (x_i - x_j)^2, \\qquad L e = 0, \\qquad L v_2 = \\lambda_2 v_2',
      exemplu: {
        ro: 'Două triunghiuri, cu nodurile 1, 2, 3 și 4, 5, 6, unite prin legătura dintre 3 și 4, au L = [2 −1 −1 0 0 0; −1 2 −1 0 0 0; −1 −1 3 −1 0 0; 0 0 −1 3 −1 −1; 0 0 0 −1 2 −1; 0 0 0 −1 −1 2]. Valorile proprii sunt 0, 0.4384, 3, 3, 3 și 4.5616, iar v_2 este proporțional cu (1, 1, 0.5616, −0.5616, −1, −1): semnele despart cele două triunghiuri și taie o singură legătură. Fără legătura dintre 3 și 4 graful nu mai este conex, iar 0 este valoare proprie dublă.',
        en: 'Two triangles, with the nodes 1, 2, 3 and 4, 5, 6, joined by the link between 3 and 4, have L = [2 −1 −1 0 0 0; −1 2 −1 0 0 0; −1 −1 3 −1 0 0; 0 0 −1 3 −1 −1; 0 0 0 −1 2 −1; 0 0 0 −1 −1 2]. The eigenvalues are 0, 0.4384, 3, 3, 3 and 4.5616, and v_2 is proportional to (1, 1, 0.5616, −0.5616, −1, −1): the signs separate the two triangles and cut a single link. Without the link between 3 and 4 the graph is no longer connected, and 0 is a double eigenvalue.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Aplicatie 2: Graph Clustering' },
          scrie: {
            ro: '"matricea Laplacian L ∈ N × N"; la fel, "matricea de adiacenta A ∈ N × N (N este numarul de noduri)" și "matricea gradului de conectivitate D ∈ N × N".',
            en: '"matricea Laplacian L ∈ N × N" (the Laplacian matrix L ∈ N × N); in the same way, "matricea de adiacenta A ∈ N × N (N este numarul de noduri)" (the adjacency matrix A ∈ N × N, N being the number of nodes) and "matricea gradului de conectivitate D ∈ N × N" (the degree matrix D ∈ N × N).',
          },
          corect: {
            ro: 'L ∈ R^(N×N), ca și A și D: N × N este tipul lor, nu o mulțime de matrice.',
            en: 'L ∈ R^(N×N), like A and D: N × N is their type, not a set of matrices.',
          },
        },
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Aplicatie 2: Graph Clustering' },
          scrie: {
            ro: 'Matricea lui Laplace este "matrice pozitiv semidefinita si row stochastic (suma elementelor fiecarei linii este 0)".',
            en: 'The Laplacian matrix is "matrice pozitiv semidefinita si row stochastic (suma elementelor fiecarei linii este 0)" (a positive semidefinite and row stochastic matrix, the sum of the entries of every row being 0).',
          },
          corect: {
            ro: 'Suma elementelor fiecărei linii este 0, adică Le = 0, dar matricea nu este stocastică: o matrice stocastică pe linii are elementele ≥ 0 și suma fiecărei linii 1.',
            en: 'The entries of every row add up to 0, that is Le = 0, but the matrix is not stochastic: a row stochastic matrix has entries ≥ 0 and every row adds up to 1.',
          },
        },
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Aplicatie 2: Graph Clustering' },
          scrie: {
            ro: '"Lv_2 = λ_2v_2 cu λ_2 > 0, v_2 ⊥ e". Lipsește condiția ca graful să fie conex.',
            en: '"Lv_2 = λ_2v_2 cu λ_2 > 0, v_2 ⊥ e" (Lv_2 = λ_2v_2 with λ_2 > 0, v_2 ⊥ e). The condition that the graph be connected is missing.',
          },
          corect: {
            ro: 'λ_2 > 0 numai dacă graful este conex; altfel și a doua valoare proprie este 0. Pentru două legături fără nod comun, (1, 2) și (3, 4), valorile proprii sunt 0, 0, 2 și 2.',
            en: 'λ_2 > 0 only if the graph is connected; otherwise the second eigenvalue is 0 too. For two links with no common node, (1, 2) and (3, 4), the eigenvalues are 0, 0, 2 and 2.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Aplicatie 2: Graph Clustering' },
      ],
      cere: ['teorema_spectrala', 'semidefinita', 'cat_rayleigh', 'diagonala'],
    },
    {
      id: 'courant_fischer',
      grup: 'simetrice',
      titlu: { ro: 'Teorema Courant-Fischer', en: 'The Courant-Fischer theorem' },
      text: {
        ro: 'Teorema Courant-Fischer descrie fiecare valoare proprie a unei matrice simetrice, nu doar pe cea mai mare și pe cea mai mică, prin valori extreme ale câtului Rayleigh pe subspații. Cu valorile proprii ordonate descrescător, λ_k este cel mai mare dintre minimele lui xᵀAx, luate pe vectorii de normă 1 ai fiecărui subspațiu de dimensiune k. Totodată, λ_k este cel mai mic dintre maximele lui xᵀAx, luate pe vectorii de normă 1 ai fiecărui subspațiu de dimensiune n − k + 1. A doua dimensiune este n − k + 1, nu n − k: dacă maximele se iau pe complementele ortogonale ale subspațiilor de dimensiune k, care au dimensiunea n − k, cel mai mic dintre ele este λ_(k+1) în loc de λ_k (pentru k < n). Din teoremă rezultă separarea valorilor proprii și marginile lor la perturbații.',
        en: 'The Courant-Fischer theorem describes every eigenvalue of a symmetric matrix, not only the largest and the smallest, through extreme values of the Rayleigh quotient over subspaces. With the eigenvalues ordered decreasingly, λ_k is the largest of the minima of xᵀAx, taken over the vectors of norm 1 of every subspace of dimension k. At the same time, λ_k is the smallest of the maxima of xᵀAx, taken over the vectors of norm 1 of every subspace of dimension n − k + 1. The second dimension is n − k + 1, not n − k: if the maxima are taken over the orthogonal complements of the subspaces of dimension k, which have dimension n − k, the smallest of them is λ_(k+1) instead of λ_k (for k < n). The separation of the eigenvalues and their bounds under perturbations follow from the theorem.',
      },
      formula: '\\lambda_k = \\max_{\\dim \\mathcal{V} = k} \\; \\min_{x \\in \\mathcal{V},\\, \\|x\\| = 1} x^T A x = \\min_{\\dim \\mathcal{V} = n - k + 1} \\; \\max_{x \\in \\mathcal{V},\\, \\|x\\| = 1} x^T A x',
      exemplu: {
        ro: 'Pentru A = diag(3, 1) și k = 1: singurul subspațiu de dimensiune n − k + 1 = 2 este tot planul, iar maximul lui xᵀAx pe cercul unitate este 3 = λ_1. Subspațiile de dimensiune n − k = 1 sunt dreptele prin origine; pe fiecare, xᵀAx are o singură valoare pentru vectorii de normă 1, iar cea mai mică dintre aceste valori este 1 = λ_2. Pentru A = [2 1; 1 2], λ_1 = 3 este cea mai mare valoare a câtului Rayleigh, iar λ_2 = 1 cea mai mică.',
        en: 'For A = diag(3, 1) and k = 1: the only subspace of dimension n − k + 1 = 2 is the whole plane, and the maximum of xᵀAx on the unit circle is 3 = λ_1. The subspaces of dimension n − k = 1 are the lines through the origin; on each of them xᵀAx has a single value for the vectors of norm 1, and the smallest of these values is 1 = λ_2. For A = [2 1; 1 2], λ_1 = 3 is the largest value of the Rayleigh quotient, and λ_2 = 1 the smallest.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Teorema Courant-Fischer' },
          scrie: {
            ro: '"λ_k = max_(dimV = k) min_(x ∈ V_S) xᵀAx = min_(dimV = k) max_(x ∈ W_S) xᵀAx", cu W = V⊥, V_S și W_S fiind mulțimile vectorilor de normă 1 din V și din W.',
            en: '"λ_k = max_(dimV = k) min_(x ∈ V_S) xᵀAx = min_(dimV = k) max_(x ∈ W_S) xᵀAx", with W = V⊥, V_S and W_S being the sets of the vectors of norm 1 in V and in W.',
          },
          corect: {
            ro: 'Maximul se ia pe subspații de dimensiune n − k + 1, deci W = V⊥ cu dim V = k − 1. Cu dim V = k, W are dimensiunea n − k și rezultă λ_(k+1), iar pentru k = n W conține doar vectorul nul.',
            en: 'The maximum is taken over subspaces of dimension n − k + 1, so W = V⊥ with dim V = k − 1. With dim V = k, W has dimension n − k and the result is λ_(k+1), and for k = n W holds only the zero vector.',
          },
        },
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Teorema Courant-Fischer' },
          scrie: {
            ro: '"Teorema Courant-Fisher".',
            en: '"Teorema Courant-Fisher" (the Courant-Fisher theorem).',
          },
          corect: {
            ro: 'Teorema Courant-Fischer, ca în titlu.',
            en: 'The Courant-Fischer theorem, as in the title.',
          },
        },
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Teorema Courant-Fischer - exemplu' },
          scrie: {
            ro: '"λ_1 = max_(b ∈ R²) min_(x ∈ R², |x| = 1/‖b‖) x²bᵀAb", pentru A = [2 1; 1 2].',
            en: '"λ_1 = max_(b ∈ R²) min_(x ∈ R², |x| = 1/‖b‖) x²bᵀAb", for A = [2 1; 1 2].',
          },
          corect: {
            ro: 'x ∈ R: subspațiul generat de b este format din vectorii bx, cu x un număr real.',
            en: 'x ∈ R: the subspace spanned by b is made of the vectors bx, with x a real number.',
          },
        },
        {
          loc: { doc: 'carte', loc: 'Teorema 4.4' },
          scrie: {
            ro: '"λ_k = max_(dimV = k) min_(x ∈ V_S) xᴴAx = min_(dimV = k) max_(x ∈ W_S) xᴴAx", cu W = V⊥, V_S și W_S fiind mulțimile vectorilor de normă 1 din V și din W; nota scrie ultimul termen "min_(dimV = n − k) max_(x ∈ V_S) xᴴAx".',
            en: '"λ_k = max_(dimV = k) min_(x ∈ V_S) xᴴAx = min_(dimV = k) max_(x ∈ W_S) xᴴAx", with W = V⊥, V_S and W_S being the sets of the vectors of norm 1 in V and in W; the note writes the last term as "min_(dimV = n − k) max_(x ∈ V_S) xᴴAx".',
          },
          corect: {
            ro: 'Maximul se ia pe subspații de dimensiune n − k + 1; cu dimensiunea n − k rezultă λ_(k+1).',
            en: 'The maximum is taken over subspaces of dimension n − k + 1; with dimension n − k the result is λ_(k+1).',
          },
        },
        {
          loc: { doc: 'carte', loc: 'Teorema 4.4' },
          scrie: {
            ro: 'În demonstrație, "Întrucât dimW = n − k, există un vector x ∈ W_S astfel încât vectorul y = Qᴴx are componentele k + 1 : n nule".',
            en: 'In the proof, "Întrucât dimW = n − k, există un vector x ∈ W_S astfel încât vectorul y = Qᴴx are componentele k + 1 : n nule" (since dim W = n − k, there is a vector x ∈ W_S such that the components k + 1 : n of the vector y = Qᴴx are zero).',
          },
          corect: {
            ro: 'Un astfel de vector există sigur doar dacă dim W este cel puțin n − k + 1. Pentru A = diag(3, 1), k = 1 și W generat de e_2 nu există.',
            en: 'Such a vector surely exists only if dim W is at least n − k + 1. For A = diag(3, 1), k = 1 and W spanned by e_2 there is none.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Teorema Courant-Fischer' },
        { doc: 'carte', loc: 'Teorema 4.4' },
      ],
      cere: ['cat_rayleigh', 'baza', 'complement_ortogonal'],
    },
    {
      id: 'separare_valori_proprii',
      grup: 'simetrice',
      titlu: { ro: 'Separarea valorilor proprii', en: 'Separation of the eigenvalues' },
      text: {
        ro: 'Pentru o matrice simetrică A de ordin n, se notează cu A[k] submatricea lider principală de ordin k, formată din primele k linii și coloane. Teorema de separare: valorile proprii ale lui A[k] se intercalează între cele ale lui A[k+1], adică între două valori proprii consecutive ale matricei mai mari se află una a matricei mai mici, care poate fi și egală cu una dintre ele. În particular, când matricei i se adaugă o linie și o coloană astfel încât să rămână simetrică, cea mai mare valoare proprie nu scade, iar cea mai mică nu crește. Teorema este o consecință a teoremei Courant-Fischer.',
        en: 'For a symmetric matrix A of order n, A[k] denotes the leading principal submatrix of order k, formed by the first k rows and columns. The separation theorem: the eigenvalues of A[k] interlace with those of A[k+1], that is between two consecutive eigenvalues of the larger matrix there is one of the smaller matrix, which can also be equal to one of them. In particular, when a row and a column are added to the matrix so that it stays symmetric, the largest eigenvalue does not decrease and the smallest does not increase. The theorem is a consequence of the Courant-Fischer theorem.',
      },
      formula: '\\lambda_1^{[k+1]} \\ge \\lambda_1^{[k]} \\ge \\lambda_2^{[k+1]} \\ge \\lambda_2^{[k]} \\ge \\dots \\ge \\lambda_k^{[k+1]} \\ge \\lambda_k^{[k]} \\ge \\lambda_{k+1}^{[k+1]}',
      exemplu: {
        ro: 'Pentru A = [2 1 0; 1 2 1; 0 1 2]: A[2] = [2 1; 1 2] are valorile proprii 3 și 1, iar A are 2 + √2 ≈ 3.414, 2 și 2 − √2 ≈ 0.586. Într-adevăr 3.414 ≥ 3 ≥ 2 ≥ 1 ≥ 0.586.',
        en: 'For A = [2 1 0; 1 2 1; 0 1 2]: A[2] = [2 1; 1 2] has the eigenvalues 3 and 1, and A has 2 + √2 ≈ 3.414, 2 and 2 − √2 ≈ 0.586. Indeed 3.414 ≥ 3 ≥ 2 ≥ 1 ≥ 0.586.',
      },
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Consecinta Courant-Fischer' },
        { doc: 'carte', loc: 'Teorema 4.5' },
      ],
      cere: ['courant_fischer', 'lider', 'simetrica'],
    },
    {
      id: 'perturbatii_simetrice',
      grup: 'simetrice',
      titlu: { ro: 'Perturbații ale valorilor proprii ale unei matrice simetrice', en: 'Perturbations of the eigenvalues of a symmetric matrix' },
      text: {
        ro: 'Dacă la o matrice simetrică A se adună o perturbație simetrică E, fiecare valoare proprie se deplasează cel mult cât arată valorile proprii extreme ale lui E: λ_k(A) + λ_n(E) ≤ λ_k(A + E) ≤ λ_k(A) + λ_1(E), cu spectrele ordonate descrescător. Deplasarea fiecărei valori proprii este deci cel mult norma spectrală a lui E. Teorema Wielandt-Hoffmann adaugă că suma pătratelor tuturor deplasărilor nu depășește pătratul normei Frobenius a lui E. De aceea valorile proprii ale unei matrice simetrice se numesc perfect condiționate. Algoritmul QR simetric dă valorile proprii exacte ale unei matrice A + E, cu E foarte mică față de A, de ordinul erorilor de rotunjire; prin urmare, eroarea absolută a fiecărei valori proprii calculate este mică. Eroarea relativă, adică raportată la valoarea proprie, poate fi totuși mult mai mare la o valoare proprie mică în modul decât la una mare.',
        en: 'If a symmetric perturbation E is added to a symmetric matrix A, every eigenvalue moves by at most what the extreme eigenvalues of E show: λ_k(A) + λ_n(E) ≤ λ_k(A + E) ≤ λ_k(A) + λ_1(E), with the spectra ordered decreasingly. The displacement of every eigenvalue is therefore at most the spectral norm of E. The Wielandt-Hoffmann theorem adds that the sum of the squares of all the displacements does not exceed the square of the Frobenius norm of E. This is why the eigenvalues of a symmetric matrix are called perfectly conditioned. The symmetric QR algorithm gives the exact eigenvalues of a matrix A + E, with E very small compared to A, of the order of the rounding errors; consequently, the absolute error of every computed eigenvalue is small. The relative error, that is the error divided by the eigenvalue, can still be much larger for an eigenvalue of small absolute value than for a large one.',
      },
      formula: '\\lambda_k(A) + \\lambda_n(E) \\le \\lambda_k(A + E) \\le \\lambda_k(A) + \\lambda_1(E), \\qquad \\sum_{j=1}^{n} \\bigl( \\lambda_j(A + E) - \\lambda_j(A) \\bigr)^2 \\le \\|E\\|_F^2',
      exemplu: {
        ro: 'Pentru A = [2 1; 1 2], cu valorile proprii 3 și 1, și E = diag(0.1, −0.1): A + E are valorile proprii 3.005 și 0.995, în intervalele [2.9, 3.1] și [0.9, 1.1] date de teoremă. Suma pătratelor deplasărilor este 0.00005, mult sub ‖E‖_F² = 0.02. Pentru A = [1 0.9; 0.9 1], cu valorile proprii 1.9 și 0.1, perturbația E = 0.001 · I le deplasează pe amândouă cu 0.001: aproximativ 0.05% din prima, dar 1% din a doua.',
        en: 'For A = [2 1; 1 2], with the eigenvalues 3 and 1, and E = diag(0.1, −0.1): A + E has the eigenvalues 3.005 and 0.995, in the intervals [2.9, 3.1] and [0.9, 1.1] given by the theorem. The sum of the squared displacements is 0.00005, far below ‖E‖_F² = 0.02. For A = [1 0.9; 0.9 1], with the eigenvalues 1.9 and 0.1, the perturbation E = 0.001 · I moves both by 0.001: about 0.05% of the first, but 1% of the second.',
      },
      greseli: [
        {
          loc: { doc: 'carte', loc: 'Exemplul 4.11' },
          scrie: {
            ro: '"λ(F_2) = {1.901, 0.101}", pentru F_2 = [1.000 0.901; 0.901 1.000].',
            en: '"λ(F_2) = {1.901, 0.101}", for F_2 = [1.000 0.901; 0.901 1.000].',
          },
          corect: {
            ro: 'Valorile proprii sunt 1.901 și 0.099: suma lor trebuie să fie urma, 2.',
            en: 'The eigenvalues are 1.901 and 0.099: their sum must be the trace, 2.',
          },
        },
        {
          loc: { doc: 'carte', loc: 'secțiunea 4.11' },
          scrie: {
            ro: '"Q̂ᴴQ̂ = I_n + E, cu ‖E‖ ≤ p(n)‖A‖ε_M", pentru matricea Q̂ a transformărilor acumulate de algoritmul QR.',
            en: '"Q̂ᴴQ̂ = I_n + E, cu ‖E‖ ≤ p(n)‖A‖ε_M" (with this bound on ‖E‖), for the matrix Q̂ of the transformations accumulated by the QR algorithm.',
          },
          corect: {
            ro: '‖E‖ ≤ p(n)ε_M, fără factorul ‖A‖: abaterea lui Q̂ de la ortogonalitate nu depinde de mărimea lui A.',
            en: '‖E‖ ≤ p(n)ε_M, without the factor ‖A‖: how far Q̂ is from orthogonal does not depend on the size of A.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Valorile proprii ale matricelor simetrice si hermitice' },
        { doc: 'slide', curs: 'V', titlu: 'Algoritmul QR simetric pentru matrici reale simetrice' },
        { doc: 'carte', loc: 'Teoremele 4.6 și 4.7' },
        { doc: 'carte', loc: 'secțiunea 4.10.2', pentru: { ro: 'Eroarea relativă', en: 'The relative error' } },
        { doc: 'carte', loc: 'secțiunea 4.11', pentru: { ro: 'Stabilitatea algoritmului QR', en: 'The stability of the QR algorithm' } },
      ],
      cere: ['courant_fischer', 'norma_matriceala', 'simetrica'],
    },
    {
      id: 'antisimetrica',
      grup: 'simetrice',
      titlu: { ro: 'Matrice antisimetrică', en: 'Skew-symmetric matrix' },
      text: {
        ro: 'O matrice reală A este antisimetrică dacă Aᵀ = −A: elementele simetrice față de diagonală sunt opuse, iar diagonala este nulă. Orice matrice antisimetrică este normală, deci unitar diagonalizabilă, și are toate valorile proprii pur imaginare, adică de forma iβ cu β real. Matricea fiind reală, valorile proprii nenule apar în perechi complex conjugate iβ și −iβ, deci sunt în număr par; de aceea o matrice antisimetrică de ordin impar are și valoarea proprie 0, deci este singulară.',
        en: 'A real matrix A is skew-symmetric when Aᵀ = −A: the entries symmetric about the diagonal are opposite, and the diagonal is zero. Every skew-symmetric matrix is normal, hence unitarily diagonalizable, and all its eigenvalues are purely imaginary, that is of the form iβ with β real. The matrix being real, the nonzero eigenvalues come in complex conjugate pairs iβ and −iβ, so their number is even; this is why a skew-symmetric matrix of odd order also has the eigenvalue 0, hence is singular.',
      },
      formula: 'A^T = -A \\;\\Longrightarrow\\; \\mathrm{Re}\\, \\lambda_i = 0',
      exemplu: {
        ro: 'A = [0 2; −2 0] are valorile proprii 2i și −2i. A = [0 1 0; −1 0 2; 0 −2 0], de ordin 3, are valorile proprii 0, i√5 și −i√5.',
        en: 'A = [0 2; −2 0] has the eigenvalues 2i and −2i. A = [0 1 0; −1 0 2; 0 −2 0], of order 3, has the eigenvalues 0, i√5 and −i√5.',
      },
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Valorile proprii ale matricelor antisimetrice' },
        { doc: 'slide', curs: 'II', titlu: 'Matrice in R^(m×n)' },
        { doc: 'carte', loc: 'Definiția 4.5' },
      ],
      cere: ['normala', 'transpusa'],
    },
    {
      id: 'proprii_ortogonala',
      grup: 'simetrice',
      titlu: { ro: 'Valorile proprii ale unei matrice ortogonale', en: 'The eigenvalues of an orthogonal matrix' },
      text: {
        ro: 'O matrice reală este ortogonală exact când are n vectori proprii ortogonali și toate valorile proprii de modul 1, adică este unitar diagonalizabilă, cu spectrul pe cercul unitate din planul complex. Valorile proprii reale pot fi deci doar 1 și −1, iar cele complexe apar în perechi conjugate cos θ ± i sin θ. Un reflector este simetric și ortogonal: are valoarea proprie −1, cu vectorul propriu u care îl definește, și valoarea proprie 1 de n − 1 ori, cu vectorii perpendiculari pe u. O rotație plană cu c = cos θ și s = sin θ are valorile proprii cos θ ± i sin θ și, în afara planului ei, valoarea 1 de n − 2 ori. Dacă o matrice ortogonală are cel puțin două valori proprii diferite, niciuna nu este dominantă, deci metoda puterii converge numai dacă pornește chiar dintr-un vector propriu. Și algoritmul QR poate sta pe loc: pentru H ortogonală, un pas cu deplasarea 0 factorizează H = QR, cu Q = H și R = I, și formează RQ = H, adică aceeași matrice.',
        en: 'A real matrix is orthogonal exactly when it has n orthogonal eigenvectors and all its eigenvalues have absolute value 1, that is it is unitarily diagonalizable, with its spectrum on the unit circle of the complex plane. The real eigenvalues can thus only be 1 and −1, and the complex ones come in conjugate pairs cos θ ± i sin θ. A reflector is symmetric and orthogonal: it has the eigenvalue −1, with the eigenvector u that defines it, and the eigenvalue 1 repeated n − 1 times, with the vectors perpendicular to u. A plane rotation with c = cos θ and s = sin θ has the eigenvalues cos θ ± i sin θ and, outside its plane, the value 1 repeated n − 2 times. If an orthogonal matrix has at least two different eigenvalues, none is dominant, so the power method converges only if it starts exactly from an eigenvector. The QR algorithm can stand still too: for an orthogonal H, a step with the shift 0 factorizes H = QR, with Q = H and R = I, and forms RQ = H, that is the same matrix.',
      },
      formula: 'A^T A = I_n \\iff Q^H A Q = \\mathrm{diag}(\\lambda_1, \\dots, \\lambda_n), \\quad Q^H Q = I_n, \\quad |\\lambda_i| = 1',
      exemplu: {
        ro: 'Rotația [0.6 0.8; −0.8 0.6], care duce (3, 4) în (5, 0), are valorile proprii 0.6 + 0.8i și 0.6 − 0.8i, de modul 1. Reflectorul [−0.6 −0.8; −0.8 0.6], care duce (3, 4) în (−5, 0), are valorile proprii −1 și 1. Permutarea ciclică de ordin 4, H = [0 0 0 1; 1 0 0 0; 0 1 0 0; 0 0 1 0], are valorile proprii 1, −1, i și −i; pașii QR cu deplasarea h_44 = 0 nu o schimbă.',
        en: 'The rotation [0.6 0.8; −0.8 0.6], which takes (3, 4) to (5, 0), has the eigenvalues 0.6 + 0.8i and 0.6 − 0.8i, of absolute value 1. The reflector [−0.6 −0.8; −0.8 0.6], which takes (3, 4) to (−5, 0), has the eigenvalues −1 and 1. The cyclic permutation of order 4, H = [0 0 0 1; 1 0 0 0; 0 1 0 0; 0 0 1 0], has the eigenvalues 1, −1, i and −i; the QR steps with the shift h_44 = 0 do not change it.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Exemplu de neconvergenta Alg. QR' },
          scrie: {
            ro: '"avand valorile proprii (exacte), λ_1 = 1, λ_(2,3) = ±i, λ_4 = 1", pentru H = [0 0 0 1; 1 0 0 0; 0 1 0 0; 0 0 1 0].',
            en: '"avand valorile proprii (exacte), λ_1 = 1, λ_(2,3) = ±i, λ_4 = 1" (having these exact eigenvalues), for H = [0 0 0 1; 1 0 0 0; 0 1 0 0; 0 0 1 0].',
          },
          corect: {
            ro: 'Valorile proprii sunt 1, −1, i și −i: suma lor trebuie să fie urma matricei, 0.',
            en: 'The eigenvalues are 1, −1, i and −i: their sum must be the trace of the matrix, 0.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Matrici ortogonale' },
        { doc: 'slide', curs: 'V', titlu: 'Exemplu de neconvergenta Alg. QR' },
        { doc: 'carte', loc: 'Teorema 4.9' },
        { doc: 'carte', loc: 'Exemplul 4.4' },
        { doc: 'seminar', nr: 4, loc: 'Problema 4.15', pentru: { ro: 'Reflectorul și rotația', en: 'The reflector and the rotation' } },
      ],
      cere: ['ortogonala', 'normala', 'reflector', 'rotatie', 'valoare_dominanta'],
    },
    {
      id: 'inegalitate_matrice',
      grup: 'simetrice',
      titlu: { ro: 'Inegalitatea A ⪯ D între matrice simetrice', en: 'The inequality A ⪯ D between symmetric matrices' },
      text: {
        ro: 'Pentru două matrice simetrice, A ⪯ D înseamnă că D − A este pozitiv semidefinită, adică xᵀAx ≤ xᵀDx pentru orice x. Nu orice două matrice simetrice se pot compara astfel. Dacă D este pozitiv definită, atunci A ⪯ D exact când cea mai mare valoare proprie a lui D⁻¹A este cel mult 1. Matricea D⁻¹A nu este în general simetrică, dar are valori proprii reale, pentru că este asemenea cu matricea simetrică S = D^(−1/2) A D^(−1/2): D⁻¹A = D^(−1/2) S D^(1/2). Aici D^(1/2), radicalul lui D, este matricea simetrică pozitiv definită al cărei pătrat este D; din D = QΛQᵀ se obține ca QΛ^(1/2)Qᵀ, cu radicalii valorilor proprii pe diagonala lui Λ^(1/2), iar D^(−1/2) este inversa ei. Demonstrația: cu x = D^(−1/2)y, inegalitatea xᵀAx ≤ xᵀDx devine yᵀSy ≤ yᵀy, adică un cât Rayleigh al lui S cel mult 1 pentru orice y ≠ 0, ceea ce se întâmplă exact când cea mai mare valoare proprie a lui S, aceeași cu a lui D⁻¹A, este cel mult 1.',
        en: 'For two symmetric matrices, A ⪯ D means that D − A is positive semidefinite, that is xᵀAx ≤ xᵀDx for every x. Not every two symmetric matrices can be compared this way. If D is positive definite, then A ⪯ D exactly when the largest eigenvalue of D⁻¹A is at most 1. The matrix D⁻¹A is not symmetric in general, but it has real eigenvalues, because it is similar to the symmetric matrix S = D^(−1/2) A D^(−1/2): D⁻¹A = D^(−1/2) S D^(1/2). Here D^(1/2), the square root of D, is the symmetric positive definite matrix whose square is D; from D = QΛQᵀ it is obtained as QΛ^(1/2)Qᵀ, with the square roots of the eigenvalues on the diagonal of Λ^(1/2), and D^(−1/2) is its inverse. The proof: with x = D^(−1/2)y, the inequality xᵀAx ≤ xᵀDx becomes yᵀSy ≤ yᵀy, that is a Rayleigh quotient of S at most 1 for every y ≠ 0, which happens exactly when the largest eigenvalue of S, the same as that of D⁻¹A, is at most 1.',
      },
      formula: 'A \\preceq D \\iff x^T A x \\le x^T D x \\;\\; \\forall x \\iff \\lambda_{\\max}(D^{-1} A) \\le 1 \\qquad (D \\succ 0)',
      exemplu: {
        ro: 'Pentru A = [2 1; 1 2] și D = diag(4, 3): D − A = [2 −1; −1 1] are valorile proprii 0.382 și 2.618, ambele pozitive, deci A ⪯ D; D⁻¹A = [1/2 1/4; 1/3 2/3] are valorile proprii 0.884 și 0.283, cea mai mare sub 1. Cu D = 2I: D − A = [0 −1; −1 0] are o valoare proprie negativă, iar λ_max(D⁻¹A) = 3/2 > 1.',
        en: 'For A = [2 1; 1 2] and D = diag(4, 3): D − A = [2 −1; −1 1] has the eigenvalues 0.382 and 2.618, both positive, so A ⪯ D; D⁻¹A = [1/2 1/4; 1/3 2/3] has the eigenvalues 0.884 and 0.283, the largest below 1. With D = 2I: D − A = [0 −1; −1 0] has a negative eigenvalue, and λ_max(D⁻¹A) = 3/2 > 1.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'VI', titlu: 'Tema' },
          scrie: {
            ro: '"aratati ca A ⪰ D daca si numai daca λ_max(D⁻¹A) ≤ 1".',
            en: '"aratati ca A ⪰ D daca si numai daca λ_max(D⁻¹A) ≤ 1" (show that A ⪰ D if and only if λ_max(D⁻¹A) ≤ 1).',
          },
          corect: {
            ro: 'Pentru D pozitiv definită, A ⪯ D dacă și numai dacă λ_max(D⁻¹A) ≤ 1. Pentru A = 2I și D = I, A ⪰ D, dar λ_max(D⁻¹A) = 2.',
            en: 'For D positive definite, A ⪯ D if and only if λ_max(D⁻¹A) ≤ 1. For A = 2I and D = I, A ⪰ D, but λ_max(D⁻¹A) = 2.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Tema - teorema Courant-Fischer - aplicatie' },
        { doc: 'slide', curs: 'I', titlu: 'Notatii' },
      ],
      cere: ['semidefinita', 'pozitiv_definita', 'cat_rayleigh', 'asemanare', 'teorema_spectrala'],
    },
    {
      id: 'diagonalizare_simultana',
      grup: 'simetrice',
      titlu: { ro: 'Diagonalizarea simultană a două matrice simetrice', en: 'Simultaneous diagonalization of two symmetric matrices' },
      text: {
        ro: 'Dacă A este simetrică pozitiv definită și B este simetrică, există o matrice nesingulară T care le aduce pe amândouă la forma diagonală: TᵀAT = I și TᵀBT = D. Construcția are trei pași: factorizarea Cholesky A = LLᵀ; matricea simetrică C = L⁻¹BL⁻ᵀ; descompunerea ei spectrală, UᵀCU = D cu U ortogonală. Atunci T = L⁻ᵀU, pentru că TᵀAT = UᵀL⁻¹(LLᵀ)L⁻ᵀU = I și TᵀBT = UᵀCU = D. Inversele nu se formează: C și T se obțin rezolvând sisteme triunghiulare cu L și cu Lᵀ. Transformarea TᵀAT este o congruență, nu o asemănare, deci nu păstrează valorile proprii: A devine I. Din cele două egalități rezultă BT = ATD, adică, pe coloane, Bt_j = d_j At_j: numerele d_j de pe diagonala lui D se numesc valori proprii generalizate ale perechii (B, A). Ele nu sunt valorile proprii ale lui B, ci ale lui A⁻¹B, iar coloanele lui T sunt vectorii ei proprii, pentru că A⁻¹BT = TD.',
        en: 'If A is symmetric positive definite and B is symmetric, there is a nonsingular matrix T that brings both to diagonal form: TᵀAT = I and TᵀBT = D. The construction has three steps: the Cholesky factorization A = LLᵀ; the symmetric matrix C = L⁻¹BL⁻ᵀ; its spectral decomposition, UᵀCU = D with U orthogonal. Then T = L⁻ᵀU, because TᵀAT = UᵀL⁻¹(LLᵀ)L⁻ᵀU = I and TᵀBT = UᵀCU = D. The inverses are not formed: C and T are obtained by solving triangular systems with L and with Lᵀ. The transformation TᵀAT is a congruence, not a similarity, so it does not keep the eigenvalues: A becomes I. The two equalities give BT = ATD, that is, by columns, Bt_j = d_j At_j: the numbers d_j on the diagonal of D are called generalized eigenvalues of the pair (B, A). They are not the eigenvalues of B, but those of A⁻¹B, and the columns of T are its eigenvectors, because A⁻¹BT = TD.',
      },
      formula: 'T^T A T = I_n, \\qquad T^T B T = D, \\qquad T = L^{-T} U, \\quad A = L L^T, \\quad U^T \\bigl( L^{-1} B L^{-T} \\bigr) U = D',
      exemplu: {
        ro: 'Pentru A = [4 2; 2 2] și B = [8 6; 6 6]: L = [2 0; 1 1], C = L⁻¹BL⁻ᵀ = [2 1; 1 2], cu D = diag(3, 1) și U = (1/√2) · [1 1; 1 −1], deci T = L⁻ᵀU = (1/√2) · [0 1; 1 −1]. Se verifică TᵀAT = I și TᵀBT = diag(3, 1). Numerele 3 și 1 sunt valorile proprii ale lui A⁻¹B = [1 0; 2 3], nu ale lui B.',
        en: 'For A = [4 2; 2 2] and B = [8 6; 6 6]: L = [2 0; 1 1], C = L⁻¹BL⁻ᵀ = [2 1; 1 2], with D = diag(3, 1) and U = (1/√2) · [1 1; 1 −1], so T = L⁻ᵀU = (1/√2) · [0 1; 1 −1]. One checks TᵀAT = I and TᵀBT = diag(3, 1). The numbers 3 and 1 are the eigenvalues of A⁻¹B = [1 0; 2 3], not of B.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Aplicatie 3: diagonalizare simultana matrici simetrice' },
          scrie: {
            ro: '"exista o transformare comuna T inversabila astfel incat TᵀAT = I_n, TᵀBD = D (diag.)".',
            en: '"exista o transformare comuna T inversabila astfel incat TᵀAT = I_n, TᵀBD = D (diag.)" (there is a common invertible transformation T such that these two relations hold, with D diagonal).',
          },
          corect: {
            ro: 'TᵀBT = D, cum arată și calculul de la sfârșit.',
            en: 'TᵀBT = D, as the computation at the end shows too.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Aplicatie 3: diagonalizare simultana matrici simetrice' },
        { doc: 'carte', loc: 'Problema 6.10', pentru: { ro: 'Valorile proprii generalizate', en: 'The generalized eigenvalues' } },
      ],
      cere: ['cholesky', 'teorema_spectrala', 'congruenta', 'asemanare', 'substitutie'],
    },
    {
      id: 'comutativitate_simetrice',
      grup: 'simetrice',
      titlu: { ro: 'Matrice simetrice care comută', en: 'Commuting symmetric matrices' },
      text: {
        ro: 'Două matrice simetrice A și B comută, adică AB = BA, exact atunci când au o bază ortonormală comună de vectori proprii: există o matrice ortogonală U cu A = UΛ_AUᵀ și B = UΛ_BUᵀ, unde matricele diagonale Λ_A și Λ_B conțin valorile proprii ale lui A, respectiv ale lui B. Se spune că sunt simultan diagonalizabile. Într-un sens este un calcul direct: AB = UΛ_AΛ_BUᵀ, iar două matrice diagonale comută. Pentru matrice simetrice mai este adevărat că AB = BA exact atunci când produsul AB este simetric, pentru că (AB)ᵀ = BᵀAᵀ = BA. Și două matrice normale comută exact atunci când au o bază ortonormală comună de vectori proprii, dar dacă nu sunt simetrice baza poate fi complexă, iar produsul lor nu este neapărat simetric. Diagonalizarea simultană prin TᵀAT = I și TᵀBT = D este altă construcție: acolo A trebuie să fie pozitiv definită, transformarea T nu este în general ortogonală, iar cele două matrice nu trebuie să comute.',
        en: 'Two symmetric matrices A and B commute, that is AB = BA, exactly when they have a common orthonormal basis of eigenvectors: there is an orthogonal matrix U with A = UΛ_AUᵀ and B = UΛ_BUᵀ, where the diagonal matrices Λ_A and Λ_B hold the eigenvalues of A and of B respectively. They are said to be simultaneously diagonalizable. One direction is a direct computation: AB = UΛ_AΛ_BUᵀ, and two diagonal matrices commute. For symmetric matrices it is also true that AB = BA exactly when the product AB is symmetric, because (AB)ᵀ = BᵀAᵀ = BA. Two normal matrices, too, commute exactly when they have a common orthonormal basis of eigenvectors, but if they are not symmetric the basis can be complex, and their product is not necessarily symmetric. The simultaneous diagonalization by TᵀAT = I and TᵀBT = D is a different construction: there A must be positive definite, the transformation T is not orthogonal in general, and the two matrices need not commute.',
      },
      formula: 'A = A^T, \\; B = B^T: \\qquad AB = BA \\iff A = U \\Lambda_A U^T, \\;\\; B = U \\Lambda_B U^T, \\;\\; U^T U = I \\iff (AB)^T = AB',
      exemplu: {
        ro: 'A = [2 1; 1 2] și B = [0 1; 1 0] au aceiași vectori proprii, (1, 1)/√2 și (1, −1)/√2, cu valorile proprii 3 și 1, respectiv 1 și −1; AB = BA = [1 2; 2 1], simetrică. Pentru matricele normale nesimetrice R, rotația cu 30 de grade, și R²: ele comută, dar produsul lor, rotația cu 90 de grade [0 −1; 1 0], nu este simetric.',
        en: 'A = [2 1; 1 2] and B = [0 1; 1 0] have the same eigenvectors, (1, 1)/√2 and (1, −1)/√2, with the eigenvalues 3 and 1, and 1 and −1 respectively; AB = BA = [1 2; 2 1], symmetric. For the normal, non-symmetric matrices R, the rotation by 30 degrees, and R²: they commute, but their product, the rotation by 90 degrees [0 −1; 1 0], is not symmetric.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'VI', titlu: 'Aplicatia IV - simplificare model/ comutativitate matrici' },
          scrie: {
            ro: '"matricile simetrice (de fapt normale) A, B ∈ Rⁿˣⁿ comuta, adica AB = BA, daca împărtășesc aceeași structură de vectori proprii (sunt simultan diagonalizabile): A = UΣ_AUᵀ si B = UΣ_BUᵀ" și "Comutarea este echivalenta cu AB simetrica!".',
            en: '"matricile simetrice (de fapt normale) A, B ∈ Rⁿˣⁿ comuta, adica AB = BA, daca împărtășesc aceeași structură de vectori proprii (sunt simultan diagonalizabile): A = UΣ_AUᵀ si B = UΣ_BUᵀ" (the symmetric matrices, in fact normal ones, A, B ∈ Rⁿˣⁿ commute, that is AB = BA, if they share the same structure of eigenvectors, being simultaneously diagonalizable: A = UΣ_AUᵀ and B = UΣ_BUᵀ) and "Comutarea este echivalenta cu AB simetrica!" (commuting is equivalent to AB symmetric).',
          },
          corect: {
            ro: 'Relațiile cu U reală și echivalența cu AB simetrică sunt adevărate doar pentru matrice simetrice. Pentru matrice normale U este unitară, în general complexă: R, rotația cu 30 de grade, și R² comută, dar R · R² = [0 −1; 1 0] nu este simetrică.',
            en: 'The relations with a real U and the equivalence with a symmetric AB are true only for symmetric matrices. For normal matrices U is unitary, complex in general: R, the rotation by 30 degrees, and R² commute, but R · R² = [0 −1; 1 0] is not symmetric.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'VI', titlu: 'Aplicatia IV - simplificare model/ comutativitate matrici' },
        { doc: 'slide', curs: 'V', titlu: 'Aplicatie 3: diagonalizare simultana matrici simetrice' },
      ],
      cere: ['simetrica', 'valoare_proprie', 'ortonormali', 'diagonala', 'matmul', 'teorema_spectrala', 'normala', 'diagonalizare_simultana'],
    },
  ],
}

export default grup

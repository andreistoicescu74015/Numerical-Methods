import { EXEMPLUL } from './_sursa'
import type { GrupNotiuni } from './_tipuri'

const grup: GrupNotiuni = {
  id: 'algoritm_qr',
  ordine: 74,
  titlu: { ro: 'Algoritmul QR', en: 'The QR algorithm' },
  notiuni: [
    {
      id: 'algoritmul_qr',
      grup: 'algoritm_qr',
      titlu: { ro: 'Algoritmul QR: cele două faze', en: 'The QR algorithm: the two phases' },
      text: {
        ro: 'Algoritmul QR calculează toate valorile proprii ale unei matrice: construiește un șir de matrice ortogonal asemenea cu cea dată, care, în afara unor cazuri rare, se apropie de o formă Schur a ei; când matricea este reală și are valori proprii complexe, aceasta este forma Schur reală, cu blocuri 2 × 2 pe diagonală. Este o deflație iterativă, care folosește în mod implicit metoda puterii și metoda puterii inverse. Are două faze. Prima, directă, aduce matricea la forma superior Hessenberg într-un număr finit de operații. A doua, iterativă, aplică pași QR care păstrează forma Hessenberg și micșorează elementele de sub diagonală; când unul devine neglijabil se anulează, iar problema se desparte în probleme mai mici. Faza întâi ieftinește faza a doua: un pas QR costă O(n²) operații pe o matrice Hessenberg, față de O(n³) pe una plină. Pasul simplu cu deplasare explicită, făcut cu numere reale, este de ajuns numai când toate valorile proprii sunt reale; pasul dublu cu deplasare implicită, adică doi pași contopiți într-unul, este pentru orice matrice reală, iar o matrice simetrică are o variantă mai ieftină. Cu câțiva pași pentru fiecare valoare proprie, costul total este O(n³).',
        en: 'The QR algorithm computes all the eigenvalues of a matrix: it builds a sequence of matrices orthogonally similar to the given one which, outside some rare cases, approaches a Schur form of it; when the matrix is real and has complex eigenvalues, this is the real Schur form, with 2 × 2 blocks on the diagonal. It is an iterative deflation, which uses the power method and the inverse power method implicitly. It has two phases. The first, direct, brings the matrix to upper Hessenberg form in a finite number of operations. The second, iterative, applies QR steps that keep the Hessenberg form and shrink the entries below the diagonal; when one becomes negligible it is set to zero, and the problem splits into smaller problems. The first phase makes the second cheaper: a QR step costs O(n²) operations on a Hessenberg matrix, against O(n³) on a full one. The single step with explicit shift, made with real numbers, is enough only when all the eigenvalues are real; the double step with implicit shift, that is two steps merged into one, is for every real matrix, and a symmetric matrix has a cheaper variant. With a few steps for every eigenvalue, the total cost is O(n³).',
      },
      formula: 'H_1 = Q_0^T A\\, Q_0, \\qquad H_{k+1} = Q_k^T H_k\\, Q_k, \\qquad H_k \\to S',
      exemplu: {
        ro: 'Algoritmul QRE, varianta cu pași simpli, pe A = [1 3 4; 3 2 1; 4 1 3] cu tol = 10⁻¹⁰: A fiind simetrică, faza întâi dă o matrice tridiagonală, [1 −5 0; −5 3.6 −0.2; 0 −0.2 1.4], iar faza iterativă se încheie după 6 iterații, cu diagonala (7.4704, −2.8697, 1.3994). Suma celor trei numere, 6 până la rotunjire, este urma lui A.',
        en: 'Algorithm QRE, the variant with single steps, on A = [1 3 4; 3 2 1; 4 1 3] with tol = 10⁻¹⁰: A being symmetric, the first phase gives a tridiagonal matrix, [1 −5 0; −5 3.6 −0.2; 0 −0.2 1.4], and the iterative phase ends after 6 iterations, with the diagonal (7.4704, −2.8697, 1.3994). The sum of the three numbers, 6 up to rounding, is the trace of A.',
      },
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Algoritmul QR' },
        { doc: 'slide', curs: 'V', titlu: 'Algoritm QR - Faza iterativa' },
        { doc: 'slide', curs: 'V', titlu: 'Un pas simplu QR cu deplasare explicita' },
        { doc: 'slide', curs: 'V', titlu: 'Algoritm QR cu pasi dubli, cu deplasari implicite' },
        { doc: 'seminar', nr: 4, loc: 'secțiunea 4.1' },
        { doc: 'laborator', nr: 5, loc: 'secțiunea 5.3.2' },
        { doc: 'laborator', nr: 5, loc: 'Algoritmul 5.12' },
        { doc: 'carte', loc: 'secțiunea 4.4' },
      ],
      cere: ['forma_schur_reala', 'hessenberg', 'calcul_iterativ_proprii', 'deflatie', 'asemanare', 'metoda_puterii_inverse', 'urma_determinant', 'complexitate'],
    },
    {
      id: 'proceduri_hr_gr',
      grup: 'algoritm_qr',
      titlu: { ro: 'Procedurile Hr, Hrs, Hrd, Gr, Grs, Grd', en: 'The procedures Hr, Hrs, Hrd, Gr, Grs, Grd' },
      text: {
        ro: 'Algoritmii pentru valori proprii și pentru valori singulare se scriu cu șase proceduri, care ascund calculele cu reflectori și rotații. Hr(a) calculează un reflector U = I − uuᵀ/β care anulează toate componentele lui a în afară de prima și întoarce vectorul transformat, u și β. Hrs(u, β, A) calculează UA, iar Hrd(A, u, β) calculează AU. Gr(a) calculează o rotație P de ordin 2 pentru care a doua componentă a lui Pᵀa este 0 și întoarce vectorul transformat, c și s; Grs(c, s, A) calculează PᵀA, iar Grd(A, c, s) calculează AP. Matricea P are blocul [c s; −s c] din noțiunea despre rotația Givens, dar aici la stânga se aplică Pᵀ, nu P; de aceea c = a_1/r și s = −a_2/r, cu r norma lui a: semnul lui s este opus celui de acolo. Înmulțirea la stânga schimbă liniile pe care acționează transformarea, cea la dreapta coloanele; o transformare de asemănare le face pe amândouă, cu aceeași matrice. Niciuna nu formează matricea U sau P: un reflector de ordin n aplicat unei matrice cu m coloane costă ≈ 4nm flopi, iar o rotație ≈ 6m. Algoritmul RFG calculează reflectorul în forma scalată, iar algoritmul ROTG rotația care se aplică la stânga direct, prin P.',
        en: 'The algorithms for eigenvalues and for singular values are written with six procedures, which hide the computations with reflectors and rotations. Hr(a) computes a reflector U = I − uuᵀ/β that annihilates all the components of a except the first and returns the transformed vector, u and β. Hrs(u, β, A) computes UA, and Hrd(A, u, β) computes AU. Gr(a) computes a rotation P of order 2 for which the second component of Pᵀa is 0 and returns the transformed vector, c and s; Grs(c, s, A) computes PᵀA, and Grd(A, c, s) computes AP. The matrix P has the block [c s; −s c] of the notion on the Givens rotation, but here Pᵀ, not P, is applied on the left; so c = a_1/r and s = −a_2/r, with r the norm of a: the sign of s is opposite to the one there. Multiplying on the left changes the rows the transformation acts on, multiplying on the right the columns; a similarity transformation does both, with the same matrix. None of them forms the matrix U or P: a reflector of order n applied to a matrix with m columns costs ≈ 4nm flops, and a rotation ≈ 6m. Algorithm RFG computes the reflector in the scaled form, and algorithm ROTG the rotation that is applied on the left directly, through P.',
      },
      formula: 'U = I_n - \\frac{u u^T}{\\beta}, \\qquad UA = A - u\\, \\frac{u^T A}{\\beta}, \\qquad AU = A - \\frac{A u}{\\beta}\\, u^T',
      exemplu: {
        ro: 'Pentru a = (3, 4), Hr dă, în forma nescalată, σ = 5, u = (8, 4), β = 40 și vectorul transformat (−5, 0). Aplicat la stânga matricei A = [3 2; 4 1], reflectorul calculează uᵀA/β = (1, 0.5) și scade u · (1, 0.5): rezultă [−5 −2; 0 −1]. Algoritmul RFG dă aceeași matrice U în forma scalată, u = (1.6, 0.8), β = 1.6. Pentru același a, Gr dă c = 0.6 și s = −0.8, iar Pᵀa = (5, 0).',
        en: 'For a = (3, 4), Hr gives, in the unscaled form, σ = 5, u = (8, 4), β = 40 and the transformed vector (−5, 0). Applied on the left to the matrix A = [3 2; 4 1], the reflector computes uᵀA/β = (1, 0.5) and subtracts u · (1, 0.5): the result is [−5 −2; 0 −1]. Algorithm RFG gives the same matrix U in the scaled form, u = (1.6, 0.8), β = 1.6. For the same a, Gr gives c = 0.6 and s = −0.8, and Pᵀa = (5, 0).',
      },
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Proceduri utilizate in alg. QR' },
        { doc: 'carte', loc: 'Tabelul 4.3', pentru: { ro: 'Costurile', en: 'The costs' } },
        { doc: 'carte', loc: 'relația (4.288)', pentru: { ro: 'Semnul lui s', en: 'The sign of s' } },
      ],
      cere: ['reflector', 'rotatie', 'asemanare', 'produs_exterior'],
    },
    {
      id: 'reducere_hessenberg',
      grup: 'algoritm_qr',
      titlu: { ro: 'Reducerea la forma Hessenberg (HQ)', en: 'Reduction to Hessenberg form (HQ)' },
      text: {
        ro: 'Teorema: pentru orice matrice pătrată reală A există o matrice ortogonală Q, calculabilă într-un număr finit de operații, astfel încât H = QᵀAQ este superior Hessenberg. Schema HQ lucrează coloană cu coloană: la pasul k, un reflector U_(k+1) anulează elementele coloanei k de sub subdiagonală, adică liniile k + 2 : n, apoi matricea se înmulțește și la dreapta cu U_(k+1), ca transformarea să fie o asemănare. Reflectorul nu atinge primele k linii și coloane; de aceea înmulțirea la dreapta nu strică zerourile abia create. Dacă s-ar anula și elementul de pe subdiagonală, ca la triangularizare, înmulțirea la dreapta le-ar strica: forma triunghiulară nu se poate atinge astfel. Matricea de transformare este Q = U_2U_3 ··· U_(n−1). Algoritmul este numeric stabil: matricea H calculată este exact ortogonal asemenea cu o matrice A + E, în care perturbația E este foarte mică față de A.',
        en: 'The theorem: for every real square matrix A there is an orthogonal matrix Q, computable in a finite number of operations, such that H = QᵀAQ is upper Hessenberg. Scheme HQ works column by column: at step k, a reflector U_(k+1) annihilates the entries of column k below the subdiagonal, that is rows k + 2 : n, then the matrix is also multiplied on the right by U_(k+1), so that the transformation is a similarity. The reflector does not touch the first k rows and columns; this is why the multiplication on the right does not destroy the zeros just created. If the entry on the subdiagonal were annihilated too, as in triangularization, the multiplication on the right would destroy them: the triangular form cannot be reached this way. The transformation matrix is Q = U_2U_3 ··· U_(n−1). The algorithm is numerically stable: the computed matrix H is exactly orthogonally similar to a matrix A + E, in which the perturbation E is very small compared with A.',
      },
      formula: 'H = Q^T A Q, \\qquad Q = U_2 U_3 \\cdots U_{n-1}, \\qquad U_{k+1} = \\begin{bmatrix} I_k & 0 \\\\ 0 & \\tilde{U}_{k+1} \\end{bmatrix}',
      exemplu: {
        ro: 'Pentru A = [1 2 3; 3 4 5; 4 6 7] este un singur pas. Reflectorul care duce (3, 4) în (−5, 0), aplicat liniilor 2 și 3, dă [1 2 3; −5 −7.2 −8.6; 0 0.4 0.2]; aplicat apoi coloanelor 2 și 3, dă H = [1 −3.6 0.2; −5 11.2 0.6; 0 −0.4 −0.2]. Urma, 12, și valorile proprii sunt cele ale lui A.',
        en: 'For A = [1 2 3; 3 4 5; 4 6 7] there is a single step. The reflector that takes (3, 4) to (−5, 0), applied to rows 2 and 3, gives [1 2 3; −5 −7.2 −8.6; 0 0.4 0.2]; applied then to columns 2 and 3, it gives H = [1 −3.6 0.2; −5 11.2 0.6; 0 −0.4 −0.2]. The trace, 12, and the eigenvalues are those of A.',
      },
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Reducerea la forma superior Hessenberg' },
        { doc: 'slide', curs: 'V', titlu: 'Algoritm HQc' },
        { doc: 'seminar', nr: 4, loc: 'secțiunea 4.1' },
        { doc: 'carte', loc: 'Teorema 4.14' },
        { doc: 'carte', loc: 'Algoritmul 4.3', pentru: { ro: 'Stabilitatea', en: 'Stability' } },
      ],
      cere: ['hessenberg', 'proceduri_hr_gr', 'asemanare', 'reflector', 'calcul_iterativ_proprii', 'stabilitate', 'urma_determinant'],
    },
    {
      id: 'hessenberg_gauss',
      grup: 'algoritm_qr',
      titlu: { ro: 'Forma Hessenberg cu transformări gaussiene', en: 'The Hessenberg form with Gaussian transformations' },
      text: {
        ro: 'Forma superior Hessenberg se poate obține și fără reflectori, cu transformările eliminării gaussiene cu pivotare parțială, aplicate ca asemănare: H = TAT⁻¹, cu T = M_(n−1)P_(n−1) ··· M_2P_2. La pasul k se caută pivotul, cel mai mare element în modul din coloana k sub diagonală, și se aduce pe linia k + 1 prin schimbarea a două linii; apoi din liniile de sub ea se scad multipli ai liniei k + 1, ca să se anuleze elementele coloanei k de sub subdiagonală. Ca transformarea să fie o asemănare, inversele se aplică la dreapta: se schimbă între ele aceleași două coloane, apoi la coloana k + 1 se adună coloanele k + 2 : n înmulțite cu multiplicatorii. Costul este jumătate din cel al reducerii cu reflectori. Se preferă totuși reflectorii, din două motive: transformările gaussiene pot fi numeric instabile, deși foarte rar în practică, iar, nefiind ortogonale, pot face valorile proprii ale lui H mai sensibile la perturbații decât cele ale lui A.',
        en: 'The upper Hessenberg form can also be obtained without reflectors, with the transformations of Gaussian elimination with partial pivoting, applied as a similarity: H = TAT⁻¹, with T = M_(n−1)P_(n−1) ··· M_2P_2. At step k the pivot is sought, the entry of largest absolute value of column k below the diagonal, and is brought to row k + 1 by swapping two rows; then multiples of row k + 1 are subtracted from the rows below it, to annihilate the entries of column k below the subdiagonal. For the transformation to be a similarity, the inverses are applied on the right: the same two columns are swapped, then columns k + 2 : n times the multipliers are added to column k + 1. The cost is half that of the reduction with reflectors. The reflectors are preferred nevertheless, for two reasons: Gaussian transformations can be numerically unstable, although very rarely in practice, and, not being orthogonal, they can make the eigenvalues of H more sensitive to perturbations than those of A.',
      },
      formula: 'H = T A T^{-1}, \\qquad T = M_{n-1} P_{n-1} \\cdots M_2 P_2, \\qquad A \\leftarrow M_{k+1} P_{k+1}\\, A\\, P_{k+1} M_{k+1}^{-1}',
      exemplu: {
        ro: 'Pentru A = [1 2 3; 3 4 5; 4 6 7]: pivotul coloanei 1 este 4, deci se schimbă liniile 2 și 3; multiplicatorul este 3/4 și linia 3 devine (0, −0.5, −0.25). La dreapta: se schimbă coloanele 2 și 3, apoi la coloana 2 se adună coloana 3 înmulțită cu 3/4. Rezultă H = [1 4.5 2; 4 11.5 6; 0 −0.625 −0.5], cu urma 12 și valorile proprii ale lui A.',
        en: 'For A = [1 2 3; 3 4 5; 4 6 7]: the pivot of column 1 is 4, so rows 2 and 3 are swapped; the multiplier is 3/4 and row 3 becomes (0, −0.5, −0.25). On the right: columns 2 and 3 are swapped, then column 3 times 3/4 is added to column 2. The result is H = [1 4.5 2; 4 11.5 6; 0 −0.625 −0.5], with the trace 12 and the eigenvalues of A.',
      },
      sursa: [
        { doc: 'seminar', nr: 4, loc: 'Problema 4.8' },
        { doc: 'carte', loc: 'Observația 4.4', pentru: { ro: 'De ce se preferă reflectorii', en: 'Why the reflectors are preferred' } },
      ],
      cere: ['reducere_hessenberg', 'ite', 'permutare_elementara', 'pivot', 'asemanare'],
    },
    {
      id: 'sir_qr',
      grup: 'algoritm_qr',
      titlu: { ro: 'Șirul QR și pasul QR', en: 'The QR sequence and the QR step' },
      text: {
        ro: 'Pornind de la o matrice superior Hessenberg H_1 = H, șirul QR se construiește prin două operații repetate: se factorizează QR matricea deplasată, H_k − μ_kI = Q_kR_k, apoi factorii se înmulțesc în ordine inversă și deplasarea se adună la loc, H_(k+1) = R_kQ_k + μ_kI. Trecerea de la H_k la H_(k+1) se numește un pas QR sau o transformare QR. Din prima relație, R_k = Q_kᵀ(H_k − μ_kI), deci H_(k+1) = Q_kᵀH_kQ_k: toate matricele șirului sunt ortogonal asemenea și au valorile proprii ale lui H. Dacă μ_k nu este valoare proprie a lui H, structura Hessenberg se păstrează de la un pas la altul. Cu deplasări bine alese și în afara unor cazuri rare, elementele de sub diagonală tind la 0, cu viteze diferite, iar șirul se apropie de o formă Schur, superior triunghiulară; dacă deplasările sunt reale, este nevoie ca și valorile proprii să fie reale. Coloanele produsului Q_1Q_2 ··· Q_k se apropie atunci, până la semn, de vectorii Schur ai lui H.',
        en: 'Starting from an upper Hessenberg matrix H_1 = H, the QR sequence is built by two repeated operations: the shifted matrix is QR factorized, H_k − μ_kI = Q_kR_k, then the factors are multiplied in reverse order and the shift is added back, H_(k+1) = R_kQ_k + μ_kI. The passage from H_k to H_(k+1) is called a QR step or a QR transformation. From the first relation, R_k = Q_kᵀ(H_k − μ_kI), so H_(k+1) = Q_kᵀH_kQ_k: all the matrices of the sequence are orthogonally similar and have the eigenvalues of H. If μ_k is not an eigenvalue of H, the Hessenberg structure is kept from one step to the next. With well chosen shifts and outside some rare cases, the entries below the diagonal tend to 0, at different speeds, and the sequence approaches a Schur form, upper triangular; if the shifts are real, the eigenvalues must be real too. The columns of the product Q_1Q_2 ··· Q_k then approach, up to sign, the Schur vectors of H.',
      },
      formula: 'H_k - \\mu_k I_n = Q_k R_k, \\qquad H_{k+1} = R_k Q_k + \\mu_k I_n = Q_k^T H_k\\, Q_k',
      exemplu: {
        ro: 'Pentru H = [3 1; 1 2] și μ = h_22 = 2: H − 2I = [1 1; 1 0] = QR cu Q = (1/√2) · [1 −1; 1 1] și R = (1/√2) · [2 1; 0 −1], iar RQ + 2I = [3.5 −0.5; −0.5 1.5]. Urma, 5, și determinantul, 5, s-au păstrat, iar elementul de sub diagonală a scăzut în modul de la 1 la 0.5. Următorii doi pași îl duc la 0.029 și la 0.000005.',
        en: 'For H = [3 1; 1 2] and μ = h_22 = 2: H − 2I = [1 1; 1 0] = QR with Q = (1/√2) · [1 −1; 1 1] and R = (1/√2) · [2 1; 0 −1], and RQ + 2I = [3.5 −0.5; −0.5 1.5]. The trace, 5, and the determinant, 5, were kept, and the entry below the diagonal went down in absolute value from 1 to 0.5. The next two steps take it to 0.029 and to 0.000005.',
      },
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Algoritm QR cu deplasare explicita' },
        { doc: 'seminar', nr: 4, loc: 'secțiunea 4.1' },
        { doc: 'laborator', nr: 5, loc: 'secțiunea 5.3.2' },
        { doc: 'carte', loc: 'secțiunea 4.4.2' },
      ],
      cere: ['qr', 'factorizare_qr', 'deplasare', 'asemanare', 'hessenberg', 'forma_schur', 'urma_determinant'],
    },
    {
      id: 'qr_metoda_puterii',
      grup: 'algoritm_qr',
      titlu: { ro: 'De ce converge șirul QR', en: 'Why the QR sequence converges' },
      text: {
        ro: 'Convergența șirului QR se explică prin două procese ascunse în el. Primul: ultima coloană a transformării cumulate Q̃_k = Q_1 ··· Q_(k−1) face, de la un pas la altul, o iterație a metodei puterii inverse pentru matricea Hᵀ, cu deplasarea μ_k. Dacă deplasarea este câtul Rayleigh al acestei coloane, convergența către o valoare proprie simplă este, în apropierea limitei, pătratică; iar acest cât este chiar elementul din colțul dreapta jos al matricei curente, μ_k = h_nn⁽ᵏ⁾. Când ultima coloană devine vector propriu al lui Hᵀ, ultima linie a matricei curente devine (0, ..., 0, λ): elementul h_(n,n−1) tinde la 0 și o valoare proprie apare în colț. Al doilea: prima coloană a lui Q̃_k face metoda puterii cu deplasare pentru H. Dacă matricele H − μ_kI au o valoare proprie dominantă, coloana tinde către vectorul ei propriu și elementul h_21 tinde la 0, dar mai lent; dacă modulul cel mai mare aparține unei perechi complex conjugate, h_21 nu tinde la 0. Cele două deflații au loc în același timp, iar celelalte elemente de sub diagonală au și ele, de regulă, tendința de a se anula. Dacă toate valorile proprii sunt reale, în practică ajung în medie între două și patru iterații pentru fiecare, după toleranță.',
        en: 'The convergence of the QR sequence is explained by two processes hidden in it. The first: the last column of the accumulated transformation Q̃_k = Q_1 ··· Q_(k−1) performs, from one step to the next, an iteration of the inverse power method for the matrix Hᵀ, with the shift μ_k. If the shift is the Rayleigh quotient of this column, the convergence to a simple eigenvalue is quadratic close to the limit; and this quotient is precisely the entry in the lower right corner of the current matrix, μ_k = h_nn⁽ᵏ⁾. When the last column becomes an eigenvector of Hᵀ, the last row of the current matrix becomes (0, ..., 0, λ): the entry h_(n,n−1) tends to 0 and an eigenvalue appears in the corner. The second: the first column of Q̃_k performs the power method with shift for H. If the matrices H − μ_kI have a dominant eigenvalue, the column tends to its eigenvector and the entry h_21 tends to 0, but more slowly; if the largest absolute value belongs to a complex conjugate pair, h_21 does not tend to 0. The two deflations take place at the same time, and the other entries below the diagonal, as a rule, also tend to vanish. If all the eigenvalues are real, in practice two to four iterations are enough on average for each, depending on the tolerance.',
      },
      formula: '\\tilde{q}_n^{(k+1)} = r_{nn}^{(k)} \\bigl( H^T - \\mu_k I_n \\bigr)^{-1} \\tilde{q}_n^{(k)} \\;\\; (\\mu_k \\notin \\lambda(H)), \\qquad \\mu_k = \\bigl( \\tilde{q}_n^{(k)} \\bigr)^T H\\, \\tilde{q}_n^{(k)} = h_{nn}^{(k)}',
      exemplu: {
        ro: 'Pentru H = [4 3; 0.5 1], cu μ_k = h_22 la fiecare pas, elementul h_21 ia în modul valorile 0.5, 0.081, 0.0010, 0.00000017: fiecare este de ordinul pătratului celui dinainte. Pentru matricea simetrică [3 1; 1 2] valorile sunt 1, 0.5, 0.029, 0.000005: de ordinul cubului.',
        en: 'For H = [4 3; 0.5 1], with μ_k = h_22 at every step, the entry h_21 takes in absolute value the values 0.5, 0.081, 0.0010, 0.00000017: each is of the order of the square of the previous one. For the symmetric matrix [3 1; 1 2] the values are 1, 0.5, 0.029, 0.000005: of the order of the cube.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Algoritm QR cu deplasare explicita' },
          scrie: {
            ro: '"Alegerea μ_k = h_nn⁽ᵏ⁾ a deplasarii originii garanteaza o rata excelenta de convergenta", "i.e. de anulare asimptotica a elementului h_(n,n−1)⁽ᵏ⁾".',
            en: '"Alegerea μ_k = h_nn⁽ᵏ⁾ a deplasarii originii garanteaza o rata excelenta de convergenta" (the choice μ_k = h_nn⁽ᵏ⁾ of the shift of the origin guarantees an excellent rate of convergence), "i.e. de anulare asimptotica a elementului h_(n,n−1)⁽ᵏ⁾" (i.e. of asymptotic annihilation of the entry h_(n,n−1)⁽ᵏ⁾).',
          },
          corect: {
            ro: 'Când șirul converge către o valoare proprie simplă, rata este pătratică, dar convergența nu este garantată: pentru [0 1; 1 0] deplasarea este 0, iar pasul lasă matricea aceeași, până la semne.',
            en: 'When the sequence converges to a simple eigenvalue, the rate is quadratic, but the convergence is not guaranteed: for [0 1; 1 0] the shift is 0, and the step leaves the matrix the same, up to signs.',
          },
        },
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Algoritm QR cu deplasare explicita' },
          scrie: {
            ro: '"Din experienta numerica s-a dedus ca, pentru calculul unei valori proprii a unei matrice Hessenberg, sunt suficiente 1.5 − 2 iteratii QR". La fel scrie cartea cursului.',
            en: '"Din experienta numerica s-a dedus ca, pentru calculul unei valori proprii a unei matrice Hessenberg, sunt suficiente 1.5 − 2 iteratii QR" (from numerical experience it was deduced that 1.5 − 2 QR iterations are enough for computing one eigenvalue of a Hessenberg matrix). The course book writes the same.',
          },
          corect: {
            ro: 'Estimarea este optimistă pentru deplasarea μ = h_nn. Pe matrice aleatoare cu valori proprii reale și n între 6 și 48, media a fost între 1.9 și 2.7 iterații pentru fiecare valoare proprie la toleranța 10⁻⁶ și între 2.4 și 3.6 la 10⁻¹⁴. Aproximativ două ajung la pasul dublu și la pasul simetric cu deplasarea Wilkinson.',
            en: 'The estimate is optimistic for the shift μ = h_nn. On random matrices with real eigenvalues and n between 6 and 48, the average was between 1.9 and 2.7 iterations for each eigenvalue at the tolerance 10⁻⁶ and between 2.4 and 3.6 at 10⁻¹⁴. About two are enough for the double step and for the symmetric step with the Wilkinson shift.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Algoritm QR cu deplasare explicita' },
        { doc: 'carte', loc: 'secțiunea 4.4.2' },
      ],
      cere: ['sir_qr', 'metoda_puterii_inverse', 'cat_rayleigh', 'convergenta_patratica', 'deflatie', 'valoare_dominanta'],
    },
    {
      id: 'element_neglijabil',
      grup: 'algoritm_qr',
      titlu: { ro: 'Anularea elementelor subdiagonale neglijabile', en: 'Zeroing the negligible subdiagonal entries' },
      text: {
        ro: 'Elementele de sub diagonală care tind la 0 în șirul QR nu devin, de regulă, exact 0. Un element h_(i+1,i) se consideră numeric neglijabil și se înlocuiește cu 0 atunci când modulul lui este mic față de vecinii de pe diagonală: |h_(i+1,i)| ≤ tol (|h_ii| + |h_(i+1,i+1)|), cu tol o toleranță prescrisă. Testul este relativ, deci nu depinde de mărimea elementelor matricei; un test absolut, |h_(i+1,i)| < tol, este mai simplu, dar cel relativ este de preferat. Când se anulează h_(n,n−1), elementul h_nn devine o valoare proprie calculată, iar iterațiile continuă pe matricea de ordin n − 1: aceasta este deflația din algoritmul QR. Un zero în altă poziție desparte matricea în două blocuri diagonale, care se tratează separat. Anularea adună la matrice o perturbație de normă cel mult egală cu pragul testului. Dacă matricea este simetrică, fiecare valoare proprie se schimbă și ea cel mult cu atât; dacă nu este, eroarea unei valori proprii sensibile la perturbații poate fi mult mai mare. La algoritmul QR simetric testul este același, scris cu diagonala f și subdiagonala g: |g_k| ≤ tol (|f_k| + |f_(k+1)|).',
        en: 'The entries below the diagonal that tend to 0 in the QR sequence do not, as a rule, become exactly 0. An entry h_(i+1,i) is considered numerically negligible and is replaced by 0 when its absolute value is small compared with its neighbours on the diagonal: |h_(i+1,i)| ≤ tol (|h_ii| + |h_(i+1,i+1)|), with tol a prescribed tolerance. The test is relative, so it does not depend on the size of the entries of the matrix; an absolute test, |h_(i+1,i)| < tol, is simpler, but the relative one is to be preferred. When h_(n,n−1) is set to zero, the entry h_nn becomes a computed eigenvalue, and the iterations go on with the matrix of order n − 1: this is the deflation of the QR algorithm. A zero in another position splits the matrix into two diagonal blocks, which are treated separately. Zeroing adds to the matrix a perturbation of norm at most equal to the threshold of the test. If the matrix is symmetric, every eigenvalue also changes by at most that much; if it is not, the error of an eigenvalue sensitive to perturbations can be much larger. For the symmetric QR algorithm the test is the same, written with the diagonal f and the subdiagonal g: |g_k| ≤ tol (|f_k| + |f_(k+1)|).',
      },
      formula: '|h_{i+1,i}| \\le \\mathit{tol}\\, \\bigl( |h_{ii}| + |h_{i+1,i+1}| \\bigr) \\;\\Longrightarrow\\; h_{i+1,i} \\leftarrow 0',
      exemplu: {
        ro: 'Cu tol = 10⁻¹⁰, h_(n−1,n−1) = 2 și h_nn = 1, pragul este 3 · 10⁻¹⁰: un element h_(n,n−1) = 5 · 10⁻¹² se anulează, iar 1 se reține ca valoare proprie. Pentru matricea nesimetrică [1 100; 10⁻¹⁰ 1] și aceeași toleranță pragul este 2 · 10⁻¹⁰, deci elementul 10⁻¹⁰ se anulează, dar valorile proprii sunt 1.0001 și 0.9999: o eroare de 10⁻⁴. Algoritmul QRE folosește testul absolut: pe A = [1 3 4; 3 2 1; 4 1 3] face 6 iterații pentru tol = 10⁻⁵ și pentru tol = 10⁻¹⁰ și 7 pentru tol = 10⁻¹⁵.',
        en: 'With tol = 10⁻¹⁰, h_(n−1,n−1) = 2 and h_nn = 1, the threshold is 3 · 10⁻¹⁰: an entry h_(n,n−1) = 5 · 10⁻¹² is set to zero, and 1 is kept as an eigenvalue. For the nonsymmetric matrix [1 100; 10⁻¹⁰ 1] and the same tolerance the threshold is 2 · 10⁻¹⁰, so the entry 10⁻¹⁰ is set to zero, but the eigenvalues are 1.0001 and 0.9999: an error of 10⁻⁴. Algorithm QRE uses the absolute test: on A = [1 3 4; 3 2 1; 4 1 3] it makes 6 iterations for tol = 10⁻⁵ and for tol = 10⁻¹⁰ and 7 for tol = 10⁻¹⁵.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Algoritm QR pentru matrici reale' },
          scrie: {
            ro: 'Când se anulează un element subdiagonal neglijabil, "Putem considera ca are loc o evaluare a valorii proprii, cu o eroare de ordinul tolerantei tol".',
            en: 'When a negligible subdiagonal entry is annihilated, "Putem considera ca are loc o evaluare a valorii proprii, cu o eroare de ordinul tolerantei tol" (we may consider that the eigenvalue is evaluated with an error of the order of the tolerance tol).',
          },
          corect: {
            ro: 'De ordinul toleranței este perturbația matricei. Eroarea valorii proprii este de același ordin când matricea este simetrică; altfel poate fi mult mai mare: pentru [1 100; 10⁻¹⁰ 1] și tol = 10⁻¹⁰ este 10⁻⁴.',
            en: 'What is of the order of the tolerance is the perturbation of the matrix. The error of the eigenvalue is of the same order when the matrix is symmetric; otherwise it can be much larger: for [1 100; 10⁻¹⁰ 1] and tol = 10⁻¹⁰ it is 10⁻⁴.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Algoritm QR cu deplasare explicita' },
        { doc: 'slide', curs: 'V', titlu: 'Algoritm QR pentru matrici reale' },
        { doc: 'slide', curs: 'V', titlu: 'Algoritm QR cu pasi dubli, cu deplasari implicite' },
        { doc: 'slide', curs: 'V', titlu: 'Algoritmul QR simetric pentru matrici reale simetrice' },
        { doc: 'laborator', nr: 5, loc: 'Algoritmul 5.12', pentru: { ro: 'Testul absolut', en: 'The absolute test' } },
        { doc: 'laborator', nr: 5, loc: 'Observația 3', pentru: { ro: 'Testul relativ', en: 'The relative test' } },
        { doc: 'carte', loc: 'secțiunea 4.11', pentru: { ro: 'Eroarea valorilor proprii', en: 'The error of the eigenvalues' } },
      ],
      cere: ['sir_qr', 'criteriu_oprire', 'deflatie', 'spectru', 'perturbatii_simetrice'],
    },
    {
      id: 'pas_qr',
      grup: 'algoritm_qr',
      titlu: { ro: 'Un pas QR cu rotații pe o matrice Hessenberg', en: 'A QR step with rotations on a Hessenberg matrix' },
      text: {
        ro: 'Un pas simplu QR cu deplasare explicită se face pe loc, în matricea H, cu n − 1 rotații. Se alege μ = h_nn și se scade de pe diagonală. Pentru k = 1 : n − 1, rotația P_(k,k+1) anulează elementul (k + 1, k), singurul de sub diagonală din coloana k; ea se aplică la stânga, deci combină liniile k și k + 1, iar perechile (c_k, s_k) se păstrează. Matricea a devenit R. Produsul RQ se obține fără a forma Q: aceleași rotații, transpuse, se aplică la dreapta, pe coloanele k și k + 1, în aceeași ordine. Fiecare dintre ele umple la loc un singur element de sub diagonală, deci rezultatul este tot o matrice Hessenberg. La sfârșit se adună μ pe diagonală. Costul este O(n²), față de O(n³) pentru factorizarea QR a unei matrice pline. Rotațiile și deplasarea de aici sunt reale, iar cu ele șirul ajunge la forma triunghiulară numai când toate valorile proprii sunt reale. Pentru o matrice complexă pasul este același, cu rotații complexe.',
        en: 'A single QR step with explicit shift is done in place, in the matrix H, with n − 1 rotations. One chooses μ = h_nn and subtracts it from the diagonal. For k = 1 : n − 1, the rotation P_(k,k+1) annihilates the entry (k + 1, k), the only one below the diagonal in column k; it is applied on the left, so it combines rows k and k + 1, and the pairs (c_k, s_k) are kept. The matrix has become R. The product RQ is obtained without forming Q: the same rotations, transposed, are applied on the right, to columns k and k + 1, in the same order. Each of them fills back a single entry below the diagonal, so the result is again a Hessenberg matrix. At the end μ is added to the diagonal. The cost is O(n²), against O(n³) for the QR factorization of a full matrix. The rotations and the shift given here are real, and with them the sequence reaches the triangular form only when all the eigenvalues are real. For a complex matrix the step is the same, with complex rotations.',
      },
      formula: 'R = P_{n-1,n} \\cdots P_{23}\\, P_{12}\\, (H - \\mu I_n), \\qquad H \\leftarrow R\\, P_{12}^T P_{23}^T \\cdots P_{n-1,n}^T + \\mu I_n',
      exemplu: {
        ro: 'Pentru T = [1 1 0; 1 2 1; 0 1 1] și μ = t_33 = 1: T − I = [0 1 0; 1 1 1; 0 1 0]. Prima rotație aduce linia 2 în locul liniei 1, a doua anulează elementul (3, 2); cu r > 0 la fiecare rotație rezultă R = [1 1 1; 0 √2 0; 0 0 0]. După înmulțirile la dreapta și adunarea lui μ: T ← [2 √2 0; √2 1 0; 0 0 1]. Elementul (3, 2) este exact 0, pentru că deplasarea 1 era chiar o valoare proprie; celelalte două, 3 și 0, sunt ale blocului [2 √2; √2 1].',
        en: 'For T = [1 1 0; 1 2 1; 0 1 1] and μ = t_33 = 1: T − I = [0 1 0; 1 1 1; 0 1 0]. The first rotation brings row 2 in place of row 1, the second annihilates the entry (3, 2); with r > 0 in every rotation the result is R = [1 1 1; 0 √2 0; 0 0 0]. After the multiplications on the right and the addition of μ: T ← [2 √2 0; √2 1 0; 0 0 1]. The entry (3, 2) is exactly 0, because the shift 1 was itself an eigenvalue; the other two, 3 and 0, belong to the block [2 √2; √2 1].',
      },
      greseli: [
        {
          loc: { doc: 'carte', loc: 'Problema 3.23' },
          scrie: {
            ro: '"Qᵀ = P_12P_23 ... P_(n−1,n)".',
            en: '"Qᵀ = P_12P_23 ... P_(n−1,n)".',
          },
          corect: {
            ro: 'Prima rotație aplicată stă la dreapta: Qᵀ = P_(n−1,n) ... P_23P_12. Cu ordinea tipărită rotația P_(n−1,n) ar lucra prima, iar QᵀA nu ar ieși superior triunghiulară.',
            en: 'The first rotation applied stands on the right: Qᵀ = P_(n−1,n) ... P_23P_12. With the printed order the rotation P_(n−1,n) would work first, and QᵀA would not come out upper triangular.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Algoritm QR cu deplasare explicita' },
        { doc: 'slide', curs: 'V', titlu: 'Un pas simplu QR cu deplasare explicita' },
        { doc: 'seminar', nr: 4, loc: 'Problema 4.9' },
        { doc: 'carte', loc: 'secțiunea 4.4.2' },
        { doc: 'slide', curs: 'V', titlu: 'Exemplu', pentru: EXEMPLUL },
      ],
      cere: ['sir_qr', 'rotatie', 'hessenberg', 'complexitate'],
    },
    {
      id: 'pas_dublu',
      grup: 'algoritm_qr',
      titlu: { ro: 'Pasul dublu QR', en: 'The double QR step' },
      text: {
        ro: 'La o matrice reală cu valori proprii complexe, deplasarea reală μ = h_nn nu mai asigură convergența, iar o deplasare complexă ar cere aritmetică complexă. Soluția: doi pași QR consecutivi, cu deplasările μ_1 și μ_2 egale cu valorile proprii ale blocului 2 × 2 din colțul dreapta jos, se contopesc într-unul singur. Deplasările intră în calcul doar prin suma s = μ_1 + μ_2 și produsul p = μ_1μ_2, adică urma și determinantul blocului, care sunt reale chiar când μ_1 și μ_2 sunt complex conjugate. Schema explicită: se formează M = H² − sH + pI, se factorizează M = Q̂R̂ și se calculează H ← Q̂ᵀHQ̂. Dacă Q_1, R_1 și Q_2, R_2 sunt factorii celor doi pași simpli, atunci Q̂ = Q_1Q_2 și R̂ = R_2R_1, cu factorii lui R̂ în ordine inversă. Formarea lui M costă O(n³) operații; de aceea schema explicită nu se folosește, iar același rezultat, până la semne, se obține în O(n²) cu deplasarea implicită, dacă H este ireductibilă și cel mult una dintre deplasări este valoare proprie a ei.',
        en: 'For a real matrix with complex eigenvalues, the real shift μ = h_nn no longer ensures convergence, and a complex shift would need complex arithmetic. The solution: two consecutive QR steps, with the shifts μ_1 and μ_2 equal to the eigenvalues of the 2 × 2 block in the lower right corner, are merged into one. The shifts enter the computation only through the sum s = μ_1 + μ_2 and the product p = μ_1μ_2, that is the trace and the determinant of the block, which are real even when μ_1 and μ_2 are complex conjugate. The explicit scheme: one forms M = H² − sH + pI, factorizes M = Q̂R̂ and computes H ← Q̂ᵀHQ̂. If Q_1, R_1 and Q_2, R_2 are the factors of the two single steps, then Q̂ = Q_1Q_2 and R̂ = R_2R_1, with the factors of R̂ in reverse order. Forming M costs O(n³) operations; this is why the explicit scheme is not used, and the same result, up to signs, is obtained in O(n²) with the implicit shift, if H is irreducible and at most one of the shifts is an eigenvalue of it.',
      },
      formula: 'M = H^2 - s H + p\\, I_n = (H - \\mu_2 I_n)(H - \\mu_1 I_n) = \\hat{Q} \\hat{R}, \\qquad H \\leftarrow \\hat{Q}^T H \\hat{Q}, \\qquad s = h_{n-1,n-1} + h_{nn}, \\quad p = h_{n-1,n-1} h_{nn} - h_{n-1,n} h_{n,n-1}',
      exemplu: {
        ro: 'Pentru H = [1 2 3; 1 1 −1; 0 1 1], blocul din colț [1 −1; 1 1] are valorile proprii 1 ± i, deci s = 2 și p = 2, iar M = H² − 2H + 2I = [3 3 −2; 0 2 3; 1 0 0] este reală. Pașii simpli cu deplasări reale nu ajung: algoritmul QRE, aplicat matricei [2 3 2 −6; 1 0 0 0; 0 1 0 0; 0 0 1 0], cu valorile proprii 3, 1 și −1 ± i, izolează pe diagonală 3 și 1, dar blocul 2 × 2 al perechii −1 ± i rămâne nedespărțit oricâte iterații s-ar face.',
        en: 'For H = [1 2 3; 1 1 −1; 0 1 1], the corner block [1 −1; 1 1] has the eigenvalues 1 ± i, so s = 2 and p = 2, and M = H² − 2H + 2I = [3 3 −2; 0 2 3; 1 0 0] is real. Single steps with real shifts are not enough: algorithm QRE, applied to the matrix [2 3 2 −6; 1 0 0 0; 0 1 0 0; 0 0 1 0], with the eigenvalues 3, 1 and −1 ± i, isolates 3 and 1 on the diagonal, but the 2 × 2 block of the pair −1 ± i stays unsplit however many iterations are made.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Strategia pasilor dubli - schema de calcul' },
          scrie: {
            ro: '"M = Q̂R̂, unde Q̂ = Q_kQ_(k+1) si R̂ = R_kR_(k+1)". La fel scrie cartea cursului.',
            en: '"M = Q̂R̂, unde Q̂ = Q_kQ_(k+1) si R̂ = R_kR_(k+1)" (where Q̂ = Q_kQ_(k+1) and R̂ = R_kR_(k+1)). The course book writes the same.',
          },
          corect: {
            ro: 'R̂ = R_(k+1)R_k: M = Q_kQ_(k+1)R_(k+1)R_k.',
            en: 'R̂ = R_(k+1)R_k: M = Q_kQ_(k+1)R_(k+1)R_k.',
          },
        },
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Ideea algoritmului QR cu deplasare implicita' },
          scrie: {
            ro: 'La pasul dublu, "matricele H_k si H_(k+2) = Q_kᵀH_kQ_k au structura superior Hessenberg si sunt ortogonal asemenea".',
            en: 'In the double step, "matricele H_k si H_(k+2) = Q_kᵀH_kQ_k au structura superior Hessenberg si sunt ortogonal asemenea" (the matrices H_k and H_(k+2) = Q_kᵀH_kQ_k have the upper Hessenberg structure and are orthogonally similar).',
          },
          corect: {
            ro: 'H_(k+2) = Q̂ᵀH_kQ̂, cu Q̂ = Q_kQ_(k+1); Q_kᵀH_kQ_k este H_(k+1).',
            en: 'H_(k+2) = Q̂ᵀH_kQ̂, with Q̂ = Q_kQ_(k+1); Q_kᵀH_kQ_k is H_(k+1).',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Strategia pasilor dubli - cazul real' },
        { doc: 'slide', curs: 'V', titlu: 'Strategia pasilor dubli' },
        { doc: 'slide', curs: 'V', titlu: 'Strategia pasilor dubli - schema de calcul' },
        { doc: 'slide', curs: 'V', titlu: 'Pas dublu QR cu deplasare implicita pentru matrici reale' },
        { doc: 'carte', loc: 'secțiunea 4.4.2' },
      ],
      cere: ['sir_qr', 'forma_schur_reala', 'urma_determinant', 'complexitate'],
    },
    {
      id: 'ireductibila',
      grup: 'algoritm_qr',
      titlu: { ro: 'Matrice Hessenberg ireductibilă', en: 'Irreducible Hessenberg matrix' },
      text: {
        ro: 'O matrice superior Hessenberg este ireductibilă dacă toate elementele subdiagonalei sunt nenule: h_(j+1,j) ≠ 0 pentru j = 1 : n − 1. Dacă un element subdiagonal este 0, matricea este superior triunghiulară pe blocuri, iar spectrul ei este reuniunea spectrelor celor două blocuri diagonale: problema se desparte în două probleme mai mici, fiecare cu o matrice Hessenberg. De aceea pașii QR cu deplasare implicită se aplică doar unui bloc ireductibil, iar algoritmul caută la fiecare iterație zerourile de pe subdiagonală. La fel, o matrice tridiagonală simetrică este ireductibilă dacă toate elementele de lângă diagonală sunt nenule; valorile ei proprii sunt atunci toate diferite.',
        en: 'An upper Hessenberg matrix is irreducible when all the entries of its subdiagonal are nonzero: h_(j+1,j) ≠ 0 for j = 1 : n − 1. If a subdiagonal entry is 0, the matrix is block upper triangular, and its spectrum is the union of the spectra of the two diagonal blocks: the problem splits into two smaller problems, each with a Hessenberg matrix. This is why the QR steps with implicit shift are applied only to an irreducible block, and the algorithm looks for the zeros of the subdiagonal at every iteration. Likewise, a symmetric tridiagonal matrix is irreducible when all the entries next to the diagonal are nonzero; its eigenvalues are then all different.',
      },
      formula: 'h_{j+1,j} \\neq 0, \\quad j = 1 : n - 1',
      exemplu: {
        ro: 'H = [1 2 3; 4 5 6; 0 0 7] are h_32 = 0, deci este reductibilă: valorile ei proprii sunt cele ale blocului [1 2; 4 5], adică 3 + 2√3 și 3 − 2√3, și 7. Matricea [1 2 3; 4 5 6; 0 8 7] este ireductibilă.',
        en: 'H = [1 2 3; 4 5 6; 0 0 7] has h_32 = 0, so it is reducible: its eigenvalues are those of the block [1 2; 4 5], that is 3 + 2√3 and 3 − 2√3, and 7. The matrix [1 2 3; 4 5 6; 0 8 7] is irreducible.',
      },
      greseli: [
        {
          loc: { doc: 'carte', loc: 'Problema 4.63' },
          scrie: {
            ro: '"x(2 : n) = S_12⁻¹S_11x(1)".',
            en: '"x(2 : n) = S_12⁻¹S_11x(1)".',
          },
          corect: {
            ro: 'Lipsește un minus: din S_11x(1) + S_12x(2 : n) = 0 rezultă x(2 : n) = −S_12⁻¹S_11x(1). Pentru T = [2 1; 1 2] și λ = 3, S_11 = −1 și S_12 = 1, iar vectorul propriu este (1, 1); forma tipărită dă (1, −1). Concluzia răspunsului rămâne adevărată.',
            en: 'A minus sign is missing: S_11x(1) + S_12x(2 : n) = 0 gives x(2 : n) = −S_12⁻¹S_11x(1). For T = [2 1; 1 2] and λ = 3, S_11 = −1 and S_12 = 1, and the eigenvector is (1, 1); the printed form gives (1, −1). The conclusion of the answer stays true.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Ideea algoritmului QR cu deplasare implicita' },
        { doc: 'slide', curs: 'V', titlu: 'Algoritm QR pentru matrici reale' },
        { doc: 'slide', curs: 'V', titlu: 'Un pas QR simetric cu deplasare implicita' },
        { doc: 'carte', loc: 'Definiția 4.6' },
        { doc: 'carte', loc: 'Problema 4.63', pentru: { ro: 'Valorile proprii diferite', en: 'The different eigenvalues' } },
      ],
      cere: ['hessenberg', 'spectru', 'bloc'],
    },
    {
      id: 'q_implicit',
      grup: 'algoritm_qr',
      titlu: { ro: 'Teorema pe care se sprijină deplasarea implicită', en: 'The theorem behind the implicit shift' },
      text: {
        ro: 'Teorema: fie H = UᵀAU și G = VᵀAV două matrice superior Hessenberg ireductibile, obținute din aceeași matrice A cu transformările ortogonale U și V. Dacă U și V au aceeași primă coloană, atunci celelalte coloane diferă cel mult prin semn, iar H = DGD cu D = diag(1, ±1, ..., ±1): elementele lui H și G au aceleași module. Cu alte cuvinte, prima coloană a transformării hotărăște, până la semne, toată reducerea la forma Hessenberg. Consecința practică: pentru a face un pas QR nu este nevoie de factorizarea QR a matricei deplasate; ajunge o transformare care are prima coloană corectă, urmată de refacerea formei Hessenberg. Deplasarea intră atunci în calcul doar prin această primă coloană, de unde numele de deplasare implicită. În cazul complex, semnele sunt înlocuite de numere de modul 1.',
        en: 'The theorem: let H = UᵀAU and G = VᵀAV be two irreducible upper Hessenberg matrices, obtained from the same matrix A with the orthogonal transformations U and V. If U and V have the same first column, then the other columns differ at most by sign, and H = DGD with D = diag(1, ±1, ..., ±1): the entries of H and G have the same absolute values. In other words, the first column of the transformation decides, up to signs, the whole reduction to Hessenberg form. The practical consequence: to make a QR step the QR factorization of the shifted matrix is not needed; a transformation with the correct first column, followed by the restoration of the Hessenberg form, is enough. The shift then enters the computation only through this first column, hence the name implicit shift. In the complex case, the signs are replaced by numbers of absolute value 1.',
      },
      formula: 'H = U^T A U, \\quad G = V^T A V, \\quad U e_1 = V e_1 \\;\\Longrightarrow\\; H = D\\, G\\, D, \\quad D = \\mathrm{diag}(1, \\delta_2, \\dots, \\delta_n), \\;\\; \\delta_j \\in \\{-1, 1\\}',
      exemplu: {
        ro: 'A = [1 2 3; 3 4 5; 4 6 7] se aduce la forma Hessenberg anulând elementul (3, 1), cu o transformare care lucrează pe liniile și coloanele 2 și 3. Cu un reflector rezultă H = [1 −3.6 0.2; −5 11.2 0.6; 0 −0.4 −0.2], cu o rotație G = [1 3.6 0.2; 5 11.2 −0.6; 0 0.4 −0.2]. Ambele transformări au prima coloană e_1, iar H = DGD cu D = diag(1, −1, 1).',
        en: 'A = [1 2 3; 3 4 5; 4 6 7] is brought to Hessenberg form by annihilating the entry (3, 1), with a transformation that works on rows and columns 2 and 3. A reflector gives H = [1 −3.6 0.2; −5 11.2 0.6; 0 −0.4 −0.2], a rotation gives G = [1 3.6 0.2; 5 11.2 −0.6; 0 0.4 −0.2]. Both transformations have the first column e_1, and H = DGD with D = diag(1, −1, 1).',
      },
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Ideea algoritmului QR cu deplasare implicita' },
        { doc: 'slide', curs: 'V', titlu: 'Pas dublu QR cu deplasare implicita pentru matrici reale' },
        { doc: 'slide', curs: 'V', titlu: 'Un pas QR simetric cu deplasare implicita' },
        { doc: 'carte', loc: 'Teorema 4.15' },
        { doc: 'carte', loc: 'Observația 4.6' },
      ],
      cere: ['ireductibila', 'reducere_hessenberg', 'ortogonala'],
    },
    {
      id: 'vector_deplasare',
      grup: 'algoritm_qr',
      titlu: { ro: 'Vectorul de deplasare implicită', en: 'The implicit shift vector' },
      text: {
        ro: 'Pentru pasul dublu cu deplasare implicită este nevoie doar de prima coloană a transformării Q̂ a pasului dublu explicit. Până la semn, ea este prima coloană a matricei M = H² − sH + pI, împărțită la norma ei. Pentru că H este superior Hessenberg, prima coloană a lui M are nenule doar primele trei componente, care se calculează direct din cinci elemente ale lui H, h_11, h_12, h_21, h_22 și h_32, și din s și p, fără a forma M. Vectorul w format din aceste trei componente se numește vector de deplasare implicită; calculul lui (Algoritmul VD2) costă O(1) operații, oricât de mare ar fi n. La algoritmul QR simetric, unde pasul este simplu, vectorul are două componente: w = (f_1 − μ, g_1), elementele nenule din prima coloană a lui T − μI, cu f diagonala și g subdiagonala matricei tridiagonale T.',
        en: 'For the double step with implicit shift only the first column of the transformation Q̂ of the explicit double step is needed. Up to sign, it is the first column of the matrix M = H² − sH + pI, divided by its norm. Because H is upper Hessenberg, the first column of M has only its first three components nonzero, and they are computed directly from five entries of H, h_11, h_12, h_21, h_22 and h_32, and from s and p, without forming M. The vector w made of these three components is called the implicit shift vector; computing it (Algorithm VD2) costs O(1) operations, however large n is. For the symmetric QR algorithm, where the step is single, the vector has two components: w = (f_1 − μ, g_1), the nonzero entries of the first column of T − μI, with f the diagonal and g the subdiagonal of the tridiagonal matrix T.',
      },
      formula: 'w = \\begin{bmatrix} h_{11}^2 + h_{12} h_{21} - s\\, h_{11} + p \\\\ h_{21} (h_{11} + h_{22} - s) \\\\ h_{21} h_{32} \\end{bmatrix}, \\qquad s = h_{n-1,n-1} + h_{nn}, \\quad p = h_{n-1,n-1} h_{nn} - h_{n-1,n} h_{n,n-1}',
      exemplu: {
        ro: 'Pentru H = [2 3 2 −6; 1 0 0 0; 0 1 0 0; 0 0 1 0]: s = 0 + 0 = 0, p = 0 · 0 − 0 · 1 = 0 și w = (2² + 3 · 1, 1 · (2 + 0), 1 · 1) = (7, 2, 1). Într-adevăr, prima coloană a lui M = H² este (7, 2, 1, 0).',
        en: 'For H = [2 3 2 −6; 1 0 0 0; 0 1 0 0; 0 0 1 0]: s = 0 + 0 = 0, p = 0 · 0 − 0 · 1 = 0 and w = (2² + 3 · 1, 1 · (2 + 0), 1 · 1) = (7, 2, 1). Indeed, the first column of M = H² is (7, 2, 1, 0).',
      },
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Pas dublu QR cu deplasare implicita pentru matrici reale' },
        { doc: 'slide', curs: 'V', titlu: 'Calcul vector de deplasare implicita' },
        { doc: 'slide', curs: 'V', titlu: 'Un pas QR simetric cu deplasare implicita' },
        { doc: 'carte', loc: 'Algoritmul 4.7' },
        { doc: 'slide', curs: 'V', titlu: 'Exemple numerice MP/MPI', pentru: EXEMPLUL },
      ],
      cere: ['pas_dublu', 'q_implicit', 'hessenberg'],
    },
    {
      id: 'deplasare_exceptionala',
      grup: 'algoritm_qr',
      titlu: { ro: 'Când șirul QR nu converge: deplasarea de excepție', en: 'When the QR sequence does not converge: the exceptional shift' },
      text: {
        ro: 'Șirul QR nu converge întotdeauna: există cazuri rare, numite patologice, în care elementele de sub diagonală nu scad. Un exemplu este matricea de permutare ciclică de ordin 4, notată H: este ortogonală, deci cu deplasarea μ = h_44 = 0 o factorizare QR a ei are Q = H și R = I, iar RQ = H; pasul o lasă neschimbată, cel mult până la semne. Remediul este o deplasare diferită, pentru un singur pas, numită deplasare de excepție, care scoate șirul din blocaj. De aceea algoritmii numără iterațiile făcute fără nicio deflație. La pasul dublu, unde deplasările intră prin suma lor s și produsul lor p, algoritmul QR2 înlocuiește, după 10 și după 20 de astfel de iterații, valorile obișnuite cu cele două formule empirice de mai jos, în care l este ultima linie a blocului pe care se lucrează; dacă numărul iterațiilor fără deflație trece de 30, calculul se oprește cu un mesaj.',
        en: 'The QR sequence does not always converge: there are rare cases, called pathological, in which the entries below the diagonal do not decrease. An example is the cyclic permutation matrix of order 4, denoted H: it is orthogonal, so with the shift μ = h_44 = 0 one QR factorization of it has Q = H and R = I, and RQ = H; the step leaves it unchanged, at most up to signs. The remedy is a different shift, for a single step, called an exceptional shift, which takes the sequence out of the deadlock. This is why the algorithms count the iterations made without any deflation. In the double step, where the shifts enter through their sum s and their product p, algorithm QR2 replaces, after 10 and after 20 such iterations, the usual values by the two empirical formulas below, in which l is the last row of the block being worked on; if the number of iterations without deflation goes past 30, the computation stops with a message.',
      },
      formula: 's = 1.5\\, \\bigl( |h_{l,l-1}| + |h_{l-1,l-2}| \\bigr), \\qquad p = \\bigl( |h_{l,l-1}| + |h_{l-1,l-2}| \\bigr)^2',
      exemplu: {
        ro: 'H = [0 0 0 1; 1 0 0 0; 0 1 0 0; 0 0 1 0] are valorile proprii 1, −1, i și −i. Cu μ = h_44 = 0 la toți pașii, modulele elementelor lui H nu se schimbă. Dacă doar primul pas folosește μ = 2, elementul h_43 devine în modul 0.81, 0.35, 0.015, 0.0000012 și apoi 0 la precizia de lucru, iar h_21 scade mai lent: 0.00053 după 24 de pași. Limita este, până la semne, [−1 0 0 0; 0 0 −1 0; 0 1 0 0; 0 0 0 1]: h_32 nu scade, pentru că perechea i și −i din blocul din mijloc nu se poate despărți cu deplasări reale. La pasul dublu, formulele de excepție dau pentru această matrice s = 1.5 · (1 + 1) = 3 și p = (1 + 1)² = 4, iar algoritmul QR2 se încheie după 18 iterații.',
        en: 'H = [0 0 0 1; 1 0 0 0; 0 1 0 0; 0 0 1 0] has the eigenvalues 1, −1, i and −i. With μ = h_44 = 0 at all steps, the absolute values of the entries of H do not change. If only the first step uses μ = 2, the entry h_43 becomes in absolute value 0.81, 0.35, 0.015, 0.0000012 and then 0 to working precision, and h_21 decreases more slowly: 0.00053 after 24 steps. The limit is, up to signs, [−1 0 0 0; 0 0 −1 0; 0 1 0 0; 0 0 0 1]: h_32 does not decrease, because the pair i and −i of the middle block cannot be split with real shifts. In the double step, the exceptional formulas give for this matrix s = 1.5 · (1 + 1) = 3 and p = (1 + 1)² = 4, and algorithm QR2 ends after 18 iterations.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Evolutia elementelor subdiagonale ale matricelor H_k cu initializarea μ_1 = 0.001' },
          scrie: {
            ro: '"0.99999900000088", valoarea lui h_21 la k = 2, cu μ_1 = 0.001. La fel scrie cartea cursului.',
            en: '"0.99999900000088", the value of h_21 at k = 2, with μ_1 = 0.001. The course book writes the same.',
          },
          corect: {
            ro: 'Pasul refăcut dă |h_21| = 0.9999995000009, cu 13 zecimale; celelalte două valori ale rândului ies cele tipărite.',
            en: 'The step done again gives |h_21| = 0.9999995000009, with 13 decimals; the other two values of the row come out as printed.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Algoritm QR cu deplasare explicita' },
        { doc: 'slide', curs: 'V', titlu: 'Exemplu de neconvergenta Alg. QR' },
        { doc: 'slide', curs: 'V', titlu: 'Algoritm QR pentru matrici reale' },
        { doc: 'slide', curs: 'V', titlu: 'Algoritm QR cu pasi dubli, cu deplasari implicite' },
        { doc: 'carte', loc: 'Observația 4.5' },
        { doc: 'carte', loc: 'relația (4.156)' },
        { doc: 'carte', loc: 'Algoritmul 4.10' },
        { doc: 'slide', curs: 'V', titlu: 'Evolutia elementelor subdiagonale ale matricelor H_k cu initializarea μ_1 = 2 (recomandata)', pentru: EXEMPLUL },
        { doc: 'carte', loc: 'Exemplul 4.4', pentru: EXEMPLUL },
      ],
      cere: ['qr_metoda_puterii', 'element_neglijabil', 'proprii_ortogonala', 'forma_schur_reala', 'pas_dublu', 'vector_deplasare'],
    },
    {
      id: 'pas_dublu_implicit',
      grup: 'algoritm_qr',
      titlu: { ro: 'Pasul dublu QR cu deplasare implicită', en: 'The double QR step with implicit shift' },
      text: {
        ro: 'Pasul are patru etape. Se calculează vectorul de deplasare implicită w. Se calculează un reflector U_1, de ordin 3, care duce w într-un multiplu al lui e_1; prima lui coloană este atunci, până la semn, cea a transformării pasului dublu explicit. Se calculează B = U_1ᵀHU_1, care nu mai este Hessenberg: are elemente nenule în plus în pozițiile (3, 1), (4, 1) și (4, 2), iar pentru n = 3 numai în (3, 1). Forma Hessenberg se reface cu reflectori de ordin 3 (ultimul de ordin 2): fiecare anulează elementele în plus dintr-o coloană, iar înmulțirea lui la dreapta poate aduce altele două, cu o linie mai jos; grupul coboară astfel până iese din matrice. Dacă H este ireductibilă și cel mult una dintre cele două deplasări este valoare proprie a ei, rezultatul coincide, în aritmetica exactă și până la semne, cu cel al pasului dublu explicit. Dacă amândouă sunt valori proprii, cele două rezultate pot să difere, dar amândouă sunt ortogonal asemenea cu H. Fiecare reflector lucrează pe cel mult trei linii și trei coloane; pasul costă deci O(n²) operații, nu O(n³).',
        en: 'The step has four stages. The implicit shift vector w is computed. A reflector U_1 is computed, of order 3, which takes w to a multiple of e_1; its first column is then, up to sign, that of the transformation of the explicit double step. One computes B = U_1ᵀHU_1, which is no longer Hessenberg: it has extra nonzero entries in the positions (3, 1), (4, 1) and (4, 2), and for n = 3 only in (3, 1). The Hessenberg form is restored with reflectors of order 3 (the last one of order 2): each annihilates the extra entries of one column, and its multiplication on the right can bring two others, one row further down; the group thus moves down until it leaves the matrix. If H is irreducible and at most one of the two shifts is an eigenvalue of it, the result coincides, in exact arithmetic and up to signs, with that of the explicit double step. If both are eigenvalues, the two results may differ, but both are orthogonally similar to H. Every reflector works on at most three rows and three columns; so the step costs O(n²) operations, not O(n³).',
      },
      formula: 'U_1^T w = \\pm \\|w\\|\\, e_1, \\qquad B = U_1^T H\\, U_1 = \\begin{bmatrix} \\times & \\times & \\times & \\times & \\times \\\\ \\times & \\times & \\times & \\times & \\times \\\\ + & \\times & \\times & \\times & \\times \\\\ + & + & \\times & \\times & \\times \\\\ 0 & 0 & 0 & \\times & \\times \\end{bmatrix}',
      exemplu: {
        ro: 'Pentru H = [1 2 3; 1 1 −1; 0 1 1], cu s = 2 și p = 2: w = (3, 0, 1). Reflectorul U_1 construit din w dă B = U_1ᵀHU_1 = [1.9 −2.214 −2.7; −0.632 1 −1.265; 0.3 0.316 0.1], cu elementul în plus 0.3 în poziția (3, 1). Un reflector de ordin 2 îl anulează și rezultă [1.9 0.843 −3.388; 0.7 1.202 0.742; 0 −0.839 −0.102], aceeași matrice, până la semne, ca Q̂ᵀHQ̂ din pasul dublu explicit.',
        en: 'For H = [1 2 3; 1 1 −1; 0 1 1], with s = 2 and p = 2: w = (3, 0, 1). The reflector U_1 built from w gives B = U_1ᵀHU_1 = [1.9 −2.214 −2.7; −0.632 1 −1.265; 0.3 0.316 0.1], with the extra entry 0.3 in position (3, 1). A reflector of order 2 annihilates it and the result is [1.9 0.843 −3.388; 0.7 1.202 0.742; 0 −0.839 −0.102], the same matrix, up to signs, as Q̂ᵀHQ̂ of the explicit double step.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Pas dublu QR cu deplasare implicita pentru matrici reale' },
          scrie: {
            ro: '"Daca matricea H_k este ireductibila, atunci rezultatul H_(k+2) al aplicarii schemei de calcul de mai sus va fi esential acelasi cu cel dat de un pas dublu QR cu deplasare explicita". Apoi, "Fara a reduce generalitatea, pp. ca matricea superior triunghiulara" R̂ "este nesingulara". La fel scrie cartea cursului.',
            en: '"Daca matricea H_k este ireductibila, atunci rezultatul H_(k+2) al aplicarii schemei de calcul de mai sus va fi esential acelasi cu cel dat de un pas dublu QR cu deplasare explicita" (if the matrix H_k is irreducible, then the result H_(k+2) of the scheme above will be essentially the same as that of a double QR step with explicit shift). Then, "Fara a reduce generalitatea, pp. ca matricea superior triunghiulara" R̂ "este nesingulara" (without loss of generality, assume that the upper triangular matrix R̂ is nonsingular). The course book writes the same.',
          },
          corect: {
            ro: 'Rezultatele coincid până la semne când, în plus, cel mult una dintre deplasări este valoare proprie a lui H_k. Când amândouă sunt, R̂ este singulară și ele pot să difere. Pentru H = [1 0 0; 1 2 1; 0 1 2], cu deplasările 1 și 3, în calcul exact, blocul 2 × 2 din colțul dreapta jos este [2.354 0.646; 1.354 1.646] după pasul implicit și [3 −0.707; 0 1] după doi pași simpli, întâi cu 1, apoi cu 3, adică pentru Q̂ = Q_1Q_2.',
            en: 'The results coincide up to signs when, in addition, at most one of the shifts is an eigenvalue of H_k. When both are, R̂ is singular and they may differ. For H = [1 0 0; 1 2 1; 0 1 2], with the shifts 1 and 3, in exact arithmetic, the 2 × 2 block in the lower right corner is [2.354 0.646; 1.354 1.646] after the implicit step and [3 −0.707; 0 1] after two single steps, first with 1, then with 3, that is for Q̂ = Q_1Q_2.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Algoritmul QR cu deplasare implicita' },
        { doc: 'slide', curs: 'V', titlu: 'Pas dublu QR cu deplasare implicita pentru matrici reale' },
        { doc: 'slide', curs: 'V', titlu: 'Pas dublu QR cu deplasare implicita - schema de calcul' },
        { doc: 'slide', curs: 'V', titlu: 'Exemplu' },
        { doc: 'carte', loc: 'Algoritmul 4.8' },
      ],
      cere: ['vector_deplasare', 'reducere_hessenberg', 'proceduri_hr_gr', 'ireductibila'],
    },
    {
      id: 'monitorizare_structurala',
      grup: 'algoritm_qr',
      titlu: { ro: 'Blocul activ: indicii p și q', en: 'The active block: the indices p and q' },
      text: {
        ro: 'După anularea elementelor neglijabile, matricea Hessenberg curentă se împarte în trei: H = [H_11 H_12 H_13; 0 H_22 H_23; 0 0 H_33], cu H_11 de ordin p, H_22 de ordin n − p − q și H_33 de ordin q. H_33, în colțul dreapta jos, este partea terminată: cvasi-superior triunghiulară, cu blocuri diagonale de ordin 1 sau 2. Ordinul ei q se găsește pornind din colț și adăugând câte un bloc, până la două elemente subdiagonale vecine nenule sau până când q ≥ n − 2. În al doilea caz faza iterativă se încheie: au rămas cel mult două linii, terminate și ele. Altfel, H_22 este blocul activ: superior Hessenberg ireductibil, cu p luat cât mai mic. Pasul QR se aplică numai lui H_22, iar transformarea lui se aplică și blocurilor H_12, la dreapta, și H_23, la stânga, ca întreaga matrice să rămână ortogonal asemenea cu cea inițială. Iterațiile făcute fără ca q să crească se numără: după 10 și după 20 se folosește o deplasare de excepție, iar peste 30 calculul se oprește. La algoritmul QR simetric H_33 este diagonală, iar faza se încheie când toate elementele subdiagonale sunt 0. Urmărirea lui p și q se numește monitorizare structurală.',
        en: 'After the negligible entries are set to zero, the current Hessenberg matrix splits in three: H = [H_11 H_12 H_13; 0 H_22 H_23; 0 0 H_33], with H_11 of order p, H_22 of order n − p − q and H_33 of order q. H_33, in the lower right corner, is the finished part: quasi-upper triangular, with diagonal blocks of order 1 or 2. Its order q is found by starting from the corner and adding one block at a time, until two neighbouring subdiagonal entries are nonzero or until q ≥ n − 2. In the second case the iterative phase ends: at most two rows are left, finished as well. Otherwise, H_22 is the active block: irreducible upper Hessenberg, with p taken as small as possible. The QR step is applied only to H_22, and its transformation is also applied to the blocks H_12, on the right, and H_23, on the left, so that the whole matrix stays orthogonally similar to the initial one. The iterations made without q growing are counted: after 10 and after 20 an exceptional shift is used, and past 30 the computation stops. In the symmetric QR algorithm H_33 is diagonal, and the phase ends when all the subdiagonal entries are 0. Tracking p and q is called structural monitoring.',
      },
      formula: 'H = \\begin{bmatrix} H_{11} & H_{12} & H_{13} \\\\ 0 & H_{22} & H_{23} \\\\ 0 & 0 & H_{33} \\end{bmatrix}, \\qquad H \\leftarrow \\begin{bmatrix} H_{11} & H_{12} Q_{22} & H_{13} \\\\ 0 & Q_{22}^T H_{22} Q_{22} & Q_{22}^T H_{23} \\\\ 0 & 0 & H_{33} \\end{bmatrix}',
      exemplu: {
        ro: 'Pentru n = 5 și subdiagonala (h_21, h_32, h_43, h_54) = (×, ×, 0, ×), unde × este un element nenul: h_54 ≠ 0 și h_43 = 0, deci ultimele două linii formează un bloc 2 × 2 terminat și q = 2; h_32 și h_21 sunt nenule, deci p = 0. Blocul activ este H_22 = H(1 : 3, 1 : 3), de ordin 3. Dacă subdiagonala ar fi (×, 0, ×, 0), căutarea ar găsi un bloc 1 × 1 și unul 2 × 2, deci q = 3 = n − 2, și faza iterativă s-ar încheia: liniile 1 și 2 formează tot un bloc 2 × 2.',
        en: 'For n = 5 and the subdiagonal (h_21, h_32, h_43, h_54) = (×, ×, 0, ×), where × is a nonzero entry: h_54 ≠ 0 and h_43 = 0, so the last two rows form a finished 2 × 2 block and q = 2; h_32 and h_21 are nonzero, so p = 0. The active block is H_22 = H(1 : 3, 1 : 3), of order 3. If the subdiagonal were (×, 0, ×, 0), the search would find a 1 × 1 block and a 2 × 2 one, so q = 3 = n − 2, and the iterative phase would end: rows 1 and 2 form another 2 × 2 block.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Algoritm QR pentru matrici reale' },
          scrie: {
            ro: '"H′ = [H_11 H_12Q_12 H_13; 0 Q_22ᴴH_22Q_22 Q_22ᴴH_23; 0 0 H_33]", matricea după pasul QR aplicat lui H_22.',
            en: '"H′ = [H_11 H_12Q_12 H_13; 0 Q_22ᴴH_22Q_22 Q_22ᴴH_23; 0 0 H_33]", the matrix after the QR step applied to H_22.',
          },
          corect: {
            ro: 'Blocul din dreapta lui H_11 este H_12Q_22: transformarea este diag(I_p, Q_22, I_q), iar Q_12 nu este definit.',
            en: 'The block to the right of H_11 is H_12Q_22: the transformation is diag(I_p, Q_22, I_q), and Q_12 is not defined.',
          },
        },
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Algoritmul QR simetric pentru matrici reale simetrice' },
          scrie: {
            ro: '"T_22 ∈ R^((n−p−q)×(n−p−q)) tridiagonala ireductibila si T_33 ∈ R^(q×q) diagonala, i.e. g(p + 1 : n, n − q) ≠ 0, g(n − q + 1 : n − 1) = 0". Cartea cursului scrie "g(p + 1 : n − q) are toate elementele nenule, iar g(n − q + 1 : n − 1) = 0".',
            en: '"T_22 ∈ R^((n−p−q)×(n−p−q)) tridiagonala ireductibila si T_33 ∈ R^(q×q) diagonala, i.e. g(p + 1 : n, n − q) ≠ 0, g(n − q + 1 : n − 1) = 0" (T_22 irreducible tridiagonal and T_33 diagonal, i.e. these two relations). The course book writes "g(p + 1 : n − q) are toate elementele nenule, iar g(n − q + 1 : n − 1) = 0" (all the entries of g(p + 1 : n − q) are nonzero, and g(n − q + 1 : n − 1) = 0).',
          },
          corect: {
            ro: 'g(p + 1 : n − q − 1) are toate elementele nenule, iar pentru q > 0, g(n − q : n − 1) = 0: g_(n−q) leagă T_22 de T_33, deci este 0.',
            en: 'g(p + 1 : n − q − 1) has all its entries nonzero, and for q > 0, g(n − q : n − 1) = 0: g_(n−q) links T_22 to T_33, so it is 0.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Algoritm QR pentru matrici reale' },
        { doc: 'slide', curs: 'V', titlu: 'Algoritm QR cu pasi dubli, cu deplasari implicite' },
        { doc: 'seminar', nr: 4, loc: 'secțiunea 4.1' },
        { doc: 'carte', loc: 'secțiunea 4.4.2' },
        { doc: 'carte', loc: 'Algoritmul 4.10' },
      ],
      cere: ['element_neglijabil', 'ireductibila', 'forma_schur_reala', 'deplasare_exceptionala', 'bloc'],
    },
    {
      id: 'bloc_2x2',
      grup: 'algoritm_qr',
      titlu: { ro: 'Blocurile diagonale 2 × 2', en: 'The 2 × 2 diagonal blocks' },
      text: {
        ro: 'La sfârșitul fazei iterative rămân pe diagonală blocuri de ordin 1 și 2. Un bloc G de ordin 2 are valorile proprii rădăcinile ecuației λ² − βλ + γ = 0, cu β urma și γ determinantul lui (la pasul dublu aceleași două numere sunt s și p); discriminantul este Δ = β² − 4γ = (g_11 − g_22)² + 4g_12g_21. Dacă Δ < 0, valorile proprii sunt complex conjugate și blocul rămâne în forma Schur reală. Dacă Δ ≥ 0, ele sunt reale, iar blocul se triangularizează printr-o deflație: se calculează λ_1 = (β + sgn(β)√Δ)/2, cu convenția sgn(0) = 1, și vectorul propriu x = (λ_1 − g_22, g_21), apoi o rotație P cu prima coloană coliniară cu x dă PᵀGP = [λ_1 ×; 0 λ_2]. Semnul din formula lui λ_1 face ca cei doi termeni să se adune, nu să se scadă, deci evită anularea. Rotunjirile nu tratează la fel cele două expresii ale lui Δ. Când |Δ| este mult mai mic decât β², adică atunci când diferența valorilor proprii este mică, în modul, față de suma lor, scăderea β² − 4γ poate pierde prin anulare cifrele lui Δ, chiar și semnul. A doua expresie, când g_12g_21 ≥ 0, adună doi termeni nenegativi: pentru elementele lui G, așa cum sunt memorate, dă Δ cu o eroare relativă de ordinul preciziei mașinii. Ca la procedurile Grs și Grd, P se aplică la dreapta, iar la stânga se aplică Pᵀ: blocul [c s; −s c] al lui P are c = x_1/‖x‖ și s = −x_2/‖x‖. Rotația se aplică întregii matrice, pe liniile și coloanele blocului (Algoritmul TRID2). Pentru un bloc simetric, Δ = (g_11 − g_22)² + 4g_12² ≥ 0, deci valorile proprii sunt mereu reale.',
        en: 'At the end of the iterative phase blocks of order 1 and 2 are left on the diagonal. A block G of order 2 has as eigenvalues the roots of the equation λ² − βλ + γ = 0, with β its trace and γ its determinant (in the double step the same two numbers are s and p); the discriminant is Δ = β² − 4γ = (g_11 − g_22)² + 4g_12g_21. If Δ < 0, the eigenvalues are complex conjugate and the block stays in the real Schur form. If Δ ≥ 0, they are real, and the block is triangularized by a deflation: one computes λ_1 = (β + sgn(β)√Δ)/2, with the convention sgn(0) = 1, and the eigenvector x = (λ_1 − g_22, g_21), then a rotation P with its first column collinear with x gives PᵀGP = [λ_1 ×; 0 λ_2]. The sign in the formula of λ_1 makes the two terms add, not subtract, so it avoids cancellation. Rounding does not treat the two expressions of Δ alike. When |Δ| is much smaller than β², that is when the difference of the eigenvalues is small, in absolute value, compared with their sum, the subtraction β² − 4γ can lose the digits of Δ to cancellation, even its sign. The second expression, when g_12g_21 ≥ 0, adds two nonnegative terms: for the entries of G as they are stored, it gives Δ with a relative error of the order of the machine precision. As in the procedures Grs and Grd, P is applied on the right, and on the left Pᵀ is applied: the block [c s; −s c] of P has c = x_1/‖x‖ and s = −x_2/‖x‖. The rotation is applied to the whole matrix, on the rows and columns of the block (Algorithm TRID2). For a symmetric block, Δ = (g_11 − g_22)² + 4g_12² ≥ 0, so the eigenvalues are always real.',
      },
      formula: '\\Delta = \\beta^2 - 4\\gamma, \\qquad \\lambda_1 = \\frac{\\beta + \\mathrm{sgn}(\\beta) \\sqrt{\\Delta}}{2}, \\qquad x = \\begin{bmatrix} \\lambda_1 - g_{22} \\\\ g_{21} \\end{bmatrix}, \\qquad P^T G P = \\begin{bmatrix} \\lambda_1 & \\times \\\\ 0 & \\lambda_2 \\end{bmatrix}',
      exemplu: {
        ro: 'Pentru G = [4 1; 2 3]: β = 7, γ = 10, Δ = 9, deci λ_1 = (7 + 3)/2 = 5 și x = (2, 2). Rotația P = (1/√2) · [1 −1; 1 1] dă PᵀGP = [5 −1; 0 2]. Pentru G = [1 1; −1 1]: Δ = −4 < 0, valorile proprii sunt 1 + i și 1 − i și blocul rămâne neschimbat. Pentru G = [1 10⁻⁸; 10⁻⁸ 1.00000002], Δ = 8 · 10⁻¹⁶, deci valorile proprii sunt reale; în dublă precizie β² − 4γ iese −8.9 · 10⁻¹⁶, iar a doua expresie dă 8 · 10⁻¹⁶.',
        en: 'For G = [4 1; 2 3]: β = 7, γ = 10, Δ = 9, so λ_1 = (7 + 3)/2 = 5 and x = (2, 2). The rotation P = (1/√2) · [1 −1; 1 1] gives PᵀGP = [5 −1; 0 2]. For G = [1 1; −1 1]: Δ = −4 < 0, the eigenvalues are 1 + i and 1 − i and the block stays unchanged. For G = [1 10⁻⁸; 10⁻⁸ 1.00000002], Δ = 8 · 10⁻¹⁶, so the eigenvalues are real; in double precision β² − 4γ comes out as −8.9 · 10⁻¹⁶, and the second expression gives 8 · 10⁻¹⁶.',
      },
      greseli: [
        {
          loc: { doc: 'seminar', nr: 4, loc: 'Problema 4.7' },
          scrie: {
            ro: 'Pentru matricea [α γ; γ β], "Vectorii proprii pot fi calculați prin rezolvarea sistemelor liniare singulare omogene Ax_1 = λ_1x_1 and Ax_2 = λ_1x_2".',
            en: 'For the matrix [α γ; γ β], "Vectorii proprii pot fi calculați prin rezolvarea sistemelor liniare singulare omogene Ax_1 = λ_1x_1 and Ax_2 = λ_1x_2" (the eigenvectors can be computed by solving the singular homogeneous linear systems Ax_1 = λ_1x_1 and Ax_2 = λ_1x_2).',
          },
          corect: {
            ro: 'Al doilea sistem este Ax_2 = λ_2x_2, cum arată și ecuațiile lui, scrise cu λ_2.',
            en: 'The second system is Ax_2 = λ_2x_2, as its equations, written with λ_2, show too.',
          },
        },
        {
          loc: { doc: 'seminar', nr: 4, loc: 'Problema 4.7' },
          scrie: {
            ro: 'Pentru matricea [α γ; γ β], "Dacă γ = 0, atunci λ_1 = α" și "Dacă γ = 0, atunci λ_2 = β".',
            en: 'For the matrix [α γ; γ β], "Dacă γ = 0, atunci λ_1 = α" (if γ = 0, then λ_1 = α) and "Dacă γ = 0, atunci λ_2 = β" (if γ = 0, then λ_2 = β).',
          },
          corect: {
            ro: 'Cu λ_1 cea mai mare dintre cele două, cum este definită acolo, λ_1 = max(α, β) și λ_2 = min(α, β). Egalitățile tipărite cer α ≥ β.',
            en: 'With λ_1 the larger of the two, as it is defined there, λ_1 = max(α, β) and λ_2 = min(α, β). The printed equalities need α ≥ β.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Algoritm QR pentru matrici reale' },
        { doc: 'slide', curs: 'V', titlu: 'Triangularizarea blocurilor diagonale 2 × 2' },
        { doc: 'slide', curs: 'V', titlu: 'Algoritm QR cu pasi dubli, cu deplasari implicite' },
        { doc: 'seminar', nr: 4, loc: 'secțiunea 4.1' },
        { doc: 'seminar', nr: 4, loc: 'Problema 4.7' },
        { doc: 'carte', loc: 'Algoritmul 4.9' },
        { doc: 'carte', loc: 'nota 5 din capitolul 3', pentru: { ro: 'Convenția sgn(0) = 1', en: 'The convention sgn(0) = 1' } },
      ],
      cere: ['forma_schur_reala', 'deflatie', 'rotatie', 'urma_determinant', 'anulare', 'proceduri_hr_gr', 'pas_dublu'],
    },
  ],
}

export default grup

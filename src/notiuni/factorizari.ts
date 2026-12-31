import type { GrupNotiuni } from './_tipuri'

const grup: GrupNotiuni = {
  id: 'factorizari',
  ordine: 40,
  titlu: { ro: 'Factorizări', en: 'Factorizations' },
  notiuni: [
    {
      id: 'factorizare',
      grup: 'factorizari',
      titlu: { ro: 'Factorizarea LU', en: 'LU factorization' },
      text: {
        ro: 'Eliminarea gaussiană scrie de fapt A = LU, cu L inferior triunghiulară unitate (cu 1 pe diagonală, formată din multiplicatori) și U superior triunghiulară; aceasta este forma Doolittle. Varianta Crout pune unitatea pe diagonala lui U. Dacă toate elementele u_ii din forma Doolittle sunt nenule, adică dacă A este nesingulară, trecerea se face cu D = diag(u_11, ..., u_nn): L_Crout = L D și U_Crout = D⁻¹U, iar cu D păstrată separat A = L D U_Crout, cu ambele triunghiulare unitate (factorizarea LDU). Ambele forme se scriu peste A. Fiecare există și este unică exact când submatricele lider principale A[k], k = 1 : n-1, sunt nesingulare. A însăși poate fi și singulară: atunci u_nn = 0, D nu are inversă, iar ultima linie a lui U_Crout nu vine dintr-o împărțire, ci este (0, ..., 0, 1). Cu pivotare parțială se factorizează PA = LU, pentru orice A nesingulară. Avantajul: matricea se factorizează o dată (≈ 2n³/3 flopi), iar apoi se pot rezolva oricâte sisteme cu aceeași matrice, fiecare cu două substituții (≈ 2n² flopi).',
        en: 'Gaussian elimination actually writes A = LU, with L unit lower triangular (ones on the diagonal, built from the multipliers) and U upper triangular; this is the Doolittle form. The Crout variant puts the ones on the diagonal of U. If all the entries u_ii of the Doolittle form are nonzero, that is if A is nonsingular, one passes to it with D = diag(u_11, ..., u_nn): L_Crout = L D and U_Crout = D⁻¹U, and with D kept apart A = L D U_Crout, with both triangular factors unit (the LDU factorization). Both forms are stored over A. Each exists and is unique exactly when the leading principal submatrices A[k], k = 1 : n-1, are nonsingular. A itself may also be singular: then u_nn = 0, D has no inverse, and the last row of U_Crout does not come from a division, but is (0, ..., 0, 1). With partial pivoting one factorizes PA = LU, for every nonsingular A. The point: the matrix is factorized once (≈ 2n³/3 flops), and then any number of systems with the same matrix can be solved, each with two substitutions (≈ 2n² flops).',
      },
      formula: 'A = LU, \\qquad Ax = b \\iff Ly = b,\\ Ux = y',
      greseli: [
        {
          loc: { doc: 'slide', curs: 'III', titlu: 'Factorizari LU' },
          scrie: {
            ro: '"O matrice A ∈ Rⁿˣⁿ are o unica factorizare LU si LDU daca si numai daca submatricele lider principale A^[k] k = 1 : n − 1 sunt nesingulare".',
            en: '"O matrice A ∈ Rⁿˣⁿ are o unica factorizare LU si LDU daca si numai daca submatricele lider principale A^[k] k = 1 : n − 1 sunt nesingulare" (a matrix A ∈ Rⁿˣⁿ has a unique LU and LDU factorization if and only if the leading principal submatrices A^[k], k = 1 : n − 1, are nonsingular).',
          },
          corect: {
            ro: 'Unicitatea cere și 1 pe o diagonală: a lui L (Doolittle) sau a lui U (Crout), iar la LDU a amândurora. Altfel, din A = LU iese și A = (LD)(D⁻¹U), pentru orice D diagonală nesingulară.',
            en: 'Uniqueness also needs ones on a diagonal: that of L (Doolittle) or of U (Crout), and for LDU both. Otherwise A = LU also gives A = (LD)(D⁻¹U), for every nonsingular diagonal D.',
          },
        },
        {
          loc: { doc: 'slide', curs: 'III', titlu: 'Factorizari LU' },
          scrie: {
            ro: '"daca definim D = diag(u_11 ... u_nn) si U′ = D⁻¹U, atunci avem descompunerea A = LDU′". La fel scrie cartea cursului.',
            en: '"daca definim D = diag(u_11 ... u_nn) si U′ = D⁻¹U, atunci avem descompunerea A = LDU′" (if we define D = diag(u_11 ... u_nn) and U′ = D⁻¹U, then we have the decomposition A = LDU′). The course book writes the same.',
          },
          corect: {
            ro: 'D are inversă doar dacă A este nesingulară, iar teorema admite și A singulară. Atunci u_nn = 0, iar ultima linie a lui U′ se ia (0, ..., 0, 1): [1 1; 1 1] = [1 0; 1 1] · diag(1, 0) · [1 1; 0 1].',
            en: 'D has an inverse only if A is nonsingular, while the theorem also admits a singular A. Then u_nn = 0, and the last row of U′ is taken as (0, ..., 0, 1): [1 1; 1 1] = [1 0; 1 1] · diag(1, 0) · [1 1; 0 1].',
          },
        },
        {
          loc: { doc: 'slide', curs: 'III', titlu: 'Factorizari LU rezultate din eliminarea gaussiana' },
          scrie: {
            ro: 'Matricea L este "I_n + Σ_(i=1:n−1) m_ke_kᵀ".',
            en: 'The matrix L is "I_n + Σ_(i=1:n−1) m_ke_kᵀ".',
          },
          corect: {
            ro: 'Indicele sumei este k: L = I_n + Σ_(k=1:n−1) m_ke_kᵀ.',
            en: 'The index of the sum is k: L = I_n + Σ_(k=1:n−1) m_ke_kᵀ.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'III', titlu: 'Factorizari LU' },
        { doc: 'slide', curs: 'III', titlu: 'Factorizari LU rezultate din eliminarea gaussiana' },
        { doc: 'slide', curs: 'III', titlu: 'Factorizari LU compacte' },
        { doc: 'slide', curs: 'III', titlu: 'Rezolvarea sistemelor liniare utilizand factorizarea LU' },
      ],
      cere: ['eliminare', 'triunghiulara', 'lider', 'substitutie', 'pivot', 'flop', 'triunghiulara_unitate', 'diagonala', 'nesingulara'],
    },
    {
      id: 'factorizare_compacta',
      grup: 'factorizari',
      titlu: { ro: 'Factorizarea compactă', en: 'Compact factorization' },
      text: {
        ro: 'O factorizare se numește compactă atunci când factorii se calculează direct din identitatea A = LU, fără matricele de transformare M_k: fiecare element a_ij este produsul scalar dintre linia i a lui L și coloana j a lui U, iar din această egalitate se scoate, pe rând, câte o necunoscută. Algoritmul Crout calculează la pasul k coloana k din L și apoi linia k din U, folosind doar elemente deja calculate. Factorizarea Cholesky se obține la fel, din A = LLᵀ. Costul algoritmului Crout este același cu al eliminării gaussiene, ≈ 2n³/3 flopi.',
        en: 'A factorization is called compact when the factors are computed directly from the identity A = LU, without the transformation matrices M_k: every entry a_ij is the dot product of row i of L with column j of U, and from this equality one unknown at a time is extracted. Algorithm Crout computes at step k column k of L and then row k of U, using only entries already computed. The Cholesky factorization is obtained the same way, from A = LLᵀ. The cost of algorithm Crout is the same as that of Gaussian elimination, ≈ 2n³/3 flops.',
      },
      formula: 'l_{ik} = a_{ik} - \\sum_{s=1}^{k-1} l_{is}\\, u_{sk} \\;\\; (i = k : n), \\qquad u_{kj} = \\Bigl(a_{kj} - \\sum_{s=1}^{k-1} l_{ks}\\, u_{sj}\\Bigr) / l_{kk} \\;\\; (j = k+1 : n)',
      exemplu: {
        ro: 'Pentru A = [2 4; 3 7], cu algoritmul Crout: l_11 = 2, l_21 = 3, u_12 = 4/2 = 2, apoi l_22 = 7 − 3 · 2 = 1. Deci L = [2 0; 3 1] și U = [1 2; 0 1].',
        en: 'For A = [2 4; 3 7], with algorithm Crout: l_11 = 2, l_21 = 3, u_12 = 4/2 = 2, then l_22 = 7 − 3 · 2 = 1. So L = [2 0; 3 1] and U = [1 2; 0 1].',
      },
      sursa: [
        { doc: 'slide', curs: 'III', titlu: 'Factorizari LU compacte' },
        { doc: 'slide', curs: 'III', titlu: 'Sisteme simetrice pozitiv definite' },
      ],
      cere: ['factorizare', 'produs_scalar', 'triunghiulara_unitate'],
    },
    {
      id: 'congruenta',
      grup: 'factorizari',
      titlu: { ro: 'Transformarea de congruență', en: 'Congruence transformation' },
      text: {
        ro: 'O transformare de congruență înlocuiește o matrice simetrică A cu M A Mᵀ, cu M nesingulară: aceeași transformare se aplică la stânga, pe linii, și la dreapta, pe coloane. Rezultatul rămâne simetric, iar dacă A este pozitiv definită, rămâne pozitiv definită. Așa se păstrează simetria în eliminarea gaussiană: după M_1 A, care face zerouri sub diagonală în coloana 1, înmulțirea la dreapta cu M_1ᵀ face aceleași zerouri în linia 1 și nu schimbă restul matricei.',
        en: 'A congruence transformation replaces a symmetric matrix A by M A Mᵀ, with M nonsingular: the same transformation is applied on the left, on rows, and on the right, on columns. The result stays symmetric, and if A is positive definite, it stays positive definite. This is how the symmetry is kept in Gaussian elimination: after M_1 A, which creates zeros below the diagonal in column 1, the multiplication on the right by M_1ᵀ creates the same zeros in row 1 and does not change the rest of the matrix.',
      },
      formula: 'A = A^T \\;\\Longrightarrow\\; (M A M^T)^T = M A M^T',
      exemplu: {
        ro: 'Pentru A = [4 2; 2 3] și M_1 = [1 0; −1/2 1]: M_1 A = [4 2; 0 2], apoi (M_1 A) M_1ᵀ = [4 0; 0 2], o matrice diagonală.',
        en: 'For A = [4 2; 2 3] and M_1 = [1 0; −1/2 1]: M_1 A = [4 2; 0 2], then (M_1 A) M_1ᵀ = [4 0; 0 2], a diagonal matrix.',
      },
      sursa: [
        { doc: 'slide', curs: 'III', titlu: 'Sisteme simetrice' },
        { doc: 'carte', loc: 'secțiunea 1.8', pentru: { ro: 'Păstrarea pozitiv definirii', en: 'Keeping positive definiteness' } },
      ],
      cere: ['simetrica', 'ite', 'transpusa', 'pozitiv_definita', 'nesingulara'],
    },
    {
      id: 'cholesky',
      grup: 'factorizari',
      titlu: { ro: 'Factorizarea Cholesky', en: 'Cholesky factorization' },
      text: {
        ro: 'Pentru o matrice simetrică pozitiv definită există o singură matrice L inferior triunghiulară cu diagonala pozitivă astfel încât A = LLᵀ: un singur factor, fără pivotare, la jumătate din costul lui LU (≈ n³/3 flopi). Elementele lui L se obțin coloană cu coloană din identitatea A = LLᵀ; la fiecare pas, numărul α de sub radical trebuie să fie pozitiv: dacă α ≤ 0, A nu este pozitiv definită și algoritmul se oprește, de aceea este și un test de pozitiv definire. Sistemul Ax = b se rezolvă apoi cu două substituții: Ly = b și Lᵀx = y.',
        en: 'For a symmetric positive definite matrix there is a single lower triangular matrix L with positive diagonal such that A = LLᵀ: a single factor, no pivoting, at half the cost of LU (≈ n³/3 flops). The entries of L come column by column from the identity A = LLᵀ; at each step the number α under the square root must be positive: if α ≤ 0, A is not positive definite and the algorithm stops, which is why it is also a test for positive definiteness. The system Ax = b is then solved with two substitutions: Ly = b and Lᵀx = y.',
      },
      formula: 'l_{kk} = \\sqrt{a_{kk} - \\sum_{j=1}^{k-1} l_{kj}^2}, \\qquad l_{ik} = \\Bigl(a_{ik} - \\sum_{j=1}^{k-1} l_{ij} l_{kj}\\Bigr) / l_{kk}',
      demonstratie: [
        {
          text: {
            ro: 'De demonstrat: o matrice simetrică A are o factorizare A = LLᵀ, cu L inferior triunghiulară cu diagonala pozitivă, exact când este pozitiv definită, iar atunci L este unică.',
            en: 'To prove: a symmetric matrix A has a factorization A = LLᵀ, with L lower triangular with a positive diagonal, exactly when it is positive definite, and then L is unique.',
          },
        },
        {
          text: {
            ro: 'Dacă A = LLᵀ, A este pozitiv definită: L are diagonala nenulă, deci este nesingulară, iar pentru x ≠ 0 vectorul Lᵀx este nenul.',
            en: 'If A = LLᵀ, A is positive definite: L has a nonzero diagonal, so it is nonsingular, and for x ≠ 0 the vector Lᵀx is nonzero.',
          },
          formula: 'x^T A x = x^T L L^T x = \\|L^T x\\|^2 > 0',
        },
        {
          text: {
            ro: 'Invers, fie A pozitiv definită. Luând în xᵀAx > 0 vectori x nenuli doar pe primele k poziții se vede că și A[k] este pozitiv definită, deci nesingulară. De aceea A are o factorizare LDU, cu L₁ și U₁ triunghiulare unitate și D diagonală, și ea este unică.',
            en: 'Conversely, let A be positive definite. Taking in xᵀAx > 0 vectors x that are nonzero only in the first k positions shows that A[k] is positive definite too, hence nonsingular. This is why A has an LDU factorization, with L₁ and U₁ unit triangular and D diagonal, and it is unique.',
          },
          formula: 'A = L_1 D\\, U_1',
        },
        {
          text: {
            ro: 'A este simetrică, deci transpusa factorizării este tot o factorizare LDU a lui A. Fiind una singură, U₁ = L₁ᵀ.',
            en: 'A is symmetric, so the transpose of the factorization is again an LDU factorization of A. As there is only one, U₁ = L₁ᵀ.',
          },
          formula: 'A = A^T = U_1^T D\\, L_1^T \\;\\Longrightarrow\\; A = L_1 D\\, L_1^T',
        },
        {
          text: {
            ro: 'Elementele lui D sunt pozitive: pentru x ales astfel încât L₁ᵀx = e_i, xᵀAx este chiar d_i.',
            en: 'The entries of D are positive: for x chosen so that L₁ᵀx = e_i, xᵀAx is d_i itself.',
          },
          formula: 'd_i = e_i^T D\\, e_i = x^T A x > 0',
        },
        {
          text: {
            ro: 'Radicalii lor se pot deci extrage, iar L₁ înmulțită cu ei este factorul căutat.',
            en: 'Their square roots can therefore be taken, and L₁ multiplied by them is the factor sought.',
          },
          formula: 'L = L_1\\, \\mathrm{diag}(\\sqrt{d_1}, \\dots, \\sqrt{d_n}), \\qquad L L^T = L_1 D\\, L_1^T = A',
        },
        {
          text: {
            ro: 'L este unică: din orice altă factorizare de acest fel, împărțind coloanele lui L la elementele diagonale, iese tot factorizarea LDU, care este unică. Ea fixează L₁ și pătratele diagonalei lui L, iar diagonala este pozitivă.',
            en: 'L is unique: from any other factorization of this kind, dividing the columns of L by the diagonal entries gives the LDU factorization again, which is unique. It fixes L₁ and the squares of the diagonal of L, and the diagonal is positive.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'III', titlu: 'Sisteme simetrice pozitiv definite' },
        { doc: 'slide', curs: 'III', titlu: 'Algoritm factorizare Cholesky' },
      ],
      cere: ['pozitiv_definita', 'triunghiulara', 'transpusa', 'factorizare', 'flop', 'simetrica'],
    },
    {
      id: 'ldlt',
      grup: 'factorizari',
      titlu: { ro: 'Factorizarea LDLᵀ', en: 'The LDLᵀ factorization' },
      text: {
        ro: 'Pentru o matrice simetrică A cu submatricele lider principale nesingulare, eliminarea gaussiană făcută prin transformări de congruență dă A = LDLᵀ, cu L inferior triunghiulară unitate și D diagonală. Este factorizarea LDU a unei matrice simetrice, în care al treilea factor este Lᵀ: se calculează și se memorează un singur factor triunghiular, iar algoritmul lucrează doar pe triunghiul inferior. D conține pivoții; dacă toți sunt pozitivi, A este pozitiv definită, iar L înmulțită la dreapta cu diag(√d_1, ..., √d_n) este factorul ei Cholesky.',
        en: 'For a symmetric matrix A with nonsingular leading principal submatrices, Gaussian elimination done by congruence transformations gives A = LDLᵀ, with L unit lower triangular and D diagonal. It is the LDU factorization of a symmetric matrix, in which the third factor is Lᵀ: a single triangular factor is computed and stored, and the algorithm works only on the lower triangle. D holds the pivots; if all are positive, A is positive definite, and L multiplied on the right by diag(√d_1, ..., √d_n) is its Cholesky factor.',
      },
      formula: 'A = L D L^T, \\qquad D = M_{n-1} \\cdots M_1\\, A\\, M_1^T \\cdots M_{n-1}^T, \\qquad L = M_1^{-1} \\cdots M_{n-1}^{-1}',
      exemplu: {
        ro: 'Pentru A = [4 2; 2 3]: L = [1 0; 1/2 1] și D = diag(4, 2). Pivoții 4 și 2 sunt pozitivi, deci A este pozitiv definită, iar factorul Cholesky este L · diag(2, √2) = [2 0; 1 √2].',
        en: 'For A = [4 2; 2 3]: L = [1 0; 1/2 1] and D = diag(4, 2). The pivots 4 and 2 are positive, so A is positive definite, and the Cholesky factor is L · diag(2, √2) = [2 0; 1 √2].',
      },
      sursa: [
        { doc: 'slide', curs: 'III', titlu: 'Sisteme simetrice' },
        { doc: 'slide', curs: 'III', titlu: 'Factorizari LU' },
      ],
      cere: ['congruenta', 'simetrica', 'diagonala', 'triunghiulara_unitate', 'lider', 'factorizare', 'cholesky', 'nesingulara'],
    },
    {
      id: 'bordare',
      grup: 'factorizari',
      titlu: { ro: 'Factorizarea Cholesky a unei matrice bordate', en: 'Cholesky factorization of a bordered matrix' },
      text: {
        ro: 'O matrice bordată se obține adăugând unei matrice A o linie și o coloană: Ā = [A q; qᵀ 1]. Dacă factorul Cholesky al lui A este cunoscut, A = LLᵀ, cel al lui Ā se obține fără o nouă factorizare: se rezolvă sistemul inferior triunghiular Lv = q și se calculează α = √(1 − ‖v‖²); factorul este [L 0; vᵀ α]. Costă o substituție, n² flopi. Ā este pozitiv definită exact când ‖v‖ < 1, adică atunci când qᵀA⁻¹q < 1. Condiția ‖q‖ < 1 nu este de ajuns.',
        en: 'A bordered matrix is obtained by adding a row and a column to a matrix A: Ā = [A q; qᵀ 1]. If the Cholesky factor of A is known, A = LLᵀ, that of Ā is obtained without a new factorization: the lower triangular system Lv = q is solved and α = √(1 − ‖v‖²) is computed; the factor is [L 0; vᵀ α]. It costs one substitution, n² flops. Ā is positive definite exactly when ‖v‖ < 1, that is when qᵀA⁻¹q < 1. The condition ‖q‖ < 1 is not enough.',
      },
      formula: '\\begin{bmatrix} A & q \\\\ q^T & 1 \\end{bmatrix} = \\begin{bmatrix} L & 0 \\\\ v^T & \\alpha \\end{bmatrix} \\begin{bmatrix} L^T & v \\\\ 0 & \\alpha \\end{bmatrix}, \\qquad L v = q, \\quad \\alpha = \\sqrt{1 - \\|v\\|^2}',
      exemplu: {
        ro: 'Pentru A = [1], L = [1] și q = (0.6): v = 0.6 și α = √(1 − 0.36) = 0.8, deci [1 0.6; 0.6 1] = [1 0; 0.6 0.8] · [1 0.6; 0 0.8]. Un caz cu ‖q‖ < 1 care nu merge: L = [1 0; 0.9 1] și q = (0.7, −0.7) au ‖q‖ ≈ 0.99, dar v = (0.7, −1.33) are ‖v‖ ≈ 1.50, deci matricea bordată nu este pozitiv definită.',
        en: 'For A = [1], L = [1] and q = (0.6): v = 0.6 and α = √(1 − 0.36) = 0.8, so [1 0.6; 0.6 1] = [1 0; 0.6 0.8] · [1 0.6; 0 0.8]. A case with ‖q‖ < 1 that does not work: L = [1 0; 0.9 1] and q = (0.7, −0.7) have ‖q‖ ≈ 0.99, but v = (0.7, −1.33) has ‖v‖ ≈ 1.50, so the bordered matrix is not positive definite.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'III', titlu: 'Cholesky pentru matrici cu structura - I' },
          scrie: {
            ro: 'Pentru L inferior triunghiulară: "Aratati ca ‖L‖ = 1 (amintim ca L_ii = 1 ∀i si λ_i = L_ii). Atunci L_ii⁻¹ = 1 ∀i si deci ‖L⁻¹‖ = 1", de unde "‖L⁻¹q‖ ≤ ‖L⁻¹‖ · ‖q‖ = ‖q‖ < 1".',
            en: 'For L lower triangular: "Aratati ca ‖L‖ = 1 (amintim ca L_ii = 1 ∀i si λ_i = L_ii). Atunci L_ii⁻¹ = 1 ∀i si deci ‖L⁻¹‖ = 1" (show that ‖L‖ = 1, recalling that L_ii = 1 ∀i and λ_i = L_ii; then L_ii⁻¹ = 1 ∀i and so ‖L⁻¹‖ = 1), hence "‖L⁻¹q‖ ≤ ‖L⁻¹‖ · ‖q‖ = ‖q‖ < 1".',
          },
          corect: {
            ro: 'Norma lui L nu se citește de pe diagonală: L = [1 0; 10 1] are ‖L‖ ≈ 10.1. Condiția asupra lui q trebuie să fie ‖L⁻¹q‖ < 1, nu ‖q‖ < 1.',
            en: 'The norm of L cannot be read from the diagonal: L = [1 0; 10 1] has ‖L‖ ≈ 10.1. The condition on q must be ‖L⁻¹q‖ < 1, not ‖q‖ < 1.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'III', titlu: 'Cholesky pentru matrici cu structura - I' },
      ],
      cere: ['cholesky', 'bloc', 'substitutie', 'pozitiv_definita', 'norma'],
    },
    {
      id: 'actualizare_rang1',
      grup: 'factorizari',
      titlu: { ro: 'Actualizarea de rang 1', en: 'Rank-1 update' },
      text: {
        ro: 'O actualizare de rang 1 adună la o matrice un produs exterior: A + uvᵀ. Efectul ei asupra unui produs, a unei inverse sau a unei factorizări se poate calcula în O(n²) operații, fără a relua de la început calculul de O(n³). Pentru factorizarea Cholesky: dacă A = LLᵀ, atunci A + aaᵀ = L(I + wwᵀ)Lᵀ, cu w soluția sistemului Lw = a, deci noul factor este L înmulțită cu factorul Cholesky al lui I + wwᵀ. Produsul nu se formează: înmulțirea a două matrice triunghiulare ar costa O(n³) operații; un șir de rotații aplicate direct lui L dă același factor în O(n²). Aplicarea unui reflector este tot o actualizare de rang 1: U_k A = A − uvᵀ, cu v = Aᵀu/β.',
        en: 'A rank-1 update adds an outer product to a matrix: A + uvᵀ. Its effect on a product, an inverse or a factorization can be computed in O(n²) operations, without redoing the O(n³) computation from the start. For the Cholesky factorization: if A = LLᵀ, then A + aaᵀ = L(I + wwᵀ)Lᵀ, with w the solution of the system Lw = a, so the new factor is L multiplied by the Cholesky factor of I + wwᵀ. The product is not formed: multiplying two triangular matrices would cost O(n³) operations; a sequence of rotations applied directly to L gives the same factor in O(n²). Applying a reflector is a rank-1 update too: U_k A = A − uvᵀ, with v = Aᵀu/β.',
      },
      formula: 'A + a a^T = L\\, (I + w w^T)\\, L^T, \\qquad L w = a',
      exemplu: {
        ro: 'Pentru A = [4], L = [2] și a = (3): w = 3/2, I + wwᵀ = [13/4], iar A + aaᵀ = 2 · (13/4) · 2 = 13 = 4 + 9.',
        en: 'For A = [4], L = [2] and a = (3): w = 3/2, I + wwᵀ = [13/4], and A + aaᵀ = 2 · (13/4) · 2 = 13 = 4 + 9.',
      },
      sursa: [
        { doc: 'slide', curs: 'III', titlu: 'Cholesky pentru matrici cu structura - III' },
        { doc: 'slide', curs: 'IV', titlu: 'Transformari ortogonale - reflectori' },
        { doc: 'slide', curs: 'IV', titlu: 'Legatura intre factorizarea QR si Cholesky' },
        { doc: 'slide', curs: 'IV', titlu: 'Cmmp recursiv - filtru Kalman' },
      ],
      cere: ['produs_exterior', 'cholesky', 'substitutie', 'reflector', 'rotatie', 'unitate_plus_rang1'],
    },
    {
      id: 'complement_schur',
      grup: 'factorizari',
      titlu: { ro: 'Complementul Schur', en: 'The Schur complement' },
      text: {
        ro: 'Pentru o matrice pătrată împărțită în blocuri, M = [A B; C D], cu A pătrată și inversabilă, complementul Schur al lui A în M este S = D − CA⁻¹B. Este ce rămâne în locul lui D după ce blocul C a fost anulat prin eliminare gaussiană făcută pe blocuri. Apare la determinant, det(M) = det(A) · det(S), și la factorizarea Cholesky a matricelor cu structură, unde partea rămasă de factorizat după un pas este un complement Schur.',
        en: 'For a square matrix split into blocks, M = [A B; C D], with A square and invertible, the Schur complement of A in M is S = D − CA⁻¹B. It is what remains in place of D after the block C has been annihilated by Gaussian elimination done on blocks. It appears in the determinant, det(M) = det(A) · det(S), and in the Cholesky factorization of structured matrices, where the part left to factorize after one step is a Schur complement.',
      },
      formula: '\\begin{bmatrix} A & B \\\\ C & D \\end{bmatrix} = \\begin{bmatrix} I & 0 \\\\ C A^{-1} & I \\end{bmatrix} \\begin{bmatrix} A & 0 \\\\ 0 & D - C A^{-1} B \\end{bmatrix} \\begin{bmatrix} I & A^{-1} B \\\\ 0 & I \\end{bmatrix}',
      exemplu: {
        ro: 'Pentru M = [2 1 1 0; 4 3 3 1; 8 7 9 5; 6 7 9 8] și A = [2 1; 4 3]: S = [2 2; 2 4], det(A) = 2, det(S) = 4 și det(M) = 8.',
        en: 'For M = [2 1 1 0; 4 3 3 1; 8 7 9 5; 6 7 9 8] and A = [2 1; 4 3]: S = [2 2; 2 4], det(A) = 2, det(S) = 4 and det(M) = 8.',
      },
      sursa: [
        { doc: 'slide', curs: 'III', titlu: 'Aplicatie - Schur complement' },
        { doc: 'slide', curs: 'III', titlu: 'Cholesky pentru matrici cu structura - II' },
      ],
      cere: ['bloc', 'identitate', 'eliminare', 'determinant', 'nesingulara', 'cholesky'],
    },
    {
      id: 'factorizare_ul',
      grup: 'factorizari',
      titlu: { ro: 'Matricea STE și factorizarea UL', en: 'The STE matrix and the UL factorization' },
      text: {
        ro: 'Eliminarea gaussiană se poate face și "în oglindă": zerourile se creează deasupra diagonalei, coloană cu coloană, de la ultima spre a doua. Transformarea folosită este matricea superior triunghiulară elementară (STE) N_k = I − n_k e_kᵀ, în care vectorul n_k are pe pozițiile 1 : k − 1 multiplicatorii ν_ik = a_ik/a_kk și 0 în rest; inversa ei este I + n_k e_kᵀ. Rezultatul este L = N_2 N_3 ··· N_n A, inferior triunghiulară, adică factorizarea A = UL, cu U superior triunghiulară unitate, formată din multiplicatori. Fără pivotare, procedura merge până la capăt dacă blocurile din colțul din dreapta jos, A(k : n, k : n), sunt nesingulare pentru k = n : −1 : 2; costă ≈ 2n³/3 flopi, ca eliminarea obișnuită.',
        en: 'Gaussian elimination can also be done "mirrored": the zeros are created above the diagonal, column by column, from the last one toward the second. The transformation used is the elementary upper triangular matrix (STE) N_k = I − n_k e_kᵀ, in which the vector n_k holds the multipliers ν_ik = a_ik/a_kk in positions 1 : k − 1 and 0 elsewhere; its inverse is I + n_k e_kᵀ. The result is L = N_2 N_3 ··· N_n A, lower triangular, that is the factorization A = UL, with U unit upper triangular, made of the multipliers. Without pivoting, the procedure runs to the end if the blocks in the bottom right corner, A(k : n, k : n), are nonsingular for k = n : −1 : 2; it costs ≈ 2n³/3 flops, like ordinary elimination.',
      },
      formula: 'N_k = I_n - n_k e_k^T, \\qquad L = N_2 N_3 \\cdots N_n A, \\qquad A = U L',
      exemplu: {
        ro: 'Pentru A = [4 2; 1 1]: ν_12 = a_12/a_22 = 2, iar linia 1 devine (4, 2) − 2 · (1, 1) = (2, 0), deci L = [2 0; 1 1] și U = [1 2; 0 1]. Verificare: UL = [4 2; 1 1].',
        en: 'For A = [4 2; 1 1]: ν_12 = a_12/a_22 = 2, and row 1 becomes (4, 2) − 2 · (1, 1) = (2, 0), so L = [2 0; 1 1] and U = [1 2; 0 1]. Check: UL = [4 2; 1 1].',
      },
      sursa: [
        { doc: 'seminar', nr: 2, loc: 'Problema 2.6' },
      ],
      cere: ['eliminare', 'ite', 'triunghiulara_unitate', 'lider', 'factorizare', 'nesingulara'],
    },
    {
      id: 'factorizare_uut',
      grup: 'factorizari',
      titlu: { ro: 'Factorizarea UUᵀ', en: 'The UUᵀ factorization' },
      text: {
        ro: 'O matrice simetrică pozitiv definită se poate scrie și ca A = UUᵀ, cu U superior triunghiulară cu diagonala pozitivă. Este perechea factorizării Cholesky A = LLᵀ, dar nu aceeași: U nu este transpusa lui L. Elementele lui U se obțin din identitatea A = UUᵀ începând cu ultima coloană și mergând spre prima; la fiecare pas numărul de sub radical trebuie să fie pozitiv, altfel A nu este pozitiv definită. Costă ≈ n³/3 flopi și n radicali, ca factorizarea Cholesky.',
        en: 'A symmetric positive definite matrix can also be written as A = UUᵀ, with U upper triangular with a positive diagonal. It is the counterpart of the Cholesky factorization A = LLᵀ, but not the same: U is not the transpose of L. The entries of U come from the identity A = UUᵀ starting with the last column and going toward the first; at every step the number under the square root must be positive, otherwise A is not positive definite. It costs ≈ n³/3 flops and n square roots, like the Cholesky factorization.',
      },
      formula: 'u_{kk} = \\sqrt{a_{kk} - \\sum_{j=k+1}^{n} u_{kj}^2}, \\qquad u_{ik} = \\Bigl(a_{ik} - \\sum_{j=k+1}^{n} u_{ij}\\, u_{kj}\\Bigr) / u_{kk} \\quad (i < k)',
      exemplu: {
        ro: 'Pentru A = [5 2; 2 4]: u_22 = √4 = 2, u_12 = 2/2 = 1 și u_11 = √(5 − 1²) = 2, deci U = [2 1; 0 2] și UUᵀ = [5 2; 2 4]. Factorul Cholesky al aceleiași matrice este L = [√5 0; 2/√5 4/√5], alt factor.',
        en: 'For A = [5 2; 2 4]: u_22 = √4 = 2, u_12 = 2/2 = 1 and u_11 = √(5 − 1²) = 2, so U = [2 1; 0 2] and UUᵀ = [5 2; 2 4]. The Cholesky factor of the same matrix is L = [√5 0; 2/√5 4/√5], a different factor.',
      },
      sursa: [
        { doc: 'seminar', nr: 2, loc: 'Problema 2.9' },
      ],
      cere: ['cholesky', 'pozitiv_definita', 'simetrica', 'triunghiulara', 'factorizare_compacta'],
    },
  ],
}

export default grup

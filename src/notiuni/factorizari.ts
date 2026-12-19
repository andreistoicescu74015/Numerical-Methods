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
        ro: 'Eliminarea gaussiană scrie de fapt A = LU, cu L inferior triunghiulară unitate (cu 1 pe diagonală, formată din multiplicatori) și U superior triunghiulară; aceasta este forma Doolittle. Varianta Crout pune unitatea pe diagonala lui U; cu D = diag(U) din forma Doolittle, L_Crout = L D și U_Crout = D⁻¹U, iar cu D păstrată separat A = LDU, cu ambele triunghiulare unitate (factorizarea LDU din curs). Ambele se scriu peste A. Factorizarea există și este unică exact când submatricele lider principale A[k], k = 1 : n-1, sunt nesingulare; cu pivotare parțială se factorizează PA = LU, pentru orice A nesingulară. Avantajul: factorizezi o dată (≈ 2n³/3 flopi) și apoi rezolvi câte sisteme vrei cu aceeași matrice, fiecare cu două substituții (≈ 2n² flopi).',
        en: 'Gaussian elimination actually writes A = LU, with L unit lower triangular (ones on the diagonal, built from the multipliers) and U upper triangular; this is the Doolittle form. The Crout variant puts the ones on the diagonal of U; with D = diag(U) from the Doolittle form, L_Crout = L D and U_Crout = D⁻¹U, and with D kept apart A = LDU, with both triangular factors unit (the LDU factorization of the course). Both are stored over A. The factorization exists and is unique exactly when the leading principal submatrices A[k], k = 1 : n-1, are nonsingular; with partial pivoting one factorizes PA = LU, for every nonsingular A. The point: factorize once (≈ 2n³/3 flops) and then solve as many systems as you like with the same matrix, each with two substitutions (≈ 2n² flops).',
      },
      formula: 'A = LU, \\qquad Ax = b \\iff Ly = b,\\ Ux = y',
    },
    {
      id: 'cholesky',
      grup: 'factorizari',
      titlu: { ro: 'Factorizarea Cholesky', en: 'Cholesky factorization' },
      text: {
        ro: 'Pentru o matrice simetrică pozitiv definită, A = LLᵀ cu L inferior triunghiulară: un singur factor, fără pivotare, la jumătate din costul lui LU (≈ n³/3 flopi). Elementele lui L se obțin coloană cu coloană din identitatea A = LLᵀ; la fiecare pas, numărul α de sub radical trebuie să fie pozitiv: dacă α ≤ 0, A nu este pozitiv definită și algoritmul se oprește, de aceea este și un test de pozitiv definire.',
        en: 'For a symmetric positive definite matrix, A = LLᵀ with L lower triangular: a single factor, no pivoting, at half the cost of LU (≈ n³/3 flops). The entries of L come column by column from the identity A = LLᵀ; at each step the number α under the square root must be positive: if α ≤ 0, A is not positive definite and the algorithm stops, which is why it is also a test for positive definiteness.',
      },
      formula: 'l_{kk} = \\sqrt{a_{kk} - \\sum_{j=1}^{k-1} l_{kj}^2}, \\qquad l_{ik} = \\Bigl(a_{ik} - \\sum_{j=1}^{k-1} l_{ij} l_{kj}\\Bigr) / l_{kk}',
    },
  ],
}

export default grup

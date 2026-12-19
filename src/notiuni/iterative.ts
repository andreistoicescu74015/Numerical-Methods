import type { GrupNotiuni } from './_tipuri'

const grup: GrupNotiuni = {
  id: 'iterative',
  ordine: 50,
  titlu: { ro: 'Metode iterative', en: 'Iterative methods' },
  notiuni: [
    {
      id: 'metode_iterative',
      grup: 'iterative',
      titlu: { ro: 'Metode directe și metode iterative', en: 'Direct and iterative methods' },
      text: {
        ro: 'O metodă directă (G, GPP, LU, Cholesky) face un număr de operații cunoscut dinainte și dă soluția abia la capăt. O metodă iterativă pornește de la o aproximare x⁽⁰⁾ și construiește un șir x⁽¹⁾, x⁽²⁾, ... care se apropie de soluție; te oprești când aproximarea este destul de bună, deci numărul de pași depinde de date și de precizia cerută. Cursul recomandă metodele directe pentru sisteme medii (n < 500) și pe cele iterative pentru sisteme foarte mari. Schema din curs: A = M − N, cu M ușor de inversat (diagonală sau triunghiulară), și iterația Mx⁽ᵏ⁺¹⁾ = Nx⁽ᵏ⁾ + b. Convergența este asigurată dacă raza spectrală ρ(M⁻¹N) este sub 1; raza spectrală a unei matrice este cel mai mare modul al valorilor ei proprii. Slide-ul "Comparatie GPP - GS - K" măsoară timpul de rezolvare pe matrice slab diagonal dominante, cu n până la 10000, pe scară logaritmică: timpul lui GPP crește ca n³ și la n = 10000 este cu circa trei ordine de mărime peste cele două metode iterative; Gauss-Seidel este cea mai rapidă la n mic, iar de la câteva mii Kaczmarz și Gauss-Seidel sunt comparabile.',
        en: 'A direct method (G, GPP, LU, Cholesky) performs a number of operations known in advance and gives the solution only at the end. An iterative method starts from an approximation x⁽⁰⁾ and builds a sequence x⁽¹⁾, x⁽²⁾, ... that approaches the solution; you stop when the approximation is good enough, so the number of steps depends on the data and on the accuracy you ask for. The course recommends direct methods for medium systems (n < 500) and iterative ones for very large systems. The scheme of the course: A = M − N, with M easy to invert (diagonal or triangular), and the iteration Mx⁽ᵏ⁺¹⁾ = Nx⁽ᵏ⁾ + b. Convergence is ensured when the spectral radius ρ(M⁻¹N) is below 1; the spectral radius of a matrix is the largest absolute value of its eigenvalues. The slide "Comparatie GPP - GS - K" measures the solution time on weakly diagonally dominant matrices, with n up to 10000, on a logarithmic scale: the time of GPP grows like n³ and at n = 10000 is about three orders of magnitude above the two iterative methods; Gauss-Seidel is the fastest for small n, and from a few thousand on Kaczmarz and Gauss-Seidel are comparable.',
      },
      formula: 'x^{(k+1)} = B\\, x^{(k)} + c, \\qquad B = M^{-1} N, \\quad c = M^{-1} b, \\qquad \\rho(B) < 1',
    },
    {
      id: 'jacobi',
      grup: 'iterative',
      titlu: { ro: 'Metoda Jacobi', en: 'The Jacobi method' },
      text: {
        ro: 'M este diagonala lui A. Ecuația i se rezolvă pentru x_i, cu toate celelalte necunoscute luate din iterația precedentă; de aceea valorile noi se strâng într-un al doilea vector. Cere a_ii ≠ 0. Converge dacă A este strict diagonal dominantă: pe fiecare linie, modulul elementului diagonal este mai mare decât suma modulelor celorlalte.',
        en: 'M is the diagonal of A. Equation i is solved for x_i, with all the other unknowns taken from the previous iteration; this is why the new values are collected in a second vector. It needs a_ii ≠ 0. It converges when A is strictly diagonally dominant: in every row, the absolute value of the diagonal entry exceeds the sum of the absolute values of the others.',
      },
      formula: 'x_i^{(k+1)} = \\frac{b_i - \\sum_{j \\ne i} a_{ij}\\, x_j^{(k)}}{a_{ii}}, \\qquad |a_{ii}| > \\sum_{j \\ne i} |a_{ij}|',
      exemplu: {
        ro: 'Exemplul din curs: A = [2 1; 5 7], b = (11, 13), x⁽⁰⁾ = (1, 1) dă x⁽¹⁾ = (5, 8/7) și x⁽²⁾ = (69/14, −12/7); soluția este (64/9, −29/9). În forma matriceală, B = D⁻¹N = [0 −1/2; −5/7 0] și c = D⁻¹b = (11/2, 13/7), ca pe slide.',
        en: 'The course example: A = [2 1; 5 7], b = (11, 13), x⁽⁰⁾ = (1, 1) gives x⁽¹⁾ = (5, 8/7) and x⁽²⁾ = (69/14, −12/7); the solution is (64/9, −29/9). In matrix form, B = D⁻¹N = [0 −1/2; −5/7 0] and c = D⁻¹b = (11/2, 13/7), as on the slide.',
      },
    },
    {
      id: 'gauss_seidel',
      grup: 'iterative',
      titlu: { ro: 'Metoda Gauss-Seidel', en: 'The Gauss-Seidel method' },
      text: {
        ro: 'M este triunghiul inferior al lui A, cu diagonală. Diferența față de Jacobi: x_i nou se folosește imediat la ecuațiile următoare, deci vectorul se actualizează pe loc. Cere a_ii ≠ 0. Converge dacă A este strict diagonal dominantă sau pozitiv definită.',
        en: 'M is the lower triangle of A, with the diagonal. The difference from Jacobi: the new x_i is used at once in the following equations, so the vector is updated in place. It needs a_ii ≠ 0. It converges when A is strictly diagonally dominant or positive definite.',
      },
      formula: 'x_i^{(k+1)} = \\frac{b_i - \\sum_{j<i} a_{ij}\\, x_j^{(k+1)} - \\sum_{j>i} a_{ij}\\, x_j^{(k)}}{a_{ii}}',
      exemplu: {
        ro: 'Exemplul din curs: A = [16 3; 7 −11], b = (11, 13), x⁽⁰⁾ = (1, 1) dă x⁽¹⁾ = (0.5, −0.8636) și x⁽²⁾ = (0.8494, −0.6413); soluția este (0.8122, −0.6650). În forma matriceală, cu A = L − U ca pe slide (U este minus partea strict superioară), L⁻¹U = [0 −0.1875; 0 −0.1193] și L⁻¹b = (0.6875, −0.7443). Slide-ul afișează toate valorile trunchiate la două zecimale.',
        en: 'The course example: A = [16 3; 7 −11], b = (11, 13), x⁽⁰⁾ = (1, 1) gives x⁽¹⁾ = (0.5, −0.8636) and x⁽²⁾ = (0.8494, −0.6413); the solution is (0.8122, −0.6650). In matrix form, with A = L − U as on the slide (U is minus the strictly upper part), L⁻¹U = [0 −0.1875; 0 −0.1193] and L⁻¹b = (0.6875, −0.7443). The slide shows all the values truncated to two decimals.',
      },
    },
    {
      id: 'kaczmarz',
      grup: 'iterative',
      titlu: { ro: 'Metoda Kaczmarz', en: 'The Kaczmarz method' },
      text: {
        ro: 'Fiecare ecuație a_iᵀx = b_i, unde a_iᵀ este linia i a lui A, descrie o dreaptă în plan când sunt două necunoscute și un plan în spațiu când sunt trei; soluția stă la intersecția lor. Un pas ia o ecuație și mută x pe dreapta (planul) ei, pe drumul cel mai scurt, adică perpendicular. Trecând pe rând prin ecuații, x se apropie de intersecție. Un pas folosește o singură linie a lui A și costă O(n) operații; cursul o numește una dintre cele mai eficiente metode în contextul Big Data. Liniile se pot lua ciclic sau aleator.',
        en: 'Each equation a_iᵀx = b_i, where a_iᵀ is row i of A, describes a line in the plane when there are two unknowns and a plane in space when there are three; the solution lies at their intersection. One step takes an equation and moves x onto its line (plane) along the shortest path, that is perpendicularly. Going through the equations in turn, x approaches the intersection. One step uses a single row of A and costs O(n) operations; the course calls it one of the most efficient methods in the context of Big Data. The rows can be taken cyclically or at random.',
      },
      formula: 'x \\leftarrow x - \\frac{a_i^T x - b_i}{\\|a_i\\|^2}\\, a_i',
      exemplu: {
        ro: 'Pentru 2x₁ + x₂ = 5 și x pornit din (0, 0): a = (2, 1), aᵀx − b = −5, ‖a‖² = 5, deci x devine (0, 0) + 1·(2, 1) = (2, 1), care satisface ecuația: 2·2 + 1 = 5.',
        en: 'For 2x₁ + x₂ = 5 and x started at (0, 0): a = (2, 1), aᵀx − b = −5, ‖a‖² = 5, so x becomes (0, 0) + 1·(2, 1) = (2, 1), which satisfies the equation: 2·2 + 1 = 5.',
      },
    },
    {
      id: 'criteriu_oprire',
      grup: 'iterative',
      titlu: { ro: 'Criteriul de oprire', en: 'The stopping criterion' },
      text: {
        ro: 'O metodă iterativă nu știe singură când a ajuns destul de aproape de soluție, deci are nevoie de un test. Pentru Ax = b, cursul cere ca norma reziduului ‖Ax − b‖ să fie mică (cu semnul schimbat, b − Ax, norma este aceeași); aici ea se raportează la ‖b‖, ca toleranța să nu depindă de mărimea datelor. Reziduul nu este eroarea: cartea cursului arată că ‖x − x̂‖/‖x‖ ≤ κ(A)‖r‖/‖b‖, deci cât de aproape este x de soluție depinde și de condiționarea lui A. La metoda puterii se măsoară cât s-a mai schimbat direcția vectorului. Toleranța se alege între 0 și 1; un prag sub precizia calculatorului (circa 10⁻¹⁶ pentru numerele din Python) nu poate fi atins în general, din cauza rotunjirilor. Un număr maxim de iterații oprește bucla când metoda nu converge. Panoul "Convergență" arată mărimea testată la fiecare iterație, față de toleranță.',
        en: 'An iterative method does not know by itself when it is close enough to the solution, so it needs a test. For Ax = b, the course asks for the norm of the residual ‖Ax − b‖ to be small (with the opposite sign, b − Ax, the norm is the same); here it is divided by ‖b‖, so that the tolerance does not depend on the size of the data. The residual is not the error: the book of the course shows that ‖x − x̂‖/‖x‖ ≤ κ(A)‖r‖/‖b‖, so how close x is to the solution also depends on the conditioning of A. For the power method one measures how much the direction of the vector still changed. The tolerance is chosen between 0 and 1; a threshold below the precision of the computer (about 10⁻¹⁶ for Python numbers) cannot be reached in general, because of rounding. A maximum number of iterations stops the loop when the method does not converge. The "Convergence" panel shows the tested quantity at every iteration, against the tolerance.',
      },
      formula: '\\frac{\\|A x^{(k)} - b\\|}{\\|b\\|} \\le \\mathit{tol}',
    },
  ],
}

export default grup

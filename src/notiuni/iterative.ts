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
        ro: 'O metodă directă (G, GPP, LU, Cholesky) face un număr de operații cunoscut dinainte și dă soluția abia la capăt. O metodă iterativă pornește de la o aproximare x⁽⁰⁾ și construiește un șir x⁽¹⁾, x⁽²⁾, ... care se apropie de soluție; iterația se oprește când aproximarea este destul de bună, deci numărul de pași depinde de date și de precizia cerută. Cursul recomandă metodele directe pentru sisteme medii (n < 500) și pe cele iterative pentru sisteme foarte mari. Schema din curs: A = M − N, cu M ușor de inversat (diagonală sau triunghiulară), și iterația Mx⁽ᵏ⁺¹⁾ = Nx⁽ᵏ⁾ + b. Convergența este asigurată dacă raza spectrală ρ(M⁻¹N) este sub 1; raza spectrală a unei matrice este cel mai mare modul al valorilor ei proprii. Slide-ul "Comparatie GPP - GS - K" măsoară timpul de rezolvare pe matrice slab diagonal dominante, cu n până la 10000, pe scară logaritmică: timpul lui GPP crește ca n³ și la n = 10000 este cu circa trei ordine de mărime peste cele două metode iterative; Gauss-Seidel este cea mai rapidă la n mic, iar de la câteva mii Kaczmarz și Gauss-Seidel sunt comparabile.',
        en: 'A direct method (G, GPP, LU, Cholesky) performs a number of operations known in advance and gives the solution only at the end. An iterative method starts from an approximation x⁽⁰⁾ and builds a sequence x⁽¹⁾, x⁽²⁾, ... that approaches the solution; the iteration stops when the approximation is good enough, so the number of steps depends on the data and on the desired accuracy. The course recommends direct methods for medium systems (n < 500) and iterative ones for very large systems. The scheme of the course: A = M − N, with M easy to invert (diagonal or triangular), and the iteration Mx⁽ᵏ⁺¹⁾ = Nx⁽ᵏ⁾ + b. Convergence is ensured when the spectral radius ρ(M⁻¹N) is below 1; the spectral radius of a matrix is the largest absolute value of its eigenvalues. The slide "Comparatie GPP - GS - K" measures the solution time on weakly diagonally dominant matrices, with n up to 10000, on a logarithmic scale: the time of GPP grows like n³ and at n = 10000 is about three orders of magnitude above the two iterative methods; Gauss-Seidel is the fastest for small n, and from a few thousand on Kaczmarz and Gauss-Seidel are comparable.',
      },
      formula: 'x^{(k+1)} = B\\, x^{(k)} + c, \\qquad B = M^{-1} N, \\quad c = M^{-1} b, \\qquad \\rho(B) < 1',
      sursa: {
        ro: 'Curs III, "Metode de rezolvare a sistemelor liniare", p. 97, "Metode iterative pentru rezolvarea sistemelor liniare", p. 163, și "Comparatie GPP - GS - K", p. 169',
        en: 'Course III, "Metode de rezolvare a sistemelor liniare", p. 97, "Metode iterative pentru rezolvarea sistemelor liniare", p. 163, and "Comparatie GPP - GS - K", p. 169',
      },
      cere: ['sistem_liniar', 'valoare_proprie', 'eliminare'],
    },
    {
      id: 'diagonal_dominanta',
      grup: 'iterative',
      titlu: { ro: 'Matrice strict diagonal dominantă', en: 'Strictly diagonally dominant matrix' },
      text: {
        ro: 'O matrice pătrată este strict diagonal dominantă (pe linii) dacă, pe fiecare linie, modulul elementului diagonal este mai mare decât suma modulelor celorlalte elemente ale liniei. Pentru o astfel de matrice metodele Jacobi și Gauss-Seidel converg. Condiția este suficientă, nu și necesară: metodele pot converge și fără ea, cât timp raza spectrală a matricei de iterație este sub 1. Se verifică direct pe elementele matricei, fără nicio valoare proprie.',
        en: 'A square matrix is strictly diagonally dominant (by rows) when, in every row, the absolute value of the diagonal entry is larger than the sum of the absolute values of the other entries of the row. For such a matrix the Jacobi and Gauss-Seidel methods converge. The condition is sufficient, not necessary: the methods can converge without it, as long as the spectral radius of the iteration matrix is below 1. It is checked directly on the entries of the matrix, with no eigenvalue.',
      },
      formula: '|a_{ii}| > \\sum_{j \\neq i} |a_{ij}|, \\quad i = 1 : n',
      exemplu: {
        ro: 'A = [2 1; 5 7] este strict diagonal dominantă: 2 > 1 și 7 > 5 (exemplul Jacobi din curs). A = [1 2; 3 4] nu este: pe linia 1, 1 < 2.',
        en: 'A = [2 1; 5 7] is strictly diagonally dominant: 2 > 1 and 7 > 5 (the Jacobi example of the course). A = [1 2; 3 4] is not: in row 1, 1 < 2.',
      },
      sursa: {
        ro: 'Curs III, "Metoda Jacobi", p. 164-165, și "Metoda Gauss-Seidel", p. 166',
        en: 'Course III, "Metoda Jacobi", p. 164-165, and "Metoda Gauss-Seidel", p. 166',
      },
      cere: ['matrice', 'metode_iterative'],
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
      sursa: {
        ro: 'Curs III, "Metoda Jacobi", p. 164, și "Metoda Jacobi - exemplu", p. 165',
        en: 'Course III, "Metoda Jacobi", p. 164, and "Metoda Jacobi - exemplu", p. 165',
      },
      cere: ['metode_iterative', 'diagonal_dominanta', 'diagonala'],
    },
    {
      id: 'eroare_iteratie',
      grup: 'iterative',
      titlu: { ro: 'Eroarea unei iterații liniare', en: 'The error of a linear iteration' },
      text: {
        ro: 'Soluția x* a sistemului este un punct fix al iterației x⁽ᵏ⁺¹⁾ = Bx⁽ᵏ⁾ + c, adică x* = Bx* + c. Scăzând cele două relații, eroarea e⁽ᵏ⁾ = x⁽ᵏ⁾ − x* se înmulțește la fiecare pas cu B: e⁽ᵏ⁺¹⁾ = Be⁽ᵏ⁾, deci e⁽ᵏ⁾ = Bᵏe⁽⁰⁾. Nici b, nici punctul de pornire nu schimbă matricea B, deci nu ele hotărăsc dacă metoda converge: eroarea tinde la 0 pentru orice pornire dacă puterile lui B tind la 0, ceea ce se întâmplă când raza spectrală ρ(B), cel mai mare modul al valorilor proprii ale lui B, este sub 1. Cu cât ρ(B) este mai mic, cu atât convergența este mai rapidă.',
        en: 'The solution x* of the system is a fixed point of the iteration x⁽ᵏ⁺¹⁾ = Bx⁽ᵏ⁾ + c, that is x* = Bx* + c. Subtracting the two relations, the error e⁽ᵏ⁾ = x⁽ᵏ⁾ − x* is multiplied by B at every step: e⁽ᵏ⁺¹⁾ = Be⁽ᵏ⁾, so e⁽ᵏ⁾ = Bᵏe⁽⁰⁾. Neither b nor the starting point changes the matrix B, so they do not decide whether the method converges: the error tends to 0 for every start if the powers of B tend to 0, which happens when the spectral radius ρ(B), the largest absolute value of the eigenvalues of B, is below 1. The smaller ρ(B) is, the faster the convergence.',
      },
      formula: 'x^{(k+1)} - x^* = B\\, (x^{(k)} - x^*) = B^{k+1} (x^{(0)} - x^*)',
      exemplu: {
        ro: 'În exemplul Jacobi din curs, B = [0 −1/2; −5/7 0] are valorile proprii ±√(5/14) ≈ ±0.598, deci ρ(B) ≈ 0.598 < 1. După două iterații eroarea este înmulțită cu B² = (5/14) I, adică scade de 2.8 ori.',
        en: 'In the Jacobi example of the course, B = [0 −1/2; −5/7 0] has the eigenvalues ±√(5/14) ≈ ±0.598, so ρ(B) ≈ 0.598 < 1. After two iterations the error is multiplied by B² = (5/14) I, that is it shrinks 2.8 times.',
      },
      sursa: {
        ro: 'Curs III, versiunea nouă (curs3_MN.pdf), "Metoda Jacobi", p. 77; Curs III, "Metode iterative pentru rezolvarea sistemelor liniare", p. 163, și "Metoda Jacobi - exemplu", p. 165',
        en: 'Course III, newer version (curs3_MN.pdf), "Metoda Jacobi", p. 77; Course III, "Metode iterative pentru rezolvarea sistemelor liniare", p. 163, and "Metoda Jacobi - exemplu", p. 165',
      },
      cere: ['metode_iterative', 'valoare_proprie'],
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
      sursa: {
        ro: 'Curs III, "Metoda Gauss-Seidel", p. 166, și "Metoda Gauss-Seidel - exemplu", p. 167',
        en: 'Course III, "Metoda Gauss-Seidel", p. 166, and "Metoda Gauss-Seidel - exemplu", p. 167',
      },
      cere: ['metode_iterative', 'jacobi', 'diagonal_dominanta', 'pozitiv_definita', 'triunghiulara'],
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
      sursa: {
        ro: 'Curs III, "Metoda Kaczmarz", p. 168; Curs IV, "Compressed sensing cont.", p. 251',
        en: 'Course III, "Metoda Kaczmarz", p. 168; Course IV, "Compressed sensing cont.", p. 251',
      },
      cere: ['metode_iterative', 'produs_scalar', 'norma'],
    },
    {
      id: 'criteriu_oprire',
      grup: 'iterative',
      titlu: { ro: 'Criteriul de oprire', en: 'The stopping criterion' },
      text: {
        ro: 'O metodă iterativă nu știe singură când a ajuns destul de aproape de soluție, deci are nevoie de un test. Pentru Ax = b, cursul cere ca norma reziduului ‖Ax − b‖ să fie mică (cu semnul schimbat, b − Ax, norma este aceeași); aici ea se raportează la ‖b‖, ca toleranța să nu depindă de mărimea datelor. Reziduul nu este eroarea: cartea cursului arată că ‖x − x̂‖/‖x‖ ≤ κ(A)‖r‖/‖b‖, deci cât de aproape este x de soluție depinde și de condiționarea lui A. La metoda puterii se măsoară cât s-a mai schimbat direcția vectorului. Toleranța se alege între 0 și 1; un prag sub precizia calculatorului (circa 10⁻¹⁶ pentru numerele din Python) nu poate fi atins în general, din cauza rotunjirilor. Un număr maxim de iterații oprește bucla când metoda nu converge. Panoul "Convergență" arată mărimea testată la fiecare iterație, față de toleranță.',
        en: 'An iterative method does not know by itself when it is close enough to the solution, so it needs a test. For Ax = b, the course asks for the norm of the residual ‖Ax − b‖ to be small (with the opposite sign, b − Ax, the norm is the same); here it is divided by ‖b‖, so that the tolerance does not depend on the size of the data. The residual is not the error: the course book shows that ‖x − x̂‖/‖x‖ ≤ κ(A)‖r‖/‖b‖, so how close x is to the solution also depends on the conditioning of A. For the power method one measures how much the direction of the vector still changed. The tolerance is chosen between 0 and 1; a threshold below the precision of the computer (about 10⁻¹⁶ for Python numbers) cannot be reached in general, because of rounding. A maximum number of iterations stops the loop when the method does not converge. The "Convergence" panel shows the tested quantity at every iteration, against the tolerance.',
      },
      formula: '\\frac{\\|A x^{(k)} - b\\|}{\\|b\\|} \\le \\mathit{tol}',
      sursa: {
        ro: 'Curs III, "Metoda Jacobi - exemplu", p. 165, și "Metoda Gauss-Seidel - exemplu", p. 167; Cartea cursului, secțiunea 2.7, p. 99; Curs V, "Metoda puterii", p. 313',
        en: 'Course III, "Metoda Jacobi - exemplu", p. 165, and "Metoda Gauss-Seidel - exemplu", p. 167; Course book, section 2.7, p. 99; Course V, "Metoda puterii", p. 313',
      },
      cere: ['metode_iterative', 'norma', 'conditionare', 'precizia_masinii'],
    },
    {
      id: 'convergenta_liniara',
      grup: 'iterative',
      titlu: { ro: 'Convergența liniară', en: 'Linear convergence' },
      text: {
        ro: 'O metodă iterativă converge liniar dacă, de la un pas la altul, eroarea se înmulțește cu un factor aproximativ constant q < 1: după k pași este de ordinul qᵏ. Fiecare pas aduce atunci același număr de cifre corecte, iar pe o scară logaritmică graficul erorii este o dreaptă care coboară. Factorul este ρ(B) la metodele Jacobi și Gauss-Seidel și |λ_2/λ_1| la metoda puterii. Pentru metoda Kaczmarz slide-ul dă marginea ‖x⁽ᵏ⁾ − x*‖² ≤ (1 − λ_min(AᵀA)/‖A‖_F²)ᵏ ‖x⁽⁰⁾ − x*‖²; factorul este sub 1 doar dacă λ_min(AᵀA) > 0, adică atunci când A are coloanele liniar independente. Marginea presupune că sistemul are o soluție x* și ține în medie, când linia fiecărui pas se alege la întâmplare, cu probabilitatea proporțională cu ‖a_i‖²; la parcurgerea ciclică un pas poate lăsa eroarea neschimbată. Pentru un sistem fără soluție șirul Kaczmarz nu converge, pentru că după fiecare pas x satisface ecuația folosită, iar ecuațiile nu pot fi satisfăcute toate deodată.',
        en: 'An iterative method converges linearly when, from one step to the next, the error is multiplied by an approximately constant factor q < 1: after k steps it is of the order of qᵏ. Every step then brings the same number of correct digits, and on a logarithmic scale the graph of the error is a descending straight line. The factor is ρ(B) for the Jacobi and Gauss-Seidel methods and |λ_2/λ_1| for the power method. For the Kaczmarz method the slide gives the bound ‖x⁽ᵏ⁾ − x*‖² ≤ (1 − λ_min(AᵀA)/‖A‖_F²)ᵏ ‖x⁽⁰⁾ − x*‖²; the factor is below 1 only if λ_min(AᵀA) > 0, that is when A has linearly independent columns. The bound assumes that the system has a solution x* and holds on average, when the row of each step is chosen at random, with probability proportional to ‖a_i‖²; with cyclic sweeps a step can leave the error unchanged. For a system with no solution the Kaczmarz sequence does not converge, because after every step x satisfies the equation just used, and the equations cannot all be satisfied at once.',
      },
      formula: '\\|e^{(k+1)}\\| \\approx q\\, \\|e^{(k)}\\|, \\quad 0 < q < 1, \\qquad \\|e^{(k)}\\| \\approx q^k\\, \\|e^{(0)}\\|',
      exemplu: {
        ro: 'Cu q = 0.1 fiecare pas aduce o cifră zecimală. Cu q = 0.598 (exemplul Jacobi din curs) sunt necesari aproximativ 4.5 pași pentru o cifră, pentru că 0.598^4.5 ≈ 0.1.',
        en: 'With q = 0.1 every step brings one decimal digit. With q = 0.598 (the Jacobi example of the course) about 4.5 steps are needed for one digit, because 0.598^4.5 ≈ 0.1.',
      },
      sursa: {
        ro: 'Curs III, "Metoda Kaczmarz", p. 168, și "Metode iterative pentru rezolvarea sistemelor liniare", p. 163; Curs III, versiunea nouă (curs3_MN.pdf), "Metoda Jacobi", p. 77',
        en: 'Course III, "Metoda Kaczmarz", p. 168, and "Metode iterative pentru rezolvarea sistemelor liniare", p. 163; Course III, newer version (curs3_MN.pdf), "Metoda Jacobi", p. 77',
      },
      cere: ['eroare_iteratie', 'criteriu_oprire', 'kaczmarz', 'metoda_puterii', 'independenta_liniara', 'jacobi', 'gauss_seidel'],
    },
    {
      id: 'prag_moale',
      grup: 'iterative',
      titlu: { ro: 'Pragul moale (soft thresholding)', en: 'Soft thresholding' },
      text: {
        ro: 'Pragul moale cu parametrul λ > 0 apropie fiecare componentă a unui vector de 0 cu λ, iar pe cele cu modulul sub λ le face exact 0: T_λ(t) = sgn(t) · max(|t| − λ, 0). Metoda Sparse Kaczmarz îl aplică după fiecare pas Kaczmarz, ca să obțină o soluție rară a unui sistem subdeterminat. Pasul Kaczmarz trebuie adunat într-un al doilea vector, z, iar pragul se aplică lui z: x = T_λ(z). Pe slide ambele operații se fac pe același x, iar atunci șirul nu poate ajunge la o soluție nenulă a sistemului, pentru că pragul ar scurta-o la fiecare pas. Cu două variabile, iterația converge la soluția problemei min ½‖x‖₂² + λ‖x‖₁ cu Ax = b; slide-ul notează că un λ mic dă soluția de normă 2 minimă, iar un λ mare pe cea de normă 1 minimă.',
        en: 'Soft thresholding with the parameter λ > 0 moves every component of a vector toward 0 by λ, and makes those with absolute value below λ exactly 0: T_λ(t) = sgn(t) · max(|t| − λ, 0). The Sparse Kaczmarz method applies it after every Kaczmarz step, to get a sparse solution of an underdetermined system. The Kaczmarz step must be accumulated in a second vector, z, and the threshold is applied to z: x = T_λ(z). On the slide both operations act on the same x, and then the sequence cannot reach a nonzero solution of the system, because the threshold would shorten it at every step. With two variables, the iteration converges to the solution of the problem min ½‖x‖₂² + λ‖x‖₁ with Ax = b; the slide notes that a small λ gives the minimal 2-norm solution and a large λ the minimal 1-norm one.',
      },
      formula: 'T_\\lambda(t) = \\mathrm{sgn}(t)\\, \\max(|t| - \\lambda,\\, 0), \\qquad z \\leftarrow z - \\frac{a_i^T x - b_i}{\\|a_i\\|^2}\\, a_i, \\quad x \\leftarrow T_\\lambda(z)',
      exemplu: {
        ro: 'Pentru λ = 0.5: T_λ(2) = 1.5, T_λ(−0.8) = −0.3 și T_λ(0.3) = 0.',
        en: 'For λ = 0.5: T_λ(2) = 1.5, T_λ(−0.8) = −0.3 and T_λ(0.3) = 0.',
      },
      sursa: {
        ro: 'Curs IV, "Compressed sensing cont.", p. 251-252',
        en: 'Course IV, "Compressed sensing cont.", p. 251-252',
      },
      cere: ['kaczmarz', 'solutie_rara', 'norma_p'],
    },
  ],
}

export default grup

import { EXEMPLUL } from './_sursa'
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
        ro: 'O metodă directă (G, GPP, LU, Cholesky) face un număr de operații cunoscut dinainte și dă soluția abia la capăt. O metodă iterativă pornește de la o aproximare x⁽⁰⁾ și construiește un șir x⁽¹⁾, x⁽²⁾, ... care se apropie de soluție; iterația se oprește când aproximarea este destul de bună, deci numărul de pași depinde de date și de precizia cerută. Cursul recomandă metodele directe pentru sisteme medii (n < 500) și pe cele iterative pentru sisteme foarte mari. Schema lor obișnuită: A = M − N, cu M ușor de inversat (diagonală sau triunghiulară), și iterația Mx⁽ᵏ⁺¹⁾ = Nx⁽ᵏ⁾ + b. Convergența este asigurată dacă raza spectrală ρ(M⁻¹N) este sub 1; raza spectrală a unei matrice este cel mai mare modul al valorilor ei proprii. Într-o măsurătoare din curs, pe matrice slab diagonal dominante cu n până la 10000, timpul lui GPP crește ca n³ și la n = 10000 este cu circa trei ordine de mărime peste cele două metode iterative; Gauss-Seidel este cea mai rapidă la n mic, iar de la câteva mii Kaczmarz și Gauss-Seidel sunt comparabile.',
        en: 'A direct method (G, GPP, LU, Cholesky) performs a number of operations known in advance and gives the solution only at the end. An iterative method starts from an approximation x⁽⁰⁾ and builds a sequence x⁽¹⁾, x⁽²⁾, ... that approaches the solution; the iteration stops when the approximation is good enough, so the number of steps depends on the data and on the desired accuracy. The course recommends direct methods for medium systems (n < 500) and iterative ones for very large systems. Their usual scheme: A = M − N, with M easy to invert (diagonal or triangular), and the iteration Mx⁽ᵏ⁺¹⁾ = Nx⁽ᵏ⁾ + b. Convergence is ensured when the spectral radius ρ(M⁻¹N) is below 1; the spectral radius of a matrix is the largest absolute value of its eigenvalues. In a measurement from the course, on weakly diagonally dominant matrices with n up to 10000, the time of GPP grows like n³ and at n = 10000 is about three orders of magnitude above the two iterative methods; Gauss-Seidel is the fastest for small n, and from a few thousand on Kaczmarz and Gauss-Seidel are comparable.',
      },
      formula: 'x^{(k+1)} = B\\, x^{(k)} + c, \\qquad B = M^{-1} N, \\quad c = M^{-1} b, \\qquad \\rho(B) < 1',
      sursa: [
        { doc: 'slide', curs: 'III', titlu: 'Metode de rezolvare a sistemelor liniare' },
        { doc: 'slide', curs: 'III', titlu: 'Metode iterative pentru rezolvarea sistemelor liniare' },
        { doc: 'slide', curs: 'III', titlu: 'Comparatie GPP - GS - K' },
      ],
      cere: ['sistem_liniar', 'valoare_proprie', 'eliminare'],
    },
    {
      id: 'diagonal_dominanta',
      grup: 'iterative',
      titlu: { ro: 'Matrice strict diagonal dominantă', en: 'Strictly diagonally dominant matrix' },
      text: {
        ro: 'O matrice pătrată este strict diagonal dominantă (pe linii) dacă, pe fiecare linie, modulul elementului diagonal este mai mare decât suma modulelor celorlalte elemente ale liniei. Pentru o astfel de matrice metodele Jacobi și Gauss-Seidel converg din orice pornire. Motivul: la Jacobi, eroarea nouă a componentei i este suma erorilor celorlalte componente, înmulțite cu −a_ij/a_ii. Cea mai mare eroare în modul ajunge deci la cel mult q ori cea dinainte, unde q este cel mai mare raport dintre suma modulelor din afara diagonalei și |a_ii|, iar dominanța înseamnă q < 1. La Gauss-Seidel o parte dintre erori sunt deja cele noi, care nu sunt mai mari, deci aceeași margine rămâne adevărată. Condiția este suficientă, nu și necesară: metodele pot converge și fără ea, cât timp raza spectrală a matricei de iterație este sub 1. Se verifică direct pe elementele matricei, fără nicio valoare proprie.',
        en: 'A square matrix is strictly diagonally dominant (by rows) when, in every row, the absolute value of the diagonal entry is larger than the sum of the absolute values of the other entries of the row. For such a matrix the Jacobi and Gauss-Seidel methods converge from any start. The reason: for Jacobi, the new error of component i is the sum of the errors of the other components, multiplied by −a_ij/a_ii. The largest error in absolute value therefore becomes at most q times the previous one, where q is the largest ratio between the sum of the absolute values off the diagonal and |a_ii|, and dominance means q < 1. For Gauss-Seidel some of the errors are already the new ones, which are not larger, so the same bound stays true. The condition is sufficient, not necessary: the methods can converge without it, as long as the spectral radius of the iteration matrix is below 1. It is checked directly on the entries of the matrix, with no eigenvalue.',
      },
      formula: '|a_{ii}| > \\sum_{j \\neq i} |a_{ij}|, \\quad i = 1 : n',
      exemplu: {
        ro: 'A = [2 1; 5 7] este strict diagonal dominantă: 2 > 1 și 7 > 5, cu q = max(1/2, 5/7) = 5/7. A = [1 2; 3 4] nu este: pe linia 1, 1 < 2.',
        en: 'A = [2 1; 5 7] is strictly diagonally dominant: 2 > 1 and 7 > 5, with q = max(1/2, 5/7) = 5/7. A = [1 2; 3 4] is not: in row 1, 1 < 2.',
      },
      sursa: [
        { doc: 'slide', curs: 'III', titlu: 'Metoda Jacobi' },
        { doc: 'slide', curs: 'III', titlu: 'Metoda Gauss-Seidel' },
        { doc: 'slide', curs: 'III', titlu: 'Metoda Jacobi - exemplu', pentru: EXEMPLUL },
      ],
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
        ro: 'Pentru A = [2 1; 5 7], b = (11, 13) și x⁽⁰⁾ = (1, 1) ies x⁽¹⁾ = (5, 8/7) și x⁽²⁾ = (69/14, −12/7); soluția este (64/9, −29/9). În forma matriceală, B = D⁻¹N = [0 −1/2; −5/7 0] și c = D⁻¹b = (11/2, 13/7).',
        en: 'For A = [2 1; 5 7], b = (11, 13) and x⁽⁰⁾ = (1, 1), the iterates are x⁽¹⁾ = (5, 8/7) and x⁽²⁾ = (69/14, −12/7); the solution is (64/9, −29/9). In matrix form, B = D⁻¹N = [0 −1/2; −5/7 0] and c = D⁻¹b = (11/2, 13/7).',
      },
      sursa: [
        { doc: 'slide', curs: 'III', titlu: 'Metoda Jacobi' },
        { doc: 'slide', curs: 'III', titlu: 'Metoda Jacobi - exemplu', pentru: EXEMPLUL },
      ],
      cere: ['metode_iterative', 'diagonal_dominanta', 'diagonala'],
    },
    {
      id: 'eroare_iteratie',
      grup: 'iterative',
      titlu: { ro: 'Eroarea unei iterații liniare', en: 'The error of a linear iteration' },
      text: {
        ro: 'Soluția x* a sistemului este un punct fix al iterației x⁽ᵏ⁺¹⁾ = Bx⁽ᵏ⁾ + c, adică x* = Bx* + c. Scăzând cele două relații, eroarea e⁽ᵏ⁾ = x⁽ᵏ⁾ − x* se înmulțește la fiecare pas cu B: e⁽ᵏ⁺¹⁾ = Be⁽ᵏ⁾, deci e⁽ᵏ⁾ = Bᵏe⁽⁰⁾. Nici b, nici punctul de pornire nu schimbă matricea B, deci nu ele hotărăsc dacă metoda converge: eroarea tinde la 0 pentru orice pornire exact când puterile lui B tind la 0, ceea ce se întâmplă exact când raza spectrală ρ(B), cel mai mare modul al valorilor proprii ale lui B, este sub 1. Cu cât ρ(B) este mai mic, cu atât convergența este mai rapidă.',
        en: 'The solution x* of the system is a fixed point of the iteration x⁽ᵏ⁺¹⁾ = Bx⁽ᵏ⁾ + c, that is x* = Bx* + c. Subtracting the two relations, the error e⁽ᵏ⁾ = x⁽ᵏ⁾ − x* is multiplied by B at every step: e⁽ᵏ⁺¹⁾ = Be⁽ᵏ⁾, so e⁽ᵏ⁾ = Bᵏe⁽⁰⁾. Neither b nor the starting point changes the matrix B, so they do not decide whether the method converges: the error tends to 0 for every start exactly when the powers of B tend to 0, which happens exactly when the spectral radius ρ(B), the largest absolute value of the eigenvalues of B, is below 1. The smaller ρ(B) is, the faster the convergence.',
      },
      formula: 'x^{(k+1)} - x^* = B\\, (x^{(k)} - x^*) = B^{k+1} (x^{(0)} - x^*)',
      exemplu: {
        ro: 'Pentru metoda Jacobi pe A = [2 1; 5 7], B = [0 −1/2; −5/7 0] are valorile proprii ±√(5/14) ≈ ±0.598, deci ρ(B) ≈ 0.598 < 1. După două iterații eroarea este înmulțită cu B² = (5/14) I, adică scade de 2.8 ori.',
        en: 'For the Jacobi method on A = [2 1; 5 7], B = [0 −1/2; −5/7 0] has the eigenvalues ±√(5/14) ≈ ±0.598, so ρ(B) ≈ 0.598 < 1. After two iterations the error is multiplied by B² = (5/14) I, that is it shrinks 2.8 times.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'III', titlu: 'Metoda Jacobi' },
          scrie: {
            ro: '"daca x* este punct fix (solutie): x* = D⁻¹Nx + D⁻¹b, atunci xᵏ⁺¹ − x* = D⁻¹N(xᵏ − x*) = ... = (D⁻¹N)ᵏ(x⁰ − x*)".',
            en: '"daca x* este punct fix (solutie): x* = D⁻¹Nx + D⁻¹b, atunci xᵏ⁺¹ − x* = D⁻¹N(xᵏ − x*) = ... = (D⁻¹N)ᵏ(x⁰ − x*)" (if x* is a fixed point, that is a solution, x* = D⁻¹Nx + D⁻¹b, then xᵏ⁺¹ − x* = D⁻¹N(xᵏ − x*) = ... = (D⁻¹N)ᵏ(x⁰ − x*)).',
          },
          corect: {
            ro: 'Punctul fix satisface x* = D⁻¹Nx* + D⁻¹b, iar x⁽ᵏ⁺¹⁾ − x* = (D⁻¹N)ᵏ⁺¹(x⁽⁰⁾ − x*): de la x⁽⁰⁾ la x⁽ᵏ⁺¹⁾ sunt k + 1 pași.',
            en: 'The fixed point satisfies x* = D⁻¹Nx* + D⁻¹b, and x⁽ᵏ⁺¹⁾ − x* = (D⁻¹N)ᵏ⁺¹(x⁽⁰⁾ − x*): there are k + 1 steps from x⁽⁰⁾ to x⁽ᵏ⁺¹⁾.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'III', titlu: 'Metode iterative pentru rezolvarea sistemelor liniare' },
        { doc: 'slide', curs: 'III', titlu: 'Metoda Jacobi' },
        { doc: 'slide', curs: 'III', titlu: 'Metoda Jacobi - exemplu', pentru: EXEMPLUL },
      ],
      cere: ['metode_iterative', 'valoare_proprie', 'jacobi'],
    },
    {
      id: 'gauss_seidel',
      grup: 'iterative',
      titlu: { ro: 'Metoda Gauss-Seidel', en: 'The Gauss-Seidel method' },
      text: {
        ro: 'M este triunghiul inferior al lui A, cu diagonală. Diferența față de Jacobi: x_i nou se folosește imediat la ecuațiile următoare, deci vectorul se actualizează pe loc. Cere a_ii ≠ 0. Converge dacă A este strict diagonal dominantă sau dacă este simetrică și pozitiv definită.',
        en: 'M is the lower triangle of A, with the diagonal. The difference from Jacobi: the new x_i is used at once in the following equations, so the vector is updated in place. It needs a_ii ≠ 0. It converges when A is strictly diagonally dominant or when it is symmetric and positive definite.',
      },
      formula: 'x_i^{(k+1)} = \\frac{b_i - \\sum_{j<i} a_{ij}\\, x_j^{(k+1)} - \\sum_{j>i} a_{ij}\\, x_j^{(k)}}{a_{ii}}',
      exemplu: {
        ro: 'Pentru A = [16 3; 7 −11], b = (11, 13) și x⁽⁰⁾ = (1, 1) ies x⁽¹⁾ = (0.5, −0.8636) și x⁽²⁾ = (0.8494, −0.6413); soluția este (0.8122, −0.6650). În forma matriceală, cu A = L − U, unde U este minus partea strict superioară a lui A, L⁻¹U = [0 −0.1875; 0 −0.1193] și L⁻¹b = (0.6875, −0.7443).',
        en: 'For A = [16 3; 7 −11], b = (11, 13) and x⁽⁰⁾ = (1, 1), the iterates are x⁽¹⁾ = (0.5, −0.8636) and x⁽²⁾ = (0.8494, −0.6413); the solution is (0.8122, −0.6650). In matrix form, with A = L − U, where U is minus the strictly upper part of A, L⁻¹U = [0 −0.1875; 0 −0.1193] and L⁻¹b = (0.6875, −0.7443).',
      },
      demonstratie: [
        {
          text: {
            ro: 'De demonstrat: dacă A este simetrică și pozitiv definită, metoda Gauss-Seidel converge la soluție din orice pornire. Mărimea unei erori e se măsoară cu numărul eᵀAe, care este pozitiv pentru orice e ≠ 0.',
            en: 'To prove: if A is symmetric and positive definite, the Gauss-Seidel method converges to the solution from any start. The size of an error e is measured by the number eᵀAe, which is positive for every e ≠ 0.',
          },
        },
        {
          text: {
            ro: 'Fie M triunghiul inferior al lui A, cu diagonală, și D diagonala lui A. O iterație rezolvă Mx⁽ᵏ⁺¹⁾ = (M − A)x⁽ᵏ⁾ + b, deci scade din eroarea e un vector y.',
            en: 'Let M be the lower triangle of A, with the diagonal, and D the diagonal of A. One iteration solves Mx⁽ᵏ⁺¹⁾ = (M − A)x⁽ᵏ⁾ + b, so it subtracts a vector y from the error e.',
          },
          formula: 'e^{(k+1)} = e - y, \\qquad M y = A e',
        },
        {
          text: {
            ro: 'Se dezvoltă mărimea erorii noi și se înlocuiește Ae cu My. Numărul yᵀMy este egal cu transpusul lui, yᵀMᵀy.',
            en: 'The size of the new error is expanded, and Ae is replaced by My. The number yᵀMy equals its transpose, yᵀMᵀy.',
          },
          formula: '(e - y)^T A (e - y) = e^T A e - 2 y^T M y + y^T A y = e^T A e - y^T (M + M^T - A)\\, y',
        },
        {
          text: {
            ro: 'M + Mᵀ are în afara diagonalei elementele lui A, iar pe diagonală de două ori elementele diagonale ale lui A. Scăzând A rămâne D.',
            en: 'M + Mᵀ has the entries of A off the diagonal and twice the diagonal entries of A on it. Subtracting A leaves D.',
          },
          formula: 'M + M^T - A = D \\;\\Longrightarrow\\; (e - y)^T A (e - y) = e^T A e - y^T D\\, y',
        },
        {
          text: {
            ro: 'Elementele lui D sunt pozitive, pentru că A este pozitiv definită, iar y este nenul când e este nenul. La fiecare iterație mărimea erorii scade deci strict.',
            en: 'The entries of D are positive, because A is positive definite, and y is nonzero when e is nonzero. At every iteration the size of the error therefore strictly decreases.',
          },
        },
        {
          text: {
            ro: 'Raportul dintre mărimea nouă și cea veche nu depinde de lungimea lui e, deci ajunge privit pe vectorii de normă 1. Acolo el are un maxim q, care este sub 1. După k iterații mărimea erorii este cel mult qᵏ ori cea de la început, deci tinde la 0.',
            en: 'The ratio between the new size and the old one does not depend on the length of e, so it is enough to look at the vectors of norm 1. There it has a maximum q, which is below 1. After k iterations the size of the error is at most qᵏ times the initial one, so it tends to 0.',
          },
          formula: 'e^{(k)T} A\\, e^{(k)} \\le q^k\\; e^{(0)T} A\\, e^{(0)}, \\qquad q < 1',
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'III', titlu: 'Metoda Gauss-Seidel' },
        { doc: 'slide', curs: 'III', titlu: 'Metoda Gauss-Seidel - exemplu', pentru: EXEMPLUL },
      ],
      cere: ['metode_iterative', 'jacobi', 'diagonal_dominanta', 'pozitiv_definita', 'triunghiulara'],
    },
    {
      id: 'kaczmarz',
      grup: 'iterative',
      titlu: { ro: 'Metoda Kaczmarz', en: 'The Kaczmarz method' },
      text: {
        ro: 'Fiecare ecuație a_iᵀx = b_i, unde a_iᵀ este linia i a lui A, descrie o dreaptă în plan când sunt două necunoscute și un plan în spațiu când sunt trei; soluția stă la intersecția lor. Un pas ia o ecuație și mută x pe dreapta (planul) ei, pe drumul cel mai scurt, adică perpendicular. Trecând pe rând prin ecuațiile unui sistem care are soluție, x se apropie de intersecție. Un pas folosește o singură linie a lui A și costă O(n) operații, deci metoda se poate aplica și unui sistem prea mare ca matricea lui să fie ținută întreagă în memorie. Liniile se pot lua ciclic sau aleator. Dacă sistemul are soluție și nicio linie nu este nulă, metoda cu liniile luate în ordine converge cel puțin liniar, în calcul exact, din orice pornire, la soluția cea mai apropiată de ea. Din x⁽⁰⁾ = 0, x rămâne o combinație liniară a liniilor lui A, deci limita este soluția de normă minimă.',
        en: 'Each equation a_iᵀx = b_i, where a_iᵀ is row i of A, describes a line in the plane when there are two unknowns and a plane in space when there are three; the solution lies at their intersection. One step takes an equation and moves x onto its line (plane) along the shortest path, that is perpendicularly. Going in turn through the equations of a system that has a solution, x approaches the intersection. One step uses a single row of A and costs O(n) operations, so the method can also be applied to a system too large for its whole matrix to be kept in memory. The rows can be taken cyclically or at random. If the system has a solution and no row is zero, the method with the rows taken in order converges at least linearly, in exact arithmetic, from any start, to the solution nearest to it. From x⁽⁰⁾ = 0, x stays a linear combination of the rows of A, so the limit is the solution of minimal norm.',
      },
      formula: 'x \\leftarrow x - \\frac{a_i^T x - b_i}{\\|a_i\\|^2}\\, a_i',
      exemplu: {
        ro: 'Pentru 2x₁ + x₂ = 5 și x pornit din (0, 0): a = (2, 1), aᵀx − b = −5, ‖a‖² = 5, deci x devine (0, 0) + 1·(2, 1) = (2, 1), care satisface ecuația: 2·2 + 1 = 5.',
        en: 'For 2x₁ + x₂ = 5 and x started at (0, 0): a = (2, 1), aᵀx − b = −5, ‖a‖² = 5, so x becomes (0, 0) + 1·(2, 1) = (2, 1), which satisfies the equation: 2·2 + 1 = 5.',
      },
      sursa: [
        { doc: 'slide', curs: 'III', titlu: 'Metoda Kaczmarz' },
        { doc: 'slide', curs: 'IV', titlu: 'Compressed sensing cont.' },
      ],
      cere: ['metode_iterative', 'produs_scalar', 'norma'],
    },
    {
      id: 'criteriu_oprire',
      grup: 'iterative',
      titlu: { ro: 'Criteriul de oprire', en: 'The stopping criterion' },
      text: {
        ro: 'O metodă iterativă nu știe singură când a ajuns destul de aproape de soluție, deci are nevoie de un test. Pentru Ax = b se cere ca norma reziduului ‖Ax − b‖ să fie mică (cu semnul schimbat, b − Ax, norma este aceeași); ea se raportează la ‖b‖, ca toleranța să nu depindă de mărimea datelor. Reziduul nu este eroarea: dacă x este soluția, x̂ aproximarea ei și r = b − Ax̂, atunci x − x̂ = A⁻¹r și ‖x − x̂‖/‖x‖ ≤ κ(A)‖r‖/‖b‖, deci cât de aproape este x̂ de soluție depinde și de condiționarea lui A. La metoda puterii și la metoda puterii inverse se măsoară cât s-a mai schimbat direcția vectorului: e = |1 − |zᵀy||, unde y și z sunt doi vectori consecutivi, de normă 1. Numărul |zᵀy| este cosinusul unghiului dintre direcțiile lor, deci e este 0 când direcția a rămas aceeași, oricare ar fi semnul. Toleranța se alege între 0 și 1; un prag sub precizia calculatorului (circa 10⁻¹⁶ pentru numerele din Python) nu poate fi atins în general, din cauza rotunjirilor. Un număr maxim de iterații oprește bucla când metoda nu converge. Panoul "Convergență" arată mărimea testată la fiecare iterație, față de toleranță.',
        en: 'An iterative method does not know by itself when it is close enough to the solution, so it needs a test. For Ax = b, the norm of the residual ‖Ax − b‖ is required to be small (with the opposite sign, b − Ax, the norm is the same); it is divided by ‖b‖, so that the tolerance does not depend on the size of the data. The residual is not the error: if x is the solution, x̂ its approximation and r = b − Ax̂, then x − x̂ = A⁻¹r and ‖x − x̂‖/‖x‖ ≤ κ(A)‖r‖/‖b‖, so how close x̂ is to the solution also depends on the conditioning of A. For the power method and the inverse power method one measures how much the direction of the vector still changed: e = |1 − |zᵀy||, where y and z are two consecutive vectors, of norm 1. The number |zᵀy| is the cosine of the angle between their directions, so e is 0 when the direction stayed the same, whatever the sign. The tolerance is chosen between 0 and 1; a threshold below the precision of the computer (about 10⁻¹⁶ for Python numbers) cannot be reached in general, because of rounding. A maximum number of iterations stops the loop when the method does not converge. The "Convergence" panel shows the tested quantity at every iteration, against the tolerance.',
      },
      formula: '\\frac{\\|A x^{(k)} - b\\|}{\\|b\\|} \\le \\mathit{tol}',
      sursa: [
        { doc: 'slide', curs: 'III', titlu: 'Metoda Jacobi - exemplu' },
        { doc: 'slide', curs: 'III', titlu: 'Metoda Gauss-Seidel - exemplu' },
        { doc: 'carte', loc: 'secțiunea 2.7', pentru: { ro: 'Eroarea și reziduul', en: 'The error and the residual' } },
        { doc: 'slide', curs: 'V', titlu: 'Metoda puterii', pentru: { ro: 'Oprirea metodei puterii', en: 'Stopping the power method' } },
        { doc: 'slide', curs: 'V', titlu: 'Metoda puterii inverse', pentru: { ro: 'Oprirea metodei puterii', en: 'Stopping the power method' } },
        { doc: 'laborator', nr: 5, loc: 'Algoritmul 5.8', pentru: { ro: 'Oprirea metodei puterii', en: 'Stopping the power method' } },
        { doc: 'carte', loc: 'secțiunea 4.3.1', pentru: { ro: 'Oprirea metodei puterii', en: 'Stopping the power method' } },
      ],
      cere: ['metode_iterative', 'norma', 'conditionare', 'precizia_masinii', 'produs_scalar'],
    },
    {
      id: 'convergenta_liniara',
      grup: 'iterative',
      titlu: { ro: 'Convergența liniară', en: 'Linear convergence' },
      text: {
        ro: 'O metodă iterativă converge liniar dacă, de la un pas la altul, eroarea se înmulțește cu un factor aproximativ constant q < 1: după k pași este de ordinul qᵏ. Fiecare pas aduce atunci același număr de cifre corecte, iar pe o scară logaritmică graficul erorii este o dreaptă care coboară. Factorul este ρ(B) la metodele Jacobi și Gauss-Seidel și |λ/λ_1| la metoda puterii, când vectorii proprii ai lui A formează o bază, cu λ_1 valoarea proprie dominantă și λ cea cu modulul cel mai mare dintre cele diferite de λ_1. Când valorii dominante îi lipsesc vectori proprii, metoda puterii nu converge în general liniar, ci mult mai încet. La metoda Kaczmarz, pentru un sistem cu soluția x* și când linia fiecărui pas se alege la întâmplare, cu probabilitatea proporțională cu ‖a_i‖², media lui ‖x⁽ᵏ⁾ − x*‖² este cel mult (1 − λ_min(AᵀA)/‖A‖_F²)ᵏ ‖x⁽⁰⁾ − x*‖²; factorul este sub 1 doar dacă λ_min(AᵀA) > 0, adică atunci când A are coloanele liniar independente. La parcurgerea ciclică un pas poate lăsa eroarea neschimbată. Dacă sistemul are soluție și nicio linie nu este nulă, trecerile prin toate liniile, luate în ordine, converg totuși cel puțin liniar, în calcul exact, oricare ar fi forma și rangul lui A și oricare ar fi pornirea, la soluția cea mai apropiată de pornire; marginea de dinainte, adevărată în medie, nu este una pentru această ordine. Pentru un sistem fără soluție șirul Kaczmarz nu converge, pentru că după fiecare pas x satisface ecuația folosită, iar ecuațiile nu pot fi satisfăcute toate deodată.',
        en: 'An iterative method converges linearly when, from one step to the next, the error is multiplied by an approximately constant factor q < 1: after k steps it is of the order of qᵏ. Every step then brings the same number of correct digits, and on a logarithmic scale the graph of the error is a descending straight line. The factor is ρ(B) for the Jacobi and Gauss-Seidel methods and |λ/λ_1| for the power method, when the eigenvectors of A form a basis, with λ_1 the dominant eigenvalue and λ the one of largest absolute value among those different from λ_1. When eigenvectors are missing for the dominant value, the convergence of the power method is in general not linear, but much slower. For the Kaczmarz method, on a system with the solution x* and when the row of each step is chosen at random, with probability proportional to ‖a_i‖², the mean of ‖x⁽ᵏ⁾ − x*‖² is at most (1 − λ_min(AᵀA)/‖A‖_F²)ᵏ ‖x⁽⁰⁾ − x*‖²; the factor is below 1 only if λ_min(AᵀA) > 0, that is when A has linearly independent columns. With cyclic sweeps a step can leave the error unchanged. If the system has a solution and no row is zero, the sweeps through all the rows, taken in order, still converge at least linearly, in exact arithmetic, whatever the shape and the rank of A and whatever the start, to the solution nearest to the start; the bound above, true on average, is not one for this order. For a system with no solution the Kaczmarz sequence does not converge, because after every step x satisfies the equation just used, and the equations cannot all be satisfied at once.',
      },
      formula: '\\|e^{(k+1)}\\| \\approx q\\, \\|e^{(k)}\\|, \\quad 0 < q < 1, \\qquad \\|e^{(k)}\\| \\approx q^k\\, \\|e^{(0)}\\|',
      exemplu: {
        ro: 'Cu q = 0.1 fiecare pas aduce o cifră zecimală. Cu q = 0.598 (Jacobi pe A = [2 1; 5 7]) sunt necesari aproximativ 4.5 pași pentru o cifră, pentru că 0.598^4.5 ≈ 0.1.',
        en: 'With q = 0.1 every step brings one decimal digit. With q = 0.598 (Jacobi on A = [2 1; 5 7]) about 4.5 steps are needed for one digit, because 0.598^4.5 ≈ 0.1.',
      },
      demonstratie: [
        {
          text: {
            ro: 'De demonstrat: pentru metoda Kaczmarz, întâi marginea în medie, la linii alese la întâmplare, apoi convergența la linii luate în ordine. Pentru margine, sistemul are soluția x*, iar la fiecare pas linia i se alege cu probabilitatea ‖a_i‖²/‖A‖_F²; suma acestor probabilități este 1, pentru că ‖A‖_F² este suma pătratelor normelor liniilor.',
            en: 'To prove: for the Kaczmarz method, first the bound on average, for rows chosen at random, then the convergence for rows taken in order. For the bound, the system has the solution x*, and at every step row i is chosen with probability ‖a_i‖²/‖A‖_F²; these probabilities add up to 1, because ‖A‖_F² is the sum of the squares of the norms of the rows.',
          },
        },
        {
          text: {
            ro: 'Pentru că a_iᵀx* = b_i, un pas scade din eroarea e = x − x* proiecția ei pe direcția lui a_i. După teorema lui Pitagora, pătratul lungimii ei scade cu pătratul lungimii proiecției.',
            en: 'Because a_iᵀx* = b_i, a step subtracts from the error e = x − x* its projection onto the direction of a_i. By the Pythagorean theorem, its squared length decreases by the squared length of the projection.',
          },
          formula: '\\Bigl\\| e - \\frac{a_i^T e}{\\|a_i\\|^2}\\, a_i \\Bigr\\|^2 = \\|e\\|^2 - \\frac{(a_i^T e)^2}{\\|a_i\\|^2}',
        },
        {
          text: {
            ro: 'Media după alegerea lui i: probabilitatea simplifică numitorul ‖a_i‖², iar suma pătratelor (a_iᵀe)² este ‖Ae‖².',
            en: 'The mean over the choice of i: the probability cancels the denominator ‖a_i‖², and the sum of the squares (a_iᵀe)² is ‖Ae‖².',
          },
          formula: '\\sum_{i=1}^{m} \\frac{\\|a_i\\|^2}{\\|A\\|_F^2} \\Bigl( \\|e\\|^2 - \\frac{(a_i^T e)^2}{\\|a_i\\|^2} \\Bigr) = \\|e\\|^2 - \\frac{\\|A e\\|^2}{\\|A\\|_F^2}',
        },
        {
          text: {
            ro: 'Cel mai mic raport posibil între ‖Ae‖² = eᵀAᵀAe și ‖e‖² este cea mai mică valoare proprie a lui AᵀA. Un pas înmulțește deci media pătratului erorii cu cel mult factorul din margine.',
            en: 'The smallest possible ratio between ‖Ae‖² = eᵀAᵀAe and ‖e‖² is the smallest eigenvalue of AᵀA. One step therefore multiplies the mean of the squared error by at most the factor in the bound.',
          },
          formula: '\\|A e\\|^2 \\ge \\lambda_{\\min}(A^T A)\\, \\|e\\|^2 \\;\\Longrightarrow\\; \\|e\\|^2 - \\frac{\\|A e\\|^2}{\\|A\\|_F^2} \\le \\Bigl( 1 - \\frac{\\lambda_{\\min}(A^T A)}{\\|A\\|_F^2} \\Bigr) \\|e\\|^2',
        },
        {
          text: {
            ro: 'Alegerile sunt independente, deci după k pași factorul apare la puterea k.',
            en: 'The choices are independent, so after k steps the factor appears to the power k.',
          },
        },
        {
          text: {
            ro: 'Acum liniile luate în ordine, pentru un sistem care are soluție și nu are linii nule. Pentru orice soluție x*, eroarea x − x* se scrie p + s, cu p în Ker A și s o combinație liniară a liniilor. Un pas scade din ea un multiplu al lui a_i, care este perpendicular pe p, deci p nu se schimbă niciodată.',
            en: 'Now the rows taken in order, for a system that has a solution and no zero rows. For any solution x*, the error x − x* is written p + s, with p in Ker A and s a linear combination of the rows. A step subtracts from it a multiple of a_i, which is perpendicular to p, so p never changes.',
          },
          formula: 'x - x^* = p + s, \\quad A p = 0, \\qquad s \\leftarrow s - \\frac{a_i^T s}{\\|a_i\\|^2}\\, a_i',
        },
        {
          text: {
            ro: 'Pătratul lui ‖s‖ scade cu (a_iᵀs)²/‖a_i‖². Dacă a_iᵀs = 0, pasul nu schimbă nici norma, nici pe s.',
            en: 'The square of ‖s‖ decreases by (a_iᵀs)²/‖a_i‖². If a_iᵀs = 0, the step changes neither the norm nor s itself.',
          },
        },
        {
          text: {
            ro: 'Dacă o trecere întreagă lasă norma neschimbată, același s trece deci prin toți pașii și a_iᵀs = 0 pentru orice i. Atunci As = 0, iar s, combinație a liniilor, este perpendicular pe el însuși: s = 0. Pentru s ≠ 0, o trecere micșorează strict norma.',
            en: 'If a whole sweep leaves the norm unchanged, the same s therefore goes through all the steps and a_iᵀs = 0 for every i. Then As = 0, and s, a combination of the rows, is perpendicular to itself: s = 0. For s ≠ 0, a sweep strictly decreases the norm.',
          },
        },
        {
          text: {
            ro: 'O trecere este liniară în s și lasă s o combinație a liniilor. Raportul dintre norma lui s de după o trecere și cea dinainte nu depinde deci de lungimea lui s și ajunge privit pe combinațiile liniilor cu norma 1. Acolo are un maxim q, pentru că este o funcție continuă pe o mulțime închisă și mărginită, iar q este sub 1. Cu s⁽ᵏ⁾ se notează s de după k treceri.',
            en: 'A sweep is linear in s and leaves s a combination of the rows. The ratio between the norm of s after a sweep and the one before it therefore does not depend on the length of s, and it is enough to look at the combinations of the rows with norm 1. There it has a maximum q, because it is a continuous function on a closed and bounded set, and q is below 1. Here s⁽ᵏ⁾ denotes s after k sweeps.',
          },
          formula: '\\|s^{(k)}\\| \\le q^k\\, \\|s^{(0)}\\|, \\quad q < 1',
        },
        {
          text: {
            ro: 'Deci s tinde la 0, iar x la x* + p, care este soluție, pentru că Ap = 0. Diferența dintre x⁽⁰⁾ și această limită este o combinație a liniilor, perpendiculară pe Ker A, deci limita este soluția cea mai apropiată de x⁽⁰⁾; din x⁽⁰⁾ = 0, cea de normă minimă.',
            en: 'So s tends to 0, and x to x* + p, which is a solution because Ap = 0. The difference between x⁽⁰⁾ and this limit is a combination of the rows, perpendicular to Ker A, so the limit is the solution nearest to x⁽⁰⁾; from x⁽⁰⁾ = 0, the one of minimal norm.',
          },
        },
      ],
      greseli: [
        {
          loc: { doc: 'slide', curs: 'III', titlu: 'Metoda Kaczmarz' },
          scrie: {
            ro: '"metoda converge intotdeauna liniar: ‖xᵏ − x*‖² ≤ (1 − λ_min(AᵀA)/‖A‖_F²)ᵏ‖x⁰ − x*‖²" și "nu cere conditii asupra matricii A", cu linia aleasă "ciclic, aleator".',
            en: '"metoda converge intotdeauna liniar: ‖xᵏ − x*‖² ≤ (1 − λ_min(AᵀA)/‖A‖_F²)ᵏ‖x⁰ − x*‖²" (the method always converges linearly: ‖xᵏ − x*‖² ≤ (1 − λ_min(AᵀA)/‖A‖_F²)ᵏ‖x⁰ − x*‖²) and "nu cere conditii asupra matricii A" (it asks for no conditions on the matrix A), with the row chosen "ciclic, aleator" (cyclically, at random).',
          },
          corect: {
            ro: 'Marginea (1 − λ_min(AᵀA)/‖A‖_F²)ᵏ‖x⁽⁰⁾ − x*‖² este adevărată în medie, când linia se alege la întâmplare, cu probabilitatea proporțională cu ‖a_i‖², iar sistemul are soluție. Factorul ei este sub 1 doar dacă A are coloanele liniar independente. Pentru un sistem fără soluție șirul nu converge. Când liniile se iau pe rând, o linie nulă oprește metoda, pentru că pasul ei împarte la 0.',
            en: 'The bound (1 − λ_min(AᵀA)/‖A‖_F²)ᵏ‖x⁽⁰⁾ − x*‖² is true on average, when the row is chosen at random, with probability proportional to ‖a_i‖², and the system has a solution. Its factor is below 1 only if A has linearly independent columns. For a system with no solution the sequence does not converge. When the rows are taken in turn, a zero row stops the method, because its step divides by 0.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'III', titlu: 'Metode iterative pentru rezolvarea sistemelor liniare' },
        { doc: 'slide', curs: 'III', titlu: 'Metoda Jacobi' },
        { doc: 'slide', curs: 'III', titlu: 'Metoda Kaczmarz' },
        { doc: 'slide', curs: 'V', titlu: 'Metoda puterii', pentru: { ro: 'Factorul metodei puterii', en: 'The factor of the power method' } },
      ],
      cere: ['eroare_iteratie', 'criteriu_oprire', 'kaczmarz', 'metoda_puterii', 'independenta_liniara', 'jacobi', 'gauss_seidel', 'imagine_nucleu', 'solutie_normala'],
    },
    {
      id: 'convergenta_patratica',
      grup: 'iterative',
      titlu: { ro: 'Convergența pătratică și cubică', en: 'Quadratic and cubic convergence' },
      text: {
        ro: 'O metodă iterativă care converge are convergență pătratică dacă, de la un pas încolo, eroarea este cel mult o constantă înmulțită cu pătratul erorii pasului precedent: ‖e⁽ᵏ⁺¹⁾‖ ≤ τ ‖e⁽ᵏ⁾‖². Când eroarea a devenit mică, numărul de cifre corecte se dublează aproximativ la fiecare pas; la convergența liniară el crește cu aproximativ aceeași cantitate la fiecare pas. Cu τ = 1 și eroarea inițială cel mult ε < 1, după k pași eroarea este cel mult ε la puterea 2ᵏ. Convergența cubică are cubul în locul pătratului, iar numărul de cifre corecte se triplează. Metoda puterii inverse cu deplasare Rayleigh converge pătratic la vectorul propriu al unei valori proprii simple, adică una care nu se repetă. În algoritmul QR cu deplasarea h_nn, ultimul element de sub diagonală, h_(n,n−1), tinde la 0 tot pătratic, când h_nn se apropie de o asemenea valoare. La matricele simetrice convergența amândurora devine cubică. Proprietatea este locală: se vede abia când aproximarea este deja bună.',
        en: 'An iterative method that converges has quadratic convergence when, from some step on, the error is at most a constant times the square of the error of the previous step: ‖e⁽ᵏ⁺¹⁾‖ ≤ τ ‖e⁽ᵏ⁾‖². Once the error has become small, the number of correct digits roughly doubles at every step; with linear convergence it grows by roughly the same amount at every step. With τ = 1 and the initial error at most ε < 1, after k steps the error is at most ε to the power 2ᵏ. Cubic convergence has the cube in place of the square, and the number of correct digits triples. The inverse power method with Rayleigh shift converges quadratically to the eigenvector of a simple eigenvalue, that is one that does not repeat. In the QR algorithm with the shift h_nn, the last entry below the diagonal, h_(n,n−1), also tends to 0 quadratically, when h_nn approaches such a value. For symmetric matrices the convergence of both becomes cubic. The property is local: it shows only when the approximation is already good.',
      },
      formula: '\\|e^{(k+1)}\\| \\le \\tau\\, \\|e^{(k)}\\|^2, \\qquad \\|e^{(0)}\\| \\le \\varepsilon, \\;\\; \\tau = 1 \\;\\Longrightarrow\\; \\|e^{(k)}\\| \\le \\varepsilon^{2^k}',
      exemplu: {
        ro: 'Un pas al algoritmului QR cu deplasarea μ factorizează H − μI = QR și înlocuiește H cu RQ + μI. Pentru H = [α γ; ε β] și μ = β, elementul ε este înlocuit cu unul de modul ε²|γ| / ((α − β)² + ε²), adică, pentru α ≠ β și ε mic, de ordinul pătratului lui ε. Pentru [2 1; 0.1 1] rezultă 0.0099. Dacă matricea este simetrică, γ = ε și elementul nou este de ordinul cubului: pentru [2 0.1; 0.1 1] rezultă 0.00099.',
        en: 'A step of the QR algorithm with the shift μ factorizes H − μI = QR and replaces H by RQ + μI. For H = [α γ; ε β] and μ = β, the entry ε is replaced by one of absolute value ε²|γ| / ((α − β)² + ε²), that is, for α ≠ β and a small ε, of the order of the square of ε. For [2 1; 0.1 1] the result is 0.0099. If the matrix is symmetric, γ = ε and the new entry is of the order of the cube: for [2 0.1; 0.1 1] the result is 0.00099.',
      },
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Metoda puterii inverse' },
        { doc: 'slide', curs: 'V', titlu: 'Algoritm QR cu deplasare explicita' },
        { doc: 'slide', curs: 'V', titlu: 'Algoritmul QR cu deplasare explicita' },
        { doc: 'seminar', nr: 4, loc: 'Problema 4.20', pentru: EXEMPLUL },
      ],
      cere: ['convergenta_liniara', 'qr'],
    },
    {
      id: 'prag_moale',
      grup: 'iterative',
      titlu: { ro: 'Pragul moale (soft thresholding)', en: 'Soft thresholding' },
      text: {
        ro: 'Pragul moale cu parametrul λ > 0 apropie fiecare componentă a unui vector de 0 cu λ, iar pe cele cu modulul sub λ le face exact 0: T_λ(t) = sgn(t) · max(|t| − λ, 0). Metoda Sparse Kaczmarz îl aplică după fiecare pas Kaczmarz, ca să obțină o soluție rară a unui sistem subdeterminat. Pasul Kaczmarz trebuie adunat într-un al doilea vector, z, iar pragul se aplică lui z: x = T_λ(z). Dacă ambele operații s-ar face pe același x, șirul nu ar putea ajunge la o soluție nenulă a sistemului, pentru că pragul ar scurta-o la fiecare pas. Cu două variabile, iterația converge la soluția problemei min ½‖x‖₂² + λ‖x‖₁ cu Ax = b: cu cât λ este mai aproape de 0, cu atât rezultatul este mai aproape de soluția de normă 2 minimă, iar pentru λ destul de mare este o soluție de normă 1 minimă.',
        en: 'Soft thresholding with the parameter λ > 0 moves every component of a vector toward 0 by λ, and makes those with absolute value below λ exactly 0: T_λ(t) = sgn(t) · max(|t| − λ, 0). The Sparse Kaczmarz method applies it after every Kaczmarz step, to get a sparse solution of an underdetermined system. The Kaczmarz step must be accumulated in a second vector, z, and the threshold is applied to z: x = T_λ(z). If both operations acted on the same x, the sequence could not reach a nonzero solution of the system, because the threshold would shorten it at every step. With two variables, the iteration converges to the solution of the problem min ½‖x‖₂² + λ‖x‖₁ with Ax = b: the closer λ is to 0, the closer the result is to the minimal 2-norm solution, and for λ large enough it is a minimal 1-norm solution.',
      },
      formula: 'T_\\lambda(t) = \\mathrm{sgn}(t)\\, \\max(|t| - \\lambda,\\, 0), \\qquad z \\leftarrow z - \\frac{a_i^T x - b_i}{\\|a_i\\|^2}\\, a_i, \\quad x \\leftarrow T_\\lambda(z)',
      exemplu: {
        ro: 'Pentru λ = 0.5: T_λ(2) = 1.5, T_λ(−0.8) = −0.3 și T_λ(0.3) = 0.',
        en: 'For λ = 0.5: T_λ(2) = 1.5, T_λ(−0.8) = −0.3 and T_λ(0.3) = 0.',
      },
      sursa: [
        { doc: 'slide', curs: 'IV', titlu: 'Compressed sensing cont.' },
      ],
      cere: ['kaczmarz', 'solutie_rara', 'norma_p'],
    },
  ],
}

export default grup

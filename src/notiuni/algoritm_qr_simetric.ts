import { EXEMPLUL } from './_sursa'
import type { GrupNotiuni } from './_tipuri'

const grup: GrupNotiuni = {
  id: 'algoritm_qr_simetric',
  ordine: 75,
  titlu: { ro: 'Algoritmul QR simetric', en: 'The symmetric QR algorithm' },
  notiuni: [
    {
      id: 'tridiagonala_simetrica',
      grup: 'algoritm_qr_simetric',
      titlu: { ro: 'Matrice tridiagonală simetrică: vectorii f și g', en: 'Symmetric tridiagonal matrix: the vectors f and g' },
      text: {
        ro: 'O matrice este tridiagonală dacă t_ij = 0 pentru |i − j| > 1: are elemente nenule doar pe diagonală și pe cele două diagonale vecine. Dacă o matrice simetrică este adusă la forma superior Hessenberg printr-o transformare ortogonală de asemănare, rezultatul este tot simetric, deci și inferior Hessenberg: este tridiagonal. De aici teorema: pentru orice matrice simetrică A există Q ortogonală astfel încât T = QᵀAQ este tridiagonală. O matrice tridiagonală simetrică se memorează prin doi vectori: f, cu cele n elemente de pe diagonală, și g, cu cele n − 1 elemente de sub diagonală, egale cu cele de deasupra ei. Pașii QR păstrează forma tridiagonală și simetria, deci faza iterativă a algoritmului QR simetric lucrează numai cu f și g.',
        en: 'A matrix is tridiagonal when t_ij = 0 for |i − j| > 1: it has nonzero entries only on the diagonal and on the two neighbouring diagonals. If a symmetric matrix is brought to upper Hessenberg form by an orthogonal similarity transformation, the result is still symmetric, hence also lower Hessenberg: it is tridiagonal. Hence the theorem: for every symmetric matrix A there is an orthogonal Q such that T = QᵀAQ is tridiagonal. A symmetric tridiagonal matrix is stored as two vectors: f, with the n entries of the diagonal, and g, with the n − 1 entries below the diagonal, equal to those above it. The QR steps keep the tridiagonal form and the symmetry, so the iterative phase of the symmetric QR algorithm works with f and g only.',
      },
      formula: 'T = \\begin{bmatrix} f_1 & g_1 & & \\\\ g_1 & f_2 & \\ddots & \\\\ & \\ddots & \\ddots & g_{n-1} \\\\ & & g_{n-1} & f_n \\end{bmatrix}, \\qquad t_{ij} = 0 \\;\\; (|i - j| > 1)',
      exemplu: {
        ro: 'Matricea T = [1 1 0; 1 2 1; 0 1 1] este dată de f = (1, 2, 1) și g = (1, 1): 5 numere în loc de 9. Valorile ei proprii sunt 0, 1 și 3.',
        en: 'The matrix T = [1 1 0; 1 2 1; 0 1 1] is given by f = (1, 2, 1) and g = (1, 1): 5 numbers instead of 9. Its eigenvalues are 0, 1 and 3.',
      },
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Algoritm QR simetric' },
        { doc: 'slide', curs: 'V', titlu: 'Reducerea la forma tridiagonala' },
        { doc: 'slide', curs: 'V', titlu: 'Faza iterativa' },
        { doc: 'slide', curs: 'II', titlu: 'Matrice in R^(m×n)' },
        { doc: 'seminar', nr: 4, loc: 'Problema 4.7' },
        { doc: 'slide', curs: 'V', titlu: 'Exemplu', pentru: EXEMPLUL },
      ],
      cere: ['simetrica', 'hessenberg', 'banda', 'tridiagonala', 'memorie', 'asemanare'],
    },
    {
      id: 'reducere_tridiagonala',
      grup: 'algoritm_qr_simetric',
      titlu: { ro: 'Reducerea la forma tridiagonală (TQ)', en: 'Reduction to tridiagonal form (TQ)' },
      text: {
        ro: 'Schema TQ este schema reducerii la forma Hessenberg, aplicată unei matrice simetrice: la pasul k, reflectorul U_(k+1) anulează elementele coloanei k de sub subdiagonală, iar înmulțirea la dreapta cu același reflector anulează, prin simetrie, și elementele liniei k. Rămâne de calculat blocul din colțul dreapta jos: T_33 = A(k + 1 : n, k + 1 : n) devine Ū T_33 Ū, unde Ū = I − ūūᵀ/β este partea de ordin n − k a reflectorului. Simetria permite două economii: se calculează doar triunghiul inferior, iar produsul din ambele părți se face printr-o singură actualizare de rang 2. Cu v = T_33ū/β și w = v − (ūᵀv / 2β) ū, blocul nou este T_33 − ūwᵀ − wūᵀ. Costul scade astfel la mai puțin de jumătate față de cazul nesimetric. La sfârșit, diagonala și subdiagonala se copiază în vectorii f și g.',
        en: 'Scheme TQ is the scheme of the reduction to Hessenberg form, applied to a symmetric matrix: at step k, the reflector U_(k+1) annihilates the entries of column k below the subdiagonal, and the multiplication on the right by the same reflector annihilates, by symmetry, the entries of row k too. What remains is the block in the lower right corner: T_33 = A(k + 1 : n, k + 1 : n) becomes Ū T_33 Ū, where Ū = I − ūūᵀ/β is the part of order n − k of the reflector. The symmetry allows two savings: only the lower triangle is computed, and the product on both sides is done by a single rank-2 update. With v = T_33ū/β and w = v − (ūᵀv / 2β) ū, the new block is T_33 − ūwᵀ − wūᵀ. The cost thus drops to less than half of the nonsymmetric case. At the end, the diagonal and the subdiagonal are copied into the vectors f and g.',
      },
      formula: 'v = \\frac{T_{33}\\, \\bar{u}}{\\beta}, \\qquad w = v - \\frac{\\bar{u}^T v}{2\\beta}\\, \\bar{u}, \\qquad \\bar{U}\\, T_{33}\\, \\bar{U} = T_{33} - \\bar{u} w^T - w \\bar{u}^T',
      exemplu: {
        ro: 'Pentru A = [1 3 4; 3 2 1; 4 1 3]: reflectorul care duce (3, 4) în (−5, 0) are, în forma nescalată, ū = (8, 4) și β = 40. Cu T_33 = [2 1; 1 3]: v = (0.5, 0.5), ūᵀv/(2β) = 0.075, w = (−0.1, 0.2) și T_33 − ūwᵀ − wūᵀ = [3.6 −0.2; −0.2 1.4]. Rezultă T = [1 −5 0; −5 3.6 −0.2; 0 −0.2 1.4], adică f = (1, 3.6, 1.4) și g = (−5, −0.2).',
        en: 'For A = [1 3 4; 3 2 1; 4 1 3]: the reflector that takes (3, 4) to (−5, 0) has, in the unscaled form, ū = (8, 4) and β = 40. With T_33 = [2 1; 1 3]: v = (0.5, 0.5), ūᵀv/(2β) = 0.075, w = (−0.1, 0.2) and T_33 − ūwᵀ − wūᵀ = [3.6 −0.2; −0.2 1.4]. The result is T = [1 −5 0; −5 3.6 −0.2; 0 −0.2 1.4], that is f = (1, 3.6, 1.4) and g = (−5, −0.2).',
      },
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Reducerea la forma tridiagonala' },
        { doc: 'slide', curs: 'V', titlu: 'Algoritmul TQ' },
        { doc: 'carte', loc: 'Algoritmul 4.24' },
      ],
      cere: ['tridiagonala_simetrica', 'reducere_hessenberg', 'reflector', 'produs_exterior'],
    },
    {
      id: 'qr_simetric',
      grup: 'algoritm_qr_simetric',
      titlu: { ro: 'Algoritmul QR simetric', en: 'The symmetric QR algorithm' },
      text: {
        ro: 'Pentru o matrice simetrică, cele două faze ale algoritmului QR devin mai simple. Faza directă aduce matricea la forma tridiagonală. În faza iterativă, pașii QR păstrează forma tridiagonală și simetria, deci un pas costă O(n) operații în loc de O(n²); valorile proprii fiind reale, deplasările sunt reale și nu mai este nevoie de pasul dublu, care evita deplasările complexe. Un element g_k se anulează când |g_k| ≤ tol (|f_k| + |f_(k+1)|), iar pasul se aplică blocului tridiagonal ireductibil rămas. Algoritmul se încheie când toate elementele lui g sunt 0: vectorul f conține atunci valorile proprii calculate, iar coloanele matricei Q acumulate sunt vectorii proprii calculați, ortogonali. Este un instrument de bază pentru calculul întregului spectru al unei matrice simetrice. Spre deosebire de cazul nesimetric, eroarea fiecărei valori proprii calculate este mică în valoare absolută: cel mult de ordinul tol ‖A‖_2, dacă tol nu este sub precizia mașinii.',
        en: 'For a symmetric matrix, the two phases of the QR algorithm become simpler. The direct phase brings the matrix to tridiagonal form. In the iterative phase, the QR steps keep the tridiagonal form and the symmetry, so a step costs O(n) operations instead of O(n²); the eigenvalues being real, the shifts are real and the double step, which avoided complex shifts, is no longer needed. An entry g_k is set to zero when |g_k| ≤ tol (|f_k| + |f_(k+1)|), and the step is applied to the irreducible tridiagonal block that remains. The algorithm ends when all the entries of g are 0: the vector f then holds the computed eigenvalues, and the columns of the accumulated matrix Q are the computed eigenvectors, orthogonal. It is a basic tool for computing the whole spectrum of a symmetric matrix. Unlike the nonsymmetric case, the error of every computed eigenvalue is small in absolute value: at most of the order of tol ‖A‖_2, if tol is not below the machine precision.',
      },
      formula: 'T = Q^T A Q, \\qquad T - \\mu I_n = QR, \\quad T \\leftarrow RQ + \\mu I_n, \\qquad |\\lambda_i - f_i| \\lesssim \\mathit{tol}\\, \\|A\\|_2',
      exemplu: {
        ro: 'Pentru T = [1 1 0; 1 2 1; 0 1 1], cu f = (1, 2, 1) și g = (1, 1), și cu deplasarea Wilkinson, adică valoarea proprie a blocului 2 × 2 din colțul dreapta jos cea mai apropiată de f_3: după un pas f = (2.618034, 1, 0.381966), iar g = (0.850651, 0.525731) în modul; după trei pași g_2 a scăzut la 0.0000063, iar f_3 la 4 · 10⁻¹¹. Vectorul f tinde la (3, 1, 0), valorile proprii.',
        en: 'For T = [1 1 0; 1 2 1; 0 1 1], with f = (1, 2, 1) and g = (1, 1), and with the Wilkinson shift, that is the eigenvalue of the 2 × 2 block in the lower right corner closest to f_3: after one step f = (2.618034, 1, 0.381966), and g = (0.850651, 0.525731) in absolute value; after three steps g_2 has dropped to 0.0000063, and f_3 to 4 · 10⁻¹¹. The vector f tends to (3, 1, 0), the eigenvalues.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Algoritmul QR simetric pentru matrici reale simetrice' },
          scrie: {
            ro: '"|λ_i − f_i| ≈ tol‖A‖_2". La fel scrie cartea cursului.',
            en: '"|λ_i − f_i| ≈ tol‖A‖_2". The course book writes the same.',
          },
          corect: {
            ro: 'Este cel mult de ordinul tol ‖A‖_2. Pe matrice simetrice aleatoare de ordin 30, cea mai mare eroare a fost în jur de tol ‖A‖_2 pentru tol = 10⁻² și sub 10⁻³ tol ‖A‖_2 pentru tol = 10⁻⁶.',
            en: 'It is at most of the order of tol ‖A‖_2. On random symmetric matrices of order 30, the largest error was around tol ‖A‖_2 for tol = 10⁻² and below 10⁻³ tol ‖A‖_2 for tol = 10⁻⁶.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Algoritm QR simetric' },
        { doc: 'slide', curs: 'V', titlu: 'Faza iterativa' },
        { doc: 'slide', curs: 'V', titlu: 'Algoritmul QR cu deplasare explicita' },
        { doc: 'slide', curs: 'V', titlu: 'Algoritmul QR simetric pentru matrici reale simetrice' },
        { doc: 'seminar', nr: 4, loc: 'Problema 4.7' },
        { doc: 'carte', loc: 'Algoritmul 4.27' },
        { doc: 'carte', loc: 'relația (4.367)', pentru: { ro: 'Eroarea', en: 'The error' } },
        { doc: 'slide', curs: 'V', titlu: 'Exemplu', pentru: EXEMPLUL },
        { doc: 'slide', curs: 'V', titlu: 'Date numerice privind evolutia elementelor vectorului g', pentru: EXEMPLUL },
        { doc: 'slide', curs: 'V', titlu: 'Date numerice privind evolutia elementelor vectorului f', pentru: EXEMPLUL },
      ],
      cere: ['reducere_tridiagonala', 'sir_qr', 'element_neglijabil', 'ireductibila', 'teorema_spectrala', 'perturbatii_simetrice', 'complexitate'],
    },
    {
      id: 'deplasare_wilkinson',
      grup: 'algoritm_qr_simetric',
      titlu: { ro: 'Deplasarea Wilkinson', en: 'The Wilkinson shift' },
      text: {
        ro: 'La algoritmul QR simetric deplasarea se poate lua μ = f_n, ultimul element diagonal, ca în cazul nesimetric. O alegere și mai bună este deplasarea Wilkinson: valoarea proprie a blocului 2 × 2 din colțul dreapta jos, [f_(n−1) g_(n−1); g_(n−1) f_n], care este cea mai apropiată de f_n. Blocul fiind simetric, ea este întotdeauna reală. Se calculează cu α = (f_(n−1) − f_n)/2 și β = g_(n−1)² prin μ = f_n − β / (α + sgn(α)√(α² + β)). La numitor se adună două numere cu același semn, deci acolo nu se pierd cifre prin anulare. Aici sgn(0) = 1: dacă f_(n−1) = f_n, cele două valori proprii ale blocului sunt la fel de apropiate de f_n, iar formula o dă pe f_n − |g_(n−1)|. Cu μ = f_n, convergența șirului QR simetric este cubică, dar nu are loc pentru orice matrice: [0 1; 1 0] rămâne aceeași, până la semne. Cu deplasarea Wilkinson convergența este de regulă tot cubică, iar matricea [0 1; 1 0] devine diagonală dintr-un singur pas; există însă matrice pentru care convergența este numai pătratică.',
        en: 'For the symmetric QR algorithm the shift can be taken as μ = f_n, the last diagonal entry, as in the nonsymmetric case. An even better choice is the Wilkinson shift: the eigenvalue of the 2 × 2 block in the lower right corner, [f_(n−1) g_(n−1); g_(n−1) f_n], that is closest to f_n. The block being symmetric, it is always real. It is computed with α = (f_(n−1) − f_n)/2 and β = g_(n−1)² through μ = f_n − β / (α + sgn(α)√(α² + β)). The denominator adds two numbers of the same sign, so no digits are lost there by cancellation. Here sgn(0) = 1: if f_(n−1) = f_n, the two eigenvalues of the block are equally close to f_n, and the formula gives f_n − |g_(n−1)|. With μ = f_n, the convergence of the symmetric QR sequence is cubic, but it does not take place for every matrix: [0 1; 1 0] stays the same, up to signs. With the Wilkinson shift the convergence is as a rule cubic as well, and the matrix [0 1; 1 0] becomes diagonal in a single step; there are, however, matrices for which the convergence is only quadratic.',
      },
      formula: '\\mu = f_n - \\frac{\\beta}{\\alpha + \\mathrm{sgn}(\\alpha) \\sqrt{\\alpha^2 + \\beta}}, \\qquad \\alpha = \\frac{f_{n-1} - f_n}{2}, \\quad \\beta = g_{n-1}^2',
      exemplu: {
        ro: 'Pentru f = (1, 2, 1) și g = (1, 1): α = 0.5, β = 1 și μ = 1 − 1/(0.5 + √1.25) = 0.381966. Blocul [2 1; 1 1] are valorile proprii 2.618034 și 0.381966, iar a doua este cea mai apropiată de f_3 = 1.',
        en: 'For f = (1, 2, 1) and g = (1, 1): α = 0.5, β = 1 and μ = 1 − 1/(0.5 + √1.25) = 0.381966. The block [2 1; 1 1] has the eigenvalues 2.618034 and 0.381966, and the second is the closest to f_3 = 1.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Algoritmul QR cu deplasare explicita' },
          scrie: {
            ro: 'Deplasarea Wilkinson "se calculeaza economic cu relatiile α = (f_(n−1) − f_n)/2, β = g_(n−1)², μ = f_n − β/(sgn(α)√(α² + β))".',
            en: 'The Wilkinson shift "se calculeaza economic cu relatiile α = (f_(n−1) − f_n)/2, β = g_(n−1)², μ = f_n − β/(sgn(α)√(α² + β))" (is computed economically with these relations).',
          },
          corect: {
            ro: 'μ = f_n − β/(α + sgn(α)√(α² + β)). Pentru f = (1, 2, 1) și g = (1, 1) forma tipărită dă 0.105573, care nu este valoare proprie a blocului [2 1; 1 1]; corect este 0.381966.',
            en: 'μ = f_n − β/(α + sgn(α)√(α² + β)). For f = (1, 2, 1) and g = (1, 1) the printed form gives 0.105573, which is not an eigenvalue of the block [2 1; 1 1]; the correct value is 0.381966.',
          },
        },
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Algoritmul QR cu deplasare explicita' },
          scrie: {
            ro: 'Pentru deplasările μ = f_n și Wilkinson, în partea finală a șirului "se obtine o convergenta cubica a sirului QR simetric catre o structura diagonala". La fel scrie cartea cursului.',
            en: 'For the shifts μ = f_n and Wilkinson, in the final part of the sequence "se obtine o convergenta cubica a sirului QR simetric catre o structura diagonala" (the symmetric QR sequence converges cubically to a diagonal structure). The course book writes the same.',
          },
          corect: {
            ro: 'Cu μ = f_n convergența este cubică atunci când are loc; pentru [0 1; 1 0] șirul nu converge. Cu deplasarea Wilkinson este de regulă cubică, dar există matrice pentru care este numai pătratică.',
            en: 'With μ = f_n the convergence is cubic when it takes place; for [0 1; 1 0] the sequence does not converge. With the Wilkinson shift it is as a rule cubic, but there are matrices for which it is only quadratic.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Algoritmul QR cu deplasare explicita' },
        { doc: 'carte', loc: 'relațiile (4.283)-(4.285)' },
        { doc: 'carte', loc: 'nota 5 din capitolul 3', pentru: { ro: 'Convenția sgn(0) = 1', en: 'The convention sgn(0) = 1' } },
        { doc: 'slide', curs: 'V', titlu: 'Exemplu', pentru: EXEMPLUL },
      ],
      cere: ['qr_simetric', 'deplasare', 'bloc_2x2', 'convergenta_patratica', 'anulare'],
    },
    {
      id: 'pas_qr_simetric',
      grup: 'algoritm_qr_simetric',
      titlu: { ro: 'Pasul QR simetric cu deplasare implicită', en: 'The symmetric QR step with implicit shift' },
      text: {
        ro: 'Un pas QR pe o matrice tridiagonală simetrică ireductibilă, dată prin f și g, se face cu n − 1 rotații. Vectorul de deplasare implicită este w = (f_1 − μ, g_1), cu μ deplasarea Wilkinson. Prima rotație, P_12, se calculează din w și se aplică la stânga și la dreapta: T ← P_12ᵀTP_12. Ca la procedurile Gr, Grs și Grd, la stânga se aplică transpusa: ca (x_1, x_2) să devină (r, 0), blocul [c s; −s c] al lui P are c = x_1/r și s = −x_2/r. Matricea rămâne simetrică, dar, pentru n > 2, apare un element nenul în plus, în pozițiile (3, 1) și (1, 3). Rotațiile următoare, P_(k,k+1) pentru k = 2 : n − 1, refac forma tridiagonală. La fiecare, înmulțirea la stânga anulează elementul în plus din poziția (k + 1, k − 1), iar cea la dreapta îl anulează pe simetricul lui, (k − 1, k + 1). Dacă k < n − 1, alte două elemente devin nenule, mai aproape de colțul din dreapta jos: (k, k + 2) la înmulțirea la stânga și simetricul lui, (k + 2, k), la cea la dreapta. După ultima rotație nu mai rămâne niciun element în plus. Rezultatul este tot tridiagonal și, până la semnele elementelor lui g, este cel al pasului cu deplasare explicită T − μI = QR, T ← RQ + μI. Costul este O(n). Aici varianta implicită nu este mai ieftină decât cea explicită; este preferată ca toate problemele de valori proprii să fie tratate la fel.',
        en: 'A QR step on an irreducible symmetric tridiagonal matrix, given by f and g, is done with n − 1 rotations. The implicit shift vector is w = (f_1 − μ, g_1), with μ the Wilkinson shift. The first rotation, P_12, is computed from w and applied on the left and on the right: T ← P_12ᵀTP_12. As in the procedures Gr, Grs and Grd, the transpose is applied on the left: for (x_1, x_2) to become (r, 0), the block [c s; −s c] of P has c = x_1/r and s = −x_2/r. The matrix stays symmetric, but, for n > 2, an extra nonzero entry appears, in the positions (3, 1) and (1, 3). The following rotations, P_(k,k+1) for k = 2 : n − 1, restore the tridiagonal form. At each of them, the multiplication on the left annihilates the extra entry in position (k + 1, k − 1), and the one on the right annihilates the entry symmetric to it, (k − 1, k + 1). If k < n − 1, two other entries become nonzero, closer to the lower right corner: (k, k + 2) at the multiplication on the left and the one symmetric to it, (k + 2, k), at the one on the right. After the last rotation no extra entry is left. The result is again tridiagonal and, up to the signs of the entries of g, it is that of the step with explicit shift T − μI = QR, T ← RQ + μI. The cost is O(n). Here the implicit variant is not cheaper than the explicit one; it is preferred so that all eigenvalue problems are treated alike.',
      },
      formula: 'w = \\begin{bmatrix} f_1 - \\mu \\\\ g_1 \\end{bmatrix}, \\qquad T \\leftarrow P_{12}^T\\, T\\, P_{12}, \\qquad T \\leftarrow P_{k,k+1}^T\\, T\\, P_{k,k+1}, \\quad k = 2 : n - 1',
      exemplu: {
        ro: 'Pentru f = (1, 2, 1) și g = (1, 1): μ = 0.381966 și w = (0.618034, 1). După rotația P_12 elementul din poziția (3, 1) este nenul, 0.850651 în modul; rotația P_23 îl anulează. Rezultă f = (2.618034, 1, 0.381966) și g = (0.850651, 0.525731) în modul, aceleași numere ca în pasul cu deplasare explicită.',
        en: 'For f = (1, 2, 1) and g = (1, 1): μ = 0.381966 and w = (0.618034, 1). After the rotation P_12 the entry in position (3, 1) is nonzero, 0.850651 in absolute value; the rotation P_23 annihilates it. The result is f = (2.618034, 1, 0.381966) and g = (0.850651, 0.525731) in absolute value, the same numbers as in the step with explicit shift.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Un pas QR simetric cu deplasare implicita' },
          scrie: {
            ro: '"Daca vectorul g are toate elementele nenule, atunci deplasarea μ nu este valoare proprie a lui T". La fel scrie cartea cursului.',
            en: '"Daca vectorul g are toate elementele nenule, atunci deplasarea μ nu este valoare proprie a lui T" (if all the entries of the vector g are nonzero, then the shift μ is not an eigenvalue of T). The course book writes the same.',
          },
          corect: {
            ro: 'Deplasarea poate fi valoare proprie a lui T și când g nu are zerouri: pentru f = (−2, 0, 2, −1) și g = (1, 1, 2) deplasarea Wilkinson este −2, valoare proprie a lui T. Pasul se face și atunci, iar g_(n−1) devine 0.',
            en: 'The shift can be an eigenvalue of T even when g has no zeros: for f = (−2, 0, 2, −1) and g = (1, 1, 2) the Wilkinson shift is −2, an eigenvalue of T. The step is done then too, and g_(n−1) becomes 0.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Un pas QR simetric cu deplasare implicita' },
        { doc: 'carte', loc: 'Algoritmul 4.26' },
        { doc: 'slide', curs: 'V', titlu: 'Exemplu', pentru: EXEMPLUL },
      ],
      cere: ['deplasare_wilkinson', 'q_implicit', 'rotatie', 'vector_deplasare', 'tridiagonala_simetrica', 'ireductibila', 'proceduri_hr_gr'],
    },
  ],
}

export default grup

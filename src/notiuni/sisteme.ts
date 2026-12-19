import type { GrupNotiuni } from './_tipuri'

const grup: GrupNotiuni = {
  id: 'sisteme',
  ordine: 30,
  titlu: { ro: 'Sisteme liniare', en: 'Linear systems' },
  notiuni: [
    {
      id: 'sistem_liniar',
      grup: 'sisteme',
      titlu: { ro: 'Sistem liniar', en: 'Linear system' },
      text: {
        ro: 'Ax = b strânge n ecuații cu n necunoscute într-o singură relație. Are soluție unică pentru orice b exact când A este nesingulară (inversabilă). Metodele directe transformă sistemul într-unul sau două sisteme triunghiulare și le rezolvă prin substituție, fără să calculeze inversa. Pentru sisteme foarte mari se folosesc metode iterative.',
        en: 'Ax = b packs n equations in n unknowns into one relation. It has a unique solution for every b exactly when A is nonsingular (invertible). Direct methods turn the system into one or two triangular systems and solve those by substitution, without computing the inverse. For very large systems iterative methods are used.',
      },
      formula: 'Ax = b, \\qquad A \\in \\mathbb{R}^{n \\times n},\\ x, b \\in \\mathbb{R}^n',
    },
    {
      id: 'substitutie',
      grup: 'sisteme',
      titlu: { ro: 'Substituția înainte și înapoi', en: 'Forward and back substitution' },
      text: {
        ro: 'Un sistem triunghiular se rezolvă cu o necunoscută pe rând. Pentru L inferior triunghiulară prima ecuație dă x_1 = b_1 / l_11, a doua îl folosește pe x_1 și dă x_2, și așa mai departe (LTRIS). Pentru U superior triunghiulară se pornește de la ultima ecuație, x_n = b_n / u_nn, și se urcă (UTRIS). Fiecare costă n² flopi, iar soluția se poate scrie peste b.',
        en: 'A triangular system is solved one unknown at a time. For lower triangular L the first equation gives x_1 = b_1 / l_11, the second uses x_1 and gives x_2, and so on (LTRIS). For upper triangular U you start from the last equation, x_n = b_n / u_nn, and go up (UTRIS). Each costs n² flops, and the solution can overwrite b.',
      },
      formula: 'x_i = \\Bigl(b_i - \\sum_{j=1}^{i-1} l_{ij} x_j\\Bigr) / l_{ii}',
    },
    {
      id: 'eliminare',
      grup: 'sisteme',
      titlu: { ro: 'Eliminarea gaussiană', en: 'Gaussian elimination' },
      text: {
        ro: 'Eliminarea face zerouri sub diagonală, coloană cu coloană: la pasul k, din fiecare linie i > k se scade linia k înmulțită cu multiplicatorul μ_ik = a_ik / a_kk. După n - 1 pași rămâne o matrice superior triunghiulară U; aceleași scăderi se fac și pe b, iar sistemul rămas, Ux = d, se rezolvă cu UTRIS. Multiplicatorii se memorează chiar în locul zerourilor create. Cost: aproximativ 2n³/3 flopi.',
        en: 'Elimination creates zeros below the diagonal, column by column: at step k, row k times the multiplier μ_ik = a_ik / a_kk is subtracted from every row i > k. After n - 1 steps an upper triangular U remains; the same subtractions are applied to b, and the remaining system, Ux = d, is solved with UTRIS. The multipliers are stored right where the zeros were created. Cost: about 2n³/3 flops.',
      },
      formula: '\\mu_{ik} = \\frac{a_{ik}}{a_{kk}}, \\qquad a_{ij} \\leftarrow a_{ij} - \\mu_{ik} a_{kj}',
    },
    {
      id: 'pivot',
      grup: 'sisteme',
      titlu: { ro: 'Pivotul și pivotarea parțială', en: 'The pivot and partial pivoting' },
      text: {
        ro: 'Pivotul este elementul a_kk la care se împarte. Dacă este 0 algoritmul se oprește, iar dacă este foarte mic multiplicatorii devin uriași și erorile de rotunjire se amplifică. Pivotarea parțială alege la fiecare pas, în coloana k, elementul cu modulul cel mai mare de pe sau sub diagonală (la egalitate, primul) și aduce linia lui pe poziția k; astfel toți multiplicatorii au modulul cel mult 1. Vectorul p reține ce linii s-au interschimbat, ca aceleași schimbări să se aplice și lui b.',
        en: 'The pivot is the entry a_kk you divide by. If it is 0 the algorithm stops, and if it is tiny the multipliers become huge and rounding errors grow. Partial pivoting picks, at each step, the entry with the largest absolute value in column k on or below the diagonal (the first one on ties) and moves its row to position k; all multipliers then have absolute value at most 1. The vector p records which rows were swapped, so the same swaps can be applied to b.',
      },
      formula: '|a_{i_k k}| = \\max_{i = k : n} |a_{ik}|',
      exemplu: {
        ro: 'Exemplul din curs: 10⁻⁴x₁ + x₂ = 1, x₁ + x₂ = 2, cu precizia mașinii 10⁻³. Cu pivotul 10⁻⁴ iese x₂ ≈ 1 și x₁ = 0, o soluție falsă; cu ecuațiile schimbate între ele iese x₂ ≈ 1 și x₁ = 1, soluția corectă (cea exactă este x₁ ≈ 1.0001, x₂ ≈ 0.9999).',
        en: 'The course example: 10⁻⁴x₁ + x₂ = 1, x₁ + x₂ = 2, with machine precision 10⁻³. With the pivot 10⁻⁴ you get x₂ ≈ 1 and x₁ = 0, a false solution; with the two equations swapped you get x₂ ≈ 1 and x₁ = 1, the correct solution (the exact one is x₁ ≈ 1.0001, x₂ ≈ 0.9999).',
      },
    },
    {
      id: 'stabilitate',
      grup: 'sisteme',
      titlu: { ro: 'Stabilitate numerică', en: 'Numerical stability' },
      text: {
        ro: 'Calculele se fac cu un număr finit de cifre, deci fiecare operație rotunjește. Cursul spune că stabilitatea exprimă mărimea erorilor numerice introduse de algoritm; cartea cursului numește un algoritm numeric stabil dacă soluția lui calculată este aproape de cea exactă sau este soluția exactă pentru niște date de intrare ușor perturbate. Pentru eliminarea gaussiană, cartea cursului folosește factorul de creștere γ: de câte ori ajung elementele matricei mai mari decât la început. Fără pivotare γ poate fi oricât de mare, de aceea cartea numește G numeric instabil; cu pivotare parțială γ ≤ 2ⁿ⁻¹, margine atinsă foarte rar, de aceea cartea numește GPP "practic stabil". Pentru triangularizarea ortogonală, cartea arată că este numeric stabilă.',
        en: 'Computations use a finite number of digits, so every operation rounds. The course says that stability expresses the size of the numerical errors introduced by the algorithm; the book of the course calls an algorithm numerically stable when its computed solution is close to the exact one, or is the exact solution for slightly perturbed input data. For Gaussian elimination, the book of the course uses the growth factor γ: how many times larger the entries of the matrix become than at the start. Without pivoting γ can be arbitrarily large, which is why the book calls G numerically unstable; with partial pivoting γ ≤ 2ⁿ⁻¹, a bound reached very rarely, which is why the book calls GPP "stable in practice". For orthogonal triangularization, the book shows that it is numerically stable.',
      },
      formula: '\\gamma = \\frac{\\max_{i,j,k} |a_{ij}^{(k)}|}{\\max_{i,j} |a_{ij}|}, \\qquad \\gamma_{\\mathrm{GPP}} \\le 2^{n-1}',
    },
    {
      id: 'conditionare',
      grup: 'sisteme',
      titlu: { ro: 'Numărul de condiționare și reziduul', en: 'Condition number and residual' },
      text: {
        ro: 'Numărul de condiționare κ(A) = ‖A‖·‖A⁻¹‖ măsoară cât de sensibilă este soluția lui Ax = b la mici schimbări ale datelor. Teorema din curs: dacă A și b se schimbă puțin, eroarea relativă a soluției este cel mult κ(A) ori suma schimbărilor relative ale lui A și b. Un κ(A) mic înseamnă o problemă bine condiționată; contează doar A, nu și b. De aici și legătura cu reziduul r = b − Ax̂ al unei soluții calculate x̂: cartea cursului notează că un reziduu mic garantează o soluție precisă doar dacă A este bine condiționată.',
        en: 'The condition number κ(A) = ‖A‖·‖A⁻¹‖ measures how sensitive the solution of Ax = b is to small changes in the data. The theorem of the course: if A and b change a little, the relative error of the solution is at most κ(A) times the sum of the relative changes of A and b. A small κ(A) means a well-conditioned problem; only A matters, not b. Hence the link with the residual r = b − Ax̂ of a computed solution x̂: the book of the course notes that a small residual guarantees an accurate solution only when A is well conditioned.',
      },
      formula: '\\frac{\\|\\Delta x\\|}{\\|x\\|} \\le \\kappa(A) \\left( \\frac{\\|\\Delta A\\|}{\\|A\\|} + \\frac{\\|\\Delta b\\|}{\\|b\\|} \\right), \\qquad \\kappa(A) = \\|A\\|\\, \\|A^{-1}\\|',
    },
  ],
}

export default grup

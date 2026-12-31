import { EXEMPLUL } from './_sursa'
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
      sursa: [
        { doc: 'slide', curs: 'II', titlu: 'Sisteme liniare de ecuatii' },
        { doc: 'slide', curs: 'III', titlu: 'Sisteme liniare de ecuatii' },
        { doc: 'slide', curs: 'III', titlu: 'Metode de rezolvare a sistemelor liniare' },
        { doc: 'seminar', nr: 2, loc: 'secțiunea 2.1' },
      ],
      cere: ['matrice', 'vector', 'matvec', 'identitate', 'nesingulara'],
    },
    {
      id: 'sub_supradeterminat',
      grup: 'sisteme',
      titlu: { ro: 'Sistem determinat, subdeterminat, supradeterminat', en: 'Determined, underdetermined and overdetermined systems' },
      text: {
        ro: 'Un sistem liniar Ax = b cu A de tip m × n are m ecuații și n necunoscute. Este determinat dacă m = n, subdeterminat dacă m < n (mai puține ecuații decât necunoscute) și supradeterminat dacă m > n (mai multe ecuații decât necunoscute). Un sistem supradeterminat nu are, de regulă, nicio soluție, iar unul subdeterminat are, de regulă, o infinitate. Amândouă se tratează ca probleme ale celor mai mici pătrate (CMMP): la sistemul supradeterminat se caută x care face ‖b − Ax‖ minim, iar la cel subdeterminat soluția de normă minimă, numită soluție normală.',
        en: 'A linear system Ax = b with A of type m × n has m equations and n unknowns. It is determined when m = n, underdetermined when m < n (fewer equations than unknowns) and overdetermined when m > n (more equations than unknowns). An overdetermined system usually has no solution, and an underdetermined one usually has infinitely many. Both are treated as least squares problems (CMMP): for the overdetermined system one looks for the x that makes ‖b − Ax‖ minimal, and for the underdetermined one the solution of minimal norm, called the normal solution.',
      },
      formula: 'Ax = b, \\qquad A \\in \\mathbb{R}^{m \\times n}, \\quad b \\in \\mathbb{R}^m',
      exemplu: {
        ro: 'Sistemul x_1 + x_2 = 2 este subdeterminat (o ecuație, două necunoscute): orice (t, 2 − t) este soluție. Sistemul x = 1, x = 2 este supradeterminat (două ecuații, o necunoscută) și nu are soluție.',
        en: 'The system x_1 + x_2 = 2 is underdetermined (one equation, two unknowns): every (t, 2 − t) is a solution. The system x = 1, x = 2 is overdetermined (two equations, one unknown) and has no solution.',
      },
      sursa: [
        { doc: 'slide', curs: 'II', titlu: 'Sisteme liniare de ecuatii' },
        { doc: 'slide', curs: 'IV', titlu: 'Rezolvarea de sisteme liniare: m ≠ n' },
      ],
      cere: ['sistem_liniar', 'norma'],
    },
    {
      id: 'existenta_unicitate',
      grup: 'sisteme',
      titlu: { ro: 'Existența și unicitatea soluției', en: 'Existence and uniqueness of the solution' },
      text: {
        ro: 'Sistemul Ax = b are soluție exact când b este în Im A, adică atunci când rang A = rang [A b], unde [A b] este matricea A cu b adăugat ca ultimă coloană. Dacă x_0 este o soluție, toate soluțiile sunt x_0 + z cu z din Ker A: la o soluție se poate aduna orice vector pe care A îl duce în 0. Soluția este deci unică exact când Ker A conține doar vectorul nul, adică atunci când coloanele lui A sunt liniar independente. Pentru m = n, Ker A = {0} exact când Im A = Rⁿ: atunci soluția există pentru orice b și este unică, iar A este inversabilă.',
        en: 'The system Ax = b has a solution exactly when b is in Im A, that is when rank A = rank [A b], where [A b] is the matrix A with b added as its last column. If x_0 is a solution, all the solutions are x_0 + z with z in Ker A: any vector that A sends to 0 can be added to a solution. The solution is therefore unique exactly when Ker A contains only the zero vector, that is when the columns of A are linearly independent. For m = n, Ker A = {0} exactly when Im A = Rⁿ: then the solution exists for every b and is unique, and A is invertible.',
      },
      formula: '\\{x : Ax = b\\} = x_0 + \\mathrm{Ker}\\,A',
      exemplu: {
        ro: 'Pentru A = [1 1 0; 0 1 1] și b = (2, 1): x_0 = (1, 1, 0) este o soluție, Ker A este generat de (1, −1, 1), deci soluțiile sunt (1 + α, 1 − α, α), cu α oarecare.',
        en: 'For A = [1 1 0; 0 1 1] and b = (2, 1): x_0 = (1, 1, 0) is a solution, Ker A is generated by (1, −1, 1), so the solutions are (1 + α, 1 − α, α), with α arbitrary.',
      },
      sursa: [
        { doc: 'slide', curs: 'II', titlu: 'Sisteme liniare de ecuatii' },
        { doc: 'slide', curs: 'II', titlu: 'Sisteme liniare de ecuatii', pentru: EXEMPLUL },
      ],
      cere: ['imagine_nucleu', 'rang', 'sistem_liniar', 'sub_supradeterminat', 'nesingulara'],
    },
    {
      id: 'substitutie',
      grup: 'sisteme',
      titlu: { ro: 'Substituția înainte și înapoi', en: 'Forward and back substitution' },
      text: {
        ro: 'Un sistem triunghiular fără zerouri pe diagonală se rezolvă cu o necunoscută pe rând. Pentru L inferior triunghiulară prima ecuație dă x_1 = b_1 / l_11, a doua îl folosește pe x_1 și dă x_2, și așa mai departe (LTRIS). Pentru U superior triunghiulară se pornește de la ultima ecuație, x_n = b_n / u_nn, și se urcă (UTRIS). Fiecare costă n² flopi, iar soluția se poate scrie peste b.',
        en: 'A triangular system with no zeros on the diagonal is solved one unknown at a time. For lower triangular L the first equation gives x_1 = b_1 / l_11, the second uses x_1 and gives x_2, and so on (LTRIS). For upper triangular U one starts from the last equation, x_n = b_n / u_nn, and goes up (UTRIS). Each costs n² flops, and the solution can overwrite b.',
      },
      formula: 'x_i = \\Bigl(b_i - \\sum_{j=1}^{i-1} l_{ij} x_j\\Bigr) / l_{ii}',
      sursa: [
        { doc: 'slide', curs: 'II', titlu: 'Rezolvarea sistemelor triunghiulare' },
      ],
      cere: ['triunghiulara', 'sistem_liniar', 'flop'],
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
      sursa: [
        { doc: 'slide', curs: 'III', titlu: 'Triangularizare prin eliminare gaussiana' },
        { doc: 'slide', curs: 'III', titlu: 'Rezolvarea sistemelor liniare utilizand G' },
      ],
      cere: ['sistem_liniar', 'triunghiulara', 'substitutie', 'flop'],
    },
    {
      id: 'ite',
      grup: 'sisteme',
      titlu: { ro: 'Matrice inferior triunghiulară elementară (ITE)', en: 'Elementary lower triangular matrix (ITE)' },
      text: {
        ro: 'O matrice ITE de indice k este M_k = I − m_k e_kᵀ: matricea unitate în care coloana k are, sub diagonală, numerele −μ_ik. Vectorul m_k, cu primele k componente nule și multiplicatorii μ_ik dedesubt, se numește vector Gauss; matricea nu se formează, se memorează doar el. Produsul M_k x lasă primele k componente neschimbate și scade din fiecare componentă i > k pe μ_ik x_k; cu μ_ik = x_i / x_k, posibil doar dacă x_k ≠ 0, toate componentele de sub poziția k devin 0. Inversa este M_k⁻¹ = I + m_k e_kᵀ, iar determinantul este 1. Eliminarea gaussiană înmulțește A la stânga, pe rând, cu M_1, ..., M_(n−1): U = M_(n−1) ··· M_1 A. Înmulțită la dreapta, M_k lucrează pe coloane: X M_k schimbă doar coloana k a lui X, din care scade combinația liniară a coloanelor k + 1 : n cu coeficienții μ_ik.',
        en: 'An ITE matrix of index k is M_k = I − m_k e_kᵀ: the identity matrix in which column k has, below the diagonal, the numbers −μ_ik. The vector m_k, with its first k components zero and the multipliers μ_ik below, is called a Gauss vector; the matrix is not formed, only the vector is stored. The product M_k x leaves the first k components unchanged and subtracts μ_ik x_k from every component i > k; with μ_ik = x_i / x_k, possible only if x_k ≠ 0, all the components below position k become 0. The inverse is M_k⁻¹ = I + m_k e_kᵀ, and the determinant is 1. Gaussian elimination multiplies A on the left, in turn, by M_1, ..., M_(n−1): U = M_(n−1) ··· M_1 A. Multiplied on the right, M_k works on columns: X M_k changes only column k of X, from which it subtracts the linear combination of columns k + 1 : n with coefficients μ_ik.',
      },
      formula: 'M_k = I_n - m_k e_k^T, \\qquad m_k = \\begin{bmatrix} 0 & \\cdots & 0 & \\mu_{k+1,k} & \\cdots & \\mu_{nk} \\end{bmatrix}^T, \\qquad M_k^{-1} = I_n + m_k e_k^T, \\qquad X M_k = X - (X m_k)\\, e_k^T',
      exemplu: {
        ro: 'Pentru x = (2, 2, 1, 1) și k = 1, multiplicatorii sunt μ_21 = 1, μ_31 = μ_41 = 1/2, iar M_1 x = (2, 0, 0, 0). La dreapta, pentru X = [1 2; 3 4] și M_1 = [1 0; −2 1], adică μ_21 = 2: X M_1 = [−3 2; −5 4]; s-a schimbat doar coloana 1, din care s-a scăzut de două ori coloana 2.',
        en: 'For x = (2, 2, 1, 1) and k = 1, the multipliers are μ_21 = 1, μ_31 = μ_41 = 1/2, and M_1 x = (2, 0, 0, 0). On the right, for X = [1 2; 3 4] and M_1 = [1 0; −2 1], that is μ_21 = 2: X M_1 = [−3 2; −5 4]; only column 1 changed, and twice column 2 was subtracted from it.',
      },
      sursa: [
        { doc: 'slide', curs: 'III', titlu: 'Transformari elementare' },
        { doc: 'slide', curs: 'III', titlu: 'Transformari elementare - proprietati' },
        { doc: 'slide', curs: 'III', titlu: 'Triangularizare prin eliminare gaussiana' },
        { doc: 'slide', curs: 'III', titlu: 'Calculul inversei unei matrice' },
        { doc: 'slide', curs: 'III', titlu: 'Calculul determinantului' },
        { doc: 'slide', curs: 'III', titlu: 'Transformari elementare - exemplu', pentru: EXEMPLUL },
      ],
      cere: ['identitate', 'baza_standard', 'triunghiulara_unitate', 'eliminare', 'combinatie_liniara'],
    },
    {
      id: 'pivot',
      grup: 'sisteme',
      titlu: { ro: 'Pivotul și pivotarea parțială', en: 'The pivot and partial pivoting' },
      text: {
        ro: 'Pivotul este elementul a_kk la care se împarte. Dacă este 0 algoritmul se oprește, iar dacă este foarte mic față de elementele de sub el multiplicatorii devin uriași și erorile de rotunjire se amplifică. Pivotarea parțială alege la fiecare pas, în coloana k, elementul cu modulul cel mai mare de pe sau sub diagonală (la egalitate, primul) și aduce linia lui pe poziția k; astfel toți multiplicatorii au modulul cel mult 1. Dacă A este nesingulară, elementul ales este mereu nenul, deci algoritmul ajunge la capăt: o coloană k numai cu zerouri de la diagonală în jos ar face matricea curentă singulară, iar interschimbările și scăderile de linii făcute până atunci nu schimbă nesingularitatea. Vectorul p reține ce linii s-au interschimbat, ca aceleași schimbări să se aplice și lui b.',
        en: 'The pivot is the entry a_kk that the algorithm divides by. If it is 0 the algorithm stops, and if it is tiny against the entries below it the multipliers become huge and rounding errors grow. Partial pivoting picks, at each step, the entry with the largest absolute value in column k on or below the diagonal (the first one on ties) and moves its row to position k; all multipliers then have absolute value at most 1. If A is nonsingular, the entry picked is never zero, so the algorithm runs to the end: a column k with only zeros from the diagonal down would make the current matrix singular, and the row swaps and subtractions made so far do not change nonsingularity. The vector p records which rows were swapped, so the same swaps can be applied to b.',
      },
      formula: '|a_{i_k k}| = \\max_{i = k : n} |a_{ik}|',
      exemplu: {
        ro: 'Pentru 10⁻⁴x₁ + x₂ = 1, x₁ + x₂ = 2, cu precizia mașinii 10⁻³: cu pivotul 10⁻⁴ iese x₂ ≈ 1 și x₁ = 0, o soluție falsă; cu ecuațiile schimbate între ele iese x₂ ≈ 1 și x₁ = 1, soluția corectă (cea exactă este x₁ ≈ 1.0001, x₂ ≈ 0.9999).',
        en: 'For 10⁻⁴x₁ + x₂ = 1, x₁ + x₂ = 2, with machine precision 10⁻³: with the pivot 10⁻⁴ the result is x₂ ≈ 1 and x₁ = 0, a false solution; with the two equations swapped the result is x₂ ≈ 1 and x₁ = 1, the correct solution (the exact one is x₁ ≈ 1.0001, x₂ ≈ 0.9999).',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'III', titlu: 'Rezolvarea sistemelor liniare - exemplu 2' },
          scrie: {
            ro: 'Pentru 10⁻⁴x_1 + x_2 = 1, x_1 + x_2 = 2: "Solutia exacta a sistemului este x_1 = 1.00010... si x_2 = 0.999990...".',
            en: 'For 10⁻⁴x_1 + x_2 = 1, x_1 + x_2 = 2: "Solutia exacta a sistemului este x_1 = 1.00010... si x_2 = 0.999990..." (the exact solution of the system is x_1 = 1.00010... and x_2 = 0.999990...).',
          },
          corect: {
            ro: 'A doua componentă a soluției sistemului 10⁻⁴x_1 + x_2 = 1, x_1 + x_2 = 2 este x_2 = 0.9998/0.9999 = 0.999899...',
            en: 'The second component of the solution of the system 10⁻⁴x_1 + x_2 = 1, x_1 + x_2 = 2 is x_2 = 0.9998/0.9999 = 0.999899...',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'III', titlu: 'Triangularizare prin eliminare gaussiana' },
        { doc: 'slide', curs: 'III', titlu: 'Strategii de pivotare' },
        { doc: 'slide', curs: 'III', titlu: 'Pivotare partiala' },
        { doc: 'slide', curs: 'III', titlu: 'Rezolvarea sistemelor liniare - exemplu 2', pentru: EXEMPLUL },
      ],
      cere: ['eliminare', 'indici', 'rotunjire', 'precizia_masinii'],
    },
    {
      id: 'permutare_elementara',
      grup: 'sisteme',
      titlu: { ro: 'Matrice de permutare elementară (PE)', en: 'Elementary permutation matrix (PE)' },
      text: {
        ro: 'Matricea de permutare elementară P_ij este matricea unitate cu liniile i și j schimbate între ele. Înmulțită la stânga, P_ij A schimbă între ele liniile i și j ale lui A; înmulțită la dreapta, A P_ij schimbă coloanele i și j. Este simetrică și ortogonală, deci este propria ei inversă, iar determinantul ei este −1. Nici ea nu se formează: se memorează doar indicii, iar aplicarea ei este o interschimbare. În general, o matrice de permutare este matricea unitate cu liniile așezate într-o ordine oarecare: are un singur 1 pe fiecare linie și pe fiecare coloană și 0 în rest, este un produs de matrice P_ij și este ortogonală, dar nu neapărat simetrică. Produsul P = P_(n−1) ··· P_1 al permutărilor făcute de GPP strânge toate interschimbările de linii într-o singură matrice, cea din PA = LU.',
        en: 'The elementary permutation matrix P_ij is the identity matrix with rows i and j swapped. Multiplied on the left, P_ij A swaps rows i and j of A; multiplied on the right, A P_ij swaps columns i and j. It is symmetric and orthogonal, so it is its own inverse, and its determinant is −1. It is not formed either: only the indices are stored, and applying it is a swap. In general, a permutation matrix is the identity matrix with its rows placed in any order: it has a single 1 in every row and in every column and 0 elsewhere, it is a product of matrices P_ij and it is orthogonal, but not necessarily symmetric. The product P = P_(n−1) ··· P_1 of the permutations made by GPP gathers all the row swaps in a single matrix, the one in PA = LU.',
      },
      formula: 'P_{ij}^T = P_{ij}, \\qquad P_{ij}^{-1} = P_{ij}, \\qquad \\det P_{ij} = -1',
      exemplu: {
        ro: 'Pentru P_23 = [1 0 0; 0 0 1; 0 1 0] și A = [1 2 3; 2 2 3; 3 3 3]: P_23 A = [1 2 3; 3 3 3; 2 2 3] (liniile 2 și 3 schimbate), iar A P_23 = [1 3 2; 2 3 2; 3 3 3] (coloanele 2 și 3 schimbate).',
        en: 'For P_23 = [1 0 0; 0 0 1; 0 1 0] and A = [1 2 3; 2 2 3; 3 3 3]: P_23 A = [1 2 3; 3 3 3; 2 2 3] (rows 2 and 3 swapped), and A P_23 = [1 3 2; 2 3 2; 3 3 3] (columns 2 and 3 swapped).',
      },
      sursa: [
        { doc: 'slide', curs: 'III', titlu: 'Matrice de permutare' },
        { doc: 'slide', curs: 'III', titlu: 'Matrice de permutare - Proprietati' },
        { doc: 'slide', curs: 'III', titlu: 'Factorizari LU rezultate din eliminarea gaussiana' },
        { doc: 'slide', curs: 'III', titlu: 'Matrice de permutare - exemplu', pentru: EXEMPLUL },
        { doc: 'carte', loc: 'secțiunea 2.1', pentru: { ro: 'Matricea de permutare în general', en: 'The general permutation matrix' } },
      ],
      cere: ['identitate', 'ortogonala', 'transpusa', 'pivot'],
    },
    {
      id: 'stabilitate',
      grup: 'sisteme',
      titlu: { ro: 'Stabilitate numerică', en: 'Numerical stability' },
      text: {
        ro: 'Calculele se fac cu un număr finit de cifre, deci fiecare operație rotunjește. Un algoritm este numeric stabil dacă rezultatul pe care îl calculează este aproape de cel exact sau este rezultatul exact pentru niște date de intrare ușor schimbate; altfel este numeric instabil. La eliminarea gaussiană, mărimea erorilor depinde de factorul de creștere γ: de câte ori ajunge cel mai mare element al matricei, în timpul eliminării, mai mare decât la început. Fără pivotare γ poate fi oricât de mare, deci algoritmul G este numeric instabil. Cu pivotare parțială γ ≤ 2ⁿ⁻¹: multiplicatorii au modulul cel mult 1, deci |a_ij − μ_ik a_kj| ≤ |a_ij| + |a_kj|, adică un pas cel mult dublează cel mai mare element, iar pași sunt n − 1. Marginea este atinsă doar pe matrice construite anume, de aceea GPP se consideră stabil în practică.',
        en: 'Computations use a finite number of digits, so every operation rounds. An algorithm is numerically stable when the result it computes is close to the exact one, or is the exact result for slightly changed input data; otherwise it is numerically unstable. For Gaussian elimination, the size of the errors depends on the growth factor γ: how many times larger than at the start the largest entry of the matrix becomes during the elimination. Without pivoting γ can be arbitrarily large, so algorithm G is numerically unstable. With partial pivoting γ ≤ 2ⁿ⁻¹: the multipliers have absolute value at most 1, so |a_ij − μ_ik a_kj| ≤ |a_ij| + |a_kj|, that is one step at most doubles the largest entry, and there are n − 1 steps. The bound is reached only on specially built matrices, which is why GPP is considered stable in practice.',
      },
      formula: '\\gamma = \\frac{\\max_{i,j,k} |a_{ij}^{(k)}|}{\\max_{i,j} |a_{ij}|}, \\qquad \\gamma_{\\mathrm{GPP}} \\le 2^{n-1}',
      exemplu: {
        ro: 'Pentru A = [1 0 1; −1 1 1; −1 −1 1] pivotarea parțială nu schimbă nicio linie, iar ultima coloană devine (1, 2, 4): γ = 4 = 2ⁿ⁻¹. Pentru A = [10⁻⁴ 1; 1 1], fără pivotare, u_22 = 1 − 10⁴ = −9999, deci γ = 9999.',
        en: 'For A = [1 0 1; −1 1 1; −1 −1 1] partial pivoting swaps no row, and the last column becomes (1, 2, 4): γ = 4 = 2ⁿ⁻¹. For A = [10⁻⁴ 1; 1 1], without pivoting, u_22 = 1 − 10⁴ = −9999, so γ = 9999.',
      },
      sursa: [
        { doc: 'slide', curs: 'I', titlu: 'Stabilitatea si eficienta algoritmilor' },
        { doc: 'carte', loc: 'secțiunea 0.4', pentru: { ro: 'Definiția', en: 'Definition' } },
        { doc: 'carte', loc: 'secțiunea 2.8', pentru: { ro: 'Factorul de creștere', en: 'The growth factor' } },
      ],
      cere: ['eliminare', 'pivot', 'rotunjire'],
    },
    {
      id: 'pivotare_completa',
      grup: 'sisteme',
      titlu: { ro: 'Pivotarea completă', en: 'Complete pivoting' },
      text: {
        ro: 'La pasul k, pivotarea completă caută elementul cu modulul cel mai mare în tot blocul rămas, liniile și coloanele k : n, și îl aduce pe poziția (k, k) cu două interschimbări: una de linii și una de coloane. Liniile se rețin în vectorul p, iar coloanele în vectorul q. Pe o matrice nesingulară algoritmul ajunge mereu la capăt, din același motiv ca la pivotarea parțială. O interschimbare de coloane schimbă ordinea necunoscutelor, deci la sfârșit soluția sistemului triunghiular trebuie reordonată, aplicând interschimbările din q în ordine inversă. Căutarea costă ≈ n³/3 comparații, de același ordin cu operațiile aritmetice, față de ≈ n²/2 la pivotarea parțială; de aceea se folosește doar când se cere o siguranță mare a rezultatului. Câștigul este stabilitatea: pentru factorul de creștere γ există o margine care crește mult mai încet cu n decât 2ⁿ⁻¹, marginea de la pivotarea parțială (la n = 100, aproximativ 3570 față de 6 · 10²⁹), iar în practică γ rămâne de regulă sub n.',
        en: 'At step k, complete pivoting looks for the entry with the largest absolute value in the whole remaining block, rows and columns k : n, and brings it to position (k, k) with two swaps: one of rows and one of columns. The rows are recorded in the vector p and the columns in the vector q. On a nonsingular matrix the algorithm always runs to the end, for the same reason as with partial pivoting. A column swap changes the order of the unknowns, so at the end the solution of the triangular system must be reordered, applying the swaps in q in reverse order. The search costs ≈ n³/3 comparisons, of the same order as the arithmetic operations, against ≈ n²/2 for partial pivoting; this is why it is used only when great safety of the result is required. The gain is stability: for the growth factor γ there is a bound that grows much more slowly with n than 2ⁿ⁻¹, the bound of partial pivoting (at n = 100, about 3570 against 6 · 10²⁹), and in practice γ usually stays below n.',
      },
      formula: '|a_{i_k j_k}| = \\max_{i, j = k : n} |a_{ij}|, \\qquad U = M_{n-1} P_{n-1} \\cdots M_1 P_1\\, A\\, Q_1 \\cdots Q_{n-1}',
      exemplu: {
        ro: 'Pentru A = [3 1 1; 2 2 0; 1 0 2]: la pasul 1 cel mai mare element este chiar a_11 = 3, deci nu se schimbă nimic. La pasul 2 blocul rămas este [4/3 −2/3; −1/3 5/3]; cel mai mare element, 5/3, stă pe linia 3 și coloana 3, deci se schimbă liniile 2 și 3 și coloanele 2 și 3.',
        en: 'For A = [3 1 1; 2 2 0; 1 0 2]: at step 1 the largest entry is a_11 = 3 itself, so nothing is swapped. At step 2 the remaining block is [4/3 −2/3; −1/3 5/3]; the largest entry, 5/3, sits in row 3 and column 3, so rows 2 and 3 and columns 2 and 3 are swapped.',
      },
      sursa: [
        { doc: 'slide', curs: 'III', titlu: 'Strategii de pivotare' },
        { doc: 'slide', curs: 'III', titlu: 'Pivotare completa' },
        { doc: 'slide', curs: 'III', titlu: 'Eliminare gaussiana cu pivotare completa' },
        { doc: 'slide', curs: 'III', titlu: 'Rezolvarea sistemelor liniare utilizand GPC' },
        { doc: 'carte', loc: 'secțiunea 2.8', pentru: { ro: 'Factorul de creștere', en: 'The growth factor' } },
        { doc: 'slide', curs: 'III', titlu: 'Eliminarea Gaussiana cu Pivotare Completa - exemplu', pentru: EXEMPLUL },
      ],
      cere: ['pivot', 'permutare_elementara', 'stabilitate', 'eliminare'],
    },
    {
      id: 'parte_dreapta_multipla',
      grup: 'sisteme',
      titlu: { ro: 'Sisteme cu parte dreaptă multiplă', en: 'Systems with multiple right-hand sides' },
      text: {
        ro: 'Ecuația matriceală AX = B, cu B de tip n × p, înseamnă p sisteme cu aceeași matrice: A x_j = b_j, unde x_j și b_j sunt coloanele j din X și B. Matricea se factorizează o singură dată, iar pentru fiecare coloană se fac doar substituțiile; costul este ≈ 2n³/3 + O(pn²) flopi, față de ≈ 2pn³/3 dacă eliminarea s-ar relua pentru fiecare coloană. La fel se procedează în sensul celor mai mici pătrate: o singură triangularizare ortogonală a lui A, apoi câte o rezolvare pe coloană. Inversa unei matrice este cazul B = I.',
        en: 'The matrix equation AX = B, with B of type n × p, means p systems with the same matrix: A x_j = b_j, where x_j and b_j are columns j of X and B. The matrix is factorized once, and for each column only the substitutions are done; the cost is ≈ 2n³/3 + O(pn²) flops, against ≈ 2pn³/3 if elimination were redone for each column. The same is done in the least squares sense: a single orthogonal triangularization of A, then one solve per column. The inverse of a matrix is the case B = I.',
      },
      formula: 'AX = B \\iff A x_j = b_j, \\quad j = 1 : p',
      exemplu: {
        ro: 'Pentru n = 100 și p = 10: o factorizare și 10 perechi de substituții costă aproximativ 667 000 + 200 000 de flopi; zece eliminări separate, aproximativ 6.7 milioane.',
        en: 'For n = 100 and p = 10: one factorization and 10 pairs of substitutions cost about 667 000 + 200 000 flops; ten separate eliminations, about 6.7 million.',
      },
      sursa: [
        { doc: 'slide', curs: 'III', titlu: 'Rezolvarea sistemelor liniare multiple utilizand LU' },
        { doc: 'seminar', nr: 2, loc: 'Problema 2.4' },
        { doc: 'slide', curs: 'IV', titlu: 'Problema CMMP cu membru drept multiplu' },
      ],
      cere: ['factorizare', 'substitutie', 'sistem_liniar'],
    },
    {
      id: 'calcul_inversa',
      grup: 'sisteme',
      titlu: { ro: 'Calculul inversei', en: 'Computing the inverse' },
      text: {
        ro: 'Inversa X = A⁻¹ este soluția ecuației AX = I: coloana j a ei rezolvă A x_j = e_j. Algoritmul INV_GPP pornește de la eliminarea cu pivotare parțială, M_(n−1) P_(n−1) ··· M_1 P_1 A = U, deci A⁻¹ = U⁻¹ M_(n−1) P_(n−1) ··· M_1 P_1: inversează U și apoi aplică transformările la dreapta, pe coloane. Costă ≈ 2n³ flopi, de aproximativ trei ori cât rezolvarea unui sistem. De aceea inversa se calculează doar la cerere explicită: o expresie ca cᵀA⁻¹b se obține rezolvând Ax = b și calculând apoi cᵀx.',
        en: 'The inverse X = A⁻¹ is the solution of the equation AX = I: its column j solves A x_j = e_j. Algorithm INV_GPP starts from elimination with partial pivoting, M_(n−1) P_(n−1) ··· M_1 P_1 A = U, so A⁻¹ = U⁻¹ M_(n−1) P_(n−1) ··· M_1 P_1: it inverts U and then applies the transformations on the right, on columns. It costs ≈ 2n³ flops, about three times as much as solving one system. This is why the inverse is computed only on explicit request: an expression such as cᵀA⁻¹b is obtained by solving Ax = b and then computing cᵀx.',
      },
      formula: 'A^{-1} = U^{-1} M_{n-1} P_{n-1} \\cdots M_1 P_1, \\qquad c^T A^{-1} b = c^T x, \\;\\; Ax = b',
      exemplu: {
        ro: 'Pentru A = [2 1; 1 1], b = (3, 2), c = (1, 1): sistemul Ax = b dă x = (1, 1), deci cᵀA⁻¹b = cᵀx = 2, fără a calcula A⁻¹ = [1 −1; −1 2].',
        en: 'For A = [2 1; 1 1], b = (3, 2), c = (1, 1): the system Ax = b gives x = (1, 1), so cᵀA⁻¹b = cᵀx = 2, without computing A⁻¹ = [1 −1; −1 2].',
      },
      sursa: [
        { doc: 'slide', curs: 'III', titlu: 'Calculul inversei unei matrice' },
        { doc: 'slide', curs: 'III', titlu: 'Exemplu inversare eficienta' },
        { doc: 'seminar', nr: 2, loc: 'secțiunea 2.1' },
        { doc: 'seminar', nr: 2, loc: 'Problema 2.1' },
      ],
      cere: ['identitate', 'baza_standard', 'ite', 'permutare_elementara', 'inversa_triunghiulara', 'parte_dreapta_multipla'],
    },
    {
      id: 'conditionare',
      grup: 'sisteme',
      titlu: { ro: 'Numărul de condiționare și reziduul', en: 'Condition number and residual' },
      text: {
        ro: 'Numărul de condiționare κ(A) = ‖A‖·‖A⁻¹‖ măsoară cât de sensibilă este soluția lui Ax = b la mici schimbări ale datelor. Dacă A și b se schimbă puțin, eroarea relativă a soluției este cel mult κ(A) ori suma schimbărilor relative ale lui A și b; marginea este de ordinul întâi, adică neglijează produsul ΔA·Δx a două schimbări mici. Din (A + ΔA)(x + Δx) = b + Δb și Ax = b rămâne atunci Δx ≈ A⁻¹(Δb − ΔA x); se trece la norme și se folosește ‖b‖ ≤ ‖A‖ ‖x‖. Un κ(A) mic înseamnă o problemă bine condiționată; contează doar A, nu și b. De aici și legătura cu reziduul r = b − Ax̂ al unei soluții calculate x̂: eroarea ei este x − x̂ = A⁻¹r, deci ‖x − x̂‖/‖x‖ ≤ κ(A)‖r‖/‖b‖. Un reziduu mic garantează o soluție precisă doar dacă A este bine condiționată. Numărul de condiționare este cel puțin 1; în norma 2, valoarea 1 o au matricele ortogonale și multiplii lor nenuli.',
        en: 'The condition number κ(A) = ‖A‖·‖A⁻¹‖ measures how sensitive the solution of Ax = b is to small changes in the data. If A and b change a little, the relative error of the solution is at most κ(A) times the sum of the relative changes of A and b; the bound is of first order, that is it neglects the product ΔA·Δx of two small changes. From (A + ΔA)(x + Δx) = b + Δb and Ax = b what is then left is Δx ≈ A⁻¹(Δb − ΔA x); one passes to norms and uses ‖b‖ ≤ ‖A‖ ‖x‖. A small κ(A) means a well-conditioned problem; only A matters, not b. Hence the link with the residual r = b − Ax̂ of a computed solution x̂: its error is x − x̂ = A⁻¹r, so ‖x − x̂‖/‖x‖ ≤ κ(A)‖r‖/‖b‖. A small residual guarantees an accurate solution only when A is well conditioned. The condition number is at least 1; in the 2-norm, the value 1 belongs to the orthogonal matrices and their nonzero multiples.',
      },
      formula: '\\frac{\\|\\Delta x\\|}{\\|x\\|} \\le \\kappa(A) \\left( \\frac{\\|\\Delta A\\|}{\\|A\\|} + \\frac{\\|\\Delta b\\|}{\\|b\\|} \\right), \\qquad \\kappa(A) = \\|A\\|\\, \\|A^{-1}\\|',
      exemplu: {
        ro: 'Pentru ecuația ax = b cu a = b = 1, κ = 1. Dacă a scade cu 10% și b crește cu 10%, soluția devine 1.1/0.9 ≈ 1.222: crește cu 22.2%, puțin peste suma de 20% a schimbărilor, pentru că produsul lor nu mai este neglijabil. Cu schimbări de 0.1%, soluția crește cu 0.2002%, aproape exact suma lor.',
        en: 'For the equation ax = b with a = b = 1, κ = 1. If a decreases by 10% and b increases by 10%, the solution becomes 1.1/0.9 ≈ 1.222: it grows by 22.2%, slightly above the sum of 20% of the changes, because their product is no longer negligible. With changes of 0.1%, the solution grows by 0.2002%, almost exactly their sum.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'III', titlu: 'Conditionarea sistemelor liniare' },
          scrie: {
            ro: '"Eroarea relativa a solutiei sistemului perturbat este marginita conform relatiei ‖Δx‖/‖x‖ ≤ κ(A)(‖ΔA‖/‖A‖ + ‖Δb‖/‖b‖)", fără nicio condiție asupra lui ΔA și Δb.',
            en: '"Eroarea relativa a solutiei sistemului perturbat este marginita conform relatiei ‖Δx‖/‖x‖ ≤ κ(A)(‖ΔA‖/‖A‖ + ‖Δb‖/‖b‖)" (the relative error of the solution of the perturbed system is bounded by this relation), with no condition on ΔA and Δb.',
          },
          corect: {
            ro: 'Marginea κ(A)(‖ΔA‖/‖A‖ + ‖Δb‖/‖b‖) este adevărată la ordinul întâi, pentru schimbări mici: deducerea ei neglijează produsul ΔA·Δx. Pentru ax = b cu a = b = 1, a scăzut și b crescut cu 10% schimbă soluția cu 22.2%, peste 20%.',
            en: 'The bound κ(A)(‖ΔA‖/‖A‖ + ‖Δb‖/‖b‖) is true to first order, for small changes: its derivation neglects the product ΔA·Δx. For ax = b with a = b = 1, a decreased and b increased by 10% change the solution by 22.2%, more than 20%.',
          },
        },
        {
          loc: { doc: 'slide', curs: 'III', titlu: 'Conditionarea sistemelor liniare' },
          scrie: {
            ro: '"In cazul normei Euclidiene, avem κ(A) = 1 daca si numai daca matricea A este ortogonala".',
            en: '"In cazul normei Euclidiene, avem κ(A) = 1 daca si numai daca matricea A este ortogonala" (for the Euclidean norm, κ(A) = 1 if and only if the matrix A is orthogonal).',
          },
          corect: {
            ro: 'În norma euclidiană, κ(A) este 1 exact pentru multiplii nenuli ai matricelor ortogonale: κ(2I) = 1, iar 2I nu este ortogonală.',
            en: 'In the Euclidean norm, κ(A) is 1 exactly for the nonzero multiples of orthogonal matrices: κ(2I) = 1, and 2I is not orthogonal.',
          },
        },
        {
          loc: { doc: 'carte', loc: 'secțiunea 2.7' },
          scrie: {
            ro: '"κ_2(A) = 1 dacă și numai dacă A este ortogonală".',
            en: '"κ_2(A) = 1 dacă și numai dacă A este ortogonală" (κ_2(A) = 1 if and only if A is orthogonal).',
          },
          corect: {
            ro: 'κ_2(A) este 1 exact pentru multiplii nenuli ai matricelor ortogonale: κ_2(2I) = 1, iar 2I nu este ortogonală.',
            en: 'κ_2(A) is 1 exactly for the nonzero multiples of orthogonal matrices: κ_2(2I) = 1, and 2I is not orthogonal.',
          },
        },
        {
          loc: { doc: 'carte', loc: 'secțiunea 2.7' },
          scrie: {
            ro: 'În marginea erorii relative după reziduul r: "‖A⁻¹r‖/‖A⁻¹b‖ ≤ (‖A⁻¹‖ · ‖r‖)/‖A⁻¹r‖".',
            en: 'In the bound of the relative error by the residual r: "‖A⁻¹r‖/‖A⁻¹b‖ ≤ (‖A⁻¹‖ · ‖r‖)/‖A⁻¹r‖".',
          },
          corect: {
            ro: 'Numitorul rămâne ‖A⁻¹b‖, norma soluției exacte: ‖A⁻¹r‖/‖A⁻¹b‖ ≤ (‖A⁻¹‖ · ‖r‖)/‖A⁻¹b‖.',
            en: 'The denominator stays ‖A⁻¹b‖, the norm of the exact solution: ‖A⁻¹r‖/‖A⁻¹b‖ ≤ (‖A⁻¹‖ · ‖r‖)/‖A⁻¹b‖.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'III', titlu: 'Conditionarea sistemelor liniare' },
        { doc: 'carte', loc: 'secțiunea 2.7', pentru: { ro: 'Deducerea și reziduul', en: 'The derivation and the residual' } },
      ],
      cere: ['sistem_liniar', 'norma', 'identitate', 'norma_matriceala', 'eroare_relativa', 'ortogonala'],
    },
    {
      id: 'stabilitate_inversa',
      grup: 'sisteme',
      titlu: { ro: 'Stabilitate inversă', en: 'Backward stability' },
      text: {
        ro: 'Un algoritm este stabil invers dacă rezultatul pe care îl calculează este rezultatul exact al aceleiași probleme, dar cu datele de intrare schimbate puțin, cu o mărime relativă de ordinul preciziei mașinii ε. Toate rotunjirile lui au atunci același efect ca o eroare mică în date. Pentru algoritmii de bază se poate demonstra cât de mult se schimbă datele. Substituția înainte dă un x̂ care satisface exact (L + F)x̂ = b, cu |f_ij| cel mult aproximativ nε|l_ij|; la fel cea înapoi. Eliminarea gaussiană dă factori al căror produs exact este A + E, cu |e_ij| cel mult de ordinul nγε ori cel mai mare |a_ij|, unde γ este factorul de creștere; cu pivotare, A are liniile deja interschimbate. Eliminarea este deci stabilă invers cât timp γ rămâne mic, ceea ce fără pivotare nu este garantat. Factorizarea Cholesky are aceeași margine cu γ = 1, fără nicio pivotare. La triangularizarea cu reflectori, R calculată este factorul exact al unei matrice A + ΔA, cu ‖ΔA‖_F cel mult de ordinul mnε‖A‖_F. Un algoritm stabil invers nu dă neapărat un rezultat precis: eroarea relativă a soluției poate fi de κ(A) ori schimbarea datelor. De aici o regulă practică: dacă ε ≈ 10⁻ᵗ și κ(A) ≈ 10^q, soluția calculată are aproximativ t − q cifre zecimale corecte.',
        en: 'An algorithm is backward stable when the result it computes is the exact result of the same problem, but with the input data changed a little, by a relative size of the order of the machine precision ε. All its roundings then have the same effect as a small error in the data. For the basic algorithms one can prove how much the data change. Forward substitution gives an x̂ that satisfies (L + F)x̂ = b exactly, with |f_ij| at most about nε|l_ij|; back substitution likewise. Gaussian elimination gives factors whose exact product is A + E, with |e_ij| at most of the order of nγε times the largest |a_ij|, where γ is the growth factor; with pivoting, A has its rows already swapped. Elimination is therefore backward stable as long as γ stays small, which without pivoting is not guaranteed. The Cholesky factorization has the same bound with γ = 1, without any pivoting. For triangularization with reflectors, the computed R is the exact factor of a matrix A + ΔA, with ‖ΔA‖_F at most of the order of mnε‖A‖_F. A backward stable algorithm does not necessarily give an accurate result: the relative error of the solution can be κ(A) times the change of the data. Hence a practical rule: if ε ≈ 10⁻ᵗ and κ(A) ≈ 10^q, the computed solution has about t − q correct decimal digits.',
      },
      formula: '(L + F)\\, \\hat{x} = b, \\qquad \\hat{L}\\, \\hat{U} = A + E, \\qquad \\hat{Q}^T (A + \\Delta A) = \\hat{R}, \\qquad \\frac{\\|x - \\hat{x}\\|}{\\|x\\|} \\lesssim \\kappa(A)\\, \\varepsilon',
      exemplu: {
        ro: 'Pentru 3x = 1, cu trei cifre se obține x̂ = 0.333. El este soluția exactă a ecuației 3.003003...x = 1, în care 3 s-a schimbat cu o parte din o mie, cât precizia calculului. Pentru matricea Hilbert de ordin 8, cu κ ≈ 1.5 · 10¹⁰, și soluția exactă (1, ..., 1), rezolvarea cu pivotare parțială în Python dă un reziduu relativ ‖b − Ax̂‖/‖b‖ de ordinul 10⁻¹⁶, dar o eroare relativă de ordinul 10⁻⁷: din 16 cifre se pierd aproximativ 10.',
        en: 'For 3x = 1, three digits give x̂ = 0.333. It is the exact solution of the equation 3.003003...x = 1, in which 3 changed by one part in a thousand, as much as the precision of the computation. For the Hilbert matrix of order 8, with κ ≈ 1.5 · 10¹⁰, and the exact solution (1, ..., 1), solving with partial pivoting in Python gives a relative residual ‖b − Ax̂‖/‖b‖ of the order of 10⁻¹⁶, but a relative error of the order of 10⁻⁷: out of 16 digits about 10 are lost.',
      },
      sursa: [
        { doc: 'carte', loc: 'secțiunea 0.4' },
        { doc: 'carte', loc: 'relația (1.45)', pentru: { ro: 'Substituția', en: 'Substitution' } },
        { doc: 'carte', loc: 'Teorema 2.8', pentru: { ro: 'Eliminarea gaussiană', en: 'Gaussian elimination' } },
        { doc: 'carte', loc: 'Algoritmul 2.17', pentru: { ro: 'Cholesky', en: 'Cholesky' } },
        { doc: 'carte', loc: 'relația (3.152)', pentru: { ro: 'Reflectorii', en: 'Reflectors' } },
        { doc: 'carte', loc: 'secțiunea 2.8', pentru: { ro: 'Regula cifrelor', en: 'The rule of the digits' } },
      ],
      cere: ['stabilitate', 'conditionare', 'precizia_masinii', 'substitutie', 'cholesky', 'qr'],
    },
    {
      id: 'determinant',
      grup: 'sisteme',
      titlu: { ro: 'Determinantul', en: 'The determinant' },
      text: {
        ro: 'Determinantul este un număr asociat unei matrice pătrate; matricea este singulară exact când determinantul ei este 0. Se calculează din factorizare, nu din definiție: determinantul unui produs este produsul determinanților, al unei matrice triunghiulare este produsul diagonalei, al unei matrice ITE este 1, iar al unei permutări elementare este −1. După GPP, det(A) = (−1)ˢ u_11 u_22 ··· u_nn, unde s este numărul interschimbărilor de linii făcute efectiv. Apropierea de o matrice singulară se măsoară cu numărul de condiționare, nu cu determinantul: diag(0.1, ..., 0.1) are determinantul 10⁻ⁿ și numărul de condiționare 1.',
        en: 'The determinant is a number attached to a square matrix; the matrix is singular exactly when its determinant is 0. It is computed from a factorization, not from the definition: the determinant of a product is the product of the determinants, that of a triangular matrix is the product of the diagonal, that of an ITE matrix is 1, and that of an elementary permutation is −1. After GPP, det(A) = (−1)ˢ u_11 u_22 ··· u_nn, where s is the number of row swaps actually made. Closeness to a singular matrix is measured by the condition number, not by the determinant: diag(0.1, ..., 0.1) has determinant 10⁻ⁿ and condition number 1.',
      },
      formula: '\\det(AB) = \\det(A)\\, \\det(B), \\qquad \\det(A) = (-1)^s \\prod_{i=1}^{n} u_{ii}',
      exemplu: {
        ro: 'Pentru A = [0 2; 3 4], GPP schimbă liniile 1 și 2 (s = 1) și dă U = [3 4; 0 2], deci det(A) = −(3 · 2) = −6.',
        en: 'For A = [0 2; 3 4], GPP swaps rows 1 and 2 (s = 1) and gives U = [3 4; 0 2], so det(A) = −(3 · 2) = −6.',
      },
      greseli: [
        {
          loc: { doc: 'carte', loc: 'Exemplul 2.1' },
          scrie: {
            ro: 'Pentru T superior triunghiulară, cu 1 pe diagonală și −1 deasupra ei: "det(A) = 1", iar "U = T⁻¹ este inferior triunghiulară unitate cu elementele u_ij = 2ʲ⁻ⁱ⁻¹, pentru j > i, deci ‖T⁻¹‖_∞ = 1 + 2 + 2² + ... + 2ⁿ⁻² = 2ⁿ⁻¹ − 1".',
            en: 'For T upper triangular, with 1 on the diagonal and −1 above it: "det(A) = 1", and "U = T⁻¹ este inferior triunghiulară unitate cu elementele u_ij = 2ʲ⁻ⁱ⁻¹, pentru j > i, deci ‖T⁻¹‖_∞ = 1 + 2 + 2² + ... + 2ⁿ⁻² = 2ⁿ⁻¹ − 1" (U = T⁻¹ is unit lower triangular with the entries u_ij = 2ʲ⁻ⁱ⁻¹ for j > i, so ‖T⁻¹‖_∞ = 1 + 2 + 2² + ... + 2ⁿ⁻² = 2ⁿ⁻¹ − 1).',
          },
          corect: {
            ro: 'Determinantul 1 este al lui T. Inversa unei matrice superior triunghiulare este superior triunghiulară, iar în suma primei linii a lui T⁻¹ intră și elementul diagonal: ‖T⁻¹‖_∞ = 1 + (1 + 2 + ... + 2ⁿ⁻²) = 2ⁿ⁻¹. Numai așa iese κ_∞(T) = n · 2ⁿ⁻¹, valoarea dată tot acolo.',
            en: 'The determinant 1 is the one of T. The inverse of an upper triangular matrix is upper triangular, and the sum of the first row of T⁻¹ also includes the diagonal entry: ‖T⁻¹‖_∞ = 1 + (1 + 2 + ... + 2ⁿ⁻²) = 2ⁿ⁻¹. Only this gives κ_∞(T) = n · 2ⁿ⁻¹, the value stated in the same place.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'III', titlu: 'Calculul determinantului' },
        { doc: 'seminar', nr: 1, loc: 'Problema 2' },
        { doc: 'seminar', nr: 2, loc: 'Problema 2.1' },
        { doc: 'carte', loc: 'Exemplul 2.1', pentru: { ro: 'Apropierea de o matrice singulară', en: 'Closeness to a singular matrix' } },
      ],
      cere: ['triunghiulara', 'ite', 'permutare_elementara', 'pivot', 'conditionare', 'nesingulara'],
    },
    {
      id: 'lema_banach',
      grup: 'sisteme',
      titlu: { ro: 'Lema lui Banach: inversa unei matrice perturbate', en: 'The Banach lemma: the inverse of a perturbed matrix' },
      text: {
        ro: 'Dacă A este inversabilă și perturbația E este destul de mică, în sensul ‖A⁻¹E‖ < 1, atunci și A + E este inversabilă, iar norma inversei ei este cel mult ‖A⁻¹‖ / (1 − ‖A⁻¹E‖). Norma trebuie să fie submultiplicativă, ‖AB‖ ≤ ‖A‖ ‖B‖, cum este norma spectrală. Motivul: A + E = A(I + A⁻¹E), iar al doilea factor se inversează cu seria (I − X)⁻¹ = I + X + X² + ..., care converge când ‖X‖ < 1. Urmarea practică: o matrice inversabilă rămâne inversabilă la perturbații mici, iar pragul este cu atât mai strâns cu cât ‖A⁻¹‖ este mai mare.',
        en: 'If A is invertible and the perturbation E is small enough, in the sense ‖A⁻¹E‖ < 1, then A + E is invertible too, and the norm of its inverse is at most ‖A⁻¹‖ / (1 − ‖A⁻¹E‖). The norm must be submultiplicative, ‖AB‖ ≤ ‖A‖ ‖B‖, as the spectral norm is. The reason: A + E = A(I + A⁻¹E), and the second factor is inverted with the series (I − X)⁻¹ = I + X + X² + ..., which converges when ‖X‖ < 1. The practical consequence: an invertible matrix stays invertible under small perturbations, and the threshold is tighter the larger ‖A⁻¹‖ is.',
      },
      formula: '\\|A^{-1}E\\| < 1 \\;\\Longrightarrow\\; \\|(A + E)^{-1}\\| \\le \\frac{\\|A^{-1}\\|}{1 - \\|A^{-1}E\\|}',
      exemplu: {
        ro: 'Pentru A = [2 0; 0 1] și E = [0 0.5; 0.5 0], în norma spectrală: ‖A⁻¹‖ = 1 și ‖A⁻¹E‖ = 0.5, deci marginea este 2. Într-adevăr, A + E are determinantul 1.75 și ‖(A + E)⁻¹‖ ≈ 1.26.',
        en: 'For A = [2 0; 0 1] and E = [0 0.5; 0.5 0], in the spectral norm: ‖A⁻¹‖ = 1 and ‖A⁻¹E‖ = 0.5, so the bound is 2. Indeed, A + E has determinant 1.75 and ‖(A + E)⁻¹‖ ≈ 1.26.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'II', titlu: 'Tema - Banach inversion lemma' },
          scrie: {
            ro: 'Pentru "E ∈ Rⁿˣⁿ matrice perturbatie satisfacand ‖A⁻¹E‖ < 1": "‖(A + E)⁻¹‖ ≤ ‖A⁻¹‖/(1 − ‖A⁻¹E‖) ≤ ‖A⁻¹‖/(1 − ‖A⁻¹‖‖E‖)".',
            en: 'For "E ∈ Rⁿˣⁿ matrice perturbatie satisfacand ‖A⁻¹E‖ < 1" (E ∈ Rⁿˣⁿ, a perturbation matrix with ‖A⁻¹E‖ < 1): "‖(A + E)⁻¹‖ ≤ ‖A⁻¹‖/(1 − ‖A⁻¹E‖) ≤ ‖A⁻¹‖/(1 − ‖A⁻¹‖‖E‖)".',
          },
          corect: {
            ro: 'Marginea ‖A⁻¹‖/(1 − ‖A⁻¹‖‖E‖) cere în plus ‖A⁻¹‖‖E‖ < 1. Pentru A = diag(1, 0.01) și E = diag(0.5, 0), ‖A⁻¹E‖ = 0.5, dar ‖A⁻¹‖‖E‖ = 50, iar raportul este negativ.',
            en: 'The bound ‖A⁻¹‖/(1 − ‖A⁻¹‖‖E‖) also needs ‖A⁻¹‖‖E‖ < 1. For A = diag(1, 0.01) and E = diag(0.5, 0), ‖A⁻¹E‖ = 0.5, but ‖A⁻¹‖‖E‖ = 50, and the ratio is negative.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'II', titlu: 'Tema - Banach inversion lemma' },
      ],
      cere: ['identitate', 'norma_matriceala', 'conditionare', 'nesingulara'],
    },
    {
      id: 'sherman_morrison',
      grup: 'sisteme',
      titlu: { ro: 'Formula Sherman-Morrison', en: 'The Sherman-Morrison formula' },
      text: {
        ro: 'Formula dă inversa unei matrice după o actualizare de rang 1: dacă B este inversabilă și 1 + vᵀB⁻¹u ≠ 0, atunci (B + uvᵀ)⁻¹ = B⁻¹ − B⁻¹uvᵀB⁻¹ / (1 + vᵀB⁻¹u). Un sistem cu matricea schimbată se rezolvă deci cu operații pe vectori și cu sisteme care au vechea matrice, fără o nouă factorizare. Se folosește la cele mai mici pătrate recursive: când sosește o măsurătoare nouă, cu linia uᵀ și valoarea β, iar A are coloanele liniar independente, soluția veche x se corectează în x + (β − uᵀx) z / (1 + uᵀz), unde z este soluția sistemului AᵀAz = u. Pentru B = I formula devine (I + uvᵀ)⁻¹ = I − uvᵀ/(1 + vᵀu).',
        en: 'The formula gives the inverse of a matrix after a rank-1 update: if B is invertible and 1 + vᵀB⁻¹u ≠ 0, then (B + uvᵀ)⁻¹ = B⁻¹ − B⁻¹uvᵀB⁻¹ / (1 + vᵀB⁻¹u). A system with the changed matrix is therefore solved with operations on vectors and with systems that have the old matrix, without a new factorization. It is used for recursive least squares: when a new measurement arrives, with row uᵀ and value β, and the columns of A are linearly independent, the old solution x is corrected to x + (β − uᵀx) z / (1 + uᵀz), where z is the solution of the system AᵀAz = u. For B = I the formula becomes (I + uvᵀ)⁻¹ = I − uvᵀ/(1 + vᵀu).',
      },
      formula: '(B + u v^T)^{-1} = B^{-1} - \\frac{B^{-1} u\\, v^T B^{-1}}{1 + v^T B^{-1} u}',
      exemplu: {
        ro: 'Pentru B = diag(2, 1), u = (1, 0), v = (1, 1): B⁻¹u = (1/2, 0), vᵀB⁻¹ = [1/2 1] și 1 + vᵀB⁻¹u = 3/2, deci (B + uvᵀ)⁻¹ = diag(1/2, 1) − (2/3) · [1/4 1/2; 0 0] = [1/3 −1/3; 0 1]. Verificare: B + uvᵀ = [3 1; 0 1], iar [3 1; 0 1] · [1/3 −1/3; 0 1] = I.',
        en: 'For B = diag(2, 1), u = (1, 0), v = (1, 1): B⁻¹u = (1/2, 0), vᵀB⁻¹ = [1/2 1] and 1 + vᵀB⁻¹u = 3/2, so (B + uvᵀ)⁻¹ = diag(1/2, 1) − (2/3) · [1/4 1/2; 0 0] = [1/3 −1/3; 0 1]. Check: B + uvᵀ = [3 1; 0 1], and [3 1; 0 1] · [1/3 −1/3; 0 1] = I.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'IV', titlu: 'Cmmp recursiv - filtru Kalman' },
          scrie: {
            ro: '"Sherman-Morisson formula".',
            en: '"Sherman-Morisson formula".',
          },
          corect: {
            ro: 'Numele se scrie Morrison: formula Sherman-Morrison.',
            en: 'The name is spelled Morrison: the Sherman-Morrison formula.',
          },
        },
        {
          loc: { doc: 'slide', curs: 'IV', titlu: 'Cmmp recursiv - filtru Kalman cont.' },
          scrie: {
            ro: 'Din "AᵀAz = u" rezultă "z = (AᵀA)⁻¹Aᵀu".',
            en: 'From "AᵀAz = u" it follows that "z = (AᵀA)⁻¹Aᵀu".',
          },
          corect: {
            ro: 'Soluția sistemului AᵀAz = u este z = (AᵀA)⁻¹u. Vectorul u este din Rⁿ, iar produsul Aᵀu cere un vector din Rᵐ.',
            en: 'The solution of the system AᵀAz = u is z = (AᵀA)⁻¹u. The vector u is in Rⁿ, and the product Aᵀu needs a vector in Rᵐ.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'IV', titlu: 'Cmmp recursiv - filtru Kalman' },
        { doc: 'slide', curs: 'IV', titlu: 'Cmmp recursiv - filtru Kalman cont.' },
        { doc: 'seminar', nr: 2, loc: 'Problema 2.7' },
      ],
      cere: ['actualizare_rang1', 'produs_exterior', 'identitate', 'unitate_plus_rang1', 'gramian', 'cmmp', 'nesingulara'],
    },
  ],
}

export default grup

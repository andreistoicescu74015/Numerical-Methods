import { EXEMPLUL } from './_sursa'
import type { GrupNotiuni } from './_tipuri'

const grup: GrupNotiuni = {
  id: 'calcul_dvs',
  ordine: 77,
  titlu: { ro: 'Calculul DVS', en: 'Computing the SVD' },
  notiuni: [
    {
      id: 'gramian_dvs',
      grup: 'calcul_dvs',
      titlu: { ro: 'De ce nu se formează AᵀA la calculul DVS', en: 'Why AᵀA is not formed when computing the SVD' },
      text: {
        ro: 'Valorile singulare s-ar putea calcula ca rădăcini pătrate ale valorilor proprii ale lui AᵀA, cu algoritmul QR simetric, dar calea aceasta poate pierde valorile singulare mici. Valorile proprii ale lui AᵀA sunt pătratele valorilor singulare, iar elementele lui AᵀA, care pot fi de mărimea lui σ_1², se memorează cu o eroare de rotunjire proporțională cu mărimea lor. Pătratul unei valori singulare mici față de σ_1 poate fi mai mic decât această eroare; valoarea se pierde atunci, deși din A se poate calcula bine. În dublă precizie, cu aproximativ 16 cifre, o valoare singulară de 10⁻⁴ σ_1 calculată astfel poate rămâne cu doar 8 cifre corecte, iar una sub ≈ 10⁻⁸ σ_1 cu niciuna. Din același motiv nu se formează gramianul nici la cele mai mici pătrate: numărul de condiționare al lui AᵀA este pătratul celui al lui A. Algoritmul DVS folosește doar transformări ortogonale aplicate direct lui A.',
        en: 'The singular values could be computed as the square roots of the eigenvalues of AᵀA, with the symmetric QR algorithm, but this way can lose the small singular values. The eigenvalues of AᵀA are the squares of the singular values, and the entries of AᵀA, which can be of the size of σ_1², are stored with a rounding error proportional to their size. The square of a singular value that is small compared with σ_1 can be smaller than this error; the value is then lost, although it can be computed well from A. In double precision, with about 16 digits, a singular value of 10⁻⁴ σ_1 computed in this way may keep only 8 correct digits, and one below ≈ 10⁻⁸ σ_1 none. For the same reason the Gramian is not formed in least squares either: the condition number of AᵀA is the square of that of A. The SVD algorithm uses only orthogonal transformations applied directly to A.',
      },
      formula: 'A = \\begin{bmatrix} 1 & 1 \\\\ 0.001 & 0 \\\\ 0 & 0.001 \\end{bmatrix}, \\qquad A^T A = \\begin{bmatrix} 1.000001 & 1 \\\\ 1 & 1.000001 \\end{bmatrix}, \\qquad \\sigma(A) = \\{\\sqrt{2.000001},\\; 0.001\\}',
      exemplu: {
        ro: 'A = [1 1; 0.001 0; 0 0.001] are valorile singulare √2.000001 ≈ 1.4142 și 0.001, iar AᵀA = [1.000001 1; 1 1.000001]. Cu o mantisă de 6 cifre zecimale, numărate de la prima cifră nenulă, elementele lui A se memorează exact, dar 1.000001 se memorează ca 1.00000. AᵀA devine [1 1; 1 1], cu valorile proprii 2 și 0, iar valorile singulare calculate ar fi √2 și 0: valoarea 0.001 s-a pierdut.',
        en: 'A = [1 1; 0.001 0; 0 0.001] has the singular values √2.000001 ≈ 1.4142 and 0.001, and AᵀA = [1.000001 1; 1 1.000001]. With a mantissa of 6 decimal digits, counted from the first nonzero digit, the entries of A are stored exactly, but 1.000001 is stored as 1.00000. AᵀA becomes [1 1; 1 1], with the eigenvalues 2 and 0, and the computed singular values would be √2 and 0: the value 0.001 has been lost.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'VI', titlu: 'Algoritmul DVS' },
          scrie: {
            ro: '"avand spectrul λ(A) = {2, 0}, si deci mult diferit de σ(A) = {√2.000001, 0.001}".',
            en: '"avand spectrul λ(A) = {2, 0}, si deci mult diferit de σ(A) = {√2.000001, 0.001}" (with the spectrum λ(A) = {2, 0}, so very different from σ(A) = {√2.000001, 0.001}).',
          },
          corect: {
            ro: '{2, 0} este spectrul matricei AᵀA rotunjite, nu al lui A, care este de tip 3 × 2. Valorile singulare calculate din el sunt radicalii lui, √2 și 0: prima iese bine, iar 0.001 se pierde.',
            en: '{2, 0} is the spectrum of the rounded AᵀA, not of A, which is of type 3 × 2. The singular values computed from it are its square roots, √2 and 0: the first comes out well, and 0.001 is lost.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'VI', titlu: 'Algoritmul DVS' },
        { doc: 'carte', loc: 'secțiunea 5.3' },
        { doc: 'carte', loc: 'Exemplul 5.3' },
        { doc: 'laborator', nr: 6, loc: 'secțiunea 6.1.1' },
        { doc: 'slide', curs: 'VI', titlu: 'Algoritmul DVS', pentru: EXEMPLUL },
      ],
      cere: ['valori_proprii_dvs', 'gramian', 'qr_simetric', 'rotunjire', 'precizia_masinii', 'conditionare'],
    },
    {
      id: 'algoritm_dvs',
      grup: 'calcul_dvs',
      titlu: { ro: 'Algoritmul DVS (Golub-Kahan)', en: 'The SVD algorithm (Golub-Kahan)' },
      text: {
        ro: 'Algoritmul DVS, propus de Golub și Kahan în 1965, calculează valorile singulare fără a forma AᵀA. El construiește un șir de matrice ortogonal echivalente cu A care tinde la o matrice diagonală și are două etape. Prima: A se aduce, cu reflectori aplicați la stânga și la dreapta, la forma superior bidiagonală J; este un calcul direct, cu un număr fix de pași. A doua: J se aduce iterativ la forma diagonală, prin pași care fac elementele de deasupra diagonalei să tindă la 0; elementele diagonale tind, până la semn și ordine, la valorile singulare. Șirul J_k este ales astfel încât matricele T_k = J_kᵀJ_k să fie, până la semnele elementelor de lângă diagonală, cele ale algoritmului QR simetric cu deplasare implicită pornit din JᵀJ, matrice tridiagonală cu aceleași valori proprii ca AᵀA. Algoritmul DVS este deci o formă ascunsă a algoritmului QR simetric, iar convergența lui rezultă din convergența acestuia. Etapa a doua este un proces infinit, oprit când aproximarea este acceptabilă: în general, valorile singulare ale unei matrice cu min(m, n) > 4 nu se pot calcula printr-un număr finit de operații aritmetice și extrageri de radical. Costul depinde de numărul de pași, deci se estimează: pentru m ≥ n, ≈ 4mn² − 4n³/3 flopi, cât prima etapă, când se cer doar valorile singulare, și ≈ 4m²n + 8mn² + 8n³ când se formează și U și V. Pentru o matrice pătrată înseamnă ≈ 8n³/3, respectiv ≈ 20n³.',
        en: 'The SVD algorithm, proposed by Golub and Kahan in 1965, computes the singular values without forming AᵀA. It builds a sequence of matrices orthogonally equivalent to A that tends to a diagonal matrix, and it has two stages. First: A is brought, with reflectors applied on the left and on the right, to the upper bidiagonal form J; this is a direct computation, with a fixed number of steps. Second: J is brought iteratively to diagonal form, by steps that make the entries above the diagonal tend to 0; the diagonal entries tend, up to sign and order, to the singular values. The sequence J_k is chosen so that the matrices T_k = J_kᵀJ_k are, up to the signs of the entries next to the diagonal, those of the symmetric QR algorithm with implicit shift started from JᵀJ, a tridiagonal matrix with the same eigenvalues as AᵀA. The SVD algorithm is thus a hidden form of the symmetric QR algorithm, and its convergence follows from the convergence of that one. The second stage is an infinite process, stopped when the approximation is acceptable: in general, the singular values of a matrix with min(m, n) > 4 cannot be computed by a finite number of arithmetic operations and root extractions. The cost depends on the number of steps, so it is estimated: for m ≥ n, ≈ 4mn² − 4n³/3 flops, that of the first stage, when only the singular values are asked for, and ≈ 4m²n + 8mn² + 8n³ when U and V are formed too. For a square matrix this means ≈ 8n³/3 and ≈ 20n³, in this order.',
      },
      formula: 'J = J_1,\\; J_2,\\; \\dots,\\; J_k,\\; \\dots \\;\\to\\; \\mathrm{diag}(d_1, \\dots, d_n), \\quad \\{|d_1|, \\dots, |d_n|\\} = \\{\\sigma_1, \\dots, \\sigma_n\\}, \\qquad T_k = J_k^T J_k',
      exemplu: {
        ro: 'Pentru J cu diagonala f = (3, 2, 1) și supradiagonala g = (1, 1): după 1, 2 și 3 pași DVS, |g_2| este 0.087, 0.0000072 și sub 10⁻¹⁵, iar ultimul element diagonal ajunge la 0.8596, cea mai mică valoare singulară. În același timp |g_1| scade mai încet: 0.364, 0.142, 0.054. După ce g_2 este pus 0, algoritmul continuă pe blocul rămas, de ordin 2.',
        en: 'For J with the diagonal f = (3, 2, 1) and the superdiagonal g = (1, 1): after 1, 2 and 3 SVD steps, |g_2| is 0.087, 0.0000072 and below 10⁻¹⁵, and the last diagonal entry reaches 0.8596, the smallest singular value. Meanwhile |g_1| decreases more slowly: 0.364, 0.142, 0.054. After g_2 is set to 0, the algorithm goes on with the remaining block, of order 2.',
      },
      sursa: [
        { doc: 'slide', curs: 'VI', titlu: 'Algoritmul DVS' },
        { doc: 'slide', curs: 'VI', titlu: 'Algoritmul DVS - etapa iterativa' },
        { doc: 'slide', curs: 'VI', titlu: 'Algoritmul DVS - un pas DVS in faza iterativa' },
        { doc: 'carte', loc: 'secțiunea 5.3' },
        { doc: 'carte', loc: 'tabelul 5.1', pentru: { ro: 'Costul', en: 'The cost' } },
        { doc: 'seminar', nr: 5, loc: 'secțiunea 5.1' },
        { doc: 'seminar', nr: 5, loc: 'Problema 5.7' },
        { doc: 'laborator', nr: 6, loc: 'secțiunea 6.3' },
      ],
      cere: ['dvs', 'echivalenta_ortogonala', 'gramian_dvs', 'bidiagonala', 'qr_simetric', 'calcul_iterativ_proprii', 'metode_iterative'],
    },
    {
      id: 'bidiagonalizare',
      grup: 'calcul_dvs',
      titlu: { ro: 'Reducerea la forma bidiagonală (algoritmul JQ)', en: 'Reduction to bidiagonal form (algorithm JQ)' },
      text: {
        ro: 'Orice matrice A de tip m × n se poate aduce la forma superior bidiagonală J = UᵀAV, cu U și V ortogonale, printr-un număr finit de operații. Pentru m ≥ n se lucrează alternativ pe coloane și pe linii: la pasul k, un reflector U_k aplicat la stânga anulează elementele de sub diagonală din coloana k, apoi, dacă k < n − 1, un reflector V_(k+1) aplicat la dreapta anulează elementele din linia k aflate la dreapta supradiagonalei. V_(k+1) nu atinge primele k coloane, deci nu strică zerourile abia create; dacă ar acționa și asupra coloanei k, ca să anuleze toată linia de după diagonală, le-ar strica, de aceea rămâne o supradiagonală. J are valorile singulare ale lui A și se memorează prin doi vectori: f, diagonala, cu n elemente, și g, supradiagonala, cu n − 1 elemente. Algoritmul se numește JQ, are p = min(m − 1, n) pași și costă ≈ 4mn² − 4n³/3 flopi când U și V nu se formează. U și V se formează la sfârșit, înmulțind reflectorii în ordine inversă. Pentru m < n, algoritmul se aplică matricei Aᵀ; din DVS a ei, Aᵀ = UΣVᵀ, rezultă A = VΣᵀUᵀ, deci U și V își schimbă locurile.',
        en: 'Every matrix A of type m × n can be brought to the upper bidiagonal form J = UᵀAV, with U and V orthogonal, by a finite number of operations. For m ≥ n one works alternately on columns and on rows: at step k, a reflector U_k applied on the left annihilates the entries below the diagonal in column k, then, if k < n − 1, a reflector V_(k+1) applied on the right annihilates the entries of row k to the right of the superdiagonal. V_(k+1) does not touch the first k columns, so it does not destroy the zeros just created; if it also acted on column k, in order to annihilate the whole row after the diagonal, it would destroy them, which is why a superdiagonal remains. J has the singular values of A and is stored as two vectors: f, the diagonal, with n entries, and g, the superdiagonal, with n − 1 entries. The algorithm is called JQ, takes p = min(m − 1, n) steps and costs ≈ 4mn² − 4n³/3 flops when U and V are not formed. U and V are formed at the end, by multiplying the reflectors in reverse order. For m < n, the algorithm is applied to the matrix Aᵀ; from its SVD, Aᵀ = UΣVᵀ, one gets A = VΣᵀUᵀ, so U and V change places.',
      },
      formula: 'J = U^T A V = \\begin{bmatrix} J_1 \\\\ 0 \\end{bmatrix}, \\qquad J_1 = \\begin{bmatrix} f_1 & g_1 & & \\\\ & f_2 & \\ddots & \\\\ & & \\ddots & g_{n-1} \\\\ & & & f_n \\end{bmatrix}, \\qquad U = U_1 U_2 \\cdots U_p, \\quad V = V_2 V_3 \\cdots V_{n-1}',
      exemplu: {
        ro: 'Pentru A = [3 1; 4 2] este un singur pas: reflectorul care duce prima coloană, (3, 4), în (−5, 0) dă J = U_1A = [−5 −2.2; 0 0.4], deci f = (−5, 0.4) și g = (−2.2). A și J au aceleași valori singulare, 5.465 și 0.366. Semnul lui f_1 se corectează la sfârșitul algoritmului DVS.',
        en: 'For A = [3 1; 4 2] there is a single step: the reflector that takes the first column, (3, 4), to (−5, 0) gives J = U_1A = [−5 −2.2; 0 0.4], so f = (−5, 0.4) and g = (−2.2). A and J have the same singular values, 5.465 and 0.366. The sign of f_1 is corrected at the end of the SVD algorithm.',
      },
      sursa: [
        { doc: 'slide', curs: 'VI', titlu: 'Algoritmul DVS - reducerea la forma bidiagonala' },
        { doc: 'carte', loc: 'Teorema 5.8' },
        { doc: 'carte', loc: 'Algoritmul 5.1' },
        { doc: 'laborator', nr: 6, loc: 'secțiunea 6.3' },
        { doc: 'laborator', nr: 6, loc: 'Algoritmul 6.4' },
      ],
      cere: ['bidiagonala', 'reflector', 'qr', 'echivalenta_ortogonala', 'dvs'],
    },
    {
      id: 'tridiagonala_jtj',
      grup: 'calcul_dvs',
      titlu: { ro: 'Matricea T = JᵀJ și ireductibilitatea', en: 'The matrix T = JᵀJ and irreducibility' },
      text: {
        ro: 'Pentru J superior bidiagonală, dată prin vectorii f și g, matricea T = JᵀJ este tridiagonală, simetrică și pozitiv semidefinită: pe diagonală are t_11 = f_1² și t_ii = f_i² + g_(i−1)², iar lângă diagonală t_(i,i+1) = t_(i+1,i) = f_ig_i. Aici f și g sunt diagonala și supradiagonala lui J; la algoritmul QR simetric aceleași litere notează diagonala și subdiagonala matricei tridiagonale. Valorile proprii ale lui T sunt pătratele valorilor singulare ale lui J. Este matricea pe care ar lucra algoritmul QR simetric dacă s-ar forma AᵀA; algoritmul DVS nu o formează, ci folosește din ea doar câteva elemente, scrise direct cu f și g. T este ireductibilă, adică nu se desface în blocuri independente, exact când toate produsele f_ig_i, i = 1 : n − 1, sunt nenule; de aceea un pas DVS se aplică doar unei părți a lui J în care toate elementele g_i și toate elementele f_i, în afară eventual de ultimul, sunt nenule. O matrice tridiagonală simetrică ireductibilă are toate valorile proprii distincte; deci, dacă J are două valori singulare egale, atunci f sau g are un element nul.',
        en: 'For an upper bidiagonal J, given by the vectors f and g, the matrix T = JᵀJ is tridiagonal, symmetric and positive semidefinite: on the diagonal it has t_11 = f_1² and t_ii = f_i² + g_(i−1)², and next to the diagonal t_(i,i+1) = t_(i+1,i) = f_ig_i. Here f and g are the diagonal and the superdiagonal of J; in the symmetric QR algorithm the same letters denote the diagonal and the subdiagonal of the tridiagonal matrix. The eigenvalues of T are the squares of the singular values of J. It is the matrix on which the symmetric QR algorithm would work if AᵀA were formed; the SVD algorithm does not form it, but uses only a few of its entries, written directly with f and g. T is irreducible, that is it does not split into independent blocks, exactly when all the products f_ig_i, i = 1 : n − 1, are nonzero; this is why an SVD step is applied only to a part of J in which all the entries g_i and all the entries f_i, except possibly the last, are nonzero. An irreducible symmetric tridiagonal matrix has all its eigenvalues distinct; so, if J has two equal singular values, then f or g has a zero entry.',
      },
      formula: 'T = J^T J, \\qquad t_{11} = f_1^2, \\quad t_{ii} = f_i^2 + g_{i-1}^2, \\quad t_{i,i+1} = t_{i+1,i} = f_i\\, g_i, \\qquad \\lambda_i(T) = \\sigma_i^2(J)',
      exemplu: {
        ro: 'Pentru f = (2, 1) și g = (1): J = [2 1; 0 1] și T = [4 2; 2 2], cu t_22 = f_2² + g_1² = 2 și t_12 = f_1g_1 = 2. Valorile proprii ale lui T sunt 3 ± √5, adică 5.236 și 0.764, iar valorile singulare ale lui J sunt rădăcinile lor pătrate, 2.288 și 0.874.',
        en: 'For f = (2, 1) and g = (1): J = [2 1; 0 1] and T = [4 2; 2 2], with t_22 = f_2² + g_1² = 2 and t_12 = f_1g_1 = 2. The eigenvalues of T are 3 ± √5, that is 5.236 and 0.764, and the singular values of J are their square roots, 2.288 and 0.874.',
      },
      sursa: [
        { doc: 'slide', curs: 'VI', titlu: 'Algoritmul DVS' },
        { doc: 'slide', curs: 'VI', titlu: 'Algoritmul DVS - etapa iterativa' },
        { doc: 'slide', curs: 'VI', titlu: 'Algoritmul DVS - un pas DVS in faza iterativa' },
        { doc: 'carte', loc: 'relațiile (5.77)-(5.79)' },
        { doc: 'seminar', nr: 5, loc: 'Problema 5.8' },
      ],
      cere: ['bidiagonala', 'bidiagonalizare', 'valori_proprii_dvs', 'tridiagonala_simetrica', 'ireductibila', 'semidefinita'],
    },
    {
      id: 'deplasare_dvs',
      grup: 'calcul_dvs',
      titlu: { ro: 'Deplasarea Wilkinson pentru un pas DVS', en: 'The Wilkinson shift for an SVD step' },
      text: {
        ro: 'Deplasarea μ a unui pas DVS are rolul deplasării din algoritmul QR simetric, aplicat matricei T = JᵀJ. Cea mai simplă alegere este ultimul element diagonal, μ = t_nn = g_(n−1)² + f_n². Se folosește însă deplasarea Wilkinson: valoarea proprie cea mai apropiată de t_nn a blocului 2 × 2 din colțul din dreapta jos al lui T, [α β; β γ], cu α = g_(n−2)² + f_(n−1)², β = f_(n−1)g_(n−1) și γ = g_(n−1)² + f_n². Cu δ = (α − γ)/2 și η = β², ea este μ = γ + δ − sgn(δ)√(δ² + η). Se calculează în forma egală μ = γ − η/(δ + sgn(δ)√(δ² + η)), care evită scăderea numerelor |δ| și √(δ² + η), apropiate când η este mic față de δ². Aici sgn(δ) este semnul lui δ, iar sgn(0) = 1; pentru δ = 0 cele două valori proprii ale blocului sunt la fel de aproape de γ. Numitorul nu este 0, pentru că într-un bloc ireductibil η > 0. Formula folosește g_(n−2), deci cere un bloc cu cel puțin trei elemente diagonale; pentru un bloc 2 × 2 se calculează direct DVS a blocului.',
        en: 'The shift μ of an SVD step plays the part of the shift in the symmetric QR algorithm, applied to the matrix T = JᵀJ. The simplest choice is the last diagonal entry, μ = t_nn = g_(n−1)² + f_n². The shift used, however, is the Wilkinson shift: the eigenvalue closest to t_nn of the 2 × 2 block in the bottom right corner of T, [α β; β γ], with α = g_(n−2)² + f_(n−1)², β = f_(n−1)g_(n−1) and γ = g_(n−1)² + f_n². With δ = (α − γ)/2 and η = β², it is μ = γ + δ − sgn(δ)√(δ² + η). It is computed in the equal form μ = γ − η/(δ + sgn(δ)√(δ² + η)), which avoids subtracting the numbers |δ| and √(δ² + η), close to each other when η is small compared with δ². Here sgn(δ) is the sign of δ, and sgn(0) = 1; for δ = 0 the two eigenvalues of the block are equally close to γ. The denominator is not 0, because in an irreducible block η > 0. The formula uses g_(n−2), so it needs a block with at least three diagonal entries; for a 2 × 2 block the SVD of the block is computed directly.',
      },
      formula: '\\delta = \\frac{g_{n-2}^2 + f_{n-1}^2 - g_{n-1}^2 - f_n^2}{2}, \\qquad \\eta = f_{n-1}^2\\, g_{n-1}^2, \\qquad \\mu = g_{n-1}^2 + f_n^2 - \\frac{\\eta}{\\delta + \\mathrm{sgn}(\\delta)\\sqrt{\\delta^2 + \\eta}}, \\qquad \\mathrm{sgn}(0) = 1',
      exemplu: {
        ro: 'Pentru f = (3, 2, 1) și g = (1, 1): α = 5, β = 2, γ = 2, deci δ = 1.5, η = 4, √(δ² + η) = 2.5 și μ = 2 − 4/4 = 1. Blocul [5 2; 2 2] are valorile proprii 6 și 1, iar cea mai apropiată de γ = 2 este 1. Pentru f = (1, 1, 1) și g = (1, 1): α = γ = 2, deci δ = 0, η = 1 și μ = 2 − 1/1 = 1; blocul [2 1; 1 2] are valorile proprii 3 și 1, amândouă la distanța 1 de γ.',
        en: 'For f = (3, 2, 1) and g = (1, 1): α = 5, β = 2, γ = 2, hence δ = 1.5, η = 4, √(δ² + η) = 2.5 and μ = 2 − 4/4 = 1. The block [5 2; 2 2] has the eigenvalues 6 and 1, and the one closest to γ = 2 is 1. For f = (1, 1, 1) and g = (1, 1): α = γ = 2, hence δ = 0, η = 1 and μ = 2 − 1/1 = 1; the block [2 1; 1 2] has the eigenvalues 3 and 1, both at distance 1 from γ.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'VI', titlu: 'Algoritmul DVS - un pas DVS in faza iterativa' },
          scrie: {
            ro: '"μ = g_(n−1)² + f_n² + η/(δ + sgn(δ)√(δ² + η))". La fel scrie cartea cursului.',
            en: '"μ = g_(n−1)² + f_n² + η/(δ + sgn(δ)√(δ² + η))". The course book writes the same.',
          },
          corect: {
            ro: 'Ultimul termen se scade. Pentru f = (3, 2, 1) și g = (1, 1), blocul [5 2; 2 2] are valorile proprii 6 și 1: cu minus iese 1, cu plus iese 3, care nu este o valoare proprie.',
            en: 'The last term is subtracted. For f = (3, 2, 1) and g = (1, 1), the block [5 2; 2 2] has the eigenvalues 6 and 1: the minus sign gives 1, the plus sign gives 3, which is not an eigenvalue.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'VI', titlu: 'Algoritmul DVS - un pas DVS in faza iterativa' },
        { doc: 'carte', loc: 'relațiile (5.80)-(5.83)' },
        { doc: 'carte', loc: 'Algoritmul 5.2' },
      ],
      cere: ['tridiagonala_jtj', 'deplasare_wilkinson', 'valoare_proprie'],
    },
    {
      id: 'pas_dvs',
      grup: 'calcul_dvs',
      titlu: { ro: 'Un pas DVS (Golub-Kahan)', en: 'One SVD step (Golub-Kahan)' },
      text: {
        ro: 'Un pas DVS transformă matricea bidiagonală J, pentru care T = JᵀJ este ireductibilă, într-o matrice bidiagonală J′ cu aceleași valori singulare, astfel încât J′ᵀJ′ să fie, până la semnele elementelor de lângă diagonală, matricea pe care ar da-o un pas QR simetric cu deplasarea μ aplicat lui T. Pasul are patru părți. Întâi se calculează deplasarea μ. Apoi se ia vectorul w = (f_1² − μ, f_1g_1), adică primele două elemente ale primei coloane a lui T − μI, și se calculează rotația de ordin 2, P̃_12, pentru care a doua componentă a lui P̃_12ᵀw este 0. Rotația se aplică la dreapta, K = JP_12, cu P_12 = diag(P̃_12, I_(n−2)): ea amestecă primele două coloane și strică forma bidiagonală într-un singur loc, poziția (2, 1). În sfârșit, un șir de rotații aplicate alternativ la stânga și la dreapta reface forma bidiagonală. Rotațiile au blocul [c s; −s c] din noțiunea despre rotația Givens, dar la stânga se aplică transpusele lor; de aceea c = w_1/r și s = −w_2/r, cu r = ‖w‖: semnul lui s este opus celui de acolo. Deplasarea este "implicită": nici T, nici T − μI nu se formează, iar μ apare doar în prima rotație. Calculele se fac pe vectorii f și g.',
        en: 'An SVD step turns the bidiagonal matrix J, for which T = JᵀJ is irreducible, into a bidiagonal matrix J′ with the same singular values, such that J′ᵀJ′ is, up to the signs of the entries next to the diagonal, the matrix that a symmetric QR step with the shift μ applied to T would give. The step has four parts. First the shift μ is computed. Then one takes the vector w = (f_1² − μ, f_1g_1), that is the first two entries of the first column of T − μI, and computes the rotation of order 2, P̃_12, for which the second component of P̃_12ᵀw is 0. The rotation is applied on the right, K = JP_12, with P_12 = diag(P̃_12, I_(n−2)): it mixes the first two columns and breaks the bidiagonal form in a single place, position (2, 1). Finally, a sequence of rotations applied alternately on the left and on the right restores the bidiagonal form. The rotations have the block [c s; −s c] of the notion on the Givens rotation, but on the left their transposes are applied; this is why c = w_1/r and s = −w_2/r, with r = ‖w‖: the sign of s is opposite to the one there. The shift is "implicit": neither T nor T − μI is formed, and μ appears only in the first rotation. The computations are done on the vectors f and g.',
      },
      formula: "w = \\begin{bmatrix} f_1^2 - \\mu \\\\ f_1 g_1 \\end{bmatrix}, \\quad \\tilde{P}_{12}^T w = \\begin{bmatrix} \\|w\\| \\\\ 0 \\end{bmatrix}, \\quad P_{12} = \\mathrm{diag}(\\tilde{P}_{12},\\, I_{n-2}), \\qquad K = J P_{12}, \\qquad J' = U_{n-1}^T \\cdots U_1^T\\, K\\, V_2 \\cdots V_{n-1}",
      exemplu: {
        ro: 'Pentru f = (2, 1) și g = (1): T = [4 2; 2 2], deplasarea este valoarea proprie 0.764 a lui T, iar w = (4 − 0.764, 2) = (3.236, 2). După rotația la dreapta și o rotație la stânga, g_1 = 0 și f = (2.288, 0.874), valorile singulare ale lui J: când deplasarea este chiar o valoare proprie a lui T, ultimul element supradiagonal se anulează dintr-un singur pas.',
        en: 'For f = (2, 1) and g = (1): T = [4 2; 2 2], the shift is the eigenvalue 0.764 of T, and w = (4 − 0.764, 2) = (3.236, 2). After the rotation on the right and one rotation on the left, g_1 = 0 and f = (2.288, 0.874), the singular values of J: when the shift is exactly an eigenvalue of T, the last superdiagonal entry is annihilated in a single step.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'VI', titlu: 'Algoritmul DVS - un pas DVS in faza iterativa' },
          scrie: {
            ro: '"P_12 = diag(P̃_12, I_(m−2))". La fel scrie cartea cursului.',
            en: '"P_12 = diag(P̃_12, I_(m−2))". The course book writes the same.',
          },
          corect: {
            ro: 'P_12 = diag(P̃_12, I_(n−2)): rotația se aplică la dreapta, K = JP_12, iar J are n coloane.',
            en: 'P_12 = diag(P̃_12, I_(n−2)): the rotation is applied on the right, K = JP_12, and J has n columns.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'VI', titlu: 'Algoritmul DVS - etapa iterativa' },
        { doc: 'slide', curs: 'VI', titlu: 'Algoritmul DVS - un pas DVS in faza iterativa' },
        { doc: 'carte', loc: 'secțiunea 5.3.2' },
        { doc: 'carte', loc: 'Algoritmul 5.2' },
      ],
      cere: ['algoritm_dvs', 'tridiagonala_jtj', 'deplasare_dvs', 'pas_qr_simetric', 'vector_deplasare', 'rotatie', 'proceduri_hr_gr'],
    },
    {
      id: 'refacere_bidiagonala',
      grup: 'calcul_dvs',
      titlu: { ro: 'Refacerea formei bidiagonale (JQ adaptat)', en: 'Restoring the bidiagonal form (adapted JQ)' },
      text: {
        ro: 'În pasul DVS, după înmulțirea la dreapta cu prima rotație, K = JP_12, matricea are un singur element nenul în afara formei bidiagonale, în poziția (2, 1). El se elimină cu un șir de rotații: fiecare anulează elementul aflat în afara formei bidiagonale și face nenul altul, mai aproape de colțul din dreapta jos, iar ultima nu mai face nenul niciunul. Pentru k = 1 : n − 1, transpusa unei rotații U_k, în planul (k, k + 1), aplicată la stânga anulează elementul (k + 1, k). Dacă k < n − 1, ea face nenul elementul (k, k + 2); o rotație V_(k+1), în planul (k + 1, k + 2), aplicată la dreapta îl anulează pe acesta, dar face nenul elementul (k + 2, k + 1), care va fi anulat la pasul următor. Sunt n − 1 rotații la stânga și n − 2 la dreapta. Procedura se numește algoritmul JQ adaptat: este bidiagonalizarea unei matrice care este deja aproape bidiagonală, de aceea ajung rotații în locul reflectorilor. Rotațiile V_2, ..., V_(n−1) nu ating prima coloană, deci prima coloană a produsului P_12V_2···V_(n−1) este cea a lui P_12; din acest motiv, când T = JᵀJ este ireductibilă, rezultatul este, până la semne, cel al pasului QR simetric cu deplasarea μ.',
        en: 'In the SVD step, after the multiplication on the right by the first rotation, K = JP_12, the matrix has a single nonzero entry outside the bidiagonal form, in position (2, 1). It is removed with a sequence of rotations: each one annihilates the entry outside the bidiagonal form and makes another one nonzero, closer to the lower right corner, and the last one makes none nonzero. For k = 1 : n − 1, the transpose of a rotation U_k, in the plane (k, k + 1), applied on the left annihilates entry (k + 1, k). If k < n − 1, it makes entry (k, k + 2) nonzero; a rotation V_(k+1), in the plane (k + 1, k + 2), applied on the right annihilates that one, but makes entry (k + 2, k + 1) nonzero, which will be annihilated at the next step. There are n − 1 rotations on the left and n − 2 on the right. The procedure is called the adapted JQ algorithm: it is the bidiagonalization of a matrix that is already almost bidiagonal, which is why rotations suffice in place of reflectors. The rotations V_2, ..., V_(n−1) do not touch the first column, so the first column of the product P_12V_2···V_(n−1) is that of P_12; for this reason, when T = JᵀJ is irreducible, the result is, up to signs, that of the symmetric QR step with the shift μ.',
      },
      formula: 'K = \\begin{bmatrix} \\times & \\times & & \\\\ + & \\times & \\times & \\\\ & & \\times & \\times \\\\ & & & \\times \\end{bmatrix}, \\quad U_1^T K = \\begin{bmatrix} \\times & \\times & + & \\\\ & \\times & \\times & \\\\ & & \\times & \\times \\\\ & & & \\times \\end{bmatrix}, \\quad U_1^T K V_2 = \\begin{bmatrix} \\times & \\times & & \\\\ & \\times & \\times & \\\\ & + & \\times & \\times \\\\ & & & \\times \\end{bmatrix}',
      exemplu: {
        ro: 'Pentru f = (3, 2, 1), g = (1, 1) și μ = 1: w = (8, 3), iar K = JP_12 are în poziția (2, 1) un element de mărime 0.702. După U_1 el este 0 și apare 0.217 în poziția (1, 3); după V_2 acesta este 0 și apare 0.596 în poziția (3, 2); U_2 îl anulează. Rezultatul, până la semne, este f = (3.237, 2.154, 0.860) și g = (0.364, 0.087).',
        en: 'For f = (3, 2, 1), g = (1, 1) and μ = 1: w = (8, 3), and K = JP_12 has in position (2, 1) an entry of size 0.702. After U_1 it is 0 and 0.217 appears in position (1, 3); after V_2 that one is 0 and 0.596 appears in position (3, 2); U_2 annihilates it. The result, up to signs, is f = (3.237, 2.154, 0.860) and g = (0.364, 0.087).',
      },
      sursa: [
        { doc: 'slide', curs: 'VI', titlu: 'Algoritmul DVS - un pas DVS in faza iterativa' },
        { doc: 'carte', loc: 'relațiile (5.88)-(5.90)' },
      ],
      cere: ['pas_dvs', 'rotatie', 'bidiagonala', 'bidiagonalizare', 'q_implicit'],
    },
    {
      id: 'bloc_ireductibil_dvs',
      grup: 'calcul_dvs',
      titlu: { ro: 'Anularea elementelor supradiagonale și blocul ireductibil', en: 'Zeroing the superdiagonal entries and the irreducible block' },
      text: {
        ro: 'În faza iterativă a algoritmului DVS elementele supradiagonale g_i ale matricei bidiagonale J tind la 0, dar în general nu ajung exact la 0. La fiecare iterație, un element supradiagonal neglijabil se pune 0, după criteriul |g_i| ≤ tol (|f_i| + |f_(i+1)|): se compară cu vecinii lui de pe diagonală, nu cu o constantă. Fiecare g_i = 0 desparte J în două blocuri bidiagonale, ale căror valori singulare se caută separat. Algoritmul împarte de aceea matricea curentă în trei părți: J_11, cu primele p linii și coloane; J_22, ireductibil, adică fără niciun element supradiagonal nul și fără niciun element diagonal nul în afară eventual de ultimul; J_33, cu ultimele q, deja diagonal. Numărul q se ia cât mai mare, iar p cât mai mic. Elementele lui g care leagă două părți vecine, g_p (dacă p > 0) și g_(n−q) (dacă q > 0), sunt 0. Pasul DVS se aplică doar blocului J_22, iar rotațiile lui schimbă doar coloanele corespunzătoare din U și V. Procesul se termină când toate elementele lui g au fost anulate, adică atunci când q = n − 1; numărul de pași este finit datorită deciziilor de anulare.',
        en: 'In the iterative phase of the SVD algorithm the superdiagonal entries g_i of the bidiagonal matrix J tend to 0, but in general they do not reach exactly 0. At every iteration, a negligible superdiagonal entry is set to 0, by the criterion |g_i| ≤ tol (|f_i| + |f_(i+1)|): it is compared with its neighbours on the diagonal, not with a constant. Every g_i = 0 splits J into two bidiagonal blocks, whose singular values are sought separately. The algorithm therefore divides the current matrix into three parts: J_11, with the first p rows and columns; J_22, irreducible, that is with no zero superdiagonal entry and no zero diagonal entry except possibly the last; J_33, with the last q, already diagonal. The number q is taken as large as possible, and p as small as possible. The entries of g that link two neighbouring parts, g_p (if p > 0) and g_(n−q) (if q > 0), are 0. The SVD step is applied only to the block J_22, and its rotations change only the corresponding columns of U and V. The process ends when all the entries of g have been annihilated, that is when q = n − 1; the number of steps is finite because of the zeroing decisions.',
      },
      formula: '|g_i| \\le \\mathit{tol}\\, (|f_i| + |f_{i+1}|) \\;\\Longrightarrow\\; g_i = 0, \\qquad J = \\begin{bmatrix} J_{11} & 0 & 0 \\\\ 0 & J_{22} & 0 \\\\ 0 & 0 & J_{33} \\\\ 0 & 0 & 0 \\end{bmatrix}, \\quad J_{11} \\in \\mathbb{R}^{p \\times p}, \\;\\; J_{33} \\in \\mathbb{R}^{q \\times q}',
      exemplu: {
        ro: 'Pentru f = (4, 3, 2, 1), g = (1, 10⁻¹², 0) și tol = 10⁻¹⁰: 10⁻¹² ≤ 10⁻¹⁰ · (3 + 2), deci g_2 se pune 0. Atunci q = 2, cu J_33 = diag(2, 1), p = 0, iar blocul pe care se mai lucrează este J_22 = [4 1; 0 3].',
        en: 'For f = (4, 3, 2, 1), g = (1, 10⁻¹², 0) and tol = 10⁻¹⁰: 10⁻¹² ≤ 10⁻¹⁰ · (3 + 2), so g_2 is set to 0. Then q = 2, with J_33 = diag(2, 1), p = 0, and the block still to be worked on is J_22 = [4 1; 0 3].',
      },
      greseli: [
        {
          loc: { doc: 'carte', loc: 'relația (5.97)' },
          scrie: {
            ro: '"g(n − q + 1 : n − 1) = 0, g_i ≠ 0, i = p + 1 : n − q".',
            en: '"g(n − q + 1 : n − 1) = 0, g_i ≠ 0, i = p + 1 : n − q".',
          },
          corect: {
            ro: 'Pentru q > 0, și g_(n−q) este 0, pentru că leagă J_22 de J_33: g(n − q : n − 1) = 0, iar g_i ≠ 0 pentru i = p + 1 : n − q − 1.',
            en: 'For q > 0, g_(n−q) is 0 too, because it links J_22 to J_33: g(n − q : n − 1) = 0, and g_i ≠ 0 for i = p + 1 : n − q − 1.',
          },
        },
        {
          loc: { doc: 'carte', loc: 'relația (5.99)' },
          scrie: {
            ro: '"diag(I_p, U_22, I_(m−p−q))ᴴJdiag(I_p, V_22, I_(n−p−q))".',
            en: '"diag(I_p, U_22, I_(m−p−q))ᴴJdiag(I_p, V_22, I_(n−p−q))".',
          },
          corect: {
            ro: 'Sunt diag(I_p, U_22, I_(m−n+q)) și diag(I_p, V_22, I_q): U_22 și V_22 au ordinul n − p − q, iar ordinele întregi trebuie să fie m și n.',
            en: 'They are diag(I_p, U_22, I_(m−n+q)) and diag(I_p, V_22, I_q): U_22 and V_22 have the order n − p − q, and the full orders must be m and n.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'VI', titlu: 'Algoritmul DVS' },
        { doc: 'carte', loc: 'Observația 5.6' },
        { doc: 'carte', loc: 'relațiile (5.91)-(5.92)' },
        { doc: 'carte', loc: 'relațiile (5.96)-(5.99)' },
      ],
      cere: ['pas_dvs', 'tridiagonala_jtj', 'bidiagonala', 'element_neglijabil', 'monitorizare_structurala', 'ireductibila', 'bloc'],
    },
    {
      id: 'rotatie_modificata',
      grup: 'calcul_dvs',
      titlu: { ro: 'Rotația modificată', en: 'The modified rotation' },
      text: {
        ro: 'O rotație obișnuită în planul (i, j), cu i < j, anulează componenta j a unui vector și lasă norma perechii, până la semn, în componenta i. Rotația modificată face invers: anulează componenta cu indicele mai mic, x_i, și pune norma în componenta j. Pentru x_i ≠ 0 se iau ρ = √(x_i² + x_j²), c = x_j/ρ și s = x_i/ρ; după aplicare, x_i = 0 și x_j = ρ. Dacă x_i = 0, nu este nimic de anulat și se ia c = 1, s = 0. Matricea P_ij are blocul [c s; −s c] din noțiunea despre rotația Givens, dar la stânga se aplică transpusa ei, P_ijᵀ. O variantă păstrează semnul lui x_j, când x_j ≠ 0: cu c = |x_j|/ρ și s = sgn(x_j) x_i/ρ, componenta j devine sgn(x_j) ρ; ea se folosește la tratarea unui zero de pe diagonala matricei bidiagonale. Prima variantă se folosește la aducerea unei matrice superior triunghiulare la forma bidiagonală: aplicată la stânga în planul (i, i + 1), anulează un element din linia i cu ajutorul liniei de sub ea. Ca orice rotație, rotația modificată este o matrice ortogonală, deci nu schimbă valorile singulare ale matricei căreia i se aplică.',
        en: 'An ordinary rotation in the plane (i, j), with i < j, annihilates component j of a vector and leaves the norm of the pair, up to sign, in component i. The modified rotation does the opposite: it annihilates the component with the smaller index, x_i, and puts the norm in component j. For x_i ≠ 0 one takes ρ = √(x_i² + x_j²), c = x_j/ρ and s = x_i/ρ; after it is applied, x_i = 0 and x_j = ρ. If x_i = 0, there is nothing to annihilate, and c = 1, s = 0 are taken. The matrix P_ij has the block [c s; −s c] of the notion on the Givens rotation, but on the left its transpose, P_ijᵀ, is applied. A variant keeps the sign of x_j, when x_j ≠ 0: with c = |x_j|/ρ and s = sgn(x_j) x_i/ρ, component j becomes sgn(x_j) ρ; it is used when treating a zero on the diagonal of the bidiagonal matrix. The first variant is used to bring an upper triangular matrix to bidiagonal form: applied on the left in the plane (i, i + 1), it annihilates an entry of row i with the help of the row below it. Like every rotation, the modified rotation is an orthogonal matrix, so it does not change the singular values of the matrix it is applied to.',
      },
      formula: '\\rho = \\sqrt{x_i^2 + x_j^2}, \\quad c = \\frac{x_j}{\\rho}, \\quad s = \\frac{x_i}{\\rho}, \\qquad P_{ij} = \\begin{bmatrix} c & s \\\\ -s & c \\end{bmatrix}, \\qquad P_{ij}^T \\begin{bmatrix} x_i \\\\ x_j \\end{bmatrix} = \\begin{bmatrix} c & -s \\\\ s & c \\end{bmatrix} \\begin{bmatrix} x_i \\\\ x_j \\end{bmatrix} = \\begin{bmatrix} 0 \\\\ \\rho \\end{bmatrix}',
      exemplu: {
        ro: 'Pentru x = (3, 4) în planul (1, 2): ρ = 5, c = 4/5 și s = 3/5, iar după aplicare x = (0, 5). Rotația obișnuită ar fi dat (5, 0). Pentru x = (3, −4), prima variantă dă (0, 5), iar cea care păstrează semnul lui x_2 dă (0, −5).',
        en: 'For x = (3, 4) in the plane (1, 2): ρ = 5, c = 4/5 and s = 3/5, and after it is applied x = (0, 5). The ordinary rotation would have given (5, 0). For x = (3, −4), the first variant gives (0, 5), and the one that keeps the sign of x_2 gives (0, −5).',
      },
      sursa: [
        { doc: 'seminar', nr: 5, loc: 'Problema 5.9' },
        { doc: 'carte', loc: 'relațiile (5.93)-(5.95)' },
      ],
      cere: ['rotatie', 'proceduri_hr_gr', 'ortogonala', 'norma'],
    },
    {
      id: 'zero_diagonal_dvs',
      grup: 'calcul_dvs',
      titlu: { ro: 'Zero pe diagonala matricei bidiagonale', en: 'A zero on the diagonal of the bidiagonal matrix' },
      text: {
        ro: 'Dacă în blocul pe care se lucrează un element diagonal f_i, altul decât ultimul, este 0, atunci t_(i,i+1) = f_ig_i = 0 și T = JᵀJ nu mai este ireductibilă, deși g_i este nenul: pasul DVS nu se poate aplica. Un zero pe diagonală arată că J are o valoare singulară nulă. Cazul se tratează cu un șir de rotații modificate, ale căror transpuse se aplică la stânga în planele (i, j), j = i + 1 : n: prima anulează g_i, elementul din poziția (i, i + 1), și face nenul elementul (i, i + 2), dacă i + 2 ≤ n; următoarele îl împing spre dreapta de-a lungul liniei i, până iese din matrice. Linia i devine nulă, iar J se desparte în două blocuri bidiagonale, ca atunci când g_i este neglijabil și se pune 0. Procedura este algoritmul TZD.',
        en: 'If in the block being worked on a diagonal entry f_i, other than the last, is 0, then t_(i,i+1) = f_ig_i = 0 and T = JᵀJ is no longer irreducible, although g_i is nonzero: the SVD step cannot be applied. A zero on the diagonal shows that J has a zero singular value. The case is treated with a sequence of modified rotations, whose transposes are applied on the left in the planes (i, j), j = i + 1 : n: the first annihilates g_i, the entry in position (i, i + 1), and makes entry (i, i + 2) nonzero, if i + 2 ≤ n; the next ones push it to the right along row i, until it leaves the matrix. Row i becomes zero, and J splits into two bidiagonal blocks, as when g_i is negligible and is set to 0. The procedure is algorithm TZD.',
      },
      formula: 'J = \\begin{bmatrix} \\times & \\times & & \\\\ & 0 & \\times & \\\\ & & \\times & \\times \\\\ & & & \\times \\end{bmatrix}, \\quad P_{23}^T J = \\begin{bmatrix} \\times & \\times & & \\\\ & 0 & 0 & + \\\\ & & \\times & \\times \\\\ & & & \\times \\end{bmatrix}, \\quad P_{24}^T P_{23}^T J = \\begin{bmatrix} \\times & \\times & & \\\\ & 0 & 0 & 0 \\\\ & & \\times & \\times \\\\ & & & \\times \\end{bmatrix}',
      exemplu: {
        ro: 'Pentru f = (1, 0, 1) și g = (1, 2), cu f_2 = 0: o singură rotație modificată în planul (2, 3) dă f_3 = √(2² + 1²) = √5 ≈ 2.236 și g_2 = 0. Linia 2 este acum nulă, iar valorile singulare se citesc pe blocuri: √2 din linia [1 1], √5 și 0.',
        en: 'For f = (1, 0, 1) and g = (1, 2), with f_2 = 0: a single modified rotation in the plane (2, 3) gives f_3 = √(2² + 1²) = √5 ≈ 2.236 and g_2 = 0. Row 2 is now zero, and the singular values are read block by block: √2 from the row [1 1], √5 and 0.',
      },
      sursa: [
        { doc: 'slide', curs: 'VI', titlu: 'Algoritmul DVS' },
        { doc: 'carte', loc: 'secțiunea 5.3.2' },
        { doc: 'carte', loc: 'Algoritmul 5.3' },
      ],
      cere: ['bloc_ireductibil_dvs', 'tridiagonala_jtj', 'rotatie_modificata', 'bidiagonala'],
    },
    {
      id: 'dvs_2x2',
      grup: 'calcul_dvs',
      titlu: { ro: 'Valorile singulare ale unei matrice 2 × 2', en: 'The singular values of a 2 × 2 matrix' },
      text: {
        ro: 'Pentru o matrice 2 × 2 valorile singulare se pot scrie printr-o formulă, pentru că AᵀA are un polinom caracteristic de gradul al doilea. Cu A = [α β; γ δ] și E = α² + β² + γ² + δ², pătratul normei Frobenius, numerele σ_1² și σ_2² sunt rădăcinile ecuației t² − Et + (det A)² = 0: suma lor este E, iar produsul lor este (det A)². De aici, pentru A nenulă, σ_1 = √((E + √(E² − 4(det A)²))/2) și σ_2 = |det A|/σ_1. În algoritmul DVS, un bloc ireductibil 2 × 2 este triunghiular, [f_1 g_1; 0 f_2], și pentru el DVS se calculează direct, în locul unui pas iterativ; atunci E = f_1² + g_1² + f_2² și det A = f_1f_2.',
        en: 'For a 2 × 2 matrix the singular values can be written by a formula, because AᵀA has a characteristic polynomial of degree two. With A = [α β; γ δ] and E = α² + β² + γ² + δ², the square of the Frobenius norm, the numbers σ_1² and σ_2² are the roots of the equation t² − Et + (det A)² = 0: their sum is E, and their product is (det A)². Hence, for a nonzero A, σ_1 = √((E + √(E² − 4(det A)²))/2) and σ_2 = |det A|/σ_1. In the SVD algorithm, an irreducible 2 × 2 block is triangular, [f_1 g_1; 0 f_2], and its SVD is computed directly, instead of an iterative step; then E = f_1² + g_1² + f_2² and det A = f_1f_2.',
      },
      formula: '\\sigma_1 = \\sqrt{\\frac{E + \\sqrt{E^2 - 4 (\\det A)^2}}{2}}, \\qquad \\sigma_2 = \\frac{|\\det A|}{\\sigma_1}, \\qquad E = \\alpha^2 + \\beta^2 + \\gamma^2 + \\delta^2 = \\|A\\|_F^2, \\quad A \\neq 0',
      exemplu: {
        ro: 'Pentru A = [1 2; 3 4]: E = 30 și det A = −2, deci σ_1 = √((30 + √884)/2) ≈ 5.465 și σ_2 = 2/5.465 ≈ 0.366.',
        en: 'For A = [1 2; 3 4]: E = 30 and det A = −2, hence σ_1 = √((30 + √884)/2) ≈ 5.465 and σ_2 = 2/5.465 ≈ 0.366.',
      },
      sursa: [
        { doc: 'seminar', nr: 5, loc: 'Problema 5.16' },
        { doc: 'carte', loc: 'Problema 5.2' },
      ],
      cere: ['dvs', 'valori_proprii_dvs', 'norme_dvs', 'determinant', 'bloc_ireductibil_dvs', 'polinom_caracteristic'],
    },
    {
      id: 'ordonare_dvs',
      grup: 'calcul_dvs',
      titlu: { ro: 'Semnele și ordonarea valorilor singulare', en: 'The signs and the ordering of the singular values' },
      text: {
        ro: 'Când faza iterativă a algoritmului DVS se încheie, J este diagonală, dar elementele ei f_i nu sunt încă valorile singulare: unele pot fi negative și, în general, nu sunt în ordine descrescătoare. Semnul se corectează înlocuind f_i cu −f_i și schimbând semnul coloanei i a lui V; produsul UJVᵀ rămâne același. Ordinea se obține prin permutări: de câte ori se schimbă între ele două elemente ale lui f, se schimbă și coloanele corespunzătoare din U și din V. O cale simplă este sortarea prin interschimbarea vecinilor (bubblesort).',
        en: 'When the iterative phase of the SVD algorithm ends, J is diagonal, but its entries f_i are not yet the singular values: some can be negative and, in general, they are not in decreasing order. The sign is corrected by replacing f_i with −f_i and changing the sign of column i of V; the product UJVᵀ stays the same. The order is obtained by permutations: whenever two entries of f are swapped, the corresponding columns of U and of V are swapped too. A simple way is sorting by swapping neighbours (bubblesort).',
      },
      formula: 'f_i < 0: \\;\\; f_i \\leftarrow -f_i, \\;\\; V(:, i) \\leftarrow -V(:, i); \\qquad f_j < f_{j+1}: \\;\\; f_j \\leftrightarrow f_{j+1}, \\;\\; U(:, j) \\leftrightarrow U(:, j+1), \\;\\; V(:, j) \\leftrightarrow V(:, j+1)',
      exemplu: {
        ro: 'Dacă faza iterativă se încheie cu f = (1, −3, 2): întâi f devine (1, 3, 2) și coloana 2 a lui V își schimbă semnul; apoi ordonarea dă f = (3, 2, 1), iar coloanele lui U și ale lui V se mută la fel, din ordinea (1, 2, 3) în ordinea (2, 3, 1).',
        en: 'If the iterative phase ends with f = (1, −3, 2): first f becomes (1, 3, 2) and column 2 of V changes sign; then the ordering gives f = (3, 2, 1), and the columns of U and of V move the same way, from the order (1, 2, 3) to the order (2, 3, 1).',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'VI', titlu: 'Algoritmul DVS' },
          scrie: {
            ro: '"o serie de permutari pentru a realiza ordonarea elementelor diagonale (valorilor singulare)".',
            en: '"o serie de permutari pentru a realiza ordonarea elementelor diagonale (valorilor singulare)" (a series of permutations to order the diagonal entries, the singular values).',
          },
          corect: {
            ro: 'Elementele diagonale sunt valorile singulare numai până la semn: pentru A = [3 1; 4 2], bidiagonalizarea dă f_1 = −5. Semnele se corectează înaintea permutărilor.',
            en: 'The diagonal entries are the singular values only up to sign: for A = [3 1; 4 2], the bidiagonalization gives f_1 = −5. The signs are corrected before the permutations.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'VI', titlu: 'Algoritmul DVS' },
        { doc: 'carte', loc: 'relațiile (5.100)-(5.101)' },
        { doc: 'carte', loc: 'Algoritmul 5.4' },
        { doc: 'carte', loc: 'Algoritmul 5.5' },
      ],
      cere: ['bloc_ireductibil_dvs', 'vectori_singulari', 'dvs'],
    },
    {
      id: 'stabilitate_dvs',
      grup: 'calcul_dvs',
      titlu: { ro: 'Stabilitatea numerică a algoritmului DVS', en: 'The numerical stability of the SVD algorithm' },
      text: {
        ro: 'Algoritmul DVS este numeric stabil când toleranța tol, sub care un element supradiagonal se pune 0, este de ordinul preciziei mașinii ε_M: matricele calculate Û, Σ̂ și V̂ sunt atunci foarte aproape de factorii descompunerii exacte a unei matrice apropiate de A. Mai precis, există matrice ortogonale U′ și V′, la distanță cel mult p(m, n) ε_M de Û și de V̂, cu ‖U′Σ̂V′ᵀ − A‖ ≤ p(m, n) ‖A‖ ε_M, unde p(m, n) este un polinom de grad mic. Împreună cu buna condiționare a valorilor singulare, rezultă că fiecare valoare singulară calculată are eroarea absolută cel mult p(m, n) σ_1 ε_M. Marginea este aceeași pentru toate: valorile singulare mari ies cu eroare relativă mică, iar cele de mărimea σ_1 ε_M nu se pot deosebi de 0. Stabilitatea vine din faptul că algoritmul înmulțește matricea doar cu matrice ortogonale: ele păstrează norma, deci nu amplifică erorile de rotunjire făcute la pașii dinainte. Rămâne anularea elementelor supradiagonale neglijabile: un element cu |g_i| ≤ tol (|f_i| + |f_(i+1)|) este în modul cel mult 2 tol σ_1, deci punerea lui pe 0 schimbă fiecare valoare singulară cu cel mult atât. Cu o toleranță mai mare decât ε_M, eroarea poate fi de aceea de ordinul tol σ_1.',
        en: 'The SVD algorithm is numerically stable when the tolerance tol, below which a superdiagonal entry is set to 0, is of the order of the machine precision ε_M: the computed matrices Û, Σ̂ and V̂ are then very close to the factors of the exact decomposition of a matrix close to A. More precisely, there are orthogonal matrices U′ and V′, at a distance of at most p(m, n) ε_M from Û and from V̂, with ‖U′Σ̂V′ᵀ − A‖ ≤ p(m, n) ‖A‖ ε_M, where p(m, n) is a polynomial of low degree. Together with the good conditioning of the singular values, it follows that every computed singular value has an absolute error of at most p(m, n) σ_1 ε_M. The bound is the same for all of them: the large singular values come out with a small relative error, and those of the size of σ_1 ε_M cannot be told apart from 0. The stability comes from the fact that the algorithm multiplies the matrix only by orthogonal matrices: they keep the norm, so they do not amplify the rounding errors made at the previous steps. What remains is the zeroing of the negligible superdiagonal entries: an entry with |g_i| ≤ tol (|f_i| + |f_(i+1)|) is at most 2 tol σ_1 in absolute value, so setting it to 0 changes each singular value by at most that much. With a tolerance larger than ε_M, the error can therefore be of the order of tol σ_1.',
      },
      formula: "\\|U' \\hat{\\Sigma} V'^T - A\\| \\le p(m, n)\\, \\|A\\|\\, \\varepsilon_M, \\qquad |\\hat{\\sigma}_i - \\sigma_i| \\le p(m, n)\\, \\sigma_1\\, \\varepsilon_M \\qquad (\\mathit{tol} \\approx \\varepsilon_M)",
      exemplu: {
        ro: 'În dublă precizie (ε_M ≈ 2.2 · 10⁻¹⁶), pentru o matrice 5 × 3 construită cu valorile singulare 1, 10⁻⁵ și 10⁻¹⁸, primele două ies cu cel puțin 10 cifre corecte. A treia, aflată sub σ_1 ε_M, iese cu totul alta; ea se pierde deja la memorarea matricei, ale cărei elemente se rotunjesc. Rolul toleranței se vede la J = [1 10⁻⁶; 0 1]: cu tol = 10⁻⁶, elementul 10⁻⁶ se pune 0 și rezultatul este 1 și 1, pe când valorile singulare sunt 1.0000005 și 0.9999995. Eroarea, 5 · 10⁻⁷, este de peste două miliarde de ori mai mare decât ε_M.',
        en: 'In double precision (ε_M ≈ 2.2 · 10⁻¹⁶), for a 5 × 3 matrix built with the singular values 1, 10⁻⁵ and 10⁻¹⁸, the first two come out with at least 10 correct digits. The third, which is below σ_1 ε_M, comes out entirely different; it is already lost when the matrix is stored, since its entries are rounded. The part of the tolerance shows for J = [1 10⁻⁶; 0 1]: with tol = 10⁻⁶, the entry 10⁻⁶ is set to 0 and the result is 1 and 1, while the singular values are 1.0000005 and 0.9999995. The error, 5 · 10⁻⁷, is more than two billion times larger than ε_M.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'VI', titlu: 'Stabilitatea numerica a alg. DVS' },
          scrie: {
            ro: '"‖ŨΣ̂Ṽ − A‖ ≤ pol(m, n)‖A‖ε_M".',
            en: '"‖ŨΣ̂Ṽ − A‖ ≤ pol(m, n)‖A‖ε_M".',
          },
          corect: {
            ro: 'Lipsește o transpunere: ‖ŨΣ̂Ṽᵀ − A‖ ≤ pol(m, n)‖A‖ε_M.',
            en: 'A transpose is missing: ‖ŨΣ̂Ṽᵀ − A‖ ≤ pol(m, n)‖A‖ε_M.',
          },
        },
        {
          loc: { doc: 'slide', curs: 'VI', titlu: 'Stabilitatea numerica a alg. DVS' },
          scrie: {
            ro: '"Cea mai mare acumulare a erorilor are loc in faza de reducere la forma bidiagonala, faza iterativa a algoritmului DVS are o contributie modesta". La fel scrie cartea cursului.',
            en: '"Cea mai mare acumulare a erorilor are loc in faza de reducere la forma bidiagonala, faza iterativa a algoritmului DVS are o contributie modesta" (the largest accumulation of errors takes place in the reduction to bidiagonal form, the iterative phase of the SVD algorithm has a modest contribution). The course book writes the same.',
          },
          corect: {
            ro: 'Calculele nu confirmă: pe matrice aleatoare de la 10 × 8 la 120 × 80, în simplă precizie, cea mai mare eroare a unei valori singulare a fost în medie sub σ_1ε_M după bidiagonalizare, iar faza iterativă a adăugat în medie între 1.9 și 12 σ_1ε_M, mai mult pentru n mai mare.',
            en: 'Computations do not confirm it: on random matrices from 10 × 8 to 120 × 80, in single precision, the largest error of a singular value was on average below σ_1ε_M after the bidiagonalization, and the iterative phase added on average between 1.9 and 12 σ_1ε_M, more for a larger n.',
          },
        },
        {
          loc: { doc: 'carte', loc: 'relația (5.115)' },
          scrie: {
            ro: '"ΔV = Ũ − V̂".',
            en: '"ΔV = Ũ − V̂".',
          },
          corect: {
            ro: 'ΔV = Ṽ − V̂: Ũ are ordinul m, iar V̂ ordinul n.',
            en: 'ΔV = Ṽ − V̂: Ũ has the order m, and V̂ the order n.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'VI', titlu: 'Stabilitatea numerica a alg. DVS' },
        { doc: 'slide', curs: 'VI', titlu: 'Descompunerea valorilor singulare - formulare' },
        { doc: 'carte', loc: 'secțiunea 5.5' },
      ],
      cere: ['algoritm_dvs', 'bidiagonalizare', 'bloc_ireductibil_dvs', 'stabilitate', 'precizia_masinii', 'perturbatii_singulare', 'ortogonala'],
    },
    {
      id: 'matrice_rang1_dvs',
      grup: 'calcul_dvs',
      titlu: { ro: 'DVS a unei matrice de rang 1', en: 'The SVD of a rank-1 matrix' },
      text: {
        ro: 'Pentru A = uvᵀ, cu u din Rᵐ și v din Rⁿ nenuli, DVS se obține printr-un număr finit de operații, cu doi reflectori. Se construiesc reflectorii U_1 și V_1 care duc u și v pe prima axă: U_1u = −σ_u e_1 și V_1v = −σ_v e_1, unde σ_u = ±‖u‖ și σ_v = ±‖v‖ au semnul primei componente a lui u, respectiv a lui v (plus, dacă ea este 0). Atunci U_1AV_1 = (U_1u)(V_1v)ᵀ = σ_uσ_v e_1e_1ᵀ, o matrice cu un singur element nenul, în poziția (1, 1). Singura valoare singulară nenulă este σ_1 = ‖u‖ ‖v‖. Produsul σ_uσ_v este negativ când σ_u și σ_v au semne diferite; atunci se schimbă semnul primei coloane a lui U_1, care rămâne ortogonală. Reflectorii fiind simetrici, se obține A = U_1ΣV_1, cu Σ matricea m × n al cărei singur element nenul este σ_1, în poziția (1, 1). Vectorii singulari pentru σ_1 sunt u/‖u‖ și v/‖v‖, sau amândoi cu semnul schimbat. Reciproc, orice matrice de rang 1 se scrie ca un produs uvᵀ: din DVS a ei se iau u, prima coloană a lui U înmulțită cu σ_1, și v, prima coloană a lui V.',
        en: 'For A = uvᵀ, with nonzero u in Rᵐ and v in Rⁿ, the SVD is obtained by a finite number of operations, with two reflectors. One builds the reflectors U_1 and V_1 that take u and v onto the first axis: U_1u = −σ_u e_1 and V_1v = −σ_v e_1, where σ_u = ±‖u‖ and σ_v = ±‖v‖ have the sign of the first component of u and of v respectively (plus, if it is 0). Then U_1AV_1 = (U_1u)(V_1v)ᵀ = σ_uσ_v e_1e_1ᵀ, a matrix with a single nonzero entry, in position (1, 1). The only nonzero singular value is σ_1 = ‖u‖ ‖v‖. The product σ_uσ_v is negative when σ_u and σ_v have different signs; then the sign of the first column of U_1 is changed, and it stays orthogonal. Since the reflectors are symmetric, one gets A = U_1ΣV_1, with Σ the m × n matrix whose only nonzero entry is σ_1, in position (1, 1). The singular vectors for σ_1 are u/‖u‖ and v/‖v‖, or both with the opposite sign. Conversely, every rank-1 matrix can be written as a product uvᵀ: from its SVD one takes u, the first column of U multiplied by σ_1, and v, the first column of V.',
      },
      formula: 'A = u v^T, \\qquad U_1 u = -\\sigma_u e_1, \\quad V_1 v = -\\sigma_v e_1 \\;\\Longrightarrow\\; U_1 A V_1 = \\sigma_u \\sigma_v\\, e_1 e_1^T, \\qquad \\sigma_1 = |\\sigma_u \\sigma_v| = \\|u\\|\\, \\|v\\|',
      exemplu: {
        ro: 'Pentru u = (1, −1) și v = (1, 2, 3), A = uvᵀ = [1 2 3; −1 −2 −3]. Reflectorii sunt U_1 = [−0.707 0.707; 0.707 0.707] și V_1, cu prima linie (−0.267, −0.535, −0.802), iar singura valoare singulară nenulă este √2 · √14 = √28 ≈ 5.29. Pentru v = (−1, 2, 3) elementul (1, 1) al lui U_1AV_1 iese −5.29, deci se schimbă semnul primei coloane a lui U_1.',
        en: 'For u = (1, −1) and v = (1, 2, 3), A = uvᵀ = [1 2 3; −1 −2 −3]. The reflectors are U_1 = [−0.707 0.707; 0.707 0.707] and V_1, with the first row (−0.267, −0.535, −0.802), and the only nonzero singular value is √2 · √14 = √28 ≈ 5.29. For v = (−1, 2, 3) the entry (1, 1) of U_1AV_1 comes out −5.29, so the sign of the first column of U_1 is changed.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'VI', titlu: 'Exemplu pt alg. DVS' },
          scrie: {
            ro: '"Uu = ‖u‖e_1 (dim. 2) si Vv = ‖v‖e_1 (dim. 3)", iar pentru u = (1, −1) se calculează U = [−1/√2 1/√2; 1/√2 1/√2].',
            en: '"Uu = ‖u‖e_1 (dim. 2) si Vv = ‖v‖e_1 (dim. 3)" (Uu = ‖u‖e_1 and Vv = ‖v‖e_1), and for u = (1, −1) the matrix computed is U = [−1/√2 1/√2; 1/√2 1/√2].',
          },
          corect: {
            ro: 'Acest U duce u în (−√2, 0), adică în −‖u‖e_1. Reflectorii construiți după regula cursului dau −σ_u e_1 și −σ_v e_1, cu σ_u = ±‖u‖ și σ_v = ±‖v‖ de semnul primei componente. Când semnele diferă, elementul (1, 1) iese negativ: pentru u = (1, −1) și v = (−1, 2, 3) este −5.29, deci se mai schimbă semnul primei coloane a lui U.',
            en: 'This U takes u to (−√2, 0), that is to −‖u‖e_1. The reflectors built by the rule of the course give −σ_u e_1 and −σ_v e_1, with σ_u = ±‖u‖ and σ_v = ±‖v‖ having the sign of the first component. When the signs differ, the entry (1, 1) comes out negative: for u = (1, −1) and v = (−1, 2, 3) it is −5.29, so the sign of the first column of U is changed as well.',
          },
        },
        {
          loc: { doc: 'seminar', nr: 5, loc: 'Problema 5.7' },
          scrie: {
            ro: '"putem construi o matrice ortogonală W ∈ Rⁿˣⁿ astfel încât Wū⊥v̄". Pentru w = Wū, blocul Yᵀ(I + uvᵀ)v̄ este apoi scris 0.',
            en: '"putem construi o matrice ortogonală W ∈ Rⁿˣⁿ astfel încât Wū⊥v̄" (we can build an orthogonal matrix W ∈ Rⁿˣⁿ such that Wū⊥v̄). For w = Wū, the block Yᵀ(I + uvᵀ)v̄ is then written as 0.',
          },
          corect: {
            ro: 'Blocul este ‖v‖Yᵀu și este 0 numai dacă u se scrie cu v̄ și w. Nu ajunge deci ca w să fie perpendicular pe v̄: el se ia în planul lui u și v, w fiind u − (v̄ᵀu)v̄, împărțit la norma lui. Dacă u este un multiplu al lui v, orice w perpendicular pe v este bun.',
            en: 'The block is ‖v‖Yᵀu and is 0 only if u is a combination of v̄ and w. So it is not enough for w to be perpendicular to v̄: it is taken in the plane of u and v, w being u − (v̄ᵀu)v̄, divided by its norm. If u is a multiple of v, any w perpendicular to v is good.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'VI', titlu: 'Exemplu pt alg. DVS' },
        { doc: 'seminar', nr: 5, loc: 'Problema 5.7' },
        { doc: 'carte', loc: 'Problema 5.13' },
        { doc: 'slide', curs: 'VI', titlu: 'Exemplu pt alg. DVS', pentru: EXEMPLUL },
      ],
      cere: ['dvs', 'suma_rang1_dvs', 'produs_exterior', 'reflector'],
    },
    {
      id: 'bidiagonalizare_structura',
      grup: 'calcul_dvs',
      titlu: { ro: 'Bidiagonalizarea matricelor cu structură', en: 'Bidiagonalization of structured matrices' },
      text: {
        ro: 'Algoritmul JQ general strică zerourile pe care A le are deja și este scris pentru m ≥ n; el se adaptează în trei cazuri. Matrice superior triunghiulară: elementele de deasupra supradiagonalei se anulează unul câte unul, de la ultima coloană spre a treia, cu rotații modificate, ale căror transpuse se aplică la stânga; fiecare face nenul un element de sub diagonală, pe care o rotație modificată, aplicată la dreapta, îl anulează imediat. Fără acumularea transformărilor, costul este trei sferturi din cel al algoritmului JQ. Matrice tridiagonală: n − 1 rotații la stânga o fac superior triunghiulară cu doar două supradiagonale nenule, apoi se aplică schema de la matricea triunghiulară, restrânsă la pozițiile care pot fi nenule. Matrice cu m < n: aplicat direct lui A, JQ lasă un element nenul în afara blocului pătrat, în poziția (m, m + 1); m rotații la dreapta, în planele (i, m + 1), i = m : −1 : 1, îl urcă pe coloana m + 1 până dispare, iar rezultatul este [B 0], cu B bidiagonală de ordin m.',
        en: 'The general JQ algorithm destroys the zeros that A already has and is written for m ≥ n; it is adapted in three cases. Upper triangular matrix: the entries above the superdiagonal are annihilated one by one, from the last column toward the third, with modified rotations, whose transposes are applied on the left; each makes an entry below the diagonal nonzero, which a modified rotation, applied on the right, annihilates at once. Without accumulating the transformations, the cost is three quarters of that of algorithm JQ. Tridiagonal matrix: n − 1 rotations on the left make it upper triangular with only two nonzero superdiagonals, then the scheme of the triangular matrix is applied, restricted to the positions that can be nonzero. Matrix with m < n: applied directly to A, JQ leaves a nonzero entry outside the square block, in position (m, m + 1); m rotations on the right, in the planes (i, m + 1), i = m : −1 : 1, move it up column m + 1 until it disappears, and the result is [B 0], with B bidiagonal of order m.',
      },
      formula: 'P_{12}^T A = \\begin{bmatrix} \\times & \\times & \\times & 0 \\\\ + & \\times & \\times & \\times \\\\ & & \\times & \\times \\\\ & & & \\times \\end{bmatrix}, \\qquad P_{12}^T A\\, Q_{12} = \\begin{bmatrix} \\times & \\times & \\times & 0 \\\\ 0 & \\times & \\times & \\times \\\\ & & \\times & \\times \\\\ & & & \\times \\end{bmatrix}',
      exemplu: {
        ro: 'Pentru A = [1 2 3; 0 4 5; 0 0 6] este de anulat un singur element, a_13 = 3. Rotația modificată la stânga, în planul (1, 2), îl anulează și face nenul elementul (2, 1), egal cu 0.514; rotația modificată la dreapta îl anulează pe acesta. Rezultatul este B = [0.891 −0.242 0; 0 4.489 5.831; 0 0 6], cu aceleași valori singulare ca A: 9.013, 2.997 și 0.888.',
        en: 'For A = [1 2 3; 0 4 5; 0 0 6] a single entry has to be annihilated, a_13 = 3. The modified rotation on the left, in the plane (1, 2), annihilates it and makes entry (2, 1) nonzero, equal to 0.514; the modified rotation on the right annihilates that one. The result is B = [0.891 −0.242 0; 0 4.489 5.831; 0 0 6], with the same singular values as A: 9.013, 2.997 and 0.888.',
      },
      greseli: [
        {
          loc: { doc: 'seminar', nr: 5, loc: 'Problema 5.11' },
          scrie: {
            ro: '"Pentru ca termenii nenuli să dispară (m, n + 1)".',
            en: '"Pentru ca termenii nenuli să dispară (m, n + 1)" (to make the nonzero entries (m, n + 1) disappear).',
          },
          corect: {
            ro: 'Este în poziția (m, m + 1): matricea are doar n coloane.',
            en: 'It is in position (m, m + 1): the matrix has only n columns.',
          },
        },
        {
          loc: { doc: 'seminar', nr: 5, loc: 'Problema 5.11' },
          scrie: {
            ro: '"ρ = √(a_ii² + a_(i,m=1)²)". Ciclul este scris după k, dar corpul lui folosește i, iar în exemplul cu m = 3 rotația P_34 apare și în locul lui P_14.',
            en: '"ρ = √(a_ii² + a_(i,m=1)²)". The loop is written over k, but its body uses i, and in the example with m = 3 the rotation P_34 also appears in place of P_14.',
          },
          corect: {
            ro: 'Rotațiile sunt, în ordine, P_34, P_24, P_14; ciclul este după i = m : −1 : 1, cu ρ = √(a_ii² + a²_(i,m+1)).',
            en: 'The rotations are, in order, P_34, P_24, P_14; the loop runs over i = m : −1 : 1, with ρ = √(a_ii² + a²_(i,m+1)).',
          },
        },
      ],
      sursa: [
        { doc: 'seminar', nr: 5, loc: 'Problema 5.9' },
        { doc: 'seminar', nr: 5, loc: 'Problema 5.10' },
        { doc: 'seminar', nr: 5, loc: 'Problema 5.11' },
      ],
      cere: ['bidiagonalizare', 'rotatie_modificata', 'rotatie', 'triunghiulara', 'matrice_structurata'],
    },
  ],
}

export default grup

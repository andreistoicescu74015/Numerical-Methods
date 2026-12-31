import { EXEMPLUL } from './_sursa'
import type { GrupNotiuni } from './_tipuri'

const grup: GrupNotiuni = {
  id: 'spatii',
  ordine: 25,
  titlu: { ro: 'Subspații, rang și proiecții', en: 'Subspaces, rank and projections' },
  notiuni: [
    {
      id: 'pitagora',
      grup: 'spatii',
      titlu: { ro: 'Teorema lui Pitagora', en: 'The Pythagorean theorem' },
      text: {
        ro: 'Doi vectori x și y sunt ortogonali exact când ‖x + y‖² = ‖x‖² + ‖y‖²: pătratul lungimii sumei este suma pătratelor lungimilor. Egalitatea vine din ‖x + y‖² = ‖x‖² + 2xᵀy + ‖y‖². Pe ea se sprijină metoda celor mai mici pătrate: reziduul se desparte în două părți ortogonale, iar alegerea lui x poate micșora doar una dintre ele.',
        en: 'Two vectors x and y are orthogonal exactly when ‖x + y‖² = ‖x‖² + ‖y‖²: the squared length of the sum is the sum of the squared lengths. The equality comes from ‖x + y‖² = ‖x‖² + 2xᵀy + ‖y‖². The least squares method rests on it: the residual splits into two orthogonal parts, and the choice of x can shrink only one of them.',
      },
      formula: 'x^T y = 0 \\iff \\|x + y\\|^2 = \\|x\\|^2 + \\|y\\|^2',
      exemplu: {
        ro: 'x = (3, 0) și y = (0, 4) sunt ortogonali: ‖x + y‖² = 25 = 9 + 16.',
        en: 'x = (3, 0) and y = (0, 4) are orthogonal: ‖x + y‖² = 25 = 9 + 16.',
      },
      sursa: [
        { doc: 'slide', curs: 'II', titlu: 'Spatiul vectorial Rⁿ' },
        { doc: 'slide', curs: 'IV', titlu: 'Rezolvarea problemei CMMP: m > n' },
      ],
      cere: ['produs_scalar', 'norma'],
    },
    {
      id: 'combinatie_liniara',
      grup: 'spatii',
      titlu: { ro: 'Combinație liniară', en: 'Linear combination' },
      text: {
        ro: 'O combinație liniară a vectorilor u_1, ..., u_p cu coeficienții α_1, ..., α_p este vectorul α_1 u_1 + ... + α_p u_p: fiecare vector se înmulțește cu un număr și rezultatele se adună. Produsul Ax este combinația liniară a coloanelor lui A cu coeficienții x_1, ..., x_n. De aceea sistemul Ax = b are soluție exact când b se poate scrie ca o combinație liniară a coloanelor lui A.',
        en: 'A linear combination of the vectors u_1, ..., u_p with coefficients α_1, ..., α_p is the vector α_1 u_1 + ... + α_p u_p: each vector is multiplied by a number and the results are added. The product Ax is the linear combination of the columns of A with coefficients x_1, ..., x_n. This is why the system Ax = b has a solution exactly when b can be written as a linear combination of the columns of A.',
      },
      formula: '\\alpha_1 u_1 + \\alpha_2 u_2 + \\cdots + \\alpha_p u_p, \\qquad Ax = \\sum_{j=1}^{n} x_j\\, A(:, j)',
      exemplu: {
        ro: 'Cu u_1 = (1, 0), u_2 = (1, 1) și coeficienții 2 și 3: 2u_1 + 3u_2 = (5, 3).',
        en: 'With u_1 = (1, 0), u_2 = (1, 1) and the coefficients 2 and 3: 2u_1 + 3u_2 = (5, 3).',
      },
      sursa: [
        { doc: 'slide', curs: 'II', titlu: 'Spatiul vectorial Rⁿ' },
        { doc: 'slide', curs: 'II', titlu: 'Matrice in R^(m×n)' },
        { doc: 'slide', curs: 'II', titlu: 'Sisteme liniare de ecuatii' },
      ],
      cere: ['vector', 'matvec'],
    },
    {
      id: 'independenta_liniara',
      grup: 'spatii',
      titlu: { ro: 'Vectori liniar independenți', en: 'Linearly independent vectors' },
      text: {
        ro: 'Vectorii u_1, ..., u_p sunt liniar independenți dacă singura lor combinație liniară egală cu vectorul nul este cea cu toți coeficienții 0. Sunt liniar dependenți dacă cel puțin unul dintre ei se poate scrie ca o combinație liniară a celorlalți, deci nu aduce o direcție nouă. Coloanele unei matrice A sunt liniar independente exact când Ax = 0 are doar soluția x = 0.',
        en: 'The vectors u_1, ..., u_p are linearly independent when their only linear combination equal to the zero vector is the one with all coefficients 0. They are linearly dependent when at least one of them can be written as a linear combination of the others, so it brings no new direction. The columns of a matrix A are linearly independent exactly when Ax = 0 has only the solution x = 0.',
      },
      formula: '\\alpha_1 u_1 + \\cdots + \\alpha_p u_p = 0 \\;\\Longrightarrow\\; \\alpha_1 = \\cdots = \\alpha_p = 0',
      exemplu: {
        ro: '(1, 0) și (1, 1) sunt liniar independenți. (1, 2) și (2, 4) sunt liniar dependenți: 2 · (1, 2) − (2, 4) = (0, 0).',
        en: '(1, 0) and (1, 1) are linearly independent. (1, 2) and (2, 4) are linearly dependent: 2 · (1, 2) − (2, 4) = (0, 0).',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'II', titlu: 'Spatiul vectorial Rⁿ' },
          scrie: {
            ro: '"vectorii {u_1, ..., u_p} sunt linear independenti daca nu exista o combinatie liniara netriviala a elementelor lui X care sa fie nula".',
            en: '"vectorii {u_1, ..., u_p} sunt linear independenti daca nu exista o combinatie liniara netriviala a elementelor lui X care sa fie nula" (the vectors {u_1, ..., u_p} are linearly independent if there is no nontrivial linear combination of the elements of X that is zero).',
          },
          corect: {
            ro: 'Combinația este a vectorilor u_1, ..., u_p: ei sunt liniar independenți dacă nicio combinație netrivială a lor nu este nulă. X nu este definit.',
            en: 'The combination is one of the vectors u_1, ..., u_p: they are linearly independent if no nontrivial combination of them is zero. X is not defined.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'II', titlu: 'Spatiul vectorial Rⁿ' },
        { doc: 'slide', curs: 'II', titlu: 'Matrice in R^(m×n)' },
      ],
      cere: ['combinatie_liniara'],
    },
    {
      id: 'baza',
      grup: 'spatii',
      titlu: { ro: 'Subspațiu, bază și dimensiune', en: 'Subspace, basis and dimension' },
      text: {
        ro: 'Un subspațiu S al lui Rⁿ este o mulțime nevidă de vectori care conține orice combinație liniară a elementelor ei; subspațiul generat de niște vectori (Span) este mulțimea tuturor combinațiilor lor liniare. O bază a lui S este un set de vectori liniar independenți care generează S; fiecare vector din S se scrie atunci într-un singur fel ca o combinație liniară a lor. Toate bazele lui S au același număr de vectori, numit dimensiunea lui S. În R³, o dreaptă prin origine are dimensiunea 1, iar un plan prin origine dimensiunea 2.',
        en: 'A subspace S of Rⁿ is a nonempty set of vectors that contains every linear combination of its elements; the subspace generated by some vectors (Span) is the set of all their linear combinations. A basis of S is a set of linearly independent vectors that generate S; every vector of S is then written in a single way as a linear combination of them. All the bases of S have the same number of vectors, called the dimension of S. In R³, a line through the origin has dimension 1 and a plane through the origin has dimension 2.',
      },
      formula: 'S = \\mathrm{Span}(u_1, \\dots, u_p) = \\{\\alpha_1 u_1 + \\cdots + \\alpha_p u_p\\}',
      exemplu: {
        ro: 'Planul y_3 = y_1 + y_2 din R³ are baza (1, 0, 1), (0, 1, 1), deci dimensiunea 2. Este Im A pentru A = [1 0; 0 1; 1 1].',
        en: 'The plane y_3 = y_1 + y_2 in R³ has the basis (1, 0, 1), (0, 1, 1), hence dimension 2. It is Im A for A = [1 0; 0 1; 1 1].',
      },
      sursa: [
        { doc: 'slide', curs: 'II', titlu: 'Spatiul vectorial Rⁿ' },
        { doc: 'slide', curs: 'II', titlu: 'Matrice in R^(m×n)', pentru: EXEMPLUL },
      ],
      cere: ['combinatie_liniara', 'independenta_liniara', 'baza_standard'],
    },
    {
      id: 'ortonormali',
      grup: 'spatii',
      titlu: { ro: 'Vectori ortonormali', en: 'Orthonormal vectors' },
      text: {
        ro: 'Vectorii u_1, ..., u_p sunt ortonormali dacă fiecare are norma 1 și oricare doi sunt ortogonali: u_iᵀu_j este 1 pentru i = j și 0 altfel. Puși pe coloanele unei matrice Q, condiția se scrie QᵀQ = I. Vectorii ortonormali sunt liniar independenți, iar coeficienții unui vector x din subspațiul generat de ei se citesc direct, ca produse scalare u_iᵀx, fără rezolvarea unui sistem. O bază formată din vectori ortonormali se numește bază ortonormală.',
        en: 'The vectors u_1, ..., u_p are orthonormal when each has norm 1 and any two are orthogonal: u_iᵀu_j is 1 for i = j and 0 otherwise. Placed in the columns of a matrix Q, the condition reads QᵀQ = I. Orthonormal vectors are linearly independent, and the coefficients of a vector x of the subspace they generate are read directly, as the dot products u_iᵀx, without solving a system. A basis made of orthonormal vectors is called an orthonormal basis.',
      },
      // acoladele din jurul lui cases: panoul taie formula la "=" de pe primul nivel, iar "i = j" trebuie sa ramana intreg
      formula: 'u_i^T u_j = \\delta_{ij} = {\\begin{cases} 1, & i = j \\\\ 0, & i \\neq j \\end{cases}}',
      exemplu: {
        ro: 'u_1 = (3/5, 4/5) și u_2 = (−4/5, 3/5) sunt ortonormali. Pentru x = (1, 2): u_1ᵀx = 11/5, u_2ᵀx = 2/5 și x = (11/5) u_1 + (2/5) u_2.',
        en: 'u_1 = (3/5, 4/5) and u_2 = (−4/5, 3/5) are orthonormal. For x = (1, 2): u_1ᵀx = 11/5, u_2ᵀx = 2/5 and x = (11/5) u_1 + (2/5) u_2.',
      },
      sursa: [
        { doc: 'slide', curs: 'II', titlu: 'Spatiul vectorial Rⁿ' },
        { doc: 'slide', curs: 'II', titlu: 'Matrice in R^(m×n)' },
      ],
      cere: ['produs_scalar', 'norma', 'baza', 'ortogonala'],
    },
    {
      id: 'complement_ortogonal',
      grup: 'spatii',
      titlu: { ro: 'Subspații complementare și complement ortogonal', en: 'Complementary subspaces and the orthogonal complement' },
      text: {
        ro: 'Două subspații S și T ale lui Rⁿ sunt complementare dacă au în comun doar vectorul nul și împreună generează tot Rⁿ; atunci dim S + dim T = n și orice vector se scrie într-un singur fel ca s + t, cu s din S și t din T. T este complementul ortogonal al lui S, notat S⊥, dacă în plus fiecare vector din T este ortogonal pe fiecare vector din S. În R³, complementul ortogonal al unui plan prin origine este dreapta perpendiculară pe el.',
        en: 'Two subspaces S and T of Rⁿ are complementary when they share only the zero vector and together generate all of Rⁿ; then dim S + dim T = n and every vector is written in a single way as s + t, with s in S and t in T. T is the orthogonal complement of S, written S⊥, when in addition every vector of T is orthogonal to every vector of S. In R³, the orthogonal complement of a plane through the origin is the line perpendicular to it.',
      },
      formula: 'S \\cap T = \\{0\\}, \\qquad S + T = \\mathbb{R}^n, \\qquad S \\perp T',
      exemplu: {
        ro: 'În R³, pentru planul S de ecuație y_3 = y_1 + y_2, S⊥ este dreapta generată de (1, 1, −1): acest vector este ortogonal pe (1, 0, 1) și pe (0, 1, 1), care formează o bază a lui S.',
        en: 'In R³, for the plane S with equation y_3 = y_1 + y_2, S⊥ is the line generated by (1, 1, −1): this vector is orthogonal to (1, 0, 1) and to (0, 1, 1), which form a basis of S.',
      },
      sursa: [
        { doc: 'slide', curs: 'II', titlu: 'Spatiul vectorial Rⁿ' },
        { doc: 'slide', curs: 'II', titlu: 'Matrice in R^(m×n)' },
        { doc: 'slide', curs: 'II', titlu: 'Matrice in R^(m×n)', pentru: EXEMPLUL },
      ],
      cere: ['baza', 'produs_scalar'],
    },
    {
      id: 'imagine_nucleu',
      grup: 'spatii',
      titlu: { ro: 'Imaginea și nucleul unei matrice', en: 'The range and the null space of a matrix' },
      text: {
        ro: 'Imaginea lui A, de tip m × n, notată Im A, este mulțimea vectorilor de forma Ax: subspațiul lui Rᵐ generat de coloanele lui A. Nucleul lui A, notat Ker A, este mulțimea vectorilor x din Rⁿ cu Ax = 0. Sistemul Ax = b are soluție exact când b este în Im A, iar soluția este unică exact când Ker A conține doar vectorul nul. Im A și Ker Aᵀ sunt complemente ortogonale în Rᵐ: un vector y este ortogonal pe toate coloanele lui A exact când Aᵀy = 0.',
        en: 'The range (image) of A, of type m × n, written Im A, is the set of vectors of the form Ax: the subspace of Rᵐ generated by the columns of A. The null space (kernel) of A, written Ker A, is the set of vectors x in Rⁿ with Ax = 0. The system Ax = b has a solution exactly when b is in Im A, and the solution is unique exactly when Ker A contains only the zero vector. Im A and Ker Aᵀ are orthogonal complements in Rᵐ: a vector y is orthogonal to all the columns of A exactly when Aᵀy = 0.',
      },
      formula: '\\mathrm{Im}\\,A = \\{Ax : x \\in \\mathbb{R}^n\\} \\subseteq \\mathbb{R}^m, \\qquad \\mathrm{Ker}\\,A = \\{x \\in \\mathbb{R}^n : Ax = 0\\}, \\qquad \\mathrm{Im}\\,A \\perp \\mathrm{Ker}\\,A^T',
      exemplu: {
        ro: 'Pentru A = [1 0; 0 1; 1 1], Im A este planul y_3 = y_1 + y_2 din R³, iar Ker Aᵀ este dreapta generată de (1, 1, −1).',
        en: 'For A = [1 0; 0 1; 1 1], Im A is the plane y_3 = y_1 + y_2 in R³, and Ker Aᵀ is the line generated by (1, 1, −1).',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'II', titlu: 'Matrice in R^(m×n)' },
          scrie: {
            ro: '"nucleul unei matrici: Ker A = {x ∈ Rˣ : Ax = 0}".',
            en: '"nucleul unei matrici: Ker A = {x ∈ Rˣ : Ax = 0}" (the kernel of a matrix: Ker A = {x ∈ Rˣ : Ax = 0}).',
          },
          corect: {
            ro: 'Ker A = {x ∈ Rⁿ : Ax = 0}, unde n este numărul de coloane ale lui A.',
            en: 'Ker A = {x ∈ Rⁿ : Ax = 0}, where n is the number of columns of A.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'II', titlu: 'Matrice in R^(m×n)' },
        { doc: 'slide', curs: 'II', titlu: 'Sisteme liniare de ecuatii' },
        { doc: 'slide', curs: 'IV', titlu: 'Interpretarea geometrica a factorizarii QR' },
        { doc: 'slide', curs: 'II', titlu: 'Matrice in R^(m×n)', pentru: EXEMPLUL },
      ],
      cere: ['matvec', 'baza', 'complement_ortogonal', 'transpusa'],
    },
    {
      id: 'rang',
      grup: 'spatii',
      titlu: { ro: 'Rangul unei matrice', en: 'The rank of a matrix' },
      text: {
        ro: 'Rangul lui A este dimensiunea imaginii ei: numărul maxim de coloane liniar independente. Este egal cu numărul maxim de linii liniar independente, deci rang A = rang Aᵀ, și nu poate depăși nici m, nici n. Dacă rangul este r, nucleul lui A are dimensiunea n − r, iar nucleul lui Aᵀ dimensiunea m − r. O matrice pătrată este nesingulară exact când rangul ei este n.',
        en: 'The rank of A is the dimension of its range: the largest number of linearly independent columns. It equals the largest number of linearly independent rows, so rank A = rank Aᵀ, and it can exceed neither m nor n. If the rank is r, the null space of A has dimension n − r and the null space of Aᵀ has dimension m − r. A square matrix is nonsingular exactly when its rank is n.',
      },
      formula: '\\mathrm{rang}\\,A = \\dim \\mathrm{Im}\\,A = \\mathrm{rang}\\,A^T = r, \\qquad \\dim \\mathrm{Ker}\\,A = n - r, \\qquad \\dim \\mathrm{Ker}\\,A^T = m - r',
      exemplu: {
        ro: 'A = [1 2; 2 4; 3 6] are rangul 1: a doua coloană este dublul primei. Ker A are dimensiunea 2 − 1 = 1 și este generat de (2, −1).',
        en: 'A = [1 2; 2 4; 3 6] has rank 1: the second column is twice the first. Ker A has dimension 2 − 1 = 1 and is generated by (2, −1).',
      },
      sursa: [
        { doc: 'slide', curs: 'II', titlu: 'Matrice in R^(m×n)' },
        { doc: 'slide', curs: 'II', titlu: 'Sisteme liniare de ecuatii' },
        { doc: 'slide', curs: 'VI', titlu: 'Descompunerea valorilor singulare (DVS) si rang' },
        { doc: 'slide', curs: 'VI', titlu: 'Utilizari ale DVS - 1', pentru: { ro: 'Rangul ca număr al valorilor singulare nenule', en: 'The rank as the number of nonzero singular values' } },
      ],
      cere: ['imagine_nucleu', 'independenta_liniara', 'baza', 'nesingulara'],
    },
    {
      id: 'monica_epica',
      grup: 'spatii',
      titlu: { ro: 'Matrice monică și matrice epică', en: 'Monic and epic matrices (full column rank, full row rank)' },
      text: {
        ro: 'O matrice A de tip m × n este monică dacă are coloanele liniar independente: atunci m ≥ n, rang A = n și Ker A conține doar vectorul nul. Este epică dacă are liniile liniar independente: atunci m ≤ n, rang A = m și Im A = Rᵐ. Pentru A monică, AᵀA este pozitiv definită și problema celor mai mici pătrate are soluție unică; pentru A epică, sistemul Ax = b are soluție pentru orice b. O matrice pătrată este monică exact când este epică, adică atunci când este nesingulară.',
        en: 'A matrix A of type m × n is monic (it has full column rank) when its columns are linearly independent: then m ≥ n, rank A = n and Ker A contains only the zero vector. It is epic (it has full row rank) when its rows are linearly independent: then m ≤ n, rank A = m and Im A = Rᵐ. For A monic, AᵀA is positive definite and the least squares problem has a unique solution; for A epic, the system Ax = b has a solution for every b. A square matrix is monic exactly when it is epic, that is when it is nonsingular.',
      },
      formula: 'A \\in \\mathbb{R}^{m \\times n}: \\qquad \\mathrm{rang}\\,A = n \\le m \\;\\; (\\mathrm{Ker}\\,A = \\{0\\}), \\qquad \\mathrm{rang}\\,A = m \\le n \\;\\; (\\mathrm{Im}\\,A = \\mathbb{R}^m)',
      exemplu: {
        ro: 'A = [1 0; 0 1; 1 1] este monică (rangul 2, două coloane), iar Aᵀ = [1 0 1; 0 1 1] este epică.',
        en: 'A = [1 0; 0 1; 1 1] is monic (rank 2, two columns), and Aᵀ = [1 0 1; 0 1 1] is epic.',
      },
      sursa: [
        { doc: 'slide', curs: 'II', titlu: 'Matrice in R^(m×n)' },
        { doc: 'slide', curs: 'II', titlu: 'Sisteme liniare de ecuatii' },
        { doc: 'slide', curs: 'IV', titlu: 'Factorizarea QR: m ≥ n' },
        { doc: 'slide', curs: 'IV', titlu: 'Rezolvarea problemei CMMP: m > n' },
        { doc: 'slide', curs: 'IV', titlu: 'Rezolvarea problemei CMMP: m ≤ n' },
      ],
      cere: ['rang', 'independenta_liniara', 'imagine_nucleu', 'pozitiv_definita', 'nesingulara'],
    },
    {
      id: 'proiector',
      grup: 'spatii',
      titlu: { ro: 'Proiector și proiector ortogonal', en: 'Projector and orthogonal projector' },
      text: {
        ro: 'O matrice pătrată P este un proiector pe subspațiul S dacă P² = P și S = Im P: Px este mereu în S, iar a doua aplicare nu mai schimbă nimic, P(Px) = Px. Dacă în plus P este simetrică, proiectorul este ortogonal: Px este perpendicular pe x − Px, deci Px este punctul din S cel mai apropiat de x. Matricea I − P este atunci proiectorul ortogonal pe complementul ortogonal al lui S. Dacă B are coloane ortonormale, P = BBᵀ este proiectorul ortogonal pe Im B.',
        en: 'A square matrix P is a projector onto the subspace S when P² = P and S = Im P: Px is always in S, and a second application changes nothing, P(Px) = Px. If in addition P is symmetric, the projector is orthogonal: Px is perpendicular to x − Px, so Px is the point of S closest to x. The matrix I − P is then the orthogonal projector onto the orthogonal complement of S. If B has orthonormal columns, P = BBᵀ is the orthogonal projector onto Im B.',
      },
      formula: 'P^2 = P, \\qquad P^T = P, \\qquad Px \\perp (x - Px)',
      exemplu: {
        ro: 'Proiecția pe direcția lui a = (1, 1): B = a/‖a‖, P = BBᵀ = [1/2 1/2; 1/2 1/2]. Pentru x = (3, 1): Px = (2, 2), x − Px = (1, −1), iar (2, 2)ᵀ(1, −1) = 0.',
        en: 'The projection onto the direction of a = (1, 1): B = a/‖a‖, P = BBᵀ = [1/2 1/2; 1/2 1/2]. For x = (3, 1): Px = (2, 2), x − Px = (1, −1), and (2, 2)ᵀ(1, −1) = 0.',
      },
      sursa: [
        { doc: 'slide', curs: 'II', titlu: 'Matrice in R^(m×n)' },
        { doc: 'slide', curs: 'IV', titlu: 'Problema CMMP - interpretarea geometrica' },
        { doc: 'slide', curs: 'IV', titlu: 'Interpretarea geometrica a factorizarii QR' },
      ],
      cere: ['imagine_nucleu', 'complement_ortogonal', 'ortonormali', 'simetrica'],
    },
  ],
}

export default grup

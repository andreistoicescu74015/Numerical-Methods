import { EXEMPLUL } from './_sursa'
import type { GrupNotiuni } from './_tipuri'

const grup: GrupNotiuni = {
  id: 'ortogonal',
  ordine: 60,
  titlu: { ro: 'Ortogonalitate și cele mai mici pătrate', en: 'Orthogonality and least squares' },
  notiuni: [
    {
      id: 'reflector',
      grup: 'ortogonal',
      titlu: { ro: 'Reflectorul Householder', en: 'Householder reflector' },
      text: {
        ro: 'Un reflector este o matrice U = I − uuᵀ/β, cu β = ‖u‖²/2; este simetrică și ortogonală. Pentru un vector x ≠ 0, u se poate alege astfel încât Ux = (−σ, 0, ..., 0): toate componentele de sub prima devin zero dintr-odată. Se ia σ = sgn(x₁)‖x‖, cu sgn(0) = 1; u este x cu σ adunat la prima componentă, iar β = σu₁: aceasta este forma nescalată. Dacă vectorul se împarte la σ, rezultă u₁ = 1 + x₁/σ, u_i = x_i/σ și β = u₁: aceasta este forma scalată, cea din algoritmii RFG și QR. Între ele, u nescalat = σ · u scalat și β nescalat = σ² · β scalat; reflectorul este același, iar pe lângă vector se memorează un singur număr. Dacă x = 0, nu este nimic de anulat: reflectorul este atunci U = I, iar algoritmii îl semnalează prin β = 0, valoare la care formula cu uuᵀ/β nu se aplică. Matricea U nu se formează: pe un vector y se aplică prin y − νu, cu ν = uᵀy/β. Reflectorul de indice k lasă primele k − 1 componente neschimbate și face zerouri sub poziția k.',
        en: 'A reflector is a matrix U = I − uuᵀ/β, with β = ‖u‖²/2; it is symmetric and orthogonal. For a vector x ≠ 0, u can be chosen so that Ux = (−σ, 0, ..., 0): all components below the first become zero at once. One takes σ = sgn(x₁)‖x‖, with sgn(0) = 1; u is x with σ added to its first component, and β = σu₁: this is the unscaled form. Dividing the vector by σ gives u₁ = 1 + x₁/σ, u_i = x_i/σ and β = u₁: this is the scaled form, the one in algorithms RFG and QR. Between them, unscaled u = σ · scaled u and unscaled β = σ² · scaled β; the reflector is the same, and a single number is stored besides the vector. If x = 0, there is nothing to annihilate: the reflector is then U = I, and the algorithms signal it by β = 0, a value at which the formula with uuᵀ/β does not apply. The matrix U is not formed: it is applied to a vector y by y − νu, with ν = uᵀy/β. The reflector of index k leaves the first k − 1 components unchanged and creates zeros below position k.',
      },
      formula: 'U = I - \\frac{u u^T}{\\beta}, \\qquad \\beta = \\frac{\\|u\\|^2}{2}, \\qquad Ux = (-\\sigma, 0, \\dots, 0)^T',
      exemplu: {
        ro: 'Pentru x = (2, −1, 2): σ = 3, vectorul scalat este u = (5/3, −1/3, 2/3), β = 5/3 și Ux = (−3, 0, 0).',
        en: 'For x = (2, −1, 2): σ = 3, the scaled vector is u = (5/3, −1/3, 2/3), β = 5/3 and Ux = (−3, 0, 0).',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'IV', titlu: 'Transformari ortogonale - reflectori' },
          scrie: {
            ro: 'Cu "u_1 = x + ‖x‖e_1" rezultă "U_1x = ‖x‖e_1".',
            en: 'With "u_1 = x + ‖x‖e_1", the result is "U_1x = ‖x‖e_1".',
          },
          corect: {
            ro: 'Semnul este minus: U_1x = −‖x‖e_1. Pentru x = (3, 4): u_1 = x + ‖x‖e_1 = (8, 4) și U_1x = (−5, 0).',
            en: 'The sign is minus: U_1x = −‖x‖e_1. For x = (3, 4): u_1 = x + ‖x‖e_1 = (8, 4) and U_1x = (−5, 0).',
          },
        },
        {
          loc: { doc: 'slide', curs: 'IV', titlu: 'Transformari ortogonale - reflectori' },
          scrie: {
            ro: 'Cu "x̃ = [0(1 : k − 1) x(k : m)]ᵀ" și "u_k = x̃ + ‖x̃‖e_k" rezultă "(U_kx)(k : m) = ‖x‖e_1".',
            en: 'With "x̃ = [0(1 : k − 1) x(k : m)]ᵀ" and "u_k = x̃ + ‖x̃‖e_k", the result is "(U_kx)(k : m) = ‖x‖e_1".',
          },
          corect: {
            ro: '(U_kx)(k : m) = −‖x̃‖e_1, unde x̃ are componentele x(k : m) ale lui x și 0 în rest: semnul este minus, iar norma este doar a acestei părți a lui x.',
            en: '(U_kx)(k : m) = −‖x̃‖e_1, where x̃ has the components x(k : m) of x and 0 elsewhere: the sign is minus, and the norm is only that of this part of x.',
          },
        },
        {
          loc: { doc: 'seminar', nr: 3, loc: 'Problema 3.13' },
          scrie: {
            ro: '"reflectorul U = I₂ − 2uuᵀ/‖u‖".',
            en: '"reflectorul U = I₂ − 2uuᵀ/‖u‖" (the reflector U = I₂ − 2uuᵀ/‖u‖).',
          },
          corect: {
            ro: 'Reflectorul dat de vectorul u este U = I₂ − 2uuᵀ/‖u‖²; altfel matricea nu este ortogonală decât pentru ‖u‖ = 1.',
            en: 'The reflector given by the vector u is U = I₂ − 2uuᵀ/‖u‖²; otherwise the matrix is orthogonal only for ‖u‖ = 1.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'IV', titlu: 'Transformari ortogonale' },
        { doc: 'slide', curs: 'IV', titlu: 'Transformari ortogonale - reflectori' },
        { doc: 'seminar', nr: 3, loc: 'Problema 3.5' },
        { doc: 'seminar', nr: 3, loc: 'Problema 3.9' },
        { doc: 'slide', curs: 'IV', titlu: 'Triangularizare ortogonala - exemplu 1', pentru: EXEMPLUL },
      ],
      cere: ['ortogonala', 'norma', 'produs_scalar', 'simetrica'],
    },
    {
      id: 'qr',
      grup: 'ortogonal',
      titlu: { ro: 'Triangularizarea ortogonală (QR)', en: 'Orthogonal triangularization (QR)' },
      text: {
        ro: 'Aplicând câte un reflector pe fiecare coloană, U_s ··· U_1 A = R cu R superior triunghiulară, deci A = QR cu Q = U_1 ··· U_s ortogonală; sunt s = min(m − 1, n) reflectori. Algoritmul QR scrie R peste triunghiul superior al lui A și păstrează sub diagonală, în locul zerourilor, vectorii Householder scalați; u_kk se ține separat, în β_k. Costă ≈ 2(mn² − n³/3) flopi; pentru o matrice pătrată, dublu față de eliminarea gaussiană, de aceea pentru un sistem pătrat se preferă de obicei eliminarea.',
        en: 'Applying one reflector per column gives U_s ··· U_1 A = R with R upper triangular, so A = QR with Q = U_1 ··· U_s orthogonal; there are s = min(m − 1, n) reflectors. Algorithm QR writes R over the upper triangle of A and keeps below the diagonal, in place of the zeros, the scaled Householder vectors; u_kk is kept separately, in β_k. It costs ≈ 2(mn² − n³/3) flops; for a square matrix, twice as much as Gaussian elimination, which is why elimination is usually preferred for a square system.',
      },
      formula: 'Q^T A = R, \\qquad Q = U_1 U_2 \\cdots U_s',
      greseli: [
        {
          loc: { doc: 'slide', curs: 'IV', titlu: 'Triangularizare ortogonala - exemplu 2' },
          scrie: {
            ro: 'Pentru A = [R; C], cu R superior triunghiulară de ordin n, "numarul de operatii se reduc de la 2(mn² − n³/3) la 2[(m − n)n² − n³/3]".',
            en: 'For A = [R; C], with R upper triangular of order n, "numarul de operatii se reduc de la 2(mn² − n³/3) la 2[(m − n)n² − n³/3]" (the number of operations drops from 2(mn² − n³/3) to 2[(m − n)n² − n³/3]).',
          },
          corect: {
            ro: 'Numărul de operații se reduce la ≈ 2(m − n)n²: fiecare vector Householder are doar m − n + 1 elemente nenule. Formula scrisă dă −72 pentru m = 7 și n = 6.',
            en: 'The number of operations drops to ≈ 2(m − n)n²: every Householder vector has only m − n + 1 nonzero entries. The formula written gives −72 for m = 7 and n = 6.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'IV', titlu: 'Triangularizare ortogonala' },
      ],
      cere: ['reflector', 'ortogonala', 'triunghiulara', 'flop', 'eliminare'],
    },
    {
      id: 'rotatie',
      grup: 'ortogonal',
      titlu: { ro: 'Rotația Givens', en: 'The Givens rotation' },
      text: {
        ro: 'O rotație în planul (k, i) este matricea P_ki egală cu matricea unitate în afara liniilor și coloanelor k și i, unde are c și s pe linia k și −s și c pe linia i, cu c² + s² = 1. Este ortogonală, dar, pentru s ≠ 0, nu este simetrică. Produsul P_ki x schimbă doar componentele k și i: cu r = ±√(x_k² + x_i²), c = x_k/r și s = x_i/r, componenta k devine r și componenta i devine 0. Dacă x_k = x_i = 0, atunci r = 0 și împărțirea la r nu se poate face, dar nici nu este nimic de anulat: se ia c = 1 și s = 0, adică rotația este matricea unitate. Algoritmul ROTG dă lui r semnul componentei mai mari în modul; cu această alegere c și s se pot reface dintr-un singur număr, memorat în locul elementului anulat. O rotație anulează deci un singur element; de aceea se folosește la matrice cu structură, ca cele Hessenberg, unde într-o coloană este un singur element de anulat. Pentru o coloană plină este nevoie de un șir de rotații: triangularizarea cu rotații a unei matrice oarecare costă ≈ 3n²(m − n/3) flopi, de aproximativ 1.5 ori cât cea cu reflectori, ≈ 2n²(m − n/3); înmulțirile singure sunt de două ori mai multe.',
        en: 'A rotation in the plane (k, i) is the matrix P_ki equal to the identity matrix outside rows and columns k and i, where it has c and s in row k and −s and c in row i, with c² + s² = 1. It is orthogonal but, for s ≠ 0, not symmetric. The product P_ki x changes only components k and i: with r = ±√(x_k² + x_i²), c = x_k/r and s = x_i/r, component k becomes r and component i becomes 0. If x_k = x_i = 0, then r = 0 and the division by r cannot be done, but there is nothing to annihilate either: c = 1 and s = 0 are taken, that is the rotation is the identity matrix. Algorithm ROTG gives r the sign of the component larger in absolute value; with this choice c and s can be rebuilt from a single number, stored in place of the annihilated entry. A rotation thus annihilates a single entry; this is why it is used on structured matrices, such as Hessenberg ones, where a column has a single entry to annihilate. A full column needs a sequence of rotations: triangularizing a general matrix with rotations costs ≈ 3n²(m − n/3) flops, about 1.5 times as much as with reflectors, ≈ 2n²(m − n/3); the multiplications alone are twice as many.',
      },
      formula: 'P_{ki} = \\begin{bmatrix} I & & & & \\\\ & c & & s & \\\\ & & I & & \\\\ & -s & & c & \\\\ & & & & I \\end{bmatrix}, \\qquad \\begin{bmatrix} c & s \\\\ -s & c \\end{bmatrix} \\begin{bmatrix} x_k \\\\ x_i \\end{bmatrix} = \\begin{bmatrix} r \\\\ 0 \\end{bmatrix}, \\qquad c = \\frac{x_k}{r}, \\;\\; s = \\frac{x_i}{r}, \\;\\; r = \\pm\\sqrt{x_k^2 + x_i^2}',
      exemplu: {
        ro: 'Pentru x = (3, 2, 4) și planul (1, 3): r = √(3² + 4²) = 5, c = 3/5, s = 4/5 și P_13 x = (5, 2, 0); r este pozitiv pentru că x_3, componenta mai mare în modul, este pozitivă. Pentru x = (3, 2, −4), ROTG dă r = −5, c = −3/5, s = 4/5 și P_13 x = (−5, 2, 0).',
        en: 'For x = (3, 2, 4) and the plane (1, 3): r = √(3² + 4²) = 5, c = 3/5, s = 4/5 and P_13 x = (5, 2, 0); r is positive because x_3, the component larger in absolute value, is positive. For x = (3, 2, −4), ROTG gives r = −5, c = −3/5, s = 4/5 and P_13 x = (−5, 2, 0).',
      },
      greseli: [
        {
          loc: { doc: 'carte', loc: 'secțiunea 3.3' },
          scrie: {
            ro: 'Despre triangularizarea cu rotații: "numărul de operații efectuat aici este dublu față de algoritmul similar care utilizează reflectori".',
            en: 'About triangularization with rotations: "numărul de operații efectuat aici este dublu față de algoritmul similar care utilizează reflectori" (the number of operations made here is double that of the similar algorithm that uses reflectors).',
          },
          corect: {
            ro: 'Triangularizarea cu rotații face de aproximativ 1.5 ori mai mulți flopi decât cea cu reflectori, ≈ 3n²(m − n/3) față de ≈ 2n²(m − n/3); doar înmulțirile sunt de două ori mai multe.',
            en: 'Triangularization with rotations takes about 1.5 times as many flops as with reflectors, ≈ 3n²(m − n/3) against ≈ 2n²(m − n/3); only the multiplications are twice as many.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'IV', titlu: 'Transformari ortogonale' },
        { doc: 'slide', curs: 'IV', titlu: 'Transformari ortogonale - rotatii' },
        { doc: 'seminar', nr: 3, loc: 'Problema 3.5' },
        { doc: 'carte', loc: 'secțiunea 3.1', pentru: { ro: 'Cazul r = 0', en: 'The case r = 0' } },
        { doc: 'carte', loc: 'secțiunea 3.3', pentru: { ro: 'Triangularizarea cu rotații', en: 'Triangularization with rotations' } },
        { doc: 'slide', curs: 'IV', titlu: 'Transformari elementare - exemplu rotatie', pentru: EXEMPLUL },
      ],
      cere: ['ortogonala', 'identitate', 'norma', 'hessenberg', 'qr'],
    },
    {
      id: 'factorizare_qr',
      grup: 'ortogonal',
      titlu: { ro: 'Factorizarea QR (forma economică)', en: 'The QR factorization (economy form)' },
      text: {
        ro: 'Pentru m ≥ n, triangularizarea ortogonală dă A = QR cu R = [R′; 0]: doar primele n linii ale lui R sunt nenule. Împărțind la fel Q = [Q′ Q″], cu Q′ formată din primele n coloane, rămâne A = Q′R′, cu Q′ de tip m × n cu coloane ortonormale și R′ pătrată, superior triunghiulară. Aceasta este factorizarea QR. Dacă A este monică, R′ este inversabilă, iar factorizarea este unică dacă se cere ca R′ să aibă diagonala pozitivă. Algoritmul QR păstrează Q sub formă de reflectori; când este nevoie de Q′ ca matrice, algoritmul GQR o formează aplicând reflectorii în ordine inversă.',
        en: 'For m ≥ n, orthogonal triangularization gives A = QR with R = [R′; 0]: only the first n rows of R are nonzero. Splitting Q = [Q′ Q″] the same way, with Q′ made of the first n columns, what remains is A = Q′R′, with Q′ of type m × n with orthonormal columns and R′ square, upper triangular. This is the QR factorization. If A is monic, R′ is invertible, and the factorization is unique if R′ is required to have a positive diagonal. Algorithm QR keeps Q in the form of reflectors; when Q′ is needed as a matrix, algorithm GQR forms it by applying the reflectors in reverse order.',
      },
      formula: "A = \\begin{bmatrix} Q' & Q'' \\end{bmatrix} \\begin{bmatrix} R' \\\\ 0 \\end{bmatrix} = Q' R', \\qquad Q'^T Q' = I_n",
      exemplu: {
        ro: 'Pentru A = [3; 4], o singură coloană: Q′ = [3/5; 4/5] și R′ = [5]. Cu un reflector ies R′ = [−5] și Q′ = [−3/5; −4/5], la fel de corect; condiția de diagonală pozitivă o alege pe prima.',
        en: 'For A = [3; 4], a single column: Q′ = [3/5; 4/5] and R′ = [5]. A reflector gives R′ = [−5] and Q′ = [−3/5; −4/5], equally correct; the positive diagonal condition picks the first one.',
      },
      sursa: [
        { doc: 'slide', curs: 'IV', titlu: 'Factorizarea QR: m ≥ n' },
        { doc: 'slide', curs: 'IV', titlu: 'Triangularizare ortogonala' },
      ],
      cere: ['qr', 'ortonormali', 'monica_epica', 'reflector', 'bloc', 'nesingulara'],
    },
    {
      id: 'baze_qr',
      grup: 'ortogonal',
      titlu: { ro: 'Baze ortogonale din factorizarea QR', en: 'Orthogonal bases from the QR factorization' },
      text: {
        ro: 'Pentru A monică, coloanele lui A și coloanele lui Q′ generează același subspațiu, Im A; cele ale lui Q′ sunt în plus ortonormale, deci formează o bază ortonormală a lui Im A. Coloanele rămase ale lui Q, cele din Q″, formează o bază ortonormală a complementului ortogonal, Ker Aᵀ. Împărțirea Q = [Q′ Q″] corespunde deci descompunerii lui Rᵐ în Im A și Ker Aᵀ. Proiectorii ortogonali pe cele două subspații sunt P_1 = Q′Q′ᵀ = A(AᵀA)⁻¹Aᵀ și P_2 = Q″Q″ᵀ, cu P_1 + P_2 = I.',
        en: 'For A monic, the columns of A and the columns of Q′ generate the same subspace, Im A; those of Q′ are in addition orthonormal, so they form an orthonormal basis of Im A. The remaining columns of Q, those of Q″, form an orthonormal basis of the orthogonal complement, Ker Aᵀ. The split Q = [Q′ Q″] thus corresponds to the decomposition of Rᵐ into Im A and Ker Aᵀ. The orthogonal projectors onto the two subspaces are P_1 = Q′Q′ᵀ = A(AᵀA)⁻¹Aᵀ and P_2 = Q″Q″ᵀ, with P_1 + P_2 = I.',
      },
      formula: "P_1 = Q' Q'^T = A (A^T A)^{-1} A^T, \\qquad P_2 = Q'' Q''^T, \\qquad P_1 + P_2 = I_m",
      exemplu: {
        ro: 'Pentru A = [1 0; 0 1; 1 1]: Im A este planul y_3 = y_1 + y_2, iar Q″ are o singură coloană, (1, 1, −1)/√3 sau opusa ei, direcția lui Ker Aᵀ.',
        en: 'For A = [1 0; 0 1; 1 1]: Im A is the plane y_3 = y_1 + y_2, and Q″ has a single column, (1, 1, −1)/√3 or its opposite, the direction of Ker Aᵀ.',
      },
      greseli: [
        {
          loc: { doc: 'seminar', nr: 3, loc: 'secțiunea 3.1' },
          scrie: {
            ro: 'Că Q(:, 1 : n) și Q(:, n + 1 : m) dau baze ortonormale pentru Im A și Ker Aᵀ: "vezi problema rezolvată 3.9".',
            en: 'That Q(:, 1 : n) and Q(:, n + 1 : m) give orthonormal bases of Im A and Ker Aᵀ: "vezi problema rezolvată 3.9" (see solved problem 3.9).',
          },
          corect: {
            ro: 'Că Q(:, 1 : n) și Q(:, n + 1 : m) dau baze ortonormale pentru Im A și Ker Aᵀ se demonstrează în problema rezolvată 3.8.',
            en: 'That Q(:, 1 : n) and Q(:, n + 1 : m) give orthonormal bases of Im A and Ker Aᵀ is proved in solved problem 3.8.',
          },
        },
        {
          loc: { doc: 'seminar', nr: 3, loc: 'Problema 3.8' },
          scrie: {
            ro: 'Despre coloanele lui Q″: "vom arăta că Ker Aᵀ = Im Q′ arătând că Ker Aᵀ ⊂ Im Q″ și Im Q″ ⊂ Ker Aᵀ".',
            en: 'About the columns of Q″: "vom arăta că Ker Aᵀ = Im Q′ arătând că Ker Aᵀ ⊂ Im Q″ și Im Q″ ⊂ Ker Aᵀ" (we will show that Ker Aᵀ = Im Q′ by showing that Ker Aᵀ ⊂ Im Q″ and Im Q″ ⊂ Ker Aᵀ).',
          },
          corect: {
            ro: 'Ker Aᵀ = Im Q″, cum spun și cele două incluziuni. Im Q′ este Im A, complementul ortogonal al lui Ker Aᵀ.',
            en: 'Ker Aᵀ = Im Q″, as the two inclusions also say. Im Q′ is Im A, the orthogonal complement of Ker Aᵀ.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'IV', titlu: 'Interpretarea geometrica a factorizarii QR' },
        { doc: 'seminar', nr: 3, loc: 'secțiunea 3.1' },
        { doc: 'seminar', nr: 3, loc: 'Problema 3.8' },
        { doc: 'slide', curs: 'II', titlu: 'Matrice in R^(m×n)', pentru: EXEMPLUL },
      ],
      cere: ['factorizare_qr', 'imagine_nucleu', 'ortonormali', 'proiector', 'complement_ortogonal'],
    },
    {
      id: 'cmmp',
      grup: 'ortogonal',
      titlu: { ro: 'Cele mai mici pătrate (CMMP)', en: 'Least squares' },
      text: {
        ro: 'Când sunt mai multe ecuații decât necunoscute (m > n), Ax = b nu are în general soluție; se caută x care face reziduul r = b − Ax cât mai scurt. Un astfel de x se numește pseudosoluție, sau soluție în sensul celor mai mici pătrate. Pseudosoluția există mereu și este unică exact când coloanele lui A sunt liniar independente (A este monică), și atunci x* = (AᵀA)⁻¹Aᵀb = A⁺b, cu A⁺ pseudoinversa lui A. Se obține cu QR (Algoritmul SQR), fără AᵀA: d = Qᵀb, apoi sistemul superior triunghiular format din primele n linii, R′x = d′; norma restului lui d este lungimea reziduului minim. La soluție, reziduul este perpendicular pe coloanele lui A. Gramianul AᵀA nu se formează: numărul lui de condiționare este pătratul celui al lui A, deci formarea lui poate pierde de două ori mai multe cifre decât lucrul direct pe A.',
        en: 'With more equations than unknowns (m > n), Ax = b usually has no solution; one looks for the x that makes the residual r = b − Ax as short as possible. Such an x is called a pseudosolution, or a solution in the least squares sense. A pseudosolution always exists and is unique exactly when the columns of A are linearly independent (A is monic), and then x* = (AᵀA)⁻¹Aᵀb = A⁺b, with A⁺ the pseudoinverse of A. QR gives it (Algorithm SQR), without AᵀA: d = Qᵀb, then the upper triangular system formed by the first n rows, R′x = d′; the norm of the rest of d is the length of the minimal residual. At the solution, the residual is perpendicular to the columns of A. The Gramian AᵀA is not formed: its condition number is the square of that of A, so forming it can lose twice as many digits as working directly on A.',
      },
      formula: '\\min_x \\|b - Ax\\|, \\qquad A^T (b - Ax) = 0',
      exemplu: {
        ro: 'Pentru A = [2 3; −1 1; 2 −1] și b = (1, 2, 3): x* = (2/3, 0), iar reziduul r = (−1/3, 8/3, 5/3) are lungimea √10 ≈ 3.16 și este perpendicular pe ambele coloane ale lui A.',
        en: 'For A = [2 3; −1 1; 2 −1] and b = (1, 2, 3): x* = (2/3, 0), and the residual r = (−1/3, 8/3, 5/3) has length √10 ≈ 3.16 and is perpendicular to both columns of A.',
      },
      sursa: [
        { doc: 'slide', curs: 'IV', titlu: 'Rezolvarea de sisteme liniare: m ≠ n' },
        { doc: 'slide', curs: 'IV', titlu: 'Rezolvarea problemei CMMP: m > n' },
        { doc: 'slide', curs: 'IV', titlu: 'Calculul solutiei CMMP: m > n' },
        { doc: 'slide', curs: 'IV', titlu: 'Legatura intre factorizarea QR si Cholesky' },
        { doc: 'slide', curs: 'IV', titlu: 'Problema CMMP - exemplul 1', pentru: EXEMPLUL },
      ],
      cere: ['sub_supradeterminat', 'monica_epica', 'qr', 'substitutie', 'norma', 'produs_scalar'],
    },
    {
      id: 'regresie',
      grup: 'ortogonal',
      titlu: { ro: 'Aproximarea datelor (fitting) și matricea Vandermonde', en: 'Data fitting and the Vandermonde matrix' },
      text: {
        ro: 'Se dau m măsurători (t_i, b_i) și n funcții de bază f_1, ..., f_n, numite regresori; se caută coeficienții x_1, ..., x_n pentru care x_1 f_1(t_i) + ... + x_n f_n(t_i) este cât mai aproape de b_i în toate punctele. Scrisă pentru toate măsurătorile, cerința este sistemul Ax = b cu a_ij = f_j(t_i), de regulă supradeterminat (m mult mai mare decât n), care se rezolvă în sensul celor mai mici pătrate. Pentru un polinom de grad cel mult n − 1 funcțiile de bază sunt puterile 1, t, ..., tⁿ⁻¹, iar A, cu a_ij = t_i^(j−1), se numește matrice Vandermonde.',
        en: 'There are m measurements (t_i, b_i) and n basis functions f_1, ..., f_n, called regressors; the coefficients x_1, ..., x_n are sought for which x_1 f_1(t_i) + ... + x_n f_n(t_i) is as close as possible to b_i at all the points. Written for all the measurements, the requirement is the system Ax = b with a_ij = f_j(t_i), usually overdetermined (m much larger than n), which is solved in the least squares sense. For a polynomial of degree at most n − 1 the basis functions are the powers 1, t, ..., tⁿ⁻¹, and A, with a_ij = t_i^(j−1), is called a Vandermonde matrix.',
      },
      formula: 'A = \\begin{bmatrix} 1 & t_1 & \\cdots & t_1^{n-1} \\\\ 1 & t_2 & \\cdots & t_2^{n-1} \\\\ \\vdots & \\vdots & & \\vdots \\\\ 1 & t_m & \\cdots & t_m^{n-1} \\end{bmatrix}, \\qquad \\min_x \\sum_{i=1}^{m} \\bigl(x_1 f_1(t_i) + \\cdots + x_n f_n(t_i) - b_i\\bigr)^2',
      exemplu: {
        ro: 'Dreapta care aproximează punctele (0, 1), (1, 2), (2, 2): A = [1 0; 1 1; 1 2], b = (1, 2, 2). Soluția în sensul celor mai mici pătrate este x = (7/6, 1/2), adică dreapta 7/6 + t/2.',
        en: 'The line that fits the points (0, 1), (1, 2), (2, 2): A = [1 0; 1 1; 1 2], b = (1, 2, 2). The least squares solution is x = (7/6, 1/2), that is the line 7/6 + t/2.',
      },
      sursa: [
        { doc: 'slide', curs: 'IV', titlu: 'Applicatie CMMP - 1' },
        { doc: 'slide', curs: 'IV', titlu: 'Aplicatie CMMP - 2' },
      ],
      cere: ['cmmp', 'sub_supradeterminat'],
    },
    {
      id: 'proiectie_cmmp',
      grup: 'ortogonal',
      titlu: { ro: 'Interpretarea geometrică a celor mai mici pătrate', en: 'The geometric view of least squares' },
      text: {
        ro: 'Vectorii de forma Ax umplu subspațiul Im A; a rezolva Ax = b în sensul celor mai mici pătrate înseamnă a găsi punctul din Im A cel mai apropiat de b. Acest punct, Ax*, este proiecția ortogonală a lui b pe Im A, iar reziduul minim b − Ax* este perpendiculara dusă din b pe Im A. Astfel b se desparte în două părți ortogonale: b_1 = Ax* în Im A și b_2 = b − Ax* în Ker Aᵀ; alegerea lui x poate schimba doar distanța până la b_1, nu și pe b_2. Cu factorizarea QR, b_1 = Q′Q′ᵀb, iar ‖b_2‖ este norma ultimelor m − n componente ale lui Qᵀb.',
        en: 'The vectors of the form Ax fill the subspace Im A; solving Ax = b in the least squares sense means finding the point of Im A closest to b. This point, Ax*, is the orthogonal projection of b onto Im A, and the minimal residual b − Ax* is the perpendicular dropped from b onto Im A. So b splits into two orthogonal parts: b_1 = Ax* in Im A and b_2 = b − Ax* in Ker Aᵀ; the choice of x can change only the distance to b_1, not b_2. With the QR factorization, b_1 = Q′Q′ᵀb, and ‖b_2‖ is the norm of the last m − n components of Qᵀb.',
      },
      formula: 'b = \\underbrace{A x^*}_{b_1 \\,\\in\\, \\mathrm{Im} A} + \\underbrace{(b - A x^*)}_{b_2 \\,\\in\\, \\mathrm{Ker} A^T}, \\qquad \\|b - Ax\\|^2 = \\|b_1 - Ax\\|^2 + \\|b_2\\|^2',
      exemplu: {
        ro: 'O singură necunoscută, a x = b cu a = (1, 1) și b = (3, 1): x* = aᵀb/‖a‖² = 2, proiecția este b_1 = (2, 2), iar reziduul b_2 = (1, −1) este ortogonal pe a.',
        en: 'A single unknown, a x = b with a = (1, 1) and b = (3, 1): x* = aᵀb/‖a‖² = 2, the projection is b_1 = (2, 2), and the residual b_2 = (1, −1) is orthogonal to a.',
      },
      sursa: [
        { doc: 'slide', curs: 'IV', titlu: 'Problema CMMP - interpretarea geometrica' },
        { doc: 'slide', curs: 'IV', titlu: 'Rezolvarea problemei CMMP: m > n' },
        { doc: 'slide', curs: 'IV', titlu: 'Rezolvarea problemei CMMP - interpretarea geometrica' },
        { doc: 'slide', curs: 'IV', titlu: 'Calculul solutiei CMMP: m > n' },
        { doc: 'slide', curs: 'IV', titlu: 'Problema CMMP - exemplul 2' },
        { doc: 'seminar', nr: 3, loc: 'secțiunea 3.1' },
      ],
      cere: ['cmmp', 'imagine_nucleu', 'proiector', 'pitagora', 'factorizare_qr'],
    },
    {
      id: 'lq',
      grup: 'ortogonal',
      titlu: { ro: 'Triangularizarea la dreapta și factorizarea LQ', en: 'Right triangularization and the LQ factorization' },
      text: {
        ro: 'Pentru o matrice cu m ≤ n, reflectorii se aplică la dreapta, pe linii în loc de coloane: există Z ortogonală cu AZ = L = [L′ 0], unde L′ este pătrată, inferior triunghiulară. Notând V = Zᵀ și V′ primele m linii ale lui V, rezultă factorizarea LQ, A = L′V′, în care V′ are liniile ortonormale, V′V′ᵀ = I_m. Este factorizarea QR a lui Aᵀ, transpusă. Dacă A este epică, L′ este inversabilă. Factorizarea LQ se folosește la sistemele subdeterminate, așa cum QR se folosește la cele supradeterminate.',
        en: 'For a matrix with m ≤ n, the reflectors are applied on the right, on rows instead of columns: there is an orthogonal Z with AZ = L = [L′ 0], where L′ is square, lower triangular. Writing V = Zᵀ and V′ for the first m rows of V, one gets the LQ factorization, A = L′V′, in which V′ has orthonormal rows, V′V′ᵀ = I_m. It is the QR factorization of Aᵀ, transposed. If A is epic, L′ is invertible. The LQ factorization is used for underdetermined systems, as QR is used for overdetermined ones.',
      },
      formula: "A Z = \\begin{bmatrix} L' & 0 \\end{bmatrix}, \\qquad A = L' V', \\qquad V' V'^T = I_m",
      exemplu: {
        ro: 'Pentru A = [3 4], o singură linie: o factorizare LQ este L′ = [5] și V′ = [3/5 4/5], cu V′V′ᵀ = 1.',
        en: 'For A = [3 4], a single row: one LQ factorization is L′ = [5] and V′ = [3/5 4/5], with V′V′ᵀ = 1.',
      },
      sursa: [
        { doc: 'slide', curs: 'IV', titlu: 'Sisteme liniare subdeterminate: m ≤ n' },
        { doc: 'slide', curs: 'IV', titlu: 'Calculul solutiei CMMP: m ≤ n' },
        { doc: 'seminar', nr: 3, loc: 'Problema 3.17' },
      ],
      cere: ['qr', 'reflector', 'ortogonala', 'triunghiulara', 'monica_epica', 'ortonormali', 'nesingulara', 'sub_supradeterminat'],
    },
    {
      id: 'solutie_normala',
      grup: 'ortogonal',
      titlu: { ro: 'Soluția normală a unui sistem subdeterminat', en: 'The normal solution of an underdetermined system' },
      text: {
        ro: 'Un sistem subdeterminat care are soluții are o infinitate; soluția normală este cea de normă euclidiană minimă. Dacă A este epică (linii liniar independente), sistemul are soluții pentru orice b, iar soluția normală este x* = Aᵀ(AAᵀ)⁻¹b. Ea este singura soluție ortogonală pe Ker A, adică singura care se scrie ca o combinație liniară a liniilor lui A. Formula nu se folosește la calcul: se triangularizează A la dreapta, AZ = [L′ 0], se rezolvă L′u′ = b prin substituție înainte și se ia x* = Z [u′; 0].',
        en: 'An underdetermined system that has solutions has infinitely many; the normal solution is the one of minimal Euclidean norm. If A is epic (linearly independent rows), the system has solutions for every b, and the normal solution is x* = Aᵀ(AAᵀ)⁻¹b. It is the only solution orthogonal to Ker A, that is the only one that is a linear combination of the rows of A. The formula is not used for computing: A is triangularized on the right, AZ = [L′ 0], the system L′u′ = b is solved by forward substitution, and x* = Z [u′; 0].',
      },
      formula: 'x^* = \\arg\\min_{Ax = b} \\|x\\|, \\qquad x^* = A^T (A A^T)^{-1} b',
      exemplu: {
        ro: 'O singură ecuație, aᵀx = b: x* = b · a / ‖a‖². Pentru x_1 + x_2 = 2: a = (1, 1) și x* = (1, 1), cu norma √2 ≈ 1.41; altă soluție, (2, 0), are norma 2.',
        en: 'A single equation, aᵀx = b: x* = b · a / ‖a‖². For x_1 + x_2 = 2: a = (1, 1) and x* = (1, 1), with norm √2 ≈ 1.41; another solution, (2, 0), has norm 2.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'IV', titlu: 'Rezolvarea problemei CMMP: m ≤ n' },
          scrie: {
            ro: 'Despre soluția normală, cea de normă minimă dintre soluțiile sistemului Ax = b: "Problema (CMMP) are solutie unica ⇔ A este epica".',
            en: 'About the normal solution, the one of minimal norm among the solutions of the system Ax = b: "Problema (CMMP) are solutie unica ⇔ A este epica" (problem (CMMP) has a unique solution ⇔ A is epic).',
          },
          corect: {
            ro: 'Soluția normală este unică ori de câte ori sistemul are soluții. A epică este condiția ca sistemul să aibă soluții pentru orice b.',
            en: 'The normal solution is unique whenever the system has solutions. A epic is the condition for the system to have solutions for every b.',
          },
        },
        {
          loc: { doc: 'seminar', nr: 3, loc: 'Problema 3.11' },
          scrie: {
            ro: 'Pentru ecuația aᵀx = γ, cu a ∈ Rⁿ: "Dați o interpretare geometrică pentru m = 2".',
            en: 'For the equation aᵀx = γ, with a ∈ Rⁿ: "Dați o interpretare geometrică pentru m = 2" (give a geometric interpretation for m = 2).',
          },
          corect: {
            ro: 'Interpretarea geometrică a ecuației aᵀx = γ este pentru n = 2: este o singură ecuație, deci m = 1, cu două necunoscute, cum arată și figura.',
            en: 'The geometric interpretation of the equation aᵀx = γ is for n = 2: it is a single equation, so m = 1, with two unknowns, as the figure shows too.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'IV', titlu: 'Rezolvarea de sisteme liniare: m ≠ n' },
        { doc: 'slide', curs: 'IV', titlu: 'Rezolvarea problemei CMMP: m ≤ n' },
        { doc: 'slide', curs: 'IV', titlu: 'Calculul solutiei CMMP: m ≤ n' },
        { doc: 'slide', curs: 'IV', titlu: 'Problema CMMP - exemplu' },
        { doc: 'seminar', nr: 3, loc: 'secțiunea 3.1' },
        { doc: 'seminar', nr: 3, loc: 'Problema 3.11' },
      ],
      cere: ['sub_supradeterminat', 'existenta_unicitate', 'monica_epica', 'norma', 'lq'],
    },
    {
      id: 'pseudoinversa',
      grup: 'ortogonal',
      titlu: { ro: 'Pseudoinversa', en: 'The pseudoinverse' },
      text: {
        ro: 'Pseudoinversa A⁺ este matricea care dă soluția în sensul celor mai mici pătrate, x* = A⁺b, așa cum inversa dă soluția unui sistem pătrat. Pentru A monică, A⁺ = (AᵀA)⁻¹Aᵀ este o inversă la stânga, A⁺A = I_n; pentru A epică, A⁺ = Aᵀ(AAᵀ)⁻¹ este o inversă la dreapta, AA⁺ = I_m, iar x* este soluția normală; pentru A pătrată inversabilă, A⁺ = A⁻¹. În toate cazurile AA⁺A = A și A⁺AA⁺ = A⁺, iar AA⁺ este proiectorul ortogonal pe Im A. Ca și inversa, pseudoinversa se calculează doar la cerere explicită; din factorizarea QR, pentru A monică, A⁺ = R′⁻¹Q′ᵀ.',
        en: 'The pseudoinverse A⁺ is the matrix that gives the least squares solution, x* = A⁺b, as the inverse gives the solution of a square system. For A monic, A⁺ = (AᵀA)⁻¹Aᵀ is a left inverse, A⁺A = I_n; for A epic, A⁺ = Aᵀ(AAᵀ)⁻¹ is a right inverse, AA⁺ = I_m, and x* is the normal solution; for A square and invertible, A⁺ = A⁻¹. In all cases AA⁺A = A and A⁺AA⁺ = A⁺, and AA⁺ is the orthogonal projector onto Im A. Like the inverse, the pseudoinverse is computed only on explicit request; from the QR factorization, for A monic, A⁺ = R′⁻¹Q′ᵀ.',
      },
      formula: 'A^+ = (A^T A)^{-1} A^T \\;\\; (\\mathrm{rang}\\,A = n), \\qquad A^+ = A^T (A A^T)^{-1} \\;\\; (\\mathrm{rang}\\,A = m), \\qquad A A^+ A = A',
      exemplu: {
        ro: 'Pentru A = [1; 1], monică: A⁺ = [1/2 1/2], A⁺A = [1], iar AA⁺ = [1/2 1/2; 1/2 1/2] este proiectorul pe direcția (1, 1). Pentru A = [1 1], epică: A⁺ = [1/2; 1/2] și AA⁺ = [1].',
        en: 'For A = [1; 1], monic: A⁺ = [1/2 1/2], A⁺A = [1], and AA⁺ = [1/2 1/2; 1/2 1/2] is the projector onto the direction (1, 1). For A = [1 1], epic: A⁺ = [1/2; 1/2] and AA⁺ = [1].',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'I', titlu: 'Aplicatii - descompunerea valorilor singulare' },
          scrie: {
            ro: '"rang intreg pe linii: A† = (AᵀA)⁻¹Aᵀ".',
            en: '"rang intreg pe linii: A† = (AᵀA)⁻¹Aᵀ" (full row rank: A† = (AᵀA)⁻¹Aᵀ).',
          },
          corect: {
            ro: 'Formula (AᵀA)⁻¹Aᵀ este pentru rang întreg pe coloane; pentru rang întreg pe linii, A⁺ = Aᵀ(AAᵀ)⁻¹. Pentru A = [1 0 1; 0 1 1], AᵀA este singulară.',
            en: 'The formula (AᵀA)⁻¹Aᵀ is for full column rank; for full row rank, A⁺ = Aᵀ(AAᵀ)⁻¹. For A = [1 0 1; 0 1 1], AᵀA is singular.',
          },
        },
        {
          loc: { doc: 'slide', curs: 'IV', titlu: 'Patru metode de a rezolva cmmp - recapitulare' },
          scrie: {
            ro: 'Despre pseudoinversa A⁺: "orice vector din Im(A) il lasa pe loc: A⁺Ax = x".',
            en: 'About the pseudoinverse A⁺: "orice vector din Im(A) il lasa pe loc: A⁺Ax = x" (it leaves every vector of Im(A) in place: A⁺Ax = x).',
          },
          corect: {
            ro: 'Un vector v din Im A este lăsat pe loc de produsul AA⁺, AA⁺v = v, nu de A⁺, care îl duce în Im Aᵀ. Relația A⁺Ax = x este adevărată pentru x din Im Aᵀ. Pentru A = [2; 0], A⁺ = [1/2 0] duce vectorul (2, 0) din Im A în 1.',
            en: 'A vector v of Im A is left in place by the product AA⁺, AA⁺v = v, not by A⁺, which sends it to Im Aᵀ. The relation A⁺Ax = x is true for x in Im Aᵀ. For A = [2; 0], A⁺ = [1/2 0] sends the vector (2, 0) of Im A to 1.',
          },
        },
        {
          loc: { doc: 'carte', loc: 'secțiunea 3.7' },
          scrie: {
            ro: 'Pentru A monică: "P_1 = AA⁺ și P_2 = I_m − P_1 sunt proiectorii (ortogonali) pe subspațiile S = Im A și respectiv S⊥ = Ker A".',
            en: 'For A monic: "P_1 = AA⁺ și P_2 = I_m − P_1 sunt proiectorii (ortogonali) pe subspațiile S = Im A și respectiv S⊥ = Ker A" (P_1 = AA⁺ and P_2 = I_m − P_1 are the orthogonal projectors onto the subspaces S = Im A and S⊥ = Ker A respectively).',
          },
          corect: {
            ro: 'Complementul ortogonal al lui Im A este Ker Aᵀ; Ker A conține doar vectorul nul când A este monică.',
            en: 'The orthogonal complement of Im A is Ker Aᵀ; Ker A contains only the zero vector when A is monic.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'IV', titlu: 'Rezolvarea problemei CMMP: m > n' },
        { doc: 'slide', curs: 'IV', titlu: 'Calculul pseudoinversei A+' },
        { doc: 'slide', curs: 'IV', titlu: 'Rezolvarea problemei CMMP: m ≤ n' },
        { doc: 'slide', curs: 'IV', titlu: 'Patru metode de a rezolva cmmp - recapitulare' },
        { doc: 'seminar', nr: 3, loc: 'secțiunea 3.1' },
        { doc: 'slide', curs: 'VI', titlu: 'Utilizari ale DVS - 2', pentru: { ro: 'Condițiile Moore-Penrose', en: 'The Moore-Penrose conditions' } },
      ],
      cere: ['cmmp', 'monica_epica', 'solutie_normala', 'proiector', 'factorizare_qr', 'identitate', 'nesingulara'],
    },
    {
      id: 'conditionare_cmmp',
      grup: 'ortogonal',
      titlu: { ro: 'Condiționarea problemei celor mai mici pătrate', en: 'Conditioning of the least squares problem' },
      text: {
        ro: 'Pentru o matrice dreptunghiulară numărul de condiționare se definește cu pseudoinversa și cu norma spectrală: κ(A) = ‖A‖ ‖A⁺‖. Înmulțirea cu matrice ortogonale nu îl schimbă, deci triangularizarea ortogonală nu înrăutățește problema. Pentru A monică, eroarea relativă a soluției poate fi, în cel mai rău caz, de κ(A)² ori perturbația relativă a datelor. Factorul κ(A)² este însă înmulțit cu tangenta unghiului θ dintre b și Im A, deci contează mai ales când reziduul este mare. În formulă datele perturbate sunt A + E și b + f, cu ‖E‖ ≤ ε_A ‖A‖ și ‖f‖ ≤ ε_b ‖b‖, iar x̂* este pseudosoluția sistemului perturbat; marginea este de ordinul întâi, adică neglijează produsele a două perturbații. Pentru A epică, eroarea soluției normale este proporțională cu κ(A).',
        en: 'For a rectangular matrix the condition number is defined with the pseudoinverse and the spectral norm: κ(A) = ‖A‖ ‖A⁺‖. Multiplication by orthogonal matrices does not change it, so orthogonal triangularization does not make the problem worse. For A monic, the relative error of the solution can be, in the worst case, κ(A)² times the relative perturbation of the data. The factor κ(A)² is, however, multiplied by the tangent of the angle θ between b and Im A, so it matters mostly when the residual is large. In the formula the perturbed data are A + E and b + f, with ‖E‖ ≤ ε_A ‖A‖ and ‖f‖ ≤ ε_b ‖b‖, and x̂* is the pseudosolution of the perturbed system; the bound is of first order, that is it neglects the products of two perturbations. For A epic, the error of the normal solution is proportional to κ(A).',
      },
      formula: '\\kappa(A) = \\|A\\|\\, \\|A^+\\|, \\qquad \\frac{\\|\\hat{x}^* - x^*\\|}{\\|x^*\\|} \\le \\bigl(\\kappa^2(A)\\, \\tan\\theta + \\kappa(A)\\bigr)\\, \\epsilon_A + \\frac{\\kappa(A)}{\\cos\\theta}\\, \\epsilon_b',
      exemplu: {
        ro: 'Pentru A = [1 0; 0 0.01; 0 0]: ‖A‖ = 1, A⁺ = [1 0 0; 0 100 0] și ‖A⁺‖ = 100, deci κ(A) = 100 și κ(A)² = 10 000.',
        en: 'For A = [1 0; 0 0.01; 0 0]: ‖A‖ = 1, A⁺ = [1 0 0; 0 100 0] and ‖A⁺‖ = 100, so κ(A) = 100 and κ(A)² = 10 000.',
      },
      greseli: [
        {
          loc: { doc: 'carte', loc: 'secțiunea 3.7' },
          scrie: {
            ro: '"iar b ∈ Rⁿ este un vector arbitrar".',
            en: '"iar b ∈ Rⁿ este un vector arbitrar" (and b ∈ Rⁿ is an arbitrary vector).',
          },
          corect: {
            ro: 'b este din Rᵐ: sistemul Ax = b, cu A de tip m × n, are m ecuații.',
            en: 'b is in Rᵐ: the system Ax = b, with A of type m × n, has m equations.',
          },
        },
        {
          loc: { doc: 'carte', loc: 'secțiunea 3.7' },
          scrie: {
            ro: '"P_1 = A⁺A și P_2 = I_m − P_1 sunt proiectorii pe subspațiile".',
            en: '"P_1 = A⁺A și P_2 = I_m − P_1 sunt proiectorii pe subspațiile" (P_1 = A⁺A and P_2 = I_m − P_1 are the projectors onto the subspaces).',
          },
          corect: {
            ro: 'Pentru A epică, de tip m × n, A⁺A este de ordin n, deci P_2 = I_n − A⁺A este proiectorul pe Ker A. Pentru A = [1 1]: A⁺A = [1/2 1/2; 1/2 1/2], de ordin 2, iar m = 1.',
            en: 'For A epic, of type m × n, A⁺A is of order n, so P_2 = I_n − A⁺A is the projector onto Ker A. For A = [1 1]: A⁺A = [1/2 1/2; 1/2 1/2], of order 2, while m = 1.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'IV', titlu: 'Conditionarea problemelor CMMP' },
        { doc: 'carte', loc: 'secțiunea 3.7' },
        { doc: 'carte', loc: 'Teorema 3.5', pentru: { ro: 'Marginea pentru A monică', en: 'The bound for A monic' } },
        { doc: 'carte', loc: 'Teorema 3.6', pentru: { ro: 'Marginea pentru A epică', en: 'The bound for A epic' } },
      ],
      cere: ['conditionare', 'pseudoinversa', 'norma_matriceala', 'cmmp', 'ortogonala'],
    },
    {
      id: 'gramian',
      grup: 'ortogonal',
      titlu: { ro: 'Gramianul AᵀA și sistemul normal', en: 'The Gramian AᵀA and the normal equations' },
      text: {
        ro: 'Gramianul coloanelor lui A este matricea G = AᵀA: simetrică, pozitiv semidefinită și, dacă A este monică, pozitiv definită. Condiția de minim a problemei celor mai mici pătrate, Aᵀ(b − Ax) = 0, se scrie cu el ca sistemul normal AᵀAx = Aᵀb, care s-ar putea rezolva cu factorizarea Cholesky. Această cale se evită: în norma 2, cu κ(A) = ‖A‖ ‖A⁺‖ pentru o matrice dreptunghiulară, numărul de condiționare al gramianului este pătratul celui al lui A, κ(AᵀA) = κ(A)², deci formarea lui poate pierde de două ori mai multe cifre decât lucrul direct pe A. Legătura cu QR: AᵀA = R′ᵀR′, deci R′ dă factorul Cholesky al gramianului fără a forma AᵀA. Dacă R′ are diagonala pozitivă, factorul Cholesky este chiar R′ᵀ; reflectorii pot da elemente negative pe diagonala lui R′, iar atunci se schimbă semnul liniilor respective.',
        en: 'The Gramian of the columns of A is the matrix G = AᵀA: symmetric, positive semidefinite and, if A is monic, positive definite. The minimum condition of the least squares problem, Aᵀ(b − Ax) = 0, is written with it as the normal equations AᵀAx = Aᵀb, which could be solved with the Cholesky factorization. This path is avoided: in the 2-norm, with κ(A) = ‖A‖ ‖A⁺‖ for a rectangular matrix, the condition number of the Gramian is the square of that of A, κ(AᵀA) = κ(A)², so forming it can lose twice as many digits as working directly on A. The link with QR: AᵀA = R′ᵀR′, so R′ gives the Cholesky factor of the Gramian without forming AᵀA. If R′ has a positive diagonal, the Cholesky factor is R′ᵀ itself; the reflectors can give negative entries on the diagonal of R′, and then the sign of those rows is changed.',
      },
      formula: "G = A^T A = R'^T R', \\qquad A^T A\\, x = A^T b, \\qquad \\kappa(A^T A) = \\kappa(A)^2",
      exemplu: {
        ro: 'Pentru A = [1 0; 0 0.01]: κ(A) = 100, iar AᵀA = [1 0; 0 0.0001] are κ = 10 000. Pentru A = [3; 4]: AᵀA = [25], un reflector dă R′ = [−5], iar factorul Cholesky al lui AᵀA este [5].',
        en: 'For A = [1 0; 0 0.01]: κ(A) = 100, and AᵀA = [1 0; 0 0.0001] has κ = 10 000. For A = [3; 4]: AᵀA = [25], a reflector gives R′ = [−5], and the Cholesky factor of AᵀA is [5].',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'IV', titlu: 'Legatura intre factorizarea QR si Cholesky' },
          scrie: {
            ro: '"mat. sup tr. R′ din factorizarea QR a lui A coincide cu factorul Cholesky al gramianului".',
            en: '"mat. sup tr. R′ din factorizarea QR a lui A coincide cu factorul Cholesky al gramianului" (the upper triangular matrix R′ of the QR factorization of A coincides with the Cholesky factor of the Gramian).',
          },
          corect: {
            ro: 'R′ din factorizarea QR a lui A coincide cu factorul Cholesky al lui AᵀA doar dacă are diagonala pozitivă. Altfel se schimbă întâi semnul liniilor cu elementul diagonal negativ; pentru A = [3; 4], un reflector dă R′ = [−5], iar factorul este [5].',
            en: 'R′ of the QR factorization of A coincides with the Cholesky factor of AᵀA only if it has a positive diagonal. Otherwise the sign of the rows with a negative diagonal entry is changed first; for A = [3; 4], a reflector gives R′ = [−5], and the factor is [5].',
          },
        },
        {
          loc: { doc: 'slide', curs: 'IV', titlu: 'Legatura intre factorizarea QR si Cholesky' },
          scrie: {
            ro: '"necesita calcularea lui AᵀA care este rau conditionata (necesita ridicarea la patrat a elementelor din A)".',
            en: '"necesita calcularea lui AᵀA care este rau conditionata (necesita ridicarea la patrat a elementelor din A)" (it requires computing AᵀA, which is ill conditioned, as it requires squaring the entries of A).',
          },
          corect: {
            ro: 'κ(AᵀA) = κ(A)²: gramianul este rău condiționat doar când A este deja destul de rău condiționată. Pentru coloane ortonormale, AᵀA = I.',
            en: 'κ(AᵀA) = κ(A)²: the Gramian is ill conditioned only when A is already rather ill conditioned. For orthonormal columns, AᵀA = I.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'IV', titlu: 'Legatura intre factorizarea QR si Cholesky' },
        { doc: 'slide', curs: 'IV', titlu: 'Rezolvarea problemei CMMP: m > n' },
        { doc: 'slide', curs: 'IV', titlu: 'Patru metode de a rezolva cmmp - recapitulare' },
        { doc: 'carte', loc: 'secțiunea 3.4' },
        { doc: 'carte', loc: 'secțiunea 3.7', pentru: { ro: 'Numărul de condiționare', en: 'The condition number' } },
      ],
      cere: ['cmmp', 'pozitiv_definita', 'semidefinita', 'monica_epica', 'conditionare', 'conditionare_cmmp', 'cholesky', 'factorizare_qr'],
    },
    {
      id: 'cmmp_general',
      grup: 'ortogonal',
      titlu: { ro: 'Problema generală a celor mai mici pătrate', en: 'The general least squares problem' },
      text: {
        ro: 'Dacă A nu are rang maxim, adică rang A = r < min(m, n), nici soluția în sensul celor mai mici pătrate nu mai este unică: o infinitate de vectori x dau același reziduu minim. Problema generală îl alege dintre ei pe cel de normă minimă, numit tot soluție normală; el este unic și egal cu A⁺b. Se calculează cu triangularizarea ortogonală completă: există Q și Z ortogonale și o matrice de permutare Π cu QᵀAΠZ = [S′ 0; 0 0], unde S′ este superior triunghiulară inversabilă, de ordin r. Aceeași soluție se obține și din descompunerea valorilor singulare a lui A.',
        en: 'If A does not have full rank, that is rank A = r < min(m, n), the least squares solution is no longer unique either: infinitely many vectors x give the same minimal residual. The general problem picks among them the one of minimal norm, also called the normal solution; it is unique and equal to A⁺b. It is computed with the complete orthogonal triangularization: there are orthogonal Q and Z and a permutation matrix Π with QᵀAΠZ = [S′ 0; 0 0], where S′ is upper triangular and invertible, of order r. The same solution is also obtained from the singular value decomposition of A.',
      },
      formula: "Q^T A\\, \\Pi\\, Z = \\begin{bmatrix} S' & 0 \\\\ 0 & 0 \\end{bmatrix}, \\qquad x^* = \\Pi Z \\begin{bmatrix} S'^{-1} & 0 \\\\ 0 & 0 \\end{bmatrix} Q^T b",
      exemplu: {
        ro: 'Pentru A = [1 1; 1 1] și b = (2, 0) rangul este 1: reziduul minim se atinge pentru orice x cu x_1 + x_2 = 1, iar dintre aceștia norma minimă o are x* = (1/2, 1/2).',
        en: 'For A = [1 1; 1 1] and b = (2, 0) the rank is 1: the minimal residual is reached for every x with x_1 + x_2 = 1, and among these the minimal norm belongs to x* = (1/2, 1/2).',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'IV', titlu: 'Triangularizarea ortogonala completa' },
          scrie: {
            ro: '"vezi si capitolul DVS (curs XI)".',
            en: '"vezi si capitolul DVS (curs XI)" (see also the chapter on the SVD, course XI).',
          },
          corect: {
            ro: 'Descompunerea valorilor singulare este în Cursul VI.',
            en: 'The singular value decomposition is in Course VI.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'IV', titlu: 'Triangularizarea ortogonala completa' },
        { doc: 'slide', curs: 'VI', titlu: 'Aplicatiile DVS - problema generala CMMP', pentru: { ro: 'Soluția din descompunerea valorilor singulare', en: 'The solution from the singular value decomposition' } },
      ],
      cere: ['cmmp', 'rang', 'solutie_normala', 'pseudoinversa', 'qr', 'permutare_elementara', 'nesingulara'],
    },
    {
      id: 'solutie_rara',
      grup: 'ortogonal',
      titlu: { ro: 'Soluții rare: normele 0, 1 și 2', en: 'Sparse solutions: the 0, 1 and 2 norms' },
      text: {
        ro: 'Un vector este rar dacă cele mai multe componente ale lui sunt 0. Dintre soluțiile unui sistem subdeterminat, soluția normală, de normă 2 minimă, are de regulă toate componentele nenule, multe dintre ele mici. Dacă se cere o soluție rară, se minimizează numărul componentelor nenule, ‖x‖₀, sau norma 1, ‖x‖₁ = |x_1| + ... + |x_n|: de regulă, multe dintre componentele care în soluția de normă 2 minimă sunt doar aproape de 0 devin exact 0 când se minimizează norma 1. Soluțiile rare se folosesc la reconstrucția imaginilor din puține măsurători (tomografie, compressed sensing).',
        en: 'A vector is sparse when most of its components are 0. Among the solutions of an underdetermined system, the normal solution, of minimal 2-norm, usually has all its components nonzero, many of them small. If a sparse solution is wanted, the number of nonzero components, ‖x‖₀, or the 1-norm, ‖x‖₁ = |x_1| + ... + |x_n|, is minimized: usually many of the components that are only close to 0 in the minimal 2-norm solution become exactly 0 when the 1-norm is minimized. Sparse solutions are used to reconstruct images from few measurements (tomography, compressed sensing).',
      },
      formula: '\\min_{Ax = b} \\|x\\|_2, \\qquad \\min_{Ax = b} \\|x\\|_1, \\qquad \\min_{Ax = b} \\|x\\|_0',
      exemplu: {
        ro: 'Pentru x_1 + 2x_2 = 2: soluția de normă 2 minimă este (2/5, 4/5), cu ambele componente nenule; soluția de normă 1 minimă este (0, 1), cu o singură componentă nenulă.',
        en: 'For x_1 + 2x_2 = 2: the minimal 2-norm solution is (2/5, 4/5), with both components nonzero; the minimal 1-norm solution is (0, 1), with a single nonzero component.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'I', titlu: 'Aplicatie CMMP 4 - reconstructie tomografica' },
          scrie: {
            ro: '"Reformulare in termeni de problema CMMP: min_(x ∈ Rⁿ: Ax = b) ‖x‖_α unde de obicei se alege α = 2 sau α = 0 sau α = 1".',
            en: '"Reformulare in termeni de problema CMMP: min_(x ∈ Rⁿ: Ax = b) ‖x‖_α unde de obicei se alege α = 2 sau α = 0 sau α = 1" (reformulation in terms of the least squares problem: min_(x ∈ Rⁿ: Ax = b) ‖x‖_α, where one usually takes α = 2 or α = 0 or α = 1).',
          },
          corect: {
            ro: 'Doar cea cu α = 2 este o problemă de cele mai mici pătrate. Pentru α = 0 și α = 1 nu se minimizează o sumă de pătrate.',
            en: 'Only the one with α = 2 is a least squares problem. For α = 0 and α = 1 it is not a sum of squares that is minimized.',
          },
        },
        {
          loc: { doc: 'slide', curs: 'IV', titlu: 'Aplicatie CMMP - 5' },
          scrie: {
            ro: '"reformulare in termeni de problema CMMP: min_(x ∈ Rⁿ: Ax = b) ‖x‖_α unde de obicei se alege α = 2 sau α = 0 sau α = 1".',
            en: '"reformulare in termeni de problema CMMP: min_(x ∈ Rⁿ: Ax = b) ‖x‖_α unde de obicei se alege α = 2 sau α = 0 sau α = 1" (reformulation in terms of the least squares problem: min_(x ∈ Rⁿ: Ax = b) ‖x‖_α, where one usually takes α = 2 or α = 0 or α = 1).',
          },
          corect: {
            ro: 'Doar cea cu α = 2 este o problemă de cele mai mici pătrate. Pentru α = 0 și α = 1 nu se minimizează o sumă de pătrate.',
            en: 'Only the one with α = 2 is a least squares problem. For α = 0 and α = 1 it is not a sum of squares that is minimized.',
          },
        },
        {
          loc: { doc: 'slide', curs: 'IV', titlu: 'Compressed sensing cont.' },
          scrie: {
            ro: '"Diferenta dintre cmmp si lasso: min_x ‖x‖₂ s.l. Ax = b vrs. min_x ‖x‖₁ s.l. Ax = b".',
            en: '"Diferenta dintre cmmp si lasso: min_x ‖x‖₂ s.l. Ax = b vrs. min_x ‖x‖₁ s.l. Ax = b" (the difference between least squares and lasso: min_x ‖x‖₂ subject to Ax = b versus min_x ‖x‖₁ subject to Ax = b).',
          },
          corect: {
            ro: 'Minimul lui ‖x‖₁ cu restricția Ax = b se numește basis pursuit. Lasso este minimul lui ‖Ax − b‖² + λ‖x‖₁, fără restricția Ax = b.',
            en: 'The minimum of ‖x‖₁ with the constraint Ax = b is called basis pursuit. Lasso is the minimum of ‖Ax − b‖² + λ‖x‖₁, without the constraint Ax = b.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'IV', titlu: 'Aplicatie CMMP - 5' },
        { doc: 'slide', curs: 'IV', titlu: 'Compressed sensing cont.' },
        { doc: 'slide', curs: 'I', titlu: 'Notatii' },
      ],
      cere: ['solutie_normala', 'norma_p', 'sub_supradeterminat'],
    },
    {
      id: 'gram_schmidt',
      grup: 'ortogonal',
      titlu: { ro: 'Ortogonalizarea Gram-Schmidt', en: 'Gram-Schmidt orthogonalization' },
      text: {
        ro: 'Din p vectori liniar independenți b_1, ..., b_p, procedura Gram-Schmidt construiește p vectori ortogonali doi câte doi care generează același subspațiu. Primul se păstrează, q_1 = b_1; fiecare vector următor se obține din b_(j+1) scăzând proiecțiile lui pe vectorii q deja calculați, adică partea lui care stă pe direcțiile vechi. Formula de mai jos nu normează vectorii; împărțind fiecare q_j la norma lui se obține o bază ortonormală și, cu coeficienții reținuți, factorizarea A = Q′R′ a matricei A cu vectorii b_j pe coloane. Procedura clasică este numeric instabilă. Varianta modificată, care actualizează vectorii imediat după fiecare coeficient, dă vectori ortogonali până la erori de ordinul preciziei mașinii când A este bine condiționată; abaterea ei de la ortogonalitate poate crește însă odată cu numărul de condiționare al lui A, deci pentru o matrice rău condiționată poate depăși mult acest ordin. Triangularizarea cu reflectori nu are această limită.',
        en: 'From p linearly independent vectors b_1, ..., b_p, the Gram-Schmidt procedure builds p pairwise orthogonal vectors that generate the same subspace. The first is kept, q_1 = b_1; each following vector is obtained from b_(j+1) by subtracting its projections onto the vectors q already computed, that is the part of it lying along the old directions. The formula below does not normalize the vectors; dividing each q_j by its norm gives an orthonormal basis and, with the coefficients kept, the factorization A = Q′R′ of the matrix A with the vectors b_j as columns. The classical procedure is numerically unstable. The modified variant, which updates the vectors right after each coefficient, gives vectors orthogonal up to errors of the order of the machine precision when A is well conditioned; its departure from orthogonality can grow, however, with the condition number of A, so for an ill-conditioned matrix it can go far beyond this order. Triangularization with reflectors does not have this limit.',
      },
      formula: 'q_{j+1} = b_{j+1} + \\sum_{i=1}^{j} \\alpha_{ij}\\, q_i, \\qquad \\alpha_{ij} = -\\frac{q_i^T b_{j+1}}{q_i^T q_i}',
      exemplu: {
        ro: 'Pentru b_1 = (1, 1) și b_2 = (1, 0): q_1 = (1, 1), α = −1/2, q_2 = b_2 − (1/2) q_1 = (1/2, −1/2), iar q_1ᵀq_2 = 0. Pe matricea Hilbert de ordin 8, cu a_ij = 1/(i + j − 1) și numărul de condiționare ≈ 1.5 · 10¹⁰, abaterea ‖I − QᵀQ‖ calculată în Python, cu vectorii normați, este ≈ 1 la procedura clasică, ≈ 10⁻⁷ la cea modificată și ≈ 10⁻¹⁵ cu reflectori.',
        en: 'For b_1 = (1, 1) and b_2 = (1, 0): q_1 = (1, 1), α = −1/2, q_2 = b_2 − (1/2) q_1 = (1/2, −1/2), and q_1ᵀq_2 = 0. On the Hilbert matrix of order 8, with a_ij = 1/(i + j − 1) and condition number ≈ 1.5 · 10¹⁰, the departure ‖I − QᵀQ‖ computed in Python, with normalized vectors, is ≈ 1 for the classical procedure, ≈ 10⁻⁷ for the modified one and ≈ 10⁻¹⁵ with reflectors.',
      },
      sursa: [
        { doc: 'seminar', nr: 1, loc: 'Problema 3' },
        { doc: 'carte', loc: 'secțiunea 3.4.4', pentru: { ro: 'Varianta modificată și stabilitatea', en: 'The modified variant and the stability' } },
      ],
      cere: ['produs_scalar', 'independenta_liniara', 'baza', 'ortonormali', 'proiector', 'factorizare_qr', 'stabilitate', 'conditionare', 'precizia_masinii', 'conditionare_cmmp'],
    },
    {
      id: 'reflector_oglinda',
      grup: 'ortogonal',
      titlu: { ro: 'Reflectorul ca oglindă', en: 'The reflector as a mirror' },
      text: {
        ro: 'Reflectorul U = I − 2uuᵀ, cu ‖u‖ = 1, oglindește vectorii față de planul (hiperplanul) perpendicular pe u. Forma folosită de algoritmi, I − uuᵀ/β cu β = ‖u‖²/2, este aceeași matrice, scrisă cu un vector u nenormat. Orice vector x se desparte în x = v + w, cu v pe direcția lui u și w perpendicular pe u; atunci Ux = −v + w: partea de pe direcția lui u își schimbă semnul, iar partea din plan rămâne pe loc. De aici se văd proprietățile lui: lungimile nu se schimbă, iar oglindirea aplicată de două ori readuce vectorul, U² = I. Pentru a duce x pe prima axă, în −σe_1, vectorul u se ia pe direcția lui x + σe_1.',
        en: 'The reflector U = I − 2uuᵀ, with ‖u‖ = 1, mirrors vectors in the plane (hyperplane) perpendicular to u. The form used by the algorithms, I − uuᵀ/β with β = ‖u‖²/2, is the same matrix, written with an unnormalized vector u. Every vector x splits into x = v + w, with v along u and w perpendicular to u; then Ux = −v + w: the part along u changes sign, and the part in the plane stays in place. Its properties can be seen from here: lengths do not change, and the mirroring applied twice brings the vector back, U² = I. To send x onto the first axis, to −σe_1, the vector u is taken along x + σe_1.',
      },
      formula: 'x = v + w, \\quad v = (u^T x)\\, u, \\quad u^T w = 0 \\;\\Longrightarrow\\; (I - 2uu^T)\\, x = -v + w',
      exemplu: {
        ro: 'Pentru u = (1, 0): U = [−1 0; 0 1], oglindirea față de axa a doua. Vectorul x = (3, 2) are v = (3, 0), w = (0, 2) și Ux = (−3, 2).',
        en: 'For u = (1, 0): U = [−1 0; 0 1], the mirroring in the second axis. The vector x = (3, 2) has v = (3, 0), w = (0, 2) and Ux = (−3, 2).',
      },
      sursa: [
        { doc: 'seminar', nr: 3, loc: 'Problema 3.1' },
        { doc: 'slide', curs: 'IV', titlu: 'Transformari ortogonale - reflectori' },
      ],
      cere: ['reflector', 'produs_scalar', 'ortogonala', 'baza_standard'],
    },
    {
      id: 'reflector_modificat',
      grup: 'ortogonal',
      titlu: { ro: 'Reflectorul modificat', en: 'The modified reflector' },
      text: {
        ro: 'Reflectorul obișnuit de indice k lasă primele k − 1 componente neschimbate și face zerouri sub poziția k. Reflectorul modificat V_k = I − v_k v_kᵀ/β_k, cu β_k = ‖v_k‖²/2, face invers: vectorul v_k are elemente nenule doar pe pozițiile 1 : k, deci V_k lasă neschimbate componentele k + 1 : m și face zerouri deasupra poziției k. Pentru un vector x cu x(1 : k) ≠ 0 se ia σ = sgn(x_k) ‖x(1 : k)‖, apoi v_kk = x_k + σ, v_ik = x_i pentru i < k și β_k = σ v_kk; atunci V_k x are zerouri pe pozițiile 1 : k − 1 și −σ pe poziția k. Se folosește la triangularizarea inferioară și la factorizarea QL.',
        en: 'The ordinary reflector of index k leaves the first k − 1 components unchanged and creates zeros below position k. The modified reflector V_k = I − v_k v_kᵀ/β_k, with β_k = ‖v_k‖²/2, does the opposite: the vector v_k has nonzero entries only in positions 1 : k, so V_k leaves components k + 1 : m unchanged and creates zeros above position k. For a vector x with x(1 : k) ≠ 0 one takes σ = sgn(x_k) ‖x(1 : k)‖, then v_kk = x_k + σ, v_ik = x_i for i < k and β_k = σ v_kk; then V_k x has zeros in positions 1 : k − 1 and −σ in position k. It is used for lower triangularization and for the QL factorization.',
      },
      formula: 'V_k = I_m - \\frac{v_k v_k^T}{\\beta_k}, \\qquad v_k = \\begin{bmatrix} v_{1k} & \\cdots & v_{kk} & 0 & \\cdots & 0 \\end{bmatrix}^T, \\qquad \\beta_k = \\frac{\\|v_k\\|^2}{2}',
      exemplu: {
        ro: 'Pentru x = (4, 3) și k = 2: σ = 5, v = (4, 3 + 5) = (4, 8), β = 5 · 8 = 40 și V_2 x = x − (vᵀx/β) v = (4, 3) − (4, 8) = (0, −5).',
        en: 'For x = (4, 3) and k = 2: σ = 5, v = (4, 3 + 5) = (4, 8), β = 5 · 8 = 40 and V_2 x = x − (vᵀx/β) v = (4, 3) − (4, 8) = (0, −5).',
      },
      sursa: [
        { doc: 'seminar', nr: 3, loc: 'Problema 3.7' },
      ],
      cere: ['reflector', 'norma'],
    },
    {
      id: 'factorizare_ql',
      grup: 'ortogonal',
      titlu: { ro: 'Diagonala sud-est și factorizarea QL', en: 'The south-east diagonal and the QL factorization' },
      text: {
        ro: 'Diagonala sud-est a unei matrice m × n este cea care se termină în colțul din dreapta jos: elementele a_ij cu i − j = m − n. O matrice este inferior triunghiulară (trapezoidală, dacă nu este pătrată) față de această diagonală dacă are zerouri deasupra ei. Factorizarea QL scrie A = QL, cu Q ortogonală și L de această formă; se obține ca factorizarea QR, dar cu reflectori modificați, care fac zerouri deasupra diagonalei sud-est, și cu coloanele luate de la ultima spre prima, ca zerourile deja create să nu se strice. Factorizarea QL poate rezolva aceleași probleme de cele mai mici pătrate ca QR, cu aproximativ același cost.',
        en: 'The south-east diagonal of an m × n matrix is the one that ends in the bottom right corner: the entries a_ij with i − j = m − n. A matrix is lower triangular (trapezoidal, if it is not square) with respect to this diagonal when it has zeros above it. The QL factorization writes A = QL, with Q orthogonal and L of this form; it is obtained like the QR factorization, but with modified reflectors, which create zeros above the south-east diagonal, and with the columns taken from the last toward the first, so that the zeros already created are not destroyed. The QL factorization can solve the same least squares problems as QR, at about the same cost.',
      },
      formula: 'A = Q L, \\qquad l_{ij} = 0 \\;\\; (i - j < m - n)',
      exemplu: {
        ro: 'Pentru A = [3; 4], cu m = 2 și n = 1, diagonala sud-est are un singur element, a_21. O factorizare QL este L = [0; 5] și Q = [4/5 3/5; −3/5 4/5]: QL = (3, 4), iar prima componentă a lui L este 0.',
        en: 'For A = [3; 4], with m = 2 and n = 1, the south-east diagonal has a single entry, a_21. One QL factorization is L = [0; 5] and Q = [4/5 3/5; −3/5 4/5]: QL = (3, 4), and the first component of L is 0.',
      },
      sursa: [
        { doc: 'seminar', nr: 3, loc: 'Problema 3.7' },
      ],
      cere: ['qr', 'reflector_modificat', 'ortogonala', 'triunghiulara'],
    },
    {
      id: 'problema_combinata',
      grup: 'ortogonal',
      titlu: { ro: 'Problema combinată ‖Ax − b‖² + ‖x‖²', en: 'The combined problem ‖Ax − b‖² + ‖x‖²' },
      text: {
        ro: 'Problema cere vectorul x care face mici în același timp norma reziduului și norma soluției: minimul funcției f(x) = ‖Ax − b‖² + ‖x‖². Minimul este unic pentru orice matrice A, oricare ar fi forma și rangul ei, și satisface sistemul (AᵀA + I)x = Aᵀb, a cărui matrice este pozitiv definită. Sistemul se poate rezolva cu factorizarea Cholesky; calea mai bună nu formează AᵀA: aceeași soluție este soluția în sensul celor mai mici pătrate a sistemului supradeterminat Cx = d, cu C = [A; I_n] și d = [b; 0], iar C este mereu monică. Dacă în sistemul (AᵀA + I)x = Aᵀb se pune δI în locul lui I, cu δ > 0, el devine (AᵀA + δI)x = Aᵀb, adică sistemul normal cu δ adăugat pe diagonală, a cărui soluție tinde, când δ tinde la 0, la A⁺b, soluția celor mai mici pătrate de normă minimă (singura, dacă A este monică).',
        en: 'The problem asks for the vector x that makes both the norm of the residual and the norm of the solution small: the minimum of the function f(x) = ‖Ax − b‖² + ‖x‖². The minimum is unique for every matrix A, whatever its shape and rank, and satisfies the system (AᵀA + I)x = Aᵀb, whose matrix is positive definite. The system can be solved with the Cholesky factorization; the better path does not form AᵀA: the same solution is the least squares solution of the overdetermined system Cx = d, with C = [A; I_n] and d = [b; 0], and C is always monic. If δI, with δ > 0, replaces I in the system (AᵀA + I)x = Aᵀb, it becomes (AᵀA + δI)x = Aᵀb, that is the normal equations with δ added on the diagonal, whose solution tends, as δ tends to 0, to A⁺b, the least squares solution of minimal norm (the only one, if A is monic).',
      },
      formula: '(A^T A + I)\\, x^* = A^T b, \\qquad C = \\begin{bmatrix} A \\\\ I_n \\end{bmatrix}, \\quad d = \\begin{bmatrix} b \\\\ 0 \\end{bmatrix}, \\quad \\min_x \\|Cx - d\\|',
      exemplu: {
        ro: 'Pentru A = [1; 1], o singură necunoscută, și b = (2, 4): AᵀA + 1 = 3 și Aᵀb = 6, deci x* = 2, cu f(x*) = 0 + 4 + 4 = 8. Soluția obișnuită a celor mai mici pătrate ar fi 3, media celor două valori.',
        en: 'For A = [1; 1], a single unknown, and b = (2, 4): AᵀA + 1 = 3 and Aᵀb = 6, so x* = 2, with f(x*) = 0 + 4 + 4 = 8. The ordinary least squares solution would be 3, the mean of the two values.',
      },
      greseli: [
        {
          loc: { doc: 'seminar', nr: 3, loc: 'Problema 3.12' },
          scrie: {
            ro: '"f(x) = ‖b − Ax‖² + ‖x‖² = Σ_(i=1:m) [(Σ_(j=1:n) a_ijx_j − b_i)² + x_i²]", iar "∂f(x)/∂x_k = Σ_(i=1:n) 2[∂f(x)/∂x_k (Σ_(j=1:n) a_ijx_j − b_i)](Σ_(j=1:n) a_ijx_j − b_i) + 2x_k = Σ_(i=1:n) 2a_ik(Σ_(j=1:n) a_ijx_j − b_i) + 2x_k".',
            en: '"f(x) = ‖b − Ax‖² + ‖x‖² = Σ_(i=1:m) [(Σ_(j=1:n) a_ijx_j − b_i)² + x_i²]", and "∂f(x)/∂x_k = Σ_(i=1:n) 2[∂f(x)/∂x_k (Σ_(j=1:n) a_ijx_j − b_i)](Σ_(j=1:n) a_ijx_j − b_i) + 2x_k = Σ_(i=1:n) 2a_ik(Σ_(j=1:n) a_ijx_j − b_i) + 2x_k".',
          },
          corect: {
            ro: 'Sunt două sume: f(x) = Σ_(i=1:m) (Σ_(j=1:n) a_ijx_j − b_i)² + Σ_(j=1:n) x_j². Derivata după x_k este Σ_(i=1:m) 2a_ik(Σ_(j=1:n) a_ijx_j − b_i) + 2x_k, cu i de la 1 la m, câte ecuații sunt, iar între parantezele drepte stă ∂/∂x_k, derivata sumei de acolo, nu ∂f(x)/∂x_k.',
            en: 'There are two sums: f(x) = Σ_(i=1:m) (Σ_(j=1:n) a_ijx_j − b_i)² + Σ_(j=1:n) x_j². The derivative with respect to x_k is Σ_(i=1:m) 2a_ik(Σ_(j=1:n) a_ijx_j − b_i) + 2x_k, with i from 1 to m, the number of equations, and the square brackets hold ∂/∂x_k, the derivative of the sum there, not ∂f(x)/∂x_k.',
          },
        },
      ],
      sursa: [
        { doc: 'seminar', nr: 3, loc: 'Problema 3.12' },
        { doc: 'slide', curs: 'IV', titlu: 'Patru metode de a rezolva cmmp - recapitulare' },
      ],
      cere: ['cmmp', 'gramian', 'pozitiv_definita', 'cholesky', 'monica_epica', 'bloc', 'cmmp_general'],
    },
  ],
}

export default grup

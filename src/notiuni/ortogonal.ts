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
        ro: 'Un reflector este o matrice U = I − uuᵀ/β, cu β = ‖u‖²/2; este simetrică și ortogonală. Pentru un vector x, u se poate alege astfel încât Ux = (−σ, 0, ..., 0): toate componentele de sub prima devin zero dintr-odată. Propoziția din curs: σ = sgn(x₁)‖x‖, u este x cu σ adunat la prima componentă, iar β = σu₁. Cursul scalează apoi vectorul, împărțindu-l la σ: u₁ = 1 + x₁/σ, u_i = x_i/σ și β = u₁; reflectorul rămâne același, iar pe lângă vector se memorează un singur număr. Matricea U nu se formează: pe un vector y se aplică prin y − νu, cu ν = uᵀy/β. Reflectorul de indice k lasă primele k − 1 componente neschimbate și face zerouri sub poziția k.',
        en: 'A reflector is a matrix U = I − uuᵀ/β, with β = ‖u‖²/2; it is symmetric and orthogonal. For a vector x, u can be chosen so that Ux = (−σ, 0, ..., 0): all components below the first become zero at once. The proposition of the course: σ = sgn(x₁)‖x‖, u is x with σ added to its first component, and β = σu₁. The course then scales the vector, dividing it by σ: u₁ = 1 + x₁/σ, u_i = x_i/σ and β = u₁; the reflector stays the same, and a single number is stored besides the vector. The matrix U is not formed: it is applied to a vector y by y − νu, with ν = uᵀy/β. The reflector of index k leaves the first k − 1 components unchanged and creates zeros below position k.',
      },
      formula: 'U = I - \\frac{u u^T}{\\beta}, \\qquad \\beta = \\frac{\\|u\\|^2}{2}, \\qquad Ux = (-\\sigma, 0, \\dots, 0)^T',
      exemplu: {
        ro: 'Prima coloană din exemplul de triangularizare din curs: pentru x = (2, −1, 2), σ = 3, vectorul scalat este u = (5/3, −1/3, 2/3), β = 5/3 și Ux = (−3, 0, 0).',
        en: 'The first column of the triangularization example in the course: for x = (2, −1, 2), σ = 3, the scaled vector is u = (5/3, −1/3, 2/3), β = 5/3 and Ux = (−3, 0, 0).',
      },
    },
    {
      id: 'qr',
      grup: 'ortogonal',
      titlu: { ro: 'Triangularizarea ortogonală (QR)', en: 'Orthogonal triangularization (QR)' },
      text: {
        ro: 'Aplicând câte un reflector pe fiecare coloană, U_s ··· U_1 A = R cu R superior triunghiulară, deci A = QR cu Q = U_1 ··· U_s ortogonală; sunt s = min(m − 1, n) reflectori. Algoritmul QR din curs scrie R peste triunghiul superior al lui A și păstrează sub diagonală, în locul zerourilor, vectorii Householder scalați; u_kk se ține separat, în β_k. Costă ≈ 2(mn² − n³/3) flopi; pentru o matrice pătrată, dublu față de eliminarea gaussiană; slide-ul spune că în cazul pătrat se preferă eliminarea gaussiană.',
        en: 'Applying one reflector per column gives U_s ··· U_1 A = R with R upper triangular, so A = QR with Q = U_1 ··· U_s orthogonal; there are s = min(m − 1, n) reflectors. Algorithm QR of the course writes R over the upper triangle of A and keeps below the diagonal, in place of the zeros, the scaled Householder vectors; u_kk is kept separately, in β_k. It costs ≈ 2(mn² − n³/3) flops; for a square matrix, twice as much as Gaussian elimination; the slide says that in the square case Gaussian elimination is preferred.',
      },
      formula: 'Q^T A = R, \\qquad Q = U_1 U_2 \\cdots U_s',
    },
    {
      id: 'cmmp',
      grup: 'ortogonal',
      titlu: { ro: 'Cele mai mici pătrate (CMMP)', en: 'Least squares' },
      text: {
        ro: 'Când sunt mai multe ecuații decât necunoscute (m > n), Ax = b nu are în general soluție; se caută x care face reziduul r = b − Ax cât mai scurt. Teorema din curs: soluția este unică exact când coloanele lui A sunt liniar independente (A este monică), adică niciuna nu este o combinație a celorlalte, și atunci x* = (AᵀA)⁻¹Aᵀb = A⁺b, cu A⁺ pseudoinversa lui A. Se obține cu QR (Algoritmul SQR), fără AᵀA: d = Qᵀb, apoi sistemul superior triunghiular format din primele n linii, R′x = d′; norma restului lui d este lungimea reziduului minim. La soluție, reziduul este perpendicular pe coloanele lui A. Regula de aur din curs: nu se formează AᵀA, care este rău condiționată; se lucrează direct pe A. Teorema factorizării QR (slide-ul "Factorizarea QR: m ≥ n"): A = Q′R′ cu Q′ având coloanele ortogonale; dacă A este monică, R′ este inversabilă, iar factorizarea este unică dacă R′ are diagonala pozitivă.',
        en: 'With more equations than unknowns (m > n), Ax = b usually has no solution; you look for the x that makes the residual r = b − Ax as short as possible. The theorem of the course: the solution is unique exactly when the columns of A are linearly independent (A is monic), that is none of them is a combination of the others, and then x* = (AᵀA)⁻¹Aᵀb = A⁺b, with A⁺ the pseudoinverse of A. QR gives it (Algorithm SQR), without AᵀA: d = Qᵀb, then the upper triangular system formed by the first n rows, R′x = d′; the norm of the rest of d is the length of the minimal residual. At the solution, the residual is perpendicular to the columns of A. The golden rule of the course: AᵀA, which is ill conditioned, is not formed; one works directly on A. The QR factorization theorem (slide "Factorizarea QR: m ≥ n"): A = Q′R′ with Q′ having orthogonal columns; if A is monic, R′ is invertible, and the factorization is unique if R′ has a positive diagonal.',
      },
      formula: '\\min_x \\|b - Ax\\|, \\qquad A^T (b - Ax) = 0',
      exemplu: {
        ro: 'Exemplul din curs: A = [2 3; −1 1; 2 −1], b = (1, 2, 3). Slide-ul obține x ≈ (0.65, 0.003) și ‖d"‖ ≈ 3.14, pentru că lucrează cu Qᵀ scris cu două zecimale; exact, x = (2/3, 0), cu reziduul minim √10 ≈ 3.16.',
        en: 'The course example: A = [2 3; −1 1; 2 −1], b = (1, 2, 3). The slide gets x ≈ (0.65, 0.003) and ‖d"‖ ≈ 3.14, because it works with Qᵀ written with two decimals; exactly, x = (2/3, 0), with minimal residual √10 ≈ 3.16.',
      },
    },
  ],
}

export default grup

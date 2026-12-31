import { EXEMPLUL } from './_sursa'
import type { GrupNotiuni } from './_tipuri'

const grup: GrupNotiuni = {
  id: 'structura',
  ordine: 13,
  titlu: { ro: 'Matrice cu structură', en: 'Structured matrices' },
  notiuni: [
    {
      id: 'simetrica',
      grup: 'structura',
      titlu: { ro: 'Matrice simetrică', en: 'Symmetric matrix' },
      text: {
        ro: 'O matrice pătrată A este simetrică dacă A = Aᵀ, adică a_ij = a_ji: partea de sub diagonală este oglinda celei de deasupra. De aceea se memorează un singur triunghi, n(n + 1)/2 numere în loc de n², iar algoritmii pentru matrice simetrice (LDLᵀ, Cholesky) citesc și scriu doar acel triunghi. Eliminarea gaussiană obișnuită strică simetria; ea se păstrează dacă fiecare transformare M aplicată la stânga, pe linii, se aplică transpusă și la dreapta, pe coloane: MAMᵀ este simetrică.',
        en: 'A square matrix A is symmetric when A = Aᵀ, that is a_ij = a_ji: the part below the diagonal mirrors the part above it. This is why a single triangle is stored, n(n + 1)/2 numbers instead of n², and the algorithms for symmetric matrices (LDLᵀ, Cholesky) read and write only that triangle. Ordinary Gaussian elimination destroys the symmetry; it is kept when every transformation M applied on the left, to the rows, is also applied transposed on the right, to the columns: MAMᵀ is symmetric.',
      },
      formula: 'A = A^T \\iff a_{ij} = a_{ji}',
      exemplu: {
        ro: 'A = [4 2 0; 2 5 2; 0 2 5] este simetrică; se memorează 6 numere (4, 2, 5, 0, 2, 5) în loc de 9.',
        en: 'A = [4 2 0; 2 5 2; 0 2 5] is symmetric; 6 numbers are stored (4, 2, 5, 0, 2, 5) instead of 9.',
      },
      sursa: [
        { doc: 'slide', curs: 'I', titlu: 'Notatii' },
        { doc: 'slide', curs: 'II', titlu: 'Matrice in R^(m×n)' },
        { doc: 'slide', curs: 'III', titlu: 'Sisteme simetrice' },
        { doc: 'seminar', nr: 1, loc: 'secțiunea 1.1.2' },
      ],
      cere: ['matrice', 'transpusa'],
    },
    {
      id: 'transpusa_conjugata',
      grup: 'structura',
      titlu: { ro: 'Transpusa conjugată Aᴴ, matrice hermitică și unitară', en: 'The conjugate transpose Aᴴ, Hermitian and unitary matrices' },
      text: {
        ro: 'Pentru o matrice cu elemente complexe, transpusa conjugată Aᴴ se obține transpunând matricea și conjugând fiecare element: elementul (i, j) al lui Aᴴ este conjugatul lui a_ji (conjugatul lui 2 + 3i este 2 − 3i). Se mai numește conjugata hermitică a lui A. Pentru o matrice reală, Aᴴ = Aᵀ. O matrice pătrată A este hermitică dacă Aᴴ = A: elementele simetrice față de diagonală sunt conjugate, iar cele de pe diagonală sunt reale. O matrice pătrată A este unitară dacă AᴴA = I. O matrice hermitică reală este simetrică, iar una unitară reală este ortogonală. Pentru un vector cu elemente complexe, pătratul normei este xᴴx, suma pătratelor modulelor elementelor. Scrise cu ᴴ, relațiile despre valori și vectori proprii sunt valabile și când aceștia sunt complecși, ceea ce se întâmplă și la unele matrice reale. Când toate mărimile sunt reale, ᴴ se citește ᵀ.',
        en: 'For a matrix with complex entries, the conjugate transpose Aᴴ is obtained by transposing the matrix and conjugating every entry: entry (i, j) of Aᴴ is the conjugate of a_ji (the conjugate of 2 + 3i is 2 − 3i). It is also called the Hermitian conjugate of A. For a real matrix, Aᴴ = Aᵀ. A square matrix A is Hermitian when Aᴴ = A: the entries symmetric about the diagonal are conjugate, and those on the diagonal are real. A square matrix A is unitary when AᴴA = I. A real Hermitian matrix is symmetric, and a real unitary one is orthogonal. For a vector with complex entries, the squared norm is xᴴx, the sum of the squared absolute values of the entries. Written with ᴴ, the relations about eigenvalues and eigenvectors also hold when these are complex, which happens for some real matrices too. When all quantities are real, ᴴ is read as ᵀ.',
      },
      formula: 'A^H = \\bar{A}^T, \\qquad (A^H)_{ij} = \\overline{a_{ji}}, \\qquad \\|x\\|^2 = x^H x',
      exemplu: {
        ro: 'A = [1, 2 − i, 1 + i; 2 + i, 1, 1 − 3i; 1 − i, 1 + 3i, 1] este hermitică: de exemplu, a_12 = 2 − i și a_21 = 2 + i sunt conjugate. Pentru vectorul x = (1, i): xᴴx = 1 · 1 + (−i) · i = 2, pe când xᵀx = 1 + i² = 0; de aceea norma unui vector complex se calculează cu ᴴ, nu cu ᵀ.',
        en: 'A = [1, 2 − i, 1 + i; 2 + i, 1, 1 − 3i; 1 − i, 1 + 3i, 1] is Hermitian: for instance, a_12 = 2 − i and a_21 = 2 + i are conjugate. For the vector x = (1, i): xᴴx = 1 · 1 + (−i) · i = 2, whereas xᵀx = 1 + i² = 0; this is why the norm of a complex vector is computed with ᴴ, not with ᵀ.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'V', titlu: 'Matrici normale - proprietati' },
          scrie: {
            ro: '"Matricile hermitice au proprietatea ca elementele simetrice fata de diagonala principala sunt complex conjugate a_ij = ā_ij, i, j ∈ 1 : n".',
            en: '"Matricile hermitice au proprietatea ca elementele simetrice fata de diagonala principala sunt complex conjugate a_ij = ā_ij, i, j ∈ 1 : n" (Hermitian matrices have the property that the entries symmetric about the main diagonal are complex conjugate, a_ij = ā_ij, i, j ∈ 1 : n).',
          },
          corect: {
            ro: 'La o matrice hermitică a_ij = ā_ji, conjugatul elementului simetric. Relația tipărită ar spune că toate elementele sunt reale.',
            en: 'In a Hermitian matrix a_ij = ā_ji, the conjugate of the symmetric entry. The printed relation would say that all the entries are real.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Valori si vectori proprii - generalitati' },
        { doc: 'slide', curs: 'V', titlu: 'Matrici normale - caz real/complex' },
        { doc: 'slide', curs: 'V', titlu: 'Matrici normale - proprietati' },
        { doc: 'slide', curs: 'I', titlu: 'Notatii' },
        { doc: 'slide', curs: 'II', titlu: 'Matrice in R^(m×n)' },
        { doc: 'carte', loc: 'secțiunea 4.1.4' },
        { doc: 'slide', curs: 'V', titlu: 'Matrici normale - proprietati', pentru: EXEMPLUL },
      ],
      cere: ['transpusa', 'simetrica', 'ortogonala'],
    },
    {
      id: 'semidefinita',
      grup: 'structura',
      titlu: { ro: 'Matrice pozitiv semidefinită și negativ definită', en: 'Positive semidefinite and negative definite matrices' },
      text: {
        ro: 'O matrice simetrică A este pozitiv semidefinită dacă xᵀAx ≥ 0 pentru orice x; se scrie A ⪰ 0, iar pentru pozitiv definită A ≻ 0. Echivalent, toate valorile proprii sunt ≥ 0. A este negativ (semi)definită dacă −A este pozitiv (semi)definită. O matrice pozitiv definită are toate elementele diagonale pozitive, iar orice submatrice principală a ei (aceleași linii și coloane păstrate) este tot pozitiv definită; elementele din afara diagonalei pot fi negative.',
        en: 'A symmetric matrix A is positive semidefinite when xᵀAx ≥ 0 for every x; this is written A ⪰ 0, and A ≻ 0 for positive definite. Equivalently, all its eigenvalues are ≥ 0. A is negative (semi)definite when −A is positive (semi)definite. A positive definite matrix has all its diagonal entries positive, and each of its principal submatrices (the same rows and columns kept) is again positive definite; the entries off the diagonal can be negative.',
      },
      formula: 'x^T A x \\ge 0 \\quad \\forall x',
      exemplu: {
        ro: 'A = [1 1; 1 1] este pozitiv semidefinită fără a fi pozitiv definită: xᵀAx = (x_1 + x_2)², care este 0 pentru x = (1, −1); valorile ei proprii sunt 0 și 2. [2 −1; −1 2] este pozitiv definită, deși are elemente negative: xᵀAx = x_1² + x_2² + (x_1 − x_2)².',
        en: 'A = [1 1; 1 1] is positive semidefinite without being positive definite: xᵀAx = (x_1 + x_2)², which is 0 for x = (1, −1); its eigenvalues are 0 and 2. [2 −1; −1 2] is positive definite, although it has negative entries: xᵀAx = x_1² + x_2² + (x_1 − x_2)².',
      },
      sursa: [
        { doc: 'slide', curs: 'I', titlu: 'Notatii' },
        { doc: 'slide', curs: 'II', titlu: 'Matrice in R^(m×n)' },
        { doc: 'seminar', nr: 1, loc: 'secțiunea 1.1.2' },
        { doc: 'carte', loc: 'secțiunea 1.8' },
      ],
      cere: ['pozitiv_definita', 'simetrica', 'valoare_proprie'],
    },
    {
      id: 'diagonala',
      grup: 'structura',
      titlu: { ro: 'Matrice diagonală', en: 'Diagonal matrix' },
      text: {
        ro: 'D este diagonală dacă d_ij = 0 pentru i ≠ j; se scrie D = diag(d_1, ..., d_n) și se memorează ca un singur vector. Produsul DA înmulțește linia i a lui A cu d_i, iar AD înmulțește coloana j cu d_j, deci zerourile lui A rămân pe loc. O matrice diagonală este în același timp inferior și superior triunghiulară; este nesingulară exact când toți d_i sunt nenuli, iar inversa ei este diag(1/d_1, ..., 1/d_n).',
        en: 'D is diagonal when d_ij = 0 for i ≠ j; it is written D = diag(d_1, ..., d_n) and stored as a single vector. The product DA multiplies row i of A by d_i, and AD multiplies column j by d_j, so the zeros of A stay in place. A diagonal matrix is lower and upper triangular at the same time; it is nonsingular exactly when all the d_i are nonzero, and its inverse is diag(1/d_1, ..., 1/d_n).',
      },
      formula: 'D = \\mathrm{diag}(d_1, \\dots, d_n), \\qquad (DA)_{ij} = d_i\\, a_{ij}, \\qquad (AD)_{ij} = a_{ij}\\, d_j',
      exemplu: {
        ro: 'Pentru D = diag(2, 3) și A = [1 1; 1 1]: DA = [2 2; 3 3] (liniile înmulțite), AD = [2 3; 2 3] (coloanele înmulțite).',
        en: 'For D = diag(2, 3) and A = [1 1; 1 1]: DA = [2 2; 3 3] (rows scaled), AD = [2 3; 2 3] (columns scaled).',
      },
      sursa: [
        { doc: 'slide', curs: 'I', titlu: 'Notatii' },
        { doc: 'slide', curs: 'I', titlu: 'Stabilitatea si eficienta algoritmilor' },
        { doc: 'slide', curs: 'II', titlu: 'Matrice in R^(m×n)' },
        { doc: 'seminar', nr: 1, loc: 'secțiunea 1.1.2' },
      ],
      cere: ['matrice', 'triunghiulara', 'nesingulara'],
    },
    {
      id: 'hessenberg',
      grup: 'structura',
      titlu: { ro: 'Matrice Hessenberg', en: 'Hessenberg matrix' },
      text: {
        ro: 'O matrice H este superior Hessenberg dacă h_ij = 0 pentru i > j + 1: sub diagonală, doar prima subdiagonală poate avea elemente nenule. Este inferior Hessenberg dacă h_ij = 0 pentru j > i + 1. O matrice tridiagonală este în același timp superior și inferior Hessenberg. Într-o matrice superior Hessenberg fiecare coloană are un singur element de anulat, deci eliminarea gaussiană costă ≈ n² flopi în loc de ≈ 2n³/3, iar triangularizarea ortogonală se face cu o singură rotație pe coloană. Algoritmul QR, care calculează valorile proprii, aduce întâi orice matrice pătrată la forma superior Hessenberg, într-un număr finit de operații, cu transformări care îi păstrează valorile proprii. La cele mai mici pătrate se folosește și forma dreptunghiulară, cu n + 1 linii și n coloane.',
        en: 'A matrix H is upper Hessenberg when h_ij = 0 for i > j + 1: below the diagonal, only the first subdiagonal can have nonzero entries. It is lower Hessenberg when h_ij = 0 for j > i + 1. A tridiagonal matrix is upper and lower Hessenberg at the same time. In an upper Hessenberg matrix every column has a single entry to annihilate, so Gaussian elimination costs ≈ n² flops instead of ≈ 2n³/3, and orthogonal triangularization takes a single rotation per column. The QR algorithm, which computes the eigenvalues, first brings any square matrix to upper Hessenberg form, in a finite number of operations, with transformations that keep its eigenvalues. For least squares the rectangular form is used too, with n + 1 rows and n columns.',
      },
      formula: 'H = \\begin{bmatrix} \\times & \\times & \\times & \\times \\\\ \\times & \\times & \\times & \\times \\\\ 0 & \\times & \\times & \\times \\\\ 0 & 0 & \\times & \\times \\end{bmatrix}, \\qquad h_{ij} = 0 \\;\\; (i > j + 1)',
      sursa: [
        { doc: 'slide', curs: 'I', titlu: 'Notatii' },
        { doc: 'slide', curs: 'V', titlu: 'Reducerea la forma superior Hessenberg' },
        { doc: 'seminar', nr: 1, loc: 'secțiunea 1.1.2' },
        { doc: 'seminar', nr: 2, loc: 'Problema 2.3' },
        { doc: 'seminar', nr: 3, loc: 'Problema 3.5' },
        { doc: 'carte', loc: 'secțiunea 1.6' },
      ],
      cere: ['matrice', 'triunghiulara', 'banda'],
    },
    {
      id: 'tridiagonala',
      grup: 'structura',
      titlu: { ro: 'Matrice tridiagonală', en: 'Tridiagonal matrix' },
      text: {
        ro: 'O matrice pătrată T este tridiagonală dacă t_ij = 0 pentru |i − j| > 1: elementele nenule pot sta doar pe diagonală și pe cele două diagonale de lângă ea, una deasupra și una dedesubt. Altfel spus, este în același timp superior și inferior Hessenberg sau este o matrice bandă cu cel mult o diagonală nenulă de fiecare parte a celei principale. Din cele n² elemente pot fi nenule cel mult 3n − 2. De aceea T se poate memora în trei vectori, câte unul pentru fiecare diagonală: a are cele n elemente de pe diagonală, b cele n − 1 de sub ea, iar c cele n − 1 de deasupra ei. Zerourile nu se memorează. Dacă T este și simetrică (t_ij = t_ji), b și c au aceleași numere, deci ajung doi vectori, cu 2n − 1 numere. Zerourile știute scurtează și calculele: la fiecare pas eliminarea gaussiană fără pivotare anulează un singur element și mai schimbă unul, pe aceeași linie, deci, când merge până la capăt, costă 3(n − 1) flopi, față de ≈ 2n³/3 la o matrice plină.',
        en: 'A square matrix T is tridiagonal when t_ij = 0 for |i − j| > 1: the nonzero entries can sit only on the diagonal and on the two diagonals next to it, one above and one below. In other words, it is upper and lower Hessenberg at the same time, or it is a banded matrix with at most one nonzero diagonal on each side of the main one. Of the n² entries at most 3n − 2 can be nonzero. This is why T can be stored in three vectors, one for each diagonal: a has the n entries on the diagonal, b the n − 1 below it, and c the n − 1 above it. The zeros are not stored. If T is also symmetric (t_ij = t_ji), b and c have the same numbers, so two vectors are enough, with 2n − 1 numbers. The known zeros shorten the computations too: at every step Gaussian elimination without pivoting annihilates a single entry and changes one more, on the same row, so, when it runs to the end, it costs 3(n − 1) flops, against ≈ 2n³/3 for a full matrix.',
      },
      formula: 'T = \\begin{bmatrix} a_1 & c_1 & 0 & 0 \\\\ b_2 & a_2 & c_2 & 0 \\\\ 0 & b_3 & a_3 & c_3 \\\\ 0 & 0 & b_4 & a_4 \\end{bmatrix}, \\qquad t_{ij} = 0 \\;\\; (|i - j| > 1)',
      exemplu: {
        ro: 'T = [4 1 0; 2 5 3; 0 6 7] este dată de a = (4, 5, 7), b = (2, 6) și c = (1, 3): 7 numere în loc de 9. Câștigul crește cu ordinul: pentru n = 1000 sunt cel mult 2998 de numere în loc de 1 000 000.',
        en: 'T = [4 1 0; 2 5 3; 0 6 7] is given by a = (4, 5, 7), b = (2, 6) and c = (1, 3): 7 numbers instead of 9. The saving grows with the order: for n = 1000 there are at most 2998 numbers instead of 1 000 000.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'I', titlu: 'Notatii' },
          scrie: {
            ro: '"O matrice patratica G ∈ Rⁿˣⁿ s.n. tridiagonala daca T(i, j) = 0 ∀|i − j| > 1".',
            en: '"O matrice patratica G ∈ Rⁿˣⁿ s.n. tridiagonala daca T(i, j) = 0 ∀|i − j| > 1" (a square matrix G ∈ Rⁿˣⁿ is called tridiagonal if T(i, j) = 0 for all |i − j| > 1).',
          },
          corect: {
            ro: 'G și T sunt aceeași matrice: T se numește tridiagonală dacă T(i, j) = 0 pentru |i − j| > 1.',
            en: 'G and T are the same matrix: T is called tridiagonal when T(i, j) = 0 for |i − j| > 1.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'I', titlu: 'Notatii' },
        { doc: 'slide', curs: 'II', titlu: 'Matrice in R^(m×n)' },
        { doc: 'seminar', nr: 1, loc: 'secțiunea 1.1.2' },
        { doc: 'carte', loc: 'secțiunea 1.6' },
        { doc: 'slide', curs: 'V', titlu: 'Reducerea la forma tridiagonala', pentru: { ro: 'Memorarea celei simetrice', en: 'Storage of the symmetric one' } },
        { doc: 'carte', loc: 'Algoritmul 2.14', pentru: { ro: 'Eliminarea', en: 'Elimination' } },
      ],
      cere: ['matrice', 'banda', 'hessenberg', 'eliminare', 'flop'],
    },
    {
      id: 'matrice_structurata',
      grup: 'structura',
      titlu: { ro: 'Matrice rară, densă și structurată', en: 'Sparse, dense and structured matrices' },
      text: {
        ro: 'O matrice rară are cele mai multe elemente nule; ca reper, peste 90%. Cuvântul contează la matricele mari: dintr-o matrice mare și rară se memorează doar elementele nenule, împreună cu pozițiile lor, iar algoritmii sunt scriși anume pentru această memorare. O matrice care nu este rară se numește densă. În aplicație, orice matrice dată unui algoritm se memorează ca una densă, adică întreagă, cu toate elementele ei, oricâte zerouri ar avea. Dacă zerourile stau într-o formă regulată, matricea se numește structurată: triunghiulară, diagonală, Hessenberg, tridiagonală, bandă. Algoritmii scriși pentru o anumită structură o folosesc prin marginile buclelor, care sar peste operațiile cu rezultat cunoscut (adunări cu 0, înmulțiri cu 0 sau cu 1); ceilalți trec și prin zerouri. Structura permite și o memorare economică, descrisă în noțiunea "Memoria și calculul pe loc", pe care aplicația nu o folosește la matricele de la intrare.',
        en: 'A sparse matrix has most of its entries equal to zero; as a guide, more than 90%. The word matters for large matrices: from a large sparse matrix only the nonzero entries are stored, together with their positions, and the algorithms are written for this storage. A matrix that is not sparse is called dense. In the app, every matrix given to an algorithm is stored as a dense one, that is whole, with all its entries, however many zeros it has. When the zeros sit in a regular pattern, the matrix is called structured: triangular, diagonal, Hessenberg, tridiagonal, banded. The algorithms written for a given structure use it through the bounds of the loops, which skip the operations whose result is known (additions of 0, multiplications by 0 or by 1); the others go through the zeros too. The structure also allows an economical storage, described in the notion "Memory and in-place computation", which the app does not use for the input matrices.',
      },
      exemplu: {
        ro: 'O matrice tridiagonală de ordin n are cel mult 3n − 2 elemente nenule. Pentru n = 30 sunt cel mult 88 din 900, deci zerourile trec de 90%: matricea este structurată și, după reper, rară. În aplicație se memorează totuși întreagă. Eliminarea gaussiană scrisă pentru matrice bandă (Gb), cu buclele oprite la marginea benzii, face pe ea 87 de flopi; cea obișnuită (G), care trece și prin zerouri, face 17 545. Pentru n = 4 pot fi nenule 10 elemente din 16, iar matricea este atunci structurată fără a fi rară.',
        en: 'A tridiagonal matrix of order n has at most 3n − 2 nonzero entries. For n = 30 they are at most 88 out of 900, so the zeros exceed 90%: the matrix is structured and, by the guide, sparse. In the app it is still stored whole. Gaussian elimination written for banded matrices (Gb), with its loops stopped at the edge of the band, takes 87 flops on it; the ordinary one (G), which goes through the zeros too, takes 17 545. For n = 4, 10 entries out of 16 can be nonzero, and the matrix is then structured without being sparse.',
      },
      greseli: [
        {
          loc: { doc: 'slide', curs: 'III', titlu: 'Aplicatie -soarecele si labirintul' },
          scrie: {
            ro: '"Obtinem sistemul patratic Ap = b, cu matricea A ∈ R¹⁰ˣ¹⁰ foarte rara".',
            en: '"Obtinem sistemul patratic Ap = b, cu matricea A ∈ R¹⁰ˣ¹⁰ foarte rara" (we obtain the square system Ap = b, with the very sparse matrix A ∈ R¹⁰ˣ¹⁰).',
          },
          corect: {
            ro: 'Matricea sistemului are 54 de zerouri din 100, mult sub reperul de 90% al unei matrice rare.',
            en: 'The matrix of the system has 54 zeros out of 100, far below the guide of 90% for a sparse matrix.',
          },
        },
      ],
      sursa: [
        { doc: 'seminar', nr: 1, loc: 'secțiunea 1.1.2' },
        { doc: 'slide', curs: 'I', titlu: 'Stabilitatea si eficienta algoritmilor' },
      ],
      cere: ['matrice', 'triunghiulara', 'banda', 'diagonala', 'hessenberg', 'tridiagonala'],
    },
    {
      id: 'produs_triunghiulare',
      grup: 'structura',
      titlu: { ro: 'Produsul a două matrice triunghiulare', en: 'The product of two triangular matrices' },
      text: {
        ro: 'Produsul a două matrice inferior triunghiulare este inferior triunghiular, iar produsul a două matrice superior triunghiulare este superior triunghiular; dacă ambele au 1 pe diagonală, produsul are tot 1 pe diagonală. Diagonala produsului este produsul diagonalelor, element cu element. Pentru că zerourile sunt cunoscute dinainte, suma din formula produsului se scurtează: la C = AB cu A și B inferior triunghiulare, c_ij se calculează doar pentru i ≥ j, cu k de la j la i. Produsul LU, cu L inferior și U superior triunghiulară, este în general o matrice plină, dar suma merge doar până la min(i, j) și costă ≈ 2n³/3 flopi, de trei ori mai puțin decât produsul obișnuit.',
        en: 'The product of two lower triangular matrices is lower triangular, and the product of two upper triangular matrices is upper triangular; if both have 1 on the diagonal, the product has 1 on the diagonal too. The diagonal of the product is the product of the diagonals, entry by entry. Because the zeros are known in advance, the sum in the product formula gets shorter: for C = AB with A and B lower triangular, c_ij is computed only for i ≥ j, with k from j to i. The product LU, with L lower and U upper triangular, is in general a full matrix, but the sum runs only up to min(i, j) and costs ≈ 2n³/3 flops, three times less than the ordinary product.',
      },
      formula: 'c_{ij} = \\sum_{k=j}^{i} a_{ik}\\, b_{kj} \\quad (i \\ge j), \\qquad (LU)_{ij} = \\sum_{k=1}^{\\min(i,j)} l_{ik}\\, u_{kj}',
      exemplu: {
        ro: '[1 0; 2 3] · [4 0; 5 6] = [4 0; 23 18]: zeroul din colț rămâne, iar diagonala este (1·4, 3·6).',
        en: '[1 0; 2 3] · [4 0; 5 6] = [4 0; 23 18]: the zero in the corner stays, and the diagonal is (1·4, 3·6).',
      },
      sursa: [
        { doc: 'slide', curs: 'II', titlu: 'Matrice in R^(m×n)' },
        { doc: 'seminar', nr: 1, loc: 'Problema 6' },
        { doc: 'carte', loc: 'secțiunea 1.6' },
      ],
      cere: ['triunghiulara', 'matmul', 'matrice_structurata'],
    },
    {
      id: 'inversa_triunghiulara',
      grup: 'structura',
      titlu: { ro: 'Inversa unei matrice triunghiulare', en: 'The inverse of a triangular matrix' },
      text: {
        ro: 'Inversa unei matrice inferior triunghiulare nesingulare este tot inferior triunghiulară, iar inversa uneia superior triunghiulare este superior triunghiulară; diagonala inversei conține numerele 1/l_ii. Coloana j a inversei este soluția sistemului L x_j = e_j, iar primele j − 1 componente ale ei sunt 0, deci se rezolvă doar un sistem triunghiular de ordin n − j + 1. Algoritmii LINV și UINV costă ≈ n³/3 flopi. Pentru a rezolva Lx = b, substituția (n² flopi) este mereu mai ieftină decât inversarea urmată de un produs.',
        en: 'The inverse of a nonsingular lower triangular matrix is again lower triangular, and the inverse of an upper triangular one is upper triangular; the diagonal of the inverse holds the numbers 1/l_ii. Column j of the inverse is the solution of the system L x_j = e_j, and its first j − 1 components are 0, so only a triangular system of order n − j + 1 is solved. Algorithms LINV and UINV cost ≈ n³/3 flops. To solve Lx = b, substitution (n² flops) is always cheaper than inversion followed by a product.',
      },
      formula: 'L X = I_n, \\qquad L\\, x_j = e_j, \\qquad x_{jj} = \\frac{1}{l_{jj}}, \\qquad x_{ij} = -\\Bigl(\\sum_{k=j}^{i-1} l_{ik}\\, x_{kj}\\Bigr) / l_{ii} \\quad (i > j)',
      exemplu: {
        ro: 'Pentru L = [2 0; 1 4]: L⁻¹ = [1/2 0; −1/8 1/4]. Diagonala este (1/2, 1/4), iar x_21 = −(1 · 1/2)/4 = −1/8.',
        en: 'For L = [2 0; 1 4]: L⁻¹ = [1/2 0; −1/8 1/4]. The diagonal is (1/2, 1/4), and x_21 = −(1 · 1/2)/4 = −1/8.',
      },
      sursa: [
        { doc: 'slide', curs: 'II', titlu: 'Inversarea matricelor triunghiulare' },
      ],
      cere: ['triunghiulara', 'identitate', 'substitutie', 'baza_standard', 'nesingulara'],
    },
    {
      id: 'triunghiulara_unitate',
      grup: 'structura',
      titlu: { ro: 'Matrice triunghiulară unitate', en: 'Unit triangular matrix' },
      text: {
        ro: 'O matrice triunghiulară este unitate dacă are toate elementele diagonale egale cu 1. Diagonala nu se mai memorează și nu se mai împarte la ea: substituția cu o astfel de matrice nu are împărțiri. Determinantul ei este 1, deci este mereu nesingulară, iar produsul și inversa unor matrice inferior triunghiulare unitate sunt tot inferior triunghiulare unitate. Factorul L din factorizarea Doolittle și factorul U din factorizarea Crout sunt triunghiulare unitate.',
        en: 'A triangular matrix is unit when all its diagonal entries equal 1. The diagonal is no longer stored and no division by it is made: substitution with such a matrix has no divisions. Its determinant is 1, so it is always nonsingular, and the product and the inverse of unit lower triangular matrices are again unit lower triangular. The factor L of the Doolittle factorization and the factor U of the Crout factorization are unit triangular.',
      },
      formula: 'L = \\begin{bmatrix} 1 & 0 & 0 \\\\ l_{21} & 1 & 0 \\\\ l_{31} & l_{32} & 1 \\end{bmatrix}, \\qquad \\det L = 1',
      sursa: [
        { doc: 'seminar', nr: 1, loc: 'secțiunea 1.1.2' },
        { doc: 'slide', curs: 'III', titlu: 'Triangularizare prin eliminare gaussiana' },
        { doc: 'slide', curs: 'III', titlu: 'Factorizari LU' },
        { doc: 'slide', curs: 'III', titlu: 'Factorizari LU compacte' },
        { doc: 'carte', loc: 'secțiunea 1.6', pentru: { ro: 'Produsul', en: 'The product' } },
      ],
      cere: ['triunghiulara', 'nesingulara', 'substitutie'],
    },
    {
      id: 'unitate_plus_rang1',
      grup: 'structura',
      titlu: { ro: 'Matricea unitate plus rang 1, I + uvᵀ', en: 'Identity plus rank 1, I + uvᵀ' },
      text: {
        ro: 'Matricea I + uvᵀ este descrisă complet de doi vectori, deci nu se formează: operațiile cu ea se scriu direct cu u și v și costă O(n) sau O(n²) în loc de O(n³). Produsul: X(I + uvᵀ) = X + (Xu)vᵀ. Determinantul: det(I + uvᵀ) = 1 + vᵀu, deci matricea este nesingulară exact când vᵀu ≠ −1. Sistemul (I + uvᵀ)x = b are soluția x = b − αu cu α = vᵀb / (1 + vᵀu), în ≈ 6n flopi: două produse scalare și o actualizare de vector. Inversa este I − uvᵀ/(1 + vᵀu). Pentru u = v = w, matricea I + wwᵀ este simetrică și pozitiv definită, iar factorul ei Cholesky se calculează în O(n²) operații.',
        en: 'The matrix I + uvᵀ is completely described by two vectors, so it is not formed: the operations with it are written directly with u and v and cost O(n) or O(n²) instead of O(n³). The product: X(I + uvᵀ) = X + (Xu)vᵀ. The determinant: det(I + uvᵀ) = 1 + vᵀu, so the matrix is nonsingular exactly when vᵀu ≠ −1. The system (I + uvᵀ)x = b has the solution x = b − αu with α = vᵀb / (1 + vᵀu), in ≈ 6n flops: two dot products and one vector update. The inverse is I − uvᵀ/(1 + vᵀu). For u = v = w, the matrix I + wwᵀ is symmetric and positive definite, and its Cholesky factor is computed in O(n²) operations.',
      },
      formula: '\\det(I + u v^T) = 1 + v^T u, \\qquad (I + u v^T)^{-1} = I - \\frac{u v^T}{1 + v^T u}, \\qquad (I + u v^T)\\, x = b \\;\\Longrightarrow\\; x = b - \\frac{v^T b}{1 + v^T u}\\, u',
      exemplu: {
        ro: 'Pentru u = (1, 0), v = (1, 1) și b = (4, 1): 1 + vᵀu = 2, α = vᵀb/2 = 5/2 și x = b − αu = (3/2, 1). Verificare: I + uvᵀ = [2 1; 0 1], iar [2 1; 0 1] · (3/2, 1) = (4, 1).',
        en: 'For u = (1, 0), v = (1, 1) and b = (4, 1): 1 + vᵀu = 2, α = vᵀb/2 = 5/2 and x = b − αu = (3/2, 1). Check: I + uvᵀ = [2 1; 0 1], and [2 1; 0 1] · (3/2, 1) = (4, 1).',
      },
      greseli: [
        {
          loc: { doc: 'seminar', nr: 2, loc: 'Problema 2.7' },
          scrie: {
            ro: 'Pentru rezolvarea sistemului (I + uvᵀ)x = b: "Un algoritm foarte eficient care necesită doar N_fl ≈ 4n flopi".',
            en: 'For solving the system (I + uvᵀ)x = b: "Un algoritm foarte eficient care necesită doar N_fl ≈ 4n flopi" (a very efficient algorithm that needs only N_fl ≈ 4n flops).',
          },
          corect: {
            ro: 'Rezolvarea sistemului (I + uvᵀ)x = b necesită ≈ 6n flopi: câte 2n pentru vᵀb, pentru vᵀu și pentru b − αu.',
            en: 'Solving the system (I + uvᵀ)x = b takes ≈ 6n flops: 2n each for vᵀb, for vᵀu and for b − αu.',
          },
        },
        {
          loc: { doc: 'seminar', nr: 2, loc: 'Problema 2.7' },
          scrie: {
            ro: 'La calculul inversei X a matricei I + uvᵀ, după "X(i, j) = −αu_i" urmează "X(j, j) = 1 − X(j, j)".',
            en: 'When computing the inverse X of the matrix I + uvᵀ, "X(i, j) = −αu_i" is followed by "X(j, j) = 1 − X(j, j)".',
          },
          corect: {
            ro: 'Linia este X(j, j) = 1 + X(j, j): X(j, j) conține deja −αu_j, iar inversa este I − uvᵀ/(1 + vᵀu).',
            en: 'The line is X(j, j) = 1 + X(j, j): X(j, j) already holds −αu_j, and the inverse is I − uvᵀ/(1 + vᵀu).',
          },
        },
      ],
      sursa: [
        { doc: 'seminar', nr: 1, loc: 'Problema 7' },
        { doc: 'seminar', nr: 2, loc: 'Problema 2.7' },
        { doc: 'slide', curs: 'III', titlu: 'Cholesky pentru matrici cu structura - II' },
        { doc: 'slide', curs: 'III', titlu: 'Cholesky pentru matrici cu structura - varianta simpla' },
      ],
      cere: ['produs_exterior', 'identitate', 'determinant', 'produs_scalar', 'nesingulara'],
    },
    {
      id: 'bidiagonala',
      grup: 'structura',
      titlu: { ro: 'Matrice bidiagonală', en: 'Bidiagonal matrix' },
      text: {
        ro: 'O matrice superior bidiagonală are elemente nenule doar pe diagonală și pe prima supradiagonală: b_ij = 0 pentru i > j sau i < j − 1. Una inferior bidiagonală le are pe diagonală și pe prima subdiagonală. Este o matrice triunghiulară bandă, deci un sistem cu ea se rezolvă prin substituție cu ≈ 3n flopi în loc de n². Apare ca factor: factorul L al unei matrice superior Hessenberg, obținut fără pivotare, și factorul Cholesky al unei matrice tridiagonale pozitiv definite sunt inferior bidiagonale. Orice matrice se poate aduce la forma superior bidiagonală într-un număr finit de operații, prin înmulțiri la stânga și la dreapta cu matrice ortogonale: este prima etapă a calculului valorilor singulare. Inversa unei matrice bidiagonale este, în general, o matrice triunghiulară plină.',
        en: 'An upper bidiagonal matrix has nonzero entries only on the diagonal and on the first superdiagonal: b_ij = 0 for i > j or i < j − 1. A lower bidiagonal one has them on the diagonal and on the first subdiagonal. It is a banded triangular matrix, so a system with it is solved by substitution with ≈ 3n flops instead of n². It appears as a factor: the factor L of an upper Hessenberg matrix, obtained without pivoting, and the Cholesky factor of a positive definite tridiagonal matrix are lower bidiagonal. Every matrix can be brought to upper bidiagonal form in a finite number of operations, through multiplications on the left and on the right by orthogonal matrices: this is the first stage in computing the singular values. The inverse of a bidiagonal matrix is, in general, a full triangular matrix.',
      },
      formula: 'B = \\begin{bmatrix} \\times & \\times & 0 & 0 \\\\ 0 & \\times & \\times & 0 \\\\ 0 & 0 & \\times & \\times \\\\ 0 & 0 & 0 & \\times \\end{bmatrix}, \\qquad x_n = \\frac{d_n}{b_{nn}}, \\quad x_i = \\frac{d_i - b_{i,i+1}\\, x_{i+1}}{b_{ii}}',
      exemplu: {
        ro: 'Pentru B = [2 1; 0 4] și d = (4, 8): x_2 = 8/4 = 2 și x_1 = (4 − 1 · 2)/2 = 1.',
        en: 'For B = [2 1; 0 4] and d = (4, 8): x_2 = 8/4 = 2 and x_1 = (4 − 1 · 2)/2 = 1.',
      },
      greseli: [
        {
          loc: { doc: 'seminar', nr: 2, loc: 'Problema 2.8' },
          scrie: {
            ro: 'La pasul k al factorizării Cholesky a unei matrice tridiagonale: "l_(k+1,k) = t_(k+1,k)/l_kk, l_ik = 0, i = k + 1 : n".',
            en: 'At step k of the Cholesky factorization of a tridiagonal matrix: "l_(k+1,k) = t_(k+1,k)/l_kk, l_ik = 0, i = k + 1 : n".',
          },
          corect: {
            ro: 'l_ik = 0 pentru i = k + 2 : n. Elementul l_(k+1,k), de pe subdiagonală, este nenul când t_(k+1,k) ≠ 0, deci L este inferior bidiagonală, nu diagonală.',
            en: 'l_ik = 0 for i = k + 2 : n. The entry l_(k+1,k), on the subdiagonal, is nonzero when t_(k+1,k) ≠ 0, so L is lower bidiagonal, not diagonal.',
          },
        },
      ],
      sursa: [
        { doc: 'slide', curs: 'VI', titlu: 'Algoritmul DVS - reducerea la forma bidiagonala' },
        { doc: 'seminar', nr: 2, loc: 'Problema 2.1' },
        { doc: 'seminar', nr: 2, loc: 'Problema 2.3' },
        { doc: 'seminar', nr: 2, loc: 'Problema 2.8' },
      ],
      cere: ['triunghiulara', 'banda', 'substitutie', 'hessenberg', 'cholesky', 'ortogonala'],
    },
  ],
}

export default grup

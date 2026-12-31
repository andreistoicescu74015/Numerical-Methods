import type { TipMatrice } from './_forma'
import { determinant, valoriProprii } from './_operatii'

// Tridiagonala pe care se vede că la pivotarea parțială U capătă a doua supradiagonală, iar L nu mai este bidiagonală.
const PIVOTARE = {
  A: [[1, 1, 0], [2, 1, 1], [0, 4, 1]],
  rezultat: { P: [[0, 1, 0], [0, 0, 1], [1, 0, 0]], L: [[1, 0, 0], [0, 1, 0], [0.5, 0.125, 1]], U: [[2, 1, 1], [0, 4, 1], [0, 0, -0.625]] },
}
// Una nesimetrică al cărei Q are numai fracții cu numitorul 25: produsul a două rotații cu cos = 3/5 și sin = 4/5.
const ROTATII = {
  A: [[3, -3, 0], [4, 1, -5], [0, 4, 1]],
  Q: [[0.6, -0.48, 0.64], [0.8, 0.36, -0.48], [0, 0.8, 0.6]],
  R: [[5, -1, -4], [0, 5, -1], [0, 0, 3]],
}

const tip: TipMatrice = {
  id: 'tridiagonala',
  ordine: 40,
  titlu: { ro: 'Matrice tridiagonală', en: 'Tridiagonal matrix' },
  naturi: ['tridiagonala'],
  rost: {
    ro: 'Într-un sistem cu matrice tridiagonală, ecuația i leagă necunoscuta x_i doar de vecinele ei, x_(i−1) și x_(i+1). Așa se întâmplă, de exemplu, când ecuația −u\'\' = f, cu u cunoscută la capetele unui interval, se scrie în n puncte egal depărtate: derivata a doua din punctul i se aproximează din valorile lui u în i − 1, i și i + 1. Înmulțit cu h², unde h este distanța dintre puncte, sistemul are 2 pe diagonală și −1 lângă ea. Matricele tridiagonale apar și la calculul valorilor proprii: orice matrice simetrică A se aduce, într-un număr finit de operații, la forma tridiagonală simetrică QᵀAQ, cu Q ortogonală, care are aceleași valori proprii. La o matrice tridiagonală, memoria și costul unui sistem cresc proporțional cu n, nu cu n² și n³, ca la una plină.',
    en: 'In a system with a tridiagonal matrix, equation i ties the unknown x_i only to its neighbours, x_(i−1) and x_(i+1). This happens, for example, when the equation −u\'\' = f, with u known at the ends of an interval, is written at n equally spaced points: the second derivative at point i is approximated from the values of u at i − 1, i and i + 1. Multiplied by h², where h is the distance between the points, the system has 2 on the diagonal and −1 next to it. Tridiagonal matrices also arise when computing eigenvalues: every symmetric matrix A is brought, in a finite number of operations, to the symmetric tridiagonal form QᵀAQ, with Q orthogonal, which has the same eigenvalues. For a tridiagonal matrix, the memory and the cost of a system grow in proportion to n, not to n² and n³ as for a full one.',
  },
  sursa: [{ doc: 'slide', curs: 'V', titlu: 'Reducerea la forma tridiagonala', pentru: { ro: 'Forma tridiagonală a unei matrice simetrice', en: 'The tridiagonal form of a symmetric matrix' } }],
  notiuni: ['hessenberg', 'bidiagonala', 'matrice_structurata'],

  afirmatii: [
    {
      operatie: 'transpusa',
      text: {
        ro: 'Transpusa unei matrice tridiagonale este tridiagonală.',
        en: 'The transpose of a tridiagonal matrix is tridiagonal.',
      },
      motiv: {
        ro: 'Elementul (i, j) al lui Tᵀ este t_ji, iar |j − i| = |i − j|: un zero din afara celor trei diagonale trece tot în afara lor. Cele două diagonale vecine cu cea principală își schimbă locul între ele.',
        en: 'Entry (i, j) of Tᵀ is t_ji, and |j − i| = |i − j|: a zero outside the three diagonals stays outside them. The two diagonals next to the main one trade places.',
      },
      are: [{ natura: 'tridiagonala' }],
    },
    {
      operatie: 'suma',
      text: {
        ro: 'Suma a două matrice tridiagonale de același ordin este tridiagonală.',
        en: 'The sum of two tridiagonal matrices of the same order is tridiagonal.',
      },
      motiv: {
        ro: 'În afara celor trei diagonale, amândoi termenii sumei t_ij + s_ij sunt 0.',
        en: 'Outside the three diagonals, both terms of the sum t_ij + s_ij are 0.',
      },
      are: [{ natura: 'tridiagonala' }],
      sursa: [{ doc: 'carte', loc: 'secțiunea 1.6' }],
    },
    {
      operatie: 'produs',
      text: {
        ro: 'Produsul a două matrice tridiagonale are cel mult cinci diagonale nenule: cea principală și câte două de fiecare parte a ei.',
        en: 'The product of two tridiagonal matrices has at most five nonzero diagonals: the main one and two on each side of it.',
      },
      formula: '(TS)_{ij} = \\sum_{k} t_{ik}\\, s_{kj}, \\qquad |i - j| \\le |i - k| + |k - j| \\le 2',
      motiv: {
        ro: 'Termenul t_ik s_kj poate fi nenul doar dacă indicele k este cel mult la distanța 1 și de i, și de j. Atunci i și j sunt cel mult la distanța 2 unul de altul.',
        en: 'The term t_ik s_kj can be nonzero only when the index k is at most at distance 1 from both i and j. Then i and j are at most at distance 2 from each other.',
      },
      are: [{ natura: 'banda', latimi: [2, 2] }],
      sursa: [{ doc: 'carte', loc: 'Problema 1.15' }],
    },
    {
      operatie: 'produs',
      text: {
        ro: 'Produsul a două matrice tridiagonale nu este, în general, tridiagonal.',
        en: 'The product of two tridiagonal matrices is not, in general, tridiagonal.',
      },
      formula: '(TS)_{i,i+2} = t_{i,i+1}\\, s_{i+1,i+2}, \\qquad (TS)_{i+2,i} = t_{i+2,i+1}\\, s_{i+1,i}',
      motiv: {
        ro: 'La distanța 2 de diagonală, din toată suma rămâne un singur termen. Nu are cu cine să se anuleze, deci este nenul de câte ori amândoi factorii lui sunt nenuli.',
        en: 'At distance 2 from the diagonal, a single term of the whole sum is left. There is nothing to cancel it, so it is nonzero whenever both its factors are nonzero.',
      },
      nuAre: { natura: 'tridiagonala' },
      exemplu: { A: [[1, 1, 0], [1, 1, 1], [0, 1, 1]], B: [[1, 1, 0], [1, 1, 1], [0, 1, 1]], rezultat: { X: [[2, 2, 1], [2, 3, 2], [1, 2, 2]] } },
    },
    {
      operatie: 'produs',
      cu: 'diagonala',
      text: {
        ro: 'Produsul dintre o matrice tridiagonală și una diagonală, în oricare ordine, este tridiagonal.',
        en: 'The product of a tridiagonal matrix and a diagonal one, in either order, is tridiagonal.',
      },
      formula: '(DT)_{ij} = d_i\\, t_{ij}, \\qquad (TD)_{ij} = t_{ij}\\, d_j',
      motiv: {
        ro: 'Fiecare element al lui T este înmulțit cu un număr, deci zerourile rămân pe loc.',
        en: 'Every entry of T is multiplied by a number, so the zeros stay in place.',
      },
      are: [{ natura: 'tridiagonala' }],
      sursa: [
        { doc: 'slide', curs: 'II', titlu: 'Matrice in R^(m×n)' },
        { doc: 'carte', loc: 'Propoziția 1.2' },
      ],
    },
    {
      operatie: 'inversa',
      daca: ['nesingulara'],
      text: {
        ro: 'Inversa unei matrice tridiagonale nesingulare nu este, în general, tridiagonală: poate avea toate elementele nenule.',
        en: 'The inverse of a nonsingular tridiagonal matrix is not, in general, tridiagonal: all its entries can be nonzero.',
      },
      formula: '(T^{-1})_{1n} = (-1)^{n+1}\\, \\frac{t_{12}\\, t_{23} \\cdots t_{n-1,n}}{\\det T}',
      motiv: {
        ro: 'Dacă toate elementele de deasupra diagonalei sunt nenule, colțul (1, n) al inversei este nenul, oricât de mare este n, iar pentru n ≥ 3 el este în afara celor trei diagonale. Se calculează din determinantul lui T fără linia n și fără coloana 1, iar ce rămâne este o matrice inferior triunghiulară, cu t_12, t_23, ..., t_(n−1,n) pe diagonală. La fel iese colțul (n, 1) din elementele de sub diagonală.',
        en: 'If all the entries above the diagonal are nonzero, the corner (1, n) of the inverse is nonzero, however large n is, and for n ≥ 3 it lies outside the three diagonals. It is computed from the determinant of T without row n and without column 1, and what remains is a lower triangular matrix with t_12, t_23, ..., t_(n−1,n) on the diagonal. The corner (n, 1) comes out the same way from the entries below the diagonal.',
      },
      nuAre: { natura: 'tridiagonala' },
      exemplu: { A: [[2, -1, 0], [-1, 2, -1], [0, -1, 2]], rezultat: { X: [[0.75, 0.5, 0.25], [0.5, 1, 0.5], [0.25, 0.5, 0.75]] } },
    },
    {
      operatie: 'G',
      daca: ['lider'],
      text: {
        ro: 'Dacă submatricele lider principale T[1], ..., T[n−1] sunt nesingulare, eliminarea fără pivotare dă T = LU cu amândoi factorii bidiagonali: L inferior bidiagonală, cu 1 pe diagonală, iar U superior bidiagonală.',
        en: 'If the leading principal submatrices T[1], ..., T[n−1] are nonsingular, elimination without pivoting gives T = LU with both factors bidiagonal: L lower bidiagonal, with 1 on the diagonal, and U upper bidiagonal.',
      },
      formula: 'l_{k+1,k} = \\frac{t_{k+1,k}}{u_{kk}}, \\qquad u_{k+1,k+1} = t_{k+1,k+1} - l_{k+1,k}\\, t_{k,k+1}, \\qquad u_{k,k+1} = t_{k,k+1}',
      motiv: {
        ro: 'La pasul k, sub pivot poate fi nenul un singur element, iar la dreapta pivotului tot unul singur. Se calculează deci un multiplicator și se schimbă un singur element, (k + 1, k + 1), care este pe diagonală. Blocul liniilor și coloanelor k + 1 : n rămâne tridiagonal, așa că la pasul următor se întâmplă același lucru.',
        en: 'At step k a single entry below the pivot can be nonzero, and a single one to its right. So one multiplier is computed and one entry changes, (k + 1, k + 1), which is on the diagonal. The block of rows and columns k + 1 : n stays tridiagonal, so the same happens at the next step.',
      },
      notiune: 'banda',
      are: [{ factor: 'L', natura: 'bidiagonalaInf' }, { factor: 'L', natura: 'triunghiularaUnitate' }, { factor: 'U', natura: 'bidiagonalaSup' }],
      exemplu: { A: [[2, 1, 0], [4, 3, 1], [0, 3, 4]], rezultat: { L: [[1, 0, 0], [2, 1, 0], [0, 3, 1]], U: [[2, 1, 0], [0, 1, 1], [0, 0, 1]] } },
      sursa: [{ doc: 'carte', loc: 'Teorema 2.9' }],
    },
    {
      operatie: 'G',
      daca: ['nesingulara'],
      text: {
        ro: 'Eliminarea fără pivotare se poate opri și pe o matrice tridiagonală nesingulară: ajunge ca o submatrice lider principală T[k], cu k < n, să fie singulară.',
        en: 'Elimination without pivoting can stop on a nonsingular tridiagonal matrix too: it is enough for one leading principal submatrix T[k], with k < n, to be singular.',
      },
      formula: '\\det T^{[k]} = u_{11}\\, u_{22} \\cdots u_{kk}',
      motiv: {
        ro: 'Eliminarea nu schimbă determinantul niciunui colț din stânga sus, deci det T[k] este produsul primilor k pivoți. La primul k pentru care T[k] este singulară, pivotul u_kk iese 0, iar la el nu se poate împărți.',
        en: 'Elimination does not change the determinant of any top left corner, so det T[k] is the product of the first k pivots. At the first k for which T[k] is singular, the pivot u_kk comes out 0, and dividing by it is not possible.',
      },
      notiune: 'lider',
      nuMerge: true,
      exemplu: { A: [[0, 1, 0], [1, 0, 1], [0, 1, 1]] },
    },
    {
      operatie: 'GPP',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă T este nesingulară, factorul U din PT = LU, cu pivotare parțială, are cel mult două diagonale nenule deasupra celei principale.',
        en: 'If T is nonsingular, the factor U of PT = LU, with partial pivoting, has at most two nonzero diagonals above the main one.',
      },
      formula: 'u_{kj} = 0 \\quad (j > k + 2)',
      motiv: {
        ro: 'În coloana k, de la diagonală în jos, doar liniile k și k + 1 pot avea elemente nenule, deci pivotul vine din una dintre ele. Linia k + 1 ajunge până la coloana k + 2: dacă urcă pe locul k, linia k a lui U are două elemente la dreapta pivotului. Scăderea schimbă apoi doar linia k + 1, în coloanele k + 1 și k + 2, deci blocul care rămâne este tot tridiagonal, iar raționamentul se repetă.',
        en: 'In column k, on or below the diagonal, only rows k and k + 1 can have nonzero entries, so the pivot comes from one of them. Row k + 1 reaches column k + 2: if it moves up to place k, row k of U has two entries to the right of the pivot. The subtraction then changes only row k + 1, in columns k + 1 and k + 2, so the block that remains is again tridiagonal and the argument repeats.',
      },
      notiune: 'banda',
      are: [{ factor: 'U', natura: 'banda', latimi: [0, 2] }],
      exemplu: PIVOTARE,
      sursa: [{ doc: 'carte', loc: 'Teorema 2.10' }],
    },
    {
      operatie: 'GPP',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă T este nesingulară, factorul L din PT = LU, cu pivotare parțială, nu mai este, în general, bidiagonal. Sub diagonală are cel mult un element nenul pe coloană, dar acesta poate ajunge până la linia n.',
        en: 'If T is nonsingular, the factor L of PT = LU, with partial pivoting, is in general no longer bidiagonal. Below the diagonal it has at most one nonzero entry per column, but that entry can end up as far down as row n.',
      },
      motiv: {
        ro: 'Pasul k are un singur multiplicator, în linia k + 1. Când pasul următor interschimbă liniile k + 1 și k + 2, multiplicatorul coboară odată cu linia lui, iar coborârea se poate repeta la fiecare pas. În tabloul algoritmului GPP multiplicatorii rămân pe prima subdiagonală, unde au fost calculați; L îi are mutați.',
        en: 'Step k has a single multiplier, in row k + 1. When the next step swaps rows k + 1 and k + 2, the multiplier moves down together with its row, and this can happen again at every step. In the array of algorithm GPP the multipliers stay on the first subdiagonal, where they were computed; L has them moved.',
      },
      nuAre: { factor: 'L', natura: 'bidiagonalaInf' },
      exemplu: PIVOTARE,
      sursa: [{ doc: 'carte', loc: 'secțiunea 2.9' }],
    },
    {
      operatie: 'cholesky',
      daca: ['spd'],
      text: {
        ro: 'Dacă T este simetrică și pozitiv definită, factorul Cholesky L din T = LLᵀ este inferior bidiagonal.',
        en: 'If T is symmetric and positive definite, the Cholesky factor L of T = LLᵀ is lower bidiagonal.',
      },
      formula: 'l_{ik} = \\Bigl(t_{ik} - \\sum_{j=1}^{k-1} l_{ij}\\, l_{kj}\\Bigr) / l_{kk} \\quad (i > k), \\qquad l_{k+1,k} = \\frac{t_{k+1,k}}{l_{kk}}, \\qquad l_{k+1,k+1} = \\sqrt{t_{k+1,k+1} - l_{k+1,k}^2}',
      motiv: {
        ro: 'Coloanele lui L se calculează pe rând. Pentru i > k + 1, t_ik este 0, iar elementele l_ij din stânga lui l_ik, pe aceeași linie, sunt și mai departe de diagonală, deci au ieșit deja 0. Așadar și l_ik este 0, coloană după coloană.',
        en: 'The columns of L are computed one after the other. For i > k + 1, t_ik is 0, and the entries l_ij to the left of l_ik, in the same row, are even further from the diagonal, so they have already come out 0. Hence l_ik is 0 too, column after column.',
      },
      notiune: 'bidiagonala',
      are: [{ factor: 'L', natura: 'bidiagonalaInf' }],
      exemplu: { A: [[4, 2, 0], [2, 10, -6], [0, -6, 5]], rezultat: { L: [[2, 0, 0], [1, 3, 0], [0, -2, 1]] } },
      sursa: [
        { doc: 'seminar', nr: 2, loc: 'Problema 2.8' },
        { doc: 'carte', loc: 'secțiunea 2.11' },
      ],
    },
    {
      operatie: 'qr',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă T este nesingulară, în T = QR factorul ortogonal Q este superior Hessenberg, iar R are cel mult două diagonale nenule deasupra celei principale.',
        en: 'If T is nonsingular, in T = QR the orthogonal factor Q is upper Hessenberg, and R has at most two nonzero diagonals above the main one.',
      },
      motiv: {
        ro: 'În fiecare coloană este de anulat cel mult un element, cel de pe prima subdiagonală, deci ajung n − 1 rotații, fiecare pe două linii vecine. Rotația liniilor k și k + 1 prelungește linia k până la coloana k + 2, pentru că acolo ajunge linia k + 1. Demonstrația nu depinde de felul în care se calculează Q și R.',
        en: 'In every column at most one entry has to be annihilated, the one on the first subdiagonal, so n − 1 rotations are enough, each on two neighbouring rows. The rotation of rows k and k + 1 extends row k up to column k + 2, because row k + 1 reaches that far. The proof does not depend on how Q and R are computed.',
      },
      demonstratie: [
        {
          text: {
            ro: 'De demonstrat: dacă T este tridiagonală și nesingulară, iar T = QR cu Q ortogonală și R superior triunghiulară, atunci q_ij = 0 pentru i > j + 1 și r_ij = 0 pentru j > i + 2.',
            en: 'To prove: if T is tridiagonal and nonsingular, and T = QR with Q orthogonal and R upper triangular, then q_ij = 0 for i > j + 1 and r_ij = 0 for j > i + 2.',
          },
        },
        {
          text: {
            ro: 'R este nesingulară odată cu T, iar inversa ei, W = R⁻¹, este tot superior triunghiulară. Din T = QR rezultă Q = TW. În suma lui q_ij, t_ik este 0 pentru k < i − 1, iar w_kj este 0 pentru k > j. Dacă i > j + 1, orice k este fie sub i − 1, fie peste j, deci toți termenii sunt 0.',
            en: 'R is nonsingular together with T, and its inverse, W = R⁻¹, is again upper triangular. From T = QR it follows that Q = TW. In the sum of q_ij, t_ik is 0 for k < i − 1, and w_kj is 0 for k > j. If i > j + 1, every k is either below i − 1 or above j, so all the terms are 0.',
          },
          formula: 'q_{ij} = \\sum_{k=1}^{n} t_{ik}\\, w_{kj} = 0 \\quad (i > j + 1)',
        },
        {
          text: {
            ro: 'Din QᵀQ = I rezultă R = QᵀT. În suma lui r_ij, q_ki este 0 pentru k > i + 1, după pasul dinainte, iar t_kj este 0 pentru k < j − 1. Dacă j > i + 2, orice k este fie peste i + 1, fie sub j − 1, deci toți termenii sunt 0.',
            en: 'From QᵀQ = I it follows that R = QᵀT. In the sum of r_ij, q_ki is 0 for k > i + 1, by the previous step, and t_kj is 0 for k < j − 1. If j > i + 2, every k is either above i + 1 or below j − 1, so all the terms are 0.',
          },
          formula: 'r_{ij} = \\sum_{k=1}^{n} q_{ki}\\, t_{kj} = 0 \\quad (j > i + 2)',
        },
      ],
      are: [{ factor: 'Q', natura: 'ortogonala' }, { factor: 'Q', natura: 'hessenberg' }, { factor: 'R', natura: 'banda', latimi: [0, 2] }],
      exemplu: { A: ROTATII.A, rezultat: { Q: ROTATII.Q, R: ROTATII.R } },
    },
    {
      operatie: 'pasQR',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă T este nesingulară, matricea RQ dată de un pas QR (T = QR, apoi produsul în ordine inversă) este superior Hessenberg și are valorile proprii ale lui T.',
        en: 'If T is nonsingular, the matrix RQ given by a QR step (T = QR, then the product in reverse order) is upper Hessenberg and has the eigenvalues of T.',
      },
      formula: '(RQ)_{ij} = \\sum_{k=1}^{n} r_{ik}\\, q_{kj}, \\qquad RQ = Q^T T Q',
      motiv: {
        ro: 'R este superior triunghiulară, deci r_ik este 0 pentru k < i, iar Q este superior Hessenberg, deci q_kj este 0 pentru k > j + 1. Dacă i > j + 1, nu rămâne niciun termen. Valorile proprii se păstrează, pentru că R = QᵀT, deci RQ = QᵀTQ este asemenea cu T.',
        en: 'R is upper triangular, so r_ik is 0 for k < i, and Q is upper Hessenberg, so q_kj is 0 for k > j + 1. If i > j + 1, no term is left. The eigenvalues are kept because R = QᵀT, so RQ = QᵀTQ is similar to T.',
      },
      are: [{ natura: 'hessenberg' }],
      sursa: [{ doc: 'slide', curs: 'V', titlu: 'Algoritm QR cu deplasare explicita' }],
    },
    {
      operatie: 'pasQR',
      daca: ['simetrica', 'nesingulara'],
      text: {
        ro: 'Dacă T este simetrică și nesingulară, matricea RQ dată de un pas QR este tridiagonală și simetrică.',
        en: 'If T is symmetric and nonsingular, the matrix RQ given by a QR step is tridiagonal and symmetric.',
      },
      motiv: {
        ro: 'RQ = QᵀTQ este simetrică odată cu T. Fiind și superior Hessenberg, zerourile de sub prima subdiagonală apar, în oglindă, și deasupra primei supradiagonale. La fel este la un pas cu deplasare, T − μI = QR și apoi RQ + μI, când T − μI este nesingulară: μ schimbă doar diagonala.',
        en: 'RQ = QᵀTQ is symmetric together with T. As it is also upper Hessenberg, the zeros below the first subdiagonal appear, mirrored, above the first superdiagonal too. The same holds for a step with a shift, T − μI = QR and then RQ + μI, when T − μI is nonsingular: μ changes only the diagonal.',
      },
      are: [{ natura: 'tridiagonala' }, { natura: 'simetrica' }],
      sursa: [{ doc: 'slide', curs: 'V', titlu: 'Faza iterativa' }],
    },
    {
      operatie: 'pasQR',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă T este nesingulară, dar nu este simetrică, matricea RQ dată de un pas QR nu este, în general, tridiagonală: deasupra diagonalei se poate umple.',
        en: 'If T is nonsingular but not symmetric, the matrix RQ given by a QR step is not, in general, tridiagonal: it can fill in above the diagonal.',
      },
      motiv: {
        ro: 'Din forma lui Q și a lui R ies zerouri doar sub prima subdiagonală a produsului. Cele de deasupra primei supradiagonale vin, la o matrice simetrică, din faptul că RQ este egală cu transpusa ei; fără simetrie nu le mai cere nimic.',
        en: 'The shapes of Q and R give zeros only below the first subdiagonal of the product. For a symmetric matrix, those above the first superdiagonal come from the fact that RQ equals its transpose; without symmetry nothing asks for them any more.',
      },
      nuAre: { natura: 'tridiagonala' },
      exemplu: { A: ROTATII.A, rezultat: { X: [[2.2, -5.96, 1.28], [4, 1, -3], [0, 2.4, 1.8]] } },
    },
  ],

  fapte: [
    {
      ce: 'memorie',
      text: {
        ro: 'O matrice tridiagonală de ordin n are cel mult 3n − 2 elemente nenule, deci se poate memora în trei vectori: diagonala, de lungime n, și cele două diagonale vecine, de lungime n − 1. Pentru una simetrică ajung doi vectori, cu 2n − 1 numere.',
        en: 'A tridiagonal matrix of order n has at most 3n − 2 nonzero entries, so it can be stored in three vectors: the diagonal, of length n, and the two diagonals next to it, of length n − 1. For a symmetric one two vectors are enough, with 2n − 1 numbers.',
      },
      motiv: {
        ro: 'Diagonala are n elemente, iar cele două vecine câte n − 1: în total n + 2(n − 1) = 3n − 2. La una simetrică, diagonala de deasupra este aceeași cu cea de dedesubt, deci ajung n + (n − 1) = 2n − 1.',
        en: 'The diagonal has n entries and the two next to it n − 1 each: n + 2(n − 1) = 3n − 2 in all. For a symmetric one the diagonal above is the same as the one below, so n + (n − 1) = 2n − 1 are enough.',
      },
      sursa: [
        { doc: 'slide', curs: 'II', titlu: 'Matrice in R^(m×n)' },
        { doc: 'carte', loc: 'secțiunea 1.6' },
      ],
      proba: (A) => A.flat().filter((x) => x !== 0).length <= 3 * A.length - 2,
    },
    {
      ce: 'determinant',
      text: {
        ro: 'Determinantul unei matrice tridiagonale iese dintr-o recurență: d_k, determinantul submatricei lider principale T[k], se calculează din cele două de dinaintea lui. Costă 4n − 5 flopi, pentru n ≥ 2, și nu are nicio împărțire, deci merge și când un d_k este 0.',
        en: 'The determinant of a tridiagonal matrix comes from a recurrence: d_k, the determinant of the leading principal submatrix T[k], is computed from the two before it. It takes 4n − 5 flops, for n ≥ 2, and has no division, so it also works when some d_k is 0.',
      },
      formula: 'd_0 = 1, \\quad d_1 = t_{11}, \\qquad d_k = t_{kk}\\, d_{k-1} - t_{k,k-1}\\, t_{k-1,k}\\, d_{k-2}, \\qquad \\det T = d_n',
      motiv: {
        ro: 'Determinantul lui T[k] se dezvoltă după linia k, care are nenule cel mult t_(k,k−1) și t_kk. Fără linia și coloana k rămâne T[k−1], deci t_kk înmulțește d_(k−1). Fără linia k și coloana k − 1, ultima coloană rămasă are nenul cel mult pe t_(k−1,k), iar minorul este t_(k−1,k) d_(k−2), cu semnul minus. La k = 2 sunt 3 flopi, iar la fiecare k de la 3 la n, câte 4.',
        en: 'The determinant of T[k] is expanded along row k, which has at most t_(k,k−1) and t_kk nonzero. Without row and column k what remains is T[k−1], so t_kk multiplies d_(k−1). Without row k and column k − 1, the last remaining column has at most t_(k−1,k) nonzero, and the minor is t_(k−1,k) d_(k−2), with a minus sign. For k = 2 there are 3 flops, and for each k from 3 to n, 4.',
      },
      sursa: [{ doc: 'carte', loc: 'relația 4.303', pentru: { ro: 'Recurența, la o matrice simetrică', en: 'The recurrence, for a symmetric matrix' } }],
      proba: (A) => {
        const d = [1, A[0][0]]
        for (let k = 1; k < A.length; k++) d.push(A[k][k] * d[k] - A[k][k - 1] * A[k - 1][k] * d[k - 1])
        return Math.abs(d[A.length] - determinant(A)) <= 1e-6 * Math.max(1, Math.abs(d[A.length]))
      },
    },
    {
      ce: 'valoriProprii',
      daca: ['simetrica'],
      text: {
        ro: 'O matrice tridiagonală simetrică are toate valorile proprii reale. Dacă, în plus, niciun element de lângă diagonală nu este 0, ele sunt diferite două câte două.',
        en: 'A symmetric tridiagonal matrix has all its eigenvalues real. If, moreover, no entry next to the diagonal is 0, they are pairwise different.',
      },
      motiv: {
        ro: 'Valorile proprii ale oricărei matrice simetrice sunt reale, iar una multiplă de ordin m are m vectori proprii independenți. Aici nu pot fi doi: pentru orice λ, liniile 2 : n și coloanele 1 : n − 1 ale lui T − λI formează o matrice superior triunghiulară, cu elementele de sub diagonala lui T pe diagonală, toate nenule. Rangul lui T − λI este deci cel puțin n − 1, iar vectorii proprii ai lui λ sunt toți pe o singură dreaptă.',
        en: 'The eigenvalues of any symmetric matrix are real, and one of multiplicity m has m independent eigenvectors. Here there cannot be two: for every λ, rows 2 : n and columns 1 : n − 1 of T − λI form an upper triangular matrix with the entries below the diagonal of T on its diagonal, all of them nonzero. The rank of T − λI is therefore at least n − 1, and the eigenvectors of λ all lie on a single line.',
      },
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Matrici simetrice - Teorema Spectrala', pentru: { ro: 'Valorile proprii reale', en: 'The real eigenvalues' } },
        { doc: 'carte', loc: 'Problema 4.63', pentru: { ro: 'Valorile proprii diferite', en: 'The different eigenvalues' } },
      ],
      proba: (A) => {
        const v = valoriProprii(A)
        return A.some((l, i) => i > 0 && l[i - 1] === 0) || v.every((x, i) => i === 0 || x - v[i - 1] > 1e-9)
      },
    },
    {
      ce: 'sistem',
      text: {
        ro: 'Dacă T este tridiagonală și nesingulară, iar eliminarea fără pivotare merge până la capăt, un sistem Tx = b se rezolvă în 8n − 7 flopi: 3n − 3 pentru L și U, 2n − 2 pentru Ly = b și 3n − 2 pentru Ux = y. Cu pivotare parțială sunt 12n − 15 flopi, pentru n ≥ 2, plus n − 1 comparații, iar în calcul exact ajunge ca T să fie nesingulară. La n = 1000 înseamnă 7993, respectiv 11 985 de flopi, față de aproximativ 670 de milioane pentru eliminarea unei matrice pline.',
        en: 'If T is tridiagonal and nonsingular and elimination without pivoting runs to the end, a system Tx = b is solved in 8n − 7 flops: 3n − 3 for L and U, 2n − 2 for Ly = b and 3n − 2 for Ux = y. With partial pivoting there are 12n − 15 flops, for n ≥ 2, plus n − 1 comparisons, and in exact arithmetic it is enough for T to be nonsingular. For n = 1000 this means 7993 and 11 985 flops respectively, against about 670 million for the elimination of a full matrix.',
      },
      motiv: {
        ro: 'Un pas al eliminării are o împărțire, o înmulțire și o scădere. În Ly = b fiecare necunoscută, în afară de prima, cere o înmulțire și o scădere, iar în Ux = y fiecare cere și o împărțire, ultima doar pe ea. Cu pivotare, linia pivotului are încă un element, deci un pas are 5 flopi, iar o necunoscută din Ux = y tot 5; la capăt sunt mai puține: 5n − 7, 2n − 2 și 5n − 6. Inversa nu se calculează: ar avea n² elemente, iar un sistem nu are nevoie de ele.',
        en: 'A step of the elimination has one division, one multiplication and one subtraction. In Ly = b every unknown except the first takes one multiplication and one subtraction, and in Ux = y each takes a division too, the last one only that. With pivoting the pivot row has one more entry, so a step has 5 flops, and an unknown of Ux = y has 5 as well; there are fewer at the end: 5n − 7, 2n − 2 and 5n − 6. The inverse is not computed: it would have n² entries, and a system does not need them.',
      },
    },
    {
      ce: 'altul',
      text: {
        ro: 'Orice matrice de ordin cel mult 2 este tridiagonală: forma spune ceva abia de la n = 3.',
        en: 'Every matrix of order at most 2 is tridiagonal: the shape says something only from n = 3 on.',
      },
      motiv: {
        ro: 'Pentru n ≤ 2, |i − j| este cel mult 1 la toate pozițiile, deci nu rămâne niciuna care să trebuiască să fie 0.',
        en: 'For n ≤ 2, |i − j| is at most 1 at every position, so none is left that has to be 0.',
      },
    },
  ],
}

export default tip

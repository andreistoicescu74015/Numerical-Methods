import { cuDiagonalaDominanta, type Rnd } from '../naturi/_comun'
import { are, genereaza } from '../natura'
import type { Conditie, Matrice, TipMatrice } from './_forma'
import { calculeaza, determinant, nuAre, valoriProprii } from './_operatii'

const suma = (deLa: number, panaLa: number, f: (k: number) => number): number => {
  let s = 0
  for (let k = deLa; k <= panaLa; k++) s += f(k)
  return s
}
// câte poziții (i, j) de ordin n sunt în tiparul dat
const pozitii = (n: number, f: (i: number, j: number) => boolean): number => suma(1, n, (i) => suma(1, n, (j) => (f(i, j) ? 1 : 0)))
const peTrei = (i: number, j: number): boolean => Math.abs(i - j) <= 1
// det T(a : b, a : b), cu numerotarea de la 1; blocul gol are determinantul 1
const detBloc = (T: Matrice, a: number, b: number): number => (a > b ? 1 : determinant(T.slice(a - 1, b).map((l) => l.slice(a - 1, b))))
// matricea ecuației −u'' = f: 2 pe diagonală și −1 lângă ea
const dinEcuatie = (n: number): Matrice => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 2 : peTrei(i, j) ? -1 : 0)))
// pe rând, o tridiagonală strict diagonal dominantă și una simetrică și pozitiv definită, LLᵀ cu L inferior bidiagonală
function faraPivotare(n: number, rnd: Rnd): [Matrice] {
  if (rnd() < 0.5) return [cuDiagonalaDominanta(genereaza({ tip: 'matrice', natura: 'tridiagonala', forma: [n, n] }, rnd) as Matrice, rnd)]
  const L = genereaza({ tip: 'matrice', natura: 'bidiagonalaInf', forma: [n, n] }, rnd) as Matrice
  return [calculeaza('produs', L, calculeaza('transpusa', L)!.X!)!.X!]
}

const A_ECUATIEI: Conditie = { spus: { ro: 'cu 2 pe diagonală și −1 lângă ea', en: 'with 2 on the diagonal and −1 next to it' }, tine: (A) => A.every((l, i) => l.every((x, j) => x === dinEcuatie(A.length)[i][j])) }
const NESIMETRICA: Conditie = { spus: { ro: 'nu este simetrică', en: 'not symmetric' }, tine: (A) => !are('simetrica', A) }

// Tridiagonala pe care se vede că la pivotarea parțială U capătă a doua supradiagonală, iar L nu mai este bidiagonală.
const PIVOTARE = {
  A: [[1, 1, 0], [2, 1, 1], [0, 4, 1]],
  rezultat: { P: [[0, 1, 0], [0, 0, 1], [1, 0, 0]], L: [[1, 0, 0], [0, 1, 0], [0.5, 0.125, 1]], U: [[2, 1, 1], [0, 4, 1], [0, 0, -0.625]] },
  text: {
    ro: 'La pasul 1 pivotul 2 vine din linia 2, iar la pasul 2 pivotul 4 vine din linia 3. Prima linie a lui T coboară de două ori și ajunge ultima; multiplicatorul ei din pasul 1, 0.5, coboară odată cu ea.',
    en: 'At step 1 the pivot 2 comes from row 2, and at step 2 the pivot 4 comes from row 3. The first row of T moves down two times and ends up last; its multiplier from step 1, 0.5, moves down with it.',
  },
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
  definitie: {
    ro: 'Poate avea elemente nenule doar pe diagonala principală și pe cele două vecine cu ea.',
    en: 'It can have nonzero entries only on the main diagonal and on the two next to it.',
  },
  naturi: ['tridiagonala'],
  confirmare: {
    tridiagonala: {
      ro: '{0} este tridiagonală: în afara diagonalei și a celor două de lângă ea sunt doar zerouri.',
      en: '{0} is tridiagonal: off the diagonal and the two next to it there are only zeros.',
    },
  },
  litere: { A: 'T', B: 'S' },
  notatie: {
    ro: 'T și S sunt matrice tridiagonale de ordin n, cu elementele t_ij și s_ij: t_ij = 0 și s_ij = 0 pentru |i − j| > 1, deci pot fi nenule doar diagonala principală și cele două diagonale vecine cu ea. T[k] este submatricea lider principală de ordin k, din primele k linii și k coloane ale lui T, iar I este matricea unitate.',
    en: 'T and S are tridiagonal matrices of order n, with entries t_ij and s_ij: t_ij = 0 and s_ij = 0 for |i − j| > 1, so only the main diagonal and the two diagonals next to it can be nonzero. T[k] is the leading principal submatrix of order k, made of the first k rows and k columns of T, and I is the identity matrix.',
  },
  rost: {
    ro: 'Într-un sistem cu matrice tridiagonală, ecuația i leagă necunoscuta x_i doar de vecinele ei, x_(i−1) și x_(i+1). Așa se întâmplă, de exemplu, când se caută o funcție u despre care se știu valorile la capetele unui interval și derivata a doua: −u\'\' = f, cu f dată. Intervalul se împarte în n + 1 părți egale, de lungime h, iar necunoscuta x_i aproximează valoarea lui u în al i-lea punct dintre capete. Derivata a doua se înlocuiește acolo cu (x_(i−1) − 2x_i + x_(i+1))/h². Înmulțită cu h², ecuația i devine −x_(i−1) + 2x_i − x_(i+1) = h² f_i, unde f_i este valoarea lui f în același punct: matricea are 2 pe diagonală și −1 lângă ea, iar x_0 și x_(n+1), valorile cunoscute de la capete, trec în membrul drept. Matricele tridiagonale apar și la calculul valorilor proprii: pentru orice matrice simetrică A se găsește, cu reflectori, într-un număr finit de operații, o matrice ortogonală Q cu care QᵀAQ este tridiagonală, simetrică și are aceleași valori proprii ca A. La o matrice tridiagonală, memoria și costul unui sistem cresc proporțional cu n, nu cu n² și n³, ca la una plină.',
    en: 'In a system with a tridiagonal matrix, equation i ties the unknown x_i only to its neighbours, x_(i−1) and x_(i+1). This happens, for example, when a function u is sought whose values at the ends of an interval and whose second derivative are known: −u\'\' = f, with f given. The interval is split into n + 1 equal parts of length h, and the unknown x_i approximates the value of u at the i-th point between the ends. The second derivative is replaced there by (x_(i−1) − 2x_i + x_(i+1))/h². Multiplied by h², equation i becomes −x_(i−1) + 2x_i − x_(i+1) = h² f_i, where f_i is the value of f at the same point: the matrix has 2 on the diagonal and −1 next to it, and x_0 and x_(n+1), the known values at the ends, go to the right-hand side. Tridiagonal matrices also arise when computing eigenvalues: for every symmetric matrix A one finds, with reflectors, in a finite number of operations, an orthogonal matrix Q for which QᵀAQ is tridiagonal, symmetric and has the same eigenvalues as A. For a tridiagonal matrix, the memory and the cost of a system grow in proportion to n, not to n² and n³ as for a full one.',
  },
  sursa: [{ doc: 'slide', curs: 'V', titlu: 'Reducerea la forma tridiagonala', pentru: { ro: 'Forma tridiagonală a unei matrice simetrice', en: 'The tridiagonal form of a symmetric matrix' } }],
  notiuni: ['tridiagonala_simetrica', 'reducere_tridiagonala', 'ireductibila', 'hessenberg', 'bidiagonala', 'matrice_structurata', 'rezolvitori'],

  afirmatii: [
    {
      operatie: 'transpusa',
      text: {
        ro: 'Transpusa unei matrice tridiagonale este tridiagonală.',
        en: 'The transpose of a tridiagonal matrix is tridiagonal.',
      },
      motiv: {
        ro: 'Elementul (i, j) al lui Tᵀ este t_ji, iar |j − i| = |i − j|: un zero din afara celor trei diagonale trece tot în afara lor. Diagonala de deasupra celei principale și cea de sub ea își schimbă locul.',
        en: 'Entry (i, j) of Tᵀ is t_ji, and |j − i| = |i − j|: a zero outside the three diagonals stays outside them. The diagonal above the main one and the one below it trade places.',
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
        ro: 'Produsul a două matrice tridiagonale are cel mult cinci diagonale nenule: cea principală și primele două de fiecare parte a ei.',
        en: 'The product of two tridiagonal matrices has at most five nonzero diagonals: the main one and the first two on each side of it.',
      },
      formula: '(TS)_{ij} = \\sum_{k=1}^{n} t_{ik}\\, s_{kj}, \\qquad |i - j| \\le |i - k| + |k - j| \\le 2 \\quad (t_{ik}\\, s_{kj} \\ne 0)',
      motiv: {
        ro: 'Termenul t_ik s_kj poate fi nenul doar dacă indicele k este cel mult la distanța 1 și de i, și de j. Atunci i și j sunt cel mult la distanța 2 unul de altul.',
        en: 'The term t_ik s_kj can be nonzero only when the index k is at most at distance 1 from i and from j. Then i and j are at most at distance 2 from each other.',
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
      formula: '(TS)_{i,i+2} = t_{i,i+1}\\, s_{i+1,i+2}, \\quad (TS)_{i+2,i} = t_{i+2,i+1}\\, s_{i+1,i} \\quad (i = 1 : n - 2)',
      motiv: {
        ro: 'La distanța 2 de diagonală, din toată suma rămâne un singur termen. Nu are cu cine să se anuleze, deci este nenul de câte ori amândoi factorii lui sunt nenuli.',
        en: 'At distance 2 from the diagonal, a single term of the whole sum is left. There is nothing to cancel it, so it is nonzero whenever both its factors are nonzero.',
      },
      nuAre: { natura: 'tridiagonala' },
      exemplu: { A: [[1, 1, 0], [1, 1, 1], [0, 1, 1]], B: [[1, 1, 0], [1, 1, 1], [0, 1, 1]], rezultat: { X: [[2, 2, 1], [2, 3, 2], [1, 2, 2]] } },
    },
    {
      operatie: 'produs',
      cu: { natura: 'diagonala', litera: 'D' },
      text: {
        ro: 'Produsul dintre o matrice tridiagonală T și o matrice diagonală D, în oricare ordine, este tridiagonal.',
        en: 'The product of a tridiagonal matrix T and a diagonal matrix D, in either order, is tridiagonal.',
      },
      formula: '(DT)_{ij} = d_i\\, t_{ij}, \\qquad (TD)_{ij} = t_{ij}\\, d_j',
      motiv: {
        ro: 'D are pe diagonală numerele d_1, ..., d_n. Fiecare element al lui T este înmulțit cu unul dintre ele, deci zerourile rămân pe loc.',
        en: 'D has the numbers d_1, ..., d_n on its diagonal. Every entry of T is multiplied by one of them, so the zeros stay in place.',
      },
      are: [{ natura: 'tridiagonala' }],
      sursa: [
        { doc: 'slide', curs: 'II', titlu: 'Matrice in R^(m×n)' },
        { doc: 'carte', loc: 'Propoziția 1.2' },
      ],
    },
    {
      operatie: 'inversa',
      daca: ['nesingulara', { spus: { ro: 'toate elementele t_(k,k+1) sunt nenule', en: 'all the entries t_(k,k+1) are nonzero' }, tine: (A) => A.every((l, i) => i === A.length - 1 || l[i + 1] !== 0) }],
      text: {
        ro: 'Dacă T este tridiagonală și nesingulară, iar toate elementele t_(k,k+1) sunt nenule, elementele inversei cu i ≤ j au forma p_i q_j: triunghiul de sus al inversei este cel al unei matrice de rang 1.',
        en: 'If T is tridiagonal and nonsingular, and all the entries t_(k,k+1) are nonzero, the entries of the inverse with i ≤ j have the form p_i q_j: the upper triangle of the inverse is that of a matrix of rank 1.',
      },
      formula: '(T^{-1})_{ij} = p_i\\, q_j = (-1)^{i+j}\\, \\frac{\\det T^{[i-1]}\\; t_{i,i+1} \\cdots t_{j-1,j}\\; \\varphi_{j+1}}{\\det T} \\quad (i \\le j)',
      semne: ({ n, A }) => {
        // c_k = t_12 ··· t_(k−1,k)
        const c = A.map((_, k) => A.slice(0, k).reduce((p, l, i) => p * l[i + 1], 1))
        const semn = (k: number) => (k % 2 ? -1 : 1)
        return {
          '\\varphi': (k) => detBloc(A, k, n),
          p: A.map((_, i) => [(semn(i) * detBloc(A, 1, i)) / c[i]]),
          q: A.map((_, j) => [(semn(j) * c[j] * detBloc(A, j + 2, n)) / detBloc(A, 1, n)]),
        }
      },
      motiv: {
        ro: 'Elementul (i, j) al inversei se calculează din determinantul lui T fără linia j și fără coloana i. Ce rămâne are trei blocuri pe diagonală și zerouri deasupra lor: T[i−1], apoi o matrice inferior triunghiulară cu t_(i,i+1), ..., t_(j−1,j) pe diagonală, apoi blocul liniilor și coloanelor j + 1 : n, cu determinantul φ_(j+1). Un bloc gol, T[0] sau cel de după linia n, are determinantul 1, iar pentru i = j produsul din mijloc lipsește. Acest produs este câtul c_j/c_i, unde c_k este produsul primelor k − 1 elemente de deasupra diagonalei, deci factorii se despart: în p_i cei care țin de i, în q_j cei care țin de j. Sub diagonală este la fel, cu elementele de sub ea.',
        en: 'Entry (i, j) of the inverse is computed from the determinant of T without row j and without column i. What remains has three blocks on the diagonal and zeros above them: T[i−1], then a lower triangular matrix with t_(i,i+1), ..., t_(j−1,j) on the diagonal, then the block of rows and columns j + 1 : n, with the determinant φ_(j+1). An empty block, T[0] or the one after row n, has determinant 1, and for i = j there is no product in the middle. This product is the quotient c_j/c_i, where c_k is the product of the first k − 1 entries above the diagonal, so the factors separate: into p_i those that depend on i, into q_j those that depend on j. Below the diagonal it is the same, with the entries below it.',
      },
      seFace: true,
    },
    {
      operatie: 'inversa',
      daca: [A_ECUATIEI],
      valori: (n) => [dinEcuatie(n)],
      text: {
        ro: 'Inversa matricei tridiagonale T cu 2 pe diagonală și −1 lângă ea are toate elementele nenule, la orice ordin n.',
        en: 'The inverse of the tridiagonal matrix T with 2 on the diagonal and −1 next to it has all its entries nonzero, for every order n.',
      },
      formula: '(T^{-1})_{ij} = \\frac{\\min(i, j)\\, (n + 1 - \\max(i, j))}{n + 1}',
      motiv: {
        ro: 'Toate elementele date de formulă sunt pozitive. Formula se verifică prin înmulțire: pe coloana j elementele x_i cresc uniform până la linia j și scad uniform după ea, deci −x_(i−1) + 2x_i − x_(i+1) este 0 pentru i ≠ j, iar pentru i = j este suma celor două pante, (n + 1 − j)/(n + 1) + j/(n + 1) = 1. Formula dă 0 și pentru i = 0, și pentru i = n + 1, deci prima și ultima linie nu fac excepție.',
        en: 'All the entries given by the formula are positive. The formula is checked by multiplication: in column j the entries x_i grow uniformly up to row j and decrease uniformly after it, so −x_(i−1) + 2x_i − x_(i+1) is 0 for i ≠ j, and for i = j it is the sum of the two slopes, (n + 1 − j)/(n + 1) + j/(n + 1) = 1. The formula gives 0 for i = 0 and for i = n + 1 too, so the first and the last row are no exception.',
      },
      seFace: true,
      proba: ({ da: { X } }) => X!.flat().every((x) => x !== 0),
      exemplu: { A: [[2, -1, 0], [-1, 2, -1], [0, -1, 2]], rezultat: { X: [[0.75, 0.5, 0.25], [0.5, 1, 0.5], [0.25, 0.5, 0.75]] } },
    },
    {
      operatie: 'inversa',
      daca: ['nesingulara'],
      text: {
        ro: 'Inversa unei matrice tridiagonale nesingulare nu este, în general, tridiagonală.',
        en: 'The inverse of a nonsingular tridiagonal matrix is not, in general, tridiagonal.',
      },
      motiv: {
        ro: 'Coloana j a inversei este soluția sistemului Tx = e_j, unde e_j are 1 pe linia j și 0 în rest. Fiecare ecuație leagă o necunoscută de vecinele ei, deci acel 1 schimbă, din aproape în aproape, și necunoscutele depărtate de linia j.',
        en: 'Column j of the inverse is the solution of the system Tx = e_j, where e_j has 1 in row j and 0 elsewhere. Every equation ties an unknown to its neighbours, so that 1 changes, from neighbour to neighbour, the unknowns far from row j too.',
      },
      nuAre: { natura: 'tridiagonala' },
      exemplu: { A: [[1, 1, 0], [1, 2, 1], [0, 1, 2]], rezultat: { X: [[3, -2, 1], [-2, 2, -1], [1, -1, 1]] } },
    },
    {
      operatie: 'G',
      daca: ['lider'],
      text: {
        ro: 'Dacă T este tridiagonală și submatricele ei lider principale T[1], ..., T[n−1] sunt nesingulare, eliminarea fără pivotare dă T = LU, cu L inferior bidiagonală, cu 1 pe diagonală, și U superior bidiagonală.',
        en: 'If T is tridiagonal and its leading principal submatrices T[1], ..., T[n−1] are nonsingular, elimination without pivoting gives T = LU, with L lower bidiagonal, with 1 on the diagonal, and U upper bidiagonal.',
      },
      formula: 'u_{11} = t_{11}, \\qquad l_{k+1,k} = \\frac{t_{k+1,k}}{u_{kk}}, \\quad u_{k,k+1} = t_{k,k+1}, \\quad u_{k+1,k+1} = t_{k+1,k+1} - l_{k+1,k}\\, t_{k,k+1} \\quad (k = 1 : n - 1)',
      motiv: {
        ro: 'Determinantul lui T[k] este produsul primilor k pivoți, deci pivoții la care se împarte sunt nenuli. La pasul k, sub pivot poate fi nenul un singur element, iar la dreapta pivotului tot unul singur. Se calculează deci un multiplicator și se schimbă un singur element, (k + 1, k + 1), care este pe diagonală. Blocul liniilor și coloanelor k + 1 : n rămâne tridiagonal, așa că la pasul următor se întâmplă același lucru.',
        en: 'The determinant of T[k] is the product of the first k pivots, so the pivots by which one divides are nonzero. At step k a single entry below the pivot can be nonzero, and a single one to its right. So one multiplier is computed and one entry changes, (k + 1, k + 1), which is on the diagonal. The block of rows and columns k + 1 : n stays tridiagonal, so the same happens at the next step.',
      },
      notiune: 'banda',
      are: [{ factor: 'L', natura: 'bidiagonalaInf' }, { factor: 'L', natura: 'triunghiularaUnitate' }, { factor: 'U', natura: 'bidiagonalaSup' }],
      exemplu: { A: [[2, 1, 0], [4, 3, 1], [0, 3, 4]], rezultat: { L: [[1, 0, 0], [2, 1, 0], [0, 3, 1]], U: [[2, 1, 0], [0, 1, 1], [0, 0, 1]] } },
      sursa: [{ doc: 'carte', loc: 'Teorema 2.9' }],
    },
    {
      operatie: 'G',
      daca: [{ spus: { ro: 'strict diagonal dominantă pe linii sau simetrică și pozitiv definită', en: 'strictly row diagonally dominant or symmetric and positive definite' }, tine: (A) => are('dominanta', A) || are('spd', A) }],
      valori: faraPivotare,
      text: {
        ro: 'Pe o matrice tridiagonală care este strict diagonal dominantă pe linii sau simetrică și pozitiv definită, eliminarea fără pivotare merge până la capăt, cu toți pivoții nenuli.',
        en: 'On a tridiagonal matrix that is strictly row diagonally dominant or symmetric and positive definite, elimination without pivoting runs to the end, with all the pivots nonzero.',
      },
      formula: '\\det T^{[k]} = u_{11}\\, u_{22} \\cdots u_{kk}',
      motiv: {
        ro: 'Strict diagonal dominantă pe linii înseamnă că pe fiecare linie modulul elementului diagonal este mai mare decât suma modulelor celorlalte. Submatricele T[k] au aceeași însușire ca T: la dominanță sumele doar pierd termeni, iar la pozitiv definire x se completează cu zerouri până la lungimea n. O matrice cu una dintre cele două însușiri este nesingulară. Pozitiv definită: din T[k]x = 0 rezultă xᵀT[k]x = 0, deci x = 0. Dominantă: dacă T[k]x = 0 și x_i este componenta cea mai mare în modul, |t_ii| |x_i| este cel mult suma celorlalte |t_ij| |x_j|, iar pentru x_i nenul aceasta ar fi mai mică decât |t_ii| |x_i|; deci x_i = 0 și x = 0. Determinanții lui T[1], ..., T[n], produsele primilor pivoți, sunt așadar nenuli.',
        en: 'Strictly row diagonally dominant means that in every row the absolute value of the diagonal entry is larger than the sum of the absolute values of the others. The submatrices T[k] have the same property as T: for dominance the sums only lose terms, and for positive definiteness x is completed with zeros up to length n. A matrix with one of the two properties is nonsingular. Positive definite: from T[k]x = 0 it follows that xᵀT[k]x = 0, hence x = 0. Dominant: if T[k]x = 0 and x_i is the component largest in absolute value, |t_ii| |x_i| is at most the sum of the other |t_ij| |x_j|, and for x_i nonzero this would be smaller than |t_ii| |x_i|; hence x_i = 0 and x = 0. The determinants of T[1], ..., T[n], the products of the first pivots, are therefore nonzero.',
      },
      notiune: 'lider',
      seFace: true,
      proba: ({ da: { U } }) => U!.every((l, i) => l[i] !== 0),
      exemplu: { A: [[2, -1, 0], [-1, 2, -1], [0, -1, 2]], rezultat: { U: [[2, -1, 0], [0, 1.5, -1], [0, 0, 4 / 3]] } },
    },
    {
      operatie: 'G',
      daca: ['nesingulara', { spus: { ro: 'T[k], cu k < n, este singulară', en: 'T[k], with k < n, is singular' }, tine: (A) => nuAre('lider', A) }],
      text: {
        ro: 'Eliminarea fără pivotare se oprește și pe o matrice tridiagonală nesingulară, când o submatrice T[k], cu k < n, este singulară.',
        en: 'Elimination without pivoting stops on a nonsingular tridiagonal matrix too, when some submatrix T[k], with k < n, is singular.',
      },
      motiv: {
        ro: 'Determinantul lui T[k] este produsul primilor k pivoți. La primul k pentru care T[k] este singulară, pivotul u_kk iese 0, iar la el nu se poate împărți.',
        en: 'The determinant of T[k] is the product of the first k pivots. At the first k for which T[k] is singular, the pivot u_kk comes out 0, and dividing by it is not possible.',
      },
      notiune: 'lider',
      nuMerge: true,
      exemplu: { A: [[0, 1, 0], [1, 0, 1], [0, 1, 1]], text: { ro: 'T[1] = 0: primul pivot este 0, deși T este nesingulară.', en: 'T[1] = 0: the first pivot is 0, although T is nonsingular.' } },
    },
    {
      operatie: 'GPP',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă T este tridiagonală și nesingulară, factorul U din PT = LU, cu pivotare parțială, are cel mult două diagonale nenule deasupra celei principale, cele mai apropiate de ea.',
        en: 'If T is tridiagonal and nonsingular, the factor U of PT = LU, with partial pivoting, has at most two nonzero diagonals above the main one, the nearest to it.',
      },
      formula: 'u_{kj} = 0 \\quad (j > k + 2)',
      motiv: {
        ro: 'La pasul k, în coloana k, de la diagonală în jos, doar liniile k și k + 1 pot avea elemente nenule, deci pivotul vine din una dintre ele. Linia k + 1 ajunge până la coloana k + 2: dacă urcă pe locul k, linia k a lui U are două elemente la dreapta pivotului. Scăderea schimbă apoi doar linia k + 1, în coloanele k + 1 și k + 2, deci blocul care rămâne este tot tridiagonal, iar raționamentul se repetă.',
        en: 'At step k, in column k, on or below the diagonal, only rows k and k + 1 can have nonzero entries, so the pivot comes from one of them. Row k + 1 reaches column k + 2: if it moves up to place k, row k of U has two entries to the right of the pivot. The subtraction then changes only row k + 1, in columns k + 1 and k + 2, so the block that remains is again tridiagonal and the argument repeats.',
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
        ro: 'Dacă T este tridiagonală și nesingulară, cu pivotare parțială niciun element al factorului U nu trece, în modul, de 2M, unde M este cel mai mare modul al unui element al lui T.',
        en: 'If T is tridiagonal and nonsingular, with partial pivoting no entry of the factor U exceeds 2M in absolute value, where M is the largest absolute value of an entry of T.',
      },
      formula: '|u_{kj}| \\le 2M',
      semne: ({ A }) => ({ M: Math.max(...A.flat().map(Math.abs)) }),
      motiv: {
        ro: 'Prima linie a blocului care rămâne la pasul k are cel mult două elemente nenule, α și β, cu |α| ≤ 2M și |β| ≤ M; la pasul 1 sunt chiar elemente ale lui T. Multiplicatorul are modulul cel mult 1. Dacă pivotul este α, noua pereche are pe primul loc elementul (k + 1, k + 1) al lui T minus un număr de modul cel mult M, iar pe al doilea un element al lui T. Dacă pivotul vine din linia k + 1, linia k a lui U are elemente ale lui T, iar noua pereche are pe primul loc β minus un număr de modul cel mult M, iar pe al doilea un număr de modul cel mult M. În amândouă cazurile marginile rămân 2M și M. La o matrice oarecare marginea este mult mai mare, 2ⁿ⁻¹M.',
        en: 'The first row of the block that remains at step k has at most two nonzero entries, α and β, with |α| ≤ 2M and |β| ≤ M; at step 1 they are entries of T themselves. The multiplier has absolute value at most 1. If the pivot is α, the new pair has in the first place the entry (k + 1, k + 1) of T minus a number of absolute value at most M, and in the second an entry of T. If the pivot comes from row k + 1, row k of U has entries of T, and the new pair has in the first place β minus a number of absolute value at most M, and in the second a number of absolute value at most M. In both cases the bounds stay 2M and M. For a general matrix the bound is much larger, 2ⁿ⁻¹M.',
      },
      notiune: 'stabilitate',
      seFace: true,
      exemplu: { A: [[1, 1], [1, -1]], rezultat: { U: [[1, 1], [0, -2]] }, text: { ro: 'Aici M = 1, iar marginea 2M este atinsă.', en: 'Here M = 1, and the bound 2M is reached.' } },
    },
    {
      operatie: 'GPP',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă T este tridiagonală și nesingulară, factorul L din PT = LU, cu pivotare parțială, are sub diagonală cel mult un element nenul pe fiecare coloană.',
        en: 'If T is tridiagonal and nonsingular, the factor L of PT = LU, with partial pivoting, has at most one nonzero entry below the diagonal in each column.',
      },
      motiv: {
        ro: 'La pasul k doar linia k + 1 are ceva de anulat, deci se calculează un singur multiplicator. Interschimbările următoare îl pot muta pe altă linie, dar rămâne singurul din coloana lui.',
        en: 'At step k only row k + 1 has something to annihilate, so a single multiplier is computed. The later swaps can move it to another row, but it stays the only one of its column.',
      },
      seFace: true,
      proba: ({ da: { L } }) => L!.every((_, j) => L!.filter((l, i) => i > j && l[j] !== 0).length <= 1),
      sursa: [{ doc: 'carte', loc: 'secțiunea 2.9' }],
    },
    {
      operatie: 'GPP',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă T este tridiagonală și nesingulară, factorul U din PT = LU, cu pivotare parțială, nu este, în general, tridiagonal: a doua diagonală de deasupra celei principale se poate umple.',
        en: 'If T is tridiagonal and nonsingular, the factor U of PT = LU, with partial pivoting, is not, in general, tridiagonal: the second diagonal above the main one can fill in.',
      },
      formula: 'u_{k,k+2}\\, (u_{k,k+2} - t_{k+1,k+2}) = 0 \\quad (k = 1 : n - 2)',
      motiv: {
        ro: 'La pasul k, linia k a blocului rămas se oprește la coloana k + 1: la pasul 1 este prima linie a lui T, iar la ceilalți iese din două linii care nu trec de ea. Linia k + 1 este încă cea a lui T și ajunge la coloana k + 2. Dacă pivotul rămâne în linia k, u_(k,k+2) este 0; dacă vine din linia k + 1, aceasta devine linia k a lui U, deci u_(k,k+2) este t_(k+1,k+2). Așadar, a doua diagonală se umple chiar la pașii care interschimbă linii, acolo unde t_(k+1,k+2) este nenul.',
        en: 'At step k, row k of the block that remains stops at column k + 1: at step 1 it is the first row of T, and at the others it comes from two rows that do not go past it. Row k + 1 is still that of T and reaches column k + 2. If the pivot stays in row k, u_(k,k+2) is 0; if it comes from row k + 1, this row becomes row k of U, so u_(k,k+2) is t_(k+1,k+2). So the second diagonal fills in exactly at the steps that swap rows, where t_(k+1,k+2) is nonzero.',
      },
      nuAre: { factor: 'U', natura: 'tridiagonala' },
      exemplu: PIVOTARE,
      sursa: [
        { doc: 'carte', loc: 'secțiunea 2.9' },
        { doc: 'carte', loc: 'Problema 3.23' },
      ],
    },
    {
      operatie: 'GPP',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă T este tridiagonală și nesingulară, factorul L din PT = LU, cu pivotare parțială, nu mai este, în general, inferior bidiagonal.',
        en: 'If T is tridiagonal and nonsingular, the factor L of PT = LU, with partial pivoting, is in general no longer lower bidiagonal.',
      },
      motiv: {
        ro: 'Multiplicatorul pasului k este în linia k + 1. Când pasul următor interschimbă liniile k + 1 și k + 2, el coboară odată cu linia lui, iar coborârea se poate repeta la fiecare pas, până la linia n. În tabloul algoritmului GPP multiplicatorii rămân pe prima subdiagonală, unde au fost calculați; L îi are mutați.',
        en: 'The multiplier of step k is in row k + 1. When the next step swaps rows k + 1 and k + 2, it moves down together with its row, and this can happen again at every step, down to row n. In the array of algorithm GPP the multipliers stay on the first subdiagonal, where they were computed; L has them moved.',
      },
      nuAre: { factor: 'L', natura: 'bidiagonalaInf' },
      exemplu: PIVOTARE,
      sursa: [{ doc: 'carte', loc: 'secțiunea 2.9' }],
    },
    {
      operatie: 'ldlt',
      daca: ['simetrica', 'lider'],
      text: {
        ro: 'Dacă T este tridiagonală și simetrică, iar submatricele ei lider principale T[1], ..., T[n−1] sunt nesingulare, atunci T = LDLᵀ, cu L inferior bidiagonală, cu 1 pe diagonală, și D diagonală.',
        en: 'If T is tridiagonal and symmetric, and its leading principal submatrices T[1], ..., T[n−1] are nonsingular, then T = LDLᵀ, with L lower bidiagonal, with 1 on the diagonal, and D diagonal.',
      },
      formula: 'd_1 = t_{11}, \\qquad l_{k+1,k} = \\frac{t_{k+1,k}}{d_k}, \\quad d_{k+1} = t_{k+1,k+1} - l_{k+1,k}^2\\, d_k \\quad (k = 1 : n - 1)',
      motiv: {
        ro: 'Eliminarea fără pivotare dă T = LU cu factorii bidiagonali. Diagonala lui D este cea a lui U, iar deasupra ei u_(k,k+1) = t_(k,k+1) = t_(k+1,k) = l_(k+1,k) d_k, pentru că T este simetrică. Acestea sunt chiar elementele lui DLᵀ, deci U = DLᵀ.',
        en: 'Elimination without pivoting gives T = LU with bidiagonal factors. The diagonal of D is that of U, and above it u_(k,k+1) = t_(k,k+1) = t_(k+1,k) = l_(k+1,k) d_k, because T is symmetric. These are exactly the entries of DLᵀ, so U = DLᵀ.',
      },
      notiune: 'ldlt',
      are: [{ factor: 'L', natura: 'bidiagonalaInf' }, { factor: 'L', natura: 'triunghiularaUnitate' }, { factor: 'D', natura: 'diagonala' }],
      exemplu: { A: [[4, 2, 0], [2, 10, -6], [0, -6, 5]], rezultat: { L: [[1, 0, 0], [0.5, 1, 0], [0, -2 / 3, 1]], D: [[4, 0, 0], [0, 9, 0], [0, 0, 1]] } },
      sursa: [{ doc: 'slide', curs: 'III', titlu: 'Sisteme simetrice', pentru: { ro: 'Factorizarea, la o matrice oarecare', en: 'The factorization, for a general matrix' } }],
    },
    {
      operatie: 'cholesky',
      daca: ['spd'],
      text: {
        ro: 'Dacă T este tridiagonală, simetrică și pozitiv definită, factorul Cholesky L din T = LLᵀ este inferior bidiagonal.',
        en: 'If T is tridiagonal, symmetric and positive definite, the Cholesky factor L of T = LLᵀ is lower bidiagonal.',
      },
      formula: 'l_{11} = \\sqrt{t_{11}}, \\qquad l_{k+1,k} = \\frac{t_{k+1,k}}{l_{kk}}, \\quad l_{k+1,k+1} = \\sqrt{t_{k+1,k+1} - l_{k+1,k}^2} \\quad (k = 1 : n - 1)',
      motiv: {
        ro: 'Coloanele lui L se calculează pe rând: l_ik este (t_ik − l_i1 l_k1 − ... − l_(i,k−1) l_(k,k−1))/l_kk. Pentru i > k + 1, t_ik este 0, iar elementele din stânga lui l_ik, pe aceeași linie, sunt și mai departe de diagonală, deci au ieșit deja 0. Așadar și l_ik este 0, coloană după coloană.',
        en: 'The columns of L are computed one after the other: l_ik is (t_ik − l_i1 l_k1 − ... − l_(i,k−1) l_(k,k−1))/l_kk. For i > k + 1, t_ik is 0, and the entries to the left of l_ik, in the same row, are even further from the diagonal, so they have already come out 0. Hence l_ik is 0 too, column after column.',
      },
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
        ro: 'Dacă T este tridiagonală și nesingulară, în T = QR factorul ortogonal Q este superior Hessenberg, iar R are cel mult două diagonale nenule deasupra celei principale, cele mai apropiate de ea.',
        en: 'If T is tridiagonal and nonsingular, in T = QR the orthogonal factor Q is upper Hessenberg, and R has at most two nonzero diagonals above the main one, the nearest to it.',
      },
      motiv: {
        ro: 'La pasul k este de anulat cel mult un element, (k + 1, k), deci ajung n − 1 rotații, fiecare pe două linii vecine. Rotația liniilor k și k + 1 prelungește linia k până la coloana k + 2, pentru că acolo ajunge linia k + 1: de aici R. Q este produsul rotațiilor, iar fiecare amestecă doar două coloane vecine, deci adaugă sub diagonală un singur element. Demonstrația nu depinde de felul în care se calculează Q și R.',
        en: 'At step k at most one entry has to be annihilated, (k + 1, k), so n − 1 rotations are enough, each on two neighbouring rows. The rotation of rows k and k + 1 extends row k up to column k + 2, because row k + 1 reaches that far: hence R. Q is the product of the rotations, and each mixes only two neighbouring columns, so it adds a single entry below the diagonal. The proof does not depend on how Q and R are computed.',
      },
      semne: ({ da: { R } }) => ({ W: calculeaza('inversa', R!)!.X! }),
      demonstratie: [
        {
          text: {
            ro: 'De demonstrat: dacă T este tridiagonală și nesingulară, iar T = QR cu Q ortogonală și R superior triunghiulară, atunci q_ij = 0 pentru i > j + 1 și r_ij = 0 pentru j > i + 2.',
            en: 'To prove: if T is tridiagonal and nonsingular, and T = QR with Q orthogonal and R upper triangular, then q_ij = 0 for i > j + 1 and r_ij = 0 for j > i + 2.',
          },
        },
        {
          text: {
            ro: 'R este nesingulară odată cu T, iar inversa ei, W = R⁻¹, este tot superior triunghiulară. Din T = QR rezultă Q = TW. În suma lui q_ij, t_ik este 0 pentru k < i − 1, iar w_kj este 0 pentru k > j. Dacă i > j + 1, orice k este mai mic decât i − 1 sau mai mare decât j, deci toți termenii sunt 0.',
            en: 'R is nonsingular together with T, and its inverse, W = R⁻¹, is again upper triangular. From T = QR it follows that Q = TW. In the sum of q_ij, t_ik is 0 for k < i − 1, and w_kj is 0 for k > j. If i > j + 1, every k is less than i − 1 or greater than j, so all the terms are 0.',
          },
          formula: 'q_{ij} = \\sum_{k=1}^{n} t_{ik}\\, w_{kj}, \\qquad q_{ij} = 0 \\quad (i > j + 1)',
        },
        {
          text: {
            ro: 'Din QᵀQ = I rezultă R = QᵀT. În suma lui r_ij, q_ki este 0 pentru k > i + 1, după pasul dinainte, iar t_kj este 0 pentru k < j − 1. Dacă j > i + 2, orice k este mai mare decât i + 1 sau mai mic decât j − 1, deci toți termenii sunt 0.',
            en: 'From QᵀQ = I it follows that R = QᵀT. In the sum of r_ij, q_ki is 0 for k > i + 1, by the previous step, and t_kj is 0 for k < j − 1. If j > i + 2, every k is greater than i + 1 or less than j − 1, so all the terms are 0.',
          },
          formula: 'r_{ij} = \\sum_{k=1}^{n} q_{ki}\\, t_{kj}, \\qquad r_{ij} = 0 \\quad (j > i + 2)',
        },
      ],
      are: [{ factor: 'Q', natura: 'ortogonala' }, { factor: 'Q', natura: 'hessenberg' }, { factor: 'R', natura: 'banda', latimi: [0, 2] }],
      exemplu: { A: ROTATII.A, rezultat: { Q: ROTATII.Q, R: ROTATII.R } },
    },
    {
      operatie: 'qr',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă T este tridiagonală și nesingulară, factorul R din T = QR nu este, în general, tridiagonal: a doua diagonală de deasupra celei principale se poate umple.',
        en: 'If T is tridiagonal and nonsingular, the factor R of T = QR is not, in general, tridiagonal: the second diagonal above the main one can fill in.',
      },
      formula: 'r_{kk}\\, r_{k,k+2} = t_{k+1,k}\\, t_{k+1,k+2} \\quad (k = 1 : n - 2)',
      motiv: {
        ro: 'Din T = QR și QᵀQ = I rezultă TᵀT = RᵀR. În suma elementului (k, k + 2) al lui TᵀT, coloanele k și k + 2 ale lui T se întâlnesc doar pe linia k + 1, deci rămâne t_(k+1,k) t_(k+1,k+2). Al lui RᵀR este r_kk r_(k,k+2): coloana k a lui R se termină la linia k, iar coloana k + 2 începe tot de acolo, pentru că R are cel mult două diagonale nenule deasupra celei principale. R este nesingulară odată cu T, deci r_kk este nenul, iar r_(k,k+2) este 0 numai când unul dintre cele două elemente ale lui T este 0.',
        en: 'From T = QR and QᵀQ = I it follows that TᵀT = RᵀR. In the sum of entry (k, k + 2) of TᵀT, columns k and k + 2 of T meet only in row k + 1, so t_(k+1,k) t_(k+1,k+2) is left. That of RᵀR is r_kk r_(k,k+2): column k of R ends at row k, and column k + 2 starts from there too, because R has at most two nonzero diagonals above the main one. R is nonsingular together with T, so r_kk is nonzero, and r_(k,k+2) is 0 only when one of the two entries of T is 0.',
      },
      nuAre: { factor: 'R', natura: 'tridiagonala' },
      exemplu: { A: ROTATII.A, rezultat: { R: ROTATII.R } },
      sursa: [{ doc: 'carte', loc: 'Problema 3.23' }],
    },
    {
      operatie: 'pasQR',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă T este tridiagonală și nesingulară, matricea RQ dată de un pas QR (T = QR, apoi RQ) este superior Hessenberg.',
        en: 'If T is tridiagonal and nonsingular, the matrix RQ given by a QR step (T = QR, then RQ) is upper Hessenberg.',
      },
      formula: '(RQ)_{ij} = \\sum_{k=1}^{n} r_{ik}\\, q_{kj}',
      motiv: {
        ro: 'R este superior triunghiulară, deci r_ik este 0 pentru k < i, iar Q este superior Hessenberg, deci q_kj este 0 pentru k > j + 1. Dacă i > j + 1, nu rămâne niciun termen.',
        en: 'R is upper triangular, so r_ik is 0 for k < i, and Q is upper Hessenberg, so q_kj is 0 for k > j + 1. If i > j + 1, no term is left.',
      },
      are: [{ natura: 'hessenberg' }],
      sursa: [{ doc: 'slide', curs: 'V', titlu: 'Algoritm QR cu deplasare explicita' }],
    },
    {
      operatie: 'pasQR',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă T este tridiagonală și nesingulară, matricea RQ dată de un pas QR are aceleași valori proprii ca T.',
        en: 'If T is tridiagonal and nonsingular, the matrix RQ given by a QR step has the same eigenvalues as T.',
      },
      formula: 'RQ = Q^T T Q',
      motiv: {
        ro: 'Din T = QR rezultă R = QᵀT, deci RQ − λI = Qᵀ(T − λI)Q pentru orice λ. Cum det Qᵀ · det Q = 1, cele două matrice au același polinom caracteristic, deci aceleași valori proprii, cu aceleași multiplicități.',
        en: 'From T = QR it follows that R = QᵀT, so RQ − λI = Qᵀ(T − λI)Q for every λ. As det Qᵀ · det Q = 1, the two matrices have the same characteristic polynomial, hence the same eigenvalues, with the same multiplicities.',
      },
      notiune: 'asemanare',
      seFace: true,
      // același polinom caracteristic, în câteva puncte
      proba: ({ n, A, da: { X } }) => {
        const p = (M: Matrice, x: number) => determinant(M.map((l, i) => l.map((e, j) => e - (i === j ? x : 0))))
        return Array.from({ length: n + 1 }, (_, k) => k - 2).every((x) => Math.abs(p(A, x) - p(X!, x)) <= 1e-6 * Math.max(1, Math.abs(p(A, x))))
      },
      sursa: [{ doc: 'slide', curs: 'V', titlu: 'Algoritm QR cu deplasare explicita' }],
    },
    {
      operatie: 'pasQR',
      daca: ['simetrica', 'nesingulara'],
      text: {
        ro: 'Dacă T este tridiagonală, simetrică și nesingulară, matricea RQ dată de un pas QR este tridiagonală și simetrică.',
        en: 'If T is tridiagonal, symmetric and nonsingular, the matrix RQ given by a QR step is tridiagonal and symmetric.',
      },
      motiv: {
        ro: 'RQ = QᵀTQ este simetrică odată cu T. Fiind și superior Hessenberg, zerourile de sub prima subdiagonală apar, în oglindă, și deasupra primei supradiagonale. La fel este la un pas cu deplasare, T − μI = QR și apoi RQ + μI, pentru că μ schimbă doar diagonala; dacă Q se calculează cu n − 1 rotații, chiar și când T − μI este singulară.',
        en: 'RQ = QᵀTQ is symmetric together with T. As it is also upper Hessenberg, the zeros below the first subdiagonal appear, mirrored, above the first superdiagonal too. The same holds for a step with a shift, T − μI = QR and then RQ + μI, because μ changes only the diagonal; if Q is computed with n − 1 rotations, even when T − μI is singular.',
      },
      are: [{ natura: 'tridiagonala' }, { natura: 'simetrica' }],
      sursa: [{ doc: 'slide', curs: 'V', titlu: 'Faza iterativa' }],
    },
    {
      operatie: 'pasQR',
      daca: ['nesingulara', NESIMETRICA],
      text: {
        ro: 'Dacă T este tridiagonală și nesingulară, dar nu este simetrică, matricea RQ dată de un pas QR nu este, în general, tridiagonală: se poate umple deasupra primei supradiagonale.',
        en: 'If T is tridiagonal and nonsingular but not symmetric, the matrix RQ given by a QR step is not, in general, tridiagonal: it can fill in above the first superdiagonal.',
      },
      motiv: {
        ro: 'Din forma lui Q și a lui R ies zerouri doar sub prima subdiagonală a produsului RQ. Cele de deasupra primei supradiagonale vin, la o matrice simetrică, din faptul că RQ este egală cu transpusa ei; fără simetrie nu le mai cere nimic.',
        en: 'The shapes of Q and R give zeros only below the first subdiagonal of the product RQ. For a symmetric matrix, those above the first superdiagonal come from the fact that RQ equals its transpose; without symmetry nothing asks for them any more.',
      },
      nuAre: { natura: 'tridiagonala' },
      exemplu: { A: ROTATII.A, rezultat: { X: [[2.2, -5.96, 1.28], [4, 1, -3], [0, 2.4, 1.8]] } },
    },
  ],
  faraAfirmatie: {},

  fapte: [
    {
      ce: 'memorie',
      text: {
        ro: 'O matrice tridiagonală de ordin n are cel mult 3n − 2 elemente nenule, deci se poate memora în trei vectori: diagonala, de lungime n, și cele două diagonale vecine, de lungime n − 1. Pentru una simetrică ajung doi vectori, cu 2n − 1 numere.',
        en: 'A tridiagonal matrix of order n has at most 3n − 2 nonzero entries, so it can be stored in three vectors: the diagonal, of length n, and the two diagonals next to it, of length n − 1. For a symmetric one two vectors are enough, with 2n − 1 numbers.',
      },
      motiv: {
        ro: 'Diagonala are n elemente, iar fiecare dintre cele două vecine n − 1. La una simetrică, diagonala de deasupra este aceeași cu cea de dedesubt.',
        en: 'The diagonal has n entries, and each of the two next to it n − 1. For a symmetric one the diagonal above is the same as the one below.',
      },
      numere: {
        '3n − 2': (n) => pozitii(n, peTrei),
        '2n − 1': (n) => pozitii(n, (i, j) => peTrei(i, j) && i >= j),
        n: (n) => pozitii(n, (i, j) => i === j),
      },
      sursa: [
        { doc: 'slide', curs: 'II', titlu: 'Matrice in R^(m×n)' },
        { doc: 'carte', loc: 'secțiunea 1.6' },
      ],
      proba: (A) => A.flat().filter((x) => x !== 0).length <= 3 * A.length - 2,
    },
    {
      ce: 'produsVector',
      text: {
        ro: 'Produsul y = Tx dintre o matrice tridiagonală T și un vector x costă 5n − 4 flopi, față de 2n² − n la o matrice plină.',
        en: 'The product y = Tx of a tridiagonal matrix T and a vector x takes 5n − 4 flops, against 2n² − n for a full matrix.',
      },
      formula: 'y_i = t_{i,i-1}\\, x_{i-1} + t_{ii}\\, x_i + t_{i,i+1}\\, x_{i+1} \\quad (i = 2 : n - 1)',
      semne: ({ A }) => {
        const x = A.map((_, i) => [(i % 3) * 2 - 1 + i])
        return { x, y: calculeaza('produs', A, x)!.X! }
      },
      motiv: {
        ro: 'O linie cu trei elemente cere trei înmulțiri și două adunări; prima și ultima au câte două elemente. În total 3n − 2 înmulțiri și 2n − 2 adunări.',
        en: 'A row with three entries takes three multiplications and two additions; the first and the last have two entries each. In all, 3n − 2 multiplications and 2n − 2 additions.',
      },
      numere: {
        '5n − 4': (n) => suma(1, n, (i) => 2 * pozitii(n, (a, j) => a === i && peTrei(i, j)) - 1),
        '2n² − n': (n) => suma(1, n, () => n + (n - 1)),
        '3n − 2': (n) => pozitii(n, peTrei),
        '2n − 2': (n) => pozitii(n, peTrei) - n,
      },
    },
    {
      ce: 'determinant',
      text: {
        ro: 'Determinantul unei matrice tridiagonale iese dintr-o recurență: d_k = det T[k] se calculează din cele două valori dinaintea lui, cu 4n − 5 flopi în total, pentru n ≥ 2. Nu are nicio împărțire, deci merge și când un d_k este 0. Cu t_kk − λ în locul lui t_kk, aceeași recurență dă det(T − λI), deci arată dacă λ este valoare proprie. În dublă precizie d_k poate depăși cel mai mare număr: pentru matricea cu 4 pe diagonală și 1 lângă ea se întâmplă la n = 539.',
        en: 'The determinant of a tridiagonal matrix comes from a recurrence: d_k = det T[k] is computed from the two values before it, with 4n − 5 flops in all, for n ≥ 2. It has no division, so it also works when some d_k is 0. With t_kk − λ in place of t_kk, the same recurrence gives det(T − λI), so it shows whether λ is an eigenvalue. In double precision d_k can exceed the largest number: for the matrix with 4 on the diagonal and 1 next to it, it happens at n = 539.',
      },
      formula: 'd_0 = 1, \\quad d_1 = t_{11}, \\qquad d_k = t_{kk}\\, d_{k-1} - t_{k,k-1}\\, t_{k-1,k}\\, d_{k-2} \\quad (k = 2 : n), \\qquad \\det T = d_n',
      semne: ({ A }) => ({ d: (k) => detBloc(A, 1, k) }),
      motiv: {
        ro: 'Determinantul lui T[k] se dezvoltă după linia k, care are nenule cel mult t_(k,k−1) și t_kk. Fără linia și coloana k rămâne T[k−1], deci t_kk înmulțește d_(k−1). Fără linia k și coloana k − 1, ultima coloană rămasă are nenul cel mult pe t_(k−1,k), iar minorul este t_(k−1,k) d_(k−2), cu semnul minus. La k = 2 sunt 3 flopi, iar la fiecare k de la 3 la n, 4 flopi.',
        en: 'The determinant of T[k] is expanded along row k, which has at most t_(k,k−1) and t_kk nonzero. Without row and column k what remains is T[k−1], so t_kk multiplies d_(k−1). Without row k and column k − 1, the last remaining column has at most t_(k−1,k) nonzero, and the minor is t_(k−1,k) d_(k−2), with a minus sign. For k = 2 there are 3 flops, and for each k from 3 to n, 4 flops.',
      },
      numere: {
        '4n − 5': (n) => suma(2, n, (k) => (k === 2 ? 3 : 4)),
        '3': () => 2 + 1,
        '4': () => 3 + 1,
        // primul ordin la care recurența pentru matricea cu 4 pe diagonală și 1 lângă ea iese din dubla precizie
        '539': () => {
          let [a, b, n] = [1, 4, 1]
          while (Number.isFinite(b)) [a, b, n] = [b, 4 * b - a, n + 1]
          return n
        },
      },
      notiune: 'polinom_caracteristic',
      sursa: [{ doc: 'carte', loc: 'relația 4.303', pentru: { ro: 'Recurența, la o matrice simetrică', en: 'The recurrence, for a symmetric matrix' } }],
      // și det(T − λI), cu t_kk − λ în locul lui t_kk
      proba: (A) =>
        [0, 1, -2].every((x) => {
          const M = A.map((l, i) => l.map((e, j) => e - (i === j ? x : 0)))
          const d = [1, M[0][0]]
          for (let k = 1; k < M.length; k++) d.push(M[k][k] * d[k] - A[k][k - 1] * A[k - 1][k] * d[k - 1])
          return Math.abs(d[M.length] - determinant(M)) <= 1e-6 * Math.max(1, Math.abs(d[M.length]))
        }),
    },
    {
      ce: 'valoriProprii',
      daca: ['simetrica', { spus: { ro: 'niciun element de lângă diagonală nu este 0', en: 'no entry next to the diagonal is 0' }, tine: (A) => A.every((l, i) => i === 0 || (l[i - 1] !== 0 && A[i - 1][i] !== 0)) }],
      text: {
        ro: 'Dacă T este tridiagonală și simetrică, iar niciun element de lângă diagonală nu este 0 (se spune că T este ireductibilă), valorile ei proprii sunt reale și distincte.',
        en: 'If T is tridiagonal and symmetric, and no entry next to the diagonal is 0 (T is then called irreducible), its eigenvalues are real and distinct.',
      },
      motiv: {
        ro: 'Valorile proprii ale oricărei matrice simetrice sunt reale, iar una multiplă de ordin m are m vectori proprii independenți. Aici nu pot fi doi: pentru orice λ, liniile 2 : n și coloanele 1 : n − 1 ale lui T − λI formează o matrice superior triunghiulară, cu elementele de sub diagonala lui T pe diagonală, toate nenule. Rangul lui T − λI este deci cel puțin n − 1, iar vectorii proprii ai lui λ sunt toți pe o singură dreaptă.',
        en: 'The eigenvalues of any symmetric matrix are real, and one of multiplicity m has m independent eigenvectors. Here there cannot be two: for every λ, rows 2 : n and columns 1 : n − 1 of T − λI form an upper triangular matrix with the entries below the diagonal of T on its diagonal, all of them nonzero. The rank of T − λI is therefore at least n − 1, and the eigenvectors of λ all lie on a single line.',
      },
      notiune: 'ireductibila',
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Matrici simetrice - Teorema Spectrala', pentru: { ro: 'Valorile proprii reale', en: 'The real eigenvalues' } },
        { doc: 'carte', loc: 'Problema 4.63', pentru: { ro: 'Valorile proprii distincte', en: 'The distinct eigenvalues' } },
      ],
      proba: (A) => {
        const v = valoriProprii(A)
        const mare = Math.max(1, ...A.flat().map(Math.abs)) ** A.length
        return v.every((x, i) => (i === 0 || x - v[i - 1] > 1e-9) && Math.abs(determinant(A.map((l, a) => l.map((e, b) => e - (a === b ? x : 0))))) <= 1e-6 * mare)
      },
    },
    {
      ce: 'sistem',
      daca: ['nesingulara', { spus: { ro: 'eliminarea fără pivotare merge până la capăt', en: 'elimination without pivoting runs to the end' }, tine: (A) => are('lider', A) }],
      text: {
        ro: 'Dacă T este tridiagonală și nesingulară, iar eliminarea fără pivotare merge până la capăt, un sistem Tx = b se rezolvă în 8n − 7 flopi: algoritmul Gb, cu câte o diagonală de fiecare parte, dă T = LU în 3n − 3, sistemul Ly = b cere 2n − 2, iar algoritmul UTRISb rezolvă Ux = y în 3n − 2. La n = 1000 sunt 7993 de flopi, față de aproximativ 670 de milioane pentru eliminarea unei matrice pline.',
        en: 'If T is tridiagonal and nonsingular and elimination without pivoting runs to the end, a system Tx = b is solved in 8n − 7 flops: algorithm Gb, with one diagonal on each side, gives T = LU in 3n − 3, the system Ly = b takes 2n − 2, and algorithm UTRISb solves Ux = y in 3n − 2. For n = 1000 there are 7993 flops, against about 670 million for the elimination of a full matrix.',
      },
      motiv: {
        ro: 'Un pas al eliminării are o împărțire, o înmulțire și o scădere. În Ly = b fiecare necunoscută, în afară de prima, cere o înmulțire și o scădere, iar în Ux = y fiecare cere și o împărțire, ultima doar pe ea. Inversa nu se calculează: poate avea toate cele n² elemente nenule, iar un sistem nu are nevoie de ele.',
        en: 'A step of the elimination has one division, one multiplication and one subtraction. In Ly = b every unknown except the first takes one multiplication and one subtraction, and in Ux = y each takes a division too, the last one only that. The inverse is not computed: all its n² entries can be nonzero, and a system does not need them.',
      },
      numere: {
        '8n − 7': (n) => suma(1, n - 1, () => 1 + 1 + 1) + suma(2, n, () => 1 + 1) + suma(1, n - 1, () => 1 + 1 + 1) + 1,
        '3n − 3': (n) => suma(1, n - 1, () => 1 + 1 + 1),
        '2n − 2': (n) => suma(2, n, () => 1 + 1),
        '3n − 2': (n) => suma(1, n - 1, () => 1 + 1 + 1) + 1,
        '7993': () => suma(1, 999, () => 3 + 2 + 3) + 1,
        '670000000': () => suma(1, 999, (k) => (1000 - k) * (1 + 2 * (1000 - k))) + 2 * 1000 ** 2,
        'n²': (n) => pozitii(n, () => true),
      },
    },
    {
      ce: 'sistem',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă T este tridiagonală și nesingulară, un sistem Tx = b se rezolvă cu pivotare parțială în 12n − 15 flopi, pentru n ≥ 2, plus n − 1 comparații: algoritmul GPPb dă PT = LU în 5n − 7, sistemul Ly = Pb cere 2n − 2, iar algoritmul UTRISb, cu 2 diagonale deasupra celei principale, rezolvă Ux = y în 5n − 6.',
        en: 'If T is tridiagonal and nonsingular, a system Tx = b is solved with partial pivoting in 12n − 15 flops, for n ≥ 2, plus n − 1 comparisons: algorithm GPPb gives PT = LU in 5n − 7, the system Ly = Pb takes 2n − 2, and algorithm UTRISb, with 2 diagonals above the main one, solves Ux = y in 5n − 6.',
      },
      motiv: {
        ro: 'Linia pivotului poate avea două elemente la dreapta lui, deci un pas are o împărțire, două înmulțiri și două scăderi; la ultimul pas rămâne una singură din fiecare. O necunoscută din Ux = y cere la fel de mult, afară de ultimele două. În Ly = Pb interschimbările se fac pe rând, odată cu scăderile: L nu mai este bidiagonală, dar are un singur element nenul sub diagonală pe coloană.',
        en: 'The pivot row can have two entries to its right, so a step has one division, two multiplications and two subtractions; at the last step a single one of each is left. An unknown of Ux = y takes just as much, except the last two. In Ly = Pb the swaps are done in turn, together with the subtractions: L is no longer bidiagonal, but it has a single nonzero entry below the diagonal in each column.',
      },
      numere: {
        '12n − 15': (n) => suma(1, n - 1, (k) => 1 + 2 * Math.min(2, n - k)) + suma(2, n, () => 2) + suma(1, n, (i) => 1 + 2 * Math.min(2, n - i)),
        '5n − 7': (n) => suma(1, n - 1, (k) => 1 + 2 * Math.min(2, n - k)),
        '2n − 2': (n) => suma(2, n, () => 1 + 1),
        '5n − 6': (n) => suma(1, n, (i) => 1 + 2 * Math.min(2, n - i)),
        'n − 1': (n) => suma(1, n - 1, () => 1),
      },
    },
    {
      ce: 'sistem',
      daca: ['spd'],
      text: {
        ro: 'Dacă T este tridiagonală, simetrică și pozitiv definită, factorizarea Cholesky nu face mai puțini flopi decât eliminarea: un sistem costă cu ea 9n − 7 flopi și n radicali, față de 8n − 7 flopi cu T = LU. Simetria economisește aici doar memorie.',
        en: 'If T is tridiagonal, symmetric and positive definite, the Cholesky factorization does not take fewer flops than elimination: a system costs with it 9n − 7 flops and n square roots, against 8n − 7 flops with T = LU. The symmetry saves only memory here.',
      },
      motiv: {
        ro: 'La o matrice plină, simetria înjumătățește actualizările blocului rămas; aici actualizarea este un singur element, deci nu este ce înjumătăți. Un pas are tot o împărțire, o înmulțire și o scădere. În schimb L nu are 1 pe diagonală, deci și substituția înainte are n împărțiri.',
        en: 'For a full matrix the symmetry halves the updates of the block that remains; here the update is a single entry, so there is nothing to halve. A step still has one division, one multiplication and one subtraction. On the other hand L does not have 1 on the diagonal, so the forward substitution has n divisions too.',
      },
      numere: {
        '9n − 7': (n) => suma(2, n, () => 1 + 1 + 1) + 2 * (suma(2, n, () => 1 + 1) + suma(1, n, () => 1)),
        '8n − 7': (n) => suma(1, n - 1, () => 3 + 2 + 3) + 1,
        n: (n) => suma(1, n, () => 1),
      },
    },
    {
      ce: 'altul',
      titlu: { ro: 'Matricea ecuației −u\'\' = f', en: 'The matrix of the equation −u\'\' = f' },
      daca: [A_ECUATIEI],
      text: {
        ro: 'Matricea tridiagonală T cu 2 pe diagonală și −1 lângă ea este simetrică și pozitiv definită la orice ordin n, deci un sistem cu ea se rezolvă fără pivotare.',
        en: 'The tridiagonal matrix T with 2 on the diagonal and −1 next to it is symmetric and positive definite for every order n, so a system with it is solved without pivoting.',
      },
      valori: (n) => [dinEcuatie(n)],
      formula: 'x^T T x = x_1^2 + x_n^2 + \\sum_{i=1}^{n-1} (x_i - x_{i+1})^2',
      semne: ({ n }) => ({ x: Array.from({ length: n }, (_, i) => [[3], [-1], [4], [1], [-5], [9]][i % 6]) }),
      motiv: {
        ro: 'xᵀTx are 2x_i² pentru fiecare i și −2x_i x_(i+1) pentru fiecare pereche vecină: exact ce dau pătratele diferențelor împreună cu x_1² și x_n². O sumă de pătrate este cel puțin 0. Ea este 0 doar dacă x_1 = 0 și fiecare x_i este egal cu x_(i+1), adică doar pentru x = 0.',
        en: 'xᵀTx has 2x_i² for every i and −2x_i x_(i+1) for every pair of neighbours: exactly what the squares of the differences give together with x_1² and x_n². A sum of squares is at least 0. It is 0 only if x_1 = 0 and every x_i equals x_(i+1), that is only for x = 0.',
      },
      proba: (A) => are('spd', A),
    },
    {
      ce: 'altul',
      titlu: { ro: 'Ordinele mici', en: 'Small orders' },
      text: {
        ro: 'Orice matrice pătrată de ordin cel mult 2 este tridiagonală.',
        en: 'Every square matrix of order at most 2 is tridiagonal.',
      },
      formula: '|i - j| \\le 1 \\quad (i = 1 : 2, j = 1 : 2)',
      motiv: {
        ro: 'Toate pozițiile sunt pe diagonală sau chiar lângă ea, deci nu rămâne niciuna care să trebuiască să fie 0.',
        en: 'All the positions are on the diagonal or right next to it, so none is left that has to be 0.',
      },
    },
  ],
}

export default tip

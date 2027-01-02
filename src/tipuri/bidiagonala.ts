import { are } from '../natura'
import type { Matrice, TipMatrice } from './_forma'
import { calculeaza, valoriProprii } from './_operatii'

const suma = (deLa: number, panaLa: number, f: (k: number) => number): number => {
  let s = 0
  for (let k = deLa; k <= panaLa; k++) s += f(k)
  return s
}
// câte poziții (i, j) de ordin n sunt în tiparul dat
const pozitii = (n: number, f: (i: number, j: number) => boolean): number => suma(1, n, (i) => suma(1, n, (j) => (f(i, j) ? 1 : 0)))
// cele două diagonale ale uneia superior bidiagonale; cea inferior bidiagonală are la fel de multe poziții
const peDoua = (i: number, j: number): boolean => i === j || j === i + 1
// valorile proprii ale lui BᵀB, crescător
const patrate = (B: Matrice): number[] => valoriProprii(calculeaza('produs', calculeaza('transpusa', B)!.X!, B)!.X!)

// Inferior bidiagonala pe care se vede că la pivotarea parțială L nu mai este bidiagonală.
const PIVOTARE = {
  A: [[1, 0, 0], [2, 1, 0], [0, 4, 1]],
  rezultat: { P: [[0, 1, 0], [0, 0, 1], [1, 0, 0]], L: [[1, 0, 0], [0, 1, 0], [0.5, -0.125, 1]], U: [[2, 1, 0], [0, 4, 1], [0, 0, 0.125]] },
  text: {
    ro: 'La pasul 1 pivotul 2 vine din linia 2, iar la pasul 2 pivotul 4 vine din linia 3. Prima linie a lui B coboară de două ori și ajunge ultima, împreună cu multiplicatorul ei din pasul 1, 0.5.',
    en: 'At step 1 the pivot 2 comes from row 2, and at step 2 the pivot 4 comes from row 3. The first row of B moves down two times and ends up last, together with its multiplier from step 1, 0.5.',
  },
}
// Una inferior bidiagonală al cărei Q are doar numere cu o zecimală: prima coloană are norma 5.
const CU_NORMA_5 = { A: [[3, 0], [4, 5]], Q: [[0.6, -0.8], [0.8, 0.6]], R: [[5, 4], [0, 3]], RQ: [[6.2, -1.6], [2.4, 1.8]] }

const tip: TipMatrice = {
  id: 'bidiagonala',
  ordine: 30,
  titlu: { ro: 'Matrice bidiagonală', en: 'Bidiagonal matrix' },
  definitie: {
    ro: 'Doar zerouri în afara diagonalei și a uneia de lângă ea.',
    en: 'Only zeros off the diagonal and one next to it.',
  },
  naturi: ['bidiagonalaInf', 'bidiagonalaSup'],
  tipul: ['bidiagonalaInf', 'bidiagonalaSup'],
  feluri: {
    bidiagonalaInf: { ro: 'inferior', en: 'lower' },
    bidiagonalaSup: { ro: 'superior', en: 'upper' },
  },
  confirmare: {
    bidiagonalaInf: {
      ro: '{0} este inferior bidiagonală: în afara diagonalei și a primei subdiagonale sunt doar zerouri.',
      en: '{0} is lower bidiagonal: off the diagonal and the first subdiagonal there are only zeros.',
    },
    bidiagonalaSup: {
      ro: '{0} este superior bidiagonală: în afara diagonalei și a primei supradiagonale sunt doar zerouri.',
      en: '{0} is upper bidiagonal: off the diagonal and the first superdiagonal there are only zeros.',
    },
  },
  litere: { A: 'B', B: 'C' },
  notatie: {
    ro: 'B și C sunt matrice bidiagonale de ordin n, cu elementele b_ij și c_ij. Dacă B este inferior bidiagonală, b_ij = 0 pentru i < j sau i > j + 1, deci pot fi nenule doar diagonala principală și cea de sub ea, prima subdiagonală. Dacă este superior bidiagonală, b_ij = 0 pentru i > j sau j > i + 1, deci pot fi nenule doar diagonala principală și cea de deasupra ei, prima supradiagonală. B[k] este submatricea lider principală de ordin k, din primele k linii și k coloane ale lui B, iar I este matricea unitate.',
    en: 'B and C are bidiagonal matrices of order n, with entries b_ij and c_ij. If B is lower bidiagonal, b_ij = 0 for i < j or i > j + 1, so only the main diagonal and the one below it, the first subdiagonal, can be nonzero. If it is upper bidiagonal, b_ij = 0 for i > j or j > i + 1, so only the main diagonal and the one above it, the first superdiagonal, can be nonzero. B[k] is the leading principal submatrix of order k, made of the first k rows and k columns of B, and I is the identity matrix.',
  },
  rost: {
    ro: 'Într-un sistem cu o matrice inferior bidiagonală, ecuația i leagă necunoscuta x_i doar de cea dinaintea ei, x_(i−1). Este sistemul oricărui șir calculat din aproape în aproape: x_i = a_i x_(i−1) + g_i, de exemplu soldul unui cont care crește în fiecare lună cu o dobândă și cu o depunere. Matricele bidiagonale apar și ca factori: eliminarea fără pivotare, când merge până la capăt, desface o matrice tridiagonală într-una inferior bidiagonală și una superior bidiagonală, iar factorul Cholesky al unei matrice tridiagonale, simetrice și pozitiv definite este inferior bidiagonal. La calculul valorilor singulare, orice matrice se aduce întâi, cu reflectori aplicați la stânga și la dreapta, într-un număr finit de operații, la una superior bidiagonală cu aceleași valori singulare, iar restul calculului lucrează doar cu cele două diagonale ale ei. Memoria și costul unui sistem cresc proporțional cu n.',
    en: 'In a system with a lower bidiagonal matrix, equation i ties the unknown x_i only to the one before it, x_(i−1). It is the system of every sequence computed step by step: x_i = a_i x_(i−1) + g_i, for example the balance of an account that grows every month by an interest and by a deposit. Bidiagonal matrices also arise as factors: elimination without pivoting, when it runs to the end, splits a tridiagonal matrix into a lower bidiagonal one and an upper bidiagonal one, and the Cholesky factor of a tridiagonal, symmetric and positive definite matrix is lower bidiagonal. When computing the singular values, every matrix is first brought, with reflectors applied on the left and on the right, in a finite number of operations, to an upper bidiagonal one with the same singular values, and the rest of the computation works only with its two diagonals. The memory and the cost of a system grow in proportion to n.',
  },
  sursa: [{ doc: 'slide', curs: 'VI', titlu: 'Algoritmul DVS - reducerea la forma bidiagonala', pentru: { ro: 'Forma bidiagonală a oricărei matrice', en: 'The bidiagonal form of any matrix' } }],
  notiuni: ['triunghiulara', 'tridiagonala', 'substitutie', 'bidiagonalizare', 'algoritm_dvs', 'tridiagonala_jtj', 'cholesky', 'rezolvitori'],

  afirmatii: [
    {
      operatie: 'transpusa',
      text: {
        ro: 'Transpusa unei matrice inferior bidiagonale este superior bidiagonală, iar transpusa uneia superior bidiagonale este inferior bidiagonală.',
        en: 'The transpose of a lower bidiagonal matrix is upper bidiagonal, and the transpose of an upper bidiagonal one is lower bidiagonal.',
      },
      motiv: {
        ro: 'Elementul (i, j) al lui Bᵀ este b_ji: diagonala rămâne pe loc, iar cea de lângă ea trece de cealaltă parte.',
        en: 'Entry (i, j) of Bᵀ is b_ji: the diagonal stays in place, and the one next to it goes to the other side.',
      },
      are: [{ din: 'bidiagonalaInf', natura: 'bidiagonalaSup' }, { din: 'bidiagonalaSup', natura: 'bidiagonalaInf' }],
    },
    {
      operatie: 'suma',
      text: {
        ro: 'Suma a două matrice inferior bidiagonale este inferior bidiagonală, iar suma a două matrice superior bidiagonale este superior bidiagonală.',
        en: 'The sum of two lower bidiagonal matrices is lower bidiagonal, and the sum of two upper bidiagonal matrices is upper bidiagonal.',
      },
      motiv: {
        ro: 'Unde amândouă matricele au 0, amândoi termenii sumei b_ij + c_ij sunt 0.',
        en: 'Where both matrices have 0, both terms of the sum b_ij + c_ij are 0.',
      },
      are: [{ din: 'bidiagonalaInf', natura: 'bidiagonalaInf' }, { din: 'bidiagonalaSup', natura: 'bidiagonalaSup' }],
      sursa: [{ doc: 'carte', loc: 'secțiunea 1.6' }],
    },
    {
      operatie: 'suma',
      din: 'bidiagonalaInf',
      cu: { natura: 'bidiagonalaSup', litera: 'W' },
      text: {
        ro: 'Suma B + W dintre o matrice inferior bidiagonală B și una superior bidiagonală W nu este, în general, inferior bidiagonală.',
        en: 'The sum B + W of a lower bidiagonal matrix B and an upper bidiagonal one W is not, in general, lower bidiagonal.',
      },
      motiv: {
        ro: 'Deasupra diagonalei suma are elementele lui W, iar sub ea pe ale lui B, deci este tridiagonală. Este inferior bidiagonală numai când W este diagonală, și superior bidiagonală numai când B este diagonală.',
        en: 'Above the diagonal the sum has the entries of W, and below it those of B, so it is tridiagonal. It is lower bidiagonal only when W is diagonal, and upper bidiagonal only when B is diagonal.',
      },
      nuAre: { natura: 'bidiagonalaInf' },
      exemplu: { A: [[1, 0], [1, 1]], B: [[1, 1], [0, 1]], rezultat: { X: [[2, 1], [1, 2]] } },
    },
    {
      operatie: 'produs',
      text: {
        ro: 'Produsul a două matrice inferior bidiagonale are, pe lângă diagonala principală, cel mult două diagonale nenule, primele două de sub ea, iar produsul a două matrice superior bidiagonale are cel mult două diagonale nenule, primele două de deasupra ei.',
        en: 'The product of two lower bidiagonal matrices has, besides the main diagonal, at most two nonzero diagonals, the first two below it, and the product of two upper bidiagonal matrices has at most two nonzero diagonals, the first two above it.',
      },
      motiv: {
        ro: 'La două inferior bidiagonale, termenul b_ik c_kj poate fi nenul doar dacă k este i sau i − 1, iar j este k sau k − 1. Atunci j este i, i − 1 sau i − 2. La două superior bidiagonale este la fel, în sensul celălalt.',
        en: 'For two lower bidiagonal ones, the term b_ik c_kj can be nonzero only if k is i or i − 1, and j is k or k − 1. Then j is i, i − 1 or i − 2. For two upper bidiagonal ones it is the same, in the other direction.',
      },
      are: [{ din: 'bidiagonalaInf', natura: 'banda', latimi: [2, 0] }, { din: 'bidiagonalaSup', natura: 'banda', latimi: [0, 2] }],
      sursa: [{ doc: 'carte', loc: 'Problema 1.15' }],
    },
    {
      operatie: 'produs',
      din: 'bidiagonalaInf',
      text: {
        ro: 'Produsul a două matrice inferior bidiagonale nu este, în general, inferior bidiagonal: a doua subdiagonală se poate umple.',
        en: 'The product of two lower bidiagonal matrices is not, in general, lower bidiagonal: the second subdiagonal can fill in.',
      },
      formula: '(BC)_{i+2,i} = b_{i+2,i+1}\\, c_{i+1,i} \\quad (i = 1 : n - 2)',
      motiv: {
        ro: 'Pe a doua subdiagonală rămâne un singur termen din toată suma, deci elementul este nenul de câte ori amândoi factorii lui sunt nenuli.',
        en: 'On the second subdiagonal a single term of the whole sum is left, so the entry is nonzero whenever both its factors are nonzero.',
      },
      nuAre: { natura: 'bidiagonalaInf' },
      exemplu: { A: [[1, 0, 0], [1, 1, 0], [0, 1, 1]], B: [[1, 0, 0], [1, 1, 0], [0, 1, 1]], rezultat: { X: [[1, 0, 0], [2, 1, 0], [1, 2, 1]] } },
    },
    {
      operatie: 'produs',
      din: 'bidiagonalaSup',
      text: {
        ro: 'Produsul a două matrice superior bidiagonale nu este, în general, superior bidiagonal: a doua supradiagonală se poate umple.',
        en: 'The product of two upper bidiagonal matrices is not, in general, upper bidiagonal: the second superdiagonal can fill in.',
      },
      formula: '(BC)_{i,i+2} = b_{i,i+1}\\, c_{i+1,i+2} \\quad (i = 1 : n - 2)',
      motiv: {
        ro: 'Pe a doua supradiagonală rămâne un singur termen din toată suma, deci elementul este nenul de câte ori amândoi factorii lui sunt nenuli.',
        en: 'On the second superdiagonal a single term of the whole sum is left, so the entry is nonzero whenever both its factors are nonzero.',
      },
      nuAre: { natura: 'bidiagonalaSup' },
      exemplu: { A: [[1, 1, 0], [0, 1, 1], [0, 0, 1]], B: [[1, 1, 0], [0, 1, 1], [0, 0, 1]], rezultat: { X: [[1, 2, 1], [0, 1, 2], [0, 0, 1]] } },
    },
    {
      operatie: 'produs',
      cu: { natura: 'diagonala', litera: 'D' },
      text: {
        ro: 'Produsul dintre o matrice inferior bidiagonală și o matrice diagonală D, în oricare ordine, este inferior bidiagonal, iar dintre una superior bidiagonală și D este superior bidiagonal.',
        en: 'The product of a lower bidiagonal matrix and a diagonal matrix D, in either order, is lower bidiagonal, and that of an upper bidiagonal one and D is upper bidiagonal.',
      },
      formula: '(DB)_{ij} = d_i\\, b_{ij}, \\qquad (BD)_{ij} = b_{ij}\\, d_j',
      motiv: {
        ro: 'D are pe diagonală numerele d_1, ..., d_n. Fiecare element al lui B este înmulțit cu unul dintre ele, deci zerourile rămân pe loc.',
        en: 'D has the numbers d_1, ..., d_n on its diagonal. Every entry of B is multiplied by one of them, so the zeros stay in place.',
      },
      are: [{ din: 'bidiagonalaInf', natura: 'bidiagonalaInf' }, { din: 'bidiagonalaSup', natura: 'bidiagonalaSup' }],
      sursa: [
        { doc: 'slide', curs: 'II', titlu: 'Matrice in R^(m×n)' },
        { doc: 'carte', loc: 'Propoziția 1.2' },
      ],
    },
    {
      operatie: 'produs',
      din: 'bidiagonalaSup',
      cu: { natura: 'bidiagonalaInf', litera: 'W' },
      text: {
        ro: 'Produsul dintre o matrice superior bidiagonală B și una inferior bidiagonală W, în oricare ordine, este tridiagonal.',
        en: 'The product of an upper bidiagonal matrix B and a lower bidiagonal one W, in either order, is tridiagonal.',
      },
      formula: '(WB)_{i,i+1} = w_{ii}\\, b_{i,i+1}, \\quad (WB)_{i+1,i} = w_{i+1,i}\\, b_{ii} \\quad (i = 1 : n - 1), \\qquad (BW)_{i,i+1} = b_{i,i+1}\\, w_{i+1,i+1}, \\quad (BW)_{i+1,i} = b_{i+1,i+1}\\, w_{i+1,i} \\quad (i = 1 : n - 1)',
      motiv: {
        ro: 'În WB, w_ik poate fi nenul doar pentru k = i sau k = i − 1, iar b_kj doar pentru j = k sau j = k + 1, deci j este cel mult la distanța 1 de i. La fel în BW. Lângă diagonală rămâne câte un singur termen. Invers, așa desface eliminarea fără pivotare, când merge până la capăt, o matrice tridiagonală: T = LU, cu L inferior bidiagonală și U superior bidiagonală.',
        en: 'In WB, w_ik can be nonzero only for k = i or k = i − 1, and b_kj only for j = k or j = k + 1, so j is at most at distance 1 from i. The same holds in BW. Next to the diagonal a single term is left. Conversely, this is how elimination without pivoting, when it runs to the end, splits a tridiagonal matrix: T = LU, with L lower bidiagonal and U upper bidiagonal.',
      },
      are: [{ natura: 'tridiagonala' }],
      exemplu: {
        A: [[1, 1, 0], [0, 1, 1], [0, 0, 1]],
        B: [[1, 0, 0], [1, 1, 0], [0, 1, 1]],
        rezultat: { X: [[2, 1, 0], [1, 2, 1], [0, 1, 1]] },
        text: { ro: 'Este BW. În ordinea cealaltă, WB = [1 1 0; 1 2 1; 0 1 2].', en: 'This is BW. In the other order, WB = [1 1 0; 1 2 1; 0 1 2].' },
      },
    },
    {
      operatie: 'inversa',
      din: 'bidiagonalaInf',
      daca: ['nesingulara'],
      text: {
        ro: 'Inversa unei matrice inferior bidiagonale nesingulare este inferior triunghiulară. Dacă toate elementele b_(k+1,k) sunt nenule, toate elementele inversei de sub diagonală sunt nenule.',
        en: 'The inverse of a nonsingular lower bidiagonal matrix is lower triangular. If all the entries b_(k+1,k) are nonzero, all the entries of the inverse below the diagonal are nonzero.',
      },
      formula: '(B^{-1})_{ij} = (-1)^{i-j}\\, \\frac{b_{j+1,j} \\cdots b_{i,i-1}}{b_{jj} \\cdots b_{ii}} \\quad (i \\ge j)',
      motiv: {
        ro: 'Coloana j a inversei este soluția x a sistemului Bx = e_j, unde e_j are 1 pe linia j și 0 în rest. Primele j − 1 ecuații dau 0, ecuația j dă x_j = 1/b_jj, iar următoarele, b_(i,i−1) x_(i−1) + b_ii x_i = 0, dau x_i = −b_(i,i−1) x_(i−1)/b_ii. Fiecare componentă se obține deci din cea dinainte prin înmulțirea cu un număr, iar pentru i = j produsul de la numărător lipsește. Produsul este 0 numai dacă un factor al lui este 0.',
        en: 'Column j of the inverse is the solution x of the system Bx = e_j, where e_j has 1 in row j and 0 elsewhere. The first j − 1 equations give 0, equation j gives x_j = 1/b_jj, and the next ones, b_(i,i−1) x_(i−1) + b_ii x_i = 0, give x_i = −b_(i,i−1) x_(i−1)/b_ii. So every component is obtained from the one before it through a multiplication by a number, and for i = j there is no product in the numerator. The product is 0 only if one of its factors is 0.',
      },
      are: [{ natura: 'inferior' }],
      proba: ({ A, da: { X } }) => A.some((l, i) => i > 0 && l[i - 1] === 0) || X!.every((l, i) => l.every((x, j) => i < j || x !== 0)),
      sursa: [{ doc: 'carte', loc: 'Problema 1.25' }],
    },
    {
      operatie: 'inversa',
      din: 'bidiagonalaSup',
      daca: ['nesingulara'],
      text: {
        ro: 'Inversa unei matrice superior bidiagonale nesingulare este superior triunghiulară. Dacă toate elementele b_(k,k+1) sunt nenule, toate elementele inversei de deasupra diagonalei sunt nenule.',
        en: 'The inverse of a nonsingular upper bidiagonal matrix is upper triangular. If all the entries b_(k,k+1) are nonzero, all the entries of the inverse above the diagonal are nonzero.',
      },
      formula: '(B^{-1})_{ij} = (-1)^{j-i}\\, \\frac{b_{i,i+1} \\cdots b_{j-1,j}}{b_{ii} \\cdots b_{jj}} \\quad (i \\le j)',
      motiv: {
        ro: 'Coloana j a inversei este soluția x a sistemului Bx = e_j, unde e_j are 1 pe linia j și 0 în rest. De la ultima ecuație până la ecuația j + 1 se obține 0, ecuația j dă x_j = 1/b_jj, iar cele de deasupra, b_ii x_i + b_(i,i+1) x_(i+1) = 0, dau x_i = −b_(i,i+1) x_(i+1)/b_ii. Este calculul de la o matrice inferior bidiagonală, făcut de jos în sus: și aici produsul de la numărător lipsește pentru i = j și este 0 numai dacă un factor al lui este 0.',
        en: 'Column j of the inverse is the solution x of the system Bx = e_j, where e_j has 1 in row j and 0 elsewhere. From the last equation up to equation j + 1 the result is 0, equation j gives x_j = 1/b_jj, and the ones above, b_ii x_i + b_(i,i+1) x_(i+1) = 0, give x_i = −b_(i,i+1) x_(i+1)/b_ii. It is the computation for a lower bidiagonal matrix, done from the bottom up: here too there is no product in the numerator for i = j, and it is 0 only if one of its factors is 0.',
      },
      are: [{ natura: 'superior' }],
      proba: ({ A, da: { X } }) => A.some((l, i) => i < l.length - 1 && l[i + 1] === 0) || X!.every((l, i) => l.every((x, j) => i > j || x !== 0)),
      sursa: [{ doc: 'carte', loc: 'Problema 1.25' }],
    },
    {
      operatie: 'inversa',
      din: 'bidiagonalaInf',
      daca: ['nesingulara'],
      text: {
        ro: 'Inversa unei matrice inferior bidiagonale nesingulare nu este, în general, inferior bidiagonală: se poate umple tot triunghiul de sub diagonală.',
        en: 'The inverse of a nonsingular lower bidiagonal matrix is not, in general, lower bidiagonal: the whole triangle below the diagonal can fill in.',
      },
      motiv: {
        ro: 'Fiecare necunoscută se calculează din cea dinainte, deci o schimbare în prima ecuație poate ajunge, din aproape în aproape, în toate. De aceea un sistem Bx = g nu se rezolvă prin inversă.',
        en: 'Every unknown is computed from the one before it, so a change in the first equation can reach, step by step, all of them. This is why a system Bx = g is not solved through the inverse.',
      },
      nuAre: { natura: 'bidiagonalaInf' },
      exemplu: {
        A: [[1, 0, 0], [-1, 1, 0], [0, -1, 1]],
        rezultat: { X: [[1, 0, 0], [1, 1, 0], [1, 1, 1]] },
        text: { ro: 'B face diferențe, x_1, x_2 − x_1, x_3 − x_2, iar inversa ei face sume, x_1, x_1 + x_2, x_1 + x_2 + x_3.', en: 'B takes differences, x_1, x_2 − x_1, x_3 − x_2, and its inverse takes sums, x_1, x_1 + x_2, x_1 + x_2 + x_3.' },
      },
    },
    {
      operatie: 'inversa',
      din: 'bidiagonalaSup',
      daca: ['nesingulara'],
      text: {
        ro: 'Inversa unei matrice superior bidiagonale nesingulare nu este, în general, superior bidiagonală: se poate umple tot triunghiul de deasupra diagonalei.',
        en: 'The inverse of a nonsingular upper bidiagonal matrix is not, in general, upper bidiagonal: the whole triangle above the diagonal can fill in.',
      },
      motiv: {
        ro: 'Fiecare necunoscută se calculează din cea de după ea, deci o schimbare în ultima ecuație poate ajunge, din aproape în aproape, în toate.',
        en: 'Every unknown is computed from the one after it, so a change in the last equation can reach, step by step, all of them.',
      },
      nuAre: { natura: 'bidiagonalaSup' },
      exemplu: { A: [[1, -1, 0], [0, 1, -1], [0, 0, 1]], rezultat: { X: [[1, 1, 1], [0, 1, 1], [0, 0, 1]] } },
    },
    {
      operatie: 'G',
      din: 'bidiagonalaSup',
      daca: ['lider'],
      text: {
        ro: 'Dacă B este superior bidiagonală și submatricele ei lider principale B[1], ..., B[n−1] sunt nesingulare, eliminarea fără pivotare nu are ce anula: L este matricea unitate, iar U este superior bidiagonală, chiar B.',
        en: 'If B is upper bidiagonal and its leading principal submatrices B[1], ..., B[n−1] are nonsingular, elimination without pivoting has nothing to annihilate: L is the identity matrix, and U is upper bidiagonal, B itself.',
      },
      formula: 'L = I, \\quad U = B',
      motiv: {
        ro: 'Determinantul lui B[k] este b_11 ... b_kk, deci pivoții b_11, ..., b_(n−1,n−1) sunt nenuli. Sub ei sunt doar zerouri, deci multiplicatorii sunt 0 și nicio linie nu se schimbă.',
        en: 'The determinant of B[k] is b_11 ... b_kk, so the pivots b_11, ..., b_(n−1,n−1) are nonzero. Below them there are only zeros, so the multipliers are 0 and no row changes.',
      },
      are: [{ factor: 'L', natura: 'diagonala' }, { factor: 'U', natura: 'bidiagonalaSup' }],
    },
    {
      operatie: 'G',
      din: 'bidiagonalaInf',
      daca: ['lider'],
      text: {
        ro: 'Dacă B este inferior bidiagonală și submatricele ei lider principale B[1], ..., B[n−1] sunt nesingulare, eliminarea fără pivotare dă B = LU, cu L inferior bidiagonală, cu 1 pe diagonală, și U diagonală, cu diagonala lui B.',
        en: 'If B is lower bidiagonal and its leading principal submatrices B[1], ..., B[n−1] are nonsingular, elimination without pivoting gives B = LU, with L lower bidiagonal, with 1 on the diagonal, and U diagonal, with the diagonal of B.',
      },
      formula: 'u_{ii} = b_{ii}, \\qquad l_{k+1,k} = \\frac{b_{k+1,k}}{b_{kk}} \\quad (k = 1 : n - 1)',
      motiv: {
        ro: 'La pasul k, sub pivotul b_kk este nenul cel mult b_(k+1,k), iar în dreapta lui sunt doar zerouri. Scăderea anulează deci acel element și nu schimbă nimic altceva: pe diagonală rămân elementele lui B.',
        en: 'At step k, below the pivot b_kk at most b_(k+1,k) is nonzero, and to its right there are only zeros. So the subtraction annihilates that entry and changes nothing else: on the diagonal the entries of B stay.',
      },
      are: [{ factor: 'L', natura: 'bidiagonalaInf' }, { factor: 'L', natura: 'triunghiularaUnitate' }, { factor: 'U', natura: 'diagonala' }],
      exemplu: { A: [[2, 0, 0], [4, 3, 0], [0, -3, 5]], rezultat: { L: [[1, 0, 0], [2, 1, 0], [0, -1, 1]], U: [[2, 0, 0], [0, 3, 0], [0, 0, 5]] } },
    },
    {
      operatie: 'GPP',
      din: 'bidiagonalaSup',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă B este superior bidiagonală și nesingulară, eliminarea cu pivotare parțială nu schimbă nimic: P și L sunt matricea unitate, iar U este superior bidiagonală, chiar B.',
        en: 'If B is upper bidiagonal and nonsingular, elimination with partial pivoting changes nothing: P and L are the identity matrix, and U is upper bidiagonal, B itself.',
      },
      formula: 'P = I, \\quad L = I, \\quad U = B',
      motiv: {
        ro: 'La pasul k, de la diagonală în jos coloana k are nenul doar elementul b_kk, deci el rămâne pivot fără nicio interschimbare, iar multiplicatorii de sub el sunt 0.',
        en: 'At step k, on or below the diagonal column k has only the entry b_kk nonzero, so it stays the pivot with no swap, and the multipliers below it are 0.',
      },
      are: [{ factor: 'P', natura: 'diagonala' }, { factor: 'L', natura: 'diagonala' }, { factor: 'U', natura: 'bidiagonalaSup' }],
    },
    {
      operatie: 'GPP',
      din: 'bidiagonalaInf',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă B este inferior bidiagonală și nesingulară, factorul U din PB = LU, cu pivotare parțială, este superior bidiagonal.',
        en: 'If B is lower bidiagonal and nonsingular, the factor U of PB = LU, with partial pivoting, is upper bidiagonal.',
      },
      formula: 'u_{k,k+1}\\, (u_{k,k+1} - b_{k+1,k+1}) = 0 \\quad (k = 1 : n - 1)',
      motiv: {
        ro: 'La pasul k, linia k a blocului rămas are un singur element nenul, α, pe coloana k, iar linia k + 1 are b_(k+1,k) și b_(k+1,k+1). Dacă pivotul este α, linia k a lui U are doar pivotul, iar din linia k + 1 rămâne b_(k+1,k+1). Dacă pivotul este b_(k+1,k), linia k a lui U are pivotul și pe b_(k+1,k+1), iar din vechea linie k rămâne un singur element, pe coloana k + 1. În amândouă cazurile blocul rămas începe tot cu o linie cu un singur element, deci raționamentul se repetă.',
        en: 'At step k, row k of the block that remains has a single nonzero entry, α, in column k, and row k + 1 has b_(k+1,k) and b_(k+1,k+1). If the pivot is α, row k of U has only the pivot, and of row k + 1 what is left is b_(k+1,k+1). If the pivot is b_(k+1,k), row k of U has the pivot and b_(k+1,k+1), and of the old row k a single entry is left, in column k + 1. In both cases the block that remains starts again with a row with a single entry, so the argument repeats.',
      },
      are: [{ factor: 'U', natura: 'bidiagonalaSup' }],
      exemplu: PIVOTARE,
    },
    {
      operatie: 'GPP',
      din: 'bidiagonalaInf',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă B este inferior bidiagonală și nesingulară, factorul L din PB = LU, cu pivotare parțială, are sub diagonală cel mult un element nenul pe fiecare coloană.',
        en: 'If B is lower bidiagonal and nonsingular, the factor L of PB = LU, with partial pivoting, has at most one nonzero entry below the diagonal in each column.',
      },
      motiv: {
        ro: 'La pasul k doar linia k + 1 are ceva de anulat, deci se calculează un singur multiplicator. Interschimbările următoare îl pot muta pe altă linie, dar rămâne singurul din coloana lui.',
        en: 'At step k only row k + 1 has something to annihilate, so a single multiplier is computed. The later swaps can move it to another row, but it stays the only one of its column.',
      },
      seFace: true,
      proba: ({ da: { L } }) => L!.every((_, j) => L!.filter((l, i) => i > j && l[j] !== 0).length <= 1),
    },
    {
      operatie: 'GPP',
      din: 'bidiagonalaInf',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă B este inferior bidiagonală și nesingulară, factorul L din PB = LU, cu pivotare parțială, nu este, în general, inferior bidiagonal.',
        en: 'If B is lower bidiagonal and nonsingular, the factor L of PB = LU, with partial pivoting, is not, in general, lower bidiagonal.',
      },
      motiv: {
        ro: 'Multiplicatorul pasului k este în linia k + 1. Când pasul următor interschimbă liniile k + 1 și k + 2, el coboară odată cu linia lui, iar coborârea se poate repeta până la linia n. Interschimbările nu sunt necesare: un sistem cu matricea B se rezolvă direct, prin substituție.',
        en: 'The multiplier of step k is in row k + 1. When the next step swaps rows k + 1 and k + 2, it moves down together with its row, and this can happen again down to row n. The swaps are not needed: a system with the matrix B is solved directly, by substitution.',
      },
      nuAre: { factor: 'L', natura: 'bidiagonalaInf' },
      exemplu: PIVOTARE,
    },
    {
      operatie: 'qr',
      din: 'bidiagonalaSup',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă B este superior bidiagonală și nesingulară, în B = QR factorul Q este diagonal, cu 1 sau −1 pe diagonală, iar R este superior bidiagonală: are liniile lui B, fiecare cu semnul ei sau cu cel opus.',
        en: 'If B is upper bidiagonal and nonsingular, in B = QR the factor Q is diagonal, with 1 or −1 on the diagonal, and R is upper bidiagonal: it has the rows of B, each with its sign or with the opposite one.',
      },
      formula: '|q_{ii}| = 1, \\quad r_{ij} = q_{ii}\\, b_{ij}',
      motiv: {
        ro: 'B este și superior triunghiulară, iar R, nesingulară odată cu B, are inversa tot superior triunghiulară, deci Q = BR⁻¹ are zerouri sub diagonală. La fel are și inversa lui Q. Dar Q este ortogonală, deci inversa ei este Qᵀ, care are zerouri deasupra diagonalei. Rămâne doar diagonala. Din QᵀQ = I rezultă apoi că pătratele elementelor ei sunt 1, iar din R = QᵀB rezultă R.',
        en: 'B is upper triangular too, and the inverse of R, which is nonsingular together with B, is again upper triangular, so Q = BR⁻¹ has zeros below the diagonal. So does the inverse of Q. But Q is orthogonal, so its inverse is Qᵀ, which has zeros above the diagonal. Only the diagonal is left. From QᵀQ = I it then follows that the squares of its entries are 1, and from R = QᵀB follows R.',
      },
      are: [{ factor: 'Q', natura: 'diagonala' }, { factor: 'R', natura: 'bidiagonalaSup' }],
    },
    {
      operatie: 'qr',
      din: 'bidiagonalaInf',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă B este inferior bidiagonală și nesingulară, în B = QR factorul Q este superior Hessenberg, iar R este superior bidiagonală.',
        en: 'If B is lower bidiagonal and nonsingular, in B = QR the factor Q is upper Hessenberg, and R is upper bidiagonal.',
      },
      formula: 'r_{kk}\\, r_{k,k+1} = b_{k+1,k}\\, b_{k+1,k+1} \\quad (k = 1 : n - 1)',
      motiv: {
        ro: 'La pasul k este de anulat un singur element, (k + 1, k), deci ajunge o rotație a liniilor k și k + 1. Linia k avea doar elementul de pe diagonală, iar rotația îi adaugă unul singur, pe coloana k + 1. Diagonala nenulă trece astfel de sub cea principală deasupra ei, fără ca valorile singulare să se schimbe.',
        en: 'At step k a single entry has to be annihilated, (k + 1, k), so one rotation of rows k and k + 1 is enough. Row k had only the entry on the diagonal, and the rotation adds a single one to it, in column k + 1. So the nonzero diagonal goes from below the main one to above it, without changing the singular values.',
      },
      semne: ({ da: { R } }) => ({ W: calculeaza('inversa', R!)!.X! }),
      demonstratie: [
        {
          text: {
            ro: 'De demonstrat: dacă B este inferior bidiagonală și nesingulară, iar B = QR cu Q ortogonală și R superior triunghiulară, atunci r_ij = 0 pentru j > i + 1 și q_ij = 0 pentru i > j + 1.',
            en: 'To prove: if B is lower bidiagonal and nonsingular, and B = QR with Q orthogonal and R upper triangular, then r_ij = 0 for j > i + 1 and q_ij = 0 for i > j + 1.',
          },
        },
        {
          text: {
            ro: 'Din QᵀQ = I rezultă RᵀR = BᵀB. Coloanele i și j ale lui B nu au nicio linie comună dacă j > i + 1, deci elementul (i, j) al lui BᵀB este atunci 0.',
            en: 'From QᵀQ = I it follows that RᵀR = BᵀB. Columns i and j of B have no row in common if j > i + 1, so entry (i, j) of BᵀB is then 0.',
          },
          formula: '\\sum_{k=1}^{i} r_{ki}\\, r_{kj} = \\sum_{k=1}^{n} b_{ki}\\, b_{kj} = 0 \\quad (j > i + 1)',
        },
        {
          text: {
            ro: 'Liniile lui R se iau pe rând. Pentru k < i < j − 1, r_kj este 0, pentru că linia k a fost deja tratată. Din suma de mai sus rămâne r_ii r_ij = 0, iar r_ii este nenul, pentru că R este nesingulară odată cu B. Deci r_ij = 0. Pentru j = i + 1 același calcul dă formula lui r_(k,k+1).',
            en: 'The rows of R are taken in turn. For k < i < j − 1, r_kj is 0, because row k has already been treated. From the sum above what is left is r_ii r_ij = 0, and r_ii is nonzero, because R is nonsingular together with B. Hence r_ij = 0. For j = i + 1 the same computation gives the formula of r_(k,k+1).',
          },
          formula: 'r_{ij} = 0 \\quad (j > i + 1)',
        },
        {
          text: {
            ro: 'Fie W = R⁻¹, tot superior triunghiulară. Din Q = BW, elementul q_ij are doar termenii cu k = i − 1 și k = i, iar w_kj este 0 pentru k > j. Dacă i > j + 1, amândoi sunt 0.',
            en: 'Let W = R⁻¹, upper triangular too. From Q = BW, the entry q_ij has only the terms with k = i − 1 and k = i, and w_kj is 0 for k > j. If i > j + 1, both are 0.',
          },
          formula: 'q_{ij} = \\sum_{k=1}^{n} b_{ik}\\, w_{kj}, \\qquad q_{ij} = 0 \\quad (i > j + 1)',
        },
      ],
      are: [{ factor: 'Q', natura: 'hessenberg' }, { factor: 'R', natura: 'bidiagonalaSup' }],
      exemplu: { A: CU_NORMA_5.A, rezultat: { Q: CU_NORMA_5.Q, R: CU_NORMA_5.R } },
    },
    {
      operatie: 'qr',
      din: 'bidiagonalaInf',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă B este inferior bidiagonală și nesingulară, factorul Q din B = QR nu este, în general, inferior bidiagonal.',
        en: 'If B is lower bidiagonal and nonsingular, the factor Q of B = QR is not, in general, lower bidiagonal.',
      },
      motiv: {
        ro: 'O matrice ortogonală cu zerouri deasupra diagonalei este diagonală: inversa ei are și ea zerouri deasupra, dar este egală cu transpusa, care le are sub diagonală. Dacă Q ar fi așa, B = QR ar avea zerouri și sub diagonală, ca R. Așadar, numai când B este diagonală, factorul Q iese inferior bidiagonal.',
        en: 'An orthogonal matrix with zeros above the diagonal is diagonal: its inverse has zeros above it too, but it equals the transpose, which has them below the diagonal. If Q were like that, B = QR would have zeros below the diagonal too, like R. Hence only when B is diagonal does the factor Q come out lower bidiagonal.',
      },
      nuAre: { factor: 'Q', natura: 'bidiagonalaInf' },
      exemplu: { A: CU_NORMA_5.A, rezultat: { Q: CU_NORMA_5.Q, R: CU_NORMA_5.R } },
    },
    {
      operatie: 'pasQR',
      din: 'bidiagonalaSup',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă B este superior bidiagonală și nesingulară, matricea RQ dată de un pas QR (B = QR, apoi RQ) este superior bidiagonală, cu aceeași diagonală ca B.',
        en: 'If B is upper bidiagonal and nonsingular, the matrix RQ given by a QR step (B = QR, then RQ) is upper bidiagonal, with the same diagonal as B.',
      },
      formula: '(RQ)_{ii} = b_{ii}, \\quad |(RQ)_{ij}| = |b_{ij}|',
      motiv: {
        ro: 'Q este diagonală, cu 1 sau −1 pe diagonală, iar R = QB, deci RQ = QBQ: elementul (i, j) este b_ij înmulțit cu semnele q_ii și q_jj. Pe diagonală același semn apare de două ori și dispare.',
        en: 'Q is diagonal, with 1 or −1 on the diagonal, and R = QB, so RQ = QBQ: entry (i, j) is b_ij times the signs q_ii and q_jj. On the diagonal the same sign appears twice and vanishes.',
      },
      are: [{ natura: 'bidiagonalaSup' }],
    },
    {
      operatie: 'pasQR',
      din: 'bidiagonalaInf',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă B este inferior bidiagonală și nesingulară, matricea RQ dată de un pas QR este superior Hessenberg.',
        en: 'If B is lower bidiagonal and nonsingular, the matrix RQ given by a QR step is upper Hessenberg.',
      },
      formula: '(RQ)_{ij} = \\sum_{k=1}^{n} r_{ik}\\, q_{kj}',
      motiv: {
        ro: 'R este superior triunghiulară, deci r_ik este 0 pentru k < i, iar Q este superior Hessenberg, deci q_kj este 0 pentru k > j + 1. Dacă i > j + 1, nu rămâne niciun termen.',
        en: 'R is upper triangular, so r_ik is 0 for k < i, and Q is upper Hessenberg, so q_kj is 0 for k > j + 1. If i > j + 1, no term is left.',
      },
      are: [{ natura: 'hessenberg' }],
    },
    {
      operatie: 'pasQR',
      din: 'bidiagonalaInf',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă B este inferior bidiagonală și nesingulară, matricea RQ dată de un pas QR nu este, în general, inferior bidiagonală: se poate umple deasupra diagonalei.',
        en: 'If B is lower bidiagonal and nonsingular, the matrix RQ given by a QR step is not, in general, lower bidiagonal: it can fill in above the diagonal.',
      },
      motiv: {
        ro: 'Din forma lui Q și a lui R ies zerouri doar sub prima subdiagonală a produsului RQ; deasupra diagonalei nu le mai cere nimic. Valorile proprii ale lui B, care stau pe diagonala ei, sunt și ale lui RQ, dar în general nu mai stau pe diagonală: în exemplu ele sunt 3 și 5.',
        en: 'The shapes of Q and R give zeros only below the first subdiagonal of the product RQ; above the diagonal nothing asks for them any more. The eigenvalues of B, which stand on its diagonal, are those of RQ too, but in general they are no longer on the diagonal: in the example they are 3 and 5.',
      },
      nuAre: { natura: 'bidiagonalaInf' },
      exemplu: { A: CU_NORMA_5.A, rezultat: { X: CU_NORMA_5.RQ } },
    },
  ],
  faraAfirmatie: {
    ldlt: {
      ro: 'Factorizarea LDLᵀ cere o matrice simetrică, iar una bidiagonală și simetrică este diagonală.',
      en: 'The LDLᵀ factorization asks for a symmetric matrix, and a bidiagonal and symmetric one is diagonal.',
    },
    cholesky: {
      ro: 'Factorizarea Cholesky cere o matrice simetrică și pozitiv definită, iar una bidiagonală și simetrică este diagonală.',
      en: 'The Cholesky factorization asks for a symmetric and positive definite matrix, and a bidiagonal and symmetric one is diagonal.',
    },
  },

  fapte: [
    {
      ce: 'memorie',
      text: {
        ro: 'O matrice inferior sau superior bidiagonală de ordin n are cel mult 2n − 1 elemente nenule, deci se poate memora în doi vectori: diagonala, de lungime n, și cea de lângă ea, de lungime n − 1.',
        en: 'A lower or upper bidiagonal matrix of order n has at most 2n − 1 nonzero entries, so it can be stored in two vectors: the diagonal, of length n, and the one next to it, of length n − 1.',
      },
      motiv: {
        ro: 'Diagonala are n elemente, iar cea de sub ea sau de deasupra ei are n − 1.',
        en: 'The diagonal has n entries, and the one below it or above it has n − 1.',
      },
      numere: {
        '2n − 1': (n) => pozitii(n, peDoua),
        n: (n) => pozitii(n, (i, j) => i === j),
      },
      proba: (B) => B.flat().filter((x) => x !== 0).length <= 2 * B.length - 1,
      sursa: [{ doc: 'slide', curs: 'VI', titlu: 'Algoritmul DVS - reducerea la forma bidiagonala' }],
    },
    {
      ce: 'produsVector',
      text: {
        ro: 'Produsul y = Bx dintre o matrice inferior sau superior bidiagonală B și un vector x costă 3n − 2 flopi, față de 2n² − n la o matrice plină.',
        en: 'The product y = Bx of a lower or upper bidiagonal matrix B and a vector x takes 3n − 2 flops, against 2n² − n for a full matrix.',
      },
      motiv: {
        ro: 'O linie cu două elemente cere două înmulțiri și o adunare. O singură linie are un singur element, prima sau ultima, și cere o înmulțire.',
        en: 'A row with two entries takes two multiplications and one addition. A single row has only one entry, the first or the last, and takes one multiplication.',
      },
      numere: {
        '3n − 2': (n) => suma(1, n, (i) => 2 * pozitii(n, (a, j) => a === i && peDoua(i, j)) - 1),
        '2n² − n': (n) => suma(1, n, () => n + (n - 1)),
      },
    },
    {
      ce: 'determinant',
      text: {
        ro: 'Determinantul unei matrice inferior sau superior bidiagonale este produsul elementelor de pe diagonală, deci matricea este nesingulară exact când niciunul dintre ele nu este 0.',
        en: 'The determinant of a lower or upper bidiagonal matrix is the product of the entries on the diagonal, so the matrix is nonsingular exactly when none of them is 0.',
      },
      formula: '\\det B = \\prod_{i=1}^{n} b_{ii}',
      motiv: {
        ro: 'B este și triunghiulară, iar determinantul oricărei matrice triunghiulare este produsul diagonalei: dezvoltat după linia sau coloana cu un singur element, din capătul diagonalei, lasă o matrice de același fel, cu o linie și o coloană mai puțin.',
        en: 'B is triangular too, and the determinant of every triangular matrix is the product of the diagonal: expanded along the row or the column with a single entry, at the end of the diagonal, it leaves a matrix of the same kind, with one row and one column less.',
      },
      notiune: 'triunghiulara',
      proba: (B) => are('nesingulara', B) === B.every((l, i) => l[i] !== 0),
    },
    {
      ce: 'valoriProprii',
      text: {
        ro: 'Valorile proprii ale unei matrice inferior sau superior bidiagonale sunt elementele de pe diagonală, oricare ar fi cele de lângă ea.',
        en: 'The eigenvalues of a lower or upper bidiagonal matrix are the entries on the diagonal, whatever the ones next to it are.',
      },
      formula: '\\det(B - \\lambda I) = \\prod_{i=1}^{n} (b_{ii} - \\lambda)',
      semne: () => ({ '\\lambda': 0.5 }),
      motiv: {
        ro: 'B − λI este bidiagonală odată cu B și are pe diagonală b_ii − λ, deci determinantul ei este 0 exact când λ este unul dintre elementele b_ii.',
        en: 'B − λI is bidiagonal together with B and has b_ii − λ on the diagonal, so its determinant is 0 exactly when λ is one of the entries b_ii.',
      },
      notiune: 'proprii_triunghiulara',
    },
    {
      ce: 'dvs',
      text: {
        ro: 'Dacă B este inferior sau superior bidiagonală, BᵀB este tridiagonală și simetrică. Radicalii valorilor ei proprii sunt valorile singulare ale lui B. Când B are numai elemente nenule pe cele două diagonale, ele sunt distincte.',
        en: 'If B is lower or upper bidiagonal, BᵀB is tridiagonal and symmetric. The square roots of its eigenvalues are the singular values of B. When B has only nonzero entries on the two diagonals, they are distinct.',
      },
      motiv: {
        ro: 'Elementul (i, j) al lui BᵀB este produsul scalar al coloanelor i și j ale lui B. Două coloane vecine se întâlnesc pe o singură linie, iar două mai depărtate pe niciuna. Lângă diagonală rămâne deci un singur produs: b_ii b_(i,i+1) la una superior bidiagonală și b_(i+1,i) b_(i+1,i+1) la una inferior bidiagonală. Dacă toate aceste produse sunt nenule, BᵀB este ireductibilă, iar valorile ei proprii sunt distincte. La calcul BᵀB nu se formează, ci se lucrează direct cu B.',
        en: 'Entry (i, j) of BᵀB is the dot product of columns i and j of B. Two neighbouring columns meet in a single row, and two that are further apart in none. So next to the diagonal a single product is left: b_ii b_(i,i+1) for an upper bidiagonal one and b_(i+1,i) b_(i+1,i+1) for a lower bidiagonal one. If all these products are nonzero, BᵀB is irreducible, and its eigenvalues are distinct. In the computation BᵀB is not formed; one works directly with B.',
      },
      demonstratie: [
        {
          text: {
            ro: 'De demonstrat: dacă B este inferior sau superior bidiagonală și are numai elemente nenule pe cele două diagonale, valorile singulare ale lui B sunt distincte.',
            en: 'To prove: if B is lower or upper bidiagonal and has only nonzero entries on the two diagonals, the singular values of B are distinct.',
          },
        },
        {
          text: {
            ro: 'Fie λ o valoare proprie a lui BᵀB. Fără prima linie și fără ultima coloană, BᵀB − λI este superior triunghiulară, iar pe diagonală are elementele lui BᵀB aflate imediat sub diagonala principală, toate nenule. Este deci o matrice nesingulară de ordin n − 1, așa că rangul lui BᵀB − λI este cel puțin n − 1.',
            en: 'Let λ be an eigenvalue of BᵀB. Without the first row and without the last column, BᵀB − λI is upper triangular, and on its diagonal it has the entries of BᵀB right below the main diagonal, all of them nonzero. So it is a nonsingular matrix of order n − 1, and the rank of BᵀB − λI is at least n − 1.',
          },
          formula: '(B^T B)_{ij} = 0 \\quad (i > j + 1)',
        },
        {
          text: {
            ro: 'Vectorii proprii ai lui λ sunt soluțiile nenule ale sistemului (BᵀB − λI)x = 0, deci sunt toți pe o singură dreaptă. Dar o matrice simetrică are atâția vectori proprii independenți cât este ordinul ei, deci BᵀB are tot atâtea valori proprii diferite. Valorile singulare, radicalii lor, sunt și ele diferite.',
            en: 'The eigenvectors of λ are the nonzero solutions of the system (BᵀB − λI)x = 0, so they all lie on a single line. But a symmetric matrix has as many independent eigenvectors as its order, so BᵀB has just as many different eigenvalues. The singular values, their square roots, are different too.',
          },
        },
      ],
      notiune: 'tridiagonala_jtj',
      proba: (B) => {
        const G = calculeaza('produs', calculeaza('transpusa', B)!.X!, B)!.X!
        const v = patrate(B)
        const pline = ['bidiagonalaInf', 'bidiagonalaSup'].some((id) => are(id, B)) && B.every((l, i) => l[i] !== 0 && (i === 0 || l[i - 1] !== 0 || B[i - 1][i] !== 0))
        return are('tridiagonala', G) && are('simetrica', G) && (!pline || v.every((x, i) => i === 0 || Math.sqrt(Math.max(0, x)) - Math.sqrt(Math.max(0, v[i - 1])) > 1e-9))
      },
    },
    {
      ce: 'sistem',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă B este inferior sau superior bidiagonală și nesingulară, un sistem Bx = g se rezolvă prin substituție în 3n − 2 flopi, față de n² la o matrice triunghiulară plină. Când B este superior bidiagonală, algoritmul este UTRISb, cu o singură diagonală deasupra celei principale.',
        en: 'If B is lower or upper bidiagonal and nonsingular, a system Bx = g is solved by substitution in 3n − 2 flops, against n² for a full triangular matrix. When B is upper bidiagonal, the algorithm is UTRISb, with a single diagonal above the main one.',
      },
      motiv: {
        ro: 'La una inferior bidiagonală, prima ecuație dă x_1 cu o împărțire, iar fiecare dintre celelalte, x_i = (g_i − b_(i,i−1) x_(i−1))/b_ii, cere o înmulțire, o scădere și o împărțire. La una superior bidiagonală se pornește de la ultima ecuație. Elementele diagonalei sunt nenule, pentru că B este nesingulară.',
        en: 'For a lower bidiagonal one, the first equation gives x_1 with one division, and each of the others, x_i = (g_i − b_(i,i−1) x_(i−1))/b_ii, takes one multiplication, one subtraction and one division. For an upper bidiagonal one the start is from the last equation. The entries of the diagonal are nonzero, because B is nonsingular.',
      },
      numere: {
        '3n − 2': (n) => 1 + suma(2, n, () => 1 + 1 + 1),
        'n²': (n) => suma(1, n, (i) => i - 1 + (i - 1) + 1),
      },
      notiune: 'substitutie',
      sursa: [{ doc: 'carte', loc: 'Problema 1.24' }],
    },
    {
      ce: 'altul',
      titlu: { ro: 'Legătura cu matricele triunghiulare și tridiagonale', en: 'The link with triangular and tridiagonal matrices' },
      text: {
        ro: 'O matrice este inferior bidiagonală exact când este inferior triunghiulară și tridiagonală, și este superior bidiagonală exact când este superior triunghiulară și tridiagonală.',
        en: 'A matrix is lower bidiagonal exactly when it is lower triangular and tridiagonal, and it is upper bidiagonal exactly when it is upper triangular and tridiagonal.',
      },
      motiv: {
        ro: 'O matrice tridiagonală are zerouri în afara a trei diagonale; dacă este și triunghiulară, una dintre cele două de lângă diagonala principală este și ea nulă.',
        en: 'A tridiagonal matrix has zeros off three diagonals; if it is triangular too, one of the two next to the main diagonal is zero as well.',
      },
      proba: (B) => are('tridiagonala', B) && (are('inferior', B) || are('superior', B)),
    },
  ],
}

export default tip

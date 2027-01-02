import { are, rang } from '../natura'
import type { Conditie, Matrice, TipMatrice } from './_forma'
import { calculeaza } from './_operatii'

const suma = (deLa: number, panaLa: number, f: (k: number) => number): number => {
  let s = 0
  for (let k = deLa; k <= panaLa; k++) s += f(k)
  return s
}
const normaInf = (A: Matrice): number => Math.max(...A.map((l) => l.reduce((s, x) => s + Math.abs(x), 0)))
const inParti = (A: Matrice, p: number): Matrice => A.map((l) => l.map((x) => x / p))
// 1 pe diagonală și −1 deasupra ei
const cuMinusUnu = (n: number): Matrice => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : i < j ? -1 : 0)))

const DE_ACEEASI_PARTE: Conditie = {
  spus: { ro: 'T și S au zerourile de aceeași parte a diagonalei', en: 'T and S have their zeros on the same side of the diagonal' },
  tine: (A, B) => ['inferior', 'superior'].some((id) => are(id, A) && are(id, B!)),
}
const CU_ELEMENTE_SUB_DIAGONALA: Conditie = {
  spus: { ro: 'sub diagonală T are elemente nenule', en: 'below the diagonal T has nonzero entries' },
  tine: (A) => A.some((l, i) => l.slice(0, i).some((x) => x !== 0)),
}
const CU_MINUS_UNU: Conditie = { spus: { ro: 'cu 1 pe diagonală și −1 deasupra ei', en: 'with 1 on the diagonal and −1 above it' }, tine: (A) => A.every((l, i) => l.every((x, j) => x === cuMinusUnu(A.length)[i][j])) }
const SIMETRICA_SAU_ORTOGONALA: Conditie = { spus: { ro: 'simetrică sau ortogonală', en: 'symmetric or orthogonal' }, tine: (A) => are('simetrica', A) || are('ortogonala', A) }

// Una inferior triunghiulară al cărei Q are doar numere cu o zecimală: prima coloană are norma 5.
const CU_NORMA_5 = { A: [[3, 0], [4, 5]], Q: [[0.6, -0.8], [0.8, 0.6]], R: [[5, 4], [0, 3]], RQ: [[6.2, -1.6], [2.4, 1.8]] }
// Una inferior triunghiulară unitate, de numere întregi, al cărei Q are doar treimi: prima coloană are norma 3.
const CU_NORMA_3 = { A: [[1, 0, 0], [2, 1, 0], [2, 2, 1]], Q: inParti([[1, -2, 2], [2, -1, -2], [2, 2, 1]], 3), R: inParti([[9, 6, 2], [0, 3, 2], [0, 0, 1]], 3), RQ: inParti([[25, -20, 8], [10, 1, -4], [2, 2, 1]], 9) }

const tip: TipMatrice = {
  id: 'triunghiulara',
  ordine: 20,
  titlu: { ro: 'Matrice triunghiulară', en: 'Triangular matrix' },
  definitie: {
    ro: 'Doar zerouri deasupra diagonalei sau sub ea.',
    en: 'Only zeros above the diagonal or below it.',
  },
  naturi: ['inferior', 'superior', 'triunghiularaUnitate'],
  tipul: ['inferior', 'superior', 'triunghiularaUnitate'],
  feluri: {
    inferior: { ro: 'inferior', en: 'lower' },
    superior: { ro: 'superior', en: 'upper' },
    triunghiularaUnitate: { ro: 'unitate', en: 'unit' },
  },
  confirmare: {
    inferior: {
      ro: '{0} este inferior triunghiulară: deasupra diagonalei sunt doar zerouri.',
      en: '{0} is lower triangular: above the diagonal there are only zeros.',
    },
    superior: {
      ro: '{0} este superior triunghiulară: sub diagonală sunt doar zerouri.',
      en: '{0} is upper triangular: below the diagonal there are only zeros.',
    },
    triunghiularaUnitate: {
      ro: '{0} este triunghiulară unitate: are 1 pe diagonală și doar zerouri de o parte a ei.',
      en: '{0} is unit triangular: it has 1 on the diagonal and only zeros on one side of it.',
    },
  },
  litere: { A: 'T', B: 'S' },
  notatie: {
    ro: 'T și S sunt matrice triunghiulare de ordin n, cu elementele t_ij și s_ij. Dacă T este inferior triunghiulară, t_ij = 0 pentru i < j, deci are doar zerouri deasupra diagonalei. Dacă este superior triunghiulară, t_ij = 0 pentru i > j, deci are doar zerouri sub diagonală. Dacă este triunghiulară unitate, este de unul dintre aceste două feluri și are 1 pe toată diagonala. T[k] este submatricea lider principală de ordin k, din primele k linii și k coloane ale lui T, iar I este matricea unitate. Aici matricele de acest tip sunt pătrate; aceleași zerouri definesc tipul și pentru o matrice cu m linii și n coloane.',
    en: 'T and S are triangular matrices of order n, with entries t_ij and s_ij. If T is lower triangular, t_ij = 0 for i < j, so it has only zeros above the diagonal. If it is upper triangular, t_ij = 0 for i > j, so it has only zeros below the diagonal. If it is unit triangular, it is of one of these two kinds and has 1 on the whole diagonal. T[k] is the leading principal submatrix of order k, made of the first k rows and k columns of T, and I is the identity matrix. Here the matrices of this type are square; the same zeros define the type for a matrix with m rows and n columns too.',
  },
  rost: {
    ro: 'Un sistem cu o matrice triunghiulară nesingulară se rezolvă direct: una dintre ecuații are o singură necunoscută, următoarea o are pe aceea și încă una nouă, și așa mai departe. De aceea metodele pentru un sistem oarecare îl aduc întâi la sisteme triunghiulare. Eliminarea gaussiană, după ce așază liniile în ordinea potrivită, scrie matricea ca un produs LU, cu L inferior triunghiulară, cu 1 pe diagonală, și U superior triunghiulară. Factorizarea Cholesky scrie o matrice simetrică și pozitiv definită ca LLᵀ. Factorizarea QR dă, cu reflectori, un factor R superior triunghiular, din care se rezolvă problema celor mai mici pătrate. Odată găsiți factorii L și U, fiecare sistem nou cu aceeași matrice cere doar două substituții, împreună aproximativ 2n² flopi. Și la calculul valorilor proprii ținta este o formă triunghiulară: forma Schur a unei matrice este superior triunghiulară, cu numere complexe când valorile proprii sunt complexe, iar valorile proprii se citesc pe diagonala ei.',
    en: 'A system with a nonsingular triangular matrix is solved directly: one of the equations has a single unknown, the next has that one and one new unknown, and so on. This is why the methods for a general system first bring it to triangular systems. Gaussian elimination, after putting the rows in a suitable order, writes the matrix as a product LU, with L lower triangular, with 1 on the diagonal, and U upper triangular. The Cholesky factorization writes a symmetric and positive definite matrix as LLᵀ. The QR factorization gives, with reflectors, an upper triangular factor R, from which the least squares problem is solved. Once the factors L and U are found, every new system with the same matrix takes only two substitutions, together about 2n² flops. When computing eigenvalues the target is a triangular form too: the Schur form of a matrix is upper triangular, with complex numbers when the eigenvalues are complex, and the eigenvalues are read on its diagonal.',
  },
  notiuni: ['substitutie', 'inversa_triunghiulara', 'produs_triunghiulare', 'proprii_triunghiulara', 'eliminare', 'factorizare', 'cholesky', 'factorizare_qr', 'forma_schur', 'rezolvitori'],

  afirmatii: [
    {
      operatie: 'transpusa',
      text: {
        ro: 'Transpusa unei matrice inferior triunghiulare este superior triunghiulară, iar transpusa uneia superior triunghiulare este inferior triunghiulară.',
        en: 'The transpose of a lower triangular matrix is upper triangular, and the transpose of an upper triangular one is lower triangular.',
      },
      motiv: {
        ro: 'Elementul (i, j) al lui Tᵀ este t_ji, deci fiecare zero trece în poziția oglindită față de diagonală: cele de deasupra ajung sub ea, iar cele de sub ea ajung deasupra.',
        en: 'Entry (i, j) of Tᵀ is t_ji, so every zero goes to the mirrored position with respect to the diagonal: those above it end up below, and those below it end up above.',
      },
      are: [{ din: 'inferior', natura: 'superior' }, { din: 'superior', natura: 'inferior' }],
    },
    {
      operatie: 'transpusa',
      din: 'triunghiularaUnitate',
      text: {
        ro: 'Transpusa unei matrice triunghiulare unitate este tot triunghiulară unitate, cu zerourile de cealaltă parte.',
        en: 'The transpose of a unit triangular matrix is unit triangular too, with the zeros on the other side.',
      },
      motiv: {
        ro: 'Zerourile trec de cealaltă parte a diagonalei, iar elementele de pe diagonală rămân pe loc, deci sunt tot 1.',
        en: 'The zeros go to the other side of the diagonal, and the entries on the diagonal stay in place, so they are still 1.',
      },
      are: [{ natura: 'triunghiularaUnitate' }],
    },
    {
      operatie: 'suma',
      text: {
        ro: 'Suma a două matrice inferior triunghiulare este inferior triunghiulară, iar suma a două matrice superior triunghiulare este superior triunghiulară.',
        en: 'The sum of two lower triangular matrices is lower triangular, and the sum of two upper triangular matrices is upper triangular.',
      },
      motiv: {
        ro: 'Unde amândouă matricele au 0, amândoi termenii sumei t_ij + s_ij sunt 0.',
        en: 'Where both matrices have 0, both terms of the sum t_ij + s_ij are 0.',
      },
      are: [{ din: 'inferior', natura: 'inferior' }, { din: 'superior', natura: 'superior' }],
      sursa: [{ doc: 'carte', loc: 'secțiunea 1.6' }],
    },
    {
      operatie: 'suma',
      din: 'triunghiularaUnitate',
      text: {
        ro: 'Suma a două matrice triunghiulare unitate nu este, în general, triunghiulară unitate: pe diagonală are 2.',
        en: 'The sum of two unit triangular matrices is not, in general, unit triangular: it has 2 on the diagonal.',
      },
      formula: '(T + S)_{ii} = 2',
      motiv: {
        ro: 'Pe diagonală se adună 1 cu 1. Dacă T și S au zerourile de aceeași parte, suma rămâne măcar triunghiulară; dacă una este inferior triunghiulară, iar cealaltă superior triunghiulară, se poate umple de amândouă părțile diagonalei.',
        en: 'On the diagonal 1 is added to 1. If T and S have their zeros on the same side, the sum at least stays triangular; if one is lower triangular and the other upper triangular, it can fill in on both sides of the diagonal.',
      },
      nuAre: { natura: 'triunghiularaUnitate' },
      exemplu: { A: [[1, 0], [1, 1]], B: [[1, 0], [1, 1]], rezultat: { X: [[2, 0], [2, 2]] } },
    },
    {
      operatie: 'suma',
      din: 'inferior',
      cu: { natura: 'superior', litera: 'W' },
      text: {
        ro: 'Suma T + W dintre o matrice inferior triunghiulară T și una superior triunghiulară W nu este, în general, inferior triunghiulară.',
        en: 'The sum T + W of a lower triangular matrix T and an upper triangular one W is not, in general, lower triangular.',
      },
      motiv: {
        ro: 'Deasupra diagonalei suma are elementele lui W, iar sub ea pe ale lui T. Deci este inferior triunghiulară numai când W este diagonală, și superior triunghiulară numai când T este diagonală.',
        en: 'Above the diagonal the sum has the entries of W, and below it those of T. So it is lower triangular only when W is diagonal, and upper triangular only when T is diagonal.',
      },
      nuAre: { natura: 'inferior' },
      exemplu: { A: [[1, 0], [1, 1]], B: [[1, 1], [0, 1]], rezultat: { X: [[2, 1], [1, 2]] } },
    },
    {
      operatie: 'produs',
      text: {
        ro: 'Produsul a două matrice inferior triunghiulare este inferior triunghiular, iar produsul a două matrice superior triunghiulare este superior triunghiular. Diagonala produsului se obține înmulțind diagonalele element cu element.',
        en: 'The product of two lower triangular matrices is lower triangular, and the product of two upper triangular matrices is upper triangular. The diagonal of the product is obtained by multiplying the diagonals entry by entry.',
      },
      formula: '(TS)_{ij} = \\sum_{k=\\min(i, j)}^{\\max(i, j)} t_{ik}\\, s_{kj}, \\quad (TS)_{ii} = t_{ii}\\, s_{ii}',
      motiv: {
        ro: 'La două matrice inferior triunghiulare, t_ik este 0 pentru k > i, iar s_kj este 0 pentru k < j. Rămân deci doar termenii cu j ≤ k ≤ i: niciunul pentru i < j și unul singur, t_ii s_ii, pentru i = j. La două superior triunghiulare rămân cei cu i ≤ k ≤ j, deci niciunul pentru i > j.',
        en: 'For two lower triangular matrices, t_ik is 0 for k > i, and s_kj is 0 for k < j. So only the terms with j ≤ k ≤ i are left: none for i < j and a single one, t_ii s_ii, for i = j. For two upper triangular ones those with i ≤ k ≤ j are left, so none for i > j.',
      },
      are: [{ din: 'inferior', natura: 'inferior' }, { din: 'superior', natura: 'superior' }],
      exemplu: { A: [[1, 0], [2, 3]], B: [[4, 0], [5, 6]], rezultat: { X: [[4, 0], [23, 18]] } },
      notiune: 'produs_triunghiulare',
      sursa: [
        { doc: 'slide', curs: 'II', titlu: 'Matrice in R^(m×n)' },
        { doc: 'carte', loc: 'Propoziția 1.2' },
      ],
    },
    {
      operatie: 'produs',
      din: 'triunghiularaUnitate',
      daca: [DE_ACEEASI_PARTE],
      text: {
        ro: 'Dacă T și S sunt triunghiulare unitate, iar T și S au zerourile de aceeași parte a diagonalei, produsul lor este tot triunghiular unitate.',
        en: 'If T and S are unit triangular, and T and S have their zeros on the same side of the diagonal, their product is unit triangular too.',
      },
      formula: '(TS)_{ii} = 1',
      motiv: {
        ro: 'Produsul are zerourile de aceeași parte, ca la orice două matrice triunghiulare de același fel, iar pe diagonală are t_ii s_ii = 1 · 1 = 1. Dacă una este inferior triunghiulară, iar cealaltă superior triunghiulară, produsul nu mai este, în general, triunghiular.',
        en: 'The product has its zeros on the same side, as for any two triangular matrices of the same kind, and on the diagonal it has t_ii s_ii = 1 · 1 = 1. If one is lower triangular and the other upper triangular, the product is in general no longer triangular.',
      },
      are: [{ natura: 'triunghiularaUnitate' }],
      sursa: [{ doc: 'carte', loc: 'Propoziția 1.2' }],
    },
    {
      operatie: 'produs',
      din: 'inferior',
      cu: { natura: 'superior', litera: 'W' },
      text: {
        ro: 'Produsul dintre o matrice inferior triunghiulară T și una superior triunghiulară W, în oricare ordine, nu este, în general, inferior triunghiular: colțul din dreapta sus se poate umple.',
        en: 'The product of a lower triangular matrix T and an upper triangular one W, in either order, is not, in general, lower triangular: the upper right corner can fill in.',
      },
      formula: '(TW)_{1n} = t_{11}\\, w_{1n}, \\quad (WT)_{1n} = w_{1n}\\, t_{nn}',
      motiv: {
        ro: 'Prima linie a lui T are nenul cel mult pe t_11, iar ultima ei coloană cel mult pe t_nn, deci din suma care dă elementul (1, n) rămâne un singur termen. Când T este nesingulară, iar elementul din colțul din dreapta sus al lui W este nenul, și acest termen este nenul.',
        en: 'The first row of T has at most t_11 nonzero, and its last column at most t_nn, so from the sum that gives entry (1, n) a single term is left. When T is nonsingular and the entry in the upper right corner of W is nonzero, this term is nonzero too.',
      },
      nuAre: { natura: 'inferior' },
      exemplu: {
        A: [[1, 0], [1, 1]],
        B: [[1, 1], [0, 1]],
        rezultat: { X: [[1, 1], [1, 2]] },
        text: { ro: 'Este TW, ca la o factorizare LU citită invers. În ordinea cealaltă, WT = [2 1; 1 1].', en: 'This is TW, like an LU factorization read backwards. In the other order, WT = [2 1; 1 1].' },
      },
      sursa: [{ doc: 'carte', loc: 'Problema 1.16' }],
    },
    {
      operatie: 'produs',
      din: 'superior',
      cu: { natura: 'inferior', litera: 'W' },
      text: {
        ro: 'Produsul dintre o matrice superior triunghiulară T și una inferior triunghiulară W, în oricare ordine, nu este, în general, superior triunghiular: colțul din stânga jos se poate umple.',
        en: 'The product of an upper triangular matrix T and a lower triangular one W, in either order, is not, in general, upper triangular: the lower left corner can fill in.',
      },
      formula: '(TW)_{n1} = t_{nn}\\, w_{n1}, \\quad (WT)_{n1} = w_{n1}\\, t_{11}',
      motiv: {
        ro: 'Ultima linie a lui T are nenul cel mult pe t_nn, iar prima ei coloană cel mult pe t_11, deci din suma care dă elementul (n, 1) rămâne un singur termen. Când T este nesingulară, iar elementul din colțul din stânga jos al lui W este nenul, și acest termen este nenul.',
        en: 'The last row of T has at most t_nn nonzero, and its first column at most t_11, so from the sum that gives entry (n, 1) a single term is left. When T is nonsingular and the entry in the lower left corner of W is nonzero, this term is nonzero too.',
      },
      nuAre: { natura: 'superior' },
      exemplu: {
        A: [[1, 1], [0, 1]],
        B: [[1, 0], [1, 1]],
        rezultat: { X: [[2, 1], [1, 1]] },
        text: { ro: 'Este TW. În ordinea cealaltă, WT = [1 1; 1 2].', en: 'This is TW. In the other order, WT = [1 1; 1 2].' },
      },
      sursa: [{ doc: 'carte', loc: 'Problema 1.16' }],
    },
    {
      operatie: 'inversa',
      daca: ['nesingulara'],
      text: {
        ro: 'Inversa unei matrice inferior triunghiulare nesingulare este inferior triunghiulară, iar inversa uneia superior triunghiulare nesingulare este superior triunghiulară. Pe diagonală are numerele 1/t_ii.',
        en: 'The inverse of a nonsingular lower triangular matrix is lower triangular, and the inverse of a nonsingular upper triangular one is upper triangular. On the diagonal it has the numbers 1/t_ii.',
      },
      formula: '(T^{-1})_{ii} = \\frac{1}{t_{ii}}',
      motiv: {
        ro: 'Coloana j a inversei este soluția x a sistemului Tx = e_j, unde e_j are 1 pe linia j și 0 în rest. La T inferior triunghiulară, prima ecuație dă x_1 = 0, a doua x_2 = 0, și așa mai departe până la linia j − 1: deasupra diagonalei inversa are doar zerouri, iar ecuația j rămâne t_jj x_j = 1. La T superior triunghiulară se întâmplă același lucru pornind de la ultima ecuație. Împărțirile se pot face, pentru că o matrice triunghiulară nesingulară nu are niciun 0 pe diagonală.',
        en: 'Column j of the inverse is the solution x of the system Tx = e_j, where e_j has 1 in row j and 0 elsewhere. For T lower triangular, the first equation gives x_1 = 0, the second x_2 = 0, and so on up to row j − 1: above the diagonal the inverse has only zeros, and equation j becomes t_jj x_j = 1. For T upper triangular the same happens starting from the last equation. The divisions are possible, because a nonsingular triangular matrix has no 0 on the diagonal.',
      },
      are: [{ din: 'inferior', natura: 'inferior' }, { din: 'superior', natura: 'superior' }],
      exemplu: { A: [[2, 0], [1, 1]], rezultat: { X: [[0.5, 0], [-0.5, 1]] } },
      notiune: 'inversa_triunghiulara',
      sursa: [{ doc: 'slide', curs: 'II', titlu: 'Inversarea matricelor triunghiulare' }],
    },
    {
      operatie: 'inversa',
      din: 'triunghiularaUnitate',
      text: {
        ro: 'Orice matrice triunghiulară unitate are inversă, iar inversa ei este tot triunghiulară unitate, cu zerourile de aceeași parte.',
        en: 'Every unit triangular matrix has an inverse, and its inverse is unit triangular too, with the zeros on the same side.',
      },
      motiv: {
        ro: 'Determinantul ei este produsul elementelor de pe diagonală, adică 1, deci este nesingulară. Inversa este triunghiulară de același fel și are pe diagonală numerele 1/t_ii = 1.',
        en: 'Its determinant is the product of the entries on the diagonal, that is 1, so it is nonsingular. The inverse is triangular of the same kind and has the numbers 1/t_ii = 1 on its diagonal.',
      },
      are: [{ natura: 'triunghiularaUnitate' }],
      proba: ({ A, da: { X } }) => ['inferior', 'superior'].every((id) => are(id, A) === are(id, X!)),
      exemplu: { A: [[1, 0, 0], [2, 1, 0], [3, 4, 1]], rezultat: { X: [[1, 0, 0], [-2, 1, 0], [5, -4, 1]] } },
    },
    {
      operatie: 'G',
      din: 'superior',
      daca: ['lider'],
      text: {
        ro: 'Dacă T este superior triunghiulară și submatricele ei lider principale T[1], ..., T[n−1] sunt nesingulare, eliminarea fără pivotare nu are ce anula: L este matricea unitate, iar U este superior triunghiulară, chiar T.',
        en: 'If T is upper triangular and its leading principal submatrices T[1], ..., T[n−1] are nonsingular, elimination without pivoting has nothing to annihilate: L is the identity matrix, and U is upper triangular, T itself.',
      },
      formula: 'L = I, \\quad U = T',
      motiv: {
        ro: 'Determinantul lui T[k] este t_11 ... t_kk, deci pivoții t_11, ..., t_(n−1,n−1) sunt nenuli. Sub fiecare dintre ei sunt doar zerouri, deci multiplicatorii sunt 0 și nicio linie nu se schimbă. O matrice triunghiulară nesingulară are toate elementele diagonalei nenule, deci îndeplinește ipoteza.',
        en: 'The determinant of T[k] is t_11 ... t_kk, so the pivots t_11, ..., t_(n−1,n−1) are nonzero. Below each of them there are only zeros, so the multipliers are 0 and no row changes. A nonsingular triangular matrix has all the entries of the diagonal nonzero, so it meets the hypothesis.',
      },
      are: [{ factor: 'L', natura: 'diagonala' }, { factor: 'U', natura: 'superior' }],
    },
    {
      operatie: 'G',
      din: 'inferior',
      daca: ['lider'],
      text: {
        ro: 'Dacă T este inferior triunghiulară și submatricele ei lider principale T[1], ..., T[n−1] sunt nesingulare, eliminarea fără pivotare dă T = LU, cu L inferior triunghiulară, cu 1 pe diagonală, și U diagonală, cu diagonala lui T.',
        en: 'If T is lower triangular and its leading principal submatrices T[1], ..., T[n−1] are nonsingular, elimination without pivoting gives T = LU, with L lower triangular, with 1 on the diagonal, and U diagonal, with the diagonal of T.',
      },
      formula: 'u_{ii} = t_{ii}, \\qquad l_{ij} = \\frac{t_{ij}}{t_{jj}} \\quad (i > j)',
      motiv: {
        ro: 'La pasul k, linia k mai are nenul doar pivotul t_kk: în stânga lui elementele au fost anulate, iar în dreapta erau 0. Când din liniile de jos se scad multipli ai ei, se schimbă doar coloana k, care devine 0 sub pivot. Celelalte coloane rămân ale lui T, deci multiplicatorii sunt t_ik/t_kk, iar pe diagonală rămân elementele lui T.',
        en: 'At step k, row k has only the pivot t_kk left nonzero: to its left the entries have been annihilated, and to its right they were 0. When multiples of it are subtracted from the rows below, only column k changes, becoming 0 below the pivot. The other columns remain those of T, so the multipliers are t_ik/t_kk, and on the diagonal the entries of T stay.',
      },
      are: [{ factor: 'L', natura: 'inferior' }, { factor: 'L', natura: 'triunghiularaUnitate' }, { factor: 'U', natura: 'diagonala' }],
      exemplu: { A: [[2, 0], [6, 5]], rezultat: { L: [[1, 0], [3, 1]], U: [[2, 0], [0, 5]] } },
    },
    {
      operatie: 'G',
      din: 'triunghiularaUnitate',
      text: {
        ro: 'Dacă T este triunghiulară unitate, eliminarea fără pivotare merge până la capăt și dă T = LU, cu L și U triunghiulare unitate.',
        en: 'If T is unit triangular, elimination without pivoting runs to the end and gives T = LU, with L and U unit triangular.',
      },
      motiv: {
        ro: 'Toți pivoții sunt elemente de pe diagonala lui T, deci 1. Când T este inferior triunghiulară, L = T și U = I; când este superior triunghiulară, L = I și U = T.',
        en: 'All the pivots are entries of the diagonal of T, so they are 1. When T is lower triangular, L = T and U = I; when it is upper triangular, L = I and U = T.',
      },
      are: [{ factor: 'L', natura: 'triunghiularaUnitate' }, { factor: 'U', natura: 'triunghiularaUnitate' }],
    },
    {
      operatie: 'GPP',
      din: 'superior',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă T este superior triunghiulară și nesingulară, eliminarea cu pivotare parțială nu schimbă nimic: P și L sunt matricea unitate, iar U este superior triunghiulară, chiar T.',
        en: 'If T is upper triangular and nonsingular, elimination with partial pivoting changes nothing: P and L are the identity matrix, and U is upper triangular, T itself.',
      },
      formula: 'P = I, \\quad L = I, \\quad U = T',
      motiv: {
        ro: 'La pasul k, de la diagonală în jos coloana k are nenul doar elementul t_kk, deci el rămâne pivot fără nicio interschimbare, iar multiplicatorii de sub el sunt 0.',
        en: 'At step k, on or below the diagonal column k has only the entry t_kk nonzero, so it stays the pivot with no swap, and the multipliers below it are 0.',
      },
      are: [{ factor: 'P', natura: 'diagonala' }, { factor: 'L', natura: 'diagonala' }, { factor: 'U', natura: 'superior' }],
    },
    {
      operatie: 'GPP',
      din: 'inferior',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă T este inferior triunghiulară și nesingulară, factorul U din PT = LU, cu pivotare parțială, nu este, în general, inferior triunghiular: o interschimbare de linii aduce un element nenul deasupra diagonalei lui.',
        en: 'If T is lower triangular and nonsingular, the factor U of PT = LU, with partial pivoting, is not, in general, lower triangular: a swap of rows brings a nonzero entry above its diagonal.',
      },
      motiv: {
        ro: 'U este superior triunghiulară la orice matrice, deci ar fi și inferior triunghiulară numai dacă ar fi diagonală. Când nu se face nicio interschimbare, U este diagonală, ca la eliminarea fără pivotare. Altfel, fie k primul pas la care pivotul vine dintr-o linie i de sub k. Pașii dinainte au schimbat doar coloanele lor, deci linia i are pe coloana i elementul t_ii, nenul pentru că T este nesingulară. Adusă pe locul k, ea îl pune deasupra diagonalei lui U. Interschimbarea nu era necesară: un sistem cu matricea T se rezolvă direct, prin substituție.',
        en: 'U is upper triangular for every matrix, so it would be lower triangular too only if it were diagonal. When no swap is made, U is diagonal, as in elimination without pivoting. Otherwise, let k be the first step at which the pivot comes from a row i below k. The steps before changed only their own columns, so row i has in column i the entry t_ii, nonzero because T is nonsingular. Brought to place k, it puts this entry above the diagonal of U. The swap was not needed: a system with the matrix T is solved directly, by substitution.',
      },
      nuAre: { factor: 'U', natura: 'inferior' },
      exemplu: { A: [[1, 0], [2, 1]], rezultat: { P: [[0, 1], [1, 0]], L: [[1, 0], [0.5, 1]], U: [[2, 1], [0, -0.5]] } },
    },
    {
      operatie: 'GPP',
      din: 'triunghiularaUnitate',
      daca: [CU_ELEMENTE_SUB_DIAGONALA],
      text: {
        ro: 'Dacă T este triunghiulară unitate, iar sub diagonală T are elemente nenule, factorul U din PT = LU, cu pivotare parțială, nu este, în general, triunghiular unitate: pe diagonala lui pot ajunge și alte numere decât 1.',
        en: 'If T is unit triangular, and below the diagonal T has nonzero entries, the factor U of PT = LU, with partial pivoting, is not, in general, unit triangular: numbers other than 1 can end up on its diagonal.',
      },
      motiv: {
        ro: 'La primul pas la care sub elementul 1 de pe diagonală se află altele mai mari în modul, cel mai mare dintre ele devine pivot și ajunge pe diagonala lui U. Se poate întâmpla numai când T este inferior triunghiulară. Produsul pivoților rămâne 1 sau −1, pentru că determinantul lui T este 1, iar o interschimbare îi schimbă doar semnul.',
        en: 'At the first step at which there are entries larger in absolute value below the entry 1 on the diagonal, the largest of them becomes the pivot and ends up on the diagonal of U. This can happen only when T is lower triangular. The product of the pivots stays 1 or −1, because the determinant of T is 1, and a swap changes only its sign.',
      },
      nuAre: { factor: 'U', natura: 'triunghiularaUnitate' },
      exemplu: { A: [[1, 0], [2, 1]], rezultat: { P: [[0, 1], [1, 0]], L: [[1, 0], [0.5, 1]], U: [[2, 1], [0, -0.5]] } },
    },
    {
      operatie: 'qr',
      din: 'superior',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă T este superior triunghiulară și nesingulară, în T = QR factorul Q este diagonal, cu 1 sau −1 pe diagonală, iar R este superior triunghiulară: are liniile lui T, fiecare cu semnul ei sau cu cel opus.',
        en: 'If T is upper triangular and nonsingular, in T = QR the factor Q is diagonal, with 1 or −1 on the diagonal, and R is upper triangular: it has the rows of T, each with its sign or with the opposite one.',
      },
      formula: '|q_{ii}| = 1, \\quad r_{ij} = q_{ii}\\, t_{ij}',
      motiv: {
        ro: 'R este nesingulară odată cu T, iar inversa ei este tot superior triunghiulară, deci și Q = TR⁻¹ este superior triunghiulară. Dar Q este ortogonală, iar o matrice triunghiulară și ortogonală este diagonală, cu 1 sau −1 pe diagonală. Din R = QᵀT rezultă apoi R.',
        en: 'R is nonsingular together with T, and its inverse is upper triangular too, so Q = TR⁻¹ is upper triangular as well. But Q is orthogonal, and a triangular and orthogonal matrix is diagonal, with 1 or −1 on the diagonal. From R = QᵀT then follows R.',
      },
      are: [{ factor: 'Q', natura: 'diagonala' }, { factor: 'R', natura: 'superior' }],
    },
    {
      operatie: 'qr',
      din: 'inferior',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă T este inferior triunghiulară și nesingulară, factorul Q din T = QR nu este, în general, inferior triunghiular.',
        en: 'If T is lower triangular and nonsingular, the factor Q of T = QR is not, in general, lower triangular.',
      },
      motiv: {
        ro: 'Dacă Q ar fi inferior triunghiulară, fiind și ortogonală, ar fi diagonală. Atunci T = QR ar avea zerouri sub diagonală, ca R, deci T ar fi diagonală. Așadar, numai când T este diagonală, factorul Q iese inferior triunghiular.',
        en: 'If Q were lower triangular, being orthogonal too, it would be diagonal. Then T = QR would have zeros below the diagonal, like R, so T would be diagonal. Hence only when T is diagonal does the factor Q come out lower triangular.',
      },
      nuAre: { factor: 'Q', natura: 'inferior' },
      exemplu: { A: CU_NORMA_5.A, rezultat: { Q: CU_NORMA_5.Q, R: CU_NORMA_5.R } },
    },
    {
      operatie: 'qr',
      din: 'triunghiularaUnitate',
      daca: [CU_ELEMENTE_SUB_DIAGONALA],
      text: {
        ro: 'Dacă T este triunghiulară unitate, iar sub diagonală T are elemente nenule, factorul Q din T = QR nu este, în general, triunghiular unitate.',
        en: 'If T is unit triangular, and below the diagonal T has nonzero entries, the factor Q of T = QR is not, in general, unit triangular.',
      },
      motiv: {
        ro: 'O matrice ortogonală și triunghiulară unitate este diagonală, cu 1 pe diagonală, adică I. Dacă Q = I, atunci T = R, deci T este superior triunghiulară. Pentru orice T inferior triunghiulară unitate, în afară de I, factorul Q este altul. Când T este superior triunghiulară unitate, Q = I dacă R se ia cu diagonala pozitivă.',
        en: 'An orthogonal and unit triangular matrix is diagonal, with 1 on the diagonal, that is I. If Q = I, then T = R, so T is upper triangular. For every unit lower triangular T other than I, the factor Q is another one. When T is unit upper triangular, Q = I if R is taken with a positive diagonal.',
      },
      nuAre: { factor: 'Q', natura: 'triunghiularaUnitate' },
      exemplu: { A: CU_NORMA_3.A, rezultat: { Q: CU_NORMA_3.Q, R: CU_NORMA_3.R } },
    },
    {
      operatie: 'pasQR',
      din: 'superior',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă T este superior triunghiulară și nesingulară, matricea RQ dată de un pas QR (T = QR, apoi RQ) este superior triunghiulară, cu aceeași diagonală ca T.',
        en: 'If T is upper triangular and nonsingular, the matrix RQ given by a QR step (T = QR, then RQ) is upper triangular, with the same diagonal as T.',
      },
      formula: '(RQ)_{ii} = t_{ii}, \\quad |(RQ)_{ij}| = |t_{ij}|',
      motiv: {
        ro: 'Q este diagonală, cu 1 sau −1 pe diagonală, iar R = QT, deci RQ = QTQ: elementul (i, j) este t_ij înmulțit cu semnele q_ii și q_jj. Pe diagonală același semn apare de două ori și dispare. Algoritmul QR pentru valori proprii a terminat, pentru că ele sunt deja pe diagonală.',
        en: 'Q is diagonal, with 1 or −1 on the diagonal, and R = QT, so RQ = QTQ: entry (i, j) is t_ij times the signs q_ii and q_jj. On the diagonal the same sign appears twice and vanishes. The QR algorithm for eigenvalues is done, because they are already on the diagonal.',
      },
      are: [{ natura: 'superior' }],
    },
    {
      operatie: 'pasQR',
      din: 'inferior',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă T este inferior triunghiulară și nesingulară, matricea RQ dată de un pas QR nu este, în general, inferior triunghiulară.',
        en: 'If T is lower triangular and nonsingular, the matrix RQ given by a QR step is not, in general, lower triangular.',
      },
      motiv: {
        ro: 'R este superior triunghiulară, iar Q are, în general, elemente nenule și deasupra diagonalei, deci nimic nu mai cere zerouri deasupra diagonalei produsului RQ. Valorile proprii rămân cele ale lui T, pentru că RQ = QᵀTQ, dar în general nu mai stau pe diagonală: în exemplu ele sunt 3 și 5, iar diagonala lui RQ are 6.2 și 1.8.',
        en: 'R is upper triangular, and Q has, in general, nonzero entries above the diagonal too, so nothing asks for zeros above the diagonal of the product RQ any more. The eigenvalues stay those of T, because RQ = QᵀTQ, but in general they are no longer on the diagonal: in the example they are 3 and 5, and the diagonal of RQ has 6.2 and 1.8.',
      },
      nuAre: { natura: 'inferior' },
      exemplu: { A: CU_NORMA_5.A, rezultat: { X: CU_NORMA_5.RQ } },
    },
    {
      operatie: 'pasQR',
      din: 'triunghiularaUnitate',
      daca: [CU_ELEMENTE_SUB_DIAGONALA],
      text: {
        ro: 'Dacă T este triunghiulară unitate, iar sub diagonală T are elemente nenule, matricea RQ dată de un pas QR nu este, în general, triunghiulară unitate.',
        en: 'If T is unit triangular, and below the diagonal T has nonzero entries, the matrix RQ given by a QR step is not, in general, unit triangular.',
      },
      motiv: {
        ro: 'Când T este superior triunghiulară, RQ are aceleași zerouri și aceeași diagonală, deci este tot triunghiulară unitate. Când T este inferior triunghiulară, RQ se poate umple deasupra diagonalei. Suma elementelor de pe diagonală rămâne n, pentru că RQ = QᵀTQ are valorile proprii ale lui T, toate 1, dar elementele nu mai sunt, în general, 1.',
        en: 'When T is upper triangular, RQ has the same zeros and the same diagonal, so it is unit triangular too. When T is lower triangular, RQ can fill in above the diagonal. The sum of the entries on the diagonal stays n, because RQ = QᵀTQ has the eigenvalues of T, all of them 1, but the entries are in general no longer 1.',
      },
      nuAre: { natura: 'triunghiularaUnitate' },
      exemplu: { A: CU_NORMA_3.A, rezultat: { X: CU_NORMA_3.RQ } },
    },
  ],
  faraAfirmatie: {
    ldlt: {
      ro: 'Factorizarea LDLᵀ cere o matrice simetrică, iar una triunghiulară și simetrică este diagonală.',
      en: 'The LDLᵀ factorization asks for a symmetric matrix, and a triangular and symmetric one is diagonal.',
    },
    cholesky: {
      ro: 'Factorizarea Cholesky cere o matrice simetrică și pozitiv definită, iar una triunghiulară și simetrică este diagonală.',
      en: 'The Cholesky factorization asks for a symmetric and positive definite matrix, and a triangular and symmetric one is diagonal.',
    },
  },

  fapte: [
    {
      ce: 'memorie',
      text: {
        ro: 'Din cele n² elemente ale unei matrice inferior sau superior triunghiulare pot fi nenule cel mult n(n + 1)/2, deci memoria scade spre jumătate când n crește. La una triunghiulară unitate nu se memorează nici diagonala și rămân n(n − 1)/2: de aceea, la o factorizare A = LU, cu 1 pe diagonala primului factor, cei doi factori încap împreună într-un singur tablou n × n.',
        en: 'Of the n² entries of a lower or upper triangular matrix at most n(n + 1)/2 can be nonzero, so the memory drops towards one half as n grows. For a unit triangular one the diagonal is not stored either and n(n − 1)/2 are left: this is why, in a factorization A = LU, with 1 on the diagonal of the first factor, the two factors fit together in a single n × n array.',
      },
      motiv: {
        ro: 'La una inferior triunghiulară, linia i are cel mult i elemente nenule, iar 1 + 2 + ... + n = n(n + 1)/2. La una superior triunghiulară sunt tot atâtea, numărate de jos în sus. Fără diagonală se scad n, iar n(n − 1)/2 și n(n + 1)/2 fac împreună exact n².',
        en: 'For a lower triangular one, row i has at most i nonzero entries, and 1 + 2 + ... + n = n(n + 1)/2. For an upper triangular one there are just as many, counted from the bottom up. Without the diagonal n are taken away, and n(n − 1)/2 and n(n + 1)/2 make together exactly n².',
      },
      numere: { 'n²': (n) => suma(1, n, (i) => i) + suma(1, n, (i) => i - 1) },
      proba: (T) => T.flat().filter((x) => x !== 0).length <= (T.length * (T.length + 1)) / 2,
      sursa: [
        { doc: 'slide', curs: 'II', titlu: 'Matrice in R^(m×n)' },
        { doc: 'carte', loc: 'secțiunea 1.6' },
      ],
    },
    {
      ce: 'produsVector',
      text: {
        ro: 'Produsul y = Tx dintre o matrice inferior sau superior triunghiulară T și un vector x costă n² flopi, față de 2n² − n la o matrice plină.',
        en: 'The product y = Tx of a lower or upper triangular matrix T and a vector x takes n² flops, against 2n² − n for a full matrix.',
      },
      motiv: {
        ro: 'O linie cu i elemente cere i înmulțiri și i − 1 adunări. Suma numerelor 2i − 1 pentru i de la 1 la n este n².',
        en: 'A row with i entries takes i multiplications and i − 1 additions. The sum of the numbers 2i − 1 for i from 1 to n is n².',
      },
      numere: {
        'n²': (n) => suma(1, n, (i) => i + (i - 1)),
        '2n² − n': (n) => suma(1, n, () => n + (n - 1)),
      },
    },
    {
      ce: 'norma',
      din: 'superior',
      daca: [CU_MINUS_UNU],
      valori: (n) => [cuMinusUnu(n)],
      text: {
        ro: 'Matricea superior triunghiulară T cu 1 pe diagonală și −1 deasupra ei are determinantul 1, dar inversa ei are în colțul din dreapta sus 2ⁿ⁻², pentru n ≥ 2, iar numărul de condiționare în norma ∞ este n · 2ⁿ⁻¹. O diagonală fără elemente mici nu arată deci că o matrice triunghiulară este bine condiționată.',
        en: 'The upper triangular matrix T with 1 on the diagonal and −1 above it has determinant 1, but its inverse has 2ⁿ⁻² in the upper right corner, for n ≥ 2, and the condition number in norm ∞ is n · 2ⁿ⁻¹. A diagonal without small entries therefore does not show that a triangular matrix is well conditioned.',
      },
      formula: '(T^{-1})_{ij} = 2^{j-i-1} \\quad (i < j)',
      motiv: {
        ro: 'Coloana j a inversei este soluția sistemului Tx = e_j, unde e_j are 1 pe linia j și 0 în rest. Ea are x_j = 1, iar deasupra fiecare x_i este suma celor de sub el, de la x_(i+1) la x_j. De jos în sus ies 1, 1, 2, 4, 8, ...: de la al treilea, fiecare este de două ori cel dinainte. Norma ∞ este cea mai mare sumă de module de pe o linie, aici cea de pe prima: n la T și 1 + 1 + 2 + ... + 2ⁿ⁻² = 2ⁿ⁻¹ la inversă.',
        en: 'Column j of the inverse is the solution of the system Tx = e_j, where e_j has 1 in row j and 0 elsewhere. It has x_j = 1, and above it every x_i is the sum of those below it, from x_(i+1) to x_j. From the bottom up the values are 1, 1, 2, 4, 8, ...: from the third on, each is twice the one before. Norm ∞ is the largest sum of absolute values in a row, here that of the first: n for T and 1 + 1 + 2 + ... + 2ⁿ⁻² = 2ⁿ⁻¹ for the inverse.',
      },
      notiune: 'conditionare',
      proba: (T) => are('nesingulara', T) && normaInf(T) * normaInf(calculeaza('inversa', T)!.X!) === T.length * 2 ** (T.length - 1),
    },
    {
      ce: 'determinant',
      text: {
        ro: 'Determinantul unei matrice inferior sau superior triunghiulare este produsul elementelor de pe diagonală, deci matricea este nesingulară exact când niciunul dintre ele nu este 0.',
        en: 'The determinant of a lower or upper triangular matrix is the product of the entries on the diagonal, so the matrix is nonsingular exactly when none of them is 0.',
      },
      formula: '\\det T = \\prod_{i=1}^{n} t_{ii}',
      motiv: {
        ro: 'La una inferior triunghiulară se dezvoltă după prima linie, care are nenul cel mult pe t_11: rămâne t_11 înmulțit cu determinantul matricei fără prima linie și prima coloană, tot inferior triunghiulară, la care se face același lucru. La una superior triunghiulară se dezvoltă după prima coloană.',
        en: 'For a lower triangular one it is expanded along the first row, which has at most t_11 nonzero: what is left is t_11 times the determinant of the matrix without the first row and the first column, lower triangular too, on which the same is done. For an upper triangular one it is expanded along the first column.',
      },
      notiune: 'determinant',
      proba: (T) => are('nesingulara', T) === T.every((l, i) => l[i] !== 0),
    },
    {
      ce: 'rang',
      text: {
        ro: 'Rangul unei matrice inferior sau superior triunghiulare este cel puțin numărul elementelor nenule de pe diagonală, dar poate fi mai mare: [0 1; 0 0] are rangul 1, deși pe diagonală are doar zerouri.',
        en: 'The rank of a lower or upper triangular matrix is at least the number of nonzero entries on the diagonal, but it can be larger: [0 1; 0 0] has rank 1, although it has only zeros on the diagonal.',
      },
      motiv: {
        ro: 'Se păstrează doar liniile și coloanele cu același număr i, pentru fiecare t_ii nenul. Submatricea lor este tot triunghiulară, cu toată diagonala nenulă, deci este nesingulară, iar rangul matricei nu poate fi mai mic decât ordinul ei.',
        en: 'Only the rows and the columns with the same number i are kept, for every nonzero t_ii. Their submatrix is triangular too, with the whole diagonal nonzero, so it is nonsingular, and the rank of the matrix cannot be smaller than its order.',
      },
      notiune: 'rang',
      proba: (T) => rang(T) >= T.filter((l, i) => l[i] !== 0).length,
    },
    {
      ce: 'valoriProprii',
      text: {
        ro: 'Valorile proprii ale unei matrice inferior sau superior triunghiulare sunt elementele de pe diagonală.',
        en: 'The eigenvalues of a lower or upper triangular matrix are the entries on the diagonal.',
      },
      formula: '\\det(T - \\lambda I) = \\prod_{i=1}^{n} (t_{ii} - \\lambda)',
      semne: () => ({ '\\lambda': 0.5 }),
      motiv: {
        ro: 'T − λI este triunghiulară odată cu T și are pe diagonală t_ii − λ, deci determinantul ei este 0 exact când λ este unul dintre elementele t_ii.',
        en: 'T − λI is triangular together with T and has t_ii − λ on the diagonal, so its determinant is 0 exactly when λ is one of the entries t_ii.',
      },
      notiune: 'proprii_triunghiulara',
      sursa: [{ doc: 'slide', curs: 'II', titlu: 'Valori si vectori proprii' }],
    },
    {
      ce: 'sistem',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă T este inferior sau superior triunghiulară și nesingulară, un sistem Tx = b se rezolvă prin substituție în n² flopi: algoritmul LTRIS, când T este inferior triunghiulară, începe cu prima ecuație, iar algoritmul UTRIS, când T este superior triunghiulară, începe cu ultima.',
        en: 'If T is lower or upper triangular and nonsingular, a system Tx = b is solved by substitution in n² flops: algorithm LTRIS, when T is lower triangular, starts with the first equation, and algorithm UTRIS, when T is upper triangular, starts with the last.',
      },
      motiv: {
        ro: 'La una inferior triunghiulară, ecuația i conține doar necunoscutele x_1, ..., x_i, iar primele i − 1 sunt deja calculate. x_i cere deci i − 1 înmulțiri, i − 1 scăderi și o împărțire la t_ii, care nu este 0 pentru că T este nesingulară: în total 2i − 1 flopi, iar suma lor este n². Inversa nu se calculează: numai ea ar cere ≈ n³/3 flopi.',
        en: 'For a lower triangular one, equation i contains only the unknowns x_1, ..., x_i, and the first i − 1 are already computed. So x_i takes i − 1 multiplications, i − 1 subtractions and one division by t_ii, which is not 0 because T is nonsingular: 2i − 1 flops in all, and their sum is n². The inverse is not computed: it alone would take ≈ n³/3 flops.',
      },
      numere: {
        'n²': (n) => suma(1, n, (i) => i - 1 + (i - 1) + 1),
        // coloana j a inversei: o împărțire, apoi câte i − j înmulțiri, i − j − 1 scăderi și o împărțire
        'n³/3': (n) => suma(1, n, (j) => 1 + suma(j + 1, n, (i) => i - j + (i - j - 1) + 1)),
      },
      notiune: 'substitutie',
      sursa: [{ doc: 'slide', curs: 'II', titlu: 'Rezolvarea sistemelor triunghiulare' }],
    },
    {
      ce: 'sistem',
      din: 'triunghiularaUnitate',
      text: {
        ro: 'Dacă T este triunghiulară unitate, substituția nu are nicio împărțire, deci un sistem Tx = b se rezolvă în n² − n flopi și are mereu o singură soluție.',
        en: 'If T is unit triangular, the substitution has no division, so a system Tx = b is solved in n² − n flops and always has exactly one solution.',
      },
      motiv: {
        ro: 'În ecuația fiecărei necunoscute coeficientul ei este 1, deci dintre cei n² flopi ai substituției lipsesc cele n împărțiri. Soluția este unică pentru că determinantul lui T este 1.',
        en: 'In the equation of every unknown its coefficient is 1, so of the n² flops of the substitution the n divisions are missing. The solution is unique because the determinant of T is 1.',
      },
      numere: {
        'n² − n': (n) => suma(1, n, (i) => i - 1 + (i - 1)),
        'n²': (n) => suma(1, n, (i) => i - 1 + (i - 1) + 1),
        n: (n) => suma(1, n, () => 1),
      },
    },
    {
      ce: 'altul',
      titlu: { ro: 'Costul unui produs', en: 'The cost of a product' },
      text: {
        ro: 'Produsul a două matrice inferior triunghiulare, sau a două superior triunghiulare, se calculează în ≈ n³/3 flopi, față de 2n³ − n² la două matrice pline, dacă fiecare sumă se oprește la zerouri.',
        en: 'The product of two lower triangular matrices, or of two upper triangular ones, is computed in ≈ n³/3 flops, against 2n³ − n² for two full matrices, if every sum stops at the zeros.',
      },
      motiv: {
        ro: 'La două inferior triunghiulare se calculează doar elementele cu i ≥ j, iar fiecare este suma celor i − j + 1 termeni cu j ≤ k ≤ i. Sunt i − j + 1 înmulțiri și i − j adunări pentru fiecare pereche; adunate, dau 1² + 2² + ... + n². La două matrice pline, fiecare element cere n înmulțiri și n − 1 adunări.',
        en: 'For two lower triangular ones only the entries with i ≥ j are computed, and each is the sum of the i − j + 1 terms with j ≤ k ≤ i. There are i − j + 1 multiplications and i − j additions for every pair; added up, they give 1² + 2² + ... + n². For two full matrices, every entry takes n multiplications and n − 1 additions.',
      },
      numere: {
        'n³/3': (n) => suma(1, n, (i) => suma(1, i, (j) => i - j + 1 + (i - j))),
        '2n³ − n²': (n) => suma(1, n, () => suma(1, n, () => n + (n - 1))),
        'n²': (n) => suma(1, n, () => n),
      },
      notiune: 'produs_triunghiulare',
      sursa: [{ doc: 'carte', loc: 'secțiunea 1.6' }],
    },
    {
      ce: 'altul',
      titlu: { ro: 'Când este diagonală', en: 'When it is diagonal' },
      daca: [SIMETRICA_SAU_ORTOGONALA],
      // orice matrice de felul acesta este diagonală, deci una generată la întâmplare nu are aproape niciodată condiția:
      // pe rând, cu 1 pe diagonală, cu 1 și −1, cu orice numere
      valori: (n, rnd) => {
        const fel = Math.floor(rnd() * 3)
        const element = () => (fel === 0 ? 1 : fel === 1 ? (rnd() < 0.5 ? -1 : 1) : Math.floor(rnd() * 11) - 5)
        return [Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? element() : 0)))]
      },
      text: {
        ro: 'O matrice inferior sau superior triunghiulară care este și simetrică sau ortogonală este diagonală.',
        en: 'A lower or upper triangular matrix that is also symmetric or orthogonal is diagonal.',
      },
      motiv: {
        ro: 'Dacă este simetrică, zerourile de o parte a diagonalei apar, în oglindă, și de cealaltă parte. Dacă este ortogonală, inversa ei este egală cu transpusa: inversa are zerourile de aceeași parte ca ea, iar transpusa de cealaltă parte, deci sunt zerouri de amândouă părțile. În al doilea caz, coloanele au norma 1, deci pe diagonală sunt doar 1 și −1.',
        en: 'If it is symmetric, the zeros on one side of the diagonal appear, mirrored, on the other side too. If it is orthogonal, its inverse equals its transpose: the inverse has the zeros on the same side as the matrix, and the transpose on the other side, so there are zeros on both sides. In the second case the columns have norm 1, so on the diagonal there are only 1 and −1.',
      },
      proba: (T) => are('diagonala', T),
      sursa: [{ doc: 'carte', loc: 'Problema 1.23' }],
    },
  ],
}

export default tip

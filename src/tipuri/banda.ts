import { latimiBanda } from '../naturi/_comun'
import { are, rang } from '../natura'
import type { Calculat, Conditie, Matrice, Semn, TipMatrice } from './_forma'
import { calculeaza, nuAre } from './_operatii'

const suma = (deLa: number, panaLa: number, f: (k: number) => number): number => {
  let s = 0
  for (let k = deLa; k <= panaLa; k++) s += f(k)
  return s
}
// lățimile citite din matrice: r și q ale lui A, s și p ale lui B
const latimile = ({ A, B }: Calculat): Record<string, Semn> => {
  const [[r, q], [s, p]] = [latimiBanda(A), latimiBanda(B ?? A)]
  return { r, q, s, p }
}
// flopii unui sistem, numărați pe lățimile unei benzi: A = LU, Ly = b cu cel mult r multiplicatori pe coloană, Ux = y cu cel
// mult q elemente în dreapta diagonalei
const eliminare = (n: number, r: number, q: number): number => suma(1, n - 1, (k) => Math.min(r, n - k) * (1 + 2 * Math.min(q, n - k)))
const inainte = (n: number, r: number): number => suma(1, n, (i) => 2 * Math.min(r, i - 1))
const inapoi = (n: number, q: number): number => suma(1, n, (i) => 2 * Math.min(q, n - i) + 1)
const pivotiNenuli = (U: Matrice | undefined): boolean => !!U && U.every((l, i) => l[i] !== 0)
// un membru drept oarecare, ca o coloană
const membru = (n: number): Matrice => Array.from({ length: n }, (_, i) => [[3], [-1], [4], [-2], [5], [7]][i % 6])

// Fiecare bandă ajunge până într-unul dintre colțurile depărtate de diagonală, dar nu în același: suma ajunge în amândouă.
const COLTURI_OPUSE: Conditie = {
  spus: {
    ro: 'n ≥ 3, iar colțul din stânga jos al uneia și cel din dreapta sus al celeilalte sunt nenule',
    en: 'n ≥ 3 and the lower left corner of one and the upper right one of the other are nonzero',
  },
  tine: (A, B) => A.length >= 3 && [[A, B!], [B!, A]].some(([X, Y]) => X[X.length - 1][0] !== 0 && Y[0][Y.length - 1] !== 0),
}
const NESIMETRICA: Conditie = { spus: { ro: 'nu este simetrică', en: 'not symmetric' }, tine: (A) => !are('simetrica', A) }

// O bandă de lățimi 1 și 1 pe care se vede că la pivotarea parțială U capătă a doua supradiagonală, iar L iese din bandă.
const PIVOTARE = {
  A: [[1, 1, 0], [2, 1, 1], [0, 4, 1]],
  rezultat: { P: [[0, 1, 0], [0, 0, 1], [1, 0, 0]], L: [[1, 0, 0], [0, 1, 0], [0.5, 0.125, 1]], U: [[2, 1, 1], [0, 4, 1], [0, 0, -0.625]] },
  text: {
    ro: 'Aici r = q = 1. La pasul 1 pivotul 2 vine din linia 2, care ajunge până la coloana 3: de aici u_13 = 1. Prima linie a lui A coboară de două ori și ajunge ultima, împreună cu multiplicatorul ei din pasul 1, 0.5.',
    en: 'Here r = q = 1. At step 1 the pivot 2 comes from row 2, which reaches column 3: hence u_13 = 1. The first row of A moves down two times and ends up last, together with its multiplier from step 1, 0.5.',
  },
}
// Una nesimetrică, tot de lățimi 1 și 1, al cărei Q are numai fracții cu numitorul 25.
const ROTATII = {
  A: [[3, -3, 0], [4, 1, -5], [0, 4, 1]],
  Q: [[0.6, -0.48, 0.64], [0.8, 0.36, -0.48], [0, 0.8, 0.6]],
  R: [[5, -1, -4], [0, 5, -1], [0, 0, 3]],
}

const tip: TipMatrice = {
  id: 'banda',
  ordine: 50,
  titlu: { ro: 'Matrice bandă', en: 'Banded matrix' },
  definitie: {
    ro: 'Zero în afara unei fâșii diagonale, de la ordinul 3 și în stânga jos sau dreapta sus.',
    en: 'Zero outside a diagonal strip, from order 3 on also in the lower left or upper right.',
  },
  naturi: ['banda'],
  confirmare: {
    banda: {
      ro: '{0} este bandă: în afara unei fâșii din jurul diagonalei sunt doar zerouri, iar de la ordinul 3 fâșia lasă afară colțul din stânga jos sau pe cel din dreapta sus.',
      en: '{0} is banded: outside a strip around the diagonal there are only zeros, and from order 3 on the strip leaves out the lower left corner or the upper right one.',
    },
  },
  litere: { A: 'A', B: 'B' },
  notatie: {
    ro: 'A este o matrice bandă de ordin n, cu elementele a_ij, de lățime inferioară r și de lățime superioară q: a_ij = 0 pentru i − j > r sau j − i > q. Pot fi deci nenule doar diagonala principală, primele r diagonale de sub ea și primele q de deasupra ei. B este și ea o matrice bandă, cu elementele b_ij, de lățime inferioară s și de lățime superioară p. Lățimile sunt margini: o matrice de lățimi r și q este bandă și cu lățimi mai mari, iar de obicei se iau cele mai mici care se potrivesc; la o matrice simetrică acestea sunt egale, deci se ia q = r. De la ordinul 3, cel puțin una dintre ele este mai mică decât n − 1; altfel banda ar cuprinde toată matricea. În A = QR, q_ij și r_ij, cu doi indici, sunt elementele lui Q și R, iar q și r, fără indici, rămân lățimile lui A. A[k] este submatricea lider principală de ordin k, din primele k linii și k coloane ale lui A, iar I este matricea unitate. Aici matricele de acest tip sunt pătrate; aceleași zerouri definesc tipul și pentru o matrice cu m linii și n coloane.',
    en: 'A is a banded matrix of order n, with entries a_ij, of lower width r and of upper width q: a_ij = 0 for i − j > r or j − i > q. So only the main diagonal, the first r diagonals below it and the first q above it can be nonzero. B is a banded matrix too, with entries b_ij, of lower width s and of upper width p. The widths are bounds: a matrix of widths r and q is also banded with larger widths, and usually the smallest ones that fit it are taken; for a symmetric matrix these are equal, so q = r is taken. From order 3 on, at least one of them is smaller than n − 1; otherwise the band would hold the whole matrix. In A = QR, q_ij and r_ij, with two indices, are the entries of Q and R, and q and r, without indices, stay the widths of A. A[k] is the leading principal submatrix of order k, made of the first k rows and k columns of A, and I is the identity matrix. Here the matrices of this type are square; the same zeros define the type for a matrix with m rows and n columns too.',
  },
  rost: {
    ro: 'Banda cuprinde multe alte tipuri, fiecare cu lățimile lui: diagonala are r = q = 0, cea tridiagonală r = q = 1, cea superior triunghiulară r = 0 și q = n − 1, cea superior Hessenberg r = 1 și q = n − 1. O bandă îngustă apare când fiecare ecuație leagă o necunoscută doar de câteva cu numere apropiate de al ei. De exemplu, săgeata u a unei grinzi încărcate verifică o ecuație cu derivata a patra. Dacă x_i aproximează valoarea lui u în al i-lea dintre punctele unei împărțiri egale, cu pasul h, derivata a patra se înlocuiește cu (x_(i−2) − 4x_(i−1) + 6x_i − 4x_(i+1) + x_(i+2))/h⁴, deci r = q = 2. Pe o placă ajunsă la echilibru termic, temperaturile din punctele unei rețele se aproximează cu soluția unui sistem în care fiecare ecuație leagă un punct doar de vecinii lui din stânga, din dreapta, de sus și de jos. Cu 30 × 30 de puncte, numerotate rând cu rând, vecinii de sus și de jos au numere cu 30 mai mici și mai mari: n = 900 și r = q = 30. Când r și q sunt cel puțin 1 și mult mai mici decât n, memoria crește proporțional cu n(r + q), iar costul unui sistem, fără pivotare, proporțional cu nrq, în loc de n² și n³.',
    en: 'The band contains many other types, each with its widths: a diagonal matrix has r = q = 0, a tridiagonal one r = q = 1, an upper triangular one r = 0 and q = n − 1, an upper Hessenberg one r = 1 and q = n − 1. A narrow band arises when every equation ties an unknown only to a few with numbers close to its own. For example, the deflection u of a loaded beam satisfies an equation with the fourth derivative. If x_i approximates the value of u at the i-th of the points of an equal division, with step h, the fourth derivative is replaced by (x_(i−2) − 4x_(i−1) + 6x_i − 4x_(i+1) + x_(i+2))/h⁴, so r = q = 2. On a plate that has reached thermal equilibrium, the temperatures at the points of a grid are approximated by the solution of a system in which each equation ties a point only to its neighbours to the left, to the right, above and below. With 30 × 30 points, numbered row by row, the neighbours above and below have numbers smaller and larger by 30: n = 900 and r = q = 30. When r and q are at least 1 and much smaller than n, the memory grows in proportion to n(r + q), and the cost of a system, without pivoting, in proportion to nrq, instead of n² and n³.',
  },
  notiuni: ['tridiagonala', 'hessenberg', 'triunghiulara', 'matrice_structurata', 'memorie', 'pivot', 'cholesky', 'rezolvitori'],

  afirmatii: [
    {
      operatie: 'transpusa',
      text: {
        ro: 'Transpusa unei matrice bandă A de lățimi r și q este o matrice bandă cu lățimile schimbate între ele: are cel mult q diagonale nenule sub cea principală și cel mult r deasupra ei, cele mai apropiate de ea.',
        en: 'The transpose of a banded matrix A with widths r and q is a banded matrix with the widths swapped: it has at most q nonzero diagonals below the main one and at most r above it, the nearest to it.',
      },
      formula: '(A^T)_{ij} = 0 \\quad (i - j > q), \\qquad (A^T)_{ij} = 0 \\quad (j - i > r)',
      semne: latimile,
      motiv: {
        ro: 'Elementul (i, j) al lui Aᵀ este a_ji, deci fiecare diagonală trece de cealaltă parte a celei principale, la aceeași distanță de ea.',
        en: 'Entry (i, j) of Aᵀ is a_ji, so every diagonal goes to the other side of the main one, at the same distance from it.',
      },
      are: [{ natura: 'banda', latimi: ([r, q]) => [q, r] }],
    },
    {
      operatie: 'suma',
      text: {
        ro: 'Suma a două matrice bandă A și B are cel mult max(r, s) diagonale nenule sub cea principală și cel mult max(q, p) deasupra ei, cele mai apropiate de ea.',
        en: 'The sum of two banded matrices A and B has at most max(r, s) nonzero diagonals below the main one and at most max(q, p) above it, the nearest to it.',
      },
      formula: '(A + B)_{ij} = 0 \\quad (i - j > \\max(r, s)), \\qquad (A + B)_{ij} = 0 \\quad (j - i > \\max(q, p))',
      semne: latimile,
      motiv: {
        ro: 'Pentru i − j > max(r, s), diferența i − j trece și de r, și de s, deci amândoi termenii sumei a_ij + b_ij sunt 0. La fel este deasupra, pentru j − i > max(q, p).',
        en: 'For i − j > max(r, s), the difference i − j exceeds both r and s, so both terms of the sum a_ij + b_ij are 0. The same holds above, for j − i > max(q, p).',
      },
      are: [{ natura: 'banda', latimi: ([r, q], [s, p]) => [Math.max(r, s), Math.max(q, p)] }],
      sursa: [{ doc: 'carte', loc: 'secțiunea 1.6', pentru: { ro: 'Suma a două benzi cu aceleași lățimi', en: 'The sum of two bands with the same widths' } }],
    },
    {
      operatie: 'suma',
      daca: [COLTURI_OPUSE],
      text: {
        ro: 'Suma a două matrice bandă A și B nu este, în general, o matrice bandă: dacă n ≥ 3, iar colțul din stânga jos al uneia și cel din dreapta sus al celeilalte sunt nenule, suma are nenule amândouă colțurile.',
        en: 'The sum of two banded matrices A and B is not, in general, a banded matrix: if n ≥ 3 and the lower left corner of one and the upper right one of the other are nonzero, the sum has both corners nonzero.',
      },
      motiv: {
        ro: 'De la ordinul 3, o matrice bandă are 0 în cel puțin unul dintre aceste două colțuri. Dacă una îl are nenul pe cel din stânga jos, iar cealaltă pe cel din dreapta sus, celălalt colț al fiecăreia este 0, deci în colțurile sumei nu se anulează nimic. Altfel, unul dintre cele două colțuri este 0 în amândouă matricele, deci și în sumă, care rămâne bandă. Până la ordinul 2 orice matrice este bandă.',
        en: 'From order 3 on, a banded matrix has 0 in at least one of these two corners. If one matrix has the lower left one nonzero and the other the upper right one, the other corner of each is 0, so nothing cancels in the corners of the sum. Otherwise, one of the two corners is 0 in both matrices, so in the sum too, which stays banded. Up to order 2 every matrix is banded.',
      },
      nuAre: { natura: 'banda' },
      exemplu: {
        A: [[1, 0, 0], [1, 1, 0], [1, 1, 1]],
        B: [[1, 1, 1], [0, 1, 1], [0, 0, 1]],
        rezultat: { X: [[2, 1, 1], [1, 2, 1], [1, 1, 2]] },
        text: { ro: 'Aici r = 2, q = 0, s = 0 și p = 2.', en: 'Here r = 2, q = 0, s = 0 and p = 2.' },
      },
    },
    {
      operatie: 'produs',
      text: {
        ro: 'Produsul a două matrice bandă A și B are cel mult r + s diagonale nenule sub cea principală și cel mult q + p deasupra ei, cele mai apropiate de ea.',
        en: 'The product of two banded matrices A and B has at most r + s nonzero diagonals below the main one and at most q + p above it, the nearest to it.',
      },
      formula: '(AB)_{ij} = 0 \\quad (i - j > r + s), \\qquad (AB)_{ij} = 0 \\quad (j - i > q + p)',
      semne: latimile,
      motiv: {
        ro: 'Termenul a_ik b_kj poate fi nenul doar dacă i − k ≤ r și k − j ≤ s, deci i − j ≤ r + s, și doar dacă k − i ≤ q și j − k ≤ p, deci j − i ≤ q + p.',
        en: 'The term a_ik b_kj can be nonzero only if i − k ≤ r and k − j ≤ s, so i − j ≤ r + s, and only if k − i ≤ q and j − k ≤ p, so j − i ≤ q + p.',
      },
      are: [{ natura: 'banda', latimi: ([r, q], [s, p]) => [r + s, q + p] }],
      sursa: [{ doc: 'carte', loc: 'Problema 1.15' }],
    },
    {
      operatie: 'produs',
      text: {
        ro: 'Produsul a două matrice bandă A și B nu este, în general, o matrice bandă la fel de îngustă ca ele: lățimile se adună.',
        en: 'The product of two banded matrices A and B is not, in general, a banded matrix as narrow as they are: the widths add up.',
      },
      formula: '(AB)_{i+r+s,i} = a_{i+r+s,i+s}\\, b_{i+s,i} \\quad (i + r + s \\le n), \\qquad (AB)_{i,i+q+p} = a_{i,i+q}\\, b_{i+q,i+q+p} \\quad (i + q + p \\le n)',
      semne: latimile,
      motiv: {
        ro: 'Pe cea mai depărtată diagonală de sub cea principală, a (r + s)-a, rămâne un singur termen din toată suma: produsul dintre un element de pe marginea benzii lui A și unul de pe marginea benzii lui B. Nu are cu cine să se anuleze, deci este nenul de câte ori amândoi factorii sunt nenuli. La fel este deasupra, pe a (q + p)-a.',
        en: 'On the farthest diagonal below the main one, the (r + s)-th, a single term of the whole sum is left: the product of an entry on the edge of the band of A and one on the edge of the band of B. There is nothing to cancel it, so it is nonzero whenever both factors are nonzero. The same holds above, on the (q + p)-th.',
      },
      nuAre: { natura: 'banda', latimi: ([r, q], [s, p]) => [Math.max(r, s), Math.max(q, p)] },
      exemplu: {
        A: [[1, 1, 0], [1, 1, 1], [0, 1, 1]],
        B: [[1, 1, 0], [1, 1, 1], [0, 1, 1]],
        rezultat: { X: [[2, 2, 1], [2, 3, 2], [1, 2, 2]] },
        text: { ro: 'Toate lățimile sunt 1, iar produsul ajunge până în colțuri, la distanța 2 de diagonală.', en: 'All the widths are 1, and the product reaches the corners, at distance 2 from the diagonal.' },
      },
    },
    {
      operatie: 'produs',
      cu: { natura: 'diagonala', litera: 'D' },
      text: {
        ro: 'Produsul dintre o matrice bandă A și o matrice diagonală D, în oricare ordine, este o matrice bandă de aceleași lățimi: are cel mult r diagonale nenule sub cea principală și cel mult q deasupra ei, cele mai apropiate de ea.',
        en: 'The product of a banded matrix A and a diagonal matrix D, in either order, is a banded matrix with the same widths: it has at most r nonzero diagonals below the main one and at most q above it, the nearest to it.',
      },
      formula: '(DA)_{ij} = d_i\\, a_{ij}, \\qquad (AD)_{ij} = a_{ij}\\, d_j',
      motiv: {
        ro: 'D are pe diagonală numerele d_1, ..., d_n. Fiecare element al lui A este înmulțit cu unul dintre ele, deci zerourile rămân pe loc.',
        en: 'D has the numbers d_1, ..., d_n on its diagonal. Every entry of A is multiplied by one of them, so the zeros stay in place.',
      },
      are: [{ natura: 'banda', latimi: ([r, q]) => [r, q] }],
      sursa: [
        { doc: 'slide', curs: 'II', titlu: 'Matrice in R^(m×n)' },
        { doc: 'carte', loc: 'Propoziția 1.2' },
      ],
    },
    {
      operatie: 'inversa',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă A este o matrice bandă nesingulară de lățimi r și q, inversa ei poate avea toate elementele nenule, dar nu este oarecare: blocul din primele k + q linii și ultimele n − k coloane ale inversei are rangul q, pentru orice k de la 1 la n − q.',
        en: 'If A is a nonsingular banded matrix with widths r and q, its inverse can have all its entries nonzero, but it is not an arbitrary matrix: the block of the first k + q rows and the last n − k columns of the inverse has rank q, for every k from 1 to n − q.',
      },
      motiv: {
        ro: 'Blocul acesta cuprinde colțul din dreapta sus al inversei, deci partea ei de deasupra diagonalei se poate scrie cu puține numere. Pentru o matrice tridiagonală q = 1, iar elementele de pe diagonală și de deasupra ei sunt, când toate cele de pe prima supradiagonală a lui A sunt nenule, produse y_i z_j dintre un număr care ține de linie și unul care ține de coloană. Același lucru are loc sub diagonală, cu r în locul lui q: se aplică rezultatul matricei Aᵀ.',
        en: 'This block contains the upper right corner of the inverse, so the part of it above the diagonal can be written with few numbers. For a tridiagonal matrix q = 1, and the entries on the diagonal and above it are, when all those on the first superdiagonal of A are nonzero, products y_i z_j of a number that depends on the row and one that depends on the column. The same holds below the diagonal, with r in place of q: the result is applied to the matrix Aᵀ.',
      },
      semne: (c) => ({ ...latimile(c), X: c.da.X! }),
      demonstratie: [
        {
          text: {
            ro: 'De demonstrat: dacă A este o matrice bandă nesingulară de lățime superioară q, iar X = A⁻¹, blocul din primele k + q linii și ultimele n − k coloane ale lui X are rangul q, pentru 1 ≤ k ≤ n − q.',
            en: 'To prove: if A is a nonsingular banded matrix of upper width q, and X = A⁻¹, the block of the first k + q rows and the last n − k columns of X has rank q, for 1 ≤ k ≤ n − q.',
          },
        },
        {
          text: {
            ro: 'Primele k linii ale lui A au zerouri după coloana k + q. Înmulțite cu o coloană j > k a lui X, ele dau elementele (i, j) ale lui I cu i ≤ k < j, adică 0, și folosesc doar primele k + q componente ale acelei coloane.',
            en: 'The first k rows of A have zeros after column k + q. Multiplied by a column j > k of X, they give the entries (i, j) of I with i ≤ k < j, that is 0, and they use only the first k + q components of that column.',
          },
          formula: '\\sum_{l=1}^{k+q} a_{il}\\, x_{lj} = 0 \\quad (i \\le k, j > k, k \\le n - q)',
        },
        {
          text: {
            ro: 'Coloanele blocului sunt deci soluții ale unui sistem omogen cu k ecuații și k + q necunoscute. Ecuațiile sunt independente: liniile lui A sunt independente, pentru că A este nesingulară, iar din primele k lipsesc doar zerouri. Soluțiile formează un spațiu de dimensiune q, deci rangul blocului este cel mult q.',
            en: 'The columns of the block are therefore solutions of a homogeneous system with k equations and k + q unknowns. The equations are independent: the rows of A are independent, because A is nonsingular, and from the first k only zeros are missing. The solutions form a space of dimension q, so the rank of the block is at most q.',
          },
        },
        {
          text: {
            ro: 'Mai mic decât q nu poate fi. Ultimele n − k coloane ale lui X sunt independente, deci au împreună rangul n − k. Sub bloc ele mai au n − k − q linii, care pot da rangului cel mult n − k − q, așa că blocul dă cel puțin q.',
            en: 'It cannot be smaller than q. The last n − k columns of X are independent, so together they have rank n − k. Below the block they have n − k − q more rows, which can give the rank at most n − k − q, so the block gives at least q.',
          },
        },
      ],
      seFace: true,
      proba: ({ n, A, da: { X } }) => {
        const [, q] = latimiBanda(A)
        return Array.from({ length: Math.max(0, n - q) }, (_, k) => k + 1).every((k) => k === n || rang(X!.slice(0, k + q).map((l) => l.slice(k))) === q)
      },
      exemplu: {
        A: [[1, 1, 0], [1, 2, 1], [0, 1, 2]],
        rezultat: { X: [[3, -2, 1], [-2, 2, -1], [1, -1, 1]] },
        text: { ro: 'Aici q = 1. Pentru k = 1 blocul este [−2 1; 2 −1], cu a doua linie opusă primei; pentru k = 2 este ultima coloană.', en: 'Here q = 1. For k = 1 the block is [−2 1; 2 −1], with the second row opposite to the first; for k = 2 it is the last column.' },
      },
    },
    {
      operatie: 'inversa',
      daca: ['nesingulara'],
      text: {
        ro: 'Inversa unei matrice bandă nesingulare nu este, în general, o matrice bandă: se pot umple și colțurile.',
        en: 'The inverse of a nonsingular banded matrix is not, in general, a banded matrix: the corners can fill in too.',
      },
      motiv: {
        ro: 'Coloana j a inversei este soluția sistemului Ax = e_j, unde e_j are 1 pe linia j și 0 în rest. Fiecare ecuație leagă o necunoscută de vecinele ei, deci acel 1 poate schimba, din aproape în aproape, și necunoscutele depărtate de linia j. De aceea un sistem cu o matrice bandă nu se rezolvă prin inversă: inversa nu mai are zerourile care fac calculul ieftin.',
        en: 'Column j of the inverse is the solution of the system Ax = e_j, where e_j has 1 in row j and 0 elsewhere. Every equation ties an unknown to its neighbours, so that 1 can change, from neighbour to neighbour, the unknowns far from row j too. This is why a system with a banded matrix is not solved through the inverse: the inverse no longer has the zeros that make the computation cheap.',
      },
      nuAre: { natura: 'banda' },
      exemplu: { A: [[1, 1, 0], [1, 2, 1], [0, 1, 2]], rezultat: { X: [[3, -2, 1], [-2, 2, -1], [1, -1, 1]] } },
    },
    {
      operatie: 'G',
      daca: ['lider'],
      text: {
        ro: 'Dacă A este o matrice bandă de lățimi r și q și submatricele ei lider principale A[1], ..., A[n−1] sunt nesingulare, eliminarea fără pivotare dă A = LU, în care L are cel mult r diagonale nenule sub cea principală, iar U are cel mult q diagonale nenule deasupra ei, cele mai apropiate de ea.',
        en: 'If A is a banded matrix with widths r and q and its leading principal submatrices A[1], ..., A[n−1] are nonsingular, elimination without pivoting gives A = LU, in which L has at most r nonzero diagonals below the main one, and U has at most q nonzero diagonals above it, the nearest to it.',
      },
      formula: 'l_{ij} = 0 \\quad (i - j > r), \\qquad u_{ij} = 0 \\quad (j - i > q)',
      semne: latimile,
      motiv: {
        ro: 'Determinantul lui A[k] este produsul primilor k pivoți, deci pivoții la care se împarte sunt nenuli. La pasul k, sub pivot pot fi nenule doar elementele din liniile k + 1 : k + r, iar în dreapta lui doar cele din coloanele k + 1 : k + q. Scăderile schimbă deci doar blocul de la întretăierea lor, care este în bandă: linia trece de coloană cu cel mult r − 1, iar coloana de linie cu cel mult q − 1. Zerourile din afara benzii rămân, așa că la pasul următor se întâmplă același lucru. În interiorul benzii zerourile se pot umple.',
        en: 'The determinant of A[k] is the product of the first k pivots, so the pivots by which one divides are nonzero. At step k, below the pivot only the entries in rows k + 1 : k + r can be nonzero, and to its right only those in columns k + 1 : k + q. So the subtractions change only the block where they cross, which is inside the band: the row exceeds the column by at most r − 1, and the column exceeds the row by at most q − 1. The zeros outside the band stay, so the same happens at the next step. Inside the band zeros can fill in.',
      },
      notiune: 'banda',
      are: [{ factor: 'L', natura: 'banda', latimi: ([r]) => [r, 0] }, { factor: 'U', natura: 'banda', latimi: ([, q]) => [0, q] }],
      exemplu: {
        A: [[1, 1, 0, 0], [2, 3, 1, 0], [1, 2, 2, 1], [0, 1, 2, 3]],
        rezultat: { L: [[1, 0, 0, 0], [2, 1, 0, 0], [1, 1, 1, 0], [0, 1, 1, 1]], U: [[1, 1, 0, 0], [0, 1, 1, 0], [0, 0, 1, 1], [0, 0, 0, 2]] },
        text: { ro: 'Aici r = 2 și q = 1.', en: 'Here r = 2 and q = 1.' },
      },
      sursa: [{ doc: 'carte', loc: 'Teorema 2.9' }],
    },
    {
      operatie: 'G',
      daca: ['nesingulara', { spus: { ro: 'A[k], cu k < n, este singulară', en: 'A[k], with k < n, is singular' }, tine: (A) => nuAre('lider', A) }],
      text: {
        ro: 'Eliminarea fără pivotare se oprește și pe o matrice bandă nesingulară, când o submatrice A[k], cu k < n, este singulară.',
        en: 'Elimination without pivoting stops on a nonsingular banded matrix too, when some submatrix A[k], with k < n, is singular.',
      },
      motiv: {
        ro: 'Determinantul lui A[k] este produsul primilor k pivoți. La primul k pentru care A[k] este singulară, pivotul u_kk iese 0, iar la el nu se poate împărți.',
        en: 'The determinant of A[k] is the product of the first k pivots. At the first k for which A[k] is singular, the pivot u_kk comes out 0, and dividing by it is not possible.',
      },
      notiune: 'lider',
      nuMerge: true,
      exemplu: { A: [[1, 1, 0], [1, 1, 1], [0, 1, 1]], text: { ro: 'A[2] = [1 1; 1 1] este singulară: al doilea pivot este 1 − 1 · 1 = 0, deși A este nesingulară.', en: 'A[2] = [1 1; 1 1] is singular: the second pivot is 1 − 1 · 1 = 0, although A is nonsingular.' } },
    },
    {
      operatie: 'GPP',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă A este o matrice bandă nesingulară de lățimi r și q, factorul U din PA = LU, cu pivotare parțială, are cel mult q + r diagonale nenule deasupra celei principale, cele mai apropiate de ea.',
        en: 'If A is a nonsingular banded matrix with widths r and q, the factor U of PA = LU, with partial pivoting, has at most q + r nonzero diagonals above the main one, the nearest to it.',
      },
      formula: 'u_{ij} = 0 \\quad (j - i > q + r)',
      semne: latimile,
      motiv: {
        ro: 'La pasul k pivotul se caută în liniile k : k + r, pentru că mai jos coloana k are zerouri. Linia k + r ajunge până la coloana k + r + q, iar cele de deasupra ei nu trec de ea. Linia aleasă, adusă pe locul k, are deci cel mult q + r elemente nenule în dreapta pivotului. Scăderile schimbă doar liniile k + 1 : k + r și nu trec nici ele de coloana k + r + q, deci la pasul următor marginea este aceeași.',
        en: 'At step k the pivot is looked for in rows k : k + r, because below them column k has zeros. Row k + r reaches column k + r + q, and those above it do not go past it. So the row picked, brought to place k, has at most q + r nonzero entries to the right of the pivot. The subtractions change only rows k + 1 : k + r and do not go past column k + r + q either, so at the next step the bound is the same.',
      },
      notiune: 'banda',
      are: [{ factor: 'U', natura: 'banda', latimi: ([r, q]) => [0, q + r] }],
      exemplu: PIVOTARE,
      sursa: [{ doc: 'carte', loc: 'Teorema 2.10' }],
    },
    {
      operatie: 'GPP',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă A este o matrice bandă nesingulară de lățimi r și q, factorul L din PA = LU, cu pivotare parțială, are sub diagonală cel mult r elemente nenule pe fiecare coloană.',
        en: 'If A is a nonsingular banded matrix with widths r and q, the factor L of PA = LU, with partial pivoting, has at most r nonzero entries below the diagonal in each column.',
      },
      motiv: {
        ro: 'La pasul k doar liniile k + 1 : k + r au ceva de anulat, deci se calculează cel mult r multiplicatori. Interschimbările următoare îi pot muta pe alte linii, dar nu adaugă alții.',
        en: 'At step k only rows k + 1 : k + r have something to annihilate, so at most r multipliers are computed. The later swaps can move them to other rows, but they add no others.',
      },
      seFace: true,
      proba: ({ A, da: { L } }) => L!.every((_, j) => L!.filter((l, i) => i > j && l[j] !== 0).length <= latimiBanda(A)[0]),
      sursa: [{ doc: 'carte', loc: 'secțiunea 2.9' }],
    },
    {
      operatie: 'GPP',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă A este o matrice bandă nesingulară de lățimi r și q, factorul U din PA = LU, cu pivotare parțială, nu este, în general, o matrice bandă de lățime superioară q, ca A: banda se poate lărgi cu r.',
        en: 'If A is a nonsingular banded matrix with widths r and q, the factor U of PA = LU, with partial pivoting, is not, in general, a banded matrix of upper width q, like A: the band can widen by r.',
      },
      formula: 'u_{k,k+q+r}\\, (u_{k,k+q+r} - a_{k+r,k+q+r}) = 0 \\quad (k + q + r \\le n)',
      semne: latimile,
      motiv: {
        ro: 'Linia k + r este atinsă prima dată la pasul k. Până atunci este cea a lui A, deci ajunge până la coloana k + r + q. Celelalte linii din care poate veni pivotul, k : k + r − 1, se opresc cel târziu la coloana k + r + q − 1. Așadar u_(k,k+q+r) este a_(k+r,k+q+r) când pivotul vine chiar din linia k + r și 0 altfel.',
        en: 'Row k + r is touched for the first time at step k. Until then it is that of A, so it reaches column k + r + q. The other rows from which the pivot can come, k : k + r − 1, stop at column k + r + q − 1 at the latest. So u_(k,k+q+r) is a_(k+r,k+q+r) when the pivot comes exactly from row k + r, and 0 otherwise.',
      },
      nuAre: { factor: 'U', natura: 'banda', latimi: ([, q]) => [0, q] },
      exemplu: PIVOTARE,
      sursa: [{ doc: 'carte', loc: 'secțiunea 2.9' }],
    },
    {
      operatie: 'GPP',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă A este o matrice bandă nesingulară de lățimi r și q, factorul L din PA = LU, cu pivotare parțială, nu este, în general, o matrice bandă de lățime inferioară r.',
        en: 'If A is a nonsingular banded matrix with widths r and q, the factor L of PA = LU, with partial pivoting, is not, in general, a banded matrix of lower width r.',
      },
      motiv: {
        ro: 'Multiplicatorii pasului k sunt calculați în liniile k + 1 : k + r, dar coboară odată cu liniile lor la interschimbările următoare, iar coborârea se poate repeta la fiecare pas, până la linia n. În tabloul algoritmului GPPb multiplicatorii rămân unde au fost calculați, deci în bandă; L îi are mutați.',
        en: 'The multipliers of step k are computed in rows k + 1 : k + r, but they move down together with their rows at the later swaps, and this can happen again at every step, down to row n. In the array of algorithm GPPb the multipliers stay where they were computed, so inside the band; L has them moved.',
      },
      nuAre: { factor: 'L', natura: 'banda', latimi: ([r]) => [r, 0] },
      exemplu: PIVOTARE,
      sursa: [{ doc: 'carte', loc: 'secțiunea 2.9' }],
    },
    {
      operatie: 'ldlt',
      daca: ['simetrica', 'lider'],
      text: {
        ro: 'Dacă A este o matrice bandă simetrică, cu q = r, și submatricele ei lider principale A[1], ..., A[n−1] sunt nesingulare, atunci A = LDLᵀ, în care D este diagonală, iar L are cel mult r diagonale nenule sub cea principală, cele mai apropiate de ea.',
        en: 'If A is a symmetric banded matrix, with q = r, and its leading principal submatrices A[1], ..., A[n−1] are nonsingular, then A = LDLᵀ, in which D is diagonal, and L has at most r nonzero diagonals below the main one, the nearest to it.',
      },
      formula: 'l_{ij} = 0 \\quad (i - j > r)',
      semne: latimile,
      motiv: {
        ro: 'Eliminarea fără pivotare dă A = LU, cu L în bandă. La fiecare pas blocul rămas este tot simetric: la pasul k, din elementul (i, j) se scade produsul elementelor (i, k) și (k, j), împărțit la pivot, iar la început (i, k) și (k, i) sunt egale, deci scăderea este aceeași pentru (i, j) și (j, i). Linia pivotului este așadar transpusa coloanei lui: u_kj = l_jk u_kk pentru j > k. Dacă D are pivoții pe diagonală, aceasta înseamnă U = DLᵀ.',
        en: 'Elimination without pivoting gives A = LU, with L inside the band. At every step the block that remains is symmetric again: at step k, the product of entries (i, k) and (k, j), divided by the pivot, is subtracted from entry (i, j), and (i, k) and (k, i) are equal before it, so the subtraction is the same for (i, j) and (j, i). So the row of the pivot is the transpose of its column: u_kj = l_jk u_kk for j > k. If D has the pivots on its diagonal, this means U = DLᵀ.',
      },
      notiune: 'ldlt',
      are: [{ factor: 'L', natura: 'banda', latimi: ([r]) => [r, 0] }, { factor: 'D', natura: 'diagonala' }],
      exemplu: { A: [[1, 2, 0], [2, 3, 1], [0, 1, 1]], rezultat: { L: [[1, 0, 0], [2, 1, 0], [0, -1, 1]], D: [[1, 0, 0], [0, -1, 0], [0, 0, 2]] } },
      sursa: [{ doc: 'slide', curs: 'III', titlu: 'Sisteme simetrice', pentru: { ro: 'Factorizarea, la o matrice oarecare', en: 'The factorization, for a general matrix' } }],
    },
    {
      operatie: 'cholesky',
      daca: ['spd'],
      text: {
        ro: 'Dacă A este o matrice bandă simetrică și pozitiv definită, cu q = r, factorul Cholesky L din A = LLᵀ are cel mult r diagonale nenule sub cea principală, cele mai apropiate de ea.',
        en: 'If A is a banded matrix that is symmetric and positive definite, with q = r, the Cholesky factor L of A = LLᵀ has at most r nonzero diagonals below the main one, the nearest to it.',
      },
      formula: 'l_{ij} = 0 \\quad (i - j > r)',
      semne: latimile,
      motiv: {
        ro: 'Coloanele lui L se calculează pe rând: l_ik este (a_ik − l_i1 l_k1 − ... − l_(i,k−1) l_(k,k−1))/l_kk. Pentru i > k + r, a_ik este 0, iar elementele din stânga lui l_ik, pe aceeași linie, sunt și mai departe de diagonală, deci au ieșit deja 0. Așadar și l_ik este 0, coloană după coloană.',
        en: 'The columns of L are computed one after the other: l_ik is (a_ik − l_i1 l_k1 − ... − l_(i,k−1) l_(k,k−1))/l_kk. For i > k + r, a_ik is 0, and the entries to the left of l_ik, in the same row, are even further from the diagonal, so they have already come out 0. Hence l_ik is 0 too, column after column.',
      },
      are: [{ factor: 'L', natura: 'banda', latimi: ([r]) => [r, 0] }],
      exemplu: { A: [[4, 2, 0], [2, 10, -6], [0, -6, 5]], rezultat: { L: [[2, 0, 0], [1, 3, 0], [0, -2, 1]] } },
      sursa: [{ doc: 'carte', loc: 'secțiunea 2.11' }],
    },
    {
      operatie: 'qr',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă A este o matrice bandă nesingulară de lățimi r și q, în A = QR factorul ortogonal Q are cel mult r diagonale nenule sub cea principală, iar R are cel mult q + r diagonale nenule deasupra ei, cele mai apropiate de ea.',
        en: 'If A is a nonsingular banded matrix with widths r and q, in A = QR the orthogonal factor Q has at most r nonzero diagonals below the main one, and R has at most q + r nonzero diagonals above it, the nearest to it.',
      },
      formula: 'q_{ij} = 0 \\quad (i - j > r), \\qquad r_{ij} = 0 \\quad (j - i > q + r)',
      semne: (c) => ({ ...latimile(c), W: calculeaza('inversa', c.da.R!)!.X! }),
      motiv: {
        ro: 'La pasul k sunt de anulat cel mult r elemente, în liniile k + 1 : k + r, deci se combină doar liniile k : k + r, iar ele ajung cel mult până la coloana k + r + q: de aici R. Deasupra diagonalei Q se poate umple. Demonstrația nu depinde de felul în care se calculează Q și R.',
        en: 'At step k at most r entries have to be annihilated, in rows k + 1 : k + r, so only rows k : k + r are combined, and they reach at most column k + r + q: hence R. Above the diagonal Q can fill in. The proof does not depend on how Q and R are computed.',
      },
      demonstratie: [
        {
          text: {
            ro: 'De demonstrat: dacă A este o matrice bandă nesingulară de lățimi r și q, iar A = QR cu Q ortogonală și R superior triunghiulară, atunci q_ij = 0 pentru i − j > r și r_ij = 0 pentru j − i > q + r.',
            en: 'To prove: if A is a nonsingular banded matrix with widths r and q, and A = QR with Q orthogonal and R upper triangular, then q_ij = 0 for i − j > r and r_ij = 0 for j − i > q + r.',
          },
        },
        {
          text: {
            ro: 'R este nesingulară odată cu A, iar inversa ei, W = R⁻¹, este tot superior triunghiulară. Din A = QR rezultă Q = AW. În suma lui q_ij, a_ik este 0 pentru k < i − r, iar w_kj este 0 pentru k > j. Dacă i − j > r, orice k este mai mic decât i − r sau mai mare decât j, deci toți termenii sunt 0.',
            en: 'R is nonsingular together with A, and its inverse, W = R⁻¹, is again upper triangular. From A = QR it follows that Q = AW. In the sum of q_ij, a_ik is 0 for k < i − r, and w_kj is 0 for k > j. If i − j > r, every k is less than i − r or greater than j, so all the terms are 0.',
          },
          formula: 'q_{ij} = \\sum_{k=1}^{n} a_{ik}\\, w_{kj}, \\qquad q_{ij} = 0 \\quad (i - j > r)',
        },
        {
          text: {
            ro: 'Din QᵀQ = I rezultă R = QᵀA. În suma lui r_ij, q_ki este 0 pentru k > i + r, după pasul dinainte, iar a_kj este 0 pentru k < j − q. Dacă j − i > q + r, orice k este mai mare decât i + r sau mai mic decât j − q, deci toți termenii sunt 0.',
            en: 'From QᵀQ = I it follows that R = QᵀA. In the sum of r_ij, q_ki is 0 for k > i + r, by the previous step, and a_kj is 0 for k < j − q. If j − i > q + r, every k is greater than i + r or less than j − q, so all the terms are 0.',
          },
          formula: 'r_{ij} = \\sum_{k=1}^{n} q_{ki}\\, a_{kj}, \\qquad r_{ij} = 0 \\quad (j - i > q + r)',
        },
      ],
      are: [{ factor: 'Q', natura: 'ortogonala' }, { factor: 'Q', natura: 'banda', latimi: ([r]) => [r, Infinity] }, { factor: 'R', natura: 'banda', latimi: ([r, q]) => [0, q + r] }],
      exemplu: { A: ROTATII.A, rezultat: { Q: ROTATII.Q, R: ROTATII.R }, text: { ro: 'Aici r = q = 1, iar r_13 = −4.', en: 'Here r = q = 1, and r_13 = −4.' } },
    },
    {
      operatie: 'qr',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă A este o matrice bandă nesingulară de lățimi r și q, factorul R din A = QR nu este, în general, o matrice bandă de lățime superioară q, ca A: banda se poate lărgi cu r.',
        en: 'If A is a nonsingular banded matrix with widths r and q, the factor R of A = QR is not, in general, a banded matrix of upper width q, like A: the band can widen by r.',
      },
      formula: 'r_{kk}\\, r_{k,k+q+r} = a_{k+r,k}\\, a_{k+r,k+q+r} \\quad (k + q + r \\le n)',
      semne: latimile,
      motiv: {
        ro: 'Din A = QR și QᵀQ = I rezultă AᵀA = RᵀR. Coloanele k și k + q + r ale lui A se întâlnesc doar pe linia k + r, unde prima se termină și a doua începe, deci elementul lui AᵀA este un singur produs. Coloanele lui R cu aceleași numere se întâlnesc doar pe linia k. Cum r_kk este nenul, elementul de pe marginea lui R este nenul exact când cele două elemente de pe marginile lui A sunt nenule.',
        en: 'From A = QR and QᵀQ = I it follows that AᵀA = RᵀR. Columns k and k + q + r of A meet only in row k + r, where the first ends and the second begins, so the entry of AᵀA is a single product. The columns of R with the same numbers meet only in row k. As r_kk is nonzero, the entry on the edge of R is nonzero exactly when the two entries on the edges of A are nonzero.',
      },
      nuAre: { factor: 'R', natura: 'banda', latimi: ([, q]) => [0, q] },
      exemplu: { A: ROTATII.A, rezultat: { R: ROTATII.R } },
      sursa: [{ doc: 'carte', loc: 'Problema 3.23', pentru: { ro: 'Cazul unei matrice tridiagonale', en: 'The case of a tridiagonal matrix' } }],
    },
    {
      operatie: 'pasQR',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă A este o matrice bandă nesingulară de lățimi r și q, matricea RQ dată de un pas QR (A = QR, apoi RQ) are cel mult r diagonale nenule sub cea principală, cele mai apropiate de ea.',
        en: 'If A is a nonsingular banded matrix with widths r and q, the matrix RQ given by a QR step (A = QR, then RQ) has at most r nonzero diagonals below the main one, the nearest to it.',
      },
      formula: '(RQ)_{ij} = 0 \\quad (i - j > r)',
      semne: latimile,
      motiv: {
        ro: 'În suma elementului (i, j) al lui RQ, termenii cu k < i sunt 0, pentru că R este superior triunghiulară, iar cei cu k > j + r sunt 0, din forma lui Q. Dacă i − j > r, nu rămâne niciun termen.',
        en: 'In the sum of entry (i, j) of RQ, the terms with k < i are 0, because R is upper triangular, and those with k > j + r are 0, from the shape of Q. If i − j > r, no term is left.',
      },
      are: [{ natura: 'banda', latimi: ([r]) => [r, Infinity] }],
    },
    {
      operatie: 'pasQR',
      daca: ['simetrica', 'nesingulara'],
      text: {
        ro: 'Dacă A este o matrice bandă simetrică și nesingulară, cu q = r, matricea RQ dată de un pas QR este simetrică și are cel mult r diagonale nenule sub cea principală și cel mult r deasupra ei, cele mai apropiate de ea.',
        en: 'If A is a symmetric and nonsingular banded matrix, with q = r, the matrix RQ given by a QR step is symmetric and has at most r nonzero diagonals below the main one and at most r above it, the nearest to it.',
      },
      formula: '(RQ)_{ij} = 0 \\quad (i - j > r), \\qquad (RQ)_{ij} = 0 \\quad (j - i > r)',
      semne: latimile,
      motiv: {
        ro: 'RQ = QᵀAQ este simetrică odată cu A. Zerourile de sub a r-a subdiagonală apar deci, în oglindă, și deasupra celei de a r-a supradiagonale.',
        en: 'RQ = QᵀAQ is symmetric together with A. The zeros below the r-th subdiagonal therefore appear, mirrored, above the r-th superdiagonal too.',
      },
      are: [{ natura: 'simetrica' }, { natura: 'banda', latimi: ([r]) => [r, r] }],
    },
    {
      operatie: 'pasQR',
      daca: ['nesingulara', NESIMETRICA],
      text: {
        ro: 'Dacă A este o matrice bandă nesingulară de lățimi r și q, dar nu este simetrică, matricea RQ dată de un pas QR nu este, în general, o matrice bandă de aceleași lățimi: se poate umple deasupra benzii.',
        en: 'If A is a nonsingular banded matrix with widths r and q but not symmetric, the matrix RQ given by a QR step is not, in general, a banded matrix with the same widths: it can fill in above the band.',
      },
      motiv: {
        ro: 'Din forma lui Q și a lui R ies zerouri doar sub a r-a subdiagonală a produsului RQ. Cele de deasupra vin, la o matrice simetrică, din faptul că RQ este egală cu transpusa ei; fără simetrie nu le mai cere nimic.',
        en: 'The shapes of Q and R give zeros only below the r-th subdiagonal of the product RQ. For a symmetric matrix, those above come from the fact that RQ equals its transpose; without symmetry nothing asks for them any more.',
      },
      nuAre: { natura: 'banda', latimi: ([r, q]) => [r, q] },
      exemplu: { A: ROTATII.A, rezultat: { X: [[2.2, -5.96, 1.28], [4, 1, -3], [0, 2.4, 1.8]] } },
    },
  ],
  faraAfirmatie: {},

  fapte: [
    {
      ce: 'memorie',
      text: {
        ro: 'Dintre elementele unei matrice bandă de ordin n și de lățimi r și q pot fi nenule cel mult n(r + q + 1) − r(r + 1)/2 − q(q + 1)/2, deci matricea încape într-un tablou cu r + q + 1 linii și n coloane, câte o linie pentru fiecare diagonală.',
        en: 'Of the entries of a banded matrix of order n with widths r and q at most n(r + q + 1) − r(r + 1)/2 − q(q + 1)/2 can be nonzero, so the matrix fits in an array with r + q + 1 rows and n columns, one row for each diagonal.',
      },
      formula: 'N = n\\, (r + q + 1) - \\frac{r\\, (r + 1)}{2} - \\frac{q\\, (q + 1)}{2}',
      semne: (c) => {
        const [r, q] = latimiBanda(c.A)
        return { r, q, N: suma(1, c.n, (i) => suma(1, c.n, (j) => (i - j <= r && j - i <= q ? 1 : 0))) }
      },
      motiv: {
        ro: 'Diagonala aflată la distanța d de cea principală are n − d elemente. Față de n(r + q + 1), lipsesc deci 1 + 2 + ... + r sub cea principală și 1 + 2 + ... + q deasupra ei. Formula le scade, unde N este numărul de poziții din bandă. În tablou, elementele unei coloane a lui A rămân pe aceeași coloană; câteva locuri de la capetele liniilor nu se folosesc.',
        en: 'The diagonal at distance d from the main one has n − d entries. So, compared with n(r + q + 1), 1 + 2 + ... + r are missing below the main one and 1 + 2 + ... + q above it. The formula subtracts them, where N is the number of positions in the band. In the array, the entries of a column of A stay in the same column; a few places at the ends of the rows are not used.',
      },
      notiune: 'memorie',
      sursa: [{ doc: 'carte', loc: 'secțiunea 1.6' }],
    },
    {
      ce: 'produsVector',
      text: {
        ro: 'Produsul y = Ax dintre o matrice bandă A de lățimi r și q și un vector x costă cel mult n(2r + 2q + 1) flopi, față de 2n² − n la o matrice plină.',
        en: 'The product y = Ax of a banded matrix A with widths r and q and a vector x takes at most n(2r + 2q + 1) flops, against 2n² − n for a full matrix.',
      },
      formula: 'y_i = \\sum_{j=\\max(1, i-r)}^{\\min(n, i+q)} a_{ij}\\, x_j',
      semne: (c) => ({ ...latimile(c), x: membru(c.n), y: calculeaza('produs', c.A, membru(c.n))!.X! }),
      motiv: {
        ro: 'O linie are cel mult r + q + 1 elemente în bandă, deci cere cel mult r + q + 1 înmulțiri și r + q adunări.',
        en: 'A row has at most r + q + 1 entries in the band, so it takes at most r + q + 1 multiplications and r + q additions.',
      },
      numere: { '2n² − n': (n) => suma(1, n, () => n + (n - 1)) },
    },
    {
      ce: 'sistem',
      daca: ['nesingulara', { spus: { ro: 'eliminarea fără pivotare merge până la capăt', en: 'elimination without pivoting runs to the end' }, tine: (A) => are('lider', A) }],
      text: {
        ro: 'Dacă A este o matrice bandă nesingulară de lățimi r și q, iar eliminarea fără pivotare merge până la capăt, un sistem Ax = b se rezolvă în cel mult n(2rq + 3r + 2q + 1) flopi: algoritmul Gb dă A = LU în cel mult n(2rq + r), sistemul Ly = b cere cel mult 2nr, iar algoritmul UTRISb rezolvă Ux = y în cel mult n(2q + 1). La n = 1000 și r = q = 10 sunt 249 295 de flopi, față de aproximativ 670 de milioane pentru eliminarea unei matrice pline.',
        en: 'If A is a nonsingular banded matrix with widths r and q and elimination without pivoting runs to the end, a system Ax = b is solved in at most n(2rq + 3r + 2q + 1) flops: algorithm Gb gives A = LU in at most n(2rq + r), the system Ly = b takes at most 2nr, and algorithm UTRISb solves Ux = y in at most n(2q + 1). For n = 1000 and r = q = 10 there are 249 295 flops, against about 670 million for the elimination of a full matrix.',
      },
      formula: 'C \\le n\\, (2 r q + 3 r + 2 q + 1)',
      semne: ({ n, A }) => {
        const [r, q] = latimiBanda(A)
        return { r, q, C: eliminare(n, r, q) + inainte(n, r) + inapoi(n, q) }
      },
      // toți pivoții se găsesc și sunt nenuli, și ultimul, la care împarte UTRISb
      proba: (A) => pivotiNenuli(calculeaza('G', A)?.U),
      motiv: {
        ro: 'Un pas al eliminării are cel mult r împărțiri, rq înmulțiri și rq scăderi. O necunoscută din Ly = b cere cel mult r înmulțiri și r scăderi, iar una din Ux = y cel mult q înmulțiri, q scăderi și o împărțire. Spre capetele diagonalei sunt mai puține, de aceea în formulă, unde C este numărul exact de flopi, este o margine.',
        en: 'A step of the elimination has at most r divisions, rq multiplications and rq subtractions. An unknown of Ly = b takes at most r multiplications and r subtractions, and one of Ux = y at most q multiplications, q subtractions and one division. Towards the ends of the diagonal there are fewer, which is why the formula, where C is the exact number of flops, has a bound.',
      },
      numere: {
        '249295': () => eliminare(1000, 10, 10) + inainte(1000, 10) + inapoi(1000, 10),
        '670000000': () => suma(1, 999, (k) => (1000 - k) * (1 + 2 * (1000 - k))) + 2 * 1000 ** 2,
      },
    },
    {
      ce: 'sistem',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă A este o matrice bandă nesingulară de lățimi r și q, un sistem Ax = b se rezolvă cu pivotare parțială în cel mult n(2r² + 2rq + 5r + 2q + 1) flopi, plus cel mult nr comparații: algoritmul GPPb dă PA = LU în cel mult n(2r² + 2rq + r), sistemul Ly = Pb cere cel mult 2nr, iar algoritmul UTRISb, cu q + r diagonale deasupra celei principale, rezolvă Ux = y în cel mult n(2r + 2q + 1).',
        en: 'If A is a nonsingular banded matrix with widths r and q, a system Ax = b is solved with partial pivoting in at most n(2r² + 2rq + 5r + 2q + 1) flops, plus at most nr comparisons: algorithm GPPb gives PA = LU in at most n(2r² + 2rq + r), the system Ly = Pb takes at most 2nr, and algorithm UTRISb, with q + r diagonals above the main one, solves Ux = y in at most n(2r + 2q + 1).',
      },
      formula: 'C \\le n\\, (2 r^2 + 2 r q + 5 r + 2 q + 1)',
      semne: ({ n, A }) => {
        const [r, q] = latimiBanda(A)
        return { r, q, C: eliminare(n, r, q + r) + inainte(n, r) + inapoi(n, q + r) }
      },
      proba: (A) => pivotiNenuli(calculeaza('GPP', A)?.U),
      motiv: {
        ro: 'Linia pivotului are cel mult q + r elemente la dreapta lui, deci costurile sunt cele fără pivotare, cu q + r în locul lui q. Formula le adună, unde C este numărul exact de flopi. Pentru o matrice strict diagonal dominantă pe linii sau simetrică și pozitiv definită pivotarea nu este necesară.',
        en: 'The pivot row has at most q + r entries to its right, so the costs are those without pivoting, with q + r in place of q. The formula adds them up, where C is the exact number of flops. For a matrix that is strictly row diagonally dominant or symmetric and positive definite, pivoting is not necessary.',
      },
    },
    {
      ce: 'sistem',
      daca: ['spd'],
      text: {
        ro: 'Dacă A este o matrice bandă simetrică și pozitiv definită, cu q = r, factorizarea Cholesky cu buclele oprite la marginea benzii cere cel mult n(r² + 2r) flopi și n radicali, față de cel mult n(2r² + r) flopi pentru A = LU. Când r crește, raportul lor se apropie de 1/2; pentru r = 1, flopii sunt la fel de mulți.',
        en: 'If A is a banded matrix that is symmetric and positive definite, with q = r, the Cholesky factorization with its loops stopped at the edge of the band takes at most n(r² + 2r) flops and n square roots, against at most n(2r² + r) flops for A = LU. As r grows, their ratio approaches 1/2; for r = 1, there are just as many flops.',
      },
      formula: 'C \\le n\\, (r^2 + 2 r)',
      semne: ({ n, A }) => {
        const [r] = latimiBanda(A)
        // la pasul k: împărțirile coloanei k, apoi câte o înmulțire și o scădere pentru fiecare element din triunghi
        return { r, C: suma(1, n - 1, (k) => suma(1, Math.min(r, n - k), (i) => 1 + suma(1, i, () => 1 + 1))) }
      },
      proba: (A) => !!calculeaza('cholesky', A),
      motiv: {
        ro: 'La pasul k sunt cel mult r împărțiri, iar din blocul r × r care rămâne în bandă se schimbă doar triunghiul inferior, cu diagonala: cel mult r(r + 1)/2 poziții, fiecare cu o înmulțire și o scădere. Formula are numărul lor, unde C este cel exact. Eliminarea schimbă tot blocul, cu r² elemente. Pentru r = 1 blocul are un singur element, deci nu este nimic de înjumătățit.',
        en: 'At step k there are at most r divisions, and of the r × r block that remains in the band only the lower triangle changes, with the diagonal: at most r(r + 1)/2 positions, each with one multiplication and one subtraction. The formula has their number, where C is the exact one. Elimination changes the whole block, with r² entries. For r = 1 the block has a single entry, so there is nothing to halve.',
      },
      numere: { n: (n) => suma(1, n, () => 1) },
      notiune: 'cholesky',
      sursa: [{ doc: 'carte', loc: 'secțiunea 2.11' }],
    },
  ],
}

export default tip

import type { Rnd } from '../naturi/_comun'
import { are, genereaza, oricare, rang } from '../natura'
import type { Conditie, Matrice, TipMatrice } from './_forma'
import { calculeaza, determinant, nuAre } from './_operatii'

const suma = (deLa: number, panaLa: number, f: (k: number) => number): number => {
  let s = 0
  for (let k = deLa; k <= panaLa; k++) s += f(k)
  return s
}
// câte poziții (i, j) de ordin n sunt în tiparul dat
const pozitii = (n: number, f: (i: number, j: number) => boolean): number => suma(1, n, (i) => suma(1, n, (j) => (f(i, j) ? 1 : 0)))
const superiorHessenberg = (i: number, j: number): boolean => i <= j + 1
const minus = (A: Matrice, x: number): Matrice => A.map((l, i) => l.map((e, j) => e - (i === j ? x : 0)))
const deAproape = (x: number, y: number): boolean => Math.abs(x - y) <= 1e-6 * Math.max(1, Math.abs(x))

// O matrice Hessenberg simetrică este tridiagonală, iar una generată la întâmplare aproape niciodată nu este simetrică.
const simetrica = (n: number, rnd: Rnd): [Matrice] => {
  const T = oricare('tridiagonala', [n, n], rnd) as Matrice
  return [T.map((l, i) => l.map((x, j) => (j > i ? T[j][i] : x)))]
}
const pozitivDefinita = (n: number, rnd: Rnd): [Matrice] => [genereaza({ tip: 'matrice', natura: 'tridiagonalaSpd', forma: [n, n] }, rnd) as Matrice]

const IREDUCTIBILA: Conditie = { spus: { ro: 'toate elementele h_(k+1,k) sunt nenule', en: 'all the entries h_(k+1,k) are nonzero' }, tine: (A) => A.every((l, i) => i === 0 || l[i - 1] !== 0) }
const DESFACUTA: Conditie = { spus: { ro: 'h_(k+1,k) = 0 pentru un k', en: 'h_(k+1,k) = 0 for some k' }, tine: (A) => A.some((l, i) => i > 0 && l[i - 1] === 0) }

// Superior Hessenberg, și tridiagonală, pe care se vede că la pivotarea parțială L nu mai este bidiagonală.
const PIVOTARE = {
  A: [[1, 1, 0], [2, 1, 1], [0, 4, 1]],
  rezultat: { P: [[0, 1, 0], [0, 0, 1], [1, 0, 0]], L: [[1, 0, 0], [0, 1, 0], [0.5, 0.125, 1]], U: [[2, 1, 1], [0, 4, 1], [0, 0, -0.625]] },
  text: {
    ro: 'La pasul 1 pivotul 2 vine din linia 2, iar la pasul 2 pivotul 4 vine din linia 3. Prima linie a lui H coboară de două ori și ajunge ultima, împreună cu multiplicatorul ei din pasul 1, 0.5.',
    en: 'At step 1 the pivot 2 comes from row 2, and at step 2 the pivot 4 comes from row 3. The first row of H moves down two times and ends up last, together with its multiplier from step 1, 0.5.',
  },
}
// Una tridiagonală, deci de amândouă felurile, al cărei Q are numai fracții cu numitorul 25.
const ROTATII = {
  A: [[3, -3, 0], [4, 1, -5], [0, 4, 1]],
  Q: [[0.6, -0.48, 0.64], [0.8, 0.36, -0.48], [0, 0.8, 0.6]],
  R: [[5, -1, -4], [0, 5, -1], [0, 0, 3]],
}

const tip: TipMatrice = {
  id: 'hessenberg',
  ordine: 60,
  titlu: { ro: 'Matrice Hessenberg', en: 'Hessenberg matrix' },
  definitie: {
    ro: 'Triunghiulară, plus diagonala vecină de cealaltă parte.',
    en: 'Triangular, plus the adjacent diagonal on the other side.',
  },
  naturi: ['hessenberg', 'hessenbergInf'],
  tipul: ['hessenberg', 'hessenbergInf'],
  feluri: {
    hessenberg: { ro: 'superior', en: 'upper' },
    hessenbergInf: { ro: 'inferior', en: 'lower' },
  },
  confirmare: {
    hessenberg: {
      ro: '{0} este superior Hessenberg: sub prima subdiagonală sunt doar zerouri.',
      en: '{0} is upper Hessenberg: below the first subdiagonal there are only zeros.',
    },
    hessenbergInf: {
      ro: '{0} este inferior Hessenberg: deasupra primei supradiagonale sunt doar zerouri.',
      en: '{0} is lower Hessenberg: above the first superdiagonal there are only zeros.',
    },
  },
  litere: { A: 'H', B: 'K' },
  notatie: {
    ro: 'H și K sunt matrice Hessenberg de ordin n, cu elementele h_ij și k_ij. Dacă H este superior Hessenberg, h_ij = 0 pentru i > j + 1, deci sub diagonala principală poate fi nenulă doar cea de lângă ea, prima subdiagonală. Dacă este inferior Hessenberg, h_ij = 0 pentru j > i + 1, deci deasupra diagonalei principale poate fi nenulă doar cea de lângă ea, prima supradiagonală. H[k] este submatricea lider principală de ordin k, din primele k linii și k coloane ale lui H, iar I este matricea unitate.',
    en: 'H and K are Hessenberg matrices of order n, with entries h_ij and k_ij. If H is upper Hessenberg, h_ij = 0 for i > j + 1, so below the main diagonal only the one next to it, the first subdiagonal, can be nonzero. If it is lower Hessenberg, h_ij = 0 for j > i + 1, so above the main diagonal only the one next to it, the first superdiagonal, can be nonzero. H[k] is the leading principal submatrix of order k, made of the first k rows and k columns of H, and I is the identity matrix.',
  },
  rost: {
    ro: 'Valorile proprii ale unei matrice A s-ar citi pe diagonala unei forme triunghiulare, dar la o astfel de formă nu se poate ajunge, în general, într-un număr finit de operații, de la ordinul 5 în sus. Se poate ajunge însă la o formă apropiată: pentru orice matrice pătrată A se găsește, cu reflectori, într-un număr finit de operații, o matrice ortogonală Q cu care H = QᵀAQ este superior Hessenberg și are aceleași valori proprii ca A. Algoritmul QR lucrează apoi doar cu H: fiecare pas al lui păstrează forma și costă un număr de flopi proporțional cu n², în loc de n³ la o matrice plină. Și un sistem cu H, când H este nesingulară, se rezolvă în aproximativ 2n² flopi, pentru că fiecare coloană are cel mult un element de anulat. De aceea, când trebuie rezolvate multe sisteme cu A − μI, pentru mai multe numere μ, A se aduce întâi la forma Hessenberg. Una inferior Hessenberg este transpusa uneia superior Hessenberg. O matrice tridiagonală este de amândouă felurile.',
    en: 'The eigenvalues of a matrix A would be read on the diagonal of a triangular form, but such a form cannot be reached, in general, in a finite number of operations, from order 5 on. A nearby form can be reached, though: for every square matrix A one finds, with reflectors, in a finite number of operations, an orthogonal matrix Q for which H = QᵀAQ is upper Hessenberg and has the same eigenvalues as A. The QR algorithm then works only with H: every step of it keeps the form and takes a number of flops proportional to n², instead of n³ for a full matrix. A system with H, too, when H is nonsingular, is solved in about 2n² flops, because every column has at most one entry to annihilate. This is why, when many systems with A − μI have to be solved, for several numbers μ, A is first brought to Hessenberg form. A lower Hessenberg matrix is the transpose of an upper Hessenberg one. A tridiagonal matrix is of both kinds.',
  },
  sursa: [{ doc: 'slide', curs: 'V', titlu: 'Reducerea la forma superior Hessenberg', pentru: { ro: 'Forma Hessenberg a oricărei matrice', en: 'The Hessenberg form of any matrix' } }],
  notiuni: ['reducere_hessenberg', 'algoritmul_qr', 'pas_qr', 'ireductibila', 'hessenberg_gauss', 'asemanare', 'tridiagonala', 'banda', 'rezolvitori'],

  afirmatii: [
    {
      operatie: 'transpusa',
      text: {
        ro: 'Transpusa unei matrice superior Hessenberg este inferior Hessenberg, iar transpusa uneia inferior Hessenberg este superior Hessenberg.',
        en: 'The transpose of an upper Hessenberg matrix is lower Hessenberg, and the transpose of a lower Hessenberg one is upper Hessenberg.',
      },
      motiv: {
        ro: 'Elementul (i, j) al lui Hᵀ este h_ji, deci zerourile trec de cealaltă parte a diagonalei, la aceeași distanță de ea.',
        en: 'Entry (i, j) of Hᵀ is h_ji, so the zeros go to the other side of the diagonal, at the same distance from it.',
      },
      are: [{ din: 'hessenberg', natura: 'hessenbergInf' }, { din: 'hessenbergInf', natura: 'hessenberg' }],
    },
    {
      operatie: 'suma',
      text: {
        ro: 'Suma a două matrice superior Hessenberg este superior Hessenberg, iar suma a două matrice inferior Hessenberg este inferior Hessenberg.',
        en: 'The sum of two upper Hessenberg matrices is upper Hessenberg, and the sum of two lower Hessenberg matrices is lower Hessenberg.',
      },
      motiv: {
        ro: 'Unde amândouă matricele au 0, amândoi termenii sumei h_ij + k_ij sunt 0. De aceea și H − μI rămâne Hessenberg: se schimbă doar diagonala.',
        en: 'Where both matrices have 0, both terms of the sum h_ij + k_ij are 0. This is why H − μI stays Hessenberg too: only the diagonal changes.',
      },
      are: [{ din: 'hessenberg', natura: 'hessenberg' }, { din: 'hessenbergInf', natura: 'hessenbergInf' }],
      sursa: [{ doc: 'carte', loc: 'secțiunea 1.6' }],
    },
    {
      operatie: 'suma',
      din: 'hessenberg',
      cu: { natura: 'hessenbergInf', litera: 'W' },
      text: {
        ro: 'Suma H + W dintre o matrice superior Hessenberg H și una inferior Hessenberg W nu este, în general, superior Hessenberg.',
        en: 'The sum H + W of an upper Hessenberg matrix H and a lower Hessenberg one W is not, in general, upper Hessenberg.',
      },
      motiv: {
        ro: 'Sub prima subdiagonală suma are elementele lui W, iar deasupra primei supradiagonale pe ale lui H. Deci este superior Hessenberg numai când W este tridiagonală, și inferior Hessenberg numai când H este tridiagonală.',
        en: 'Below the first subdiagonal the sum has the entries of W, and above the first superdiagonal those of H. So it is upper Hessenberg only when W is tridiagonal, and lower Hessenberg only when H is tridiagonal.',
      },
      nuAre: { natura: 'hessenberg' },
      exemplu: { A: [[1, 1, 1], [1, 1, 1], [0, 1, 1]], B: [[1, 1, 0], [1, 1, 1], [1, 1, 1]], rezultat: { X: [[2, 2, 1], [2, 2, 2], [1, 2, 2]] } },
    },
    {
      operatie: 'produs',
      text: {
        ro: 'Produsul a două matrice superior Hessenberg are sub diagonala principală cel mult două diagonale nenule, primele două, iar produsul a două matrice inferior Hessenberg are deasupra ei cel mult două diagonale nenule, primele două.',
        en: 'The product of two upper Hessenberg matrices has at most two nonzero diagonals below the main diagonal, the first two, and the product of two lower Hessenberg matrices has at most two nonzero diagonals above it, the first two.',
      },
      motiv: {
        ro: 'La două superior Hessenberg, termenul h_il k_lj poate fi nenul doar dacă i ≤ l + 1 și l ≤ j + 1, deci doar dacă i ≤ j + 2. La două inferior Hessenberg, doar dacă l ≤ i + 1 și j ≤ l + 1, deci j ≤ i + 2.',
        en: 'For two upper Hessenberg ones, the term h_il k_lj can be nonzero only if i ≤ l + 1 and l ≤ j + 1, so only if i ≤ j + 2. For two lower Hessenberg ones, only if l ≤ i + 1 and j ≤ l + 1, so j ≤ i + 2.',
      },
      are: [{ din: 'hessenberg', natura: 'banda', latimi: [2, Infinity] }, { din: 'hessenbergInf', natura: 'banda', latimi: [Infinity, 2] }],
    },
    {
      operatie: 'produs',
      din: 'hessenberg',
      text: {
        ro: 'Produsul a două matrice superior Hessenberg nu este, în general, superior Hessenberg: a doua subdiagonală se poate umple.',
        en: 'The product of two upper Hessenberg matrices is not, in general, upper Hessenberg: the second subdiagonal can fill in.',
      },
      formula: '(HK)_{i+2,i} = h_{i+2,i+1}\\, k_{i+1,i} \\quad (i = 1 : n - 2)',
      motiv: {
        ro: 'Pe a doua subdiagonală rămâne un singur termen din toată suma, deci elementul este nenul de câte ori amândoi factorii lui sunt nenuli.',
        en: 'On the second subdiagonal a single term of the whole sum is left, so the entry is nonzero whenever both its factors are nonzero.',
      },
      nuAre: { natura: 'hessenberg' },
      exemplu: { A: [[1, 1, 1], [1, 1, 1], [0, 1, 1]], B: [[1, 1, 1], [1, 1, 1], [0, 1, 1]], rezultat: { X: [[2, 3, 3], [2, 3, 3], [1, 2, 2]] } },
    },
    {
      operatie: 'produs',
      din: 'hessenbergInf',
      text: {
        ro: 'Produsul a două matrice inferior Hessenberg nu este, în general, inferior Hessenberg: a doua supradiagonală se poate umple.',
        en: 'The product of two lower Hessenberg matrices is not, in general, lower Hessenberg: the second superdiagonal can fill in.',
      },
      formula: '(HK)_{i,i+2} = h_{i,i+1}\\, k_{i+1,i+2} \\quad (i = 1 : n - 2)',
      motiv: {
        ro: 'Pe a doua supradiagonală rămâne un singur termen din toată suma, deci elementul este nenul de câte ori amândoi factorii lui sunt nenuli.',
        en: 'On the second superdiagonal a single term of the whole sum is left, so the entry is nonzero whenever both its factors are nonzero.',
      },
      nuAre: { natura: 'hessenbergInf' },
      exemplu: { A: [[1, 1, 0], [1, 1, 1], [1, 1, 1]], B: [[1, 1, 0], [1, 1, 1], [1, 1, 1]], rezultat: { X: [[2, 2, 1], [3, 3, 2], [3, 3, 2]] } },
    },
    {
      operatie: 'produs',
      din: 'hessenberg',
      cu: { natura: 'superior', litera: 'U' },
      text: {
        ro: 'Produsul dintre o matrice superior Hessenberg H și una superior triunghiulară U, în oricare ordine, este superior Hessenberg.',
        en: 'The product of an upper Hessenberg matrix H and an upper triangular one U, in either order, is upper Hessenberg.',
      },
      formula: '(HU)_{i+1,i} = h_{i+1,i}\\, u_{ii}, \\quad (UH)_{i+1,i} = u_{i+1,i+1}\\, h_{i+1,i} \\quad (i = 1 : n - 1)',
      motiv: {
        ro: 'În HU, termenul h_il u_lj poate fi nenul doar dacă i ≤ l + 1 și l ≤ j, deci i ≤ j + 1. În UH, doar dacă i ≤ l și l ≤ j + 1, deci tot i ≤ j + 1. Pe prima subdiagonală rămâne un singur termen.',
        en: 'In HU, the term h_il u_lj can be nonzero only if i ≤ l + 1 and l ≤ j, so i ≤ j + 1. In UH, only if i ≤ l and l ≤ j + 1, so again i ≤ j + 1. On the first subdiagonal a single term is left.',
      },
      are: [{ natura: 'hessenberg' }],
      sursa: [{ doc: 'carte', loc: 'Propoziția 1.2' }],
    },
    {
      operatie: 'produs',
      din: 'hessenbergInf',
      cu: { natura: 'inferior', litera: 'L' },
      text: {
        ro: 'Produsul dintre o matrice inferior Hessenberg H și una inferior triunghiulară L, în oricare ordine, este inferior Hessenberg.',
        en: 'The product of a lower Hessenberg matrix H and a lower triangular one L, in either order, is lower Hessenberg.',
      },
      formula: '(HL)_{i,i+1} = h_{i,i+1}\\, l_{i+1,i+1}, \\quad (LH)_{i,i+1} = l_{ii}\\, h_{i,i+1} \\quad (i = 1 : n - 1)',
      motiv: {
        ro: 'Transpusele celor două produse sunt LᵀHᵀ și HᵀLᵀ, adică produse dintre o matrice superior Hessenberg și una superior triunghiulară, deci sunt superior Hessenberg.',
        en: 'The transposes of the two products are LᵀHᵀ and HᵀLᵀ, that is products of an upper Hessenberg matrix and an upper triangular one, so they are upper Hessenberg.',
      },
      are: [{ natura: 'hessenbergInf' }],
      sursa: [
        { doc: 'slide', curs: 'II', titlu: 'Matrice in R^(m×n)' },
        { doc: 'carte', loc: 'Propoziția 1.2' },
      ],
    },
    {
      operatie: 'inversa',
      din: 'hessenberg',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă H este superior Hessenberg și nesingulară, inversa ei X poate avea toate elementele nenule, dar în partea de jos liniile sunt proporționale: blocul din ultimele n − k linii și primele k + 1 coloane ale lui X are rangul 1, pentru orice k de la 1 la n − 1.',
        en: 'If H is upper Hessenberg and nonsingular, its inverse X can have all its entries nonzero, but in the lower part the rows are proportional: the block of the last n − k rows and the first k + 1 columns of X has rank 1, for every k from 1 to n − 1.',
      },
      formula: 'X = H^{-1}, \\qquad x_{ij}\\, x_{lm} = x_{im}\\, x_{lj} \\quad (i \\ge j, i \\ge m, l \\ge j, l \\ge m)',
      semne: ({ da: { X } }) => ({ X: X! }),
      motiv: {
        ro: 'Fie X = H⁻¹, deci XH = I. Primele k coloane ale lui H au zerouri sub linia k + 1 și sunt independente. Pentru o linie i > k a lui X, produsul ei cu fiecare dintre ele este 0 și folosește doar primele k + 1 elemente ale liniei. Cele k + 1 elemente verifică deci k ecuații independente, aceleași pentru toate liniile i > k, așa că toate aceste linii sunt pe o singură dreaptă: rangul blocului este cel mult 1. Dacă blocul ar fi nul, ultimele n − k linii ale lui X ar avea elemente nenule doar în n − k − 1 coloane, deci nu ar fi independente.',
        en: 'Let X = H⁻¹, so XH = I. The first k columns of H have zeros below row k + 1 and are independent. For a row i > k of X, its product with each of them is 0 and uses only the first k + 1 entries of the row. These k + 1 entries therefore satisfy k independent equations, the same for all the rows i > k, so all these rows lie on a single line: the rank of the block is at most 1. If the block were zero, the last n − k rows of X would have nonzero entries in only n − k − 1 columns, so they would not be independent.',
      },
      seFace: true,
      proba: ({ n, da: { X } }) => Array.from({ length: n - 1 }, (_, k) => k + 1).every((k) => rang(X!.slice(k).map((l) => l.slice(0, k + 1))) === 1),
      exemplu: {
        A: [[1, 2, 1], [1, 3, 2], [0, 1, 2]],
        rezultat: { X: [[4, -3, 1], [-2, 2, -1], [1, -1, 1]] },
        text: {
          ro: 'Inversa nu are niciun 0. Pentru k = 1, blocul din ultimele două linii și primele două coloane este [−2 2; 1 −1], de rang 1.',
          en: 'The inverse has no 0. For k = 1, the block of the last two rows and the first two columns is [−2 2; 1 −1], of rank 1.',
        },
      },
    },
    {
      operatie: 'inversa',
      din: 'hessenberg',
      daca: ['nesingulara'],
      text: {
        ro: 'Inversa unei matrice superior Hessenberg nesingulare nu este, în general, superior Hessenberg.',
        en: 'The inverse of a nonsingular upper Hessenberg matrix is not, in general, upper Hessenberg.',
      },
      motiv: {
        ro: 'Coloana 1 a inversei este soluția sistemului Hx = e_1, unde e_1 are 1 pe prima linie și 0 în rest. Ecuația i + 1 îl leagă pe x_i de toate necunoscutele de după el, deci nimic nu cere ca vreuna dintre ele să fie 0.',
        en: 'Column 1 of the inverse is the solution of the system Hx = e_1, where e_1 has 1 in the first row and 0 elsewhere. Equation i + 1 ties x_i to all the unknowns after it, so nothing asks for any of them to be 0.',
      },
      nuAre: { natura: 'hessenberg' },
      exemplu: { A: [[1, 1, 1], [1, 2, 1], [0, 1, 1]], rezultat: { X: [[1, 0, -1], [-1, 1, 0], [1, -1, 1]] } },
    },
    {
      operatie: 'inversa',
      din: 'hessenbergInf',
      daca: ['nesingulara'],
      text: {
        ro: 'Inversa unei matrice inferior Hessenberg nesingulare nu este, în general, inferior Hessenberg.',
        en: 'The inverse of a nonsingular lower Hessenberg matrix is not, in general, lower Hessenberg.',
      },
      motiv: {
        ro: 'Este transpusa inversei lui Hᵀ, care este superior Hessenberg: dacă acolo se umple colțul din stânga jos, aici se umple cel din dreapta sus.',
        en: 'It is the transpose of the inverse of Hᵀ, which is upper Hessenberg: if the lower left corner fills in there, the upper right one fills in here.',
      },
      nuAre: { natura: 'hessenbergInf' },
      exemplu: { A: [[1, 1, 0], [1, 2, 1], [1, 1, 1]], rezultat: { X: [[1, -1, 1], [0, 1, -1], [-1, 0, 1]] } },
    },
    {
      operatie: 'G',
      din: 'hessenberg',
      daca: ['lider'],
      text: {
        ro: 'Dacă H este superior Hessenberg și submatricele ei lider principale H[1], ..., H[n−1] sunt nesingulare, eliminarea fără pivotare dă H = LU, cu L inferior bidiagonală, cu 1 pe diagonală, și U superior triunghiulară.',
        en: 'If H is upper Hessenberg and its leading principal submatrices H[1], ..., H[n−1] are nonsingular, elimination without pivoting gives H = LU, with L lower bidiagonal, with 1 on the diagonal, and U upper triangular.',
      },
      formula: 'l_{k+1,k} = \\frac{h_{k+1,k}}{u_{kk}} \\quad (k = 1 : n - 1)',
      motiv: {
        ro: 'La pasul k, sub pivot poate fi nenul doar elementul (k + 1, k), deci se calculează un singur multiplicator. Scăderea schimbă doar linia k + 1, în coloanele k + 1 : n, unde oricum nu erau zerouri cerute de tip. Liniile de sub k + 1 sunt încă ale lui H, așa că la pasul următor se întâmplă același lucru.',
        en: 'At step k, below the pivot only the entry (k + 1, k) can be nonzero, so a single multiplier is computed. The subtraction changes only row k + 1, in columns k + 1 : n, where the type asks for no zeros anyway. The rows below k + 1 are still those of H, so the same happens at the next step.',
      },
      are: [{ factor: 'L', natura: 'bidiagonalaInf' }, { factor: 'L', natura: 'triunghiularaUnitate' }, { factor: 'U', natura: 'superior' }],
      exemplu: { A: [[1, 2, 1], [2, 5, 3], [0, 3, 4]], rezultat: { L: [[1, 0, 0], [2, 1, 0], [0, 3, 1]], U: [[1, 2, 1], [0, 1, 1], [0, 0, 1]] } },
      sursa: [{ doc: 'carte', loc: 'Problema 2.13' }],
    },
    {
      operatie: 'G',
      din: 'hessenbergInf',
      daca: ['lider'],
      text: {
        ro: 'Dacă H este inferior Hessenberg și submatricele ei lider principale H[1], ..., H[n−1] sunt nesingulare, eliminarea fără pivotare dă H = LU, cu U superior bidiagonală.',
        en: 'If H is lower Hessenberg and its leading principal submatrices H[1], ..., H[n−1] are nonsingular, elimination without pivoting gives H = LU, with U upper bidiagonal.',
      },
      formula: 'u_{k,k+1} = h_{k,k+1} \\quad (k = 1 : n - 1)',
      motiv: {
        ro: 'La pasul k, în dreapta pivotului poate fi nenul doar elementul (k, k + 1), deci scăderile schimbă, în afară de coloana k, doar coloana k + 1. Linia k + 1 rămâne cu zerouri după coloana k + 2, iar elementul ei de deasupra diagonalei rămâne cel al lui H.',
        en: 'At step k, to the right of the pivot only the entry (k, k + 1) can be nonzero, so the subtractions change, besides column k, only column k + 1. Row k + 1 keeps its zeros after column k + 2, and its entry above the diagonal stays that of H.',
      },
      are: [{ factor: 'U', natura: 'bidiagonalaSup' }],
      exemplu: { A: [[1, 2, 0], [2, 5, 1], [1, 4, 3]], rezultat: { L: [[1, 0, 0], [2, 1, 0], [1, 2, 1]], U: [[1, 2, 0], [0, 1, 1], [0, 0, 1]] } },
    },
    {
      operatie: 'G',
      daca: ['nesingulara', { spus: { ro: 'H[k], cu k < n, este singulară', en: 'H[k], with k < n, is singular' }, tine: (A) => nuAre('lider', A) }],
      text: {
        ro: 'Eliminarea fără pivotare se oprește și pe o matrice nesingulară superior Hessenberg sau inferior Hessenberg, când o submatrice H[k], cu k < n, este singulară.',
        en: 'Elimination without pivoting stops on a nonsingular upper Hessenberg or lower Hessenberg matrix too, when some submatrix H[k], with k < n, is singular.',
      },
      motiv: {
        ro: 'Determinantul lui H[k] este produsul primilor k pivoți. La primul k pentru care H[k] este singulară, pivotul u_kk iese 0, iar la el nu se poate împărți.',
        en: 'The determinant of H[k] is the product of the first k pivots. At the first k for which H[k] is singular, the pivot u_kk comes out 0, and dividing by it is not possible.',
      },
      notiune: 'lider',
      nuMerge: true,
      exemplu: { A: [[1, 1, 0], [1, 1, 1], [0, 1, 1]], text: { ro: 'H[2] = [1 1; 1 1] este singulară: al doilea pivot este 1 − 1 · 1 = 0, deși H este nesingulară.', en: 'H[2] = [1 1; 1 1] is singular: the second pivot is 1 − 1 · 1 = 0, although H is nonsingular.' } },
    },
    {
      operatie: 'GPP',
      din: 'hessenberg',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă H este superior Hessenberg și nesingulară, factorul L din PH = LU, cu pivotare parțială, are sub diagonală cel mult un element nenul pe fiecare coloană.',
        en: 'If H is upper Hessenberg and nonsingular, the factor L of PH = LU, with partial pivoting, has at most one nonzero entry below the diagonal in each column.',
      },
      motiv: {
        ro: 'La pasul k, în coloana k, de la diagonală în jos, doar liniile k și k + 1 pot avea elemente nenule, deci se compară doar două numere și se calculează un singur multiplicator. Interschimbarea lor lasă blocul care urmează tot superior Hessenberg. Interschimbările următoare pot muta multiplicatorul pe altă linie, dar rămâne singurul din coloana lui.',
        en: 'At step k, in column k, on or below the diagonal, only rows k and k + 1 can have nonzero entries, so only two numbers are compared and a single multiplier is computed. Swapping them leaves the block that follows upper Hessenberg again. The later swaps can move the multiplier to another row, but it stays the only one of its column.',
      },
      seFace: true,
      proba: ({ da: { L } }) => L!.every((_, j) => L!.filter((l, i) => i > j && l[j] !== 0).length <= 1),
      sursa: [{ doc: 'carte', loc: 'Problema 2.13' }],
    },
    {
      operatie: 'GPP',
      din: 'hessenberg',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă H este superior Hessenberg și nesingulară, cu pivotare parțială niciun element din linia k a factorului U nu trece, în modul, de kM, unde M este cel mai mare modul al unui element al lui H.',
        en: 'If H is upper Hessenberg and nonsingular, with partial pivoting no entry in row k of the factor U exceeds kM in absolute value, where M is the largest absolute value of an entry of H.',
      },
      formula: '|u_{kj}| \\le k\\, M',
      semne: ({ A }) => ({ M: Math.max(...A.flat().map(Math.abs)) }),
      motiv: {
        ro: 'La pasul k, linia k a blocului rămas are elemente de modul cel mult kM: la pasul 1 este prima linie a lui H. Linia k + 1 este încă a lui H, deci are elemente de modul cel mult M. Oricare dintre ele devine linia k a lui U, modulele ei nu trec de kM. Multiplicatorul are modulul cel mult 1, deci linia care rămâne este diferența dintre una cu module de cel mult M și alta de cel mult kM, sau invers: nu trece de (k + 1)M, iar raționamentul se repetă. La o matrice oarecare marginea este mult mai mare, 2ⁿ⁻¹M.',
        en: 'At step k, row k of the block that remains has entries of absolute value at most kM: at step 1 it is the first row of H. Row k + 1 is still that of H, so its entries have absolute value at most M. Whichever of them becomes row k of U, its absolute values do not exceed kM. The multiplier has absolute value at most 1, so the row that remains is the difference of one with absolute values at most M and one with at most kM, or the other way round: it does not exceed (k + 1)M, and the argument repeats. For a general matrix the bound is much larger, 2ⁿ⁻¹M.',
      },
      notiune: 'stabilitate',
      seFace: true,
      exemplu: { A: [[1, 0, 1], [-1, 1, 1], [0, -1, 1]], rezultat: { U: [[1, 0, 1], [0, 1, 2], [0, 0, 3]] }, text: { ro: 'Aici M = 1, iar marginea kM este atinsă pe fiecare linie.', en: 'Here M = 1, and the bound kM is reached in every row.' } },
    },
    {
      operatie: 'GPP',
      din: 'hessenberg',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă H este superior Hessenberg și nesingulară, factorul L din PH = LU, cu pivotare parțială, nu este, în general, inferior bidiagonal.',
        en: 'If H is upper Hessenberg and nonsingular, the factor L of PH = LU, with partial pivoting, is not, in general, lower bidiagonal.',
      },
      motiv: {
        ro: 'Multiplicatorul pasului k este în linia k + 1. Când pasul următor interschimbă liniile k + 1 și k + 2, el coboară odată cu linia lui, iar coborârea se poate repeta la fiecare pas, până la linia n. Factorul U rămâne superior triunghiular, deci interschimbările nu costă niciun flop în plus.',
        en: 'The multiplier of step k is in row k + 1. When the next step swaps rows k + 1 and k + 2, it moves down together with its row, and this can happen again at every step, down to row n. The factor U stays upper triangular, so the swaps cost no extra flop.',
      },
      nuAre: { factor: 'L', natura: 'bidiagonalaInf' },
      exemplu: PIVOTARE,
    },
    {
      operatie: 'GPP',
      din: 'hessenbergInf',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă H este inferior Hessenberg și nesingulară, factorul U din PH = LU, cu pivotare parțială, nu este, în general, inferior Hessenberg: se poate umple tot deasupra diagonalei.',
        en: 'If H is lower Hessenberg and nonsingular, the factor U of PH = LU, with partial pivoting, is not, in general, lower Hessenberg: it can fill in completely above the diagonal.',
      },
      motiv: {
        ro: 'Linia i a lui H ajunge până la coloana i + 1. Când pivotul vine dintr-o linie de jos, ea urcă pe locul k cu toate elementele ei, deci linia k a lui U poate ajunge până la ultima coloană. Zerourile se păstrează dacă liniile și coloanele lui H se scriu întâi în ordine inversă: matricea devine superior Hessenberg, iar la fiecare pas se compară doar două linii.',
        en: 'Row i of H reaches column i + 1. When the pivot comes from a row further down, it moves up to place k with all its entries, so row k of U can reach the last column. The zeros are kept if the rows and the columns of H are first written in reverse order: the matrix becomes upper Hessenberg, and at every step only two rows are compared.',
      },
      nuAre: { factor: 'U', natura: 'hessenbergInf' },
      exemplu: {
        A: [[1, 1, 0], [1, 1, 1], [2, 1, 1]],
        rezultat: { P: [[0, 0, 1], [0, 1, 0], [1, 0, 0]], L: [[1, 0, 0], [0.5, 1, 0], [0.5, 1, 1]], U: [[2, 1, 1], [0, 0.5, 0.5], [0, 0, -1]] },
        text: { ro: 'Primul pivot, 2, vine din linia 3, care are și u_13 = 1.', en: 'The first pivot, 2, comes from row 3, which also has u_13 = 1.' },
      },
    },
    {
      operatie: 'ldlt',
      daca: ['simetrica', 'lider'],
      valori: simetrica,
      text: {
        ro: 'Dacă H este superior Hessenberg sau inferior Hessenberg și este simetrică, iar submatricele ei lider principale H[1], ..., H[n−1] sunt nesingulare, atunci H = LDLᵀ, cu L inferior bidiagonală, cu 1 pe diagonală, și D diagonală.',
        en: 'If H is upper Hessenberg or lower Hessenberg and is symmetric, and its leading principal submatrices H[1], ..., H[n−1] are nonsingular, then H = LDLᵀ, with L lower bidiagonal, with 1 on the diagonal, and D diagonal.',
      },
      formula: 'd_1 = h_{11}, \\qquad l_{k+1,k} = \\frac{h_{k+1,k}}{d_k}, \\quad d_{k+1} = h_{k+1,k+1} - l_{k+1,k}^2\\, d_k \\quad (k = 1 : n - 1)',
      motiv: {
        ro: 'Simetria duce zerourile și de cealaltă parte a diagonalei, deci H este tridiagonală. Eliminarea fără pivotare dă atunci H = LU cu L inferior bidiagonală și U superior bidiagonală. Diagonala lui D este cea a lui U, iar deasupra ei u_(k,k+1) = h_(k,k+1) = h_(k+1,k) = l_(k+1,k) d_k, deci U = DLᵀ.',
        en: 'The symmetry takes the zeros to the other side of the diagonal too, so H is tridiagonal. Elimination without pivoting then gives H = LU with L lower bidiagonal and U upper bidiagonal. The diagonal of D is that of U, and above it u_(k,k+1) = h_(k,k+1) = h_(k+1,k) = l_(k+1,k) d_k, so U = DLᵀ.',
      },
      notiune: 'ldlt',
      are: [{ factor: 'L', natura: 'bidiagonalaInf' }, { factor: 'L', natura: 'triunghiularaUnitate' }, { factor: 'D', natura: 'diagonala' }],
      exemplu: { A: [[1, 2, 0], [2, 3, 1], [0, 1, 1]], rezultat: { L: [[1, 0, 0], [2, 1, 0], [0, -1, 1]], D: [[1, 0, 0], [0, -1, 0], [0, 0, 2]] } },
    },
    {
      operatie: 'cholesky',
      daca: ['spd'],
      valori: pozitivDefinita,
      text: {
        ro: 'Dacă H este superior Hessenberg sau inferior Hessenberg și este simetrică și pozitiv definită, factorul Cholesky L din H = LLᵀ este inferior bidiagonal.',
        en: 'If H is upper Hessenberg or lower Hessenberg and is symmetric and positive definite, the Cholesky factor L of H = LLᵀ is lower bidiagonal.',
      },
      formula: 'l_{11} = \\sqrt{h_{11}}, \\qquad l_{k+1,k} = \\frac{h_{k+1,k}}{l_{kk}}, \\quad l_{k+1,k+1} = \\sqrt{h_{k+1,k+1} - l_{k+1,k}^2} \\quad (k = 1 : n - 1)',
      motiv: {
        ro: 'Fiind simetrică, H este tridiagonală. Coloanele lui L se calculează pe rând: l_ik este (h_ik − l_i1 l_k1 − ... − l_(i,k−1) l_(k,k−1))/l_kk. Pentru i > k + 1, h_ik este 0, iar elementele din stânga lui l_ik, pe aceeași linie, sunt și mai departe de diagonală, deci au ieșit deja 0. Așadar și l_ik este 0.',
        en: 'Being symmetric, H is tridiagonal. The columns of L are computed one after the other: l_ik is (h_ik − l_i1 l_k1 − ... − l_(i,k−1) l_(k,k−1))/l_kk. For i > k + 1, h_ik is 0, and the entries to the left of l_ik, in the same row, are even further from the diagonal, so they have already come out 0. Hence l_ik is 0 too.',
      },
      are: [{ factor: 'L', natura: 'bidiagonalaInf' }],
      exemplu: { A: [[4, 2, 0], [2, 10, -6], [0, -6, 5]], rezultat: { L: [[2, 0, 0], [1, 3, 0], [0, -2, 1]] } },
    },
    {
      operatie: 'qr',
      din: 'hessenberg',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă H este superior Hessenberg și nesingulară, factorul ortogonal Q din H = QR este și el superior Hessenberg.',
        en: 'If H is upper Hessenberg and nonsingular, the orthogonal factor Q of H = QR is upper Hessenberg too.',
      },
      motiv: {
        ro: 'R este nesingulară odată cu H, iar inversa ei este tot superior triunghiulară. Q = HR⁻¹ este deci produsul dintre o matrice superior Hessenberg și una superior triunghiulară. Q se obține din n − 1 rotații: la pasul k este de anulat un singur element, (k + 1, k), cu o rotație a liniilor k și k + 1.',
        en: 'R is nonsingular together with H, and its inverse is upper triangular too. So Q = HR⁻¹ is the product of an upper Hessenberg matrix and an upper triangular one. Q is obtained from n − 1 rotations: at step k a single entry has to be annihilated, (k + 1, k), with a rotation of rows k and k + 1.',
      },
      notiune: 'pas_qr',
      are: [{ factor: 'Q', natura: 'ortogonala' }, { factor: 'Q', natura: 'hessenberg' }],
      exemplu: { A: ROTATII.A, rezultat: { Q: ROTATII.Q, R: ROTATII.R } },
    },
    {
      operatie: 'qr',
      din: 'hessenbergInf',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă H este inferior Hessenberg și nesingulară, factorul Q din H = QR nu este, în general, inferior Hessenberg.',
        en: 'If H is lower Hessenberg and nonsingular, the factor Q of H = QR is not, in general, lower Hessenberg.',
      },
      motiv: {
        ro: 'Q = HR⁻¹, iar R⁻¹ este superior triunghiulară: pe ultima ei coloană pot fi nenule toate elementele, deci și pe ultima coloană a lui Q. Rotațiile combină și ele linii care ajung tot mai la dreapta. Zerourile se păstrează dacă se factorizează Hᵀ, care este superior Hessenberg.',
        en: 'Q = HR⁻¹, and R⁻¹ is upper triangular: in its last column all the entries can be nonzero, so in the last column of Q too. The rotations also combine rows that reach further and further to the right. The zeros are kept if Hᵀ is factorized instead, which is upper Hessenberg.',
      },
      nuAre: { factor: 'Q', natura: 'hessenbergInf' },
      exemplu: { A: ROTATII.A, rezultat: { Q: ROTATII.Q, R: ROTATII.R } },
    },
    {
      operatie: 'pasQR',
      din: 'hessenberg',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă H este superior Hessenberg și nesingulară, matricea RQ dată de un pas QR (H = QR, apoi RQ) este superior Hessenberg.',
        en: 'If H is upper Hessenberg and nonsingular, the matrix RQ given by a QR step (H = QR, then RQ) is upper Hessenberg.',
      },
      motiv: {
        ro: 'R este superior triunghiulară, iar Q este superior Hessenberg, deci produsul lor, în oricare ordine, este superior Hessenberg. La fel este la un pas cu deplasare, H − μI = QR și apoi RQ + μI, pentru că μ schimbă doar diagonala; dacă Q se calculează cu n − 1 rotații, chiar și când H − μI este singulară.',
        en: 'R is upper triangular, and Q is upper Hessenberg, so their product, in either order, is upper Hessenberg. The same holds for a step with a shift, H − μI = QR and then RQ + μI, because μ changes only the diagonal; if Q is computed with n − 1 rotations, even when H − μI is singular.',
      },
      notiune: 'pas_qr',
      are: [{ natura: 'hessenberg' }],
      exemplu: { A: ROTATII.A, rezultat: { X: [[2.2, -5.96, 1.28], [4, 1, -3], [0, 2.4, 1.8]] } },
      sursa: [{ doc: 'slide', curs: 'V', titlu: 'Algoritm QR cu deplasare explicita' }],
    },
    {
      operatie: 'pasQR',
      din: 'hessenberg',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă H este superior Hessenberg și nesingulară, matricea RQ dată de un pas QR are aceleași valori proprii ca H.',
        en: 'If H is upper Hessenberg and nonsingular, the matrix RQ given by a QR step has the same eigenvalues as H.',
      },
      formula: 'RQ = Q^T H Q',
      motiv: {
        ro: 'Din H = QR rezultă R = QᵀH, deci RQ − λI = Qᵀ(H − λI)Q pentru orice λ. Cum det Qᵀ · det Q = 1, cele două matrice au același polinom caracteristic, deci aceleași valori proprii, cu aceleași multiplicități. De aceea pașii se pot repeta: forma și valorile proprii rămân, iar scopul este ca elemente de pe subdiagonală să se apropie de 0.',
        en: 'From H = QR it follows that R = QᵀH, so RQ − λI = Qᵀ(H − λI)Q for every λ. As det Qᵀ · det Q = 1, the two matrices have the same characteristic polynomial, hence the same eigenvalues, with the same multiplicities. This is why the steps can be repeated: the form and the eigenvalues stay, and the aim is that entries on the subdiagonal come close to 0.',
      },
      notiune: 'asemanare',
      seFace: true,
      // același polinom caracteristic, în câteva puncte
      proba: ({ n, A, da: { X } }) => Array.from({ length: n + 1 }, (_, k) => k - 2).every((x) => deAproape(determinant(minus(A, x)), determinant(minus(X!, x)))),
      sursa: [{ doc: 'slide', curs: 'V', titlu: 'Algoritm QR cu deplasare explicita' }],
    },
    {
      operatie: 'pasQR',
      din: 'hessenbergInf',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă H este inferior Hessenberg și nesingulară, matricea RQ dată de un pas QR nu este, în general, inferior Hessenberg.',
        en: 'If H is lower Hessenberg and nonsingular, the matrix RQ given by a QR step is not, in general, lower Hessenberg.',
      },
      motiv: {
        ro: 'În general, nici R, nici Q nu au zerouri în colțul din dreapta sus, deci nimic nu le mai cere în produsul RQ. De aceea algoritmul QR se aplică formei superior Hessenberg: pentru H inferior Hessenberg se lucrează cu Hᵀ, care are aceleași valori proprii.',
        en: 'In general, neither R nor Q has zeros in the upper right corner, so nothing asks for them in the product RQ any more. This is why the QR algorithm is applied to the upper Hessenberg form: for H lower Hessenberg one works with Hᵀ, which has the same eigenvalues.',
      },
      nuAre: { natura: 'hessenbergInf' },
      exemplu: { A: ROTATII.A, rezultat: { X: [[2.2, -5.96, 1.28], [4, 1, -3], [0, 2.4, 1.8]] } },
    },
  ],
  faraAfirmatie: {},

  fapte: [
    {
      ce: 'memorie',
      text: {
        ro: 'O matrice superior Hessenberg sau inferior Hessenberg de ordin n are cel puțin (n − 1)(n − 2)/2 zerouri, spre jumătate din cele n² elemente când n crește. De obicei se memorează totuși într-un tablou n × n.',
        en: 'An upper Hessenberg or lower Hessenberg matrix of order n has at least (n − 1)(n − 2)/2 zeros, towards half of the n² entries as n grows. It is usually stored in an n × n array nevertheless.',
      },
      motiv: {
        ro: 'La una superior Hessenberg, coloana j, cu j ≤ n − 1, are n − j − 1 zerouri sub prima subdiagonală, iar suma lor este 1 + 2 + ... + (n − 2). Câștigul este mai ales la calcule, nu la memorie. Locurile zerourilor nu rămân mereu goale: când forma Hessenberg se obține cu reflectori, acolo se pot păstra vectorii care îi definesc, în afară de câte un element al fiecăruia.',
        en: 'For an upper Hessenberg one, column j, with j ≤ n − 1, has n − j − 1 zeros below the first subdiagonal, and their sum is 1 + 2 + ... + (n − 2). The gain is mostly in the computations, not in the memory. The places of the zeros do not always stay empty: when the Hessenberg form is obtained with reflectors, the vectors that define them can be kept there, except for one entry of each.',
      },
      numere: { 'n²': (n) => pozitii(n, () => true) },
      proba: (A) => A.flat().filter((x) => x === 0).length >= ((A.length - 1) * (A.length - 2)) / 2,
    },
    {
      ce: 'produsVector',
      text: {
        ro: 'Produsul y = Hx dintre o matrice superior Hessenberg sau inferior Hessenberg H și un vector x costă n² + 2n − 2 flopi, față de 2n² − n la o matrice plină.',
        en: 'The product y = Hx of an upper Hessenberg or lower Hessenberg matrix H and a vector x takes n² + 2n − 2 flops, against 2n² − n for a full matrix.',
      },
      motiv: {
        ro: 'O linie cu m elemente cere m înmulțiri și m − 1 adunări. La una superior Hessenberg, prima linie are n elemente, iar linia i, pentru i ≥ 2, are n − i + 2. La una inferior Hessenberg sunt aceleași numere, de jos în sus.',
        en: 'A row with m entries takes m multiplications and m − 1 additions. For an upper Hessenberg one, the first row has n entries, and row i, for i ≥ 2, has n − i + 2. For a lower Hessenberg one the numbers are the same, from the bottom up.',
      },
      numere: {
        'n² + 2n − 2': (n) => suma(1, n, (i) => 2 * pozitii(n, (a, j) => a === i && superiorHessenberg(i, j)) - 1),
        '2n² − n': (n) => suma(1, n, () => n + (n - 1)),
        n: (n) => pozitii(n, (i) => i === 1),
      },
    },
    {
      ce: 'rang',
      din: 'hessenberg',
      daca: [IREDUCTIBILA],
      text: {
        ro: 'Dacă H este superior Hessenberg și toate elementele h_(k+1,k) sunt nenule (se spune că H este ireductibilă), rangul lui H este cel puțin n − 1. La fel este rangul lui H − λI, oricare ar fi λ, deci vectorii proprii ai fiecărei valori proprii sunt toți pe o singură dreaptă.',
        en: 'If H is upper Hessenberg and all the entries h_(k+1,k) are nonzero (H is then called irreducible), the rank of H is at least n − 1. So is the rank of H − λI, whatever λ is, so the eigenvectors of every eigenvalue all lie on a single line.',
      },
      motiv: {
        ro: 'Liniile 2 : n și coloanele 1 : n − 1 ale lui H formează o matrice superior triunghiulară, cu elementele h_(k+1,k) pe diagonală, toate nenule, deci nesingulară, de ordin n − 1. Scăderea lui λ schimbă doar elemente de deasupra acestei diagonale. Dacă o valoare proprie se repetă, H nu are deci destui vectori proprii independenți ca să poată fi adusă la forma diagonală.',
        en: 'Rows 2 : n and columns 1 : n − 1 of H form an upper triangular matrix, with the entries h_(k+1,k) on the diagonal, all of them nonzero, so it is nonsingular, of order n − 1. Subtracting λ changes only entries above this diagonal. So, if an eigenvalue repeats, H does not have enough independent eigenvectors to be brought to diagonal form.',
      },
      notiune: 'ireductibila',
      // și submatricea din care se vede: liniile 2 : n, coloanele 1 : n − 1
      proba: (A) => A.length === 1 || (are('superior', A.slice(1).map((l) => l.slice(0, -1))) && [-2, -1, 0, 1, 2].every((x) => rang(minus(A, x)) >= A.length - 1)),
    },
    {
      ce: 'valoriProprii',
      din: 'hessenberg',
      daca: [DESFACUTA],
      text: {
        ro: 'Dacă H este superior Hessenberg și h_(k+1,k) = 0 pentru un k, valorile proprii ale lui H sunt cele ale blocului H[k], împreună cu cele ale blocului format din liniile și coloanele k + 1 : n. Problema se desparte astfel în două mai mici.',
        en: 'If H is upper Hessenberg and h_(k+1,k) = 0 for some k, the eigenvalues of H are those of the block H[k], together with those of the block made of rows and columns k + 1 : n. The problem thus splits into two smaller ones.',
      },
      motiv: {
        ro: 'Sub blocul H[k] sunt doar zerouri: singurul element pe care tipul îl lăsa nenul era h_(k+1,k). Determinantul unei astfel de matrice este produsul determinanților celor două blocuri de pe diagonală. La fel este pentru H − λI, deci polinomul caracteristic este produsul celor două. Algoritmul QR caută tocmai să aducă elemente de pe subdiagonală la 0.',
        en: 'Below the block H[k] there are only zeros: the only entry that the type left nonzero was h_(k+1,k). The determinant of such a matrix is the product of the determinants of the two blocks on the diagonal. The same holds for H − λI, so the characteristic polynomial is the product of the two. The QR algorithm seeks precisely to bring entries on the subdiagonal to 0.',
      },
      notiune: 'ireductibila',
      proba: (A) => {
        const taieturi = A.flatMap((l, k) => (k > 0 && l[k - 1] === 0 ? [k] : []))
        const produsul = (M: Matrice, k: number) => determinant(M.slice(0, k).map((l) => l.slice(0, k))) * determinant(M.slice(k).map((l) => l.slice(k)))
        return taieturi.length > 0 && [-1.5, 0, 0.5, 2].every((x) => taieturi.every((k) => deAproape(determinant(minus(A, x)), produsul(minus(A, x), k))))
      },
    },
    {
      ce: 'sistem',
      din: 'hessenberg',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă H este superior Hessenberg și nesingulară, un sistem Hx = b se rezolvă cu pivotare parțială în 2n² + 2n − 3 flopi, plus n − 1 comparații: algoritmul GPPb, cu r = 1 și q = n − 1, dă PH = LU în n² − 1, sistemul Ly = Pb cere 2n − 2, iar algoritmul UTRIS rezolvă Ux = y în n². La n = 1000 sunt 2 001 997 de flopi, față de aproximativ 670 de milioane pentru eliminarea unei matrice pline.',
        en: 'If H is upper Hessenberg and nonsingular, a system Hx = b is solved with partial pivoting in 2n² + 2n − 3 flops, plus n − 1 comparisons: algorithm GPPb, with r = 1 and q = n − 1, gives PH = LU in n² − 1, the system Ly = Pb takes 2n − 2, and algorithm UTRIS solves Ux = y in n². For n = 1000 there are 2 001 997 flops, against about 670 million for the elimination of a full matrix.',
      },
      motiv: {
        ro: 'La pasul k se schimbă o singură linie: o împărțire, apoi n − k înmulțiri și n − k scăderi. Algoritmul Gb, fără pivotare, face la fel de mulți flopi, pentru că linia care urcă nu este mai lungă decât cea care coboară. Pivotarea costă deci doar comparațiile.',
        en: 'At step k a single row changes: one division, then n − k multiplications and n − k subtractions. Algorithm Gb, without pivoting, takes just as many flops, because the row that moves up is not longer than the one that moves down. So pivoting costs only the comparisons.',
      },
      numere: {
        '2n² + 2n − 3': (n) => suma(1, n - 1, (k) => 1 + 2 * (n - k)) + suma(2, n, () => 1 + 1) + suma(1, n, (i) => 1 + 2 * (n - i)),
        'n² − 1': (n) => suma(1, n - 1, (k) => 1 + 2 * (n - k)),
        '2n − 2': (n) => suma(2, n, () => 1 + 1),
        'n²': (n) => suma(1, n, (i) => 1 + 2 * (n - i)),
        'n − 1': (n) => suma(1, n - 1, () => 1),
        '2001997': () => suma(1, 999, (k) => 1 + 2 * (1000 - k)) + suma(2, 1000, () => 1 + 1) + suma(1, 1000, (i) => 1 + 2 * (1000 - i)),
        '670000000': () => suma(1, 999, (k) => (1000 - k) * (1 + 2 * (1000 - k))) + 2 * 1000 ** 2,
      },
      sursa: [{ doc: 'carte', loc: 'Problema 2.13' }],
    },
    {
      ce: 'altul',
      titlu: { ro: 'Costul unui pas QR', en: 'The cost of a QR step' },
      din: 'hessenberg',
      text: {
        ro: 'Un pas QR pe o matrice superior Hessenberg, fără a forma matricea Q din H = QR, costă ≈ 6n² flopi. La o matrice plină, numai factorul R, calculat cu reflectori, costă ≈ 4n³/3 flopi.',
        en: 'A QR step on an upper Hessenberg matrix, without forming the matrix Q of H = QR, takes ≈ 6n² flops. For a full matrix, the factor R alone, computed with reflectors, takes ≈ 4n³/3 flops.',
      },
      motiv: {
        ro: 'O rotație combină două linii sau două coloane, cu patru înmulțiri și două adunări pentru fiecare pereche de elemente. La stânga sunt n − 1 rotații, a k-a pe n − k + 1 perechi, iar la dreapta tot n − 1, a k-a pe k + 1 perechi: împreună aproximativ n² perechi. Calculul numerelor c și s ale rotațiilor adaugă doar un cost proporțional cu n. La o matrice plină, reflectorul de la pasul k schimbă n − k coloane, fiecare cu câte patru operații pe element.',
        en: 'A rotation combines two rows or two columns, with four multiplications and two additions for every pair of entries. On the left there are n − 1 rotations, the k-th on n − k + 1 pairs, and on the right n − 1 again, the k-th on k + 1 pairs: together about n² pairs. Computing the numbers c and s of the rotations adds only a cost proportional to n. For a full matrix, the reflector of step k changes n − k columns, each with four operations per entry.',
      },
      notiune: 'pas_qr',
      numere: {
        '6n²': (n) => suma(1, n - 1, (k) => (4 + 2) * (n - k + 1)) + suma(1, n - 1, (k) => (4 + 2) * (k + 1)),
        '4n³/3': (n) => suma(1, n - 1, (k) => suma(k + 1, n, () => 4 * (n - k + 1))),
        'n²': (n) => pozitii(n, () => true),
      },
    },
    {
      ce: 'altul',
      titlu: { ro: 'Ordinea inversă', en: 'The reverse order' },
      din: 'hessenbergInf',
      text: {
        ro: 'Dacă liniile și coloanele unei matrice inferior Hessenberg se scriu în ordine inversă, rezultă o matrice superior Hessenberg. De aceea un sistem cu o matrice inferior Hessenberg se rezolvă ca unul cu o matrice superior Hessenberg, cu ecuațiile și necunoscutele luate de la ultima la prima.',
        en: 'If the rows and the columns of a lower Hessenberg matrix are written in reverse order, the result is an upper Hessenberg matrix. This is why a system with a lower Hessenberg matrix is solved like one with an upper Hessenberg matrix, with the equations and the unknowns taken from the last to the first.',
      },
      motiv: {
        ro: 'Elementul (i, j) al matricei noi este h_(n+1−i,n+1−j). Pentru i > j + 1, indicele de coloană n + 1 − j este mai mare decât (n + 1 − i) + 1, deci elementul este 0. Ecuațiile și necunoscutele sunt aceleași, doar numerotate altfel; termenul liber se scrie și el în ordine inversă.',
        en: 'Entry (i, j) of the new matrix is h_(n+1−i,n+1−j). For i > j + 1, the column index n + 1 − j is greater than (n + 1 − i) + 1, so the entry is 0. The equations and the unknowns are the same, only numbered differently; the right-hand side is written in reverse order too.',
      },
      proba: (A) => are('hessenberg', A.map((l) => [...l].reverse()).reverse()),
    },
    {
      ce: 'altul',
      titlu: { ro: 'Legătura cu matricele tridiagonale', en: 'The link with tridiagonal matrices' },
      din: 'hessenberg',
      daca: ['hessenbergInf'],
      text: {
        ro: 'O matrice care este și superior Hessenberg, și inferior Hessenberg este tridiagonală.',
        en: 'A matrix that is both upper Hessenberg and lower Hessenberg is tridiagonal.',
      },
      motiv: {
        ro: 'Prima însușire cere zerouri sub prima subdiagonală, a doua cere zerouri deasupra primei supradiagonale. Rămân diagonala și cele două de lângă ea. Invers, orice matrice tridiagonală este de amândouă felurile.',
        en: 'The first property asks for zeros below the first subdiagonal, the second for zeros above the first superdiagonal. What is left is the diagonal and the two next to it. Conversely, every tridiagonal matrix is of both kinds.',
      },
      proba: (A) => are('tridiagonala', A),
      sursa: [{ doc: 'carte', loc: 'secțiunea 1.6' }],
    },
    {
      ce: 'altul',
      titlu: { ro: 'Când este simetrică', en: 'When it is symmetric' },
      daca: ['simetrica'],
      valori: simetrica,
      text: {
        ro: 'O matrice superior Hessenberg sau inferior Hessenberg care este și simetrică este tridiagonală. De aceea, pentru orice matrice A = Aᵀ, forma Hessenberg H = QᵀAQ, cu Q ortogonală, este tridiagonală.',
        en: 'An upper Hessenberg or lower Hessenberg matrix that is also symmetric is tridiagonal. This is why, for every matrix A = Aᵀ, the Hessenberg form H = QᵀAQ, with Q orthogonal, is tridiagonal.',
      },
      motiv: {
        ro: 'Zerourile de o parte a diagonalei apar, în oglindă, și de cealaltă parte. Iar QᵀAQ este simetrică odată cu A, pentru că transpusa ei este QᵀAᵀQ.',
        en: 'The zeros on one side of the diagonal appear, mirrored, on the other side too. And QᵀAQ is symmetric together with A, because its transpose is QᵀAᵀQ.',
      },
      notiune: 'reducere_tridiagonala',
      proba: (A) => are('tridiagonala', A),
    },
  ],
}

export default tip

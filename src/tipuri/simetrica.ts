import type { Rnd } from '../naturi/_comun'
import { genereaza } from '../natura'
import type { Conditie, Matrice, TipMatrice } from './_forma'
import { calculeaza, determinant, nuAre, valoriProprii } from './_operatii'

const suma = (deLa: number, panaLa: number, f: (k: number) => number): number => {
  let s = 0
  for (let k = deLa; k <= panaLa; k++) s += f(k)
  return s
}
const ori = (A: Matrice, B: Matrice): Matrice => calculeaza('produs', A, B)!.X!
const aproape = (x: number, y: number, fata: number): boolean => Math.abs(x - y) <= 1e-6 * Math.max(1, fata)
// valorile proprii ale lui AᵀA, crescător: pătratele valorilor singulare
const patrateleSingulare = (A: Matrice): number[] => valoriProprii(ori(calculeaza('transpusa', A)!.X!, A))
const coloana = (n: number, f: (i: number) => number): Matrice => Array.from({ length: n }, (_, i) => [f(i)])

const COMUTA: Conditie = { spus: { ro: 'AB = BA', en: 'AB = BA' }, tine: (A, B) => ori(A, B!).every((l, i) => l.every((x, j) => x === ori(B!, A)[i][j])) }
// A și A² + A, care comută
function careComuta(n: number, rnd: Rnd): [Matrice, Matrice] {
  const A = genereaza({ tip: 'matrice', natura: 'simetrica', forma: [n, n] }, rnd) as Matrice
  return [A, calculeaza('suma', ori(A, A), A)!.X!]
}

const tip: TipMatrice = {
  id: 'simetrica',
  ordine: 70,
  titlu: { ro: 'Matrice simetrică', en: 'Symmetric matrix' },
  definitie: {
    ro: 'Elementele așezate în oglindă față de diagonală sunt egale.',
    en: 'Entries placed as mirror images across the diagonal are equal.',
  },
  naturi: ['simetrica'],
  litere: { A: 'A', B: 'B' },
  notatie: {
    ro: 'A și B sunt matrice simetrice de ordin n, cu elementele a_ij și b_ij numere reale: a_ij = a_ji și b_ij = b_ji pentru orice i și j, adică A = Aᵀ și B = Bᵀ. A[k] este submatricea lider principală de ordin k, din primele k linii și k coloane ale lui A, iar I este matricea unitate.',
    en: 'A and B are symmetric matrices of order n, whose entries a_ij and b_ij are real numbers: a_ij = a_ji and b_ij = b_ji for all i and j, that is A = Aᵀ and B = Bᵀ. A[k] is the leading principal submatrix of order k, made of the first k rows and k columns of A, and I is the identity matrix.',
  },
  rost: {
    ro: 'O matrice este simetrică atunci când elementul (i, j) descrie o legătură care nu depinde de ordine: distanța dintre punctele i și j, muchia dintre nodurile i și j ale unui graf neorientat, derivata a doua a unei funcții după x_i și x_j, când derivatele a doua sunt continue. Tot simetrică este MᵀM, pentru orice matrice M, chiar dreptunghiulară: elementul ei (i, j) este produsul scalar al coloanelor i și j ale lui M. Așa apare ea în sistemul normal al celor mai mici pătrate. Din simetrie se câștigă întâi memorie, pentru că ajunge un singur triunghi, cu diagonala. Se câștigă apoi jumătate din costul unei factorizări: LDLᵀ și, la o matrice pozitiv definită, Cholesky calculează un singur factor triunghiular, cu ≈ n³/3 flopi, față de ≈ 2n³/3 pentru LU. Se câștigă și la valori proprii: ele sunt toate reale, au o bază de vectori proprii perpendiculari doi câte doi, iar o matrice simetrică se aduce cu reflectori la forma tridiagonală, unde un pas QR costă proporțional cu n.',
    en: 'A matrix is symmetric when entry (i, j) describes a link that does not depend on the order: the distance between the points i and j, the edge between the nodes i and j of an undirected graph, the second derivative of a function with respect to x_i and x_j, when the second derivatives are continuous. MᵀM is symmetric too, for every matrix M, even a rectangular one: its entry (i, j) is the scalar product of the columns i and j of M. This is how it arises in the normal equations of least squares. What symmetry brings first is memory, because a single triangle is enough, with the diagonal. Then it brings half the cost of a factorization: LDLᵀ and, for a positive definite matrix, Cholesky compute a single triangular factor, with ≈ n³/3 flops, against ≈ 2n³/3 for LU. There is a gain for eigenvalues too: they are all real, they have a basis of eigenvectors perpendicular in pairs, and a symmetric matrix is brought with reflectors to the tridiagonal form, where a QR step costs an amount proportional to n.',
  },
  notiuni: ['congruenta', 'ldlt', 'cholesky', 'gramian', 'teorema_spectrala', 'reducere_tridiagonala', 'antisimetrica', 'matrice_structurata', 'rezolvitori'],

  afirmatii: [
    {
      operatie: 'transpusa',
      text: {
        ro: 'Transpusa unei matrice simetrice este chiar matricea, deci este simetrică.',
        en: 'The transpose of a symmetric matrix is the matrix itself, so it is symmetric.',
      },
      formula: 'A^T = A',
      motiv: {
        ro: 'Elementul (i, j) al transpusei este a_ji, iar simetria spune că a_ji = a_ij. Pentru orice matrice pătrată, a fi simetrică și a fi egală cu transpusa ei sunt același lucru.',
        en: 'Entry (i, j) of the transpose is a_ji, and symmetry says that a_ji = a_ij. For every square matrix, being symmetric and being equal to its transpose are the same thing.',
      },
      are: [{ natura: 'simetrica' }],
    },
    {
      operatie: 'suma',
      text: {
        ro: 'Suma a două matrice simetrice de același ordin este simetrică.',
        en: 'The sum of two symmetric matrices of the same order is symmetric.',
      },
      formula: '(A + B)_{ij} = a_{ij} + b_{ij} = a_{ji} + b_{ji}',
      motiv: {
        ro: 'Doi termeni aflați în oglindă sunt egali în A și sunt egali în B, deci și sumele lor sunt egale. La fel, o matrice simetrică înmulțită cu un număr rămâne simetrică.',
        en: 'Two terms that mirror each other are equal in A and equal in B, so their sums are equal too. In the same way, a symmetric matrix multiplied by a number stays symmetric.',
      },
      are: [{ natura: 'simetrica' }],
      sursa: [{ doc: 'slide', curs: 'II', titlu: 'Matrice in R^(m×n)' }],
    },
    {
      operatie: 'produs',
      daca: [COMUTA],
      valori: careComuta,
      text: {
        ro: 'Dacă A și B sunt simetrice și AB = BA, produsul lor este simetric.',
        en: 'If A and B are symmetric and AB = BA, their product is symmetric.',
      },
      formula: '(AB)^T = B^T A^T = BA',
      motiv: {
        ro: 'Transpusa unui produs este produsul transpuselor, în ordine inversă, deci (AB)ᵀ = BA. Produsul este așadar simetric exact când ordinea nu contează. Puterile lui A comută cu A, deci toate sunt simetrice, și la fel este orice combinație a lor, ca A² + A.',
        en: 'The transpose of a product is the product of the transposes, in reverse order, so (AB)ᵀ = BA. The product is therefore symmetric exactly when the order does not matter. The powers of A commute with A, so they are all symmetric, and so is any combination of them, such as A² + A.',
      },
      notiune: 'comutativitate_simetrice',
      are: [{ natura: 'simetrica' }],
      exemplu: { A: [[1, 1], [1, 2]], B: [[2, 3], [3, 5]], rezultat: { X: [[5, 8], [8, 13]] }, text: { ro: 'Aici B = A².', en: 'Here B = A².' } },
    },
    {
      operatie: 'produs',
      text: {
        ro: 'Produsul a două matrice simetrice nu este, în general, simetric.',
        en: 'The product of two symmetric matrices is not, in general, symmetric.',
      },
      motiv: {
        ro: 'Elementul (i, j) al produsului înmulțește linia i a lui A cu coloana j a lui B, iar elementul (j, i) înmulțește linia j a lui A cu coloana i a lui B. Sunt sume cu alți termeni, pe care nimic nu îi face să fie egali. Se întâmplă și la produsul cu D diagonală: DA înmulțește liniile lui A cu numerele de pe diagonala lui D, iar AD coloanele. Când înmulțirea se face de amândouă părțile, DAD, simetria rămâne.',
        en: 'Entry (i, j) of the product multiplies row i of A by column j of B, and entry (j, i) multiplies row j of A by column i of B. They are sums with other terms, and nothing makes them equal. It happens for the product with D diagonal too: DA multiplies the rows of A by the numbers on the diagonal of D, and AD the columns. When the multiplication is done on both sides, DAD, the symmetry stays.',
      },
      nuAre: { natura: 'simetrica' },
      exemplu: { A: [[1, 1], [1, 2]], B: [[1, 0], [0, 2]], rezultat: { X: [[1, 2], [1, 4]] } },
    },
    {
      operatie: 'inversa',
      daca: ['nesingulara'],
      text: {
        ro: 'Inversa unei matrice simetrice nesingulare este simetrică.',
        en: 'The inverse of a nonsingular symmetric matrix is symmetric.',
      },
      formula: '(A^{-1})^T = A^{-1}',
      motiv: {
        ro: 'Se transpune egalitatea AA⁻¹ = I: rezultă (A⁻¹)ᵀAᵀ = I, adică (A⁻¹)ᵀA = I. Inversa lui A este una singură, deci (A⁻¹)ᵀ este chiar A⁻¹.',
        en: 'The equality AA⁻¹ = I is transposed: it gives (A⁻¹)ᵀAᵀ = I, that is (A⁻¹)ᵀA = I. A has a single inverse, so (A⁻¹)ᵀ is A⁻¹ itself.',
      },
      are: [{ natura: 'simetrica' }],
      exemplu: { A: [[1, 2], [2, 3]], rezultat: { X: [[-3, 2], [2, -1]] } },
      sursa: [{ doc: 'carte', loc: 'secțiunea 2.10' }],
    },
    {
      operatie: 'G',
      daca: ['lider'],
      text: {
        ro: 'Dacă A este simetrică și submatricele ei lider principale A[1], ..., A[n−1] sunt nesingulare, eliminarea fără pivotare dă A = LU, iar linia k a lui U este coloana k a lui L înmulțită cu pivotul u_kk.',
        en: 'If A is symmetric and its leading principal submatrices A[1], ..., A[n−1] are nonsingular, elimination without pivoting gives A = LU, and row k of U is column k of L multiplied by the pivot u_kk.',
      },
      formula: 'u_{kj} = u_{kk}\\, l_{jk}',
      motiv: {
        ro: 'Pasul k scade din elementul (i, j) produsul a_ik a_kj/a_kk. Dacă blocul de dinainte era simetric, produsul nu se schimbă când i și j își schimbă locul, deci și blocul care rămâne este simetric. Așadar, la fiecare pas linia pivotului are aceleași elemente ca și coloana lui, iar multiplicatorii sunt coloana împărțită la pivot. De aici vine câștigul: ajunge calculat un singur triunghi al blocului rămas, adică aproximativ jumătate din operații.',
        en: 'Step k subtracts the product a_ik a_kj/a_kk from entry (i, j). If the block before it was symmetric, the product does not change when i and j trade places, so the block that remains is symmetric too. Hence at every step the row of the pivot has the same entries as its column, and the multipliers are the column divided by the pivot. This is where the gain comes from: it is enough to compute a single triangle of the remaining block, that is about half of the operations.',
      },
      seFace: true,
      exemplu: { A: [[1, 2, 1], [2, 2, 4], [1, 4, 2]], rezultat: { L: [[1, 0, 0], [2, 1, 0], [1, -1, 1]], U: [[1, 2, 1], [0, -2, 2], [0, 0, 3]] } },
      sursa: [{ doc: 'carte', loc: 'secțiunea 2.10' }],
    },
    {
      operatie: 'G',
      daca: ['lider'],
      text: {
        ro: 'Dacă A este simetrică și submatricele ei lider principale A[1], ..., A[n−1] sunt nesingulare, factorul U din A = LU, fără pivotare, nu este, în general, simetric.',
        en: 'If A is symmetric and its leading principal submatrices A[1], ..., A[n−1] are nonsingular, the factor U of A = LU, without pivoting, is not, in general, symmetric.',
      },
      motiv: {
        ro: 'U are zerouri sub diagonală, deci poate fi simetrică numai când are zerouri și deasupra ei, adică atunci când A însăși este diagonală. Eliminarea lucrează doar pe linii; simetria ar rămâne dacă aceeași transformare s-ar face și pe coloane, iar tocmai asta face factorizarea LDLᵀ.',
        en: 'U has zeros below the diagonal, so it can be symmetric only when it has zeros above it too, that is when A itself is diagonal. Elimination works only on rows; the symmetry would stay if the same transformation were done on the columns as well, and this is just what the LDLᵀ factorization does.',
      },
      nuAre: { factor: 'U', natura: 'simetrica' },
      exemplu: { A: [[2, 1], [1, 2]], rezultat: { L: [[1, 0], [0.5, 1]], U: [[2, 1], [0, 1.5]] } },
      sursa: [
        { doc: 'slide', curs: 'III', titlu: 'Sisteme simetrice' },
        { doc: 'carte', loc: 'secțiunea 2.10' },
      ],
    },
    {
      operatie: 'G',
      daca: ['nesingulara', { spus: { ro: 'A[k], cu k < n, este singulară', en: 'A[k], with k < n, is singular' }, tine: (A) => nuAre('lider', A) }],
      text: {
        ro: 'Eliminarea fără pivotare se oprește și pe o matrice simetrică nesingulară, când o submatrice A[k], cu k < n, este singulară.',
        en: 'Elimination without pivoting stops on a nonsingular symmetric matrix too, when some submatrix A[k], with k < n, is singular.',
      },
      motiv: {
        ro: 'Determinantul lui A[k] este produsul primilor k pivoți. La primul k pentru care A[k] este singulară, pivotul u_kk iese 0, iar la el nu se poate împărți. Simetria nu ajută: ea nu spune nimic despre elementele de pe diagonală.',
        en: 'The determinant of A[k] is the product of the first k pivots. At the first k for which A[k] is singular, the pivot u_kk comes out 0, and dividing by it is not possible. Symmetry does not help: it says nothing about the entries on the diagonal.',
      },
      notiune: 'lider',
      nuMerge: true,
      exemplu: { A: [[0, 1], [1, 0]], text: { ro: 'A[1] = 0: primul pivot este 0, deși A este nesingulară.', en: 'A[1] = 0: the first pivot is 0, although A is nonsingular.' } },
    },
    {
      operatie: 'GPP',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă A este simetrică și nesingulară, factorul U din PA = LU, cu pivotare parțială, nu este, în general, simetric.',
        en: 'If A is symmetric and nonsingular, the factor U of PA = LU, with partial pivoting, is not, in general, symmetric.',
      },
      motiv: {
        ro: 'U este superior triunghiulară, deci este simetrică numai când este diagonală. Pivotarea parțială pierde și ce mai păstra eliminarea fără ea: după interschimbarea a două linii, blocul rămas nu mai este în general simetric, deci nu mai ajunge un singur triunghi al lui. Dacă se interschimbă și coloanele cu aceleași numere, PAPᵀ este simetrică, dar pe locul pivotului ajunge atunci numai un element de pe diagonală, iar la A = [0 1; 1 0] toate sunt 0.',
        en: 'U is upper triangular, so it is symmetric only when it is diagonal. Partial pivoting also loses what elimination without it still kept: after two rows are swapped, the remaining block is in general no longer symmetric, so a single triangle of it is no longer enough. If the columns with the same numbers are swapped too, PAPᵀ is symmetric, but then only an entry of the diagonal can reach the place of the pivot, and for A = [0 1; 1 0] all of them are 0.',
      },
      nuAre: { factor: 'U', natura: 'simetrica' },
      exemplu: { A: [[1, 2], [2, 1]], rezultat: { P: [[0, 1], [1, 0]], L: [[1, 0], [0.5, 1]], U: [[2, 1], [0, 1.5]] } },
      sursa: [{ doc: 'carte', loc: 'secțiunea 2.10' }],
    },
    {
      operatie: 'ldlt',
      daca: ['lider'],
      text: {
        ro: 'Dacă A este simetrică și submatricele ei lider principale A[1], ..., A[n−1] sunt nesingulare, atunci A = LDLᵀ, cu L inferior triunghiulară, cu 1 pe diagonală, și D diagonală.',
        en: 'If A is symmetric and its leading principal submatrices A[1], ..., A[n−1] are nonsingular, then A = LDLᵀ, with L lower triangular, with 1 on the diagonal, and D diagonal.',
      },
      formula: 'A = L D L^T, \\qquad d_k = a_{kk} - \\sum_{j=1}^{k-1} l_{kj}^2\\, d_j',
      motiv: {
        ro: 'Eliminarea fără pivotare dă A = LU, iar linia k a lui U este coloana k a lui L înmulțită cu pivotul. Pivoții se pun pe diagonala lui D, deci U = DLᵀ. Se calculează doar triunghiul inferior al blocului rămas, așa că ajung ≈ n³/3 flopi, jumătate din cei ai factorizării LU.',
        en: 'Elimination without pivoting gives A = LU, and row k of U is column k of L multiplied by the pivot. The pivots are put on the diagonal of D, so U = DLᵀ. Only the lower triangle of the remaining block is computed, so ≈ n³/3 flops are enough, half of those of the LU factorization.',
      },
      // pasul k: n − k împărțiri, apoi câte o înmulțire și o scădere pentru fiecare element al triunghiului rămas
      numere: { 'n³/3': (n) => suma(1, n - 1, (k) => n - k + suma(k + 1, n, (j) => suma(j, n, () => 1 + 1))) },
      notiune: 'ldlt',
      are: [{ factor: 'L', natura: 'inferior' }, { factor: 'L', natura: 'triunghiularaUnitate' }, { factor: 'D', natura: 'diagonala' }],
      exemplu: { A: [[1, 2, 1], [2, 2, 4], [1, 4, 2]], rezultat: { L: [[1, 0, 0], [2, 1, 0], [1, -1, 1]], D: [[1, 0, 0], [0, -2, 0], [0, 0, 3]] } },
      sursa: [
        { doc: 'slide', curs: 'III', titlu: 'Sisteme simetrice' },
        { doc: 'carte', loc: 'secțiunea 2.10' },
      ],
    },
    {
      operatie: 'ldlt',
      daca: ['lider'],
      text: {
        ro: 'Dacă A este simetrică și submatricele ei lider principale A[1], ..., A[n−1] sunt nesingulare, factorul L din A = LDLᵀ nu este, în general, simetric.',
        en: 'If A is symmetric and its leading principal submatrices A[1], ..., A[n−1] are nonsingular, the factor L of A = LDLᵀ is not, in general, symmetric.',
      },
      motiv: {
        ro: 'L are zerouri deasupra diagonalei, deci poate fi simetrică numai când este matricea unitate, adică atunci când A este diagonală. Simetria lui A nu se mai vede într-un factor, ci în felul în care sunt așezați: transpusa produsului LDLᵀ este tot LDLᵀ, oricare ar fi L.',
        en: 'L has zeros above the diagonal, so it can be symmetric only when it is the identity matrix, that is when A is diagonal. The symmetry of A is no longer seen in one factor, but in the way they are placed: the transpose of the product LDLᵀ is again LDLᵀ, whatever L is.',
      },
      nuAre: { factor: 'L', natura: 'simetrica' },
      exemplu: { A: [[2, 1], [1, 2]], rezultat: { L: [[1, 0], [0.5, 1]], D: [[2, 0], [0, 1.5]] } },
    },
    {
      operatie: 'ldlt',
      text: {
        ro: 'Factorizarea LDLᵀ se poate opri pe o matrice simetrică: un pivot poate ieși 0.',
        en: 'The LDLᵀ factorization can stop on a symmetric matrix: a pivot can come out 0.',
      },
      motiv: {
        ro: 'Pivotul k este d_k = det A[k] / det A[k−1], cu det A[0] = 1, deci iese 0 la primul k < n pentru care A[k] este singulară. Atunci, ca și atunci când un pivot este foarte mic, se interschimbă linii și coloane cu aceleași numere, iar D poate avea pe diagonală și blocuri de ordin 2: orice matrice simetrică nesingulară are o astfel de factorizare, PAPᵀ = LDLᵀ, cu P o matrice de permutare.',
        en: 'Pivot k is d_k = det A[k] / det A[k−1], with det A[0] = 1, so it comes out 0 at the first k < n for which A[k] is singular. Then, as when a pivot is very small, rows and columns with the same numbers are swapped, and D can also have blocks of order 2 on its diagonal: every nonsingular symmetric matrix has such a factorization, PAPᵀ = LDLᵀ, with P a permutation matrix.',
      },
      nuMerge: true,
      exemplu: {
        A: [[0, 1], [1, 0]],
        text: {
          ro: 'Primul pivot este 0. Nici alți factori nu există: elementul (1, 1) al lui LDLᵀ este d_1, deci d_1 = 0, dar atunci elementul (2, 1), egal cu l_21 d_1, este 0, nu 1.',
          en: 'The first pivot is 0. No other factors exist either: entry (1, 1) of LDLᵀ is d_1, so d_1 = 0, but then entry (2, 1), equal to l_21 d_1, is 0, not 1.',
        },
      },
      sursa: [{ doc: 'carte', loc: 'secțiunea 2.10' }],
    },
    {
      operatie: 'cholesky',
      daca: ['spd'],
      text: {
        ro: 'Dacă A este simetrică și, în plus, pozitiv definită, are o factorizare Cholesky A = LLᵀ, cu L inferior triunghiulară și cu toate elementele l_kk pozitive.',
        en: 'If A is symmetric and, in addition, positive definite, it has a Cholesky factorization A = LLᵀ, with L lower triangular and with all the entries l_kk positive.',
      },
      formula: 'A = L L^T, \\qquad l_{kk} > 0',
      motiv: {
        ro: 'În A = LDLᵀ, cu D diagonală, toți d_k sunt pozitivi atunci când A este pozitiv definită. Coloana k a lui L se înmulțește cu √d_k, iar D dispare: rezultă LLᵀ. Invers, dacă A = LLᵀ cu l_kk pozitive, xᵀAx = ‖Lᵀx‖² este pozitiv pentru orice x nenul, deci simetria singură nu ajunge.',
        en: 'In A = LDLᵀ, with D diagonal, all the d_k are positive when A is positive definite. Column k of L is multiplied by √d_k, and D disappears: this gives LLᵀ. Conversely, if A = LLᵀ with the l_kk positive, xᵀAx = ‖Lᵀx‖² is positive for every nonzero x, so symmetry alone is not enough.',
      },
      notiune: 'cholesky',
      are: [{ factor: 'L', natura: 'inferior' }],
      exemplu: { A: [[4, 2, 2], [2, 5, 3], [2, 3, 6]], rezultat: { L: [[2, 0, 0], [1, 2, 0], [1, 1, 2]] } },
      sursa: [
        { doc: 'slide', curs: 'III', titlu: 'Sisteme simetrice pozitiv definite' },
        { doc: 'carte', loc: 'Teorema 2.12' },
      ],
    },
    {
      operatie: 'cholesky',
      daca: ['spd'],
      text: {
        ro: 'Dacă A este simetrică și, în plus, pozitiv definită, factorul Cholesky L din A = LLᵀ nu este, în general, simetric.',
        en: 'If A is symmetric and, in addition, positive definite, the Cholesky factor L of A = LLᵀ is not, in general, symmetric.',
      },
      motiv: {
        ro: 'L are zerouri deasupra diagonalei, deci este simetrică numai când este diagonală, adică atunci când A este diagonală. Este la fel ca la LDLᵀ: simetrică este A, produsul, nu L. Există și un radical al lui A, o matrice simetrică și pozitiv definită al cărei pătrat este A, dar el se află din valorile și vectorii proprii ai lui A, nu prin eliminare.',
        en: 'L has zeros above the diagonal, so it is symmetric only when it is diagonal, that is when A is diagonal. It is the same as for LDLᵀ: A, the product, is symmetric, not L. There is also a square root of A, a symmetric positive definite matrix whose square is A, but it is found from the eigenvalues and eigenvectors of A, not by elimination.',
      },
      notiune: 'radical_matrice',
      nuAre: { factor: 'L', natura: 'simetrica' },
      exemplu: { A: [[4, 2], [2, 2]], rezultat: { L: [[2, 0], [1, 1]] } },
    },
    {
      operatie: 'cholesky',
      text: {
        ro: 'Factorizarea Cholesky se poate opri pe o matrice simetrică: la un pas, numărul de sub radical poate ieși 0 sau negativ.',
        en: 'The Cholesky factorization can stop on a symmetric matrix: at some step the number under the square root can come out 0 or negative.',
      },
      motiv: {
        ro: 'O matrice LLᵀ, cu L nesingulară, dă xᵀLLᵀx > 0 pentru orice x nenul, iar o matrice simetrică poate da și un număr negativ. De aceea algoritmul CHOL este și un test: în calcul exact, o matrice simetrică este pozitiv definită exact când el ajunge la capăt.',
        en: 'A matrix LLᵀ, with L nonsingular, gives xᵀLLᵀx > 0 for every nonzero x, and a symmetric matrix can also give a negative number. This is why algorithm CHOL is also a test: in exact arithmetic, a symmetric matrix is positive definite exactly when it runs to the end.',
      },
      nuMerge: true,
      exemplu: { A: [[1, 2], [2, 1]], text: { ro: 'La pasul 2, sub radical este 1 − 2² = −3.', en: 'At step 2, the number under the square root is 1 − 2² = −3.' } },
      sursa: [{ doc: 'carte', loc: 'secțiunea 2.11' }],
    },
    {
      operatie: 'qr',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă A este simetrică și nesingulară, factorul R din A = QR nu este, în general, simetric.',
        en: 'If A is symmetric and nonsingular, the factor R of A = QR is not, in general, symmetric.',
      },
      formula: 'R^T R = A^T A = A^2',
      motiv: {
        ro: 'R este superior triunghiulară, deci este simetrică numai când este diagonală. Din A = QR și QᵀQ = I rezultă RᵀR = A²: R ține de pătratul lui A, nu de un triunghi al lui A. Factorizarea lucrează numai pe linii, deci simetria se pierde, în general, de la primul pas, iar costul este cel al unei matrice pătrate oarecare.',
        en: 'R is upper triangular, so it is symmetric only when it is diagonal. From A = QR and QᵀQ = I it follows that RᵀR = A²: R depends on the square of A, not on a triangle of A. The factorization works only on rows, so the symmetry is lost, in general, from the first step, and the cost is that of any square matrix.',
      },
      nuAre: { factor: 'R', natura: 'simetrica' },
      exemplu: { A: [[3, 4], [4, 0]], rezultat: { Q: [[0.6, 0.8], [0.8, -0.6]], R: [[5, 2.4], [0, 3.2]] } },
    },
    {
      operatie: 'pasQR',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă A este simetrică și nesingulară, matricea RQ dată de un pas QR (A = QR, apoi RQ) este simetrică.',
        en: 'If A is symmetric and nonsingular, the matrix RQ given by a QR step (A = QR, then RQ) is symmetric.',
      },
      formula: 'RQ = Q^T A Q, \\qquad (RQ)^T = RQ',
      motiv: {
        ro: 'Din A = QR rezultă R = QᵀA, deci RQ = QᵀAQ, iar transpusa acestui produs este QᵀAᵀQ = QᵀAQ. Aceeași transformare se face și pe linii, și pe coloane, spre deosebire de factorizarea QR singură. RQ are și aceleași valori proprii ca A. Simetria rămâne și când A este singulară, oricum s-ar alege atunci Q și R.',
        en: 'From A = QR it follows that R = QᵀA, so RQ = QᵀAQ, and the transpose of this product is QᵀAᵀQ = QᵀAQ. The same transformation is done on the rows and on the columns, unlike in the QR factorization alone. RQ also has the same eigenvalues as A. The symmetry stays when A is singular too, however Q and R are then chosen.',
      },
      notiune: 'pas_qr_simetric',
      are: [{ natura: 'simetrica' }],
      exemplu: { A: [[3, 4], [4, 0]], rezultat: { X: [[4.92, 2.56], [2.56, -1.92]] } },
      sursa: [{ doc: 'slide', curs: 'V', titlu: 'Algoritm QR cu deplasare explicita', pentru: { ro: 'Relația RQ = QᵀAQ', en: 'The relation RQ = QᵀAQ' } }],
    },
  ],
  faraAfirmatie: {},

  fapte: [
    {
      ce: 'memorie',
      text: {
        ro: 'Dintr-o matrice simetrică de ordin n se memorează un singur triunghi, cu diagonala. Numărul elementelor lui este n(n + 1)/2, față de n² la o matrice oarecare.',
        en: 'Of a symmetric matrix of order n a single triangle is stored, with the diagonal. The number of its entries is n(n + 1)/2, against n² for a general matrix.',
      },
      formula: '\\sum_{i=1}^{n} i = \\frac{n (n + 1)}{2}',
      motiv: {
        ro: 'Linia i a triunghiului inferior are i elemente, până la diagonală inclusiv. Un element de deasupra diagonalei nu se memorează: a_ij se citește din a_ji.',
        en: 'Row i of the lower triangle has i entries, up to and including the diagonal. An entry above the diagonal is not stored: a_ij is read from a_ji.',
      },
      numere: { 'n²': (n) => suma(1, n, () => n) },
      sursa: [
        { doc: 'slide', curs: 'II', titlu: 'Matrice in R^(m×n)' },
        { doc: 'carte', loc: 'secțiunea 1.8' },
      ],
      // matricea refăcută din triunghiul inferior
      proba: (A) => A.every((l, i) => l.every((x, j) => x === A[Math.max(i, j)][Math.min(i, j)])),
    },
    {
      ce: 'produsVector',
      text: {
        ro: 'Produsul y = Ax dintre o matrice simetrică A și un vector x costă 2n² − n flopi, la fel ca la o matrice oarecare: aici simetria economisește doar memorie.',
        en: 'The product y = Ax of a symmetric matrix A and a vector x takes 2n² − n flops, the same as for a general matrix: here symmetry saves only memory.',
      },
      formula: 'y_i = \\sum_{j=1}^{i} a_{ij}\\, x_j + \\sum_{j=i+1}^{n} a_{ji}\\, x_j',
      semne: ({ n, A }) => {
        const x = coloana(n, (i) => (i % 3) * 2 - 1 + i)
        return { x, y: ori(A, x) }
      },
      motiv: {
        ro: 'Un element din afara diagonalei se citește o dată, dar se folosește de două ori, cu numere diferite: a_ij x_j intră în y_i, iar a_ij x_i intră în y_j. Rămân deci n înmulțiri și n − 1 adunări pentru fiecare linie.',
        en: 'An entry off the diagonal is read once but used two times, with different numbers: a_ij x_j goes into y_i, and a_ij x_i goes into y_j. So n multiplications and n − 1 additions remain for every row.',
      },
      numere: { '2n² − n': (n) => suma(1, n, () => suma(1, n, () => 1) + suma(2, n, () => 1)) },
      sursa: [{ doc: 'carte', loc: 'secțiunea 1.8', pentru: { ro: 'Produsul cu un singur triunghi memorat', en: 'The product with a single stored triangle' } }],
    },
    {
      ce: 'valoriProprii',
      text: {
        ro: 'O matrice reală și simetrică are toate valorile proprii reale și o bază de vectori proprii de normă 1, perpendiculari doi câte doi.',
        en: 'A real symmetric matrix has all its eigenvalues real and a basis of eigenvectors of norm 1, perpendicular in pairs.',
      },
      motiv: {
        ro: 'Fie Ax = λx, cu x eventual complex, de normă 1, și fie x̄ vectorul cu componentele conjugate. Numărul x̄ᵀAx este egal cu λ, iar conjugatul lui este xᵀAx̄, pentru că A este reală; transpus, acesta este tot x̄ᵀAx, pentru că A este simetrică: λ este deci egal cu conjugatul lui, adică real. Dacă Ax = λx și Ay = μy, cu λ și μ diferite, atunci λxᵀy = (Ax)ᵀy = xᵀAy = μxᵀy, deci xᵀy = 0. Că nu lipsesc vectori proprii nici la o valoare care se repetă se arată pe rând: pe vectorii perpendiculari pe un vector propriu găsit, A lucrează tot ca o matrice simetrică, de ordin mai mic cu 1, deci are și acolo un vector propriu.',
        en: 'Let Ax = λx, with x possibly complex, of norm 1, and let x̄ be the vector with the conjugate components. The number x̄ᵀAx equals λ, and its conjugate is xᵀAx̄, because A is real; transposed, this is x̄ᵀAx again, because A is symmetric: λ therefore equals its conjugate, that is, it is real. If Ax = λx and Ay = μy, with λ and μ different, then λxᵀy = (Ax)ᵀy = xᵀAy = μxᵀy, so xᵀy = 0. That no eigenvectors are missing for a repeated value either is shown one by one: on the vectors perpendicular to an eigenvector already found, A again acts as a symmetric matrix, of order smaller by 1, so it has an eigenvector there too.',
      },
      notiune: 'teorema_spectrala',
      sursa: [{ doc: 'slide', curs: 'V', titlu: 'Matrici simetrice - Teorema Spectrala' }],
      // fiecare λ calculat este rădăcină, iar suma pătratelor lor este cea a elementelor: egalitatea ține numai când
      // vectorii proprii sunt perpendiculari
      proba: (A) => {
        const v = valoriProprii(A)
        const patrate = A.flat().reduce((s, x) => s + x * x, 0)
        const mare = Math.sqrt(patrate) ** A.length
        return aproape(v.reduce((s, x) => s + x * x, 0), patrate, patrate) && v.every((x) => aproape(determinant(A.map((l, i) => l.map((e, j) => (i === j ? e - x : e)))), 0, mare))
      },
    },
    {
      ce: 'dvs',
      text: {
        ro: 'Valorile singulare ale unei matrice simetrice sunt modulele valorilor ei proprii.',
        en: 'The singular values of a symmetric matrix are the absolute values of its eigenvalues.',
      },
      motiv: {
        ro: 'Valorile singulare sunt radicalii valorilor proprii ale lui AᵀA, care aici este A². Un vector propriu al lui A pentru λ este vector propriu al lui A² pentru λ², iar baza de vectori proprii ai lui A le dă pe toate. Radicalul lui λ² este |λ|.',
        en: 'The singular values are the square roots of the eigenvalues of AᵀA, which here is A². An eigenvector of A for λ is an eigenvector of A² for λ², and the basis of eigenvectors of A gives all of them. The square root of λ² is |λ|.',
      },
      notiune: 'simetrica_dvs',
      proba: (A) => {
        const [singulare, proprii] = [patrateleSingulare(A), valoriProprii(A).map((x) => x * x).sort((x, y) => x - y)]
        return singulare.every((singulara, i) => aproape(singulara, proprii[i], singulare.at(-1)!))
      },
    },
    {
      ce: 'norma',
      text: {
        ro: 'La o matrice simetrică, norma 2 este cel mai mare modul al unei valori proprii, iar norma 1 și norma ∞ sunt egale.',
        en: 'For a symmetric matrix, norm 2 is the largest absolute value of an eigenvalue, and norm 1 and norm ∞ are equal.',
      },
      motiv: {
        ro: 'Norma 2 este cea mai mare valoare singulară, iar valorile singulare sunt aici modulele valorilor proprii. Norma 1 este cea mai mare sumă a modulelor de pe o coloană, norma ∞ cea mai mare de pe o linie, iar linia i are aceleași elemente ca și coloana i. La o matrice care nu este simetrică, norma 2 poate fi mult mai mare decât orice valoare proprie: [0 5; 0 0] are norma 2 egală cu 5 și valorile proprii 0.',
        en: 'Norm 2 is the largest singular value, and the singular values are here the absolute values of the eigenvalues. Norm 1 is the largest sum of the absolute values in a column, norm ∞ the largest in a row, and row i has the same entries as column i. For a matrix that is not symmetric, norm 2 can be much larger than any eigenvalue: [0 5; 0 0] has norm 2 equal to 5 and the eigenvalues 0.',
      },
      notiune: 'norme_dvs',
      proba: (A) => {
        const pe = (M: Matrice) => Math.max(...M.map((l) => l.reduce((s, x) => s + Math.abs(x), 0)))
        const norma2 = Math.sqrt(patrateleSingulare(A).at(-1)!)
        return aproape(norma2, Math.max(...valoriProprii(A).map(Math.abs)), norma2) && pe(A) === pe(calculeaza('transpusa', A)!.X!)
      },
    },
    {
      ce: 'sistem',
      daca: ['nesingulara', 'lider'],
      text: {
        ro: 'Dacă A este simetrică și nesingulară, iar submatricele ei lider principale sunt nesingulare, un sistem Ax = b se rezolvă cu factorizarea LDLᵀ în ≈ n³/3 flopi, față de ≈ 2n³/3 prin eliminare. La o matrice simetrică oarecare, pivoții mici pot strica rezultatul, deci se folosește varianta cu pivotare, PAPᵀ = LDLᵀ. La una pozitiv definită nu este nevoie de pivotare, iar factorizarea folosită este Cholesky.',
        en: 'If A is symmetric and nonsingular, and its leading principal submatrices are nonsingular, a system Ax = b is solved with the LDLᵀ factorization in ≈ n³/3 flops, against ≈ 2n³/3 by elimination. For a general symmetric matrix, small pivots can ruin the result, so the variant with pivoting is used, PAPᵀ = LDLᵀ. For a positive definite one no pivoting is needed, and the factorization used is Cholesky.',
      },
      motiv: {
        ro: 'Factorizarea calculează la fiecare pas un singur triunghi al blocului rămas. După ea, sistemul LDLᵀx = b se rezolvă pe rând: o substituție înainte, n împărțiri la numerele de pe diagonala lui D și o substituție înapoi, în total ≈ 2n² flopi, puțin față de factorizare când n este mare. Un pivot foarte mic poate strica rezultatul: la A = [10⁻²⁰ 1; 1 0] și b = (1, 1), soluția este foarte aproape de (1, 1), dar multiplicatorul este 10²⁰, iar în dublă precizie 1 − 10²⁰ se rotunjește la −10²⁰, deci cu acești factori iese x = (0, 1).',
        en: 'The factorization computes at every step a single triangle of the remaining block. After it, the system LDLᵀx = b is solved in turn: a forward substitution, n divisions by the numbers on the diagonal of D and a back substitution, ≈ 2n² flops in all, little against the factorization when n is large. A very small pivot can ruin the result: for A = [10⁻²⁰ 1; 1 0] and b = (1, 1), the solution is very close to (1, 1), but the multiplier is 10²⁰, and in double precision 1 − 10²⁰ is rounded to −10²⁰, so with these factors x = (0, 1) comes out.',
      },
      numere: {
        'n³/3': (n) => suma(1, n - 1, (k) => n - k + suma(k + 1, n, (j) => suma(j, n, () => 1 + 1))),
        '2n³/3': (n) => suma(1, n - 1, (k) => n - k + suma(k + 1, n, () => suma(k + 1, n, () => 1 + 1))),
        '2n²': (n) => 2 * suma(1, n, (i) => suma(1, i - 1, () => 1 + 1)) + suma(1, n, () => 1),
        n: (n) => suma(1, n, () => 1),
      },
      sursa: [
        { doc: 'slide', curs: 'III', titlu: 'Sisteme simetrice' },
        { doc: 'carte', loc: 'secțiunea 2.10' },
      ],
    },
    {
      ce: 'altul',
      titlu: { ro: 'Aceeași transformare pe linii și pe coloane', en: 'The same transformation on rows and on columns' },
      text: {
        ro: 'Dacă A este simetrică, produsul MAMᵀ este simetric, oricare ar fi matricea M cu n coloane.',
        en: 'If A is symmetric, the product MAMᵀ is symmetric, whatever the matrix M with n columns.',
      },
      formula: '(M A M^T)^T = M A M^T',
      semne: ({ n }) => ({ M: Array.from({ length: n + 1 }, (_, i) => Array.from({ length: n }, (_, j) => ((i * 5 + j * 3) % 7) - 3)) }),
      motiv: {
        ro: 'Transpusa produsului MAMᵀ este MAᵀMᵀ, iar Aᵀ = A. Așa păstrează simetria algoritmii care transformă matricea din amândouă părțile: M aplicată la stânga schimbă liniile, iar Mᵀ, la dreapta, face același lucru cu coloanele. La LDLᵀ, M este o transformare a eliminării; la reducerea la forma tridiagonală, un reflector; la un pas QR, o matrice ortogonală.',
        en: 'The transpose of the product MAMᵀ is MAᵀMᵀ, and Aᵀ = A. This is how the algorithms that transform the matrix on both sides keep the symmetry: M applied on the left changes the rows, and Mᵀ, on the right, does the same to the columns. For LDLᵀ, M is a transformation of the elimination; for the reduction to the tridiagonal form, a reflector; for a QR step, an orthogonal matrix.',
      },
      notiune: 'congruenta',
      sursa: [{ doc: 'carte', loc: 'secțiunea 1.8', pentru: { ro: 'Pentru M nesingulară', en: 'For M nonsingular' } }],
    },
  ],
}

export default tip

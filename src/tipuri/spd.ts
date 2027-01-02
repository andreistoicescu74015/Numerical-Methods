import type { Rnd } from '../naturi/_comun'
import { are, oricare } from '../natura'
import type { Conditie, Matrice, TipMatrice } from './_forma'
import { calculeaza, determinant, nuAre, valoriProprii } from './_operatii'

const suma = (deLa: number, panaLa: number, f: (k: number) => number): number => {
  let s = 0
  for (let k = deLa; k <= panaLa; k++) s += f(k)
  return s
}
const ori = (A: Matrice, B: Matrice): Matrice => calculeaza('produs', A, B)!.X!
const transpusa = (A: Matrice): Matrice => calculeaza('transpusa', A)!.X!
const coloana = (n: number, f: (i: number) => number): Matrice => Array.from({ length: n }, (_, i) => [f(i)])
// doi vectori cu numere întregi, nenuli la orice n
const unX = (n: number): Matrice => coloana(n, (i) => [2, -1, 3, 1, -4][i % 5])
const unY = (n: number): Matrice => coloana(n, (i) => [-1, 3, 1, -2][i % 4])
const mareDiagonala = (A: Matrice): number => Math.max(...A.map((l, i) => l[i]))
const minor = (A: Matrice, k: number): number => determinant(A.slice(0, k).map((l) => l.slice(0, k)))

const COMUTA: Conditie = { spus: { ro: 'AB = BA', en: 'AB = BA' }, tine: (A, B) => ori(A, B!).every((l, i) => l.every((x, j) => x === ori(B!, A)[i][j])) }
// A și A² + A, care comută; pe rând, semidefinite și definite
function careComuta(n: number, rnd: Rnd): [Matrice, Matrice] {
  const A = oricare(rnd() < 0.5 ? 'spd' : 'semidefinita', [n, n], rnd) as Matrice
  return [A, calculeaza('suma', ori(A, A), A)!.X!]
}
// O trecere Gauss-Seidel, făcută asupra erorii: ecuația i, cu 0 în dreapta, se rezolvă pentru e_i.
function trecere(A: Matrice, e: number[]): number[] {
  const x = [...e]
  for (let i = 0; i < x.length; i++) x[i] = -A[i].reduce((s, a, j) => (j === i ? s : s + a * x[j]), 0) / A[i][i]
  return x
}
const energia = (A: Matrice, e: number[]): number => e.reduce((s, x, i) => s + x * A[i].reduce((t, a, j) => t + a * e[j], 0), 0)

const tip: TipMatrice = {
  id: 'spd',
  ordine: 80,
  titlu: { ro: 'Matrice simetrică și pozitiv definită', en: 'Symmetric positive definite matrix' },
  definitie: {
    ro: 'Simetrică, cu toate valorile proprii pozitive; la una semidefinită pot fi și 0.',
    en: 'Symmetric, with all eigenvalues positive; for a semidefinite one they can also be 0.',
  },
  naturi: ['spd', 'semidefinita'],
  tipul: ['spd'],
  feluri: { spd: { ro: 'definită', en: 'definite' }, semidefinita: { ro: 'semidefinită', en: 'semidefinite' } },
  confirmare: {
    spd: {
      ro: '{0} este simetrică și pozitiv definită: toți determinanții submatricelor lider principale sunt pozitivi.',
      en: '{0} is symmetric and positive definite: all the determinants of the leading principal submatrices are positive.',
    },
    semidefinita: {
      ro: '{0} este simetrică și pozitiv semidefinită: toate valorile ei proprii sunt cel puțin 0.',
      en: '{0} is symmetric and positive semidefinite: all its eigenvalues are at least 0.',
    },
  },
  litere: { A: 'A', B: 'B' },
  notatie: {
    ro: 'A și B sunt matrice simetrice de ordin n, cu elementele a_ij și b_ij numere reale. A este pozitiv definită dacă xᵀAx > 0 pentru orice vector real x nenul și pozitiv semidefinită dacă xᵀAx ≥ 0 pentru orice x, deci o matrice pozitiv definită este și semidefinită; la fel B. xᵀAx este un număr: suma tuturor produselor a_ij x_i x_j. A[k] este submatricea lider principală de ordin k, din primele k linii și k coloane ale lui A, iar I este matricea unitate.',
    en: 'A and B are symmetric matrices of order n, whose entries a_ij and b_ij are real numbers. A is positive definite if xᵀAx > 0 for every nonzero real vector x and positive semidefinite if xᵀAx ≥ 0 for every x, so a positive definite matrix is semidefinite too; the same for B. xᵀAx is a number: the sum of all the products a_ij x_i x_j. A[k] is the leading principal submatrix of order k, made of the first k rows and k columns of A, and I is the identity matrix.',
  },
  rost: {
    ro: 'Numărul xᵀAx apare ca o energie, ca pătratul unei distanțe sau ca o abatere pătratică, mărimi care nu pot fi negative: de aici vin matrice pozitiv semidefinite, iar dacă mărimea este 0 numai pentru x = 0, pozitiv definite. Exemplul cel mai des întâlnit este MᵀM, din sistemul normal al celor mai mici pătrate, unde M are coloanele liniar independente. La fel sunt matricele de covarianță, care sunt întotdeauna cel puțin semidefinite, și matricea tridiagonală cu 2 pe diagonală și −1 lângă ea, care apare când o funcție se caută din derivata ei a doua și din valorile de la capetele unui interval. Un sistem cu o matrice pozitiv definită se rezolvă mai ușor decât unul oarecare: eliminarea merge fără pivotare și este stabilă, factorizarea Cholesky cere jumătate din operațiile ei, iar metoda Gauss-Seidel converge din orice pornire. Pentru o matrice simetrică, răspunsul la întrebarea dacă este pozitiv definită nu cere valorile proprii: în calcul exact, algoritmul CHOL ajunge la capăt exact când ea este. O matrice semidefinită care nu este definită este singulară, iar pe ea eliminarea fără pivotare se poate opri, iar Cholesky se oprește.',
    en: 'The number xᵀAx arises as an energy, as the square of a distance or as a squared deviation, quantities that cannot be negative: this is where positive semidefinite matrices come from, and, when the quantity is 0 only for x = 0, positive definite ones. The most common example is MᵀM, from the normal equations of least squares, where M has linearly independent columns. So are the covariance matrices, which are always at least semidefinite, and the tridiagonal matrix with 2 on the diagonal and −1 next to it, which arises when a function is sought from its second derivative and from its values at the ends of an interval. A system with a positive definite matrix is easier to solve than a general one: elimination runs without pivoting and is stable, the Cholesky factorization takes half of its operations, and the Gauss-Seidel method converges from any start. For a symmetric matrix, telling whether it is positive definite does not take the eigenvalues: in exact arithmetic, algorithm CHOL runs to the end exactly when it is. A semidefinite matrix that is not definite is singular, and on it elimination without pivoting can stop, and Cholesky stops.',
  },
  notiuni: ['simetrica', 'cholesky', 'ldlt', 'congruenta', 'complement_schur', 'gramian', 'gauss_seidel', 'teorema_spectrala', 'radical_matrice', 'inegalitate_matrice', 'rezolvitori'],

  afirmatii: [
    {
      operatie: 'transpusa',
      text: {
        ro: 'Transpusa unei matrice simetrice și pozitiv definite este chiar ea, deci este simetrică și pozitiv definită, iar transpusa uneia simetrice și pozitiv semidefinite este, la fel, simetrică și pozitiv semidefinită.',
        en: 'The transpose of a symmetric positive definite matrix is the matrix itself, so it is symmetric and positive definite, and the transpose of a symmetric positive semidefinite one is, in the same way, symmetric and positive semidefinite.',
      },
      formula: 'A^T = A',
      motiv: {
        ro: 'Simetria face parte din definiție, deci transpunerea nu schimbă nimic.',
        en: 'Symmetry is part of the definition, so transposing changes nothing.',
      },
      are: [{ din: 'spd', natura: 'spd' }, { din: 'semidefinita', natura: 'semidefinita' }],
    },
    {
      operatie: 'suma',
      text: {
        ro: 'Suma a două matrice simetrice și pozitiv definite este simetrică și pozitiv definită, iar suma a două matrice simetrice și pozitiv semidefinite este simetrică și pozitiv semidefinită.',
        en: 'The sum of two symmetric positive definite matrices is symmetric and positive definite, and the sum of two symmetric positive semidefinite matrices is symmetric and positive semidefinite.',
      },
      formula: 'x^T (A + B)\\, x = x^T A\\, x + x^T B\\, x',
      semne: ({ n }) => ({ x: unX(n) }),
      motiv: {
        ro: 'Suma a două matrice simetrice este simetrică. Pentru x nenul, xᵀ(A + B)x este suma a două numere: amândouă pozitive în primul caz, amândouă cel puțin 0 în al doilea.',
        en: 'The sum of two symmetric matrices is symmetric. For x nonzero, xᵀ(A + B)x is the sum of two numbers: both positive in the first case, both at least 0 in the second.',
      },
      are: [{ din: 'spd', natura: 'spd' }, { din: 'semidefinita', natura: 'semidefinita' }],
      sursa: [{ doc: 'carte', loc: 'secțiunea 1.8', pentru: { ro: 'La matrice pozitiv definite', en: 'For positive definite matrices' } }],
    },
    {
      operatie: 'suma',
      cu: { natura: 'spd', litera: 'C' },
      text: {
        ro: 'Suma dintre o matrice simetrică și pozitiv semidefinită și una simetrică și pozitiv definită este simetrică și pozitiv definită.',
        en: 'The sum of a symmetric positive semidefinite matrix and a symmetric positive definite one is symmetric and positive definite.',
      },
      motiv: {
        ro: 'Pentru x nenul, primul termen al sumei xᵀAx + xᵀCx este cel puțin 0, iar al doilea este pozitiv. De aceea A + αI, cu α > 0, este pozitiv definită oricare ar fi A semidefinită: așa se corectează o matrice MᵀM ale cărei coloane sunt aproape dependente.',
        en: 'For x nonzero, the first term of the sum xᵀAx + xᵀCx is at least 0, and the second is positive. This is why A + αI, with α > 0, is positive definite whatever the semidefinite A: this is how a matrix MᵀM with almost dependent columns is corrected.',
      },
      are: [{ din: 'semidefinita', natura: 'spd' }],
      exemplu: { A: [[1, 1], [1, 1]], B: [[1, 0], [0, 1]], rezultat: { X: [[2, 1], [1, 2]] } },
    },
    {
      operatie: 'produs',
      daca: [COMUTA],
      valori: careComuta,
      text: {
        ro: 'Dacă A și B sunt simetrice și pozitiv definite și AB = BA, produsul lor este simetric și pozitiv definit; dacă sunt simetrice și pozitiv semidefinite și AB = BA, produsul lor este simetric și pozitiv semidefinit.',
        en: 'If A and B are symmetric and positive definite and AB = BA, their product is symmetric and positive definite; if they are symmetric and positive semidefinite and AB = BA, their product is symmetric and positive semidefinite.',
      },
      formula: '(AB)^T = B^T A^T = BA',
      motiv: {
        ro: 'Produsul este simetric, pentru că transpusa lui este BA. Fie ABx = λx, cu x nenul, și y = Bx. Înmulțind la stânga cu yᵀ, rezultă yᵀAy = λxᵀBx. La matrice definite, xᵀBx > 0 și yᵀAy > 0, deci λ > 0. La matrice semidefinite, dacă xᵀBx > 0 rezultă λ ≥ 0, iar dacă xᵀBx = 0 atunci Bx = 0, deci λ = 0. O matrice simetrică este pozitiv definită exact când toate valorile ei proprii sunt pozitive, și semidefinită exact când sunt cel puțin 0.',
        en: 'The product is symmetric, because its transpose is BA. Let ABx = λx, with x nonzero, and y = Bx. Multiplying on the left by yᵀ gives yᵀAy = λxᵀBx. For definite matrices, xᵀBx > 0 and yᵀAy > 0, so λ > 0. For semidefinite matrices, if xᵀBx > 0 then λ ≥ 0, and if xᵀBx = 0 then Bx = 0, so λ = 0. A symmetric matrix is positive definite exactly when all its eigenvalues are positive, and semidefinite exactly when they are at least 0.',
      },
      notiune: 'comutativitate_simetrice',
      are: [{ din: 'spd', natura: 'spd' }, { din: 'semidefinita', natura: 'semidefinita' }],
      exemplu: { A: [[2, 1], [1, 2]], B: [[3, 1], [1, 3]], rezultat: { X: [[7, 5], [5, 7]] } },
    },
    {
      operatie: 'produs',
      text: {
        ro: 'Produsul a două matrice simetrice și pozitiv definite nu este, în general, simetric, și nici cel al două matrice simetrice și pozitiv semidefinite.',
        en: 'The product of two symmetric positive definite matrices is not, in general, symmetric, and neither is that of two symmetric positive semidefinite matrices.',
      },
      motiv: {
        ro: '(AB)ᵀ = BA, deci produsul este simetric numai când AB = BA. Odată cu simetria se poate pierde și semnul: pentru A = [1 2; 2 5], B = [1 0; 0 3] și x = (−4, 1), xᵀ(AB)x = −1. Valorile proprii ale produsului a două matrice pozitiv definite rămân însă reale și pozitive: din ABx = λx, cu x nenul și y = Bx, rezultă yᵀAy = λxᵀBx, iar cele două numere sunt pozitive. Când x este complex, yᵀ și xᵀ se iau conjugate, iar numerele rămân reale și pozitive.',
        en: '(AB)ᵀ = BA, so the product is symmetric only when AB = BA. Together with the symmetry the sign can be lost too: for A = [1 2; 2 5], B = [1 0; 0 3] and x = (−4, 1), xᵀ(AB)x = −1. The eigenvalues of the product of two positive definite matrices, however, stay real and positive: from ABx = λx, with x nonzero and y = Bx, it follows that yᵀAy = λxᵀBx, and the two numbers are positive. When x is complex, yᵀ and xᵀ are taken conjugate, and the numbers stay real and positive.',
      },
      nuAre: { natura: 'simetrica' },
      exemplu: { A: [[2, 1], [1, 2]], B: [[1, 0], [0, 2]], rezultat: { X: [[2, 2], [1, 4]] } },
    },
    {
      operatie: 'inversa',
      din: 'spd',
      text: {
        ro: 'O matrice simetrică și pozitiv definită are inversă, iar inversa este tot simetrică și pozitiv definită.',
        en: 'A symmetric positive definite matrix has an inverse, and the inverse is symmetric and positive definite too.',
      },
      formula: 'x^T A^{-1} x = y^T A\\, y',
      semne: ({ n, da }) => ({ x: unX(n), y: ori(da.X!, unX(n)) }),
      motiv: {
        ro: 'Dacă Ax = 0, atunci xᵀAx = 0, deci x = 0: A este nesingulară. Inversa unei matrice simetrice este simetrică. Pentru x nenul și y = A⁻¹x, xᵀA⁻¹x este yᵀAy, care este pozitiv, pentru că y este nenul.',
        en: 'If Ax = 0, then xᵀAx = 0, so x = 0: A is nonsingular. The inverse of a symmetric matrix is symmetric. For x nonzero and y = A⁻¹x, xᵀA⁻¹x is yᵀAy, which is positive, because y is nonzero.',
      },
      are: [{ natura: 'spd' }],
      exemplu: { A: [[2, 1], [1, 1]], rezultat: { X: [[1, -1], [-1, 2]] } },
      sursa: [{ doc: 'carte', loc: 'Problema 1.22' }],
    },
    {
      operatie: 'inversa',
      daca: ['nesingulara'],
      text: {
        ro: 'O matrice simetrică și pozitiv semidefinită care este nesingulară este chiar pozitiv definită, iar inversa ei este simetrică și pozitiv definită.',
        en: 'A symmetric positive semidefinite matrix that is nonsingular is in fact positive definite, and its inverse is symmetric and positive definite.',
      },
      motiv: {
        ro: 'La o matrice semidefinită, xᵀAx = 0 cere Ax = 0. Într-adevăr, pentru orice y și orice număr t, (x + ty)ᵀA(x + ty) = 2t yᵀAx + t² yᵀAy este cel puțin 0; pentru t apropiat de 0 contează primul termen, care își schimbă semnul odată cu t, deci yᵀAx = 0, oricare ar fi y. Când A este nesingulară, Ax = 0 numai pentru x = 0, deci xᵀAx > 0 pentru orice x nenul. Una singulară are un x nenul cu Ax = 0, deci nu are inversă și nu este definită.',
        en: 'For a semidefinite matrix, xᵀAx = 0 requires Ax = 0. Indeed, for every y and every number t, (x + ty)ᵀA(x + ty) = 2t yᵀAx + t² yᵀAy is at least 0; for t close to 0 the first term is the one that counts, and it changes sign with t, so yᵀAx = 0, whatever y is. When A is nonsingular, Ax = 0 only for x = 0, so xᵀAx > 0 for every nonzero x. A singular one has a nonzero x with Ax = 0, so it has no inverse and it is not definite.',
      },
      are: [{ din: 'semidefinita', natura: 'spd' }],
      // și A, nu numai inversa ei
      proba: ({ A, da: { X } }) => !nuAre('spd', A) && !nuAre('spd', X!),
    },
    {
      operatie: 'G',
      din: 'spd',
      text: {
        ro: 'Pe o matrice simetrică și pozitiv definită, eliminarea fără pivotare merge până la capăt, cu toți pivoții pozitivi.',
        en: 'On a symmetric positive definite matrix, elimination without pivoting runs to the end, with all the pivots positive.',
      },
      formula: '\\det A^{[k]} = u_{11}\\, u_{22} \\cdots u_{kk} > 0',
      motiv: {
        ro: 'Primul pivot este a_11 = e_1ᵀAe_1 > 0, unde e_1 este prima coloană a matricei unitate. După un pas, în locul liniilor și coloanelor 2 : n rămâne matricea S de ordin n − 1, tot simetrică și pozitiv definită: pentru un vector y nenul de lungime n − 1 se ia x cu componentele lui y pe locurile 2 : n și cu x_1 ales astfel încât prima ecuație a lui Ax = 0 să fie satisfăcută, iar atunci xᵀAx este chiar yᵀSy, deci este pozitiv. Pivotul următor este primul element diagonal al lui S, iar raționamentul se repetă.',
        en: 'The first pivot is a_11 = e_1ᵀAe_1 > 0, where e_1 is the first column of the identity matrix. After one step, in the place of rows and columns 2 : n there remains the matrix S of order n − 1, again symmetric and positive definite: for a nonzero vector y of length n − 1, x is taken with the components of y in the places 2 : n and with x_1 chosen such that the first equation of Ax = 0 is satisfied, and then xᵀAx is yᵀSy itself, so it is positive. The next pivot is the first diagonal entry of S, and the argument repeats.',
      },
      notiune: 'complement_schur',
      seFace: true,
      proba: ({ da: { U } }) => U!.every((l, i) => l[i] > 0),
      exemplu: { A: [[4, 2, 2], [2, 5, 3], [2, 3, 6]], rezultat: { U: [[4, 2, 2], [0, 4, 2], [0, 0, 4]] } },
      sursa: [{ doc: 'carte', loc: 'Propoziția 1.3', pentru: { ro: 'Fiecare A[k] este pozitiv definită', en: 'Every A[k] is positive definite' } }],
    },
    {
      operatie: 'G',
      din: 'spd',
      text: {
        ro: 'Pe o matrice simetrică și pozitiv definită, eliminarea fără pivotare nu dă în factorul U niciun element mai mare în modul decât cel mai mare element diagonal al lui A.',
        en: 'On a symmetric positive definite matrix, elimination without pivoting gives in the factor U no entry larger in absolute value than the largest diagonal entry of A.',
      },
      formula: '|u_{ij}| \\le M',
      semne: ({ A }) => ({ M: mareDiagonala(A) }),
      motiv: {
        ro: 'Un pas scade din elementul diagonal a_ii numărul a_i1²/a_11, deci elementele diagonale ale blocului rămas nu cresc. Blocul este și el pozitiv definit, iar la o astfel de matrice cel mai mare element în modul este pe diagonală. Liniile lui U sunt prime linii ale acestor blocuri. Așadar cel mai mare element în modul nu crește în timpul eliminării, de aceea ea este aici stabilă fără pivotare.',
        en: 'A step subtracts from the diagonal entry a_ii the number a_i1²/a_11, so the diagonal entries of the remaining block do not grow. The block is positive definite too, and for such a matrix the largest entry in absolute value is on the diagonal. The rows of U are first rows of these blocks. So the largest entry in absolute value does not grow during the elimination, which is why it is stable here without pivoting.',
      },
      notiune: 'stabilitate',
      seFace: true,
    },
    {
      operatie: 'G',
      daca: ['lider'],
      text: {
        ro: 'Dacă A este simetrică și pozitiv definită, sau simetrică și pozitiv semidefinită, cu submatricele lider principale A[1], ..., A[n−1] nesingulare, factorul U din A = LU, fără pivotare, nu este, în general, simetric.',
        en: 'If A is symmetric and positive definite, or symmetric and positive semidefinite, with nonsingular leading principal submatrices A[1], ..., A[n−1], the factor U of A = LU, without pivoting, is not, in general, symmetric.',
      },
      motiv: {
        ro: 'U are zerouri sub diagonală, deci este simetrică numai când este diagonală, adică atunci când A este diagonală. Ce se păstrează este blocul rămas la fiecare pas, simetric și pozitiv definit, sau semidefinit, ca A. O matrice pozitiv definită are întotdeauna submatricele A[k] nesingulare.',
        en: 'U has zeros below the diagonal, so it is symmetric only when it is diagonal, that is when A is diagonal. What is kept is the block that remains at every step, symmetric and positive definite, or semidefinite, like A. A positive definite matrix always has nonsingular submatrices A[k].',
      },
      nuAre: { factor: 'U', natura: 'simetrica' },
      exemplu: { A: [[2, 1], [1, 2]], rezultat: { L: [[1, 0], [0.5, 1]], U: [[2, 1], [0, 1.5]] } },
    },
    {
      operatie: 'G',
      din: 'semidefinita',
      text: {
        ro: 'Pe o matrice simetrică și pozitiv semidefinită, eliminarea fără pivotare se poate opri: un pivot poate fi 0.',
        en: 'On a symmetric positive semidefinite matrix, elimination without pivoting can stop: a pivot can be 0.',
      },
      motiv: {
        ro: 'Blocul rămas la fiecare pas este semidefinit, deci pivotul lui este cel puțin 0, dar poate fi 0. Atunci toată linia și toată coloana pivotului sunt 0, pentru că la o matrice semidefinită a_ij² ≤ a_ii a_jj. Nu mai este nimic de anulat, deci pasul s-ar putea sări, dar eliminarea calculează întâi multiplicatorii, adică împarte la 0.',
        en: 'The block that remains at every step is semidefinite, so its pivot is at least 0, but it can be 0. Then the whole row and the whole column of the pivot are 0, because for a semidefinite matrix a_ij² ≤ a_ii a_jj. Nothing is left to annihilate, so the step could be skipped, but elimination computes the multipliers first, that is, it divides by 0.',
      },
      nuMerge: true,
      exemplu: { A: [[0, 0], [0, 1]], text: { ro: 'Primul pivot este 0, iar sub el este tot 0.', en: 'The first pivot is 0, and below it there is 0 too.' } },
    },
    {
      operatie: 'GPP',
      daca: ['lider'],
      text: {
        ro: 'Dacă A este simetrică și pozitiv definită, sau simetrică și pozitiv semidefinită, cu submatricele lider principale A[1], ..., A[n−1] nesingulare, factorul U din PA = LU, cu pivotare parțială, nu este, în general, simetric.',
        en: 'If A is symmetric and positive definite, or symmetric and positive semidefinite, with nonsingular leading principal submatrices A[1], ..., A[n−1], the factor U of PA = LU, with partial pivoting, is not, in general, symmetric.',
      },
      motiv: {
        ro: 'U este superior triunghiulară, deci este simetrică numai când este diagonală. Sub a_11 poate fi un element mai mare decât el, deci pivotarea parțială poate schimba linii și aici: atunci blocul rămas nu mai este, în general, simetric, iar pivoții pot fi și negativi. Nimic din toate acestea nu este necesar, pentru că fără pivotare toți pivoții la care se împarte sunt pozitivi, iar cel mai mare element în modul nu crește.',
        en: 'U is upper triangular, so it is symmetric only when it is diagonal. Below a_11 there can be an entry larger than it, so partial pivoting can swap rows here too: then the remaining block is, in general, no longer symmetric, and the pivots can also be negative. None of this is needed, because without pivoting all the pivots by which one divides are positive and the largest entry in absolute value does not grow.',
      },
      nuAre: { factor: 'U', natura: 'simetrica' },
      exemplu: {
        A: [[1, 2], [2, 5]],
        rezultat: { P: [[0, 1], [1, 0]], L: [[1, 0], [0.5, 1]], U: [[2, 5], [0, -0.5]] },
        text: { ro: 'Fără pivotare, pivoții ar fi 1 și 1.', en: 'Without pivoting, the pivots would be 1 and 1.' },
      },
    },
    {
      operatie: 'ldlt',
      din: 'spd',
      text: {
        ro: 'Dacă A este simetrică și pozitiv definită, atunci A = LDLᵀ, cu L inferior triunghiulară, cu 1 pe diagonală, și D diagonală și pozitiv definită.',
        en: 'If A is symmetric and positive definite, then A = LDLᵀ, with L lower triangular, with 1 on the diagonal, and D diagonal and positive definite.',
      },
      formula: 'x^T A\\, x = \\sum_{k=1}^{n} d_k\\, y_k^2',
      semne: ({ n, da }) => ({ x: unX(n), y: ori(transpusa(da.L!), unX(n)) }),
      motiv: {
        ro: 'Eliminarea fără pivotare merge până la capăt, iar pivoții, toți pozitivi, sunt elementele lui D. Invers, dacă toți d_k sunt pozitivi, matricea este pozitiv definită: cu y = Lᵀx, xᵀAx este suma numerelor d_k y_k², iar y este nenul când x este nenul. Așadar, când o matrice simetrică are o factorizare LDLᵀ, semnele lui D spun dacă ea este pozitiv definită; când nu are, nu este.',
        en: 'Elimination without pivoting runs to the end, and the pivots, all positive, are the entries of D. Conversely, if all the d_k are positive, the matrix is positive definite: with y = Lᵀx, xᵀAx is the sum of the numbers d_k y_k², and y is nonzero when x is nonzero. So, when a symmetric matrix has an LDLᵀ factorization, the signs of D tell whether it is positive definite; when it has none, it is not.',
      },
      notiune: 'ldlt',
      are: [{ factor: 'L', natura: 'inferior' }, { factor: 'L', natura: 'triunghiularaUnitate' }, { factor: 'D', natura: 'diagonala' }, { factor: 'D', natura: 'spd' }],
      exemplu: { A: [[4, 2], [2, 3]], rezultat: { L: [[1, 0], [0.5, 1]], D: [[4, 0], [0, 2]] } },
      sursa: [
        { doc: 'slide', curs: 'III', titlu: 'Sisteme simetrice' },
        { doc: 'carte', loc: 'Problema 2.38' },
      ],
    },
    {
      operatie: 'ldlt',
      daca: ['lider'],
      text: {
        ro: 'Dacă A este simetrică și pozitiv definită, sau simetrică și pozitiv semidefinită, cu submatricele lider principale A[1], ..., A[n−1] nesingulare, factorul L din A = LDLᵀ nu este, în general, simetric.',
        en: 'If A is symmetric and positive definite, or symmetric and positive semidefinite, with nonsingular leading principal submatrices A[1], ..., A[n−1], the factor L of A = LDLᵀ is not, in general, symmetric.',
      },
      motiv: {
        ro: 'L are zerouri deasupra diagonalei, deci poate fi simetrică numai când este matricea unitate, adică atunci când A este diagonală. Însușirea trece la D, nu la L: când A este pozitiv definită, D este și ea pozitiv definită, iar când A este semidefinită, D este semidefinită.',
        en: 'L has zeros above the diagonal, so it can be symmetric only when it is the identity matrix, that is when A is diagonal. The property passes to D, not to L: when A is positive definite, D is positive definite too, and when A is semidefinite, D is semidefinite.',
      },
      nuAre: { factor: 'L', natura: 'simetrica' },
      exemplu: { A: [[4, 2], [2, 3]], rezultat: { L: [[1, 0], [0.5, 1]], D: [[4, 0], [0, 2]] } },
    },
    {
      operatie: 'cholesky',
      din: 'spd',
      text: {
        ro: 'O matrice simetrică și pozitiv definită are o factorizare Cholesky A = LLᵀ, cu L inferior triunghiulară și cu toate elementele l_kk pozitive.',
        en: 'A symmetric positive definite matrix has a Cholesky factorization A = LLᵀ, with L lower triangular and with all the entries l_kk positive.',
      },
      formula: 'A = L L^T, \\qquad a_{kk} = \\sum_{j=1}^{k} l_{kj}^2, \\quad l_{kk} > 0',
      motiv: {
        ro: 'Factorul este cel din A = LDLᵀ, cu D diagonală, după ce coloana k se înmulțește cu √d_k; se poate, pentru că toți d_k sunt pozitivi. Cu diagonala pozitivă, L este unic. Suma pătratelor de pe linia k a lui L este a_kk, deci niciun element de pe linia k nu trece, în modul, de √a_kk, iar o pivotare nu ar avea ce îmbunătăți.',
        en: 'The factor is the one of A = LDLᵀ, with D diagonal, after column k is multiplied by √d_k; this is possible because all the d_k are positive. With a positive diagonal, L is unique. The sum of the squares in row k of L is a_kk, so no entry of row k exceeds √a_kk in absolute value, and pivoting would have nothing to improve.',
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
      din: 'spd',
      text: {
        ro: 'Dacă A este simetrică și pozitiv definită, factorul Cholesky L din A = LLᵀ nu este, în general, simetric.',
        en: 'If A is symmetric and positive definite, the Cholesky factor L of A = LLᵀ is not, in general, symmetric.',
      },
      motiv: {
        ro: 'L are zerouri deasupra diagonalei, deci este simetrică numai când este diagonală, adică atunci când A este diagonală. Există și un radical al lui A, singura matrice simetrică și pozitiv definită al cărei pătrat este A, dar el se află din valorile și vectorii proprii, nu prin eliminare, și nu este triunghiular decât la A diagonală.',
        en: 'L has zeros above the diagonal, so it is symmetric only when it is diagonal, that is when A is diagonal. There is also a square root of A, the only symmetric positive definite matrix whose square is A, but it is found from the eigenvalues and eigenvectors, not by elimination, and it is triangular only for A diagonal.',
      },
      notiune: 'radical_matrice',
      nuAre: { factor: 'L', natura: 'simetrica' },
      exemplu: { A: [[4, 2], [2, 2]], rezultat: { L: [[2, 0], [1, 1]] } },
    },
    {
      operatie: 'cholesky',
      din: 'semidefinita',
      daca: ['singulara'],
      text: {
        ro: 'Factorizarea Cholesky se oprește pe orice matrice simetrică și pozitiv semidefinită care este singulară.',
        en: 'The Cholesky factorization stops on every symmetric positive semidefinite matrix that is singular.',
      },
      motiv: {
        ro: 'Numărul de sub radical la pasul k este det A[k] / det A[k−1], cu det A[0] = 1. Cum det A = 0, există un prim k cu det A[k] = 0, iar acolo numărul este 0; în calcul exact, algoritmul CHOL se oprește la el. O scriere LLᵀ cu zerouri pe diagonala lui L există și pentru astfel de matrice, de exemplu [1 1; 1 1] = [1 0; 1 0][1 1; 0 0], dar ea nu mai ajută la rezolvarea unui sistem.',
        en: 'The number under the square root at step k is det A[k] / det A[k−1], with det A[0] = 1. As det A = 0, there is a first k with det A[k] = 0, and there the number is 0; in exact arithmetic, algorithm CHOL stops at it. A form LLᵀ with zeros on the diagonal of L exists for such matrices too, for example [1 1; 1 1] = [1 0; 1 0][1 1; 0 0], but it no longer helps to solve a system.',
      },
      nuMerge: true,
      exemplu: { A: [[1, 1], [1, 1]], text: { ro: 'La pasul 2, sub radical este 1 − 1² = 0.', en: 'At step 2, the number under the square root is 1 − 1² = 0.' } },
    },
    {
      operatie: 'qr',
      din: 'spd',
      text: {
        ro: 'Dacă A este simetrică și pozitiv definită, factorul R din A = QR nu este, în general, simetric.',
        en: 'If A is symmetric and positive definite, the factor R of A = QR is not, in general, symmetric.',
      },
      formula: 'R^T R = A^2',
      motiv: {
        ro: 'R este superior triunghiulară, deci este simetrică numai când este diagonală. La o matrice semidefinită este la fel. Din A = QR rezultă RᵀR = AᵀA = A². Dacă R are diagonala pozitivă, Rᵀ este deci factorul Cholesky al lui A², nu al lui A.',
        en: 'R is upper triangular, so it is symmetric only when it is diagonal. For a semidefinite matrix it is the same. From A = QR it follows that RᵀR = AᵀA = A². If R has a positive diagonal, Rᵀ is therefore the Cholesky factor of A², not of A.',
      },
      nuAre: { factor: 'R', natura: 'simetrica' },
      exemplu: { A: [[3, 4], [4, 8]], rezultat: { Q: [[0.6, -0.8], [0.8, 0.6]], R: [[5, 8.8], [0, 1.6]] } },
    },
    {
      operatie: 'pasQR',
      din: 'spd',
      text: {
        ro: 'Dacă A este simetrică și pozitiv definită, matricea RQ dată de un pas QR (A = QR, apoi RQ) este simetrică și pozitiv definită.',
        en: 'If A is symmetric and positive definite, the matrix RQ given by a QR step (A = QR, then RQ) is symmetric and positive definite.',
      },
      formula: 'RQ = Q^T A Q',
      motiv: {
        ro: 'Din R = QᵀA rezultă RQ = QᵀAQ, care este simetrică. Pentru x nenul, xᵀQᵀAQx este yᵀAy cu y = Qx, iar y este nenul, deci numărul este pozitiv. La fel, pentru A semidefinită QᵀAQ este semidefinită. Valorile proprii rămân cele ale lui A.',
        en: 'From R = QᵀA it follows that RQ = QᵀAQ, which is symmetric. For x nonzero, xᵀQᵀAQx is yᵀAy with y = Qx, and y is nonzero, so the number is positive. In the same way, for A semidefinite QᵀAQ is semidefinite. The eigenvalues stay those of A.',
      },
      notiune: 'pas_qr_simetric',
      are: [{ natura: 'spd' }],
      exemplu: { A: [[3, 4], [4, 8]], rezultat: { X: [[10.04, 1.28], [1.28, 0.96]] } },
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Algoritm QR cu deplasare explicita', pentru: { ro: 'Relația RQ = QᵀAQ', en: 'The relation RQ = QᵀAQ' } },
        { doc: 'carte', loc: 'secțiunea 1.8', pentru: { ro: 'Congruența păstrează semnul', en: 'Congruence keeps the sign' } },
      ],
    },
  ],
  faraAfirmatie: {},

  fapte: [
    {
      ce: 'altul',
      titlu: { ro: 'Ce se vede pe elemente', en: 'What the entries show' },
      din: 'spd',
      text: {
        ro: 'La o matrice simetrică și pozitiv definită toate elementele diagonale sunt pozitive, iar cel mai mare element în modul este pe diagonală.',
        en: 'In a symmetric positive definite matrix all the diagonal entries are positive, and the largest entry in absolute value is on the diagonal.',
      },
      formula: 'a_{ii} > 0, \\qquad a_{ij}^2 < a_{ii}\\, a_{jj} \\quad (i \\ne j)',
      motiv: {
        ro: 'Pentru x cu un singur element nenul, x_i = 1, xᵀAx este a_ii. Pentru x_i = t, x_j = 1 și restul 0, xᵀAx = a_ii t² + 2a_ij t + a_jj este pozitiv pentru orice t, deci acest polinom în t nu are rădăcini reale: a_ij² < a_ii a_jj. Atunci |a_ij| este mai mic decât cel mai mare dintre a_ii și a_jj. Condițiile sunt necesare, nu și suficiente: [10 9 9; 9 10 −9; 9 −9 10] le îndeplinește, dar pentru x = (−1, 1, 1) dă −24.',
        en: 'For x with a single nonzero entry, x_i = 1, xᵀAx is a_ii. For x_i = t, x_j = 1 and the rest 0, xᵀAx = a_ii t² + 2a_ij t + a_jj is positive for every t, so this polynomial in t has no real roots: a_ij² < a_ii a_jj. Then |a_ij| is less than the largest of a_ii and a_jj. The conditions are necessary, not sufficient: [10 9 9; 9 10 −9; 9 −9 10] meets them, but for x = (−1, 1, 1) it gives −24.',
      },
      sursa: [{ doc: 'carte', loc: 'Propoziția 1.3', pentru: { ro: 'Diagonala pozitivă', en: 'The positive diagonal' } }],
    },
    {
      ce: 'determinant',
      din: 'spd',
      text: {
        ro: 'O matrice simetrică A este pozitiv definită exact când determinanții det A[1], ..., det A[n] sunt toți pozitivi. Determinantul lui A[k] este pătratul produsului l_11 ··· l_kk, unde L este factorul Cholesky, A = LLᵀ.',
        en: 'A symmetric matrix A is positive definite exactly when the determinants det A[1], ..., det A[n] are all positive. The determinant of A[k] is the square of the product l_11 ··· l_kk, where L is the Cholesky factor, A = LLᵀ.',
      },
      formula: '\\det A^{[k]} = (l_{11}\\, l_{22} \\cdots l_{kk})^2 > 0',
      semne: ({ A }) => ({ L: calculeaza('cholesky', A)!.L! }),
      motiv: {
        ro: 'L este inferior triunghiulară, deci colțul de ordin k al lui LLᵀ este produsul colțului lui L cu transpusa lui, de unde formula. Invers, dacă toți determinanții sunt pozitivi, pivoții eliminării, det A[k] / det A[k−1], cu det A[0] = 1, sunt pozitivi, deci A = LDLᵀ cu toți d_k pozitivi este pozitiv definită. La semidefinite nu ajunge ca determinanții aceștia să fie cel puțin 0: [0 0; 0 −1] îi are pe amândoi 0, dar pentru x = (0, 1) dă −1. Acolo se cere același lucru de la toate submatricele cu aceleași linii și coloane, nu doar de la colțuri.',
        en: 'L is lower triangular, so the corner of order k of LLᵀ is the product of the corner of L and its transpose, hence the formula. Conversely, if all the determinants are positive, the pivots of the elimination, det A[k] / det A[k−1], with det A[0] = 1, are positive, so A = LDLᵀ with all the d_k positive is positive definite. For semidefinite matrices it is not enough that these determinants are at least 0: [0 0; 0 −1] has both of them 0, but for x = (0, 1) it gives −1. There the same is asked of all the submatrices with the same rows and columns, not only of the corners.',
      },
      sursa: [
        { doc: 'slide', curs: 'II', titlu: 'Matrice in R^(m×n)', pentru: { ro: 'Condiția la semidefinite', en: 'The condition for semidefinite ones' } },
        { doc: 'carte', loc: 'Propoziția 1.3', pentru: { ro: 'A[k] este pozitiv definită', en: 'A[k] is positive definite' } },
      ],
      proba: (A) => are('simetrica', A) && A.every((_, k) => minor(A, k + 1) > 0),
    },
    {
      ce: 'valoriProprii',
      text: {
        ro: 'O matrice simetrică este pozitiv definită exact când toate valorile ei proprii sunt pozitive și este pozitiv semidefinită exact când toate sunt cel puțin 0.',
        en: 'A symmetric matrix is positive definite exactly when all its eigenvalues are positive, and it is positive semidefinite exactly when they are all at least 0.',
      },
      motiv: {
        ro: 'O matrice simetrică are o bază de vectori proprii de normă 1, perpendiculari doi câte doi. Dacă y_i sunt coordonatele lui x în această bază, xᵀAx este suma numerelor λ_i y_i²: este pozitivă pentru orice x nenul exact când toți λ_i sunt pozitivi, și cel puțin 0 exact când toți sunt cel puțin 0. La o matrice pozitiv definită cea mai mare valoare proprie este și dominantă, pentru că toate sunt pozitive.',
        en: 'A symmetric matrix has a basis of eigenvectors of norm 1, perpendicular in pairs. If y_i are the coordinates of x in this basis, xᵀAx is the sum of the numbers λ_i y_i²: it is positive for every nonzero x exactly when all the λ_i are positive, and at least 0 exactly when they are all at least 0. For a positive definite matrix the largest eigenvalue is also dominant, because they are all positive.',
      },
      notiune: 'teorema_spectrala',
      sursa: [
        { doc: 'slide', curs: 'II', titlu: 'Matrice in R^(m×n)' },
        { doc: 'carte', loc: 'Problema 1.30' },
      ],
      proba: (A) => {
        const v = valoriProprii(A)
        const aproapeZero = 1e-9 * Math.max(1, ...A.flat().map(Math.abs))
        return v[0] >= -aproapeZero && (are('spd', A) ? v[0] > 0 : v[0] <= aproapeZero)
      },
    },
    {
      ce: 'dvs',
      text: {
        ro: 'La o matrice simetrică și pozitiv definită sau semidefinită, valorile singulare sunt chiar valorile proprii, iar norma 2 este cea mai mare dintre ele.',
        en: 'For a symmetric matrix that is positive definite or semidefinite, the singular values are the eigenvalues themselves, and norm 2 is the largest of them.',
      },
      motiv: {
        ro: 'La orice matrice simetrică valorile singulare sunt modulele valorilor proprii, iar aici toate valorile proprii sunt cel puțin 0. La una pozitiv definită, numărul de condiționare în norma 2 este deci câtul dintre cea mai mare și cea mai mică valoare proprie.',
        en: 'For every symmetric matrix the singular values are the absolute values of the eigenvalues, and here all the eigenvalues are at least 0. For a positive definite one, the condition number in norm 2 is therefore the quotient of the largest and the smallest eigenvalue.',
      },
      notiune: 'simetrica_dvs',
      // valorile proprii ale lui AᵀA sunt pătratele valorilor singulare
      proba: (A) => {
        const singulare = valoriProprii(ori(transpusa(A), A)).map((x) => Math.sqrt(Math.max(0, x)))
        const [proprii, norma2] = [valoriProprii(A), singulare.at(-1)!]
        return singulare.every((singulara, i) => Math.abs(singulara - proprii[i]) <= 1e-6 * Math.max(1, norma2))
      },
    },
    {
      ce: 'memorie',
      din: 'spd',
      text: {
        ro: 'Dintr-o matrice simetrică și pozitiv definită de ordin n ajunge memorat un triunghi, cu diagonala: numărul elementelor lui este n(n + 1)/2, față de n² la o matrice oarecare. Factorul Cholesky se scrie peste el.',
        en: 'Of a symmetric positive definite matrix of order n it is enough to store one triangle, with the diagonal: the number of its entries is n(n + 1)/2, against n² for a general matrix. The Cholesky factor overwrites it.',
      },
      formula: '\\sum_{i=1}^{n} i = \\frac{n (n + 1)}{2}',
      motiv: {
        ro: 'Este memoria unei matrice simetrice. Factorul are și el un singur triunghi de elemente, iar algoritmul nu mai citește un element al lui A după ce a calculat elementul factorului de pe același loc.',
        en: 'It is the storage of a symmetric matrix. The factor too has a single triangle of entries, and the algorithm no longer reads an entry of A after it has computed the entry of the factor in the same place.',
      },
      numere: { 'n²': (n) => suma(1, n, () => n) },
    },
    {
      ce: 'sistem',
      din: 'spd',
      text: {
        ro: 'Dacă A este simetrică și pozitiv definită, un sistem Ax = b se rezolvă cu algoritmul CHOL, care dă A = LLᵀ în ≈ n³/3 flopi și n radicali, urmat de două substituții, Ly = b și Lᵀx = y, în 2n² flopi. Eliminarea ar cere ≈ 2n³/3 flopi.',
        en: 'If A is symmetric and positive definite, a system Ax = b is solved with algorithm CHOL, which gives A = LLᵀ in ≈ n³/3 flops and n square roots, followed by two substitutions, Ly = b and Lᵀx = y, in 2n² flops. Elimination would take ≈ 2n³/3 flops.',
      },
      motiv: {
        ro: 'Se calculează doar un triunghi, deci numărul operațiilor se înjumătățește, iar pivotare nu trebuie. Fiecare substituție face o împărțire pentru fiecare necunoscută și câte o înmulțire și o scădere pentru fiecare element al triunghiului din afara diagonalei. Dacă A este simetrică, dar nu este pozitiv definită, algoritmul se oprește în calcul exact și spune asta, deci ipoteza nu trebuie verificată înainte.',
        en: 'Only one triangle is computed, so the number of operations is halved, and no pivoting is needed. Each substitution does one division for every unknown and one multiplication and one subtraction for every entry of the triangle off the diagonal. If A is symmetric but not positive definite, the algorithm stops in exact arithmetic and says so, so the hypothesis need not be checked beforehand.',
      },
      numere: {
        'n³/3': (n) => suma(1, n, (k) => suma(1, k - 1, () => 1 + 1) + suma(k + 1, n, () => suma(1, k - 1, () => 1 + 1) + 1)),
        n: (n) => suma(1, n, () => 1),
        '2n²': (n) => 2 * suma(1, n, (i) => suma(1, i - 1, () => 1 + 1) + 1),
        '2n³/3': (n) => suma(1, n - 1, (k) => n - k + suma(k + 1, n, () => suma(k + 1, n, () => 1 + 1))),
      },
      sursa: [
        { doc: 'slide', curs: 'III', titlu: 'Sisteme simetrice pozitiv definite' },
        { doc: 'carte', loc: 'secțiunea 2.11' },
      ],
    },
    {
      ce: 'sistem',
      din: 'spd',
      text: {
        ro: 'Pentru un sistem Ax = b cu A simetrică și pozitiv definită, metoda Gauss-Seidel converge din orice pornire, pe când metoda Jacobi poate să diveargă.',
        en: 'For a system Ax = b with A symmetric and positive definite, the Gauss-Seidel method converges from any start, while the Jacobi method can diverge.',
      },
      motiv: {
        ro: 'Fie e eroarea, diferența dintre aproximare și soluție. O trecere Gauss-Seidel micșorează strict numărul eᵀAe cât timp e este nenul, și chiar îl înmulțește cu cel mult un același factor sub 1, deci eroarea tinde la 0. La Jacobi nu este așa: pentru A = [5 4 4; 4 5 4; 4 4 5], cu valorile proprii 1, 1 și 13, o eroare pe direcția (1, 1, 1) devine la fiecare pas de 8/5 ori mai mare.',
        en: 'Let e be the error, the difference between the approximation and the solution. A Gauss-Seidel sweep strictly decreases the number eᵀAe as long as e is nonzero, and even multiplies it by at most one and the same factor below 1, so the error tends to 0. It is not so for Jacobi: for A = [5 4 4; 4 5 4; 4 4 5], with the eigenvalues 1, 1 and 13, an error along the direction (1, 1, 1) becomes 8/5 times larger at every step.',
      },
      notiune: 'gauss_seidel',
      sursa: [{ doc: 'slide', curs: 'III', titlu: 'Metoda Gauss-Seidel' }],
      proba: (A) =>
        A.every((_, k) => {
          const e = A.map((__, i) => (i === k ? 1 : 0))
          return energia(A, e) > 0 && energia(A, trecere(A, e)) < energia(A, e)
        }),
    },
    {
      ce: 'cmmp',
      text: {
        ro: 'Oricare ar fi matricea M, produsul MᵀM este o matrice simetrică și pozitiv semidefinită; ea este pozitiv definită exact când M are coloanele liniar independente.',
        en: 'Whatever the matrix M, the product MᵀM is a symmetric positive semidefinite matrix; it is positive definite exactly when M has linearly independent columns.',
      },
      formula: 'x^T (M^T M)\\, x = \\|M x\\|^2',
      semne: ({ n }) => ({ x: unX(n), M: Array.from({ length: n + 1 }, (_, i) => Array.from({ length: n }, (_, j) => ((i * 5 + j * 3) % 7) - 3)) }),
      motiv: {
        ro: 'Pătratul unei norme este cel puțin 0, și este 0 numai când Mx = 0. Dacă acest lucru se întâmplă doar pentru x = 0, coloanele lui M sunt liniar independente. De aceea sistemul normal MᵀMx = Mᵀb al celor mai mici pătrate are atunci o singură soluție. Invers, orice matrice pozitiv definită este de forma MᵀM: din A = LLᵀ se ia M = Lᵀ.',
        en: 'The square of a norm is at least 0, and it is 0 only when Mx = 0. If this happens only for x = 0, the columns of M are linearly independent. This is why the normal equations MᵀMx = Mᵀb of least squares then have a single solution. Conversely, every positive definite matrix has the form MᵀM: from A = LLᵀ one takes M = Lᵀ.',
      },
      notiune: 'gramian',
    },
    {
      ce: 'altul',
      titlu: { ro: 'Sistemul ca problemă de minim', en: 'The system as a minimum problem' },
      din: 'spd',
      text: {
        ro: 'Dacă A este simetrică și pozitiv definită, soluția x a sistemului Ax = b este singurul vector y pentru care numărul yᵀAy/2 − bᵀy este cel mai mic.',
        en: 'If A is symmetric and positive definite, the solution x of the system Ax = b is the only vector y for which the number yᵀAy/2 − bᵀy is the smallest.',
      },
      formula: '\\frac{1}{2} y^T A\\, y - b^T y = \\frac{1}{2} x^T A\\, x - b^T x + \\frac{1}{2} (y - x)^T A (y - x)',
      semne: ({ n, A }) => ({ x: unX(n), y: unY(n), b: ori(A, unX(n)) }),
      motiv: {
        ro: 'Egalitatea se verifică înlocuind b cu Ax și desfăcând produsele, cu yᵀAx = xᵀAy, din simetrie. Ultimul termen este pozitiv pentru orice y diferit de x și este 0 pentru y = x. De aceea multe probleme de minim duc la sisteme cu matrice pozitiv definite.',
        en: 'The equality is checked by replacing b with Ax and expanding the products, with yᵀAx = xᵀAy, from the symmetry. The last term is positive for every y different from x and it is 0 for y = x. This is why many minimum problems lead to systems with positive definite matrices.',
      },
    },
  ],
}

export default tip

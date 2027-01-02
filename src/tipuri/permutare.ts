import { ori } from '../biblioteca/generatoare'
import { are } from '../natura'
import type { Calculat, Conditie, Matrice, Semn, TipMatrice } from './_forma'

const suma = (deLa: number, panaLa: number, f: (k: number) => number): number => {
  let s = 0
  for (let k = deLa; k <= panaLa; k++) s += f(k)
  return s
}
const unitatea = (n: number): Matrice => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)))
const esteUnitate = (A: Matrice): boolean => A.every((l, i) => l.every((x, j) => x === (i === j ? 1 : 0)))
const coloana = (n: number, f: (i: number) => number): Matrice => Array.from({ length: n }, (_, i) => [f(i)])
const unVector = (n: number): Matrice => coloana(n, (i) => ((i * 3) % 7) - 2)
const oMatrice = (n: number): Matrice => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => ((i * 5 + j * 3) % 8) - 3))

// p_i, coloana în care linia i are elementul 1, cu numerotarea de la 1
const p = ({ A }: Calculat): Record<string, Semn> => ({ p: (i) => A[i - 1].indexOf(1) + 1 })
// Câte interschimbări de două linii aduc matricea la I, luând liniile pe rând; null: nu ajunge la I.
function interschimbari(A: Matrice): number | null {
  const M = [...A]
  let cate = 0
  for (let k = 0; k < M.length; k++) {
    const i = M.findIndex((l, r) => r >= k && l[k] === 1)
    if (i < 0) return null
    if (i > k) cate++
    ;[M[k], M[i]] = [M[i], M[k]]
  }
  return esteUnitate(M) ? cate : null
}
// cel mai mic r ≥ 1 cu Aʳ = I
function ordinul(A: Matrice): number {
  let r = 1
  for (let P = A; !esteUnitate(P); P = ori(P, A)) r++
  return r
}

const DIFERITA_DE_I: Conditie = { spus: { ro: 'diferită de I', en: 'other than I' }, tine: (A) => !esteUnitate(A) }
// Permutarea ciclică de ordin 3: nu este simetrică, deci transpusa este altă matrice.
const CICLU = [[0, 1, 0], [0, 0, 1], [1, 0, 0]]
const CICLU_INVERS = [[0, 0, 1], [1, 0, 0], [0, 1, 0]]

const tip: TipMatrice = {
  id: 'permutare',
  ordine: 130,
  titlu: { ro: 'Matrice de permutare', en: 'Permutation matrix' },
  definitie: {
    ro: 'Are un singur 1 pe fiecare linie și pe fiecare coloană, iar în rest 0.',
    en: 'It has a single 1 in every row and in every column, and 0 elsewhere.',
  },
  naturi: ['permutare'],
  litere: { A: 'A', B: 'B' },
  notatie: {
    ro: 'A și B sunt matrice de permutare de ordin n: au liniile matricei unitate I, așezate într-o ordine oarecare. p_i este coloana în care linia i a lui A are elementul 1, deci numerele p_1, ..., p_n sunt 1, ..., n, puse și ele într-o ordine oarecare. M este o matrice pătrată oarecare.',
    en: 'A and B are permutation matrices of order n: they have the rows of the identity matrix I, placed in any order. p_i is the column in which row i of A has the entry 1, so the numbers p_1, ..., p_n are 1, ..., n, placed in any order too. M is an arbitrary square matrix.',
  },
  rost: {
    ro: 'La eliminarea cu pivotare parțială, algoritmul GPP aduce la fiecare pas pivotul în locul lui, interschimbând două linii dacă este nevoie. Toate interschimbările făcute, una după alta, înseamnă înmulțirea la stânga cu o singură matrice de permutare: P din PM = LU, unde M este matricea factorizată. Fără P, produsul LU ar da liniile lui M în altă ordine, iar la un sistem Mx = b aceleași interschimbări trebuie făcute și în b. Înmulțirea la dreapta schimbă ordinea coloanelor, deci a necunoscutelor: așa lucrează pivotarea completă, care caută pivotul și în celelalte coloane. O matrice de permutare nu se formează în calcule: se ține minte doar ordinea, prin cele n numere p_i sau prin interschimbările făcute, iar înmulțirea cu ea doar mută linii sau coloane, fără nicio operație aritmetică, deci fără nicio rotunjire.',
    en: 'In elimination with partial pivoting, algorithm GPP brings the pivot to its place at every step, by swapping two rows if needed. All the swaps made, one after the other, amount to multiplying on the left by a single permutation matrix: P in PM = LU, where M is the factorized matrix. Without P, the product LU would give the rows of M in another order, and for a system Mx = b the same swaps have to be made in b too. Multiplying on the right changes the order of the columns, hence of the unknowns: this is how complete pivoting works, which looks for the pivot in the other columns too. A permutation matrix is not formed in computations: only the order is kept, through the n numbers p_i or through the swaps made, and multiplying by it only moves rows or columns, without any arithmetic operation, hence without any rounding.',
  },
  sursa: [{ doc: 'slide', curs: 'III', titlu: 'Factorizari LU rezultate din eliminarea gaussiana' }],
  notiuni: ['pivot', 'pivotare_completa', 'factorizare', 'determinant', 'proprii_ortogonala', 'reflector', 'rezolvitori'],

  afirmatii: [
    {
      operatie: 'transpusa',
      text: {
        ro: 'Transpusa unei matrice de permutare este o matrice de permutare și este chiar inversa ei.',
        en: 'The transpose of a permutation matrix is a permutation matrix too, and it is the inverse of the given matrix.',
      },
      formula: 'A^T = A^{-1}',
      motiv: {
        ro: 'Definiția cere același lucru liniilor și coloanelor, iar transpunerea doar le schimbă între ele. Elementul (i, j) al lui AᵀA este produsul scalar al coloanelor i și j: este 1 pentru i = j, iar pentru coloane diferite este 0, pentru că elementele lor egale cu 1 stau pe linii diferite. Așadar AᵀA = I.',
        en: 'The definition asks the same of the rows and of the columns, and transposing only trades them. Entry (i, j) of AᵀA is the dot product of columns i and j: it is 1 for i = j, and for different columns it is 0, because their entries equal to 1 are in different rows. So AᵀA = I.',
      },
      are: [{ natura: 'permutare' }],
      exemplu: { A: CICLU, rezultat: { X: CICLU_INVERS } },
    },
    {
      operatie: 'suma',
      text: {
        ro: 'Suma a două matrice de permutare nu este, în general, o matrice de permutare: pe fiecare linie, elementele ei adunate dau 2.',
        en: 'The sum of two permutation matrices is not, in general, a permutation matrix: in every row, its entries add up to 2.',
      },
      motiv: {
        ro: 'Fiecare dintre cele două are pe o linie un singur 1, deci suma are acolo 1 + 1 = 2, împărțit pe una sau pe două poziții. La o matrice de permutare elementele unei linii dau 1. Așadar nu există nicio pereche de matrice de permutare cu suma tot de permutare.',
        en: 'Each of the two has a single 1 in a row, so the sum has there 1 + 1 = 2, spread over one or over two positions. In a permutation matrix the entries of a row add up to 1. So there is no pair of permutation matrices whose sum is again a permutation matrix.',
      },
      nuAre: { natura: 'permutare' },
      proba: ({ da: { X } }) => X!.every((l) => l.reduce((s, x) => s + x, 0) === 2),
      exemplu: { A: [[1, 0], [0, 1]], B: [[0, 1], [1, 0]], rezultat: { X: [[1, 1], [1, 1]] } },
    },
    {
      operatie: 'produs',
      text: {
        ro: 'Produsul a două matrice de permutare este o matrice de permutare: AB are liniile lui B, așezate în ordinea dată de A.',
        en: 'The product of two permutation matrices is a permutation matrix: AB has the rows of B, placed in the order given by A.',
      },
      formula: '(AB)_{ij} = b_{p_i,j}',
      semne: p,
      motiv: {
        ro: 'Linia i a lui A are un singur element nenul, 1, în coloana p_i, deci linia i a lui AB este linia p_i a lui B. Numerele p_i sunt diferite, deci fiecare linie a lui B apare o singură dată, iar pe fiecare coloană rămâne un singur 1.',
        en: 'Row i of A has a single nonzero entry, 1, in column p_i, so row i of AB is row p_i of B. The numbers p_i are different, so every row of B appears only once, and in every column a single 1 remains.',
      },
      are: [{ natura: 'permutare' }],
      exemplu: {
        A: [[0, 1, 0], [1, 0, 0], [0, 0, 1]],
        B: [[1, 0, 0], [0, 0, 1], [0, 1, 0]],
        rezultat: { X: [[0, 0, 1], [1, 0, 0], [0, 1, 0]] },
        text: { ro: 'A interschimbă liniile 1 și 2, iar B liniile 2 și 3. În ordinea BA iese altă matrice, transpusa acesteia: ordinea contează.', en: 'A swaps rows 1 and 2, and B rows 2 and 3. In the order BA another matrix comes out, the transpose of this one: the order matters.' },
      },
      sursa: [{ doc: 'carte', loc: 'secțiunea 2.1' }],
    },
    {
      operatie: 'produs',
      cu: { natura: 'patrata', litera: 'M', doar: 'AB' },
      text: {
        ro: 'Produsul AM dintre o matrice de permutare A și o matrice pătrată M are liniile lui M, în altă ordine: linia i a lui AM este linia p_i a lui M.',
        en: 'The product AM of a permutation matrix A and a square matrix M has the rows of M, in another order: row i of AM is row p_i of M.',
      },
      formula: '(AM)_{ij} = m_{p_i,j}',
      semne: p,
      motiv: {
        ro: 'În suma elementelor a_ik m_kj rămâne un singur termen, cel cu k = p_i. Înmulțirea nu cere deci nicio operație aritmetică, doar mutarea liniilor.',
        en: 'In the sum of the terms a_ik m_kj a single one remains, that with k = p_i. So the multiplication needs no arithmetic operation, only the moving of rows.',
      },
      seFace: true,
      sursa: [
        { doc: 'slide', curs: 'III', titlu: 'Matrice de permutare - Proprietati', pentru: { ro: 'Interschimbarea a două linii', en: 'The swap of two rows' } },
        { doc: 'carte', loc: 'Propoziția 2.2', pentru: { ro: 'Interschimbarea a două linii', en: 'The swap of two rows' } },
      ],
    },
    {
      operatie: 'produs',
      cu: { natura: 'patrata', litera: 'M', doar: 'BA' },
      text: {
        ro: 'Produsul MA dintre o matrice pătrată M și o matrice de permutare A are coloanele lui M, în altă ordine: coloana p_k a lui MA este coloana k a lui M.',
        en: 'The product MA of a square matrix M and a permutation matrix A has the columns of M, in another order: column p_k of MA is column k of M.',
      },
      formula: '(MA)_{i,p_k} = m_{ik}',
      semne: p,
      motiv: {
        ro: 'Coloana p_k a lui A are un singur element nenul, 1, pe linia k, deci înmulțită cu M alege coloana k a lui M. Pentru aceeași ordine ca la linii se înmulțește cu Aᵀ: coloana i a lui MAᵀ este coloana p_i a lui M.',
        en: 'Column p_k of A has a single nonzero entry, 1, in row k, so multiplied by M it picks column k of M. For the same order as for the rows one multiplies by Aᵀ: column i of MAᵀ is column p_i of M.',
      },
      seFace: true,
      sursa: [
        { doc: 'slide', curs: 'III', titlu: 'Matrice de permutare - Proprietati', pentru: { ro: 'Interschimbarea a două coloane', en: 'The swap of two columns' } },
        { doc: 'carte', loc: 'Propoziția 2.2', pentru: { ro: 'Interschimbarea a două coloane', en: 'The swap of two columns' } },
      ],
    },
    {
      operatie: 'inversa',
      text: {
        ro: 'Inversa unei matrice de permutare este transpusa ei, deci tot o matrice de permutare: linia p_i a inversei are elementul 1 în coloana i.',
        en: 'The inverse of a permutation matrix is its transpose, hence a permutation matrix too: row p_i of the inverse has the entry 1 in column i.',
      },
      formula: 'A^{-1} = A^T, \\qquad (A^{-1})_{p_i,i} = 1',
      semne: p,
      motiv: {
        ro: 'AᵀA = I, pentru că două coloane diferite ale lui A au elementele egale cu 1 pe linii diferite. Inversa pune la loc ce a mutat A: dacă linia p_i a ajuns pe locul i, acum se întoarce de pe locul i pe locul p_i. O interschimbare de două linii este propria ei inversă.',
        en: 'AᵀA = I, because two different columns of A have their entries equal to 1 in different rows. The inverse puts back what A has moved: if row p_i has come to place i, it now returns from place i to place p_i. A swap of two rows is its own inverse.',
      },
      are: [{ natura: 'permutare' }],
      exemplu: { A: CICLU, rezultat: { X: CICLU_INVERS } },
      sursa: [{ doc: 'slide', curs: 'III', titlu: 'Matrice de permutare - Proprietati', pentru: { ro: 'Interschimbarea a două linii', en: 'The swap of two rows' } }],
    },
    {
      operatie: 'G',
      daca: ['lider'],
      valori: (n) => [unitatea(n)],
      text: {
        ro: 'Dacă A este o matrice de permutare cu submatricele lider principale A[1], ..., A[n−1] nesingulare, atunci A = I, iar eliminarea fără pivotare nu are nimic de făcut: L și U sunt matricea unitate.',
        en: 'If A is a permutation matrix with nonsingular leading principal submatrices A[1], ..., A[n−1], then A = I, and elimination without pivoting has nothing to do: L and U are the identity matrix.',
      },
      formula: 'A = I, \\quad L = I, \\quad U = I',
      motiv: {
        ro: 'A[k] este submatricea primelor k linii și k coloane. A[1] este un singur număr, a_11, nenul, deci egal cu 1, iar restul primei linii și al primei coloane este 0. A[2] are atunci pe diagonală 1 și a_22 și în rest 0, deci și a_22 este 1. Tot așa până la A[n−1]. Primele n − 1 linii au astfel elementul 1 pe diagonală, iar ultimei îi rămâne ultima coloană.',
        en: 'A[k] is the submatrix of the first k rows and k columns. A[1] is a single number, a_11, nonzero, hence equal to 1, and the rest of the first row and of the first column is 0. A[2] then has 1 and a_22 on the diagonal and 0 elsewhere, so a_22 is 1 too. The same goes on up to A[n−1]. The first n − 1 rows thus have the entry 1 on the diagonal, and the last column is left for the last one.',
      },
      are: [{ factor: 'L', natura: 'permutare' }, { factor: 'U', natura: 'permutare' }],
    },
    {
      operatie: 'G',
      daca: [DIFERITA_DE_I],
      text: {
        ro: 'Eliminarea fără pivotare se oprește pe orice matrice de permutare diferită de I.',
        en: 'Elimination without pivoting stops on every permutation matrix other than I.',
      },
      motiv: {
        ro: 'Fie k prima linie a lui A care nu este linia k a lui I. Primele k − 1 linii și coloane sunt ca la I, deci primii k − 1 pași nu schimbă nimic, iar pivotul de la pasul k este chiar a_kk = 0. Linia k nu este ultima: dacă primele n − 1 linii sunt la locul lor, atunci și ultima este.',
        en: 'Let k be the first row of A that is not row k of I. The first k − 1 rows and columns are as in I, so the first k − 1 steps change nothing, and the pivot of step k is a_kk = 0 itself. Row k is not the last one: if the first n − 1 rows are in their place, then so is the last.',
      },
      nuMerge: true,
      exemplu: { A: [[0, 1], [1, 0]] },
    },
    {
      operatie: 'GPP',
      text: {
        ro: 'Pe o matrice de permutare, eliminarea cu pivotare parțială doar interschimbă linii: în PA = LU, P este transpusa ei, iar L și U sunt matricea unitate.',
        en: 'On a permutation matrix, elimination with partial pivoting only swaps rows: in PA = LU, P is its transpose, and L and U are the identity matrix.',
      },
      formula: 'P = A^T, \\quad L = I, \\quad U = I',
      motiv: {
        ro: 'După k − 1 pași, primele k − 1 linii sunt cele ale lui I, deci elementul 1 din coloana k este pe linia k sau mai jos. El este pivotul, iar sub el sunt doar zerouri: toți multiplicatorii sunt 0, deci L = I și nicio linie nu se schimbă prin scădere. La sfârșit toate liniile sunt la locul lor, U = I, iar din PA = I rezultă P = A⁻¹ = Aᵀ.',
        en: 'After k − 1 steps, the first k − 1 rows are those of I, so the entry 1 of column k is in row k or below. It is the pivot, and below it there are only zeros: all the multipliers are 0, so L = I and no row is changed by subtraction. At the end all the rows are in their place, U = I, and from PA = I it follows that P = A⁻¹ = Aᵀ.',
      },
      notiune: 'pivot',
      are: [{ factor: 'L', natura: 'permutare' }, { factor: 'U', natura: 'permutare' }],
      exemplu: { A: CICLU, rezultat: { P: CICLU_INVERS, L: unitatea(3), U: unitatea(3) } },
    },
  ],
  faraAfirmatie: {
    ldlt: {
      ro: 'Factorizarea LDLᵀ cere o matrice simetrică, cu submatricele lider principale nesingulare, iar singura matrice de permutare care are și a doua însușire este I, cu L = D = I.',
      en: 'The LDLᵀ factorization needs a symmetric matrix, with nonsingular leading principal submatrices, and the only permutation matrix that has the second property too is I, with L = D = I.',
    },
    cholesky: {
      ro: 'Factorizarea Cholesky cere o matrice simetrică și pozitiv definită, care are toate elementele diagonale pozitive. Singura matrice de permutare de felul acesta este I, cu L = I.',
      en: 'The Cholesky factorization needs a symmetric positive definite matrix, which has all its diagonal entries positive. The only permutation matrix of this kind is I, with L = I.',
    },
    qr: {
      ro: 'O matrice de permutare este ortogonală, deci în A = QR factorul R are doar 1 sau −1 pe diagonală și 0 în rest, iar Q este A cu semnele unor coloane schimbate. Cu diagonala lui R pozitivă, Q = A și R = I.',
      en: 'A permutation matrix is orthogonal, so in A = QR the factor R has only 1 or −1 on the diagonal and 0 elsewhere, and Q is A with the signs of some columns changed. With the diagonal of R positive, Q = A and R = I.',
    },
    pasQR: {
      ro: 'Pasul scrie A = QR și dă RQ, adică A cu semnele unor linii și ale unor coloane schimbate. Cu diagonala lui R pozitivă, RQ = A, deci un șir de pași QR fără deplasare stă pe loc.',
      en: 'The step writes A = QR and gives RQ, that is A with the signs of some rows and of some columns changed. With the diagonal of R positive, RQ = A, so a sequence of QR steps without a shift stays in place.',
    },
  },

  fapte: [
    {
      ce: 'memorie',
      text: {
        ro: 'O matrice de permutare are doar n elemente nenule, toate egale cu 1, deci se memorează prin n numere întregi, p_1, ..., p_n, în loc de n² elemente.',
        en: 'A permutation matrix has only n nonzero entries, all equal to 1, so it is stored through n numbers, the integers p_1, ..., p_n, instead of n² entries.',
      },
      motiv: {
        ro: 'Pe fiecare linie ajunge coloana elementului 1. Algoritmul GPP ține minte altceva, deși vectorul lui se numește tot p: acolo p_k este linia cu care se interschimbă linia k la pasul k. Din aceste n − 1 numere se refac toate interschimbările, în ordinea lor.',
        en: 'In every row the column of the entry 1 is enough. Algorithm GPP keeps something else, although its vector is called p too: there p_k is the row with which row k is swapped at step k. From these n − 1 numbers all the swaps are redone, in their order.',
      },
      numere: {
        n: (n) => suma(1, n, () => 1),
        'n²': (n) => suma(1, n, () => suma(1, n, () => 1)),
        'n − 1': (n) => suma(1, n - 1, () => 1),
      },
      proba: (A) => A.flat().filter((x) => x !== 0).length === A.length,
    },
    {
      ce: 'produsVector',
      text: {
        ro: 'Produsul y = Ax dintre o matrice de permutare A și un vector x este vectorul x cu componentele în altă ordine: y_i este x_(p_i). Nu costă niciun flop, față de 2n² − n la o matrice plină.',
        en: 'The product y = Ax of a permutation matrix A and a vector x is the vector x with its components in another order: y_i is x_(p_i). It takes no flop at all, against 2n² − n for a full matrix.',
      },
      formula: 'y_i = x_{p_i}',
      semne: (c) => ({ ...p(c), x: unVector(c.n), y: ori(c.A, unVector(c.n)) }),
      motiv: {
        ro: 'Linia i a lui A are un singur 1, în coloana p_i, deci din produsul ei scalar cu x rămâne x_(p_i).',
        en: 'Row i of A has a single 1, in column p_i, so from its dot product with x what remains is x_(p_i).',
      },
      numere: { '2n² − n': (n) => suma(1, n, () => suma(1, n, () => 1) + suma(2, n, () => 1)) },
    },
    {
      ce: 'determinant',
      text: {
        ro: 'Determinantul unei matrice de permutare este 1 sau −1: (−1)ˢ, unde s este numărul de interschimbări de două linii care aduc matricea la I.',
        en: 'The determinant of a permutation matrix is 1 or −1: (−1)ˢ, where s is the number of swaps of two rows that bring the matrix to I.',
      },
      formula: '\\det A = (-1)^s',
      semne: ({ A }) => ({ s: interschimbari(A)! }),
      motiv: {
        ro: 'O interschimbare de două linii schimbă semnul determinantului, iar det I = 1. La I se poate ajunge pe mai multe căi, cu numere diferite de interschimbări, dar toate sunt pare sau toate sunt impare: altfel determinantul ar avea două valori. Același semn apare la calculul determinantului prin eliminare cu pivotare.',
        en: 'A swap of two rows changes the sign of the determinant, and det I = 1. I can be reached in several ways, with different numbers of swaps, but they are all even or all odd: otherwise the determinant would have two values. The same sign appears when the determinant is computed by elimination with pivoting.',
      },
      sursa: [
        { doc: 'slide', curs: 'III', titlu: 'Calculul determinantului' },
        { doc: 'carte', loc: 'Propoziția 2.2', pentru: { ro: 'O singură interschimbare', en: 'A single swap' } },
      ],
    },
    {
      ce: 'valoriProprii',
      text: {
        ro: 'Orice matrice de permutare are o putere egală cu I: există un număr r ≥ 1 pentru care produsul a r factori egali cu A este I. Valorile ei proprii λ, reale sau complexe, au deci λʳ = 1, așa că modulul lor este 1. Una este mereu 1, cu vectorul propriu z = (1, ..., 1).',
        en: 'Every permutation matrix has a power equal to I: there is a number r ≥ 1 for which the product of r factors equal to A is I. Its eigenvalues λ, real or complex, therefore have λʳ = 1, so their absolute value is 1. One is always 1, with the eigenvector z = (1, ..., 1).',
      },
      formula: 'A^r = I, \\qquad A z = z',
      semne: ({ n, A }) => ({ r: ordinul(A), z: coloana(n, () => 1) }),
      motiv: {
        ro: 'Puterile lui A sunt tot matrice de permutare, iar de ordin n acestea sunt în număr finit. Două puteri sunt deci egale, una cu s factori și una cu t factori, s < t, iar înmulțirea cu inversa primeia arată că produsul a t − s factori este I. Dacă Ax = λx, înmulțirea de r ori cu A dă x = λʳx, deci λʳ = 1. Pe fiecare linie a lui A elementele adunate dau 1, deci Az = z.',
        en: 'The powers of A are permutation matrices too, and of order n there are finitely many of them. So two powers are equal, one with s factors and one with t factors, s < t, and multiplying by the inverse of the first shows that the product of t − s factors is I. If Ax = λx, multiplying r times by A gives x = λʳx, so λʳ = 1. In every row of A the entries add up to 1, so Az = z.',
      },
      notiune: 'proprii_ortogonala',
    },
    {
      ce: 'sistem',
      text: {
        ro: 'Un sistem Ax = b cu A matrice de permutare se rezolvă fără nicio operație aritmetică: x = Aᵀb, adică fiecare b_i trece pe locul p_i.',
        en: 'A system Ax = b with A a permutation matrix is solved without any arithmetic operation: x = Aᵀb, that is every b_i goes to place p_i.',
      },
      formula: 'x_{p_i} = b_i, \\qquad A x = b',
      semne: (c) => {
        const b = unVector(c.n)
        return { ...p(c), b, x: b.map((_, j) => b[c.A.findIndex((l) => l[j] === 1)]) }
      },
      motiv: {
        ro: 'Ecuația i a sistemului are o singură necunoscută, x_(p_i), cu coeficientul 1. Tot așa se folosește matricea P dată de algoritmul GPP: în loc să se înmulțească cu ea, componentele membrului drept se mută.',
        en: 'Equation i of the system has a single unknown, x_(p_i), with the coefficient 1. The matrix P given by algorithm GPP is used in the same way: instead of multiplying by it, the components of the right-hand side are moved.',
      },
    },
    {
      ce: 'altul',
      titlu: { ro: 'Produs de interschimbări', en: 'A product of swaps' },
      text: {
        ro: 'Orice matrice de permutare de ordin n este un produs de cel mult n − 1 matrice care interschimbă două linii.',
        en: 'Every permutation matrix of order n is a product of at most n − 1 matrices that swap two rows.',
      },
      motiv: {
        ro: 'La pasul k, linia care are elementul 1 în coloana k se aduce pe locul k printr-o interschimbare, dacă nu este deja acolo. După n − 1 pași primele n − 1 linii sunt la locul lor, deci și ultima. Fiecare interschimbare este propria ei inversă, deci matricea de la început este produsul lor, cu cea făcută întâi pe primul loc.',
        en: 'At step k, the row that has the entry 1 in column k is brought to place k by a swap, if it is not already there. After n − 1 steps the first n − 1 rows are in their place, hence so is the last. Every swap is its own inverse, so the matrix from the beginning is their product, with the one made first in the first place.',
      },
      sursa: [{ doc: 'carte', loc: 'secțiunea 2.1' }],
      proba: (A) => (interschimbari(A) ?? A.length) <= A.length - 1,
    },
    {
      ce: 'altul',
      titlu: { ro: 'Aceeași ordine la linii și la coloane', en: 'The same order for rows and columns' },
      text: {
        ro: 'Dacă A este o matrice de permutare, în AMAᵀ liniile și coloanele lui M sunt puse în aceeași ordine: elementul (i, j) este cel din linia p_i și coloana p_j a lui M.',
        en: 'If A is a permutation matrix, in AMAᵀ the rows and the columns of M are placed in the same order: entry (i, j) is the one in row p_i and column p_j of M.',
      },
      formula: '(A M A^T)_{ij} = m_{p_i,p_j}',
      semne: (c) => ({ ...p(c), M: oMatrice(c.n) }),
      motiv: {
        ro: 'A la stânga așază liniile, iar Aᵀ la dreapta coloanele. Este ce se întâmplă cu matricea unui sistem când ecuațiile și necunoscutele se numerotează altfel, la fel unele și altele: elementele diagonale rămân pe diagonală, o matrice simetrică rămâne simetrică, iar valorile proprii sunt aceleași, pentru că Aᵀ = A⁻¹.',
        en: 'A on the left places the rows, and Aᵀ on the right the columns. This is what happens to the matrix of a system when the equations and the unknowns are numbered differently, both in the same way: the diagonal entries stay on the diagonal, a symmetric matrix stays symmetric, and the eigenvalues are the same, because Aᵀ = A⁻¹.',
      },
    },
    {
      ce: 'altul',
      titlu: { ro: 'Față de matricele ortogonale', en: 'Compared with orthogonal matrices' },
      text: {
        ro: 'O matrice de permutare este ortogonală și nu are elemente negative. Invers, orice matrice ortogonală fără elemente negative este o matrice de permutare.',
        en: 'A permutation matrix is orthogonal and has no negative entries. Conversely, every orthogonal matrix without negative entries is a permutation matrix.',
      },
      motiv: {
        ro: 'La o matrice ortogonală, produsul scalar a două coloane diferite este 0. Dacă elementele nu sunt negative, fiecare termen al lui este 0, deci pe o linie nu pot fi nenule două elemente. Fiecare dintre cele n coloane are norma 1, deci are cel puțin un element nenul, iar cele n linii au cel mult câte unul: fiecare linie și fiecare coloană are exact unul, iar acesta este 1.',
        en: 'In an orthogonal matrix, the dot product of two different columns is 0. If the entries are not negative, every term of it is 0, so in a row two entries cannot be nonzero. Each of the n columns has norm 1, so it has at least one nonzero entry, and the n rows have at most one each: every row and every column has exactly one, and it is 1.',
      },
      proba: (A) => are('ortogonala', A) && A.flat().every((x) => x >= 0),
    },
    {
      ce: 'altul',
      titlu: { ro: 'Simetrică', en: 'Symmetric' },
      daca: ['simetrica'],
      text: {
        ro: 'O matrice de permutare simetrică este propria ei inversă: A² = I. Așa este orice interschimbare de două linii, care este și un reflector, deci I plus o matrice de rang 1.',
        en: 'A symmetric permutation matrix is its own inverse: A² = I. Such is every swap of two rows, which is also a reflector, hence I plus a matrix of rank 1.',
      },
      formula: 'A^2 = I',
      motiv: {
        ro: 'A⁻¹ = Aᵀ = A. Dacă linia i a ajuns pe locul j, atunci linia j a ajuns pe locul i: liniile se schimbă între ele în perechi, iar celelalte rămân pe loc. Matricea care interschimbă liniile i și j este I − uuᵀ, unde u are 1 pe locul i, −1 pe locul j și 0 în rest: un reflector I − uuᵀ/β, unde β este jumătate din suma pătratelor componentelor lui u, aici 1.',
        en: 'A⁻¹ = Aᵀ = A. If row i has come to place j, then row j has come to place i: the rows trade places in pairs, and the others stay in place. The matrix that swaps rows i and j is I − uuᵀ, where u has 1 in place i, −1 in place j and 0 elsewhere: a reflector I − uuᵀ/β, where β is half the sum of the squares of the components of u, here 1.',
      },
    },
  ],
}

export default tip

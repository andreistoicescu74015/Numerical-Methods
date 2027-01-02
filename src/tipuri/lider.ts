import { are, rang } from '../natura'
import type { Conditie, Matrice, TipMatrice } from './_forma'
import { calculeaza, determinant, nuAre } from './_operatii'

const suma = (deLa: number, panaLa: number, f: (k: number) => number): number => {
  let s = 0
  for (let k = deLa; k <= panaLa; k++) s += f(k)
  return s
}
// A[k], colțul din stânga sus; și blocul din dreapta jos, al liniilor și coloanelor k + 1 : n
const colt = (A: Matrice, k: number): Matrice => A.slice(0, k).map((l) => l.slice(0, k))
const restul = (A: Matrice, k: number): Matrice => A.slice(k).map((l) => l.slice(k))
const aproape = (x: number, y: number): boolean => Math.abs(x - y) <= 1e-6 * Math.max(1, Math.abs(x), Math.abs(y))

const U_NENULA: Conditie = { spus: { ro: 'U are diagonala nenulă', en: 'U has a nonzero diagonal' }, tine: (_, U) => are('diagonalaNenula', U!) }
const L_NENULA: Conditie = { spus: { ro: 'L are diagonala nenulă', en: 'L has a nonzero diagonal' }, tine: (_, L) => are('diagonalaNenula', L!) }

const tip: TipMatrice = {
  id: 'lider',
  ordine: 120,
  titlu: { ro: 'Matrice cu submatricele lider nesingulare', en: 'Matrix with nonsingular leading submatrices' },
  definitie: {
    ro: 'Colțurile din stânga sus, în afară de matricea întreagă, au determinantul nenul.',
    en: 'All the top left corners, except the whole matrix, have a nonzero determinant.',
  },
  naturi: ['lider'],
  confirmare: {
    lider: {
      ro: '{0} are submatricele lider principale nesingulare: colțurile din stânga sus, în afară de matricea întreagă, au toate determinantul nenul.',
      en: '{0} has nonsingular leading principal submatrices: all the top left corners, except the whole matrix, have a nonzero determinant.',
    },
  },
  litere: { A: 'A', B: 'B' },
  notatie: {
    ro: 'A și B sunt matrice reale de ordin n. A[k] este submatricea lider principală de ordin k a lui A, colțul din stânga sus, format din primele k linii și primele k coloane. A și B au submatricele lider principale A[k] și B[k] nesingulare pentru k = 1 : n − 1. Despre matricea întreagă, A[n] = A, nu se cere nimic, deci A poate fi și singulară. I este matricea unitate.',
    en: 'A and B are real matrices of order n. A[k] is the leading principal submatrix of order k of A, the top left corner, made of the first k rows and the first k columns. A and B have nonsingular leading principal submatrices A[k] and B[k] for k = 1 : n − 1. Of the whole matrix, A[n] = A, nothing is asked, so A can be singular too. I is the identity matrix.',
  },
  rost: {
    ro: 'Este exact condiția în care eliminarea fără pivotare merge până la capăt: algoritmul G o cere, iar factorizarea A = LU, cu 1 pe diagonala lui L, există și este unică exact când A o are. La fel este LDLᵀ, pentru o matrice simetrică. Pivotul al k-lea este det A[k] / det A[k−1], cu det A[0] = 1, deci un colț singular înseamnă un pivot 0. Condiția spune când merge eliminarea, dar nu se verifică dinainte: determinanții colțurilor ies chiar din eliminare, ca produse de pivoți, iar un pivot 0 înaintea ultimului arată că lipsește. Două tipuri care se recunosc mai ușor o au întotdeauna: matricele strict diagonal dominante, pe linii sau pe coloane, și cele simetrice și pozitiv definite. Nesingularitatea este altceva: [0 1; 1 0] este nesingulară, dar primul ei colț este 0, iar [1 1; 1 1] are primul colț 1, deci este de acest tip, deși este singulară. Când nu este nevoie de interschimbări, zerourile din afara unei benzi rămân la locul lor, iar la o matrice simetrică ajunge calculat un singur triunghi. În dublă precizie însă condiția nu ajunge: un pivot nenul, dar foarte mic, poate strica rezultatul.',
    en: 'It is exactly the condition under which elimination without pivoting runs to the end: algorithm G asks for it, and the factorization A = LU, with 1 on the diagonal of L, exists and is unique exactly when A has it. The same is true of LDLᵀ, for a symmetric matrix. The k-th pivot is det A[k] / det A[k−1], with det A[0] = 1, so a singular corner means a pivot 0. The condition says when elimination works, but it is not checked beforehand: the determinants of the corners come out of the elimination itself, as products of pivots, and a pivot 0 before the last one shows that it is missing. Two types that are easier to recognize always have it: the strictly diagonally dominant matrices, by rows or by columns, and the symmetric positive definite ones. Nonsingularity is something else: [0 1; 1 0] is nonsingular, but its first corner is 0, and [1 1; 1 1] has the first corner 1, so it is of this type, although it is singular. When no swaps are needed, the zeros outside a band stay in place, and for a symmetric matrix it is enough to compute a single triangle. In double precision, however, the condition is not enough: a pivot that is nonzero but very small can ruin the result.',
  },
  sursa: [
    { doc: 'slide', curs: 'III', titlu: 'Factorizari LU', pentru: { ro: 'Când A = LU există și este unică', en: 'When A = LU exists and is unique' } },
    { doc: 'carte', loc: 'Teorema 2.4', pentru: { ro: 'Aceeași condiție, pentru A = LDU', en: 'The same condition, for A = LDU' } },
  ],
  notiuni: ['eliminare', 'pivot', 'factorizare', 'ldlt', 'stabilitate', 'complement_schur', 'nesingulara', 'rezolvitori'],

  afirmatii: [
    {
      operatie: 'transpusa',
      text: {
        ro: 'Transpusa unei matrice cu submatricele lider principale nesingulare are și ea submatricele lider principale nesingulare.',
        en: 'The transpose of a matrix with nonsingular leading principal submatrices has nonsingular leading principal submatrices too.',
      },
      formula: '(A^T)^{[k]} = (A^{[k]})^T',
      motiv: {
        ro: 'Colțul de ordin k al transpusei este transpusa colțului de ordin k, iar o matrice și transpusa ei au același determinant.',
        en: 'The corner of order k of the transpose is the transpose of the corner of order k, and a matrix and its transpose have the same determinant.',
      },
      are: [{ natura: 'lider' }],
    },
    {
      operatie: 'suma',
      text: {
        ro: 'Suma a două matrice cu submatricele lider principale nesingulare nu are, în general, submatricele lider principale nesingulare.',
        en: 'The sum of two matrices with nonsingular leading principal submatrices does not have, in general, nonsingular leading principal submatrices.',
      },
      motiv: {
        ro: 'Determinantul unei sume nu se află din determinanții termenilor. Ajunge ca elementele (1, 1) să fie opuse pentru ca primul colț al sumei să fie 0.',
        en: 'The determinant of a sum cannot be found from the determinants of the terms. It is enough for the entries (1, 1) to be opposite for the first corner of the sum to be 0.',
      },
      nuAre: { natura: 'lider' },
      exemplu: { A: [[1, 0], [0, 1]], B: [[-1, 0], [0, 1]], rezultat: { X: [[0, 0], [0, 2]] } },
    },
    {
      operatie: 'produs',
      text: {
        ro: 'Produsul a două matrice cu submatricele lider principale nesingulare nu are, în general, submatricele lider principale nesingulare.',
        en: 'The product of two matrices with nonsingular leading principal submatrices does not have, in general, nonsingular leading principal submatrices.',
      },
      motiv: {
        ro: 'În elementele (i, j) cu i, j ≤ k ale produsului intră și coloanele lui A de după a k-a, înmulțite cu liniile lui B de după a k-a. Colțul produsului nu este deci produsul colțurilor, iar determinantul lui poate ieși 0.',
        en: 'The entries (i, j) with i, j ≤ k of the product also take the columns of A after the k-th, multiplied by the rows of B after the k-th. The corner of the product is therefore not the product of the corners, and its determinant can come out 0.',
      },
      nuAre: { natura: 'lider' },
      exemplu: { A: [[1, 1], [0, 1]], B: [[1, 0], [-1, 1]], rezultat: { X: [[0, 1], [-1, 1]] } },
    },
    {
      operatie: 'produs',
      cu: { natura: 'superior', litera: 'U', doar: 'AB' },
      daca: [U_NENULA],
      text: {
        ro: 'Dacă A are submatricele lider principale nesingulare, iar matricea superior triunghiulară U are diagonala nenulă, produsul AU are și el submatricele lider principale nesingulare.',
        en: 'If A has nonsingular leading principal submatrices and the upper triangular matrix U has a nonzero diagonal, the product AU has nonsingular leading principal submatrices too.',
      },
      formula: '(AU)^{[k]} = A^{[k]}\\, U^{[k]}',
      motiv: {
        ro: 'O coloană j ≤ k a lui U are 0 sub linia j, deci din A intră în suma ei doar primele k coloane: aici colțul produsului este chiar produsul colțurilor. Determinantul lui este det A[k] înmulțit cu u_11 ··· u_kk, adică nenul pentru k < n.',
        en: 'A column j ≤ k of U has 0 below row j, so only the first k columns of A go into its sum: here the corner of the product is the product of the corners. Its determinant is det A[k] multiplied by u_11 ··· u_kk, that is nonzero for k < n.',
      },
      are: [{ natura: 'lider' }],
    },
    {
      operatie: 'produs',
      cu: { natura: 'superior', litera: 'U', doar: 'BA' },
      daca: [U_NENULA],
      text: {
        ro: 'Dacă A are submatricele lider principale nesingulare, iar matricea superior triunghiulară U are diagonala nenulă, produsul UA nu are, în general, submatricele lider principale nesingulare.',
        en: 'If A has nonsingular leading principal submatrices and the upper triangular matrix U has a nonzero diagonal, the product UA does not have, in general, nonsingular leading principal submatrices.',
      },
      motiv: {
        ro: 'Linia 1 a lui UA adună linia 1 a lui A, înmulțită cu u_11, cu multipli ai liniilor de sub ea, iar aceste adunări pot anula chiar elementul (1, 1). Operațiile eliminării, care păstrează determinanții colțurilor, adună la o linie doar linii de deasupra ei.',
        en: 'Row 1 of UA adds to row 1 of A, multiplied by u_11, multiples of the rows below it, and these additions can cancel the very entry (1, 1). The operations of the elimination, which keep the determinants of the corners, add to a row only rows above it.',
      },
      nuAre: { natura: 'lider' },
      exemplu: { A: [[1, 0], [-1, 1]], B: [[1, 1], [0, 1]], rezultat: { X: [[0, 1], [-1, 1]] } },
    },
    {
      operatie: 'produs',
      cu: { natura: 'inferior', litera: 'L', doar: 'BA' },
      daca: [L_NENULA],
      text: {
        ro: 'Dacă A are submatricele lider principale nesingulare, iar matricea inferior triunghiulară L are diagonala nenulă, produsul LA are și el submatricele lider principale nesingulare.',
        en: 'If A has nonsingular leading principal submatrices and the lower triangular matrix L has a nonzero diagonal, the product LA has nonsingular leading principal submatrices too.',
      },
      formula: '(LA)^{[k]} = L^{[k]}\\, A^{[k]}',
      motiv: {
        ro: 'O linie i ≤ k a lui L are 0 după coloana i, deci din A intră în suma ei doar primele k linii, iar colțul produsului este produsul colțurilor. Chiar eliminarea lucrează așa: înmulțește A la stânga cu matrice inferior triunghiulare cu 1 pe diagonală, deci nu schimbă niciun det A[k].',
        en: 'A row i ≤ k of L has 0 after column i, so only the first k rows of A go into its sum, and the corner of the product is the product of the corners. Elimination itself works this way: it multiplies A on the left by lower triangular matrices with 1 on the diagonal, so it changes no det A[k].',
      },
      are: [{ natura: 'lider' }],
    },
    {
      operatie: 'produs',
      cu: { natura: 'inferior', litera: 'L', doar: 'AB' },
      daca: [L_NENULA],
      text: {
        ro: 'Dacă A are submatricele lider principale nesingulare, iar matricea inferior triunghiulară L are diagonala nenulă, produsul AL nu are, în general, submatricele lider principale nesingulare.',
        en: 'If A has nonsingular leading principal submatrices and the lower triangular matrix L has a nonzero diagonal, the product AL does not have, in general, nonsingular leading principal submatrices.',
      },
      motiv: {
        ro: 'Coloana 1 a lui AL adună coloana 1 a lui A, înmulțită cu l_11, cu multipli ai coloanelor de după ea, iar elementul (1, 1) se poate anula. Este cazul produsului UA, transpus.',
        en: 'Column 1 of AL adds to column 1 of A, multiplied by l_11, multiples of the columns after it, and the entry (1, 1) can cancel. It is the case of the product UA, transposed.',
      },
      nuAre: { natura: 'lider' },
      exemplu: { A: [[1, 1], [0, 1]], B: [[1, 0], [-1, 1]], rezultat: { X: [[0, 1], [-1, 1]] } },
    },
    {
      operatie: 'inversa',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă A este nesingulară și are submatricele lider principale nesingulare, toate blocurile din dreapta jos ale inversei, formate din liniile și coloanele k + 1 : n, sunt nesingulare.',
        en: 'If A is nonsingular and has nonsingular leading principal submatrices, all the bottom right blocks of the inverse, made of rows and columns k + 1 : n, are nonsingular.',
      },
      motiv: {
        ro: 'Din A = LU rezultă A⁻¹ = U⁻¹L⁻¹, unde U⁻¹ este tot superior triunghiulară, iar L⁻¹ tot inferior triunghiulară. Din cauza zerourilor lor, blocul liniilor și coloanelor k + 1 : n ale produsului este produsul blocurilor lor de pe aceleași locuri. Determinantul lui este deci 1/(u_(k+1,k+1) ··· u_nn), adică det A[k] / det A, care este nenul.',
        en: 'From A = LU it follows that A⁻¹ = U⁻¹L⁻¹, where U⁻¹ is upper triangular again and L⁻¹ lower triangular again. Because of their zeros, the block of rows and columns k + 1 : n of the product is the product of their blocks in the same places. Its determinant is therefore 1/(u_(k+1,k+1) ··· u_nn), that is det A[k] / det A, which is nonzero.',
      },
      seFace: true,
      proba: ({ A, da: { X } }) => A.every((_, k) => k === 0 || aproape(determinant(restul(X!, k)) * determinant(A), determinant(colt(A, k)))),
      exemplu: { A: [[1, 1], [1, 0]], rezultat: { X: [[0, 1], [1, -1]] } },
    },
    {
      operatie: 'inversa',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă A este nesingulară și are submatricele lider principale nesingulare, inversa ei nu are, în general, submatricele lider principale nesingulare.',
        en: 'If A is nonsingular and has nonsingular leading principal submatrices, its inverse does not have, in general, nonsingular leading principal submatrices.',
      },
      motiv: {
        ro: 'Colțul de ordin k al inversei ține de blocul din dreapta jos al lui A, al liniilor și coloanelor k + 1 : n, nu de colțurile lui A: este singular exact când este singular acest bloc, despre care tipul nu spune nimic. Într-adevăr, A înmulțită cu matricea formată din primele k coloane ale inversei și din ultimele n − k coloane ale lui I dă primele k coloane ale lui I și ultimele n − k ale lui A, deci det A ori determinantul colțului inversei este determinantul blocului.',
        en: 'The corner of order k of the inverse depends on the bottom right block of A, of rows and columns k + 1 : n, not on the corners of A: it is singular exactly when this block is singular, and the type says nothing about this block. Indeed, A multiplied by the matrix made of the first k columns of the inverse and of the last n − k columns of I gives the first k columns of I and the last n − k of A, so det A times the determinant of the corner of the inverse is the determinant of the block.',
      },
      nuAre: { natura: 'lider' },
      exemplu: { A: [[1, 1], [1, 0]], rezultat: { X: [[0, 1], [1, -1]] } },
    },
    {
      operatie: 'G',
      text: {
        ro: 'Pe o matrice A cu submatricele lider principale nesingulare, eliminarea fără pivotare merge până la capăt și dă A = LU, iar factorii L și U au și ei submatricele lider principale nesingulare.',
        en: 'On a matrix A with nonsingular leading principal submatrices, elimination without pivoting runs to the end and gives A = LU, and the factors L and U have nonsingular leading principal submatrices too.',
      },
      formula: '\\det A^{[k]} = u_{11}\\, u_{22} \\cdots u_{kk}',
      motiv: {
        ro: 'Pașii adună la o linie multipli ai liniilor de deasupra ei, ceea ce nu schimbă determinantul niciunui colț. După k − 1 pași colțul A[k] este superior triunghiular, deci determinantul lui este produsul primilor k pivoți. Cum det A[k] este nenul pentru k < n, primii n − 1 pivoți sunt nenuli, adică toți cei la care se împarte. Ei dau și determinanții colțurilor lui U, iar L are 1 pe diagonală. Invers, dacă eliminarea ajunge la capăt, acești pivoți sunt nenuli, deci și colțurile sunt nesingulare: condiția este și necesară.',
        en: 'The steps add to a row multiples of the rows above it, which does not change the determinant of any corner. After k − 1 steps the corner A[k] is upper triangular, so its determinant is the product of the first k pivots. As det A[k] is nonzero for k < n, the first n − 1 pivots are nonzero, that is all those by which one divides. They also give the determinants of the corners of U, and L has 1 on the diagonal. Conversely, if the elimination runs to the end, these pivots are nonzero, so the corners are nonsingular too: the condition is also necessary.',
      },
      notiune: 'lider',
      are: [{ factor: 'L', natura: 'lider' }, { factor: 'U', natura: 'lider' }],
      exemplu: { A: [[1, 2, 1], [2, 1, 2], [1, 1, 2]], rezultat: { L: [[1, 0, 0], [2, 1, 0], [1, 1 / 3, 1]], U: [[1, 2, 1], [0, -3, 0], [0, 0, 1]] } },
      sursa: [
        { doc: 'slide', curs: 'III', titlu: 'Triangularizare prin eliminare gaussiana' },
        { doc: 'slide', curs: 'III', titlu: 'Factorizari LU' },
        { doc: 'carte', loc: 'Teorema 2.4' },
      ],
    },
    {
      operatie: 'GPP',
      text: {
        ro: 'Dacă A are submatricele lider principale nesingulare, atunci și eliminarea cu pivotare parțială merge până la capăt și dă PA = LU, iar factorii L și U au și ei submatricele lider principale nesingulare, ca și matricea PA.',
        en: 'If A has nonsingular leading principal submatrices, elimination with partial pivoting too runs to the end and gives PA = LU, and the factors L and U have nonsingular leading principal submatrices too, like the matrix PA.',
      },
      formula: '\\det (PA)^{[k]} = u_{11}\\, u_{22} \\cdots u_{kk}',
      motiv: {
        ro: 'Colțul A[n−1] este nesingular, deci primele n − 1 coloane ale lui A sunt liniar independente, iar la fiecare pas k < n se găsește un pivot nenul. PA = LU este chiar eliminarea fără pivotare a matricei PA, deci colțurile sunt nesingulare din același motiv ca acolo. La fel se întâmplă cu orice matrice nesingulară, și când nu are ea însăși această însușire: interschimbările aleg o ordine a liniilor cu care eliminarea merge până la capăt. Ele se fac însă și când nu este nevoie, pentru că pivotarea parțială ia cel mai mare element în modul, nu primul nenul: la [1 0; 2 1] liniile se schimbă, deși eliminarea ar merge fără asta. Matricea P singură are colțurile nesingulare numai când este matricea unitate.',
        en: 'The corner A[n−1] is nonsingular, so the first n − 1 columns of A are linearly independent, and at every step k < n a nonzero pivot is found. PA = LU is just the elimination without pivoting of the matrix PA, so the corners are nonsingular for the same reason as there. The same happens with every nonsingular matrix, also when it does not have this property itself: the swaps choose an order of the rows with which the elimination runs to the end. But they are done also when they are not needed, because partial pivoting takes the largest entry in absolute value, not the first nonzero one: for [1 0; 2 1] the rows are swapped, although elimination would work without it. The matrix P alone has nonsingular corners only when it is the identity matrix.',
      },
      are: [{ factor: 'L', natura: 'lider' }, { factor: 'U', natura: 'lider' }],
      proba: ({ A, da: { P } }) => !nuAre('lider', calculeaza('produs', P!, A)!.X!),
      exemplu: { A: [[1, 0], [2, 1]], rezultat: { P: [[0, 1], [1, 0]], L: [[1, 0], [0.5, 1]], U: [[2, 1], [0, -0.5]] } },
    },
    {
      operatie: 'ldlt',
      daca: ['simetrica'],
      text: {
        ro: 'Dacă A este simetrică și are submatricele lider principale nesingulare, atunci A = LDLᵀ, cu D diagonală, iar L și D au și ele submatricele lider principale nesingulare.',
        en: 'If A is symmetric and has nonsingular leading principal submatrices, then A = LDLᵀ, with D diagonal, and L and D have nonsingular leading principal submatrices too.',
      },
      formula: 'd_k = \\frac{\\det A^{[k]}}{\\det A^{[k-1]}}',
      motiv: {
        ro: 'Este eliminarea fără pivotare, cu pivoții pe diagonala lui D, deci d_1 ··· d_k = det A[k]; pentru k = 1 se socotește det A[0] = 1. Primii n − 1 pivoți sunt nenuli, ultimul poate fi 0. L are 1 pe diagonală, deci toate colțurile ei au determinantul 1.',
        en: 'It is elimination without pivoting, with the pivots on the diagonal of D, so d_1 ··· d_k = det A[k]; for k = 1 one takes det A[0] = 1. The first n − 1 pivots are nonzero, the last one can be 0. L has 1 on the diagonal, so all its corners have the determinant 1.',
      },
      notiune: 'ldlt',
      are: [{ factor: 'D', natura: 'diagonala' }, { factor: 'L', natura: 'lider' }, { factor: 'D', natura: 'lider' }],
      exemplu: { A: [[1, 2], [2, 4]], rezultat: { L: [[1, 0], [2, 1]], D: [[1, 0], [0, 0]] }, text: { ro: 'A este singulară: ultimul pivot este 0, iar factorizarea există.', en: 'A is singular: the last pivot is 0, and the factorization exists.' } },
      sursa: [{ doc: 'slide', curs: 'III', titlu: 'Sisteme simetrice' }],
    },
    {
      operatie: 'cholesky',
      daca: ['spd'],
      text: {
        ro: 'Dacă A este simetrică și pozitiv definită, deci cu submatricele lider principale nesingulare, factorul Cholesky L din A = LLᵀ are și el submatricele lider principale nesingulare.',
        en: 'If A is symmetric and positive definite, hence with nonsingular leading principal submatrices, the Cholesky factor L of A = LLᵀ has nonsingular leading principal submatrices too.',
      },
      formula: 'A^{[k]} = L^{[k]}\\, (L^{[k]})^T',
      motiv: {
        ro: 'L are toate elementele diagonale pozitive, deci det L[k] = l_11 ··· l_kk este pozitiv. Colțul lui L este chiar factorul Cholesky al lui A[k]: dacă o matrice pozitiv definită se mărește cu o linie și o coloană, factorul ei nu se calculează de la început.',
        en: 'L has all its diagonal entries positive, so det L[k] = l_11 ··· l_kk is positive. The corner of L is the Cholesky factor of A[k] itself: if a positive definite matrix is enlarged by a row and a column, its factor is not computed from the beginning.',
      },
      notiune: 'bordare',
      are: [{ factor: 'L', natura: 'lider' }],
      exemplu: { A: [[4, 2, 2], [2, 5, 3], [2, 3, 6]], rezultat: { L: [[2, 0, 0], [1, 2, 0], [1, 1, 2]] } },
    },
    {
      operatie: 'cholesky',
      text: {
        ro: 'Factorizarea Cholesky se poate opri pe o matrice cu submatricele lider principale nesingulare: un determinant nenul poate fi și negativ.',
        en: 'The Cholesky factorization can stop on a matrix with nonsingular leading principal submatrices: a nonzero determinant can also be negative.',
      },
      motiv: {
        ro: 'Numărul de sub radical la pasul k este det A[k] / det A[k−1], cu det A[0] = 1. Eliminarea cere doar ca el să fie nenul, Cholesky cere să fie pozitiv, și mai cere ca A să fie simetrică.',
        en: 'The number under the square root at step k is det A[k] / det A[k−1], with det A[0] = 1. Elimination only asks for it to be nonzero, Cholesky asks for it to be positive, and it also asks for A to be symmetric.',
      },
      nuMerge: true,
      exemplu: { A: [[1, 2], [2, 1]], text: { ro: 'Determinanții sunt det A[1] = 1 și det A[2] = −3, deci la pasul 2 sub radical este −3.', en: 'The determinants are det A[1] = 1 and det A[2] = −3, so at step 2 the number under the square root is −3.' } },
    },
    {
      operatie: 'qr',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă A este nesingulară și are submatricele lider principale nesingulare, factorii Q și R din A = QR au și ei submatricele lider principale nesingulare.',
        en: 'If A is nonsingular and has nonsingular leading principal submatrices, the factors Q and R of A = QR have nonsingular leading principal submatrices too.',
      },
      formula: 'A^{[k]} = Q^{[k]}\\, R^{[k]}',
      motiv: {
        ro: 'R este superior triunghiulară, deci colțul produsului QR este produsul colțurilor. R este nesingulară odată cu A, deci are diagonala nenulă și toate colțurile nesingulare. Dacă det A[k] este nenul, atunci și det Q[k] este nenul.',
        en: 'R is upper triangular, so the corner of the product QR is the product of the corners. R is nonsingular together with A, so it has a nonzero diagonal and all its corners nonsingular. If det A[k] is nonzero, then det Q[k] is nonzero too.',
      },
      are: [{ factor: 'Q', natura: 'lider' }, { factor: 'R', natura: 'lider' }],
    },
    {
      operatie: 'pasQR',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă A este nesingulară și are submatricele lider principale nesingulare, matricea RQ dată de un pas QR (A = QR, apoi RQ) nu are, în general, submatricele lider principale nesingulare.',
        en: 'If A is nonsingular and has nonsingular leading principal submatrices, the matrix RQ given by a QR step (A = QR, then RQ) does not have, in general, nonsingular leading principal submatrices.',
      },
      motiv: {
        ro: 'RQ = QᵀAQ are valorile proprii ale lui A, dar colțurile ei sunt altele: elementul (1, 1) este q_1ᵀAq_1, unde q_1 este prima coloană a lui Q. Dacă A nu este pozitiv definită, un astfel de număr poate fi 0.',
        en: 'RQ = QᵀAQ has the eigenvalues of A, but its corners are others: entry (1, 1) is q_1ᵀAq_1, where q_1 is the first column of Q. If A is not positive definite, such a number can be 0.',
      },
      nuAre: { natura: 'lider' },
      exemplu: { A: [[1, -2], [1, 0]], rezultat: { X: [[0, -2], [1, 1]] } },
    },
  ],
  faraAfirmatie: {},

  fapte: [
    {
      ce: 'determinant',
      text: {
        ro: 'Determinantul unei matrice A cu submatricele lider principale nesingulare este produsul pivoților u_11, ..., u_nn ai eliminării fără pivotare.',
        en: 'The determinant of a matrix A with nonsingular leading principal submatrices is the product of the pivots u_11, ..., u_nn of elimination without pivoting.',
      },
      formula: '\\det A = u_{11}\\, u_{22} \\cdots u_{nn}',
      semne: ({ A }) => ({ U: calculeaza('G', A)!.U! }),
      motiv: {
        ro: 'În A = LU, factorul cu 1 pe diagonală are determinantul 1, iar cel superior triunghiular are determinantul egal cu produsul diagonalei. Nu se face nicio interschimbare, deci nu se schimbă nici semnul. Primii n − 1 pivoți sunt nenuli, deci singularitatea o hotărăște ultimul: det A = 0 exact când u_nn = 0.',
        en: 'In A = LU, the factor with 1 on the diagonal has the determinant 1, and the upper triangular one has the determinant equal to the product of its diagonal. No swap is done, so the sign does not change either. The first n − 1 pivots are nonzero, so the last one decides the singularity: det A = 0 exactly when u_nn = 0.',
      },
      notiune: 'determinant',
    },
    {
      ce: 'rang',
      text: {
        ro: 'O matrice cu submatricele lider principale nesingulare are rangul n sau n − 1.',
        en: 'A matrix with nonsingular leading principal submatrices has rank n or n − 1.',
      },
      motiv: {
        ro: 'Colțul A[n−1] este nesingular, deci primele n − 1 coloane ale lui A sunt liniar independente. [1 1; 1 1] are rangul n − 1 = 1. Pe de altă parte, o matrice nesingulară nu este neapărat de acest tip: [0 1; 1 0] are rangul n = 2, dar primul ei colț este 0.',
        en: 'The corner A[n−1] is nonsingular, so the first n − 1 columns of A are linearly independent. [1 1; 1 1] has rank n − 1 = 1. On the other hand, a nonsingular matrix is not necessarily of this type: [0 1; 1 0] has rank n = 2, but its first corner is 0.',
      },
      notiune: 'nesingulara',
      proba: (A) => determinant(colt(A, A.length - 1)) !== 0 && rang(A) >= A.length - 1,
    },
    {
      ce: 'altul',
      titlu: { ro: 'Factorizarea colțurilor', en: 'The factorization of the corners' },
      text: {
        ro: 'Dacă A are submatricele lider principale nesingulare și A = LU, factorizarea fiecărui colț este formată din colțurile factorilor: A[k] = L[k]U[k].',
        en: 'If A has nonsingular leading principal submatrices and A = LU, the factorization of every corner is made of the corners of the factors: A[k] = L[k]U[k].',
      },
      formula: 'A^{[k]} = L^{[k]}\\, U^{[k]}',
      semne: ({ A }) => {
        const { L, U } = calculeaza('G', A)!
        return { L: L!, U: U! }
      },
      motiv: {
        ro: 'L are 0 deasupra diagonalei, iar U sub ea, deci în elementele (i, j) cu i, j ≤ k intră doar primele k coloane ale lui L și primele k linii ale lui U. De aici rezultă și că factorii, cu 1 pe diagonala lui L, sunt unici: liniile lui U și coloanele lui L se află pe rând, fiecare din cele dinainte, prin împărțiri la pivoți nenuli. Invers, dacă un colț A[k], cu k < n, este singular și totuși A = LU, un pivot u_jj cu j ≤ k este 0, iar factorizarea nu este unică: linia j a lui U are 0 pe primele j coloane, deci se poate scădea din linia j + 1, iar U rămâne superior triunghiulară; dacă în L coloana j + 1 se adună la coloana j, produsul este tot A. La fel la A = LDLᵀ: când d_j = 0, elementele de sub diagonală din coloana j a lui L pot fi oricare.',
        en: 'L has 0 above the diagonal, and U below it, so only the first k columns of L and the first k rows of U go into the entries (i, j) with i, j ≤ k. It also follows that the factors, with 1 on the diagonal of L, are unique: the rows of U and the columns of L are found in turn, each from those before it, by divisions by nonzero pivots. Conversely, if a corner A[k], with k < n, is singular and still A = LU, a pivot u_jj with j ≤ k is 0, and the factorization is not unique: row j of U has 0 in the first j columns, so it can be subtracted from row j + 1, and U stays upper triangular; if in L column j + 1 is added to column j, the product is still A. The same holds for A = LDLᵀ: when d_j = 0, the entries below the diagonal in column j of L can be any.',
      },
      notiune: 'factorizare',
      sursa: [
        { doc: 'slide', curs: 'III', titlu: 'Factorizari LU', pentru: { ro: 'Unicitatea', en: 'The uniqueness' } },
        { doc: 'carte', loc: 'Teorema 2.4', pentru: { ro: 'Unicitatea', en: 'The uniqueness' } },
      ],
    },
    {
      ce: 'sistem',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă A este nesingulară și are submatricele lider principale nesingulare, un sistem Ax = b se rezolvă prin eliminare fără pivotare, cu algoritmul S_G, în ≈ 2n³/3 flopi. În calcul exact soluția este cea corectă. În dublă precizie un pivot foarte mic o poate strica, deci algoritmul S_GPP, cu pivotare, rămâne alegerea sigură când A nu este nici strict diagonal dominantă, nici pozitiv definită.',
        en: 'If A is nonsingular and has nonsingular leading principal submatrices, a system Ax = b is solved by elimination without pivoting, with algorithm S_G, in ≈ 2n³/3 flops. In exact arithmetic the solution is the correct one. In double precision a very small pivot can ruin it, so algorithm S_GPP, with pivoting, stays the safe choice when A is neither strictly diagonally dominant nor positive definite.',
      },
      motiv: {
        ro: 'Pentru A = [10⁻²⁰ 1; 1 1] și b = (1, 2), amândouă componentele soluției sunt foarte aproape de 1. Multiplicatorul este 10²⁰, iar 1 − 10²⁰ și 2 − 10²⁰ se rotunjesc amândouă la −10²⁰. Iese x_2 = 1 și apoi x_1 = (1 − 1)/10⁻²⁰ = 0. Cu liniile schimbate, multiplicatorul este 10⁻²⁰, iar rezultatul este cel bun.',
        en: 'For A = [10⁻²⁰ 1; 1 1] and b = (1, 2), both components of the solution are very close to 1. The multiplier is 10²⁰, and 1 − 10²⁰ and 2 − 10²⁰ are both rounded to −10²⁰. This gives x_2 = 1 and then x_1 = (1 − 1)/10⁻²⁰ = 0. With the rows swapped, the multiplier is 10⁻²⁰, and the result is the right one.',
      },
      numere: { '2n³/3': (n) => suma(1, n - 1, (k) => n - k + suma(k + 1, n, () => suma(k + 1, n, () => 1 + 1))) },
      notiune: 'stabilitate',
    },
  ],
}

export default tip

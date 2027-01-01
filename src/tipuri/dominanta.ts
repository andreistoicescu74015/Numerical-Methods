import { matrice, oarecare, semn, sumaCelorlalte, type Rnd } from '../naturi/_comun'
import { are, matriceIteratie } from '../natura'
import type { Conditie, Matrice, TipMatrice } from './_forma'
import { calculeaza, determinant, nuAre } from './_operatii'

const suma = (deLa: number, panaLa: number, f: (k: number) => number): number => {
  let s = 0
  for (let k = deLa; k <= panaLa; k++) s += f(k)
  return s
}
const transpusa = (A: Matrice): Matrice => calculeaza('transpusa', A)!.X!
const coloana = (n: number, f: (i: number) => number): Matrice => Array.from({ length: n }, (_, i) => [f(i)])
// cea mai mare sumă a modulelor de pe o linie
const normaInf = (A: Matrice): number => Math.max(...A.map((l) => l.reduce((s, x) => s + Math.abs(x), 0)))
// pe linia i, cu cât este mai mare modulul diagonal decât suma celorlalte
const rezerva = (A: Matrice, i: number): number => Math.abs(A[i][i]) - sumaCelorlalte(A[i], i)

// Dominante și pe linii, și pe coloane: în afara diagonalei orice, pe diagonală mai mult decât amândouă sumele.
function peAmandoua(n: number, rnd: Rnd): [Matrice] {
  const A = matrice(n, n, () => oarecare(rnd))
  const T = transpusa(A)
  return [A.map((l, i) => l.map((x, j) => (i === j ? semn(rnd) * (Math.max(sumaCelorlalte(l, i), sumaCelorlalte(T[i], i)) + 1) : x)))]
}
// Simetrice și dominante; cu `pozitiva`, cu diagonala pozitivă.
const simetrice = (pozitiva: boolean) => (n: number, rnd: Rnd): [Matrice] => {
  const M = matrice(n, n, () => oarecare(rnd))
  const S = M.map((l, i) => l.map((x, j) => (j > i ? M[j][i] : x)))
  return [S.map((l, i) => l.map((x, j) => (i === j ? (pozitiva ? 1 : semn(rnd)) * (sumaCelorlalte(l, i) + 1) : x)))]
}
// matricea întreagă după primul pas al eliminării
const dupaUnPas = (A: Matrice): Matrice => A.map((l, i) => (i === 0 ? l : l.map((x, j) => (j === 0 ? 0 : x - (l[0] / A[0][0]) * A[0][j]))))

const ACELASI_SEMN: Conditie = {
  spus: { ro: 'elementele diagonale ale lui A și B au același semn pe fiecare linie', en: 'the diagonal entries of A and B have the same sign in every row' },
  tine: (A, B) => A.every((l, i) => l[i] * B![i][i] > 0),
}
const NENULA: Conditie = { spus: { ro: 'D are diagonala nenulă', en: 'D has a nonzero diagonal' }, tine: (_, D) => are('diagonalaNenula', D!) }
const SI_PE_COLOANE: Conditie = { spus: { ro: 'A este strict diagonal dominantă și pe coloane', en: 'A is strictly diagonally dominant by columns too' }, tine: (A) => are('dominanta', transpusa(A)) }
const DIAGONALA_POZITIVA: Conditie = { spus: { ro: 'toate elementele diagonale sunt pozitive', en: 'all the diagonal entries are positive' }, tine: (A) => A.every((l, i) => l[i] > 0) }

// O dominantă pe linii ale cărei coloane nu au nicio margine: factorii QR și pasul QR ies cu zecimale puține.
const ROTITA = { A: [[3, 2], [4, 5]], Q: [[0.6, -0.8], [0.8, 0.6]], R: [[5, 5.2], [0, 1.4]] }

const tip: TipMatrice = {
  id: 'dominanta',
  ordine: 100,
  titlu: { ro: 'Matrice strict diagonal dominantă', en: 'Strictly diagonally dominant matrix' },
  definitie: {
    ro: 'Pe fiecare linie, modulul de pe diagonală este mai mare decât suma celorlalte module.',
    en: 'In every row, the absolute value on the diagonal exceeds the sum of the others.',
  },
  naturi: ['dominanta'],
  litere: { A: 'A', B: 'B' },
  notatie: {
    ro: 'A și B sunt matrice de ordin n, strict diagonal dominante pe linii, cu elementele a_ij și b_ij: pe fiecare linie i, |a_ii| este mai mare decât suma modulelor |a_ij| cu j diferit de i, și la fel la B. "Strict" înseamnă că o egalitate nu ajunge. O matrice este strict diagonal dominantă pe coloane când transpusa ei este strict diagonal dominantă pe linii. A[k] este submatricea lider principală de ordin k, din primele k linii și k coloane ale lui A, iar I este matricea unitate.',
    en: 'A and B are matrices of order n, strictly row diagonally dominant, with entries a_ij and b_ij: in every row i, |a_ii| is larger than the sum of the absolute values |a_ij| with j different from i, and the same for B. "Strictly" means that an equality is not enough. A matrix is strictly diagonally dominant by columns when its transpose is strictly row diagonally dominant. A[k] is the leading principal submatrix of order k, made of the first k rows and k columns of A, and I is the identity matrix.',
  },
  rost: {
    ro: 'Dominanța se vede direct pe elemente, cu câteva adunări, și din ea rezultă multe: matricea este nesingulară, eliminarea merge fără pivotare, iar metodele Jacobi și Gauss-Seidel converg din orice pornire. Astfel de matrice apar când, în fiecare ecuație, o necunoscută cântărește mai mult decât toate celelalte la un loc. Un exemplu este ecuația −u\'\' + u = f, cu valori date la capetele unui interval împărțit în părți egale de lungime h: ecuația i devine −x_(i−1) + (2 + h²)x_i − x_(i+1) = h² f_i, iar 2 + h² > 1 + 1. Fără termenul u, pe diagonală rămâne 2, deci pe liniile din mijloc este doar egalitate: matricea nu mai este strict dominantă, dar este simetrică și pozitiv definită. La fel, sistemul tridiagonal al curbelor spline cubice cu noduri la distanțe egale are 4 pe diagonală și 1 lângă ea. Condiția este suficientă, nu și necesară: multe matrice care nu sunt dominante au și ele aceste însușiri.',
    en: 'Dominance is seen directly on the entries, with a few additions, and much follows from it: the matrix is nonsingular, elimination runs without pivoting, and the Jacobi and Gauss-Seidel methods converge from any start. Such matrices arise when, in every equation, one unknown weighs more than all the others together. An example is the equation −u\'\' + u = f, with given values at the ends of an interval split into equal parts of length h: equation i becomes −x_(i−1) + (2 + h²)x_i − x_(i+1) = h² f_i, and 2 + h² > 1 + 1. Without the term u, the diagonal is left with 2, so in the middle rows there is only equality: the matrix is no longer strictly dominant, but it is symmetric and positive definite. In the same way, the tridiagonal system of cubic spline curves with equally spaced nodes has 4 on the diagonal and 1 next to it. The condition is sufficient, not necessary: many matrices that are not dominant have these properties too.',
  },
  notiuni: ['jacobi', 'gauss_seidel', 'gershgorin', 'stabilitate', 'pivot', 'lider', 'rezolvitori'],

  afirmatii: [
    {
      operatie: 'transpusa',
      text: {
        ro: 'Transpusa unei matrice strict diagonal dominante pe linii este nesingulară și este strict diagonal dominantă pe coloane.',
        en: 'The transpose of a strictly row diagonally dominant matrix is nonsingular and is strictly diagonally dominant by columns.',
      },
      motiv: {
        ro: 'Coloanele transpusei sunt liniile lui A, iar elementele diagonale rămân pe loc. A este nesingulară: dacă Ax = 0 cu x nenul, fie x_i componenta cea mai mare în modul; din ecuația i, |a_ii| |x_i| este cel mult suma celorlalte |a_ij| |x_j|, deci cel mult |x_i| ori suma celorlalte |a_ij|, care este mai mică decât |a_ii| |x_i|, ceea ce nu se poate. Transpusa are același determinant.',
        en: 'The columns of the transpose are the rows of A, and the diagonal entries stay in place. A is nonsingular: if Ax = 0 with x nonzero, let x_i be the component largest in absolute value; from equation i, |a_ii| |x_i| is at most the sum of the other |a_ij| |x_j|, so at most |x_i| times the sum of the other |a_ij|, which is smaller than |a_ii| |x_i|, and this is not possible. The transpose has the same determinant.',
      },
      are: [{ natura: 'nesingulara' }],
      proba: ({ da: { X } }) => X!.every((_, j) => X!.reduce((s, l, i) => s + (i === j ? 0 : Math.abs(l[j])), 0) < Math.abs(X![j][j])),
      sursa: [{ doc: 'carte', loc: 'Problema 4.38', pentru: { ro: 'Nesingularitatea', en: 'The nonsingularity' } }],
    },
    {
      operatie: 'transpusa',
      text: {
        ro: 'Transpusa unei matrice strict diagonal dominante pe linii nu este, în general, strict diagonal dominantă pe linii.',
        en: 'The transpose of a strictly row diagonally dominant matrix is not, in general, strictly row diagonally dominant.',
      },
      motiv: {
        ro: 'Definiția compară elementul diagonal cu cele de pe linia lui. Pe coloană poate sta oricât de mult: un element mare de pe altă linie este acoperit acolo de elementul diagonal al liniei lui, nu de cel al coloanei.',
        en: 'The definition compares the diagonal entry with those of its row. In the column there can be anything: a large entry of another row is outweighed there by the diagonal entry of its own row, not by that of the column.',
      },
      nuAre: { natura: 'dominanta' },
      exemplu: { A: [[2, 1], [3, 4]], rezultat: { X: [[2, 3], [1, 4]] } },
    },
    {
      operatie: 'suma',
      daca: [ACELASI_SEMN],
      text: {
        ro: 'Dacă A și B sunt strict diagonal dominante pe linii, iar elementele diagonale ale lui A și B au același semn pe fiecare linie, suma lor este strict diagonal dominantă pe linii.',
        en: 'If A and B are strictly row diagonally dominant, and the diagonal entries of A and B have the same sign in every row, their sum is strictly row diagonally dominant.',
      },
      formula: '|a_{ii} + b_{ii}| = |a_{ii}| + |b_{ii}|',
      motiv: {
        ro: 'Pe diagonală modulele se adună, pentru că semnele sunt aceleași. În afara ei, |a_ij + b_ij| este cel mult |a_ij| + |b_ij|, deci suma modulelor crește cel mult la fel de mult. Adunând cele două inegalități din definiție se obține cea a sumei.',
        en: 'On the diagonal the absolute values add up, because the signs are the same. Off the diagonal, |a_ij + b_ij| is at most |a_ij| + |b_ij|, so the sum of the absolute values grows at most as much. Adding the two inequalities of the definition gives that of the sum.',
      },
      are: [{ natura: 'dominanta' }],
    },
    {
      operatie: 'suma',
      text: {
        ro: 'Suma a două matrice strict diagonal dominante pe linii nu este, în general, strict diagonal dominantă pe linii.',
        en: 'The sum of two strictly row diagonally dominant matrices is not, in general, strictly row diagonally dominant.',
      },
      motiv: {
        ro: 'Definiția vorbește despre module, iar două elemente diagonale cu semne diferite se pot anula. Suma poate fi și singulară.',
        en: 'The definition speaks of absolute values, and two diagonal entries with different signs can cancel. The sum can even be singular.',
      },
      nuAre: { natura: 'dominanta' },
      exemplu: { A: [[2, 1], [1, 2]], B: [[-2, 0], [0, -2]], rezultat: { X: [[0, 1], [1, 0]] } },
    },
    {
      operatie: 'produs',
      text: {
        ro: 'Produsul a două matrice strict diagonal dominante pe linii nu este, în general, strict diagonal dominant pe linii.',
        en: 'The product of two strictly row diagonally dominant matrices is not, in general, strictly row diagonally dominant.',
      },
      motiv: {
        ro: 'Fiecare element al produsului este o sumă în care termenii pot avea orice semn. Pe diagonală ei se pot scădea unii din alții, iar în afara ei se pot aduna. Produsul rămâne nesingular, ca orice produs de matrice nesingulare.',
        en: 'Every entry of the product is a sum whose terms can have any sign. On the diagonal they can be subtracted from one another, and off it they can add up. The product stays nonsingular, like every product of nonsingular matrices.',
      },
      nuAre: { natura: 'dominanta' },
      exemplu: { A: [[2, -1], [1, 2]], B: [[2, -1], [1, 2]], rezultat: { X: [[3, -4], [4, 3]] } },
    },
    {
      operatie: 'produs',
      cu: { natura: 'diagonala', litera: 'D', doar: 'BA' },
      daca: [NENULA],
      text: {
        ro: 'Dacă A este strict diagonal dominantă pe linii, iar matricea diagonală D are diagonala nenulă, produsul DA este strict diagonal dominant pe linii.',
        en: 'If A is strictly row diagonally dominant and the diagonal matrix D has a nonzero diagonal, the product DA is strictly row diagonally dominant.',
      },
      formula: '(DA)_{ij} = d_i\\, a_{ij}',
      motiv: {
        ro: 'Linia i a lui DA este linia i a lui A înmulțită cu d_i. Modulul diagonal și suma celorlalte module se înmulțesc cu același număr pozitiv, |d_i|, deci rămân în aceeași ordine. Așadar ecuațiile unui sistem se pot înmulți cu orice numere nenule fără să se piardă dominanța.',
        en: 'Row i of DA is row i of A multiplied by d_i. The absolute value on the diagonal and the sum of the others are multiplied by the same positive number, |d_i|, so they stay in the same order. The equations of a system can therefore be multiplied by any nonzero numbers without losing the dominance.',
      },
      are: [{ natura: 'dominanta' }],
    },
    {
      operatie: 'produs',
      cu: { natura: 'diagonala', litera: 'D', doar: 'AB' },
      daca: [NENULA],
      text: {
        ro: 'Dacă A este strict diagonal dominantă pe linii, iar matricea diagonală D are diagonala nenulă, produsul AD nu este, în general, strict diagonal dominant pe linii.',
        en: 'If A is strictly row diagonally dominant and the diagonal matrix D has a nonzero diagonal, the product AD is not, in general, strictly row diagonally dominant.',
      },
      motiv: {
        ro: 'Coloana j a lui AD este coloana j a lui A înmulțită cu d_j, deci pe aceeași linie elementele se înmulțesc cu numere diferite, iar unul din afara diagonalei poate crește oricât. Invers, o schimbare a unităților de măsură ale necunoscutelor, care înmulțește coloanele, poate face dominantă o matrice care nu era.',
        en: 'Column j of AD is column j of A multiplied by d_j, so in the same row the entries are multiplied by different numbers, and one off the diagonal can grow without limit. Conversely, a change of the units of the unknowns, which multiplies the columns, can make dominant a matrix that was not.',
      },
      nuAre: { natura: 'dominanta' },
      exemplu: { A: [[2, 1], [1, 2]], B: [[1, 0], [0, 3]], rezultat: { X: [[2, 3], [1, 6]] } },
    },
    {
      operatie: 'inversa',
      text: {
        ro: 'O matrice strict diagonal dominantă pe linii are inversă, iar pe fiecare coloană a inversei cel mai mare element în modul este cel diagonal.',
        en: 'A strictly row diagonally dominant matrix has an inverse, and in every column of the inverse the largest entry in absolute value is the one on the diagonal.',
      },
      formula: '|(A^{-1})_{ij}| < |(A^{-1})_{jj}| \\quad (i \\ne j)',
      motiv: {
        ro: 'Coloana j a inversei este soluția sistemului Ax = e_j, unde e_j are 1 pe linia j și 0 în rest. Dacă cel mai mare modul ar fi al unei componente x_i cu i diferit de j, ecuația i, care are 0 în dreapta, ar spune că |a_ii| |x_i| este cel mult suma celorlalte |a_ik| |x_k|, deci mai mic decât |a_ii| |x_i|. Nu se poate, deci cel mai mare modul este al lui x_j și numai al lui.',
        en: 'Column j of the inverse is the solution of the system Ax = e_j, where e_j has 1 in row j and 0 elsewhere. If the largest absolute value were that of a component x_i with i different from j, equation i, which has 0 on the right, would say that |a_ii| |x_i| is at most the sum of the other |a_ik| |x_k|, so less than |a_ii| |x_i|. This is not possible, so the largest absolute value is that of x_j and only of it.',
      },
      seFace: true,
      exemplu: { A: [[2, 1], [3, 4]], rezultat: { X: [[0.8, -0.2], [-0.6, 0.4]] } },
    },
    {
      operatie: 'inversa',
      text: {
        ro: 'Inversa unei matrice strict diagonal dominante pe linii nu este, în general, strict diagonal dominantă pe linii.',
        en: 'The inverse of a strictly row diagonally dominant matrix is not, in general, strictly row diagonally dominant.',
      },
      motiv: {
        ro: 'Dominanța lui A compară între ele elementele unei coloane a inversei, nu pe cele ale unei linii, și le compară pe rând cu cel diagonal, nu cu suma lor.',
        en: 'The dominance of A compares with each other the entries of a column of the inverse, not those of a row, and it compares them one by one with the diagonal one, not their sum.',
      },
      nuAre: { natura: 'dominanta' },
      exemplu: { A: [[2, 1], [3, 4]], rezultat: { X: [[0.8, -0.2], [-0.6, 0.4]] }, text: { ro: 'Pe linia 2 a inversei, 0.4 < 0.6.', en: 'In row 2 of the inverse, 0.4 < 0.6.' } },
    },
    {
      operatie: 'G',
      text: {
        ro: 'Pe o matrice strict diagonal dominantă pe linii, eliminarea fără pivotare merge până la capăt, iar factorul U este tot strict diagonal dominant pe linii.',
        en: 'On a strictly row diagonally dominant matrix, elimination without pivoting runs to the end, and the factor U is again strictly row diagonally dominant.',
      },
      motiv: {
        ro: 'Un pas scade din linia i linia pivotului înmulțită cu un multiplicator. Ce se adună așa la suma din afara diagonalei și ce se scade din elementul diagonal nu trec împreună de modulul elementului care tocmai devine 0, pentru că linia pivotului este dominantă. Deci blocul rămas este tot dominant, pivotul următor este nenul, iar liniile lui U sunt primele linii ale acestor blocuri.',
        en: 'A step subtracts from row i the row of the pivot multiplied by a multiplier. What is added this way to the sum off the diagonal and what is subtracted from the diagonal entry do not exceed together the absolute value of the entry that has just become 0, because the row of the pivot is dominant. So the remaining block is again dominant, the next pivot is nonzero, and the rows of U are the first rows of these blocks.',
      },
      semne: ({ n, A }) => ({ S: dupaUnPas(A), m: coloana(n, (i) => A[i][0] / A[0][0]) }),
      demonstratie: [
        {
          text: {
            ro: 'De demonstrat: dacă A este strict diagonal dominantă pe linii, matricea S obținută din ea după primul pas al eliminării este tot așa, iar pe nicio linie diferența dintre modulul diagonal și suma celorlalte module nu scade.',
            en: 'To prove: if A is strictly row diagonally dominant, the matrix S obtained from it after the first step of the elimination is so too, and in no row does the difference between the absolute value on the diagonal and the sum of the others decrease.',
          },
        },
        {
          text: {
            ro: 'Pivotul a_11 este nenul, pentru că modulul lui este mai mare decât o sumă de module. Linia 1 nu se schimbă, iar din linia i, cu i de la 2 la n, se scade linia 1 înmulțită cu m_i.',
            en: 'The pivot a_11 is nonzero, because its absolute value is larger than a sum of absolute values. Row 1 does not change, and from row i, with i from 2 to n, row 1 multiplied by m_i is subtracted.',
          },
          formula: 'm_i = \\frac{a_{i1}}{a_{11}}, \\qquad s_{ij} = a_{ij} - m_i\\, a_{1j} \\quad (i = 2 : n)',
        },
        {
          text: {
            ro: 'Modulul diagonal scade cu cel mult |m_i| |a_(1i)|, iar suma modulelor din coloanele 2 : n, fără cea diagonală, crește cu cel mult |m_i| ori suma celorlalte |a_(1j)|. Împreună, diferența pierde cel mult |m_i| ori suma modulelor din afara diagonalei de pe linia 1, care este mai mică decât |a_11|.',
            en: 'The absolute value on the diagonal decreases by at most |m_i| |a_(1i)|, and the sum of the absolute values in columns 2 : n, without the diagonal one, grows by at most |m_i| times the sum of the other |a_(1j)|. Together, the difference loses at most |m_i| times the sum of the absolute values off the diagonal in row 1, which is less than |a_11|.',
          },
          formula: '|m_i| \\sum_{j=2}^{n} |a_{1j}| \\le |m_i|\\, |a_{11}| = |a_{i1}|',
        },
        {
          text: {
            ro: 'În același timp, a_i1, care era printre elementele din afara diagonalei, devine 0, deci suma scade cu |a_i1|, adică cel puțin cu pierderea de mai sus. Diferența nu scade.',
            en: 'At the same time, a_i1, which was among the entries off the diagonal, becomes 0, so the sum decreases by |a_i1|, that is at least by the loss above. The difference does not decrease.',
          },
          formula: '|s_{ii}| - \\sum_{j \\ne i} |s_{ij}| \\ge |a_{ii}| - \\sum_{j \\ne i} |a_{ij}|',
        },
        {
          text: {
            ro: 'Liniile 2 : n ale lui S au 0 în prima coloană, deci blocul rămas este strict diagonal dominant pe linii, iar raționamentul se repetă pentru el, până la ultimul pas.',
            en: 'Rows 2 : n of S have 0 in the first column, so the remaining block is strictly row diagonally dominant, and the argument repeats for it, down to the last step.',
          },
        },
      ],
      are: [{ factor: 'U', natura: 'dominanta' }],
      exemplu: { A: [[2, 1], [3, 4]], rezultat: { L: [[1, 0], [1.5, 1]], U: [[2, 1], [0, 2.5]] } },
    },
    {
      operatie: 'G',
      text: {
        ro: 'Pe o matrice strict diagonal dominantă pe linii, eliminarea fără pivotare dă un factor U ale cărui elemente sunt, în modul, mai mici decât 2M, unde M este cel mai mare modul al unui element al lui A.',
        en: 'On a strictly row diagonally dominant matrix, elimination without pivoting gives a factor U whose entries are, in absolute value, less than 2M, where M is the largest absolute value of an entry of A.',
      },
      formula: '|u_{ij}| < 2M',
      semne: ({ A }) => ({ M: Math.max(...A.flat().map(Math.abs)) }),
      motiv: {
        ro: 'Suma modulelor de pe linia i, socotită în blocul rămas, nu crește la niciun pas: iese |a_ik|, elementul care devine 0, și se adaugă cel mult modulul multiplicatorului ori suma celorlalte module de pe linia pivotului, care nu trece de |a_ik|. Deci |u_ij| este cel mult suma modulelor de pe linia i a lui A, care este mai mică decât 2|a_ii|. La o matrice oarecare, fără pivotare, elementele pot crește oricât; aici creșterea este de cel mult două ori, deci eliminarea este stabilă.',
        en: 'The sum of the absolute values in row i, counted in the remaining block, does not grow at any step: |a_ik|, the entry that becomes 0, goes out, and at most the absolute value of the multiplier times the sum of the others in the row of the pivot comes in, which does not exceed |a_ik|. So |u_ij| is at most the sum of the absolute values in row i of A, which is less than 2|a_ii|. For a general matrix, without pivoting, the entries can grow without limit; here the growth is at most two times, so elimination is stable.',
      },
      notiune: 'stabilitate',
      seFace: true,
    },
    {
      operatie: 'G',
      text: {
        ro: 'Dacă A este strict diagonal dominantă pe linii, factorul L din A = LU, fără pivotare, nu este, în general, strict diagonal dominant pe linii.',
        en: 'If A is strictly row diagonally dominant, the factor L of A = LU, without pivoting, is not, in general, strictly row diagonally dominant.',
      },
      motiv: {
        ro: 'L are pe linii multiplicatorii, iar un multiplicator este un element al unei linii împărțit la pivotul alteia. Dominanța nu leagă două linii între ele, deci el poate fi oricât de mare. Pentru că nu se pivotează, aceasta nu strică rezultatul: contează dominanța blocului rămas și a lui U, iar ea se păstrează.',
        en: 'L has the multipliers in its rows, and a multiplier is an entry of one row divided by the pivot of another. Dominance does not tie two rows to each other, so it can be as large as one likes. As there is no pivoting, this does not harm the result: what counts is the dominance of the remaining block and of U, and that is kept.',
      },
      nuAre: { factor: 'L', natura: 'dominanta' },
      exemplu: { A: [[2, 1], [3, 4]], rezultat: { L: [[1, 0], [1.5, 1]], U: [[2, 1], [0, 2.5]] } },
    },
    {
      operatie: 'GPP',
      daca: [SI_PE_COLOANE],
      valori: peAmandoua,
      text: {
        ro: 'Fie A strict diagonal dominantă pe linii. Dacă, în plus, A este strict diagonal dominantă și pe coloane, eliminarea cu pivotare parțială nu schimbă nicio linie: P este matricea unitate, iar factorul U este strict diagonal dominant pe linii.',
        en: 'Let A be strictly row diagonally dominant. If, in addition, A is strictly diagonally dominant by columns too, elimination with partial pivoting swaps no row: P is the identity matrix, and the factor U is strictly row diagonally dominant.',
      },
      formula: 'P = I',
      motiv: {
        ro: 'Pe prima coloană, a_11 este mai mare în modul decât suma celorlalte, deci este chiar pivotul ales. Blocul rămas după pas este dominant pe linii și, prin același calcul făcut pe coloane, dominant și pe coloane, deci la fiecare pas se întâmplă la fel. Eliminarea este atunci cea fără pivotare. O matrice simetrică și dominantă pe linii este dominantă și pe coloane, deci este în acest caz.',
        en: 'In the first column, a_11 is larger in absolute value than the sum of the others, so it is the pivot chosen. The block that remains after the step is dominant by rows and, by the same computation done on columns, dominant by columns too, so the same happens at every step. The elimination is then the one without pivoting. A symmetric matrix that is dominant by rows is dominant by columns too, so it is in this case.',
      },
      are: [{ factor: 'U', natura: 'dominanta' }],
      exemplu: { A: [[4, 1], [2, 3]], rezultat: { P: [[1, 0], [0, 1]], L: [[1, 0], [0.5, 1]], U: [[4, 1], [0, 2.5]] } },
      sursa: [{ doc: 'carte', loc: 'Problema 2.3', pentru: { ro: 'La dominanța pe coloane', en: 'For dominance by columns' } }],
    },
    {
      operatie: 'GPP',
      text: {
        ro: 'Dacă A este strict diagonal dominantă pe linii, factorul U din PA = LU, cu pivotare parțială, nu este, în general, strict diagonal dominant pe linii.',
        en: 'If A is strictly row diagonally dominant, the factor U of PA = LU, with partial pivoting, is not, in general, strictly row diagonally dominant.',
      },
      motiv: {
        ro: 'Dominanța pe linii nu spune nimic despre o coloană: sub pivot poate fi un element mai mare decât el. Pivotarea parțială aduce atunci sus linia lui, iar elementul mare al acestei linii, cel care era pe diagonală, ajunge în afara ei. Pivotarea nu este necesară aici: fără ea eliminarea merge până la capăt și păstrează dominanța.',
        en: 'Dominance by rows says nothing about a column: below the pivot there can be an entry larger than it. Partial pivoting then brings its row up, and the large entry of this row, the one that was on the diagonal, ends up off it. Pivoting is not needed here: without it the elimination runs to the end and keeps the dominance.',
      },
      nuAre: { factor: 'U', natura: 'dominanta' },
      exemplu: { A: [[2, 1], [3, 4]], rezultat: { P: [[0, 1], [1, 0]], L: [[1, 0], [2 / 3, 1]], U: [[3, 4], [0, -5 / 3]] } },
    },
    {
      operatie: 'GPP',
      daca: [SI_PE_COLOANE],
      valori: peAmandoua,
      text: {
        ro: 'Fie A strict diagonal dominantă pe linii. Nici atunci când, în plus, A este strict diagonal dominantă și pe coloane, factorul L din PA = LU, cu pivotare parțială, nu este, în general, strict diagonal dominant pe linii.',
        en: 'Let A be strictly row diagonally dominant. Even when, in addition, A is strictly diagonally dominant by columns too, the factor L of PA = LU, with partial pivoting, is not, in general, strictly row diagonally dominant.',
      },
      motiv: {
        ro: 'L este atunci dominantă pe coloane: suma modulelor multiplicatorilor de pe o coloană este sub 1. Pe o linie se adună însă multiplicatori din coloane diferite, iar suma lor poate trece de 1.',
        en: 'L is then dominant by columns: the sum of the absolute values of the multipliers in a column is below 1. In a row, however, multipliers of different columns add up, and their sum can exceed 1.',
      },
      nuAre: { factor: 'L', natura: 'dominanta' },
      exemplu: { A: [[5, 0, 4], [0, 5, 4], [4, 4, 9]], rezultat: { P: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], L: [[1, 0, 0], [0, 1, 0], [0.8, 0.8, 1]], U: [[5, 0, 4], [0, 5, 4], [0, 0, 2.6]] } },
    },
    {
      operatie: 'ldlt',
      daca: ['simetrica'],
      valori: simetrice(false),
      text: {
        ro: 'Dacă A este strict diagonal dominantă pe linii și simetrică, atunci A = LDLᵀ, cu L inferior triunghiulară, cu 1 pe diagonală, și D diagonală și nesingulară, iar Lᵀ este strict diagonal dominantă pe linii.',
        en: 'If A is strictly row diagonally dominant and symmetric, then A = LDLᵀ, with L lower triangular, with 1 on the diagonal, and D diagonal and nonsingular, and Lᵀ is strictly row diagonally dominant.',
      },
      motiv: {
        ro: 'Eliminarea fără pivotare merge până la capăt, cu pivoți nenuli, iar la o matrice simetrică U = DLᵀ. Linia k a lui Lᵀ este deci linia k a lui U împărțită la pivotul ei, iar U este strict diagonal dominantă pe linii; împărțirea unei linii la un număr nenul nu schimbă dominanța.',
        en: 'Elimination without pivoting runs to the end, with nonzero pivots, and for a symmetric matrix U = DLᵀ. Row k of Lᵀ is therefore row k of U divided by its pivot, and U is strictly row diagonally dominant; dividing a row by a nonzero number does not change the dominance.',
      },
      notiune: 'ldlt',
      are: [{ factor: 'L', natura: 'inferior' }, { factor: 'L', natura: 'triunghiularaUnitate' }, { factor: 'D', natura: 'diagonala' }, { factor: 'D', natura: 'nesingulara' }],
      proba: ({ da: { L } }) => !nuAre('dominanta', transpusa(L!)),
    },
    {
      operatie: 'ldlt',
      daca: ['simetrica'],
      valori: simetrice(false),
      text: {
        ro: 'Dacă A este strict diagonal dominantă pe linii și simetrică, factorul L din A = LDLᵀ nu este, în general, strict diagonal dominant pe linii.',
        en: 'If A is strictly row diagonally dominant and symmetric, the factor L of A = LDLᵀ is not, in general, strictly row diagonally dominant.',
      },
      motiv: {
        ro: 'L este dominantă pe coloane, nu pe linii. Fiecare element de sub diagonala lui L este mai mic decât 1 în modul, dar pe o linie se adună elemente din coloane diferite, iar suma lor poate trece de 1. La ordinul 2 pe linia a doua este unul singur, deci acolo nu se întâmplă.',
        en: 'L is dominant by columns, not by rows. Every entry below the diagonal of L is less than 1 in absolute value, but in a row entries of different columns add up, and their sum can exceed 1. At order 2 the second row has a single one, so there it does not happen.',
      },
      nuAre: { factor: 'L', natura: 'dominanta' },
      exemplu: { A: [[5, 0, 4], [0, 5, 4], [4, 4, 9]], rezultat: { L: [[1, 0, 0], [0, 1, 0], [0.8, 0.8, 1]], D: [[5, 0, 0], [0, 5, 0], [0, 0, 2.6]] } },
    },
    {
      operatie: 'cholesky',
      daca: ['simetrica', DIAGONALA_POZITIVA],
      valori: simetrice(true),
      text: {
        ro: 'Dacă A este strict diagonal dominantă pe linii și simetrică, iar toate elementele diagonale sunt pozitive, are o factorizare Cholesky A = LLᵀ, cu L inferior triunghiulară, iar Lᵀ este strict diagonal dominantă pe linii.',
        en: 'If A is strictly row diagonally dominant and symmetric, and all the diagonal entries are positive, it has a Cholesky factorization A = LLᵀ, with L lower triangular, and Lᵀ is strictly row diagonally dominant.',
      },
      motiv: {
        ro: 'O astfel de matrice este pozitiv definită, deci factorizarea există. L este factorul din A = LDLᵀ, cu D diagonală, după ce coloana k se înmulțește cu √d_k; linia k a lui Lᵀ se înmulțește deci cu același număr pozitiv, ceea ce nu schimbă dominanța.',
        en: 'Such a matrix is positive definite, so the factorization exists. L is the factor of A = LDLᵀ, with D diagonal, after column k is multiplied by √d_k; row k of Lᵀ is therefore multiplied by the same positive number, which does not change the dominance.',
      },
      notiune: 'cholesky',
      are: [{ factor: 'L', natura: 'inferior' }],
      proba: ({ da: { L } }) => !nuAre('dominanta', transpusa(L!)),
    },
    {
      operatie: 'cholesky',
      daca: ['spd'],
      valori: simetrice(true),
      text: {
        ro: 'Dacă A este strict diagonal dominantă pe linii, simetrică și pozitiv definită, factorul Cholesky L din A = LLᵀ nu este, în general, strict diagonal dominant pe linii.',
        en: 'If A is strictly row diagonally dominant, symmetric and positive definite, the Cholesky factor L of A = LLᵀ is not, in general, strictly row diagonally dominant.',
      },
      motiv: {
        ro: 'Dominant pe linii este Lᵀ, deci L este dominant pe coloane. Pe linia i a lui L sunt elemente din coloane diferite, iar elementul diagonal l_ii poate fi mic: pătratul lui este ce rămâne din a_ii după ce se scad pătratele celorlalte.',
        en: 'It is Lᵀ that is dominant by rows, so L is dominant by columns. Row i of L has entries of different columns, and the diagonal entry l_ii can be small: its square is what is left of a_ii after the squares of the others are subtracted.',
      },
      nuAre: { factor: 'L', natura: 'dominanta' },
      exemplu: { A: [[25, 20], [20, 25]], rezultat: { L: [[5, 0], [4, 3]] } },
    },
    {
      operatie: 'qr',
      text: {
        ro: 'Dacă A este strict diagonal dominantă pe linii, factorul R din A = QR nu este, în general, strict diagonal dominant pe linii.',
        en: 'If A is strictly row diagonally dominant, the factor R of A = QR is not, in general, strictly row diagonally dominant.',
      },
      motiv: {
        ro: 'r_11 este, până la semn, lungimea primei coloane a lui A, iar r_(1j) este produsul scalar al coloanei j cu direcția primei coloane. Amândouă țin de coloane, despre care dominanța pe linii nu spune nimic: o a doua coloană mai lungă și aproape paralelă cu prima dă un r_12 mai mare în modul decât r_11.',
        en: 'r_11 is, up to its sign, the length of the first column of A, and r_(1j) is the scalar product of column j with the direction of the first column. Both depend on columns, about which dominance by rows says nothing: a second column that is longer and almost parallel to the first gives an r_12 larger in absolute value than r_11.',
      },
      nuAre: { factor: 'R', natura: 'dominanta' },
      exemplu: { A: ROTITA.A, rezultat: { Q: ROTITA.Q, R: ROTITA.R } },
    },
    {
      operatie: 'pasQR',
      text: {
        ro: 'Dacă A este strict diagonal dominantă pe linii, matricea RQ dată de un pas QR (A = QR, apoi RQ) nu este, în general, strict diagonal dominantă pe linii.',
        en: 'If A is strictly row diagonally dominant, the matrix RQ given by a QR step (A = QR, then RQ) is not, in general, strictly row diagonally dominant.',
      },
      motiv: {
        ro: 'RQ = QᵀAQ are aceleași valori proprii ca A, deci rămâne nesingulară. Dominanța este însă o însușire a elementelor, nu a valorilor proprii, iar înmulțirea cu Qᵀ și cu Q amestecă liniile și coloanele.',
        en: 'RQ = QᵀAQ has the same eigenvalues as A, so it stays nonsingular. Dominance, however, is a property of the entries, not of the eigenvalues, and the multiplication by Qᵀ and by Q mixes the rows and the columns.',
      },
      nuAre: { natura: 'dominanta' },
      exemplu: { A: ROTITA.A, rezultat: { X: [[7.16, -0.88], [1.12, 0.84]] }, text: { ro: 'Pe linia 2, 0.84 < 1.12.', en: 'In row 2, 0.84 < 1.12.' } },
    },
  ],
  faraAfirmatie: {},

  fapte: [
    {
      ce: 'determinant',
      text: {
        ro: 'Determinantul unei matrice strict diagonal dominante pe linii este nenul: modulul lui este cel puțin produsul diferențelor dintre modulul diagonal și suma celorlalte module, câte una pentru fiecare linie.',
        en: 'The determinant of a strictly row diagonally dominant matrix is nonzero: its absolute value is at least the product of the differences between the absolute value on the diagonal and the sum of the others, one for every row.',
      },
      formula: '|\\det A| \\ge \\prod_{i=1}^{n} \\left(|a_{ii}| - \\sum_{j \\ne i} |a_{ij}|\\right) > 0',
      motiv: {
        ro: 'Determinantul este produsul pivoților eliminării fără pivotare. În timpul eliminării diferența de pe o linie nu scade, iar modulul pivotului este cel puțin diferența de pe linia lui.',
        en: 'The determinant is the product of the pivots of elimination without pivoting. During the elimination the difference in a row does not decrease, and the absolute value of the pivot is at least the difference in its row.',
      },
    },
    {
      ce: 'norma',
      text: {
        ro: 'Pentru o matrice strict diagonal dominantă pe linii, norma ∞ a inversei este cel mult 1/δ, unde δ este cea mai mică diferență, pe o linie, dintre modulul diagonal și suma celorlalte module.',
        en: 'For a strictly row diagonally dominant matrix, norm ∞ of the inverse is at most 1/δ, where δ is the smallest difference, in a row, between the absolute value on the diagonal and the sum of the others.',
      },
      motiv: {
        ro: 'Fie Ax = b și x_i componenta cea mai mare în modul. Din ecuația i, |b_i| este cel puțin |a_ii| |x_i| minus suma celorlalte |a_ij| |x_j|, deci cel puțin δ|x_i|. Așadar cea mai mare componentă a soluției este cel mult 1/δ ori cea mai mare a lui b, oricare ar fi b. Un sistem este deci bine condiționat când δ nu este mic față de elementele lui A.',
        en: 'Let Ax = b and let x_i be the component largest in absolute value. From equation i, |b_i| is at least |a_ii| |x_i| minus the sum of the other |a_ij| |x_j|, so at least δ|x_i|. Hence the largest component of the solution is at most 1/δ times the largest of b, whatever b is. A system is therefore well conditioned when δ is not small compared with the entries of A.',
      },
      notiune: 'conditionare',
      proba: (A) => {
        const delta = Math.min(...A.map((_, i) => rezerva(A, i)))
        return delta > 0 && normaInf(calculeaza('inversa', A)!.X!) <= (1 / delta) * (1 + 1e-9)
      },
    },
    {
      ce: 'valoriProprii',
      text: {
        ro: 'O matrice strict diagonal dominantă pe linii nu are valoarea proprie 0, iar dacă toate elementele ei diagonale sunt pozitive, toate valorile ei proprii au partea reală pozitivă.',
        en: 'A strictly row diagonally dominant matrix does not have the eigenvalue 0, and if all its diagonal entries are positive, all its eigenvalues have a positive real part.',
      },
      motiv: {
        ro: 'Fiecare valoare proprie se află în cel puțin un disc din planul complex cu centrul într-un a_ii și cu raza egală cu suma celorlalte module de pe linia i. Raza este mai mică decât |a_ii|, deci niciun disc nu conține 0, iar când a_ii este pozitiv tot discul este în dreapta axei imaginare.',
        en: 'Every eigenvalue lies in at least one disc of the complex plane with the centre at some a_ii and with the radius equal to the sum of the other absolute values in row i. The radius is smaller than |a_ii|, so no disc contains 0, and when a_ii is positive the whole disc is to the right of the imaginary axis.',
      },
      notiune: 'gershgorin',
      sursa: [{ doc: 'carte', loc: 'Problema 4.38' }],
      // Cu liniile înmulțite cu semnul lui a_ii, diagonala este pozitivă. Dacă norma lui I − tA este sub 1, toate numerele
      // 1 − tλ au modulul sub 1, deci fiecare λ are partea reală pozitivă.
      proba: (A) => {
        const t = 1 / Math.max(...A.map((l, i) => Math.abs(l[i])))
        return determinant(A) !== 0 && normaInf(A.map((l, i) => l.map((x, j) => (i === j ? 1 : 0) - t * Math.sign(l[i]) * x))) < 1
      },
    },
    {
      ce: 'sistem',
      text: {
        ro: 'Pentru un sistem Ax = b cu A strict diagonal dominantă pe linii, metodele Jacobi și Gauss-Seidel converg din orice pornire: la fiecare iterație, cea mai mare eroare în modul a unei componente se înmulțește cu cel mult q, unde q < 1 este cel mai mare raport, pe o linie, dintre suma celorlalte module și modulul diagonal.',
        en: 'For a system Ax = b with A strictly row diagonally dominant, the Jacobi and Gauss-Seidel methods converge from any start: at every iteration, the largest error in absolute value of a component is multiplied by at most q, where q < 1 is the largest ratio, in a row, between the sum of the others and the absolute value on the diagonal.',
      },
      motiv: {
        ro: 'La Jacobi, eroarea nouă a componentei i este suma erorilor celorlalte componente înmulțite cu −a_ij/a_ii, deci modulul ei este cel mult q ori cea mai mare eroare. La Gauss-Seidel o parte dintre erori sunt deja cele noi, care nu sunt mai mari. Cu cât dominanța este mai puternică, cu atât q este mai mic și convergența mai rapidă.',
        en: 'For Jacobi, the new error of component i is the sum of the errors of the other components multiplied by −a_ij/a_ii, so its absolute value is at most q times the largest error. For Gauss-Seidel some of the errors are already the new ones, which are not larger. The stronger the dominance, the smaller q is and the faster the convergence.',
      },
      notiune: 'diagonal_dominanta',
      sursa: [
        { doc: 'slide', curs: 'III', titlu: 'Metoda Jacobi' },
        { doc: 'slide', curs: 'III', titlu: 'Metoda Gauss-Seidel' },
      ],
      proba: (A) => {
        const q = Math.max(...A.map((l, i) => sumaCelorlalte(l, i) / Math.abs(l[i])))
        return q < 1 && (['jacobi', 'gs'] as const).every((metoda) => normaInf(matriceIteratie(A, metoda)) <= q + 1e-9)
      },
    },
    {
      ce: 'sistem',
      text: {
        ro: 'Un sistem Ax = b cu A strict diagonal dominantă pe linii se rezolvă prin eliminare fără pivotare, cu algoritmul S_G: triangularizarea cere tot ≈ 2n³/3 flopi, ca la algoritmul S_GPP, dar fără cele ≈ n²/2 comparații și fără interschimbări.',
        en: 'A system Ax = b with A strictly row diagonally dominant is solved by elimination without pivoting, with algorithm S_G: the triangularization still takes ≈ 2n³/3 flops, as in algorithm S_GPP, but without the ≈ n²/2 comparisons and without swaps.',
      },
      motiv: {
        ro: 'Toți pivoții sunt nenuli, iar elementele nu cresc de mai mult de două ori, deci nu este nimic de câștigat dintr-o interschimbare. Când A are multe zerouri, câștigul este mai mare: fără interschimbări zerourile din afara unei benzi rămân la locul lor.',
        en: 'All the pivots are nonzero, and the entries do not grow more than two times, so there is nothing to gain from a swap. When A has many zeros the gain is larger: without swaps the zeros outside a band stay in place.',
      },
      numere: {
        '2n³/3': (n) => suma(1, n - 1, (k) => n - k + suma(k + 1, n, () => suma(k + 1, n, () => 1 + 1))),
        'n²/2': (n) => suma(1, n - 1, (k) => suma(k + 1, n, () => 1)),
      },
    },
    {
      ce: 'altul',
      titlu: { ro: 'Legătura cu matricele pozitiv definite', en: 'The link with positive definite matrices' },
      daca: ['simetrica', DIAGONALA_POZITIVA],
      valori: simetrice(true),
      text: {
        ro: 'Dacă A este strict diagonal dominantă pe linii și simetrică, iar toate elementele diagonale sunt pozitive, A este pozitiv definită.',
        en: 'If A is strictly row diagonally dominant and symmetric, and all the diagonal entries are positive, A is positive definite.',
      },
      formula: 'x^T A\\, x \\ge \\sum_{i=1}^{n} \\left(a_{ii} - \\sum_{j \\ne i} |a_{ij}|\\right) x_i^2',
      semne: ({ n }) => ({ x: coloana(n, (i) => [2, -1, 3, 1, -4][i % 5]) }),
      motiv: {
        ro: 'În xᵀAx, perechea (i, j) aduce 2a_ij x_i x_j, care este cel puțin −|a_ij|(x_i² + x_j²). Adunând peste toate perechile, x_i² rămâne înmulțit cu a_ii minus suma celorlalte |a_ij| de pe linia i, un număr pozitiv. Invers nu este adevărat: [1 2; 2 5] este pozitiv definită, dar pe linia 1 are 1 < 2.',
        en: 'In xᵀAx, the pair (i, j) brings 2a_ij x_i x_j, which is at least −|a_ij|(x_i² + x_j²). Adding over all the pairs, x_i² is left multiplied by a_ii minus the sum of the other |a_ij| of row i, a positive number. The converse is not true: [1 2; 2 5] is positive definite, but in row 1 it has 1 < 2.',
      },
      sursa: [{ doc: 'carte', loc: 'Problema 4.38' }],
      proba: (A) => are('spd', A),
    },
    {
      ce: 'altul',
      titlu: { ro: 'Dominanța pe coloane', en: 'Dominance by columns' },
      text: {
        ro: 'O matrice este strict diagonal dominantă pe coloane când transpusa ei este strict diagonal dominantă pe linii. Și ea este nesingulară, iar eliminarea cu pivotare parțială nu schimbă pe ea nicio linie și are toți multiplicatorii mai mici decât 1 în modul.',
        en: 'A matrix is strictly diagonally dominant by columns when its transpose is strictly row diagonally dominant. It is nonsingular too, and elimination with partial pivoting swaps no row on it and has all the multipliers less than 1 in absolute value.',
      },
      motiv: {
        ro: 'Determinantul este cel al transpusei. Primul element al primei coloane este mai mare în modul decât suma celorlalte, deci el este pivotul, iar suma modulelor multiplicatorilor este mai mică decât 1. Pe coloana j, pasul adaugă la celelalte module cel mult |a_(1j)| ori suma celorlalți multiplicatori, dar scoate din ele chiar |a_(1j)|: blocul rămas este tot dominant pe coloane, iar raționamentul se repetă. Și metodele Jacobi și Gauss-Seidel converg pentru ea: o valoare proprie λ a matricei erorii, cu |λ| ≥ 1, ar face singulară matricea care rezultă înmulțind cu λ diagonala, la Jacobi, sau diagonala și ce este sub ea, la Gauss-Seidel, dar și aceasta este dominantă pe coloane.',
        en: 'The determinant is that of the transpose. The first entry of the first column is larger in absolute value than the sum of the others, so it is the pivot, and the sum of the absolute values of the multipliers is less than 1. In column j, the step adds to the other absolute values at most |a_(1j)| times the sum of the other multipliers, but it takes out of them |a_(1j)| itself: the remaining block is again dominant by columns, and the argument repeats. The Jacobi and Gauss-Seidel methods converge for it too: an eigenvalue λ of the error matrix, with |λ| ≥ 1, would make singular the matrix obtained by multiplying by λ the diagonal, for Jacobi, or the diagonal and what is below it, for Gauss-Seidel, but this one is dominant by columns too.',
      },
      sursa: [{ doc: 'carte', loc: 'Problema 2.3' }],
      proba: (A) => {
        const { P, L } = calculeaza('GPP', transpusa(A)) ?? {}
        return are('dominanta', A) && !!P && P.every((l, i) => l[i] === 1) && L!.every((l, i) => l.every((x, j) => j >= i || Math.abs(x) < 1))
      },
    },
  ],
}

export default tip

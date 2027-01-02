import { matrice, oarecare, semn, sumaCelorlalte, type Rnd } from '../naturi/_comun'
import { are, matriceIteratie } from '../natura'
import type { Conditie, Matrice, TipMatrice } from './_forma'
import { calculeaza, determinant } from './_operatii'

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
// A sau, când dominanța este doar pe coloane, transpusa ei: una dominantă pe linii
const peLinii = (A: Matrice): Matrice => (are('dominanta', A) ? A : transpusa(A))
// pe fiecare linie, elementul diagonal este cel mai mare în modul
const diagonalaMare = (A: Matrice): boolean => A.every((l, i) => l.every((x, j) => i === j || Math.abs(x) < Math.abs(l[i])))

// Simetrice și dominante; cu `pozitiva`, cu diagonala pozitivă.
const simetrice = (pozitiva: boolean) => (n: number, rnd: Rnd): [Matrice] => {
  const M = matrice(n, n, () => oarecare(rnd))
  const S = M.map((l, i) => l.map((x, j) => (j > i ? M[j][i] : x)))
  return [S.map((l, i) => l.map((x, j) => (i === j ? (pozitiva ? 1 : semn(rnd)) * (sumaCelorlalte(l, i) + 1) : x)))]
}
// matricea întreagă după primul pas al eliminării
const dupaUnPas = (A: Matrice): Matrice => A.map((l, i) => (i === 0 ? l : l.map((x, j) => (j === 0 ? 0 : x - (l[0] / A[0][0]) * A[0][j]))))
const primulPas = ({ n, A }: { n: number; A: Matrice }) => ({ S: dupaUnPas(A), m: coloana(n, (i) => A[i][0] / A[0][0]) })

const ACELASI_FEL_SI_SEMN: Conditie = {
  spus: { ro: 'A și B sunt dominante amândouă pe linii sau amândouă pe coloane, iar a_ii și b_ii au același semn pentru fiecare i', en: 'A and B are dominant both by rows or both by columns, and a_ii and b_ii have the same sign for every i' },
  tine: (A, B) => ['dominanta', 'dominantaColoane'].some((fel) => are(fel, A) && are(fel, B!)) && A.every((l, i) => l[i] * B![i][i] > 0),
}
const NENULA: Conditie = { spus: { ro: 'D are diagonala nenulă', en: 'D has a nonzero diagonal' }, tine: (_, D) => are('diagonalaNenula', D!) }
const DIAGONALA_POZITIVA: Conditie = { spus: { ro: 'toate elementele diagonale sunt pozitive', en: 'all the diagonal entries are positive' }, tine: (A) => A.every((l, i) => l[i] > 0) }

// O iterație pornită cu eroarea e, pe coloane: f este eroarea nouă la Jacobi, g la Gauss-Seidel; p_j și s_j sunt sumele modulelor
// de sub diagonală și de deasupra ei, iar q cel mai mare raport dintre p_j + s_j și |a_jj|.
function oIteratie({ n, A }: { n: number; A: Matrice }) {
  const e = coloana(n, (i) => [2, -1, 3, 1, -4][i % 5])
  const ori = (B: Matrice) => B.map((l) => [l.reduce((s, x, j) => s + x * e[j][0], 0)])
  const p = coloana(n, (j) => A.reduce((s, l, i) => s + (i > j ? Math.abs(l[j]) : 0), 0))
  const s = coloana(n, (j) => A.reduce((t, l, i) => t + (i < j ? Math.abs(l[j]) : 0), 0))
  return { e, f: ori(matriceIteratie(A, 'jacobi')), g: ori(matriceIteratie(A, 'gs')), p, s, q: Math.max(...A.map((l, j) => (p[j][0] + s[j][0]) / Math.abs(l[j]))) }
}

// Una dominantă pe linii, cu prima coloană de lungime 5: factorii QR ies cu zecimale puține.
const PE_LINII_5 = { A: [[3, 2], [4, 5]], Q: [[0.6, -0.8], [0.8, 0.6]], R: [[5, 5.2], [0, 1.4]] }
// Una dominantă și pe linii, și pe coloane, a cărei RQ nu este în niciun fel.
const DUPA_PASUL_QR = { A: [[4, 0], [3, -5]], RQ: [[2.2, 5.4], [2.4, -3.2]] }

const tip: TipMatrice = {
  id: 'dominanta',
  ordine: 100,
  titlu: { ro: 'Matrice strict diagonal dominantă', en: 'Strictly diagonally dominant matrix' },
  definitie: {
    ro: 'Pe linii sau pe coloane, fiecare modul diagonal este mai mare decât suma celorlalte.',
    en: 'By rows or by columns, every diagonal absolute value exceeds the sum of the others.',
  },
  naturi: ['dominanta', 'dominantaColoane'],
  tipul: ['dominanta', 'dominantaColoane'],
  feluri: {
    dominanta: { ro: 'linii', en: 'row' },
    dominantaColoane: { ro: 'coloane', en: 'column' },
  },
  confirmare: {
    dominanta: {
      ro: '{0} este strict diagonal dominantă pe linii: pe fiecare linie, modulul elementului diagonal este mai mare decât suma modulelor celorlalte.',
      en: '{0} is strictly row diagonally dominant: in every row, the absolute value of the diagonal entry is larger than the sum of the absolute values of the others.',
    },
    dominantaColoane: {
      ro: '{0} este strict diagonal dominantă pe coloane: pe fiecare coloană, modulul elementului diagonal este mai mare decât suma modulelor celorlalte.',
      en: '{0} is strictly column diagonally dominant: in every column, the absolute value of the diagonal entry is larger than the sum of the absolute values of the others.',
    },
  },
  litere: { A: 'A', B: 'B' },
  notatie: {
    ro: 'A și B sunt matrice strict diagonal dominante de ordin n, cu elementele a_ij și b_ij numere reale. A este strict diagonal dominantă pe linii când, pe fiecare linie i, |a_ii| este mai mare decât suma modulelor |a_ij| cu j diferit de i, și strict diagonal dominantă pe coloane când, pe fiecare coloană j, |a_jj| este mai mare decât suma modulelor |a_ij| cu i diferit de j. Este de tipul acesta când are măcar una dintre cele două însușiri. "Strict" înseamnă că o egalitate nu ajunge. A[k] este submatricea lider principală de ordin k, din primele k linii și k coloane ale lui A, iar I este matricea unitate.',
    en: 'A and B are strictly diagonally dominant matrices of order n, whose entries a_ij and b_ij are real numbers. A is strictly row diagonally dominant when, in every row i, |a_ii| is larger than the sum of the absolute values |a_ij| with j different from i, and strictly column diagonally dominant when, in every column j, |a_jj| is larger than the sum of the absolute values |a_ij| with i different from j. It is of this type when it has at least one of the two properties. "Strictly" means that an equality is not enough. A[k] is the leading principal submatrix of order k, made of the first k rows and k columns of A, and I is the identity matrix.',
  },
  rost: {
    ro: 'Dominanța se vede direct pe elemente, cu câteva adunări, și din ea rezultă multe, atât la cea pe linii, cât și la cea pe coloane: matricea este nesingulară, eliminarea merge fără pivotare, iar metodele Jacobi și Gauss-Seidel converg din orice pornire. Pe linii apare când, în fiecare ecuație, necunoscuta cu același număr ca ecuația cântărește mai mult decât toate celelalte la un loc. Un exemplu este ecuația −u\'\' + u = f, cu f dată, în care se caută funcția u și se știu valorile ei la capetele unui interval. Intervalul se împarte în părți egale de lungime h, iar necunoscuta x_i aproximează valoarea lui u în al i-lea punct dintre capete. Derivata a doua se înlocuiește acolo cu (x_(i−1) − 2x_i + x_(i+1))/h². Înmulțită cu h², ecuația i devine −x_(i−1) + (2 + h²)x_i − x_(i+1) = h² f_i, unde f_i este valoarea lui f în același punct, iar valorile știute de la capete trec în membrul drept. Pe fiecare linie, 2 + h² > 1 + 1. Fără termenul u, pe diagonală rămâne 2: când sunt cel puțin trei necunoscute, pe liniile din mijloc este doar egalitate, deci matricea nu mai este strict dominantă, dar este simetrică și pozitiv definită. Pe coloane apare la probabilități: dacă E are elemente cel puțin egale cu 0 și suma 1 pe fiecare coloană, iar 0 < c < 1, matricea I − cE este strict diagonal dominantă pe coloane, pentru că pe coloana j elementul diagonal, 1 − c · e_jj, întrece suma celorlalte module, c · (1 − e_jj), cu 1 − c. Condiția este suficientă, nu și necesară: multe matrice care nu sunt dominante au și ele aceste însușiri.',
    en: 'Dominance is seen directly on the entries, with a few additions, and much follows from it, for the one by rows as for the one by columns: the matrix is nonsingular, elimination runs without pivoting, and the Jacobi and Gauss-Seidel methods converge from any start. By rows it arises when, in every equation, the unknown with the same number as the equation weighs more than all the others together. An example is the equation −u\'\' + u = f, with f given, in which the function u is sought and its values at the ends of an interval are known. The interval is split into equal parts of length h, and the unknown x_i approximates the value of u at the i-th point between the ends. The second derivative is replaced there by (x_(i−1) − 2x_i + x_(i+1))/h². Multiplied by h², equation i becomes −x_(i−1) + (2 + h²)x_i − x_(i+1) = h² f_i, where f_i is the value of f at the same point, and the known values at the ends go to the right-hand side. In every row, 2 + h² > 1 + 1. Without the term u, the diagonal is left with 2: when there are at least three unknowns, in the middle rows there is only equality, so the matrix is no longer strictly dominant, but it is symmetric and positive definite. By columns it arises with probabilities: if E has entries at least equal to 0 and the sum 1 in every column, and 0 < c < 1, the matrix I − cE is strictly column diagonally dominant, because in column j the diagonal entry, 1 − c · e_jj, exceeds the sum of the other absolute values, c · (1 − e_jj), by 1 − c. The condition is sufficient, not necessary: many matrices that are not dominant have these properties too.',
  },
  notiuni: ['jacobi', 'gauss_seidel', 'gershgorin', 'stabilitate', 'pivot', 'lider', 'stocastica', 'rezolvitori'],

  afirmatii: [
    {
      operatie: 'transpusa',
      text: {
        ro: 'Transpusa unei matrice strict diagonal dominante pe linii este strict diagonal dominantă pe coloane, iar transpusa uneia strict diagonal dominante pe coloane este strict diagonal dominantă pe linii.',
        en: 'The transpose of a strictly row diagonally dominant matrix is strictly column diagonally dominant, and the transpose of a strictly column diagonally dominant one is strictly row diagonally dominant.',
      },
      motiv: {
        ro: 'Coloanele transpusei sunt liniile lui A, iar elementele diagonale rămân pe loc, deci aceleași sume se compară cu aceleași elemente. O matrice simetrică este egală cu transpusa ei, deci la ea dominanța pe linii și cea pe coloane sunt același lucru.',
        en: 'The columns of the transpose are the rows of A, and the diagonal entries stay in place, so the same sums are compared with the same entries. A symmetric matrix is equal to its transpose, so for it dominance by rows and dominance by columns are the same thing.',
      },
      are: [{ din: 'dominanta', natura: 'dominantaColoane' }, { din: 'dominantaColoane', natura: 'dominanta' }],
      exemplu: {
        A: [[2, 1], [3, 4]],
        rezultat: { X: [[2, 3], [1, 4]] },
        text: { ro: 'A este dominantă pe linii, dar nu și pe coloane: pe coloana 1, 2 < 3. La transpusă este invers.', en: 'A is dominant by rows, but not by columns: in column 1, 2 < 3. For the transpose it is the other way round.' },
      },
    },
    {
      operatie: 'suma',
      daca: [ACELASI_FEL_SI_SEMN],
      text: {
        ro: 'Dacă A și B sunt dominante amândouă pe linii sau amândouă pe coloane, iar a_ii și b_ii au același semn pentru fiecare i, suma lor este dominantă în același fel: cea a două matrice strict diagonal dominante pe linii este strict diagonal dominantă pe linii, iar cea a două matrice strict diagonal dominante pe coloane este strict diagonal dominantă pe coloane.',
        en: 'If A and B are dominant both by rows or both by columns, and a_ii and b_ii have the same sign for every i, their sum is dominant in the same way: that of two strictly row diagonally dominant matrices is strictly row diagonally dominant, and that of two strictly column diagonally dominant matrices is strictly column diagonally dominant.',
      },
      formula: '|a_{ii} + b_{ii}| = |a_{ii}| + |b_{ii}|',
      motiv: {
        ro: 'Pe diagonală modulele se adună, pentru că semnele sunt aceleași. În afara ei, |a_ij + b_ij| este cel mult |a_ij| + |b_ij|, deci suma modulelor din afara diagonalei, pe o linie sau pe o coloană, este cel mult cât cele două sume de la A și de la B la un loc. Inegalitatea sumei rezultă deci adunând-o pe a lui A cu a lui B.',
        en: 'On the diagonal the absolute values add up, because the signs are the same. Off it, |a_ij + b_ij| is at most |a_ij| + |b_ij|, so the sum of the absolute values off the diagonal, in a row or in a column, is at most the two sums of A and of B put together. The inequality of the sum therefore follows by adding that of A and that of B.',
      },
      are: [{ din: 'dominanta', natura: 'dominanta' }, { din: 'dominantaColoane', natura: 'dominantaColoane' }],
      exemplu: { A: [[2, 1], [3, 4]], B: [[3, -2], [0, 1]], rezultat: { X: [[5, -1], [3, 5]] } },
    },
    {
      operatie: 'suma',
      text: {
        ro: 'Suma a două matrice strict diagonal dominante, pe linii sau pe coloane, nu este, în general, nesingulară, deci nici strict diagonal dominantă.',
        en: 'The sum of two strictly diagonally dominant matrices, by rows or by columns, is not, in general, nonsingular, hence not strictly diagonally dominant either.',
      },
      motiv: {
        ro: 'Definiția vorbește despre module, iar două elemente diagonale cu semne diferite se scad unul din altul. Când una este dominantă doar pe linii, iar cealaltă doar pe coloane, nici semnele egale nu ajung: [1 0; 5 6] + [1 5; 0 6] = [2 5; 5 12] nu este dominantă în niciun fel.',
        en: 'The definition speaks of absolute values, and two diagonal entries with different signs are subtracted from each other. When one is dominant only by rows and the other only by columns, equal signs are not enough either: [1 0; 5 6] + [1 5; 0 6] = [2 5; 5 12] is not dominant in any way.',
      },
      nuAre: { natura: 'nesingulara' },
      exemplu: { A: [[2, 1], [1, 2]], B: [[-3, 0], [0, -3]], rezultat: { X: [[-1, 1], [1, -1]] } },
    },
    {
      operatie: 'produs',
      din: 'dominanta',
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
      din: 'dominantaColoane',
      text: {
        ro: 'Produsul a două matrice strict diagonal dominante pe coloane nu este, în general, strict diagonal dominant pe coloane.',
        en: 'The product of two strictly column diagonally dominant matrices is not, in general, strictly column diagonally dominant.',
      },
      motiv: {
        ro: 'Transpusa lui AB este produsul transpuselor, în ordine inversă, adică un produs de matrice dominante pe linii, care își poate pierde dominanța. Matricea din exemplu este dominantă și pe linii, și pe coloane, iar pătratul ei nu este în niciun fel.',
        en: 'The transpose of AB is the product of the transposes, in reverse order, that is a product of matrices dominant by rows, which can lose its dominance. The matrix in the example is dominant both by rows and by columns, and its square is not dominant in any way.',
      },
      nuAre: { natura: 'dominantaColoane' },
      exemplu: { A: [[2, -1], [1, 2]], B: [[2, -1], [1, 2]], rezultat: { X: [[3, -4], [4, 3]] } },
    },
    {
      operatie: 'produs',
      din: 'dominanta',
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
      din: 'dominantaColoane',
      cu: { natura: 'diagonala', litera: 'D', doar: 'AB' },
      daca: [NENULA],
      text: {
        ro: 'Dacă A este strict diagonal dominantă pe coloane, iar matricea diagonală D are diagonala nenulă, produsul AD este strict diagonal dominant pe coloane.',
        en: 'If A is strictly column diagonally dominant and the diagonal matrix D has a nonzero diagonal, the product AD is strictly column diagonally dominant.',
      },
      formula: '(AD)_{ij} = a_{ij}\\, d_j',
      motiv: {
        ro: 'Coloana j a lui AD este coloana j a lui A înmulțită cu d_j. Modulul diagonal și suma celorlalte module de pe coloană se înmulțesc cu același număr pozitiv, |d_j|, deci rămân în aceeași ordine. Așadar unitățile de măsură ale necunoscutelor se pot schimba fără să se piardă dominanța pe coloane.',
        en: 'Column j of AD is column j of A multiplied by d_j. The absolute value on the diagonal and the sum of the others in the column are multiplied by the same positive number, |d_j|, so they stay in the same order. The units of the unknowns can therefore be changed without losing the dominance by columns.',
      },
      are: [{ natura: 'dominantaColoane' }],
    },
    {
      operatie: 'produs',
      din: 'dominanta',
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
      exemplu: {
        A: [[2, 1], [3, 4]],
        B: [[1, 0], [0, 3]],
        rezultat: { X: [[2, 3], [3, 12]] },
        text: { ro: 'Pe linia 1, 2 < 3. AD nu este dominantă nici pe coloane: pe coloana 1, 2 < 3.', en: 'In row 1, 2 < 3. AD is not dominant by columns either: in column 1, 2 < 3.' },
      },
    },
    {
      operatie: 'produs',
      din: 'dominantaColoane',
      cu: { natura: 'diagonala', litera: 'D', doar: 'BA' },
      daca: [NENULA],
      text: {
        ro: 'Dacă A este strict diagonal dominantă pe coloane, iar matricea diagonală D are diagonala nenulă, produsul DA nu este, în general, strict diagonal dominant pe coloane.',
        en: 'If A is strictly column diagonally dominant and the diagonal matrix D has a nonzero diagonal, the product DA is not, in general, strictly column diagonally dominant.',
      },
      motiv: {
        ro: 'Linia i a lui DA este linia i a lui A înmulțită cu d_i, deci pe aceeași coloană elementele se înmulțesc cu numere diferite, iar unul din afara diagonalei poate crește oricât. Invers, ecuațiile unui sistem, înmulțite cu numere potrivite, pot da o matrice dominantă pe coloane din una care nu era.',
        en: 'Row i of DA is row i of A multiplied by d_i, so in the same column the entries are multiplied by different numbers, and one off the diagonal can grow without limit. Conversely, the equations of a system, multiplied by suitable numbers, can give a matrix dominant by columns from one that was not.',
      },
      nuAre: { natura: 'dominantaColoane' },
      exemplu: {
        A: [[2, 3], [1, 4]],
        B: [[1, 0], [0, 3]],
        rezultat: { X: [[2, 3], [3, 12]] },
        text: { ro: 'Pe coloana 1, 2 < 3. DA nu este dominantă nici pe linii: pe linia 1, 2 < 3.', en: 'In column 1, 2 < 3. DA is not dominant by rows either: in row 1, 2 < 3.' },
      },
    },
    {
      operatie: 'inversa',
      text: {
        ro: 'O matrice strict diagonal dominantă are inversă. Dacă dominanța este pe linii, pe fiecare coloană a inversei cel mai mare element în modul este cel diagonal; dacă este pe coloane, același lucru ține pe fiecare linie a inversei.',
        en: 'A strictly diagonally dominant matrix has an inverse. If the dominance is by rows, in every column of the inverse the largest entry in absolute value is the one on the diagonal; if it is by columns, the same holds in every row of the inverse.',
      },
      motiv: {
        ro: 'Fie întâi A dominantă pe linii. Dacă Ax = 0 cu x nenul, fie x_i componenta cea mai mare în modul; din ecuația i, |a_ii| |x_i| este cel mult suma celorlalte |a_ij| |x_j|, deci cel mult |x_i| ori suma celorlalte |a_ij|, care este mai mică decât |a_ii| |x_i|. Nu se poate, deci A este nesingulară. Coloana j a inversei este soluția sistemului Ax = e_j, unde e_j are 1 pe linia j și 0 în rest. Dacă cel mai mare modul ar fi al unei componente x_i cu i diferit de j, ecuația i, care are 0 în dreapta, ar duce la aceeași inegalitate imposibilă. Dacă A este dominantă pe coloane, toate acestea țin pentru transpusă, care are același determinant și a cărei inversă este transpusa inversei lui A.',
        en: 'First let A be dominant by rows. If Ax = 0 with x nonzero, let x_i be the component largest in absolute value; from equation i, |a_ii| |x_i| is at most the sum of the other |a_ij| |x_j|, so at most |x_i| times the sum of the other |a_ij|, which is smaller than |a_ii| |x_i|. This is not possible, so A is nonsingular. Column j of the inverse is the solution of the system Ax = e_j, where e_j has 1 in row j and 0 elsewhere. If the largest absolute value were that of a component x_i with i different from j, equation i, which has 0 on the right, would lead to the same impossible inequality. If A is dominant by columns, all this holds for the transpose, which has the same determinant and whose inverse is the transpose of the inverse of A.',
      },
      seFace: true,
      proba: ({ A, da: { X } }) => (!are('dominanta', A) || diagonalaMare(transpusa(X!))) && (!are('dominantaColoane', A) || diagonalaMare(X!)),
      exemplu: { A: [[2, 1], [3, 4]], rezultat: { X: [[0.8, -0.2], [-0.6, 0.4]] } },
      sursa: [{ doc: 'carte', loc: 'Problema 4.38', pentru: { ro: 'Nesingularitatea la dominanța pe linii', en: 'The nonsingularity, for dominance by rows' } }],
    },
    {
      operatie: 'inversa',
      din: 'dominanta',
      text: {
        ro: 'Inversa unei matrice strict diagonal dominante pe linii nu este, în general, strict diagonal dominantă pe linii.',
        en: 'The inverse of a strictly row diagonally dominant matrix is not, in general, strictly row diagonally dominant.',
      },
      motiv: {
        ro: 'Dominanța lui A compară între ele elementele unei coloane a inversei, nu pe cele ale unei linii, și le compară pe rând cu cel diagonal, nu cu suma lor. La ordinul 2, unde pe o coloană este un singur alt element, inversa este deci dominantă pe coloane; de la ordinul 3 în sus, în general, nu este nici așa.',
        en: 'The dominance of A compares with each other the entries of a column of the inverse, not those of a row, and it compares them one by one with the diagonal one, not their sum. At order 2, where a column has a single other entry, the inverse is therefore dominant by columns; from order 3 on, in general, it is not even that.',
      },
      nuAre: { natura: 'dominanta' },
      exemplu: {
        A: [[5, 4, 0], [0, 1, 0], [0, 4, 5]],
        rezultat: { X: [[0.2, -0.8, 0], [0, 1, 0], [0, -0.8, 0.2]] },
        text: { ro: 'Pe linia 1 a inversei, 0.2 < 0.8, iar pe coloana 2, 1 < 0.8 + 0.8.', en: 'In row 1 of the inverse, 0.2 < 0.8, and in column 2, 1 < 0.8 + 0.8.' },
      },
    },
    {
      operatie: 'inversa',
      din: 'dominantaColoane',
      text: {
        ro: 'Inversa unei matrice strict diagonal dominante pe coloane nu este, în general, strict diagonal dominantă pe coloane.',
        en: 'The inverse of a strictly column diagonally dominant matrix is not, in general, strictly column diagonally dominant.',
      },
      motiv: {
        ro: 'Aici este sigur doar că elementul diagonal al inversei le întrece pe celelalte de pe linia lui, și doar pe rând, nu pe toate la un loc. Pe coloană poate avea sub el sau deasupra lui unul mai mare.',
        en: 'Here it is certain only that the diagonal entry of the inverse exceeds the others in its row, and only one by one, not all of them together. In its column it can have a larger one below it or above it.',
      },
      nuAre: { natura: 'dominantaColoane' },
      exemplu: {
        A: [[5, 0, 0], [4, 1, 4], [0, 0, 5]],
        rezultat: { X: [[0.2, 0, 0], [-0.8, 1, -0.8], [0, 0, 0.2]] },
        text: { ro: 'Pe coloana 1 a inversei, 0.2 < 0.8, iar pe linia 2, 1 < 0.8 + 0.8.', en: 'In column 1 of the inverse, 0.2 < 0.8, and in row 2, 1 < 0.8 + 0.8.' },
      },
    },
    {
      operatie: 'G',
      din: 'dominanta',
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
      din: 'dominantaColoane',
      text: {
        ro: 'Pe o matrice strict diagonal dominantă pe coloane, eliminarea fără pivotare merge până la capăt, iar factorul L este tot strict diagonal dominant pe coloane.',
        en: 'On a strictly column diagonally dominant matrix, elimination without pivoting runs to the end, and the factor L is again strictly column diagonally dominant.',
      },
      formula: '\\sum_{i=j+1}^{n} |l_{ij}| < 1 \\quad (j = 1 : n)',
      motiv: {
        ro: 'Modulul pivotului este mai mare decât suma modulelor de sub el, deci multiplicatorii, adică elementele de sub pivot împărțite la el, au suma modulelor mai mică decât 1, cât este elementul diagonal al lui L. Pe o coloană a blocului rămas, ce se adună la suma din afara diagonalei și ce se scade din elementul diagonal nu trec împreună de modulul elementului de pe linia pivotului, care iese din sumă. Deci blocul rămas este tot dominant pe coloane, iar la pasul următor se întâmplă la fel.',
        en: 'The absolute value of the pivot is larger than the sum of the absolute values below it, so the multipliers, that is the entries below the pivot divided by it, have a sum of absolute values smaller than 1, the diagonal entry of L. In a column of the remaining block, what is added to the sum off the diagonal and what is subtracted from the diagonal entry do not exceed together the absolute value of the entry in the row of the pivot, which goes out of the sum. So the remaining block is again dominant by columns, and the same happens at the next step.',
      },
      semne: primulPas,
      demonstratie: [
        {
          text: {
            ro: 'De demonstrat: dacă A este strict diagonal dominantă pe coloane și matricea S se obține din ea după primul pas al eliminării, blocul din liniile și coloanele 2 : n ale lui S este tot strict diagonal dominant pe coloane, iar pe nicio coloană a lui diferența dintre modulul diagonal și suma celorlalte module nu este mai mică decât la A.',
            en: 'To prove: if A is strictly column diagonally dominant and the matrix S is obtained from it after the first step of the elimination, the block in rows and columns 2 : n of S is again strictly column diagonally dominant, and in no column of it is the difference between the absolute value on the diagonal and the sum of the others smaller than in A.',
          },
        },
        {
          text: {
            ro: 'Pivotul a_11 este nenul, pentru că modulul lui este mai mare decât suma modulelor de sub el. Aceeași inegalitate, împărțită la |a_11|, spune că multiplicatorii m_i, cu i de la 2 la n, au suma modulelor mai mică decât 1. Linia 1 nu se schimbă, iar din linia i se scade linia 1 înmulțită cu m_i.',
            en: 'The pivot a_11 is nonzero, because its absolute value is larger than the sum of the absolute values below it. The same inequality, divided by |a_11|, says that the multipliers m_i, with i from 2 to n, have a sum of absolute values smaller than 1. Row 1 does not change, and from row i, row 1 multiplied by m_i is subtracted.',
          },
          formula: 'm_i = \\frac{a_{i1}}{a_{11}}, \\qquad s_{ij} = a_{ij} - m_i\\, a_{1j} \\quad (i = 2 : n), \\qquad \\sum_{i=2}^{n} |m_i| < 1',
        },
        {
          text: {
            ro: 'Pe coloana j, cu j de la 2 la n, modulul diagonal scade cu cel mult |m_j| |a_(1j)|, iar suma celorlalte module de pe liniile 2 : n crește cu cel mult |a_(1j)| ori suma celorlalte |m_i|. Împreună, diferența pierde cel mult |a_(1j)| ori suma tuturor modulelor |m_i|, deci cel mult |a_(1j)|.',
            en: 'In column j, with j from 2 to n, the absolute value on the diagonal decreases by at most |m_j| |a_(1j)|, and the sum of the other absolute values in rows 2 : n grows by at most |a_(1j)| times the sum of the other |m_i|. Together, the difference loses at most |a_(1j)| times the sum of all the absolute values |m_i|, so at most |a_(1j)|.',
          },
          formula: '|a_{1j}| \\sum_{i=2}^{n} |m_i| \\le |a_{1j}| \\quad (j = 2 : n)',
        },
        {
          text: {
            ro: 'În același timp, a_(1j), care era printre elementele din afara diagonalei, rămâne pe linia pivotului, în afara blocului, deci suma scade cu |a_(1j)|, adică cel puțin cu pierderea de mai sus. Diferența nu scade.',
            en: 'At the same time, a_(1j), which was among the entries off the diagonal, stays in the row of the pivot, outside the block, so the sum decreases by |a_(1j)|, that is at least by the loss above. The difference does not decrease.',
          },
          formula: '|s_{jj}| - \\sum_{i \\ge 2, i \\ne j} |s_{ij}| \\ge |a_{jj}| - \\sum_{i \\ne j} |a_{ij}| \\quad (j = 2 : n)',
        },
        {
          text: {
            ro: 'Blocul rămas este deci strict diagonal dominant pe coloane, iar raționamentul se repetă pentru el, până la ultimul pas. Coloana k a lui L are 1 pe diagonală și, sub el, multiplicatorii pasului k, cu suma modulelor mai mică decât 1.',
            en: 'The remaining block is therefore strictly column diagonally dominant, and the argument repeats for it, down to the last step. Column k of L has 1 on the diagonal and, below it, the multipliers of step k, with the sum of their absolute values smaller than 1.',
          },
        },
      ],
      are: [{ factor: 'L', natura: 'dominantaColoane' }],
      exemplu: { A: [[2, 3], [1, 4]], rezultat: { L: [[1, 0], [0.5, 1]], U: [[2, 3], [0, 2.5]] } },
      sursa: [{ doc: 'carte', loc: 'Problema 2.3', pentru: { ro: 'Blocul rămas este dominant pe coloane', en: 'The remaining block is dominant by columns' } }],
    },
    {
      operatie: 'G',
      text: {
        ro: 'Pe o matrice strict diagonal dominantă, pe linii sau pe coloane, eliminarea fără pivotare dă un factor U ale cărui elemente sunt, în modul, mai mici decât 2M, unde M este cel mai mare modul al unui element al lui A.',
        en: 'On a strictly diagonally dominant matrix, by rows or by columns, elimination without pivoting gives a factor U whose entries are, in absolute value, less than 2M, where M is the largest absolute value of an entry of A.',
      },
      formula: '|u_{ij}| < 2M',
      semne: ({ A }) => ({ M: Math.max(...A.flat().map(Math.abs)) }),
      motiv: {
        ro: 'La dominanța pe linii, suma modulelor de pe linia i, socotită în blocul rămas, nu crește la niciun pas: iese |a_ik|, elementul care devine 0, și se adaugă cel mult modulul multiplicatorului ori suma celorlalte module de pe linia pivotului, care nu trece de |a_ik|. La dominanța pe coloane nu crește suma de pe coloana j: iese modulul elementului de pe linia pivotului și se adaugă cel mult el înmulțit cu suma modulelor multiplicatorilor, care este sub 1. Deci |u_ij| este cel mult suma modulelor de pe linia i a lui A, în primul caz, sau de pe coloana j, în al doilea, iar aceasta este mai mică decât de două ori modulul elementului ei diagonal. La o matrice oarecare, fără pivotare, cel mai mare element în modul poate crește oricât; aici rămâne mai mic decât de două ori cel de la început, deci eliminarea este stabilă.',
        en: 'For dominance by rows, the sum of the absolute values in row i, counted in the remaining block, does not grow at any step: |a_ik|, the entry that becomes 0, goes out, and at most the absolute value of the multiplier times the sum of the others in the row of the pivot comes in, which does not exceed |a_ik|. For dominance by columns, it is the sum in column j that does not grow: the absolute value of the entry in the row of the pivot goes out, and at most that value times the sum of the absolute values of the multipliers comes in, which is below 1. So |u_ij| is at most the sum of the absolute values in row i of A, in the first case, or in column j, in the second, and this is less than two times the absolute value of its diagonal entry. For a general matrix, without pivoting, the largest entry in absolute value can grow without limit; here it stays less than two times the one at the start, so elimination is stable.',
      },
      notiune: 'stabilitate',
      seFace: true,
    },
    {
      operatie: 'G',
      din: 'dominanta',
      text: {
        ro: 'Dacă A este strict diagonal dominantă pe linii, factorul L din A = LU, fără pivotare, nu este, în general, strict diagonal dominant pe linii.',
        en: 'If A is strictly row diagonally dominant, the factor L of A = LU, without pivoting, is not, in general, strictly row diagonally dominant.',
      },
      motiv: {
        ro: 'L are pe linii multiplicatorii, iar un multiplicator este un element al unei linii împărțit la pivotul alteia. Dominanța nu leagă două linii între ele, deci el poate fi oricât de mare. Un multiplicator mare poate strica rezultatul când face ca elementele să crească mult. Aici nu se întâmplă: blocul rămas și U rămân dominante pe linii, iar elementele lor sunt, în modul, mai mici decât de două ori cel mai mare modul al unui element al lui A.',
        en: 'L has the multipliers in its rows, and a multiplier is an entry of one row divided by the pivot of another. Dominance does not tie two rows to each other, so it can be as large as one likes. A large multiplier can harm the result when it makes the entries grow a lot. Here this does not happen: the remaining block and U stay dominant by rows, and their entries are, in absolute value, less than two times the largest absolute value of an entry of A.',
      },
      nuAre: { factor: 'L', natura: 'dominanta' },
      exemplu: { A: [[2, 1], [3, 4]], rezultat: { L: [[1, 0], [1.5, 1]], U: [[2, 1], [0, 2.5]] } },
    },
    {
      operatie: 'G',
      din: 'dominantaColoane',
      text: {
        ro: 'Dacă A este strict diagonal dominantă pe coloane, factorul U din A = LU, fără pivotare, nu este, în general, strict diagonal dominant pe coloane.',
        en: 'If A is strictly column diagonally dominant, the factor U of A = LU, without pivoting, is not, in general, strictly column diagonally dominant.',
      },
      motiv: {
        ro: 'Dominant pe coloane rămâne blocul de după fiecare pas, din care linia pivotului a ieșit. U păstrează și această linie: pe coloana j, elementele de deasupra diagonalei rămân cum erau când au ieșit din bloc, iar elementul diagonal se poate micșora după aceea.',
        en: 'It is the block after every step that stays dominant by columns, and the row of the pivot has left it. U keeps this row too: in column j, the entries above the diagonal stay as they were when they left the block, and the diagonal entry can get smaller after that.',
      },
      nuAre: { factor: 'U', natura: 'dominantaColoane' },
      exemplu: { A: [[2, 3], [1, 4]], rezultat: { L: [[1, 0], [0.5, 1]], U: [[2, 3], [0, 2.5]] } },
    },
    {
      operatie: 'GPP',
      din: 'dominantaColoane',
      text: {
        ro: 'Pe o matrice strict diagonal dominantă pe coloane, eliminarea cu pivotare parțială nu schimbă nicio linie: P este matricea unitate, iar factorul L este strict diagonal dominant pe coloane, deci toți multiplicatorii sunt mai mici decât 1 în modul.',
        en: 'On a strictly column diagonally dominant matrix, elimination with partial pivoting swaps no row: P is the identity matrix, and the factor L is strictly column diagonally dominant, so all the multipliers are less than 1 in absolute value.',
      },
      formula: 'P = I, \\qquad |l_{ij}| < 1 \\quad (i > j)',
      motiv: {
        ro: 'Pe prima coloană, a_11 este mai mare în modul decât suma celorlalte, deci este chiar pivotul ales. Blocul rămas după pas este tot dominant pe coloane, deci la fiecare pas se întâmplă la fel, iar eliminarea este cea fără pivotare. O matrice simetrică și dominantă pe linii este dominantă și pe coloane, deci este și ea în acest caz.',
        en: 'In the first column, a_11 is larger in absolute value than the sum of the others, so it is the pivot chosen. The block that remains after the step is again dominant by columns, so the same happens at every step, and the elimination is the one without pivoting. A symmetric matrix that is dominant by rows is dominant by columns too, so it is in this case as well.',
      },
      are: [{ factor: 'L', natura: 'dominantaColoane' }],
      exemplu: { A: [[4, 1], [2, 3]], rezultat: { P: [[1, 0], [0, 1]], L: [[1, 0], [0.5, 1]], U: [[4, 1], [0, 2.5]] } },
      sursa: [{ doc: 'carte', loc: 'Problema 2.3' }],
    },
    {
      operatie: 'GPP',
      din: 'dominanta',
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
      din: 'dominantaColoane',
      text: {
        ro: 'Dacă A este strict diagonal dominantă pe coloane, factorul U din PA = LU, cu pivotare parțială, nu este, în general, strict diagonal dominant pe coloane.',
        en: 'If A is strictly column diagonally dominant, the factor U of PA = LU, with partial pivoting, is not, in general, strictly column diagonally dominant.',
      },
      motiv: {
        ro: 'Nicio linie nu se schimbă, deci U este cel al eliminării fără pivotare. Pe coloana j, elementele de deasupra diagonalei au rămas cum erau când linia lor a fost linie de pivot, iar elementul diagonal poate deveni mai mic la pașii următori.',
        en: 'No row is swapped, so U is that of elimination without pivoting. In column j, the entries above the diagonal have stayed as they were when their row was the row of the pivot, and the diagonal entry can become smaller at the next steps.',
      },
      nuAre: { factor: 'U', natura: 'dominantaColoane' },
      exemplu: { A: [[2, 3], [1, 4]], rezultat: { P: [[1, 0], [0, 1]], L: [[1, 0], [0.5, 1]], U: [[2, 3], [0, 2.5]] } },
    },
    {
      operatie: 'ldlt',
      daca: ['simetrica'],
      valori: simetrice(false),
      text: {
        ro: 'Dacă A este simetrică și strict diagonal dominantă, atunci A = LDLᵀ, cu L inferior triunghiulară, cu 1 pe diagonală, și D diagonală, iar L și D sunt matrice strict diagonal dominante pe coloane.',
        en: 'If A is symmetric and strictly diagonally dominant, then A = LDLᵀ, with L lower triangular, with 1 on the diagonal, and D diagonal, and L and D are strictly column diagonally dominant matrices.',
      },
      motiv: {
        ro: 'La o matrice simetrică, dominanța pe linii și cea pe coloane sunt același lucru. Eliminarea fără pivotare merge până la capăt, cu pivoți nenuli, iar factorul ei L, care este și cel din LDLᵀ, este dominant pe coloane. D are pivoții pe diagonală și doar zerouri în rest, deci este dominantă și pe linii, și pe coloane.',
        en: 'For a symmetric matrix, dominance by rows and dominance by columns are the same thing. Elimination without pivoting runs to the end, with nonzero pivots, and its factor L, which is also that of LDLᵀ, is dominant by columns. D has the pivots on the diagonal and only zeros elsewhere, so it is dominant both by rows and by columns.',
      },
      notiune: 'ldlt',
      are: [{ factor: 'L', natura: 'inferior' }, { factor: 'L', natura: 'triunghiularaUnitate' }, { factor: 'L', natura: 'dominantaColoane' }, { factor: 'D', natura: 'diagonala' }, { factor: 'D', natura: 'dominantaColoane' }],
      exemplu: { A: [[4, 2], [2, 3]], rezultat: { L: [[1, 0], [0.5, 1]], D: [[4, 0], [0, 2]] } },
    },
    {
      operatie: 'ldlt',
      din: 'dominanta',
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
      daca: ['spd'],
      valori: simetrice(true),
      text: {
        ro: 'Dacă A este strict diagonal dominantă, simetrică și pozitiv definită, factorul Cholesky L din A = LLᵀ este strict diagonal dominant pe coloane.',
        en: 'If A is strictly diagonally dominant, symmetric and positive definite, the Cholesky factor L of A = LLᵀ is strictly column diagonally dominant.',
      },
      motiv: {
        ro: 'L este factorul din A = LDLᵀ, cu D diagonală, după ce coloana k se înmulțește cu √d_k. Toate elementele unei coloane se înmulțesc deci cu același număr pozitiv, ceea ce nu schimbă dominanța pe coloane. O matrice simetrică și dominantă, cu toate elementele diagonale pozitive, este și pozitiv definită, deci are această factorizare.',
        en: 'L is the factor of A = LDLᵀ, with D diagonal, after column k is multiplied by √d_k. All the entries of a column are therefore multiplied by the same positive number, which does not change the dominance by columns. A symmetric dominant matrix with all the diagonal entries positive is positive definite too, so it has this factorization.',
      },
      notiune: 'cholesky',
      are: [{ factor: 'L', natura: 'dominantaColoane' }],
      exemplu: { A: [[25, 20], [20, 25]], rezultat: { L: [[5, 0], [4, 3]] } },
    },
    {
      operatie: 'cholesky',
      din: 'dominanta',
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
      din: 'dominanta',
      text: {
        ro: 'Dacă A este strict diagonal dominantă pe linii, factorul R din A = QR nu este, în general, strict diagonal dominant pe linii.',
        en: 'If A is strictly row diagonally dominant, the factor R of A = QR is not, in general, strictly row diagonally dominant.',
      },
      motiv: {
        ro: 'r_11 este, până la semn, lungimea primei coloane a lui A, iar r_(1j) este produsul scalar al coloanei j cu direcția primei coloane. Amândouă țin de coloane, despre care dominanța pe linii nu spune nimic: o a doua coloană mai lungă și aproape paralelă cu prima poate da un r_12 mai mare în modul decât r_11.',
        en: 'r_11 is, up to its sign, the length of the first column of A, and r_(1j) is the scalar product of column j with the direction of the first column. Both depend on columns, about which dominance by rows says nothing: a second column that is longer and almost parallel to the first can give an r_12 larger in absolute value than r_11.',
      },
      nuAre: { factor: 'R', natura: 'dominanta' },
      exemplu: { A: PE_LINII_5.A, rezultat: { Q: PE_LINII_5.Q, R: PE_LINII_5.R } },
    },
    {
      operatie: 'qr',
      din: 'dominantaColoane',
      text: {
        ro: 'Dacă A este strict diagonal dominantă pe coloane, factorul R din A = QR nu este, în general, strict diagonal dominant pe coloane.',
        en: 'If A is strictly column diagonally dominant, the factor R of A = QR is not, in general, strictly column diagonally dominant.',
      },
      motiv: {
        ro: 'Pe coloana j a lui R stau componentele coloanei j a lui A pe direcțiile date de coloanele lui Q. Elementul diagonal este, până la semn, lungimea a ce rămâne din ea după ce se scad proiecțiile pe coloanele dinainte ale lui Q. Două coloane ale unei matrice dominante pe coloane pot fi aproape paralele, iar atunci a doua dă un r_22 mic lângă r_12.',
        en: 'Column j of R has the components of column j of A along the directions given by the columns of Q. The diagonal entry is, up to its sign, the length of what is left of it after its projections on the previous columns of Q are subtracted. Two columns of a matrix dominant by columns can be almost parallel, and then the second gives an r_22 that is small next to r_12.',
      },
      nuAre: { factor: 'R', natura: 'dominantaColoane' },
      exemplu: {
        A: [[4, 5], [3, 6]],
        rezultat: { Q: [[0.8, -0.6], [0.6, 0.8]], R: [[5, 7.6], [0, 1.8]] },
        text: { ro: 'Pe coloana 2, 1.8 < 7.6. R nu este dominantă nici pe linii: pe linia 1, 5 < 7.6.', en: 'In column 2, 1.8 < 7.6. R is not dominant by rows either: in row 1, 5 < 7.6.' },
      },
    },
    {
      operatie: 'pasQR',
      din: 'dominanta',
      text: {
        ro: 'Dacă A este strict diagonal dominantă pe linii, matricea RQ dată de un pas QR (A = QR, apoi RQ) nu este, în general, strict diagonal dominantă pe linii.',
        en: 'If A is strictly row diagonally dominant, the matrix RQ given by a QR step (A = QR, then RQ) is not, in general, strictly row diagonally dominant.',
      },
      motiv: {
        ro: 'RQ = QᵀAQ are aceleași valori proprii ca A, deci rămâne nesingulară. Dominanța este însă o însușire a elementelor, nu a valorilor proprii, iar înmulțirea cu Qᵀ și cu Q amestecă liniile și coloanele.',
        en: 'RQ = QᵀAQ has the same eigenvalues as A, so it stays nonsingular. Dominance, however, is a property of the entries, not of the eigenvalues, and the multiplication by Qᵀ and by Q mixes the rows and the columns.',
      },
      nuAre: { natura: 'dominanta' },
      exemplu: { A: DUPA_PASUL_QR.A, rezultat: { X: DUPA_PASUL_QR.RQ }, text: { ro: 'Pe linia 1, 2.2 < 5.4.', en: 'In row 1, 2.2 < 5.4.' } },
    },
    {
      operatie: 'pasQR',
      din: 'dominantaColoane',
      text: {
        ro: 'Dacă A este strict diagonal dominantă pe coloane, matricea RQ dată de un pas QR (A = QR, apoi RQ) nu este, în general, strict diagonal dominantă pe coloane.',
        en: 'If A is strictly column diagonally dominant, the matrix RQ given by a QR step (A = QR, then RQ) is not, in general, strictly column diagonally dominant.',
      },
      motiv: {
        ro: 'Motivul este același ca la dominanța pe linii: RQ = QᵀAQ păstrează valorile proprii, nu și mărimile elementelor. Nici măcar o matrice dominantă în amândouă felurile, ca aceea din exemplu, nu dă mereu una dominantă în vreunul dintre ele.',
        en: 'The reason is the same as for dominance by rows: RQ = QᵀAQ keeps the eigenvalues, not the sizes of the entries. Not even a matrix dominant in both ways, like the one in the example, always gives one dominant in either of them.',
      },
      nuAre: { natura: 'dominantaColoane' },
      exemplu: { A: DUPA_PASUL_QR.A, rezultat: { X: DUPA_PASUL_QR.RQ }, text: { ro: 'Pe coloana 1, 2.2 < 2.4.', en: 'In column 1, 2.2 < 2.4.' } },
    },
  ],
  faraAfirmatie: {},

  fapte: [
    {
      ce: 'determinant',
      text: {
        ro: 'Determinantul unei matrice strict diagonal dominante este nenul: modulul lui este cel puțin produsul diferențelor γ_k dintre modulul elementului diagonal a_kk și suma celorlalte module de pe linia k, la dominanța pe linii, sau de pe coloana k, la dominanța pe coloane.',
        en: 'The determinant of a strictly diagonally dominant matrix is nonzero: its absolute value is at least the product of the differences γ_k between the absolute value of the diagonal entry a_kk and the sum of the others in row k, for dominance by rows, or in column k, for dominance by columns.',
      },
      formula: '|\\det A| \\ge \\prod_{k=1}^{n} \\gamma_k > 0',
      semne: ({ A }) => ({ '\\gamma': (k) => rezerva(peLinii(A), k - 1) }),
      motiv: {
        ro: 'Determinantul este produsul pivoților eliminării fără pivotare. La dominanța pe linii, în timpul eliminării diferența de pe o linie nu scade, iar modulul pivotului este cel puțin diferența de pe linia lui. La dominanța pe coloane, același lucru ține pentru transpusă, care are același determinant și ale cărei linii sunt coloanele lui A.',
        en: 'The determinant is the product of the pivots of elimination without pivoting. For dominance by rows, during the elimination the difference in a row does not decrease, and the absolute value of the pivot is at least the difference in its row. For dominance by columns, the same holds for the transpose, which has the same determinant and whose rows are the columns of A.',
      },
    },
    {
      ce: 'norma',
      text: {
        ro: 'Pentru o matrice strict diagonal dominantă pe linii, norma ∞ a inversei este cel mult 1/γ, unde γ este cea mai mică diferență, pe o linie, dintre modulul diagonal și suma celorlalte module. Pentru una strict diagonal dominantă pe coloane, norma 1 a inversei este cel mult 1/γ, cu γ cea mai mică dintre diferențele de pe coloane.',
        en: 'For a strictly row diagonally dominant matrix, norm ∞ of the inverse is at most 1/γ, where γ is the smallest difference, in a row, between the absolute value on the diagonal and the sum of the others. For a strictly column diagonally dominant one, norm 1 of the inverse is at most 1/γ, with γ the smallest of the differences in the columns.',
      },
      motiv: {
        ro: 'La dominanța pe linii, fie Ax = b și x_i componenta cea mai mare în modul. Din ecuația i, |b_i| este cel puțin |a_ii| |x_i| minus suma celorlalte |a_ij| |x_j|, deci cel puțin γ|x_i|. Așadar cea mai mare componentă a soluției este cel mult 1/γ ori cea mai mare a lui b, oricare ar fi b. La dominanța pe coloane, același lucru ține pentru transpusă, iar norma ∞ a unei transpuse este norma 1 a matricei. Un sistem este deci bine condiționat când γ nu este mic față de elementele lui A.',
        en: 'For dominance by rows, let Ax = b and let x_i be the component largest in absolute value. From equation i, |b_i| is at least |a_ii| |x_i| minus the sum of the other |a_ij| |x_j|, so at least γ|x_i|. Hence the largest component of the solution is at most 1/γ times the largest of b, whatever b is. For dominance by columns, the same holds for the transpose, and norm ∞ of a transpose is norm 1 of the matrix. A system is therefore well conditioned when γ is not small compared with the entries of A.',
      },
      notiune: 'conditionare',
      proba: (A) => {
        const B = peLinii(A)
        const gama = Math.min(...B.map((_, i) => rezerva(B, i)))
        return gama > 0 && normaInf(calculeaza('inversa', B)!.X!) <= (1 / gama) * (1 + 1e-9)
      },
    },
    {
      ce: 'valoriProprii',
      text: {
        ro: 'O matrice strict diagonal dominantă, pe linii sau pe coloane, nu are valoarea proprie 0, iar dacă toate elementele ei diagonale sunt pozitive, toate valorile ei proprii au partea reală pozitivă.',
        en: 'A strictly diagonally dominant matrix, by rows or by columns, does not have the eigenvalue 0, and if all its diagonal entries are positive, all its eigenvalues have a positive real part.',
      },
      motiv: {
        ro: 'Fiecare valoare proprie se află în cel puțin un disc din planul complex cu centrul într-un a_ii și cu raza egală cu suma celorlalte module de pe linia i. La dominanța pe linii raza este mai mică decât |a_ii|, deci niciun disc nu conține 0, iar când a_ii este pozitiv tot discul este în dreapta axei imaginare. La dominanța pe coloane se iau discurile transpusei, care are aceleași valori proprii.',
        en: 'Every eigenvalue lies in at least one disc of the complex plane with the centre at some a_ii and with the radius equal to the sum of the other absolute values in row i. For dominance by rows the radius is smaller than |a_ii|, so no disc contains 0, and when a_ii is positive the whole disc is to the right of the imaginary axis. For dominance by columns one takes the discs of the transpose, which has the same eigenvalues.',
      },
      notiune: 'gershgorin',
      sursa: [{ doc: 'carte', loc: 'Problema 4.38', pentru: { ro: 'La dominanța pe linii', en: 'For dominance by rows' } }],
      // Cu liniile înmulțite cu semnul lui a_ii, diagonala este pozitivă. Dacă norma lui I − tA este sub 1, toate numerele
      // 1 − tλ au modulul sub 1, deci fiecare λ are partea reală pozitivă.
      proba: (A) => {
        const B = peLinii(A)
        const t = 1 / Math.max(...B.map((l, i) => Math.abs(l[i])))
        return determinant(B) !== 0 && normaInf(B.map((l, i) => l.map((x, j) => (i === j ? 1 : 0) - t * Math.sign(l[i]) * x))) < 1
      },
    },
    {
      ce: 'sistem',
      din: 'dominanta',
      text: {
        ro: 'Pentru un sistem Ax = b cu A strict diagonal dominantă pe linii, metodele Jacobi și Gauss-Seidel converg din orice pornire: la fiecare iterație, cea mai mare eroare în modul a unei componente se înmulțește cu cel mult q, unde q < 1 este cel mai mare raport, pe o linie, dintre suma celorlalte module și modulul diagonal.',
        en: 'For a system Ax = b with A strictly row diagonally dominant, the Jacobi and Gauss-Seidel methods converge from any start: at every iteration, the largest error in absolute value of a component is multiplied by at most q, where q < 1 is the largest ratio, in a row, between the sum of the others and the absolute value on the diagonal.',
      },
      motiv: {
        ro: 'La Jacobi, eroarea nouă a componentei i este suma erorilor celorlalte componente înmulțite cu −a_ij/a_ii, deci modulul ei este cel mult q ori cea mai mare eroare. La Gauss-Seidel o parte dintre erori sunt deja cele noi, care nu sunt mai mari. Cu cât dominanța este mai puternică, cu atât q este mai mic și convergența garantată mai rapidă. Cea adevărată poate fi mai rapidă decât spune q: la A = [10 0; 9 10] q este 9/10, dar amândouă metodele ajung la soluție în cel mult două iterații.',
        en: 'For Jacobi, the new error of component i is the sum of the errors of the other components multiplied by −a_ij/a_ii, so its absolute value is at most q times the largest error. For Gauss-Seidel some of the errors are already the new ones, which are not larger. The stronger the dominance, the smaller q is and the faster the guaranteed convergence. The actual one can be faster than q says: for A = [10 0; 9 10] q is 9/10, but both methods reach the solution in at most two iterations.',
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
      din: 'dominantaColoane',
      text: {
        ro: 'Pentru un sistem Ax = b cu A strict diagonal dominantă pe coloane, metodele Jacobi și Gauss-Seidel converg din orice pornire: la fiecare iterație, o sumă a modulelor erorilor, cu ponderi pozitive, se înmulțește cu cel mult q, unde q < 1 este cel mai mare raport, pe o coloană, dintre suma celorlalte module și modulul diagonal.',
        en: 'For a system Ax = b with A strictly column diagonally dominant, the Jacobi and Gauss-Seidel methods converge from any start: at every iteration, a sum of the absolute values of the errors, with positive weights, is multiplied by at most q, where q < 1 is the largest ratio, in a column, between the sum of the others and the absolute value on the diagonal.',
      },
      motiv: {
        ro: 'Când se adună ecuațiile, eroarea veche a componentei j apare înmulțită cu elementele coloanei j, iar suma modulelor lor din afara diagonalei este cel mult q|a_jj|. La Jacobi ponderea componentei j este |a_jj|; la Gauss-Seidel, |a_jj| minus suma modulelor de sub el. Spre deosebire de dominanța pe linii, cea mai mare eroare poate crește la o iterație, dar suma ponderată scade la fiecare, cât timp mai este o eroare.',
        en: 'When the equations are added up, the old error of component j appears multiplied by the entries of column j, and the sum of their absolute values off the diagonal is at most q|a_jj|. For Jacobi the weight of component j is |a_jj|; for Gauss-Seidel, |a_jj| minus the sum of the absolute values below it. Unlike for dominance by rows, the largest error can grow at an iteration, but the weighted sum decreases at each one, as long as there is an error left.',
      },
      semne: oIteratie,
      demonstratie: [
        {
          text: {
            ro: 'De demonstrat: dacă A este strict diagonal dominantă pe coloane, iar e este vectorul erorilor înainte de o iterație, suma ponderată a modulelor erorilor de după ea este cel mult q ori cea dinainte. Erorile noi sunt f la Jacobi și g la Gauss-Seidel.',
            en: 'To prove: if A is strictly column diagonally dominant and e is the vector of the errors before an iteration, the weighted sum of the absolute values of the errors after it is at most q times the one before. The new errors are f for Jacobi and g for Gauss-Seidel.',
          },
        },
        {
          text: {
            ro: 'La Jacobi, ecuația i dă a_ii f_i din erorile vechi ale celorlalte componente. Adunând modulele peste toate ecuațiile, |e_j| apare înmulțit cu suma celorlalte module de pe coloana j, care este cel mult q|a_jj|.',
            en: 'For Jacobi, equation i gives a_ii f_i from the old errors of the other components. Adding the absolute values over all the equations, |e_j| appears multiplied by the sum of the other absolute values in column j, which is at most q|a_jj|.',
          },
          formula: 'a_{ii} f_i = -\\sum_{j \\ne i} a_{ij}\\, e_j, \\qquad \\sum_{i=1}^{n} |a_{ii} f_i| \\le \\sum_{j=1}^{n} \\left(\\sum_{i \\ne j} |a_{ij}|\\right) |e_j| \\le q \\sum_{j=1}^{n} |a_{jj} e_j|',
        },
        {
          text: {
            ro: 'La Gauss-Seidel, componentele dinaintea lui i au deja erorile noi. Fie p_j suma modulelor de sub diagonală, pe coloana j, și s_j suma celor de deasupra ei. Adunând modulele, p_j înmulțește eroarea nouă, iar s_j pe cea veche.',
            en: 'For Gauss-Seidel, the components before i already have the new errors. Let p_j be the sum of the absolute values below the diagonal, in column j, and s_j the sum of those above it. Adding the absolute values, p_j multiplies the new error, and s_j the old one.',
          },
          formula: 'a_{ii}\\, g_i = -\\sum_{j < i} a_{ij}\\, g_j - \\sum_{j > i} a_{ij}\\, e_j, \\qquad \\sum_{j=1}^{n} |a_{jj} g_j| \\le \\sum_{j=1}^{n} p_j |g_j| + \\sum_{j=1}^{n} s_j |e_j|',
        },
        {
          text: {
            ro: 'Termenii cu p_j se trec în stânga, unde rămâne ponderea |a_jj| − p_j, pozitivă. Cum p_j + s_j este cel mult q|a_jj|, iar q < 1, s_j este cel mult q(|a_jj| − p_j).',
            en: 'The terms with p_j are moved to the left, where the weight |a_jj| − p_j is left, which is positive. Since p_j + s_j is at most q|a_jj| and q < 1, s_j is at most q(|a_jj| − p_j).',
          },
          formula: '\\sum_{j=1}^{n} (|a_{jj}| - p_j)\\, |g_j| \\le \\sum_{j=1}^{n} s_j |e_j| \\le q \\sum_{j=1}^{n} (|a_{jj}| - p_j)\\, |e_j|',
        },
        {
          text: {
            ro: 'După k iterații suma ponderată este cel mult qᵏ ori cea de la început, deci tinde la 0, iar odată cu ea toate erorile, pentru că ponderile sunt pozitive și nu se schimbă de la o iterație la alta.',
            en: 'After k iterations the weighted sum is at most qᵏ times the one at the start, so it tends to 0, and with it all the errors, because the weights are positive and do not change from one iteration to another.',
          },
        },
      ],
      proba: (A) => {
        const { p, q } = oIteratie({ n: A.length, A })
        // suma cu ponderile w a modulelor de pe coloana j a matricei de iterație, față de ponderea ei
        const contracta = (B: Matrice, w: number[]) => w.every((x, j) => x > 0 && B.reduce((s, l, i) => s + w[i] * Math.abs(l[j]), 0) <= q * x + 1e-9 * x)
        return q < 1 && contracta(matriceIteratie(A, 'jacobi'), A.map((l, j) => Math.abs(l[j]))) && contracta(matriceIteratie(A, 'gs'), A.map((l, j) => Math.abs(l[j]) - p[j][0]))
      },
    },
    {
      ce: 'sistem',
      text: {
        ro: 'Un sistem Ax = b cu A strict diagonal dominantă, pe linii sau pe coloane, se rezolvă prin eliminare fără pivotare, cu algoritmul S_G: triangularizarea cere tot ≈ 2n³/3 flopi, ca la algoritmul S_GPP, dar fără cele ≈ n²/2 comparații și fără interschimbări.',
        en: 'A system Ax = b with A strictly diagonally dominant, by rows or by columns, is solved by elimination without pivoting, with algorithm S_G: the triangularization still takes ≈ 2n³/3 flops, as in algorithm S_GPP, but without the ≈ n²/2 comparisons and without swaps.',
      },
      motiv: {
        ro: 'Toți pivoții sunt nenuli, iar cel mai mare element în modul rămâne mai mic decât de două ori cel de la început, deci nu este nimic de câștigat dintr-o interschimbare. La dominanța pe coloane, S_GPP face comparațiile și nu schimbă nicio linie. Când A are multe zerouri, câștigul este mai mare: fără interschimbări zerourile din afara unei benzi rămân la locul lor.',
        en: 'All the pivots are nonzero, and the largest entry in absolute value stays less than two times the one at the start, so there is nothing to gain from a swap. For dominance by columns, S_GPP makes the comparisons and swaps no row. When A has many zeros the gain is larger: without swaps the zeros outside a band stay in place.',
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
        ro: 'Dacă A este strict diagonal dominantă și simetrică, iar toate elementele diagonale sunt pozitive, A este pozitiv definită.',
        en: 'If A is strictly diagonally dominant and symmetric, and all the diagonal entries are positive, A is positive definite.',
      },
      formula: 'x^T A\\, x \\ge \\sum_{i=1}^{n} \\left(a_{ii} - \\sum_{j \\ne i} |a_{ij}|\\right) x_i^2',
      semne: ({ n }) => ({ x: coloana(n, (i) => [2, -1, 3, 1, -4][i % 5]) }),
      motiv: {
        ro: 'A este simetrică, deci este dominantă pe linii. În xᵀAx, perechea (i, j) aduce 2a_ij x_i x_j, care este cel puțin −|a_ij|(x_i² + x_j²). Adunând peste toate perechile, x_i² rămâne înmulțit cu a_ii minus suma celorlalte |a_ij| de pe linia i, un număr pozitiv. Invers nu este adevărat: [1 2; 2 5] este pozitiv definită, dar pe linia 1 are 1 < 2.',
        en: 'A is symmetric, so it is dominant by rows. In xᵀAx, the pair (i, j) brings 2a_ij x_i x_j, which is at least −|a_ij|(x_i² + x_j²). Adding over all the pairs, x_i² is left multiplied by a_ii minus the sum of the other |a_ij| of row i, a positive number. The converse is not true: [1 2; 2 5] is positive definite, but in row 1 it has 1 < 2.',
      },
      sursa: [{ doc: 'carte', loc: 'Problema 4.38' }],
      proba: (A) => are('spd', A),
    },
  ],
}

export default tip

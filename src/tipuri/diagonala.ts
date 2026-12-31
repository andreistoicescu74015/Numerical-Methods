import { are, rang } from '../natura'
import type { Matrice, TipMatrice } from './_forma'
import { calculeaza, valoriProprii } from './_operatii'

const suma = (deLa: number, panaLa: number, f: (k: number) => number): number => {
  let s = 0
  for (let k = deLa; k <= panaLa; k++) s += f(k)
  return s
}
const diagonala = (D: Matrice): number[] => D.map((l, i) => l[i])
const mare = (x: number[]): number => Math.max(...x.map(Math.abs))
const deAproape = (x: number, y: number): boolean => Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(y))
const norma1 = (A: Matrice): number => Math.max(...A.map((_, j) => A.reduce((s, l) => s + Math.abs(l[j]), 0)))
const normaInf = (A: Matrice): number => Math.max(...A.map((l) => l.reduce((s, x) => s + Math.abs(x), 0)))
// valorile singulare, descrescător: radicalii valorilor proprii ale lui DᵀD
const singulare = (D: Matrice): number[] => valoriProprii(calculeaza('produs', calculeaza('transpusa', D)!.X!, D)!.X!).map((x) => Math.sqrt(Math.max(0, x))).reverse()
// un membru drept oarecare, ca o coloană
const membru = (n: number): Matrice => Array.from({ length: n }, (_, i) => [[3], [-1], [4], [-2], [5], [7]][i % 6])

const tip: TipMatrice = {
  id: 'diagonala',
  ordine: 10,
  titlu: { ro: 'Matrice diagonală', en: 'Diagonal matrix' },
  definitie: {
    ro: 'Doar zerouri în afara diagonalei.',
    en: 'Only zeros off the diagonal.',
  },
  naturi: ['diagonala'],
  litere: { A: 'D', B: 'E' },
  notatie: {
    ro: 'D și E sunt matrice diagonale de ordin n, cu elementele d_ij și e_ij: d_ij = 0 și e_ij = 0 pentru i ≠ j. Elementele de pe diagonală se scriu cu un singur indice, d_1, ..., d_n și e_1, ..., e_n, iar D se scrie și diag(d_1, ..., d_n). D[k] este submatricea lider principală de ordin k, din primele k linii și k coloane ale lui D, iar I este matricea unitate. Aici matricele de acest tip sunt pătrate; aceleași zerouri definesc tipul și pentru o matrice cu m linii și n coloane.',
    en: 'D and E are diagonal matrices of order n, with entries d_ij and e_ij: d_ij = 0 and e_ij = 0 for i ≠ j. The entries on the diagonal are written with a single index, d_1, ..., d_n and e_1, ..., e_n, and D is also written diag(d_1, ..., d_n). D[k] is the leading principal submatrix of order k, made of the first k rows and k columns of D, and I is the identity matrix. Here the matrices of this type are square; the same zeros define the type for a matrix with m rows and n columns too.',
  },
  rost: {
    ro: 'Cu o matrice diagonală, fiecare ecuație are o singură necunoscută: în sistemul Dx = b, linia i spune doar d_i x_i = b_i. O problemă de ordin n se desface astfel în n probleme cu câte un număr. De aceea multe metode caută o matrice diagonală. Pentru orice matrice simetrică A există o matrice ortogonală Q cu care QᵀAQ este diagonală, iar pe diagonala ei stau valorile proprii ale lui A. Pentru orice matrice A există două matrice ortogonale U și V cu care UᵀAV este diagonală, cu valorile singulare ale lui A pe diagonală. Alte metode despart partea diagonală de rest: algoritmul JACOBI rezolvă, la fiecare iterație, un sistem cu matricea formată doar din diagonala lui A. O matrice diagonală apare și când se schimbă unitățile de măsură: înmulțirea cu ea la stânga înmulțește fiecare ecuație a unui sistem cu câte un număr, iar înmulțirea la dreapta înmulțește fiecare coloană, adică schimbă unitatea fiecărei necunoscute.',
    en: 'With a diagonal matrix, every equation has a single unknown: in the system Dx = b, row i says only d_i x_i = b_i. A problem of order n thus splits into n problems with one number each. This is why many methods look for a diagonal matrix. For every symmetric matrix A there is an orthogonal matrix Q for which QᵀAQ is diagonal, and on its diagonal stand the eigenvalues of A. For every matrix A there are two orthogonal matrices U and V for which UᵀAV is diagonal, with the singular values of A on the diagonal. Other methods separate the diagonal part from the rest: algorithm JACOBI solves, at every iteration, a system with the matrix made only of the diagonal of A. A diagonal matrix also arises when units of measure are changed: multiplying by it on the left multiplies every equation of a system by a number, and multiplying on the right multiplies every column, that is changes the unit of every unknown.',
  },
  sursa: [
    { doc: 'slide', curs: 'V', titlu: 'Matrici simetrice - Teorema Spectrala', pentru: { ro: 'Forma diagonală a unei matrice simetrice', en: 'The diagonal form of a symmetric matrix' } },
    { doc: 'slide', curs: 'VI', titlu: 'Descompunerea valorilor singulare - formulare', pentru: { ro: 'Forma diagonală a oricărei matrice', en: 'The diagonal form of any matrix' } },
  ],
  notiuni: ['triunghiulara', 'teorema_spectrala', 'diagonalizabila', 'dvs', 'jacobi', 'ldlt', 'pseudoinversa', 'rezolvitori'],

  afirmatii: [
    {
      operatie: 'transpusa',
      text: {
        ro: 'Transpusa unei matrice diagonale este chiar matricea.',
        en: 'The transpose of a diagonal matrix is the matrix itself.',
      },
      formula: 'D^T = D',
      motiv: {
        ro: 'Transpunerea schimbă între ele elementele (i, j) și (j, i). În afara diagonalei amândouă sunt 0, iar pe diagonală elementul rămâne pe loc.',
        en: 'Transposing swaps entries (i, j) and (j, i). Off the diagonal both are 0, and on the diagonal the entry stays in place.',
      },
      are: [{ natura: 'diagonala' }],
    },
    {
      operatie: 'suma',
      text: {
        ro: 'Suma a două matrice diagonale de același ordin este diagonală.',
        en: 'The sum of two diagonal matrices of the same order is diagonal.',
      },
      formula: '(D + E)_{ii} = d_i + e_i',
      motiv: {
        ro: 'În afara diagonalei, amândoi termenii sumei d_ij + e_ij sunt 0.',
        en: 'Off the diagonal, both terms of the sum d_ij + e_ij are 0.',
      },
      are: [{ natura: 'diagonala' }],
      sursa: [{ doc: 'carte', loc: 'secțiunea 1.6' }],
    },
    {
      operatie: 'produs',
      text: {
        ro: 'Produsul a două matrice diagonale este diagonal, iar ordinea nu contează: DE = ED.',
        en: 'The product of two diagonal matrices is diagonal, and the order does not matter: DE = ED.',
      },
      formula: 'DE = ED, \\quad (DE)_{ii} = d_i\\, e_i',
      motiv: {
        ro: 'În suma termenilor d_ik e_kj, primul factor este nenul cel mult pentru k = i, iar al doilea cel mult pentru k = j. Pentru i ≠ j nu rămâne niciun termen, iar pentru i = j rămâne d_i e_i, același în oricare ordine.',
        en: 'In the sum of the terms d_ik e_kj, the first factor is nonzero at most for k = i, and the second at most for k = j. For i ≠ j no term is left, and for i = j what is left is d_i e_i, the same in either order.',
      },
      are: [{ natura: 'diagonala' }],
      exemplu: { A: [[2, 0], [0, 3]], B: [[4, 0], [0, -1]], rezultat: { X: [[8, 0], [0, -3]] } },
    },
    {
      operatie: 'produs',
      cu: { natura: 'patrata', litera: 'M' },
      text: {
        ro: 'Dacă D este diagonală, iar M este o matrice pătrată de același ordin, produsul DM are linia i a lui M înmulțită cu d_i, iar produsul MD are coloana j a lui M înmulțită cu d_j.',
        en: 'If D is diagonal and M is a square matrix of the same order, the product DM has row i of M multiplied by d_i, and the product MD has column j of M multiplied by d_j.',
      },
      formula: '(DM)_{ij} = d_i\\, m_{ij}, \\qquad (MD)_{ij} = m_{ij}\\, d_j',
      motiv: {
        ro: 'În suma termenilor d_ik m_kj, linia i a lui D are nenul cel mult elementul cu k = i, deci rămâne d_i m_ij. În suma termenilor m_ik d_kj, coloana j a lui D are nenul cel mult elementul cu k = j, deci rămâne m_ij d_j. Zerourile lui M rămân pe loc, de aceea înmulțirea cu D păstrează orice tip definit prin zerouri.',
        en: 'In the sum of the terms d_ik m_kj, row i of D has at most the entry with k = i nonzero, so d_i m_ij is left. In the sum of the terms m_ik d_kj, column j of D has at most the entry with k = j nonzero, so m_ij d_j is left. The zeros of M stay in place, which is why multiplying by D keeps every type defined by zeros.',
      },
      seFace: true,
      exemplu: {
        A: [[2, 0], [0, 3]],
        B: [[1, 1], [1, 1]],
        rezultat: { X: [[2, 2], [3, 3]] },
        text: { ro: 'Este DM: liniile lui M, înmulțite cu 2 și cu 3. În ordinea cealaltă, MD = [2 3; 2 3]: coloanele lui M, înmulțite cu 2 și cu 3.', en: 'This is DM: the rows of M, multiplied by 2 and by 3. In the other order, MD = [2 3; 2 3]: the columns of M, multiplied by 2 and by 3.' },
      },
      sursa: [
        { doc: 'slide', curs: 'II', titlu: 'Matrice in R^(m×n)' },
        { doc: 'carte', loc: 'Propoziția 1.2' },
      ],
    },
    {
      operatie: 'inversa',
      daca: ['nesingulara'],
      text: {
        ro: 'Inversa unei matrice diagonale nesingulare este diagonală, cu 1/d_1, ..., 1/d_n pe diagonală.',
        en: 'The inverse of a nonsingular diagonal matrix is diagonal, with 1/d_1, ..., 1/d_n on the diagonal.',
      },
      formula: '(D^{-1})_{ii} = \\frac{1}{d_i}',
      motiv: {
        ro: 'Determinantul lui D este produsul d_1 d_2 ... d_n, deci D este nesingulară exact când toate numerele d_i sunt nenule. Matricea diagonală cu numerele 1/d_i, înmulțită cu D în oricare ordine, dă numerele d_i · 1/d_i = 1 pe diagonală și 0 în rest, adică I.',
        en: 'The determinant of D is the product d_1 d_2 ... d_n, so D is nonsingular exactly when all the numbers d_i are nonzero. The diagonal matrix with the numbers 1/d_i, multiplied by D in either order, gives the numbers d_i · 1/d_i = 1 on the diagonal and 0 elsewhere, that is I.',
      },
      are: [{ natura: 'diagonala' }],
      exemplu: { A: [[2, 0], [0, -4]], rezultat: { X: [[0.5, 0], [0, -0.25]] } },
    },
    {
      operatie: 'G',
      daca: ['lider'],
      text: {
        ro: 'Dacă D este diagonală și submatricele ei lider principale D[1], ..., D[n−1] sunt nesingulare, eliminarea fără pivotare nu are ce anula: L este matricea unitate, iar U este diagonală, chiar D.',
        en: 'If D is diagonal and its leading principal submatrices D[1], ..., D[n−1] are nonsingular, elimination without pivoting has nothing to annihilate: L is the identity matrix, and U is diagonal, D itself.',
      },
      formula: 'L = I, \\quad U = D',
      motiv: {
        ro: 'Determinantul lui D[k] este d_1 ... d_k, deci ipoteza spune că d_1, ..., d_(n−1) sunt nenule. La pasul k pivotul este d_k, iar sub el sunt doar zerouri, deci toți multiplicatorii sunt 0 și nicio linie nu se schimbă. Dacă D este nesingulară, ipoteza este îndeplinită.',
        en: 'The determinant of D[k] is d_1 ... d_k, so the hypothesis says that d_1, ..., d_(n−1) are nonzero. At step k the pivot is d_k and below it there are only zeros, so all the multipliers are 0 and no row changes. If D is nonsingular, the hypothesis is met.',
      },
      are: [{ factor: 'L', natura: 'diagonala' }, { factor: 'U', natura: 'diagonala' }],
    },
    {
      operatie: 'GPP',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă D este diagonală și nesingulară, eliminarea cu pivotare parțială nu schimbă nimic: P și L sunt matricea unitate, iar U este diagonală, chiar D.',
        en: 'If D is diagonal and nonsingular, elimination with partial pivoting changes nothing: P and L are the identity matrix, and U is diagonal, D itself.',
      },
      formula: 'P = I, \\quad L = I, \\quad U = D',
      motiv: {
        ro: 'La pasul k, de la diagonală în jos coloana k are nenul doar elementul d_k. El este cel mai mare în modul, deci rămâne pivot fără nicio interschimbare, iar multiplicatorii de sub el sunt 0.',
        en: 'At step k, on or below the diagonal column k has only the entry d_k nonzero. It is the largest in absolute value, so it stays the pivot with no swap, and the multipliers below it are 0.',
      },
      are: [{ factor: 'P', natura: 'diagonala' }, { factor: 'L', natura: 'diagonala' }, { factor: 'U', natura: 'diagonala' }],
    },
    {
      operatie: 'cholesky',
      daca: ['spd'],
      text: {
        ro: 'Dacă D este diagonală, simetrică și pozitiv definită, factorul Cholesky L din D = LLᵀ este diagonal, cu √d_1, ..., √d_n pe diagonală.',
        en: 'If D is diagonal, symmetric and positive definite, the Cholesky factor L of D = LLᵀ is diagonal, with √d_1, ..., √d_n on the diagonal.',
      },
      formula: 'l_{ii} = \\sqrt{d_i}',
      motiv: {
        ro: 'D este simetrică oricum, iar xᵀDx este suma termenilor d_i x_i², deci D este pozitiv definită exact când toate numerele d_i sunt pozitive. Coloanele lui L se calculează pe rând: pentru i > k, l_ik este (d_ik − l_i1 l_k1 − ... − l_(i,k−1) l_(k,k−1))/l_kk. Aici d_ik este 0, iar elementele lui L de sub diagonală din coloanele dinainte au ieșit deja 0, deci și l_ik este 0. Pe diagonală rămâne l_kk = √d_k.',
        en: 'D is symmetric anyway, and xᵀDx is the sum of the terms d_i x_i², so D is positive definite exactly when all the numbers d_i are positive. The columns of L are computed one after the other: for i > k, l_ik is (d_ik − l_i1 l_k1 − ... − l_(i,k−1) l_(k,k−1))/l_kk. Here d_ik is 0, and the entries of L below the diagonal in the columns before have already come out 0, so l_ik is 0 too. On the diagonal what is left is l_kk = √d_k.',
      },
      are: [{ factor: 'L', natura: 'diagonala' }],
      exemplu: { A: [[4, 0], [0, 9]], rezultat: { L: [[2, 0], [0, 3]] } },
    },
    {
      operatie: 'qr',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă D este diagonală și nesingulară, în D = QR factorii Q și R sunt diagonali: Q are pe diagonală doar 1 sau −1, iar R are numerele d_i, fiecare cu semnul lui sau cu cel opus.',
        en: 'If D is diagonal and nonsingular, in D = QR the factors Q and R are diagonal: Q has only 1 or −1 on the diagonal, and R has the numbers d_i, each with its sign or with the opposite one.',
      },
      formula: '|q_{ii}| = 1, \\quad r_{ii} = q_{ii}\\, d_i',
      motiv: {
        ro: 'R este nesingulară odată cu D, iar inversa ei este tot superior triunghiulară, deci și Q = DR⁻¹ are zerouri sub diagonală. La fel are inversa lui Q. Dar Q este ortogonală, deci inversa ei este Qᵀ, care are zerouri deasupra diagonalei. Rămâne doar diagonala. Din QᵀQ = I rezultă apoi că pătratele elementelor ei sunt 1, iar din R = QᵀD rezultă R.',
        en: 'R is nonsingular together with D, and its inverse is again upper triangular, so Q = DR⁻¹ has zeros below the diagonal too. So does the inverse of Q. But Q is orthogonal, so its inverse is Qᵀ, which has zeros above the diagonal. Only the diagonal is left. From QᵀQ = I it then follows that the squares of its entries are 1, and from R = QᵀD follows R.',
      },
      are: [{ factor: 'Q', natura: 'diagonala' }, { factor: 'R', natura: 'diagonala' }],
      exemplu: { A: [[2, 0], [0, -3]], rezultat: { Q: [[1, 0], [0, -1]], R: [[2, 0], [0, 3]] } },
    },
    {
      operatie: 'pasQR',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă D este diagonală și nesingulară, un pas QR (D = QR, apoi RQ) nu schimbă nimic: RQ este diagonală, chiar D.',
        en: 'If D is diagonal and nonsingular, a QR step (D = QR, then RQ) changes nothing: RQ is diagonal, D itself.',
      },
      formula: 'RQ = D',
      motiv: {
        ro: 'Q și R sunt diagonale, iar produsul a două matrice diagonale nu depinde de ordine: RQ = QR = D. Algoritmul QR caută valorile proprii pe diagonală, iar aici ele sunt deja acolo.',
        en: 'Q and R are diagonal, and the product of two diagonal matrices does not depend on the order: RQ = QR = D. The QR algorithm looks for the eigenvalues on the diagonal, and here they are already there.',
      },
      are: [{ natura: 'diagonala' }],
    },
  ],
  faraAfirmatie: {
    ldlt: {
      ro: 'O matrice diagonală este deja un produs LDLᵀ: L este matricea unitate, iar factorul diagonal este chiar matricea.',
      en: 'A diagonal matrix is already a product LDLᵀ: L is the identity matrix, and the diagonal factor is the matrix itself.',
    },
  },

  fapte: [
    {
      ce: 'memorie',
      text: {
        ro: 'O matrice diagonală de ordin n are cel mult n elemente nenule, deci se poate memora într-un vector de lungime n, în loc de un tablou cu n² elemente.',
        en: 'A diagonal matrix of order n has at most n nonzero entries, so it can be stored in a vector of length n, instead of an array with n² entries.',
      },
      motiv: {
        ro: 'Pe fiecare linie poate fi nenul un singur element, cel de pe diagonală; vectorul are numerele d_1, ..., d_n.',
        en: 'In every row a single entry can be nonzero, the one on the diagonal; the vector holds the numbers d_1, ..., d_n.',
      },
      numere: {
        n: (n) => suma(1, n, (i) => suma(1, n, (j) => (i === j ? 1 : 0))),
        'n²': (n) => suma(1, n, () => suma(1, n, () => 1)),
      },
      proba: (D) => D.flat().filter((x) => x !== 0).length <= D.length,
    },
    {
      ce: 'produsVector',
      text: {
        ro: 'Produsul y = Dx dintre o matrice diagonală D și un vector x costă n flopi, față de 2n² − n la o matrice plină.',
        en: 'The product y = Dx of a diagonal matrix D and a vector x takes n flops, against 2n² − n for a full matrix.',
      },
      formula: 'y_i = d_i\\, x_i',
      semne: ({ n, A }) => ({ x: membru(n), y: calculeaza('produs', A, membru(n))!.X! }),
      motiv: {
        ro: 'Fiecare componentă a lui y cere o singură înmulțire. La o matrice plină, o linie cere n înmulțiri și n − 1 adunări.',
        en: 'Every component of y takes a single multiplication. For a full matrix, a row takes n multiplications and n − 1 additions.',
      },
      numere: {
        n: (n) => suma(1, n, () => 1),
        '2n² − n': (n) => suma(1, n, () => n + (n - 1)),
      },
    },
    {
      ce: 'norma',
      text: {
        ro: 'Pentru o matrice diagonală, norma 1, norma 2 și norma ∞ sunt egale între ele: fiecare este cel mai mare |d_i|. Dacă matricea este și nesingulară, numărul ei de condiționare κ_2 este câtul dintre cel mai mare și cel mai mic |d_i|.',
        en: 'For a diagonal matrix, norm 1, norm 2 and norm ∞ are equal to each other: each is the largest |d_i|. If the matrix is also nonsingular, its condition number κ_2 is the quotient of the largest and the smallest |d_i|.',
      },
      motiv: {
        ro: 'Pe fiecare coloană și pe fiecare linie este cel mult un element nenul, deci sumele de module din norma 1 și din norma ∞ sunt chiar numerele |d_i|. Pentru norma 2, pătratul normei lui Dx este suma termenilor d_i² x_i², cel mult pătratul celui mai mare |d_i| înmulțit cu pătratul normei lui x. Egalitatea se atinge când x are 1 pe poziția acelui |d_i| și 0 în rest. Inversa are pe diagonală numerele 1/d_i, deci norma ei este 1 împărțit la cel mai mic |d_i|.',
        en: 'In every column and in every row there is at most one nonzero entry, so the sums of absolute values in norm 1 and in norm ∞ are the numbers |d_i| themselves. For norm 2, the square of the norm of Dx is the sum of the terms d_i² x_i², at most the square of the largest |d_i| times the square of the norm of x. Equality is reached when x has 1 in the position of that |d_i| and 0 elsewhere. The inverse has the numbers 1/d_i on its diagonal, so its norm is 1 divided by the smallest |d_i|.',
      },
      notiune: 'norma_matriceala',
      proba: (D) => {
        const d = diagonala(D)
        const norme = { 1: norma1(D), 2: singulare(D)[0], inf: normaInf(D) }
        const inversa = are('nesingulara', D) ? calculeaza('inversa', D)!.X! : null
        return Object.values(norme).every((x) => deAproape(x, mare(d))) && (!inversa || deAproape(norme[2] * singulare(inversa)[0], mare(d) / Math.min(...d.map(Math.abs))))
      },
    },
    {
      ce: 'determinant',
      text: {
        ro: 'Determinantul unei matrice diagonale este produsul elementelor de pe diagonală, deci matricea este nesingulară exact când niciunul dintre ele nu este 0.',
        en: 'The determinant of a diagonal matrix is the product of the entries on the diagonal, so the matrix is nonsingular exactly when none of them is 0.',
      },
      formula: '\\det D = \\prod_{i=1}^{n} d_i',
      motiv: {
        ro: 'Se dezvoltă după prima linie, care are nenul cel mult pe d_1: rămâne d_1 înmulțit cu determinantul matricei diagonale cu d_2, ..., d_n, la care se face același lucru.',
        en: 'It is expanded along the first row, which has at most d_1 nonzero: what is left is d_1 times the determinant of the diagonal matrix with d_2, ..., d_n, on which the same is done.',
      },
      notiune: 'determinant',
      proba: (D) => are('nesingulara', D) === diagonala(D).every((x) => x !== 0),
    },
    {
      ce: 'rang',
      text: {
        ro: 'Rangul unei matrice diagonale este numărul elementelor nenule de pe diagonala ei.',
        en: 'The rank of a diagonal matrix is the number of nonzero entries on its diagonal.',
      },
      motiv: {
        ro: 'Coloana i are cel mult un element nenul, d_i, pe linia i. Coloanele cu d_i ≠ 0 au deci elementele nenule pe linii diferite, așa că sunt independente; celelalte sunt nule.',
        en: 'Column i has at most one nonzero entry, d_i, in row i. The columns with d_i ≠ 0 therefore have their nonzero entries in different rows, so they are independent; the others are zero.',
      },
      notiune: 'rang',
      proba: (D) => rang(D) === diagonala(D).filter((x) => x !== 0).length,
    },
    {
      ce: 'valoriProprii',
      text: {
        ro: 'Valorile proprii ale unei matrice diagonale sunt numerele d_1, ..., d_n de pe diagonală, iar vectorul cu 1 pe poziția i și 0 în rest este vector propriu pentru d_i.',
        en: 'The eigenvalues of a diagonal matrix are the numbers d_1, ..., d_n on the diagonal, and the vector with 1 in position i and 0 elsewhere is an eigenvector for d_i.',
      },
      formula: '\\det(D - \\lambda I) = \\prod_{i=1}^{n} (d_i - \\lambda)',
      semne: () => ({ '\\lambda': 0.5 }),
      motiv: {
        ro: 'D − λI este tot diagonală, cu numerele d_i − λ, deci determinantul ei este 0 exact când λ este unul dintre d_i. Înmulțită cu vectorul care are 1 pe poziția i și 0 în rest, D dă coloana ei i, adică acel vector înmulțit cu d_i.',
        en: 'D − λI is diagonal too, with the numbers d_i − λ, so its determinant is 0 exactly when λ is one of the d_i. Multiplied by the vector that has 1 in position i and 0 elsewhere, D gives its column i, that is this vector times d_i.',
      },
      proba: (D) => D.every((l, i) => l.every((x, j) => i === j || (x === 0 && D[j][i] === 0))),
    },
    {
      ce: 'dvs',
      text: {
        ro: 'Dacă D este diagonală, și DᵀD este diagonală, cu d_1², ..., d_n² pe diagonală. De aceea valorile singulare ale lui D sunt numerele |d_1|, ..., |d_n|, așezate descrescător.',
        en: 'If D is diagonal, DᵀD is diagonal too, with d_1², ..., d_n² on the diagonal. This is why the singular values of D are the numbers |d_1|, ..., |d_n|, in decreasing order.',
      },
      motiv: {
        ro: 'Dᵀ = D, iar produsul a două matrice diagonale înmulțește diagonalele element cu element. Valorile singulare ale unei matrice sunt radicalii valorilor proprii ale produsului dintre transpusa ei și ea, iar valorile proprii ale lui DᵀD sunt elementele de pe diagonala ei.',
        en: 'Dᵀ = D, and the product of two diagonal matrices multiplies the diagonals entry by entry. The singular values of a matrix are the square roots of the eigenvalues of the product of its transpose and itself, and the eigenvalues of DᵀD are the entries on its diagonal.',
      },
      notiune: 'valori_proprii_dvs',
      proba: (D) => {
        const d = diagonala(D).map(Math.abs).sort((x, y) => y - x)
        return singulare(D).every((x, i) => deAproape(x, d[i]))
      },
    },
    {
      ce: 'sistem',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă D este diagonală și nesingulară, un sistem Dx = b se rezolvă cu n împărțiri.',
        en: 'If D is diagonal and nonsingular, a system Dx = b is solved with n divisions.',
      },
      formula: 'x_i = \\frac{b_i}{d_i}',
      semne: ({ n, A }) => ({ b: membru(n), x: calculeaza('produs', calculeaza('inversa', A)!.X!, membru(n))!.X! }),
      motiv: {
        ro: 'Ecuația i conține o singură necunoscută, d_i x_i = b_i, iar d_i este nenul pentru că D este nesingulară. Ecuațiile se pot rezolva în orice ordine, chiar toate deodată.',
        en: 'Equation i has a single unknown, d_i x_i = b_i, and d_i is nonzero because D is nonsingular. The equations can be solved in any order, even all at once.',
      },
      numere: { n: (n) => suma(1, n, () => 1) },
    },
    {
      ce: 'cmmp',
      text: {
        ro: 'Dacă D este diagonală și are și zerouri pe diagonală, norma 2 a vectorului b − Dx este cea mai mică atunci când x_i = b_i/d_i pentru fiecare d_i nenul. Celelalte componente ale lui x se pot alege oricum; dacă se aleg 0, și norma lui x este cea mai mică.',
        en: 'If D is diagonal and also has zeros on the diagonal, norm 2 of the vector b − Dx is smallest when x_i = b_i/d_i for every nonzero d_i. The other components of x can be chosen in any way; if they are chosen 0, the norm of x is smallest too.',
      },
      motiv: {
        ro: 'Pătratul normei este suma termenilor (b_i − d_i x_i)², iar fiecare necunoscută apare într-un singur termen. Pentru d_i nenul, termenul se poate face 0. Pentru d_i = 0 el rămâne b_i², oricare ar fi x_i. Vectorul x găsit cu 0 pe acele poziții este D⁺b, unde D⁺ este pseudoinversa lui D: diagonală, cu 1/d_i pentru d_i nenul și 0 în rest.',
        en: 'The square of the norm is the sum of the terms (b_i − d_i x_i)², and every unknown appears in a single term. For a nonzero d_i, the term can be made 0. For d_i = 0 it stays b_i², whatever x_i is. The vector x found with 0 in those positions is D⁺b, where D⁺ is the pseudoinverse of D: diagonal, with 1/d_i for a nonzero d_i and 0 elsewhere.',
      },
      notiune: 'pseudoinversa',
      proba: (D) => {
        const b = membru(D.length)
        const x = D.map((l, i) => (l[i] ? b[i][0] / l[i] : 0))
        const rest = (y: number[]) => D.reduce((s, l, i) => s + (b[i][0] - l.reduce((t, e, j) => t + e * y[j], 0)) ** 2, 0)
        return x.every((_, i) => [-0.5, 0.25, 1].every((h) => rest(x.map((e, j) => (j === i ? e + h : e))) >= rest(x) - 1e-9))
      },
    },
    {
      ce: 'altul',
      titlu: { ro: 'Puterile', en: 'Powers' },
      text: {
        ro: 'Puterile unei matrice diagonale sunt tot diagonale: puterea k are pe diagonală numerele d_1ᵏ, ..., d_nᵏ.',
        en: 'The powers of a diagonal matrix are diagonal too: the k-th power has the numbers d_1ᵏ, ..., d_nᵏ on its diagonal.',
      },
      formula: '(D^{k})_{ii} = d_i^k',
      motiv: {
        ro: 'Produsul a două matrice diagonale înmulțește diagonalele element cu element, deci fiecare înmulțire cu D mai adaugă un factor d_i. De aceea puterile unei matrice simetrice A = QDQᵀ, cu Q ortogonală, se scriu la fel, cu puterile lui D în locul lui D: în produs, fiecare QᵀQ dintre doi factori este I.',
        en: 'The product of two diagonal matrices multiplies the diagonals entry by entry, so every multiplication by D adds one more factor d_i. This is why the powers of a symmetric matrix A = QDQᵀ, with Q orthogonal, are written in the same way, with the powers of D in place of D: in the product, every QᵀQ between two factors is I.',
      },
      notiune: 'diagonalizabila',
    },
    {
      ce: 'altul',
      titlu: { ro: 'Legătura cu matricele triunghiulare', en: 'The link with triangular matrices' },
      text: {
        ro: 'O matrice este diagonală exact când este și inferior triunghiulară, și superior triunghiulară.',
        en: 'A matrix is diagonal exactly when it is both lower triangular and upper triangular.',
      },
      motiv: {
        ro: 'Prima însușire cere zerouri deasupra diagonalei, a doua cere zerouri sub ea; împreună cer zerouri peste tot în afara diagonalei. De aceea, ce este adevărat despre orice matrice inferior triunghiulară, sau despre orice matrice superior triunghiulară, este adevărat și despre una diagonală.',
        en: 'The first property asks for zeros above the diagonal, the second for zeros below it; together they ask for zeros everywhere off the diagonal. This is why what is true of every lower triangular matrix, or of every upper triangular matrix, is true of a diagonal one too.',
      },
      proba: (D) => are('inferior', D) && are('superior', D),
    },
  ],
}

export default tip

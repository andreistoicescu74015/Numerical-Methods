import { are, oricare } from '../natura'
import type { Conditie, Matrice, TipMatrice } from './_forma'
import { calculeaza, determinant, valoriProprii } from './_operatii'

const ori = (A: Matrice, B: Matrice): Matrice => calculeaza('produs', A, B)!.X!
const transpusa = (A: Matrice): Matrice => calculeaza('transpusa', A)!.X!
const maxim = (A: Matrice): number => Math.max(...A.flat().map(Math.abs))
const scade = (A: Matrice, x: number): Matrice => A.map((l, i) => l.map((e, j) => (i === j ? e - x : e)))

// det(A − xI) și det(X − xI) în n + 1 puncte: polinoamele caracteristice, de grad n, sunt atunci aceleași
const acelasiPolinom = (A: Matrice, X: Matrice): boolean =>
  Array.from({ length: A.length + 1 }, (_, k) => k - 2).every((x) => ((a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(a)))(determinant(scade(A, x)), determinant(scade(X, x))))

// Coloanele lui Aᵏ, cu k = 2³⁰, prin ridicări repetate la pătrat, fiecare împărțită la cel mai mare element: direcțiile la
// care ajunge metoda puterii din e_1, ..., e_n. Din ele, λ_1 și cât de departe rămâne AP de λ_1 P.
function dinPutere(A: Matrice): { lambda: number; rest: number } {
  let P = A.map((l) => l.map((x) => x / maxim(A)))
  for (let k = 0; k < 30; k++) {
    const Q = P.map((l) => P[0].map((_, j) => l.reduce((s, x, i) => s + x * P[i][j], 0)))
    const m = maxim(Q)
    P = Q.map((l) => l.map((x) => x / m))
  }
  const AP = A.map((l) => P[0].map((_, j) => l.reduce((s, x, i) => s + x * P[i][j], 0)))
  const lambda = AP.flat().reduce((s, x, i) => s + x * P.flat()[i], 0) / P.flat().reduce((s, x) => s + x * x, 0)
  return { lambda, rest: maxim(AP.map((l, i) => l.map((x, j) => x - lambda * P[i][j]))) / Math.abs(lambda) }
}
// Mai mult decât atât rămâne când valorile proprii cele mai mari sunt două: λ și −λ sau o pereche complexă.
const APROAPE = 1e-4

const ACEEASI: Conditie = { spus: { ro: 'B = A', en: 'B = A' }, tine: (A, B) => A.every((l, i) => l.every((x, j) => x === B![i][j])) }

const tip: TipMatrice = {
  id: 'cuValoareDominanta',
  ordine: 140,
  titlu: { ro: 'Matrice cu o valoare proprie dominantă', en: 'Matrix with a dominant eigenvalue' },
  definitie: {
    ro: 'O valoare proprie nenulă, poate repetată, este mai mare în modul decât oricare alta.',
    en: 'A nonzero eigenvalue, perhaps repeated, is larger in absolute value than any other.',
  },
  naturi: ['cuValoareDominanta'],
  litere: { A: 'A', B: 'B' },
  notatie: {
    ro: 'A și B sunt matrice reale de ordin n, fiecare cu o valoare proprie dominantă. Cea a lui A se notează λ_1: este nenulă, iar |λ_1| este mai mare decât modulul oricărei valori proprii a lui A diferite de λ_1. Ea se poate repeta, ca la matricea unitate I, unde toate valorile proprii sunt 1. A[k] este submatricea lider principală de ordin k, din primele k linii și k coloane ale lui A.',
    en: 'A and B are real matrices of order n, each with a dominant eigenvalue. That of A is denoted λ_1: it is nonzero, and |λ_1| is larger than the absolute value of every eigenvalue of A different from λ_1. It may repeat, as for the identity matrix I, where all the eigenvalues are 1. A[k] is the leading principal submatrix of order k, made of the first k rows and k columns of A.',
  },
  rost: {
    ro: 'Când un vector se înmulțește de multe ori cu aceeași matrice, partea lui care ține de valoarea proprie dominantă, dacă este nenulă, ajunge să fie de oricâte ori mai mare decât celelalte. De aici vin două lucruri. Când A are o valoare proprie dominantă, comportarea după mult timp a unui proces y ← Ay se citește, în general, din λ_1 și din vectorii ei proprii. Un astfel de proces poate descrie o populație împărțită pe vârste, cu aceleași rate de naștere și de supraviețuire în fiecare an: numărul celor de o anumită vârstă în anul următor este o combinație liniară a numerelor de acum. Și metoda puterii, algoritmul MP, găsește un vector propriu al lui λ_1 numai prin înmulțiri matrice-vector; cu ea a fost calculată ordinea paginilor web după importanță. Dacă două valori proprii diferite au amândouă cel mai mare modul, șirul oscilează în general și nu se apropie de nicio direcție. Când ele sunt λ și −λ, cu λ reală, le desparte o deplasare cu un număr real μ nenul: A − μI are valorile proprii λ − μ și −λ − μ, cu module diferite. O pereche complexă, λ și conjugata ei, nu se desparte așa: după ce se scade un μ real, cele două sunt tot conjugate, deci au același modul. Tipul nu se vede pe elementele matricei. Orice matrice simetrică și pozitiv definită este așa, pentru că are toate valorile proprii pozitive.',
    en: 'When a vector is multiplied many times by the same matrix, the part of it that belongs to the dominant eigenvalue, if it is nonzero, ends up larger than the others by any factor one likes. Two things come from here. When A has a dominant eigenvalue, the long-term behaviour of a process y ← Ay is read, in general, from λ_1 and its eigenvectors. Such a process can describe a population divided by age, with the same birth and survival rates every year: the number of those of a given age next year is a linear combination of the present numbers. And the power method, algorithm MP, finds an eigenvector of λ_1 only by matrix-vector multiplications; it was used to compute the ranking of web pages by importance. If two different eigenvalues both have the largest absolute value, the sequence in general oscillates and approaches no direction. When they are λ and −λ, with λ real, a shift by a nonzero real number μ separates them: A − μI has the eigenvalues λ − μ and −λ − μ, with different absolute values. A complex pair, λ and its conjugate, is not separated this way: after a real μ is subtracted, the two are still conjugate, so they have the same absolute value. The type is not seen on the entries of the matrix. Every symmetric positive definite matrix is like this, because it has all its eigenvalues positive.',
  },
  sursa: [{ doc: 'slide', curs: 'I', titlu: 'Aplicatii ale algoritmilor MN', pentru: { ro: 'Ordinea paginilor web', en: 'The ranking of web pages' } }],
  notiuni: ['metoda_puterii', 'metoda_puterii_inverse', 'deplasare', 'spectru', 'raza_spectrala', 'asemanare', 'proprii_triunghiulara', 'multiplicitate', 'rezolvitori'],

  afirmatii: [
    {
      operatie: 'transpusa',
      text: {
        ro: 'Transpusa unei matrice cu o valoare proprie dominantă are aceeași valoare proprie dominantă.',
        en: 'The transpose of a matrix with a dominant eigenvalue has the same dominant eigenvalue.',
      },
      motiv: {
        ro: 'Aᵀ − λI este transpusa lui A − λI, iar o matrice și transpusa ei au același determinant. Cele două matrice au deci același polinom caracteristic și aceleași valori proprii, cu aceleași multiplicități. Vectorii proprii sunt în general alții: cei ai lui Aᵀ sunt vectorii proprii la stânga ai lui A.',
        en: 'Aᵀ − λI is the transpose of A − λI, and a matrix and its transpose have the same determinant. The two matrices therefore have the same characteristic polynomial and the same eigenvalues, with the same multiplicities. The eigenvectors are in general others: those of Aᵀ are the left eigenvectors of A.',
      },
      notiune: 'vector_propriu_stanga',
      are: [{ natura: 'cuValoareDominanta' }],
      proba: ({ A, da: { X } }) => acelasiPolinom(A, X!),
    },
    {
      operatie: 'suma',
      text: {
        ro: 'Suma a două matrice cu o valoare proprie dominantă nu are, în general, o valoare proprie dominantă.',
        en: 'The sum of two matrices with a dominant eigenvalue does not have, in general, a dominant eigenvalue.',
      },
      motiv: {
        ro: 'Valorile proprii ale unei sume nu se află din ale termenilor. Nici când cele două matrice au aceiași vectori proprii, și valorile proprii chiar se adună două câte două, nu este de ajuns: semnele pot face ca două sume diferite să aibă același modul.',
        en: 'The eigenvalues of a sum cannot be found from those of the terms. Even when the two matrices have the same eigenvectors, and the eigenvalues do add up in pairs, this is not enough: the signs can give two different sums the same absolute value.',
      },
      nuAre: { natura: 'cuValoareDominanta' },
      exemplu: { A: [[2, 0], [0, 1]], B: [[1, 0], [0, -4]], rezultat: { X: [[3, 0], [0, -3]] } },
    },
    {
      operatie: 'produs',
      daca: [ACEEASI],
      valori: (n, rnd) => {
        const A = oricare('cuValoareDominanta', [n, n], rnd) as Matrice
        return [A, A]
      },
      text: {
        ro: 'Dacă A are o valoare proprie dominantă și B = A, produsul lor, pătratul lui A, are și el o valoare proprie dominantă.',
        en: 'If A has a dominant eigenvalue and B = A, their product, the square of A, has a dominant eigenvalue too.',
      },
      motiv: {
        ro: 'Dacă Ax = λx, atunci A²x = λ²x, iar valorile proprii ale lui A² sunt exact pătratele celor ale lui A. Ridicarea la pătrat păstrează ordinea modulelor, deci λ_1² este dominantă. La fel, puterea k a lui A are valoarea dominantă λ_1ᵏ, iar raportul dintre modulul altei valori proprii și al ei, |λ/λ_1|ᵏ, scade la fiecare înmulțire. Pe asta se sprijină metoda puterii.',
        en: 'If Ax = λx, then A²x = λ²x, and the eigenvalues of A² are exactly the squares of those of A. Squaring keeps the order of the absolute values, so λ_1² is dominant. In the same way, the power k of A has the dominant value λ_1ᵏ, and the ratio between the absolute value of another eigenvalue and its own, |λ/λ_1|ᵏ, decreases with every multiplication. The power method rests on this.',
      },
      notiune: 'metoda_puterii',
      are: [{ natura: 'cuValoareDominanta' }],
      exemplu: { A: [[2, 1], [1, 2]], B: [[2, 1], [1, 2]], rezultat: { X: [[5, 4], [4, 5]] }, text: { ro: 'A are valorile proprii 3 și 1, iar A² are 9 și 1.', en: 'A has the eigenvalues 3 and 1, and A² has 9 and 1.' } },
    },
    {
      operatie: 'produs',
      text: {
        ro: 'Produsul a două matrice cu o valoare proprie dominantă nu are, în general, o valoare proprie dominantă.',
        en: 'The product of two matrices with a dominant eigenvalue does not have, in general, a dominant eigenvalue.',
      },
      motiv: {
        ro: 'Valorile proprii ale unui produs nu sunt, în general, produse ale valorilor proprii. Chiar și atunci când sunt, ca la două matrice diagonale, direcția în care crește cel mai mult una poate fi cea în care cealaltă crește puțin, iar două produse diferite pot avea același modul.',
        en: 'The eigenvalues of a product are not, in general, products of the eigenvalues. Even when they are, as for two diagonal matrices, the direction in which one grows the most can be the one in which the other grows little, and two different products can have the same absolute value.',
      },
      nuAre: { natura: 'cuValoareDominanta' },
      exemplu: { A: [[2, 0], [0, 1]], B: [[1, 0], [0, -2]], rezultat: { X: [[2, 0], [0, -2]] } },
    },
    {
      operatie: 'inversa',
      daca: ['nesingulara'],
      text: {
        ro: 'Inversa unei matrice nesingulare cu o valoare proprie dominantă nu are, în general, o valoare proprie dominantă.',
        en: 'The inverse of a nonsingular matrix with a dominant eigenvalue does not have, in general, a dominant eigenvalue.',
      },
      motiv: {
        ro: 'Valorile proprii ale inversei sunt 1/λ, deci cea mai mare în modul vine din cea mai mică a lui A, despre care tipul nu spune nimic. Inversa are una dominantă exact când o singură valoare proprie a lui A are cel mai mic modul. Metoda puterii inverse se folosește de asta: când μ este mult mai aproape de o valoare proprie decât de toate celelalte, inversa lui A − μI are una mult mai mare în modul decât celelalte.',
        en: 'The eigenvalues of the inverse are 1/λ, so the largest in absolute value comes from the smallest of A, about which the type says nothing. The inverse has a dominant one exactly when a single eigenvalue of A has the smallest absolute value. The inverse power method uses this: when μ is much closer to one eigenvalue than to all the others, the inverse of A − μI has one much larger in absolute value than the others.',
      },
      notiune: 'metoda_puterii_inverse',
      nuAre: { natura: 'cuValoareDominanta' },
      exemplu: { A: [[2, 0, 0], [0, 1, 0], [0, 0, -1]], rezultat: { X: [[0.5, 0, 0], [0, 1, 0], [0, 0, -1]] } },
    },
    {
      operatie: 'G',
      daca: ['spd'],
      text: {
        ro: 'Dacă A este simetrică și pozitiv definită, deci cu o valoare proprie dominantă, factorii L și U din A = LU, fără pivotare, au și ei câte o valoare proprie dominantă.',
        en: 'If A is symmetric and positive definite, hence with a dominant eigenvalue, the factors L and U of A = LU, without pivoting, each have a dominant eigenvalue too.',
      },
      motiv: {
        ro: 'Valorile proprii ale unei matrice triunghiulare sunt elementele ei diagonale. La L toate sunt 1. La U sunt pivoții, care la o matrice pozitiv definită sunt toți pozitivi, deci cel mai mare dintre ei este dominant, chiar dacă se repetă. El nu este, în general, valoarea dominantă a lui A: pentru [2 1; 1 2], cu valorile proprii 3 și 1, pivoții sunt 2 și 3/2.',
        en: 'The eigenvalues of a triangular matrix are its diagonal entries. For L they are all 1. For U they are the pivots, which for a positive definite matrix are all positive, so the largest of them is dominant, even if it repeats. It is not, in general, the dominant value of A: for [2 1; 1 2], with the eigenvalues 3 and 1, the pivots are 2 and 3/2.',
      },
      notiune: 'proprii_triunghiulara',
      are: [{ factor: 'L', natura: 'cuValoareDominanta' }, { factor: 'U', natura: 'cuValoareDominanta' }],
      exemplu: { A: [[2, 1], [1, 2]], rezultat: { L: [[1, 0], [0.5, 1]], U: [[2, 1], [0, 1.5]] } },
    },
    {
      operatie: 'G',
      daca: ['lider'],
      text: {
        ro: 'Dacă A are o valoare proprie dominantă și submatricele lider principale A[1], ..., A[n−1] nesingulare, factorul U din A = LU, fără pivotare, nu are, în general, o valoare proprie dominantă.',
        en: 'If A has a dominant eigenvalue and nonsingular leading principal submatrices A[1], ..., A[n−1], the factor U of A = LU, without pivoting, does not have, in general, a dominant eigenvalue.',
      },
      motiv: {
        ro: 'Valorile proprii ale lui U sunt pivoții, de pe diagonala lui, și nu sunt, în general, cele ale lui A: eliminarea înmulțește A doar la stânga, deci nu este, în general, o transformare de asemănare. De aceea valorile proprii ale lui A nu se citesc de pe diagonala lui U. Iar doi pivoți diferiți pot avea același modul, ca în exemplu.',
        en: 'The eigenvalues of U are the pivots, on its diagonal, and they are not, in general, those of A: elimination multiplies A only on the left, so it is not, in general, a similarity transformation. This is why the eigenvalues of A are not read from the diagonal of U. And two different pivots can have the same absolute value, as in the example.',
      },
      notiune: 'asemanare',
      nuAre: { factor: 'U', natura: 'cuValoareDominanta' },
      exemplu: {
        A: [[1, 1], [2, 1]],
        rezultat: { L: [[1, 0], [2, 1]], U: [[1, 1], [0, -1]] },
        text: { ro: 'A are valorile proprii 1 + √2 și 1 − √2, iar U are 1 și −1.', en: 'A has the eigenvalues 1 + √2 and 1 − √2, and U has 1 and −1.' },
      },
    },
    {
      operatie: 'GPP',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă A este nesingulară și are o valoare proprie dominantă, factorul U din PA = LU, cu pivotare parțială, nu are, în general, o valoare proprie dominantă.',
        en: 'If A is nonsingular and has a dominant eigenvalue, the factor U of PA = LU, with partial pivoting, does not have, in general, a dominant eigenvalue.',
      },
      motiv: {
        ro: 'Și aici U are pe diagonală pivoții, iar A este înmulțită doar la stânga. În plus, chiar și numai interschimbarea liniilor poate schimba valorile proprii: PA nu este, în general, asemenea cu A.',
        en: 'Here too U has the pivots on its diagonal, and A is multiplied only on the left. Moreover, swapping the rows alone can already change the eigenvalues: PA is not, in general, similar to A.',
      },
      nuAre: { factor: 'U', natura: 'cuValoareDominanta' },
      exemplu: {
        A: [[1, 0], [2, 4]],
        rezultat: { P: [[0, 1], [1, 0]], L: [[1, 0], [0.5, 1]], U: [[2, 4], [0, -2]] },
        text: { ro: 'A are valorile proprii 4 și 1, iar U are 2 și −2.', en: 'A has the eigenvalues 4 and 1, and U has 2 and −2.' },
      },
    },
    {
      operatie: 'ldlt',
      daca: ['spd'],
      text: {
        ro: 'Dacă A este simetrică și pozitiv definită, deci cu o valoare proprie dominantă, factorii L și D din A = LDLᵀ au și ei câte o valoare proprie dominantă.',
        en: 'If A is symmetric and positive definite, hence with a dominant eigenvalue, the factors L and D of A = LDLᵀ each have a dominant eigenvalue too.',
      },
      motiv: {
        ro: 'L are 1 pe diagonală, deci toate valorile ei proprii sunt 1. D este diagonală, iar elementele ei, pivoții, sunt valorile ei proprii. Toți sunt pozitivi, deci cel mai mare dintre ei este dominant, chiar dacă se repetă. El nu este însă, în general, valoarea dominantă a lui A, pentru că D și A nu sunt, în general, asemenea.',
        en: 'L has 1 on the diagonal, so all its eigenvalues are 1. D is diagonal, and its entries, the pivots, are its eigenvalues. They are all positive, so the largest of them is dominant, even if it repeats. But it is not, in general, the dominant value of A, because D and A are not, in general, similar.',
      },
      are: [{ factor: 'L', natura: 'cuValoareDominanta' }, { factor: 'D', natura: 'cuValoareDominanta' }],
      exemplu: { A: [[4, 2], [2, 3]], rezultat: { L: [[1, 0], [0.5, 1]], D: [[4, 0], [0, 2]] } },
    },
    {
      operatie: 'ldlt',
      daca: ['simetrica', 'lider'],
      text: {
        ro: 'Dacă A este simetrică, cu o valoare proprie dominantă, și are submatricele lider principale A[1], ..., A[n−1] nesingulare, factorul D din A = LDLᵀ nu are, în general, o valoare proprie dominantă.',
        en: 'If A is symmetric, with a dominant eigenvalue, and has nonsingular leading principal submatrices A[1], ..., A[n−1], the factor D of A = LDLᵀ does not have, in general, a dominant eigenvalue.',
      },
      motiv: {
        ro: 'A se înmulțește de amândouă părțile, dar la dreapta cu transpusa, nu cu inversa: este o congruență, nu neapărat și o asemănare, deci valorile proprii se pot schimba. Pivoții pot avea semne diferite, iar doi dintre ei pot fi opuși.',
        en: 'A is multiplied on both sides, but on the right by the transpose, not by the inverse: it is a congruence, not necessarily a similarity too, so the eigenvalues can change. The pivots can have different signs, and two of them can be opposite.',
      },
      notiune: 'congruenta',
      nuAre: { factor: 'D', natura: 'cuValoareDominanta' },
      exemplu: {
        A: [[1, 1], [1, 0]],
        rezultat: { L: [[1, 0], [1, 1]], D: [[1, 0], [0, -1]] },
        text: { ro: 'A are valorile proprii (1 + √5)/2 și (1 − √5)/2, iar D are 1 și −1.', en: 'A has the eigenvalues (1 + √5)/2 and (1 − √5)/2, and D has 1 and −1.' },
      },
    },
    {
      operatie: 'cholesky',
      daca: ['spd'],
      text: {
        ro: 'Dacă A este simetrică și pozitiv definită, deci cu o valoare proprie dominantă, și factorul Cholesky L din A = LLᵀ are o valoare proprie dominantă: cel mai mare element l_kk.',
        en: 'If A is symmetric and positive definite, hence with a dominant eigenvalue, the Cholesky factor L of A = LLᵀ has a dominant eigenvalue too: the largest entry l_kk.',
      },
      formula: 'l_{kk}^2 \\le a_{kk} \\le \\lambda',
      semne: ({ A }) => ({ '\\lambda': valoriProprii(A).at(-1)! }),
      motiv: {
        ro: 'L este inferior triunghiulară, deci valorile ei proprii sunt elementele diagonale, toate pozitive. Cel mai mare este cel mult radicalul lui λ_1: l_kk² nu trece de a_kk, iar a_kk = e_kᵀAe_k nu trece de λ_1, notată λ în formulă.',
        en: 'L is lower triangular, so its eigenvalues are the diagonal entries, all positive. The largest is at most the square root of λ_1: l_kk² does not exceed a_kk, and a_kk = e_kᵀAe_k does not exceed λ_1, denoted λ in the formula.',
      },
      are: [{ factor: 'L', natura: 'cuValoareDominanta' }],
      exemplu: { A: [[4, 2], [2, 2]], rezultat: { L: [[2, 0], [1, 1]] } },
    },
    {
      operatie: 'qr',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă A este nesingulară și are o valoare proprie dominantă, factorul Q din A = QR nu are, în general, o valoare proprie dominantă.',
        en: 'If A is nonsingular and has a dominant eigenvalue, the factor Q of A = QR does not have, in general, a dominant eigenvalue.',
      },
      motiv: {
        ro: 'Q este ortogonală, deci păstrează lungimile: din Qx = λx rezultă |λ| = 1 pentru toate valorile ei proprii. Una este dominantă numai dacă toate sunt egale, adică pentru Q = I sau Q = −I, iar atunci A este superior triunghiulară. Nici R nu are, în general, valorile proprii ale lui A.',
        en: 'Q is orthogonal, so it keeps the lengths: from Qx = λx it follows that |λ| = 1 for all its eigenvalues. One is dominant only if they are all equal, that is for Q = I or Q = −I, and then A is upper triangular. R does not have, in general, the eigenvalues of A either.',
      },
      notiune: 'proprii_ortogonala',
      nuAre: { factor: 'Q', natura: 'cuValoareDominanta' },
      exemplu: {
        A: [[3, 0], [4, 5]],
        rezultat: { Q: [[0.6, -0.8], [0.8, 0.6]], R: [[5, 4], [0, 3]] },
        text: { ro: 'Q este o rotație: valorile ei proprii sunt 0.6 + 0.8i și 0.6 − 0.8i.', en: 'Q is a rotation: its eigenvalues are 0.6 + 0.8i and 0.6 − 0.8i.' },
      },
    },
    {
      operatie: 'pasQR',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă A este nesingulară și are o valoare proprie dominantă, matricea RQ dată de un pas QR (A = QR, apoi RQ) are aceeași valoare proprie dominantă.',
        en: 'If A is nonsingular and has a dominant eigenvalue, the matrix RQ given by a QR step (A = QR, then RQ) has the same dominant eigenvalue.',
      },
      formula: 'RQ = Q^T A Q',
      motiv: {
        ro: 'RQ = QᵀAQ este asemenea cu A: înmulțirea la dreapta se face cu inversa celei de la stânga. Toate valorile proprii rămân, cu multiplicitățile lor. Matricea R = QᵀA, doar cu înmulțirea de la stânga, are în general alte valori proprii decât A; înmulțirea de la dreapta cu Q le aduce înapoi.',
        en: 'RQ = QᵀAQ is similar to A: the multiplication on the right is done with the inverse of the one on the left. All the eigenvalues stay, with their multiplicities. The matrix R = QᵀA, with the multiplication on the left alone, has in general other eigenvalues than A; the multiplication on the right by Q brings them back.',
      },
      notiune: 'asemanare',
      are: [{ natura: 'cuValoareDominanta' }],
      proba: ({ A, da: { X } }) => acelasiPolinom(A, X!),
      exemplu: { A: [[3, 0], [4, 5]], rezultat: { X: [[6.2, -1.6], [2.4, 1.8]] }, text: { ro: 'Amândouă au valorile proprii 5 și 3.', en: 'Both have the eigenvalues 5 and 3.' } },
      sursa: [{ doc: 'slide', curs: 'V', titlu: 'Algoritm QR cu deplasare explicita' }],
    },
  ],
  faraAfirmatie: {},

  fapte: [
    {
      ce: 'valoriProprii',
      text: {
        ro: 'Valoarea proprie dominantă a unei matrice reale este reală.',
        en: 'The dominant eigenvalue of a real matrix is real.',
      },
      motiv: {
        ro: 'Polinomul caracteristic are coeficienți reali, deci odată cu o valoare proprie complexă are și conjugata ei. Ele sunt două valori diferite cu același modul, așa că niciuna nu este dominantă.',
        en: 'The characteristic polynomial has real coefficients, so together with a complex eigenvalue it has its conjugate too. They are two different values with the same absolute value, so neither is dominant.',
      },
      // AP = λP, cu λ real și P nenulă: λ este valoarea proprie care a rămas după multe înmulțiri
      proba: (A) => are('cuValoareDominanta', A) && dinPutere(A).rest <= APROAPE,
    },
    {
      ce: 'altul',
      titlu: { ro: 'Metoda puterii', en: 'The power method' },
      text: {
        ro: 'Dacă A are o valoare proprie dominantă λ_1, vectorii obținuți dintr-o pornire y prin înmulțiri repetate cu A, împărțiți la norma lor, se apropie de direcția unui vector propriu al lui λ_1, oricare ar fi y cu o parte nenulă în subspațiul lui λ_1.',
        en: 'If A has a dominant eigenvalue λ_1, the vectors obtained from a start y by repeated multiplications by A, divided by their norm, approach the direction of an eigenvector of λ_1, whatever y is with a nonzero part in the subspace of λ_1.',
      },
      motiv: {
        ro: 'Orice y se scrie p + s, cu p în subspațiul lui λ_1, adică p satisface (A − λ_1 I)ⁿp = 0, și s în suma subspațiilor celorlalte valori proprii. După k înmulțiri cu A și împărțirea la λ_1ᵏ, ce vine din s tinde la 0, pentru că celelalte valori proprii au modulul mai mic. Dacă p este vector propriu, ca întotdeauna când lui λ_1 nu îi lipsesc vectori proprii, ce vine din p este chiar p. Altfel este un polinom în k cu coeficienți vectori, iar coeficientul puterii celei mai mari este un vector propriu; apropierea este atunci mult mai lentă. O pornire aleasă la întâmplare are aproape sigur p nenul. Dacă λ_1 este negativă, semnul se schimbă la fiecare pas, direcția nu.',
        en: 'Every y is written p + s, with p in the subspace of λ_1, that is p satisfies (A − λ_1 I)ⁿp = 0, and s in the sum of the subspaces of the other eigenvalues. After k multiplications by A and the division by λ_1ᵏ, what comes from s tends to 0, because the other eigenvalues have a smaller absolute value. If p is an eigenvector, as it always is when λ_1 lacks no eigenvectors, what comes from p is p itself. Otherwise it is a polynomial in k with vector coefficients, and the coefficient of the highest power is an eigenvector; the approach is then much slower. A start chosen at random almost surely has p nonzero. If λ_1 is negative, the sign changes at every step, the direction does not.',
      },
      notiune: 'metoda_puterii',
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Metoda puterii', pentru: { ro: 'Când vectorii proprii formează o bază', en: 'When the eigenvectors form a basis' } },
        { doc: 'carte', loc: 'secțiunea 4.3.1', pentru: { ro: 'Când vectorii proprii formează o bază', en: 'When the eigenvectors form a basis' } },
      ],
      proba: (A) => dinPutere(A).rest <= APROAPE,
    },
    {
      ce: 'norma',
      text: {
        ro: 'Dacă A are o valoare proprie dominantă λ_1, |λ_1| este cel mult norma 1, norma 2 și norma ∞ ale lui A.',
        en: 'If A has a dominant eigenvalue λ_1, |λ_1| is at most norm 1, norm 2 and norm ∞ of A.',
      },
      motiv: {
        ro: 'Din Ax = λ_1x rezultă |λ_1| ‖x‖ = ‖Ax‖ ≤ ‖A‖ ‖x‖, în oricare dintre aceste norme, iar x este nenul. Așa se află repede o margine: norma 1 și norma ∞ se citesc de pe coloane și de pe linii. La o matrice simetrică |λ_1| este chiar norma 2; la una nesimetrică norma poate fi mult mai mare: [1 50; 0 0] are λ_1 = 1.',
        en: 'From Ax = λ_1x it follows that |λ_1| ‖x‖ = ‖Ax‖ ≤ ‖A‖ ‖x‖, in any of these norms, and x is nonzero. This gives a bound quickly: norm 1 and norm ∞ are read from the columns and from the rows. For a symmetric matrix |λ_1| is norm 2 itself; for one that is not symmetric the norm can be much larger: [1 50; 0 0] has λ_1 = 1.',
      },
      notiune: 'raza_spectrala',
      proba: (A) => {
        const { lambda, rest } = dinPutere(A)
        const pe = (M: Matrice) => Math.max(...M.map((l) => l.reduce((s, x) => s + Math.abs(x), 0)))
        const norma2 = Math.sqrt(valoriProprii(ori(transpusa(A), A)).at(-1)!)
        return rest <= APROAPE && [pe(A), pe(transpusa(A)), norma2].every((x) => Math.abs(lambda) <= x * (1 + APROAPE))
      },
    },
  ],
}

export default tip

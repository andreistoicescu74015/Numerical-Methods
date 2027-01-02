import { ori, transpusa } from '../biblioteca/generatoare'
import { are, rang } from '../natura'
import type { Conditie, Matrice, TipMatrice } from './_forma'
import { calculeaza, determinant, nuAre, valoriProprii } from './_operatii'

const suma = (deLa: number, panaLa: number, f: (k: number) => number): number => {
  let s = 0
  for (let k = deLa; k <= panaLa; k++) s += f(k)
  return s
}
const aproape = (x: number, y: number): boolean => Math.abs(x - y) <= 1e-6 * Math.max(1, Math.abs(x), Math.abs(y))
const minus = (A: Matrice, x: number): Matrice => A.map((l, i) => l.map((e, j) => e - (i === j ? x : 0)))
const coloana = (n: number, f: (i: number) => number): Matrice => Array.from({ length: n }, (_, i) => [f(i)])

// Un vector nenul z cu Az = 0, sau null: prima coloană care este o combinație a celor dinaintea ei, cu semn schimbat.
function dinNucleu(A: Matrice): Matrice | null {
  const M = A.map((l) => [...l])
  const sub = 1e-9 * Math.max(1, ...A.flat().map(Math.abs))
  for (let j = 0; j < M.length; j++) {
    let p = j
    for (let i = j + 1; i < M.length; i++) if (Math.abs(M[i][j]) > Math.abs(M[p][j])) p = i
    if (Math.abs(M[p][j]) <= sub) return coloana(M.length, (i) => (i < j ? -M[i][j] : i === j ? 1 : 0))
    ;[M[j], M[p]] = [M[p], M[j]]
    const pivot = M[j][j]
    M[j] = M[j].map((x) => x / pivot)
    M.forEach((l, i) => {
      const f = l[j]
      if (i !== j) M[i] = l.map((x, k) => x - f * M[j][k])
    })
  }
  return null
}

const LIDER_SINGULAR: Conditie = { spus: { ro: 'A[k], cu k < n, este singulară', en: 'A[k], with k < n, is singular' }, tine: (A) => nuAre('lider', A) }
const INTERSCHIMBARE = [[0, 1], [1, 0]]

const tip: TipMatrice = {
  id: 'nesingulara',
  ordine: 110,
  titlu: { ro: 'Matrice nesingulară', en: 'Nonsingular matrix' },
  definitie: { ro: 'Este pătrată și are inversă.', en: 'It is square and has an inverse.' },
  naturi: ['nesingulara', 'singulara'],
  tipul: ['nesingulara'],
  feluri: { nesingulara: { ro: 'nesingulară', en: 'nonsingular' }, singulara: { ro: 'singulară', en: 'singular' } },
  confirmare: {
    nesingulara: { ro: '{0} este nesingulară: rangul ei este egal cu ordinul.', en: '{0} is nonsingular: its rank equals its order.' },
    singulara: { ro: '{0} este singulară: rangul ei este mai mic decât ordinul.', en: '{0} is singular: its rank is smaller than its order.' },
  },
  litere: { A: 'A', B: 'B' },
  notatie: {
    ro: 'A și B sunt matrice pătrate de ordin n, iar I este matricea unitate. A este nesingulară dacă are inversă, adică dacă există A⁻¹ cu AA⁻¹ = A⁻¹A = I. Dacă nu are inversă, A este singulară. A[k] este submatricea lider principală de ordin k, din primele k linii și k coloane ale lui A, iar M este o matrice pătrată oarecare.',
    en: 'A and B are square matrices of order n, and I is the identity matrix. A is nonsingular if it has an inverse, that is if there is A⁻¹ with AA⁻¹ = A⁻¹A = I. If it has no inverse, A is singular. A[k] is the leading principal submatrix of order k, made of the first k rows and k columns of A, and M is an arbitrary square matrix.',
  },
  rost: {
    ro: 'Un sistem Ax = b, cu n ecuații și n necunoscute, are exact o soluție pentru orice b numai dacă A este nesingulară. De aceea nesingularitatea este ipoteza de la care pornesc algoritmii pentru sisteme. În calcul exact, pe o matrice nesingulară, algoritmul GPP merge sigur până la capăt, iar S_GPP rezolvă sistemul, oricare ar fi celelalte însușiri ale matricei. Ipoteza nu aduce nici zerouri, nici un cost mai mic: spune doar că problema are un răspuns, și numai unul. Unele tipuri o au din definiție: o matrice ortogonală, una strict diagonal dominantă pe linii sau una simetrică și pozitiv definită este sigur nesingulară. La o matrice oarecare se vede abia din factorizare. În dublă precizie, granița dintre cele două feluri nu este netă: matricea [1 2 3; 4 5 6; 7 8 9] este singulară, dar ultimul pivot calculat de algoritmul GPP iese foarte mic, nu 0. Cât de aproape este o matrice de una singulară, față de mărimea ei, spune numărul de condiționare. Pagina vorbește și despre matricele singulare, ca să se vadă ce se pierde.',
    en: 'A system Ax = b, with n equations and n unknowns, has exactly one solution for every b only if A is nonsingular. This is why nonsingularity is the hypothesis from which the algorithms for systems start. In exact arithmetic, on a nonsingular matrix, algorithm GPP surely runs to the end, and S_GPP solves the system, whatever the other properties of the matrix are. The hypothesis brings neither zeros nor a lower cost: it says only that the problem has an answer, and only one. Some types have it from their definition: an orthogonal matrix, a strictly row diagonally dominant one or a symmetric positive definite one is surely nonsingular. For an arbitrary matrix it is seen only from the factorization. In double precision, the border between the two kinds is not sharp: the matrix [1 2 3; 4 5 6; 7 8 9] is singular, but the last pivot computed by algorithm GPP comes out very small, not 0. How close a matrix is to a singular one, relative to its size, is told by the condition number. The page speaks of singular matrices too, to show what is lost.',
  },
  sursa: [{ doc: 'slide', curs: 'II', titlu: 'Sisteme liniare de ecuatii' }],
  notiuni: ['existenta_unicitate', 'rang', 'independenta_liniara', 'determinant', 'pivot', 'calcul_inversa', 'conditionare', 'conditionare_dvs', 'rezolvitori'],

  afirmatii: [
    {
      operatie: 'transpusa',
      text: {
        ro: 'Transpusa unei matrice nesingulare este nesingulară, iar transpusa uneia singulare este singulară.',
        en: 'The transpose of a nonsingular matrix is nonsingular, and the transpose of a singular one is singular.',
      },
      formula: '\\det A^T = \\det A',
      motiv: {
        ro: 'Transpusă, egalitatea AA⁻¹ = A⁻¹A = I devine (A⁻¹)ᵀAᵀ = Aᵀ(A⁻¹)ᵀ = I, deci inversa lui Aᵀ este (A⁻¹)ᵀ. Dacă A este singulară, nici Aᵀ nu poate avea inversă: transpusa acelei inverse ar fi inversa lui (Aᵀ)ᵀ = A. Același lucru îl spune determinantul, egal la A și la Aᵀ.',
        en: 'Transposed, the equality AA⁻¹ = A⁻¹A = I becomes (A⁻¹)ᵀAᵀ = Aᵀ(A⁻¹)ᵀ = I, so the inverse of Aᵀ is (A⁻¹)ᵀ. If A is singular, Aᵀ cannot have an inverse either: the transpose of that inverse would be the inverse of (Aᵀ)ᵀ = A. The determinant says the same, being equal for A and for Aᵀ.',
      },
      are: [{ din: 'nesingulara', natura: 'nesingulara' }, { din: 'singulara', natura: 'singulara' }],
      sursa: [
        { doc: 'carte', loc: 'secțiunea 1.4' },
        { doc: 'carte', loc: 'secțiunea 1.9', pentru: { ro: 'Determinantul transpusei', en: 'The determinant of the transpose' } },
      ],
    },
    {
      operatie: 'suma',
      din: 'nesingulara',
      text: {
        ro: 'Suma a două matrice nesingulare nu este, în general, nesingulară.',
        en: 'The sum of two nonsingular matrices is not, in general, nonsingular.',
      },
      motiv: {
        ro: 'Pentru orice matrice nesingulară A, și −A este nesingulară, iar A + (−A) = 0 nu are inversă. La sumă nu există o regulă ca la produs: pentru n ≥ 2, determinantul lui A + B nu se poate afla din cei ai lui A și B.',
        en: 'For every nonsingular matrix A, −A is nonsingular too, and A + (−A) = 0 has no inverse. For the sum there is no rule like the one for the product: for n ≥ 2, the determinant of A + B cannot be found from those of A and B.',
      },
      nuAre: { natura: 'nesingulara' },
      exemplu: {
        A: [[2, 1], [1, 1]],
        B: [[1, 1], [2, 1]],
        rezultat: { X: [[3, 2], [3, 2]] },
        text: { ro: 'Determinanții lui A și B sunt 1 și −1, iar suma are cele două linii egale.', en: 'The determinants of A and B are 1 and −1, and the sum has its two rows equal.' },
      },
    },
    {
      operatie: 'suma',
      din: 'singulara',
      text: {
        ro: 'Suma a două matrice singulare nu este, în general, singulară.',
        en: 'The sum of two singular matrices is not, in general, singular.',
      },
      motiv: {
        ro: 'Rangul unei sume este cel mult suma rangurilor, iar aceasta poate ajunge la n. Orice matrice nesingulară de ordin n ≥ 2 este suma a două singulare: una păstrează doar prima ei linie, cealaltă doar restul liniilor.',
        en: 'The rank of a sum is at most the sum of the ranks, and this can reach n. Every nonsingular matrix of order n ≥ 2 is the sum of two singular ones: one keeps only its first row, the other only the rest of the rows.',
      },
      nuAre: { natura: 'singulara' },
      exemplu: { A: [[1, 2], [0, 0]], B: [[0, 0], [3, 4]], rezultat: { X: [[1, 2], [3, 4]] } },
    },
    {
      operatie: 'produs',
      din: 'nesingulara',
      text: {
        ro: 'Produsul a două matrice nesingulare este nesingular.',
        en: 'The product of two nonsingular matrices is nonsingular.',
      },
      formula: '(AB)^{-1} = B^{-1} A^{-1}, \\qquad \\det (AB) = \\det A \\cdot \\det B',
      motiv: {
        ro: 'ABB⁻¹A⁻¹ = AA⁻¹ = I și B⁻¹A⁻¹AB = B⁻¹B = I, deci B⁻¹A⁻¹ este inversa lui AB. Ordinea se schimbă: pasul făcut ultimul se desface primul.',
        en: 'ABB⁻¹A⁻¹ = AA⁻¹ = I and B⁻¹A⁻¹AB = B⁻¹B = I, so B⁻¹A⁻¹ is the inverse of AB. The order changes: the step made last is undone first.',
      },
      are: [{ natura: 'nesingulara' }],
      sursa: [
        { doc: 'carte', loc: 'secțiunea 1.4' },
        { doc: 'carte', loc: 'secțiunea 1.9', pentru: { ro: 'Determinantul produsului', en: 'The determinant of the product' } },
      ],
    },
    {
      operatie: 'produs',
      cu: { natura: 'patrata', litera: 'M' },
      text: {
        ro: 'Produsul dintre o matrice singulară și o matrice pătrată M, în oricare ordine, este singular.',
        en: 'The product of a singular matrix and a square matrix M, in either order, is singular.',
      },
      motiv: {
        ro: 'Dacă A este singulară, coloanele ei sunt liniar dependente: există x nenul cu Ax = 0. Atunci și MAx = 0, deci MA este singulară. Și liniile ei sunt liniar dependente: există y nenul cu yᵀA = 0. Atunci și yᵀAM = 0, deci AM este singulară. Așadar un produs de matrice pătrate este nesingular numai când toți factorii sunt nesingulari.',
        en: 'If A is singular, its columns are linearly dependent: there is x nonzero with Ax = 0. Then MAx = 0 too, so MA is singular. Its rows are linearly dependent as well: there is y nonzero with yᵀA = 0. Then yᵀAM = 0 too, so AM is singular. So a product of square matrices is nonsingular only when all the factors are nonsingular.',
      },
      are: [{ din: 'singulara', natura: 'singulara' }],
    },
    {
      operatie: 'inversa',
      din: 'nesingulara',
      text: {
        ro: 'Inversa unei matrice nesingulare A este nesingulară, iar inversa ei este chiar A.',
        en: 'The inverse of a nonsingular matrix A is nonsingular, and its own inverse is A itself.',
      },
      formula: '(A^{-1})^{-1} = A',
      motiv: {
        ro: 'Egalitatea AA⁻¹ = A⁻¹A = I spune același lucru despre amândouă matricele: fiecare este inversa celeilalte.',
        en: 'The equality AA⁻¹ = A⁻¹A = I says the same thing about both matrices: each one is the inverse of the other.',
      },
      are: [{ natura: 'nesingulara' }],
      exemplu: { A: [[2, 1], [1, 1]], rezultat: { X: [[1, -1], [-1, 2]] } },
    },
    {
      operatie: 'inversa',
      din: 'singulara',
      daca: ['singulara'],
      text: {
        ro: 'O matrice singulară nu are inversă.',
        en: 'A singular matrix has no inverse.',
      },
      motiv: {
        ro: 'Aceasta este definiția, iar motivul se vede pe un vector: există x nenul cu Ax = 0. Nicio matrice nu îl poate da înapoi pe x din Ax, pentru că orice matrice duce vectorul 0 în 0.',
        en: 'This is the definition, and the reason is seen on a vector: there is x nonzero with Ax = 0. No matrix can give x back from Ax, because every matrix takes the vector 0 to 0.',
      },
      nuMerge: true,
      exemplu: { A: [[1, 2], [2, 4]], text: { ro: 'A doua coloană este de două ori prima, deci A duce vectorul (2, −1) în 0.', en: 'The second column is twice the first, so A takes the vector (2, −1) to 0.' } },
    },
    {
      operatie: 'G',
      din: 'nesingulara',
      daca: ['lider'],
      text: {
        ro: 'Dacă A este nesingulară și are submatricele lider principale A[1], ..., A[n−1] nesingulare, eliminarea fără pivotare dă A = LU, iar factorii L și U sunt nesingulari.',
        en: 'If A is nonsingular and has nonsingular leading principal submatrices A[1], ..., A[n−1], elimination without pivoting gives A = LU, and the factors L and U are nonsingular.',
      },
      formula: '\\det A^{[k]} = u_{11}\\, u_{22} \\cdots u_{kk}',
      motiv: {
        ro: 'Scăderea unui multiplu al unei linii din liniile de sub ea nu schimbă determinantul niciunei submatrice A[k], deci det A[k] este produsul primilor k pivoți. Pivoții la care se împarte sunt nenuli pentru că A[1], ..., A[n−1] sunt nesingulare, iar ultimul, u_nn, pentru că A este nesingulară. O matrice triunghiulară cu toate elementele diagonale nenule este nesingulară: așa sunt U și L, care are pe diagonală numai 1.',
        en: 'Subtracting a multiple of a row from the rows below it does not change the determinant of any submatrix A[k], so det A[k] is the product of the first k pivots. The pivots by which one divides are nonzero because A[1], ..., A[n−1] are nonsingular, and the last one, u_nn, because A is nonsingular. A triangular matrix with all its diagonal entries nonzero is nonsingular: such are U and L, which has only 1 on the diagonal.',
      },
      notiune: 'lider',
      are: [{ factor: 'L', natura: 'nesingulara' }, { factor: 'U', natura: 'nesingulara' }],
      exemplu: { A: [[2, 1], [4, 5]], rezultat: { L: [[1, 0], [2, 1]], U: [[2, 1], [0, 3]] } },
      sursa: [
        { doc: 'carte', loc: 'Teorema 2.1' },
        { doc: 'slide', curs: 'III', titlu: 'Factorizari LU rezultate din eliminarea gaussiana' },
      ],
    },
    {
      operatie: 'G',
      din: 'singulara',
      daca: ['lider'],
      text: {
        ro: 'Dacă A este singulară, dar are submatricele lider principale A[1], ..., A[n−1] nesingulare, eliminarea fără pivotare merge până la capăt, iar factorul U este singular: ultimul lui element diagonal, u_nn, este 0.',
        en: 'If A is singular but has nonsingular leading principal submatrices A[1], ..., A[n−1], elimination without pivoting runs to the end, and the factor U is singular: its last diagonal entry, u_nn, is 0.',
      },
      formula: 'u_{nn} = 0',
      motiv: {
        ro: 'Se împarte doar la primii n − 1 pivoți, care sunt nenuli. Produsul tuturor este det A = 0, deci ultimul este 0. Factorizarea există, dar un sistem Ux = y nu se mai poate rezolva prin substituție: ar cere împărțirea la u_nn.',
        en: 'One divides only by the first n − 1 pivots, which are nonzero. The product of all of them is det A = 0, so the last one is 0. The factorization exists, but a system Ux = y can no longer be solved by substitution: it would need the division by u_nn.',
      },
      are: [{ factor: 'U', natura: 'singulara' }],
      exemplu: { A: [[1, 2], [2, 4]], rezultat: { L: [[1, 0], [2, 1]], U: [[1, 2], [0, 0]] } },
    },
    {
      operatie: 'G',
      din: 'singulara',
      daca: ['lider'],
      text: {
        ro: 'Dacă A este singulară, dar are submatricele lider principale A[1], ..., A[n−1] nesingulare, factorul L din A = LU, fără pivotare, nu este, în general, singular.',
        en: 'If A is singular but has nonsingular leading principal submatrices A[1], ..., A[n−1], the factor L of A = LU, without pivoting, is not, in general, singular.',
      },
      motiv: {
        ro: 'L este triunghiulară, cu 1 pe diagonală, deci este nesingulară oricare ar fi A: doar U este singulară odată cu A.',
        en: 'L is triangular, with 1 on the diagonal, so it is nonsingular whatever A is: only U is singular together with A.',
      },
      nuAre: { factor: 'L', natura: 'singulara' },
      exemplu: { A: [[1, 1], [3, 3]], rezultat: { L: [[1, 0], [3, 1]], U: [[1, 1], [0, 0]] } },
    },
    {
      operatie: 'G',
      din: 'nesingulara',
      daca: [LIDER_SINGULAR],
      text: {
        ro: 'Eliminarea fără pivotare se oprește și pe o matrice nesingulară, dacă o submatrice A[k], cu k < n, este singulară.',
        en: 'Elimination without pivoting stops on a nonsingular matrix too, if some submatrix A[k], with k < n, is singular.',
      },
      motiv: {
        ro: 'Determinantul lui A[k] este produsul primilor k pivoți. La primul k pentru care A[k] este singulară, pivotul u_kk iese 0, iar la el nu se poate împărți.',
        en: 'The determinant of A[k] is the product of the first k pivots. At the first k for which A[k] is singular, the pivot u_kk comes out 0, and dividing by it is not possible.',
      },
      notiune: 'lider',
      nuMerge: true,
      exemplu: { A: INTERSCHIMBARE, text: { ro: 'A[1] = 0: primul pivot este 0, deși A este propria ei inversă.', en: 'A[1] = 0: the first pivot is 0, although A is its own inverse.' } },
      sursa: [{ doc: 'slide', curs: 'III', titlu: 'Strategii de pivotare' }],
    },
    {
      operatie: 'GPP',
      din: 'nesingulara',
      text: {
        ro: 'Eliminarea cu pivotare parțială merge până la capăt pe orice matrice nesingulară, iar factorii L și U din PA = LU sunt nesingulari.',
        en: 'Elimination with partial pivoting runs to the end on every nonsingular matrix, and the factors L and U of PA = LU are nonsingular.',
      },
      formula: '|\\det A| = |\\det U|',
      motiv: {
        ro: 'La pasul k, pivotul este 0 numai dacă toată coloana k este 0 de la linia k în jos. Atunci primele k coloane ale matricei de lucru ar avea elemente nenule doar în primele k − 1 linii, deci ar fi liniar dependente, iar matricea de lucru ar fi singulară. Dar ea se obține din A prin interschimbări și scăderi de linii, adică prin înmulțire la stânga cu matrice nesingulare, deci este nesingulară. Așadar toți pivoții sunt nenuli, iar matricea de la sfârșit, U, este nesingulară. L este și ea nesingulară, pentru că este triunghiulară, cu 1 pe diagonală.',
        en: 'At step k, the pivot is 0 only if the whole column k is 0 from row k down. Then the first k columns of the working matrix would have nonzero entries only in the first k − 1 rows, so they would be linearly dependent, and the working matrix would be singular. But it is obtained from A by swaps and subtractions of rows, that is by multiplication on the left by nonsingular matrices, so it is nonsingular. So all the pivots are nonzero, and the matrix at the end, U, is nonsingular. L is nonsingular too, because it is triangular, with 1 on the diagonal.',
      },
      notiune: 'pivot',
      are: [{ factor: 'L', natura: 'nesingulara' }, { factor: 'U', natura: 'nesingulara' }],
      exemplu: { A: [[0, 2], [3, 4]], rezultat: { P: [[0, 1], [1, 0]], L: [[1, 0], [0, 1]], U: [[3, 4], [0, 2]] } },
      sursa: [{ doc: 'carte', loc: 'Teorema 2.2' }],
    },
    {
      operatie: 'GPP',
      din: 'singulara',
      text: {
        ro: 'Pe o matrice singulară, eliminarea cu pivotare parțială se poate opri: la un pas, toate elementele dintre care se alege pivotul pot fi 0.',
        en: 'On a singular matrix, elimination with partial pivoting can stop: at some step, all the entries from which the pivot is chosen can be 0.',
      },
      motiv: {
        ro: 'Dacă se ajunge la capăt, primii n − 1 pivoți sunt nenuli, iar ultimul este 0, pentru că U este singulară odată cu A. Atunci rangul lui A este n − 1. Pe o matrice de rang cel mult n − 2, eliminarea se oprește deci sigur.',
        en: 'If the end is reached, the first n − 1 pivots are nonzero, and the last one is 0, because U is singular together with A. The rank of A is then n − 1. So on a matrix of rank at most n − 2 the elimination surely stops.',
      },
      nuMerge: true,
      exemplu: { A: [[0, 1], [0, 2]], text: { ro: 'Prima coloană este 0, deci la primul pas nu este niciun pivot de ales.', en: 'The first column is 0, so at the first step there is no pivot to choose.' } },
    },
    {
      operatie: 'ldlt',
      din: 'nesingulara',
      daca: ['simetrica', 'lider'],
      text: {
        ro: 'Dacă A este nesingulară și simetrică, iar submatricele ei lider principale A[1], ..., A[n−1] sunt nesingulare, atunci A = LDLᵀ, iar factorii L și D sunt nesingulari.',
        en: 'If A is nonsingular and symmetric, and its leading principal submatrices A[1], ..., A[n−1] are nonsingular, then A = LDLᵀ, and the factors L and D are nonsingular.',
      },
      formula: '\\det A = \\prod_{k=1}^{n} d_k',
      motiv: {
        ro: 'Eliminarea fără pivotare dă A = LU, iar simetria dă U = DLᵀ, cu pivoții pe diagonala lui D. Toți sunt nenuli, ca la A = LU, iar L are pe diagonală numai 1.',
        en: 'Elimination without pivoting gives A = LU, and the symmetry gives U = DLᵀ, with the pivots on the diagonal of D. They are all nonzero, as for A = LU, and L has only 1 on the diagonal.',
      },
      notiune: 'ldlt',
      are: [{ factor: 'L', natura: 'nesingulara' }, { factor: 'D', natura: 'nesingulara' }],
      exemplu: { A: [[1, 2], [2, 1]], rezultat: { L: [[1, 0], [2, 1]], D: [[1, 0], [0, -3]] } },
    },
    {
      operatie: 'ldlt',
      din: 'singulara',
      daca: ['simetrica', 'lider'],
      text: {
        ro: 'Dacă A este singulară și simetrică, iar submatricele ei lider principale A[1], ..., A[n−1] sunt nesingulare, factorizarea A = LDLᵀ există, iar factorul D este singular: ultimul lui element diagonal, d_n, este 0.',
        en: 'If A is singular and symmetric, and its leading principal submatrices A[1], ..., A[n−1] are nonsingular, the factorization A = LDLᵀ exists, and the factor D is singular: its last diagonal entry, d_n, is 0.',
      },
      formula: 'd_n = 0',
      motiv: {
        ro: 'Eliminarea fără pivotare merge până la capăt, iar simetria dă U = DLᵀ. Produsul pivoților d_1, ..., d_n este det A = 0, iar primii n − 1 sunt nenuli, deci ultimul este 0.',
        en: 'Elimination without pivoting runs to the end, and the symmetry gives U = DLᵀ. The product of the pivots d_1, ..., d_n is det A = 0, and the first n − 1 are nonzero, so the last one is 0.',
      },
      notiune: 'ldlt',
      are: [{ factor: 'D', natura: 'singulara' }],
      exemplu: { A: [[1, 2], [2, 4]], rezultat: { L: [[1, 0], [2, 1]], D: [[1, 0], [0, 0]] } },
    },
    {
      operatie: 'ldlt',
      din: 'singulara',
      daca: ['simetrica', 'lider'],
      text: {
        ro: 'Dacă A este singulară și simetrică, iar submatricele ei lider principale A[1], ..., A[n−1] sunt nesingulare, factorul L din A = LDLᵀ nu este, în general, singular.',
        en: 'If A is singular and symmetric, and its leading principal submatrices A[1], ..., A[n−1] are nonsingular, the factor L of A = LDLᵀ is not, in general, singular.',
      },
      motiv: {
        ro: 'L este triunghiulară, cu 1 pe diagonală, deci este nesingulară oricare ar fi A: doar D este singulară odată cu A.',
        en: 'L is triangular, with 1 on the diagonal, so it is nonsingular whatever A is: only D is singular together with A.',
      },
      nuAre: { factor: 'L', natura: 'singulara' },
      exemplu: { A: [[1, 3], [3, 9]], rezultat: { L: [[1, 0], [3, 1]], D: [[1, 0], [0, 0]] } },
    },
    {
      operatie: 'ldlt',
      din: 'nesingulara',
      daca: ['simetrica', LIDER_SINGULAR],
      text: {
        ro: 'Factorizarea LDLᵀ se oprește pe o matrice nesingulară și simetrică dacă o submatrice A[k], cu k < n, este singulară.',
        en: 'The LDLᵀ factorization stops on a nonsingular symmetric matrix if some submatrix A[k], with k < n, is singular.',
      },
      motiv: {
        ro: 'd_1, ..., d_k sunt pivoții eliminării fără pivotare, cu produsul det A[k]. La primul k pentru care acest determinant este 0, d_k iese 0, iar la el se împart elementele coloanei k a lui L.',
        en: 'd_1, ..., d_k are the pivots of elimination without pivoting, with the product det A[k]. At the first k for which this determinant is 0, d_k comes out 0, and the entries of column k of L are divided by it.',
      },
      nuMerge: true,
      exemplu: { A: INTERSCHIMBARE },
    },
    {
      operatie: 'cholesky',
      din: 'nesingulara',
      daca: ['spd'],
      text: {
        ro: 'Dacă A este simetrică și pozitiv definită, deci nesingulară, și factorul Cholesky L din A = LLᵀ este nesingular.',
        en: 'If A is symmetric and positive definite, hence nonsingular, the Cholesky factor L of A = LLᵀ is nonsingular too.',
      },
      formula: '\\det A = \\prod_{k=1}^{n} l_{kk}^2',
      motiv: {
        ro: 'O matrice simetrică și pozitiv definită are xᵀAx > 0 pentru orice x nenul, deci Ax nu poate fi 0: A este nesingulară. L este triunghiulară, cu diagonala pozitivă. Pe o matrice doar nesingulară și simetrică, factorizarea se poate opri: sub radical poate apărea un număr negativ.',
        en: 'A symmetric positive definite matrix has xᵀAx > 0 for every nonzero x, so Ax cannot be 0: A is nonsingular. L is triangular, with a positive diagonal. On a matrix that is only nonsingular and symmetric, the factorization can stop: a negative number can appear under the square root.',
      },
      notiune: 'cholesky',
      are: [{ factor: 'L', natura: 'nesingulara' }],
      exemplu: { A: [[4, 2], [2, 10]], rezultat: { L: [[2, 0], [1, 3]] } },
    },
    {
      operatie: 'cholesky',
      din: 'singulara',
      daca: ['simetrica'],
      text: {
        ro: 'Factorizarea Cholesky se oprește pe orice matrice singulară și simetrică.',
        en: 'The Cholesky factorization stops on every singular symmetric matrix.',
      },
      motiv: {
        ro: 'Factorul Cholesky L din A = LLᵀ are, prin definiție, diagonala pozitivă. Dacă factorizarea ar merge până la capăt, det A, pătratul produsului elementelor l_kk, ar fi deci pozitiv, nu 0. Așadar, în calcul exact, la un pas numărul de sub radical este 0 sau negativ, iar algoritmul CHOL se oprește acolo.',
        en: 'The Cholesky factor L of A = LLᵀ has, by definition, a positive diagonal. So, if the factorization ran to the end, det A, the square of the product of the entries l_kk, would be positive, not 0. Hence, in exact arithmetic, at some step the number under the square root is 0 or negative, and algorithm CHOL stops there.',
      },
      notiune: 'cholesky',
      nuMerge: true,
      exemplu: { A: [[1, 2], [2, 4]], text: { ro: 'La pasul 2, sub radical este 4 − 2² = 0: l_22 ar fi 0, nu pozitiv.', en: 'At step 2, the number under the square root is 4 − 2² = 0: l_22 would be 0, not positive.' } },
    },
    {
      operatie: 'qr',
      din: 'nesingulara',
      text: {
        ro: 'Dacă A este nesingulară, factorul R din A = QR este nesingular, deci are diagonala nenulă.',
        en: 'If A is nonsingular, the factor R of A = QR is nonsingular, so it has a nonzero diagonal.',
      },
      formula: '|\\det A| = \\prod_{k=1}^{n} |r_{kk}|',
      motiv: {
        ro: 'R = QᵀA este un produs de matrice nesingulare. Fiind și triunghiulară, are determinantul egal cu produsul elementelor diagonale, deci niciunul nu este 0. Și o matrice singulară are o factorizare QR, dar factorul ei triunghiular are cel puțin un 0 pe diagonală.',
        en: 'R = QᵀA is a product of nonsingular matrices. Being triangular too, it has the determinant equal to the product of the diagonal entries, so none of them is 0. A singular matrix has a QR factorization too, but its triangular factor has at least one 0 on the diagonal.',
      },
      notiune: 'factorizare_qr',
      are: [{ factor: 'R', natura: 'nesingulara' }, { factor: 'R', natura: 'diagonalaNenula' }],
      exemplu: { A: [[3, 1], [4, 3]], rezultat: { Q: [[0.6, -0.8], [0.8, 0.6]], R: [[5, 3], [0, 1]] } },
      sursa: [
        { doc: 'slide', curs: 'IV', titlu: 'Factorizarea QR: m ≥ n' },
        { doc: 'slide', curs: 'IV', titlu: 'Triangularizare ortogonala', pentru: { ro: 'Existența, la orice matrice', en: 'The existence, for every matrix' } },
      ],
    },
    {
      operatie: 'pasQR',
      din: 'nesingulara',
      text: {
        ro: 'Un pas QR pe o matrice nesingulară, A = QR și apoi RQ, dă o matrice nesingulară, cu același determinant.',
        en: 'A QR step on a nonsingular matrix, A = QR and then RQ, gives a nonsingular matrix, with the same determinant.',
      },
      formula: 'RQ = Q^T A Q, \\qquad \\det (RQ) = \\det A',
      motiv: {
        ro: 'R = QᵀA, deci RQ = QᵀAQ, un produs de matrice nesingulare. RQ și A sunt asemenea, deci au aceleași valori proprii, iar produsul lor este determinantul.',
        en: 'R = QᵀA, so RQ = QᵀAQ, a product of nonsingular matrices. RQ and A are similar, so they have the same eigenvalues, and the product of these is the determinant.',
      },
      notiune: 'asemanare',
      are: [{ natura: 'nesingulara' }],
      sursa: [{ doc: 'slide', curs: 'V', titlu: 'Algoritm QR cu deplasare explicita' }],
    },
  ],
  faraAfirmatie: {},

  fapte: [
    {
      ce: 'rang',
      din: 'nesingulara',
      text: {
        ro: 'O matrice pătrată de ordin n este nesingulară exact când are rangul n: coloanele ei sunt liniar independente, și la fel liniile. Una singulară are rangul cel mult n − 1.',
        en: 'A square matrix of order n is nonsingular exactly when it has rank n: its columns are linearly independent, and so are its rows. A singular one has rank at most n − 1.',
      },
      motiv: {
        ro: 'Dacă A are inversă, din Ax = 0 rezultă x = A⁻¹Ax = 0, deci nicio combinație a coloanelor nu dă 0, în afară de cea cu toți coeficienții 0. Invers, n coloane independente formează o bază a vectorilor cu n componente, deci fiecare coloană a lui I este o combinație a lor. Coeficienții, puși pe coloane, dau o matrice X cu AX = I. Coloanele lui X sunt și ele independente, pentru că Xy = 0 dă y = AXy = 0. La fel, există deci o matrice Y cu XY = I, iar A = A(XY) = (AX)Y = Y, de unde XA = I. Rangul se poate număra și pe linii, cu același rezultat.',
        en: 'If A has an inverse, from Ax = 0 it follows that x = A⁻¹Ax = 0, so no combination of the columns gives 0, except the one with all the coefficients 0. Conversely, n independent columns form a basis of the vectors with n components, so every column of I is a combination of them. The coefficients, put on columns, give a matrix X with AX = I. The columns of X are independent too, because Xy = 0 gives y = AXy = 0. So, in the same way, there is a matrix Y with XY = I, and A = A(XY) = (AX)Y = Y, hence XA = I. The rank can also be counted on rows, with the same result.',
      },
      notiune: 'rang',
      sursa: [
        { doc: 'carte', loc: 'secțiunea 1.4' },
        { doc: 'slide', curs: 'VI', titlu: 'Descompunerea valorilor singulare (DVS) si rang', pentru: { ro: 'Rangul pe linii și pe coloane', en: 'The rank on rows and on columns' } },
      ],
      proba: (A) => rang(A) === A.length && dinNucleu(A) === null,
    },
    {
      ce: 'determinant',
      din: 'nesingulara',
      text: {
        ro: 'O matrice pătrată este nesingulară exact când determinantul ei este nenul. Mărimea determinantului nu spune însă cât de aproape este matricea de una singulară.',
        en: 'A square matrix is nonsingular exactly when its determinant is nonzero. The size of the determinant does not say, though, how close the matrix is to a singular one.',
      },
      formula: '\\det A \\cdot \\det A^{-1} = 1',
      motiv: {
        ro: 'Din AA⁻¹ = I rezultă că produsul celor doi determinanți este 1, deci det A este nenul. Invers, dacă A este singulară, eliminarea cu pivotare parțială ori se oprește la o coloană fără pivot, ori ajunge la un ultim pivot egal cu 0, iar în amândouă cazurile determinantul este 0. Despre mărime: matricea 0.1 · I are determinantul 10⁻ⁿ, oricât de mic, dar coloanele ei sunt perpendiculare și de aceeași lungime, iar numărul ei de condiționare este 1.',
        en: 'From AA⁻¹ = I it follows that the product of the two determinants is 1, so det A is nonzero. Conversely, if A is singular, elimination with partial pivoting either stops at a column without a pivot or reaches a last pivot equal to 0, and in both cases the determinant is 0. About the size: the matrix 0.1 · I has the determinant 10⁻ⁿ, as small as one likes, but its columns are perpendicular and of the same length, and its condition number is 1.',
      },
      notiune: 'determinant',
      sursa: [
        { doc: 'carte', loc: 'secțiunea 1.9' },
        { doc: 'slide', curs: 'III', titlu: 'Calculul determinantului' },
      ],
    },
    {
      ce: 'valoriProprii',
      din: 'nesingulara',
      text: {
        ro: 'O matrice pătrată este nesingulară exact când 0 nu este valoare proprie a ei. Inversa are atunci aceiași vectori proprii, iar valorile ei proprii sunt 1/λ, câte una pentru fiecare valoare proprie λ a matricei.',
        en: 'A square matrix is nonsingular exactly when 0 is not an eigenvalue of it. The inverse then has the same eigenvectors, and its eigenvalues are 1/λ, one for each eigenvalue λ of the matrix.',
      },
      motiv: {
        ro: '0 este valoare proprie exact când există x nenul cu Ax = 0, adică atunci când coloanele lui A sunt liniar dependente. Dacă Ax = λx, cu λ nenul, înmulțirea la stânga cu A⁻¹ dă x = λA⁻¹x, deci A⁻¹x = (1/λ)x. La fel se trece de la A⁻¹ la A. Fiecare apare și de tot atâtea ori: pentru orice număr μ nenul, A⁻¹ − μI = −μA⁻¹(A − (1/μ)I). Determinantul lui A − (1/μ)I este produsul diferențelor λ − 1/μ, câte una pentru fiecare dintre cele n valori proprii, cu repetiții, deci cel al lui A⁻¹ − μI este produsul diferențelor 1/λ − μ.',
        en: '0 is an eigenvalue exactly when there is x nonzero with Ax = 0, that is when the columns of A are linearly dependent. If Ax = λx, with λ nonzero, multiplying on the left by A⁻¹ gives x = λA⁻¹x, so A⁻¹x = (1/λ)x. One passes from A⁻¹ to A in the same way. Each one also appears as many times: for every nonzero number μ, A⁻¹ − μI = −μA⁻¹(A − (1/μ)I). The determinant of A − (1/μ)I is the product of the differences λ − 1/μ, one for each of the n eigenvalues, repetitions included, so that of A⁻¹ − μI is the product of the differences 1/λ − μ.',
      },
      // det(A⁻¹ − I/μ) = (−1/μ)ⁿ det(A − μI)/det A: μ este valoare proprie a lui A exact când 1/μ este a lui A⁻¹
      proba: (A) => {
        const X = calculeaza('inversa', A)?.X
        return !!X && [2, -3, 0.5].every((m) => aproape(determinant(minus(X, 1 / m)) * determinant(A), (-1 / m) ** A.length * determinant(minus(A, m))))
      },
    },
    {
      ce: 'dvs',
      din: 'nesingulara',
      text: {
        ro: 'O matrice pătrată este nesingulară exact când cea mai mică valoare singulară a ei, σ_n, este nenulă. Tot σ_n este distanța, în norma spectrală, până la cea mai apropiată matrice singulară.',
        en: 'A square matrix is nonsingular exactly when its smallest singular value, σ_n, is nonzero. The same σ_n is the distance, in the spectral norm, to the nearest singular matrix.',
      },
      motiv: {
        ro: 'Rangul este numărul valorilor singulare nenule. Dacă matricea X este singulară, ea duce în 0 un vector x cu ‖x‖ = 1, deci distanța de la A la X, adică cea mai mare valoare a lui ‖(A − X)y‖ pentru ‖y‖ = 1, este cel puțin ‖(A − X)x‖ = ‖Ax‖, care este cel puțin σ_n. Distanța aceasta se atinge: din descompunerea A = UΣVᵀ se scade doar termenul cu σ_n. Cea mai mare valoare singulară, σ_1, este norma spectrală a lui A, deci, față de mărimea lui A, distanța este σ_n/σ_1, inversul numărului de condiționare σ_1/σ_n.',
        en: 'The rank is the number of nonzero singular values. If the matrix X is singular, it takes to 0 a vector x with ‖x‖ = 1, so the distance from A to X, that is the largest value of ‖(A − X)y‖ for ‖y‖ = 1, is at least ‖(A − X)x‖ = ‖Ax‖, which is at least σ_n. This distance is reached: from the decomposition A = UΣVᵀ only the term with σ_n is subtracted. The largest singular value, σ_1, is the spectral norm of A, so, relative to the size of A, the distance is σ_n/σ_1, the reciprocal of the condition number σ_1/σ_n.',
      },
      notiune: 'conditionare_dvs',
      sursa: [{ doc: 'slide', curs: 'VI', titlu: 'Utilizari ale DVS - 1', pentru: { ro: 'Rangul și valorile singulare', en: 'The rank and the singular values' } }],
      proba: (A) => nuAre('singulara', A) && valoriProprii(ori(transpusa(A), A))[0] > 1e-12,
    },
    {
      ce: 'sistem',
      din: 'nesingulara',
      text: {
        ro: 'Un sistem Ax = b cu A nesingulară are, pentru orice b, exact o soluție: x = A⁻¹b. Algoritmul S_GPP o calculează în aproximativ 2n³/3 flopi, fără inversă, al cărei calcul ar costa aproximativ 2n³.',
        en: 'A system Ax = b with A nonsingular has, for every b, exactly one solution: x = A⁻¹b. Algorithm S_GPP computes it in about 2n³/3 flops, without the inverse, whose computation would cost about 2n³.',
      },
      formula: 'A (A^{-1} b) = b',
      semne: ({ n }) => ({ b: coloana(n, (i) => ((i * 3) % 7) - 2) }),
      motiv: {
        ro: 'Înmulțind Ax = b la stânga cu A⁻¹ rămâne x = A⁻¹b, deci altă soluție nu poate fi, iar aceasta verifică sistemul. Formula spune care este soluția, nu cum se calculează. Inversa cere, după eliminarea PA = LU, încă de două ori pe atât: inversarea lui U și aplicarea tuturor pașilor pe coloanele ei.',
        en: 'Multiplying Ax = b on the left by A⁻¹ leaves x = A⁻¹b, so there can be no other solution, and this one satisfies the system. The formula says what the solution is, not how it is computed. The inverse takes, after the elimination PA = LU, twice as much again: inverting U and applying all the steps to its columns.',
      },
      numere: {
        '2n³/3': (n) => suma(1, n - 1, (k) => (n - k) * (1 + 2 * (n - k))) + 2 * suma(1, n, (i) => 2 * i - 1),
        // eliminarea, inversa lui U pe coloane, apoi pașii: coloana i a inversei se scade din coloana k, pentru i > k
        '2n³': (n) => suma(1, n - 1, (k) => (n - k) * (1 + 2 * (n - k))) + suma(1, n, (j) => suma(1, j, (i) => 2 * (j - i) + 1)) + suma(1, n - 1, (k) => 2 * n * (n - k)),
      },
      notiune: 'calcul_inversa',
      sursa: [
        { doc: 'slide', curs: 'II', titlu: 'Sisteme liniare de ecuatii' },
        { doc: 'carte', loc: 'Corolarul 1.1' },
      ],
    },
    {
      ce: 'sistem',
      din: 'singulara',
      text: {
        ro: 'Dacă A este singulară, sistemul Ax = b nu are nicio soluție pentru unii vectori b, iar pentru ceilalți are o infinitate.',
        en: 'If A is singular, the system Ax = b has no solution for some vectors b, and for the others it has infinitely many.',
      },
      formula: 'A (x + \\alpha z) = A x',
      semne: ({ n, A }) => ({ x: coloana(n, (i) => i + 1), z: dinNucleu(A)!, '\\alpha': 3 }),
      motiv: {
        ro: 'Produsele Ax sunt combinațiile coloanelor lui A, iar printre acestea sunt mai puțin de n independente, deci nu dau toți vectorii cu n componente: rămân vectori b fără soluție. Dacă x este o soluție, iar z este un vector nenul cu Az = 0, atunci x + αz este soluție pentru orice număr α.',
        en: 'The products Ax are the combinations of the columns of A, and fewer than n of these are independent, so they do not give all the vectors with n components: some vectors b are left without a solution. If x is a solution and z is a nonzero vector with Az = 0, then x + αz is a solution for every number α.',
      },
      notiune: 'existenta_unicitate',
      sursa: [{ doc: 'slide', curs: 'II', titlu: 'Sisteme liniare de ecuatii' }],
      proba: (A) => dinNucleu(A) !== null && !are('nesingulara', A),
    },
  ],
}

export default tip

import { ori, transpusa } from '../biblioteca/generatoare'
import { alege, intre, nenul, type Rnd } from '../naturi/_comun'
import { are, rang } from '../natura'
import type { Calculat, Conditie, Matrice, Semn, TipMatrice } from './_forma'
import { calculeaza, determinant, nuAre, valoriProprii } from './_operatii'

const suma = (deLa: number, panaLa: number, f: (k: number) => number): number => {
  let s = 0
  for (let k = deLa; k <= panaLa; k++) s += f(k)
  return s
}
const aproape = (x: number, y: number): boolean => Math.abs(x - y) <= 1e-6 * Math.max(1, Math.abs(x), Math.abs(y))
const coloana = (x: number[]): Matrice => x.map((e) => [e])
const unVector = (n: number): number[] => Array.from({ length: n }, (_, i) => ((i * 3) % 7) - 2)
const intregi = (n: number, rnd: Rnd): number[] => Array.from({ length: n }, () => intre(rnd, -3, 3))

// I + uvᵀ
const dinVectori = (u: number[], v: number[]): Matrice => u.map((x, i) => v.map((y, j) => (i === j ? 1 : 0) + x * y))
// A − I, adică uvᵀ
const minusI = (A: Matrice): Matrice => A.map((l, i) => l.map((x, j) => x - (i === j ? 1 : 0)))
// vᵀu, suma elementelor diagonale ale lui uvᵀ
const produsulScalar = (A: Matrice): number => A.reduce((s, l, i) => s + l[i] - 1, 0)
// u și v scoase din A: v este o linie nenulă a lui A − I, iar u spune de câte ori intră în fiecare linie
function vectorii(A: Matrice): { u: number[]; v: number[] } {
  const M = minusI(A)
  const mare = Math.max(...M.flat().map(Math.abs))
  const v = M.find((l) => l.some((x) => Math.abs(x) === mare))!
  const c = v.findIndex((x) => Math.abs(x) === mare)
  return { u: M.map((l) => (mare ? l[c] / v[c] : 0)), v }
}
const uv = ({ A }: Calculat): Record<string, Semn> => {
  const { u, v } = vectorii(A)
  return { u: coloana(u), v: coloana(v) }
}
// α_k = 1 + u_1v_1 + ... + u_kv_k, și α_0 = 1
const cuAlfa = (c: Calculat): Record<string, Semn> => {
  const { u, v } = vectorii(c.A)
  return { ...uv(c), '\\alpha': (k) => 1 + suma(1, k, (i) => u[i - 1] * v[i - 1]) }
}
// liniile lui L, două câte două, sunt paralele: L are rangul cel mult 1
const paralele = (L: Matrice): boolean => L.every((l) => L.every((m) => l.every((x, j) => m.every((y, k) => Math.abs(x * y - l[k] * m[j]) <= 1e-9))))

const ACELASI: Conditie = {
  spus: { ro: 'A și B au același u sau același v', en: 'A and B have the same u or the same v' },
  tine: (A, B) => paralele([...minusI(A), ...minusI(B!)]) || paralele([...transpusa(minusI(A)), ...transpusa(minusI(B!))]),
}
const LIDER_SINGULAR: Conditie = { spus: { ro: 'A[k], cu k < n, este singulară', en: 'A[k], with k < n, is singular' }, tine: (A) => nuAre('lider', A) }
const U_EGAL_V: Conditie = { spus: { ro: 'u = v', en: 'u = v' }, tine: (A) => are('simetrica', A) && A.every((l, i) => l[i] >= 1) }

// I + c wwᵀ, simetrică, pentru c pozitiv sau negativ
const simetrica = (n: number, rnd: Rnd): [Matrice] => {
  const w = nenul(n, rnd)
  const c = alege(rnd, [1, 2, -1, 0.5, -0.5 / w.reduce((s, x) => s + x * x, 0)])
  return [dinVectori(w.map((x) => c * x), w)]
}
// I − uuᵀ/β, cu β = ‖u‖²/2 o putere a lui 2: elementele se scriu exact
function reflector(n: number, rnd: Rnd): [Matrice] {
  for (;;) {
    const u = nenul(n, rnd)
    const beta = u.reduce((s, x) => s + x * x, 0) / 2
    if (Number.isInteger(Math.log2(beta))) return [dinVectori(u.map((x) => -x / beta), u)]
  }
}
// Superior triunghiulară: u are componente nenule până la un loc, iar v de acolo încolo.
function triunghiulara(n: number, rnd: Rnd): [Matrice] {
  const loc = intre(rnd, 0, n - 1)
  return [dinVectori(intregi(n, rnd).map((x, i) => (i <= loc ? x : 0)), intregi(n, rnd).map((x, i) => (i >= loc ? x : 0)))]
}

// u = v = (1, 1, 1): α_1 = 2, α_2 = 3, α_3 = 4
const UNU = {
  A: [[2, 1, 1], [1, 2, 1], [1, 1, 2]],
  L: [[1, 0, 0], [0.5, 1, 0], [0.5, 1 / 3, 1]],
  text: { ro: 'u = v = (1, 1, 1), deci α_1 = 2, α_2 = 3 și α_3 = 4.', en: 'u = v = (1, 1, 1), so α_1 = 2, α_2 = 3 and α_3 = 4.' },
}

const tip: TipMatrice = {
  id: 'unitatePlusRang1',
  ordine: 150,
  titlu: { ro: 'Matricea unitate plus rang 1, I + uvᵀ', en: 'Identity plus rank 1, I + uvᵀ' },
  definitie: {
    ro: 'Este suma dintre matricea unitate și uvᵀ, cu u și v doi vectori.',
    en: 'It is the sum of the identity matrix and uvᵀ, with u and v two vectors.',
  },
  naturi: ['unitatePlusRang1'],
  litere: { A: 'A', B: 'B' },
  notatie: {
    ro: 'A = I + uvᵀ și B = I + wzᵀ au ordinul n: I este matricea unitate, iar u, v, w și z sunt vectori coloană cu n componente. uvᵀ este matricea cu elementele u_i v_j, de rang cel mult 1: toate liniile ei sunt multipli ai lui vᵀ. Deci a_ij = u_i v_j pentru i ≠ j, iar a_ii = 1 + u_i v_i. În ordinea cealaltă, vᵀu este un număr, produsul scalar al celor doi vectori. ‖u‖ este norma lui u: radicalul sumei pătratelor componentelor lui. A[k] este submatricea lider principală de ordin k, din primele k linii și k coloane ale lui A: este tot de forma I + uvᵀ, cu primele k componente ale celor doi vectori, iar determinantul ei este α_k = 1 + u_1 v_1 + ... + u_k v_k, cu α_0 = 1 și α_n = 1 + vᵀu. În formule, elementele factorilor L și U au literă mare, pentru că u_k este componenta k a vectorului u. M este o matrice pătrată oarecare.',
    en: 'A = I + uvᵀ and B = I + wzᵀ have order n: I is the identity matrix, and u, v, w and z are column vectors with n components. uvᵀ is the matrix with entries u_i v_j, of rank at most 1: all its rows are multiples of vᵀ. So a_ij = u_i v_j for i ≠ j, and a_ii = 1 + u_i v_i. In the other order, vᵀu is a number, the dot product of the two vectors. ‖u‖ is the norm of u: the square root of the sum of the squares of its components. A[k] is the leading principal submatrix of order k, made of the first k rows and k columns of A: it is of the form I + uvᵀ too, with the first k components of the two vectors, and its determinant is α_k = 1 + u_1 v_1 + ... + u_k v_k, with α_0 = 1 and α_n = 1 + vᵀu. In formulas, the entries of the factors L and U have a capital letter, because u_k is component k of the vector u. M is an arbitrary square matrix.',
  },
  rost: {
    ro: 'Pasul k al eliminării înmulțește matricea la stânga cu I − m e_kᵀ, unde m are multiplicatorii pasului, iar e_k este coloana k a lui I. Un pas al algoritmului QR o înmulțește cu un reflector, I − uuᵀ/β. Amândouă sunt de forma I + uvᵀ, deci nu se formează niciodată: se țin minte cei doi vectori și se lucrează direct cu ei. Forma apare și când la o matrice M, a cărei factorizare Cholesky M = LLᵀ este știută, se adună o matrice de rang 1: M + aaᵀ = L(I + wwᵀ)Lᵀ, unde w este soluția sistemului cu matricea L și membrul drept a. Noul factor Cholesky este atunci produsul dintre L și cel al lui I + wwᵀ. Înmulțirea celor două matrice triunghiulare ar costa cam cât o factorizare de la început, dar același produs se calculează și direct din L și a, cu un număr de flopi proporțional cu n². Câștigul se vede la fiecare problemă: cu o matrice I + uvᵀ, produsul cu un vector, determinantul și un sistem costă un număr de flopi proporțional cu n, iar produsul cu o matrice, unul proporțional cu n². Valorile proprii se scriu și ele direct din u și v. La fel, când există, inversa și factorii L și U ai eliminării fără pivotare.',
    en: 'Step k of the elimination multiplies the matrix on the left by I − m e_kᵀ, where m has the multipliers of the step and e_k is column k of I. A step of algorithm QR multiplies it by a reflector, I − uuᵀ/β. Both are of the form I + uvᵀ, so they are never formed: the two vectors are kept and one works directly with them. The form also appears when a matrix of rank 1 is added to a matrix M whose Cholesky factorization M = LLᵀ is known: M + aaᵀ = L(I + wwᵀ)Lᵀ, where w is the solution of the system with the matrix L and the right-hand side a. The new Cholesky factor is then the product of L and that of I + wwᵀ. Multiplying the two triangular matrices would take about as much as a factorization from the beginning, but the same product is also computed directly from L and a, in a number of flops proportional to n². The gain is seen in every problem: with a matrix I + uvᵀ, the product with a vector, the determinant and a system take a number of flops proportional to n, and the product with a matrix one proportional to n². The eigenvalues are written directly from u and v too. So are, when they exist, the inverse and the factors L and U of elimination without pivoting.',
  },
  sursa: [
    { doc: 'slide', curs: 'III', titlu: 'Factorizari LU rezultate din eliminarea gaussiana' },
    { doc: 'slide', curs: 'III', titlu: 'Cholesky pentru matrici cu structura - III' },
    { doc: 'slide', curs: 'IV', titlu: 'Transformari ortogonale - reflectori' },
  ],
  notiuni: ['produs_exterior', 'sherman_morrison', 'proprii_unitate_plus_rang1', 'actualizare_rang1', 'ite', 'reflector', 'rezolvitori'],

  afirmatii: [
    {
      operatie: 'transpusa',
      text: {
        ro: 'Transpusa matricei I + uvᵀ este I + vuᵀ, deci are aceeași formă.',
        en: 'The transpose of the matrix I + uvᵀ is I + vuᵀ, so it has the same form.',
      },
      formula: 'A^T = I + v u^T',
      semne: uv,
      motiv: {
        ro: 'I este simetrică, iar transpusa unui produs este produsul transpuselor, în ordine inversă: uvᵀ devine vuᵀ.',
        en: 'I is symmetric, and the transpose of a product is the product of the transposes, in reverse order: uvᵀ becomes vuᵀ.',
      },
      are: [{ natura: 'unitatePlusRang1' }],
    },
    {
      operatie: 'suma',
      text: {
        ro: 'Suma a două matrice de forma I + uvᵀ nu are, în general, aceeași formă.',
        en: 'The sum of two matrices of the form I + uvᵀ does not have, in general, the same form.',
      },
      formula: '(A + B) - I = I + u v^T + w z^T',
      semne: (c) => ({ ...uv(c), w: coloana(vectorii(c.B!).u), z: coloana(vectorii(c.B!).v) }),
      motiv: {
        ro: 'Matricea din dreapta egalității ar trebui să aibă rangul cel mult 1. Ea duce însă în el însuși orice vector x cu vᵀx = 0 și zᵀx = 0, iar aceștia formează un subspațiu de dimensiune cel puțin n − 2, deci și rangul ei este cel puțin n − 2. De la n = 4 în sus, suma nu mai are forma I + uvᵀ oricare ar fi cele două matrice.',
        en: 'The matrix on the right side of the equality should have rank at most 1. But it takes to itself every vector x with vᵀx = 0 and zᵀx = 0, and these form a subspace of dimension at least n − 2, so its rank is at least n − 2 too. From n = 4 on, the sum no longer has the form I + uvᵀ whatever the two matrices are.',
      },
      nuAre: { natura: 'unitatePlusRang1' },
      exemplu: {
        A: [[2, 1], [1, 2]],
        B: [[2, 1], [1, 2]],
        rezultat: { X: [[4, 2], [2, 4]] },
        text: { ro: 'La amândouă, u = v = (1, 1). Fără I, din sumă rămâne [3 2; 2 3], de rang 2.', en: 'For both, u = v = (1, 1). Without I, what remains of the sum is [3 2; 2 3], of rank 2.' },
      },
    },
    {
      operatie: 'produs',
      daca: [ACELASI],
      valori: (n, rnd) => {
        const [a, b, c] = [intregi(n, rnd), intregi(n, rnd), intregi(n, rnd)]
        return rnd() < 0.5 ? [dinVectori(a, c), dinVectori(b, c)] : [dinVectori(c, a), dinVectori(c, b)]
      },
      text: {
        ro: 'Dacă A și B sunt de forma I + uvᵀ, iar A și B au același u sau același v, produsul AB are tot forma I + uvᵀ.',
        en: 'If A and B are of the form I + uvᵀ, and A and B have the same u or the same v, the product AB has the form I + uvᵀ too.',
      },
      motiv: {
        ro: 'Cu același v, adică B = I + wvᵀ, se desfac parantezele și iese AB = I + ((1 + vᵀw)u + w)vᵀ, pentru că vᵀw este un număr. Cu același u, adică B = I + uzᵀ, iese la fel AB = I + u(v + (1 + vᵀu)z)ᵀ. Vectorul comun rămâne, celălalt se schimbă. Un caz este produsul lui A cu ea însăși, deci și orice putere a lui A are forma I + uvᵀ.',
        en: 'With the same v, that is B = I + wvᵀ, the brackets are expanded and AB = I + ((1 + vᵀw)u + w)vᵀ comes out, because vᵀw is a number. With the same u, that is B = I + uzᵀ, AB = I + u(v + (1 + vᵀu)z)ᵀ comes out in the same way. The common vector stays, the other one changes. One case is the product of A with itself, so every power of A has the form I + uvᵀ too.',
      },
      are: [{ natura: 'unitatePlusRang1' }],
      exemplu: {
        A: [[2, 1], [2, 3]],
        B: [[2, 1], [0, 1]],
        rezultat: { X: [[4, 3], [4, 5]] },
        text: { ro: 'v = (1, 1) la amândouă, cu u = (1, 2) la A și w = (1, 0) la B. Produsul este I plus coloana (3, 4) înmulțită cu linia vᵀ.', en: 'v = (1, 1) for both, with u = (1, 2) for A and w = (1, 0) for B. The product is I plus the column (3, 4) times the row vᵀ.' },
      },
    },
    {
      operatie: 'produs',
      text: {
        ro: 'Produsul a două matrice de forma I + uvᵀ nu are, în general, aceeași formă: diferența dintre el și I poate avea rangul 2.',
        en: 'The product of two matrices of the form I + uvᵀ does not have, in general, the same form: the difference between it and I can have rank 2.',
      },
      formula: 'AB = I + u v^T + w z^T + (v^T w)\\, u z^T',
      semne: (c) => ({ ...uv(c), w: coloana(vectorii(c.B!).u), z: coloana(vectorii(c.B!).v) }),
      motiv: {
        ro: 'Din formulă, AB − I este suma a două matrice de rang cel mult 1: coloana u înmulțită cu linia vᵀ + (vᵀw)zᵀ și coloana w înmulțită cu linia zᵀ. Când nici u și w, nici v și z nu sunt paraleli, suma are rangul 2.',
        en: 'By the formula, AB − I is the sum of two matrices of rank at most 1: the column u times the row vᵀ + (vᵀw)zᵀ and the column w times the row zᵀ. When neither u and w nor v and z are parallel, the sum has rank 2.',
      },
      nuAre: { natura: 'unitatePlusRang1' },
      proba: ({ da: { X } }) => rang(minusI(X!)) <= 2,
      exemplu: {
        A: [[2, 0], [0, 1]],
        B: [[1, 0], [0, 2]],
        rezultat: { X: [[2, 0], [0, 2]] },
        text: { ro: 'u = v = (1, 0) la A și w = z = (0, 1) la B.', en: 'u = v = (1, 0) for A and w = z = (0, 1) for B.' },
      },
    },
    {
      operatie: 'produs',
      cu: { natura: 'patrata', litera: 'M' },
      text: {
        ro: 'Produsul dintre o matrice A = I + uvᵀ și o matrice pătrată M, în oricare ordine, se calculează din u și v în 4n² − n flopi, față de 2n³ − n² la înmulțirea obișnuită.',
        en: 'The product of a matrix A = I + uvᵀ and a square matrix M, in either order, is computed from u and v in 4n² − n flops, against 2n³ − n² for the usual multiplication.',
      },
      formula: 'MA = M + (M u)\\, v^T, \\qquad AM = M + u\\, (v^T M)',
      semne: uv,
      motiv: {
        ro: 'Întâi produsul dintre M și vectorul u, la MA, sau linia vᵀM, la AM: n produse scalare, fiecare cu n înmulțiri și n − 1 adunări. Apoi la fiecare dintre cele n² elemente ale lui M se adună un produs de două numere. Câștigul vine din ordinea calculelor: dacă se formează întâi uvᵀ, rămâne de făcut un produs de două matrice pline. Așa se aplică un reflector la o matrice.',
        en: 'First the product of M and the vector u, for MA, or the row vᵀM, for AM: n dot products, each with n multiplications and n − 1 additions. Then to each of the n² entries of M a product of two numbers is added. The gain comes from the order of the computations: if uvᵀ is formed first, a product of two full matrices is left to do. This is how a reflector is applied to a matrix.',
      },
      numere: {
        '4n² − n': (n) => suma(1, n, () => suma(1, n, () => 1) + suma(2, n, () => 1)) + suma(1, n, () => suma(1, n, () => 2)),
        '2n³ − n²': (n) => suma(1, n, () => suma(1, n, () => suma(1, n, () => 1) + suma(2, n, () => 1))),
        'n²': (n) => suma(1, n, () => suma(1, n, () => 1)),
      },
      seFace: true,
      sursa: [{ doc: 'seminar', nr: 1, loc: 'Problema 7' }],
    },
    {
      operatie: 'inversa',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă matricea I + uvᵀ este nesingulară, adică vᵀu ≠ −1, inversa ei are tot forma I + uvᵀ, cu același v.',
        en: 'If the matrix I + uvᵀ is nonsingular, that is vᵀu ≠ −1, its inverse has the form I + uvᵀ too, with the same v.',
      },
      formula: 'A^{-1} = I - \\frac{u v^T}{1 + v^T u}',
      semne: uv,
      motiv: {
        ro: 'Produsul celor două este I + uvᵀ − uvᵀ/(1 + vᵀu) − (vᵀu)uvᵀ/(1 + vᵀu), pentru că uvᵀuvᵀ = (vᵀu)uvᵀ. Ultimii doi termeni dau împreună −uvᵀ, deci rămâne I. Se împarte la 1 + vᵀu, care este chiar determinantul lui A, deci este nenul.',
        en: 'The product of the two is I + uvᵀ − uvᵀ/(1 + vᵀu) − (vᵀu)uvᵀ/(1 + vᵀu), because uvᵀuvᵀ = (vᵀu)uvᵀ. The last two terms give −uvᵀ together, so I remains. One divides by 1 + vᵀu, which is the determinant of A itself, so it is nonzero.',
      },
      notiune: 'sherman_morrison',
      are: [{ natura: 'unitatePlusRang1' }],
      exemplu: {
        A: [[2, 1], [2, 3]],
        rezultat: { X: [[0.75, -0.25], [-0.5, 0.5]] },
        text: { ro: 'u = (1, 2) și v = (1, 1), deci 1 + vᵀu = 4, iar inversa este I − uvᵀ/4.', en: 'u = (1, 2) and v = (1, 1), so 1 + vᵀu = 4, and the inverse is I − uvᵀ/4.' },
      },
      sursa: [{ doc: 'seminar', nr: 2, loc: 'Problema 2.7' }],
    },
    {
      operatie: 'G',
      daca: ['lider'],
      text: {
        ro: 'Dacă A = I + uvᵀ are submatricele lider principale A[1], ..., A[n−1] nesingulare, factorii L și U din A = LU, fără pivotare, se scriu direct din u, v și numerele α_k.',
        en: 'If A = I + uvᵀ has nonsingular leading principal submatrices A[1], ..., A[n−1], the factors L and U of A = LU, without pivoting, are written directly from u, v and the numbers α_k.',
      },
      formula: 'L_{ik} = \\frac{u_i\\, v_k}{\\alpha_k} \\quad (i > k), \\qquad U_{kk} = \\frac{\\alpha_k}{\\alpha_{k-1}}, \\qquad U_{kj} = \\frac{u_k\\, v_j}{\\alpha_{k-1}} \\quad (j > k)',
      semne: cuAlfa,
      motiv: {
        ro: 'La fiecare pas, blocul rămas este tot de forma I + uvᵀ. După k − 1 pași, în liniile și coloanele k : n stă I plus numerele u_i v_j/α_(k−1). Pivotul este deci 1 + u_k v_k/α_(k−1) = α_k/α_(k−1), iar multiplicatorul liniei i este (u_i v_k/α_(k−1))/(α_k/α_(k−1)) = u_i v_k/α_k. Scăderea lasă, în locul lui u_i v_j/α_(k−1), numărul (u_i v_j/α_(k−1))(1 − u_k v_k/α_k) = u_i v_j/α_k, exact ca înaintea pasului k + 1. Cum α_k = det A[k], se împarte doar la numere nenule.',
        en: 'At every step, the remaining block is again of the form I + uvᵀ. After k − 1 steps, rows and columns k : n hold I plus the numbers u_i v_j/α_(k−1). The pivot is therefore 1 + u_k v_k/α_(k−1) = α_k/α_(k−1), and the multiplier of row i is (u_i v_k/α_(k−1))/(α_k/α_(k−1)) = u_i v_k/α_k. The subtraction leaves, in place of u_i v_j/α_(k−1), the number (u_i v_j/α_(k−1))(1 − u_k v_k/α_k) = u_i v_j/α_k, exactly as before step k + 1. As α_k = det A[k], one divides only by nonzero numbers.',
      },
      seFace: true,
      exemplu: { A: UNU.A, rezultat: { L: UNU.L, U: [[2, 1, 1], [0, 1.5, 0.5], [0, 0, 4 / 3]] }, text: UNU.text },
    },
    {
      operatie: 'G',
      daca: ['lider'],
      text: {
        ro: 'Dacă A = I + uvᵀ are submatricele lider principale A[1], ..., A[n−1] nesingulare, factorul U din A = LU, fără pivotare, nu este, în general, de forma I + uvᵀ.',
        en: 'If A = I + uvᵀ has nonsingular leading principal submatrices A[1], ..., A[n−1], the factor U of A = LU, without pivoting, is not, in general, of the form I + uvᵀ.',
      },
      motiv: {
        ro: 'O matrice triunghiulară de forma I + uvᵀ are pe diagonală cel mult un element diferit de 1. Pe diagonala lui U stau rapoartele α_k/α_(k−1), iar fiecare este diferit de 1 când u_k v_k este nenul.',
        en: 'A triangular matrix of the form I + uvᵀ has at most one entry other than 1 on the diagonal. The diagonal of U has the ratios α_k/α_(k−1), and each of them is other than 1 when u_k v_k is nonzero.',
      },
      nuAre: { factor: 'U', natura: 'unitatePlusRang1' },
      exemplu: { A: [[2, 1], [1, 2]], rezultat: { L: [[1, 0], [0.5, 1]], U: [[2, 1], [0, 1.5]] }, text: { ro: 'u = v = (1, 1): amândoi pivoții sunt diferiți de 1.', en: 'u = v = (1, 1): both pivots are other than 1.' } },
    },
    {
      operatie: 'G',
      daca: [LIDER_SINGULAR],
      text: {
        ro: 'Eliminarea fără pivotare se oprește pe o matrice I + uvᵀ dacă A[k], cu k < n, este singulară.',
        en: 'Elimination without pivoting stops on a matrix I + uvᵀ if A[k], with k < n, is singular.',
      },
      motiv: {
        ro: 'A[k] este singulară când α_k = 0. La primul k de felul acesta, pivotul α_k/α_(k−1) este 0, iar la el nu se poate împărți.',
        en: 'A[k] is singular when α_k = 0. At the first k of this kind, the pivot α_k/α_(k−1) is 0, and dividing by it is not possible.',
      },
      nuMerge: true,
      exemplu: { A: [[0, 1], [-1, 2]], text: { ro: 'u = (1, 1) și v = (−1, 1): α_1 = 0, deși determinantul, 1 + vᵀu, este 1.', en: 'u = (1, 1) and v = (−1, 1): α_1 = 0, although the determinant, 1 + vᵀu, is 1.' } },
    },
    {
      operatie: 'GPP',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă A = I + uvᵀ este nesingulară, factorul U din PA = LU, cu pivotare parțială, nu este, în general, de forma I + uvᵀ.',
        en: 'If A = I + uvᵀ is nonsingular, the factor U of PA = LU, with partial pivoting, is not, in general, of the form I + uvᵀ.',
      },
      motiv: {
        ro: 'După interschimbări, în PA = P + Puvᵀ nu mai stă I, ci P. Iar când nu se interschimbă nimic, U este cel de la eliminarea fără pivotare. În amândouă cazurile, U ar putea fi de forma I + uvᵀ numai cu cel mult un element diagonal diferit de 1, iar elementele ei diagonale sunt pivoții, pe care nimic nu îi face egali cu 1.',
        en: 'After the swaps, PA = P + Puvᵀ no longer has I, but P. And when nothing is swapped, U is the one of elimination without pivoting. In both cases, U could be of the form I + uvᵀ only with at most one diagonal entry other than 1, and its diagonal entries are the pivots, which nothing makes equal to 1.',
      },
      nuAre: { factor: 'U', natura: 'unitatePlusRang1' },
      exemplu: {
        A: [[2, 1], [3, 4]],
        rezultat: { P: [[0, 1], [1, 0]], L: [[1, 0], [2 / 3, 1]], U: [[3, 4], [0, -5 / 3]] },
        text: { ro: 'u = (1, 3) și v = (1, 1).', en: 'u = (1, 3) and v = (1, 1).' },
      },
    },
    {
      operatie: 'ldlt',
      daca: ['simetrica', 'lider'],
      valori: simetrica,
      text: {
        ro: 'Dacă A = I + uvᵀ este simetrică și are submatricele lider principale A[1], ..., A[n−1] nesingulare, factorul D din A = LDLᵀ nu este, în general, de forma I + uvᵀ.',
        en: 'If A = I + uvᵀ is symmetric and has nonsingular leading principal submatrices A[1], ..., A[n−1], the factor D of A = LDLᵀ is not, in general, of the form I + uvᵀ.',
      },
      formula: 'd_k = \\frac{\\alpha_k}{\\alpha_{k-1}}, \\qquad L_{ik} = \\frac{u_i\\, v_k}{\\alpha_k} \\quad (i > k)',
      semne: cuAlfa,
      motiv: {
        ro: 'Eliminarea fără pivotare dă A = LU, iar simetria dă U = DLᵀ, deci D are pe diagonală pivoții α_k/α_(k−1). O matrice diagonală de forma I + uvᵀ are cel mult un element diagonal diferit de 1, iar aici sunt diferiți de 1 toți cei cu u_k v_k nenul. Factorii se scriu și aici direct din u și v.',
        en: 'Elimination without pivoting gives A = LU, and the symmetry gives U = DLᵀ, so D has the pivots α_k/α_(k−1) on the diagonal. A diagonal matrix of the form I + uvᵀ has at most one diagonal entry other than 1, and here all those with u_k v_k nonzero are other than 1. The factors are written directly from u and v here too.',
      },
      nuAre: { factor: 'D', natura: 'unitatePlusRang1' },
      exemplu: { A: UNU.A, rezultat: { L: UNU.L, D: [[2, 0, 0], [0, 1.5, 0], [0, 0, 4 / 3]] }, text: UNU.text },
    },
    {
      operatie: 'cholesky',
      daca: ['spd'],
      valori: simetrica,
      text: {
        ro: 'Dacă A = I + uvᵀ este simetrică și pozitiv definită, factorul Cholesky L din A = LLᵀ nu este, în general, de forma I + uvᵀ, dar se scrie direct din u și v.',
        en: 'If A = I + uvᵀ is symmetric and positive definite, the Cholesky factor L of A = LLᵀ is not, in general, of the form I + uvᵀ, but it is written directly from u and v.',
      },
      formula: 'L_{kk} = \\sqrt{\\frac{\\alpha_k}{\\alpha_{k-1}}}, \\qquad L_{ik} = \\frac{u_i\\, v_k}{\\sqrt{\\alpha_{k-1}\\, \\alpha_k}} \\quad (i > k)',
      semne: cuAlfa,
      motiv: {
        ro: 'A este pozitiv definită, deci toți determinanții α_k sunt pozitivi. Din A = LDLᵀ se ajunge la A = LLᵀ împărțind pe D în două: coloana k a lui L se înmulțește cu radicalul lui d_k = α_k/α_(k−1), deci u_i v_k/α_k devine u_i v_k/√(α_(k−1) α_k). Pe diagonală rămân radicalii, diferiți de 1 când u_k v_k este nenul, iar o matrice triunghiulară de forma I + uvᵀ are acolo cel mult un element diferit de 1.',
        en: 'A is positive definite, so all the determinants α_k are positive. From A = LDLᵀ one gets A = LLᵀ by splitting D in two: column k of L is multiplied by the square root of d_k = α_k/α_(k−1), so u_i v_k/α_k becomes u_i v_k/√(α_(k−1) α_k). On the diagonal the square roots remain, other than 1 when u_k v_k is nonzero, and a triangular matrix of the form I + uvᵀ has there at most one entry other than 1.',
      },
      nuAre: { factor: 'L', natura: 'unitatePlusRang1' },
      exemplu: {
        A: [[4, 6], [6, 13]],
        rezultat: { L: [[2, 0], [3, 2]] },
        text: { ro: 'u = (3, 6) și v = (1, 2), deci α_1 = 4 și α_2 = 16.', en: 'u = (3, 6) and v = (1, 2), so α_1 = 4 and α_2 = 16.' },
      },
      sursa: [
        { doc: 'slide', curs: 'III', titlu: 'Cholesky pentru matrici cu structura - varianta simpla', pentru: { ro: 'Formulele, pentru I + wwᵀ', en: 'The formulas, for I + wwᵀ' } },
      ],
    },
    {
      operatie: 'qr',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă A = I + uvᵀ este nesingulară, factorul R din A = QR nu este, în general, de forma I + uvᵀ.',
        en: 'If A = I + uvᵀ is nonsingular, the factor R of A = QR is not, in general, of the form I + uvᵀ.',
      },
      formula: 'R^T R = I + u v^T + v u^T + \\|u\\|^2\\, v v^T',
      semne: uv,
      motiv: {
        ro: 'RᵀR = AᵀA, din care iese formula. R este superior triunghiulară, deci ar putea fi de forma I + uvᵀ numai cu cel mult un element diagonal diferit de 1. Dar r_11 este, până la semn, norma primei coloane a lui A, iar produsul tuturor elementelor diagonale este, tot până la semn, 1 + vᵀu: nimic nu le face egale cu 1.',
        en: 'RᵀR = AᵀA, which gives the formula. R is upper triangular, so it could be of the form I + uvᵀ only with at most one diagonal entry other than 1. But r_11 is, up to the sign, the norm of the first column of A, and the product of all the diagonal entries is, also up to the sign, 1 + vᵀu: nothing makes them equal to 1.',
      },
      nuAre: { factor: 'R', natura: 'unitatePlusRang1' },
      exemplu: {
        A: [[3, 6], [4, 13]],
        rezultat: { Q: [[0.6, -0.8], [0.8, 0.6]], R: [[5, 14], [0, 3]] },
        text: { ro: 'u = (1, 2) și v = (2, 6). Oricum s-ar alege semnele, elementele diagonale ale lui R au modulele 5 și 3.', en: 'u = (1, 2) and v = (2, 6). However the signs are chosen, the diagonal entries of R have the absolute values 5 and 3.' },
      },
    },
    {
      operatie: 'pasQR',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă A = I + uvᵀ este nesingulară, matricea RQ dată de un pas QR, A = QR și apoi RQ, are aceeași formă: vectorii ei sunt Qᵀu și Qᵀv.',
        en: 'If A = I + uvᵀ is nonsingular, the matrix RQ given by a QR step, A = QR and then RQ, has the same form: its vectors are Qᵀu and Qᵀv.',
      },
      formula: 'RQ = I + (Q^T u)(Q^T v)^T',
      semne: uv,
      motiv: {
        ro: 'Din A = QR rezultă R = QᵀA, deci RQ = QᵀAQ = QᵀQ + QᵀuvᵀQ, iar QᵀQ = I. La fel este pentru orice transformare QᵀAQ cu Q ortogonală.',
        en: 'From A = QR it follows that R = QᵀA, so RQ = QᵀAQ = QᵀQ + QᵀuvᵀQ, and QᵀQ = I. The same holds for every transformation QᵀAQ with Q orthogonal.',
      },
      are: [{ natura: 'unitatePlusRang1' }],
    },
  ],
  faraAfirmatie: {},

  fapte: [
    {
      ce: 'memorie',
      text: {
        ro: 'O matrice I + uvᵀ se memorează prin vectorii u și v, cu 2n numere în loc de n².',
        en: 'A matrix I + uvᵀ is stored through the vectors u and v, with 2n numbers instead of n².',
      },
      motiv: {
        ro: 'Orice element se reface din ei: u_i v_j, plus 1 pe diagonală. Așa se memorează, de exemplu, un pas al eliminării sau un reflector. Cei doi vectori nu sunt unici: dacă u se înmulțește cu un număr nenul, iar v se împarte la el, matricea rămâne aceeași.',
        en: 'Every entry is rebuilt from them: u_i v_j, plus 1 on the diagonal. This is how a step of the elimination or a reflector is stored, for example. The two vectors are not unique: if u is multiplied by a nonzero number and v is divided by it, the matrix stays the same.',
      },
      numere: {
        '2n': (n) => suma(1, n, () => 1) + suma(1, n, () => 1),
        'n²': (n) => suma(1, n, () => suma(1, n, () => 1)),
      },
      proba: (A) => rang(minusI(A)) <= 1,
    },
    {
      ce: 'produsVector',
      text: {
        ro: 'Produsul y = Ax dintre o matrice A = I + uvᵀ și un vector x costă 4n − 1 flopi, față de 2n² − n la o matrice plină.',
        en: 'The product y = Ax of a matrix A = I + uvᵀ and a vector x takes 4n − 1 flops, against 2n² − n for a full matrix.',
      },
      formula: 'y = x + (v^T x)\\, u',
      semne: (c) => ({ ...uv(c), x: coloana(unVector(c.n)), y: ori(c.A, coloana(unVector(c.n))) }),
      motiv: {
        ro: 'Numărul vᵀx cere n înmulțiri și n − 1 adunări. Apoi fiecare componentă a lui u se înmulțește cu el și se adună la cea a lui x: încă 2n flopi.',
        en: 'The number vᵀx takes n multiplications and n − 1 additions. Then every component of u is multiplied by it and added to that of x: another 2n flops.',
      },
      numere: {
        '4n − 1': (n) => suma(1, n, () => 1) + suma(2, n, () => 1) + suma(1, n, () => 2),
        '2n² − n': (n) => suma(1, n, () => suma(1, n, () => 1) + suma(2, n, () => 1)),
        '2n': (n) => suma(1, n, () => 2),
      },
    },
    {
      ce: 'norma',
      text: {
        ro: 'Norma ‖A‖_F a matricei A = I + uvᵀ, radicalul sumei pătratelor elementelor, se calculează fără a forma matricea: pătratul ei este n + 2vᵀu + ‖u‖²‖v‖².',
        en: 'The norm ‖A‖_F of the matrix A = I + uvᵀ, the square root of the sum of the squares of the entries, is computed without forming the matrix: its square is n + 2vᵀu + ‖u‖²‖v‖².',
      },
      formula: '\\|A\\|_F^2 = n + 2\\, v^T u + \\|u\\|^2\\, \\|v\\|^2',
      semne: uv,
      motiv: {
        ro: 'Pătratul unui element din afara diagonalei este u_i² v_j², iar al unuia de pe diagonală 1 + 2u_i v_i + u_i² v_i². Adunate, termenii 1 dau n, cei din mijloc 2vᵀu, iar toate produsele u_i² v_j² dau ‖u‖²‖v‖².',
        en: 'The square of an entry off the diagonal is u_i² v_j², and that of one on the diagonal 1 + 2u_i v_i + u_i² v_i². Added up, the terms 1 give n, the middle ones 2vᵀu, and all the products u_i² v_j² give ‖u‖²‖v‖².',
      },
    },
    {
      ce: 'determinant',
      text: {
        ro: 'Determinantul matricei I + uvᵀ este 1 + vᵀu, calculat în 2n flopi. Matricea este deci nesingulară exact când vᵀu ≠ −1.',
        en: 'The determinant of the matrix I + uvᵀ is 1 + vᵀu, computed in 2n flops. So the matrix is nonsingular exactly when vᵀu ≠ −1.',
      },
      formula: '\\det A = 1 + v^T u',
      semne: uv,
      motiv: {
        ro: 'Determinantul este produsul valorilor proprii. Una este 1 + vᵀu, iar celelalte n − 1 sunt 1. Același număr iese din factorizarea A = LU, când ea există: produsul pivoților α_k/α_(k−1) este α_n/α_0.',
        en: 'The determinant is the product of the eigenvalues. One is 1 + vᵀu, and the other n − 1 are 1. The same number comes out of the factorization A = LU, when it exists: the product of the pivots α_k/α_(k−1) is α_n/α_0.',
      },
      numere: { '2n': (n) => suma(1, n, () => 1) + suma(2, n, () => 1) + 1 },
      sursa: [{ doc: 'seminar', nr: 1, loc: 'Problema 7' }],
    },
    {
      ce: 'valoriProprii',
      text: {
        ro: 'O valoare proprie a matricei I + uvᵀ este 1 + vᵀu, iar celelalte n − 1 sunt toate 1.',
        en: 'One eigenvalue of the matrix I + uvᵀ is 1 + vᵀu, and the other n − 1 are all 1.',
      },
      formula: 'A u = (1 + v^T u)\\, u',
      semne: uv,
      motiv: {
        ro: 'Matricea uvᵀ duce în 0 orice vector x cu vᵀx = 0, iar aceștia formează un subspațiu de dimensiune cel puțin n − 1. Deci 0 este valoare proprie a lui uvᵀ de cel puțin n − 1 ori, iar cea rămasă este suma tuturor, adică suma elementelor diagonale u_i v_i, egală cu vᵀu. Adunarea lui I mărește fiecare valoare proprie cu 1 și nu schimbă vectorii proprii: pentru 1 + vᵀu, vectorul u, dacă este nenul; pentru 1, vectorii x cu vᵀx = 0. Când vᵀu = 0, iar u și v sunt nenuli, u este și el unul dintre aceștia, deci vectorii proprii nu ajung pentru o bază: matricea nu se poate diagonaliza.',
        en: 'The matrix uvᵀ takes to 0 every vector x with vᵀx = 0, and these form a subspace of dimension at least n − 1. So 0 is an eigenvalue of uvᵀ at least n − 1 times, and the remaining one is the sum of all, that is the sum of the diagonal entries u_i v_i, equal to vᵀu. Adding I increases every eigenvalue by 1 and does not change the eigenvectors: for 1 + vᵀu, the vector u, if it is nonzero; for 1, the vectors x with vᵀx = 0. When vᵀu = 0 and u and v are nonzero, u is one of these too, so the eigenvectors are not enough for a basis: the matrix cannot be diagonalized.',
      },
      notiune: 'proprii_unitate_plus_rang1',
      sursa: [{ doc: 'seminar', nr: 4, loc: 'Problema 4.10' }],
      // det(A − xI) = (1 − x)ⁿ⁻¹(1 + vᵀu − x)
      proba: (A) => [0, 2, -1, 3].every((x) => aproape(determinant(A.map((l, i) => l.map((e, j) => e - (i === j ? x : 0)))), (1 - x) ** (A.length - 1) * (1 + produsulScalar(A) - x))),
    },
    {
      ce: 'dvs',
      text: {
        ro: 'Dacă A = I + uvᵀ, matricea AᵀA este I plus o matrice de rang cel mult 2. Cel puțin n − 2 dintre valorile singulare ale lui A sunt deci egale cu 1.',
        en: 'If A = I + uvᵀ, the matrix AᵀA is I plus a matrix of rank at most 2. So at least n − 2 of the singular values of A are equal to 1.',
      },
      motiv: {
        ro: 'AᵀA = I + uvᵀ + vuᵀ + ‖u‖²vvᵀ. Un vector x perpendicular și pe u, și pe v este dus de AᵀA în el însuși, iar acești vectori formează un subspațiu de dimensiune cel puțin n − 2. Valorile singulare sunt radicalii valorilor proprii ale lui AᵀA.',
        en: 'AᵀA = I + uvᵀ + vuᵀ + ‖u‖²vvᵀ. A vector x perpendicular both to u and to v is taken by AᵀA to itself, and these vectors form a subspace of dimension at least n − 2. The singular values are the square roots of the eigenvalues of AᵀA.',
      },
      proba: (A) => rang(minusI(ori(transpusa(A), A))) <= 2 && valoriProprii(ori(transpusa(A), A)).filter((x) => Math.abs(x - 1) < 1e-6).length >= A.length - 2,
    },
    {
      ce: 'sistem',
      daca: ['nesingulara'],
      text: {
        ro: 'Dacă A = I + uvᵀ este nesingulară, un sistem Ax = b se rezolvă direct din u, v și b, în 6n flopi, față de aproximativ 2n³/3 la eliminarea unei matrice pline.',
        en: 'If A = I + uvᵀ is nonsingular, a system Ax = b is solved directly from u, v and b, in 6n flops, against about 2n³/3 for the elimination of a full matrix.',
      },
      formula: 'x = b - \\frac{v^T b}{1 + v^T u}\\, u, \\qquad A x = b',
      semne: (c) => ({ ...uv(c), b: coloana(unVector(c.n)), x: ori(calculeaza('inversa', c.A)!.X!, coloana(unVector(c.n))) }),
      motiv: {
        ro: 'Ecuația x + (vᵀx)u = b, înmulțită la stânga cu vᵀ, dă (1 + vᵀu)(vᵀx) = vᵀb, deci numărul vᵀx este vᵀb/(1 + vᵀu). Cu el, x este b minus acest număr înmulțit cu u. Cele două produse scalare fac 4n − 2 flopi, adunarea lui 1 și împărțirea doi, iar înmulțirea lui u și scăderea 2n.',
        en: 'The equation x + (vᵀx)u = b, multiplied on the left by vᵀ, gives (1 + vᵀu)(vᵀx) = vᵀb, so the number vᵀx is vᵀb/(1 + vᵀu). With it, x is b minus this number times u. The two dot products take 4n − 2 flops, adding 1 and the division two, and multiplying u and subtracting 2n.',
      },
      numere: {
        '6n': (n) => 2 * (suma(1, n, () => 1) + suma(2, n, () => 1)) + 2 + suma(1, n, () => 2),
        '2n³/3': (n) => suma(1, n - 1, (k) => (n - k) * (1 + 2 * (n - k))),
        '4n − 2': (n) => 2 * (suma(1, n, () => 1) + suma(2, n, () => 1)),
        '2n': (n) => suma(1, n, () => 2),
      },
      notiune: 'unitate_plus_rang1',
      sursa: [{ doc: 'seminar', nr: 2, loc: 'Problema 2.7' }],
    },
    {
      ce: 'altul',
      titlu: { ro: 'Cazul simetric, cu u = v', en: 'The symmetric case, with u = v' },
      daca: [U_EGAL_V],
      valori: (n, rnd) => ((w) => [dinVectori(w, w)])(intregi(n, rnd)),
      text: {
        ro: 'Dacă u = v, matricea I + uvᵀ este simetrică și pozitiv definită, oricare ar fi vectorul. Pentru factorul ei Cholesky ajung n² + n flopi și n radicali, față de aproximativ n³/3 flopi la o matrice simetrică și pozitiv definită oarecare.',
        en: 'If u = v, the matrix I + uvᵀ is symmetric and positive definite, whatever the vector is. For its Cholesky factor n² + n flops and n square roots are enough, against about n³/3 flops for an arbitrary symmetric positive definite matrix.',
      },
      formula: 'x^T A x = \\|x\\|^2 + (v^T x)^2',
      semne: ({ n, A }) => {
        const M = minusI(A)
        const r = M.findIndex((l, i) => l[i] === Math.max(...M.map((m, k) => m[k])))
        const radical = Math.sqrt(M[r][r])
        return { x: coloana(unVector(n).map((x) => x + 0.5)), v: coloana(M[r].map((x) => (radical ? x / radical : 0))) }
      },
      motiv: {
        ro: 'xᵀAx este o sumă de două pătrate, iar primul este 0 numai pentru x = 0. Factorul din A = LLᵀ se calculează coloană cu coloană, iar după coloana k blocul rămas este tot de forma I + uvᵀ cu u = v, cu vectorul împărțit la √(1 + v_k²). Pasul k cere deci 2 flopi și un radical pentru elementul de pe diagonală, iar pentru fiecare linie i de sub ea o împărțire, noul v_i, și o înmulțire: elementul (i, k) al factorului este v_k înmulțit cu noul v_i. Dacă el se calculează din vechiul v_i, ca v_k v_i/√(1 + v_k²), și abia apoi se împarte v_i, sunt trei operații pe linie, iar în total aproximativ 3n²/2 flopi.',
        en: 'xᵀAx is a sum of two squares, and the first is 0 only for x = 0. The factor of A = LLᵀ is computed column by column, and after column k the remaining block is again of the form I + uvᵀ with u = v, with the vector divided by √(1 + v_k²). Step k therefore takes 2 flops and a square root for the diagonal entry, and for every row i below it one division, the new v_i, and one multiplication: entry (i, k) of the factor is v_k times the new v_i. If it is computed from the old v_i, as v_k v_i/√(1 + v_k²), and only then v_i is divided, there are three operations per row, and about 3n²/2 flops in total.',
      },
      numere: {
        'n² + n': (n) => suma(1, n, (k) => 2 + suma(k + 1, n, () => 2)),
        '3n²/2': (n) => suma(1, n, (k) => 2 + suma(k + 1, n, () => 3)),
        n: (n) => suma(1, n, () => 1),
        'n³/3': (n) => suma(1, n, (k) => 2 * (k - 1) + suma(k + 1, n, () => 2 * (k - 1) + 1)),
        '2': () => 1 + 1,
      },
      notiune: 'actualizare_rang1',
      sursa: [{ doc: 'slide', curs: 'III', titlu: 'Cholesky pentru matrici cu structura - II' }],
      proba: (A) => are('spd', A),
    },
    {
      ce: 'altul',
      titlu: { ro: 'Când este și triunghiulară', en: 'When it is also triangular' },
      daca: ['superior'],
      valori: triunghiulara,
      text: {
        ro: 'O matrice superior triunghiulară de forma I + uvᵀ are pe diagonală cel mult un element diferit de 1.',
        en: 'An upper triangular matrix of the form I + uvᵀ has at most one entry other than 1 on the diagonal.',
      },
      motiv: {
        ro: 'Dacă u = 0, matricea este I. Altfel, fie i cel mai mare indice pentru care u_i este nenul. Pe linia i, elementele u_i v_j cu j < i sunt sub diagonală, deci sunt 0, adică v_j = 0 pentru j < i. Un element diagonal este 1 + u_k v_k, iar u_k este 0 pentru k > i și v_k este 0 pentru k < i: doar cel cu k = i poate fi diferit de 1. La una inferior triunghiulară se ia transpusa. De aceea factorul U din A = LU, factorul R din A = QR și factorul Cholesky nu au, de regulă, aceeași formă.',
        en: 'If u = 0, the matrix is I. Otherwise, let i be the largest index for which u_i is nonzero. In row i, the entries u_i v_j with j < i are below the diagonal, so they are 0, that is v_j = 0 for j < i. A diagonal entry is 1 + u_k v_k, and u_k is 0 for k > i and v_k is 0 for k < i: only the one with k = i can be other than 1. For a lower triangular one the transpose is taken. This is why the factor U of A = LU, the factor R of A = QR and the Cholesky factor usually do not have the same form.',
      },
      proba: (A) => A.filter((l, i) => l[i] !== 1).length <= 1,
    },
    {
      ce: 'altul',
      titlu: { ro: 'Când este și ortogonală', en: 'When it is also orthogonal' },
      daca: ['ortogonala'],
      valori: reflector,
      text: {
        ro: 'O matrice ortogonală de forma I + uvᵀ, alta decât I, este un reflector, deci este simetrică și are determinantul −1.',
        en: 'An orthogonal matrix of the form I + uvᵀ, other than I, is a reflector, so it is symmetric and has the determinant −1.',
      },
      motiv: {
        ro: 'AᵀA = I cere uvᵀ + vuᵀ + ‖u‖²vvᵀ = 0. Aplicată unui vector x perpendicular pe v, egalitatea dă (uᵀx)v = 0, deci x este perpendicular și pe u. Așadar u = cv, cu c un număr nenul. Înlocuit, rămâne (2c + c²‖v‖²)vvᵀ = 0, deci c = −2/‖v‖², iar A = I − vvᵀ/β, cu β = ‖v‖²/2: chiar forma unui reflector. Determinantul este 1 + vᵀu = 1 + c‖v‖² = −1. Și matricele de permutare sunt ortogonale, pentru că au coloanele lui I, așezate într-o ordine oarecare. Dintre ele, în afară de I, au deci forma aceasta doar cele care interschimbă două linii: suma elementelor diagonale este n + vᵀu = n − 2, deci n − 2 linii rămân pe loc.',
        en: 'AᵀA = I asks for uvᵀ + vuᵀ + ‖u‖²vvᵀ = 0. Applied to a vector x perpendicular to v, the equality gives (uᵀx)v = 0, so x is perpendicular to u too. Hence u = cv, with c a nonzero number. Substituted, (2c + c²‖v‖²)vvᵀ = 0 remains, so c = −2/‖v‖², and A = I − vvᵀ/β, with β = ‖v‖²/2: exactly the form of a reflector. The determinant is 1 + vᵀu = 1 + c‖v‖² = −1. Permutation matrices are orthogonal too, because they have the columns of I, placed in any order. So, among them, only those that swap two rows have this form, apart from I: the sum of the diagonal entries is n + vᵀu = n − 2, so n − 2 rows stay in place.',
      },
      notiune: 'reflector',
      proba: (A) => minusI(A).flat().every((x) => x === 0) || (are('simetrica', A) && aproape(determinant(A), -1)),
    },
  ],
}

export default tip

// Propoziții despre toate tipurile de matrice, scrise cum le-ar scrie autorul unei pagini. Cele adevărate trec de
// verificările unui text și de încercare; aceleași, schimbate într-un cuvânt ca să fie false, sunt refuzate. O propoziție
// adevărată pe care verificările o refuză se adaugă aici, apoi se îndreaptă tests/nume-naturi.ts sau pagina-tip.ts.
import { describe, expect, it } from 'vitest'
import { are, genereaza } from '../src/natura'
import type { Rnd } from '../src/naturi/_comun'
import type { Afirmatie, Fapt, Matrice, TipMatrice } from '../src/tipuri/_forma'
import { areRezultatul, calculeaza, inOrdine, incearca } from '../src/tipuri/_operatii'
import { greseliLitereFactori, greseliNotatie, greseliTextului } from './pagina-tip'
import { greseliText } from './tipare'

const pag = (A: string, B: string, ...naturi: string[]): TipMatrice => ({
  id: naturi[0], ordine: 0, titlu: { ro: '', en: '' }, definitie: { ro: '', en: '' }, naturi, confirmare: {}, litere: { A, B },
  notatie: { ro: `${A} și ${B} sunt matrice de ordin n.`, en: `${A} and ${B} are matrices of order n.` },
  rost: { ro: '', en: '' }, notiuni: [], afirmatii: [], faraAfirmatie: {}, fapte: [],
})
const DIAGONALA = pag('D', 'E', 'diagonala')
const TRIUNGHIULARA = pag('T', 'S', 'inferior', 'superior', 'triunghiularaUnitate')
const BIDIAGONALA = pag('B', 'C', 'bidiagonalaInf', 'bidiagonalaSup')
const BANDA = pag('A', 'B', 'banda')
const HESSENBERG = pag('H', 'K', 'hessenberg', 'hessenbergInf')
const SIMETRICA = pag('S', 'T', 'simetrica')
const SPD = pag('A', 'B', 'spd', 'semidefinita')
const ORTOGONALA = pag('V', 'W', 'ortogonala')
const DOMINANTA = pag('A', 'B', 'dominanta')
const NESINGULARA = pag('A', 'B', 'nesingulara', 'singulara')
const LIDER = pag('A', 'B', 'lider')
const PERMUTARE = pag('A', 'B', 'permutare')
const CU_DOMINANTA = pag('A', 'B', 'cuValoareDominanta')
const PLUS_RANG1 = pag('A', 'B', 'unitatePlusRang1')

const ori = (A: Matrice, B: Matrice) => calculeaza('produs', A, B)!.X!
const comuta = { spus: { ro: 'ST = TS', en: 'ST = TS' }, tine: (A: Matrice, B?: Matrice) => ori(A, B!).flat().every((x, k) => Math.abs(x - ori(B!, A).flat()[k]) < 1e-9) }
const nenula = (ro: string, en: string) => ({ spus: { ro, en }, tine: (_: Matrice, M?: Matrice) => are('diagonalaNenula', M!) })
const minusI = (A: Matrice) => A.map((l, i) => l.map((x, j) => x - (i === j ? 1 : 0)))
const acelasiV = { spus: { ro: 'cu același v', en: 'with the same v' }, tine: (A: Matrice, B?: Matrice) => minusI(A).every((l) => minusI(B!).every((m) => l.every((_, j) => m.every((_, k) => l[j] * m[k] === l[k] * m[j])))) }
const cuV = (n: number, rnd: Rnd): [Matrice, Matrice] => {
  const vector = () => Array.from({ length: n }, () => Math.floor(rnd() * 7) - 3)
  const [v, u, w] = [vector(), vector(), vector()]
  return [u, w].map((a) => a.map((x, i) => v.map((y, j) => (i === j ? 1 : 0) + x * y))) as [Matrice, Matrice]
}
const PLIN = [[2, -1, 0], [-1, 2, -1], [0, -1, 2]]

type Rand = [ce: string, pagina: TipMatrice, operatie: Afirmatie['operatie'] | null, ro: string, en: string, rest: object]
const ADEVARATE: Rand[] = [
  ['diagonala, transpusa', DIAGONALA, 'transpusa', 'Transpusa unei matrice diagonale este chiar matricea.', 'The transpose of a diagonal matrix is the matrix itself.', { are: [{ natura: 'diagonala' }], formula: 'D^T = D' }],
  ['diagonala, produs', DIAGONALA, 'produs', 'Produsul a două matrice diagonale este diagonal, iar ordinea nu contează: DE = ED.', 'The product of two diagonal matrices is diagonal, and the order does not matter: DE = ED.', { are: [{ natura: 'diagonala' }], formula: 'DE = ED' }],
  ['diagonala, DM', DIAGONALA, 'produs', 'Produsul DM dintre o matrice diagonală D și o matrice pătrată M înmulțește linia i a lui M cu d_i.', 'The product DM of a diagonal matrix D and a square matrix M multiplies row i of M by d_i.', { cu: { natura: 'patrata', litera: 'M', doar: 'AB' }, seFace: true, formula: '(DM)_{ij} = d_i\\, m_{ij}' }],
  ['diagonala, G', DIAGONALA, 'G', 'Dacă D este diagonală, cu submatricele lider principale nesingulare, eliminarea fără pivotare nu are ce anula: L este matricea unitate, iar U este chiar D.', 'If D is diagonal, with nonsingular leading principal submatrices, elimination without pivoting has nothing to annihilate: L is the identity matrix, and U is D itself.', { daca: ['lider'], seFace: true, formula: 'L = I, \\quad U = D' }],
  ['diagonala, QR', DIAGONALA, 'qr', 'Dacă D este diagonală și nesingulară, în D = QR factorii Q și R sunt diagonali.', 'If D is diagonal and nonsingular, in D = QR the factors Q and R are diagonal.', { daca: ['nesingulara'], are: [{ factor: 'Q', natura: 'diagonala' }, { factor: 'R', natura: 'diagonala' }] }],
  ['diagonala, determinantul', DIAGONALA, null, 'Determinantul unei matrice diagonale este produsul elementelor de pe diagonală.', 'The determinant of a diagonal matrix is the product of the entries on the diagonal.', { ce: 'determinant', formula: '\\det D = \\prod_{i=1}^{n} d_{ii}' }],
  ['triunghiulara, transpusa', TRIUNGHIULARA, 'transpusa', 'Transpusa unei matrice inferior triunghiulare este superior triunghiulară, iar transpusa uneia superior triunghiulare este inferior triunghiulară.', 'The transpose of a lower triangular matrix is upper triangular, and the transpose of an upper triangular one is lower triangular.', { are: [{ din: 'inferior', natura: 'superior' }, { din: 'superior', natura: 'inferior' }] }],
  ['triunghiulara, produs', TRIUNGHIULARA, 'produs', 'Produsul a două matrice inferior triunghiulare este inferior triunghiular, iar al două superior triunghiulare este superior triunghiular.', 'The product of two lower triangular matrices is lower triangular, and that of two upper triangular ones is upper triangular.', { are: [{ din: 'inferior', natura: 'inferior' }, { din: 'superior', natura: 'superior' }] }],
  ['triunghiulara unitate, produs', TRIUNGHIULARA, 'produs', 'Produsul a două matrice inferior triunghiulare unitate este inferior triunghiular unitate.', 'The product of two unit lower triangular matrices is unit lower triangular.', { daca: ['triunghiularaUnitate'], are: [{ din: 'inferior', natura: 'inferior' }, { din: 'inferior', natura: 'triunghiularaUnitate' }] }],
  ['triunghiulara, inversa', TRIUNGHIULARA, 'inversa', 'Inversa unei matrice inferior triunghiulare nesingulare este inferior triunghiulară, iar a uneia superior triunghiulare nesingulare este superior triunghiulară.', 'The inverse of a nonsingular lower triangular matrix is lower triangular, and that of a nonsingular upper triangular one is upper triangular.', { daca: ['nesingulara'], are: [{ din: 'inferior', natura: 'inferior' }, { din: 'superior', natura: 'superior' }] }],
  ['triunghiulara, G', TRIUNGHIULARA, 'G', 'Pe o matrice superior triunghiulară cu submatricele lider principale nesingulare, eliminarea fără pivotare nu are nimic de făcut: L este matricea unitate, iar U este chiar T.', 'On an upper triangular matrix with nonsingular leading principal submatrices, elimination without pivoting has nothing to do: L is the identity matrix, and U is T itself.', { daca: ['lider'], din: 'superior', seFace: true, formula: 'L = I, \\quad U = T' }],
  ['triunghiulara, inferior cu superior', TRIUNGHIULARA, 'produs', 'Produsul TW dintre o matrice inferior triunghiulară T și una superior triunghiulară W nu este, în general, inferior triunghiular.', 'The product TW of a lower triangular matrix T and an upper triangular one W is not, in general, lower triangular.', { din: 'inferior', cu: { natura: 'superior', litera: 'W', doar: 'AB' }, nuAre: { natura: 'inferior' }, exemplu: { A: [[1, 0], [1, 1]], B: [[1, 1], [0, 1]], rezultat: {} } }],
  ['triunghiulara, nesingulara', TRIUNGHIULARA, null, 'O matrice superior triunghiulară cu diagonala nenulă este nesingulară.', 'An upper triangular matrix with a nonzero diagonal is nonsingular.', { ce: 'altul', din: 'superior', daca: ['diagonalaNenula'], proba: (A: Matrice) => are('nesingulara', A) }],
  ['bidiagonala, superior cu inferior', BIDIAGONALA, 'produs', 'Produsul dintre o matrice superior bidiagonală și una inferior bidiagonală, în oricare ordine, este tridiagonal.', 'The product of an upper bidiagonal matrix and a lower bidiagonal one, in either order, is tridiagonal.', { cu: { natura: 'bidiagonalaInf', litera: 'K' }, are: [{ din: 'bidiagonalaSup', natura: 'tridiagonala' }] }],
  ['bidiagonala, QR', BIDIAGONALA, 'qr', 'Dacă B este nesingulară, în B = QR factorii țin de felul ei: la una inferior bidiagonală Q este superior Hessenberg, iar R superior bidiagonală; la una superior bidiagonală Q este diagonală, iar R tot superior bidiagonală.', 'If B is nonsingular, in B = QR the factors depend on its kind: for a lower bidiagonal one Q is upper Hessenberg and R upper bidiagonal; for an upper bidiagonal one Q is diagonal and R upper bidiagonal too.', { daca: ['nesingulara'], are: [{ din: 'bidiagonalaInf', factor: 'Q', natura: 'hessenberg' }, { din: 'bidiagonalaInf', factor: 'R', natura: 'bidiagonalaSup' }, { din: 'bidiagonalaSup', factor: 'Q', natura: 'diagonala' }, { din: 'bidiagonalaSup', factor: 'R', natura: 'bidiagonalaSup' }] }],
  ['banda, GPP', BANDA, 'GPP', 'Dacă A este o matrice bandă nesingulară de lățimi r și q, cu pivotare parțială factorul U din PA = LU are cel mult q + r diagonale nenule deasupra celei principale, cele mai apropiate de ea.', 'If A is a nonsingular banded matrix with widths r and q, with partial pivoting the factor U of PA = LU has at most q + r nonzero diagonals above the main one, the nearest to it.', { daca: ['nesingulara'], are: [{ factor: 'U', natura: 'banda', latimi: ([r, q]: number[]) => [0, q + r] }] }],
  ['banda, inversa', BANDA, 'inversa', 'Inversa unei matrice bandă nesingulare nu este, în general, o matrice bandă.', 'The inverse of a nonsingular banded matrix is not, in general, a banded matrix.', { daca: ['nesingulara'], nuAre: { natura: 'banda' }, exemplu: { A: PLIN, rezultat: {} } }],
  ['hessenberg, transpusa', HESSENBERG, 'transpusa', 'Transpusa unei matrice superior Hessenberg este inferior Hessenberg, iar transpusa uneia inferior Hessenberg este superior Hessenberg.', 'The transpose of an upper Hessenberg matrix is lower Hessenberg, and the transpose of a lower Hessenberg one is upper Hessenberg.', { are: [{ din: 'hessenberg', natura: 'hessenbergInf' }, { din: 'hessenbergInf', natura: 'hessenberg' }] }],
  ['hessenberg, cu una triunghiulara', HESSENBERG, 'produs', 'Produsul dintre o matrice superior Hessenberg și una superior triunghiulară, în oricare ordine, este superior Hessenberg.', 'The product of an upper Hessenberg matrix and an upper triangular one, in either order, is upper Hessenberg.', { cu: { natura: 'superior', litera: 'U' }, are: [{ din: 'hessenberg', natura: 'hessenberg' }] }],
  ['hessenberg, produs', HESSENBERG, 'produs', 'Produsul a două matrice superior Hessenberg nu mai este, în general, superior Hessenberg: a doua subdiagonală se poate umple.', 'The product of two upper Hessenberg matrices is, in general, no longer upper Hessenberg: the second subdiagonal can fill in.', { din: 'hessenberg', nuAre: { natura: 'hessenberg' }, exemplu: { A: [[1, 1, 1], [1, 1, 1], [0, 1, 1]], B: [[1, 1, 1], [1, 1, 1], [0, 1, 1]], rezultat: {} } }],
  ['hessenberg, QR', HESSENBERG, 'qr', 'Dacă H este superior Hessenberg și nesingulară, factorul ortogonal Q din H = QR este și el superior Hessenberg.', 'If H is upper Hessenberg and nonsingular, the orthogonal factor Q of H = QR is upper Hessenberg too.', { din: 'hessenberg', daca: ['nesingulara'], are: [{ factor: 'Q', natura: 'ortogonala' }, { factor: 'Q', natura: 'hessenberg' }] }],
  ['hessenberg, Cholesky', HESSENBERG, 'cholesky', 'Factorul Cholesky L al unei matrice superior Hessenberg simetrice și pozitiv definite este inferior bidiagonal.', 'The Cholesky factor L of an upper Hessenberg matrix that is symmetric and positive definite is lower bidiagonal.', { din: 'hessenberg', daca: ['spd'], are: [{ factor: 'L', natura: 'bidiagonalaInf' }] }],
  ['hessenberg, simetrica', HESSENBERG, null, 'O matrice superior Hessenberg simetrică este tridiagonală.', 'A symmetric upper Hessenberg matrix is tridiagonal.', { ce: 'altul', din: 'hessenberg', daca: ['simetrica'], proba: (A: Matrice) => are('tridiagonala', A) }],
  ['simetrica, un pas QR', SIMETRICA, 'pasQR', 'Un pas QR păstrează simetria: dacă S este simetrică și nesingulară, RQ este simetrică.', 'A QR step keeps the symmetry: if S is symmetric and nonsingular, RQ is symmetric.', { daca: ['nesingulara'], are: [{ natura: 'simetrica' }] }],
  ['simetrica, comuta', SIMETRICA, 'produs', 'Dacă S și T sunt simetrice și ST = TS, produsul lor este simetric.', 'If S and T are symmetric and ST = TS, their product is symmetric.', { daca: [comuta], are: [{ natura: 'simetrica' }], valori: (n: number, rnd: Rnd) => ((A) => [A, calculeaza('suma', ori(A, A), A)!.X!])(genereaza({ tip: 'matrice', natura: 'simetrica', forma: [n, n] }, rnd) as Matrice) }],
  ['simetrica, transpusa', SIMETRICA, 'transpusa', 'Transpusa unei matrice simetrice este chiar ea; transpusă de două ori, orice matrice revine la ea însăși.', 'The transpose of a symmetric matrix is the matrix itself; transposed twice, every matrix comes back to itself.', { are: [{ natura: 'simetrica' }], formula: 'S^T = S' }],
  ['simetrica, G', SIMETRICA, 'G', 'Dacă S este simetrică și are submatricele lider principale nesingulare, factorul U din S = LU, fără pivotare, nu este, în general, simetric.', 'If S is symmetric and has nonsingular leading principal submatrices, the factor U of S = LU, without pivoting, is not symmetric in general.', { daca: ['lider'], nuAre: { factor: 'U', natura: 'simetrica' }, exemplu: { A: [[2, 1], [1, 2]], rezultat: {} } }],
  ['simetrica, LDL^T se opreste', SIMETRICA, 'ldlt', 'Factorizarea LDLᵀ nu există pentru orice matrice simetrică: eliminarea se poate opri la un pivot 0.', 'The LDLᵀ factorization does not exist for every symmetric matrix: elimination can stop at a pivot 0.', { nuMerge: true, exemplu: { A: [[0, 1], [1, 0]] } }],
  ['spd, suma', SPD, 'suma', 'Suma a două matrice simetrice și pozitiv definite este simetrică și pozitiv definită.', 'The sum of two symmetric positive definite matrices is symmetric positive definite.', { are: [{ din: 'spd', natura: 'spd' }] }],
  ['spd, semidefinita cu definita', SPD, 'suma', 'Suma dintre o matrice simetrică și pozitiv semidefinită și una simetrică și pozitiv definită este simetrică și pozitiv definită.', 'The sum of a symmetric positive semidefinite matrix and a symmetric positive definite one is symmetric and positive definite.', { cu: { natura: 'spd', litera: 'C' }, are: [{ din: 'semidefinita', natura: 'spd' }] }],
  ['spd, G', SPD, 'G', 'Pe o matrice simetrică și pozitiv definită, eliminarea fără pivotare merge până la capăt, iar toți pivoții sunt pozitivi.', 'On a symmetric positive definite matrix, elimination without pivoting runs to the end, and all the pivots are positive.', { din: 'spd', seFace: true, proba: ({ da: { U } }: { da: { U: Matrice } }) => U.every((l, i) => l[i] > 0) }],
  ['spd, Cholesky se opreste', SPD, 'cholesky', 'Factorizarea Cholesky se oprește pe orice matrice simetrică și pozitiv semidefinită care este singulară.', 'The Cholesky factorization stops on every symmetric and positive semidefinite matrix that is singular.', { din: 'semidefinita', daca: ['singulara'], nuMerge: true, exemplu: { A: [[1, 1], [1, 1]] } }],
  ['ortogonala, QR', ORTOGONALA, 'qr', 'Dacă V este ortogonală, în V = QR factorul R este diagonal și ortogonal.', 'If V is orthogonal, in V = QR the factor R is diagonal and orthogonal.', { are: [{ factor: 'R', natura: 'diagonala' }, { factor: 'R', natura: 'ortogonala' }] }],
  ['ortogonala, coloanele', ORTOGONALA, null, 'Coloanele unei matrice ortogonale au norma 1 și sunt perpendiculare două câte două.', 'The columns of an orthogonal matrix have norm 1 and are perpendicular in pairs.', { ce: 'altul', formula: 'V^T V = I' }],
  ['ortogonala, transpusa', ORTOGONALA, 'transpusa', 'Transpusa unei matrice ortogonale este ortogonală: este chiar inversa ei.', 'The transpose of an orthogonal matrix is orthogonal: it is its inverse.', { are: [{ natura: 'ortogonala' }], formula: 'V^T = V^{-1}' }],
  ['dominanta, transpusa', DOMINANTA, 'transpusa', 'Transpusa unei matrice strict diagonal dominante pe linii nu este, în general, strict diagonal dominantă pe linii.', 'The transpose of a strictly row diagonally dominant matrix is not, in general, strictly row diagonally dominant.', { nuAre: { natura: 'dominanta' }, exemplu: { A: [[2, 1], [3, 4]], rezultat: {} } }],
  ['dominanta, suma', DOMINANTA, 'suma', 'Suma a două matrice strict diagonal dominante pe linii nu este, în general, strict diagonal dominantă pe linii.', 'The sum of two strictly row diagonally dominant matrices is not, in general, strictly row diagonally dominant.', { nuAre: { natura: 'dominanta' }, exemplu: { A: [[2, 1], [1, 2]], B: [[-2, 0], [0, -2]], rezultat: {} } }],
  ['dominanta, DA', DOMINANTA, 'produs', 'Dacă A este strict diagonal dominantă pe linii, iar D este diagonală și are diagonala nenulă, produsul DA este strict diagonal dominant pe linii.', 'If A is strictly row diagonally dominant and D is diagonal and has a nonzero diagonal, the product DA is strictly row diagonally dominant.', { cu: { natura: 'diagonala', litera: 'D', doar: 'BA' }, daca: [nenula('are diagonala nenulă', 'has a nonzero diagonal')], are: [{ natura: 'dominanta' }] }],
  ['dominanta, G', DOMINANTA, 'G', 'Pe o matrice strict diagonal dominantă pe linii, eliminarea fără pivotare merge până la capăt, iar factorul U este tot strict diagonal dominant pe linii.', 'On a strictly row diagonally dominant matrix, elimination without pivoting runs to the end, and the factor U is again strictly row diagonally dominant.', { are: [{ factor: 'U', natura: 'dominanta' }] }],
  ['nesingulara, suma', NESINGULARA, 'suma', 'Suma a două matrice nesingulare nu este, în general, nesingulară.', 'The sum of two nonsingular matrices is not, in general, nonsingular.', { din: 'nesingulara', nuAre: { natura: 'nesingulara' }, exemplu: { A: [[1]], B: [[-1]], rezultat: {} } }],
  ['nesingulara, singulara cu orice', NESINGULARA, 'produs', 'Produsul dintre o matrice singulară și o matrice pătrată oarecare, în oricare ordine, este singular.', 'The product of a singular matrix and any square matrix, in either order, is singular.', { cu: { natura: 'patrata', litera: 'M' }, are: [{ din: 'singulara', natura: 'singulara' }] }],
  ['nesingulara, GPP', NESINGULARA, 'GPP', 'Eliminarea cu pivotare parțială merge până la capăt pe orice matrice nesingulară, iar U este nesingulară.', 'Elimination with partial pivoting runs to the end on every nonsingular matrix, and U is nonsingular.', { are: [{ din: 'nesingulara', factor: 'U', natura: 'nesingulara' }] }],
  ['lider, AU', LIDER, 'produs', 'Dacă A are submatricele lider principale nesingulare, iar U este superior triunghiulară cu diagonala nenulă, produsul AU are submatricele lider principale nesingulare.', 'If A has nonsingular leading principal submatrices and U is upper triangular with a nonzero diagonal, the product AU has nonsingular leading principal submatrices.', { cu: { natura: 'superior', litera: 'U', doar: 'AB' }, daca: [nenula('cu diagonala nenulă', 'with a nonzero diagonal')], are: [{ natura: 'lider' }] }],
  ['lider, inversa', LIDER, 'inversa', 'Dacă A este nesingulară și are submatricele lider principale nesingulare, inversa ei nu are, în general, submatricele lider principale nesingulare.', 'If A is nonsingular and has nonsingular leading principal submatrices, its inverse does not have, in general, nonsingular leading principal submatrices.', { daca: ['nesingulara'], nuAre: { natura: 'lider' }, exemplu: { A: [[1, 1], [1, 0]], rezultat: {} } }],
  ['permutare, GPP', PERMUTARE, 'GPP', 'Pe o matrice de permutare, eliminarea cu pivotare parțială doar interschimbă linii: P este transpusa ei, iar L și U sunt matricea unitate.', 'On a permutation matrix, elimination with partial pivoting only swaps rows: P is its transpose, and L and U are the identity matrix.', { seFace: true, formula: 'P = A^T, \\quad L = I, \\quad U = I' }],
  ['permutare, produs', PERMUTARE, 'produs', 'Produsul a două matrice de permutare este o permutare.', 'The product of two permutation matrices is a permutation.', { are: [{ natura: 'permutare' }] }],
  ['cu valoare dominanta, transpusa', CU_DOMINANTA, 'transpusa', 'Transpusa unei matrice cu o valoare proprie dominantă are aceeași valoare proprie dominantă.', 'The transpose of a matrix with a dominant eigenvalue has the same dominant eigenvalue.', { are: [{ natura: 'cuValoareDominanta' }] }],
  ['cu valoare dominanta, suma', CU_DOMINANTA, 'suma', 'Suma a două matrice cu o valoare proprie dominantă nu are, în general, o valoare proprie dominantă.', 'The sum of two matrices with a dominant eigenvalue does not have, in general, a dominant eigenvalue.', { nuAre: { natura: 'cuValoareDominanta' }, exemplu: { A: [[2, 0], [0, 1]], B: [[1, 0], [0, -4]], rezultat: {} } }],
  ['I + uv^T, produs', PLUS_RANG1, 'produs', 'Produsul matricelor I + uvᵀ și I + wvᵀ, cu același v, are tot forma I + uvᵀ, cu alt u.', 'The product of the matrices I + uvᵀ and I + wvᵀ, with the same v, has the form I + uvᵀ too, with another u.', { daca: [acelasiV], valori: cuV, are: [{ natura: 'unitatePlusRang1' }] }],
  ['I + uv^T, suma', PLUS_RANG1, 'suma', 'Suma a două matrice de forma I + uvᵀ nu are, în general, aceeași formă.', 'The sum of two matrices of the form I + uvᵀ does not have, in general, the same form.', { nuAre: { natura: 'unitatePlusRang1' }, exemplu: { A: [[1, 0], [0, 1]], B: [[1, 0], [0, 1]], rezultat: {} } }],
  ['I + uv^T, inversa', PLUS_RANG1, 'inversa', 'Dacă I + uvᵀ este nesingulară, inversa ei are tot forma I + uvᵀ, cu alt u.', 'If I + uvᵀ is nonsingular, its inverse has the form I + uvᵀ too, with another u.', { daca: ['nesingulara'], are: [{ natura: 'unitatePlusRang1' }] }],
]

const propozitia = ([, , operatie, ro, en, rest]: Rand): Afirmatie | Fapt => ({ ...(operatie && { operatie }), text: { ro, en }, motiv: { ro: 'Motiv.', en: 'Reason.' }, ...rest }) as Afirmatie | Fapt
const greseli = (r: Rand): string[] => {
  const s = propozitia(r)
  // litera celei de-a doua matrice este cunoscută din afirmațiile paginii
  return [...greseliTextului({ ...r[1], afirmatii: 'operatie' in s ? [s] : [] }, s), ...greseliText(s.text.ro, 'ro'), ...greseliText(s.text.en, 'en')]
}

describe('propozițiile adevărate trec', () => {
  it.each(ADEVARATE)('%s', (...r) => {
    const s = propozitia(r)
    expect(greseli(r)).toEqual([])
    // și sunt adevărate: încercarea nu le infirmă, iar exemplul arată ce spune `nuAre`
    for (const n of [3, 4]) expect(incearca(r[1], s, { n, cate: 40, samanta: 30 + n })).toBeNull()
    if (!('operatie' in s) || !s.exemplu) return
    const [[A, B]] = inOrdine(s.cu, s.exemplu.A, s.nuMerge ? undefined : s.exemplu.B)
    const da = calculeaza(s.operatie, A, B)
    if (s.nuMerge) expect(da).toBeNull()
    else if (s.nuAre) expect(areRezultatul(s.nuAre, da!, s.exemplu.A, s.exemplu.B)).toBe(false)
  })
  it('sunt despre toate cele 14 pagini de scris', () => expect(new Set(ADEVARATE.map((r) => r[1])).size).toBe(14))
})

describe('aceleași, făcute false, sunt refuzate', () => {
  const schimba = (ce: string, ro: [string, string][], en: [string, string][], rest: object = {}): Rand => {
    const r = ADEVARATE.find((x) => x[0] === ce)!
    const pune = (t: string, p: [string, string][]) => p.reduce((x, [a, b]) => (expect(x, ce).toContain(a), x.replace(a, b)), t)
    return [r[0], r[1], r[2], pune(r[3], ro), pune(r[4], en), { ...r[5], ...rest }]
  }
  it.each<[string, () => Rand, string]>([
    ['fiecare fel se transpune în el însuși', () => schimba('hessenberg, transpusa', [['este inferior Hessenberg, iar transpusa uneia inferior Hessenberg este superior', 'este superior Hessenberg, iar transpusa uneia inferior Hessenberg este inferior']], [['is lower Hessenberg, and the transpose of a lower Hessenberg one is upper', 'is upper Hessenberg, and the transpose of a lower Hessenberg one is lower']]), 'nu ia pe rând'],
    ['produsul schimbă felul', () => schimba('triunghiulara, produs', [['este inferior triunghiular,', 'este superior triunghiular,'], ['superior triunghiulare este superior', 'superior triunghiulare este inferior']], [['is lower triangular,', 'is upper triangular,'], ['ones is upper', 'ones is lower']]), 'nu ia pe rând'],
    ['factorii Q și R schimbați între ei', () => schimba('bidiagonala, QR', [['bidiagonală Q este superior Hessenberg, iar R superior bidiagonală;', 'bidiagonală R este superior Hessenberg, iar Q superior bidiagonală;'], ['bidiagonală Q este diagonală, iar R tot', 'bidiagonală R este diagonală, iar Q tot']], [['one Q is upper Hessenberg and R upper', 'one R is upper Hessenberg and Q upper'], ['one Q is diagonal and R upper', 'one R is diagonal and Q upper']]), 'nu este spus despre factorul'],
    ['oricare ordine, când ține una', () => schimba('hessenberg, cu una triunghiulara', [], [], { cu: { natura: 'superior', litera: 'U', doar: 'AB' } }), 'doar HU'],
    ['cealaltă ordine', () => schimba('dominanta, DA', [['produsul DA', 'produsul AD']], [['the product DA', 'the product AD']]), 'doar DA'],
    ['rezultatul negat', () => schimba('spd, suma', [['definite este', 'definite nu este']], [['matrices is', 'matrices is not']]), 'textul neagă "spd"'],
    ['rezultatul afirmat la `nuAre`', () => schimba('cu valoare dominanta, suma', [['nu are', 'are']], [['does not have', 'has']]), 'nu spune că rezultatul nu este'],
    ['aceeași formă, afirmată la `nuAre`', () => schimba('I + uv^T, suma', [['nu are', 'are']], [['does not have', 'has']]), 'nu spune că rezultatul nu este'],
    ['ipoteza negată', () => schimba('banda, GPP', [['este o matrice bandă nesingulară', 'este o matrice bandă și nu este nesingulară,']], [['is a nonsingular banded matrix', 'is a banded matrix that is not nonsingular,']]), 'textul neagă "nesingulara"'],
    ['ipoteza celeilalte matrice, nespusă', () => schimba('lider, AU', [[' cu diagonala nenulă', '']], [[' with a nonzero diagonal', '']]), 'la literă'],
    ['margine spusă ca număr exact', () => schimba('banda, GPP', [['cel mult ', '']], [['at most ', '']]), '"cel mult"'],
    ['matricea unitate, încercată doar ca diagonală', () => schimba('triunghiulara, G', [], [], { seFace: undefined, formula: undefined, are: [{ factor: 'L', natura: 'diagonala' }, { factor: 'U', natura: 'superior' }] }), 'L = I'],
    ['se oprește, după un singur exemplu', () => schimba('simetrica, LDL^T se opreste', [['nu există pentru orice matrice simetrică: eliminarea se poate opri', 'a unei matrice simetrice se oprește']], [['does not exist for every symmetric matrix: elimination can stop', 'of a symmetric matrix stops']]), 'se poate opri'],
    ['ipoteza unui fapt, doar în text', () => schimba('hessenberg, simetrica', [], [], { daca: [] }), 'prima propoziție numește "simetrica"'],
    ['formula altui lucru', () => schimba('diagonala, transpusa', [], [], { formula: 'd_{ij} = 0 \\quad (i \\ne j)' }), 'formula nu numește rezultatul'],
    ['o probă care nu poate cădea', () => schimba('spd, G', [], [], { proba: () => true }), 'nu cade nici când'],
    ['spus despre toate, încercat pe câteva', () => schimba('I + uv^T, produs', [[', cu același v,', '']], [[', with the same v,', '']], { daca: [] }), 'nu sunt în `valori`'],
    ['un motiv care spune ceva fals despre un factor', () => schimba('hessenberg, QR', [], [], { motiv: { ro: 'R este diagonală, deci Q = HR⁻¹ are zerourile lui H.', en: 'R is diagonal, so Q = HR⁻¹ has the zeros of H.' } }), 'motivul spune că R este "diagonala"'],
    ['invers în engleză', () => schimba('diagonala, DM', [], [['multiplies row i', 'multiplies column i']]), 'spun invers'],
  ])('%s', (_, r, mesaj) => expect(greseli(r()).join('\n')).toContain(mesaj))

  it('litera paginii care este și a unui factor, și o definiție cu alte zerouri', () => {
    const qr = propozitia(ADEVARATE.find((r) => r[0] === 'ortogonala, QR')!) as Afirmatie
    expect(greseliLitereFactori({ ...ORTOGONALA, afirmatii: [qr] })).toEqual([])
    expect(greseliLitereFactori({ ...ORTOGONALA, litere: { A: 'Q', B: 'V' }, afirmatii: [qr] }).join()).toContain('litera Q')
    const cu = (t: TipMatrice, ro: string, en: string) => greseliNotatie({ ...t, notatie: { ro, en } }).length
    expect(cu(HESSENBERG, 'H este superior Hessenberg, h_ij = 0 pentru i > j + 1, iar K inferior Hessenberg, k_ij = 0 pentru j > i + 1.', 'H is upper Hessenberg, h_ij = 0 for i > j + 1, and K lower Hessenberg, k_ij = 0 for j > i + 1.')).toBe(0)
    expect(cu(HESSENBERG, 'H are h_ij = 0 pentru i > j + 2, iar K are k_ij = 0 pentru j > i + 1.', 'H has h_ij = 0 for i > j + 2, and K has k_ij = 0 for j > i + 1.')).toBeGreaterThan(0)
    // a doua natură a paginii, nespusă
    expect(cu(HESSENBERG, 'H are h_ij = 0 pentru i > j + 1.', 'H has h_ij = 0 for i > j + 1.')).toBeGreaterThan(0)
    expect(cu(BANDA, 'a_ij = 0 pentru i − j > r sau j − i > q.', 'a_ij = 0 for i − j > r or j − i > q.')).toBe(0)
    expect(cu(BANDA, 'a_ij = 0 pentru i − j > q sau j − i > r.', 'a_ij = 0 for i − j > q or j − i > r.')).toBeGreaterThan(0)
    expect(cu(TRIUNGHIULARA, 'Una inferior triunghiulară are t_ij = 0 pentru i < j, una superior triunghiulară are t_ij = 0 pentru i > j.', 'A lower triangular one has t_ij = 0 for i < j, an upper triangular one has t_ij = 0 for i > j.')).toBe(0)
    // fără un tipar de zerouri nu este nimic de comparat
    expect(cu(NESINGULARA, 'A și B au ordinul n.', 'A and B have order n.')).toBe(0)
  })
})

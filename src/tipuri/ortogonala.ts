import { ori, transpusa, unitate } from '../biblioteca/generatoare'
import { alege, intre, nenul, semn, type Rnd } from '../naturi/_comun'
import { are, oricare } from '../natura'
import type { Conditie, Matrice, TipMatrice } from './_forma'
import { determinant, nuAre, valoriProprii } from './_operatii'

const suma = (deLa: number, panaLa: number, f: (k: number) => number): number => {
  let s = 0
  for (let k = deLa; k <= panaLa; k++) s += f(k)
  return s
}
const aproape = (x: number, y: number): boolean => Math.abs(x - y) <= 1e-6 * Math.max(1, Math.abs(y))
const esteUnitate = (A: Matrice): boolean => A.every((l, i) => l.every((x, j) => aproape(x, i === j ? 1 : 0)))
// I − 2uuᵀ/(uᵀu)
const reflector = (u: number[]): Matrice => u.map((x, i) => u.map((y, j) => (i === j ? 1 : 0) - (2 * x * y) / u.reduce((s, z) => s + z * z, 0)))
// O matrice ortogonală cu elemente care se scriu exact: liniile lui I, amestecate și cu semne, uneori și cu un reflector de
// elemente 0, 1/2 și −1/2 în afara diagonalei. Colțurile ei sunt des singulare.
function exacta(n: number, rnd: Rnd): Matrice {
  const A = (oricare('permutare', [n, n], rnd) as Matrice).map((l) => l.map((x) => x * semn(rnd) + 0))
  if (n < 4 || rnd() < 0.5) return A
  const k = intre(rnd, 0, n - 4)
  return ori(reflector(A.map((_, i) => (i >= k && i < k + 4 ? alege(rnd, [-1, 1]) : 0))), A)
}
const coloana = (n: number, f: (i: number) => number): Matrice => Array.from({ length: n }, (_, i) => [f(i)])
const unVector = (n: number): Matrice => coloana(n, (i) => ((i * 3) % 7) - 2)
// o matrice cu mai puține coloane decât linii, cu elemente întregi
const oMatrice = (n: number): Matrice => Array.from({ length: n }, (_, i) => Array.from({ length: Math.max(1, n - 1) }, (_, j) => ((i * 5 + j * 3) % 8) - 3))

const LIDER_SINGULAR: Conditie = { spus: { ro: 'V[k], cu k < n, este singulară', en: 'V[k], with k < n, is singular' }, tine: (A) => nuAre('lider', A) }
// rotația planului cu cosinusul 3/5 și sinusul 4/5
const ROTATIE = [[0.6, -0.8], [0.8, 0.6]]
const TRIUNGHIULARA = { ro: 'O matrice ortogonală triunghiulară este diagonală', en: 'A triangular orthogonal matrix is diagonal' }

const tip: TipMatrice = {
  id: 'ortogonala',
  ordine: 90,
  titlu: { ro: 'Matrice ortogonală', en: 'Orthogonal matrix' },
  definitie: {
    ro: 'Este pătrată, iar coloanele ei au norma 1 și sunt perpendiculare două câte două.',
    en: 'It is square, and its columns have norm 1 and are pairwise perpendicular.',
  },
  naturi: ['ortogonala'],
  litere: { A: 'V', B: 'W' },
  notatie: {
    ro: 'V și W sunt matrice ortogonale de ordin n: VᵀV = I și WᵀW = I, unde I este matricea unitate. Elementul (i, j) al lui VᵀV este produsul scalar al coloanelor i și j ale lui V, deci egalitatea VᵀV = I spune că fiecare coloană are norma 1, iar oricare două coloane diferite sunt perpendiculare. ‖x‖ este norma unui vector x: radicalul sumei pătratelor componentelor lui. V[k] este submatricea lider principală de ordin k, din primele k linii și k coloane ale lui V, iar M este o matrice oarecare.',
    en: 'V and W are orthogonal matrices of order n: VᵀV = I and WᵀW = I, where I is the identity matrix. Entry (i, j) of VᵀV is the dot product of columns i and j of V, so the equality VᵀV = I says that every column has norm 1 and that any two different columns are perpendicular. ‖x‖ is the norm of a vector x: the square root of the sum of the squares of its components. V[k] is the leading principal submatrix of order k, made of the first k rows and k columns of V, and M is an arbitrary matrix.',
  },
  rost: {
    ro: 'Înmulțirea cu o matrice ortogonală păstrează lungimile și unghiurile, deci schimbă forma unei probleme fără să schimbe mărimile din ea. Dacă un vector calculat are eroarea x, înmulțirea cu V o schimbă în Vx, de aceeași lungime. Eroarea pe care vectorul o avea deja nu crește deci, iar la ea se adaugă numai rotunjiri: ale numerelor care dau matricea V și ale înmulțirii. La un pas al eliminării, eroarea poate crește. De aceea zerourile dintr-o matrice se fac de multe ori cu două feluri simple de matrice ortogonale. Reflectorul, calculat de algoritmul RFG, anulează dintr-odată toate componentele unui vector, în afară de prima. Rotația, calculată de algoritmul ROTG, anulează una singură. Algoritmul QR înmulțește pe rând o matrice M cu reflectori, până când ea devine superior triunghiulară; produsul lor dă factorul ortogonal Q din M = QR. Pe această factorizare se sprijină algoritmul SQR, pentru cele mai mici pătrate. Tot cu reflectori și cu rotații se calculează valorile proprii, prin pași QR, și descompunerea valorilor singulare. Iar când o matrice ortogonală este chiar matricea unui sistem, nu este nimic de factorizat: inversa ei este transpusa.',
    en: 'Multiplying by an orthogonal matrix keeps lengths and angles, so it changes the form of a problem without changing the sizes in it. If a computed vector has the error x, the multiplication by V changes it into Vx, of the same length. So the error that the vector already had does not grow, and only rounding is added to it: that of the numbers that give the matrix V and that of the multiplication. At a step of the elimination, the error can grow. This is why the zeros of a matrix are often made with two simple kinds of orthogonal matrices. The reflector, computed by algorithm RFG, annihilates at once all the components of a vector except the first. The rotation, computed by algorithm ROTG, annihilates a single one. Algorithm QR multiplies a matrix M by reflectors, one after the other, until it becomes upper triangular; their product gives the orthogonal factor Q of M = QR. Algorithm SQR, for least squares, rests on this factorization. Reflectors and rotations are also used to compute the eigenvalues, through QR steps, and the singular value decomposition. And when an orthogonal matrix is itself the matrix of a system, there is nothing to factorize: its inverse is the transpose.',
  },
  sursa: [{ doc: 'slide', curs: 'IV', titlu: 'Triangularizare ortogonala' }],
  notiuni: ['reflector', 'rotatie', 'qr', 'factorizare_qr', 'ortonormali', 'proprii_ortogonala', 'normala', 'echivalenta_ortogonala', 'stabilitate_inversa', 'rezolvitori'],

  afirmatii: [
    {
      operatie: 'transpusa',
      text: {
        ro: 'Transpusa unei matrice ortogonale este ortogonală și este chiar inversa ei. Deci și liniile unei matrice ortogonale au norma 1 și sunt perpendiculare două câte două.',
        en: 'The transpose of an orthogonal matrix is orthogonal too, and it is the inverse of the given matrix. So the rows of an orthogonal matrix also have norm 1 and are pairwise perpendicular.',
      },
      formula: 'V^T = V^{-1}, \\qquad V V^T = I',
      motiv: {
        ro: 'Din VᵀV = I rezultă (det V)² = 1, deci V este nesingulară, iar înmulțirea la dreapta cu V⁻¹ dă Vᵀ = V⁻¹. Atunci VVᵀ = VV⁻¹ = I. Aceasta este condiția de ortogonalitate scrisă pentru Vᵀ: elementul (i, j) al lui VVᵀ este produsul scalar al liniilor i și j ale lui V.',
        en: 'From VᵀV = I it follows that (det V)² = 1, so V is nonsingular, and multiplying on the right by V⁻¹ gives Vᵀ = V⁻¹. Then VVᵀ = VV⁻¹ = I. This is the orthogonality condition written for Vᵀ: entry (i, j) of VVᵀ is the dot product of rows i and j of V.',
      },
      are: [{ natura: 'ortogonala' }],
      sursa: [{ doc: 'carte', loc: 'secțiunea 1.8' }],
    },
    {
      operatie: 'suma',
      text: {
        ro: 'Suma a două matrice ortogonale nu este, în general, ortogonală.',
        en: 'The sum of two orthogonal matrices is not, in general, orthogonal.',
      },
      formula: '(V + W)^T (V + W) = 2I + V^T W + W^T V',
      motiv: {
        ro: 'Elementul (j, j) din formulă este pătratul normei coloanei j a sumei: 2 plus de două ori produsul scalar al coloanelor j ale lui V și W. Este 1 numai dacă acest produs scalar este −1/2, adică dacă cele două coloane fac un unghi de 120 de grade, ceea ce ortogonalitatea nu cere. Se poate întâmpla totuși: I plus rotația planului cu 120 de grade este rotația cu 60 de grade.',
        en: 'Entry (j, j) in the formula is the square of the norm of column j of the sum: 2 plus twice the dot product of columns j of V and W. It is 1 only if this dot product is −1/2, that is if the two columns make an angle of 120 degrees, which orthogonality does not ask for. It can happen, though: I plus the rotation of the plane by 120 degrees is the rotation by 60 degrees.',
      },
      nuAre: { natura: 'ortogonala' },
      exemplu: {
        A: [[1, 0], [0, 1]],
        B: [[0, 1], [1, 0]],
        rezultat: { X: [[1, 1], [1, 1]] },
        text: { ro: 'Cele două coloane ale sumei sunt egale, deci suma nu are nici măcar inversă.', en: 'The two columns of the sum are equal, so the sum does not even have an inverse.' },
      },
      sursa: [{ doc: 'carte', loc: 'secțiunea 1.8' }],
    },
    {
      operatie: 'produs',
      text: {
        ro: 'Produsul a două matrice ortogonale este ortogonal.',
        en: 'The product of two orthogonal matrices is orthogonal.',
      },
      formula: '(VW)^T (VW) = I',
      motiv: {
        ro: '(VW)ᵀ(VW) = WᵀVᵀVW = WᵀW = I. La fel este la oricâți factori, deci un șir de reflectori și de rotații, oricât de lung, este tot o matrice ortogonală.',
        en: '(VW)ᵀ(VW) = WᵀVᵀVW = WᵀW = I. The same holds for any number of factors, so a sequence of reflectors and rotations, however long, is again an orthogonal matrix.',
      },
      are: [{ natura: 'ortogonala' }],
      sursa: [
        { doc: 'slide', curs: 'II', titlu: 'Matrice in R^(m×n)' },
        { doc: 'carte', loc: 'secțiunea 1.8' },
      ],
    },
    {
      operatie: 'produs',
      cu: { natura: 'patrata', litera: 'M' },
      text: {
        ro: 'Produsul dintre o matrice ortogonală V și o matrice pătrată M, în oricare ordine, păstrează suma pătratelor elementelor lui M, deci norma ‖M‖_F.',
        en: 'The product of an orthogonal matrix V and a square matrix M, in either order, keeps the sum of the squares of the entries of M, hence the norm ‖M‖_F.',
      },
      formula: '\\|VM\\|_F = \\|M\\|_F, \\qquad \\|MV\\|_F = \\|M\\|_F',
      motiv: {
        ro: '‖M‖_F este radicalul sumei pătratelor tuturor elementelor lui M. Coloana j a lui VM este V înmulțită cu coloana j a lui M, iar V nu schimbă norma niciunui vector, deci suma pătratelor rămâne aceeași pe fiecare coloană. Pentru MV se iau liniile: o linie a lui MV, transpusă, este Vᵀ înmulțită cu linia lui M, transpusă, iar Vᵀ este și ea ortogonală. Nici norma spectrală, cea mai mare valoare a lui ‖Mx‖ pentru ‖x‖ = 1, nu se schimbă: ‖VMx‖ = ‖Mx‖ pentru orice x, iar la MV vectorul Vx are norma lui x și poate fi orice vector.',
        en: '‖M‖_F is the square root of the sum of the squares of all the entries of M. Column j of VM is V times column j of M, and V does not change the norm of any vector, so the sum of the squares stays the same on every column. For MV the rows are taken: a row of MV, transposed, is Vᵀ times the row of M, transposed, and Vᵀ is orthogonal too. The spectral norm, the largest value of ‖Mx‖ for ‖x‖ = 1, does not change either: ‖VMx‖ = ‖Mx‖ for every x, and for MV the vector Vx has the norm of x and can be any vector.',
      },
      seFace: true,
      sursa: [{ doc: 'carte', loc: 'Propoziția 1.4' }],
    },
    {
      operatie: 'inversa',
      text: {
        ro: 'Inversa unei matrice ortogonale este transpusa ei, deci este ortogonală și se obține fără nicio operație aritmetică.',
        en: 'The inverse of an orthogonal matrix is its transpose, so it is orthogonal and is obtained without any arithmetic operation.',
      },
      formula: 'V^{-1} = V^T',
      motiv: {
        ro: 'V este nesingulară, pentru că (det V)² = 1, iar din VᵀV = I, înmulțită la dreapta cu V⁻¹, rămâne Vᵀ = V⁻¹. Elementul (i, j) al inversei este v_ji: nu se calculează, doar se citește din alt loc.',
        en: 'V is nonsingular, because (det V)² = 1, and VᵀV = I, multiplied on the right by V⁻¹, leaves Vᵀ = V⁻¹. Entry (i, j) of the inverse is v_ji: it is not computed, only read from another place.',
      },
      are: [{ natura: 'ortogonala' }],
      exemplu: {
        A: ROTATIE,
        rezultat: { X: [[0.6, 0.8], [-0.8, 0.6]] },
        text: { ro: 'V este o rotație a planului, iar inversa ei este rotația cu același unghi, în sens opus.', en: 'V is a rotation of the plane, and its inverse is the rotation by the same angle, in the opposite direction.' },
      },
      sursa: [{ doc: 'carte', loc: 'secțiunea 1.8' }],
    },
    {
      operatie: 'G',
      daca: ['lider'],
      text: {
        ro: 'Dacă V este ortogonală și are submatricele lider principale nesingulare, factorul U din V = LU, fără pivotare, nu este, în general, ortogonal.',
        en: 'If V is orthogonal and has nonsingular leading principal submatrices, the factor U of V = LU, without pivoting, is not, in general, orthogonal.',
      },
      motiv: {
        ro: 'O matrice triunghiulară care este și ortogonală este diagonală, cu 1 sau −1 pe diagonală. Dacă și factorul U ar fi așa, L = VU⁻¹ ar fi un produs de matrice ortogonale, deci ortogonală și triunghiulară, cu 1 pe diagonală: L = I. Așadar U iese ortogonală numai când V este ea însăși diagonală.',
        en: 'A triangular matrix that is also orthogonal is diagonal, with 1 or −1 on the diagonal. If the factor U were such a matrix too, L = VU⁻¹ would be a product of orthogonal matrices, hence orthogonal and triangular, with 1 on the diagonal: L = I. So U comes out orthogonal only when V is itself diagonal.',
      },
      nuAre: { factor: 'U', natura: 'ortogonala' },
      exemplu: { A: ROTATIE, rezultat: { L: [[1, 0], [4 / 3, 1]], U: [[0.6, -0.8], [0, 5 / 3]] } },
    },
    {
      operatie: 'G',
      daca: [LIDER_SINGULAR],
      valori: (n, rnd) => [exacta(n, rnd)],
      text: {
        ro: 'Eliminarea fără pivotare se oprește pe o matrice ortogonală dacă o submatrice V[k], cu k < n, este singulară.',
        en: 'Elimination without pivoting stops on an orthogonal matrix if some submatrix V[k], with k < n, is singular.',
      },
      motiv: {
        ro: 'Determinantul lui V[k] este produsul primilor k pivoți. La primul k pentru care V[k] este singulară, pivotul u_kk iese 0, iar la el nu se poate împărți.',
        en: 'The determinant of V[k] is the product of the first k pivots. At the first k for which V[k] is singular, the pivot u_kk comes out 0, and dividing by it is not possible.',
      },
      notiune: 'lider',
      nuMerge: true,
      exemplu: { A: [[0, 1], [1, 0]], text: { ro: 'V[1] = 0: matricea care interschimbă două linii este ortogonală, dar primul ei pivot este 0.', en: 'V[1] = 0: the matrix that swaps two rows is orthogonal, but its first pivot is 0.' } },
    },
    {
      operatie: 'GPP',
      text: {
        ro: 'Dacă V este ortogonală, factorul U din PV = LU, cu pivotare parțială, nu este, în general, ortogonal.',
        en: 'If V is orthogonal, the factor U of PV = LU, with partial pivoting, is not, in general, orthogonal.',
      },
      motiv: {
        ro: 'Matricea de permutare P este și ea ortogonală, deci și PV, iar PV = LU este eliminarea ei fără pivotare. Factorul U iese deci ortogonal numai când PV este diagonală, adică atunci când V are pe fiecare linie și pe fiecare coloană un singur element nenul, 1 sau −1. Pentru un sistem cu matricea V eliminarea nici nu este necesară: x = Vᵀb.',
        en: 'The permutation matrix P is orthogonal too, hence so is PV, and PV = LU is its elimination without pivoting. The factor U therefore comes out orthogonal only when PV is diagonal, that is when V has in every row and in every column a single nonzero entry, 1 or −1. For a system with the matrix V the elimination is not even needed: x = Vᵀb.',
      },
      nuAre: { factor: 'U', natura: 'ortogonala' },
      exemplu: { A: ROTATIE, rezultat: { P: [[0, 1], [1, 0]], L: [[1, 0], [0.75, 1]], U: [[0.8, 0.6], [0, -1.25]] } },
    },
    {
      operatie: 'ldlt',
      daca: ['simetrica', 'lider'],
      valori: (n, rnd) => [reflector(nenul(n, rnd))],
      text: {
        ro: 'Dacă V este ortogonală și simetrică, iar submatricele ei lider principale sunt nesingulare, factorul D din V = LDLᵀ nu este, în general, ortogonal.',
        en: 'If V is orthogonal and symmetric, and its leading principal submatrices are nonsingular, the factor D of V = LDLᵀ is not, in general, orthogonal.',
      },
      motiv: {
        ro: 'D are pivoții pe diagonală, deci ar fi ortogonală numai cu toți pivoții egali cu 1 sau cu −1. Primul pivot este v_11. Dacă el este 1 sau −1, restul primei coloane este 0, pentru că norma ei este 1, iar prin simetrie este 0 și restul primei linii. Eliminarea trece atunci, fără să schimbe nimic, la blocul liniilor și coloanelor 2 : n, care este tot ortogonal și simetric, iar raționamentul se repetă. Așadar D iese ortogonală numai când V este ea însăși diagonală. La fel și L: triunghiulară, cu 1 pe diagonală, ea este ortogonală numai ca L = I, adică pentru V = D.',
        en: 'D has the pivots on its diagonal, so it would be orthogonal only with all the pivots equal to 1 or to −1. The first pivot is v_11. If it is 1 or −1, the rest of the first column is 0, because its norm is 1, and by symmetry the rest of the first row is 0 too. The elimination then moves on, without changing anything, to the block of rows and columns 2 : n, which is again orthogonal and symmetric, and the argument repeats. So D comes out orthogonal only when V is itself diagonal. The same holds for L: triangular, with 1 on the diagonal, it is orthogonal only as L = I, that is for V = D.',
      },
      nuAre: { factor: 'D', natura: 'ortogonala' },
      exemplu: {
        A: [[0.6, 0.8], [0.8, -0.6]],
        rezultat: { L: [[1, 0], [4 / 3, 1]], D: [[0.6, 0], [0, -5 / 3]] },
        text: { ro: 'V este un reflector: ortogonală și simetrică.', en: 'V is a reflector: orthogonal and symmetric.' },
      },
    },
    {
      operatie: 'qr',
      text: {
        ro: 'Dacă V este ortogonală, în V = QR factorul R este diagonal și ortogonal, deci are pe diagonală numai 1 și −1, iar Q este V cu semnele unor coloane schimbate.',
        en: 'If V is orthogonal, in V = QR the factor R is diagonal and orthogonal, so it has only 1 and −1 on the diagonal, and Q is V with the signs of some columns changed.',
      },
      formula: 'R = Q^T V, \\qquad |r_{ii}| = 1, \\qquad Q = V R',
      motiv: {
        ro: 'R = QᵀV este un produs de matrice ortogonale, deci este ortogonală, iar inversa ei este Rᵀ. Dar inversa unei matrice superior triunghiulare este tot superior triunghiulară, în timp ce Rᵀ are zerouri deasupra diagonalei. R nu are deci nimic nenul în afara diagonalei. Coloanele ei au norma 1, deci r_ii este 1 sau −1, iar Q = VR⁻¹ = VR: coloana i a lui V, înmulțită cu r_ii. Dacă se aleg toate r_ii = 1, factorizarea este Q = V și R = I.',
        en: 'R = QᵀV is a product of orthogonal matrices, so it is orthogonal, and its inverse is Rᵀ. But the inverse of an upper triangular matrix is upper triangular too, while Rᵀ has zeros above the diagonal. So R has nothing nonzero off the diagonal. Its columns have norm 1, so r_ii is 1 or −1, and Q = VR⁻¹ = VR: column i of V, multiplied by r_ii. If all r_ii = 1 are chosen, the factorization is Q = V and R = I.',
      },
      are: [{ factor: 'R', natura: 'diagonala' }, { factor: 'R', natura: 'ortogonala' }],
      exemplu: { A: ROTATIE, rezultat: { Q: ROTATIE, R: [[1, 0], [0, 1]] } },
      sursa: [
        { doc: 'seminar', nr: 3, loc: 'Problema 3.2', pentru: TRIUNGHIULARA },
        { doc: 'slide', curs: 'V', titlu: 'Exemplu de neconvergenta Alg. QR' },
      ],
    },
    {
      operatie: 'pasQR',
      text: {
        ro: 'Un pas QR pe o matrice ortogonală V, cu V = QR și apoi RQ, dă tot o matrice ortogonală, în care se pot schimba doar semnele unor linii și ale unor coloane.',
        en: 'A QR step on an orthogonal matrix V, with V = QR and then RQ, gives an orthogonal matrix too, in which only the signs of some rows and of some columns can change.',
      },
      formula: 'RQ = R V R, \\qquad |(RQ)_{ij}| = |v_{ij}|',
      motiv: {
        ro: 'R este diagonală, cu 1 și −1 pe diagonală, deci R⁻¹ = R, Q = VR și RQ = RVR. Elementul (i, j) al acestui produs este r_ii v_ij r_jj. Un șir de pași QR fără deplasare stă deci pe loc: modulele elementelor nu se schimbă niciodată, iar valorile proprii nu ajung toate pe diagonală, dacă V nu este deja diagonală. Cu o deplasare μ, factorizarea se face pe V − μI, care în general nu mai este ortogonală.',
        en: 'R is diagonal, with 1 and −1 on the diagonal, so R⁻¹ = R, Q = VR and RQ = RVR. Entry (i, j) of this product is r_ii v_ij r_jj. A sequence of QR steps without a shift therefore stays in place: the absolute values of the entries never change, and the eigenvalues do not all reach the diagonal, unless V is already diagonal. With a shift μ, the factorization is made on V − μI, which in general is no longer orthogonal.',
      },
      notiune: 'proprii_ortogonala',
      are: [{ natura: 'ortogonala' }],
      exemplu: { A: ROTATIE, rezultat: { X: ROTATIE }, text: { ro: 'Cu diagonala pozitivă a lui R, pasul dă chiar V.', en: 'With the diagonal of R positive, the step gives V itself.' } },
      sursa: [{ doc: 'slide', curs: 'V', titlu: 'Exemplu de neconvergenta Alg. QR' }],
    },
  ],
  faraAfirmatie: {
    cholesky: {
      ro: 'Factorizarea Cholesky cere o matrice simetrică și pozitiv definită, iar singura matrice ortogonală de felul acesta este I: simetria dă V² = VᵀV = I, deci (V + I)(V − I) = 0, unde V + I este și ea pozitiv definită, deci nesingulară.',
      en: 'The Cholesky factorization needs a symmetric positive definite matrix, and the only orthogonal matrix of this kind is I: the symmetry gives V² = VᵀV = I, so (V + I)(V − I) = 0, where V + I is positive definite too, hence nonsingular.',
    },
  },

  fapte: [
    {
      ce: 'memorie',
      text: {
        ro: 'O matrice ortogonală nu are zerouri sigure, deci scrisă element cu element ocupă n² numere. Cea calculată de algoritmul QR nu se scrie așa: se păstrează doar vectorii reflectorilor care o compun, cu aproximativ n²/2 numere.',
        en: 'An orthogonal matrix has no sure zeros, so written entry by entry it takes n² numbers. The one computed by algorithm QR is not written like this: only the vectors of the reflectors that make it up are kept, with about n²/2 numbers.',
      },
      motiv: {
        ro: 'La o matrice pătrată sunt n − 1 reflectori, iar vectorul celui de-al k-lea are primele k − 1 componente nule, deci din el se țin minte n − k + 1. Produsul lor nu se formează: înmulțirea cu matricea ortogonală se face aplicând reflectorii pe rând.',
        en: 'For a square matrix there are n − 1 reflectors, and the vector of the k-th one has its first k − 1 components zero, so n − k + 1 of it are kept. Their product is not formed: multiplying by the orthogonal matrix is done by applying the reflectors one after the other.',
      },
      numere: {
        'n²': (n) => suma(1, n, () => suma(1, n, () => 1)),
        'n²/2': (n) => suma(1, n - 1, (k) => n - k + 1),
      },
    },
    {
      ce: 'produsVector',
      text: {
        ro: 'Produsul y = Vx dintre o matrice ortogonală V și un vector x costă 2n² − n flopi, ca la orice matrice plină. Dacă V este un reflector I − uuᵀ/β, cu u și β știute, ajung 4n flopi, iar pentru o rotație 6 flopi.',
        en: 'The product y = Vx of an orthogonal matrix V and a vector x takes 2n² − n flops, as for any full matrix. If V is a reflector I − uuᵀ/β, with u and β known, 4n flops are enough, and for a rotation 6 flops.',
      },
      motiv: {
        ro: 'O linie plină cere n înmulțiri și n − 1 adunări. Reflectorul I − uuᵀ/β, cu β = ‖u‖²/2 calculat dinainte, se aplică prin y = x − νu, cu ν = uᵀx/β: numărul ν cere 2n flopi, iar scăderea lui νu încă 2n. Rotația, cu cosinusul și sinusul știute, schimbă doar două componente, fiecare cu două înmulțiri și o adunare.',
        en: 'A full row takes n multiplications and n − 1 additions. The reflector I − uuᵀ/β, with β = ‖u‖²/2 computed beforehand, is applied by y = x − νu, with ν = uᵀx/β: the number ν takes 2n flops, and the subtraction of νu another 2n. The rotation, with the cosine and the sine known, changes only two components, each with two multiplications and one addition.',
      },
      numere: {
        '2n² − n': (n) => suma(1, n, () => suma(1, n, () => 1) + suma(2, n, () => 1)),
        '4n': (n) => suma(1, n, () => 1) + suma(2, n, () => 1) + 1 + suma(1, n, () => 2),
        '2n': (n) => suma(1, n, () => 1) + suma(2, n, () => 1) + 1,
        '6': () => 2 * (2 + 1),
      },
    },
    {
      ce: 'norma',
      text: {
        ro: 'Înmulțirea cu o matrice ortogonală nu schimbă nici lungimile, nici unghiurile: ‖Vx‖ = ‖x‖, iar produsul scalar al vectorilor Vx și Vy este cel al vectorilor x și y.',
        en: 'Multiplying by an orthogonal matrix changes neither lengths nor angles: ‖Vx‖ = ‖x‖, and the dot product of the vectors Vx and Vy is that of the vectors x and y.',
      },
      formula: '\\|Vx\\| = \\|x\\|, \\qquad (Vx)^T (Vy) = x^T y',
      semne: ({ n }) => ({ x: unVector(n), y: coloana(n, (i) => (i % 2 ? -1 : 2) + i) }),
      motiv: {
        ro: '(Vx)ᵀ(Vy) = xᵀVᵀVy = xᵀy, iar pentru y = x iese pătratul normei. Unghiul dintre doi vectori nenuli depinde numai de norme și de produsul scalar. Norma spectrală a lui V, cea mai mare valoare a lui ‖Vx‖ pentru ‖x‖ = 1, este deci 1.',
        en: '(Vx)ᵀ(Vy) = xᵀVᵀVy = xᵀy, and for y = x this is the square of the norm. The angle between two nonzero vectors depends only on the norms and on the dot product. The spectral norm of V, the largest value of ‖Vx‖ for ‖x‖ = 1, is therefore 1.',
      },
      sursa: [
        { doc: 'slide', curs: 'II', titlu: 'Matrice in R^(m×n)' },
        { doc: 'carte', loc: 'Propoziția 1.4' },
      ],
    },
    {
      ce: 'determinant',
      text: {
        ro: 'Determinantul unei matrice ortogonale este 1 sau −1: 1 pentru o rotație, −1 pentru un reflector.',
        en: 'The determinant of an orthogonal matrix is 1 or −1: 1 for a rotation, −1 for a reflector.',
      },
      formula: '|\\det V| = 1',
      motiv: {
        ro: 'Transpusa are același determinant, iar determinantul unui produs este produsul determinanților, deci din VᵀV = I rezultă (det V)² = 1. Determinantul unei rotații este cel al blocului [c s; −s c], adică c² + s² = 1. Un reflector are o dată valoarea proprie −1 și în rest 1, iar determinantul este produsul valorilor proprii. Un produs de s reflectori are deci determinantul (−1)ˢ.',
        en: 'The transpose has the same determinant, and the determinant of a product is the product of the determinants, so from VᵀV = I it follows that (det V)² = 1. The determinant of a rotation is that of the block [c s; −s c], that is c² + s² = 1. A reflector has the eigenvalue −1 once and otherwise 1, and the determinant is the product of the eigenvalues. A product of s reflectors therefore has the determinant (−1)ˢ.',
      },
    },
    {
      ce: 'valoriProprii',
      text: {
        ro: 'Valorile proprii ale unei matrice ortogonale, reale sau complexe, au modulul 1. Cele reale pot fi deci doar 1 și −1, iar celelalte vin în perechi conjugate, cos θ ± i sin θ.',
        en: 'The eigenvalues of an orthogonal matrix, real or complex, have absolute value 1. The real ones can therefore be only 1 and −1, and the others come in conjugate pairs, cos θ ± i sin θ.',
      },
      motiv: {
        ro: 'Dacă Vx = λx, cu x nenul, normele celor două părți dau ‖x‖ = |λ| ‖x‖, deci |λ| = 1. Egalitatea ‖Vx‖ = ‖x‖ ține și pentru x cu componente complexe, pentru că pătratul normei este suma celor ale părții reale și ale părții imaginare. V are elemente reale, deci valorile proprii care nu sunt reale vin în perechi conjugate.',
        en: 'If Vx = λx, with x nonzero, the norms of the two sides give ‖x‖ = |λ| ‖x‖, so |λ| = 1. The equality ‖Vx‖ = ‖x‖ also holds for x with complex components, because the square of the norm is the sum of those of the real part and of the imaginary part. V has real entries, so the eigenvalues that are not real come in conjugate pairs.',
      },
      notiune: 'proprii_ortogonala',
      sursa: [
        { doc: 'slide', curs: 'V', titlu: 'Matrici ortogonale' },
        { doc: 'carte', loc: 'Teorema 4.9' },
      ],
      // (xI − V)(xI − Vᵀ) = x²I − x(V + Vᵀ) + I, deci valorile proprii ale lui V sunt rădăcinile ecuațiilor
      // x² − 2cx + 1 = 0, cu c valorile proprii ale lui (V + Vᵀ)/2; pentru |c| ≤ 1 ele au modulul 1
      proba: (A) => {
        const c = valoriProprii(A.map((l, i) => l.map((x, j) => (x + A[j][i]) / 2)))
        return c.every((x) => Math.abs(x) <= 1 + 1e-9) && [2, -3, 0.5].every((x) => aproape(determinant(A.map((l, i) => l.map((e, j) => (i === j ? x : 0) - e))) ** 2, c.reduce((p, y) => p * (x * x - 2 * y * x + 1), 1)))
      },
    },
    {
      ce: 'dvs',
      text: {
        ro: 'Descompunerea valorilor singulare a unei matrice ortogonale se scrie fără niciun calcul: V = V · I · I. Toate valorile singulare sunt deci 1, iar numărul de condiționare în norma spectrală este 1, cel mai mic posibil.',
        en: 'The singular value decomposition of an orthogonal matrix is written without any computation: V = V · I · I. So all the singular values are 1, and the condition number in the spectral norm is 1, the smallest possible.',
      },
      motiv: {
        ro: 'V și I sunt ortogonale, iar în mijloc stă o matrice diagonală cu elemente pozitive, cum cere descompunerea. Elementele de pe diagonala ei sunt valorile singulare. Numărul de condiționare este raportul dintre cea mai mare și cea mai mică valoare singulară. El este 1 și la multiplii nenuli ai matricelor ortogonale, dar la nicio altă matrice pătrată: dacă toate valorile singulare sunt egale cu σ, descompunerea este σ ori un produs de două matrice ortogonale.',
        en: 'V and I are orthogonal, and in the middle there is a diagonal matrix with positive entries, as the decomposition asks. The entries on its diagonal are the singular values. The condition number is the ratio between the largest and the smallest singular value. It is 1 for the nonzero multiples of orthogonal matrices too, but for no other square matrix: if all the singular values are equal to σ, the decomposition is σ times a product of two orthogonal matrices.',
      },
      notiune: 'conditionare_dvs',
      proba: (A) => !are('singulara', A) && valoriProprii(ori(transpusa(A), A)).every((x) => aproape(x, 1)),
    },
    {
      ce: 'sistem',
      text: {
        ro: 'Un sistem Vx = b cu V ortogonală nu cere nicio factorizare: x = Vᵀb, cu 2n² − n flopi, față de aproximativ 2n³/3 la eliminarea unei matrice oarecare.',
        en: 'A system Vx = b with V orthogonal needs no factorization: x = Vᵀb, with 2n² − n flops, against about 2n³/3 for the elimination of an arbitrary matrix.',
      },
      formula: 'x = V^T b, \\qquad V x = b',
      semne: ({ n, A }) => ({ b: unVector(n), x: ori(transpusa(A), unVector(n)) }),
      motiv: {
        ro: 'Vᵀ este inversa lui V. Fiecare componentă a lui x este un produs scalar, cu n înmulțiri și n − 1 adunări. O eroare din b trece în x cu aceeași normă, nici mai mare, nici mai mică.',
        en: 'Vᵀ is the inverse of V. Every component of x is a dot product, with n multiplications and n − 1 additions. An error in b passes into x with the same norm, neither larger nor smaller.',
      },
      numere: {
        '2n² − n': (n) => suma(1, n, () => suma(1, n, () => 1) + suma(2, n, () => 1)),
        '2n³/3': (n) => suma(1, n - 1, (k) => (n - k) * (1 + 2 * (n - k))),
      },
    },
    {
      ce: 'cmmp',
      text: {
        ro: 'La o problemă de cele mai mici pătrate, înmulțirea cu o matrice ortogonală V nu schimbă mărimea reziduului: ‖V(b − Mx)‖ = ‖b − Mx‖ pentru orice x, deci nici soluția. De aceea algoritmul SQR poate aduce matricea M la o formă triunghiulară, cu reflectori, și rezolvă prin substituție ce rămâne.',
        en: 'In a least squares problem, multiplying by an orthogonal matrix V does not change the size of the residual: ‖V(b − Mx)‖ = ‖b − Mx‖ for every x, so it does not change the solution either. This is why algorithm SQR can bring the matrix M to a triangular form, with reflectors, and solve what remains by substitution.',
      },
      formula: '\\|V (b - M x)\\| = \\|b - M x\\|',
      semne: ({ n }) => ({ M: oMatrice(n), b: unVector(n), x: unVector(Math.max(1, n - 1)) }),
      motiv: {
        ro: 'Problema caută vectorul x pentru care ‖b − Mx‖ este cât mai mică. Cum b − Mx este un vector, V îi păstrează norma. Cele două probleme, cu M și b sau cu VM și Vb, au deci aceeași valoare de făcut cât mai mică, pentru fiecare x, și ating minimul în același loc.',
        en: 'The problem looks for the vector x for which ‖b − Mx‖ is as small as possible. As b − Mx is a vector, V keeps its norm. The two problems, with M and b or with VM and Vb, therefore have the same value to be made as small as possible, for every x, and reach the minimum at the same place.',
      },
      notiune: 'cmmp',
    },
    {
      ce: 'altul',
      titlu: { ro: 'Ortogonală și triunghiulară', en: 'Orthogonal and triangular' },
      daca: ['superior'],
      text: {
        ro: 'O matrice ortogonală care este și superior triunghiulară este diagonală, cu 1 sau −1 pe diagonală.',
        en: 'An orthogonal matrix that is also upper triangular is diagonal, with 1 or −1 on the diagonal.',
      },
      motiv: {
        ro: 'Inversa unei matrice superior triunghiulare este superior triunghiulară, iar aici inversa este transpusa, care are zerouri deasupra diagonalei. Rămâne deci doar diagonala, iar fiecare coloană are norma 1. La fel este la una inferior triunghiulară.',
        en: 'The inverse of an upper triangular matrix is upper triangular, and here the inverse is the transpose, which has zeros above the diagonal. So only the diagonal remains, and every column has norm 1. The same holds for a lower triangular one.',
      },
      sursa: [{ doc: 'seminar', nr: 3, loc: 'Problema 3.2' }],
      proba: (A) => are('diagonala', A) && A.every((l, i) => Math.abs(l[i]) === 1),
    },
    {
      ce: 'altul',
      titlu: { ro: 'Ortogonală și simetrică', en: 'Orthogonal and symmetric' },
      daca: ['simetrica'],
      text: {
        ro: 'O matrice ortogonală și simetrică este propria ei inversă: V² = I. Așa sunt reflectorii și matricea care interschimbă două linii.',
        en: 'An orthogonal and symmetric matrix is its own inverse: V² = I. Such are the reflectors and the matrix that swaps two rows.',
      },
      formula: 'V^2 = I',
      motiv: {
        ro: 'V⁻¹ = Vᵀ pentru că este ortogonală, iar Vᵀ = V pentru că este simetrică. Aplicată de două ori, nu schimbă nimic: o oglindire a unei oglindiri dă vectorul de la început.',
        en: 'V⁻¹ = Vᵀ because it is orthogonal, and Vᵀ = V because it is symmetric. Applied twice, it changes nothing: the mirror image of a mirror image is the vector from the beginning.',
      },
    },
    {
      ce: 'altul',
      titlu: { ro: 'Produs de reflectori', en: 'A product of reflectors' },
      text: {
        ro: 'Orice matrice ortogonală de ordin n este un produs de cel mult n reflectori.',
        en: 'Every orthogonal matrix of order n is a product of at most n reflectors.',
      },
      motiv: {
        ro: 'Prima coloană a lui V are norma 1. Dacă nu este deja prima coloană a lui I, un reflector o duce acolo. Matricea rămasă este tot ortogonală, deci prima ei linie are norma 1, iar primul element al liniei este 1: restul ei este 0, și au rămas de schimbat doar liniile și coloanele 2 : n. După cel mult n reflectori rămâne I. Fiecare este propria lui inversă, deci V este produsul lor, cu cel aplicat întâi pe primul loc.',
        en: 'The first column of V has norm 1. If it is not already the first column of I, a reflector takes it there. The matrix that remains is again orthogonal, so its first row has norm 1, and the first entry of the row is 1: the rest of it is 0, and only rows and columns 2 : n are left to change. After at most n reflectors I remains. Each one is its own inverse, so V is their product, with the one applied first in the first place.',
      },
      sursa: [{ doc: 'seminar', nr: 3, loc: 'Problema 3.2' }],
      // reflectorul care duce coloana k în cea a lui I are vectorul egal cu diferența lor
      proba: (A) => {
        let M = A
        for (let k = 0; k < A.length; k++) {
          const u = M.map((l, i) => l[k] - (i === k ? 1 : 0))
          if (Math.hypot(...u) > 1e-9) M = ori(reflector(u), M)
        }
        return esteUnitate(M)
      },
    },
  ],
}

export default tip

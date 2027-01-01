import { inferior, produs, transpusa } from '../../motor/numeric'
import { matrice, reziduu } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { dif } from '../comun'
import { cate, grila, la, matrice as tabloul } from '../factori'
import type { Fisa, Invariant, Moment, Vedere } from '../fisa'
import * as gen from '../generatoare'

const ALGORITM: Sursa = { doc: 'slide', curs: 'III', titlu: 'Sisteme simetrice' }
const CARTE: Sursa = { doc: 'carte', loc: 'secțiunea 2.10' }

// Elementele lui L stau sub diagonala, in coloanele pasilor incheiati; in pasul in curs, coloana lui are elementele
// impartite pana acum la pivot. Restul triunghiului inferior este inca al blocului ramas.
function esteDinL(m: Moment): (i: number, j: number) => boolean {
  const inPas = m.scriseInPas('A')
  return (i, j) => i > j && (j <= m.completi || (j === m.completi + 1 && inPas.has(`${i}:${j}`)))
}
// elementul (i, j) al matricei curente, simetrica: zero unde sta un element al lui L, iar deasupra diagonalei, oglinda
function curenta(m: Moment): (i: number, j: number) => number {
  const S = tabloul(m.stare, 'A')
  const dinL = esteDinL(m)
  return (i, j) => (dinL(Math.max(i, j), Math.min(i, j)) ? 0 : la(S, Math.max(i, j), Math.min(i, j)))
}

const vederi: Vedere[] = [
  {
    nume: 'L',
    text: { ro: 'elementele calculate ale lui L, luate de sub diagonala lui A, cu 1 pe diagonală: A = LDLᵀ la final', en: 'the computed entries of L, taken from below the diagonal of A, with 1 on the diagonal: A = LDLᵀ at the end' },
    calcul: (m) => {
      const S = tabloul(m.stare, 'A')
      const dinL = esteDinL(m)
      return grila(S.n, S.n, (i, j) => (i === j ? 1 : i < j ? 0 : dinL(i, j) ? la(S, i, j) : null))
    },
  },
  {
    nume: 'D',
    text: { ro: 'matricea curentă, fără elementele lui L și cu partea de deasupra diagonalei luată din cea de dedesubt; pentru A simetrică, după ce pasul k se încheie este D_(k+1), iar la sfârșit este D', en: 'the current matrix, without the entries of L and with the part above the diagonal taken from the one below it; for A symmetric, once step k is complete it is D_(k+1), and at the end it is D' },
    calcul: (m) => {
      const S = tabloul(m.stare, 'A')
      return grila(S.n, S.n, curenta(m)).tablou
    },
  },
]

// "M_3 ⋯ M_1 A M_1ᵀ ⋯ M_3ᵀ"
const congruenta = (c: number): string => {
  const M = (j: number) => `M_{${j}}`
  const stanga = c > 2 ? `${M(c)} \\cdots ${M(1)}` : Array.from({ length: c }, (_, j) => M(c - j)).join(' ')
  const dreapta = c > 2 ? `${M(1)}^T \\cdots ${M(c)}^T` : Array.from({ length: c }, (_, j) => `${M(j + 1)}^T`).join(' ')
  return c === 0 ? 'A' : `${stanga}\\, A\\, ${dreapta}`
}

// D_(c+1) = M_c ⋯ M_1 A M_1ᵀ ⋯ M_cᵀ dupa c pasi, verificata ca L D_(c+1) Lᵀ = A, cu primele c coloane ale lui L.
const invariant: Invariant = {
  sursa: ALGORITM,
  tex: (m) => `${m.completi === tabloul(m.intrari, 'A').n - 1 ? 'D' : `D_{${m.completi + 1}}`} = ${congruenta(m.completi)}`,
  text: (m) => {
    const c = m.completi
    // intai sfarsitul, ca in `tex`: pe o matrice 1 × 1 nu este niciun pas de facut
    if (c === tabloul(m.intrari, 'A').n - 1)
      return {
        ro: 'Toți pașii s-au încheiat: dacă A este simetrică, matricea curentă este diagonală, deci este D, iar A = LDLᵀ. În grilă, D stă pe diagonală, iar sub ea stau elementele lui L.',
        en: 'All steps are complete: if A is symmetric, the current matrix is diagonal, so it is D, and A = LDLᵀ. In the grid, D sits on the diagonal, and below it are the entries of L.',
      }
    if (c === 0) return { ro: 'Niciun pas nu s-a încheiat: matricea curentă este chiar A. Din ea se citește doar triunghiul inferior, deci A trebuie să fie simetrică.', en: 'No step is complete: the current matrix is A itself. Only its lower triangle is read, so A must be symmetric.' }
    return {
      ro: `Dacă A este simetrică, matricea curentă, obținută din A cu ${cate(c, 'prima matrice de eliminare, M_1, la stânga și cu transpusa ei', 'primele {0} matrice de eliminare, M_1 până la M_{0}, la stânga și cu transpusele lor')} la dreapta, este tot simetrică și are zerouri în afara diagonalei în ${cate(c, 'prima linie și în prima coloană', 'primele {0} linii și în primele {0} coloane')}. În grilă, în locul zerourilor de sub diagonală stau elementele lui L, iar din blocul rămas contează doar triunghiul inferior.`,
      en: `If A is symmetric, the current matrix, obtained from A with ${cate(c, 'the first elimination matrix, M_1, on the left and its transpose', 'the first {0} elimination matrices, M_1 to M_{0}, on the left and their transposes')} on the right, is still symmetric and has zeros outside the diagonal in ${cate(c, 'the first row and in the first column', 'the first {0} rows and in the first {0} columns')}. In the grid, the entries of L sit in place of the zeros below the diagonal, and only the lower triangle of the remaining block matters.`,
    }
  },
  seMentine: {
    text: {
      ro: 'La începutul pasului k, matricea curentă este simetrică, deci linia k, la dreapta diagonalei, are aceleași elemente ca și coloana k sub diagonală; t le păstrează înainte ca ele să fie împărțite la pivot (împărțirea cere a_kk ≠ 0). Înmulțirea la stânga cu M_k scade din fiecare linie i > k linia k înmulțită cu l_ik = t_i / a_kk: coloana k are atunci zerouri sub diagonală, iar un element al blocului rămas devine a_ij − l_ik t_j. Este instrucțiunea a_ij ← a_ij − a_ik t_j, în care a_ik este deja l_ik; ea se execută doar pentru i ≥ j, pentru că rezultatul este din nou simetric. Înmulțirea la dreapta cu M_kᵀ face la fel pe coloane: pune zerouri în linia k, la dreapta diagonalei, și nu schimbă nimic altceva, pentru că în coloana k a rămas doar pivotul. Primele k − 1 linii și coloane aveau deja zerouri în afara diagonalei și nu se schimbă. În formulă, m_k este vectorul cu l_ik pe pozițiile i > k și zero în rest, iar e_k este coloana k a matricei unitate. Elementele l_ik intră în coloana k a lui L, iar noul L este cel vechi înmulțit la dreapta cu M_k⁻¹, deci L înmulțită cu noua matrice curentă și cu Lᵀ dă tot A.',
      en: 'At the start of step k, the current matrix is symmetric, so row k, to the right of the diagonal, has the same entries as column k below the diagonal; t keeps them before they are divided by the pivot (the division needs a_kk ≠ 0). The multiplication on the left by M_k subtracts from every row i > k row k times l_ik = t_i / a_kk: column k then has zeros below the diagonal, and an entry of the remaining block becomes a_ij − l_ik t_j. This is the instruction a_ij ← a_ij − a_ik t_j, in which a_ik is already l_ik; it is executed only for i ≥ j, because the result is symmetric again. The multiplication on the right by M_kᵀ does the same on columns: it puts zeros in row k, to the right of the diagonal, and changes nothing else, because only the pivot is left in column k. The first k − 1 rows and columns already had zeros outside the diagonal and do not change. In the formula, m_k is the vector with l_ik in positions i > k and zero elsewhere, and e_k is column k of the identity matrix. The entries l_ik go into column k of L, and the new L is the old one multiplied on the right by M_k⁻¹, so L times the new current matrix times Lᵀ still gives A.',
    },
    formula: 'D_{k+1} = M_k D_k M_k^T = M_k \\cdots M_1\\, A\\, M_1^T \\cdots M_k^T, \\qquad M_k = I - m_k e_k^T',
  },
  abatere: (m) => {
    const A0 = tabloul(m.intrari, 'A')
    const S = tabloul(m.stare, 'A')
    const n = S.n
    const D = curenta(m)
    const l = (i: number, j: number) => (i === j ? 1 : i > j && j <= m.completi ? la(S, i, j) : 0)
    let ab = 0
    let scara = Math.max(1, ...A0.d.map(Math.abs))
    for (let i = 1; i <= n; i++)
      for (let j = 1; j <= n; j++) {
        let s = 0
        let modul = 0
        for (let p = 1; p <= i; p++)
          for (let q = 1; q <= j; q++) {
            const x = l(i, p) * D(p, q) * l(j, q)
            s += x
            modul += Math.abs(x)
          }
        ab = Math.max(ab, Math.abs(s - la(A0, i, j)))
        scara = Math.max(scara, modul)
      }
    return ab / scara
  },
}

const fisa: Fisa = {
  id: 'LDLT',
  capitol: 'sisteme',
  grup: 'factorizari',
  ordine: 18,
  fel: 'direct',
  problema: 'factorizare',
  titlu: { ro: 'LDLT, eliminare gaussiană pentru matrice simetrice (A = LDLᵀ)', en: 'LDLT, Gaussian elimination for symmetric matrices (A = LDLᵀ)' },
  nume: { ro: 'LDLT', en: 'LDLT' },
  rezumat: { ro: 'A = LDLᵀ, cu A simetrică', en: 'A = LDLᵀ, with A symmetric' },
  descriere: {
    ro: 'Pentru o matrice simetrică ale cărei submatrice lider A[1], ..., A[n−1] sunt nesingulare, scrie A = LDLᵀ, cu L inferior triunghiulară cu 1 pe diagonală și D diagonală. Este eliminarea gaussiană fără pivotare, făcută doar în triunghiul inferior. La pasul k, elementele coloanei k de sub diagonală se salvează în vectorul t, apoi se împart la pivotul a_kk și devin elementele l_ik ale lui L; din fiecare element a_ij al blocului rămas, cu i ≥ j > k, se scade l_ik t_j. La sfârșit, D stă pe diagonala lui A, iar L, sub ea; triunghiul de deasupra diagonalei nu este nici citit, nici scris. În calcul exact, A este pozitiv definită exact când toate elementele de pe diagonala lui D sunt pozitive.',
    en: 'For a symmetric matrix whose leading submatrices A[1], ..., A[n−1] are nonsingular, writes A = LDLᵀ, with L lower triangular with ones on the diagonal and D diagonal. It is Gaussian elimination without pivoting, done only in the lower triangle. At step k, the entries of column k below the diagonal are saved in the vector t, then they are divided by the pivot a_kk and become the entries l_ik of L; from each entry a_ij of the remaining block, with i ≥ j > k, l_ik t_j is subtracted. At the end, D sits on the diagonal of A, and L below it; the triangle above the diagonal is neither read nor written. In exact arithmetic, A is positive definite exactly when all the diagonal entries of D are positive.',
  },
  precizie: {
    ro: 'Fără pivotare, un pivot mic față de elementele de sub el poate strica factorii: pentru A = [10⁻⁴ 1; 1 1], calculat cu 3 cifre, d_2 = 1 − 10⁴ se rotunjește la −10⁴, iar elementul (2, 2) al lui LDLᵀ este 0 în loc de 1. La o matrice pozitiv definită nu se întâmplă așa: în calcul exact, blocurile rămase nu au niciun element mai mare în modul decât cel mai mare element al lui A.',
    en: 'Without pivoting, a pivot that is small against the entries below it can spoil the factors: for A = [10⁻⁴ 1; 1 1], computed with 3 digits, d_2 = 1 − 10⁴ is rounded to −10⁴, and the entry (2, 2) of LDLᵀ is 0 instead of 1. This does not happen for a positive definite matrix: in exact arithmetic, the remaining blocks have no entry larger in absolute value than the largest entry of A.',
  },
  alegere: {
    ro: 'Când A este simetrică, dar nu pozitiv definită: în calcul exact CHOL se oprește, iar LDLT merge dacă primii n − 1 pivoți sunt nenuli. Un pivot mic față de elementele de sub el poate strica factorii.',
    en: 'When A is symmetric but not positive definite: in exact arithmetic CHOL stops, while LDLT runs if the first n − 1 pivots are nonzero. A pivot small against the entries below it can spoil the factors.',
  },
  echivalent: [
    {
      apel: 'scipy.linalg.ldl(A)',
      diferenta: {
        ro: 'Este altă factorizare: pivotează, cu aceleași interschimbări la linii și la coloane, iar D poate avea și blocuri 2 × 2, deci nu se oprește la un pivot nul. Întoarce L, care are liniile permutate când s-au făcut interschimbări, D și permutarea. Pentru A = [2 4 −2; 4 7 −7; −2 −7 −4] dă D = diag(2, −6, 1/2), nu diag(2, −1, 3).',
        en: 'It is another factorization: it pivots, with the same swaps of rows and of columns, and D can also have 2 × 2 blocks, so it does not stop at a zero pivot. It returns L, whose rows are permuted when swaps were made, D and the permutation. For A = [2 4 −2; 4 7 −7; −2 −7 −4] it gives D = diag(2, −6, 1/2), not diag(2, −1, 3).',
      },
    },
  ],

  surse: [
    { ...ALGORITM, ce: 'pseudocod' },
    { ...ALGORITM, ce: 'teorie', pentru: { ro: 'Transformările de congruență', en: 'The congruence transformations' } },
    { ...CARTE, ce: 'teorie', pentru: { ro: 'Pivoții nuli și stabilitatea', en: 'Zero pivots and stability' } },
    { ...CARTE, ce: 'cost' },
  ],
  fataDeSursa: [
    {
      linii: [1, 1],
      text: {
        ro: 'Linie adăugată: declarația vectorului t, a cărui primă componentă nu se folosește. În curs, t apare direct în pașii algoritmului, fără declarație, iar textul de sub ei spune la ce folosește.',
        en: 'Added line: the declaration of the vector t, whose first component is not used. In the course, t appears directly in the steps of the algorithm, with no declaration, and the text under them says what it is for.',
      },
    },
    {
      greseala: {
        loc: ALGORITM,
        scrie: {
          ro: 'În curs, sistemul are "A inversabila si simetrica", iar la algoritm lipsește condiția asupra submatricelor lider principale.',
          en: 'In the course, the system has "A inversabila si simetrica" (A invertible and symmetric), and at the algorithm the condition on the leading principal submatrices is missing.',
        },
        corect: {
          ro: 'În calcul exact, algoritmul merge până la capăt dacă A[1], ..., A[n−1] sunt nesingulare și numai atunci. A = [0 1; 1 0] este inversabilă și simetrică, dar primul pivot este 0, iar împărțirea la el nu se poate face.',
          en: 'In exact arithmetic, the algorithm runs to the end if A[1], ..., A[n−1] are nonsingular, and only then. A = [0 1; 1 0] is invertible and symmetric, but the first pivot is 0, and dividing by it is not possible.',
        },
      },
    },
    {
      greseala: {
        loc: ALGORITM,
        scrie: {
          ro: 'Despre A simetrică, în curs scrie "Daca dispunem de factorizarea LU a matricii A = LU, atunci din simetria A = Aᵀ se observa ca U = Lᵀ".',
          en: 'About A symmetric, the course writes "Daca dispunem de factorizarea LU a matricii A = LU, atunci din simetria A = Aᵀ se observa ca U = Lᵀ" (if we have the LU factorization A = LU of the matrix, then the symmetry A = Aᵀ shows that U = Lᵀ).',
        },
        corect: {
          ro: 'Pentru A simetrică și L cu 1 pe diagonală, U = DLᵀ, cu D = diag(u_11, ..., u_nn), deci U diferă de Lᵀ când D nu este matricea unitate: pentru A = [2 4; 4 7], L = [1 0; 2 1] și U = [2 4; 0 −1], iar Lᵀ = [1 2; 0 1]. Dacă A este și nesingulară, Lᵀ este ultimul factor din A = LDU, factorizarea în care și el are 1 pe diagonală.',
          en: 'For A symmetric and L with ones on the diagonal, U = DLᵀ, with D = diag(u_11, ..., u_nn), so U differs from Lᵀ when D is not the identity matrix: for A = [2 4; 4 7], L = [1 0; 2 1] and U = [2 4; 0 −1], while Lᵀ = [1 2; 0 1]. If A is nonsingular too, Lᵀ is the last factor of A = LDU, the factorization in which it also has ones on the diagonal.',
        },
      },
    },
    {
      greseala: {
        loc: ALGORITM,
        scrie: {
          ro: 'La primul pas, în curs scrie "Stim ca M_1 = I_n − e_1 m_1ᵀ".',
          en: 'At the first step, the course writes "Stim ca M_1 = I_n − e_1 m_1ᵀ" (we know that M_1 = I_n − e_1 m_1ᵀ).',
        },
        corect: {
          ro: 'M_1 = I_n − m_1 e_1ᵀ, cu multiplicatorii în coloana 1, sub diagonală. Matricea scrisă este M_1ᵀ, iar ea este cea folosită mai departe, în D_2 = M_1 A − (M_1 A) e_1 m_1ᵀ.',
          en: 'M_1 = I_n − m_1 e_1ᵀ, with the multipliers in column 1, below the diagonal. The matrix written is M_1ᵀ, and it is the one used further on, in D_2 = M_1 A − (M_1 A) e_1 m_1ᵀ.',
        },
      },
    },
  ],

  sursa: `fie t[n]
pentru k = 1 : n-1
    pentru i = k+1 : n
        t_i ← a_ik
        a_ik ← a_ik / a_kk
    pentru j = k+1 : n
        pentru i = j : n
            a_ij ← a_ij - a_ik t_j`,
  variabile: {
    A: { ro: 'D pe diagonală și L sub ea, fără diagonala ei de 1; deasupra diagonalei, elementele lui A, neschimbate', en: 'D on the diagonal and L below it, without its unit diagonal; above the diagonal, the entries of A, unchanged' },
    t: { ro: 'elementele coloanei k de sub diagonală, salvate înainte să fie împărțite la pivot; t_1 nu se folosește', en: 'the entries of column k below the diagonal, saved before they are divided by the pivot; t_1 is not used' },
  },

  intrari: [
    {
      nume: 'A',
      tip: 'matrice',
      descriere: { ro: 'n × n', en: 'n × n' },
      ipoteze: [
        { natura: 'simetrica', sursa: ALGORITM },
        { natura: 'lider', sursa: CARTE },
      ],
      aleator: 'simetricaLider',
    },
  ],
  exemple: [
    {
      id: 'factori-intregi',
      titlu: { ro: 'factori cu numere întregi', en: 'factors with integer entries' },
      explicatie: {
        ro: 'La k = 1, t păstrează 4 și −2, iar l_21 = 4/2 = 2 și l_31 = −2/2 = −1; în blocul rămas, a_22 = 7 − 2 · 4 = −1, a_32 = −7 − (−1) · 4 = −3 și a_33 = −4 − (−1) · (−2) = −6. La k = 2, l_32 = −3/(−1) = 3 și a_33 = −6 − 3 · (−3) = 3. Ies D = diag(2, −1, 3) și L = [1 0 0; 2 1 0; −1 3 1]. d_2 este negativ, deci A nu este pozitiv definită, iar CHOL se oprește pe ea.',
        en: 'At k = 1, t keeps 4 and −2, and l_21 = 4/2 = 2 and l_31 = −2/2 = −1; in the remaining block, a_22 = 7 − 2 · 4 = −1, a_32 = −7 − (−1) · 4 = −3 and a_33 = −4 − (−1) · (−2) = −6. At k = 2, l_32 = −3/(−1) = 3 and a_33 = −6 − 3 · (−3) = 3. The result is D = diag(2, −1, 3) and L = [1 0 0; 2 1 0; −1 3 1]. d_2 is negative, so A is not positive definite, and CHOL stops on it.',
      },
      valori: { A: [[2, 4, -2], [4, 7, -7], [-2, -7, -4]] },
      final: 'gata',
    },
    {
      id: 'pozitiv-definita',
      titlu: { ro: 'pozitiv definită: legătura cu Cholesky', en: 'positive definite: the link with Cholesky' },
      explicatie: {
        ro: 'Ies D = diag(4, 4, 4) și L = [1 0 0; 0.5 1 0; 0.5 0.5 1]. Toate elementele de pe diagonala lui D sunt pozitive, deci A este pozitiv definită, iar L · diag(√4, √4, √4) = [2 0 0; 1 2 0; 1 1 2] este factorul pe care îl dă CHOL pentru aceeași matrice. Amândoi algoritmii fac 11 flopi, CHOL și 3 radicali.',
        en: 'The result is D = diag(4, 4, 4) and L = [1 0 0; 0.5 1 0; 0.5 0.5 1]. All the diagonal entries of D are positive, so A is positive definite, and L · diag(√4, √4, √4) = [2 0 0; 1 2 0; 1 1 2] is the factor that CHOL gives for the same matrix. Both algorithms take 11 flops, and CHOL also 3 square roots.',
      },
      valori: { A: [[4, 2, 2], [2, 5, 3], [2, 3, 6]] },
      final: 'gata',
    },
    {
      id: 'pivot-nul',
      titlu: { ro: 'pivot nul, deși A este nesingulară', en: 'zero pivot, although A is nonsingular' },
      explicatie: {
        ro: 'Submatricea lider A[1] = 0 este singulară, deci primul pivot este 0, iar l_21 = a_21/a_11 nu se poate calcula. A este totuși simetrică și nesingulară, cu determinantul −1. Nici interschimbarea liniilor 1 și 2 împreună cu a coloanelor 1 și 2, care ar păstra simetria, nu ajută: amândouă elementele diagonale sunt 0.',
        en: 'The leading submatrix A[1] = 0 is singular, so the first pivot is 0, and l_21 = a_21/a_11 cannot be computed. A is symmetric and nonsingular nonetheless, with determinant −1. Swapping rows 1 and 2 together with columns 1 and 2, which would keep the symmetry, does not help either: both diagonal entries are 0.',
      },
      valori: { A: [[0, 1], [1, 0]] },
      sursa: CARTE,
      final: 'eroare',
    },
    {
      id: 'nesimetrica',
      titlu: { ro: 'matrice nesimetrică', en: 'nonsymmetric matrix' },
      explicatie: {
        ro: 'Algoritmul citește doar triunghiul inferior, deci nu vede că a_12 = 1 diferă de a_21 = 4. Ajunge la capăt, fără niciun semnal, cu L = [1 0; 2 1] și D = diag(2, −1), dar LDLᵀ = [2 4; 4 7], nu A.',
        en: 'The algorithm reads only the lower triangle, so it does not see that a_12 = 1 differs from a_21 = 4. It runs to the end, with no signal, with L = [1 0; 2 1] and D = diag(2, −1), but LDLᵀ = [2 4; 4 7], not A.',
      },
      valori: { A: [[2, 1], [4, 7]] },
      final: 'altRezultat',
    },
    {
      id: 'singulara',
      titlu: { ro: 'zero în ultimul element al lui D', en: 'zero in the last entry of D' },
      explicatie: {
        ro: 'A[1] = 1 este nesingulară, deci algoritmul ajunge la capăt, cu L = [1 0; 2 1] și D = diag(1, 0): d_2 = 4 − 2 · 2 = 0. A = LDLᵀ, dar A este singulară, ca și D, deci un sistem cu ea nu are soluție unică.',
        en: 'A[1] = 1 is nonsingular, so the algorithm runs to the end, with L = [1 0; 2 1] and D = diag(1, 0): d_2 = 4 − 2 · 2 = 0. A = LDLᵀ, but A is singular, like D, so a system with it has no unique solution.',
      },
      valori: { A: [[1, 2], [2, 4]] },
      final: 'gata',
    },
    {
      id: 'pivot-mic',
      titlu: { ro: 'pivot foarte mic, cu 3 cifre', en: 'very small pivot, with 3 digits' },
      explicatie: {
        ro: 'l_21 = 1/10⁻⁴ = 10⁴, iar d_2 = 1 − 10⁴ = −9999 se rotunjește la −10⁴: elementul a_22 = 1 se pierde. Rularea se termină fără niciun semnal, dar elementul (2, 2) al lui LDLᵀ este 10⁸ · 10⁻⁴ − 10⁴ = 0, nu 1.',
        en: 'l_21 = 1/10⁻⁴ = 10⁴, and d_2 = 1 − 10⁴ = −9999 is rounded to −10⁴: the entry a_22 = 1 is lost. The run finishes with no signal, but the entry (2, 2) of LDLᵀ is 10⁸ · 10⁻⁴ − 10⁴ = 0, not 1.',
      },
      valori: { A: [[0.0001, 1], [1, 1]] },
      cifre: 3,
      final: 'altRezultat',
    },
  ],
  iesiri: ['A'],

  cost: { ro: 'n(n − 1)(2n + 5)/6 ≈ n³/3 flopi', en: 'n(n − 1)(2n + 5)/6 ≈ n³/3 flops' },
  estimare: ({ forme: { A: [n] } }) => (n * (n - 1) * (2 * n + 5)) / 6,

  forma: 'A = L D L^T, \\qquad D = M_{n-1} \\cdots M_1\\, A\\, M_1^T \\cdots M_{n-1}^T',
  etape: [
    {
      linii: [3, 5],
      tex: 't_i = a_{ik}, \\qquad l_{ik} = a_{ik} / a_{kk}, \\quad i = k+1 : n',
      text: { ro: 'coloana k de sub diagonală se salvează în t, apoi se împarte la pivot; t ține astfel și elementele liniei k de la dreapta pivotului, aceleași prin simetrie, iar elementele împărțite sunt coloana k a lui L', en: 'column k below the diagonal is saved in t, then divided by the pivot; t thus also holds the entries of row k to the right of the pivot, the same ones by symmetry, and the divided entries are column k of L' },
      notiuni: ['pivot'],
    },
    {
      linii: [6, 8],
      tex: 'a_{ij} \\leftarrow a_{ij} - l_{ik}\\, t_j, \\quad k < j \\le i \\le n',
      text: { ro: 'actualizarea blocului rămas, doar în triunghiul inferior; în forma matriceală, A ← M_k A M_kᵀ, o transformare de congruență, care păstrează simetria (M_k este matricea unitate cu elementele l_ik ale pasului k, cu semn schimbat, în coloana k)', en: 'the update of the remaining block, in the lower triangle only; in the matrix form, A ← M_k A M_kᵀ, a congruence transformation, which keeps the symmetry (M_k is the identity matrix with the entries l_ik of step k, with the sign changed, in column k)' },
      notiuni: ['congruenta', 'ite'],
    },
  ],
  notiuni: ['simetrica', 'ldlt', 'lider', 'diagonala', 'triunghiulara_unitate', 'stabilitate', 'memorie'],

  legaturi: [
    {
      cu: 'G',
      fel: 'structura',
      schimbare: {
        ro: 'M_k se aplică și la dreapta, transpusă, deci matricea rămâne simetrică, iar buclele trec doar prin triunghiul inferior, i ≥ j. Linia pivotului nu se mai citește: elementele ei sunt cele ale coloanei k, salvate în t înainte de împărțire.',
        en: 'M_k is also applied on the right, transposed, so the matrix stays symmetric, and the loops go only through the lower triangle, i ≥ j. The pivot row is no longer read: its entries are those of column k, saved in t before the division.',
      },
      castig: {
        ro: 'LDLT face n(n − 1)(2n + 5)/6 ≈ n³/3 flopi, iar G, n(n − 1)(4n + 1)/6 ≈ 2n³/3, dar LDLT are nevoie de un vector de lucru în plus, t. La n = 8 sunt 196 de flopi față de 308, iar la n = 2 amândoi fac 3. Dacă din A se păstrează doar triunghiul inferior, ajung n(n + 1)/2 locații și t. Nici LDLT, nici G nu pivotează, deci amândoi se opresc când un pivot a_kk, cu k < n, este 0 și pot pierde cifre când este mic față de elementele de sub el.',
        en: 'LDLT takes n(n − 1)(2n + 5)/6 ≈ n³/3 flops, and G n(n − 1)(4n + 1)/6 ≈ 2n³/3, but LDLT needs one more work vector, t. At n = 8 these are 196 flops against 308, and at n = 2 both take 3. If only the lower triangle of A is kept, n(n + 1)/2 locations and t are enough. Neither LDLT nor G pivots, so both stop when a pivot a_kk, with k < n, is 0, and can lose digits when it is small against the entries below it.',
      },
    },
    {
      cu: 'CHOL',
      fel: 'metoda',
      schimbare: {
        ro: 'Pivoții rămân într-un factor separat, D, și nu se extrag radicali. Pentru A pozitiv definită, factorul lui CHOL este L · diag(√d_1, ..., √d_n).',
        en: 'The pivots stay in a separate factor, D, and no square roots are taken. For A positive definite, the factor of CHOL is L · diag(√d_1, ..., √d_n).',
      },
      castig: {
        ro: 'LDLT face aceiași flopi ca CHOL, n(n − 1)(2n + 5)/6, fără cei n radicali, dar nu are un mesaj pentru o matrice simetrică ce nu este pozitiv definită. O astfel de matrice se recunoaște, în calcul exact, după un pivot negativ sau nul.',
        en: 'LDLT takes the same flops as CHOL, n(n − 1)(2n + 5)/6, without the n square roots, but it has no message for a symmetric matrix that is not positive definite. Such a matrix is recognized, in exact arithmetic, by a negative or zero pivot.',
      },
    },
  ],

  vederi,
  invariant,

  numpy: [
    '# NumPy nu are factorizarea L D L^T fara pivotare: se verifica A = L D L^T cu L, D luate din rezultat',
    'L = np.tril({A}, -1) + np.eye(len(A))',
    'D = np.diag(np.diag({A}))',
    dif('L @ D @ L.T', 'A'),
  ],
  verifica: (d) => {
    const F = matrice(d, 'A', 'stare')
    const L = inferior(F, false, true)
    const D = grila(F.n, F.n, (i, j) => (i === j ? la(F, i, i) : 0)).tablou
    return [reziduu({ ro: 'LDLᵀ față de A', en: 'LDLᵀ against A' }, produs(produs(L, D), transpusa(L)), matrice(d, 'A', 'intrari'))]
  },
  teste: {
    cost: { intrari: (n, r) => ({ A: gen.cuNatura('simetricaLider', [n, n], r) }), ordin: 3, exact: true },
    invariant: { intrari: (r) => ({ A: gen.cuNatura('simetricaLider', [5, 5], r) }), pasi: 4 },
    stricat: ['a_ij - a_ik t_j', 'a_ij + a_ik t_j'],
  },
}

export default fisa

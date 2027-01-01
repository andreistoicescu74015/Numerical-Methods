import { PIVOT_NUL } from '../../contraexemple'
import { inferior, produs, superior } from '../../motor/numeric'
import { matrice, reziduu } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { dif } from '../comun'
import { factorCrestere, factoriEliminare, invariantEliminare, matriceMk } from '../factori'
import type { Fisa } from '../fisa'
import * as gen from '../generatoare'
import { eliminare } from './_comun'

const ALGORITM: Sursa = { doc: 'slide', curs: 'III', titlu: 'Triangularizare prin eliminare gaussiana' }
const EXEMPLU: Sursa = { doc: 'slide', curs: 'III', titlu: 'Triangularizare prin eliminare gaussiana - exemplu' }
const STABILITATE: Sursa = { doc: 'carte', loc: 'secțiunea 2.8' }

const fisa: Fisa = {
  id: 'G',
  capitol: 'sisteme',
  grup: 'eliminare',
  ordine: 10,
  fel: 'direct',
  problema: 'triangularizare',
  titlu: { ro: 'G, eliminare gaussiană', en: 'G, Gaussian elimination' },
  nume: { ro: 'G', en: 'G' },
  rezumat: { ro: 'A = LU, fără pivotare', en: 'A = LU, without pivoting' },
  descriere: {
    ro: 'Aduce A la forma superior triunghiulară. La pasul k, din fiecare linie i de sub linia k se scade linia k înmulțită cu multiplicatorul μ_ik = a_ik / a_kk, ales ca elementul de sub pivotul a_kk să devină zero. Rezultatul U rămâne în triunghiul superior al lui A, iar multiplicatorii se păstrează sub diagonală, în locul zerourilor; cu ei, A = LU, unde L are 1 pe diagonală și multiplicatorii sub ea. În calcul exact, dacă A este nesingulară, și U este nesingulară; dacă A este singulară, u_nn iese 0.',
    en: 'Brings A to upper triangular form. At step k, row k times the multiplier μ_ik = a_ik / a_kk is subtracted from every row i below it, the multiplier being chosen so that the entry under the pivot a_kk becomes zero. The result U stays in the upper triangle of A, and the multipliers are kept below the diagonal, in place of the zeros; with them, A = LU, where L has ones on the diagonal and the multipliers below it. In exact arithmetic, if A is nonsingular, U is nonsingular too; if A is singular, u_nn comes out 0.',
  },
  precizie: {
    ro: 'Marginea erorilor de rotunjire crește odată cu elementele calculate în timpul eliminării, iar fără pivotare ele pot crește oricât de mult: un pivot mic față de elementele de sub el dă multiplicatori mari. Pentru A = [10⁻⁴ 1; 1 1], în calcul cu 3 cifre semnificative, multiplicatorul este 10⁴, iar u_22 = 1 − 10⁴ se rotunjește la −10⁴, deci elementul (2, 2) al lui LU este 0 în loc de 1.',
    en: 'The bound on the rounding errors grows with the entries computed during the elimination, and without pivoting they can grow arbitrarily large: a pivot that is small against the entries below it gives large multipliers. For A = [10⁻⁴ 1; 1 1], computed with 3 significant digits, the multiplier is 10⁴ and u_22 = 1 − 10⁴ is rounded to −10⁴, so the entry (2, 2) of LU is 0 instead of 1.',
  },
  alegere: {
    ro: 'Când pe fiecare linie sau pe fiecare coloană a lui A, |a_jj| depășește suma modulelor celorlalte elemente: în calcul exact, |u_ij| este cel mult dublul celui mai mare |a_ij|, chiar și fără pivotare.',
    en: 'When in every row or in every column of A, |a_jj| exceeds the sum of the absolute values of the other entries: in exact arithmetic, |u_ij| is at most twice the largest |a_ij|, even without pivoting.',
  },

  surse: [
    { ...ALGORITM, ce: 'pseudocod' },
    { ...ALGORITM, ce: 'teorie', pentru: { ro: 'Terminarea și nesingularitatea lui U', en: 'Completion and the nonsingularity of U' } },
    { doc: 'slide', curs: 'III', titlu: 'Factorizari LU rezultate din eliminarea gaussiana', ce: 'teorie', pentru: { ro: 'A = LU', en: 'A = LU' } },
    { ...STABILITATE, ce: 'teorie', pentru: { ro: 'Stabilitatea', en: 'Stability' } },
    { ...ALGORITM, ce: 'cost' },
  ],
  fataDeSursa: [
    {
      linii: [1, 1],
      text: {
        ro: 'Linie adăugată: declarația. În curs, antetul algoritmului spune în cuvinte că U se memorează în triunghiul superior al lui A, inclusiv diagonala, iar multiplicatorii în triunghiul inferior, pe pozițiile elementelor anulate.',
        en: 'Added line: the declaration. In the course, the header of the algorithm says in words that U is stored in the upper triangle of A, including the diagonal, and the multipliers in the lower triangle, at the positions of the annihilated entries.',
      },
    },
  ],

  sursa: `μ peste A
pentru k = 1 : n-1
    pentru i = k+1 : n
        a_ik ← μ_ik = a_ik / a_kk
    pentru j = k+1 : n
        pentru i = k+1 : n
            a_ij ← a_ij - μ_ik a_kj`,
  variabile: { A: { ro: 'U în triunghiul superior, cu diagonala; sub ea, multiplicatorii', en: 'U in the upper triangle, with the diagonal; below it, the multipliers' } },

  intrari: [{ nume: 'A', tip: 'matrice', descriere: { ro: 'n × n', en: 'n × n' }, ipoteze: [{ natura: 'lider', sursa: ALGORITM }] }],
  exemple: [
    {
      id: 'lider-nesingulare',
      titlu: { ro: 'submatrice lider nesingulare', en: 'nonsingular leading submatrices' },
      explicatie: {
        ro: 'det A[1] = 1 și det A[2] = −3, deci niciun pivot nu este 0. La pasul 1 pivotul este 1, cu multiplicatorii 2 și 1; la pasul 2 pivotul este −3, cu multiplicatorul 1/3. U iese [1 2 1; 0 −3 0; 0 0 1].',
        en: 'det A[1] = 1 and det A[2] = −3, so no pivot is 0. At step 1 the pivot is 1, with the multipliers 2 and 1; at step 2 the pivot is −3, with the multiplier 1/3. U comes out [1 2 1; 0 −3 0; 0 0 1].',
      },
      valori: { A: [[1, 2, 1], [2, 1, 2], [1, 1, 2]] },
      sursa: EXEMPLU,
      final: 'gata',
    },
    {
      id: 'pivot-nul',
      titlu: { ro: 'pivot nul, deși A este nesingulară', en: 'zero pivot, although A is nonsingular' },
      explicatie: {
        ro: 'Submatricea lider A[1] = 0 este singulară, deci pivotul de la pasul 1 este 0, iar algoritmul se oprește la împărțirea la el. A este totuși nesingulară, cu determinantul −3: GPP pe aceeași matrice merge până la capăt.',
        en: 'The leading submatrix A[1] = 0 is singular, so the pivot of step 1 is 0, and the algorithm stops at the division by it. A is nonsingular nonetheless, with determinant −3: GPP on the same matrix runs to the end.',
      },
      valori: { A: PIVOT_NUL },
      final: 'eroare',
    },
  ],
  iesiri: ['A'],

  cost: { ro: '≈ 2n³/3 flopi', en: '≈ 2n³/3 flops' },
  estimare: eliminare('A'),

  forma: 'M_{n-1} \\cdots M_2 M_1 A = U',
  etape: [
    {
      linii: [3, 4],
      tex: '\\mu_{ik} = a_{ik} / a_{kk}, \\quad i = k+1 : n',
      text: { ro: 'multiplicatorii pasului k: elementele de sub pivot împărțite la pivot', en: 'the multipliers of step k: the entries below the pivot divided by the pivot' },
      notiuni: ['pivot'],
    },
    {
      linii: [5, 7],
      tex: 'A(i,\\, k+1\\!:\\!n) \\leftarrow A(i,\\, k+1\\!:\\!n) - \\mu_{ik}\\, A(k,\\, k+1\\!:\\!n), \\quad i = k+1 : n',
      text: {
        ro: 'din orice linie de sub pivot se scade linia pivotului înmulțită cu multiplicatorul ei; în forma matriceală, A ← M_k A',
        en: 'from each row below the pivot, its multiplier times the pivot row is subtracted; in the matrix form, A ← M_k A',
      },
      notiuni: ['eliminare', 'ite'],
      matrice: matriceMk('A'),
    },
  ],
  notiuni: ['sistem_liniar', 'lider', 'factorizare', 'flop', 'stabilitate', 'stabilitate_inversa'],

  // GPP, LU, CHOL, QR si Gb vorbesc despre G, fiecare in fisa lui
  legaturi: [],

  vederi: factoriEliminare('A'),
  invariant: invariantEliminare('A', ALGORITM),
  urmarite: [factorCrestere('A', STABILITATE)],
  matriceRezultat: 'eliminare',

  numpy: [
    '# NumPy nu are LU fara pivotare: se verifica A = LU cu L, U luate din rezultat',
    'L = np.tril({A}, -1) + np.eye(len(A))',
    'U = np.triu({A})',
    dif('L @ U', 'A'),
  ],
  verifica: (d) => {
    const F = matrice(d, 'A', 'stare')
    return [reziduu({ ro: 'LU față de A, cu L unitate din multiplicatori', en: 'LU against A, with unit L from the multipliers' }, produs(inferior(F, false, true), superior(F, true)), matrice(d, 'A', 'intrari'))]
  },
  teste: {
    cost: { intrari: (n, r) => ({ A: gen.dominanta(n, r) }), ordin: 3 },
    invariant: { intrari: (r) => ({ A: gen.cuNatura('lider', [5, 5], r) }), pasi: 4 },
    stricat: ['a_ij - μ_ik a_kj', 'a_ij + μ_ik a_kj'],
  },
}

export default fisa

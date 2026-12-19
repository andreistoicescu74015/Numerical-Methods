import { PIVOT_NUL, PIVOT_NUL_TEXT } from '../../contraexemple'
import { inferior, produs, superior } from '../../motor/numeric'
import { matrice, reziduu } from '../../motor/verificare'
import { dif } from '../comun'
import * as gen from '../generatoare'
import type { Algoritm } from '../tipuri'
import { eliminare, LIDER } from './_comun'

const alg: Algoritm = {
  id: 'G',
  capitol: 'sisteme',
  grup: 'eliminare',
  ordine: 10,
  fel: 'direct',
  notiuni: ['sistem_liniar', 'eliminare', 'lider', 'pivot', 'factorizare', 'flop'],
  titlu: { ro: 'G, eliminare gaussiană', en: 'G, Gaussian elimination' },
  nume: { ro: 'G', en: 'G' },
  descriere: {
    ro: 'Aduce A la forma superior triunghiulară. La pasul k, din fiecare linie i de sub linia k se scade linia k înmulțită cu multiplicatorul μ_ik = a_ik / a_kk, ales ca elementul de sub pivotul a_kk să devină zero. Rezultatul U rămâne în triunghiul superior al lui A, iar multiplicatorii se păstrează sub diagonală, în locul zerourilor.',
    en: 'Brings A to upper triangular form. At step k, row k times the multiplier μ_ik = a_ik / a_kk is subtracted from every row i below it, the multiplier being chosen so that the entry under the pivot a_kk becomes zero. The result U stays in the upper triangle of A, and the multipliers are kept below the diagonal, in place of the zeros.',
  },
  origine: 'slide',
  curs: {
    ro: 'Curs III, slide-ul "Triangularizare prin eliminare gaussiana", Algoritmul G, rând cu rând. Exemplul este cel din slide-urile de dinainte și dă același rezultat.',
    en: 'Course III, slide "Triangularizare prin eliminare gaussiana", Algorithm G, line by line. The example is the one from the preceding slides and gives the same result.',
  },
  cost: { ro: '≈ 2n³/3 flopi', en: '≈ 2n³/3 flops' },
  estimare: eliminare('A'),
  forma: 'M_{n-1} \\cdots M_2 M_1 A = U',
  etape: [
    {
      linii: [3, 4],
      tex: '\\mu_{ik} = a_{ik} / a_{kk}, \\quad i = k+1 : n',
      text: { ro: 'multiplicatorii pasului k: elementele de sub pivot împărțite la pivot', en: 'the multipliers of step k: the entries below the pivot divided by the pivot' },
    },
    {
      linii: [5, 7],
      tex: 'A(i,\\, k+1\\!:\\!n) \\leftarrow A(i,\\, k+1\\!:\\!n) - \\mu_{ik}\\, A(k,\\, k+1\\!:\\!n), \\quad i = k+1 : n',
      text: {
        ro: 'din fiecare linie de sub pivot se scade linia pivotului înmulțită cu multiplicatorul ei; în forma matriceală, M_k este matricea care face aceste scăderi, A ← M_k A',
        en: 'the pivot row times its multiplier is subtracted from every row below the pivot; in the matrix form, M_k is the matrix that performs these subtractions, A ← M_k A',
      },
    },
  ],
  practic: {
    ro: 'Fără pivotare, un pivot nul oprește algoritmul chiar dacă A este nesingulară, iar un pivot mic strică rezultatul: în exemplul din curs, pivotul 10⁻⁴ și precizia mașinii 10⁻³ de pe slide (aici, calculul cu 3 cifre semnificative, vezi S_G) dau x_1 = 0 în loc de 1. De aceea în practică se folosește GPP. Algoritmul merge până la capăt exact când submatricele lider principale A[k], k = 1 : n-1, sunt nesingulare; teorema din curs adaugă că, dacă A este nesingulară, atunci și U este nesingulară. Cartea cursului (pagina 103) numește G numeric instabil, pentru că fără pivotare factorul de creștere γ poate fi oricât de mare.',
    en: 'Without pivoting, a zero pivot stops the algorithm even when A is nonsingular, and a small pivot ruins the result: in the course example, the pivot 10⁻⁴ and the machine precision 10⁻³ of the slide (here, the computation with 3 significant digits, see S_G) give x_1 = 0 instead of 1. This is why GPP is used in practice. The algorithm runs to the end exactly when the leading principal submatrices A[k], k = 1 : n-1, are nonsingular; the theorem of the course adds that, if A is nonsingular, then U is nonsingular too. The book of the course (page 103) calls G numerically unstable, because without pivoting the growth factor γ can be arbitrarily large.',
  },
  iesiri: ['A'],
  numpy: [
    '# NumPy nu are LU fara pivotare: se verifica A = LU cu L, U luate din rezultat',
    'L = np.tril({A}, -1) + np.eye(len(A))',
    'U = np.triu({A})',
    dif('L @ U', 'A'),
  ],
  sursa: `μ peste A
pentru k = 1 : n-1
    pentru i = k+1 : n
        a_ik ← μ_ik = a_ik / a_kk
    pentru j = k+1 : n
        pentru i = k+1 : n
            a_ij ← a_ij - μ_ik a_kj`,
  intrari: [{ nume: 'A', tip: 'matrice', exemplu: [[1, 2, 1], [2, 1, 2], [1, 1, 2]], descriere: LIDER, natura: 'lider' }],
  matriceRezultat: 'eliminare',
  invariant: 'eliminare',
  vederi: 'eliminare',
  perechi: ['GPP', 'LU', 'CHOL', 'QR'],
  contraexemple: [{ titlu: { ro: 'pivot nul, deși A este nesingulară', en: 'zero pivot, although A is nonsingular' }, explicatie: PIVOT_NUL_TEXT, valori: { A: PIVOT_NUL }, final: 'eroare' }],
  verifica: (d) => {
    const F = matrice(d, 'A', 'stare')
    return [reziduu({ ro: 'LU față de A, cu L unitate din multiplicatori', en: 'LU against A, with unit L from the multipliers' }, produs(inferior(F, false, true), superior(F, true)), matrice(d, 'A', 'intrari'))]
  },
  teste: {
    cost: { intrari: (n, r) => ({ A: gen.dominanta(n, r) }), ordin: 3 },
    invariant: { intrari: (r) => ({ A: gen.cuNatura('lider', [5, 5], r) }), pasi: 4 },
  },
}

export default alg

import { PIVOT_NUL, SINGULARA } from '../../contraexemple'
import { superior } from '../../motor/numeric'
import { citeste, matriceDin, scrie } from '../../motor/valori'
import { liniiDin, matrice, reziduu, vector } from '../../motor/verificare'
import { dif } from '../comun'
import * as gen from '../generatoare'
import type { Algoritm } from '../tipuri'
import { eliminare, ETAPE_GPP, SURSA_GPP } from './_comun'

const alg: Algoritm = {
  id: 'GPP',
  capitol: 'sisteme',
  grup: 'eliminare',
  ordine: 30,
  fel: 'direct',
  notiuni: ['eliminare', 'pivot', 'stabilitate', 'indici'],
  titlu: { ro: 'GPP, eliminare gaussiană cu pivotare parțială', en: 'GPP, Gaussian elimination with partial pivoting' },
  nume: { ro: 'GPP', en: 'GPP' },
  descriere: {
    ro: 'Eliminare gaussiană în care, la pasul k, pivotul este elementul cu cel mai mare modul din coloana k, de la diagonală în jos. Linia lui se interschimbă cu linia k, apoi eliminarea continuă ca în algoritmul G. Vectorul p reține ce linie a fost adusă la fiecare pas.',
    en: 'Gaussian elimination in which, at step k, the pivot is the entry with the largest absolute value in column k, on or below the diagonal. Its row is swapped with row k, then elimination goes on as in algorithm G. The vector p records which row was brought up at each step.',
  },
  origine: 'slide',
  curs: {
    ro: 'Curs III, slide-ul "Algoritmul GPP - Eliminare gaussiana cu pivotare partiala", rând cu rând; la egalitate se alege cel mai mic indice, ca pe slide. Exemplul este cel lucrat pe slide-urile "Eliminarea Gaussiana cu Pivotare Partiala - exemplu": la pasul 1 pivotul este 2, din linia 3, cu multiplicatorii 0.5 și 0.005; la pasul 2 pivotul rămâne pe loc, iar U iese [2 0 1; 0 2 −0.5; 0 0 1.245], cu p = (3, 2).',
    en: 'Course III, slide "Algoritmul GPP - Eliminare gaussiana cu pivotare partiala", line by line; on ties the smallest index is chosen, as on the slide. The example is the one worked on the slides "Eliminarea Gaussiana cu Pivotare Partiala - exemplu": at step 1 the pivot is 2, from row 3, with multipliers 0.5 and 0.005; at step 2 the pivot stays in place, and U comes out [2 0 1; 0 2 −0.5; 0 0 1.245], with p = (3, 2).',
  },
  cost: { ro: '≈ 2n³/3 flopi plus ≈ n²/2 comparații nenumărate ca flopi', en: '≈ 2n³/3 flops plus ≈ n²/2 comparisons not counted as flops' },
  estimare: eliminare('A'),
  forma: 'M_{n-1} P_{n-1} \\cdots M_1 P_1 A = U',
  etape: ETAPE_GPP,
  practic: {
    ro: 'Pivotul fiind cel mai mare din coloană, toți multiplicatorii au modulul cel mult 1; cartea cursului numește GPP "practic stabil". Teorema din curs: dacă A este nesingulară, GPP se execută complet și U iese nesingulară. numpy.linalg.solve rezolvă sistemul tot prin eliminare cu pivotare parțială.',
    en: 'Since the pivot is the largest in its column, all multipliers have absolute value at most 1; the book of the course calls GPP "stable in practice". The theorem of the course: if A is nonsingular, GPP runs to completion and U comes out nonsingular. numpy.linalg.solve also solves the system by elimination with partial pivoting.',
  },
  iesiri: ['A', 'p'],
  numpy: [
    '# det(A) = (-1)^(numarul de interschimbari) * produsul diagonalei lui U',
    'semn = (-1) ** np.count_nonzero({p} != np.arange(len({p})))',
    'print("np.linalg.det(A) =", np.linalg.det(A))',
    dif('semn * np.prod(np.diag({A}))', 'np.linalg.det(A)'),
  ],
  sursa: `μ peste A
fie p[n-1]
${SURSA_GPP}`,
  intrari: [{ nume: 'A', tip: 'matrice', exemplu: [[0.01, 1, 1], [1, 2, 0], [2, 0, 1]], descriere: { ro: 'n × n, nesingulară', en: 'n × n, nonsingular' }, natura: 'nesingulara' }],
  matriceRezultat: 'eliminare',
  invariant: 'eliminarePP',
  vederi: 'eliminarePP',
  perechi: ['G', 'LU'],
  contraexemple: [
    {
      titlu: { ro: 'matricea care oprește G', en: 'the matrix that stops G' },
      explicatie: {
        ro: 'Aceeași matrice pe care G nu o poate triangulariza (pivotul de la pasul 1 este 0). GPP aduce în locul lui cel mai mare element din coloană și merge până la capăt, cum spune teorema de pe slide-ul "Eliminare gaussiana cu pivotare partiala", de după algoritm: dacă A este nesingulară, GPP se execută complet.',
        en: 'The same matrix that G cannot triangularize (the pivot of step 1 is 0). GPP brings the largest entry of the column in its place and runs to the end, as the theorem on the slide "Eliminare gaussiana cu pivotare partiala", after the algorithm, says: if A is nonsingular, GPP runs to completion.',
      },
      valori: { A: PIVOT_NUL },
      final: 'gata',
    },
    {
      titlu: { ro: 'matrice singulară', en: 'singular matrix' },
      explicatie: {
        ro: 'A este singulară (linia 2 este dublul liniei 1). GPP merge până la capăt, dar U iese cu u_33 = 0: teorema cere A nesingulară ca U să fie nesingulară, iar sistemul Ax = b nu are soluție unică.',
        en: 'A is singular (row 2 is twice row 1). GPP runs to the end, but U comes out with u_33 = 0: the theorem needs A nonsingular for U to be nonsingular, and the system Ax = b has no unique solution.',
      },
      valori: { A: SINGULARA },
      final: 'gata',
    },
  ],
  verifica: (d) => {
    // U = M_{n-1} P_{n-1} ... M_1 P_1 A, cu P_k din p si M_k din multiplicatorii coloanei k
    const F = matrice(d, 'A', 'stare')
    const p = vector(d, 'p', 'stare')
    const n = F.n
    const T = matriceDin(liniiDin(matrice(d, 'A', 'intrari')))
    for (let k = 1; k <= n - 1; k++) {
      const ik = p.d[k - 1]
      for (let j = 1; j <= n; j++) {
        const a = citeste(T, k, j)
        scrie(T, citeste(T, ik, j), k, j)
        scrie(T, a, ik, j)
      }
      for (let i = k + 1; i <= n; i++) for (let j = 1; j <= n; j++) scrie(T, citeste(T, i, j) - citeste(F, i, k) * citeste(T, k, j), i, j)
    }
    return [reziduu({ ro: 'U față de M_(n-1) P_(n-1) ··· M_1 P_1 A', en: 'U against M_(n-1) P_(n-1) ··· M_1 P_1 A' }, superior(F, true), T)]
  },
  teste: {
    cost: { intrari: (n, r) => ({ A: gen.aleatoare(n, n, r) }), ordin: 3 },
    invariant: { intrari: (r) => ({ A: gen.cuNatura('nesingulara', [5, 5], r) }), pasi: 4 },
  },
}

export default alg

import { PIVOT_NUL, SINGULARA } from '../../contraexemple'
import { superior } from '../../motor/numeric'
import { citeste, matriceDin, scrie } from '../../motor/valori'
import { liniiDin, matrice, reziduu, vector } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { dif } from '../comun'
import { factoriEliminare, invariantEliminare, matriceMk, matricePk } from '../factori'
import type { Fisa } from '../fisa'
import * as gen from '../generatoare'
import { eliminare, SURSA_GPP } from './_comun'

const ALGORITM: Sursa = { doc: 'slide', curs: 'III', titlu: 'Algoritmul GPP - Eliminare gaussiana cu pivotare partiala' }
const TEOREMA: Sursa = { doc: 'slide', curs: 'III', titlu: 'Eliminare gaussiana cu pivotare partiala' }
const EXEMPLU: Sursa = { doc: 'slide', curs: 'III', titlu: 'Eliminarea Gaussiana cu Pivotare Partiala - exemplu' }
const STABILITATE: Sursa = { doc: 'carte', loc: 'secțiunea 2.8' }

const maxModul = (d: number[]): number => d.reduce((m, x) => Math.max(m, Math.abs(x)), 0)

const fisa: Fisa = {
  id: 'GPP',
  capitol: 'sisteme',
  grup: 'eliminare',
  ordine: 30,
  fel: 'direct',
  problema: 'triangularizare',
  titlu: { ro: 'GPP, eliminare gaussiană cu pivotare parțială', en: 'GPP, Gaussian elimination with partial pivoting' },
  nume: { ro: 'GPP', en: 'GPP' },
  rezumat: { ro: 'PA = LU, cu cel mai mare pivot din coloană', en: 'PA = LU, with the largest pivot in the column' },
  descriere: {
    ro: 'Eliminare gaussiană în care, la pasul k, pivotul este elementul cu cel mai mare modul din coloana k, de la diagonală în jos. Linia lui se interschimbă cu linia k, apoi eliminarea continuă ca în algoritmul G. Vectorul p reține ce linie a fost adusă la fiecare pas.',
    en: 'Gaussian elimination in which, at step k, the pivot is the entry with the largest absolute value in column k, on or below the diagonal. Its row is swapped with row k, then elimination goes on as in algorithm G. The vector p records which row was brought up at each step.',
  },
  precizie: {
    ro: 'În dublă precizie, un pivot calculat poate ieși 0 și la o matrice nesingulară foarte apropiată de una singulară, iar algoritmul se oprește la împărțire. Elementele cresc de cel mult 2ⁿ⁻¹ ori, margine atinsă doar pe matrice construite anume; în cele mai multe cazuri uzuale cresc puțin (de cel mult 22 de ori la 60 de matrice de ordinul 100 cu elemente uniforme în [−1, 1]).',
    en: 'In double precision a computed pivot can come out 0 also for a nonsingular matrix very close to a singular one, and the algorithm stops at the division. The entries grow at most 2ⁿ⁻¹ times, a bound reached only on matrices built for it; in most usual cases they grow little (at most 22 times on 60 matrices of order 100 with uniform entries in [−1, 1]).',
  },
  echivalent: [
    {
      apel: 'scipy.linalg.lu_factor(A)',
      diferenta: {
        ro: 'L și U stau tot într-un singur tablou, dar multiplicatorii sunt mutați odată cu liniile lor, iar liniile aduse la pivot sunt numerotate de la 0.',
        en: 'L and U also share a single array, but the multipliers are moved together with their rows, and the rows brought to the pivot are numbered from 0.',
      },
    },
  ],

  surse: [
    { ...ALGORITM, ce: 'pseudocod' },
    { ...TEOREMA, ce: 'teorie', pentru: { ro: 'Terminarea pe o matrice nesingulară', en: 'Completion on a nonsingular matrix' } },
    { ...STABILITATE, ce: 'teorie', pentru: { ro: 'Stabilitatea', en: 'Stability' } },
    { ...TEOREMA, ce: 'cost' },
  ],
  fataDeSursa: [
    {
      linii: [1, 2],
      text: {
        ro: 'Linii adăugate: cele două declarații. În curs, antetul algoritmului spune în cuvinte că multiplicatorii se memorează în triunghiul inferior al lui A, iar indicii liniilor aduse la pivot, în vectorul p, de lungime n − 1.',
        en: 'Added lines: the two declarations. In the course, the header of the algorithm says in words that the multipliers are stored in the lower triangle of A, and the indices of the rows brought to the pivot, in the vector p, of length n − 1.',
      },
    },
    {
      text: {
        ro: 'În curs, la pasul 1 al exemplului, scrie "Se determina elementul cu modul maxim din coloana 1, i.e. a_13⁽¹⁾ = 2"; corect este a_31⁽¹⁾ = 2.',
        en: 'In the course, at step 1 of the example, it says "Se determina elementul cu modul maxim din coloana 1, i.e. a_13⁽¹⁾ = 2" (the entry with the largest absolute value in column 1 is found); the correct name is a_31⁽¹⁾ = 2.',
      },
      greseala: EXEMPLU,
    },
  ],

  sursa: `μ peste A
fie p[n-1]
${SURSA_GPP}`,
  variabile: {
    A: { ro: 'U în triunghiul superior, cu diagonala; sub ea, multiplicatorii', en: 'U in the upper triangle, with the diagonal; below it, the multipliers' },
    p: { ro: 'p_k este linia adusă pe locul k la pasul k; k, dacă nu s-a schimbat nimic', en: 'p_k is the row brought to place k at step k; k, when nothing was swapped' },
    i_k: { ro: 'linia celui mai mare element, în modul, din coloana k, de la diagonală în jos', en: 'the row of the largest entry, in absolute value, of column k, on or below the diagonal' },
  },

  intrari: [{ nume: 'A', tip: 'matrice', descriere: { ro: 'n × n', en: 'n × n' }, ipoteze: [{ natura: 'nesingulara', sursa: TEOREMA }] }],
  exemple: [
    {
      id: 'pivot-linia-3',
      titlu: { ro: 'pivotul adus din linia 3', en: 'the pivot brought from row 3' },
      explicatie: {
        ro: 'La pasul 1 pivotul este 2, din linia 3, iar multiplicatorii sunt 0.5 și 0.005. La pasul 2 pivotul rămâne pe loc, cu multiplicatorul 0.5. U iese [2 0 1; 0 2 −0.5; 0 0 1.245], cu p = (3, 2).',
        en: 'At step 1 the pivot is 2, from row 3, and the multipliers are 0.5 and 0.005. At step 2 the pivot stays in place, with the multiplier 0.5. U comes out [2 0 1; 0 2 −0.5; 0 0 1.245], with p = (3, 2).',
      },
      valori: { A: [[0.01, 1, 1], [1, 2, 0], [2, 0, 1]] },
      sursa: EXEMPLU,
      final: 'gata',
    },
    {
      id: 'opreste-G',
      titlu: { ro: 'matricea care oprește G', en: 'the matrix that stops G' },
      explicatie: {
        ro: 'Aceeași matrice pe care G nu o poate triangulariza, pentru că pivotul de la pasul 1 este 0. GPP aduce în locul lui cel mai mare element în modul din coloană și merge până la capăt; în calcul exact, așa se întâmplă la orice matrice nesingulară.',
        en: 'The same matrix that G cannot triangularize, because the pivot of step 1 is 0. GPP brings the entry of the column with the largest absolute value in its place and runs to the end; in exact arithmetic this happens on any nonsingular matrix.',
      },
      valori: { A: PIVOT_NUL },
      final: 'gata',
    },
    {
      id: 'singulara',
      titlu: { ro: 'matrice singulară', en: 'singular matrix' },
      explicatie: {
        ro: 'Linia 2 este dublul liniei 1. GPP merge până la capăt, dar U iese cu u_33 = 0, deci singulară, iar sistemul Ax = b nu are soluție unică.',
        en: 'Row 2 is twice row 1. GPP runs to the end, but U comes out with u_33 = 0, hence singular, and the system Ax = b has no unique solution.',
      },
      valori: { A: SINGULARA },
      final: 'gata',
    },
    {
      id: 'coloana-nula',
      titlu: { ro: 'singulară, cu o coloană nulă', en: 'singular, with a zero column' },
      explicatie: {
        ro: 'În prima coloană nu există niciun pivot nenul de adus: multiplicatorii ar fi 0 / 0, iar algoritmul se oprește la împărțire.',
        en: 'The first column has no nonzero pivot to bring up: the multipliers would be 0 / 0, and the algorithm stops at the division.',
      },
      valori: { A: [[0, 1, 1], [0, 2, 1], [0, 1, 3]] },
      final: 'eroare',
    },
    {
      id: 'aproape-singulara',
      titlu: { ro: 'nesingulară, foarte aproape de una singulară', en: 'nonsingular, very close to a singular one' },
      explicatie: {
        ro: 'În dublă precizie 1/3 se păstrează rotunjit, puțin mai mic, deci determinantul este −2⁻⁵⁴, nu 0. La pasul 1, scăderea lasă două zerouri în coloana 2 (1/3 − 1/3 · 1), așa că la pasul 2 nu mai există un pivot nenul, iar algoritmul se oprește la împărțire. În calcul exact ar ajunge la capăt.',
        en: 'In double precision 1/3 is stored rounded, slightly smaller, so the determinant is −2⁻⁵⁴, not 0. At step 1 the subtraction leaves two zeros in column 2 (1/3 − 1/3 · 1), so at step 2 there is no nonzero pivot left and the algorithm stops at the division. In exact arithmetic it would run to the end.',
      },
      valori: { A: [[3, 1, 0], [1, 1 / 3, 1], [1, 1 / 3, 2]] },
      final: 'eroare',
    },
  ],
  iesiri: ['A', 'p'],

  cost: { ro: '≈ 2n³/3 flopi plus ≈ n²/2 comparații nenumărate ca flopi', en: '≈ 2n³/3 flops plus ≈ n²/2 comparisons not counted as flops' },
  estimare: eliminare('A'),

  forma: 'M_{n-1} P_{n-1} \\cdots M_1 P_1 A = U',
  etape: [
    {
      linii: [4, 5],
      tex: '|a_{i_k k}| = \\max_{i = k:n} |a_{ik}|',
      text: { ro: 'alegerea pivotului în coloana k, de la diagonală în jos; la egalitate se ia linia cu indicele cel mai mic; p_k reține linia lui', en: 'choosing the pivot in column k, on or below the diagonal; on ties the row with the smallest index is taken; p_k records its row' },
      notiuni: ['pivot'],
    },
    {
      linii: [6, 7],
      tex: 'A \\leftarrow P_k A',
      text: {
        ro: 'liniile k și i_k se interschimbă de la coloana k încolo; multiplicatorii din coloanele dinainte rămân pe loc, de aceea în PA = LU coloana k a lui L este cea a multiplicatorilor pasului k, permutată de interschimbările următoare',
        en: 'rows k and i_k are swapped from column k onwards; the multipliers of the earlier columns stay in place, which is why in PA = LU column k of L is that of the multipliers of step k, permuted by the later swaps',
      },
      matrice: matricePk('A', 'p'),
    },
    {
      linii: [8, 9],
      tex: '\\mu_{ik} = a_{ik} / a_{kk}, \\quad i = k+1 : n',
      text: { ro: 'multiplicatorii pasului k; după pivotare toți au modulul cel mult 1', en: 'the multipliers of step k; after pivoting they all have absolute value at most 1' },
      notiuni: ['stabilitate'],
    },
    {
      linii: [10, 12],
      tex: 'A \\leftarrow M_k A',
      text: {
        ro: 'din fiecare linie de sub pivot se scade linia pivotului înmulțită cu multiplicatorul ei',
        en: 'from every row below the pivot, the pivot row times the multiplier of that row is subtracted',
      },
      notiuni: ['eliminare'],
      matrice: matriceMk('A'),
    },
  ],
  notiuni: ['indici', 'stabilitate_inversa'],

  legaturi: [
    {
      cu: 'G',
      fel: 'metoda',
      schimbare: {
        ro: 'Înaintea eliminării, la fiecare pas, linia celui mai mare element în modul din coloană se aduce pe locul pivotului.',
        en: 'Before the elimination, at every step, the row of the entry with the largest absolute value in the column is brought to the place of the pivot.',
      },
      castig: {
        ro: 'În calcul exact merge până la capăt pe orice matrice nesingulară, cu U nesingulară, iar multiplicatorii rămân cel mult 1 în modul; este alegerea obișnuită pentru o matrice fără structură. Flopii sunt aceiași; se adaugă ≈ n²/2 comparații.',
        en: 'In exact arithmetic it runs to the end on any nonsingular matrix, with U nonsingular, and the multipliers stay at most 1 in absolute value; it is the usual choice for a matrix with no structure. The flops are the same; ≈ n²/2 comparisons are added.',
      },
    },
  ],

  vederi: factoriEliminare('A', 'p'),
  invariant: invariantEliminare('A', ALGORITM, 'p'),
  urmarite: [
    {
      nume: '\\max_{i,j} |a^{(k)}_{ij}| \\,/\\, \\max_{i,j} |a_{ij}|',
      text: {
        ro: 'de câte ori a ajuns cel mai mare element în modul mai mare decât la început; maximul curbei este factorul de creștere γ. Marginea erorilor de rotunjire ale eliminării este proporțională cu γ, iar cu pivotare parțială γ este cel mult 2ⁿ⁻¹.',
        en: 'how many times larger the largest entry in absolute value has become than at the start; the maximum of the curve is the growth factor γ. The bound on the rounding errors of the elimination is proportional to γ, and with partial pivoting γ is at most 2ⁿ⁻¹.',
      },
      sursa: STABILITATE,
      valoare: (m) => {
        const A = m.stare.A
        const A0 = m.intrari.A
        if (typeof A0 !== 'object' || A.tip !== 'matrice') return null
        const mult = m.pastrate('A')
        const curenta = A.d.filter((_, k) => !mult.has(`${Math.floor(k / A.n) + 1}:${(k % A.n) + 1}`))
        const start = maxModul(A0.d)
        return start === 0 ? null : maxModul(curenta) / start
      },
    },
  ],
  matriceRezultat: 'eliminare',

  numpy: [
    '# det(A) = (-1)^(numarul de interschimbari) * produsul diagonalei lui U',
    'semn = (-1) ** np.count_nonzero({p} != np.arange(len({p})))',
    'print("np.linalg.det(A) =", np.linalg.det(A))',
    dif('semn * np.prod(np.diag({A}))', 'np.linalg.det(A)'),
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
    stricat: ['a_ij - μ_ik a_kj', 'a_ij + μ_ik a_kj'],
  },
}

export default fisa

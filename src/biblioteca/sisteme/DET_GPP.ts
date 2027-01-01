import { normaMax } from '../../motor/numeric'
import { vectorDin } from '../../motor/valori'
import { liniiDin, matrice, vector, type Verificare } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { dif } from '../comun'
import { factoriEliminare, la, vector as vectorulDin } from '../factori'
import type { Fisa } from '../fisa'
import * as gen from '../generatoare'
import GPP from './GPP'

// formula si algoritmul sunt pe doua slide-uri cu acelasi titlu
const ALGORITM: Sursa = { doc: 'slide', curs: 'III', titlu: 'Calculul determinantului' }
const ALGORITMUL_GPP: Sursa = { doc: 'slide', curs: 'III', titlu: 'Algoritmul GPP - Eliminare gaussiana cu pivotare partiala' }
const TEOREMA_GPP: Sursa = { doc: 'slide', curs: 'III', titlu: 'Eliminare gaussiana cu pivotare partiala' }
const EXEMPLU_GPP: Sursa = { doc: 'slide', curs: 'III', titlu: 'Eliminarea Gaussiana cu Pivotare Partiala - exemplu' }

const [P, L, U] = factoriEliminare('U', 'p', undefined, 'A')

// Determinantul recalculat pe alta cale: eliminare cu pivotare completa, cu semnul schimbat la fiecare interschimbare.
function determinant(linii: number[][]): number {
  const T = linii.map((l) => [...l])
  let det = 1
  for (let k = 0; k < T.length; k++) {
    let [i, j] = [k, k]
    for (let r = k; r < T.length; r++) for (let c = k; c < T.length; c++) if (Math.abs(T[r][c]) > Math.abs(T[i][j])) [i, j] = [r, c]
    if (T[i][j] === 0) return 0
    ;[T[k], T[i]] = [T[i], T[k]]
    for (const l of T) [l[k], l[j]] = [l[j], l[k]]
    det *= T[k][k] * (i === k ? 1 : -1) * (j === k ? 1 : -1)
    for (let r = k + 1; r < T.length; r++) {
      const m = T[r][k] / T[k][k]
      T[r] = T[r].map((x, c) => x - m * T[k][c])
    }
  }
  return det
}

// x impartit pe rand la fiecare factor. Catul dupa cativa factori poate iesi din domeniu si cand x si rezultatul sunt in
// el, deci se tine ca m · 2^e, cu |m| de ordinul lui 1.
function impartit(x: number, factori: number[]): number {
  if (x === 0) return 0
  const desparte = (y: number): [number, number] => {
    const e = Math.min(Math.floor(Math.log2(Math.abs(y))), 1023)
    return [y / 2 ** e, e]
  }
  let [m, e] = desparte(x)
  for (const f of factori) {
    const [mf, ef] = desparte(f)
    const [cat, ec] = desparte(m / mf)
    m = cat
    e += ec - ef
  }
  return m * 2 ** e
}

const fisa: Fisa = {
  id: 'DET_GPP',
  capitol: 'sisteme',
  grup: 'inverse',
  ordine: 30,
  fel: 'direct',
  problema: 'determinant',
  titlu: { ro: 'DET_GPP, determinantul cu GPP', en: 'DET_GPP, the determinant with GPP' },
  nume: { ro: 'DET_GPP', en: 'DET_GPP' },
  rezumat: { ro: 'det A, din pivoții lui GPP', en: 'det A, from the pivots of GPP' },
  descriere: {
    ro: 'Calculează determinantul lui A. Triangularizează A cu GPP, înmulțește elementele de pe diagonala lui U, apoi schimbă semnul produsului o dată pentru fiecare pas la care GPP a interschimbat două linii diferite (p_k ≠ k). Scăderile de linii din eliminare nu schimbă determinantul, iar fiecare interschimbare a două linii îi schimbă semnul.',
    en: 'Computes the determinant of A. It triangularizes A with GPP, multiplies the entries on the diagonal of U, then changes the sign of the product once for every step at which GPP swapped two different rows (p_k ≠ k). The row subtractions of the elimination do not change the determinant, and every swap of two rows changes its sign.',
  },
  precizie: {
    ro: 'În dublă precizie produsul pivoților, chiar și doar al primilor, poate ieși din domeniul numerelor reprezentabile, deși A este nesingulară: pentru diag(10⁻²⁰⁰, 10⁻²⁰⁰) determinantul, 10⁻⁴⁰⁰, iese 0, iar pentru diag(10²⁰⁰, 10²⁰⁰, 10⁻²⁰⁰), cu determinantul 10²⁰⁰, algoritmul se oprește la înmulțire. Dacă niciun pivot nu este 0, depășirea se evită adunând logaritmii modulelor pivoților și ținând semnul separat.',
    en: 'In double precision the product of the pivots, even of only the first ones, can leave the range of representable numbers, although A is nonsingular: for diag(10⁻²⁰⁰, 10⁻²⁰⁰) the determinant, 10⁻⁴⁰⁰, comes out 0, and for diag(10²⁰⁰, 10²⁰⁰, 10⁻²⁰⁰), whose determinant is 10²⁰⁰, the algorithm stops at the multiplication. If no pivot is 0, overflow and underflow are avoided by adding the logarithms of the absolute values of the pivots and keeping the sign separately.',
  },
  echivalent: [
    {
      apel: 'numpy.linalg.det(A)',
      diferenta: {
        ro: 'Folosește tot o factorizare cu pivotare parțială, dar nu se oprește la un pivot nul: întoarce 0. Pentru diag(10²⁰⁰, 10²⁰⁰, 10⁻²⁰⁰) dă ≈ 10²⁰⁰, iar când determinantul însuși depășește, întoarce inf, cu un avertisment.',
        en: 'It also uses a factorization with partial pivoting, but does not stop at a zero pivot: it returns 0. For diag(10²⁰⁰, 10²⁰⁰, 10⁻²⁰⁰) it gives ≈ 10²⁰⁰, and when the determinant itself overflows, it returns inf, with a warning.',
      },
    },
    {
      apel: 'numpy.linalg.slogdet(A)',
      diferenta: {
        ro: 'Întoarce semnul determinantului și logaritmul natural al modulului lui, deci nu depășește: pentru diag(10⁻²⁰⁰, 10⁻²⁰⁰) dă 1 și ≈ −921.',
        en: 'It returns the sign of the determinant and the natural logarithm of its absolute value, so it does not overflow: for diag(10⁻²⁰⁰, 10⁻²⁰⁰) it gives 1 and ≈ −921.',
      },
    },
  ],

  surse: [
    { ...ALGORITM, ce: 'pseudocod' },
    { ...ALGORITM, ce: 'teorie', pentru: { ro: 'Formula', en: 'The formula' } },
    { ...ALGORITMUL_GPP, ce: 'teorie', pentru: { ro: 'Triangularizarea', en: 'The triangularization' } },
    { doc: 'carte', loc: 'Observația 2.1', ce: 'teorie', pentru: { ro: 'Pasul cu pivotul nul', en: 'The step with a zero pivot' } },
    { ...ALGORITM, ce: 'cost' },
  ],
  fataDeSursa: [
    {
      linii: [1, 1],
      text: {
        ro: 'În curs, apelul este [M, U, p] = GPP(A), cu multiplicatorii M separați de U. Aici GPP întoarce o singură matrice, cu U în triunghiul superior și multiplicatorii sub diagonală; din ea se citește doar diagonala.',
        en: 'In the course, the call is [M, U, p] = GPP(A), with the multipliers M separate from U. Here GPP returns a single matrix, with U in the upper triangle and the multipliers below the diagonal; only its diagonal is read.',
      },
    },
    {
      greseala: {
        loc: ALGORITM,
        scrie: {
          ro: 'În curs, algoritmul DET_GPP primește orice matrice pătrată A; lipsește condiția ca A să fie nesingulară.',
          en: 'In the course, algorithm DET_GPP takes any square matrix A; the condition that A is nonsingular is missing.',
        },
        corect: {
          ro: 'GPP, pe care îl apelează DET_GPP, cere A nesingulară: pe A = [0 1; 0 2] ar împărți 0 la 0, deși det A = 0.',
          en: 'GPP, which DET_GPP calls, requires A nonsingular: on A = [0 1; 0 2] it would divide 0 by 0, although det A = 0.',
        },
      },
    },
    {
      greseala: {
        loc: { doc: 'carte', loc: 'Algoritmul 2.12' },
        scrie: {
          ro: 'În cartea cursului, algoritmul DET_GPP primește orice matrice pătrată A; lipsește condiția ca A să fie nesingulară.',
          en: 'In the course book, algorithm DET_GPP takes any square matrix A; the condition that A is nonsingular is missing.',
        },
        corect: {
          ro: 'Pe o matrice singulară GPP se poate opri la un pivot nul. În calcul exact, DET_GPP dă 0 pe orice matrice singulară dacă GPP sare pașii la care pivotul este 0.',
          en: 'On a singular matrix GPP can stop at a zero pivot. In exact arithmetic, DET_GPP gives 0 on every singular matrix if GPP skips the steps at which the pivot is 0.',
        },
      },
    },
    {
      greseala: {
        loc: { doc: 'laborator', nr: 3, loc: 'Algoritmul 3.10' },
        scrie: {
          ro: 'În laborator, algoritmul DET primește orice matrice pătrată A; lipsește condiția ca A să fie nesingulară.',
          en: 'In the laboratory, algorithm DET takes any square matrix A; the condition that A is nonsingular is missing.',
        },
        corect: {
          ro: 'Algoritmul DET apelează GPP, care pe unele matrice singulare, ca A = [0 1; 0 2], ar împărți 0 la 0.',
          en: 'Algorithm DET calls GPP, which on some singular matrices, such as A = [0 1; 0 2], would divide 0 by 0.',
        },
      },
    },
    {
      greseala: {
        loc: { doc: 'laborator', nr: 3, loc: 'secțiunea 3.2.5' },
        scrie: {
          ro: '"Algoritmii de eliminare gaussiană cu pivotare GPP și GCP sunt utili pentru un calcul eficient al determinantului unei matrice".',
          en: '"Algoritmii de eliminare gaussiană cu pivotare GPP și GCP sunt utili pentru un calcul eficient al determinantului unei matrice" (the algorithms of Gaussian elimination with pivoting GPP and GCP are useful for computing the determinant of a matrix efficiently).',
        },
        corect: {
          ro: 'Algoritmul eliminării gaussiene cu pivotare completă se numește GPC.',
          en: 'The algorithm of Gaussian elimination with complete pivoting is called GPC.',
        },
      },
    },
  ],

  sursa: `[U, p] ← GPP(A)
det ← 1
pentru k = 1 : n
    det ← det · u_kk
pentru k = 1 : n-1
    dacă p_k ≠ k atunci
        det ← -det`,
  variabile: {
    U: { ro: 'matricea întoarsă de GPP: factorul U în triunghiul superior, cu diagonala, iar sub ea multiplicatorii', en: 'the matrix returned by GPP: the factor U in the upper triangle, with the diagonal, and the multipliers below it' },
    p: GPP.variabile.p,
    det: { ro: 'determinantul lui A; până la ultima buclă, produsul primilor k pivoți, fără semnul interschimbărilor', en: 'the determinant of A; until the last loop, the product of the first k pivots, without the sign of the swaps' },
  },

  intrari: [{ nume: 'A', tip: 'matrice', descriere: { ro: 'n × n', en: 'n × n' }, ipoteze: [{ natura: 'nesingulara', sursa: TEOREMA_GPP }] }],
  exemple: [
    {
      id: 'o-interschimbare',
      titlu: { ro: 'o singură interschimbare: semnul se schimbă', en: 'a single swap: the sign changes' },
      explicatie: {
        ro: 'GPP dă U cu diagonala (2, 2, 1.245) și p = (3, 2): la pasul 1 a interschimbat liniile 1 și 3, iar la pasul 2 nimic. Produsul diagonalei este 4.98, iar singura interschimbare îi schimbă semnul: det A = −4.98. Sunt 16 flopi, 13 în GPP și 3 înmulțiri.',
        en: 'GPP gives U with the diagonal (2, 2, 1.245) and p = (3, 2): at step 1 it swapped rows 1 and 3, and at step 2 nothing. The product of the diagonal is 4.98, and the single swap changes its sign: det A = −4.98. This takes 16 flops, 13 in GPP and 3 multiplications.',
      },
      valori: { A: [[0.01, 1, 1], [1, 2, 0], [2, 0, 1]] },
      sursa: EXEMPLU_GPP,
      final: 'gata',
    },
    {
      id: 'doua-interschimbari',
      titlu: { ro: 'două interschimbări: semnul revine', en: 'two swaps: the sign comes back' },
      explicatie: {
        ro: 'GPP interschimbă liniile 1 și 2, apoi 2 și 3: p = (2, 3), cu p_1 ≠ 1 și p_2 ≠ 2. Diagonala lui U este (2, 4, 3), iar cele două schimbări de semn se compensează: det A = 2 · 4 · 3 = 24.',
        en: 'GPP swaps rows 1 and 2, then 2 and 3: p = (2, 3), with p_1 ≠ 1 and p_2 ≠ 2. The diagonal of U is (2, 4, 3), and the two sign changes cancel: det A = 2 · 4 · 3 = 24.',
      },
      valori: { A: [[1, 2, 4], [2, 0, 2], [1, 4, 1]] },
      final: 'gata',
    },
    {
      id: 'singulara',
      titlu: { ro: 'matrice singulară: determinantul 0', en: 'singular matrix: the determinant 0' },
      explicatie: {
        ro: 'Linia 3 este jumătate din linia 1. GPP ajunge la capăt, cu diagonala lui U (2, 1, 0), deci produsul este 0, cât este și determinantul lui A.',
        en: 'Row 3 is half of row 1. GPP runs to the end, with the diagonal of U (2, 1, 0), so the product is 0, which is the determinant of A.',
      },
      valori: { A: [[2, 4, 6], [1, 3, 1], [1, 2, 3]] },
      final: 'gata',
    },
    {
      id: 'singulara-rotunjita',
      titlu: { ro: 'singulară, dar determinantul nu iese 0', en: 'singular, but the determinant does not come out 0' },
      explicatie: {
        ro: 'Linia 2 este media liniilor 1 și 3, deci det A = 0. Multiplicatorii 1/7 și 4/7 se rotunjesc, iar în locul lui u_33 = 0 rămâne un număr foarte mic: determinantul calculat este ≈ 6.7 · 10⁻¹⁶.',
        en: 'Row 2 is the average of rows 1 and 3, so det A = 0. The multipliers 1/7 and 4/7 are rounded, and a very small number is left in place of u_33 = 0: the computed determinant is ≈ 6.7 · 10⁻¹⁶.',
      },
      valori: { A: [[1, 2, 3], [4, 5, 6], [7, 8, 9]] },
      final: 'gata',
    },
    {
      id: 'coloana-nula',
      titlu: { ro: 'singulară: GPP se oprește', en: 'singular: GPP stops' },
      explicatie: {
        ro: 'În prima coloană nu există niciun pivot nenul, deci GPP ar împărți 0 la 0 și se oprește, deși determinantul există: det A = 0. O eliminare care sare pasul cu pivotul nul ar lăsa u_11 = 0, iar produsul ar ieși 0.',
        en: 'The first column has no nonzero pivot, so GPP would divide 0 by 0 and stops, although the determinant exists: det A = 0. An elimination that skips the step with the zero pivot would leave u_11 = 0, and the product would come out 0.',
      },
      valori: { A: [[0, 1], [0, 2]] },
      final: 'eroare',
    },
    {
      id: 'depasire-inferioara',
      titlu: { ro: 'pivoți foarte mici: depășire inferioară', en: 'very small pivots: underflow' },
      explicatie: {
        ro: 'A este nesingulară, cu numărul de condiționare 1, iar det A = 10⁻⁴⁰⁰. Numărul acesta este mai mic decât jumătate din cel mai mic număr pozitiv reprezentabil în dublă precizie, deci produsul se rotunjește la 0, fără niciun semnal, ca la o matrice singulară.',
        en: 'A is nonsingular, with the condition number 1, and det A = 10⁻⁴⁰⁰. This number is smaller than half of the smallest positive number representable in double precision, so the product is rounded to 0, with no signal, as for a singular matrix.',
      },
      valori: { A: [[1e-200, 0], [0, 1e-200]] },
      final: 'altRezultat',
    },
    {
      id: 'depasire-superioara',
      titlu: { ro: 'pivoți foarte mari: depășire superioară', en: 'very large pivots: overflow' },
      explicatie: {
        ro: 'GPP ajunge la capăt, dar produsul primilor doi pivoți, 10⁴⁰⁰, este mai mare decât orice număr reprezentabil în dublă precizie, așa că rularea se oprește la a doua înmulțire. Determinantul însuși, 10²⁰⁰, este reprezentabil.',
        en: 'GPP runs to the end, but the product of the first two pivots, 10⁴⁰⁰, is larger than any number representable in double precision, so the run stops at the second multiplication. The determinant itself, 10²⁰⁰, is representable.',
      },
      valori: { A: [[1e200, 0, 0], [0, 1e200, 0], [0, 0, 1e-200]] },
      final: 'eroare',
    },
  ],
  iesiri: ['det'],

  cost: {
    ro: 'n(n − 1)(4n + 1)/6 ≈ 2n³/3 flopi în GPP, plus n înmulțiri pentru produsul diagonalei',
    en: 'n(n − 1)(4n + 1)/6 ≈ 2n³/3 flops in GPP, plus n multiplications for the product of the diagonal',
  },
  estimare: ({ forme: { A: [n] } }) => (n * (n - 1) * (4 * n + 1)) / 6 + n,

  forma: '\\det(A) = (-1)^s \\prod_{k=1}^{n} u_{kk}, \\qquad M_{n-1} P_{n-1} \\cdots M_1 P_1\\, A = U',
  etape: [
    {
      linii: [1, 1],
      tex: 'M_{n-1} P_{n-1} \\cdots M_1 P_1\\, A = U',
      text: {
        ro: 'triangularizarea cu pivotare parțială, făcută de GPP; p reține linia adusă la fiecare pas',
        en: 'the triangularization with partial pivoting, done by GPP; p records the row brought up at each step',
      },
      notiuni: ['pivot', 'ite'],
    },
    {
      linii: [2, 4],
      tex: '\\det(U) = \\prod_{k=1}^{n} u_{kk}',
      text: { ro: 'determinantul unei matrice triunghiulare este produsul diagonalei ei', en: 'the determinant of a triangular matrix is the product of its diagonal' },
      notiuni: ['determinant', 'triunghiulara'],
    },
    {
      linii: [5, 7],
      tex: '\\det(A) = (-1)^s \\det(U)',
      text: {
        ro: 'fiecare interschimbare a două linii diferite (p_k ≠ k) schimbă semnul; s este numărul lor. Cu GPC în locul lui GPP s-ar număra și interschimbările de coloane',
        en: 'every swap of two different rows (p_k ≠ k) changes the sign; s is their number. With GPC instead of GPP the column swaps would be counted too',
      },
      notiuni: ['permutare_elementara'],
    },
  ],
  notiuni: ['nesingulara', 'depasire'],

  legaturi: [
    {
      cu: 'GPP',
      fel: 'continua',
      schimbare: {
        ro: 'Pornește de la U și p întoarse de GPP: înmulțește diagonala lui U, apoi schimbă semnul pentru fiecare p_k ≠ k.',
        en: 'It starts from U and p returned by GPP: it multiplies the diagonal of U, then changes the sign for every p_k ≠ k.',
      },
      castig: {
        ro: 'DET_GPP dă și determinantul, cu doar n înmulțiri în plus față de GPP.',
        en: 'DET_GPP also gives the determinant, with only n more multiplications than GPP.',
      },
    },
  ],

  // PA = LU, deci det P · det A = det L · det U
  vederi: [
    { ...P, text: { ro: 'interschimbările făcute de GPP, ca matrice: P = P_(n−1) ⋯ P_1, cu det P = (−1)ˢ', en: 'the swaps made by GPP, as a matrix: P = P_(n−1) ⋯ P_1, with det P = (−1)ˢ' } },
    {
      ...L,
      text: {
        ro: 'multiplicatorii, cu 1 pe diagonală, permutați de interschimbările de după pasul lor: PA = LU, cu det L = 1',
        en: 'the multipliers, with 1 on the diagonal, permuted by the swaps after their step: PA = LU, with det L = 1',
      },
    },
    { ...U, text: { ro: 'matricea întoarsă de GPP, fără multiplicatorii de sub diagonală; det U este produsul diagonalei', en: 'the matrix returned by GPP, without the multipliers below the diagonal; det U is the product of the diagonal' } },
    {
      nume: 'σ',
      text: {
        ro: 'semnele pașilor: σ_k = det P_k este −1 dacă GPP a interschimbat la pasul k două linii diferite (p_k ≠ k) și 1 dacă nu',
        en: 'the signs of the steps: σ_k = det P_k is −1 if GPP swapped two different rows at step k (p_k ≠ k) and 1 if not',
      },
      // la n = 1 nu este niciun pas
      calcul: (m) => (m.stare.p && vectorulDin(m.stare, 'p').n > 0 ? vectorDin(vectorulDin(m.stare, 'p').d.map((pk, k) => (pk === k + 1 ? 1 : -1))) : null),
    },
  ],

  numpy: ['print("np.linalg.det(A) =", np.linalg.det(A))', dif('{det}', 'np.linalg.det(A)')],
  verifica: (d): Verificare[] => {
    const A = liniiDin(matrice(d, 'A', 'intrari'))
    const [F, p, det] = [matrice(d, 'U', 'stare'), vector(d, 'p', 'stare').d, d.scalari.det]
    const pivoti = A.map((_, k) => la(F, k + 1, k + 1))
    const cuSemn = p.reduce((r, pk, k) => (pk === k + 1 ? r : -r), det)
    // Liniile impartite la norma lor: determinantul lor este cel mult 1 in modul. Norma se ia dupa impartirea la cel mai
    // mare modul, ca patratele sa nu depaseasca.
    const mari = A.map((l) => normaMax(l) || 1)
    const norme = A.map((l, i) => Math.hypot(...l.map((x) => x / mari[i])) || 1)
    return [
      {
        text: { ro: 'det față de (−1)ˢ u_11 u_22 ··· u_nn, recalculat fără depășire', en: 'det against (−1)ˢ u_11 u_22 ··· u_nn, recomputed without overflow' },
        fel: 'reziduu',
        valoare: pivoti.includes(0) ? Math.abs(det) : Math.abs(impartit(cuSemn, pivoti) - 1),
      },
      {
        text: {
          ro: 'det față de determinantul recalculat cu pivotare completă, raportat la produsul normelor liniilor lui A',
          en: 'det against the determinant recomputed with complete pivoting, relative to the product of the norms of the rows of A',
        },
        fel: 'reziduu',
        valoare: Math.abs(impartit(det, [...mari, ...norme]) - determinant(A.map((l, i) => l.map((x) => x / mari[i] / norme[i])))),
      },
    ]
  },
  teste: {
    cost: { intrari: (n, r) => ({ A: gen.aleatoare(n, n, r) }), ordin: 3, exact: true },
    stricat: ['det · u_kk', 'det - u_kk'],
  },
}

export default fisa

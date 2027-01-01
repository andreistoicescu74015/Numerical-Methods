import { matrice } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { dif } from '../comun'
import type { Fisa } from '../fisa'
import * as gen from '../generatoare'

const ALGORITM: Sursa = { doc: 'seminar', nr: 1, loc: 'Algoritmul 1.4' }
const DEFINITIE: Sursa = { doc: 'slide', curs: 'II', titlu: 'Matrice in Rm×n' }

const fisa: Fisa = {
  id: 'NMF',
  capitol: 'elementare',
  grup: 'norme',
  ordine: 60,
  fel: 'direct',
  problema: 'norma',
  titlu: { ro: 'NMF, norma Frobenius a unei matrice', en: 'NMF, Frobenius norm of a matrix' },
  nume: { ro: 'NMF', en: 'NMF' },
  rezumat: { ro: '‖A‖_F, norma Frobenius a lui A', en: '‖A‖_F, the Frobenius norm of A' },
  descriere: {
    ro: 'Calculează ‖A‖_F, radicalul din suma pătratelor tuturor elementelor lui A. Matricea este parcursă linie cu linie, ν adună pătratele, iar la sfârșit se extrage radicalul. Este norma 2 a vectorului lung obținut punând elementele matricei unul după altul, deci măsoară mărimea ei așa cum norma 2 măsoară lungimea unui vector.',
    en: 'Computes ‖A‖_F, the square root of the sum of the squares of all entries of A. The matrix is traversed row by row, ν adds up the squares, and the square root is taken at the end. It is the 2-norm of the long vector obtained by putting the entries of the matrix one after another, so it measures the size of the matrix the way the 2-norm measures the length of a vector.',
  },
  precizie: {
    ro: 'Pătratele pot depăși, pot pierde cifre sau pot deveni 0, și când norma este un număr reprezentabil: în dublă precizie, pentru diag(3 · 10²⁰⁰, 4 · 10²⁰⁰), cu norma 5 · 10²⁰⁰, algoritmul se oprește, iar pentru diag(3 · 10⁻²⁰⁰, 4 · 10⁻²⁰⁰), cu norma 5 · 10⁻²⁰⁰, dă 0 fără niciun semnal. Depășirea superioară, cea inferioară și pierderea de cifre se evită prin scalare: dacă A nu este nulă, elementele se împart întâi la cel mai mare modul din matrice, iar rezultatul se înmulțește la sfârșit cu el.',
    en: 'The squares can overflow, lose digits or become 0, even when the norm is a representable number: in double precision, for diag(3 · 10²⁰⁰, 4 · 10²⁰⁰), whose norm is 5 · 10²⁰⁰, the algorithm stops, and for diag(3 · 10⁻²⁰⁰, 4 · 10⁻²⁰⁰), whose norm is 5 · 10⁻²⁰⁰, it gives 0 with no signal. Overflow, underflow and the loss of digits are avoided by scaling: if A is not zero, the entries are first divided by the largest absolute value in the matrix, and the result is multiplied by it at the end.',
  },
  echivalent: [
    {
      apel: 'numpy.linalg.norm(A, "fro")',
      diferenta: {
        ro: 'Face același calcul, tot fără scalare: pentru diag(3 · 10²⁰⁰, 4 · 10²⁰⁰) întoarce inf, cu un avertisment, în loc să se oprească.',
        en: 'It does the same computation, also without scaling: for diag(3 · 10²⁰⁰, 4 · 10²⁰⁰) it returns inf, with a warning, instead of stopping.',
      },
    },
  ],

  surse: [
    { ...ALGORITM, ce: 'pseudocod' },
    { ...DEFINITIE, ce: 'teorie', pentru: { ro: 'Definiția', en: 'Definition' } },
    { doc: 'carte', loc: 'secțiunea 1.5', ce: 'teorie', pentru: { ro: 'Scalarea', en: 'Scaling' } },
    { doc: 'carte', loc: 'secțiunea 1.5', ce: 'cost' },
    { doc: 'laborator', nr: 1, loc: 'exercițiul 1', ce: 'problema' },
  ],
  fataDeSursa: [
    {
      linii: [1, 5],
      text: {
        ro: 'Pseudocodul este partea din algoritmul seminarului care calculează norma Frobenius; celelalte două părți calculează normele 1 și ∞. Rezultatul se notează aici ν, iar în seminar ν_F.',
        en: 'The pseudocode is the part of the seminar algorithm that computes the Frobenius norm; the other two parts compute the 1-norm and the ∞-norm. The result is written ν here, and ν_F in the seminar.',
      },
    },
    {
      linii: [2, 3],
      text: {
        ro: 'În seminar matricea este U, n × n și superior triunghiulară, iar bucla a doua pornește de la diagonală, j = i : n, pentru că sub ea sunt zerouri: pe pașii ei se numără n(n + 1) flopi. Aici matricea este oarecare, m × n, deci buclele trec prin toate elementele, cu 2mn flopi.',
        en: 'In the seminar the matrix is U, n × n and upper triangular, and the second loop starts at the diagonal, j = i : n, because below it there are zeros: its steps count n(n + 1) flops. Here the matrix is any m × n matrix, so the loops go through all the entries, with 2mn flops.',
      },
    },
  ],

  sursa: `ν ← 0
pentru i = 1 : m
    pentru j = 1 : n
        ν ← ν + a_ij^2
ν ← √ν`,
  variabile: {
    ν: { ro: 'suma pătratelor adunate până acum; la sfârșit, norma ‖A‖_F', en: 'the sum of the squares added so far; at the end, the norm ‖A‖_F' },
  },

  intrari: [{ nume: 'A', tip: 'matrice', descriere: { ro: 'm × n', en: 'm × n' } }],
  exemple: [
    {
      id: 'doua-linii',
      titlu: { ro: 'două linii și trei coloane', en: 'two rows and three columns' },
      explicatie: {
        ro: 'Linia 1 dă 1² + (−2)² + 2² = 9, iar linia 2 adaugă 0² + (−4)² + 0² = 16. Suma este 25, deci ‖A‖_F = 5; semnul elementelor nu contează. Cu m = 2 și n = 3 se fac 2 · 2 · 3 = 12 flopi și un radical.',
        en: 'Row 1 gives 1² + (−2)² + 2² = 9, and row 2 adds 0² + (−4)² + 0² = 16. The sum is 25, so ‖A‖_F = 5; the signs of the entries do not matter. With m = 2 and n = 3 this takes 2 · 2 · 3 = 12 flops and one square root.',
      },
      valori: { A: [[1, -2, 2], [0, -4, 0]] },
      final: 'gata',
    },
    {
      id: 'depasire-superioara',
      titlu: { ro: 'elemente foarte mari: depășire superioară', en: 'very large entries: overflow' },
      explicatie: {
        ro: '(3 · 10²⁰⁰)² = 9 · 10⁴⁰⁰ este mai mare decât orice număr reprezentabil în dublă precizie, așa că algoritmul se oprește la primul pătrat, deși norma este doar 5 · 10²⁰⁰. Cu elementele împărțite întâi la 4 · 10²⁰⁰, suma ar fi 0.75² + 1² = 1.5625, iar norma 4 · 10²⁰⁰ · 1.25.',
        en: '(3 · 10²⁰⁰)² = 9 · 10⁴⁰⁰ is larger than any number representable in double precision, so the algorithm stops at the first square, although the norm is only 5 · 10²⁰⁰. With the entries first divided by 4 · 10²⁰⁰, the sum would be 0.75² + 1² = 1.5625, and the norm 4 · 10²⁰⁰ · 1.25.',
      },
      valori: { A: [[3e200, 0], [0, 4e200]] },
      final: 'eroare',
    },
    {
      id: 'depasire-inferioara',
      titlu: { ro: 'elemente foarte mici: depășire inferioară', en: 'very small entries: underflow' },
      explicatie: {
        ro: 'Pătratele, 9 · 10⁻⁴⁰⁰ și 16 · 10⁻⁴⁰⁰, sunt mai mici decât jumătate din cel mai mic număr pozitiv reprezentabil în dublă precizie, deci se rotunjesc la 0, iar ν iese 0 fără niciun semnal. Norma adevărată este 5 · 10⁻²⁰⁰.',
        en: 'The squares, 9 · 10⁻⁴⁰⁰ and 16 · 10⁻⁴⁰⁰, are smaller than half of the smallest positive number representable in double precision, so they are rounded to 0, and ν comes out 0 with no signal. The true norm is 5 · 10⁻²⁰⁰.',
      },
      valori: { A: [[3e-200, 0], [0, 4e-200]] },
      final: 'altRezultat',
    },
    {
      id: 'cifre-pierdute',
      titlu: { ro: 'pătrate aproape de 0: norma iese cu cifre greșite', en: 'squares close to 0: the norm comes out with wrong digits' },
      explicatie: {
        ro: 'Norma adevărată este 2.5 · 10⁻¹⁶². Cel mai mic număr pozitiv reprezentabil în dublă precizie este ≈ 4.94 · 10⁻³²⁴: pătratul (1.5 · 10⁻¹⁶²)² = 2.25 · 10⁻³²⁴ se rotunjește la 0, iar (2 · 10⁻¹⁶²)² = 4 · 10⁻³²⁴ se rotunjește la el. ν iese ≈ 2.22 · 10⁻¹⁶², cu 11% mai mic, fără niciun semnal.',
        en: 'The true norm is 2.5 · 10⁻¹⁶². The smallest positive number representable in double precision is ≈ 4.94 · 10⁻³²⁴: the square (1.5 · 10⁻¹⁶²)² = 2.25 · 10⁻³²⁴ is rounded to 0, and (2 · 10⁻¹⁶²)² = 4 · 10⁻³²⁴ is rounded to it. ν comes out ≈ 2.22 · 10⁻¹⁶², 11% smaller, with no signal.',
      },
      valori: { A: [[1.5e-162, 2e-162]] },
      final: 'altRezultat',
    },
  ],
  iesiri: ['ν'],

  cost: { ro: '2mn flopi și un radical', en: '2mn flops and one square root' },
  estimare: ({ forme: { A: [m, n] } }) => 2 * m * n,

  forma: '\\|A\\|_F = \\sqrt{\\sum_{i=1}^{m} \\sum_{j=1}^{n} a_{ij}^2}',
  etape: [
    {
      linii: [1, 4],
      tex: '\\nu = \\sum_{i=1}^{m} \\sum_{j=1}^{n} a_{ij}^2',
      text: { ro: 'suma pătratelor tuturor elementelor, linie cu linie', en: 'the sum of the squares of all entries, row by row' },
      notiuni: ['norma_matriceala', 'urma'],
    },
    {
      linii: [5, 5],
      tex: '\\nu \\leftarrow \\sqrt{\\nu}',
      text: { ro: 'radicalul sumei', en: 'the square root of the sum' },
    },
  ],
  notiuni: ['matrice', 'norma', 'depasire', 'flop'],

  legaturi: [],

  numpy: ['print("np.linalg.norm(A, \'fro\') =", np.linalg.norm(A, "fro"))', dif('{ν}', 'np.linalg.norm(A, "fro")')],
  verifica: (d) => {
    // cu scalare, deci si unde patratele ar depasi
    const norma = Math.hypot(...matrice(d, 'A', 'intrari').d)
    return [
      {
        text: { ro: 'ν față de ‖A‖_F, recalculată cu scalare', en: 'ν against ‖A‖_F, recomputed with scaling' },
        fel: 'reziduu',
        valoare: Math.abs(d.scalari.ν - norma) / (norma || 1),
      },
    ]
  },
  teste: {
    forme: [{ A: [2, 3] }, { A: [4, 2] }, { A: [1, 1] }],
    cost: { intrari: (n, r) => ({ A: gen.aleatoare(n, n, r) }), ordin: 2, exact: true },
    stricat: ['a_ij^2', 'a_ij'],
  },
}

export default fisa

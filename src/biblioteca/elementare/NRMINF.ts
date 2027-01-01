import { normaMax } from '../../motor/numeric'
import { vectorDin } from '../../motor/valori'
import { reziduu, scara, vector } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { dif } from '../comun'
import { cate, vector as tablou } from '../factori'
import type { Fisa } from '../fisa'
import * as gen from '../generatoare'

const ALGORITM: Sursa = { doc: 'slide', curs: 'II', titlu: 'Spatiul vectorial Rⁿ' }

const fisa: Fisa = {
  id: 'NRMINF',
  capitol: 'elementare',
  grup: 'norme',
  ordine: 10,
  fel: 'direct',
  problema: 'norma',
  titlu: { ro: 'NRMINF, norma infinit a unui vector', en: 'NRMINF, infinity norm of a vector' },
  nume: { ro: 'NRMINF', en: 'NRMINF' },
  rezumat: { ro: '‖x‖∞, cel mai mare |x_i|', en: '‖x‖∞, the largest |x_i|' },
  descriere: {
    ro: 'Calculează ‖x‖∞, cel mai mare modul al unei componente a lui x. Variabila norm pornește de la 0 și ține cel mai mare modul întâlnit până acum: la fiecare componentă, dacă |x_i| este mai mare decât norm, norm ia valoarea |x_i|. La egalitate norm rămâne cum era, pentru că valoarea este aceeași.',
    en: 'Computes ‖x‖∞, the largest absolute value of a component of x. The variable norm starts from 0 and holds the largest absolute value met so far: at each component, if |x_i| is larger than norm, norm takes the value |x_i|. In case of equality norm stays as it was, because the value is the same.',
  },
  precizie: {
    ro: 'Algoritmul nu face nicio operație aritmetică, doar compară și copiază module, deci rezultatul este chiar unul dintre numerele |x_i|, fără rotunjiri și fără depășiri.',
    en: 'The algorithm does no arithmetic operation, it only compares and copies absolute values, so the result is exactly one of the numbers |x_i|, with no rounding, no overflow and no underflow.',
  },
  echivalent: [{ apel: 'numpy.linalg.norm(x, numpy.inf)' }],

  surse: [
    { ...ALGORITM, ce: 'pseudocod' },
    { doc: 'carte', loc: 'Algoritmul 1.3', ce: 'teorie', pentru: { ro: 'Același algoritm', en: 'The same algorithm' } },
    { doc: 'carte', loc: 'secțiunea 1.2', ce: 'cost' },
  ],
  fataDeSursa: [],

  sursa: `norm ← 0
pentru i = 1 : n
    dacă |x_i| > norm atunci norm ← |x_i|`,
  variabile: {
    norm: { ro: 'cel mai mare modul întâlnit până acum; la sfârșit, norma ‖x‖∞', en: 'the largest absolute value met so far; at the end, the norm ‖x‖∞' },
  },

  intrari: [{ nume: 'x', tip: 'vector', descriere: { ro: 'lungime n', en: 'length n' } }],
  exemple: [
    {
      id: 'trei-componente',
      titlu: { ro: 'trei componente, norma 7', en: 'three components, norm 7' },
      explicatie: {
        ro: 'norm crește de la 0 la |3| = 3, apoi la |−7| = 7; |2| = 2 nu este mai mare decât 7, deci norm nu se mai schimbă și ‖x‖∞ = 7. Se fac trei comparații, câte una pentru fiecare componentă, și niciun flop.',
        en: 'norm grows from 0 to |3| = 3, then to |−7| = 7; |2| = 2 is not larger than 7, so norm no longer changes and ‖x‖∞ = 7. This takes three comparisons, one for each component, and no flops.',
      },
      valori: { x: [3, -7, 2] },
      final: 'gata',
    },
    {
      id: 'module-egale',
      titlu: { ro: 'două componente cu același modul', en: 'two components with the same absolute value' },
      explicatie: {
        ro: 'După prima componentă norm = 4. |−4| = 4 nu este strict mai mare, deci norm nu se scrie din nou; cu ≥ în locul lui > s-ar scrie încă o dată aceeași valoare. Rezultatul, 4, este modulul a două componente.',
        en: 'After the first component norm = 4. |−4| = 4 is not strictly larger, so norm is not written again; with ≥ in place of > the same value would be written once more. The result, 4, is the absolute value of two components.',
      },
      valori: { x: [4, -4, 1] },
      final: 'gata',
    },
    {
      id: 'vector-nul',
      titlu: { ro: 'vectorul nul', en: 'the zero vector' },
      explicatie: {
        ro: 'Niciun modul nu este mai mare decât 0, deci norm rămâne la valoarea de pornire, care este chiar ‖x‖∞ = 0. Pornirea de la 0 este bună pentru orice x, pentru că niciun modul nu este negativ.',
        en: 'No absolute value is larger than 0, so norm stays at its starting value, which is exactly ‖x‖∞ = 0. Starting from 0 is right for every x, because no absolute value is negative.',
      },
      valori: { x: [0, 0, 0] },
      final: 'gata',
    },
    {
      id: 'componente-mari',
      titlu: { ro: 'componente foarte mari: nicio depășire', en: 'very large components: no overflow' },
      explicatie: {
        ro: 'Rezultatul este |x_2| = 1.5 · 10³⁰⁸, aproape de cel mai mare număr din dubla precizie, ≈ 1.8 · 10³⁰⁸. Algoritmul doar compară, deci nicio operație nu poate depăși; pătratele acestor componente, cerute de norma 2, ar depăși.',
        en: 'The result is |x_2| = 1.5 · 10³⁰⁸, close to the largest number of double precision, ≈ 1.8 · 10³⁰⁸. The algorithm only compares, so no operation can overflow; the squares of these components, needed by the 2-norm, would overflow.',
      },
      valori: { x: [1e308, -1.5e308] },
      final: 'gata',
    },
  ],
  iesiri: ['norm'],

  cost: { ro: 'n comparații, niciun flop', en: 'n comparisons, no flops' },
  estimare: () => 0,

  forma: '\\|x\\|_\\infty = \\max_{i = 1:n} |x_i|',
  etape: [
    {
      linii: [1, 1],
      tex: '\\mathit{norm} = 0',
      text: { ro: 'norm pornește de la 0; niciun modul nu este negativ, deci 0 nu trece peste maxim', en: 'norm starts from 0; no absolute value is negative, so 0 does not exceed the maximum' },
    },
    {
      linii: [2, 3],
      tex: '\\mathit{norm} = \\max_{j = 1:i} |x_j|',
      text: { ro: 'după pasul i, norm este cel mai mare modul dintre primele i componente', en: 'after step i, norm is the largest absolute value among the first i components' },
    },
  ],
  notiuni: ['pseudocod', 'vector', 'norma', 'norma_p', 'flop'],

  legaturi: [],

  invariant: {
    tex: (m) => (m.completi === 0 ? '\\mathit{norm} = 0' : m.final ? '\\mathit{norm} = \\|x\\|_\\infty' : m.completi === 1 ? '\\mathit{norm} = |x_1|' : `\\mathit{norm} = \\max_{j = 1:${m.completi}} |x_j|`),
    text: (m) =>
      m.completi === 0
        ? { ro: 'Nicio componentă nu este încă citită: norm este 0.', en: 'No component is read yet: norm is 0.' }
        : m.final
          ? { ro: 'Toate componentele sunt citite: norm este cel mai mare modul, ‖x‖∞.', en: 'All the components are read: norm is the largest absolute value, ‖x‖∞.' }
          : {
              ro: cate(m.completi, 'norm este modulul primei componente a lui x.', 'norm este cel mai mare modul dintre primele {0} componente ale lui x.'),
              en: cate(m.completi, 'norm is the absolute value of the first component of x.', 'norm is the largest absolute value among the first {0} components of x.'),
            },
    abatere: (m) => {
      const x = tablou(m.intrari, 'x').d
      return Math.abs(m.scalari.norm - normaMax(x.slice(0, m.completi))) / scara(x)
    },
    seMentine: {
      text: {
        ro: 'La începutul pasului i, norm este cel mai mare modul dintre primele i − 1 componente, iar la i = 1 este 0. Dacă |x_i| > norm, maximul primelor i componente este |x_i|, iar instrucțiunea norm ← |x_i| îl scrie în norm. Dacă nu, maximul este cel de dinainte, iar norm rămâne neschimbat.',
        en: 'At the start of step i, norm is the largest absolute value among the first i − 1 components, and for i = 1 it is 0. If |x_i| > norm, the maximum of the first i components is |x_i|, and the instruction norm ← |x_i| writes it into norm. If not, the maximum is the previous one, and norm stays unchanged.',
      },
      formula: '\\max_{j = 1:i} |x_j| = \\max\\Bigl(\\max_{j = 1:i-1} |x_j|,\\; |x_i|\\Bigr)',
    },
  },

  numpy: ['print("np.linalg.norm(x, np.inf) =", np.linalg.norm(x, np.inf))', dif('{norm}', 'np.linalg.norm(x, np.inf)')],
  verifica: (d) => [reziduu({ ro: 'norm față de cel mai mare |x_i|, recalculat', en: 'norm against the largest |x_i|, recomputed' }, vectorDin([d.scalari.norm]), vectorDin([normaMax(vector(d, 'x', 'intrari').d)]))],
  teste: {
    // nicio operatie aritmetica, deci costul nu creste cu n
    cost: { intrari: (n, r) => ({ x: gen.vector(n, r) }), ordin: 0, exact: true },
    invariant: { intrari: (r) => ({ x: gen.nenul(5, r) }), pasi: 5 },
    stricat: ['|x_i| > norm', '|x_i| < norm'],
  },
}

export default fisa

import { vectorDin } from '../../motor/valori'
import { reziduu, scara, vector } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { dif } from '../comun'
import { cate, vector as tablou } from '../factori'
import type { Fisa } from '../fisa'
import * as gen from '../generatoare'

const ALGORITM: Sursa = { doc: 'slide', curs: 'II', titlu: 'Spatiul vectorial Rⁿ' }

const fisa: Fisa = {
  id: 'NRM2',
  capitol: 'elementare',
  grup: 'norme',
  ordine: 20,
  fel: 'direct',
  problema: 'norma',
  titlu: { ro: 'NRM2, norma 2 a unui vector', en: 'NRM2, 2-norm of a vector' },
  nume: { ro: 'NRM2', en: 'NRM2' },
  rezumat: { ro: '‖x‖₂, norma euclidiană a lui x', en: '‖x‖₂, the Euclidean norm of x' },
  descriere: {
    ro: 'Calculează ‖x‖₂, norma euclidiană a vectorului x, adică lungimea lui în sens geometric, nu numărul de componente: adună pătratele componentelor, apoi extrage radicalul. Suma pătratelor este produsul scalar al lui x cu el însuși, xᵀx. Pentru un vector cu două componente, rezultatul este cel dat de teorema lui Pitagora.',
    en: 'Computes ‖x‖₂, the Euclidean norm of the vector x, that is its length in the geometric sense, not its number of components: it adds the squares of the components, then takes the square root. The sum of the squares is the dot product of x with itself, xᵀx. For a vector with two components, the result is the one given by the Pythagorean theorem.',
  },
  precizie: {
    ro: 'Pătratele pot depăși, pot pierde cifre sau pot deveni 0 și când norma este un număr reprezentabil: în dublă precizie, pentru x = (3 · 10²⁰⁰, −4 · 10²⁰⁰), cu norma 5 · 10²⁰⁰, algoritmul se oprește, iar pentru x = (3 · 10⁻²⁰⁰, 4 · 10⁻²⁰⁰), cu norma 5 · 10⁻²⁰⁰, dă 0 fără niciun semnal. Când norma este un număr reprezentabil, scalarea evită depășirea superioară și pierderea de cifre: pentru x ≠ 0, componentele se împart întâi la ‖x‖∞, iar rezultatul se înmulțește la sfârșit cu ea, cu n + 1 flopi și n comparații în plus.',
    en: 'The squares can overflow, lose digits or become 0 even when the norm is a representable number: in double precision, for x = (3 · 10²⁰⁰, −4 · 10²⁰⁰), whose norm is 5 · 10²⁰⁰, the algorithm stops, and for x = (3 · 10⁻²⁰⁰, 4 · 10⁻²⁰⁰), whose norm is 5 · 10⁻²⁰⁰, it gives 0 with no signal. When the norm is a representable number, scaling avoids overflow and the loss of digits: for x ≠ 0, the components are first divided by ‖x‖∞, and the result is multiplied by it at the end, with n + 1 more flops and n comparisons.',
  },
  echivalent: [
    {
      apel: 'numpy.linalg.norm(x)',
      diferenta: {
        ro: 'Face același calcul, tot fără scalare: pentru x = (3 · 10²⁰⁰, −4 · 10²⁰⁰) întoarce inf, cu un avertisment, în loc să se oprească.',
        en: 'It does the same computation, also without scaling: for x = (3 · 10²⁰⁰, −4 · 10²⁰⁰) it returns inf, with a warning, instead of stopping.',
      },
    },
    {
      apel: 'scipy.linalg.norm(x)',
      diferenta: {
        ro: 'Calculează aceeași normă, dar o dă corect, până la rotunjiri, și când pătratele depășesc, pierd cifre sau devin 0, dacă ea este un număr reprezentabil: pentru x = (3 · 10²⁰⁰, −4 · 10²⁰⁰) întoarce 5 · 10²⁰⁰.',
        en: 'It computes the same norm, but gives it correctly, up to rounding, also when the squares overflow, lose digits or become 0, if it is a representable number: for x = (3 · 10²⁰⁰, −4 · 10²⁰⁰) it returns 5 · 10²⁰⁰.',
      },
    },
  ],

  surse: [
    { ...ALGORITM, ce: 'pseudocod' },
    { doc: 'carte', loc: 'Algoritmul 1.4', ce: 'teorie', pentru: { ro: 'Depășirea și scalarea', en: 'Overflow and scaling' } },
    { doc: 'carte', loc: 'Algoritmul 1.2', ce: 'cost' },
  ],
  fataDeSursa: [],

  sursa: `norm ← 0
pentru i = 1 : n
    norm ← norm + x_i^2
norm ← √norm`,
  variabile: {
    norm: { ro: 'suma pătratelor adunate până acum; la sfârșit, norma ‖x‖₂', en: 'the sum of the squares added so far; at the end, the norm ‖x‖₂' },
  },

  intrari: [{ nume: 'x', tip: 'vector', descriere: { ro: 'lungime n', en: 'length n' } }],
  exemple: [
    {
      id: 'trei-componente',
      titlu: { ro: 'trei componente, norma 7', en: 'three components, norm 7' },
      explicatie: {
        ro: 'Suma crește cu fiecare pătrat: 4, apoi 4 + 9 = 13, apoi 13 + 36 = 49, deci ‖x‖₂ = √49 = 7; semnul componentelor nu contează. Cu n = 3 se fac 2 · 3 = 6 flopi și un radical, pentru că se numără și prima adunare, 0 + 4.',
        en: 'The sum grows with every square: 4, then 4 + 9 = 13, then 13 + 36 = 49, so ‖x‖₂ = √49 = 7; the signs of the components do not matter. With n = 3 this takes 2 · 3 = 6 flops and one square root, because the first addition, 0 + 4, is counted too.',
      },
      valori: { x: [2, -3, 6] },
      final: 'gata',
    },
    {
      id: 'vector-nul',
      titlu: { ro: 'vectorul nul', en: 'the zero vector' },
      explicatie: {
        ro: 'Toate pătratele sunt 0, deci și norma. În calcul exact doar vectorul nul are norma 0; în dublă precizie, 0 iese și pentru componente nenule atât de mici încât pătratele lor se rotunjesc la 0.',
        en: 'All the squares are 0, and so is the norm. In exact arithmetic only the zero vector has norm 0; in double precision, 0 also comes out for nonzero components so small that their squares are rounded to 0.',
      },
      valori: { x: [0, 0] },
      final: 'gata',
    },
    {
      id: 'depasire-superioara',
      titlu: { ro: 'componente foarte mari: depășire superioară', en: 'very large components: overflow' },
      explicatie: {
        ro: '(3 · 10²⁰⁰)² = 9 · 10⁴⁰⁰ este mai mare decât orice număr reprezentabil în dublă precizie, așa că algoritmul se oprește la primul pătrat, deși norma este doar 5 · 10²⁰⁰. Cu componentele împărțite întâi la ‖x‖∞ = 4 · 10²⁰⁰, suma ar fi 0.75² + 1² = 1.5625, iar norma 4 · 10²⁰⁰ · 1.25.',
        en: '(3 · 10²⁰⁰)² = 9 · 10⁴⁰⁰ is larger than any number representable in double precision, so the algorithm stops at the first square, although the norm is only 5 · 10²⁰⁰. With the components first divided by ‖x‖∞ = 4 · 10²⁰⁰, the sum would be 0.75² + 1² = 1.5625, and the norm 4 · 10²⁰⁰ · 1.25.',
      },
      valori: { x: [3e200, -4e200] },
      final: 'eroare',
    },
    {
      id: 'depasire-inferioara',
      titlu: { ro: 'componente foarte mici: depășire inferioară', en: 'very small components: underflow' },
      explicatie: {
        ro: 'Pătratele, 9 · 10⁻⁴⁰⁰ și 16 · 10⁻⁴⁰⁰, sunt mai mici decât jumătate din cel mai mic număr pozitiv reprezentabil în dublă precizie, ≈ 4.94 · 10⁻³²⁴, deci se rotunjesc la 0, iar norm iese 0 fără niciun semnal. Norma adevărată este 5 · 10⁻²⁰⁰.',
        en: 'The squares, 9 · 10⁻⁴⁰⁰ and 16 · 10⁻⁴⁰⁰, are smaller than half of the smallest positive number representable in double precision, ≈ 4.94 · 10⁻³²⁴, so they are rounded to 0, and norm comes out 0 with no signal. The true norm is 5 · 10⁻²⁰⁰.',
      },
      valori: { x: [3e-200, 4e-200] },
      final: 'altRezultat',
    },
    {
      id: 'cifre-pierdute',
      titlu: { ro: 'pătrate aproape de 0: norma iese cu cifre greșite', en: 'squares close to 0: the norm comes out with wrong digits' },
      explicatie: {
        ro: 'Norma adevărată este 3 · 10⁻¹⁶², pentru că 2² + 2² + 1² = 9. Cel mai mic număr pozitiv reprezentabil în dublă precizie este ≈ 4.94 · 10⁻³²⁴: pătratul (2 · 10⁻¹⁶²)² = 4 · 10⁻³²⁴ se rotunjește la el, iar (10⁻¹⁶²)² = 10⁻³²⁴ se rotunjește la 0. Suma iese ≈ 9.88 · 10⁻³²⁴, iar norm ≈ 3.14 · 10⁻¹⁶², cu aproape 5% mai mare, fără niciun semnal.',
        en: 'The true norm is 3 · 10⁻¹⁶², because 2² + 2² + 1² = 9. The smallest positive number representable in double precision is ≈ 4.94 · 10⁻³²⁴: the square (2 · 10⁻¹⁶²)² = 4 · 10⁻³²⁴ is rounded to it, and (10⁻¹⁶²)² = 10⁻³²⁴ is rounded to 0. The sum comes out ≈ 9.88 · 10⁻³²⁴, and norm ≈ 3.14 · 10⁻¹⁶², almost 5% larger, with no signal.',
      },
      valori: { x: [2e-162, 2e-162, 1e-162] },
      final: 'altRezultat',
    },
  ],
  iesiri: ['norm'],

  cost: { ro: '2n flopi și un radical', en: '2n flops and one square root' },
  estimare: (x) => 2 * x.forme.x[0],

  forma: '\\|x\\|_2 = \\sqrt{x^T x} = \\sqrt{\\sum_{i=1}^{n} x_i^2}',
  etape: [
    {
      linii: [1, 3],
      tex: '\\mathit{norm} = \\sum_{i=1}^{n} x_i^2 = x^T x',
      text: { ro: 'suma pătratelor componentelor, adică produsul scalar al lui x cu el însuși', en: 'the sum of the squares of the components, that is the dot product of x with itself' },
      notiuni: ['produs_scalar'],
    },
    {
      linii: [4, 4],
      tex: '\\mathit{norm} \\leftarrow \\sqrt{\\mathit{norm}}',
      text: { ro: 'radicalul sumei este norma', en: 'the square root of the sum is the norm' },
    },
  ],
  notiuni: ['vector', 'norma', 'norma_p', 'pitagora', 'flop', 'depasire', 'neasociativitate'],

  legaturi: [],

  invariant: {
    tex: (m) => (m.final ? '\\mathit{norm} = \\|x\\|_2' : m.completi === 0 ? '\\mathit{norm} = 0' : m.completi === 1 ? '\\mathit{norm} = x_1^2' : `\\mathit{norm} = \\sum_{j=1}^{${m.completi}} x_j^2`),
    text: (m) =>
      m.final
        ? { ro: 'Toate pătratele sunt adunate, iar după radical norm este ‖x‖₂.', en: 'All the squares are added, and after the square root norm is ‖x‖₂.' }
        : m.completi === 0
          ? { ro: 'Niciun pătrat nu este încă adunat: norm este 0.', en: 'No square is added yet: norm is 0.' }
          : {
              ro: cate(m.completi, 'norm este pătratul primei componente a lui x.', 'norm este suma pătratelor primelor {0} componente ale lui x.'),
              en: cate(m.completi, 'norm is the square of the first component of x.', 'norm is the sum of the squares of the first {0} components of x.'),
            },
    // totul se imparte la cea mai mare componenta: patratele ei ar putea iesi si de aici din dubla precizie
    abatere: (m) => {
      const x = tablou(m.intrari, 'x').d
      const M = scara(x)
      const suma = x.slice(0, m.completi).reduce((s, e) => s + (e / M) ** 2, 0)
      return m.final ? Math.abs(m.scalari.norm / M - Math.sqrt(suma)) : Math.abs(m.scalari.norm / M / M - suma)
    },
    seMentine: {
      text: {
        ro: 'La începutul pasului i, norm este suma pătratelor primelor i − 1 componente: la i = 1 este 0, valoarea dată înainte de buclă. Instrucțiunea norm ← norm + x_i² îi adaugă pătratul componentei i, deci la sfârșitul pasului norm este suma pătratelor primelor i componente.',
        en: 'At the start of step i, norm is the sum of the squares of the first i − 1 components: for i = 1 it is 0, the value given before the loop. The instruction norm ← norm + x_i² adds to it the square of component i, so at the end of the step norm is the sum of the squares of the first i components.',
      },
      formula: '\\sum_{j=1}^{i} x_j^2 = \\sum_{j=1}^{i-1} x_j^2 + x_i^2',
    },
  },

  numpy: ['print("np.linalg.norm(x) =", np.linalg.norm(x))', dif('{norm}', 'np.linalg.norm(x)')],
  // Math.hypot scaleaza, deci norma de comparat este buna si unde patratele ar depasi
  verifica: (d) => [reziduu({ ro: 'norm față de ‖x‖₂, recalculată cu scalare', en: 'norm against ‖x‖₂, recomputed with scaling' }, vectorDin([d.scalari.norm]), vectorDin([Math.hypot(...vector(d, 'x', 'intrari').d)]))],
  teste: {
    cost: { intrari: (n, r) => ({ x: gen.vector(n, r) }), ordin: 1, exact: true },
    invariant: { intrari: (r) => ({ x: gen.nenul(5, r) }), pasi: 5 },
    stricat: ['x_i^2', 'x_i'],
  },
}

export default fisa

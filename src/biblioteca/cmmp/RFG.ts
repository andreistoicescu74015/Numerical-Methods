import { identitate, matvec, produs, reflector, transpusa } from '../../motor/numeric'
import { vectorDin } from '../../motor/valori'
import { reziduu, vector } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { dif } from '../comun'
import { matriceReflector } from '../factori'
import type { Fisa } from '../fisa'
import * as gen from '../generatoare'
import { reflexia } from '../plan'
import { EXEMPLU_QR } from './_comun'

const ALGORITM: Sursa = { doc: 'slide', curs: 'IV', titlu: 'Transformari ortogonale - reflectori' }

const fisa: Fisa = {
  id: 'RFG',
  capitol: 'cmmp',
  grup: 'ortogonal',
  ordine: 10,
  fel: 'direct',
  problema: 'transformare',
  titlu: { ro: 'RFG, reflector Householder pentru un vector', en: 'RFG, Householder reflector for a vector' },
  nume: { ro: 'RFG', en: 'RFG' },
  rezumat: { ro: 'reflectorul care anulează x(k+1 : m)', en: 'the reflector annihilating x(k+1 : m)' },
  descriere: {
    ro: 'Construiește reflectorul Householder U_k care anulează componentele k+1, ..., m ale unui vector x: U_k x are −σ pe poziția k și zerouri sub ea, unde |σ| este norma lui x(k : m), iar primele k − 1 componente rămân neschimbate. Vectorul Householder u este scalat: u_i = x_i/σ sub poziția k și u_k = 1 + x_k/σ. Partea lui de sub poziția k se scrie peste x, în locul zerourilor, iar β = u_k se păstrează separat. Când k = m sau x(k : m) = 0 nu este nimic de anulat: U_k = I, x rămâne neschimbat și β = 0. Este pasul de bază al algoritmului QR, care îl face pe rând pe primele min(m − 1, n) coloane ale unei matrice m × n.',
    en: 'Builds the Householder reflector U_k that annihilates components k+1, ..., m of a vector x: U_k x has −σ in position k and zeros below it, where |σ| is the norm of x(k : m), and the first k − 1 components stay unchanged. The Householder vector u is scaled: u_i = x_i/σ below position k and u_k = 1 + x_k/σ. Its part below position k overwrites x, in place of the zeros, and β = u_k is kept separately. When k = m or x(k : m) = 0 there is nothing to annihilate: U_k = I, x stays unchanged and β = 0. It is the basic step of algorithm QR, which does it in turn on the first min(m − 1, n) columns of an m × n matrix.',
  },
  precizie: {
    ro: 'σ are semnul lui x_k, deci u_k = 1 + |x_k|/‖x(k : m)‖ este o adunare, cu rezultatul între 1 și 2, și nu pierde cifre prin scăderea unor numere apropiate. De aceea, cât timp pătratele componentelor nu sunt nici prea mari, nici prea mici pentru a fi reprezentate cu toate cifrele, vectorul u calculat diferă de cel exact, în normă, cu cel mult de ordinul m ε_M, unde ε_M este precizia mașinii.',
    en: 'σ has the sign of x_k, so u_k = 1 + |x_k|/‖x(k : m)‖ is an addition, with a result between 1 and 2, and loses no digits by subtracting close numbers. This is why, as long as the squares of the components are neither too large nor too small to be represented with all their digits, the computed vector u differs from the exact one, in norm, by at most the order of m ε_M, where ε_M is the machine precision.',
  },
  alegere: {
    ro: 'Când sunt de anulat toate componentele unui vector de sub o poziție dată: un singur reflector le face 0 pe toate, pe când ROTG anulează câte una.',
    en: 'When all the components of a vector below a given position are to be annihilated: a single reflector makes them all 0, while ROTG annihilates one at a time.',
  },
  echivalent: [
    {
      apel: 'scipy.linalg.lapack.dlarfg(m, x[0], x[1:])',
      diferenta: {
        ro: 'Este pentru k = 1; pentru alt k primește doar partea x(k : m). Întoarce pe rând −σ, componentele 2, ..., m ale vectorului Householder și β. Vectorul are acolo prima componentă 1, deci cel de aici este de β ori mai mare. Când x(2 : m) = 0 întoarce β = 0 și lasă x neschimbat, chiar dacă x_1 ≠ 0.',
        en: 'It is for k = 1; for another k it receives only the part x(k : m). It returns in turn −σ, components 2, ..., m of the Householder vector and β. Its vector has the first component 1, so the one here is β times larger. When x(2 : m) = 0 it returns β = 0 and leaves x unchanged, even if x_1 ≠ 0.',
      },
    },
  ],

  surse: [
    { ...ALGORITM, ce: 'pseudocod' },
    { doc: 'carte', loc: 'secțiunea 3.1', ce: 'teorie', pentru: { ro: 'Convențiile β = 0 și sgn(0) = 1', en: 'The conventions β = 0 and sgn(0) = 1' } },
    { doc: 'carte', loc: 'relația (3.148)', ce: 'teorie', pentru: { ro: 'Precizia lui u', en: 'The accuracy of u' } },
  ],
  fataDeSursa: [
    {
      linii: [1, 1],
      text: {
        ro: 'Linie adăugată: m ← lungime(x). În curs, m se știe din x ∈ Rᵐ.',
        en: 'Added line: m ← len(x). In the course, m is known from x ∈ Rᵐ.',
      },
    },
    {
      linii: [2, 2],
      text: {
        ro: 'Linie adăugată: β ← 0.',
        en: 'Added line: β ← 0.',
      },
      greseala: {
        loc: ALGORITM,
        scrie: {
          ro: 'În curs, din algoritmul RFG lipsește valoarea lui β pentru k = m și pentru x(k : m) = 0, deși algoritmul RF, care aplică reflectorul, testează β ≠ 0.',
          en: 'In the course, the value of β for k = m and for x(k : m) = 0 is missing from algorithm RFG, although algorithm RF, which applies the reflector, tests β ≠ 0.',
        },
        corect: {
          ro: 'Valoarea lui β este atunci 0, adică U_k = I.',
          en: 'The value of β is then 0, that is U_k = I.',
        },
      },
    },
    {
      linii: [6, 6],
      text: {
        ro: 'Aici sgn(0) = 1, ca în cartea cursului. În Cursul IV valoarea lui sgn în 0 nu este dată; cu sgn(0) = 0, ca în multe limbaje de programare, pentru x_k = 0 ar ieși σ = 0, iar linia următoare ar împărți la 0.',
        en: 'Here sgn(0) = 1, as in the course book. In Course IV the value of sgn at 0 is not given; with sgn(0) = 0, as in many programming languages, x_k = 0 would give σ = 0, and the next line would divide by 0.',
      },
    },
    {
      linii: [7, 7],
      text: {
        ro: 'Cartea cursului numără ≈ 2(m − k) flopi și un radical, pentru vectorul u nescalat. Scalarea adaugă câte o împărțire pentru fiecare componentă, de aceea aici sunt ≈ 3(m − k + 1).',
        en: 'The course book counts ≈ 2(m − k) flops and one square root, for the unscaled vector u. The scaling adds one division for every component, which is why here there are ≈ 3(m − k + 1).',
      },
    },
    {
      linii: [7, 7],
      greseala: {
        loc: ALGORITM,
        scrie: {
          ro: 'În curs scrie: "Pentru a asigura stabilitate numerica si pentru ca vectorul u este esential determinat numai ca directie, realizam scalarea acestuia".',
          en: 'The course writes: "Pentru a asigura stabilitate numerica si pentru ca vectorul u este esential determinat numai ca directie, realizam scalarea acestuia" (to ensure numerical stability, and because the vector u is essentially determined only as a direction, we scale it).',
        },
        corect: {
          ro: 'Precizia vine din semnul lui σ, același cu al lui x_k. Scalarea nu schimbă ordinul erorilor de rotunjire; ea face ca β = u_k, deci pe lângă vector se memorează un singur număr.',
          en: 'The accuracy comes from the sign of σ, the same as that of x_k. The scaling does not change the order of the rounding errors; it makes β = u_k, so a single number is stored besides the vector.',
        },
      },
    },
  ],

  sursa: `m ← lungime(x)
β ← 0    % rămâne 0 când k = m sau x(k:m) = 0
dacă k < m atunci
    σ ← ‖x(k:m)‖
    dacă σ ≠ 0 atunci
        σ ← sgn(x_k) σ
        x_i ← u_i = x_i / σ, i = k : m
        β ← u_k = 1 + x_k
        x_k ← -σ`,
  pastrate: ['u'],
  traduceri: { '% rămâne 0 când k = m sau x(k:m) = 0': '% stays 0 when k = m or x(k:m) = 0' },
  variabile: {
    x: { ro: 'neschimbat până la poziția k − 1, −σ pe poziția k, iar sub ea componentele lui u; neschimbat de tot când β = 0', en: 'unchanged up to position k − 1, −σ in position k, and below it the components of u; unchanged altogether when β = 0' },
    β: { ro: 'u_k, componenta lui u de pe poziția k; 0 înseamnă U_k = I', en: 'u_k, the component of u in position k; 0 means U_k = I' },
    m: { ro: 'lungimea lui x', en: 'the length of x' },
    σ: { ro: 'norma lui x(k : m), cu semnul lui x_k', en: 'the norm of x(k : m), with the sign of x_k' },
  },

  intrari: [
    { nume: 'x', tip: 'vector', descriere: { ro: 'lungime m', en: 'length m' } },
    { nume: 'k', tip: 'scalar', descriere: { ro: 'indicele reflectorului', en: 'the index of the reflector' }, ipoteze: [{ natura: 'indice' }], cu: 'x' },
  ],
  exemple: [
    {
      id: 'prima-coloana-qr',
      titlu: { ro: 'trei componente, k = 1', en: 'three components, k = 1' },
      explicatie: {
        ro: 'σ = √(2² + (−1)² + 2²) = 3, cu semnul lui x_1 = 2. Rezultă u = (5/3, −1/3, 2/3), β = 5/3 și U_1 x = (−3, 0, 0); în x rămân −3 și, sub el, −1/3 și 2/3.',
        en: 'σ = √(2² + (−1)² + 2²) = 3, with the sign of x_1 = 2. This gives u = (5/3, −1/3, 2/3), β = 5/3 and U_1 x = (−3, 0, 0); x is left with −3 and, below it, −1/3 and 2/3.',
      },
      valori: { x: [2, -1, 2], k: 1 },
      sursa: EXEMPLU_QR,
      final: 'gata',
    },
    {
      id: 'xk-nul',
      titlu: { ro: 'x_k = 0: sgn(0) = 1', en: 'x_k = 0: sgn(0) = 1' },
      explicatie: {
        ro: 'Cu sgn(0) = 1, σ = 5, u = (1, 0.6, 0.8), β = 1 și U_1 x = (−5, 0, 0). Cu sgn(0) = 0, σ ar deveni 0 și împărțirea la σ nu s-ar putea face.',
        en: 'With sgn(0) = 1, σ = 5, u = (1, 0.6, 0.8), β = 1 and U_1 x = (−5, 0, 0). With sgn(0) = 0, σ would become 0 and the division by σ could not be done.',
      },
      valori: { x: [0, 3, 4], k: 1 },
      final: 'gata',
    },
    {
      id: 'nimic-de-anulat',
      titlu: { ro: 'nimic de anulat: β = 0', en: 'nothing to annihilate: β = 0' },
      explicatie: {
        ro: 'x(2 : 3) = 0, deci σ = 0 și reflectorul nu are ce anula: este matricea unitate, semnalată prin β = 0, iar x rămâne neschimbat.',
        en: 'x(2 : 3) = 0, so σ = 0 and the reflector has nothing to annihilate: it is the identity matrix, signalled by β = 0, and x stays unchanged.',
      },
      valori: { x: [2, 0, 0], k: 2 },
      final: 'gata',
    },
    {
      id: 'in-plan',
      titlu: { ro: 'în plan: x oglindit pe prima axă', en: 'in the plane: x mirrored onto the first axis' },
      explicatie: {
        ro: 'σ = 5, u = (1.6, 0.8) și β = 1.6. U_1 îl oglindește pe x = (3, 4) în (−5, 0), față de dreapta prin origine perpendiculară pe u; lungimea 5 se păstrează.',
        en: 'σ = 5, u = (1.6, 0.8) and β = 1.6. U_1 mirrors x = (3, 4) into (−5, 0), across the line through the origin perpendicular to u; the length 5 is kept.',
      },
      valori: { x: [3, 4], k: 1 },
      final: 'gata',
    },
    {
      id: 'k-de-la-0',
      titlu: { ro: 'k numărat de la 0', en: 'k counted from 0' },
      explicatie: {
        ro: 'Componentele lui x sunt numerotate de la 1, deci x(0 : 3) nu există și algoritmul se oprește la calculul normei. Pentru prima componentă, k = 1.',
        en: 'The components of x are numbered from 1, so x(0 : 3) does not exist and the algorithm stops when it computes the norm. For the first component, k = 1.',
      },
      valori: { x: [2, -1, 2], k: 0 },
      final: 'eroare',
    },
  ],
  iesiri: ['x', 'β'],

  cost: { ro: '≈ 3(m − k + 1) flopi și un radical', en: '≈ 3(m − k + 1) flops and one square root' },
  estimare: (x) => 3 * (x.forme.x[0] - x.scalari.k + 1),

  forma: 'U_k = I_m - \\dfrac{u u^T}{\\beta}, \\qquad U_k x = (x_1, \\dots, x_{k-1}, -\\sigma, 0, \\dots, 0)^T',
  etape: [
    {
      linii: [4, 6],
      tex: '\\sigma = \\operatorname{sgn}(x_k)\\, \\|x(k\\!:\\!m)\\|',
      text: { ro: 'norma părții care se transformă, cu semnul lui x_k', en: 'the norm of the part being transformed, with the sign of x_k' },
      notiuni: ['norma', 'anulare'],
    },
    {
      linii: [7, 8],
      tex: 'u_i = x_i / \\sigma \\;\\; (i > k), \\qquad u_k = 1 + x_k / \\sigma = \\beta',
      text: { ro: 'vectorul Householder scalat; β este componenta lui de pe poziția k', en: 'the scaled Householder vector; β is its component in position k' },
    },
    {
      linii: [9, 9],
      tex: '(U_k x)_k = -\\sigma',
      text: { ro: 'rezultatul transformării pe poziția k; sub ea ar fi zerouri, dar acolo se păstrează u', en: 'the result of the transformation in position k; below it there would be zeros, but u is kept there' },
    },
  ],
  notiuni: ['ortogonala', 'reflector', 'depasire'],

  legaturi: [],

  vederi: [matriceReflector('x', 'β', 'k')],
  scene: [
    {
      titlu: { ro: 'reflexia lui x', en: 'the reflection of x' },
      text: {
        ro: 'Reflectorul oglindește x față de dreapta întreruptă, perpendiculară pe vectorul Householder u (săgeata punctată). Aici u este desenat ca x + σe₁, iar algoritmul îl ține împărțit la σ: dreapta pe care stă este aceeași. Imaginea U₁x = (−σ, 0) este pe axa x₁, deci a doua ei componentă este 0. Oglinda, u și imaginea apar după ce algoritmul calculează β; pentru x = 0, β rămâne 0 și nu este nimic de oglindit.',
        en: 'The reflector mirrors x across the dashed line, perpendicular to the Householder vector u (the dotted arrow). Here u is drawn as x + σe₁, while the algorithm keeps it divided by σ: the line it lies on is the same. The image U₁x = (−σ, 0) is on the x₁ axis, so its second component is 0. The mirror, u and the image appear after the algorithm computes β; for x = 0, β stays 0 and there is nothing to mirror.',
      },
      legenda: { ajutor: { ro: 'dreapta față de care oglindește reflectorul', en: 'the line the reflector mirrors across' } },
      forme: reflexia('x', 'k', 'β'),
    },
  ],

  numpy: [
    '# U_k x are pe pozitia k norma lui x(k:m), cu semnul opus lui x_k',
    'print("np.linalg.norm(x[k - 1:]) =", np.linalg.norm(x[k - 1:]))',
    dif('abs({x}[k - 1])', 'np.linalg.norm(x[k - 1:])'),
  ],
  verifica: (d) => {
    // u are zerouri pana la k, beta pe pozitia k si partea esentiala, pastrata in x, sub ea
    const x0 = vector(d, 'x', 'intrari')
    const x = vector(d, 'x', 'stare')
    const k = typeof d.intrari.k === 'number' ? d.intrari.k : 1
    const beta = d.scalari.β ?? 0
    const u = vectorDin(x.d.map((v, i) => (i + 1 < k ? 0 : i + 1 === k ? beta : v)))
    const asteptat = vectorDin(x0.d.map((v, i) => (i + 1 < k ? v : i + 1 === k ? x.d[i] : 0)))
    const U = reflector(u, beta)
    return [
      reziduu({ ro: 'U_k x față de (x_1, ..., x_{k-1}, -σ, 0, ..., 0)', en: 'U_k x against (x_1, ..., x_{k-1}, -σ, 0, ..., 0)' }, matvec(U, x0), asteptat),
      reziduu({ ro: 'U_kᵀU_k față de I', en: 'U_kᵀU_k against I' }, produs(transpusa(U), U), identitate(x0.n)),
    ]
  },
  teste: {
    forme: [{ x: [3, 1] }, { x: [5, 1] }, { x: [2, 1] }],
    cost: { intrari: (n, r) => ({ x: gen.vector(n, r), k: 1 }), ordin: 1 },
    stricat: ['x_k ← -σ', 'x_k ← σ'],
  },
}

export default fisa

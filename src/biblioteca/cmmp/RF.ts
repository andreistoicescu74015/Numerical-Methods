import { matvec, norma2 } from '../../motor/numeric'
import { vectorDin } from '../../motor/valori'
import { reziduu, vector } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { dif } from '../comun'
import { vector as tablou } from '../factori'
import type { Fisa, Forma, Moment } from '../fisa'
import * as gen from '../generatoare'
import { EXEMPLU_QR } from './_comun'
import { dinRFG, reflectorPastrat } from './_reflectori'

const ALGORITM: Sursa = { doc: 'slide', curs: 'IV', titlu: 'Transformari ortogonale - reflectori' }
const CARTE: Sursa = { doc: 'carte', loc: 'secțiunea 3.1' }

const reflectorul = (m: Moment) => reflectorPastrat(tablou(m.intrari, 'u').d, 1, m.intrari.β as number)

const fisa: Fisa = {
  id: 'RF',
  capitol: 'cmmp',
  grup: 'ortogonal',
  ordine: 20,
  fel: 'direct',
  problema: 'transformare',
  titlu: { ro: 'RF, aplicarea unui reflector pe un vector', en: 'RF, applying a reflector to a vector' },
  nume: { ro: 'RF', en: 'RF' },
  rezumat: { ro: 'U_1 y, din u și β, fără să formeze U_1', en: 'U_1 y, from u and β, without forming U_1' },
  descriere: {
    ro: 'Aplică pe un vector y de lungime m reflectorul U_1 = I − uuᵀ/β construit de RFG cu k = 1: U_1 y = y − νu, cu ν = uᵀy/β. Matricea U_1 nu se formează: un produs scalar și o actualizare de vector costă 4m flopi, față de ≈ 2m² cât ar costa înmulțirea cu ea. Prima componentă a vectorului Householder este chiar β, iar RFG nu o scrie în u: lasă pe locul ei −σ, prima componentă a vectorului transformat. De aceea RF scrie β în u_1 cât lucrează, apoi pune la loc ce era acolo. Când β = 0, reflectorul este matricea unitate și y rămâne neschimbat.',
    en: 'Applies to a vector y of length m the reflector U_1 = I − uuᵀ/β built by RFG with k = 1: U_1 y = y − νu, with ν = uᵀy/β. The matrix U_1 is not formed: one dot product and one vector update cost 4m flops, against the ≈ 2m² that multiplying by it would cost. The first component of the Householder vector is β itself, and RFG does not write it in u: it leaves in its place −σ, the first component of the transformed vector. This is why RF writes β in u_1 while it works, then puts back what was there. When β = 0, the reflector is the identity matrix and y stays unchanged.',
  },
  precizie: {
    ro: 'Când perechea (u, β) este dată de RFG cu k = 1, vectorul calculat este exact (U_1 + ΔU)y, cu ‖ΔU‖_F cel mult de ordinul m ε_M, unde ε_M este precizia mașinii: rotunjirile au efectul unei schimbări mici a lui U_1.',
    en: 'When the pair (u, β) is given by RFG with k = 1, the computed vector is exactly (U_1 + ΔU)y, with ‖ΔU‖_F at most of the order of m ε_M, where ε_M is the machine precision: the roundings have the effect of a small change of U_1.',
  },
  echivalent: [
    {
      apel: 'scipy.linalg.lapack.dlarf(v, τ, y.reshape(-1, 1), numpy.zeros(1))',
      diferenta: {
        ro: 'Face același lucru, dar scrie reflectorul I − τvvᵀ: v este u cu β pe prima poziție, în locul lui −σ, iar τ = 1/β, sau 0 când β = 0. Primește o matrice și o înmulțește la stânga sau la dreapta, de aceea y se dă ca o matrice cu o coloană.',
        en: 'It does the same thing, but writes the reflector as I − τvvᵀ: v is u with β in the first position, in place of −σ, and τ = 1/β, or 0 when β = 0. It receives a matrix and multiplies it from the left or from the right, which is why y is given as a matrix with one column.',
      },
    },
  ],

  surse: [
    { ...ALGORITM, ce: 'pseudocod' },
    { ...CARTE, ce: 'teorie', pentru: { ro: 'De ce u_1 se pune la loc', en: 'Why u_1 is put back' } },
    { doc: 'carte', loc: 'relația (3.149)', ce: 'teorie', pentru: { ro: 'Precizia', en: 'The accuracy' } },
    { doc: 'carte', loc: 'Algoritmul 3.1', ce: 'cost' },
  ],
  fataDeSursa: [
    {
      linii: [1, 1],
      text: {
        ro: 'Linie adăugată: m ← lungime(u). În curs, m se știe din y ∈ Rᵐ.',
        en: 'Added line: m ← len(u). In the course, m is known from y ∈ Rᵐ.',
      },
    },
    {
      linii: [5, 6],
      text: {
        ro: 'Cartea cursului numără ≈ 4(m − k) flopi pentru un reflector de indice k. Aici k = 1, iar numărul exact este 4m: 2m − 1 pentru sumă, o împărțire și 2m pentru actualizarea lui y.',
        en: 'The course book counts ≈ 4(m − k) flops for a reflector of index k. Here k = 1, and the exact number is 4m: 2m − 1 for the sum, one division and 2m for the update of y.',
      },
    },
    {
      linii: [5, 5],
      greseala: {
        loc: CARTE,
        scrie: {
          ro: 'În cartea cursului, înaintea procedurii RF, scrie "vectorul transformat poate fi calculat efectuând numai adunări și înmulțiri".',
          en: 'In the course book, before procedure RF, one reads "vectorul transformat poate fi calculat efectuând numai adunări și înmulțiri" (the transformed vector can be computed with additions and multiplications only).',
        },
        corect: {
          ro: 'Mai este nevoie de o împărțire, la β, când se calculează ν (în carte, α = −ν).',
          en: 'One division is needed as well, by β, when ν is computed (in the book, α = −ν).',
        },
      },
    },
  ],

  sursa: `m ← lungime(u)
dacă β ≠ 0 atunci    % β = 0 înseamnă U_1 = I
    t ← u_1
    u_1 ← β
    ν ← (Σ_{i=1}^{m} u_i y_i) / β
    y_i ← y_i - ν u_i, i = 1 : m
    u_1 ← t`,
  traduceri: { '% β = 0 înseamnă U_1 = I': '% β = 0 means U_1 = I' },
  variabile: {
    y: { ro: 'vectorul transformat, U_1 y', en: 'the transformed vector, U_1 y' },
    m: { ro: 'lungimea lui u și a lui y', en: 'the length of u and of y' },
    t: { ro: 'vechiul u_1, pus deoparte cât timp în locul lui stă β; este −σ când u vine de la RFG cu k = 1', en: 'the old u_1, put aside while β stands in its place; it is −σ when u comes from RFG with k = 1' },
    ν: { ro: 'uᵀy/β: de câte ori se scade u din y', en: 'uᵀy/β: how many times u is subtracted from y' },
  },

  intrari: [
    { nume: 'u', tip: 'vector', descriere: { ro: 'lungime m, ce lasă RFG cu k = 1 în locul lui x: −σ, apoi componentele 2, ..., m ale vectorului Householder', en: 'length m, what RFG with k = 1 leaves in place of x: −σ, then components 2, ..., m of the Householder vector' }, aleator: 'vectorHouseholder', vineDin: { algoritm: 'RFG', iesire: 'x', cu: { k: 1 } } },
    { nume: 'β', tip: 'scalar', descriere: { ro: 'scalarul reflectorului', en: 'the scalar of the reflector' }, ipoteze: [{ natura: 'scalarReflector', sursa: ALGORITM }], cu: 'u', vineDin: { algoritm: 'RFG', iesire: 'β', cu: { k: 1 } } },
    { nume: 'y', tip: 'vector', descriere: { ro: 'lungime m, vectorul care se transformă', en: 'length m, the vector to transform' }, dimensiune: ['u', 'lungime'] },
  ],
  exemple: [
    {
      id: 'a-doua-coloana',
      titlu: { ro: 'a doua coloană a unei matrice', en: 'the second column of a matrix' },
      explicatie: {
        ro: 'u și β sunt date de RFG, cu k = 1, pe x = (2, −1, 2), prima coloană a matricei [2 3; −1 1; 2 −1], iar y este a doua ei coloană. Vectorul Householder este (5/3, −1/3, 2/3), deci ν = (5 − 1/3 − 2/3)/(5/3) = 2.4 și U_1 y = y − 2.4u = (−1, 1.8, −2.6). Lungimea nu se schimbă: ‖y‖² = ‖U_1 y‖² = 11. La sfârșit, u_1 este din nou −3. Sunt 12 flopi.',
        en: 'u and β are given by RFG, with k = 1, on x = (2, −1, 2), the first column of the matrix [2 3; −1 1; 2 −1], and y is its second column. The Householder vector is (5/3, −1/3, 2/3), so ν = (5 − 1/3 − 2/3)/(5/3) = 2.4 and U_1 y = y − 2.4u = (−1, 1.8, −2.6). The length does not change: ‖y‖² = ‖U_1 y‖² = 11. At the end, u_1 is −3 again. This takes 12 flops.',
      },
      valori: { u: [-3, -1 / 3, 2 / 3], β: 5 / 3, y: [3, 1, -1] },
      sursa: EXEMPLU_QR,
      final: 'gata',
    },
    {
      id: 'vectorul-lui-rfg',
      titlu: { ro: 'chiar vectorul din care s-a construit reflectorul', en: 'the very vector the reflector was built from' },
      explicatie: {
        ro: 'RFG, cu k = 1, construiește u și β din x = (2, 2, 0, 1), pentru care σ = 3. Pe y = x, ν = 5/(5/3) = 3, adică σ, și U_1 y = (−3, 0, 0, 0). Prima componentă este cea pe care RFG o lasă în u_1; el o scrie direct, fără să facă înmulțirea.',
        en: 'RFG, with k = 1, builds u and β from x = (2, 2, 0, 1), for which σ = 3. For y = x, ν = 5/(5/3) = 3, that is σ, and U_1 y = (−3, 0, 0, 0). The first component is the one that RFG leaves in u_1; it writes it directly, without doing the multiplication.',
      },
      valori: { u: [-3, 2 / 3, 0, 1 / 3], β: 5 / 3, y: [2, 2, 0, 1] },
      final: 'gata',
    },
    {
      id: 'in-plan',
      titlu: { ro: 'în plan: y oglindit', en: 'in the plane: y mirrored' },
      explicatie: {
        ro: 'Reflectorul vine de la x = (3, 4): vectorul Householder este (1.6, 0.8), iar β = 1.6. Pentru y = (1, 2), ν = 3.2/1.6 = 2 și U_1 y = (−2.2, 0.4). Este oglindirea lui y față de dreapta prin origine perpendiculară pe u; lungimea √5 se păstrează.',
        en: 'The reflector comes from x = (3, 4): the Householder vector is (1.6, 0.8), and β = 1.6. For y = (1, 2), ν = 3.2/1.6 = 2 and U_1 y = (−2.2, 0.4). It is the mirror image of y across the line through the origin perpendicular to u; the length √5 is kept.',
      },
      valori: { u: [-5, 0.8], β: 1.6, y: [1, 2] },
      final: 'gata',
    },
    {
      id: 'beta-nul',
      titlu: { ro: 'β = 0: reflectorul este I', en: 'β = 0: the reflector is I' },
      explicatie: {
        ro: 'Pe vectorul nul RFG nu are ce anula: lasă u = (0, 0, 0) și β = 0, care înseamnă U_1 = I. RF nu face niciun flop, iar y rămâne (1, 2, 3); fără testul β ≠ 0 ar împărți la 0.',
        en: 'On the zero vector RFG has nothing to annihilate: it leaves u = (0, 0, 0) and β = 0, which means U_1 = I. RF does no flop, and y stays (1, 2, 3); without the test β ≠ 0 it would divide by 0.',
      },
      valori: { u: [0, 0, 0], β: 0, y: [1, 2, 3] },
      final: 'gata',
    },
    {
      id: 'beta-strain',
      titlu: { ro: 'un β care nu este al lui u', en: 'a β that does not belong to u' },
      explicatie: {
        ro: 'Pentru u_2 = −1/3 și u_3 = 2/3, scalarul dat de RFG este 5/3. Cu β = 1, jumătate din β² + u_2² + u_3² este 7/9, nu 1, deci I − uuᵀ/β nu mai este ortogonală. Algoritmul ajunge la capăt fără niciun semnal, dar norma lui y scade de la 3.317 la 3.037.',
        en: 'For u_2 = −1/3 and u_3 = 2/3, the scalar given by RFG is 5/3. With β = 1, half of β² + u_2² + u_3² is 7/9, not 1, so I − uuᵀ/β is no longer orthogonal. The algorithm runs to the end with no signal, but the norm of y drops from 3.317 to 3.037.',
      },
      valori: { u: [-3, -1 / 3, 2 / 3], β: 1, y: [3, 1, -1] },
      final: 'altRezultat',
    },
  ],
  iesiri: ['y'],

  cost: { ro: '4m flopi când β ≠ 0 și niciunul când β = 0', en: '4m flops when β ≠ 0 and none when β = 0' },
  estimare: (x) => (x.scalari.β === 0 ? 0 : 4 * x.forme.u[0]),

  forma: 'U_1 y = y - \\nu\\, u, \\qquad \\nu = \\dfrac{u^T y}{\\beta}, \\qquad u = (\\beta, u_2, \\dots, u_m)^T',
  etape: [
    {
      linii: [3, 4],
      tex: 'u_1 = \\beta',
      text: { ro: 'vectorul Householder are pe prima poziție β; vechiul u_1, unde RFG a lăsat −σ, se pune deoparte', en: 'the Householder vector has β in the first position; the old u_1, where RFG left −σ, is put aside' },
      notiuni: ['reflector'],
    },
    {
      linii: [5, 5],
      tex: '\\nu = \\dfrac{u^T y}{\\beta}',
      text: { ro: 'produsul scalar dintre u și y, împărțit la β', en: 'the dot product of u and y, divided by β' },
      notiuni: ['produs_scalar'],
    },
    {
      linii: [6, 6],
      tex: 'y \\leftarrow y - \\nu\\, u = U_1 y',
      text: { ro: 'din y se scade de două ori partea lui de pe direcția lui u; νu este dublul acestei părți, pentru că β = ‖u‖²/2', en: 'the part of y along the direction of u is subtracted twice; νu is double that part, because β = ‖u‖²/2' },
      notiuni: ['reflector_oglinda'],
    },
    {
      linii: [7, 7],
      tex: 'u_1 = -\\sigma',
      text: { ro: 'u rămâne cum l-a lăsat RFG', en: 'u stays as RFG left it' },
    },
  ],
  notiuni: ['ortogonala'],

  legaturi: [
    {
      cu: 'RFG',
      fel: 'continua',
      schimbare: {
        ro: 'Pornește de la u și β, date de RFG cu k = 1, și aplică același reflector pe alt vector; RFG îl construiește și îl aplică doar pe vectorul din care l-a construit.',
        en: 'It starts from u and β, given by RFG with k = 1, and applies the same reflector to another vector; RFG builds it and applies it only to the vector it was built from.',
      },
      castig: {
        ro: 'Un reflector construit o dată de RFG cu k = 1, pentru ≈ 3m flopi și un radical, se aplică oricărui alt vector cu 4m flopi.',
        en: 'A reflector built once by RFG with k = 1, for ≈ 3m flops and one square root, is applied to any other vector with 4m flops.',
      },
      // vectorul din care a venit reflectorul: x = U_1(−σ, 0, ..., 0), adica σ(β − 1, u_2, ..., u_m); pentru β = 0, chiar u
      intrari: (v) => {
        const [u, beta] = [v.u as number[], v.β as number]
        return { x: beta === 0 ? u : u.map((e, i) => -u[0] * (i === 0 ? beta - 1 : e)), k: 1 }
      },
    },
  ],

  vederi: [
    {
      nume: 'U_1',
      text: { ro: 'I − uuᵀ/β, cu β pe prima poziție a lui u, reflectorul ca matrice; algoritmul nu îl formează', en: 'I − uuᵀ/β, with β in the first position of u, the reflector as a matrix; the algorithm never forms it' },
      calcul: reflectorul,
    },
  ],
  scene: [
    {
      titlu: { ro: 'reflexia lui y', en: 'the reflection of y' },
      text: {
        ro: 'Reflectorul oglindește y față de dreapta întreruptă, care trece prin origine și este perpendiculară pe vectorul Householder (β, u₂), desenat ca săgeata punctată. Din y se scade νu, adică de două ori proiecția lui pe direcția lui u, deci imaginea U₁y este la aceeași distanță de dreaptă, de cealaltă parte. Imaginea apare după ce algoritmul calculează ν; când β = 0, nu este nicio oglindă și y rămâne pe loc.',
        en: 'The reflector mirrors y across the dashed line, which passes through the origin and is perpendicular to the Householder vector (β, u₂), drawn as the dotted arrow. From y the algorithm subtracts νu, that is twice its projection on the direction of u, so the image U₁y is at the same distance from the line, on the other side. The image appears after the algorithm computes ν; when β = 0 there is no mirror and y stays in place.',
      },
      legenda: {
        data: { ro: 'vectorul y', en: 'the vector y' },
        rezultat: { ro: 'imaginea lui, U₁y', en: 'its image, U₁y' },
        ajutor: { ro: 'oglinda și vectorul Householder', en: 'the mirror and the Householder vector' },
      },
      forme: (m) => {
        const [y, u2, beta] = [tablou(m.intrari, 'y').d, tablou(m.intrari, 'u').d[1], m.intrari.β as number]
        if (y.length !== 2) return null
        const intrare: Forma = { fel: 'vector', la: [y[0], y[1]], rol: 'data', nume: 'y' }
        if (beta === 0) return [intrare]
        const nu = m.scalari.ν
        const imagine: Forma[] = nu === undefined ? [] : [{ fel: 'vector', la: [y[0] - nu * beta, y[1] - nu * u2], rol: 'rezultat', nume: 'U₁y' }]
        return [
          { fel: 'dreapta', a: [beta, u2], b: 0, rol: 'ajutor' },
          { fel: 'vector', la: [beta, u2], rol: 'ajutor', nume: 'u' },
          intrare,
          ...imagine,
        ]
      },
    },
  ],

  numpy: [
    '# U_1 format ca matrice, cu beta pe prima pozitie a lui u',
    'u1 = np.concatenate(([beta], u[1:]))',
    'U1 = np.eye(len(u)) if beta == 0 else np.eye(len(u)) - np.outer(u1, u1) / beta',
    dif('{y}', 'U1 @ y'),
  ],
  verifica: (d) => {
    const [u0, y0, y] = [vector(d, 'u', 'intrari'), vector(d, 'y', 'intrari'), vector(d, 'y', 'stare')]
    const U = reflectorPastrat(u0.d, 1, d.intrari.β as number)
    return [
      reziduu({ ro: 'y la sfârșit față de U_1 y, cu U_1 formată ca matrice', en: 'y at the end against U_1 y, with U_1 formed as a matrix' }, y, matvec(U, y0)),
      reziduu({ ro: '‖y‖ la sfârșit față de ‖y‖ la început', en: '‖y‖ at the end against ‖y‖ at the start' }, vectorDin([norma2(y.d)]), vectorDin([norma2(y0.d)])),
      reziduu({ ro: 'u la sfârșit față de u la început', en: 'u at the end against u at the start' }, vector(d, 'u', 'stare'), u0),
    ]
  },
  teste: {
    forme: [{ u: [3, 1] }, { u: [5, 1] }, { u: [2, 1] }],
    cost: { intrari: (n, r) => ({ ...dinRFG(n, r), y: gen.vector(n, r) }), ordin: 1, exact: true },
    stricat: ['y_i - ν u_i', 'y_i + ν u_i'],
  },
}

export default fisa

import { identitate, matvec, produs, reflector, transpusa } from '../../motor/numeric'
import { vectorDin } from '../../motor/valori'
import { reziduu, vector } from '../../motor/verificare'
import { dif } from '../comun'
import * as gen from '../generatoare'
import type { Algoritm } from '../tipuri'

const alg: Algoritm = {
  id: 'RFG',
  capitol: 'cmmp',
  grup: 'ortogonal',
  ordine: 10,
  fel: 'direct',
  notiuni: ['ortogonala', 'norma', 'reflector'],
  titlu: { ro: 'RFG, reflector Householder pentru un vector', en: 'RFG, Householder reflector for a vector' },
  nume: { ro: 'RFG', en: 'RFG' },
  descriere: {
    ro: 'Construiește reflectorul Householder U_k care anulează componentele k+1, ..., m ale unui vector x: U_k x are −σ pe poziția k și zerouri sub ea, unde |σ| este norma lui x(k : m). Vectorul Householder u se scalează ca în curs (u_i = x_i/σ, u_k = 1 + x_k/σ); partea lui de sub poziția k se scrie peste x, în locul zerourilor, iar β = u_k se păstrează separat.',
    en: 'Builds the Householder reflector U_k that annihilates components k+1, ..., m of a vector x: U_k x has −σ in position k and zeros below it, where |σ| is the norm of x(k : m). The Householder vector u is scaled as in the course (u_i = x_i/σ, u_k = 1 + x_k/σ); its part below position k overwrites x, in place of the zeros, and β = u_k is kept separately.',
  },
  origine: 'slide',
  curs: {
    ro: 'Curs IV, slide-ul "Transformari ortogonale - reflectori", algoritmul RFG. Linia β ← 0 nu este pe slide; este convenția cărții cursului pentru cazul în care nu este nimic de anulat (reflectorul este atunci I, semnalat prin β = 0). Exemplul este prima coloană a matricei din exemplul de triangularizare ortogonală și dă valorile de acolo: σ = 3, u = (5/3, −1/3, 2/3), β = 5/3. Vederea geometrică apare pentru un vector de lungime 2 cu k = 1; exemplul are lungimea 3.',
    en: 'Course IV, slide "Transformari ortogonale - reflectori", algorithm RFG. The line β ← 0 is not on the slide; it is the convention of the book of the course for the case when there is nothing to annihilate (the reflector is then I, signalled by β = 0). The example is the first column of the matrix in the orthogonal triangularization example and gives the values found there: σ = 3, u = (5/3, −1/3, 2/3), β = 5/3. The geometric view appears for a vector of length 2 with k = 1; the example has length 3.',
  },
  cost: { ro: '≈ 3(m − k + 1) flopi și un radical, numărați pe pseudocod', en: '≈ 3(m − k + 1) flops and one square root, counted on the pseudocode' },
  estimare: (x) => 3 * (x.forme.x[0] - x.scalari.k + 1),
  forma: 'U_k = I_m - \\dfrac{u u^T}{\\beta}, \\qquad U_k x = (x_1, \\dots, x_{k-1}, -\\sigma, 0, \\dots, 0)^T',
  etape: [
    {
      linii: [4, 6],
      tex: '\\sigma = \\operatorname{sgn}(x_k)\\, \\|x(k\\!:\\!m)\\|',
      text: { ro: 'norma părții care se transformă, cu semnul lui x_k', en: 'the norm of the part being transformed, with the sign of x_k' },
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
  practic: {
    ro: 'Este pasul de bază al triangularizării ortogonale (Algoritmul QR). Slide-ul motivează scalarea prin stabilitatea numerică și prin faptul că u contează doar ca direcție; după scalare β = u_k, deci pe lângă vector se memorează un singur număr. Semnul lui σ este cel al lui x_k, ca u_k = 1 + |x_k|/‖x(k : m)‖ să fie între 1 și 2, fără scăderi de numere apropiate; cartea cursului (pagina 129) numește alegerea esențială pentru stabilitate. Tot cartea cere sgn(0) = 1: cu convenția sgn(0) = 0 a multor limbaje, pentru x_k = 0 linia σ ← sgn(x_k) σ ar da σ = 0 și împărțirea la σ de pe linia următoare nu s-ar mai putea face (contraexemplul "x_k = 0: sgn(0) = 1"). Reflectorul nu se formează ca matrice: pe un vector y se aplică prin y ← y − ν u, cu ν = uᵀy / β.',
    en: 'It is the basic step of orthogonal triangularization (Algorithm QR). The slide motivates the scaling by numerical stability and by the fact that u matters only as a direction; after scaling β = u_k, so a single number is stored besides the vector. The sign of σ is that of x_k, so that u_k = 1 + |x_k|/‖x(k : m)‖ lies between 1 and 2, with no subtraction of close numbers; the book of the course (page 129) calls this choice essential for stability. The book also requires sgn(0) = 1: with the convention sgn(0) = 0 of many languages, for x_k = 0 the line σ ← sgn(x_k) σ would give σ = 0 and the division by σ on the next line could not be done (the counterexample "x_k = 0: sgn(0) = 1"). The reflector is not formed as a matrix: it is applied to a vector y by y ← y − ν u, with ν = uᵀy / β.',
  },
  iesiri: ['x', 'β'],
  numpy: [
    '# U_k x are pe pozitia k norma lui x(k:m), cu semnul opus lui x_k',
    'print("np.linalg.norm(x[k - 1:]) =", np.linalg.norm(x[k - 1:]))',
    dif('abs({x}[k - 1])', 'np.linalg.norm(x[k - 1:])'),
  ],
  sursa: `m ← lungime(x)
β ← 0    % nu este pe slide
dacă k < m atunci
    σ ← ‖x(k:m)‖
    dacă σ ≠ 0 atunci
        σ ← sgn(x_k) σ
        x_i ← u_i = x_i / σ, i = k : m
        β ← u_k = 1 + x_k
        x_k ← -σ`,
  intrari: [
    { nume: 'x', tip: 'vector', exemplu: [2, -1, 2], descriere: { ro: 'lungime m', en: 'length m' } },
    { nume: 'k', tip: 'scalar', exemplu: 1, descriere: { ro: 'indicele reflectorului, un întreg între 1 și m', en: 'the index of the reflector, an integer between 1 and m' }, natura: 'indice', cu: 'x' },
  ],
  vederi: 'reflector',
  geometrie: 'reflector',
  contraexemple: [
    {
      titlu: { ro: 'x_k = 0: sgn(0) = 1', en: 'x_k = 0: sgn(0) = 1' },
      explicatie: {
        ro: 'Cu sgn(0) = 1, cum o definește cartea cursului, σ = 5, u = (1, 0.6, 0.8), β = 1 și U₁x = (−5, 0, 0). Cu un sgn(0) = 0, σ ar deveni 0 și împărțirea la σ nu s-ar putea face.',
        en: 'With sgn(0) = 1, as the book of the course defines it, σ = 5, u = (1, 0.6, 0.8), β = 1 and U₁x = (−5, 0, 0). With sgn(0) = 0, σ would become 0 and the division by σ could not be done.',
      },
      valori: { x: [0, 3, 4], k: 1 },
      final: 'gata',
    },
    {
      titlu: { ro: 'nimic de anulat: β = 0', en: 'nothing to annihilate: β = 0' },
      explicatie: {
        ro: 'x(2:3) = 0, deci reflectorul nu are ce anula: este matricea unitate, semnalată prin β = 0 (convenția cărții cursului), iar x rămâne neschimbat.',
        en: 'x(2:3) = 0, so the reflector has nothing to annihilate: it is the identity matrix, signalled by β = 0 (the convention of the book of the course), and x stays unchanged.',
      },
      valori: { x: [2, 0, 0], k: 2 },
      final: 'gata',
    },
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
  },
}

export default alg

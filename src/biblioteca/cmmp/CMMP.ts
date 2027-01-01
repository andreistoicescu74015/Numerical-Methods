import { diferenta, matvec, norma2, normaMax, transpusa } from '../../motor/numeric'
import { vectorDin } from '../../motor/valori'
import { matrice, reziduu, scara, vector } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { dif } from '../comun'
import { cate, matrice as tabloul, vector as sirul } from '../factori'
import type { Fisa, Invariant } from '../fisa'
import * as gen from '../generatoare'
import { TRIANGULARIZARE } from './_comun'
import { abatereReflectori, factorQ, factorulQ, flopiTORT, reflectorulPasului, verificaReflectori } from './_nescalat'
import sqr from './SQR'

const ALGORITM: Sursa = { doc: 'laborator', nr: 4, loc: 'Algoritmul 4.6' }
const TEOREMA: Sursa = { doc: 'laborator', nr: 4, loc: 'Teorema 4.5' }
const EXERCITIU: Sursa = { doc: 'laborator', nr: 4, loc: 'exercițiul 1' }

// Bucla principala este cea care duce b in d; triangularizarea este facuta de apel, inaintea ei.
const invariant: Invariant = {
  tex: ({ completi: c }) => `b^{(${c + 1})} = ${c === 0 ? '' : c === 1 ? 'U_{1}\\, ' : c === 2 ? 'U_{2} U_{1}\\, ' : `U_{${c}} \\cdots U_{1}\\, `}b`,
  text: (m) => {
    const c = m.completi
    if (c === 0) return { ro: 'Niciun reflector nu a fost încă aplicat: termenul liber curent este chiar b.', en: 'No reflector has been applied yet: the current right-hand side is b itself.' }
    const pornit = {
      ro: `Termenul liber curent este b înmulțit cu ${cate(c, 'primul reflector, U_1', 'primii {0} reflectori, U_1 până la U_{0}')}, iar norma lui euclidiană a rămas cea a lui b.`,
      en: `The current right-hand side is b multiplied by ${cate(c, 'the first reflector, U_1', 'the first {0} reflectors, U_1 to U_{0}')}, and its Euclidean norm is still that of b.`,
    }
    if (c < tabloul(m.intrari, 'A').n) return pornit
    return { ro: `${pornit.ro} Aceiași reflectori au dus A în R, deci, cu d termenul liber curent, ‖b − Ax‖ = ‖d − Rx‖ pentru orice x.`, en: `${pornit.en} The same reflectors took A into R, so, with d the current right-hand side, ‖b − Ax‖ = ‖d − Rx‖ for every x.` }
  },
  abatere: (m) => abatereReflectori(m, sirul(m.intrari, 'b'), sirul(m.stare, 'b')),
  seMentine: {
    text: {
      ro: 'Pasul k înmulțește termenul liber curent la stânga cu reflectorul U_k: instrucțiunea b_i ← b_i − τ u_ik scade din el vectorul u_k înmulțit cu τ, adică produsul scalar dintre u_k și termenul liber, împărțit la β_k (împărțirea cere β_k ≠ 0). Vectorul u_k are zerouri în primele k − 1 poziții, deci primele k − 1 elemente nu se schimbă, iar suma și bucla pornesc de la i = k. U_k este ortogonală, deci norma euclidiană nu se schimbă.',
      en: 'Step k multiplies the current right-hand side on the left by the reflector U_k: the instruction b_i ← b_i − τ u_ik subtracts from it the vector u_k times τ, that is the dot product of u_k and the right-hand side, divided by β_k (the division needs β_k ≠ 0). The vector u_k has zeros in the first k − 1 positions, so the first k − 1 entries do not change, and the sum and the loop start at i = k. U_k is orthogonal, so the Euclidean norm does not change.',
    },
    formula: 'b^{(k+1)} = U_k\\, b^{(k)} = U_k \\cdots U_1\\, b, \\qquad U_k = I - \\frac{u_k u_k^T}{\\beta_k}',
  },
}

const fisa: Fisa = {
  id: 'CMMP',
  capitol: 'cmmp',
  grup: 'cmmp',
  ordine: 20,
  fel: 'direct',
  problema: 'cmmp',
  titlu: { ro: 'CMMP, cele mai mici pătrate prin TORT și UTRIS', en: 'CMMP, least squares through TORT and UTRIS' },
  nume: { ro: 'CMMP', en: 'CMMP' },
  rezumat: { ro: 'x cu ‖b − Ax‖ minimă, cu TORT', en: 'x with ‖b − Ax‖ minimal, with TORT' },
  descriere: {
    ro: 'Pentru un sistem cu mai multe ecuații decât necunoscute (m > n), găsește x pentru care reziduul b − Ax are norma cât mai mică. TORT aduce A la forma superior triunghiulară R și întoarce vectorii u_k, pe coloanele lui U, și scalarii β_k ai celor n reflectori. Aceiași reflectori se aplică apoi lui b, în aceeași ordine: d = U_n ··· U_1 b, scris peste b. Ei păstrează normele, deci ‖b − Ax‖ = ‖d − Rx‖, unde R are doar zerouri după linia n. UTRIS face 0 primele n componente ale lui d − Rx, rezolvând R′x = d′ cu primele n linii. Restul lui d nu poate fi schimbat de niciun x: norma lui, ‖d(n+1 : m)‖, este norma reziduului minim.',
    en: 'For a system with more equations than unknowns (m > n), finds the x for which the residual b − Ax has the smallest norm. TORT brings A to upper triangular form R and returns the vectors u_k, in the columns of U, and the scalars β_k of the n reflectors. The same reflectors are then applied to b, in the same order: d = U_n ··· U_1 b, written over b. They keep norms, so ‖b − Ax‖ = ‖d − Rx‖, where R has only zeros after row n. UTRIS makes the first n components of d − Rx equal to 0, by solving R′x = d′ with the first n rows. The rest of d cannot be changed by any x: its norm, ‖d(n+1 : m)‖, is the norm of the minimal residual.',
  },
  // aceleasi operatii ca la SQR, deci aceeasi margine si aceeasi oprire
  precizie: sqr.precizie,
  echivalent: [
    {
      apel: 'numpy.linalg.lstsq(A, b, rcond=None)',
      diferenta: {
        ro: 'Întoarce, pe lângă x, pătratul normei reziduului minim, rangul și valorile singulare ale lui A, nu reflectorii. Dacă A are coloane liniar dependente, nu se oprește: dă soluția de normă minimă, iar în locul pătratului normei întoarce o listă goală.',
        en: 'It returns, besides x, the squared norm of the minimal residual, the rank and the singular values of A, not the reflectors. If A has linearly dependent columns, it does not stop: it gives the solution of minimal norm, and returns an empty list in place of the squared norm.',
      },
    },
  ],

  surse: [
    { ...ALGORITM, ce: 'pseudocod' },
    { ...TEOREMA, ce: 'teorie', pentru: { ro: 'Când este soluția unică', en: 'When the solution is unique' } },
    { doc: 'laborator', nr: 4, loc: 'secțiunea 4.2.1', ce: 'teorie', pentru: { ro: 'Reziduul minim', en: 'The minimal residual' } },
    { doc: 'carte', loc: 'relația (3.153)', ce: 'teorie', pentru: { ro: 'Stabilitatea', en: 'Stability' } },
    { ...TRIANGULARIZARE, ce: 'cost', pentru: { ro: 'Costul triangularizării', en: 'The cost of the triangularization' } },
    { doc: 'carte', loc: 'Algoritmul 3.8', ce: 'cost', pentru: { ro: 'Costul rezolvării', en: 'The cost of the solution' } },
  ],
  fataDeSursa: [
    {
      greseala: {
        loc: ALGORITM,
        scrie: {
          ro: 'În laborator scrie "un vector b ∈ Rⁿ".',
          en: 'The laboratory writes "un vector b ∈ Rⁿ" (a vector b ∈ Rⁿ).',
        },
        corect: {
          ro: 'Este b ∈ Rᵐ: sistemul are m ecuații, iar algoritmul citește b_i până la i = m.',
          en: 'It is b ∈ Rᵐ: the system has m equations, and the algorithm reads b_i up to i = m.',
        },
      },
    },
  ],

  sursa: `[R, U, β] ← TORT(A)
pentru k = 1 : n
    τ ← (Σ_{i=k}^{m} u_ik b_i) / β_k
    pentru i = k : m
        b_i ← b_i - τ u_ik
x ← UTRIS(R(1:n, :), b(1:n))`,
  variabile: {
    x: { ro: 'soluția în sensul celor mai mici pătrate', en: 'the least squares solution' },
    b: { ro: 'd = U_n ··· U_1 b: primele n componente sunt termenul liber al sistemului triunghiular, iar norma celorlalte este norma reziduului minim', en: 'd = U_n ··· U_1 b: the first n components are the right-hand side of the triangular system, and the norm of the others is the norm of the minimal residual' },
    R: { ro: 'matricea superior triunghiulară dată de TORT, cu m linii; cele de după linia n sunt nule', en: 'the upper triangular matrix given by TORT, with m rows; the ones after row n are zero' },
    U: { ro: 'vectorii Householder nescalați ai reflectorilor, u_k în coloana k', en: 'the unscaled Householder vectors of the reflectors, u_k in column k' },
    β: { ro: 'scalarii reflectorilor, β_k = ‖u_k‖²/2', en: 'the scalars of the reflectors, β_k = ‖u_k‖²/2' },
    τ: { ro: 'τ = u_kᵀ b / β_k: de câte ori se scade u_k din b', en: 'τ = u_kᵀ b / β_k: how many times u_k is subtracted from b' },
  },

  intrari: [
    { nume: 'A', tip: 'matrice', descriere: { ro: 'm × n', en: 'm × n' }, ipoteze: [{ natura: 'coloaneIndependente', sursa: TEOREMA }] },
    { nume: 'b', tip: 'vector', descriere: { ro: 'lungime m', en: 'length m' }, dimensiune: ['A', 'linii'] },
  ],
  exemple: [
    {
      id: 'trei-ecuatii',
      titlu: { ro: 'trei ecuații, două necunoscute', en: 'three equations, two unknowns' },
      explicatie: {
        ro: 'TORT dă R = [−3 −1; 0 −√10; 0 0], cu u_1 = (5, −1, 2) și β_1 = 15. La k = 1, τ = (5 · 1 − 1 · 2 + 2 · 3)/15 = 0.6, deci b devine (−2, 2.6, 1.8), iar la k = 2, d = (−2, 0, √10). Din −3x_1 − x_2 = −2 și −√10 x_2 = 0 rezultă x = (2/3, 0), iar norma reziduului minim este √10 ≈ 3.162; zerourile exacte ies aici de ordinul rotunjirilor. Sunt 50 de flopi, față de 54 la SQR.',
        en: 'TORT gives R = [−3 −1; 0 −√10; 0 0], with u_1 = (5, −1, 2) and β_1 = 15. At k = 1, τ = (5 · 1 − 1 · 2 + 2 · 3)/15 = 0.6, so b becomes (−2, 2.6, 1.8), and at k = 2, d = (−2, 0, √10). From −3x_1 − x_2 = −2 and −√10 x_2 = 0 it follows that x = (2/3, 0), and the norm of the minimal residual is √10 ≈ 3.162; the exact zeros come out here of the order of the roundings. This takes 50 flops, against 54 for SQR.',
      },
      valori: { A: [[2, 3], [-1, 1], [2, -1]], b: [1, 2, 3] },
      sursa: { doc: 'slide', curs: 'IV', titlu: 'Problema CMMP - exemplul 1' },
      final: 'gata',
    },
    {
      id: 'sapte-ecuatii',
      titlu: { ro: 'șapte ecuații, patru necunoscute', en: 'seven equations, four unknowns' },
      explicatie: {
        ro: 'Soluția este x ≈ (0.5027, −0.5872, 0.4442, 0.0906), iar norma reziduului minim, ‖d(5 : 7)‖ ≈ 7.411. Linia 6 a lui A este nulă, deci a șasea componentă a fiecărui u_k este 0: b_6 = 2 nu se schimbă niciodată și intră întreg în reziduu. Sunt 308 flopi, față de 331 la SQR; sumele trec și prin zerourile lui A.',
        en: 'The solution is x ≈ (0.5027, −0.5872, 0.4442, 0.0906), and the norm of the minimal residual, ‖d(5 : 7)‖ ≈ 7.411. Row 6 of A is zero, so the sixth component of every u_k is 0: b_6 = 2 never changes and enters the residual whole. This takes 308 flops, against 331 for SQR; the sums go through the zeros of A too.',
      },
      valori: { A: [[9, 7, 6, 3], [4, 1, 1, 1], [0, 9, 7, 10], [0, 0, 10, 8], [0, 0, 0, 10], [0, 0, 0, 0], [7, 7, 8, 2]], b: [0, 8, 0, 5, 0, 2, 4] },
      sursa: EXERCITIU,
      final: 'gata',
    },
    {
      id: 'coloane-dependente',
      titlu: { ro: 'coloane dependente', en: 'dependent columns' },
      explicatie: {
        ro: 'A doua coloană este zero, deci coloanele nu sunt liniar independente și x nu este unic. TORT găsește la pasul 2 σ = 0 și întoarce β_2 = 0, iar bucla de după apel împarte la β_2 și rularea se oprește. Și r_22 = 0, deci nici UTRIS nu ar putea împărți.',
        en: 'The second column is zero, so the columns are not linearly independent and x is not unique. At step 2 TORT finds σ = 0 and returns β_2 = 0, and the loop after the call divides by β_2, so the run stops. Also r_22 = 0, so UTRIS could not divide either.',
      },
      valori: { A: [[1, 0], [2, 0], [2, 0]], b: [1, 2, 3] },
      final: 'eroare',
    },
    {
      id: 'dependente-fara-oprire',
      titlu: { ro: 'coloane dependente, fără oprire', en: 'dependent columns, with no stop' },
      explicatie: {
        ro: 'A doua coloană este dublul primei, deci în calcul exact β_2 = 0 și r_22 = 0. În dublă precizie ies β_2 ≈ 1.4 · 10⁻³⁰ și r_22 ≈ 10⁻¹⁵, iar algoritmul ajunge la capăt fără niciun semnal: x are componente de ordinul 10¹⁵ și 10¹⁴, iar ‖d(3)‖ ≈ 0.447, deși norma reziduului minim este 1/√2 ≈ 0.707.',
        en: 'The second column is twice the first, so in exact arithmetic β_2 = 0 and r_22 = 0. In double precision β_2 ≈ 1.4 · 10⁻³⁰ and r_22 ≈ 10⁻¹⁵ come out, and the algorithm runs to the end with no signal: x has components of the order of 10¹⁵ and 10¹⁴, and ‖d(3)‖ ≈ 0.447, although the norm of the minimal residual is 1/√2 ≈ 0.707.',
      },
      valori: { A: [[1, 2], [1, 2], [2, 4]], b: [1, 2, 3] },
      final: 'altRezultat',
    },
    {
      id: 'aproape-dependente',
      titlu: { ro: 'independente, foarte aproape de unele dependente', en: 'independent, very close to dependent ones' },
      explicatie: {
        ro: 'În dublă precizie 1/3 se păstrează rotunjit, puțin mai mic, deci 3 · (1/3) − 1 · 1 = −2⁻⁵⁴, nu 0, iar coloanele sunt liniar independente. La pasul 2 al lui TORT rotunjirile dau însă σ = 0, deci β_2 = 0, iar algoritmul se oprește la împărțirea la el. În calcul exact ar ajunge la capăt.',
        en: 'In double precision 1/3 is stored rounded, slightly smaller, so 3 · (1/3) − 1 · 1 = −2⁻⁵⁴, not 0, and the columns are linearly independent. At step 2 of TORT, however, the roundings give σ = 0, so β_2 = 0, and the algorithm stops at the division by it. In exact arithmetic it would run to the end.',
      },
      valori: { A: [[3, 1], [1, 1 / 3], [1, 1 / 3]], b: [1, 2, 3] },
      final: 'eroare',
    },
    {
      id: 'patrata',
      titlu: { ro: 'tot atâtea ecuații câte necunoscute', en: 'as many equations as unknowns' },
      explicatie: {
        ro: 'La m = n = 2, TORT face doar p = m − 1 = 1 reflector: ultima linie nu are nimic sub ea. Bucla de după apel merge însă până la k = n, deci la k = 2 cere β_2, care nu există, iar rularea se oprește. A este nesingulară: S_GPP rezolvă sistemul.',
        en: 'For m = n = 2, TORT makes only p = m − 1 = 1 reflector: the last row has nothing below it. The loop after the call, however, goes up to k = n, so at k = 2 it asks for β_2, which does not exist, and the run stops. A is nonsingular: S_GPP solves the system.',
      },
      valori: { A: [[3, 1], [4, 2]], b: [1, 2] },
      final: 'eroare',
    },
  ],
  iesiri: ['x', 'b'],

  cost: {
    ro: '≈ 2(mn² − n³/3) flopi pentru triangularizare, plus ≈ 4mn − n² pentru b și substituție; numărați exact, 2mn² − 2n³/3 + 4mn + 11n/3 în total',
    en: '≈ 2(mn² − n³/3) flops for the triangularization, plus ≈ 4mn − n² for b and the substitution; counted exactly, 2mn² − 2n³/3 + 4mn + 11n/3 in total',
  },
  // pe b, 4(m − k + 1) flopi pentru fiecare reflector, in total 4mn − 2n² + 2n, apoi n² la UTRIS
  estimare: (x) => {
    const [m, n] = x.forme.A
    return flopiTORT(m, n) + 4 * m * n - n * n + 2 * n
  },

  forma: '\\min_x \\|b - Ax\\|: \\qquad U_n \\cdots U_1 A = R = \\begin{bmatrix} R\' \\\\ 0 \\end{bmatrix}, \\qquad U_n \\cdots U_1 b = d = \\begin{bmatrix} d\' \\\\ d\'\' \\end{bmatrix}, \\qquad R\' x = d\'',
  etape: [
    {
      linii: [1, 1],
      tex: 'U_n \\cdots U_1 A = R',
      text: {
        ro: 'triangularizarea ortogonală a lui A, cu TORT; R, U și β sunt tablouri noi, iar A rămâne cea de la intrare',
        en: 'the orthogonal triangularization of A, with TORT; R, U and β are new arrays, and A stays the one given',
      },
      notiuni: ['qr'],
    },
    {
      linii: [2, 5],
      tex: 'b \\leftarrow U_k\\, b, \\quad k = 1 : n \\qquad (d = U_n \\cdots U_1 b)',
      text: {
        ro: 'aceiași reflectori se aplică, în aceeași ordine, lui b; pasul k schimbă doar elementele de la k la m',
        en: 'the same reflectors are applied, in the same order, to b; step k changes only the entries from k to m',
      },
      notiuni: ['reflector'],
      matrice: reflectorulPasului,
    },
    {
      linii: [6, 6],
      tex: 'R\' x = d\', \\qquad d\' = d(1\\!:\\!n)',
      text: {
        ro: 'sistemul superior triunghiular din primele n linii se rezolvă cu UTRIS; în calcul exact, când coloanele lui A sunt liniar independente, R′ este nesingulară',
        en: 'the upper triangular system of the first n rows is solved with UTRIS; in exact arithmetic, when the columns of A are linearly independent, R′ is nonsingular',
      },
      notiuni: ['substitutie', 'proiectie_cmmp'],
    },
  ],
  faze: [
    {
      linii: [1, 1],
      tex: 'U_n \\cdots U_1 A = R',
      text: { ro: 'triangularizarea ortogonală: reflectorii U_1, ..., U_n aduc A la forma superior triunghiulară (algoritmul TORT)', en: 'the orthogonal triangularization: the reflectors U_1, ..., U_n bring A to upper triangular form (algorithm TORT)' },
    },
    {
      linii: [2, 5],
      tex: 'd = U_n \\cdots U_1 b',
      text: { ro: 'aceiași reflectori, aplicați în aceeași ordine termenului liber b', en: 'the same reflectors, applied in the same order to the right-hand side b' },
    },
    {
      linii: [6, 6],
      tex: "R' x = d'",
      text: { ro: 'sistemul superior triunghiular din primele n linii (algoritmul UTRIS); norma restului lui d este norma reziduului minim', en: 'the upper triangular system of the first n rows (algorithm UTRIS); the norm of the rest of d is the norm of the minimal residual' },
    },
  ],
  notiuni: ['cmmp', 'monica_epica', 'conditionare_cmmp', 'stabilitate_inversa'],

  legaturi: [
    {
      cu: 'SQR',
      fel: 'scriere',
      schimbare: {
        ro: 'Triangularizarea și substituția înapoi sunt apeluri, TORT și UTRIS, nu bucle scrise pe loc. Vectorii u_k sunt nescalați și stau în U, deci, cât se lucrează pe b, u_kk nu mai trebuie pus pentru un timp în locul lui r_kk. Norma reziduului minim nu se calculează.',
        en: 'The triangularization and the back substitution are calls, TORT and UTRIS, not loops written in place. The vectors u_k are unscaled and sit in U, so, while b is being changed, u_kk no longer has to be put for a while in the place of r_kk. The norm of the minimal residual is not computed.',
      },
      castig: {
        ro: 'CMMP face cu mn − n²/2 + 2m − 5n/2 − 1 flopi mai puțin decât SQR, dar ține R și U în două tablouri noi, fiecare de m × n numere, și nu dă norma reziduului minim. Pentru m = 7 și n = 4 sunt 308 flopi, față de 331.',
        en: 'CMMP does mn − n²/2 + 2m − 5n/2 − 1 fewer flops than SQR, but keeps R and U in two new arrays, each of m × n numbers, and does not give the norm of the minimal residual. For m = 7 and n = 4 there are 308 flops, against 331.',
      },
    },
  ],

  // in bucla k porneste din nou de la 1, dar Q ramane produsul tuturor reflectorilor
  vederi: [factorQ('A', { ro: 'produsul tuturor reflectorilor dați de TORT, în ordine, reconstruit din U și β: A = QR', en: 'the product of all the reflectors given by TORT, in order, rebuilt from U and β: A = QR' })],
  invariant,
  // aceeasi problema, deci aceleasi desene: solutia CMMP printre dreptele ecuatiilor
  scene: sqr.scene,
  liniaInPlus: true,

  numpy: [
    'x_np = np.linalg.lstsq(A, b, rcond=None)[0]',
    'print("np.linalg.lstsq =", x_np)',
    dif('{x}', 'x_np'),
    'print("np.linalg.norm(b - A @ x_np) =", np.linalg.norm(b - A @ x_np))',
  ],
  verifica: (d) => {
    const A = matrice(d, 'A', 'intrari')
    const b = vector(d, 'b', 'intrari')
    const transformat = vector(d, 'b', 'stare')
    const rez = vectorDin(diferenta(b, matvec(A, vector(d, 'x', 'stare'))))
    const minim = norma2(transformat.d.slice(A.n))
    return [
      ...verificaReflectori(d, 'A', 'R'),
      reziduu({ ro: 'd față de Qᵀb', en: 'd against Qᵀb' }, transformat, matvec(transpusa(factorulQ(d, A.m)), b), scara(b.d)),
      { text: { ro: 'Aᵀ(b - Ax), vectorul b - Ax este ortogonal pe Im A', en: 'Aᵀ(b - Ax), the vector b - Ax is orthogonal to Im A' }, fel: 'reziduu', valoare: normaMax(matvec(transpusa(A), rez).d) / (scara(A.d) * scara(b.d)) },
      { text: { ro: '‖b - Ax‖ față de ‖d(n+1 : m)‖', en: '‖b - Ax‖ against ‖d(n+1 : m)‖' }, fel: 'reziduu', valoare: Math.abs(norma2(rez.d) - minim) / scara(b.d) },
      { text: { ro: '‖d(n+1 : m)‖, norma părții lui d pe care niciun x nu o schimbă', en: '‖d(n+1 : m)‖, the norm of the part of d that no x changes' }, fel: 'valoare', valoare: minim },
    ]
  },
  teste: {
    forme: [{ A: [3, 2], b: [3, 1] }, { A: [5, 3], b: [5, 1] }, { A: [4, 1], b: [4, 1] }],
    cost: { intrari: (n, r) => ({ A: gen.aleatoare(2 * n, n, r), b: gen.vector(2 * n, r) }), ordin: 3, exact: true },
    invariant: { intrari: (r) => ({ A: gen.cuNatura('coloaneIndependente', [6, 3], r), b: gen.nenul(6, r) }), pasi: 3 },
    stricat: ['b_i - τ u_ik', 'b_i + τ u_ik'],
  },
}

export default fisa

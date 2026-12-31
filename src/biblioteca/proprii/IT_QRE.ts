import { identitate, normaMax, produs, transpusa } from '../../motor/numeric'
import type { Matrice } from '../../motor/valori'
import { matrice, reziduu, scara, vector } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { dif } from '../comun'
import { cate, grila, la, matrice as tabloul, vector as sirul } from '../factori'
import type { Fisa, Invariant, Moment, Text, Vedere } from '../fisa'
import * as gen from '../generatoare'

const PROBLEMA: Sursa = { doc: 'seminar', nr: 4, loc: 'Problema 4.9' }
const PAS: Sursa = { doc: 'slide', curs: 'V', titlu: 'Un pas simplu QR cu deplasare explicita' }
const SIR: Sursa = { doc: 'slide', curs: 'V', titlu: 'Algoritm QR cu deplasare explicita' }

// P_(k,k+1): matricea unitate, cu blocul [c s; −s c] pe liniile si coloanele k si k + 1
const rotatie = (n: number, k: number, c: number, s: number): Matrice =>
  grila(n, n, (i, j) => (i === j ? (i === k || i === k + 1 ? c : 1) : i === k && j === k + 1 ? s : i === k + 1 && j === k ? -s : 0)).tablou

// Qᵀ = P_(j,j+1) ... P_12, din primele j rotatii
function produsulRotatiilor(n: number, c: ArrayLike<number>, s: ArrayLike<number>, j: number): Matrice {
  let Qt = identitate(n)
  for (let k = 1; k <= j; k++) Qt = produs(rotatie(n, k, c[k - 1], s[k - 1]), Qt)
  return Qt
}

// H − μI
const deplasata = (H: Matrice, mu: number): Matrice => ({ ...H, d: H.d.map((x, k) => (k % (H.n + 1) === 0 ? x - mu : x)) })

// cel mai mare modul de sub diagonala, sau de sub o diagonala paralela cu ea
const subDiagonala = (M: Matrice, sub = 0, coloane = M.n): number => normaMax(Array.from(M.d).filter((_, k) => Math.floor(k / M.n) > (k % M.n) + sub && k % M.n < coloane))

const deplasarea = (H: Matrice): number => la(H, H.n, H.n)
// cate rotatii au c si s calculate
const rotatii = (m: Moment): number => (m.stare.c ? [...m.scrise('s')].length : 0)
const patrata = (m: Moment): Matrice | null => {
  const H = tabloul(m.intrari, 'H')
  return H.m === H.n ? H : null
}

const vederi: Vedere[] = [
  {
    nume: 'Q',
    text: {
      ro: 'Q = P_12ᵀP_23ᵀ ··· din rotațiile calculate până acum; algoritmul nu o formează. La sfârșit, H − μI = QR și H′ = QᵀHQ',
      en: 'Q = P_12ᵀP_23ᵀ ··· from the rotations computed so far; the algorithm never forms it. At the end, H − μI = QR and H′ = QᵀHQ',
    },
    calcul: (m) => {
      const [H, j] = [patrata(m), rotatii(m)]
      return H && j ? transpusa(produsulRotatiilor(H.n, sirul(m.stare, 'c').d, sirul(m.stare, 's').d, j)) : null
    },
  },
  {
    nume: 'R',
    text: {
      ro: 'R = Qᵀ(H − μI), cu H cea de la intrare; în grilă, înmulțirile la dreapta scriu RQ peste ea',
      en: 'R = Qᵀ(H − μI), with H the one at the input; in the grid, the multiplications on the right write RQ over it',
    },
    calcul: (m) => {
      const [H, j] = [patrata(m), rotatii(m)]
      if (!H || !j || j < H.n - 1) return null
      const R = produs(produsulRotatiilor(H.n, sirul(m.stare, 'c').d, sirul(m.stare, 's').d, j), deplasata(H, deplasarea(H)))
      // pe o matrice superior Hessenberg, sub diagonala sunt zerouri, pana la rotunjiri
      return subDiagonala(H, 1) === 0 ? grila(H.n, H.n, (i, j) => (i > j ? 0 : la(R, i, j))).tablou : R
    },
  },
]

// Rotatia unei etape, cu blocul ei pe liniile k si k + 1; null cat timp c_k si s_k nu sunt calculate.
const rotatiaEtapei = (transpus: boolean): Vedere => ({
  nume: transpus ? 'P_(k,k+1)ᵀ' : 'P_(k,k+1)',
  text: transpus
    ? { ro: 'transpusa rotației din planul (k, k + 1), cu blocul [c_k −s_k; s_k c_k]', en: 'the transpose of the rotation in the plane (k, k + 1), with the block [c_k −s_k; s_k c_k]' }
    : { ro: 'rotația din planul (k, k + 1), cu blocul [c_k s_k; −s_k c_k]', en: 'the rotation in the plane (k, k + 1), with the block [c_k s_k; −s_k c_k]' },
  calcul: (m) => {
    const [H, k] = [patrata(m), m.scalari.k]
    if (!H || k === undefined || !m.scrise('s').has(`${k}:1`)) return null
    const P = rotatie(H.n, k, sirul(m.stare, 'c').d[k - 1], sirul(m.stare, 's').d[k - 1])
    return transpus ? transpusa(P) : P
  },
})

// Bucla principala este cea a rotatiilor la stanga: enuntul spune cum H − μI devine R.
const invariant: Invariant = {
  tex: ({ completi: c }) => (c === 0 ? 'R_0 = H - \\mu I_n' : `R_{${c}} = ${c === 1 ? '' : c === 2 ? 'P_{23} ' : `P_{${c},${c + 1}} \\cdots `}P_{12}\\, (H - \\mu I_n)`),
  text: ({ completi: c }): Text =>
    c === 0
      ? { ro: 'Deplasarea μ s-a scăzut de pe diagonală, deci în grilă este H − μI; nicio rotație nu s-a aplicat încă.', en: 'The shift μ was subtracted from the diagonal, so the grid holds H − μI; no rotation has been applied yet.' }
      : {
          ro: `Dacă H este superior Hessenberg, matricea curentă este H − μI înmulțită la stânga cu ${cate(c, 'prima rotație, P_12,', 'primele {0} rotații')} și are zerouri sub diagonală în ${cate(c, 'prima coloană', 'primele {0} coloane')}. Cu toate cele n − 1 rotații, ea este R.`,
          en: `If H is upper Hessenberg, the current matrix is H − μI multiplied on the left by ${cate(c, 'the first rotation, P_12,', 'the first {0} rotations')} and has zeros below the diagonal in ${cate(c, 'the first column', 'the first {0} columns')}. With all the n − 1 rotations, it is R.`,
        },
  seMentine: {
    text: {
      ro: 'Pasul k schimbă doar liniile k și k + 1. În coloanele de dinaintea coloanei k, cele două linii au doar zerouri: h_(k,k−1) a fost anulat la pasul dinainte, iar celelalte elemente erau 0 pentru că H este superior Hessenberg; deci rotația nu schimbă nimic acolo. În coloana k, sub diagonală este nenul cel mult elementul de pe linia k + 1: c_k = h_kk/ρ și s_k = h_(k+1,k)/ρ sunt alese astfel încât −s_k h_kk + c_k h_(k+1,k) = 0, iar pe diagonală rămâne ρ. Pe coloanele j > k, bucla după j înmulțește cele două linii cu rotația. Zerourile de sub diagonală ocupă astfel primele k coloane. Dacă ρ = 0, coloana k le are deja, iar rotația este matricea unitate.',
      en: 'Step k changes only rows k and k + 1. In the columns before column k, the two rows hold only zeros: h_(k,k−1) was annihilated at the step before, and the other entries were 0 because H is upper Hessenberg; so the rotation changes nothing there. In column k, at most the entry in row k + 1 is nonzero below the diagonal: c_k = h_kk/ρ and s_k = h_(k+1,k)/ρ are chosen so that −s_k h_kk + c_k h_(k+1,k) = 0, and ρ remains on the diagonal. On the columns j > k, the loop over j multiplies the two rows by the rotation. The zeros below the diagonal thus fill the first k columns. If ρ = 0, column k already has them, and the rotation is the identity matrix.',
    },
    formula: 'R_k = P_{k,k+1}\\, R_{k-1}, \\qquad c_k h_{kk} + s_k h_{k+1,k} = \\rho, \\qquad -s_k h_{kk} + c_k h_{k+1,k} = 0',
  },
  abatere: (m) => {
    const H = tabloul(m.intrari, 'H')
    const S = tabloul(m.stare, 'H')
    const W = produs(produsulRotatiilor(H.n, sirul(m.stare, 'c').d, sirul(m.stare, 's').d, m.completi), deplasata(H, deplasarea(H)))
    const maxim = Math.max(1, normaMax(H.d), normaMax(S.d))
    return Math.max(normaMax(W.d.map((x, k) => x - S.d[k])), subDiagonala(S, 0, m.completi)) / maxim
  },
}

const fisa: Fisa = {
  id: 'IT_QRE',
  capitol: 'proprii',
  grup: 'qr_proprii',
  ordine: 10,
  fel: 'direct',
  problema: 'valoriProprii',
  titlu: { ro: 'IT_QRE, un pas QR cu deplasare explicită pe o matrice Hessenberg', en: 'IT_QRE, one QR step with explicit shift on a Hessenberg matrix' },
  nume: { ro: 'IT_QRE', en: 'IT_QRE' },
  rezumat: { ro: 'RQ + μI, din H − μI = QR', en: 'RQ + μI, from H − μI = QR' },
  descriere: {
    ro: 'Face un pas din șirul QR pentru valori proprii pe o matrice superior Hessenberg H: factorizează H − μI = QR, cu deplasarea μ = h_nn, apoi calculează H′ = RQ + μI și o scrie peste H. H′ = QᵀHQ are aceleași valori proprii ca H și este tot superior Hessenberg. Sub diagonală, fiecare coloană în afară de ultima are un singur element de anulat, deci ajung n − 1 rotații: P_(k,k+1) anulează elementul h_(k+1,k) și combină liniile k și k + 1. Matricea Q nu se formează: produsul RQ iese aplicând aceleași rotații, transpuse, la dreapta, pe coloanele k și k + 1. Repetat pe o matrice cu toate valorile proprii reale, pasul face, de regulă, ca h_(n,n−1) să tindă la 0, iar h_nn la o valoare proprie; un singur pas poate însă să mărească |h_(n,n−1)|, iar pe [2 1; 1 2] modulul lui h_21 rămâne 1 la fiecare pas.',
    en: 'Performs one step of the QR sequence for eigenvalues on an upper Hessenberg matrix H: it factorizes H − μI = QR, with the shift μ = h_nn, then computes H′ = RQ + μI and writes it over H. H′ = QᵀHQ has the same eigenvalues as H and is again upper Hessenberg. Below the diagonal, every column except the last has a single entry to annihilate, so n − 1 rotations are enough: P_(k,k+1) annihilates the entry h_(k+1,k) and combines rows k and k + 1. The matrix Q is not formed: the product RQ comes from applying the same rotations, transposed, on the right, to columns k and k + 1. Repeated on a matrix with all eigenvalues real, the step makes, as a rule, h_(n,n−1) tend to 0 and h_nn to an eigenvalue; a single step can however increase |h_(n,n−1)|, and on [2 1; 1 2] the absolute value of h_21 stays 1 at every step.',
  },
  alegere: {
    ro: 'Când toate valorile proprii ale lui H sunt reale: de regulă ajunge deplasarea μ = h_nn, iar pasul costă ≈ 6n² flopi. O pereche complexă nu poate ajunge pe diagonală cu deplasări reale.',
    en: 'When all the eigenvalues of H are real: as a rule the shift μ = h_nn is enough, and the step costs ≈ 6n² flops. A complex pair cannot reach the diagonal with real shifts.',
  },

  surse: [
    { ...PROBLEMA, ce: 'pseudocod' },
    { ...PAS, ce: 'teorie' },
    { ...SIR, ce: 'teorie', pentru: { ro: 'Păstrarea formei Hessenberg', en: 'Keeping the Hessenberg form' } },
    { ...PAS, ce: 'cost' },
  ],
  fataDeSursa: [
    {
      linii: [1, 1],
      text: { ro: 'Linie adăugată: declarația vectorilor c și s, în care se păstrează rotațiile până la înmulțirile la dreapta.', en: 'Added line: the declaration of the vectors c and s, in which the rotations are kept until the multiplications on the right.' },
    },
    {
      linii: [7, 9],
      greseala: {
        loc: PROBLEMA,
        scrie: {
          ro: 'În seminar, din algoritmul detaliat lipsește cazul ρ = 0, adică h_kk = h_(k+1,k) = 0 la rotația k: c_k = h_kk/ρ și s_k = h_(k+1,k)/ρ ar împărți la 0.',
          en: 'In the seminar, the case ρ = 0, that is h_kk = h_(k+1,k) = 0 at rotation k, is missing from the detailed algorithm: c_k = h_kk/ρ and s_k = h_(k+1,k)/ρ would divide by 0.',
        },
        corect: {
          ro: 'Când ρ = 0 nu este nimic de anulat: rotația este matricea unitate, cu c_k = 1 și s_k = 0. Cazul apare, de exemplu, pentru H = I, unde H − μI = 0.',
          en: 'When ρ = 0 there is nothing to annihilate: the rotation is the identity matrix, with c_k = 1 and s_k = 0. The case appears, for example, for H = I, where H − μI = 0.',
        },
      },
    },
    {
      greseala: {
        loc: PROBLEMA,
        scrie: {
          ro: 'În seminar, în schema de calcul, a doua buclă după k are același număr ca prima, "3.", iar singurul ei pas este scris "2. H ← HPᵀ_(k,k+1)".',
          en: 'In the seminar, in the computation scheme, the second loop over k has the same number as the first, "3.", and its only step is written "2. H ← HPᵀ_(k,k+1)".',
        },
        corect: {
          ro: 'A doua buclă este pasul 4, iar pasul din ea are numărul 1; nu lipsește nimic.',
          en: 'The second loop is step 4, and the step inside it has number 1; nothing is missing.',
        },
      },
    },
    {
      text: {
        ro: 'În curs, pasul este scris fără formulele lui c și s, cu rotații complexe aplicate la stânga ca Pᴴ și la dreapta ca P, deci P de acolo este transpusa celei de aici, dacă este reală. Costul de acolo, ≈ 6n², este în flopi complecși; aici sunt numărați flopii reali ai rotațiilor reale și iese tot ≈ 6n².',
        en: 'In the course, the step is written without the formulas of c and s, with complex rotations applied on the left as Pᴴ and on the right as P, so P there is the transpose of the one here, if it is real. The cost given there, ≈ 6n², is in complex flops; here the real flops of the real rotations are counted, and again ≈ 6n² comes out.',
      },
    },
  ],

  sursa: `fie c[n-1], s[n-1]
μ ← h_nn
pentru i = 1 : n
    h_ii ← h_ii - μ
pentru k = 1 : n-1    % H - μI = QR
    ρ ← √(h_kk^2 + h_{k+1,k}^2)
    dacă ρ = 0 atunci    % nimic de anulat: rotația este matricea unitate
        c_k ← 1; s_k ← 0
    altfel
        c_k ← h_kk / ρ
        s_k ← h_{k+1,k} / ρ
    h_kk ← ρ
    h_{k+1,k} ← 0
    pentru j = k+1 : n    % liniile k și k+1
        τ ← h_kj
        h_kj ← c_k τ + s_k h_{k+1,j}
        h_{k+1,j} ← -s_k τ + c_k h_{k+1,j}
pentru k = 1 : n-1    % RQ
    pentru i = 1 : k+1    % coloanele k și k+1
        τ ← h_ik
        h_ik ← τ c_k + h_{i,k+1} s_k
        h_{i,k+1} ← -τ s_k + h_{i,k+1} c_k
pentru i = 1 : n
    h_ii ← h_ii + μ`,
  traduceri: {
    '% nimic de anulat: rotația este matricea unitate': '% nothing to annihilate: the rotation is the identity matrix',
    '% liniile k și k+1': '% rows k and k+1',
    '% coloanele k și k+1': '% columns k and k+1',
  },
  bucla: 5,
  variabile: {
    H: { ro: 'H′ = RQ + μI, matricea următoare din șirul QR; după prima buclă cu indicele k, ține R', en: 'H′ = RQ + μI, the next matrix of the QR sequence; after the first loop over k, it holds R' },
    c: { ro: 'c_k este cosinusul rotației P_(k,k+1)', en: 'c_k is the cosine of the rotation P_(k,k+1)' },
    s: { ro: 's_k este sinusul rotației P_(k,k+1), cu blocul [c_k s_k; −s_k c_k] pe liniile și coloanele k și k + 1', en: 's_k is the sine of the rotation P_(k,k+1), with the block [c_k s_k; −s_k c_k] on rows and columns k and k + 1' },
    μ: { ro: 'deplasarea: h_nn de la intrare', en: 'the shift: h_nn of the input' },
    ρ: { ro: 'norma perechii (h_kk, h_(k+1,k)), care rămâne pe diagonala lui R', en: 'the norm of the pair (h_kk, h_(k+1,k)), which stays on the diagonal of R' },
    τ: { ro: 'copia primului element al perechii rotite, folosită după ce peste el s-a scris', en: 'the copy of the first entry of the rotated pair, used after that entry was overwritten' },
  },

  intrari: [{ nume: 'H', tip: 'matrice', descriere: { ro: 'n × n', en: 'n × n' }, ipoteze: [{ natura: 'hessenberg', sursa: PROBLEMA }] }],
  exemple: [
    {
      id: 'dupa-HQR',
      titlu: { ro: 'forma Hessenberg dată de HQR', en: 'the Hessenberg form given by HQR' },
      explicatie: {
        ro: 'H este rezultatul lui HQR pentru A = [1 3 4; 3 2 1; 4 1 3]. Cu μ = 1.4, cele două rotații au (c_1, s_1) ≈ (−0.0797, −0.9968) și (c_2, s_2) ≈ (−0.9992, −0.0387). Elementul h_32 scade în modul de la 0.2 la 0.000024, iar h_33 devine 1.399383. Încă un pas îl duce pe h_32 la 1.5 · 10⁻¹⁶, iar h_33 = 1.3993826895770 este atunci o valoare proprie a lui A.',
        en: 'H is the result of HQR for A = [1 3 4; 3 2 1; 4 1 3]. With μ = 1.4, the two rotations have (c_1, s_1) ≈ (−0.0797, −0.9968) and (c_2, s_2) ≈ (−0.9992, −0.0387). The entry h_32 goes down in absolute value from 0.2 to 0.000024, and h_33 becomes 1.399383. One more step takes h_32 to 1.5 · 10⁻¹⁶, and h_33 = 1.3993826895770 is then an eigenvalue of A.',
      },
      valori: { H: [[1, -5, 0], [-5, 3.6, -0.2], [0, -0.2, 1.4]] },
      final: 'gata',
    },
    {
      id: 'deplasare-exacta',
      titlu: { ro: 'μ este chiar o valoare proprie', en: 'μ is exactly an eigenvalue' },
      explicatie: {
        ro: 'Valorile proprii sunt 3, 1 și 0, iar μ = h_33 = 1. H − μI este singulară și ultima linie a lui R iese (0, 0, 0), deci ultima linie a lui RQ este și ea nulă. Un singur pas dă H′ = [2 √2 0; √2 1 0; 0 0 1]: valoarea proprie 1 s-a separat, iar 3 și 0 sunt ale blocului [2 √2; √2 1].',
        en: 'The eigenvalues are 3, 1 and 0, and μ = h_33 = 1. H − μI is singular and the last row of R comes out (0, 0, 0), so the last row of RQ is zero too. A single step gives H′ = [2 √2 0; √2 1 0; 0 0 1]: the eigenvalue 1 has separated, and 3 and 0 belong to the block [2 √2; √2 1].',
      },
      valori: { H: [[1, 1, 0], [1, 2, 1], [0, 1, 1]] },
      final: 'gata',
    },
    {
      id: 'plina',
      titlu: { ro: 'H nu este superior Hessenberg', en: 'H is not upper Hessenberg' },
      explicatie: {
        ro: 'Elementul h_31 = 7 nu este citit niciodată: rotațiile anulează doar subdiagonala, iar înmulțirile la dreapta merg doar până la linia k + 1. Rularea se încheie fără niciun semnal, dar H′ nu este QᵀHQ: urma a rămas 16, însă valorile proprii sunt altele.',
        en: 'The entry h_31 = 7 is never read: the rotations annihilate only the subdiagonal, and the multiplications on the right go only down to row k + 1. The run ends with no signal, but H′ is not QᵀHQ: the trace is still 16, yet the eigenvalues are different.',
      },
      valori: { H: [[1, 2, 3], [4, 5, 6], [7, 8, 10]] },
      final: 'altRezultat',
    },
    {
      id: 'nu-scade',
      titlu: { ro: 'pasul nu micșorează h_21', en: 'the step does not reduce h_21' },
      explicatie: {
        ro: 'Valorile proprii 1 și 3 sunt la aceeași distanță de μ = h_22 = 2. H − μI = [0 1; 1 0], rotația are c_1 = 0 și s_1 = 1, iar H′ = [2 −1; −1 2]: modulul lui h_21 rămâne 1, oricâți pași s-ar face.',
        en: 'The eigenvalues 1 and 3 are at the same distance from μ = h_22 = 2. H − μI = [0 1; 1 0], the rotation has c_1 = 0 and s_1 = 1, and H′ = [2 −1; −1 2]: the absolute value of h_21 stays 1, no matter how many steps are made.',
      },
      valori: { H: [[2, 1], [1, 2]] },
      final: 'gata',
    },
    {
      id: 'creste',
      titlu: { ro: 'un pas care mărește h_43', en: 'a step that increases h_43' },
      explicatie: {
        ro: 'Valorile proprii sunt 3, 1 și −1 ± i, iar μ = h_44 = 0. După pas, |h_43| este 1.247, față de 1 la intrare. Că elementul tinde la 0 se vede abia după mai mulți pași: 0.170, 0.0042, 0.0000022, iar h_44 ajunge la valoarea proprie 1.',
        en: 'The eigenvalues are 3, 1 and −1 ± i, and μ = h_44 = 0. After the step, |h_43| is 1.247, against 1 at the input. That the entry tends to 0 shows only after several steps: 0.170, 0.0042, 0.0000022, and h_44 reaches the eigenvalue 1.',
      },
      valori: { H: [[2, 3, 2, -6], [1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0]] },
      final: 'gata',
    },
    {
      id: 'rho-nul',
      titlu: { ro: 'ρ = 0: nimic de anulat', en: 'ρ = 0: nothing to annihilate' },
      explicatie: {
        ro: 'H = I și μ = 1, deci H − μI = 0 și ρ = 0. Rotația este matricea unitate, c_1 = 1 și s_1 = 0, în loc să se împartă la ρ, iar H rămâne neschimbată.',
        en: 'H = I and μ = 1, so H − μI = 0 and ρ = 0. The rotation is the identity matrix, c_1 = 1 and s_1 = 0, instead of a division by ρ, and H stays unchanged.',
      },
      valori: { H: [[1, 0], [0, 1]] },
      final: 'gata',
    },
  ],
  iesiri: ['H', 'c', 's'],

  cost: { ro: '≈ 6n² flopi și n − 1 radicali', en: '≈ 6n² flops and n − 1 square roots' },
  // numarat pe pseudocod: 2n pentru deplasare, 5(n − 1) pentru ρ, c si s, 3n(n − 1) la stanga si 3(n − 1)(n + 2) la dreapta
  estimare: (x) => {
    const n = x.forme.H[0]
    return 6 * n * n + 7 * n - 11
  },

  forma: 'H - \\mu I = Q R, \\qquad H\' = R Q + \\mu I = Q^T H\\, Q, \\qquad \\mu = h_{nn}, \\qquad Q^T = P_{n-1,n} \\cdots P_{23} P_{12}',
  etape: [
    { linii: [2, 4], tex: '\\mu = h_{nn}, \\qquad H \\leftarrow H - \\mu I', text: { ro: 'deplasarea: ultimul element diagonal se scade de pe toată diagonala', en: 'the shift: the last diagonal entry is subtracted from the whole diagonal' }, notiuni: ['deplasare'] },
    {
      linii: [6, 13],
      tex: '\\rho = \\sqrt{h_{kk}^2 + h_{k+1,k}^2}, \\qquad c_k = h_{kk} / \\rho, \\quad s_k = h_{k+1,k} / \\rho',
      text: { ro: 'rotația P_(k,k+1) care anulează h_(k+1,k); în locul perechii se scriu direct ρ și 0', en: 'the rotation P_(k,k+1) that annihilates h_(k+1,k); ρ and 0 are written directly in place of the pair' },
      notiuni: ['rotatie'],
    },
    {
      linii: [14, 17],
      tex: '\\begin{bmatrix} h_{kj} \\\\ h_{k+1,j} \\end{bmatrix} \\leftarrow \\begin{bmatrix} c_k & s_k \\\\ -s_k & c_k \\end{bmatrix} \\begin{bmatrix} h_{kj} \\\\ h_{k+1,j} \\end{bmatrix}, \\quad j = k+1 : n',
      text: { ro: 'H ← P_(k,k+1)H pe restul liniilor k și k + 1; după toate rotațiile, H ține R', en: 'H ← P_(k,k+1)H on the rest of rows k and k + 1; after all the rotations, H holds R' },
      notiuni: ['factorizare_qr'],
      matrice: rotatiaEtapei(false),
    },
    {
      linii: [18, 22],
      tex: '\\begin{bmatrix} h_{ik} & h_{i,k+1} \\end{bmatrix} \\leftarrow \\begin{bmatrix} h_{ik} & h_{i,k+1} \\end{bmatrix} \\begin{bmatrix} c_k & -s_k \\\\ s_k & c_k \\end{bmatrix}, \\quad i = 1 : k+1',
      text: {
        ro: 'H ← HP_(k,k+1)ᵀ: aceleași rotații la dreapta, pe coloanele k și k + 1; produsul este RQ, iar elementul (k + 1, k) poate redeveni nenul',
        en: 'H ← HP_(k,k+1)ᵀ: the same rotations on the right, on columns k and k + 1; the product is RQ, and the entry (k + 1, k) may become nonzero again',
      },
      notiuni: ['asemanare'],
      matrice: rotatiaEtapei(true),
    },
    { linii: [23, 24], tex: 'H \\leftarrow H + \\mu I', text: { ro: 'deplasarea se adună înapoi pe diagonală', en: 'the shift is added back to the diagonal' } },
  ],
  faze: [
    { linii: [2, 4], tex: 'H - \\mu I', text: { ro: 'deplasarea', en: 'the shift' } },
    { linii: [5, 17], tex: 'Q^T (H - \\mu I) = R', text: { ro: 'factorizarea QR, cu n − 1 rotații', en: 'the QR factorization, with n − 1 rotations' } },
    { linii: [18, 22], tex: 'R\\, Q', text: { ro: 'aceleași rotații la dreapta', en: 'the same rotations on the right' } },
    { linii: [23, 24], tex: 'H\' = R\\, Q + \\mu I', text: { ro: 'deplasarea adunată înapoi', en: 'the shift added back' } },
  ],
  notiuni: ['pas_qr', 'sir_qr', 'hessenberg', 'valoare_proprie', 'qr_metoda_puterii', 'deplasare_exceptionala'],

  legaturi: [
    {
      cu: 'QR',
      fel: 'continua',
      schimbare: {
        ro: 'Cuprinde o factorizare QR, a matricei H − μI, făcută cu rotații în loc de reflectori, pentru că pe o coloană este de anulat un singur element; apoi înmulțește factorii în ordine inversă, fără să îl formeze pe Q.',
        en: 'It contains a QR factorization, of the matrix H − μI, done with rotations instead of reflectors, because a column has a single entry to annihilate; then it multiplies the factors in reverse order, without forming Q.',
      },
      castig: {
        ro: 'Pentru o matrice n × n, factorizarea și produsul RQ costă împreună ≈ 6n² flopi, față de ≈ 4n³/3 la QR numai pentru factorizare, dar H trebuie să fie superior Hessenberg. Numărat, pasul costă mai puțin de la n = 5 în sus: 174 de flopi față de 206.',
        en: 'For an n × n matrix, the factorization and the product RQ together cost ≈ 6n² flops, against ≈ 4n³/3 for QR for the factorization alone, but H must be upper Hessenberg. By count, the step costs less from n = 5 on: 174 flops against 206.',
      },
      intrari: { H: 'A' },
    },
  ],

  zerouri: { tablou: 'H', zero: (i, j) => i > j + 1 },
  vederi,
  invariant,

  numpy: [
    '# acelasi pas cu factorizarea QR din NumPy: H - mu I = Q R, apoi R Q + mu I; semnele pot diferi',
    'ordin = H.shape[0]',
    'depl = H[ordin - 1, ordin - 1]',
    'Q_np, R_np = np.linalg.qr(H - depl * np.eye(ordin))',
    'H_np = R_np @ Q_np + depl * np.eye(ordin)',
    'print("R Q + mu I cu np.linalg.qr =", H_np, sep="\\n")',
    dif('np.abs({H})', 'np.abs(H_np)'),
    '# pasul este o asemanare: aceleasi valori proprii',
    dif('np.sort_complex(np.linalg.eigvals({H}))', 'np.sort_complex(np.linalg.eigvals(H))'),
  ],
  verifica: (d) => {
    const H = matrice(d, 'H', 'intrari')
    const nou = matrice(d, 'H', 'stare')
    const n = H.n
    const Qt = produsulRotatiilor(n, vector(d, 'c', 'stare').d, vector(d, 's', 'stare').d, n - 1)
    const R = produs(Qt, deplasata(H, deplasarea(H)))
    const rand = (text: Text, valoare: number) => ({ text, fel: 'valoare' as const, valoare })
    return [
      reziduu({ ro: 'QᵀHQ față de H′, cu Q refăcută din c și s', en: 'QᵀHQ against H′, with Q rebuilt from c and s' }, produs(produs(Qt, H), transpusa(Qt)), nou),
      reziduu({ ro: 'QᵀQ față de I', en: 'QᵀQ against I' }, produs(Qt, transpusa(Qt)), identitate(n)),
      { text: { ro: 'cel mai mare modul al unui element de sub diagonala lui R = Qᵀ(H - μI), față de cel mai mare din H', en: 'the largest absolute value of an entry below the diagonal of R = Qᵀ(H - μI), against the largest in H' }, fel: 'reziduu', valoare: subDiagonala(R) / scara(H.d) },
      { text: { ro: 'cel mai mare modul al unui element de sub prima subdiagonală a lui H′, față de cel mai mare din H', en: 'the largest absolute value of an entry below the first subdiagonal of H′, against the largest in H' }, fel: 'reziduu', valoare: subDiagonala(nou, 1) / scara(H.d) },
      ...(n < 2
        ? []
        : [
            rand({ ro: '|h_(n,n-1)| înainte de pas', en: '|h_(n,n-1)| before the step' }, Math.abs(la(H, n, n - 1))),
            rand({ ro: '|h_(n,n-1)| după pas', en: '|h_(n,n-1)| after the step' }, Math.abs(la(nou, n, n - 1))),
          ]),
    ]
  },
  teste: {
    cost: { intrari: (n, r) => ({ H: gen.aleatoare(n, n, r).map((l, i) => l.map((a, j) => (i > j + 1 ? 0 : a))) }), ordin: 2, exact: true },
    invariant: { intrari: (r) => ({ H: gen.cuNatura('hessenberg', [5, 5], r) }), pasi: 4 },
    stricat: ['h_kj ← c_k τ + s_k h_{k+1,j}', 'h_kj ← c_k τ - s_k h_{k+1,j}'],
  },
}

export default fisa

import { matrice, vector } from '../../motor/verificare'
import { normaMax } from '../../motor/numeric'
import type { Sursa } from '../../surse'
import { dif } from '../comun'
import { la, matrice as tabloul } from '../factori'
import type { Fisa } from '../fisa'
import * as gen from '../generatoare'
import { matriceaM, randuriDeplasari } from './_pasDublu'

const ALGORITM: Sursa = { doc: 'slide', curs: 'V', titlu: 'Calcul vector de deplasare implicita' }
const DEDUCERE: Sursa = { doc: 'slide', curs: 'V', titlu: 'Pas dublu QR cu deplasare implicita pentru matrici reale' }
const COMPANION: Sursa = { doc: 'slide', curs: 'V', titlu: 'Exemple numerice MP/MPI' }

const fisa: Fisa = {
  id: 'VD2',
  capitol: 'proprii',
  grup: 'qr_proprii',
  ordine: 30,
  fel: 'direct',
  problema: 'valoriProprii',
  titlu: { ro: 'VD2, vectorul de deplasare implicită pentru un pas dublu QR', en: 'VD2, the implicit shift vector for a double QR step' },
  nume: { ro: 'VD2', en: 'VD2' },
  rezumat: { ro: 'w, din coloana 1 a lui H² − sH + pI', en: 'w, from column 1 of H² − sH + pI' },
  descriere: {
    ro: 'Calculează vectorul w, cu trei componente, din care pornește un pas dublu QR cu deplasare implicită pe o matrice superior Hessenberg H, de ordin n ≥ 3. Un pas dublu contopește doi pași QR, ale căror deplasări, μ_1 și μ_2, sunt valorile proprii ale blocului 2 × 2 din colțul din dreapta jos al lui H. Ele pot fi complex conjugate, de aceea se folosesc doar suma lor, s, și produsul lor, p, care sunt reale. Vectorul w ține primele trei componente ale primei coloane a matricei M = H² − sH + pI = (H − μ_1I)(H − μ_2I); celelalte sunt 0, pentru că H este superior Hessenberg. Matricea M nu se formează: componentele lui w ies din s, din p și din cinci elemente ale lui H, h_11, h_12, h_21, h_22 și h_32, cu 14 flopi, oricare ar fi n. Toată matricea M, cu H² calculată ca produs de matrice pline, ar cere 2n³ + n² + n flopi, fără cei patru ai lui s și p.',
    en: 'Computes the vector w, with three components, from which a double QR step with implicit shift starts on an upper Hessenberg matrix H, of order n ≥ 3. A double step merges two QR steps, whose shifts, μ_1 and μ_2, are the eigenvalues of the 2 × 2 block in the lower right corner of H. They can be complex conjugate, so only their sum, s, and their product, p, which are real, are used. The vector w holds the first three components of the first column of the matrix M = H² − sH + pI = (H − μ_1I)(H − μ_2I); the others are 0, because H is upper Hessenberg. The matrix M is not formed: the components of w come from s, from p and from five entries of H, h_11, h_12, h_21, h_22 and h_32, with 14 flops, whatever n is. The whole matrix M, with H² computed as a product of full matrices, would take 2n³ + n² + n flops, without the four of s and p.',
  },

  surse: [
    { ...ALGORITM, ce: 'pseudocod' },
    { ...DEDUCERE, ce: 'teorie' },
    { ...ALGORITM, ce: 'cost' },
  ],
  fataDeSursa: [
    {
      linii: [3, 6],
      text: {
        ro: 'În curs, w este scris dintr-o dată, ca o coloană cu trei componente. Aici vectorul se declară pe o linie adăugată, iar fiecare componentă are linia ei, cu aceeași formulă.',
        en: 'In the course, w is written at once, as a column with three components. Here the vector is declared on an added line, and each component has its own line, with the same formula.',
      },
    },
    {
      linii: [6, 6],
      greseala: {
        loc: ALGORITM,
        scrie: {
          ro: 'În curs, din enunțul algoritmului VD2 lipsește condiția n ≥ 3: se cere doar o matrice superior Hessenberg H, n × n, dar formula lui w folosește h_32. Condiția lipsește și din cartea cursului.',
          en: 'In the course, the condition n ≥ 3 is missing from the statement of algorithm VD2: only an upper Hessenberg matrix H, n × n, is asked for, but the formula of w uses h_32. The condition is missing from the course book too.',
        },
        corect: {
          ro: 'Algoritmul cere n ≥ 3. La n = 2 elementul h_32 nu există, iar pasul dublu nu are ce face: deplasările sunt chiar valorile proprii ale lui H, deci H² − sH + pI = 0.',
          en: 'The algorithm needs n ≥ 3. For n = 2 the entry h_32 does not exist, and the double step has nothing to do: the shifts are the very eigenvalues of H, so H² − sH + pI = 0.',
        },
      },
    },
  ],

  sursa: `s ← h_{n-1,n-1} + h_nn
p ← h_{n-1,n-1} h_nn - h_{n-1,n} h_{n,n-1}
fie w[3]
w_1 ← h_11^2 + h_12 h_21 - s h_11 + p
w_2 ← h_21 (h_11 + h_22 - s)
w_3 ← h_21 h_32`,
  variabile: {
    w: { ro: 'primele trei componente ale primei coloane a lui H² − sH + pI', en: 'the first three components of the first column of H² − sH + pI' },
    s: { ro: 'suma deplasărilor: urma blocului 2 × 2 din colțul din dreapta jos al lui H', en: 'the sum of the shifts: the trace of the 2 × 2 block in the lower right corner of H' },
    p: { ro: 'produsul deplasărilor: determinantul aceluiași bloc', en: 'the product of the shifts: the determinant of the same block' },
  },

  intrari: [{ nume: 'H', tip: 'matrice', descriere: { ro: 'n × n, cu n ≥ 3', en: 'n × n, with n ≥ 3' }, ipoteze: [{ natura: 'hessenberg', sursa: ALGORITM }] }],
  exemple: [
    {
      id: 'companion',
      titlu: { ro: 's = 0 și p = 0, deci M = H²', en: 's = 0 and p = 0, so M = H²' },
      explicatie: {
        ro: 'Blocul din colțul din dreapta jos, [0 0; 1 0], are valoarea proprie 0 dublă, deci s = 0, p = 0 și M = H². Prima coloană a lui H² este (7, 2, 1, 0): primele trei componente sunt w, iar a patra este 0.',
        en: 'The block in the lower right corner, [0 0; 1 0], has the double eigenvalue 0, so s = 0, p = 0 and M = H². The first column of H² is (7, 2, 1, 0): the first three components are w, and the fourth is 0.',
      },
      valori: { H: [[2, 3, 2, -6], [1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0]] },
      sursa: COMPANION,
      final: 'gata',
    },
    {
      id: 'deplasari-complexe',
      titlu: { ro: 'deplasări complexe, 1 ± i', en: 'complex shifts, 1 ± i' },
      explicatie: {
        ro: 'Blocul [1 −1; 1 1] are valorile proprii 1 + i și 1 − i. Algoritmul nu le calculează: lucrează cu suma lor, s = 2, și cu produsul lor, p = 2. Iese w = (13, 9, 3), prima coloană a matricei reale M = H² − 2H + 2I.',
        en: 'The block [1 −1; 1 1] has the eigenvalues 1 + i and 1 − i. The algorithm does not compute them: it works with their sum, s = 2, and with their product, p = 2. The result is w = (13, 9, 3), the first column of the real matrix M = H² − 2H + 2I.',
      },
      valori: { H: [[4, 1, 2], [3, 1, -1], [0, 1, 1]] },
      final: 'gata',
    },
    {
      id: 'plina',
      titlu: { ro: 'H nu este superior Hessenberg', en: 'H is not upper Hessenberg' },
      explicatie: {
        ro: 'Elementul h_31 = 7 nu apare în formule, care îl iau drept 0. Rularea se încheie fără niciun semnal, cu w = (−4, −36, 32), dar prima coloană a lui M = H² − 15H + 2I este (17, 6, 4).',
        en: 'The entry h_31 = 7 does not appear in the formulas, which take it as 0. The run ends with no signal, with w = (−4, −36, 32), but the first column of M = H² − 15H + 2I is (17, 6, 4).',
      },
      valori: { H: [[1, 2, 3], [4, 5, 6], [7, 8, 10]] },
      final: 'altRezultat',
    },
    {
      id: 'ordin-2',
      titlu: { ro: 'n = 2: h_32 nu există', en: 'n = 2: h_32 does not exist' },
      explicatie: {
        ro: 'Formula lui w_3 citește h_32, care nu există la o matrice de ordin 2, deci rularea se oprește la ultima linie. Nici nu era nevoie de w: deplasările sunt chiar valorile proprii ale lui H, iar M = H² − 5H − 2I este matricea nulă.',
        en: 'The formula of w_3 reads h_32, which does not exist in a matrix of order 2, so the run stops at the last line. There was no need for w either: the shifts are the very eigenvalues of H, and M = H² − 5H − 2I is the zero matrix.',
      },
      valori: { H: [[1, 2], [3, 4]] },
      final: 'eroare',
    },
  ],
  iesiri: ['w'],

  cost: { ro: '14 flopi, oricare ar fi n', en: '14 flops, whatever n is' },
  // numarat pe pseudocod: 1 pentru s, 3 pentru p si 6 + 3 + 1 pentru w
  estimare: () => 14,

  forma: 'w = (M e_1)(1\\!:\\!3), \\qquad M = H^2 - s H + p\\, I_n, \\qquad s = \\mu_1 + \\mu_2, \\quad p = \\mu_1 \\mu_2',
  etape: [
    {
      linii: [1, 2],
      tex: 's = h_{n-1,n-1} + h_{nn}, \\qquad p = h_{n-1,n-1} h_{nn} - h_{n-1,n} h_{n,n-1}',
      text: { ro: 'suma și produsul deplasărilor; sunt urma și determinantul blocului 2 × 2 din colțul din dreapta jos al lui H', en: 'the sum and the product of the shifts; they are the trace and the determinant of the 2 × 2 block in the lower right corner of H' },
      notiuni: ['deplasare', 'urma_determinant'],
    },
    {
      linii: [4, 6],
      tex: 'w = \\begin{bmatrix} h_{11}^2 + h_{12} h_{21} - s\\, h_{11} + p \\\\ h_{21} (h_{11} + h_{22} - s) \\\\ h_{21} h_{32} \\end{bmatrix}',
      text: { ro: 'primele trei componente ale primei coloane a lui M; celelalte sunt 0', en: 'the first three components of the first column of M; the others are 0' },
      notiuni: ['vector_deplasare'],
    },
  ],
  notiuni: ['pas_dublu', 'hessenberg', 'q_implicit', 'ireductibila'],

  legaturi: [],

  zerouri: { tablou: 'H', zero: (i, j) => i > j + 1 },
  vederi: [
    {
      nume: 'M',
      text: {
        ro: 'M = H² − sH + pI, formată aici doar ca să se vadă: dacă H este superior Hessenberg, prima ei coloană este w, completat cu zerouri',
        en: 'M = H² − sH + pI, formed here only to be seen: if H is upper Hessenberg, its first column is w, padded with zeros',
      },
      calcul: (m) => {
        const H = tabloul(m.stare, 'H')
        return m.scalari.p === undefined || H.m !== H.n || H.n < 3 ? null : matriceaM(H).M
      },
    },
  ],

  numpy: [
    '# w este inceputul primei coloane a lui M = (H - mu1 I)(H - mu2 I), cu mu1 si mu2 valorile proprii',
    '# ale blocului 2 x 2 din coltul din dreapta jos al lui H',
    'ordin = H.shape[0]',
    'mu = np.linalg.eigvals(H[-2:, -2:])',
    'print("mu1, mu2 =", mu)',
    'M = ((H - mu[0] * np.eye(ordin)) @ (H - mu[1] * np.eye(ordin))).real',
    'print("prima coloana a lui M =", M[:, 0])',
    dif('{w}', 'M[:3, 0]'),
  ],
  verifica: (d) => {
    const H = matrice(d, 'H', 'intrari')
    const w = vector(d, 'w', 'stare').d
    const { M, marime } = matriceaM(H)
    const coloana = Array.from({ length: H.n }, (_, i) => la(M, i + 1, 1))
    return [
      {
        text: { ro: 'w, completat cu zerouri, față de prima coloană a lui M = H² − sH + pI', en: 'w, padded with zeros, against the first column of M = H² − sH + pI' },
        fel: 'reziduu',
        valoare: normaMax(coloana.map((x, i) => x - (w[i] ?? 0))) / marime,
      },
      ...randuriDeplasari(H),
    ]
  },
  teste: {
    forme: [3, 4, 5, 6].map((n) => ({ H: [n, n] as [number, number] })),
    // sub ordinul 3 algoritmul nu ruleaza, deci costul se masoara acolo tot pe o matrice de ordin 3
    cost: {
      intrari: (n, r) => {
        const m = Math.max(n, 3)
        return { H: gen.aleatoare(m, m, r).map((l, i) => l.map((a, j) => (i > j + 1 ? 0 : a))) }
      },
      ordin: 0,
      exact: true,
    },
    stricat: ['h_12 h_21 - s h_11', 'h_12 h_12 - s h_11'],
  },
}

export default fisa

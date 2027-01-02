import { identitate, normaMax, produs, reflector, superior, transpusa } from '../../motor/numeric'
import { vectorDin, type Matrice, type Tablou } from '../../motor/valori'
import { matrice, reziduu, scara, vector } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { cate, la, matrice as tabloul, vector as sirul } from '../factori'
import type { Fisa, Invariant, Moment, Text, Vedere } from '../fisa'
import * as gen from '../generatoare'
import { ACELASI_SPECTRU, matriceaM, randuriDeplasari, subSubdiagonala } from './_pasDublu'

const SCHEMA: Sursa = { doc: 'slide', curs: 'V', titlu: 'Strategia pasilor dubli - schema de calcul' }
const COMPANION: Sursa = { doc: 'slide', curs: 'V', titlu: 'Exemple numerice MP/MPI' }
const SCHUR: Sursa = { doc: 'slide', curs: 'V', titlu: 'Exemplu - forma Schur reala' }

// Reflectorul U_k al factorizării lui M: β_k pe poziția k, iar sub ea ce a rămas în coloana k a lui M.
const reflectorul = (M: Matrice, beta: number[], k: number): Matrice =>
  reflector(vectorDin(Array.from({ length: M.n }, (_, i) => (i + 1 < k ? 0 : i + 1 === k ? beta[k - 1] : la(M, i + 1, k)))), beta[k - 1])
// U_1 U_2 ... U_c
const produsul = (M: Matrice, beta: number[], c = M.n - 1): Matrice => {
  let Q = identitate(M.n)
  for (let k = 1; k <= c; k++) Q = produs(Q, reflectorul(M, beta, k))
  return Q
}
const asemanare = (Q: Matrice, H: Matrice): Matrice => produs(produs(transpusa(Q), H), Q)

// O vedere care are nevoie de factorizarea lui M: lipsește până la ea, și la n ≤ 2, unde nu se face.
const dupaFactorizare =
  (calcul: (M: Matrice, beta: number[], m: Moment) => Tablou | null) =>
  (m: Moment): Tablou | null =>
    m.stare.M && m.stare.β ? calcul(tabloul(m.stare, 'M'), sirul(m.stare, 'β').d, m) : null

// lipsește când β_k = 0: pasul nu înmulțește cu nimic
const reflectorulPasului: Vedere = {
  nume: 'U_k',
  text: { ro: 'I − uuᵀ/β_k, cu u luat doar pe pozițiile k : n; algoritmul nu formează această matrice', en: 'I − uuᵀ/β_k, with u taken only on positions k : n; the algorithm never forms this matrix' },
  calcul: dupaFactorizare((M, beta, { scalari: { k } }) => (k !== undefined && beta[k - 1] ? reflectorul(M, beta, k) : null)),
}

const vederi: Vedere[] = [
  {
    nume: 'Q',
    text: {
      ro: 'Q = U_1U_2 ··· U_(n−1), din factorizarea M = QR; algoritmul nu o formează, aplică pe rând reflectorii U_k',
      en: 'Q = U_1U_2 ··· U_(n−1), from the factorization M = QR; the algorithm never forms it, it applies the reflectors U_k in turn',
    },
    calcul: dupaFactorizare((M, beta) => produsul(M, beta)),
  },
  {
    nume: 'R',
    text: { ro: 'R din M = QR, triunghiul superior al lui M după factorizare; pasul nu mai are nevoie de ea', en: 'R of M = QR, the upper triangle of M after the factorization; the step no longer needs it' },
    calcul: dupaFactorizare((M) => superior(M, true)),
  },
]

const invariant: Invariant = {
  tex: ({ completi: c }) => (c === 0 ? 'H_0 = H' : `H_{${c}} = Q_{${c}}^T H\\, Q_{${c}}, \\qquad Q_{${c}} = ${c === 1 ? 'U_1' : c === 2 ? 'U_1 U_2' : `U_1 \\cdots U_{${c}}`}`),
  text: (m): Text => {
    const c = m.completi
    if (c === 0) return { ro: 'M este factorizată, iar H este încă cea de la intrare: niciun reflector nu s-a aplicat.', en: 'M is factorized, and H is still the one at the input: no reflector has been applied.' }
    const qt: Text = {
      ro: `Matricea curentă este Q_${c}ᵀHQ_${c}, unde H este cea de la intrare, iar Q_${c} este ${cate(c, 'primul reflector, U_1', 'produsul primilor {0} reflectori')}: are aceleași valori proprii ca H.`,
      en: `The current matrix is Q_${c}ᵀHQ_${c}, where H is the one at the input and Q_${c} is ${cate(c, 'the first reflector, U_1', 'the product of the first {0} reflectors')}: it has the same eigenvalues as H.`,
    }
    return c < tabloul(m.stare, 'H').n - 1
      ? qt
      : {
          ro: `${qt.ro} Cu toți reflectorii, Q_${c} este Q din M = QR, iar matricea este H′; dacă H este superior Hessenberg, și H′ este, în calcul exact.`,
          en: `${qt.en} With all the reflectors, Q_${c} is the Q of M = QR and the matrix is H′; if H is upper Hessenberg, so is H′, in exact arithmetic.`,
        }
  },
  seMentine: {
    text: {
      ro: 'Pasul k înmulțește matricea curentă și la stânga, și la dreapta cu același reflector U_k, care este simetric și ortogonal. Dacă ea era Q_(k−1)ᵀHQ_(k−1), cu Q_0 = I, cea nouă este U_kQ_(k−1)ᵀHQ_(k−1)U_k, adică aceeași formulă cu Q_k = Q_(k−1)U_k. Din vectorul u se folosesc doar pozițiile k : n, deci U_k diferă de matricea unitate doar pe liniile și coloanele k : n. De aceea, la stânga se schimbă doar liniile k : n, iar la dreapta doar coloanele k : n. Când β_k = 0, coloana k a lui M era deja nulă de la diagonală în jos: U_k = I, iar pasul se sare; formula lui U_k este doar pentru β_k ≠ 0.',
      en: 'Step k multiplies the current matrix both on the left and on the right by the same reflector U_k, which is symmetric and orthogonal. If the matrix was Q_(k−1)ᵀHQ_(k−1), with Q_0 = I, the new one is U_kQ_(k−1)ᵀHQ_(k−1)U_k, that is the same formula with Q_k = Q_(k−1)U_k. Only positions k : n of the vector u are used, so U_k differs from the identity matrix only in rows and columns k : n. Therefore, on the left only rows k : n change, and on the right only columns k : n. When β_k = 0, column k of M was already zero from the diagonal down: U_k = I, and the step is skipped; the formula of U_k is only for β_k ≠ 0.',
    },
    formula: 'H_k = U_k H_{k-1} U_k = Q_k^T H\\, Q_k, \\qquad Q_k = Q_{k-1} U_k, \\qquad U_k = I_n - \\dfrac{\\hat{u} \\hat{u}^T}{\\beta_k}, \\qquad \\hat{u} = (0, \\ldots, 0, u_k, \\ldots, u_n)^T',
  },
  abatere: (m) => {
    const [H, S] = [tabloul(m.intrari, 'H'), tabloul(m.stare, 'H')]
    const Q = produsul(tabloul(m.stare, 'M'), sirul(m.stare, 'β').d, m.completi)
    const fata = normaMax(asemanare(Q, H).d.map((x, k) => x - S.d[k]))
    return fata / scara(H.d)
  },
}

const fisa: Fisa = {
  id: 'IT_QR2E',
  capitol: 'proprii',
  grup: 'qr_proprii',
  ordine: 40,
  fel: 'direct',
  problema: 'valoriProprii',
  titlu: { ro: 'IT_QR2E, un pas dublu QR cu deplasare explicită', en: 'IT_QR2E, one double QR step with explicit shift' },
  nume: { ro: 'IT_QR2E', en: 'IT_QR2E' },
  rezumat: { ro: 'QᵀHQ, din H² − sH + pI = QR', en: 'QᵀHQ, from H² − sH + pI = QR' },
  descriere: {
    ro: 'Contopește într-unul singur doi pași QR consecutivi pentru valori proprii, pe o matrice superior Hessenberg H. Deplasările lor, μ_1 și μ_2, sunt valorile proprii ale blocului 2 × 2 din colțul din dreapta jos al lui H. Ele pot fi complex conjugate, dar intră în calcul doar prin suma lor, s, și prin produsul lor, p, care sunt reale. Se formează matricea M = H² − sH + pI = (H − μ_1I)(H − μ_2I), se factorizează M = QR, iar H se înlocuiește cu H′ = QᵀHQ, care are aceleași valori proprii și este tot superior Hessenberg. Matricea Q nu se formează: reflectorii factorizării se aplică pe rând, la stânga și la dreapta lui H. Repetat, pasul face, de regulă, ca unul dintre ultimele două elemente subdiagonale să tindă la 0, deci să se despartă jos o valoare proprie sau un bloc 2 × 2. Pentru n ≤ 2 matricea rămâne neschimbată: la n = 2, s și p sunt chiar suma și produsul valorilor proprii ale lui H, deci M este nulă, iar la n = 1 nu există un bloc 2 × 2.',
    en: 'Merges two consecutive QR steps for eigenvalues into a single one, on an upper Hessenberg matrix H. Their shifts, μ_1 and μ_2, are the eigenvalues of the 2 × 2 block in the lower right corner of H. They can be complex conjugate, but they enter the computation only through their sum, s, and their product, p, which are real. The matrix M = H² − sH + pI = (H − μ_1I)(H − μ_2I) is formed, M = QR is factorized, and H is replaced by H′ = QᵀHQ, which has the same eigenvalues and is again upper Hessenberg. The matrix Q is not formed: the reflectors of the factorization are applied in turn, on the left and on the right of H. Repeated, the step makes, as a rule, one of the last two subdiagonal entries tend to 0, so that an eigenvalue or a 2 × 2 block splits off at the bottom. For n ≤ 2 the matrix stays unchanged: for n = 2, s and p are the very sum and product of the eigenvalues of H, so M is zero, and for n = 1 there is no 2 × 2 block.',
  },
  precizie: {
    ro: 'Când H este superior Hessenberg, elementele de sub prima subdiagonală a lui H′ sunt 0 în calcul exact, dar algoritmul le calculează, nu scrie zerouri, deci ele ies, de regulă, de ordinul rotunjirilor. Aceste elemente pot fi însă mult mai mari când primele coloane ale lui M ies, după o anulare, foarte mici sau aproape liniar dependente.',
    en: 'When H is upper Hessenberg, the entries below the first subdiagonal of H′ are 0 in exact arithmetic, but the algorithm computes them instead of writing zeros, so as a rule they come out of the order of the roundings. These entries can, however, be much larger when the first columns of M come out, after a cancellation, very small or nearly linearly dependent.',
  },
  alegere: {
    ro: 'Când blocul 2 × 2 din dreapta jos al lui H are valori proprii complexe: amândouă devin deplasări, iar calculele rămân reale. Dacă H este ireductibilă, IT_QR2 face pasul cu mai puțini flopi.',
    en: 'When the lower right 2 × 2 block of H has complex eigenvalues: both become shifts, and the computation stays real. If H is irreducible, IT_QR2 makes the step with fewer flops.',
  },

  surse: [
    { ...SCHEMA, ce: 'teorie' },
    { doc: 'slide', curs: 'V', titlu: 'Strategia pasilor dubli', ce: 'teorie', pentru: { ro: 'Contopirea celor doi pași', en: 'Merging the two steps' } },
    { doc: 'carte', loc: 'secțiunea 4.4.2', ce: 'cost' },
  ],
  fataDeSursa: [
    {
      linii: [1, 1],
      text: {
        ro: 'Linie adăugată: ieșirea pentru n ≤ 2, caz despre care schema din curs nu spune nimic. La n = 2, M este nulă în calcul exact, dar în dublă precizie poate ieși un rest de rotunjiri, iar H ar fi transformată după el.',
        en: 'Added line: the exit for n ≤ 2, a case about which the scheme in the course says nothing. For n = 2, M is zero in exact arithmetic, but in double precision a remainder of roundings may come out, and H would be transformed after it.',
      },
    },
    {
      linii: [5, 6],
      text: {
        ro: 'În curs, M = H² − sH + pI este un singur pas. Aici p se adună separat, pe diagonală, pentru că pseudocodul nu are un nume pentru matricea unitate.',
        en: 'In the course, M = H² − sH + pI is a single step. Here p is added separately, on the diagonal, because the pseudocode has no name for the identity matrix.',
      },
    },
    {
      linii: [8, 8],
      text: {
        ro: 'În curs se cere factorizarea QR a lui M, fără să se spună cu ce algoritm. Aici este apelat QR, care lasă R în triunghiul superior al lui M, iar reflectorii sub diagonala ei și în β.',
        en: 'The course asks for the QR factorization of M without saying by which algorithm. Here QR is called, which leaves R in the upper triangle of M, and the reflectors below its diagonal and in β.',
      },
    },
    {
      linii: [10, 18],
      text: {
        ro: 'În curs, ultimul pas este formula H_(k+2) = Q̂ᵀH_kQ̂, cu Q̂ din factorizare. Aici Q̂ nu se formează: fiecare dintre cei n − 1 reflectori ai ei se aplică la stânga și la dreapta, cu formulele din algoritmul QR, iar unul cu β_k = 0, adică matricea unitate, se sare.',
        en: 'In the course, the last step is the formula H_(k+2) = Q̂ᵀH_kQ̂, with Q̂ from the factorization. Here Q̂ is not formed: each of its n − 1 reflectors is applied on the left and on the right, with the formulas of algorithm QR, and one with β_k = 0, that is the identity matrix, is skipped.',
      },
    },
  ],

  sursa: `dacă n ≤ 2 atunci ieși    % la n = 2, M ar fi matricea nulă
s ← h_{n-1,n-1} + h_nn
p ← h_{n-1,n-1} h_nn - h_{n-1,n} h_{n,n-1}
% M = H^2 - s H + p I_n
M ← H H - s H
m_ii ← m_ii + p, i = 1 : n
% M = Q R
[M, β] ← QR(M)
% H ← Q^T H Q, cu Q = U_1 U_2 ... U_{n-1}
pentru k = 1 : n-1
    dacă β_k ≠ 0 atunci    % altfel U_k este matricea unitate
        u ← M(:, k); u_k ← β_k    % vectorul Householder al lui U_k, pe pozițiile k : n
        pentru j = 1 : n    % H ← U_k H
            ν ← (Σ_{i=k}^{n} u_i h_ij) / β_k
            h_ij ← h_ij - ν u_i, i = k : n
        pentru i = 1 : n    % H ← H U_k
            ν ← (Σ_{j=k}^{n} h_ij u_j) / β_k
            h_ij ← h_ij - ν u_j, j = k : n`,
  traduceri: {
    '% la n = 2, M ar fi matricea nulă': '% for n = 2, M would be the zero matrix',
    '% H ← Q^T H Q, cu Q = U_1 U_2 ... U_{n-1}': '% H ← Q^T H Q, with Q = U_1 U_2 ... U_{n-1}',
    '% altfel U_k este matricea unitate': '% otherwise U_k is the identity matrix',
    '% vectorul Householder al lui U_k, pe pozițiile k : n': '% the Householder vector of U_k, on positions k : n',
  },
  variabile: {
    H: { ro: 'H′ = QᵀHQ, matricea de după pasul dublu, cu Q din M = QR', en: 'H′ = QᵀHQ, the matrix after the double step, with Q from M = QR' },
    s: { ro: 'suma deplasărilor: urma blocului 2 × 2 din colțul din dreapta jos al lui H', en: 'the sum of the shifts: the trace of the 2 × 2 block in the lower right corner of H' },
    p: { ro: 'produsul deplasărilor: determinantul aceluiași bloc', en: 'the product of the shifts: the determinant of the same block' },
    M: { ro: 'H² − sH + pI; după factorizare, R în triunghiul superior, iar sub diagonală, în coloana k, restul vectorului Householder al lui U_k', en: 'H² − sH + pI; after the factorization, R in the upper triangle, and below the diagonal, in column k, the rest of the Householder vector of U_k' },
    β: { ro: 'β_k este prima componentă a vectorului Householder al lui U_k; 0 înseamnă U_k = I', en: 'β_k is the first component of the Householder vector of U_k; 0 means U_k = I' },
    u: { ro: 'pe pozițiile k : n, vectorul Householder al ultimului reflector aplicat; pe cele de dinainte, elemente ale lui R, pe care pasul nu le folosește', en: 'on positions k : n, the Householder vector of the last reflector applied; on the ones before, entries of R, which the step does not use' },
    ν: { ro: 'de câte ori se scade u din coloana j, la înmulțirea la stânga, sau uᵀ din linia i, la cea la dreapta', en: 'how many times u is subtracted from column j, in the multiplication on the left, or uᵀ from row i, in the one on the right' },
  },

  intrari: [{ nume: 'H', tip: 'matrice', descriere: { ro: 'n × n', en: 'n × n' }, ipoteze: [{ natura: 'hessenberg', sursa: SCHEMA }] }],
  exemple: [
    {
      id: 'companion',
      titlu: { ro: 'valorile proprii 3, 1 și −1 ± i', en: 'the eigenvalues 3, 1 and −1 ± i' },
      explicatie: {
        ro: 'Blocul din colțul din dreapta jos este [0 0; 1 0], deci s = 0, p = 0 și M = H². Factorizarea dă β ≈ (1.953, 1.423, 1.795), iar |h_43| scade de la 1 la 0.544. Repetat, pasul îl duce la 0.066, 0.00021 și 2.3 · 10⁻⁹: jos se desparte valoarea proprie 1. Toate calculele sunt cu numere reale, deși alte două valori proprii sunt complexe.',
        en: 'The block in the lower right corner is [0 0; 1 0], so s = 0, p = 0 and M = H². The factorization gives β ≈ (1.953, 1.423, 1.795), and |h_43| goes down from 1 to 0.544. Repeated, the step takes it to 0.066, 0.00021 and 2.3 · 10⁻⁹: the eigenvalue 1 splits off at the bottom. The whole computation uses real numbers, although two other eigenvalues are complex.',
      },
      valori: { H: [[2, 3, 2, -6], [1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0]] },
      sursa: COMPANION,
      final: 'gata',
    },
    {
      id: 'deplasari-complexe',
      titlu: { ro: 'deplasări complexe, 1 ± i', en: 'complex shifts, 1 ± i' },
      explicatie: {
        ro: 'Blocul [1 −1; 1 1] are valorile proprii 1 + i și 1 − i. În calcul intră doar s = 2 și p = 2, deci M = H² − 2H + 2I și H′ sunt reale: pe diagonala lui H′ sunt ≈ 5.066, 0.487 și 0.447, cu aceeași sumă ca în H, 6.',
        en: 'The block [1 −1; 1 1] has the eigenvalues 1 + i and 1 − i. Only s = 2 and p = 2 enter the computation, so M = H² − 2H + 2I and H′ are real: the diagonal of H′ holds ≈ 5.066, 0.487 and 0.447, with the same sum as in H, 6.',
      },
      valori: { H: [[4, 1, 2], [3, 1, -1], [0, 1, 1]] },
      final: 'gata',
    },
    {
      id: 'plina',
      titlu: { ro: 'H nu este superior Hessenberg', en: 'H is not upper Hessenberg' },
      explicatie: {
        ro: 'Pasul se face și pe o matrice plină, iar H′ = QᵀHQ are valorile proprii ale lui H. Elementul (3, 1) al lui H′ este însă 0.733, nu 0: forma superior Hessenberg se păstrează, dar nu se creează.',
        en: 'The step can be made on a full matrix too, and H′ = QᵀHQ has the eigenvalues of H. The entry (3, 1) of H′ is however 0.733, not 0: the upper Hessenberg form is kept, but not created.',
      },
      valori: { H: [[1, 2, 3], [4, 5, 6], [7, 8, 10]] },
      final: 'altRezultat',
    },
    {
      id: 'nu-schimba',
      titlu: { ro: 'un pas care nu schimbă nimic', en: 'a step that changes nothing' },
      explicatie: {
        ro: 'Valorile proprii sunt 1 + √2, 1 și 1 − √2, iar deplasările, 0 și 2, sunt cele ale blocului [1 1; 1 1]. M = H² − 2H = [0 0 1; 0 1 0; 1 0 0] este o matrice de permutare, deci QᵀHQ este H cu ordinea liniilor și a coloanelor inversată, adică tot H. Oricâți pași s-ar face, niciun element subdiagonal nu scade.',
        en: 'The eigenvalues are 1 + √2, 1 and 1 − √2, and the shifts, 0 and 2, are those of the block [1 1; 1 1]. M = H² − 2H = [0 0 1; 0 1 0; 1 0 0] is a permutation matrix, so QᵀHQ is H with the order of its rows and columns reversed, that is H again. However many steps are made, no subdiagonal entry decreases.',
      },
      valori: { H: [[1, 1, 0], [1, 1, 1], [0, 1, 1]] },
      sursa: SCHUR,
      final: 'gata',
    },
    {
      id: 'deplasari-proprii',
      titlu: { ro: 'deplasările sunt valori proprii ale lui H', en: 'the shifts are eigenvalues of H' },
      explicatie: {
        ro: 'Deplasările 1 și 3 sunt chiar valori proprii ale lui H, iar M = [0 0 0; −1 0 0; 1 0 0] are rangul 1. La k = 2, coloana lui M este deja nulă, deci β_2 = 0 și reflectorul se sare. Iese H′ ≈ [1 0.5 −0.5; 0 2.354 0.646; 0 1.354 1.646]: după un singur pas, o valoare proprie 1 s-a despărțit de celelalte două, 1 și 3.',
        en: 'The shifts 1 and 3 are eigenvalues of H themselves, and M = [0 0 0; −1 0 0; 1 0 0] has rank 1. At k = 2, the column of M is already zero, so β_2 = 0 and the reflector is skipped. The result is H′ ≈ [1 0.5 −0.5; 0 2.354 0.646; 0 1.354 1.646]: after a single step, an eigenvalue 1 has split off from the other two, 1 and 3.',
      },
      valori: { H: [[1, 0, 0], [1, 2, 1], [0, 1, 2]] },
      final: 'gata',
    },
    {
      id: 'blocuri-egale',
      titlu: { ro: 'primele două coloane ale lui M, foarte mici', en: 'the first two columns of M, very small' },
      explicatie: {
        ro: 'Cele două blocuri [1 2; 3 4] de pe diagonală sunt egale, iar sub primul bloc este nenul doar h_32 = 10⁻⁸. Termenii primelor două coloane ale lui M, de ordinul 10, aproape se anulează: rămân numere de ordinul 10⁻⁸, cu rotunjirile termenilor în ele. De aceea elementele lui H′ de sub prima subdiagonală au modulul până la 7.1 · 10⁻⁸, nu de ordinul 10⁻¹⁶. H′ este totuși QᵀHQ, până la rotunjiri. IT_QR2 scrie zerouri în aceste poziții.',
        en: 'The two blocks [1 2; 3 4] on the diagonal are equal, and below the first block only h_32 = 10⁻⁸ is nonzero. The terms of the first two columns of M, of the order of 10, almost cancel: numbers of the order of 10⁻⁸ are left, with the roundings of the terms in them. So the entries of H′ below the first subdiagonal have absolute values up to 7.1 · 10⁻⁸, not of the order of 10⁻¹⁶. H′ is still QᵀHQ, up to roundings. IT_QR2 writes zeros in these positions.',
      },
      valori: { H: [[1, 2, 1, 0], [3, 4, 0, 1], [0, 1e-8, 1, 2], [0, 0, 3, 4]] },
      final: 'gata',
    },
    {
      id: 'ordin-2',
      titlu: { ro: 'n = 2: nimic de făcut', en: 'n = 2: nothing to do' },
      explicatie: {
        ro: 'Blocul 2 × 2 este toată matricea, deci s = 5 și p = −2 ar fi suma și produsul valorilor ei proprii, iar M = H² − 5H − 2I este matricea nulă. Rularea se încheie la prima linie, cu H neschimbată.',
        en: 'The 2 × 2 block is the whole matrix, so s = 5 and p = −2 would be the sum and the product of its eigenvalues, and M = H² − 5H − 2I is the zero matrix. The run ends at the first line, with H unchanged.',
      },
      valori: { H: [[1, 2], [3, 4]] },
      final: 'gata',
    },
  ],
  iesiri: ['H'],

  cost: { ro: '≈ 22n³/3 flopi și n − 1 radicali, pentru n ≥ 3', en: '≈ 22n³/3 flops and n − 1 square roots, for n ≥ 3' },
  // numarat pe pseudocod: 4 pentru s si p, 2n³ + n² + n pentru M, 4n³/3 + 3n²/2 + 7n/6 − 4 pentru QR(M) si 4n³ + 4n² − 8n pentru
  // cele doua inmultiri; un reflector cu β_k = 0 costa mai putin
  estimare: (x) => {
    const n = x.forme.H[0]
    return n <= 2 ? 0 : (44 * n ** 3 + 39 * n * n - 35 * n) / 6
  },

  forma: "M = H^2 - s H + p\\, I_n = Q R, \\qquad H' = Q^T H\\, Q, \\qquad s = \\mu_1 + \\mu_2, \\quad p = \\mu_1 \\mu_2",
  etape: [
    {
      linii: [2, 3],
      tex: 's = h_{n-1,n-1} + h_{nn}, \\qquad p = h_{n-1,n-1} h_{nn} - h_{n-1,n} h_{n,n-1}',
      text: { ro: 'suma și produsul deplasărilor; sunt urma și determinantul blocului 2 × 2 din colțul din dreapta jos al lui H', en: 'the sum and the product of the shifts; they are the trace and the determinant of the 2 × 2 block in the lower right corner of H' },
      notiuni: ['deplasare', 'urma_determinant'],
    },
    { linii: [5, 6], tex: 'M = H^2 - s H + p\\, I_n = (H - \\mu_1 I_n)(H - \\mu_2 I_n)', text: { ro: 'matricea M, formată în întregime', en: 'the matrix M, formed in full' }, notiuni: ['matmul'] },
    { linii: [8, 8], tex: 'M = Q R, \\qquad Q = U_1 U_2 \\cdots U_{n-1}', text: { ro: 'factorizarea QR a lui M; reflectorii rămân sub diagonala lui M și în β', en: 'the QR factorization of M; the reflectors stay below the diagonal of M and in β' }, notiuni: ['factorizare_qr'] },
    { linii: [12, 12], tex: 'u(k\\!:\\!n) = \\bigl(\\beta_k,\\; m_{k+1,k},\\; \\ldots,\\; m_{nk}\\bigr)', text: { ro: 'vectorul Householder al lui U_k, luat din coloana k a lui M și din β_k', en: 'the Householder vector of U_k, taken from column k of M and from β_k' }, notiuni: ['reflector'] },
    { linii: [13, 15], tex: 'H(k\\!:\\!n,\\, j) \\leftarrow H(k\\!:\\!n,\\, j) - \\nu\\, u(k\\!:\\!n), \\qquad \\nu = \\dfrac{u(k\\!:\\!n)^T H(k\\!:\\!n,\\, j)}{\\beta_k}', text: { ro: 'înmulțirea la stânga, H ← U_kH: se schimbă liniile k : n', en: 'the multiplication on the left, H ← U_kH: rows k : n change' }, notiuni: ['proceduri_hr_gr'], matrice: reflectorulPasului },
    { linii: [16, 18], tex: 'H(i,\\, k\\!:\\!n) \\leftarrow H(i,\\, k\\!:\\!n) - \\nu\\, u(k\\!:\\!n)^T, \\qquad \\nu = \\dfrac{H(i,\\, k\\!:\\!n)\\, u(k\\!:\\!n)}{\\beta_k}', text: { ro: 'înmulțirea la dreapta, H ← HU_k: se schimbă coloanele k : n; după k = n − 1, H ține H′', en: 'the multiplication on the right, H ← HU_k: columns k : n change; after k = n − 1, H holds H′' }, notiuni: ['asemanare'], matrice: reflectorulPasului },
  ],
  faze: [
    { linii: [2, 6], tex: 'M = H^2 - s H + p\\, I_n', text: { ro: 'matricea M', en: 'the matrix M' } },
    { linii: [7, 8], tex: 'M = Q R', text: { ro: 'factorizarea QR a lui M', en: 'the QR factorization of M' } },
    { linii: [9, 18], tex: 'H \\leftarrow Q^T H\\, Q', text: { ro: 'asemănarea, reflector cu reflector', en: 'the similarity, reflector by reflector' } },
  ],
  notiuni: ['pas_dublu', 'sir_qr', 'hessenberg', 'valoare_proprie', 'deplasare_exceptionala'],

  legaturi: [],

  zerouri: { tablou: 'H', zero: (i, j) => i > j + 1 },
  vederi,
  invariant,

  numpy: [
    '# acelasi pas cu NumPy: M = H^2 - sH + pI, M = QR cu np.linalg.qr, apoi Q^T H Q; semnele pot diferi, iar cand',
    '# amandoua deplasarile sunt valori proprii ale lui H, pot diferi si elementele',
    'ordin = H.shape[0]',
    'if ordin > 2:',
    '    s_np = H[-2, -2] + H[-1, -1]',
    '    p_np = H[-2, -2] * H[-1, -1] - H[-2, -1] * H[-1, -2]',
    '    Q_np, R_np = np.linalg.qr(H @ H - s_np * H + p_np * np.eye(ordin))',
    '    print("Q^T H Q cu np.linalg.qr =", Q_np.T @ H @ Q_np, sep="\\n")',
    ...ACELASI_SPECTRU,
  ],
  verifica: (d) => {
    const H = matrice(d, 'H', 'intrari')
    const nou = matrice(d, 'H', 'stare')
    if (H.n <= 2) return [reziduu({ ro: 'H′ față de H', en: 'H′ against H' }, nou, H)]
    const F = matrice(d, 'M', 'stare')
    const [Q, R] = [produsul(F, vector(d, 'β', 'stare').d), superior(F, true)]
    const { M, marime } = matriceaM(H)
    return [
      reziduu({ ro: 'QR față de M = H² − sH + pI, cu Q și R din M și β', en: 'QR against M = H² − sH + pI, with Q and R from M and β' }, produs(Q, R), M, marime),
      reziduu({ ro: 'QᵀHQ față de H′', en: 'QᵀHQ against H′' }, asemanare(Q, H), nou, scara(H.d)),
      // În calcul exact H′R = RH, superior Hessenberg când H este. Când o coloană a lui M iese mult mai mică decât termenii ei,
      // rotunjirile lor îi strică direcția, iar zerourile lui H′ ies cu atât mai mari, oricum s-ar face factorizarea; în H′R
      // ele sunt înmulțite la loc cu mărimea coloanei.
      {
        text: { ro: 'H′R, adică RH, față de 0 sub prima subdiagonală, raportat la mărimea lui H și a termenilor lui M', en: 'H′R, that is RH, against 0 below the first subdiagonal, relative to the size of H and of the terms of M' },
        fel: 'reziduu',
        valoare: subSubdiagonala(produs(nou, R)) / (scara(H.d) * marime),
      },
      {
        text: { ro: 'cel mai mare modul al unui element de sub prima subdiagonală a lui H′, față de cel mai mare din H', en: 'the largest absolute value of an entry below the first subdiagonal of H′, against the largest in H' },
        fel: 'valoare',
        valoare: subSubdiagonala(nou) / scara(H.d),
      },
      ...randuriDeplasari(H),
    ]
  },
  teste: {
    cost: { intrari: (n, r) => ({ H: gen.aleatoare(n, n, r).map((l, i) => l.map((a, j) => (i > j + 1 ? 0 : a))) }), ordin: 3, exact: true },
    invariant: { intrari: (r) => ({ H: gen.cuNatura('hessenberg', [5, 5], r) }), pasi: 4 },
    stricat: ['h_ij ← h_ij - ν u_j', 'h_ij ← h_ij + ν u_j'],
  },
}

export default fisa

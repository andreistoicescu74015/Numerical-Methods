import type { Sursa } from '../../surse'
import { dif } from '../comun'
import { cate, invariantQR, matrice } from '../factori'
import type { Fisa, Invariant } from '../fisa'
import * as gen from '../generatoare'
import { EXEMPLU_QR, TRIANGULARIZARE } from './_comun'
import { abatereReflectori, factorQ, factorR, flopiTORT, reflectorulPasului, subDiagonala, verificaReflectori } from './_nescalat'
import qr from './QR'

const ALGORITM: Sursa = { doc: 'laborator', nr: 4, loc: 'Algoritmul 4.4' }

// Formulele sunt cele de la QR; enuntul si motivul sunt ale vectorului nescalat, pastrat in U, cu zerouri scrise in A.
const deLaQR = invariantQR('A', 'β', TRIANGULARIZARE)
const invariant: Invariant = {
  ...deLaQR,
  text: (m) => {
    const c = m.completi
    if (c === 0) return deLaQR.text(m)
    return {
      ro: `Matricea curentă este A înmulțită cu ${cate(c, 'primul reflector, U_1', 'primii {0} reflectori, U_1 până la U_{0}')}: are zerouri sub diagonală în ${cate(c, 'prima coloană', 'primele {0} coloane')}, iar norma euclidiană (lungimea) fiecărei coloane a rămas cea din A.`,
      en: `The current matrix is A multiplied by ${cate(c, 'the first reflector, U_1', 'the first {0} reflectors, U_1 to U_{0}')}: it has zeros below the diagonal in ${cate(c, 'the first column', 'the first {0} columns')}, and the Euclidean norm (the length) of every column is still the one in A.`,
    }
  },
  abatere: (m) => abatereReflectori(m, matrice(m.intrari, 'A'), matrice(m.stare, 'A')),
  seMentine: {
    formula: deLaQR.seMentine?.formula,
    text: {
      ro: 'Pasul k înmulțește matricea curentă la stânga cu reflectorul U_k, al cărui vector u_k are zerouri în primele k − 1 poziții, deci primele k − 1 linii nu se schimbă. De la linia k în jos, u_k este coloana k, cu σ adunat la prima componentă, unde σ este norma acestei părți, cu semnul lui a_kk. Produsul scalar dintre u_k și coloana k este atunci σ² + σ a_kk = σ u_kk = β_k, deci din coloana k se scade chiar u_k: pe diagonală rămâne −σ (instrucțiunea a_kk ← r_kk = −σ), iar sub ea, zero (instrucțiunea a_ik ← 0). Instrucțiunea a_ij ← a_ij − τ u_ik aplică U_k pe coloanele j > k, unde τ este produsul scalar dintre u_k și coloana j, împărțit la β_k. În primele k − 1 coloane u_k întâlnește doar zerouri, deci nu se schimbă nimic. Zerourile de sub diagonală ocupă astfel primele k coloane. U_k este ortogonală, deci păstrează norma euclidiană a fiecărei coloane. Dacă σ = 0, atunci, în calcul exact, coloana k are deja zerouri de la diagonală în jos, iar pasul nu schimbă nimic: U_k = I, iar formula este doar pentru σ ≠ 0.',
      en: 'Step k multiplies the current matrix on the left by the reflector U_k, whose vector u_k has zeros in the first k − 1 positions, so the first k − 1 rows do not change. From row k down, u_k is column k, with σ added to the first component, where σ is the norm of this part, with the sign of a_kk. The dot product of u_k and column k is then σ² + σ a_kk = σ u_kk = β_k, so exactly u_k is subtracted from column k: −σ is left on the diagonal (the instruction a_kk ← r_kk = −σ), and zero below it (the instruction a_ik ← 0). The instruction a_ij ← a_ij − τ u_ik applies U_k to the columns j > k, where τ is the dot product of u_k and column j, divided by β_k. In the first k − 1 columns u_k meets only zeros, so nothing changes. The zeros below the diagonal thus fill the first k columns. U_k is orthogonal, so it keeps the Euclidean norm of every column. If σ = 0, then, in exact arithmetic, column k already has zeros from the diagonal down, and the step changes nothing: U_k = I, and the formula is only for σ ≠ 0.',
    },
  },
}

const fisa: Fisa = {
  id: 'TORT',
  capitol: 'cmmp',
  grup: 'triangularizare',
  ordine: 20,
  fel: 'direct',
  problema: 'ortogonalizare',
  titlu: { ro: 'TORT, triangularizare ortogonală cu vectori Householder nescalați', en: 'TORT, orthogonal triangularization with unscaled Householder vectors' },
  nume: { ro: 'TORT', en: 'TORT' },
  rezumat: { ro: 'R din A = QR, cu u_k nescalat, în U', en: 'R of A = QR, with u_k unscaled, in U' },
  descriere: {
    ro: 'Aduce orice matrice A, m × n, la forma superior triunghiulară R prin înmulțiri cu reflectori Householder: U_p ··· U_1 A = R, cu p = min(m − 1, n), deci A = QR cu Q = U_1 ··· U_p ortogonală. La pasul k, σ este norma coloanei k de la diagonală în jos, cu semnul lui a_kk. Vectorul reflectorului este chiar această parte a coloanei, cu σ adunat la prima componentă, u_kk = a_kk + σ, iar β_k = σ u_kk este jumătate din ‖u_k‖². R se scrie peste A, cu zerouri sub diagonală, vectorii u_k în coloanele unui tablou separat, U, iar scalarii β_k în vectorul β. Dacă σ = 0, pasul se sare, cu β_k = 0: în calcul exact, atunci nu este nimic de anulat. Matricea Q nu se formează.',
    en: 'Brings any matrix A, m × n, to upper triangular form R by multiplications with Householder reflectors: U_p ··· U_1 A = R, with p = min(m − 1, n), so A = QR with Q = U_1 ··· U_p orthogonal. At step k, σ is the norm of column k from the diagonal down, with the sign of a_kk. The vector of the reflector is this very part of the column, with σ added to its first component, u_kk = a_kk + σ, and β_k = σ u_kk is half of ‖u_k‖². R overwrites A, with zeros below the diagonal, the vectors u_k go into the columns of a separate array, U, and the scalars β_k into the vector β. If σ = 0, the step is skipped, with β_k = 0: in exact arithmetic, there is then nothing to annihilate. The matrix Q is not formed.',
  },
  precizie: {
    ro: 'Când o coloană k ≤ p este combinație liniară a celor dinainte, în calcul exact σ = 0 și pasul ei se sare, dar în dublă precizie σ iese adesea de ordinul rotunjirilor, iar reflectorul pasului vine doar din ele: A = QR ține și atunci până la rotunjiri, dar elementele lui R din liniile de la k în jos pot să nu aibă nicio cifră sigură. Când pătratele elementelor ies din dubla precizie, la elemente de ordinul 10²⁰⁰ rularea se oprește la calculul lui σ, iar la elemente de ordinul 10⁻¹⁷⁰ iese σ = 0, pașii se sar și rularea se termină fără niciun semnal, cu A neschimbată, chiar dacă nu este superior triunghiulară.',
    en: 'When a column k ≤ p is a linear combination of the ones before it, in exact arithmetic σ = 0 and its step is skipped, but in double precision σ often comes out of the order of the roundings, and the reflector of the step comes only from them: A = QR holds then too, up to the roundings, but the entries of R in the rows from k down may have no digit that is certain. When the squares of the entries leave the range of double precision, for entries of the order of 10²⁰⁰ the run stops at the computation of σ, and for entries of the order of 10⁻¹⁷⁰ σ = 0 comes out, the steps are skipped and the run ends with no signal, with A unchanged, even if it is not upper triangular.',
  },
  // functia intoarce aceleasi lucruri fata de amandoi, deci nota ei este cea de la QR
  echivalent: qr.echivalent,

  surse: [
    { ...ALGORITM, ce: 'pseudocod' },
    { ...TRIANGULARIZARE, ce: 'teorie' },
    { doc: 'carte', loc: 'Algoritmul 3.2', ce: 'teorie', pentru: { ro: 'Vectorul nescalat', en: 'The unscaled vector' } },
    { doc: 'carte', loc: 'secțiunea 3.1', ce: 'teorie', pentru: { ro: 'Convențiile β = 0 și sgn(0) = 1', en: 'The conventions β = 0 and sgn(0) = 1' } },
    { doc: 'carte', loc: 'relația (3.152)', ce: 'teorie', pentru: { ro: 'Stabilitatea', en: 'Stability' } },
    { ...TRIANGULARIZARE, ce: 'cost' },
  ],
  fataDeSursa: [
    {
      linii: [2, 2],
      text: {
        ro: 'Linie adăugată: declarația lui U, de tip m × n, ca A, și a lui β. În laborator, antetul algoritmului spune în cuvinte că se calculează vectorii u_k = U(:, k) și scalarii β_k.',
        en: 'Added line: the declaration of U, of type m × n, like A, and of β. In the laboratory, the header of the algorithm says in words that the vectors u_k = U(:, k) and the scalars β_k are computed.',
      },
    },
    {
      linii: [4, 4],
      text: {
        ro: 'Aici sgn(0) = 1, ca în cartea cursului. În laborator valoarea lui sign în 0 nu este dată; cu sign(0) = 0, ca în MATLAB, pentru a_kk = 0 ar ieși σ = 0, iar pasul s-ar sări și când sub a_kk sunt elemente nenule: algoritmul ar ajunge la capăt fără niciun semnal, cu o matrice care nu este superior triunghiulară.',
        en: 'Here sgn(0) = 1, as in the course book. In the laboratory the value of sign at 0 is not given; with sign(0) = 0, as in MATLAB, a_kk = 0 would give σ = 0, and the step would be skipped also when there are nonzero entries below a_kk: the algorithm would run to the end with no signal, with a matrix that is not upper triangular.',
      },
    },
    {
      linii: [12, 13],
      text: {
        ro: 'Zerourile de sub diagonală se scriu aici la fiecare pas făcut, ca A să fie la sfârșit chiar R. În laborator, pasul acesta este scris între paranteze.',
        en: 'The zeros below the diagonal are written here at every step that is done, so that A is R itself at the end. In the laboratory, this step is written in parentheses.',
      },
    },
    {
      text: {
        ro: 'Matricea exemplului de pornire este cea din curs, unde vectorii Householder sunt împărțiți la σ: u_1 = (5/3, −1/3, 2/3) și β_1 = 5/3. Înmulțiți cu σ = 3, respectiv cu σ² = 9, dau vectorul și scalarul de aici.',
        en: 'The matrix of the starting example is the one in the course, where the Householder vectors are divided by σ: u_1 = (5/3, −1/3, 2/3) and β_1 = 5/3. Multiplied by σ = 3 and by σ² = 9, respectively, they give the vector and the scalar here.',
      },
    },
    {
      linii: [4, 4],
      greseala: {
        loc: { doc: 'laborator', nr: 4, loc: 'Teorema 4.2' },
        scrie: {
          ro: 'În laborator, din teorema care dă vectorul u_k și scalarul β_k lipsește semnul lui σ: este dat doar pătratul lui, suma pătratelor componentelor x_i, i = k : m.',
          en: 'In the laboratory, the sign of σ is missing from the theorem that gives the vector u_k and the scalar β_k: only its square is given, the sum of the squares of the components x_i, i = k : m.',
        },
        corect: {
          ro: 'σ ia semnul lui x_k. Cu semnul opus, pentru x = (3, 0, 0) și k = 1 ies u_1 = 0 și β_1 = 0, deci reflectorul nu este definit, iar când celelalte componente sunt doar mici față de x_k, u_kk = x_k + σ este diferența a două numere apropiate, care pierde cifre.',
          en: 'σ takes the sign of x_k. With the opposite sign, x = (3, 0, 0) and k = 1 give u_1 = 0 and β_1 = 0, so the reflector is not defined, and when the other components are just small against x_k, u_kk = x_k + σ is the difference of two close numbers, which loses digits.',
        },
      },
    },
  ],

  sursa: `p ← min(m-1, n)
fie U[m, n], β[p]
pentru k = 1 : p
    σ ← sgn(a_kk) √(Σ_{i=k}^{m} a_ik^2)
    dacă σ = 0 atunci β_k ← 0
    altfel
        U(k, k) ← u_kk = a_kk + σ
        pentru i = k+1 : m
            U(i, k) ← u_ik = a_ik
        β_k ← σ u_kk
        a_kk ← r_kk = -σ
        pentru i = k+1 : m
            a_ik ← 0
        pentru j = k+1 : n
            τ ← (Σ_{i=k}^{m} u_ik a_ij) / β_k
            pentru i = k : m
                a_ij ← a_ij - τ u_ik`,
  pastrate: ['u'],
  variabile: {
    A: { ro: 'R, cu zerouri sub diagonală', en: 'R, with zeros below the diagonal' },
    U: { ro: 'vectorii Householder nescalați: u_k în coloana k, cu zerouri deasupra liniei k; când m ≤ n, coloanele de după p rămân nule', en: 'the unscaled Householder vectors: u_k in column k, with zeros above row k; when m ≤ n, the columns after p stay zero' },
    β: { ro: 'β_k = σ u_kk = ‖u_k‖²/2; 0 înseamnă U_k = I', en: 'β_k = σ u_kk = ‖u_k‖²/2; 0 means U_k = I' },
    p: { ro: 'numărul de reflectori, cel mult m − 1: ultima linie nu are nimic sub ea', en: 'the number of reflectors, at most m − 1: the last row has nothing below it' },
    σ: { ro: 'norma coloanei k de la diagonală în jos, cu semnul lui a_kk; r_kk = −σ', en: 'the norm of column k from the diagonal down, with the sign of a_kk; r_kk = −σ' },
    τ: { ro: 'τ = u_kᵀ A(:, j) / β_k: de câte ori se scade u_k din coloana j', en: 'τ = u_kᵀ A(:, j) / β_k: how many times u_k is subtracted from column j' },
  },

  intrari: [{ nume: 'A', tip: 'matrice', descriere: { ro: 'm × n', en: 'm × n' } }],
  exemple: [
    {
      id: 'inalta',
      titlu: { ro: 'mai multe linii decât coloane', en: 'more rows than columns' },
      explicatie: {
        ro: 'La pasul 1, σ = 3, u_1 = (2 + 3, −1, 2) = (5, −1, 2) și β_1 = 3 · 5 = 15, iar coloana 2 devine (−1, 1.8, −2.6). La pasul 2, σ = √10 ≈ 3.162, u_2 = (0, 1.8 + √10, −2.6) și β_2 = 10 + 1.8√10 ≈ 15.69. R iese [−3 −1; 0 −√10; 0 0]. Sunt 26 de flopi, față de 29 la QR pe aceeași matrice.',
        en: 'At step 1, σ = 3, u_1 = (2 + 3, −1, 2) = (5, −1, 2) and β_1 = 3 · 5 = 15, and column 2 becomes (−1, 1.8, −2.6). At step 2, σ = √10 ≈ 3.162, u_2 = (0, 1.8 + √10, −2.6) and β_2 = 10 + 1.8√10 ≈ 15.69. R comes out [−3 −1; 0 −√10; 0 0]. This takes 26 flops, against 29 for QR on the same matrix.',
      },
      valori: { A: [[2, 3], [-1, 1], [2, -1]] },
      sursa: EXEMPLU_QR,
      final: 'gata',
    },
    {
      id: 'diagonala-zero',
      titlu: { ro: 'a_11 = 0: sgn(0) = 1', en: 'a_11 = 0: sgn(0) = 1' },
      explicatie: {
        ro: 'Cu sgn(0) = 1, σ = 5, u_1 = (5, 3, 4), β_1 = 25 și r_11 = −5. Cu sgn(0) = 0, σ ar fi 0, pasul s-ar sări, iar 3 și 4 ar rămâne sub diagonală.',
        en: 'With sgn(0) = 1, σ = 5, u_1 = (5, 3, 4), β_1 = 25 and r_11 = −5. With sgn(0) = 0, σ would be 0, the step would be skipped, and 3 and 4 would stay below the diagonal.',
      },
      valori: { A: [[0, 1], [3, 2], [4, 5]] },
      final: 'gata',
    },
    {
      id: 'coloana-nula',
      titlu: { ro: 'coloană nulă: pasul 1 se sare', en: 'zero column: step 1 is skipped' },
      explicatie: {
        ro: 'La pasul 1, σ = 0: nu este nimic de anulat, deci β_1 = 0, coloana 1 a lui U rămâne nulă, iar U_1 = I. La pasul 2, σ = 5, u_2 = (0, 8, 4) și β_2 = 40, iar R iese [0 1; 0 −5; 0 0]. Algoritmul merge până la capăt, deși coloanele sunt liniar dependente.',
        en: 'At step 1, σ = 0: there is nothing to annihilate, so β_1 = 0, column 1 of U stays zero, and U_1 = I. At step 2, σ = 5, u_2 = (0, 8, 4) and β_2 = 40, and R comes out [0 1; 0 −5; 0 0]. The algorithm runs to the end, although the columns are linearly dependent.',
      },
      valori: { A: [[0, 1], [0, 3], [0, 4]] },
      final: 'gata',
    },
    {
      id: 'coloana-dependenta',
      titlu: { ro: 'coloane dependente, urmate de alta', en: 'dependent columns, followed by another' },
      explicatie: {
        ro: 'A doua coloană este dublul primei, deci în calcul exact, la pasul 2, σ = 0 și pasul s-ar sări. Aici ies σ ≈ 2 · 10⁻¹⁵ și β_2 ≈ 5.7 · 10⁻³⁰, deci pasul se face, cu un reflector care vine doar din rotunjiri. De aceea r_23 ≈ −0.977 și r_33 ≈ 6.866 nu au nicio cifră sigură: bine determinată este doar r_23² + r_33² = 529/11 ≈ 48.09. QR dă pe aceeași matrice 1.244 și 6.822, la fel de bune: A = QR și cu ele.',
        en: 'The second column is twice the first, so in exact arithmetic, at step 2, σ = 0 and the step would be skipped. Here σ ≈ 2 · 10⁻¹⁵ and β_2 ≈ 5.7 · 10⁻³⁰ come out, so the step is done, with a reflector that comes only from the roundings. This is why r_23 ≈ −0.977 and r_33 ≈ 6.866 have no digit that is certain: only r_23² + r_33² = 529/11 ≈ 48.09 is well determined. On the same matrix QR gives 1.244 and 6.822, equally good: A = QR with them too.',
      },
      valori: { A: [[-3, -6, -1], [2, 4, -5], [3, 6, 5]] },
      final: 'gata',
    },
    {
      id: 'lata',
      titlu: { ro: 'mai multe coloane decât linii', en: 'more columns than rows' },
      explicatie: {
        ro: 'm = 2 și n = 3, deci p = min(1, 3) = 1: ajunge un singur reflector, u_1 = (8, 4) cu β_1 = 40, iar celelalte două coloane ale lui U rămân nule. R iese [−5 −3 −2; 0 1 −1]: primele două coloane formează o matrice superior triunghiulară, iar a treia nu are zerouri impuse.',
        en: 'm = 2 and n = 3, so p = min(1, 3) = 1: a single reflector is enough, u_1 = (8, 4) with β_1 = 40, and the other two columns of U stay zero. R comes out [−5 −3 −2; 0 1 −1]: the first two columns form an upper triangular matrix, and the third has no zeros imposed.',
      },
      valori: { A: [[3, 1, 2], [4, 3, 1]] },
      final: 'gata',
    },
    {
      id: 'foarte-mici',
      titlu: { ro: 'elemente de ordinul 10⁻¹⁷⁰', en: 'entries of the order of 10⁻¹⁷⁰' },
      explicatie: {
        ro: 'Pătratele elementelor, de ordinul 10⁻³⁴⁰, sunt mai mici decât jumătate din cel mai mic număr pozitiv reprezentabil în dublă precizie (≈ 4.9 · 10⁻³²⁴), deci se rotunjesc la 0. De aceea la amândoi pașii iese σ = 0, pașii se sar, iar A rămâne cea de la intrare, cu elemente nenule sub diagonală și fără niciun semnal. Cu A împărțită la 2 · 10⁻¹⁷⁰, cel mai mare element al ei, pașii se fac și R iese superior triunghiulară.',
        en: 'The squares of the entries, of the order of 10⁻³⁴⁰, are smaller than half of the smallest positive number representable in double precision (≈ 4.9 · 10⁻³²⁴), so they are rounded to 0. This is why σ = 0 comes out at both steps, the steps are skipped, and A stays the one given, with nonzero entries below the diagonal and with no signal. With A divided by 2 · 10⁻¹⁷⁰, its largest entry, the steps are done and R comes out upper triangular.',
      },
      valori: { A: [[1e-170, 1e-170], [2e-170, 1e-170], [2e-170, 2e-170]] },
      final: 'altRezultat',
    },
  ],
  iesiri: ['A', 'U', 'β'],

  cost: {
    ro: '≈ 2(mn² − n³/3) flopi, pentru m ≥ n; numărați exact, pentru m > n și când niciun pas nu se sare, 2mn² − 2n³/3 + n² + 5n/3, plus n radicali',
    en: '≈ 2(mn² − n³/3) flops, for m ≥ n; counted exactly, for m > n and when no step is skipped, 2mn² − 2n³/3 + n² + 5n/3, plus n square roots',
  },
  estimare: (x) => flopiTORT(...x.forme.A),

  forma: 'U_p \\cdots U_2 U_1 A = R, \\qquad U_k = I_m - \\dfrac{u_k u_k^T}{\\beta_k}, \\qquad \\beta_k = \\sigma u_{kk}, \\qquad p = \\min(m-1, n)',
  etape: [
    {
      linii: [4, 5],
      tex: '\\sigma = \\operatorname{sgn}(a_{kk})\\, \\|A(k\\!:\\!m,\\, k)\\|',
      text: {
        ro: 'norma coloanei k de la diagonală în jos, cu semnul lui a_kk; dacă este 0, pasul se sare, cu β_k = 0: în calcul exact, atunci nu este nimic de anulat',
        en: 'the norm of column k from the diagonal down, with the sign of a_kk; if it is 0, the step is skipped, with β_k = 0: in exact arithmetic, there is then nothing to annihilate',
      },
      notiuni: ['norma'],
    },
    {
      linii: [7, 10],
      tex: 'u_{kk} = a_{kk} + \\sigma, \\quad u_{ik} = a_{ik} \\;\\; (i > k), \\qquad \\beta_k = \\sigma u_{kk}',
      text: {
        ro: 'vectorul Householder nescalat al pasului k se scrie în coloana k a lui U; a_kk și σ au același semn, deci a_kk + σ nu pierde cifre, iar β_k este jumătate din ‖u_k‖²',
        en: 'the unscaled Householder vector of step k goes into column k of U; a_kk and σ have the same sign, so a_kk + σ loses no digits, and β_k is half of ‖u_k‖²',
      },
      notiuni: ['reflector', 'anulare'],
    },
    {
      linii: [11, 13],
      tex: 'r_{kk} = -\\sigma, \\qquad a_{ik} = 0 \\;\\; (i > k)',
      text: { ro: 'coloana k după reflector: −σ pe diagonală și zerouri sub ea', en: 'column k after the reflector: −σ on the diagonal and zeros below it' },
    },
    {
      linii: [14, 17],
      tex: 'A(k\\!:\\!m,\\, j) \\leftarrow A(k\\!:\\!m,\\, j) - \\tau\\, u_k(k\\!:\\!m), \\qquad \\tau = \\dfrac{u_k^T A(:,\\, j)}{\\beta_k}',
      text: {
        ro: 'reflectorul U_k se aplică pe fiecare coloană j > k; pentru o coloană sunt un produs scalar și o actualizare de vector',
        en: 'the reflector U_k is applied to every column j > k; a column takes one dot product and one vector update',
      },
      matrice: reflectorulPasului,
    },
  ],
  notiuni: ['ortogonala', 'qr', 'memorie', 'stabilitate_inversa'],

  legaturi: [
    {
      cu: 'QR',
      fel: 'scriere',
      schimbare: {
        ro: 'Vectorul Householder nu se împarte la σ: u_k este cel de la QR înmulțit cu σ, iar β_k este cel de la QR înmulțit cu σ². Vectorii stau în coloanele unui tablou U, iar sub diagonala lui A se scriu zerouri.',
        en: 'The Householder vector is not divided by σ: u_k is the one of QR times σ, and β_k is the one of QR times σ². The vectors sit in the columns of an array U, and zeros are written below the diagonal of A.',
      },
      castig: {
        ro: 'Pentru m > n și fără pași săriți, TORT face cu mn − n²/2 − n/2 flopi mai puțin decât QR, dar ține un tablou U de m × n numere în plus. La pasul k, el nu face cele m − k + 1 împărțiri la σ ale lui QR, iar QR nu calculează produsul σ u_kk. În calcul exact, reflectorii și R sunt aceiași.',
        en: 'For m > n and with no skipped steps, TORT does mn − n²/2 − n/2 fewer flops than QR, but keeps an extra array U of m × n numbers. At step k, it does not do the m − k + 1 divisions by σ of QR, and QR does not compute the product σ u_kk. In exact arithmetic, the reflectors and R are the same.',
      },
    },
  ],

  vederi: [factorR('A'), factorQ('A')],
  invariant,
  liniaInPlus: true,

  numpy: [
    '# liniile lui R pot avea semn opus fata de np.linalg.qr, iar pe coloane dependente, alte valori;',
    '# R^T R = A^T A este aceeasi',
    'R_np = np.linalg.qr(A)[1]',
    'print("np.linalg.qr(A)[1] =", R_np, sep="\\n")',
    dif('{A}.T @ {A}', 'R_np.T @ R_np'),
  ],
  verifica: (d) => [...verificaReflectori(d, 'A'), subDiagonala(d, 'A')],
  teste: {
    forme: [{ A: [3, 2] }, { A: [4, 4] }, { A: [2, 4] }, { A: [5, 3] }],
    cost: { intrari: (n, r) => ({ A: gen.aleatoare(2 * n, n, r) }), ordin: 3, exact: true },
    invariant: { intrari: (r) => ({ A: gen.cuNatura('oarecare', [6, 4], r) }), pasi: 4 },
    stricat: ['a_ij - τ u_ik', 'a_ij + τ u_ik'],
  },
}

export default fisa

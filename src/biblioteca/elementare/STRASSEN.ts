import { produs } from '../../motor/numeric'
import { matrice, reziduu, scara } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { dif } from '../comun'
import type { Fisa, Text } from '../fisa'
import * as gen from '../generatoare'

const PRODUS: Sursa = { doc: 'slide', curs: 'II', titlu: 'Inmultirea matricilor' }
const CARTE: Sursa = { doc: 'carte', loc: 'secțiunea 1.7' }

// ce tine fiecare dintre cele opt blocuri copiate, A11 pana la B22
const LINII: [string, string] = ['1 : k', 'k + 1 : n']
const blocuri: Record<string, Text> = Object.fromEntries(
  ['A', 'B'].flatMap((M) =>
    [0, 1].flatMap((i) =>
      [0, 1].map((j): [string, Text] => [
        `${M}${i + 1}${j + 1}`,
        { ro: `blocul ${M}_${i + 1}${j + 1}: liniile ${LINII[i]} și coloanele ${LINII[j]} ale lui ${M}`, en: `the block ${M}_${i + 1}${j + 1}: rows ${LINII[i]} and columns ${LINII[j]} of ${M}` },
      ]),
    ),
  ),
)
const produse: Record<string, Text> = Object.fromEntries(
  ['(A_11 + A_22)(B_11 + B_22)', '(A_12 − A_22)(B_21 + B_22)', 'A_22 (B_21 − B_11)', '(A_11 + A_12) B_22', '(A_21 + A_22) B_11', 'A_11 (B_12 − B_22)', '(A_21 − A_11)(B_11 + B_12)'].map((f, i): [string, Text] => [
    `M${i + 1}`,
    { ro: `M_${i + 1} = ${f}`, en: `M_${i + 1} = ${f}` },
  ]),
)

const fisa: Fisa = {
  id: 'STRASSEN',
  capitol: 'elementare',
  grup: 'baza',
  ordine: 70,
  fel: 'direct',
  problema: 'produs',
  titlu: { ro: 'STRASSEN, produsul a două matrice cu 7 înmulțiri de blocuri', en: 'STRASSEN, the product of two matrices with 7 block multiplications' },
  nume: { ro: 'STRASSEN', en: 'STRASSEN' },
  rezumat: { ro: 'AB, cu 7 produse de blocuri', en: 'AB, with 7 block products' },
  descriere: {
    ro: 'Calculează C = AB pentru două matrice pătrate de același ordin par, cu 7 înmulțiri de blocuri în loc de 8. A, B și C se împart fiecare în patru blocuri de ordin n/2. Regula obișnuită a produsului pe blocuri cere 8 înmulțiri, de exemplu C_11 = A_11 B_11 + A_12 B_21, și 4 adunări. Formulele lui Strassen calculează întâi 7 matrice, M_1 până la M_7, fiecare printr-o singură înmulțire între blocuri sau între sume și diferențe de blocuri, apoi obțin blocurile lui C doar prin adunări și scăderi. Aici se face un singur nivel: cele 7 înmulțiri se calculează cu algoritmul obișnuit, matmul. Aplicate la fel și acestor înmulțiri, pe blocuri din ce în ce mai mici, formulele coboară ordinul costului de la n³ la n^(log₂7), aproximativ n^2.81.',
    en: 'Computes C = AB for two square matrices of the same even order, with 7 block multiplications instead of 8. A, B and C are each split into four blocks of order n/2. The usual rule of the block product needs 8 multiplications, for instance C_11 = A_11 B_11 + A_12 B_21, and 4 additions. The formulas of Strassen first compute 7 matrices, M_1 to M_7, each with a single multiplication of blocks or of sums and differences of blocks, then obtain the blocks of C by additions and subtractions only. A single level is done here: the 7 multiplications are computed with the usual algorithm, matmul. Applied in the same way to these multiplications too, on smaller and smaller blocks, the formulas lower the order of the cost from n³ to n^(log₂7), about n^2.81.',
  },
  precizie: {
    ro: 'Pentru un n dat, dacă nu apar depășiri, eroarea fiecărui element al lui C este cel mult de ordinul preciziei mașinii înmulțite cu max |a_ij| · max |b_ij|, deci un element mai mic decât această eroare poate ieși fără nicio cifră corectă: în dublă precizie, pentru A = I și B = [1 10⁻⁸; 10⁻⁸ 10⁻¹⁶], c_22 iese 0 în loc de 10⁻¹⁶. Sumele de blocuri pot depăși și când elementele lui AB sunt reprezentabile: în dublă precizie, pentru A = 1.5 · 10³⁰⁸ I și B = I, algoritmul se oprește, iar matmul dă C = A.',
    en: 'For a given n, if nothing overflows or underflows, the error of every entry of C is at most of the order of the machine precision times max |a_ij| · max |b_ij|, so an entry smaller than this error can come out with no correct digit: in double precision, for A = I and B = [1 10⁻⁸; 10⁻⁸ 10⁻¹⁶], c_22 comes out 0 instead of 10⁻¹⁶. The sums of blocks can overflow also when the entries of AB are representable: in double precision, for A = 1.5 · 10³⁰⁸ I and B = I, the algorithm stops, and matmul gives C = A.',
  },
  alegere: {
    ro: 'Când n este par și mare: de la n = 100 în sus, un nivel face cu peste 10% mai puțini flopi decât matmul, iar la n ≤ 18 nu face mai puțini. Elementele mici ale lui C pot pierde cifre.',
    en: 'When n is even and large: from n = 100 on, one level does over 10% fewer flops than matmul, and for n ≤ 18 it does not do fewer. Small entries of C can lose digits.',
  },
  echivalent: [
    {
      apel: 'numpy.matmul(A, B)',
      diferenta: {
        ro: 'Dă același C, până la rotunjiri, dar cu produsul obișnuit, de 2n³ flopi, și pentru matrice de orice ordin; se scrie și A @ B.',
        en: 'It gives the same C, up to rounding, but with the usual product, of 2n³ flops, and for matrices of any order; it is also written A @ B.',
      },
    },
  ],

  surse: [
    { ...PRODUS, ce: 'teorie' },
    { ...CARTE, ce: 'teorie', pentru: { ro: 'Recursia, memoria și stabilitatea mai slabă', en: 'The recursion, the memory and the weaker stability' } },
    { ...PRODUS, ce: 'cost' },
  ],
  fataDeSursa: [
    {
      linii: [1, 18],
      text: {
        ro: 'Cursul dă formulele pentru M_1, ..., M_7 și pentru cele patru blocuri ale lui C, nu pași numerotați. Aici fiecare formulă este o linie: întâi blocurile lui A și B, apoi cele 7 produse, apoi blocurile lui C. În pseudocod blocul A_11 se numește A11, iar M_1 se numește M1.',
        en: 'The course gives the formulas for M_1, ..., M_7 and for the four blocks of C, not numbered steps. Here each formula is one line: first the blocks of A and B, then the 7 products, then the blocks of C. In the pseudocode the block A_11 is called A11, and M_1 is called M1.',
      },
    },
    {
      linii: [1, 4],
      text: {
        ro: 'Linii adăugate: ordinul blocurilor, k = n/2, și cele opt blocuri, copiate din A și B. În curs ele apar doar în scrierea A = [A_11 A_12; A_21 A_22], la fel B și C, cu blocuri n/2 × n/2, deci cu n par.',
        en: 'Added lines: the order of the blocks, k = n/2, and the eight blocks, copied from A and B. In the course they appear only in the writing A = [A_11 A_12; A_21 A_22], and the same for B and C, with n/2 × n/2 blocks, so with n even.',
      },
    },
    {
      linii: [6, 12],
      text: {
        ro: 'Produsele de blocuri sunt apeluri ale lui matmul, ca fiecare să numere 2(n/2)³ flopi, cât socotește cursul. Scris direct, ca (A_11 + A_22)(B_11 + B_22), un produs s-ar număra cu câte o adunare mai puțin la fiecare element.',
        en: 'The block products are calls to matmul, so that each counts 2(n/2)³ flops, as the course does. Written directly, as (A_11 + A_22)(B_11 + B_22), a product would be counted with one addition fewer for each entry.',
      },
    },
    {
      linii: [14, 14],
      text: {
        ro: 'Linie adăugată: C se declară înainte ca blocurile ei să fie scrise pe rând.',
        en: 'Added line: C is declared before its blocks are written one by one.',
      },
    },
    {
      greseala: {
        loc: { doc: 'carte', loc: 'Problema 1.20' },
        scrie: {
          ro: 'Despre costul aplicării recursive, cu recurența N(n) = 7N(n/2) + 18n²/4 oprită la N(n_0) = 2n_0³, cartea cursului cere să se arate că "N(n) = (2n_0³ + 6n_0²)/n_0^(log 7) · n^(log 7) − 6n_0²".',
          en: 'About the cost of the recursive application, with the recurrence N(n) = 7N(n/2) + 18n²/4 stopped at N(n_0) = 2n_0³, the course book asks for a proof that "N(n) = (2n_0³ + 6n_0²)/n_0^(log 7) · n^(log 7) − 6n_0²".',
        },
        corect: {
          ro: 'Ultimul termen este 6n², iar logaritmul este în baza 2: N(n) = (2n_0³ + 6n_0²)(n/n_0)^(log₂7) − 6n². Pentru n_0 = 1 și n = 2 recurența dă 7 · 2 + 18 = 32 de flopi, iar formula cu 6n_0², cu logaritmul în baza 2, ar da 50.',
          en: 'The last term is 6n², and the logarithm is in base 2: N(n) = (2n_0³ + 6n_0²)(n/n_0)^(log₂7) − 6n². For n_0 = 1 and n = 2 the recurrence gives 7 · 2 + 18 = 32 flops, and the formula with 6n_0², with the logarithm in base 2, would give 50.',
        },
      },
    },
  ],

  sursa: `k ← n / 2    % ordinul blocurilor
% blocurile lui A și ale lui B
A11 ← A(1:k, 1:k); A12 ← A(1:k, k+1:n); A21 ← A(k+1:n, 1:k); A22 ← A(k+1:n, k+1:n)
B11 ← B(1:k, 1:k); B12 ← B(1:k, k+1:n); B21 ← B(k+1:n, 1:k); B22 ← B(k+1:n, k+1:n)
% cele 7 produse de blocuri
M1 ← matmul(A11 + A22, B11 + B22)
M2 ← matmul(A12 - A22, B21 + B22)
M3 ← matmul(A22, B21 - B11)
M4 ← matmul(A11 + A12, B22)
M5 ← matmul(A21 + A22, B11)
M6 ← matmul(A11, B12 - B22)
M7 ← matmul(A21 - A11, B11 + B12)
% blocurile lui C
fie C[n,n]
C(1:k, 1:k) ← M1 + M2 + M3 - M4
C(1:k, k+1:n) ← M4 + M6
C(k+1:n, 1:k) ← M3 + M5
C(k+1:n, k+1:n) ← M1 - M5 + M6 + M7`,
  traduceri: {
    '% ordinul blocurilor': '% the order of the blocks',
    '% blocurile lui A și ale lui B': '% the blocks of A and of B',
    '% cele 7 produse de blocuri': '% the 7 block products',
    '% blocurile lui C': '% the blocks of C',
  },
  variabile: {
    C: { ro: 'produsul AB', en: 'the product AB' },
    k: { ro: 'ordinul blocurilor, n/2', en: 'the order of the blocks, n/2' },
    ...blocuri,
    ...produse,
  },

  intrari: [
    { nume: 'A', tip: 'matrice', descriere: { ro: 'n × n', en: 'n × n' }, ipoteze: [{ natura: 'patrata', sursa: CARTE }, { natura: 'ordinPar', sursa: CARTE }], aleator: 'ordinPar' },
    { nume: 'B', tip: 'matrice', descriere: { ro: 'n × n, de același ordin ca A', en: 'n × n, of the same order as A' }, dimensiune: ['A', 'ordin'] },
  ],
  exemple: [
    {
      id: 'ordin-4',
      titlu: { ro: 'ordinul 4, cu blocuri 2 × 2', en: 'order 4, with 2 × 2 blocks' },
      explicatie: {
        ro: 'Blocurile au ordinul k = 2. De exemplu, M_4 = (A_11 + A_12) B_22 = [1 3; 4 1] [1 0; 2 1] = [7 3; 6 1] și M_6 = A_11 (B_12 − B_22) = [1 2; 3 1] [0 1; −2 1] = [−4 3; −2 4], iar suma lor este C_12 = [3 6; 4 5]. Cele 7 produse costă 7 · 2 · 2³ = 112 flopi, iar cele 18 adunări și scăderi 18 · 2² = 72, în total 184, față de 2 · 4³ = 128 la matmul: la n = 4 formulele nu aduc încă un câștig.',
        en: 'The blocks have order k = 2. For instance, M_4 = (A_11 + A_12) B_22 = [1 3; 4 1] [1 0; 2 1] = [7 3; 6 1] and M_6 = A_11 (B_12 − B_22) = [1 2; 3 1] [0 1; −2 1] = [−4 3; −2 4], and their sum is C_12 = [3 6; 4 5]. The 7 products cost 7 · 2 · 2³ = 112 flops, and the 18 additions and subtractions 18 · 2² = 72, in total 184, against 2 · 4³ = 128 for matmul: at n = 4 the formulas do not bring a gain yet.',
      },
      valori: { A: [[1, 2, 0, 1], [3, 1, 1, 0], [0, 1, 2, 1], [1, 0, 1, 3]], B: [[2, 0, 1, 1], [1, 1, 0, 2], [0, 3, 1, 0], [1, 0, 2, 1]] },
      final: 'gata',
    },
    {
      id: 'ordin-2',
      titlu: { ro: 'ordinul 2: fiecare bloc este un număr', en: 'order 2: every block is a number' },
      explicatie: {
        ro: 'M_1 = (1 + 4)(5 + 8) = 65, M_2 = (2 − 4)(7 + 8) = −30, M_3 = 4 (7 − 5) = 8, M_4 = (1 + 2) 8 = 24, M_5 = (3 + 4) 5 = 35, M_6 = 1 (6 − 8) = −2 și M_7 = (3 − 1)(5 + 6) = 22. De aici c_11 = 65 − 30 + 8 − 24 = 19, c_12 = 24 − 2 = 22, c_21 = 8 + 35 = 43 și c_22 = 65 − 35 − 2 + 22 = 50, ca la produsul obișnuit: 7 înmulțiri în loc de 8, dar 18 adunări și scăderi în loc de 4. Se numără 7 · 2 + 18 = 32 de flopi, față de 8 · 2 = 16 la matmul, deci cele 18 adunări și scăderi costă mai mult decât înmulțirea economisită. În ambele numere o înmulțire se numără ca 2 flopi, pentru că matmul pornește fiecare sumă de la 0, deci la fiecare înmulțire are și o adunare.',
        en: 'M_1 = (1 + 4)(5 + 8) = 65, M_2 = (2 − 4)(7 + 8) = −30, M_3 = 4 (7 − 5) = 8, M_4 = (1 + 2) 8 = 24, M_5 = (3 + 4) 5 = 35, M_6 = 1 (6 − 8) = −2 and M_7 = (3 − 1)(5 + 6) = 22. Hence c_11 = 65 − 30 + 8 − 24 = 19, c_12 = 24 − 2 = 22, c_21 = 8 + 35 = 43 and c_22 = 65 − 35 − 2 + 22 = 50, as with the usual product: 7 multiplications instead of 8, but 18 additions and subtractions instead of 4. The count is 7 · 2 + 18 = 32 flops, against 8 · 2 = 16 for matmul, so the 18 additions and subtractions cost more than the multiplication saved. In both numbers a multiplication counts as 2 flops, because matmul starts every sum from 0, so each multiplication comes with an addition.',
      },
      valori: { A: [[1, 2], [3, 4]], B: [[5, 6], [7, 8]] },
      final: 'gata',
    },
    {
      id: 'element-mic',
      titlu: { ro: 'un element foarte mic al lui C se pierde', en: 'a very small entry of C is lost' },
      explicatie: {
        ro: 'A = I, deci C ar trebui să fie chiar B, cu c_22 = 10⁻¹⁶. În dublă precizie, 10⁻¹⁶ se pierde când se adună la 1: M_1 = 2 (1 + 10⁻¹⁶) iese 2, iar din M_1 − M_5 + M_6 = 2 − 1 + (10⁻⁸ − 10⁻¹⁶) iese 1 + 10⁻⁸, cât este și −M_7, deci c_22 = M_1 − M_5 + M_6 + M_7 iese 0. Produsul obișnuit îl dă exact, pentru că adună doar 0 · 10⁻⁸ și 1 · 10⁻¹⁶. Reziduul rămâne sub prag, pentru că se raportează la cele mai mari elemente ale lui A și B.',
        en: 'A = I, so C should be exactly B, with c_22 = 10⁻¹⁶. In double precision, 10⁻¹⁶ is lost when it is added to 1: M_1 = 2 (1 + 10⁻¹⁶) comes out 2, and M_1 − M_5 + M_6 = 2 − 1 + (10⁻⁸ − 10⁻¹⁶) comes out 1 + 10⁻⁸, which is also the value of −M_7, so c_22 = M_1 − M_5 + M_6 + M_7 comes out 0. The usual product gives it exactly, because it adds only 0 · 10⁻⁸ and 1 · 10⁻¹⁶. The residual stays below its threshold, because it is taken relative to the largest entries of A and B.',
      },
      valori: { A: [[1, 0], [0, 1]], B: [[1, 1e-8], [1e-8, 1e-16]] },
      final: 'gata',
    },
    {
      id: 'depasire-superioara',
      titlu: { ro: 'elemente foarte mari: depășire superioară', en: 'very large entries: overflow' },
      explicatie: {
        ro: 'B = I, deci C ar trebui să fie chiar A. M_1 cere însă A_11 + A_22 = 3 · 10³⁰⁸, mai mare decât orice număr reprezentabil în dublă precizie (cel mai mare este ≈ 1.8 · 10³⁰⁸), așa că algoritmul se oprește la primul dintre cele 7 produse. Produsul obișnuit înmulțește elementele lui A doar cu 1 și cu 0 și dă C = A.',
        en: 'B = I, so C should be exactly A. But M_1 needs A_11 + A_22 = 3 · 10³⁰⁸, larger than any number representable in double precision (the largest is ≈ 1.8 · 10³⁰⁸), so the algorithm stops at the first of the 7 products. The usual product multiplies the entries of A only by 1 and by 0 and gives C = A.',
      },
      valori: { A: [[1.5e308, 0], [0, 1.5e308]], B: [[1, 0], [0, 1]] },
      final: 'eroare',
    },
    {
      id: 'ordin-impar',
      titlu: { ro: 'ordin impar', en: 'odd order' },
      explicatie: {
        ro: 'Pentru n = 3, k = n/2 = 1.5 nu poate fi ordinul unui bloc, iar algoritmul se oprește la primul bloc. Produsul se poate face totuși cu aceleași formule: A și B se completează cu o linie și o coloană de zerouri, iar AB este colțul de ordinul n, din stânga sus, al rezultatului.',
        en: 'For n = 3, k = n/2 = 1.5 cannot be the order of a block, and the algorithm stops at the first block. The product can still be computed with the same formulas: A and B are completed with a row and a column of zeros, and AB is the top left corner of order n of the result.',
      },
      valori: { A: [[1, 2, 3], [4, 5, 6], [7, 8, 9]], B: [[1, 0, 2], [0, 1, 0], [1, 1, 1]] },
      final: 'eroare',
    },
    {
      id: 'doua-linii',
      titlu: { ro: 'A cu două linii și patru coloane', en: 'A with two rows and four columns' },
      explicatie: {
        ro: 'AB există și are tipul 2 × 4, dar A nu se poate tăia în patru blocuri pătrate: cu k = 4/2 = 2, blocul A_21 ar sta pe liniile 3 și 4, pe care A nu le are, deci algoritmul se oprește.',
        en: 'AB exists and has type 2 × 4, but A cannot be cut into four square blocks: with k = 4/2 = 2, the block A_21 would be on rows 3 and 4, which A does not have, so the algorithm stops.',
      },
      valori: { A: [[1, 2, 0, 1], [3, 1, 1, 0]], B: [[2, 0, 1, 1], [1, 1, 0, 2], [0, 3, 1, 0], [1, 0, 2, 1]] },
      final: 'eroare',
    },
  ],
  iesiri: ['C'],

  cost: { ro: '14n³/8 + 18n²/4 flopi, adică 7 produse, de câte 2(n/2)³ flopi, și 18 adunări sau scăderi, de câte (n/2)², cu blocuri de ordin n/2', en: '14n³/8 + 18n²/4 flops, that is 7 products, of 2(n/2)³ flops each, and 18 additions or subtractions, of (n/2)² each, with blocks of order n/2' },
  estimare: ({ forme: { A: [n] } }) => (14 * n ** 3) / 8 + (18 * n ** 2) / 4,

  forma: 'C = A B = \\begin{bmatrix} C_{11} & C_{12} \\\\ C_{21} & C_{22} \\end{bmatrix}',
  etape: [
    {
      linii: [1, 4],
      tex: 'A = \\begin{bmatrix} A_{11} & A_{12} \\\\ A_{21} & A_{22} \\end{bmatrix}, \\qquad B = \\begin{bmatrix} B_{11} & B_{12} \\\\ B_{21} & B_{22} \\end{bmatrix}',
      text: { ro: 'A și B se împart fiecare în patru blocuri de ordin k = n/2', en: 'A and B are each split into four blocks of order k = n/2' },
      notiuni: ['bloc'],
    },
    {
      linii: [6, 12],
      tex: 'M_1 = (A_{11} + A_{22})(B_{11} + B_{22}), \\;\\ldots,\\; M_7 = (A_{21} - A_{11})(B_{11} + B_{12})',
      text: { ro: 'cele 7 produse de blocuri; factorii lor cer 10 adunări sau scăderi de blocuri', en: 'the 7 block products; their factors need 10 additions or subtractions of blocks' },
      notiuni: ['exponent_inmultire'],
    },
    {
      linii: [14, 18],
      tex: 'C_{11} = M_1 + M_2 + M_3 - M_4, \\quad C_{12} = M_4 + M_6, \\quad C_{21} = M_3 + M_5, \\quad C_{22} = M_1 - M_5 + M_6 + M_7',
      text: { ro: 'blocurile lui C, doar din adunări și scăderi, încă 8; de exemplu, în C_12 = M_4 + M_6 = (A_11 + A_12) B_22 + A_11 (B_12 − B_22) termenii cu A_11 B_22 se anulează și rămâne regula obișnuită, A_11 B_12 + A_12 B_22, iar la fel se verifică și celelalte trei', en: 'the blocks of C, from additions and subtractions only, 8 more; for instance, in C_12 = M_4 + M_6 = (A_11 + A_12) B_22 + A_11 (B_12 − B_22) the terms with A_11 B_22 cancel and the usual rule remains, A_11 B_12 + A_12 B_22, and the other three are checked in the same way' },
    },
  ],
  notiuni: ['matrice', 'matmul', 'flop', 'depasire'],

  legaturi: [
    {
      cu: 'matmul',
      fel: 'metoda',
      schimbare: {
        ro: 'Împarte matricele în câte patru blocuri și face 7 înmulțiri și 18 adunări sau scăderi de blocuri, în loc de cele 8 înmulțiri și 4 adunări ale regulii obișnuite.',
        en: 'It splits the matrices into four blocks each and does 7 multiplications and 18 additions or subtractions of blocks, instead of the 8 multiplications and 4 additions of the usual rule.',
      },
      castig: {
        ro: 'STRASSEN cu un nivel costă 14n³/8 + 18n²/4 flopi, mai puțin decât cei 2n³ ai lui matmul doar pentru n > 18, merge doar pentru n par și ține în plus 15n²/4 numere, cele opt blocuri copiate și cele 7 produse. Când n crește, raportul celor două costuri scade spre 7/8.',
        en: 'STRASSEN with one level costs 14n³/8 + 18n²/4 flops, less than the 2n³ of matmul only for n > 18, works only for n even and holds 15n²/4 more numbers, the eight copied blocks and the 7 products. As n grows, the ratio of the two costs decreases towards 7/8.',
      },
    },
  ],

  numpy: ['print("A @ B =", A @ B, sep="\\n")', dif('{C}', 'A @ B')],
  verifica: (d) => {
    const [A, B] = [matrice(d, 'A', 'intrari'), matrice(d, 'B', 'intrari')]
    // eroarea este mica fata de cele mai mari elemente ale lui A si B, nu fata de fiecare element al lui C
    return [reziduu({ ro: 'C față de AB, recalculat cu produsul obișnuit', en: 'C against AB, recomputed with the usual product' }, matrice(d, 'C', 'stare'), produs(A, B), scara(A.d) * scara(B.d))]
  },
  teste: {
    forme: [2, 4, 6].map((n) => ({ A: [n, n], B: [n, n] })),
    // merge doar pe ordin par: la n impar se masoara la n + 1
    cost: { intrari: (n, r) => { const N = n + (n % 2); return { A: gen.aleatoare(N, N, r), B: gen.aleatoare(N, N, r) } }, ordin: 3, exact: true },
    stricat: ['M1 + M2 + M3 - M4', 'M1 + M2 + M3 + M4'],
  },
}

export default fisa

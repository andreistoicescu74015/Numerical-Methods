import { SINGULARA } from '../../contraexemple'
import { normaMax, superior } from '../../motor/numeric'
import { citeste, matriceDin, scrie } from '../../motor/valori'
import { liniiDin, matrice, reziduu, vector } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { dif } from '../comun'
import { cate, factorCrestere, la, matrice as matriceaDin, matriceMk, matricePk, vector as vectorulDin } from '../factori'
import type { Fisa } from '../fisa'
import * as gen from '../generatoare'
import { factoriCompleti } from './_completa'

const ALGORITM: Sursa = { doc: 'slide', curs: 'III', titlu: 'Eliminare gaussiana cu pivotare completa' }
const SCHEMA: Sursa = { doc: 'slide', curs: 'III', titlu: 'Pivotare completa' }
const EXEMPLU: Sursa = { doc: 'slide', curs: 'III', titlu: 'Eliminarea Gaussiana cu Pivotare Completa - exemplu' }
const STABILITATE: Sursa = { doc: 'carte', loc: 'secțiunea 2.8' }
const RANGUL: Sursa = { doc: 'carte', loc: 'Observația 2.1' }

const fisa: Fisa = {
  id: 'GPC',
  capitol: 'sisteme',
  grup: 'eliminare',
  ordine: 50,
  fel: 'direct',
  problema: 'triangularizare',
  titlu: { ro: 'GPC, eliminare gaussiană cu pivotare completă', en: 'GPC, Gaussian elimination with complete pivoting' },
  nume: { ro: 'GPC', en: 'GPC' },
  rezumat: { ro: 'PAQ = LU, cu pivotare completă', en: 'PAQ = LU, with complete pivoting' },
  descriere: {
    ro: 'Eliminare gaussiană în care, la pasul k, pivotul este elementul cu cel mai mare modul din tot blocul rămas, A(k:n, k:n), nu doar din coloana k. Linia lui se interschimbă cu linia k și coloana lui cu coloana k, apoi eliminarea continuă ca în algoritmul G. Vectorul p reține linia adusă la fiecare pas, iar vectorul q coloana. La sfârșit PAQ = LU: P face interschimbările de linii, Q pe cele de coloane, iar L are 1 pe diagonală și multiplicatorii sub ea, fiecare coloană a lor fiind permutată de interschimbările de linii de la pașii următori.',
    en: 'Gaussian elimination in which, at step k, the pivot is the entry with the largest absolute value in the whole remaining block, A(k:n, k:n), not only in column k. Its row is swapped with row k and its column with column k, then elimination goes on as in algorithm G. The vector p records the row brought up at each step, and the vector q the column. At the end PAQ = LU: P makes the row swaps, Q the column swaps, and L has ones on the diagonal and the multipliers below it, each column of them being permuted by the row swaps of the later steps.',
  },
  precizie: {
    ro: 'În calcul exact elementele cresc de cel mult ≈ 3570 de ori la n = 100, iar de obicei mult mai puțin: de cel mult 7 ori la 60 de matrice de ordinul 100 cu elemente uniforme în [−1, 1]. Tot în calcul exact, un bloc rămas nul la pasul k arată că A are rangul k − 1; cu rotunjiri, blocul poate ieși foarte mic în loc de 0, deci rangul nu se poate citi sigur din pivoți, iar la o matrice nesingulară blocul poate ieși chiar 0, și atunci GPC se oprește la împărțire.',
    en: 'In exact arithmetic the entries grow at most ≈ 3570 times at n = 100, and usually much less: at most 7 times on 60 matrices of order 100 with uniform entries in [−1, 1]. Also in exact arithmetic, a zero remaining block at step k shows that A has rank k − 1; with rounding, the block can come out very small instead of 0, so the rank cannot be read safely from the pivots, and for a nonsingular matrix the block can even come out 0, and then GPC stops at the division.',
  },
  alegere: {
    ro: 'Când se cere mai multă siguranță decât dă GPP: la n = 100, marginea creșterii elementelor este, în calcul exact, ≈ 3570, nu ≈ 6 · 10²⁹. Altfel GPP face doar ≈ n²/2 comparații, nu ≈ n³/3.',
    en: 'When more safety is needed than GPP gives: at n = 100, the bound on the growth of the entries is, in exact arithmetic, ≈ 3570, not ≈ 6 · 10²⁹. Otherwise GPP makes only ≈ n²/2 comparisons, not ≈ n³/3.',
  },
  echivalent: [
    {
      apel: 'scipy.linalg.lapack.dgetc2(A)',
      diferenta: {
        ro: 'Face aceeași factorizare, tot cu L și U într-un singur tablou, dar multiplicatorii sunt mutați odată cu liniile lor, iar liniile și coloanele aduse la pivot sunt numerotate de la 0. Dintre elementele cu același modul maxim poate alege altul decât primul în ordinea coloanelor, deci la egalitate permutările și factorii pot ieși altfel. Nu se oprește la un pivot nul: pune în locul lui un număr foarte mic, iar info este atunci nenul.',
        en: 'It does the same factorization, also with L and U in a single array, but the multipliers are moved together with their rows, and the rows and columns brought to the pivot are numbered from 0. Among the entries with the same largest absolute value it can pick another one than the first in column order, so on ties the permutations and the factors can come out different. It does not stop at a zero pivot: it puts a very small number in its place, and info is then nonzero.',
      },
    },
  ],

  surse: [
    { ...ALGORITM, ce: 'pseudocod' },
    { ...SCHEMA, ce: 'teorie', pentru: { ro: 'Pasul, scris cu matrice', en: 'The step, written with matrices' } },
    { ...ALGORITM, ce: 'teorie', pentru: { ro: 'Terminarea pe o matrice nesingulară', en: 'Completion on a nonsingular matrix' } },
    { doc: 'carte', loc: 'secțiunea 2.3', ce: 'teorie', pentru: { ro: 'Ordinea la egalitate', en: 'The order on ties' } },
    { doc: 'carte', loc: 'Problema 2.8', ce: 'teorie', pentru: { ro: 'PAQ = LU și mărimea elementelor lui L și U', en: 'PAQ = LU and the size of the entries of L and U' } },
    { ...RANGUL, ce: 'teorie', pentru: { ro: 'Pivotul nul și rangul', en: 'The zero pivot and the rank' } },
    { ...STABILITATE, ce: 'teorie', pentru: { ro: 'Stabilitatea', en: 'Stability' } },
    { doc: 'carte', loc: 'Algoritmul 2.4', ce: 'cost' },
  ],
  fataDeSursa: [
    {
      linii: [1, 2],
      text: {
        ro: 'Linii adăugate: cele două declarații. În curs, antetul algoritmului spune în cuvinte că multiplicatorii se memorează în triunghiul inferior al lui A, iar i_k și j_k, în vectorii p și q, de lungime n − 1.',
        en: 'Added lines: the two declarations. In the course, the header of the algorithm says in words that the multipliers are stored in the lower triangle of A, and i_k and j_k in the vectors p and q, of length n − 1.',
      },
    },
    {
      linii: [4, 8],
      text: {
        ro: 'În curs, căutarea pivotului este o singură propoziție: "Se determina i_k, j_k ∈ k : n a.i. |a_(i_k j_k)| = max_(i,j=k:n) |a_ij|". Aici sunt două bucle și o comparație. Când maximul este atins de mai multe ori, rămâne primul în ordinea coloanelor: coloana cu indicele cel mai mic și, în ea, linia cu indicele cel mai mic. Schema din curs cere "cei mai mici (i_k, j_k)", ceea ce nu alege între pozițiile (2, 3) și (3, 2).',
        en: 'In the course, the search for the pivot is a single sentence: "Se determina i_k, j_k ∈ k : n a.i. |a_(i_k j_k)| = max_(i,j=k:n) |a_ij|" (find i_k, j_k ∈ k : n such that this holds). Here there are two loops and one comparison. When the maximum is reached more than once, the first one in column order stays: the column with the smallest index and, in it, the row with the smallest index. The scheme in the course asks for "cei mai mici (i_k, j_k)" (the smallest ones), which does not choose between the positions (2, 3) and (3, 2).',
      },
    },
    {
      greseala: {
        loc: SCHEMA,
        scrie: {
          ro: 'Antetul algoritmului GPC spune că matricele se calculează "a.i. U = M_(n−1)P_(n−1)···M_1P_1A".',
          en: 'The header of algorithm GPC says that the matrices are computed "a.i. U = M_(n−1)P_(n−1)···M_1P_1A" (such that this holds).',
        },
        corect: {
          ro: 'Lipsesc interschimbările de coloane: U = M_(n−1)P_(n−1)···M_1P_1AQ_1···Q_(n−1).',
          en: 'The column swaps are missing: U = M_(n−1)P_(n−1)···M_1P_1AQ_1···Q_(n−1).',
        },
      },
    },
    {
      greseala: {
        loc: ALGORITM,
        scrie: {
          ro: '"Numarul de comparatii necesare: n³/3 ≈ 2n³/3".',
          en: '"Numarul de comparatii necesare: n³/3 ≈ 2n³/3" (the number of comparisons needed).',
        },
        corect: {
          ro: 'GPC face ≈ n³/3 comparații, la n mare cam jumătate din cei ≈ 2n³/3 flopi: cele două numere au același ordin, n³, dar nu sunt aproximativ egale.',
          en: 'GPC makes ≈ n³/3 comparisons, for large n about half of the ≈ 2n³/3 flops: the two numbers have the same order, n³, but are not approximately equal.',
        },
      },
    },
    {
      greseala: {
        loc: EXEMPLU,
        scrie: {
          ro: 'Pentru A = [3 1 1; 2 2 0; 1 0 2], prima linie a lui A_2 = M_1A_1 este scrisă "2 0 1", iar după interschimbarea coloanelor 2 și 3, și în U, "2 1 0".',
          en: 'For A = [3 1 1; 2 2 0; 1 0 2], the first row of A_2 = M_1A_1 is written "2 0 1", and after the swap of columns 2 and 3, and in U, "2 1 0".',
        },
        corect: {
          ro: 'Prima linie rămâne cea a lui A, 3 1 1, pentru că M_1 scade doar din liniile de sub ea; coloanele 2 și 3 au acolo același element, 1, deci nici interschimbarea lor nu o schimbă.',
          en: 'The first row stays that of A, 3 1 1, because M_1 subtracts only from the rows below it; columns 2 and 3 have the same entry there, 1, so swapping them does not change it either.',
        },
      },
    },
    {
      greseala: {
        loc: EXEMPLU,
        scrie: {
          ro: 'Matricele de permutare aplicate la pasul 2 sunt numite "P_1" și "Q_1".',
          en: 'The permutation matrices applied at step 2 are named "P_1" and "Q_1".',
        },
        corect: {
          ro: 'La pasul 2 se aplică P_2 și Q_2; la pasul 1 al exemplului nu se schimbă nimic, deci P_1 = Q_1 = I.',
          en: 'Step 2 applies P_2 and Q_2; at step 1 of the example nothing is swapped, so P_1 = Q_1 = I.',
        },
      },
    },
    {
      greseala: {
        loc: EXEMPLU,
        scrie: {
          ro: 'În U = M_2A_2 și în matricea memorată la sfârșitul exemplului, ultimul element este "22/15".',
          en: 'In U = M_2A_2 and in the matrix stored at the end of the example, the last entry is "22/15".',
        },
        corect: {
          ro: 'u_33 = 4/3 − (−2/5)(−1/3) = 6/5: produsul 2/15 se scade, nu se adună. Pentru A = [3 1 1; 2 2 0; 1 0 2], det A = 6 = 3 · 5/3 · 6/5, cu două interschimbări, ale căror semne se compensează.',
          en: 'u_33 = 4/3 − (−2/5)(−1/3) = 6/5: the product 2/15 is subtracted, not added. For A = [3 1 1; 2 2 0; 1 0 2], det A = 6 = 3 · 5/3 · 6/5, with two swaps, whose signs cancel.',
        },
      },
    },
    {
      greseala: {
        loc: { doc: 'laborator', nr: 2, loc: 'Algoritmul 2.5' },
        scrie: {
          ro: 'În antetul algoritmului GPC din laborator lipsește condiția ca A să fie nesingulară.',
          en: 'In the header of algorithm GPC in the laboratory, the condition that A is nonsingular is missing.',
        },
        corect: {
          ro: 'Pașii lui GPC nu se pot face pe orice matrice pătrată: în calcul exact, când rangul lui A este cel mult n − 2, la un pas tot blocul rămas este nul, iar multiplicatorii ar fi 0 / 0. Pe o matrice nesingulară, tot în calcul exact, GPC ajunge la capăt.',
          en: 'The steps of GPC cannot be done on every square matrix: in exact arithmetic, when the rank of A is at most n − 2, at some step the whole remaining block is zero, and the multipliers would be 0 / 0. On a nonsingular matrix, also in exact arithmetic, GPC runs to the end.',
        },
      },
    },
    {
      greseala: {
        loc: { doc: 'laborator', nr: 2, loc: 'sarcina B.2' },
        scrie: {
          ro: 'Laboratorul cere un program pentru "implementarea algoritmului GPC de triangularizare prin eliminare gaussiană cu pivotare parțială".',
          en: 'The laboratory asks for a program for "implementarea algoritmului GPC de triangularizare prin eliminare gaussiană cu pivotare parțială" (algorithm GPC, of Gaussian elimination with partial pivoting).',
        },
        corect: {
          ro: 'GPC este eliminarea gaussiană cu pivotare completă; cea cu pivotare parțială este GPP.',
          en: 'GPC is Gaussian elimination with complete pivoting; the one with partial pivoting is GPP.',
        },
      },
    },
  ],

  sursa: `μ peste A
fie p[n-1], q[n-1]
pentru k = 1 : n-1
    i_k ← k; j_k ← k    % căutarea pornește de la a_kk
    pentru j = k : n
        pentru i = k : n
            dacă |a_ij| > |a_{i_k, j_k}| atunci
                i_k ← i; j_k ← j
    p_k ← i_k
    q_k ← j_k
    pentru j = k : n    % interschimbă liniile k și i_k
        a_kj ↔ a_{i_k, j}
    pentru i = 1 : n    % interschimbă coloanele k și j_k
        a_ik ↔ a_{i, j_k}
    pentru i = k+1 : n
        a_ik ← μ_ik = a_ik / a_kk
    pentru j = k+1 : n
        pentru i = k+1 : n
            a_ij ← a_ij - μ_ik a_kj`,
  traduceri: {
    '% căutarea pornește de la a_kk': '% the search starts from a_kk',
    '% interschimbă liniile k și i_k': '% swap rows k and i_k',
    '% interschimbă coloanele k și j_k': '% swap columns k and j_k',
  },
  variabile: {
    A: { ro: 'U în triunghiul superior, cu diagonala; sub ea, multiplicatorii', en: 'U in the upper triangle, with the diagonal; below it, the multipliers' },
    p: { ro: 'p_k este linia adusă pe locul k la pasul k; k, dacă nu s-a schimbat nicio linie', en: 'p_k is the row brought to place k at step k; k, when no row was swapped' },
    q: { ro: 'q_k este coloana adusă pe locul k la pasul k; k, dacă nu s-a schimbat nicio coloană', en: 'q_k is the column brought to place k at step k; k, when no column was swapped' },
    i_k: { ro: 'linia celui mai mare element, în modul, găsit până acum în blocul A(k:n, k:n); după căutare, linia pivotului', en: 'the row of the largest entry, in absolute value, found so far in the block A(k:n, k:n); after the search, the row of the pivot' },
    j_k: { ro: 'coloana aceluiași element; după căutare, coloana pivotului', en: 'the column of the same entry; after the search, the column of the pivot' },
  },

  intrari: [{ nume: 'A', tip: 'matrice', descriere: { ro: 'n × n', en: 'n × n' }, ipoteze: [{ natura: 'nesingulara', sursa: ALGORITM }] }],
  exemple: [
    {
      id: 'pivot-linia-3-coloana-3',
      titlu: { ro: 'pivotul adus din linia 3 și coloana 3', en: 'the pivot brought from row 3 and column 3' },
      explicatie: {
        ro: 'La pasul 1 cel mai mare element este chiar a_11 = 3, deci nu se schimbă nimic; multiplicatorii sunt 2/3 și 1/3. La pasul 2 blocul rămas este [4/3 −2/3; −1/3 5/3]: 5/3 ajunge pe locul pivotului după ce se schimbă între ele liniile 2 și 3, apoi coloanele 2 și 3, iar multiplicatorul este (−2/3) / (5/3) = −2/5. U iese [3 1 1; 0 5/3 −1/3; 0 0 6/5], cu p = (1, 3) și q = (1, 3).',
        en: 'At step 1 the largest entry is a_11 = 3 itself, so nothing is swapped; the multipliers are 2/3 and 1/3. At step 2 the remaining block is [4/3 −2/3; −1/3 5/3]: 5/3 gets to the place of the pivot after rows 2 and 3 are swapped, then columns 2 and 3, and the multiplier is (−2/3) / (5/3) = −2/5. U comes out [3 1 1; 0 5/3 −1/3; 0 0 6/5], with p = (1, 3) and q = (1, 3).',
      },
      valori: { A: [[3, 1, 1], [2, 2, 0], [1, 0, 2]] },
      sursa: EXEMPLU,
      final: 'gata',
    },
    {
      id: 'crestere-mica',
      titlu: { ro: 'o matrice pe care elementele cresc la GPP cât permite marginea', en: 'a matrix on which the entries grow with GPP as much as the bound allows' },
      explicatie: {
        ro: 'La pasul 1 toate elementele nenule au modulul 1, deci pivotul rămâne a_11, primul dintre ele. La pasul 2 cel mai mare element al blocului rămas este 2, în coloana 4: coloanele 2 și 4 se schimbă între ele, iar de aici înainte niciun element nu mai trece de 2. La pasul 3 se schimbă între ele și coloanele 3 și 4, deci q = (1, 4, 4). U iese [1 1 0 0; 0 2 1 0; 0 0 −2 1; 0 0 0 −2]. La GPP ultima coloană a lui U iese (1, 2, 4, 8): elementele cresc de 8 ori, cât este marginea 2ⁿ⁻¹.',
        en: 'At step 1 all nonzero entries have absolute value 1, so the pivot stays a_11, the first of them. At step 2 the largest entry of the remaining block is 2, in column 4: columns 2 and 4 are swapped, and from here on no entry exceeds 2. At step 3 columns 3 and 4 are swapped too, so q = (1, 4, 4). U comes out [1 1 0 0; 0 2 1 0; 0 0 −2 1; 0 0 0 −2]. With GPP the last column of U comes out (1, 2, 4, 8): the entries grow 8 times, as much as the bound 2ⁿ⁻¹.',
      },
      valori: { A: [[1, 0, 0, 1], [-1, 1, 0, 1], [-1, -1, 1, 1], [-1, -1, -1, 1]] },
      sursa: { doc: 'carte', loc: 'Problema 2.24' },
      final: 'gata',
    },
    {
      id: 'egalitate',
      titlu: { ro: 'două elemente cu același modul maxim', en: 'two entries with the same largest absolute value' },
      explicatie: {
        ro: '4, de pe poziția (2, 1), și −4, de pe poziția (1, 2), au același modul. Căutarea merge pe coloane și schimbă alegerea doar la un modul strict mai mare, deci pivotul este 4: se schimbă între ele doar liniile, cu p = (2) și q = (1). Multiplicatorul este 1/4, iar U = [4 2; 0 −4.5].',
        en: '4, in position (2, 1), and −4, in position (1, 2), have the same absolute value. The search goes by columns and changes its choice only at a strictly larger absolute value, so the pivot is 4: only the rows are swapped, with p = (2) and q = (1). The multiplier is 1/4, and U = [4 2; 0 −4.5].',
      },
      valori: { A: [[1, -4], [4, 2]] },
      final: 'gata',
    },
    {
      id: 'singulara',
      titlu: { ro: 'matrice singulară, cu rangul 2', en: 'singular matrix, of rank 2' },
      explicatie: {
        ro: 'Linia 2 este dublul liniei 1. La pasul 1 pivotul este 6, din linia 2 și coloana 3, iar scăderea face 0 linia care fusese prima. Mai rămâne un pivot nenul pentru pasul 2, deci GPC merge până la capăt, cu u_33 = 0: U este singulară, ca A.',
        en: 'Row 2 is twice row 1. At step 1 the pivot is 6, from row 2 and column 3, and the subtraction turns what was the first row into zeros. A nonzero pivot is still left for step 2, so GPC runs to the end, with u_33 = 0: U is singular, like A.',
      },
      valori: { A: SINGULARA },
      final: 'gata',
    },
    {
      id: 'singulara-rotunjita',
      titlu: { ro: 'singulară, dar cu toți pivoții calculați nenuli', en: 'singular, but with all computed pivots nonzero' },
      explicatie: {
        ro: 'Linia 3 este suma primelor două, deci A are rangul 2, iar în calcul exact u_33 = 0. În dublă precizie, rotunjirile de la multiplicatori lasă în locul lui u_33 ≈ −3.3 · 10⁻¹⁶: algoritmul nu dă niciun semn că matricea este singulară.',
        en: 'Row 3 is the sum of the first two, so A has rank 2, and in exact arithmetic u_33 = 0. In double precision, the rounding of the multipliers leaves u_33 ≈ −3.3 · 10⁻¹⁶ in its place: the algorithm gives no sign that the matrix is singular.',
      },
      valori: { A: [[1, 1, 1], [1, 2, 4], [2, 3, 5]] },
      final: 'gata',
    },
    {
      id: 'rang-1',
      titlu: { ro: 'singulară, cu rangul 1', en: 'singular, of rank 1' },
      explicatie: {
        ro: 'Liniile 2 și 3 sunt multipli ai liniei 1. După pasul 1 blocul rămas este nul, deci la pasul 2 nu mai există niciun pivot nenul: multiplicatorul ar fi 0 / 0, iar algoritmul se oprește la împărțire. Matricea curentă este deja superior triunghiulară, cu o singură linie nenulă, cât este rangul lui A.',
        en: 'Rows 2 and 3 are multiples of row 1. After step 1 the remaining block is zero, so at step 2 there is no nonzero pivot left: the multiplier would be 0 / 0, and the algorithm stops at the division. The current matrix is already upper triangular, with a single nonzero row, as many as the rank of A.',
      },
      valori: { A: [[1, 2, 3], [2, 4, 6], [3, 6, 9]] },
      final: 'eroare',
    },
    {
      id: 'aproape-singulara-3-cifre',
      titlu: { ro: 'nesingulară, dar GPC se oprește, cu 3 cifre', en: 'nonsingular, but GPC stops, with 3 digits' },
      explicatie: {
        ro: 'det A = 4 · 10⁻⁶, deci A este nesingulară, dar foarte aproape de una singulară. Cu 3 cifre multiplicatorii 1/3 și 2/3 se rotunjesc la 0.333 și 0.667, iar produsul 0.667 · 2 = 1.334 la 1.33. Scăderile de la pasul 1 lasă astfel numai zerouri: 0.333 − 0.333, 0.666 − 0.666, 0.667 − 0.667 și 1.33 − 1.33. La pasul 2 nu mai există niciun pivot nenul, iar algoritmul se oprește la împărțire. În calcul exact ar ajunge la capăt.',
        en: 'det A = 4 · 10⁻⁶, so A is nonsingular, but very close to a singular matrix. With 3 digits the multipliers 1/3 and 2/3 are rounded to 0.333 and 0.667, and the product 0.667 · 2 = 1.334 to 1.33. The subtractions of step 1 thus leave only zeros: 0.333 − 0.333, 0.666 − 0.666, 0.667 − 0.667 and 1.33 − 1.33. At step 2 there is no nonzero pivot left, and the algorithm stops at the division. In exact arithmetic it would run to the end.',
      },
      valori: { A: [[3, 1, 2], [1, 0.333, 0.666], [2, 0.667, 1.33]] },
      cifre: 3,
      final: 'eroare',
    },
  ],
  iesiri: ['A', 'p', 'q'],

  cost: {
    ro: 'n(n − 1)(4n + 1)/6 ≈ 2n³/3 flopi, plus n(n + 1)(2n + 1)/6 − 1 ≈ n³/3 comparații la căutarea pivotului, nenumărate ca flopi',
    en: 'n(n − 1)(4n + 1)/6 ≈ 2n³/3 flops, plus n(n + 1)(2n + 1)/6 − 1 ≈ n³/3 comparisons in the search for the pivot, not counted as flops',
  },
  estimare: ({ forme: { A: [n] } }) => (n * (n - 1) * (4 * n + 1)) / 6,

  forma: 'M_{n-1} P_{n-1} \\cdots M_1 P_1\\, A\\, Q_1 \\cdots Q_{n-1} = U',
  etape: [
    {
      linii: [4, 8],
      tex: '|a_{i_k j_k}| = \\max_{i,\\, j = k:n} |a_{ij}|',
      text: {
        ro: 'căutarea pivotului în blocul A(k:n, k:n), parcurs coloană cu coloană; la egalitate rămâne primul găsit',
        en: 'the search for the pivot in the block A(k:n, k:n), scanned column by column; on ties the first one found stays',
      },
      notiuni: ['pivotare_completa', 'pivot'],
    },
    {
      linii: [9, 10],
      tex: 'p_k = i_k, \\qquad q_k = j_k',
      text: { ro: 'p_k reține linia pivotului, q_k coloana lui', en: 'p_k records the row of the pivot, q_k its column' },
    },
    {
      linii: [11, 12],
      tex: 'A \\leftarrow P_k A',
      text: {
        ro: 'liniile k și i_k se interschimbă de la coloana k încolo; multiplicatorii din coloanele dinainte rămân pe loc',
        en: 'rows k and i_k are swapped from column k onwards; the multipliers of the earlier columns stay in place',
      },
      notiuni: ['permutare_elementara'],
      matrice: matricePk('A', 'p'),
    },
    {
      linii: [13, 14],
      tex: 'A \\leftarrow A\\, Q_k',
      text: {
        ro: 'coloanele k și j_k se interschimbă pe toate liniile, deci și în liniile deja terminate ale lui U; multiplicatorii pașilor dinainte stau în coloane mai mici ca k și nu sunt atinși',
        en: 'columns k and j_k are swapped in all rows, so also in the finished rows of U; the multipliers of the earlier steps sit in columns before k and are not touched',
      },
      matrice: {
        ...matricePk('A', 'q'),
        nume: 'Q_k',
        text: { ro: 'matricea unitate cu coloanele k și q_k schimbate între ele', en: 'the identity matrix with columns k and q_k swapped' },
      },
    },
    {
      linii: [15, 16],
      tex: '\\mu_{ik} = a_{ik} / a_{kk}, \\quad i = k+1 : n',
      text: { ro: 'multiplicatorii pasului k; după pivotare toți au modulul cel mult 1', en: 'the multipliers of step k; after pivoting they all have absolute value at most 1' },
      notiuni: ['stabilitate'],
    },
    {
      linii: [17, 19],
      tex: 'A \\leftarrow M_k A',
      text: {
        ro: 'din fiecare linie de sub pivot se scade linia pivotului înmulțită cu multiplicatorul ei',
        en: 'from every row below the pivot, the pivot row times the multiplier of that row is subtracted',
      },
      notiuni: ['eliminare', 'ite'],
      matrice: matriceMk('A'),
    },
  ],
  notiuni: ['indici', 'nesingulara', 'stabilitate_inversa'],

  legaturi: [
    {
      cu: 'GPP',
      fel: 'metoda',
      schimbare: {
        ro: 'Pivotul se caută în tot blocul A(k:n, k:n), nu doar în coloana k. Pe lângă linii se interschimbă și coloane, reținute în vectorul q, deci factorizarea este PAQ = LU, nu PA = LU.',
        en: 'The pivot is searched in the whole block A(k:n, k:n), not only in column k. Besides rows, columns are swapped too, recorded in the vector q, so the factorization is PAQ = LU, not PA = LU.',
      },
      castig: {
        ro: 'Flopii sunt aceiași, iar de la n = 3 în sus GPC are, în calcul exact, o margine mai mică a creșterii elementelor (≈ 3570 la n = 100, față de 2ⁿ⁻¹ ≈ 6 · 10²⁹ la GPP); în schimb GPC face ≈ n³/3 comparații, nu ≈ n²/2, și are nevoie și de vectorul q. Pe A = [1 0 0 1; −1 1 0 1; −1 −1 1 1; −1 −1 −1 1] elementele cresc de 8 ori la GPP și de 2 ori la GPC.',
        en: 'The flops are the same, and from n = 3 on GPC has, in exact arithmetic, a smaller bound on the growth of the entries (≈ 3570 at n = 100, against 2ⁿ⁻¹ ≈ 6 · 10²⁹ for GPP); in exchange GPC makes ≈ n³/3 comparisons, not ≈ n²/2, and also needs the vector q. On A = [1 0 0 1; −1 1 0 1; −1 −1 1 1; −1 −1 −1 1] the entries grow 8 times with GPP and 2 times with GPC.',
      },
    },
  ],

  vederi: factoriCompleti('A'),
  // A_(c+1) = M_c P_c ... M_1 P_1 A Q_1 ... Q_c dupa c pasi, refacut din p, din q si din multiplicatorii pastrati
  invariant: {
    sursa: SCHEMA,
    seMentine: {
      text: {
        ro: 'La pasul k, prima instrucțiune cu ↔ schimbă între ele liniile k și i_k ≥ k, adică înmulțește matricea curentă la stânga cu P_k, iar a doua schimbă între ele coloanele k și j_k ≥ k, adică o înmulțește la dreapta cu Q_k; p_k și q_k rețin cele două poziții. În primele k − 1 coloane liniile k și i_k au zerouri (în grilă, acolo stau multiplicatorii pașilor dinainte, care rămân pe loc), de aceea schimbul de linii începe din coloana k. Coloanele se schimbă în toate liniile, dar amândouă sunt de la k încolo, deci zerourile din primele k − 1 coloane rămân. Apoi din fiecare linie i de sub linia pivotului (linia k) se scade linia pivotului înmulțită cu μ_ik = a_ik / a_kk (împărțirea cere a_kk ≠ 0), adică se înmulțește la stânga cu M_k. Instrucțiunea a_ij ← a_ij − μ_ik a_kj scade doar de la coloana k + 1 încolo: în coloana k iese a_ik − μ_ik a_kk = 0, iar în primele k − 1 coloane linia pivotului are deja zerouri. Zerourile de sub diagonală ocupă astfel primele k coloane.',
        en: 'At step k, the first instruction with ↔ swaps rows k and i_k ≥ k, that is, it multiplies the current matrix on the left by P_k, and the second one swaps columns k and j_k ≥ k, that is, it multiplies it on the right by Q_k; p_k and q_k record the two positions. In the first k − 1 columns rows k and i_k have zeros (in the grid, the multipliers of the earlier steps sit there and stay in place), which is why the row swap starts at column k. The columns are swapped in all rows, but both are from k on, so the zeros in the first k − 1 columns stay. Then the pivot row times μ_ik = a_ik / a_kk is subtracted from every row i below the pivot row, row k (the division needs a_kk ≠ 0), that is, the matrix is multiplied on the left by M_k. The instruction a_ij ← a_ij − μ_ik a_kj subtracts only from column k + 1 on: column k comes out a_ik − μ_ik a_kk = 0, and in the first k − 1 columns the pivot row already has zeros. The zeros below the diagonal thus fill the first k columns.',
      },
      formula: 'A_{k+1} = M_k P_k\\, A_k\\, Q_k = M_k P_k \\cdots M_1 P_1\\, A\\, Q_1 \\cdots Q_k',
    },
    tex: ({ completi: c }) =>
      `A_{${c + 1}} = ${c === 0 ? 'A' : c === 1 ? 'M_{1} P_{1}\\, A\\, Q_{1}' : c === 2 ? 'M_{2} P_{2} M_{1} P_{1}\\, A\\, Q_{1} Q_{2}' : `M_{${c}} P_{${c}} \\cdots M_{1} P_{1}\\, A\\, Q_{1} \\cdots Q_{${c}}`}`,
    text: ({ completi: c }) =>
      c === 0
        ? { ro: 'Niciun pas nu s-a încheiat: matricea curentă este chiar A.', en: 'No step is complete: the current matrix is A itself.' }
        : {
            ro: `Matricea curentă se obține din A cu ${cate(c, 'primul pas, cu', 'primii {0} pași, fiecare cu')} o interschimbare de linii, una de coloane și o eliminare: are zerouri sub diagonală în ${cate(c, 'prima coloană', 'primele {0} coloane')} (în grilă, acolo stau multiplicatorii). Vectorul p ține interschimbările de linii, iar vectorul q pe cele de coloane.`,
            en: `The current matrix comes from A by ${cate(c, 'the first step, with', 'the first {0} steps, each with')} a row swap, a column swap and an elimination: it has zeros below the diagonal in ${cate(c, 'the first column', 'the first {0} columns')} (in the grid, the multipliers sit there). The vector p holds the row swaps, and the vector q the column swaps.`,
          },
    abatere: (m) => {
      const S = matriceaDin(m.stare, 'A')
      const W = liniiDin(matriceaDin(m.intrari, 'A'))
      const mari = [1, ...S.d, ...W.flat()]
      for (let j = 0; j < m.completi; j++) {
        const [i, c] = [vectorulDin(m.stare, 'p').d[j] - 1, vectorulDin(m.stare, 'q').d[j] - 1]
        ;[W[j], W[i]] = [W[i], W[j]]
        for (const l of W) [l[j], l[c]] = [l[c], l[j]]
        for (let r = j + 1; r < W.length; r++) W[r] = W[r].map((x, s) => x - la(S, r + 1, j + 1) * W[j][s])
        mari.push(...W.flat())
      }
      // pozitiile anulate, unde stau multiplicatorii, se citesc ca zerouri
      return normaMax(W.flatMap((l, i) => l.map((x, j) => x - (j < m.completi && i > j ? 0 : la(S, i + 1, j + 1))))) / normaMax(mari)
    },
  },
  urmarite: [
    {
      ...factorCrestere('A', STABILITATE, 'partiala'),
      text: {
        ro: 'de câte ori a ajuns cel mai mare element în modul mai mare decât la început; maximul curbei este factorul de creștere γ. Marginea erorilor de rotunjire ale eliminării este proporțională cu γ, iar cu pivotare completă γ este, în calcul exact, cel mult √n · √(2 · 3^(1/2) · 4^(1/3) ··· n^(1/(n−1))): 2 la n = 2, ≈ 3.2 la n = 3, ≈ 4.7 la n = 4.',
        en: 'how many times larger the largest entry in absolute value has become than at the start; the maximum of the curve is the growth factor γ. The bound on the rounding errors of the elimination is proportional to γ, and with complete pivoting γ is, in exact arithmetic, at most √n · √(2 · 3^(1/2) · 4^(1/3) ··· n^(1/(n−1))): 2 at n = 2, ≈ 3.2 at n = 3, ≈ 4.7 at n = 4.',
      },
    },
  ],
  matriceRezultat: 'eliminare',

  numpy: [
    '# det(A) = (-1)^(numarul de interschimbari de linii si de coloane) * produsul diagonalei lui U',
    '# p si q sunt numarate de la 1, ca in pseudocod',
    'pasi = np.arange(1, len({p}) + 1)',
    'semn = (-1) ** (np.count_nonzero({p} != pasi) + np.count_nonzero({q} != pasi))',
    'print("np.linalg.det(A) =", np.linalg.det(A))',
    dif('semn * np.prod(np.diag({A}))', 'np.linalg.det(A)'),
  ],
  verifica: (d) => {
    const F = matrice(d, 'A', 'stare')
    const [p, q] = [vector(d, 'p', 'stare'), vector(d, 'q', 'stare')]
    const n = F.n
    const T = matriceDin(liniiDin(matrice(d, 'A', 'intrari')))
    const schimba = (i1: number, j1: number, i2: number, j2: number) => {
      const a = citeste(T, i1, j1)
      scrie(T, citeste(T, i2, j2), i1, j1)
      scrie(T, a, i2, j2)
    }
    // Cu cat trece de pivot cel mai mare modul din blocul lui. Se raporteaza la cel mai mare modul de pana atunci, nu la
    // pivot: cu putine cifre, un bloc ramas cat rotunjirile iese aici altfel decat in rulare.
    let [mare, trece] = [0, 0]
    for (let k = 1; k <= n - 1; k++) {
      for (let j = 1; j <= n; j++) schimba(k, j, p.d[k - 1], j)
      for (let i = 1; i <= n; i++) schimba(i, k, i, q.d[k - 1])
      let bloc = 0
      for (let i = k; i <= n; i++) for (let j = k; j <= n; j++) bloc = Math.max(bloc, Math.abs(citeste(T, i, j)))
      mare = Math.max(mare, bloc)
      trece = Math.max(trece, (bloc - Math.abs(citeste(T, k, k))) / mare)
      for (let i = k + 1; i <= n; i++) for (let j = 1; j <= n; j++) scrie(T, citeste(T, i, j) - citeste(F, i, k) * citeste(T, k, j), i, j)
    }
    return [
      reziduu({ ro: 'U față de M_(n-1) P_(n-1) ··· M_1 P_1 A Q_1 ··· Q_(n-1)', en: 'U against M_(n-1) P_(n-1) ··· M_1 P_1 A Q_1 ··· Q_(n-1)' }, superior(F, true), T),
      {
        text: {
          ro: 'cea mai mare diferență, la un pas k, dintre cel mai mare |a_ij| din blocul A(k:n, k:n) și modulul pivotului, raportată la cel mai mare modul de până atunci (0: fiecare pivot a fost cel mai mare din blocul lui)',
          en: 'the largest difference, at a step k, between the largest |a_ij| in the block A(k:n, k:n) and the absolute value of the pivot, relative to the largest absolute value until then (0: every pivot was the largest in its block)',
        },
        fel: 'reziduu',
        valoare: trece,
      },
    ]
  },
  teste: {
    cost: { intrari: (n, r) => ({ A: gen.aleatoare(n, n, r) }), ordin: 3, exact: true },
    invariant: { intrari: (r) => ({ A: gen.cuNatura('nesingulara', [5, 5], r) }), pasi: 4 },
    stricat: ['a_ij - μ_ik a_kj', 'a_ij + μ_ik a_kj'],
  },
}

export default fisa

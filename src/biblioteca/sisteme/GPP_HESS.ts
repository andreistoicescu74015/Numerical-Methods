import { superior } from '../../motor/numeric'
import { citeste, matriceDin, scrie, type Matrice } from '../../motor/valori'
import { liniiDin, matrice, reziduu, vector } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { dif } from '../comun'
import { cate, factoriEliminare, invariantEliminare, matrice as tabloul, matriceMk, matricePk } from '../factori'
import type { Fisa, Invariant, Zerouri } from '../fisa'
import * as gen from '../generatoare'

const PROBLEMA: Sursa = { doc: 'seminar', nr: 2, loc: 'Problema 2.3' }
const PROGRAME: Sursa = { doc: 'seminar', nr: 2, loc: 'secțiunea 2.5' }
const ALGORITMUL_GPP: Sursa = { doc: 'slide', curs: 'III', titlu: 'Algoritmul GPP - Eliminare gaussiana cu pivotare partiala' }
const LABORATOR: Sursa = { doc: 'laborator', nr: 2, loc: 'exercițiul 2' }

const zero: Zerouri['zero'] = (i, j) => i > j + 1

// Formula si abaterea sunt cele ale lui GPP; in plus, matricea curenta trebuie sa ramana superior Hessenberg, pentru ca
// pasul urmator lucreaza doar pe doua linii.
const cuPivotare = invariantEliminare('H', PROBLEMA, 'p')
const subSubdiagonala = (S: Matrice, H: Matrice): number => {
  const maxim = (d: number[]) => d.reduce((m, x) => Math.max(m, Math.abs(x)), 0)
  return maxim(S.d.filter((_, q) => zero(Math.floor(q / S.n) + 1, (q % S.n) + 1, {}))) / Math.max(1, maxim(S.d), maxim(H.d))
}
const invariant: Invariant = {
  ...cuPivotare,
  text: ({ completi: c }) =>
    c === 0
      ? {
          ro: 'Niciun pas nu s-a încheiat: matricea curentă este chiar H. Un pas lucrează doar pe două linii vecine, deci H trebuie să fie superior Hessenberg: cu zerouri sub prima subdiagonală.',
          en: 'No step is complete: the current matrix is H itself. A step works only on two neighbouring rows, so H must be upper Hessenberg: with zeros below the first subdiagonal.',
        }
      : {
          ro: `Dacă H este superior Hessenberg, matricea curentă se obține din H cu ${cate(c, 'prima interschimbare și prima eliminare', 'primele {0} interschimbări și eliminări, în ordinea lor')}: are zerouri sub diagonală în ${cate(c, 'prima coloană', 'primele {0} coloane')} (în grilă, pe subdiagonală stau acolo multiplicatorii) și este tot superior Hessenberg. Vectorul p ține interschimbările; unde p_k = k, nu s-a mutat nicio linie.`,
          en: `If H is upper Hessenberg, the current matrix comes from H by ${cate(c, 'the first swap and the first elimination', 'the first {0} swaps and eliminations, in their order')}: it has zeros below the diagonal in ${cate(c, 'the first column', 'the first {0} columns')} (in the grid, the multipliers sit there on the subdiagonal) and is still upper Hessenberg. The vector p holds the swaps; where p_k = k, no row has moved.`,
        },
  abatere: (m) => Math.max(cuPivotare.abatere(m), subSubdiagonala(tabloul(m.stare, 'H'), tabloul(m.intrari, 'H'))),
  seMentine: {
    text: {
      ro: 'La începutul pasului k, primele k − 1 coloane au zerouri sub diagonală, iar matricea curentă este superior Hessenberg, deci în coloana k, sub diagonală, doar elementul de pe linia i = k + 1 poate fi nenul. Dacă |h_ik| > |h_kk|, instrucțiunea cu ↔ schimbă între ele liniile k și i, adică înmulțește matricea la stânga cu P_k; în primele k − 1 coloane amândouă au zerouri (în grilă, acolo stă multiplicatorul pasului dinainte, care rămâne pe loc), de aceea schimbul începe din coloana k. Altfel p_k = k, iar P_k este matricea unitate. Apoi din linia i se scade linia k înmulțită cu μ_ik = h_ik / h_kk (împărțirea cere h_kk ≠ 0), adică se înmulțește la stânga cu M_k. Instrucțiunea h_ij ← h_ij − μ_ik h_kj scade doar de la coloana k + 1 încolo: în coloana k iese h_ik − μ_ik h_kk = 0, iar în primele k − 1 coloane linia k are deja zerouri. Zerourile de sub diagonală ocupă astfel primele k coloane. Linia i are acum zerouri în primele k coloane, iar liniile de sub ea nu s-au schimbat, deci matricea este tot superior Hessenberg.',
      en: 'At the start of step k, the first k − 1 columns have zeros below the diagonal, and the current matrix is upper Hessenberg, so in column k, below the diagonal, only the entry in row i = k + 1 can be nonzero. If |h_ik| > |h_kk|, the instruction with ↔ swaps rows k and i, that is, it multiplies the matrix on the left by P_k; in the first k − 1 columns both rows have zeros (in the grid, the multiplier of the previous step sits there and stays in place), which is why the swap starts at column k. Otherwise p_k = k, and P_k is the identity matrix. Then row k times μ_ik = h_ik / h_kk is subtracted from row i (the division needs h_kk ≠ 0), that is, the matrix is multiplied on the left by M_k. The instruction h_ij ← h_ij − μ_ik h_kj subtracts only from column k + 1 on: column k comes out h_ik − μ_ik h_kk = 0, and in the first k − 1 columns row k already has zeros. The zeros below the diagonal thus fill the first k columns. Row i now has zeros in the first k columns, and the rows below it have not changed, so the matrix is still upper Hessenberg.',
    },
    formula: 'H_{k+1} = M_k P_k H_k = M_k P_k \\cdots M_1 P_1\\, H',
  },
}

const fisa: Fisa = {
  id: 'GPP_HESS',
  capitol: 'sisteme',
  grup: 'eliminare',
  ordine: 45,
  fel: 'direct',
  problema: 'triangularizare',
  titlu: { ro: 'GPP_HESS, eliminare gaussiană cu pivotare parțială pe o matrice superior Hessenberg', en: 'GPP_HESS, Gaussian elimination with partial pivoting on an upper Hessenberg matrix' },
  nume: { ro: 'GPP_HESS', en: 'GPP_HESS' },
  rezumat: { ro: 'PH = LU, cu H Hessenberg', en: 'PH = LU, with H Hessenberg' },
  descriere: {
    ro: 'GPP pe o matrice superior Hessenberg, adică una pătrată, cu zerouri sub prima subdiagonală. La pasul k, în coloana k, de la diagonală în jos, pot fi nenule doar h_kk și h_{k+1,k}, deci pivotul se alege dintre aceste două elemente: dacă cel de jos are modulul mai mare, liniile k și k + 1 se interschimbă, altfel rămân pe loc. Apoi se calculează singurul multiplicator al pasului și se modifică doar linia k + 1. Vectorul p reține la fiecare pas linia din care a venit pivotul, k sau k + 1.',
    en: 'GPP on an upper Hessenberg matrix, that is a square one with zeros below the first subdiagonal. At step k, in column k, on or below the diagonal, only h_kk and h_{k+1,k} can be nonzero, so the pivot is chosen between these two entries: if the lower one has the larger absolute value, rows k and k + 1 are swapped, otherwise they stay in place. Then the only multiplier of the step is computed and only row k + 1 changes. The vector p records at each step the row the pivot came from, k or k + 1.',
  },
  precizie: {
    ro: 'În calcul exact, cu pivotare parțială, cel mai mare element în modul al unei matrice superior Hessenberg de ordin n crește de cel mult n ori, nu de cel mult 2ⁿ⁻¹ ori, ca la o matrice oarecare: multiplicatorul este cel mult 1 în modul, iar la pasul k una dintre cele două linii care se combină este încă linia k + 1 a matricei inițiale. Împărțirea se face la 0 doar când h_kk este 0 la pasul k, iar h_{k+1,k} era 0 de la început; în dublă precizie, h_kk poate ieși 0 din rotunjiri și la o matrice nesingulară foarte apropiată de una singulară.',
    en: 'In exact arithmetic, with partial pivoting, the largest entry in absolute value of an upper Hessenberg matrix of order n grows at most n times, not at most 2ⁿ⁻¹ times, as for a general matrix: the multiplier is at most 1 in absolute value, and at step k one of the two rows that are combined is still row k + 1 of the initial matrix. The division is by 0 only when h_kk is 0 at step k and h_{k+1,k} was 0 from the start; in double precision, h_kk can come out 0 from rounding also for a nonsingular matrix very close to a singular one.',
  },
  alegere: {
    ro: 'Când despre H se știe doar că este superior Hessenberg și nesingulară: în calcul exact ajunge la capăt, iar multiplicatorii sunt cel mult 1 în modul, cu n² − 1 flopi.',
    en: 'When all that is known of H is that it is upper Hessenberg and nonsingular: in exact arithmetic it runs to the end, and the multipliers are at most 1 in absolute value, for n² − 1 flops.',
  },
  echivalent: [
    {
      apel: 'scipy.linalg.lapack.dgbtrf(ab, 1, n - 1)',
      diferenta: {
        ro: 'În calcul exact face aceiași pași, cu multiplicatorii nemutați, ca GPP_HESS; în dublă precizie, când elementele comparate au modulele egale sau aproape egale, rotunjirile pot face funcția să aleagă altă linie. Primește H pe diagonale, într-un tablou ab cu n + 2 linii și n coloane: h_ij stă pe linia n + 1 + i − j, în coloana j, numărate de la 1. Liniile aduse la pivot sunt numerotate de la 0. La un pivot nul nu se oprește: merge până la capăt și întoarce în info indicele k al primului u_kk nul.',
        en: 'In exact arithmetic it does the same steps, with the multipliers not moved, as GPP_HESS; in double precision, when the entries compared have equal or nearly equal absolute values, rounding can make it choose another row. It takes H by diagonals, in an array ab with n + 2 rows and n columns: h_ij sits in row n + 1 + i − j, column j, counted from 1. The rows brought to the pivot are numbered from 0. It does not stop at a zero pivot: it runs to the end and returns in info the index k of the first u_kk equal to 0.',
      },
    },
    {
      apel: 'scipy.linalg.lu_factor(H)',
      diferenta: {
        ro: 'În calcul exact dă aceleași interschimbări și același U, dar lucrează pe matricea plină, cu ≈ 2n³/3 flopi. În dublă precizie, când elementele comparate au modulele egale sau aproape egale, rotunjirile pot face funcția să aleagă altă linie. Multiplicatorii sunt mutați odată cu liniile lor, iar liniile aduse la pivot sunt numerotate de la 0.',
        en: 'In exact arithmetic it gives the same swaps and the same U, but it works on the full matrix, with ≈ 2n³/3 flops. In double precision, when the entries compared have equal or nearly equal absolute values, rounding can make it choose another row. The multipliers are moved together with their rows, and the rows brought to the pivot are numbered from 0.',
      },
    },
  ],

  surse: [
    { ...PROBLEMA, ce: 'pseudocod' },
    { ...ALGORITMUL_GPP, ce: 'teorie', pentru: { ro: 'Algoritmul adaptat', en: 'The algorithm adapted' } },
    { doc: 'carte', loc: 'secțiunea 2.8', ce: 'teorie', pentru: { ro: 'Factorul de creștere la o matrice oarecare', en: 'The growth factor for a general matrix' } },
    { doc: 'carte', loc: 'Problema 2.13', ce: 'problema' },
    { ...LABORATOR, ce: 'problema' },
  ],
  fataDeSursa: [
    {
      linii: [1, 2],
      text: {
        ro: 'Linii adăugate: cele două declarații. În seminar, antetul algoritmului spune în cuvinte că multiplicatorii și matricea superior triunghiulară obținută se scriu peste H, iar permutările, în vectorul p.',
        en: 'Added lines: the two declarations. In the seminar, the header of the algorithm says in words that the multipliers and the upper triangular matrix obtained overwrite H, and the permutations are stored in the vector p.',
      },
    },
    {
      text: {
        ro: 'Matricea exemplului de pornire este cheia din laborator înmulțită cu 256, ca elementele să fie numere întregi; interschimbările și multiplicatorii rămân aceiași.',
        en: 'The matrix of the starting example is the key of the laboratory multiplied by 256, so that its entries are integers; the swaps and the multipliers stay the same.',
      },
    },
    {
      linii: [5, 8],
      greseala: {
        loc: PROGRAME,
        scrie: {
          ro: 'În programul MATLAB GPP_HESS din seminar, "p(k)=k+1;" și interschimbarea liniilor k și k + 1 stau după testul "if abs( H(k+1,k) ) >max", nu în el, deci se fac la fiecare pas.',
          en: 'In the MATLAB program GPP_HESS of the seminar, "p(k)=k+1;" and the swap of rows k and k + 1 stand after the test "if abs( H(k+1,k) ) >max", not inside it, so they are done at every step.',
        },
        corect: {
          ro: 'Liniile se interschimbă doar când |h_{k+1,k}| > |h_kk|. Făcută la fiecare pas, interschimbarea dă la [2 1; 1 3] multiplicatorul 2, mai mare decât 1, iar la matricea unitate de ordinul 2 aduce pivotul 0, și programul se oprește.',
          en: 'The rows are swapped only when |h_{k+1,k}| > |h_kk|. Done at every step, the swap gives the multiplier 2, larger than 1, for [2 1; 1 3], and for the identity matrix of order 2 it brings up the pivot 0, and the program stops.',
        },
      },
    },
    {
      greseala: {
        loc: PROBLEMA,
        scrie: {
          ro: 'În seminar scrie "Pivotarea parțială nu alternează structura superioar Hessenberg a matricei (dar pivotarea completă da)".',
          en: 'The seminar says "Pivotarea parțială nu alternează structura superioar Hessenberg a matricei (dar pivotarea completă da)" (partial pivoting does not alternate the upper Hessenberg structure of the matrix, but complete pivoting does).',
        },
        corect: {
          ro: 'Cuvântul este "alterează": pivotarea parțială păstrează forma superior Hessenberg. Cea completă o poate strica, dar nu întotdeauna: la [4 1 1; 1 3 1; 0 1 2] cel mai mare element este la fiecare pas chiar pe locul pivotului, deci nu se mută nimic.',
          en: 'The word is "alterează" (changes): partial pivoting keeps the upper Hessenberg form. Complete pivoting can destroy it, but does not always: for [4 1 1; 1 3 1; 0 1 2], at every step the largest entry already sits in the place of the pivot, so nothing moves.',
        },
      },
    },
  ],

  sursa: `μ peste H
fie p[n-1]
pentru k = 1 : n-1
    p_k ← k
    dacă |h_{k+1,k}| > |h_kk| atunci
        p_k ← k+1
        pentru j = k : n
            h_kj ↔ h_{k+1,j}
    h_{k+1,k} ← μ_{k+1,k} = h_{k+1,k} / h_kk
    pentru j = k+1 : n
        h_{k+1,j} ← h_{k+1,j} - μ_{k+1,k} h_kj`,
  variabile: {
    H: { ro: 'U în triunghiul superior, cu diagonala; pe subdiagonală, multiplicatorii; mai jos, zerourile de la intrare', en: 'U in the upper triangle, with the diagonal; on the subdiagonal, the multipliers; further down, the zeros of the input' },
    p: { ro: 'p_k este linia din care a venit pivotul pasului k: k + 1 când liniile k și k + 1 s-au interschimbat, altfel k', en: 'p_k is the row the pivot of step k came from: k + 1 when rows k and k + 1 were swapped, otherwise k' },
  },

  intrari: [
    {
      nume: 'H',
      tip: 'matrice',
      descriere: { ro: 'n × n', en: 'n × n' },
      ipoteze: [
        { natura: 'hessenberg', sursa: PROBLEMA },
        { natura: 'nesingulara', sursa: PROBLEMA },
      ],
      aleator: 'hessenbergNesingulara',
    },
  ],
  exemple: [
    {
      id: 'pivot-dedesubt',
      titlu: { ro: 'pivotul vine la fiecare pas de pe linia de dedesubt', en: 'at every step the pivot comes from the row below' },
      explicatie: {
        ro: 'La pasul 1, |54| > |52|, deci liniile 1 și 2 se interschimbă, iar multiplicatorul este 52/54 ≈ 0.963. La fel se întâmplă la fiecare pas, deci p = (2, 3, 4, 5); ceilalți multiplicatori sunt ≈ −0.054, 0.128 și −0.135, iar diagonala lui U este (54, 54, 52, 50, 4.47), cu ultimul element rotunjit. Sunt 24 de flopi, față de 70 la GPP pe aceeași matrice.',
        en: 'At step 1, |54| > |52|, so rows 1 and 2 are swapped, and the multiplier is 52/54 ≈ 0.963. The same happens at every step, so p = (2, 3, 4, 5); the other multipliers are ≈ −0.054, 0.128 and −0.135, and the diagonal of U is (54, 54, 52, 50, 4.47), with the last entry rounded. This takes 24 flops, against 70 for GPP on the same matrix.',
      },
      valori: { H: [[52, 51, 50, 51, 52], [54, 56, 48, 56, 52], [0, 54, 53, 50, 50], [0, 0, 52, 51, 54], [0, 0, 0, 50, 50]] },
      sursa: LABORATOR,
      final: 'gata',
    },
    {
      id: 'egalitate',
      titlu: { ro: 'un pas fără interschimbare, apoi unul cu', en: 'one step without a swap, then one with' },
      explicatie: {
        ro: 'La pasul 1, h_11 și h_21 sunt egale, deci nu se mută nimic: p_1 = 1, iar multiplicatorul este 1. Scăderea lasă h_22 = 0, așa că la pasul 2 pivotul vine de pe linia 3, iar p = (1, 3). Matricea este nesingulară, cu determinantul −1, dar submatricea ei lider de ordinul 2 este singulară: fără pivotare, eliminarea s-ar opri la împărțirea la h_22.',
        en: 'At step 1, h_11 and h_21 are equal, so nothing moves: p_1 = 1, and the multiplier is 1. The subtraction leaves h_22 = 0, so at step 2 the pivot comes from row 3, and p = (1, 3). The matrix is nonsingular, with the determinant −1, but its leading submatrix of order 2 is singular: without pivoting, the elimination would stop at the division by h_22.',
      },
      valori: { H: [[1, 1, 1], [1, 1, 2], [0, 1, 1]] },
      final: 'gata',
    },
    {
      id: 'crestere-de-n-ori',
      titlu: { ro: 'cea mai mare creștere, de n ori', en: 'the largest growth, n times' },
      explicatie: {
        ro: 'La fiecare pas cele două elemente comparate au modulul 1, deci nu se interschimbă nimic, iar multiplicatorul este −1: linia pivotului se adună la cea de sub ea. Ultima coloană a lui U iese (1, 2, 3, 4), deci cel mai mare element ajunge de n = 4 ori mai mare decât în H. În calcul exact, cu pivotare parțială, atât este și marginea la o matrice superior Hessenberg de ordinul 4; la una oarecare este 2³ = 8.',
        en: 'At every step the two entries compared have absolute value 1, so nothing is swapped, and the multiplier is −1: the pivot row is added to the one below it. The last column of U comes out (1, 2, 3, 4), so the largest entry becomes n = 4 times larger than in H. In exact arithmetic, with partial pivoting, this is also the bound for an upper Hessenberg matrix of order 4; for a general one it is 2³ = 8.',
      },
      valori: { H: [[1, 0, 0, 1], [-1, 1, 0, 1], [0, -1, 1, 1], [0, 0, -1, 1]] },
      final: 'gata',
    },
    {
      id: 'plina',
      titlu: { ro: 'nesingulară, dar nu superior Hessenberg', en: 'nonsingular, but not upper Hessenberg' },
      explicatie: {
        ro: 'Elementul h_31 = 2 nu este citit niciodată, deci nu poate fi ales pivot și nu este anulat. La pasul 2, liniile 2 și 3 se interschimbă doar de la coloana 2 încolo, așa că în grilă el rămâne pe poziția (3, 1). Matricea obținută nu este superior triunghiulară, iar rularea se termină fără niciun semnal. GPP, care citește toată coloana, triangularizează aceeași matrice.',
        en: 'The entry h_31 = 2 is never read, so it cannot be chosen as pivot and is not annihilated. At step 2, rows 2 and 3 are swapped only from column 2 on, so in the grid it stays in position (3, 1). The matrix obtained is not upper triangular, and the run ends without any signal. GPP, which reads the whole column, triangularizes the same matrix.',
      },
      valori: { H: [[2, 1, 1], [4, 3, 1], [2, 5, 4]] },
      final: 'altRezultat',
    },
    {
      id: 'singulara',
      titlu: { ro: 'matrice singulară', en: 'singular matrix' },
      explicatie: {
        ro: 'Linia 2 este dublul liniei 1. La pasul 1 cele două linii se interschimbă, iar după scădere linia 2 are doar zerouri; la pasul 2 ea coboară pe locul 3. GPP_HESS merge până la capăt, cu p = (2, 3), dar U iese cu u_33 = 0, deci singulară, iar un sistem Hx = b nu are soluție unică.',
        en: 'Row 2 is twice row 1. At step 1 the two rows are swapped, and after the subtraction row 2 has only zeros; at step 2 it moves down to place 3. GPP_HESS runs to the end, with p = (2, 3), but U comes out with u_33 = 0, hence singular, and a system Hx = b has no unique solution.',
      },
      valori: { H: [[1, 2, 3], [2, 4, 6], [0, 1, 1]] },
      final: 'gata',
    },
    {
      id: 'coloana-nula',
      titlu: { ro: 'singulară, cu o coloană nulă', en: 'singular, with a zero column' },
      explicatie: {
        ro: 'În prima coloană, h_11 și h_21 sunt amândouă 0, deci nu există niciun pivot nenul de adus: multiplicatorul ar fi 0 / 0, iar algoritmul se oprește la împărțire.',
        en: 'In the first column, h_11 and h_21 are both 0, so there is no nonzero pivot to bring up: the multiplier would be 0 / 0, and the algorithm stops at the division.',
      },
      valori: { H: [[0, 1, 1], [0, 1, 2], [0, 1, 3]] },
      final: 'eroare',
    },
    {
      id: 'aproape-singulara',
      titlu: { ro: 'nesingulară, foarte aproape de una singulară', en: 'nonsingular, very close to a singular one' },
      explicatie: {
        ro: 'În dublă precizie 1/3 se păstrează rotunjit, puțin mai mic, deci determinantul este −2⁻⁵⁴, nu 0. La pasul 1, scăderea lasă h_22 = 1/3 − 1/3 · 1 = 0, iar h_32 este 0 de la început, așa că la pasul 2 nu există un pivot nenul și algoritmul se oprește la împărțire. În calcul exact ar ajunge la capăt.',
        en: 'In double precision 1/3 is stored rounded, slightly smaller, so the determinant is −2⁻⁵⁴, not 0. At step 1 the subtraction leaves h_22 = 1/3 − 1/3 · 1 = 0, and h_32 is 0 from the start, so at step 2 there is no nonzero pivot and the algorithm stops at the division. In exact arithmetic it would run to the end.',
      },
      valori: { H: [[3, 1, 0], [1, 1 / 3, 1], [0, 0, 1]] },
      final: 'eroare',
    },
  ],
  iesiri: ['H', 'p'],

  cost: { ro: 'n² − 1 flopi, plus n − 1 comparații nenumărate ca flopi', en: 'n² − 1 flops, plus n − 1 comparisons not counted as flops' },
  estimare: (x) => x.forme.H[0] ** 2 - 1,

  forma: 'M_{n-1} P_{n-1} \\cdots M_1 P_1 H = U, \\qquad h_{ij} = 0 \\;\\; (i > j + 1)',
  etape: [
    {
      linii: [4, 6],
      tex: '|h_{p_k k}| = \\max(|h_{kk}|,\\, |h_{k+1,k}|)',
      text: { ro: 'pivotul se alege dintre h_kk și h_{k+1,k}; mai jos, coloana k are doar zerouri; la egalitate rămâne h_kk; p_k reține linia din care vine pivotul', en: 'the pivot is chosen between h_kk and h_{k+1,k}; further down, column k has only zeros; on a tie h_kk stays; p_k records the row the pivot comes from' },
      notiuni: ['pivot'],
    },
    {
      linii: [7, 8],
      tex: 'H \\leftarrow P_k H',
      text: { ro: 'dacă pivotul stă pe linia k + 1, ea se interschimbă cu linia k de la coloana k încolo; în primele k − 1 coloane amândouă liniile au deja zerouri (în grilă, acolo stă multiplicatorul pasului dinainte, care rămâne pe loc), deci matricea rămâne superior Hessenberg', en: 'if the pivot is in row k + 1, that row is swapped with row k from column k on; in the first k − 1 columns both rows already have zeros (in the grid, the multiplier of the previous step sits there and stays in place), so the matrix stays upper Hessenberg' },
      notiuni: ['permutare_elementara'],
      matrice: matricePk('H', 'p'),
    },
    {
      linii: [9, 9],
      tex: '\\mu_{k+1,k} = h_{k+1,k} / h_{kk}',
      text: { ro: 'singurul multiplicator al pasului k; după alegerea pivotului are modulul cel mult 1', en: 'the only multiplier of step k; once the pivot is chosen, its absolute value is at most 1' },
      notiuni: ['stabilitate'],
    },
    {
      linii: [10, 11],
      tex: 'H \\leftarrow M_k H',
      text: { ro: 'din linia k + 1 se scade linia pivotului înmulțită cu multiplicatorul; liniile de mai jos au deja zero în coloana k', en: 'the pivot row times the multiplier is subtracted from row k + 1; the rows further down already have a zero in column k' },
      notiuni: ['eliminare'],
      matrice: matriceMk('H', zero),
    },
  ],
  notiuni: ['hessenberg', 'indici', 'stabilitate_inversa'],

  legaturi: [
    {
      cu: 'GPP',
      fel: 'structura',
      schimbare: {
        ro: 'Căutarea pivotului devine o singură comparație, între h_kk și h_{k+1,k}, interschimbarea se face doar între două linii vecine, iar fiecare pas are un singur multiplicator și actualizează o singură linie.',
        en: 'The search for the pivot becomes a single comparison, between h_kk and h_{k+1,k}, the swap is made only between two neighbouring rows, and each step has a single multiplier and updates a single row.',
      },
      castig: {
        ro: 'Costul scade de la ≈ 2n³/3 la n² − 1 flopi și de la n(n − 1)/2 la n − 1 comparații, cu aceleași interschimbări, același U și aceiași multiplicatori. La n = 8 sunt 63 de flopi în loc de 308.',
        en: 'The cost drops from ≈ 2n³/3 to n² − 1 flops and from n(n − 1)/2 to n − 1 comparisons, with the same swaps, the same U and the same multipliers. For n = 8 there are 63 flops instead of 308.',
      },
      intrari: { H: 'A' },
    },
    {
      cu: 'GPPb',
      fel: 'caz',
      schimbare: {
        ro: 'Este cazul benzii cu r = 1 și q = n − 1, cu marginile scrise direct: pivotul se alege cu un test, nu cu o căutare, iar bucla interschimbării se parcurge doar când mută ceva.',
        en: 'It is the case of the band with r = 1 and q = n − 1, with the bounds written directly: the pivot is chosen with a test, not with a search, and the loop of the swap is run only when it moves something.',
      },
      castig: {
        ro: 'GPP_HESS nu câștigă niciun flop: pe o matrice superior Hessenberg, GPPb cu r = 1 și q = n − 1 face tot n² − 1 flopi și dă același rezultat. Pe una tridiagonală, GPPb cu r = q = 1 face doar 5n − 7 flopi, mai puțini de la n = 4 în sus.',
        en: 'GPP_HESS gains no flops: on an upper Hessenberg matrix, GPPb with r = 1 and q = n − 1 also takes n² − 1 flops and gives the same result. On a tridiagonal one, GPPb with r = q = 1 takes only 5n − 7 flops, fewer from n = 4 on.',
      },
      intrari: (v) => ({ A: v.H, r: 1, q: (v.H as number[][]).length - 1 }),
    },
  ],

  zerouri: { tablou: 'H', zero },
  vederi: factoriEliminare('H', 'p'),
  invariant,
  matriceRezultat: 'eliminare',

  numpy: [
    '# det(H) = (-1)^(numarul de interschimbari) * produsul diagonalei lui U; p are valorile din pseudocod, k sau k + 1',
    'semn = (-1) ** np.count_nonzero({p} != np.arange(1, len({p}) + 1))',
    'det = np.linalg.det(H)',
    'print("np.linalg.det(H) =", det)',
    '# fata de marimea determinantului, cand trece de 1',
    dif('semn * np.prod(np.diag({H})) / max(1, abs(det))', 'det / max(1, abs(det))'),
  ],
  verifica: (d) => {
    // U = M_{n-1} P_{n-1} ... M_1 P_1 H, cu P_k din p si M_k din singurul multiplicator al coloanei k
    const F = matrice(d, 'H', 'stare')
    const p = vector(d, 'p', 'stare')
    const n = F.n
    const T = matriceDin(liniiDin(matrice(d, 'H', 'intrari')))
    let mare = 0
    for (let k = 1; k < n; k++) {
      const mu = citeste(F, k + 1, k)
      mare = Math.max(mare, Math.abs(mu))
      for (let j = 1; j <= n; j++) {
        const a = citeste(T, k, j)
        scrie(T, citeste(T, p.d[k - 1], j), k, j)
        scrie(T, a, p.d[k - 1], j)
      }
      for (let j = 1; j <= n; j++) scrie(T, citeste(T, k + 1, j) - mu * citeste(T, k, j), k + 1, j)
    }
    return [
      reziduu({ ro: 'U față de M_(n-1) P_(n-1) ··· M_1 P_1 H', en: 'U against M_(n-1) P_(n-1) ··· M_1 P_1 H' }, superior(F, true), T),
      { text: { ro: 'cu cât trece peste 1 cel mai mare multiplicator în modul; după pivotarea parțială, cu 0', en: 'by how much the largest multiplier in absolute value exceeds 1; after partial pivoting, by 0' }, fel: 'reziduu', valoare: Math.max(0, mare - 1) },
    ]
  },
  teste: {
    cost: { intrari: (n, r) => ({ H: gen.cuNatura('hessenbergNesingulara', [n, n], r) }), ordin: 2, exact: true },
    invariant: { intrari: (r) => ({ H: gen.cuNatura('hessenbergNesingulara', [5, 5], r) }), pasi: 4 },
    stricat: ['h_{k+1,j} - μ_{k+1,k} h_kj', 'h_{k+1,j} + μ_{k+1,k} h_kj'],
  },
}

export default fisa

import { SINGULARA } from '../../contraexemple'
import { vectorDin } from '../../motor/valori'
import { rezolvareDirecta } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { fataDeSolve } from '../comun'
import type { Fisa } from '../fisa'
import * as gen from '../generatoare'
import { factoriCompleti } from './_completa'
import GPC from './GPC'

// deducerea si algoritmul sunt pe doua slide-uri cu acelasi titlu
const ALGORITM: Sursa = { doc: 'slide', curs: 'III', titlu: 'Rezolvarea sistemelor liniare utilizand GPC' }
const ALGORITMUL_GPC: Sursa = { doc: 'slide', curs: 'III', titlu: 'Eliminare gaussiana cu pivotare completa' }
const ALGORITMUL_UTRIS: Sursa = { doc: 'slide', curs: 'II', titlu: 'Rezolvarea sistemelor triunghiulare' }

const fisa: Fisa = {
  id: 'S_GPC',
  capitol: 'sisteme',
  grup: 'rezolvare',
  ordine: 40,
  fel: 'direct',
  problema: 'sistem',
  titlu: { ro: 'S_GPC, rezolvarea lui Ax = b cu GPC', en: 'S_GPC, solving Ax = b with GPC' },
  nume: { ro: 'S_GPC', en: 'S_GPC' },
  rezumat: { ro: 'x din Ax = b, cu pivotare completă', en: 'x from Ax = b, by complete pivoting' },
  descriere: {
    ro: 'Rezolvă Ax = b în patru pași: triangularizează A cu GPC, aplică aceleași interschimbări de linii și aceiași multiplicatori pe b, rezolvă sistemul superior triunghiular rămas prin substituție înapoi, apoi pune necunoscutele la loc. Ultimul pas este necesar pentru că fiecare interschimbare de coloane făcută de GPC a schimbat între ele două necunoscute: vectorul q spune care, iar interschimbările se desfac de la ultima spre prima.',
    en: 'Solves Ax = b in four steps: it triangularizes A with GPC, applies the same row swaps and the same multipliers to b, solves the remaining upper triangular system by back substitution, then puts the unknowns back in place. The last step is needed because every column swap made by GPC exchanged two unknowns: the vector q says which ones, and the swaps are undone from the last to the first.',
  },
  precizie: {
    ro: 'În dublă precizie, pentru A = [80000001 80000000; 80000000 79999999] și b = (160000001, 159999999), cu numărul de condiționare ≈ 2.6 · 10¹⁶, x iese ≈ (0, 2) și cu pivotare completă, deși soluția exactă este (1, 1). La o matrice singulară, rotunjirile pot lăsa ultimul pivot foarte mic în loc de 0, iar atunci algoritmul dă un x fără niciun semnal, deși sistemul nu are o soluție unică.',
    en: 'In double precision, for A = [80000001 80000000; 80000000 79999999] and b = (160000001, 159999999), with the condition number ≈ 2.6 · 10¹⁶, x comes out ≈ (0, 2) with complete pivoting too, although the exact solution is (1, 1). For a singular matrix, rounding can leave the last pivot very small instead of 0, and then the algorithm gives an x with no signal, although the system has no unique solution.',
  },
  alegere: {
    ro: 'Când se cere mai multă siguranță decât dă S_GPP: pentru x_1 + 10⁴x_2 = 10⁴, x_1 + x_2 = 2, cu 3 cifre, iese (1, 1), nu (0, 1). Altfel S_GPP face ≈ n²/2 comparații, nu ≈ n³/3.',
    en: 'When more safety is needed than S_GPP gives: for x_1 + 10⁴x_2 = 10⁴, x_1 + x_2 = 2, with 3 digits, (1, 1) comes out, not (0, 1). Otherwise S_GPP makes ≈ n²/2 comparisons, not ≈ n³/3.',
  },
  echivalent: [
    {
      apel: 'scipy.linalg.lapack.dgesc2(lu, b, ipiv, jpiv)',
      diferenta: {
        ro: 'Rezolvă sistemul pornind de la factorii lu, ipiv și jpiv dați de scipy.linalg.lapack.dgetc2(A), care pivotează și ea complet; face întâi toate interschimbările de linii pe b, apoi scăderile, pentru că acolo multiplicatorii au fost mutați odată cu liniile lor. Întoarce și numărul scale: când x ar putea depăși, rezolvă sistemul cu termenul liber înmulțit cu scale, cel mult 1.',
        en: 'It solves the system from the factors lu, ipiv and jpiv given by scipy.linalg.lapack.dgetc2(A), which also pivots completely; it first makes all the row swaps on b, then the subtractions, because there the multipliers were moved together with their rows. It returns the number scale as well: when x could overflow, it solves the system with the right-hand side multiplied by scale, at most 1.',
      },
    },
    {
      apel: 'numpy.linalg.solve(A, b)',
      diferenta: {
        ro: 'Rezolvă același sistem, dar cu pivotare parțială, ca S_GPP.',
        en: 'It solves the same system, but with partial pivoting, like S_GPP.',
      },
    },
  ],

  surse: [
    { ...ALGORITM, ce: 'pseudocod' },
    { ...ALGORITMUL_GPC, ce: 'teorie', pentru: { ro: 'Triangularizarea', en: 'The triangularization' } },
    { ...ALGORITMUL_UTRIS, ce: 'teorie', pentru: { ro: 'Substituția înapoi', en: 'Back substitution' } },
    { doc: 'carte', loc: 'Observația 2.2', ce: 'teorie', pentru: { ro: 'Ordinea necunoscutelor', en: 'The order of the unknowns' } },
    { doc: 'carte', loc: 'secțiunea 2.8', ce: 'teorie', pentru: { ro: 'Precizia și condiționarea', en: 'Accuracy and conditioning' } },
    { ...ALGORITM, ce: 'cost' },
  ],
  fataDeSursa: [
    {
      linii: [1, 2],
      text: {
        ro: 'În curs, apelul este [M, U, p, q] = GPC(A), cu multiplicatorii M separați de U. Aici GPC întoarce o singură matrice, cu U în triunghiul superior și multiplicatorii sub diagonală, de aceea prima linie, adăugată, spune că μ_ik se citește din ea.',
        en: 'In the course, the call is [M, U, p, q] = GPC(A), with the multipliers M separate from U. Here GPC returns a single matrix, with U in the upper triangle and the multipliers below the diagonal, which is why the first line, an added one, says that μ_ik is read from it.',
      },
    },
  ],

  sursa: `μ peste U
[U, p, q] ← GPC(A)    % sub diagonala lui U rămân multiplicatorii
pentru k = 1 : n-1
    b_k ↔ b_{p_k}
    pentru i = k+1 : n
        b_i ← b_i - μ_ik b_k
x ← UTRIS(U, b)
pentru k = n-1 : -1 : 1
    x_k ↔ x_{q_k}`,
  traduceri: { '% sub diagonala lui U rămân multiplicatorii': '% the multipliers stay below the diagonal of U' },
  variabile: {
    U: { ro: 'matricea întoarsă de GPC: factorul U în triunghiul superior, cu diagonala, iar sub ea multiplicatorii', en: 'the matrix returned by GPC: the factor U in the upper triangle, with the diagonal, and the multipliers below it' },
    p: GPC.variabile.p,
    q: GPC.variabile.q,
    x: { ro: 'soluția; după substituție are necunoscutele în ordinea dată de interschimbările de coloane, iar la sfârșit, în ordinea inițială', en: 'the solution; after the substitution it has the unknowns in the order given by the column swaps, and at the end in the original order' },
  },

  intrari: [
    { nume: 'A', tip: 'matrice', descriere: { ro: 'n × n', en: 'n × n' }, ipoteze: [{ natura: 'nesingulara', sursa: ALGORITM }] },
    { nume: 'b', tip: 'vector', descriere: { ro: 'lungime n', en: 'length n' }, dimensiune: ['A', 'linii'] },
  ],
  exemple: [
    {
      id: 'sistem-3x3',
      titlu: { ro: 'sistem 3 × 3 cu soluția (1, 2, 3)', en: '3 × 3 system with the solution (1, 2, 3)' },
      explicatie: {
        ro: 'GPC dă matricea [3 1 1; 2/3 5/3 −1/3; 1/3 −2/5 6/5], cu p = (1, 3) și q = (1, 3). Cu aceleași interschimbări de linii și aceiași multiplicatori, b devine (8, 13/3, 12/5), iar UTRIS dă (1, 3, 2). La pasul 2 GPC a schimbat între ele coloanele 2 și 3 (q_2 = 3), deci și necunoscutele x_2 și x_3; puse la loc, x = (1, 2, 3).',
        en: 'GPC gives the matrix [3 1 1; 2/3 5/3 −1/3; 1/3 −2/5 6/5], with p = (1, 3) and q = (1, 3). With the same row swaps and the same multipliers, b becomes (8, 13/3, 12/5), and UTRIS gives (1, 3, 2). At step 2 GPC swapped columns 2 and 3 (q_2 = 3), so also the unknowns x_2 and x_3; put back in place, x = (1, 2, 3).',
      },
      valori: { A: [[3, 1, 1], [2, 2, 0], [1, 0, 2]], b: [8, 6, 7] },
      final: 'gata',
    },
    {
      id: 'coeficient-mare-3-cifre',
      titlu: { ro: 'sistemul pe care S_GPP îl greșește, cu 3 cifre', en: 'the system that S_GPP gets wrong, with 3 digits' },
      explicatie: {
        ro: 'Prima ecuație este 10⁻⁴x_1 + x_2 = 1 înmulțită cu 10⁴. Cel mai mare element este 10⁴, în coloana 2: coloanele se schimbă între ele, iar multiplicatorul este 10⁻⁴. Cu 3 cifre, u_22 = 1 − 10⁻⁴ se rotunjește la 1, iar x iese (1, 1), aproape de soluția exactă, ≈ (1.0001, 0.9999). În coloana 1 amândouă elementele sunt 1, deci S_GPP nu schimbă ecuațiile între ele: 1 − 10⁴ și 2 − 10⁴ se rotunjesc amândouă la −10⁴, iar x iese (0, 1).',
        en: 'The first equation is 10⁻⁴x_1 + x_2 = 1 multiplied by 10⁴. The largest entry is 10⁴, in column 2: the columns are swapped, and the multiplier is 10⁻⁴. With 3 digits, u_22 = 1 − 10⁻⁴ is rounded to 1, and x comes out (1, 1), close to the exact solution, ≈ (1.0001, 0.9999). In column 1 both entries are 1, so S_GPP does not swap the equations: 1 − 10⁴ and 2 − 10⁴ are both rounded to −10⁴, and x comes out (0, 1).',
      },
      valori: { A: [[1, 10000], [1, 1]], b: [10000, 2] },
      cifre: 3,
      final: 'gata',
    },
    {
      id: 'rau-conditionata',
      titlu: { ro: 'rău condiționată: pivotarea completă nu ajută', en: 'ill conditioned: complete pivoting does not help' },
      explicatie: {
        ro: 'b este format din sumele liniilor, deci soluția exactă este (1, 1). Pivotul a_11 este deja cel mai mare element, așa că GPC nu schimbă nimic, iar x iese ≈ (0, 2), ca la S_GPP, cu reziduul calculat 0. De vină este numărul de condiționare, ≈ 2.6 · 10¹⁶ în norma ∞, nu alegerea pivotului.',
        en: 'b is made of the row sums, so the exact solution is (1, 1). The pivot a_11 is already the largest entry, so GPC swaps nothing, and x comes out ≈ (0, 2), as with S_GPP, with the computed residual 0. The cause is the condition number, ≈ 2.6 · 10¹⁶ in the ∞-norm, not the choice of the pivot.',
      },
      valori: { A: [[80000001, 80000000], [80000000, 79999999]], b: [160000001, 159999999] },
      final: 'gata',
    },
    {
      id: 'singulara',
      titlu: { ro: 'matrice singulară, cu rangul 2', en: 'singular matrix, of rank 2' },
      explicatie: {
        ro: 'Linia 2 este dublul liniei 1, deci A este singulară: GPC ajunge la capăt, dar cu u_33 = 0, iar UTRIS nu poate împărți la el. Sistemul nu are soluție unică: ecuația 2 este ecuația 1 înmulțită cu 2.',
        en: 'Row 2 is twice row 1, so A is singular: GPC runs to the end, but with u_33 = 0, and UTRIS cannot divide by it. The system has no unique solution: equation 2 is equation 1 multiplied by 2.',
      },
      valori: { A: SINGULARA, b: [1, 2, 3] },
      final: 'eroare',
    },
    {
      id: 'singulara-rotunjita',
      titlu: { ro: 'singulară, dar algoritmul nu se oprește', en: 'singular, but the algorithm does not stop' },
      explicatie: {
        ro: 'Ecuația 3 este suma primelor două, deci sistemul are o infinitate de soluții: (1 + 2t, 1 − 3t, 1 + t), pentru orice t. În calcul exact ultima ecuație ar rămâne 0 · y_3 = 0. În dublă precizie, rotunjirile lasă în ea u_33 ≈ −3.3 · 10⁻¹⁶ și termenul liber ≈ 2.2 · 10⁻¹⁶, iar raportul lor dă una dintre soluții, x ≈ (2.11, −0.667, 1.56), fără niciun semnal.',
        en: 'Equation 3 is the sum of the first two, so the system has infinitely many solutions: (1 + 2t, 1 − 3t, 1 + t), for any t. In exact arithmetic the last equation would be left 0 · y_3 = 0. In double precision, rounding leaves in it u_33 ≈ −3.3 · 10⁻¹⁶ and the right-hand side ≈ 2.2 · 10⁻¹⁶, and their ratio gives one of the solutions, x ≈ (2.11, −0.667, 1.56), with no signal.',
      },
      valori: { A: [[1, 1, 1], [1, 2, 4], [2, 3, 5]], b: [3, 7, 10] },
      final: 'gata',
    },
    {
      id: 'rang-1',
      titlu: { ro: 'singulară, cu rangul 1', en: 'singular, of rank 1' },
      explicatie: {
        ro: 'Liniile 2 și 3 sunt multipli ai liniei 1, deci după primul pas al lui GPC blocul rămas este nul. La pasul 2 nu mai există niciun pivot nenul, iar rularea se oprește chiar în GPC, înainte să se lucreze pe b.',
        en: 'Rows 2 and 3 are multiples of row 1, so after the first step of GPC the remaining block is zero. At step 2 there is no nonzero pivot left, and the run stops inside GPC itself, before any work on b.',
      },
      valori: { A: [[1, 2, 3], [2, 4, 6], [3, 6, 9]], b: [1, 2, 3] },
      final: 'eroare',
    },
  ],
  iesiri: ['x'],

  cost: {
    ro: 'n(n − 1)(4n + 1)/6 ≈ 2n³/3 flopi pentru triangularizare, plus 2n² − n pentru b și substituție; GPC mai face ≈ n³/3 comparații, nenumărate ca flopi',
    en: 'n(n − 1)(4n + 1)/6 ≈ 2n³/3 flops for the triangularization, plus 2n² − n for b and the substitution; GPC also makes ≈ n³/3 comparisons, not counted as flops',
  },
  estimare: ({ forme: { A: [n] } }) => (n * (n - 1) * (4 * n + 1)) / 6 + 2 * n * n - n,

  forma: 'Ax = b \\;\\Longleftrightarrow\\; Uy = M_{n-1} P_{n-1} \\cdots M_1 P_1\\, b, \\qquad x = Q_1 \\cdots Q_{n-1}\\, y',
  etape: [
    {
      linii: [2, 2],
      tex: 'M_{n-1} P_{n-1} \\cdots M_1 P_1\\, A\\, Q_1 \\cdots Q_{n-1} = U',
      text: {
        ro: 'triangularizarea cu pivotare completă, făcută de GPC; p reține interschimbările de linii, q pe cele de coloane',
        en: 'the triangularization with complete pivoting, done by GPC; p records the row swaps, q the column swaps',
      },
      notiuni: ['pivotare_completa'],
    },
    {
      linii: [3, 6],
      tex: 'b \\leftarrow M_k P_k\\, b, \\quad k = 1 : n-1',
      text: {
        ro: 'aceleași interschimbări de linii și aceiași multiplicatori se aplică lui b; termenul liber transformat se scrie peste b',
        en: 'the same row swaps and the same multipliers are applied to b; the transformed right-hand side overwrites b',
      },
      notiuni: ['parte_dreapta_multipla'],
    },
    {
      linii: [7, 7],
      tex: 'U y = b',
      text: {
        ro: 'sistemul superior triunghiular se rezolvă prin substituție înapoi (UTRIS); UTRIS citește doar triunghiul superior, iar soluția sistemului, y, are necunoscutele în ordinea dată de interschimbările de coloane',
        en: 'the upper triangular system is solved by back substitution (UTRIS); UTRIS reads only the upper triangle, and the solution of the system, y, has the unknowns in the order given by the column swaps',
      },
      notiuni: ['substitutie'],
    },
    {
      linii: [8, 9],
      tex: 'x = Q_1 Q_2 \\cdots Q_{n-1}\\, y',
      text: {
        ro: 'interschimbările de coloane se aplică lui y de la ultima spre prima; Q_(n−1) stă chiar lângă y, deci se aplică întâi, iar necunoscutele ajung în ordinea inițială',
        en: 'the column swaps are applied to y from the last to the first; Q_(n−1) stands right next to y, so it is applied first, and the unknowns get back to their original order',
      },
      notiuni: ['permutare_elementara'],
    },
  ],
  faze: [
    {
      linii: [1, 2],
      tex: 'PAQ = LU',
      text: { ro: 'triangularizarea cu pivotare completă (algoritmul GPC)', en: 'the triangularization with complete pivoting (algorithm GPC)' },
    },
    {
      linii: [3, 6],
      tex: 'b \\leftarrow M_{n-1} P_{n-1} \\cdots M_1 P_1\\, b',
      text: { ro: 'interschimbările de linii și multiplicatorii, pe termenul liber', en: 'the row swaps and the multipliers, on the right-hand side' },
    },
    {
      linii: [7, 7],
      tex: 'Uy = b',
      text: { ro: 'substituția înapoi (algoritmul UTRIS)', en: 'back substitution (algorithm UTRIS)' },
    },
    {
      linii: [8, 9],
      tex: 'x = Qy',
      text: { ro: 'necunoscutele, puse la loc cu vectorul q', en: 'the unknowns, put back in place with the vector q' },
    },
  ],
  notiuni: ['sistem_liniar', 'nesingulara', 'conditionare', 'stabilitate_inversa'],

  legaturi: [
    {
      cu: 'S_GPP',
      fel: 'metoda',
      schimbare: {
        ro: 'Triangularizează cu GPC în loc de GPP, deci schimbă între ele și necunoscute, nu doar ecuații. După substituție necunoscutele se pun la loc, cu vectorul q.',
        en: 'It triangularizes with GPC instead of GPP, so it swaps unknowns too, not only equations. After the substitution the unknowns are put back in place, with the vector q.',
      },
      castig: {
        ro: 'Flopii sunt aceiași, iar de la n = 3 în sus pivotarea completă din S_GPC ține, în calcul exact, creșterea elementelor sub o margine mai mică decât cea parțială din S_GPP; în schimb S_GPC cere ≈ n³/3 comparații, nu ≈ n²/2, vectorul q și reașezarea necunoscutelor. Pentru x_1 + 10⁴x_2 = 10⁴, x_1 + x_2 = 2, calculat cu 3 cifre, S_GPC dă (1, 1), iar S_GPP (0, 1); soluția exactă este ≈ (1.0001, 0.9999).',
        en: 'The flops are the same, and from n = 3 on the complete pivoting of S_GPC keeps, in exact arithmetic, the growth of the entries under a smaller bound than the partial pivoting of S_GPP; in exchange S_GPC needs ≈ n³/3 comparisons, not ≈ n²/2, the vector q and the reordering of the unknowns. For x_1 + 10⁴x_2 = 10⁴, x_1 + x_2 = 2, computed with 3 digits, S_GPC gives (1, 1), and S_GPP (0, 1); the exact solution is ≈ (1.0001, 0.9999).',
      },
    },
  ],

  vederi: [
    ...factoriCompleti('U', 'A'),
    {
      nume: 'y',
      text: {
        ro: 'soluția sistemului Uy = b, dată de UTRIS, cu necunoscutele în ordinea coloanelor lui AQ: x = Qy',
        en: 'the solution of the system Uy = b, given by UTRIS, with the unknowns in the order of the columns of AQ: x = Qy',
      },
      // prima valoare a lui x este cea intoarsa de apel, dinaintea interschimbarilor din ultima bucla
      calcul: (m) => (m.stare.x ? vectorDin(m.drum('x')[0]) : null),
    },
  ],
  conditionare: { matrice: 'A', exemple: ['D', 'T', 'H3'] },

  numpy: fataDeSolve('A', '{x}'),
  verifica: (d) => rezolvareDirecta(d),
  teste: {
    cost: { intrari: (n, r) => ({ A: gen.aleatoare(n, n, r), b: gen.vector(n, r) }), ordin: 3, exact: true },
    stricat: ['x_k ↔ x_{q_k}', 'x_k ↔ x_k'],
  },
}

export default fisa

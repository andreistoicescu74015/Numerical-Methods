import { rezolvareDirecta } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { fataDeSolve } from '../comun'
import { factorCrestere, factoriEliminare, invariantEliminare, matriceMk } from '../factori'
import type { Fisa } from '../fisa'
import * as gen from '../generatoare'
import { eliminare } from './_comun'

const PASII: Sursa = { doc: 'slide', curs: 'III', titlu: 'Rezolvarea sistemelor liniare utilizand G' }
const ALGORITMUL_G: Sursa = { doc: 'slide', curs: 'III', titlu: 'Triangularizare prin eliminare gaussiana' }
const ALGORITMUL_UTRIS: Sursa = { doc: 'slide', curs: 'II', titlu: 'Rezolvarea sistemelor triunghiulare' }
const SISTEM: Sursa = { doc: 'slide', curs: 'III', titlu: 'Sisteme liniare de ecuatii' }
const EXEMPLU: Sursa = { doc: 'slide', curs: 'III', titlu: 'Rezolvarea sistemelor liniare - exemplu 2' }
const STABILITATE: Sursa = { doc: 'carte', loc: 'secțiunea 2.8' }

const fisa: Fisa = {
  id: 'S_G',
  capitol: 'sisteme',
  grup: 'rezolvare',
  ordine: 10,
  fel: 'direct',
  problema: 'sistem',
  titlu: { ro: 'S_G, rezolvarea lui Ax = b cu G, fără pivotare', en: 'S_G, solving Ax = b with G, without pivoting' },
  nume: { ro: 'S_G', en: 'S_G' },
  rezumat: { ro: 'x din Ax = b, fără pivotare', en: 'x from Ax = b, without pivoting' },
  descriere: {
    ro: 'Rezolvă Ax = b în trei pași: triangularizează A cu algoritmul G, fără interschimbări de linii, aplică aceiași multiplicatori pe b, din care iese d, apoi rezolvă Ux = d prin substituție înapoi. Multiplicatorii și U se scriu peste A, iar d peste b.',
    en: 'Solves Ax = b in three steps: it triangularizes A with algorithm G, without row swaps, applies the same multipliers to b, which gives d, then solves Ux = d by back substitution. The multipliers and U overwrite A, and d overwrites b.',
  },
  precizie: {
    ro: 'Fără pivotare, un pivot mic față de elementele de sub el dă multiplicatori mari, iar la scădere numerele din liniile de dedesubt se pot pierde prin rotunjire: x poate ieși complet greșit, deși sistemul este bine condiționat, iar algoritmul ajunge la capăt. Pentru A = [δ 1; 1 1] și b = (1, 2), cu 3 cifre ajunge δ = 10⁻⁴, iar în dublă precizie, δ = 10⁻²⁰.',
    en: 'Without pivoting, a pivot that is small against the entries below it gives large multipliers, and at the subtraction the numbers in the rows below can be lost in rounding: x can come out completely wrong, although the system is well conditioned and the algorithm runs to the end. For A = [δ 1; 1 1] and b = (1, 2), with 3 digits δ = 10⁻⁴ is enough, and in double precision, δ = 10⁻²⁰.',
  },
  alegere: {
    ro: 'Când pe fiecare linie sau pe fiecare coloană a lui A, |a_jj| depășește suma modulelor celorlalte elemente: în calcul exact, |u_ij| este cel mult dublul celui mai mare |a_ij|, chiar și fără pivotare.',
    en: 'When in every row or in every column of A, |a_jj| exceeds the sum of the absolute values of the other entries: in exact arithmetic, |u_ij| is at most twice the largest |a_ij|, even without pivoting.',
  },

  surse: [
    { ...PASII, ce: 'teorie', pentru: { ro: 'Pașii', en: 'The steps' } },
    { ...ALGORITMUL_G, ce: 'teorie', pentru: { ro: 'Triangularizarea', en: 'The triangularization' } },
    { ...ALGORITMUL_UTRIS, ce: 'teorie', pentru: { ro: 'Substituția înapoi', en: 'Back substitution' } },
    { ...ALGORITMUL_G, ce: 'cost', pentru: { ro: 'Costul triangularizării', en: 'The cost of the triangularization' } },
  ],
  fataDeSursa: [
    {
      linii: [1, 15],
      text: {
        ro: 'Cursul dă pașii în cuvinte: algoritmul G, apoi d = Mb, apoi algoritmul UTRIS pentru perechea (U, d). Aici sunt scriși linie cu linie: liniile 2-7 sunt algoritmul G, liniile 8-10 aplică multiplicatorii pe b ca în S_GPP, fără interschimbări, iar liniile 11-15 sunt algoritmul UTRIS. Linia 1 declară că multiplicatorii și U stau peste A.',
        en: 'The course gives the steps in words: algorithm G, then d = Mb, then algorithm UTRIS for the pair (U, d). Here they are written line by line: lines 2-7 are algorithm G, lines 8-10 apply the multipliers to b as in S_GPP, without swaps, and lines 11-15 are algorithm UTRIS. Line 1 declares that the multipliers and U are stored over A.',
      },
    },
    {
      linii: [15, 15],
      greseala: {
        loc: PASII,
        scrie: {
          ro: 'La rezolvarea cu G, cursul scrie "observatie: A poate sa fie singulara!", apoi cere "sa chemam alg. UTRIS pentru perechea (U, d)".',
          en: 'For the solution with G, the course writes "observatie: A poate sa fie singulara!" (remark: A may be singular), then asks "sa chemam alg. UTRIS pentru perechea (U, d)" (to call algorithm UTRIS for the pair (U, d)).',
        },
        corect: {
          ro: 'Când A este singulară, iar A[1], ..., A[n−1] sunt nesingulare, triangularizarea ajunge la capăt cu u_nn = 0, iar UTRIS împarte la el: rezolvarea cere și A nesingulară.',
          en: 'When A is singular and A[1], ..., A[n−1] are nonsingular, the triangularization runs to the end with u_nn = 0, and UTRIS divides by it: solving the system also needs A nonsingular.',
        },
      },
    },
    {
      text: {
        ro: 'În curs, exemplul se calculează cu precizia mașinii 10⁻³: fracția 9998/9999 se păstrează și se rotunjește doar câtul, la 1. Aici fiecare operație se rotunjește la 3 cifre semnificative, deci −9999 și −9998 devin întâi −10000, iar câtul este tot 1. Cu 4 cifre, distanța de la 1 la următorul număr este chiar 10⁻³, dar câtul iese 0.9999, iar x_1 iese 1.',
        en: 'In the course the example is computed with the machine precision 10⁻³: the fraction 9998/9999 is kept and only the quotient is rounded, to 1. Here every operation is rounded to 3 significant digits, so −9999 and −9998 first become −10000, and the quotient is again 1. With 4 digits the distance from 1 to the next number is exactly 10⁻³, but the quotient comes out 0.9999 and x_1 comes out 1.',
      },
    },
  ],

  sursa: `μ, U peste A
pentru k = 1 : n-1
    pentru i = k+1 : n
        a_ik ← μ_ik = a_ik / a_kk
    pentru j = k+1 : n
        pentru i = k+1 : n
            a_ij ← a_ij - μ_ik a_kj
pentru k = 1 : n-1
    pentru i = k+1 : n
        b_i ← b_i - μ_ik b_k
x ← b
pentru i = n : -1 : 1
    pentru j = i+1 : n
        x_i ← x_i - u_ij x_j
    x_i ← x_i / u_ii`,
  variabile: {
    x: { ro: 'soluția; pornește ca o copie a lui d și se calculează de la ultima componentă la prima', en: 'the solution; it starts as a copy of d and is computed from the last component to the first' },
  },

  intrari: [
    {
      nume: 'A',
      tip: 'matrice',
      descriere: { ro: 'n × n', en: 'n × n' },
      ipoteze: [{ natura: 'nesingulara', sursa: SISTEM }, { natura: 'lider', sursa: PASII }],
      // generatorul ei da si A nesingulara
      aleator: 'lider',
    },
    { nume: 'b', tip: 'vector', descriere: { ro: 'lungime n', en: 'length n' }, dimensiune: ['A', 'linii'] },
  ],
  exemple: [
    {
      id: 'pivot-mic-3-cifre',
      titlu: { ro: 'pivotul 10⁻⁴, cu 3 cifre', en: 'the pivot 10⁻⁴, with 3 digits' },
      explicatie: {
        ro: 'Multiplicatorul este 10⁴. Cu 3 cifre, u_22 = 1 − 10⁴ și d_2 = 2 − 10⁴ ies amândouă −10⁴: numerele 1 și 2 din a doua ecuație se pierd. De aici x_2 = 1 și x_1 = (1 − 1)/10⁻⁴ = 0, deși soluția exactă este x_1 ≈ 1.0001, x_2 ≈ 0.9999.',
        en: 'The multiplier is 10⁴. With 3 digits, u_22 = 1 − 10⁴ and d_2 = 2 − 10⁴ both come out −10⁴: the numbers 1 and 2 of the second equation are lost. Hence x_2 = 1 and x_1 = (1 − 1)/10⁻⁴ = 0, although the exact solution is x_1 ≈ 1.0001, x_2 ≈ 0.9999.',
      },
      valori: { A: [[0.0001, 1], [1, 1]], b: [1, 2] },
      cifre: 3,
      sursa: EXEMPLU,
      final: 'altRezultat',
    },
    {
      id: 'pivot-mic-dubla-precizie',
      titlu: { ro: 'pivotul 10⁻⁴, în dublă precizie', en: 'the pivot 10⁻⁴, in double precision' },
      explicatie: {
        ro: 'Dubla precizie are aproximativ 16 cifre, deci u_22 = −9999 și d_2 = −9998 se păstrează, iar x iese ≈ (1.0001, 0.9999), corect. Pivotul mic se simte totuși la x_1 = (1 − x_2)/10⁻⁴: împărțirea la 10⁻⁴ mărește de 10⁴ ori eroarea de rotunjire a lui x_2, deci eroarea lui x_1 este ≈ 3 · 10⁻¹³, de aproximativ o mie de ori mai mare decât precizia mașinii.',
        en: 'Double precision has about 16 digits, so u_22 = −9999 and d_2 = −9998 are kept, and x comes out ≈ (1.0001, 0.9999), correct. The small pivot still shows at x_1 = (1 − x_2)/10⁻⁴: the division by 10⁻⁴ makes the rounding error of x_2 10⁴ times larger, so the error of x_1 is ≈ 3 · 10⁻¹³, about a thousand times larger than the machine precision.',
      },
      valori: { A: [[0.0001, 1], [1, 1]], b: [1, 2] },
      final: 'gata',
    },
    {
      id: 'pivot-nul',
      titlu: { ro: 'pivot nul', en: 'zero pivot' },
      explicatie: {
        ro: 'a_11 = 0, deci submatricea lider A[1] este singulară: algoritmul nu poate împărți la primul pivot, deși sistemul are soluție unică, x = (1, 1). S_GPP schimbă cele două ecuații între ele și o găsește.',
        en: 'a_11 = 0, so the leading submatrix A[1] is singular: the algorithm cannot divide by the first pivot, although the system has a unique solution, x = (1, 1). S_GPP swaps the two equations and finds it.',
      },
      valori: { A: [[0, 1], [1, 1]], b: [1, 2] },
      final: 'eroare',
    },
    {
      id: 'pivot-foarte-mic',
      titlu: { ro: 'pivotul 10⁻²⁰, în dublă precizie', en: 'the pivot 10⁻²⁰, in double precision' },
      explicatie: {
        ro: 'Multiplicatorul este 10²⁰, iar 1 − 10²⁰ și 2 − 10²⁰ se rotunjesc amândouă la −10²⁰ chiar și cu 16 cifre. x iese (0, 1), pe când soluția exactă diferă de (1, 1) cu aproximativ 10⁻²⁰.',
        en: 'The multiplier is 10²⁰, and 1 − 10²⁰ and 2 − 10²⁰ are both rounded to −10²⁰ even with 16 digits. x comes out (0, 1), while the exact solution differs from (1, 1) by about 10⁻²⁰.',
      },
      valori: { A: [[1e-20, 1], [1, 1]], b: [1, 2] },
      final: 'altRezultat',
    },
    {
      id: 'singulara',
      titlu: { ro: 'matrice singulară', en: 'singular matrix' },
      explicatie: {
        ro: 'A[1] = 1 este nesingulară, deci triangularizarea ajunge la capăt, dar linia 2 este dublul liniei 1 și iese u_22 = 0: substituția înapoi nu poate împărți la el. Sistemul nu are soluție unică: orice x cu x_1 + 2x_2 = 3 îl verifică.',
        en: 'A[1] = 1 is nonsingular, so the triangularization runs to the end, but row 2 is twice row 1 and u_22 = 0 comes out: back substitution cannot divide by it. The system has no unique solution: any x with x_1 + 2x_2 = 3 satisfies it.',
      },
      valori: { A: [[1, 2], [2, 4]], b: [3, 6] },
      final: 'eroare',
    },
  ],
  iesiri: ['x'],

  cost: { ro: '≈ 2n³/3 flopi pentru triangularizare, plus ≈ 2n² pentru b și substituție', en: '≈ 2n³/3 flops for the triangularization, plus ≈ 2n² for b and the substitution' },
  estimare: (x) => eliminare('A')(x) + 2 * x.forme.A[0] ** 2,

  forma: 'Ax = b \\;\\Longleftrightarrow\\; Ux = M_{n-1} \\cdots M_1\\, b',
  etape: [
    {
      linii: [2, 7],
      tex: 'M_{n-1} \\cdots M_1 A = U',
      text: { ro: 'triangularizarea fără pivotare, ca în algoritmul G', en: 'the triangularization without pivoting, as in algorithm G' },
      notiuni: ['eliminare', 'pivot'],
      matrice: matriceMk('A'),
    },
    {
      linii: [8, 10],
      tex: 'd = M_{n-1} \\cdots M_1\\, b',
      text: { ro: 'aceiași multiplicatori se aplică termenului liber; d se scrie peste b, ca în pseudocod', en: 'the same multipliers are applied to the right-hand side; d is written over b, as in the pseudocode' },
    },
    {
      linii: [11, 15],
      tex: 'U x = d',
      text: { ro: 'sistemul superior triunghiular se rezolvă prin substituție înapoi (UTRIS)', en: 'the upper triangular system is solved by back substitution (UTRIS)' },
      notiuni: ['substitutie'],
    },
  ],
  notiuni: ['sistem_liniar', 'stabilitate', 'rotunjire', 'conditionare'],

  // cu S_GPP: scrisa in fisa lui
  legaturi: [],

  vederi: factoriEliminare('A'),
  invariant: invariantEliminare('A', ALGORITMUL_G),
  urmarite: [factorCrestere('A', STABILITATE)],
  // dupa x ← b (linia 11) sistemul este U x = d, cu U in triunghiul superior al lui A
  ecuatie: { A: 'A', x: 'x', b: 'b', linie: 'i', deLaLinia: 11, triunghi: 'superior' },
  conditionare: { matrice: 'A', exemple: ['D', 'T', 'H3'] },

  numpy: fataDeSolve('A', '{x}'),
  verifica: (d) => rezolvareDirecta(d),
  teste: {
    cost: { intrari: (n, r) => ({ A: gen.dominanta(n, r), b: gen.vector(n, r) }), ordin: 3 },
    invariant: { intrari: (r) => ({ A: gen.cuNatura('lider', [5, 5], r), b: gen.nenul(5, r) }), pasi: 4 },
    stricat: ['a_ij - μ_ik a_kj', 'a_ij + μ_ik a_kj'],
  },
}

export default fisa

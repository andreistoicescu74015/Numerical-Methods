import { matrice, sistem, vector } from '../../motor/verificare'
import { fataDeSolve } from '../comun'
import * as gen from '../generatoare'
import type { Algoritm } from '../tipuri'
import { eliminare, LIDER } from './_comun'

const alg: Algoritm = {
  id: 'S_G',
  capitol: 'sisteme',
  grup: 'rezolvare',
  ordine: 10,
  fel: 'direct',
  notiuni: ['sistem_liniar', 'eliminare', 'pivot', 'stabilitate', 'substitutie'],
  titlu: { ro: 'S_G, rezolvarea lui Ax = b cu G, fără pivotare', en: 'S_G, solving Ax = b with G, without pivoting' },
  nume: { ro: 'S_G', en: 'S_G' },
  descriere: {
    ro: 'Rezolvă Ax = b în trei pași, ca S_GPP, dar fără pivotare: triangularizează A cu algoritmul G, aplică aceiași multiplicatori pe b (d = Mb), apoi rezolvă Ux = d prin substituție înapoi. Exemplul este cel din curs cu pivotul 10⁻⁴, calculat cu 3 cifre semnificative: iese x_1 = 0 în loc de 1.',
    en: 'Solves Ax = b in three steps, like S_GPP but without pivoting: it triangularizes A with algorithm G, applies the same multipliers to b (d = Mb), then solves Ux = d by back substitution. The example is the course one with the pivot 10⁻⁴, computed with 3 significant digits: it gives x_1 = 0 instead of 1.',
  },
  origine: 'slide',
  curs: {
    ro: 'Curs III, slide-ul "Rezolvarea sistemelor liniare utilizand G", care descrie pașii (d = Mb, apoi UTRIS) fără pseudocod; aici sunt scriși ca la S_GPP, fără interschimbări. Exemplul este de pe slide-ul "Rezolvarea sistemelor liniare - exemplu 2". Slide-ul presupune precizia mașinii 10⁻³ și rotunjește 9998/9999 la 1. Aici fiecare operație se rotunjește la 3 cifre semnificative, pentru că așa iese rezultatul de pe slide (drumul diferă puțin: slide-ul păstrează fracția 9998/9999 și rotunjește doar câtul, aici −9999 și −9998 se rotunjesc întâi la −10000); formula de pe slide-ul "Reprezentarea numerelor" (precizia de ordinul 10^-(t-1)) ar da 4 cifre, iar cu 4 cifre 9998/9999 iese 0.9999 și x_1 iese 1.',
    en: 'Course III, slide "Rezolvarea sistemelor liniare utilizand G", which describes the steps (d = Mb, then UTRIS) without pseudocode; here they are written as in S_GPP, without swaps. The example is from the slide "Rezolvarea sistemelor liniare - exemplu 2". The slide assumes the machine precision 10⁻³ and rounds 9998/9999 to 1. Here every operation is rounded to 3 significant digits, because that gives the result on the slide (the path differs a little: the slide keeps the fraction 9998/9999 and rounds only the quotient, here −9999 and −9998 are first rounded to −10000); the formula on the slide "Reprezentarea numerelor" (precision of order 10^-(t-1)) would give 4 digits, and with 4 digits 9998/9999 comes out as 0.9999 and x_1 as 1.',
  },
  cost: { ro: '≈ 2n³/3 flopi pentru triangularizare, plus ≈ 2n² pentru b și substituție', en: '≈ 2n³/3 flops for the triangularization, plus ≈ 2n² for b and the substitution' },
  estimare: (x) => eliminare('A')(x) + 2 * x.forme.A[0] ** 2,
  forma: 'Ax = b \\;\\Longleftrightarrow\\; Ux = M_{n-1} \\cdots M_1\\, b',
  etape: [
    {
      linii: [2, 7],
      tex: 'M_{n-1} \\cdots M_1 A = U',
      text: { ro: 'triangularizarea fără pivotare, ca în algoritmul G', en: 'the triangularization without pivoting, as in algorithm G' },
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
    },
  ],
  practic: {
    ro: 'Cu pivotare parțială (S_GPP), aceleași date și aceeași precizie dau x_1 = 1: panoul "Comparație" arată cele două rulări una lângă alta. Fără pivotare, pivotul mic dă un multiplicator mare (10⁴), iar rotunjirea la 3 cifre pierde informația din ecuații. Slide-ul de după exemplu propune remediul: strategiile de pivotare. În dublă precizie (aritmetica implicită a vizualizatorului, cu circa 16 cifre semnificative după cartea cursului) exemplul dă soluția corectă, pentru că 16 cifre ajung aici; un pivot mai mic ar strica și acolo rezultatul. Slide-ul observă că pentru G ajunge ca A[1], ..., A[n−1] să fie nesingulare, A putând fi chiar singulară; S_G are însă nevoie și de A nesingulară, altfel u_nn iese 0 și substituția înapoi nu poate împărți la el (contraexemplul "matrice singulară").',
    en: 'With partial pivoting (S_GPP), the same data and the same precision give x_1 = 1: the "Comparison" panel shows the two runs side by side. Without pivoting, the small pivot gives a large multiplier (10⁴), and rounding to 3 digits loses the information in the equations. The slide after the example proposes the remedy: pivoting strategies. In double precision (the default arithmetic of the visualizer, with about 16 significant digits according to the book of the course) the example gives the correct solution, because 16 digits are enough here; a smaller pivot would spoil the result there too. The slide remarks that G only needs A[1], ..., A[n−1] nonsingular, A itself may even be singular; S_G, however, also needs A nonsingular, otherwise u_nn comes out 0 and back substitution cannot divide by it (the counterexample "singular matrix").',
  },
  iesiri: ['x'],
  numpy: fataDeSolve('A', '{x}'),
  // dupa x ← b (linia 11) sistemul este U x = d, cu U in triunghiul superior al lui A
  ecuatie: { A: 'A', x: 'x', b: 'b', linie: 'i', deLaLinia: 11, triunghi: 'superior' },
  cifre: 3,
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
  intrari: [
    { nume: 'A', tip: 'matrice', exemplu: [[0.0001, 1], [1, 1]], descriere: LIDER, natura: 'lider' },
    { nume: 'b', tip: 'vector', exemplu: [1, 2], descriere: { ro: 'lungime n', en: 'length n' }, dimensiune: ['A', 'linii'] },
  ],
  invariant: 'eliminare',
  vederi: 'eliminare',
  conditionare: { matrice: 'A', exemple: ['D', 'T', 'H3'] },
  perechi: ['S_GPP'],
  contraexemple: [
    {
      titlu: { ro: 'pivot nul', en: 'zero pivot' },
      explicatie: {
        ro: 'a_11 = 0: fără pivotare, algoritmul nu poate împărți la primul pivot, deși sistemul are soluție unică. Cu S_GPP pe aceleași date, ecuațiile se schimbă între ele și rezolvarea merge.',
        en: 'a_11 = 0: without pivoting, the algorithm cannot divide by the first pivot, although the system has a unique solution. With S_GPP on the same data, the equations are swapped and the solve works.',
      },
      valori: { A: [[0, 1], [1, 1]], b: [1, 2] },
      final: 'eroare',
    },
    {
      titlu: { ro: 'matrice singulară', en: 'singular matrix' },
      explicatie: {
        ro: 'A[1] = 1 este nesingulară, deci G merge până la capăt, dar A este singulară (linia 2 este dublul liniei 1) și u_22 iese 0: substituția înapoi nu poate împărți la el. Slide-ul "Rezolvarea sistemelor liniare utilizand G" observă că pentru G matricea poate fi singulară; rezolvarea sistemului are nevoie și de A nesingulară.',
        en: 'A[1] = 1 is nonsingular, so G runs to the end, but A is singular (row 2 is twice row 1) and u_22 comes out 0: back substitution cannot divide by it. The slide "Rezolvarea sistemelor liniare utilizand G" remarks that for G the matrix may be singular; solving the system also needs A nonsingular.',
      },
      valori: { A: [[1, 2], [2, 4]], b: [3, 6] },
      final: 'eroare',
    },
  ],
  verifica: (d) => [sistem(matrice(d, 'A', 'intrari'), vector(d, 'x', 'stare'), vector(d, 'b', 'intrari'))],
  teste: {
    cost: { intrari: (n, r) => ({ A: gen.dominanta(n, r), b: gen.vector(n, r) }), ordin: 3 },
    invariant: { intrari: (r) => ({ A: gen.cuNatura('lider', [5, 5], r), b: gen.nenul(5, r) }), pasi: 4 },
  },
}

export default alg

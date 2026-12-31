import { matrice, sistem, vector } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { fataDeSolve } from '../comun'
import { invariantInapoi } from '../factori'
import type { Fisa } from '../fisa'
import * as gen from '../generatoare'

const FORMULA: Sursa = { doc: 'carte', loc: 'secțiunea 2.9' }

const fisa: Fisa = {
  id: 'UTRISb',
  capitol: 'elementare',
  grup: 'triunghiulare',
  ordine: 30,
  fel: 'direct',
  problema: 'sistemTriunghiular',
  titlu: { ro: 'UTRISb, substituție înapoi pentru matrice bandă', en: 'UTRISb, back substitution for banded matrices' },
  nume: { ro: 'UTRISb', en: 'UTRISb' },
  rezumat: { ro: 'soluția lui Ux = b, cu U superior triunghiulară bandă', en: 'the solution of Ux = b, with U upper triangular and banded' },
  descriere: {
    ro: 'Rezolvă Ux = b, de jos în sus, când U este superior triunghiulară bandă: deasupra diagonalei principale, doar primele q diagonale pot avea elemente nenule. În ecuația i apar cel mult necunoscutele x_i, x_(i+1), ..., x_(i+q), deci termenii u_ij x_j se scad doar până la j = min(i + q, n). Așa este U după algoritmul Gb, care păstrează lățimea q.',
    en: 'Solves Ux = b, from the bottom up, when U is upper triangular and banded: above the main diagonal, only the first q diagonals can hold nonzero entries. Equation i contains at most the unknowns x_i, x_(i+1), ..., x_(i+q), so the terms u_ij x_j are subtracted only up to j = min(i + q, n). This is how U is after algorithm Gb, which keeps the width q.',
  },
  echivalent: [
    {
      apel: 'scipy.linalg.solve_banded((0, q), D, b)',
      diferenta: {
        ro: 'Funcția primește în locul lui U un tablou D cu q + 1 linii, câte una pentru fiecare diagonală: u_ij stă în D[q + i − j, j], cu indicii numerotați de la 0.',
        en: 'Instead of U the function takes an array D with q + 1 rows, one for each diagonal: u_ij is stored in D[q + i − j, j], with indices numbered from 0.',
      },
    },
  ],

  surse: [
    { ...FORMULA, ce: 'teorie', pentru: { ro: 'Formula', en: 'The formula' } },
    { doc: 'slide', curs: 'II', titlu: 'Rezolvarea sistemelor triunghiulare', ce: 'teorie', pentru: { ro: 'UTRIS, algoritmul de bază', en: 'UTRIS, the base algorithm' } },
    { doc: 'carte', loc: 'Problema 1.24', ce: 'problema' },
  ],
  fataDeSursa: [
    {
      text: {
        ro: 'Pentru U, cartea cursului dă doar formula, x_i = (d_i − Σ u_ij x_j) / u_ii, cu suma de la j = i + 1 la min(i + q, n). Pseudocod are numai pentru cazul pereche, sistemul inferior triunghiular bandă: LTRIS, cu bucla pe j pornită de la max(1, i − p), p fiind lățimea benzii. Cel de aici este scris după formulă, în forma lui UTRIS; termenul liber se numește b, nu d.',
        en: 'For U, the course book gives only the formula, x_i = (d_i − Σ u_ij x_j) / u_ii, with the sum from j = i + 1 to min(i + q, n). It has pseudocode only for the mirror case, the lower triangular banded system: LTRIS, with the loop over j starting from max(1, i − p), p being the width of the band. The one here is written after the formula, in the form of UTRIS; the right-hand side is called b, not d.',
      },
    },
    {
      linii: [3, 3],
      text: {
        ro: 'Singura linie care diferă de algoritmul UTRIS din curs: acolo bucla pe j merge până la n.',
        en: 'The only line that differs from algorithm UTRIS in the course: there the loop over j goes up to n.',
      },
    },
  ],

  sursa: `x ← b
pentru i = n : -1 : 1
    pentru j = i+1 : min(i+q, n)
        x_i ← x_i - u_ij x_j
    x_i ← x_i / u_ii`,
  variabile: {
    x: { ro: 'soluția sistemului; până la pasul i, x_i ține b_i', en: 'the solution of the system; until step i, x_i holds b_i' },
  },

  intrari: [
    {
      nume: 'U',
      tip: 'matrice',
      descriere: { ro: 'n × n, cu lățimea superioară q', en: 'n × n, with upper width q' },
      ipoteze: [{ natura: 'superior', sursa: FORMULA }, { natura: 'diagonalaNenula', sursa: { doc: 'carte', loc: 'secțiunea 1.9' } }, { natura: 'banda', sursa: FORMULA }],
      aleator: 'superiorBanda',
      latimi: [0, 'q'],
    },
    { nume: 'b', tip: 'vector', descriere: { ro: 'lungime n, termenul liber', en: 'length n, the right-hand side' }, dimensiune: ['U', 'linii'] },
    { nume: 'q', tip: 'scalar', descriere: { ro: 'lățimea superioară a benzii: deasupra diagonalei principale, doar primele q diagonale pot avea elemente nenule (u_ij = 0 pentru j − i > q)', en: 'the upper width of the band: above the main diagonal, only the first q diagonals can hold nonzero entries (u_ij = 0 for j − i > q)' }, ipoteze: [{ natura: 'latime' }], cu: 'U' },
  ],
  exemple: [
    {
      id: 'bidiagonala',
      titlu: { ro: 'o diagonală deasupra celei principale', en: 'one diagonal above the main one' },
      explicatie: {
        ro: 'Cu q = 1, fiecare ecuație în afară de ultima are două necunoscute. De jos în sus ies x_5 = 1, apoi x_4 = 2 − 1 = 1, x_3 = 1, x_2 = 1 și x_1 = (3 − 1)/2 = 1. Se fac 13 flopi; UTRIS face 25 pe același sistem.',
        en: 'With q = 1, every equation but the last has two unknowns. From the bottom up, x_5 = 1, then x_4 = 2 − 1 = 1, x_3 = 1, x_2 = 1 and x_1 = (3 − 1)/2 = 1. This takes 13 flops; UTRIS takes 25 on the same system.',
      },
      valori: { U: [[2, 1, 0, 0, 0], [0, 1, 1, 0, 0], [0, 0, 1, 1, 0], [0, 0, 0, 1, 1], [0, 0, 0, 0, 1]], b: [3, 2, 2, 2, 1], q: 1 },
      final: 'gata',
    },
    {
      id: 'zero-pe-diagonala',
      titlu: { ro: 'element nul pe diagonală', en: 'zero diagonal entry' },
      explicatie: {
        ro: 'u_22 = 0, deci U este singulară. Cu x_3 = 1, a doua ecuație rămâne 0 · x_2 = 0: ea nu mai conține necunoscuta x_2, iar algoritmul se oprește la împărțirea la u_22.',
        en: 'u_22 = 0, so U is singular. With x_3 = 1, the second equation becomes 0 · x_2 = 0: it no longer contains the unknown x_2, and the algorithm stops at the division by u_22.',
      },
      valori: { U: [[1, 1, 0], [0, 0, 1], [0, 0, 1]], b: [2, 1, 1], q: 1 },
      final: 'eroare',
    },
    {
      id: 'element-in-afara-benzii',
      titlu: { ro: 'element nenul deasupra benzii', en: 'nonzero entry above the band' },
      explicatie: {
        ro: 'u_13 = 1 este în afara benzii cu q = 1, deci nu este citit niciodată. Iese x = (2, 1, 1), iar soluția sistemului scris este (1, 1, 1), pe care algoritmul o dă pentru q = 2. El ajunge la capăt fără niciun semnal; greșeala se vede în reziduul relativ ‖b − Ux‖∞ / ‖b‖∞, 1/3 în loc de 0.',
        en: 'u_13 = 1 is outside the band with q = 1, so it is never read. The result is x = (2, 1, 1), while the solution of the system as written is (1, 1, 1), which the algorithm gives for q = 2. It reaches the end with no signal; the error shows in the relative residual ‖b − Ux‖∞ / ‖b‖∞, 1/3 instead of 0.',
      },
      valori: { U: [[1, 1, 1], [0, 1, 1], [0, 0, 1]], b: [3, 2, 1], q: 1 },
      final: 'altRezultat',
    },
    {
      id: 'element-sub-diagonala',
      titlu: { ro: 'element nenul sub diagonală', en: 'nonzero entry below the diagonal' },
      explicatie: {
        ro: 'u_21 = 1 nu este citit niciodată. Iese x = (1, 1, 1), iar soluția sistemului scris este (2, 0, 1). Algoritmul ajunge la capăt fără niciun semnal; greșeala se vede în reziduul relativ ‖b − Ux‖∞ / ‖b‖∞, 1/3 în loc de 0.',
        en: 'u_21 = 1 is never read. The result is x = (1, 1, 1), while the solution of the system as written is (2, 0, 1). The algorithm reaches the end with no signal; the error shows in the relative residual ‖b − Ux‖∞ / ‖b‖∞, 1/3 instead of 0.',
      },
      valori: { U: [[1, 1, 0], [1, 2, 1], [0, 0, 1]], b: [2, 3, 1], q: 1 },
      final: 'altRezultat',
    },
  ],
  iesiri: ['x'],

  cost: { ro: 'n(2q + 1) − q(q + 1) flopi; ≈ n(2q + 1) când q este mult mai mic decât n', en: 'n(2q + 1) − q(q + 1) flops; ≈ n(2q + 1) when q is much smaller than n' },
  // suma pe linii da formula din `cost` pentru q intre 0 si n - 1 si ramane exacta si cand q este mai mare
  estimare: (x) => {
    const n = x.forme.U[0]
    let s = 0
    for (let i = 1; i <= n; i++) s += 2 * Math.min(x.scalari.q, n - i) + 1
    return s
  },

  forma: 'U x = b, \\qquad u_{ij} = 0 \\;\\; (j - i > q)',
  etape: [
    {
      linii: [1, 1],
      tex: 'x \\leftarrow b',
      text: { ro: 'x pornește ca o copie a lui b, care rămâne neschimbat', en: 'x starts as a copy of b, which stays unchanged' },
    },
    {
      linii: [3, 4],
      tex: 'x_i \\leftarrow b_i - U(i,\\, i+1\\!:\\!\\min(i+q, n))\\; x(i+1\\!:\\!\\min(i+q, n))',
      text: { ro: 'din b_i se scad doar cele q necunoscute de după i, înmulțite cu elementele liniei i; la ultimele q linii sunt mai puține', en: 'only the q unknowns after i, times the entries of row i, are subtracted from b_i; at the last q rows there are fewer' },
      notiuni: ['substitutie'],
    },
    {
      linii: [5, 5],
      tex: 'x_i \\leftarrow x_i / u_{ii}',
      text: { ro: 'împărțirea la elementul diagonal dă necunoscuta i', en: 'dividing by the diagonal entry gives unknown i' },
    },
  ],
  notiuni: ['banda', 'triunghiulara', 'flop'],

  legaturi: [
    {
      cu: 'UTRIS',
      fel: 'structura',
      schimbare: {
        ro: 'Bucla pe j se oprește la min(i + q, n), nu la n: elementele liniei i de după coloana i + q sunt 0 și nu se mai citesc.',
        en: 'The loop over j stops at min(i + q, n), not at n: the entries of row i after column i + q are 0 and are no longer read.',
      },
      castig: {
        ro: 'Pentru q mult mai mic decât n, costul scade de la n² la ≈ n(2q + 1) flopi; pentru q = 1 este 3n − 2. Când r și q sunt mult mai mici decât n, un sistem Ax = b cu A nesingulară, bandă de lățimi r și q, pe care Gb merge până la capăt, se rezolvă mult mai ieftin decât cu S_GPP: Gb, apoi aceiași multiplicatori aplicați lui b, apoi UTRISb fac împreună cel mult n(2rq + 3r + 2q + 1) flopi, față de ≈ 2n³/3. Gb nu pivotează însă, deci un pivot mic față de elementele de sub el poate da un x greșit pe un sistem pe care S_GPP îl rezolvă bine.',
        en: 'For q much smaller than n, the cost drops from n² to ≈ n(2q + 1) flops; for q = 1 it is 3n − 2. When r and q are much smaller than n, a system Ax = b with A nonsingular, banded with widths r and q, on which Gb runs to the end, is solved much more cheaply than with S_GPP: Gb, then the same multipliers applied to b, then UTRISb take together at most n(2rq + 3r + 2q + 1) flops, against ≈ 2n³/3. Gb does not pivot, though, so a pivot that is small against the entries below it can give a wrong x on a system that S_GPP solves well.',
      },
    },
  ],

  zerouri: { tablou: 'U', zero: (i, j, s) => i > j || j - i > s.q },
  invariant: invariantInapoi('U', 'x', 'b', FORMULA, 'q'),
  ecuatie: { A: 'U', x: 'x', b: 'b', linie: 'i' },
  conditionare: { matrice: 'U', citit: 'bandaSuperioara', exemple: ['D'] },

  numpy: fataDeSolve('U', '{x}'),
  verifica: (d) => [sistem(matrice(d, 'U', 'intrari'), vector(d, 'x', 'stare'), vector(d, 'b', 'intrari'), 'U')],
  teste: {
    // pe o banda de latime fixa costul creste liniar cu n
    cost: { intrari: (n, r) => ({ U: gen.superioara(gen.banda(n, 0, 2, r), false), b: gen.vector(n, r), q: 2 }), ordin: 1, exact: true },
    invariant: { intrari: (r) => ({ U: gen.cuNatura('superiorBanda', [5, 5], r, [0, 1]), b: gen.nenul(5, r), q: 1 }), pasi: 5 },
    stricat: ['min(i+q, n)', 'min(i+q-1, n)'],
  },
}

export default fisa

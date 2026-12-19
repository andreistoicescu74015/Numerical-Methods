import { matrice, sistem, vector } from '../../motor/verificare'
import { fataDeSolve } from '../comun'
import * as gen from '../generatoare'
import type { Algoritm } from '../tipuri'

const alg: Algoritm = {
  id: 'UTRISb',
  capitol: 'elementare',
  grup: 'triunghiulare',
  ordine: 30,
  fel: 'direct',
  notiuni: ['banda', 'triunghiulara', 'substitutie'],
  titlu: { ro: 'UTRISb, substituție înapoi pentru matrice bandă', en: 'UTRISb, back substitution for banded matrices' },
  nume: { ro: 'UTRISb', en: 'UTRISb' },
  descriere: {
    ro: 'UTRIS pentru o matrice superior triunghiulară bandă, cu q diagonale nenule deasupra diagonalei principale, cum o lasă Gb: în ecuația i apar doar necunoscutele x_(i+1), ..., x_(i+q), deci suma se oprește la min(i + q, n).',
    en: 'UTRIS for an upper triangular banded matrix, with q nonzero diagonals above the main one, as Gb leaves it: equation i contains only the unknowns x_(i+1), ..., x_(i+q), so the sum stops at min(i + q, n).',
  },
  origine: 'carte',
  curs: {
    ro: 'Cartea cursului, secțiunea 2.9 "Sisteme bandă": după Gb, "adaptarea UTRIS la acest caz este imediată", cu formula x_i = (d_i − Σ u_ij x_j)/u_ii pentru j = i+1 : min(i+q, n). Pseudocodul este UTRIS din cursul II cu această limită.',
    en: 'The book of the course, section 2.9 "Sisteme bandă": after Gb, adapting UTRIS to this case is called immediate, with the formula x_i = (d_i − Σ u_ij x_j)/u_ii for j = i+1 : min(i+q, n). The pseudocode is UTRIS of course II with this bound.',
  },
  cost: { ro: 'Σ (2 min(q, n − i) + 1) flopi ≈ n(2q + 1), față de n² la UTRIS', en: 'Σ (2 min(q, n − i) + 1) flops ≈ n(2q + 1), against n² for UTRIS' },
  estimare: (x) => {
    const n = x.forme.U[0]
    let s = 0
    for (let i = 1; i <= n; i++) s += 2 * Math.min(x.scalari.q, n - i) + 1
    return s
  },
  forma: 'U x = b, \\qquad u_{ij} = 0 \\;\\text{pentru}\\; j - i > q',
  etape: [
    {
      linii: [3, 4],
      tex: 'x_i \\leftarrow b_i - U(i,\\, i+1\\!:\\!\\min(i+q, n))\\; x(i+1\\!:\\!\\min(i+q, n))',
      text: { ro: 'din b_i se scad doar cele q necunoscute de după i', en: 'only the q unknowns after i are subtracted from b_i' },
    },
    {
      linii: [5, 5],
      tex: 'x_i \\leftarrow x_i / u_{ii}',
      text: { ro: 'împărțirea la elementul diagonal dă necunoscuta i', en: 'dividing by the diagonal entry gives unknown i' },
    },
  ],
  practic: {
    ro: 'Pentru q = 1 (o matrice bidiagonală) costul este ≈ 3n în loc de n². Împreună cu Gb și cu aceiași multiplicatori aplicați pe b, rezolvă Ax = b pentru o matrice bandă cu mult mai puține operații decât S_GPP.',
    en: 'For q = 1 (a bidiagonal matrix) the cost is ≈ 3n instead of n². Together with Gb and the same multipliers applied to b, it solves Ax = b for a banded matrix with far fewer operations than S_GPP.',
  },
  iesiri: ['x'],
  numpy: fataDeSolve('U', '{x}'),
  ecuatie: { A: 'U', x: 'x', b: 'b', linie: 'i' },
  varianta: { baza: 'UTRIS' },
  zerouri: { tablou: 'U', zero: (i, j, s) => i > j || j - i > s.q },
  sursa: `x ← b
pentru i = n : -1 : 1
    pentru j = i+1 : min(i+q, n)
        x_i ← x_i - u_ij x_j
    x_i ← x_i / u_ii`,
  intrari: [
    {
      nume: 'U',
      tip: 'matrice',
      exemplu: [[2, 1, 0, 0, 0], [0, 1, 1, 0, 0], [0, 0, 1, 1, 0], [0, 0, 0, 1, 1], [0, 0, 0, 0, 1]],
      descriere: { ro: 'n × n, superior triunghiulară, bandă cu q diagonale deasupra diagonalei, cu diagonala nenulă', en: 'n × n, upper triangular, banded with q diagonals above the main one, with a nonzero diagonal' },
      natura: 'superiorBanda',
      latimi: [0, 'q'],
    },
    { nume: 'b', tip: 'vector', exemplu: [3, 2, 2, 2, 1], descriere: { ro: 'lungime n', en: 'length n' }, dimensiune: ['U', 'linii'] },
    { nume: 'q', tip: 'scalar', exemplu: 1, descriere: { ro: 'câte diagonale nenule sunt deasupra diagonalei principale', en: 'how many nonzero diagonals lie above the main diagonal' }, natura: 'latime', cu: 'U' },
  ],
  invariant: 'inapoi',
  conditionare: { matrice: 'U', citit: 'bandaSuperioara', exemple: ['D'] },
  perechi: ['UTRIS'],
  perecheCost: {
    cu: 'UTRIS',
    nota: {
      ro: 'A doua serie: {1} pe aceiași U și b. Cartea cursului (secțiunea 2.9) adaptează UTRIS la bandă oprind suma la min(i + q, n); numărat pe pseudocod, costul este Σ (2 min(q, n − i) + 1) ≈ n(2q + 1) flopi, față de n². Raportul din tabel este costul numărat al lui {0} împărțit la cel al lui {1}, cu q curent.',
      en: 'The second series: {1} on the same U and b. The book of the course (section 2.9) adapts UTRIS to the band by stopping the sum at min(i + q, n); counted on the pseudocode, the cost is Σ (2 min(q, n − i) + 1) ≈ n(2q + 1) flops, against n². The ratio in the table is the counted cost of {0} divided by that of {1}, with the current q.',
    },
  },
  contraexemple: [
    {
      titlu: { ro: 'element nul pe diagonală', en: 'zero diagonal entry' },
      explicatie: {
        ro: 'u_22 = 0: U este singulară, iar împărțirea la u_22 nu se poate face.',
        en: 'u_22 = 0: U is singular, and the division by u_22 cannot be done.',
      },
      valori: { U: [[1, 1, 0], [0, 0, 1], [0, 0, 1]], b: [2, 1, 1], q: 1 },
      final: 'eroare',
    },
  ],
  verifica: (d) => [sistem(matrice(d, 'U', 'intrari'), vector(d, 'x', 'stare'), vector(d, 'b', 'intrari'), 'U')],
  teste: {
    // pe o banda de latime fixa costul creste liniar cu n
    cost: { intrari: (n, r) => ({ U: gen.superioara(gen.banda(n, 0, 2, r), false), b: gen.vector(n, r), q: 2 }), ordin: 1, exact: true },
    invariant: { intrari: (r) => ({ U: gen.cuNatura('superiorBanda', [5, 5], r, [0, 1]), b: gen.nenul(5, r), q: 1 }), pasi: 5 },
  },
}

export default alg

import { SINGULARA } from '../../contraexemple'
import { matrice, sistem, vector } from '../../motor/verificare'
import { fataDeSolve } from '../comun'
import * as gen from '../generatoare'
import type { Algoritm } from '../tipuri'
import { eliminare, ETAPE_GPP, SURSA_GPP } from './_comun'

const alg: Algoritm = {
  id: 'S_GPP',
  capitol: 'sisteme',
  grup: 'rezolvare',
  ordine: 20,
  fel: 'direct',
  notiuni: ['sistem_liniar', 'eliminare', 'pivot', 'substitutie', 'conditionare'],
  titlu: { ro: 'S_GPP, rezolvarea lui Ax = b cu GPP', en: 'S_GPP, solving Ax = b with GPP' },
  nume: { ro: 'S_GPP', en: 'S_GPP' },
  descriere: {
    ro: 'Rezolvă Ax = b în trei pași: triangularizează A cu GPP, aplică aceleași interschimbări și aceiași multiplicatori pe b, apoi rezolvă sistemul superior triunghiular rămas prin substituție înapoi.',
    en: 'Solves Ax = b in three steps: it triangularizes A with GPP, applies the same swaps and the same multipliers to b, then solves the remaining upper triangular system by back substitution.',
  },
  origine: 'slide',
  curs: {
    ro: 'Curs III, slide-ul "Rezolvarea sistemelor liniare utilizand GPP", Algoritmul S_GPP. Slide-ul apelează GPP și UTRIS; aici pașii lor sunt scriși desfășurat, ca fiecare celulă atinsă să se vadă în urmă. În modul "pseudocod propriu" slide-ul se poate scrie și cu apeluri: [U, p] ← GPP(A), pașii pe b, apoi x ← UTRIS(U, b).',
    en: 'Course III, slide "Rezolvarea sistemelor liniare utilizand GPP", Algorithm S_GPP. The slide calls GPP and UTRIS; here their steps are written out, so that every cell touched shows in the trace. In the "your own pseudocode" mode the slide can also be written with calls: [U, p] ← GPP(A), the steps on b, then x ← UTRIS(U, b).',
  },
  cost: { ro: '≈ 2n³/3 flopi pentru triangularizare, plus ≈ 2n² pentru b și substituție', en: '≈ 2n³/3 flops for the triangularization, plus ≈ 2n² for b and the substitution' },
  estimare: (x) => eliminare('A')(x) + 2 * x.forme.A[0] ** 2,
  forma: 'Ax = b \\;\\Longleftrightarrow\\; Ux = M_{n-1} P_{n-1} \\cdots M_1 P_1\\, b',
  etape: [
    ...ETAPE_GPP,
    {
      linii: [13, 16],
      tex: 'b \\leftarrow M_k P_k\\, b, \\quad k = 1 : n-1',
      text: { ro: 'aceleași interschimbări și aceiași multiplicatori se aplică termenului liber', en: 'the same swaps and the same multipliers are applied to the right-hand side' },
    },
    {
      linii: [17, 21],
      tex: 'U x = b',
      text: { ro: 'sistemul superior triunghiular rămas se rezolvă prin substituție înapoi (UTRIS)', en: 'the remaining upper triangular system is solved by back substitution (UTRIS)' },
    },
  ],
  practic: {
    ro: 'Efortul principal este triangularizarea. Pentru mai multe sisteme cu aceeași matrice, ea se face o singură dată și se refac doar pașii pe b. Un reziduu ‖Ax − b‖ mic nu garantează un x precis: cartea cursului notează că testul "reziduul este mic" este valid doar dacă A este bine condiționată. numpy.linalg.solve(A, b) rezolvă sistemul tot prin eliminare cu pivotare parțială.',
    en: 'The main effort is the triangularization. For several systems with the same matrix it is done once, and only the steps on b are redone. A small residual ‖Ax − b‖ does not guarantee an accurate x: the book of the course notes that the "small residual" test is valid only when A is well conditioned. numpy.linalg.solve(A, b) also solves the system by elimination with partial pivoting.',
  },
  iesiri: ['x'],
  numpy: fataDeSolve('A', '{x}'),
  // dupa x ← b (linia 17) sistemul este U x = d, cu U in triunghiul superior al lui A
  ecuatie: { A: 'A', x: 'x', b: 'b', linie: 'i', deLaLinia: 17, triunghi: 'superior' },
  sursa: `μ, U peste A
fie p[n-1]
${SURSA_GPP}
pentru k = 1 : n-1
    b_k ↔ b_{p_k}
    pentru i = k+1 : n
        b_i ← b_i - μ_ik b_k
x ← b
pentru i = n : -1 : 1
    pentru j = i+1 : n
        x_i ← x_i - u_ij x_j
    x_i ← x_i / u_ii`,
  intrari: [
    { nume: 'A', tip: 'matrice', exemplu: [[1, 2, 1], [2, 1, 2], [1, 1, 2]], descriere: { ro: 'n × n, nesingulară', en: 'n × n, nonsingular' }, natura: 'nesingulara' },
    { nume: 'b', tip: 'vector', exemplu: [4, 5, 4], descriere: { ro: 'lungime n', en: 'length n' }, dimensiune: ['A', 'linii'] },
  ],
  invariant: 'eliminarePP',
  vederi: 'eliminarePP',
  conditionare: { matrice: 'A', exemple: ['D', 'T', 'H3'] },
  perechi: ['S_G'],
  contraexemple: [
    {
      titlu: { ro: 'matrice singulară', en: 'singular matrix' },
      explicatie: {
        ro: 'A este singulară, deci U iese cu u_33 = 0 și substituția înapoi nu poate împărți la el. Algoritmul S_GPP cere A nesingulară.',
        en: 'A is singular, so U comes out with u_33 = 0 and back substitution cannot divide by it. Algorithm S_GPP needs A nonsingular.',
      },
      valori: { A: SINGULARA, b: [1, 2, 3] },
      final: 'eroare',
    },
  ],
  verifica: (d) => [sistem(matrice(d, 'A', 'intrari'), vector(d, 'x', 'stare'), vector(d, 'b', 'intrari'))],
  teste: {
    cost: { intrari: (n, r) => ({ A: gen.aleatoare(n, n, r), b: gen.vector(n, r) }), ordin: 3 },
    invariant: { intrari: (r) => ({ A: gen.cuNatura('nesingulara', [5, 5], r), b: gen.nenul(5, r) }), pasi: 4 },
  },
}

export default alg

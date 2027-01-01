import { rezolvareDirecta } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { fataDeSolve } from '../comun'
import { factoriEliminare } from '../factori'
import type { Fisa } from '../fisa'
import * as gen from '../generatoare'

const PROBLEMA: Sursa = { doc: 'seminar', nr: 2, loc: 'Problema 2.3' }
const ALGORITMUL_S_GPP: Sursa = { doc: 'slide', curs: 'III', titlu: 'Rezolvarea sistemelor liniare utilizand GPP' }
const LABORATOR: Sursa = { doc: 'laborator', nr: 2, loc: 'exercițiul 2' }

const fisa: Fisa = {
  id: 'S_HESS',
  capitol: 'sisteme',
  grup: 'rezolvare',
  ordine: 25,
  fel: 'direct',
  problema: 'sistem',
  titlu: { ro: 'S_HESS, rezolvarea lui Hx = b cu GPP pe o matrice superior Hessenberg', en: 'S_HESS, solving Hx = b with GPP on an upper Hessenberg matrix' },
  nume: { ro: 'S_HESS', en: 'S_HESS' },
  rezumat: { ro: 'x din Hx = b, cu H Hessenberg', en: 'x from Hx = b, with H Hessenberg' },
  descriere: {
    ro: 'Rezolvă Hx = b când H este superior Hessenberg, adică pătrată, cu zerouri sub prima subdiagonală. Sunt trei pași, ca la S_GPP: triangularizează H cu GPP_HESS, aplică aceleași interschimbări și aceiași multiplicatori pe b, apoi rezolvă sistemul superior triunghiular rămas cu UTRIS. Fiecare trecere k prin buclă atinge doar două elemente ale lui b, b_k și b_{k+1}. Multiplicatorii și U se scriu peste H, iar termenul liber transformat, peste b.',
    en: 'Solves Hx = b when H is upper Hessenberg, that is, square with zeros below the first subdiagonal. There are three steps, as in S_GPP: it triangularizes H with GPP_HESS, applies the same swaps and the same multipliers to b, then solves the remaining upper triangular system with UTRIS. Each pass k through the loop touches only two entries of b, b_k and b_{k+1}. The multipliers and U overwrite H, and the transformed right-hand side overwrites b.',
  },
  echivalent: [
    {
      apel: 'scipy.linalg.solve_banded((1, n - 1), ab, b)',
      diferenta: {
        ro: 'Rezolvă același sistem, tot prin eliminare cu pivotare parțială făcută doar în bandă. Primește H pe diagonale, într-un tablou ab cu n + 1 linii și n coloane: h_ij stă pe linia n + i − j, în coloana j, numărate de la 1.',
        en: 'It solves the same system, also by elimination with partial pivoting done only inside the band. It takes H by diagonals, in an array ab with n + 1 rows and n columns: h_ij sits in row n + i − j, column j, counted from 1.',
      },
    },
    {
      apel: 'numpy.linalg.solve(H, b)',
      diferenta: {
        ro: 'Dă aceeași soluție, până la rotunjiri, dar nu folosește zerourile lui H: face eliminarea cu pivotare parțială pe matricea plină, cu ≈ 2n³/3 flopi. H și b rămân neschimbate.',
        en: 'It gives the same solution, up to rounding, but does not use the zeros of H: it does elimination with partial pivoting on the full matrix, with ≈ 2n³/3 flops. H and b stay unchanged.',
      },
    },
  ],

  surse: [
    { ...PROBLEMA, ce: 'pseudocod' },
    { ...ALGORITMUL_S_GPP, ce: 'teorie', pentru: { ro: 'Algoritmul adaptat', en: 'The algorithm adapted' } },
    { ...PROBLEMA, ce: 'cost' },
    { doc: 'carte', loc: 'Problema 2.13', ce: 'problema' },
    { ...LABORATOR, ce: 'problema' },
  ],
  fataDeSursa: [
    {
      text: {
        ro: 'În seminar, algoritmul se numește LSS_GPP_HESS. Aici are numele S_HESS, după S_GPP, algoritmul din care este adaptat.',
        en: 'In the seminar, the algorithm is called LSS_GPP_HESS. Here its name is S_HESS, after S_GPP, the algorithm it is adapted from.',
      },
    },
    {
      linii: [6, 6],
      text: {
        ro: 'În seminar, UTRIS primește TRIU(H), adică triunghiul superior extras din H. Aici primește H cu tot cu multiplicatori: UTRIS citește doar elementele de pe diagonală și de deasupra ei, deci x este același.',
        en: 'In the seminar, UTRIS takes TRIU(H), that is the upper triangle extracted from H. Here it takes H together with the multipliers: UTRIS reads only the entries on the diagonal and above it, so x is the same.',
      },
    },
    {
      text: {
        ro: 'Sistemul exemplului de pornire este cel din laborator, cu cheia și mesajul înmulțite cu 256, ca toate numerele să fie întregi; soluția rămâne aceeași.',
        en: 'The system of the starting example is the one of the laboratory, with the key and the message multiplied by 256, so that all the numbers are integers; the solution stays the same.',
      },
    },
  ],

  sursa: `[H, p] ← GPP_HESS(H)
pentru k = 1 : n-1
    dacă p_k = k+1 atunci
        b_k ↔ b_{k+1}
    b_{k+1} ← b_{k+1} - h_{k+1,k} b_k
x ← UTRIS(H, b)    % UTRIS citește doar triunghiul superior`,
  traduceri: { '% UTRIS citește doar triunghiul superior': '% UTRIS reads only the upper triangle' },
  variabile: {
    p: { ro: 'p_k este linia din care a venit pivotul pasului k al triangularizării: k + 1 când liniile k și k + 1 s-au interschimbat, altfel k', en: 'p_k is the row the pivot of step k of the triangularization came from: k + 1 when rows k and k + 1 were swapped, otherwise k' },
    x: { ro: 'soluția sistemului Hx = b', en: 'the solution of the system Hx = b' },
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
    { nume: 'b', tip: 'vector', descriere: { ro: 'lungime n', en: 'length n' }, dimensiune: ['H', 'linii'] },
  ],
  exemple: [
    {
      id: 'mesaj',
      titlu: { ro: 'soluția este un mesaj', en: 'the solution is a message' },
      explicatie: {
        ro: 'x iese (71, 97, 117, 115, 115), codurile ASCII ale literelor din "Gauss". GPP_HESS dă p = (2, 3, 4, 5), deci și în b se interschimbă la fiecare trecere două elemente vecine. Sunt 57 de flopi: 24 pentru triangularizare, 8 pentru b și 25 pentru substituție. S_GPP face 115 pe aceleași date.',
        en: 'x comes out (71, 97, 117, 115, 115), the ASCII codes of the letters of "Gauss". GPP_HESS gives p = (2, 3, 4, 5), so in b too, two neighbouring entries are swapped at every pass. This takes 57 flops: 24 for the triangularization, 8 for b and 25 for the substitution. S_GPP takes 115 on the same data.',
      },
      valori: { H: [[52, 51, 50, 51, 52], [54, 56, 48, 56, 52], [0, 54, 53, 50, 50], [0, 0, 52, 51, 54], [0, 0, 0, 50, 50]], b: [26334, 27302, 22939, 18159, 11500] },
      sursa: LABORATOR,
      final: 'gata',
    },
    {
      id: 'lider-singulara',
      titlu: { ro: 'fără pivotare, eliminarea s-ar opri', en: 'without pivoting, the elimination would stop' },
      explicatie: {
        ro: 'Submatricea lider de ordinul 2, [1 1; 1 1], este singulară, deci fără pivotare eliminarea s-ar opri la al doilea pivot, care este 0. GPP_HESS interschimbă la pasul 2 liniile 2 și 3, deci p = (1, 3), iar în b, la k = 2, se interschimbă b_2 și b_3. Rămâne sistemul cu U = [1 1 1; 0 1 1; 0 0 1] și termenul liber (3, 2, 1), din care iese x = (1, 1, 1).',
        en: 'The leading submatrix of order 2, [1 1; 1 1], is singular, so without pivoting the elimination would stop at the second pivot, which is 0. At step 2 GPP_HESS swaps rows 2 and 3, so p = (1, 3), and in b, at k = 2, b_2 and b_3 are swapped. What remains is the system with U = [1 1 1; 0 1 1; 0 0 1] and the right-hand side (3, 2, 1), which gives x = (1, 1, 1).',
      },
      valori: { H: [[1, 1, 1], [1, 1, 2], [0, 1, 1]], b: [3, 4, 2] },
      final: 'gata',
    },
    {
      id: 'plina',
      titlu: { ro: 'nesingulară, dar nu superior Hessenberg', en: 'nonsingular, but not upper Hessenberg' },
      explicatie: {
        ro: 'Elementul h_31 = 2 nu este citit de niciun pas, deci matricea nu ajunge la formă triunghiulară, iar UTRIS rezolvă alt sistem. Rularea se termină fără niciun semnal, cu x ≈ (0.778, 1.222, 1.222), deși soluția sistemului Hx = b este (1, 1, 1).',
        en: 'The entry h_31 = 2 is not read by any step, so the matrix does not reach a triangular form, and UTRIS solves another system. The run ends without any signal, with x ≈ (0.778, 1.222, 1.222), although the solution of the system Hx = b is (1, 1, 1).',
      },
      valori: { H: [[2, 1, 1], [4, 3, 1], [2, 5, 4]], b: [4, 8, 11] },
      final: 'altRezultat',
    },
    {
      id: 'singulara',
      titlu: { ro: 'matrice singulară', en: 'singular matrix' },
      explicatie: {
        ro: 'Linia 2 este dublul liniei 1: triangularizarea ajunge la capăt, dar cu u_33 = 0, iar UTRIS nu poate împărți la el. Sistemul nu are soluție unică: ecuația 2 este ecuația 1 înmulțită cu 2.',
        en: 'Row 2 is twice row 1: the triangularization runs to the end, but with u_33 = 0, and UTRIS cannot divide by it. The system has no unique solution: equation 2 is equation 1 multiplied by 2.',
      },
      valori: { H: [[1, 2, 3], [2, 4, 6], [0, 1, 1]], b: [1, 2, 3] },
      final: 'eroare',
    },
    {
      id: 'singulara-fara-semnal',
      titlu: { ro: 'singulară, dar fără niciun semnal', en: 'singular, but with no signal' },
      explicatie: {
        ro: 'H este singulară: linia 1 înmulțită cu 3, minus linia 2, este linia 3 înmulțită cu 4. În calcul exact ar ieși u_33 = 0, dar în dublă precizie multiplicatorul 1/3 se rotunjește și iese u_33 ≈ 4.4 · 10⁻¹⁶. UTRIS împarte la el, iar rularea se termină cu un x care are componente de ordinul 10¹⁵ și nu verifică ecuațiile. Sistemul nu are nicio soluție: din primele două ecuații rezultă 4x_2 + 8x_3 = 2, iar din a treia, 4x_2 + 8x_3 = 4.',
        en: 'H is singular: row 1 times 3, minus row 2, is row 3 times 4. In exact arithmetic u_33 = 0 would come out, but in double precision the multiplier 1/3 is rounded and u_33 ≈ 4.4 · 10⁻¹⁶ comes out. UTRIS divides by it, and the run ends with an x that has components of the order of 10¹⁵ and does not satisfy the equations. The system has no solution: the first two equations give 4x_2 + 8x_3 = 2, and the third one gives 4x_2 + 8x_3 = 4.',
      },
      valori: { H: [[1, 2, 3], [3, 2, 1], [0, 1, 2]], b: [1, 1, 1] },
      final: 'altRezultat',
    },
    {
      id: 'coloana-nula',
      titlu: { ro: 'singulară, cu o coloană nulă', en: 'singular, with a zero column' },
      explicatie: {
        ro: 'Prima coloană a lui H este nulă, deci GPP_HESS nu are niciun pivot nenul la pasul 1 și se oprește la împărțire, înainte ca b să fie atins. Necunoscuta x_1 nu apare în nicio ecuație, deci sistemul nu are soluție unică.',
        en: 'The first column of H is zero, so GPP_HESS has no nonzero pivot at step 1 and stops at the division, before b is touched. The unknown x_1 appears in no equation, so the system has no unique solution.',
      },
      valori: { H: [[0, 1, 1], [0, 1, 2], [0, 1, 3]], b: [1, 2, 3] },
      final: 'eroare',
    },
  ],
  iesiri: ['x'],

  cost: { ro: '2n² + 2n − 3 flopi, din care n² − 1 pentru triangularizare, 2n − 2 pentru b și n² pentru substituție', en: '2n² + 2n − 3 flops, of which n² − 1 for the triangularization, 2n − 2 for b and n² for the substitution' },
  estimare: ({ forme: { H: [n] } }) => 2 * n * n + 2 * n - 3,

  forma: 'Hx = b \\;\\Longleftrightarrow\\; Ux = M_{n-1} P_{n-1} \\cdots M_1 P_1\\, b',
  etape: [
    {
      linii: [1, 1],
      tex: 'M_{n-1} P_{n-1} \\cdots M_1 P_1 H = U',
      text: { ro: 'triangularizarea cu pivotare parțială, făcută de algoritmul GPP_HESS; U și multiplicatorii se scriu peste H', en: 'the triangularization with partial pivoting, done by algorithm GPP_HESS; U and the multipliers overwrite H' },
      notiuni: ['eliminare', 'pivot'],
    },
    {
      linii: [2, 5],
      tex: 'b \\leftarrow M_k P_k\\, b, \\quad k = 1 : n-1',
      text: { ro: 'aceleași interschimbări și aceiași multiplicatori se aplică termenului liber; h_{k+1,k} este acum multiplicatorul pasului k', en: 'the same swaps and the same multipliers are applied to the right-hand side; h_{k+1,k} is now the multiplier of step k' },
      notiuni: ['permutare_elementara', 'parte_dreapta_multipla'],
    },
    {
      linii: [6, 6],
      tex: 'U x = b',
      text: { ro: 'sistemul superior triunghiular rămas se rezolvă prin substituție înapoi (UTRIS)', en: 'the remaining upper triangular system is solved by back substitution (UTRIS)' },
      notiuni: ['substitutie'],
    },
  ],
  faze: [
    { linii: [1, 1], tex: 'M_{n-1} P_{n-1} \\cdots M_1 P_1 H = U', text: { ro: 'triangularizarea (algoritmul GPP_HESS)', en: 'the triangularization (algorithm GPP_HESS)' } },
    { linii: [2, 5], tex: 'b \\leftarrow M_{n-1} P_{n-1} \\cdots M_1 P_1\\, b', text: { ro: 'aceleași transformări pe termenul liber', en: 'the same transformations on the right-hand side' } },
    { linii: [6, 6], tex: 'U x = b', text: { ro: 'substituția înapoi (algoritmul UTRIS)', en: 'back substitution (algorithm UTRIS)' } },
  ],
  notiuni: ['hessenberg', 'sistem_liniar', 'conditionare', 'stabilitate_inversa'],

  legaturi: [
    {
      cu: 'S_GPP',
      fel: 'structura',
      schimbare: {
        ro: 'Triangularizarea este GPP_HESS în loc de GPP, iar în b fiecare trecere atinge doar b_k și b_{k+1}, nu toate elementele de la b_k în jos. Substituția înapoi rămâne aceeași: deasupra diagonalei, U este în general plină.',
        en: 'The triangularization is GPP_HESS instead of GPP, and in b each pass touches only b_k and b_{k+1}, not all the entries from b_k down. Back substitution stays the same: above the diagonal, U is in general full.',
      },
      castig: {
        ro: 'Costul scade de la ≈ 2n³/3 la 2n² + 2n − 3 flopi, cu aceeași soluție. Substituția înapoi, n² flopi, nu se scurtează, așa că ajunge aproape jumătate din cost. La n = 8 sunt 141 de flopi în loc de 428.',
        en: 'The cost drops from ≈ 2n³/3 to 2n² + 2n − 3 flops, with the same solution. Back substitution, n² flops, does not get shorter, so it becomes almost half of the cost. For n = 8 there are 141 flops instead of 428.',
      },
      intrari: { H: 'A' },
    },
  ],

  zerouri: { tablou: 'H', zero: (i, j) => i > j + 1 },
  vederi: factoriEliminare('H', 'p'),
  ecuatie: { A: 'H', x: 'x', b: 'b' },
  // dintre exemplele cartii, cele doua matrice care sunt si superior Hessenberg
  conditionare: { matrice: 'H', exemple: ['D', 'T'] },

  numpy: fataDeSolve('H', '{x}'),
  // randurile unui sistem rezolvat direct, cu matricea numita H
  verifica: (d) => {
    const cuH = (t: string) => t.replace('- Ax', '- Hx').replace(/^A(?= )/, 'H')
    return rezolvareDirecta({ ...d, intrari: { ...d.intrari, A: d.intrari.H } }).map((r) => ({ ...r, text: { ro: cuH(r.text.ro), en: cuH(r.text.en) } }))
  },
  teste: {
    cost: { intrari: (n, r) => ({ H: gen.cuNatura('hessenbergNesingulara', [n, n], r), b: gen.vector(n, r) }), ordin: 2, exact: true },
    stricat: ['b_{k+1} - h_{k+1,k} b_k', 'b_{k+1} + h_{k+1,k} b_k'],
  },
}

export default fisa

import { produs } from '../../motor/numeric'
import { matrice, reziduu, scara } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { dif } from '../comun'
import type { Fisa } from '../fisa'
import * as gen from '../generatoare'

const ALGORITM: Sursa = { doc: 'seminar', nr: 1, loc: 'Algoritmul 1.11' }
const PROBLEMA: Sursa = { doc: 'seminar', nr: 1, loc: 'Problema 6' }

const fisa: Fisa = {
  id: 'MM_LU',
  capitol: 'elementare',
  grup: 'baza',
  ordine: 60,
  fel: 'direct',
  problema: 'produs',
  titlu: { ro: 'MM_LU, produsul LU al unor matrice triunghiulare', en: 'MM_LU, the product LU of triangular matrices' },
  nume: { ro: 'MM_LU', en: 'MM_LU' },
  rezumat: { ro: 'A = LU, din L și U triunghiulare', en: 'A = LU, from triangular L and U' },
  descriere: {
    ro: 'Calculează A = LU când L este inferior triunghiulară și U superior triunghiulară, fără înmulțirile al căror rezultat este știut dinainte. Cum l_ik = 0 pentru k > i și u_kj = 0 pentru k > j, suma care dă a_ij se oprește la k = min(i, j). Ca să nu se compare i cu j la fiecare element, linia i a lui A se împarte în două: până la diagonală, unde j ≤ i, suma merge până la j, iar după ea, unde j > i, până la i. Diagonalele lui L și U pot avea și zerouri.',
    en: 'Computes A = LU when L is lower triangular and U upper triangular, without the multiplications whose result is known in advance. Since l_ik = 0 for k > i and u_kj = 0 for k > j, the sum that gives a_ij stops at k = min(i, j). To avoid comparing i with j at every entry, row i of A is split in two: up to the diagonal, where j ≤ i, the sum runs up to j, and after it, where j > i, up to i. The diagonals of L and U may also have zeros.',
  },
  echivalent: [
    {
      apel: 'numpy.matmul(L, U)',
      diferenta: {
        ro: 'Calculează același produs, scris și L @ U, dar fără să țină seama de zerouri: face toate cele ≈ 2n³ operații ale produsului obișnuit.',
        en: 'It computes the same product, also written L @ U, but takes no account of the zeros: it does all the ≈ 2n³ operations of the ordinary product.',
      },
    },
    {
      apel: 'scipy.linalg.blas.dtrmm(1.0, L, U, lower=1)',
      diferenta: {
        ro: 'Calculează același produs, dar folosește doar zerourile lui L: U intră ca o matrice plină, deci costul este ≈ n³ flopi.',
        en: 'It computes the same product, but uses only the zeros of L: U is taken as a full matrix, so the cost is ≈ n³ flops.',
      },
    },
  ],

  surse: [
    { ...ALGORITM, ce: 'pseudocod' },
    { ...PROBLEMA, ce: 'cost' },
    { doc: 'laborator', nr: 1, loc: 'Exercițiul 3', ce: 'problema' },
  ],
  fataDeSursa: [
    {
      linii: [1, 1],
      text: {
        ro: 'Linie adăugată: declarația lui A, care este un tablou nou. "fie" o umple cu zerouri, deci a_ij ← 0 nu mai schimbă nimic; cele două linii cu a_ij ← 0 au rămas ca în seminar.',
        en: 'Added line: the declaration of A, which is a new array. "let" fills it with zeros, so a_ij ← 0 no longer changes anything; the two lines with a_ij ← 0 are kept as in the seminar.',
      },
    },
  ],

  sursa: `fie A[n,n]
pentru i = 1 : n
    pentru j = 1 : i
        a_ij ← 0
        pentru k = 1 : j
            a_ij ← a_ij + l_ik u_kj
    pentru j = i+1 : n
        a_ij ← 0
        pentru k = 1 : i
            a_ij ← a_ij + l_ik u_kj`,
  variabile: {
    A: { ro: 'produsul LU', en: 'the product LU' },
  },

  intrari: [
    { nume: 'L', tip: 'matrice', descriere: { ro: 'n × n', en: 'n × n' }, ipoteze: [{ natura: 'inferior', sursa: PROBLEMA }] },
    { nume: 'U', tip: 'matrice', descriere: { ro: 'n × n, de același ordin ca L', en: 'n × n, of the same order as L' }, ipoteze: [{ natura: 'superior', sursa: PROBLEMA }], dimensiune: ['L', 'coloane'] },
  ],
  exemple: [
    {
      id: 'produs-3x3',
      titlu: { ro: 'produs 3 × 3', en: '3 × 3 product' },
      explicatie: {
        ro: 'Suma lui a_11 are un singur termen, 2 · 1 = 2, la fel ca toate sumele de pe linia 1 și din coloana 1; cea mai lungă este a_33 = 4 · 1 + 1 · 3 + 2 · 2 = 11. Iese A = [2 4 2; 1 5 10; 4 9 11], fără niciun zero. Se fac 28 de flopi, față de 54 la produsul obișnuit.',
        en: 'The sum of a_11 has a single term, 2 · 1 = 2, like all the sums of row 1 and of column 1; the longest is a_33 = 4 · 1 + 1 · 3 + 2 · 2 = 11. The result is A = [2 4 2; 1 5 10; 4 9 11], with no zero at all. This takes 28 flops, against 54 for the ordinary product.',
      },
      valori: { L: [[2, 0, 0], [1, 3, 0], [4, 1, 2]], U: [[1, 2, 1], [0, 1, 3], [0, 0, 2]] },
      final: 'gata',
    },
    {
      id: 'factorii-lui-A',
      titlu: { ro: 'factorii unei factorizări LU', en: 'the factors of an LU factorization' },
      explicatie: {
        ro: 'L și U sunt factorii pe care îi dă algoritmul LU, cu 1 pe diagonala lui U, pentru A = [1 2 1; 2 1 2; 1 1 2]. Produsul lor este chiar A: așa se verifică o factorizare. În dublă precizie diferența este de obicei de ordinul rotunjirilor; una mare arată că factorizarea a pierdut cifre.',
        en: 'L and U are the factors that algorithm LU gives, with ones on the diagonal of U, for A = [1 2 1; 2 1 2; 1 1 2]. Their product is A itself: this is how a factorization is checked. In double precision the difference is usually of the order of the roundings; a large one shows that the factorization has lost digits.',
      },
      valori: { L: [[1, 0, 0], [2, -3, 0], [1, -1, 1]], U: [[1, 2, 1], [0, 1, 0], [0, 0, 1]] },
      final: 'gata',
    },
    {
      id: 'L-nu-este-triunghiulara',
      titlu: { ro: 'element nenul deasupra diagonalei lui L', en: 'nonzero entry above the diagonal of L' },
      explicatie: {
        ro: 'l_12 = 5 nu este citit niciodată: suma lui a_12 se oprește la k = 1 și dă 1 · 1 = 1, fără termenul l_12 u_22 = 5. Iese [1 1; 1 2], iar produsul este [1 6; 1 2]. Algoritmul ajunge la capăt fără niciun semnal.',
        en: 'l_12 = 5 is never read: the sum of a_12 stops at k = 1 and gives 1 · 1 = 1, without the term l_12 u_22 = 5. The result is [1 1; 1 2], while the product is [1 6; 1 2]. The algorithm reaches the end with no signal.',
      },
      valori: { L: [[1, 5], [1, 1]], U: [[1, 1], [0, 1]] },
      final: 'altRezultat',
    },
    {
      id: 'U-nu-este-triunghiulara',
      titlu: { ro: 'element nenul sub diagonala lui U', en: 'nonzero entry below the diagonal of U' },
      explicatie: {
        ro: 'u_21 = 5 nu este citit niciodată: suma lui a_21 se oprește la k = 1 și dă 1 · 1 = 1, fără termenul l_22 u_21 = 5. Iese [1 1; 1 2], iar produsul este [1 1; 6 2]. Algoritmul ajunge la capăt fără niciun semnal.',
        en: 'u_21 = 5 is never read: the sum of a_21 stops at k = 1 and gives 1 · 1 = 1, without the term l_22 u_21 = 5. The result is [1 1; 1 2], while the product is [1 1; 6 2]. The algorithm reaches the end with no signal.',
      },
      valori: { L: [[1, 0], [1, 1]], U: [[1, 1], [5, 1]] },
      final: 'altRezultat',
    },
  ],
  iesiri: ['A'],

  cost: { ro: 'n(n + 1)(2n + 1)/3 ≈ 2n³/3 flopi', en: 'n(n + 1)(2n + 1)/3 ≈ 2n³/3 flops' },
  estimare: ({ forme: { L: [n] } }) => (n * (n + 1) * (2 * n + 1)) / 3,

  forma: 'A = L U, \\qquad a_{ij} = \\sum_{k=1}^{\\min(i,j)} l_{ik} u_{kj}',
  etape: [
    {
      linii: [3, 6],
      tex: 'a_{ij} = \\sum_{k=1}^{j} l_{ik} u_{kj}, \\quad j \\le i',
      text: {
        ro: 'pe diagonală și sub ea: u_kj = 0 pentru k > j, deci suma se oprește la j',
        en: 'on and below the diagonal: u_kj = 0 for k > j, so the sum stops at j',
      },
      notiuni: ['produs_triunghiulare'],
    },
    {
      linii: [7, 10],
      tex: 'a_{ij} = \\sum_{k=1}^{i} l_{ik} u_{kj}, \\quad j > i',
      text: {
        ro: 'deasupra diagonalei: l_ik = 0 pentru k > i, deci suma se oprește la i',
        en: 'above the diagonal: l_ik = 0 for k > i, so the sum stops at i',
      },
    },
  ],
  notiuni: ['triunghiulara', 'matmul', 'matrice_structurata', 'reguli_eficienta', 'flop'],

  legaturi: [
    {
      cu: 'matmul',
      fel: 'structura',
      schimbare: {
        ro: 'Suma după k se oprește la min(i, j), nu la n, iar bucla după j se împarte în două la diagonală, ca limita să nu ceară o comparație. Elementele se calculează pe linii, nu pe coloane.',
        en: 'The sum over k stops at min(i, j), not at n, and the loop over j is split in two at the diagonal, so that the limit needs no comparison. The entries are computed by rows, not by columns.',
      },
      castig: {
        ro: 'MM_LU face n(n + 1)(2n + 1)/3 flopi, față de 2n³ la înmulțirea obișnuită a matricelor, dar cere ca L să fie inferior triunghiulară și U superior triunghiulară. La n = 3 sunt 28 în loc de 54, la n = 8, 408 în loc de 1024, iar când n este mare, de aproape trei ori mai puțini. Memoria este aceeași, pentru că L, U și A se țin ca matrice întregi.',
        en: 'MM_LU takes n(n + 1)(2n + 1)/3 flops, against 2n³ for the ordinary matrix product, but it requires L lower triangular and U upper triangular. That is 28 instead of 54 for n = 3, 408 instead of 1024 for n = 8, and almost three times fewer when n is large. The memory is the same, because L, U and A are kept as whole matrices.',
      },
      intrari: { L: 'A', U: 'B' },
    },
  ],

  zerouri: [
    { tablou: 'L', zero: (i, j) => j > i },
    { tablou: 'U', zero: (i, j) => i > j },
  ],

  numpy: ['print("L @ U =", L @ U, sep="\\n")', dif('{A}', 'L @ U')],
  verifica: (d) => {
    const [L, U] = [matrice(d, 'L', 'intrari'), matrice(d, 'U', 'intrari')]
    // ca la matmul, diferenta se raporteaza la factori: LU poate fi foarte mic dupa o anulare
    return [reziduu({ ro: 'A față de LU, recalculat', en: 'A against LU, recomputed' }, matrice(d, 'A', 'stare'), produs(L, U), scara(L.d) * scara(U.d))]
  },
  teste: {
    cost: { intrari: (n, r) => ({ L: gen.inferioara(gen.aleatoare(n, n, r), false), U: gen.superioara(gen.aleatoare(n, n, r), false) }), ordin: 3, exact: true },
    stricat: ['pentru k = 1 : j', 'pentru k = 1 : j-1'],
  },
}

export default fisa

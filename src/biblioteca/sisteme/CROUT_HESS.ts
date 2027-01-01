import { produs } from '../../motor/numeric'
import { matrice, reziduu } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { dif } from '../comun'
import { cate, grila, la, matrice as tabloul } from '../factori'
import type { Fisa, Invariant, Moment, Vedere } from '../fisa'
import * as gen from '../generatoare'

const PROBLEMA: Sursa = { doc: 'seminar', nr: 2, loc: 'Problema 2.3' }
const PROGRAME: Sursa = { doc: 'seminar', nr: 2, loc: 'secțiunea 2.5' }
const ALGORITMUL_CROUT: Sursa = { doc: 'slide', curs: 'III', titlu: 'Factorizari LU compacte' }

// Elementele lui L si ale lui U scrise peste H; null cat timp nu sunt calculate. L este inferior bidiagonala, iar prima ei
// coloana si subdiagonala sunt cele ale lui H, deci se stiu de la inceput.
function factori(m: Moment) {
  const S = tabloul(m.stare, 'H')
  const scrise = m.scrise('H')
  const daca = (i: number, j: number) => (scrise.has(`${i}:${j}`) ? la(S, i, j) : null)
  return {
    n: S.n,
    l: (i: number, j: number): number | null => (i < j || i > j + 1 ? 0 : i === 1 || i === j + 1 ? la(S, i, j) : daca(i, j)),
    u: (i: number, j: number): number | null => (i > j ? 0 : i === j ? 1 : daca(i, j)),
  }
}

const vederi: Vedere[] = [
  {
    nume: 'L',
    text: { ro: 'elementele cunoscute ale lui L, inferior bidiagonală: subdiagonala este cea a lui H', en: 'the known entries of L, lower bidiagonal: the subdiagonal is that of H' },
    calcul: (m) => {
      const { n, l } = factori(m)
      return grila(n, n, l)
    },
  },
  {
    nume: 'U',
    text: { ro: 'elementele calculate ale lui U, cu 1 pe diagonală: H = LU', en: 'the computed entries of U, with 1 on the diagonal: H = LU' },
    calcul: (m) => {
      const { n, u } = factori(m)
      return grila(n, n, u)
    },
  },
]

// Prima coloana a lui L si prima linie a lui U sunt gata inaintea buclei principale, deci dupa c treceri sunt gata c + 1.
const invariant: Invariant = {
  sursa: PROBLEMA,
  tex: (m) => {
    const c = m.completi + 1
    const p = `1\\!:\\!${c}`
    return c >= tabloul(m.intrari, 'H').n ? 'H = LU' : `H(:, ${p}) = L(:, ${p})\\, U(${p}, ${p}), \\quad H(${p}, :) = L(${p}, ${p})\\, U(${p}, :)`
  },
  text: (m) => {
    const c = m.completi + 1
    if (c >= tabloul(m.intrari, 'H').n) return { ro: 'Toate coloanele lui L și toate liniile lui U sunt gata: dacă H este superior Hessenberg, H = LU, cu L inferior bidiagonală.', en: 'All columns of L and all rows of U are done: if H is upper Hessenberg, H = LU, with L lower bidiagonal.' }
    return {
      ro: `${cate(c, 'Prima coloană a lui L și prima linie a lui U sunt gata', 'Primele {0} coloane ale lui L și primele {0} linii ale lui U sunt gata')}: dacă H este superior Hessenberg, în ${cate(c, 'prima coloană și în prima linie', 'primele {0} coloane și în primele {0} linii')} este deja egală cu produsul LU, cu L inferior bidiagonală.`,
      en: `${cate(c, 'The first column of L and the first row of U are done', 'The first {0} columns of L and the first {0} rows of U are done')}: if H is upper Hessenberg, in ${cate(c, 'the first column and in the first row', 'the first {0} columns and in the first {0} rows')} it already equals the product LU, with L lower bidiagonal.`,
    }
  },
  abatere: (m) => {
    const H = tabloul(m.intrari, 'H')
    const S = tabloul(m.stare, 'H')
    const c = m.completi + 1
    let ab = 0
    let scara = H.d.reduce((s, x) => Math.max(s, Math.abs(x)), 1)
    for (let i = 1; i <= H.n; i++)
      for (let j = 1; j <= H.n; j++) {
        if (i > c && j > c) continue
        // pe linia i a lui L pot fi nenule doar coloanele i − 1 si i
        const termeni = [i - 1, i].map((t) => (t < 1 || t > j ? 0 : la(S, i, t) * (t === j ? 1 : la(S, t, j))))
        ab = Math.max(ab, Math.abs(la(H, i, j) - termeni[0] - termeni[1]))
        scara = Math.max(scara, Math.abs(termeni[0]) + Math.abs(termeni[1]))
      }
    return ab / scara
  },
  seMentine: {
    text: {
      ro: 'Pasul k folosește linia k − 1 a lui U, care este gata, și elementele lui H de pe linia k peste care nu s-a scris încă. H fiind superior Hessenberg, pe linia k a lui L, înaintea diagonalei, doar elementul din coloana k − 1 poate fi nenul, și este chiar cel al lui H. Cum u_kk = 1, ecuația lui h_kk din H = LU îl dă pe l_kk (instrucțiunea h_kk ← l_kk), apoi, pentru j > k, cea a lui h_kj îl dă pe u_kj (instrucțiunea h_kj ← u_kj; împărțirea cere l_kk ≠ 0). Pe coloana k, sub diagonală, pentru k < n și i = k + 1, singurul produs din ecuația lui h_ik este l_ik u_kk, deci l_ik = h_ik, fără calcul, iar mai jos amândouă părțile sunt 0. Celelalte elemente ale coloanei k și ale liniei k sunt în primele k − 1 linii sau coloane, unde H era deja egală cu LU. Egalitatea ține deci în primele k coloane și în primele k linii.',
      en: 'Step k uses row k − 1 of U, which is done, and the entries of H in row k that have not been overwritten yet. Since H is upper Hessenberg, in row k of L, before the diagonal, only the entry in column k − 1 can be nonzero, and it is that of H itself. Since u_kk = 1, the equation of h_kk in H = LU gives l_kk (the instruction h_kk ← l_kk), then, for j > k, that of h_kj gives u_kj (the instruction h_kj ← u_kj; the division needs l_kk ≠ 0). In column k, below the diagonal, for k < n and i = k + 1, the only product in the equation of h_ik is l_ik u_kk, so l_ik = h_ik, with no computation, and further down both sides are 0. The other entries of column k and of row k are in the first k − 1 rows or columns, where H already equalled LU. The equality therefore holds in the first k columns and in the first k rows.',
    },
    formula: 'h_{kk} = l_{k,k-1} u_{k-1,k} + l_{kk}, \\qquad h_{kj} = l_{k,k-1} u_{k-1,j} + l_{kk} u_{kj}, \\qquad h_{k+1,k} = l_{k+1,k}',
  },
}

const fisa: Fisa = {
  id: 'CROUT_HESS',
  capitol: 'sisteme',
  grup: 'factorizari',
  ordine: 15,
  fel: 'direct',
  problema: 'factorizare',
  titlu: { ro: 'CROUT_HESS, factorizare Crout pe o matrice superior Hessenberg', en: 'CROUT_HESS, Crout factorization of an upper Hessenberg matrix' },
  nume: { ro: 'CROUT_HESS', en: 'CROUT_HESS' },
  rezumat: { ro: 'H = LU, cu H Hessenberg', en: 'H = LU, with H Hessenberg' },
  descriere: {
    ro: 'Factorizarea Crout H = LU, cu 1 pe diagonala lui U, pentru o matrice superior Hessenberg, adică una pătrată, cu zerouri sub prima subdiagonală. L iese inferior bidiagonală: are diagonala, cu elementele l_kk, și subdiagonala, care este chiar subdiagonala lui H. La început l_11 = h_11, iar linia 1 a lui U este linia 1 a lui H împărțită la l_11. Apoi, la fiecare pas k = 2 : n, se calculează un singur element al lui L, l_kk, iar, pentru k < n, din suma lui Crout pentru linia k a lui U rămâne un singur produs. L și U se scriu peste H; diagonala de 1 a lui U nu se memorează.',
    en: 'The Crout factorization H = LU, with ones on the diagonal of U, for an upper Hessenberg matrix, that is a square one with zeros below the first subdiagonal. L comes out lower bidiagonal: it has the diagonal, with the entries l_kk, and the subdiagonal, which is the subdiagonal of H itself. At the start l_11 = h_11, and row 1 of U is row 1 of H divided by l_11. Then, at each step k = 2 : n, a single entry of L is computed, l_kk, and, for k < n, a single product remains from the Crout sum for row k of U. L and U overwrite H; the unit diagonal of U is not stored.',
  },
  precizie: {
    ro: 'Fără pivotare, un element l_kk mic față de numerele pe care le împarte face elementele liniei k a lui U foarte mari, iar rotunjirile pot strica factorii și la o matrice bine condiționată. În dublă precizie, pentru H = [10⁻²⁰ 1; 1 1], produsul LU are pe poziția (2, 2) numărul 0 în loc de 1.',
    en: 'Without pivoting, an entry l_kk that is small against the numbers it divides makes the entries of row k of U very large, and rounding can spoil the factors even for a well-conditioned matrix. In double precision, for H = [10⁻²⁰ 1; 1 1], the product LU has in position (2, 2) the number 0 instead of 1.',
  },
  alegere: {
    ro: 'Când se cere chiar H = LU, fără interschimbări, iar submatricele lider H[1], ..., H[n−1] sunt nesingulare. Altfel, GPP_HESS nu face mai mulți flopi și ține multiplicatorii la cel mult 1 în modul.',
    en: 'When H = LU itself is asked for, with no swaps, and the leading submatrices H[1], ..., H[n−1] are nonsingular. Otherwise GPP_HESS takes no more flops, with multipliers at most 1 in absolute value.',
  },
  echivalent: [
    {
      apel: 'scipy.linalg.lu(H)',
      diferenta: {
        ro: 'Este altă factorizare: pivotează și pune 1 pe diagonala lui L, nu pe a lui U. Întoarce P, L și U cu H = PLU și lucrează pe matricea plină, fără să țină seama de zerourile lui H, cu ≈ 2n³/3 flopi.',
        en: 'It is another factorization: it pivots and puts the ones on the diagonal of L, not on that of U. It returns P, L and U with H = PLU and works on the full matrix, without regard to the zeros of H, with ≈ 2n³/3 flops.',
      },
    },
  ],

  surse: [
    { ...PROBLEMA, ce: 'pseudocod' },
    { ...ALGORITMUL_CROUT, ce: 'teorie', pentru: { ro: 'Algoritmul adaptat', en: 'The algorithm adapted' } },
    { doc: 'slide', curs: 'III', titlu: 'Factorizari LU', ce: 'teorie', pentru: { ro: 'Existența și unicitatea', en: 'Existence and uniqueness' } },
    { doc: 'carte', loc: 'Problema 2.13', ce: 'problema' },
    { doc: 'laborator', nr: 3, loc: 'sarcina B.2', ce: 'problema' },
  ],
  fataDeSursa: [
    {
      linii: [1, 1],
      greseala: {
        loc: PROBLEMA,
        scrie: {
          ro: 'În seminar, prima buclă a algoritmului CROUT_HESS este "pentru j = 2 : n − 1".',
          en: 'In the seminar, the first loop of algorithm CROUT_HESS is "pentru j = 2 : n − 1" (for j = 2 : n − 1).',
        },
        corect: {
          ro: 'Este j = 2 : n: altfel h_(1n) rămâne neîmpărțit la h_11, iar când h_11 ≠ 1 și h_(1n) ≠ 0, H nu mai este egală cu LU.',
          en: 'It is j = 2 : n: otherwise h_(1n) stays undivided by h_11, and when h_11 ≠ 1 and h_(1n) ≠ 0, H no longer equals LU.',
        },
      },
    },
    {
      linii: [5, 6],
      text: {
        ro: 'În seminar, după calculul lui l_kk stă testul "dacă k = n", cu RETURN. Aici lipsește, pentru că la k = n bucla după j nu are nicio trecere, deci rezultatul este același.',
        en: 'In the seminar, after l_kk is computed comes the test "dacă k = n" (if k = n), with RETURN. Here it is left out, because at k = n the loop over j has no pass, so the result is the same.',
      },
    },
    {
      linii: [1, 1],
      greseala: {
        loc: PROGRAME,
        scrie: {
          ro: 'În programul MATLAB CROUT_HESS din seminar, bucla care împarte prima linie este "for j=2:n-1".',
          en: 'In the MATLAB program CROUT_HESS of the seminar, the loop that divides the first row is "for j=2:n-1".',
        },
        corect: {
          ro: 'Bucla merge până la n. Cu n − 1, pentru H = [2 2 4 2; 4 5 7 6; 0 1 2 5; 0 0 −3 −1], elementul (1, 4) al produsului LU iese 4 în loc de 2.',
          en: 'The loop goes up to n. With n − 1, for H = [2 2 4 2; 4 5 7 6; 0 1 2 5; 0 0 −3 −1], entry (1, 4) of the product LU comes out 4 instead of 2.',
        },
      },
    },
    {
      greseala: {
        loc: PROGRAME,
        scrie: {
          ro: 'În seminar, programul MATLAB CROUT_HESS cere în antet doar "o matrice superior Hessenberg H nesingulara", iar când H(k,k) este 0, cu 1 < k < n, se oprește cu mesajul "Matricea nu este nesingulara". Pentru H(1,1) = 0 nu are niciun test.',
          en: 'In the seminar, the header of the MATLAB program CROUT_HESS asks only for "o matrice superior Hessenberg H nesingulara" (a nonsingular upper Hessenberg matrix H), and when H(k,k) is 0, with 1 < k < n, it stops with the message "Matricea nu este nesingulara" (the matrix is not nonsingular). It has no test for H(1,1) = 0.',
        },
        corect: {
          ro: 'Se cere ca submatricele lider H[1], ..., H[n−1] să fie nesingulare. Un l_kk = 0 cu k < n spune că H[k] este singulară, nu H: [1 1 1; 1 1 2; 0 1 1] are determinantul −1, dar l_22 = 0. La [0 1; 1 1], tot nesingulară, programul se termină fără niciun mesaj, cu LU diferită de H.',
          en: 'The leading submatrices H[1], ..., H[n−1] must be nonsingular. An l_kk = 0 with k < n says that H[k] is singular, not H: [1 1 1; 1 1 2; 0 1 1] has the determinant −1, but l_22 = 0. For [0 1; 1 1], also nonsingular, the program ends without any message, with LU different from H.',
        },
      },
    },
  ],

  sursa: `pentru j = 2 : n
    h_1j ← u_1j = h_1j / h_11
pentru k = 2 : n
    h_kk ← l_kk = h_kk - h_{k,k-1} h_{k-1,k}
    pentru j = k+1 : n
        h_kj ← u_kj = (h_kj - h_{k,k-1} h_{k-1,j}) / h_kk`,
  bucla: 3,
  // u_1j si u_kj sunt elemente ale lui U, nu componente ale unui vector Householder
  pastrate: [],
  variabile: {
    H: { ro: 'L pe diagonală și pe subdiagonală; deasupra diagonalei, U fără diagonala de 1; în rest, zerourile de la intrare', en: 'L on the diagonal and on the subdiagonal; above the diagonal, U without its diagonal of ones; elsewhere, the zeros of the input' },
  },

  intrari: [
    {
      nume: 'H',
      tip: 'matrice',
      descriere: { ro: 'n × n', en: 'n × n' },
      // generatorul ei da si submatricele lider principale nesingulare
      ipoteze: [
        { natura: 'hessenberg', sursa: PROBLEMA },
        { natura: 'lider', sursa: PROBLEMA },
      ],
    },
  ],
  exemple: [
    {
      id: 'factori-intregi',
      titlu: { ro: 'factori cu numere întregi', en: 'factors with integer entries' },
      explicatie: {
        ro: 'Întâi restul liniei 1 a lui H, (2, 4, 2), se împarte la l_11 = 2: ies 1, 2 și 1. La k = 2, l_22 = 5 − 4 · 1 = 1, u_23 = (7 − 4 · 2)/1 = −1 și u_24 = (6 − 4 · 1)/1 = 2. La k = 3, l_33 = 2 − 1 · (−1) = 3 și u_34 = (5 − 1 · 2)/3 = 1, iar la k = 4, l_44 = −1 + 3 · 1 = 2. L are diagonala (2, 1, 3, 2) și subdiagonala lui H, (4, 1, −3). Sunt 18 flopi, față de 34 la LU pe aceeași matrice.',
        en: 'First the rest of row 1 of H, (2, 4, 2), is divided by l_11 = 2: 1, 2 and 1 come out. At k = 2, l_22 = 5 − 4 · 1 = 1, u_23 = (7 − 4 · 2)/1 = −1 and u_24 = (6 − 4 · 1)/1 = 2. At k = 3, l_33 = 2 − 1 · (−1) = 3 and u_34 = (5 − 1 · 2)/3 = 1, and at k = 4, l_44 = −1 + 3 · 1 = 2. L has the diagonal (2, 1, 3, 2) and the subdiagonal of H, (4, 1, −3). This takes 18 flops, against 34 for LU on the same matrix.',
      },
      valori: { H: [[2, 2, 4, 2], [4, 5, 7, 6], [0, 1, 2, 5], [0, 0, -3, -1]] },
      final: 'gata',
    },
    {
      id: 'l11-nul',
      titlu: { ro: 'h_11 = 0, deși H este nesingulară', en: 'h_11 = 0, although H is nonsingular' },
      explicatie: {
        ro: 'l_11 = h_11 = 0, deci linia 1 nu se poate împărți la el și algoritmul se oprește de la început: H nu are factorizare LU. GPP_HESS, care poate interschimba liniile 1 și 2, triangularizează aceeași matrice.',
        en: 'l_11 = h_11 = 0, so row 1 cannot be divided by it and the algorithm stops right away: H has no LU factorization. GPP_HESS, which can swap rows 1 and 2, triangularizes the same matrix.',
      },
      valori: { H: [[0, 1], [1, 1]] },
      final: 'eroare',
    },
    {
      id: 'l22-nul',
      titlu: { ro: 'l_22 = 0, deși H este nesingulară', en: 'l_22 = 0, although H is nonsingular' },
      explicatie: {
        ro: 'Submatricea lider H[2] = [1 1; 1 1] este singulară, iar asta se vede abia la k = 2: l_22 = 1 − 1 · 1 = 0, deci u_23 nu se poate calcula și algoritmul se oprește la împărțire. H este nesingulară, cu determinantul −1, iar GPP_HESS o triangularizează.',
        en: 'The leading submatrix H[2] = [1 1; 1 1] is singular, and this shows only at k = 2: l_22 = 1 − 1 · 1 = 0, so u_23 cannot be computed and the algorithm stops at the division. H is nonsingular, with the determinant −1, and GPP_HESS triangularizes it.',
      },
      valori: { H: [[1, 1, 1], [1, 1, 2], [0, 1, 1]] },
      final: 'eroare',
    },
    {
      id: 'plina',
      titlu: { ro: 'plină, nu superior Hessenberg', en: 'full, not upper Hessenberg' },
      explicatie: {
        ro: 'Elementul h_31 = 2 nu este citit niciodată: algoritmul lucrează ca și cum ar fi 0. Rularea se termină fără niciun semnal, dar produsul LU, cu L inferior bidiagonală, are 0 pe poziția (3, 1), deci nu este H.',
        en: 'The entry h_31 = 2 is never read: the algorithm works as if it were 0. The run ends without any signal, but the product LU, with L lower bidiagonal, has 0 in position (3, 1), so it is not H.',
      },
      valori: { H: [[2, 1, 1], [4, 3, 1], [2, 5, 4]] },
      final: 'altRezultat',
    },
    {
      id: 'singulara',
      titlu: { ro: 'singulară, dar cu factorizare', en: 'singular, yet with a factorization' },
      explicatie: {
        ro: 'Linia 3 este diferența dintre linia 2 și linia 1, deci H este singulară, dar H[1] și H[2] sunt nesingulare: factorizarea cu 1 pe diagonala lui U există și este unică. Singularitatea se vede în ultimul element calculat, l_33 = 1 − 1 · 1 = 0, la care nu se mai împarte nimic.',
        en: 'Row 3 is the difference between row 2 and row 1, so H is singular, but H[1] and H[2] are nonsingular: the factorization with ones on the diagonal of U exists and is unique. The singularity shows in the last computed entry, l_33 = 1 − 1 · 1 = 0, by which nothing is divided any more.',
      },
      valori: { H: [[1, 2, 3], [1, 3, 4], [0, 1, 1]] },
      final: 'gata',
    },
    {
      id: 'l11-mic',
      titlu: { ro: 'l_11 foarte mic, dar nenul', en: 'l_11 very small, but nonzero' },
      explicatie: {
        ro: 'l_11 = 10⁻²⁰ dă u_12 = 10²⁰, iar l_22 = 1 − 10²⁰ se rotunjește la −10²⁰: elementul h_22 = 1 se pierde. Algoritmul ajunge la capăt, dar produsul LU iese [10⁻²⁰ 1; 1 0], nu H. GPP_HESS, care aduce pivotul 1 de pe linia 2, factorizează corect aceeași matrice.',
        en: 'l_11 = 10⁻²⁰ gives u_12 = 10²⁰, and l_22 = 1 − 10²⁰ is rounded to −10²⁰: the entry h_22 = 1 is lost. The algorithm runs to the end, but the product LU comes out [10⁻²⁰ 1; 1 0], not H. GPP_HESS, which brings the pivot 1 from row 2, factorizes the same matrix correctly.',
      },
      valori: { H: [[1e-20, 1], [1, 1]] },
      final: 'altRezultat',
    },
  ],
  iesiri: ['H'],

  cost: { ro: '3n(n − 1)/2 flopi', en: '3n(n − 1)/2 flops' },
  estimare: ({ forme: { H: [n] } }) => (3 * n * (n - 1)) / 2,

  forma: 'H = L U, \\qquad u_{kk} = 1, \\qquad h_{ij} = l_{ij} = 0 \\;\\; (i > j + 1)',
  etape: [
    {
      linii: [1, 2],
      tex: 'l_{11} = h_{11}, \\qquad u_{1j} = h_{1j} / l_{11}, \\quad j = 2 : n',
      text: { ro: 'prima linie a lui U; prima coloană a lui L este chiar prima coloană a lui H, deci nu se calculează', en: 'the first row of U; the first column of L is the first column of H itself, so it is not computed' },
      notiuni: ['factorizare_compacta'],
    },
    {
      linii: [4, 4],
      tex: 'l_{kk} = h_{kk} - l_{k,k-1}\\, u_{k-1,k}',
      text: { ro: 'singurul element calculat din coloana k a lui L; pentru k < n, cel de sub el este l_{k+1,k} = h_{k+1,k}, deja pe locul lui', en: 'the only computed entry of column k of L; for k < n, the one below it is l_{k+1,k} = h_{k+1,k}, already in its place' },
      notiuni: ['bidiagonala'],
    },
    {
      linii: [5, 6],
      tex: 'u_{kj} = (h_{kj} - l_{k,k-1}\\, u_{k-1,j}) / l_{kk}, \\quad j = k+1 : n',
      text: { ro: 'linia k a lui U, la dreapta diagonalei: din suma lui Crout rămâne un singur produs; la k = n nu mai este nimic de calculat', en: 'row k of U, right of the diagonal: a single product remains from the Crout sum; at k = n there is nothing left to compute' },
      notiuni: ['pivot'],
    },
  ],
  notiuni: ['hessenberg', 'factorizare', 'lider', 'triunghiulara_unitate', 'determinant'],

  legaturi: [
    {
      cu: 'LU',
      fel: 'structura',
      schimbare: {
        ro: 'Prima coloană a lui L este cea a lui H, deci nu se calculează, iar prima linie a lui U se împarte separat, înaintea buclei principale. De la k = 2, din coloana k a lui L se calculează doar l_kk, pentru că, la k < n, l_{k+1,k} este chiar h_{k+1,k}, iar mai jos sunt zerouri; din fiecare sumă a lui Crout care se mai calculează rămâne un singur produs.',
        en: 'The first column of L is that of H, so it is not computed, and the first row of U is divided separately, before the main loop. From k = 2 on, only l_kk is computed in column k of L, because, for k < n, l_{k+1,k} is h_{k+1,k} itself, and further down there are zeros; a single product remains from each Crout sum that is still computed.',
      },
      castig: {
        ro: 'Costul scade de la ≈ 2n³/3 la 3n(n − 1)/2 flopi, cu aceiași factori și cu aceeași condiție: submatricele lider principale H[1], ..., H[n−1] nesingulare. La n = 8 sunt 84 de flopi în loc de 308.',
        en: 'The cost drops from ≈ 2n³/3 to 3n(n − 1)/2 flops, with the same factors and the same condition: nonsingular leading principal submatrices H[1], ..., H[n−1]. For n = 8 there are 84 flops instead of 308.',
      },
      intrari: { H: 'A' },
    },
    {
      cu: 'GPP_HESS',
      fel: 'metoda',
      schimbare: {
        ro: 'Factorizează chiar H, nu PH: nu interschimbă linii. 1 stă pe diagonala lui U, nu pe a lui L, deci se împarte la l_kk fiecare element al lui U de deasupra diagonalei, nu doar câte un multiplicator pe coloană.',
        en: 'It factorizes H itself, not PH: it swaps no rows. The ones are on the diagonal of U, not on that of L, so every entry of U above the diagonal is divided by l_kk, not only one multiplier in each column.',
      },
      castig: {
        ro: 'Lipsesc cele n − 1 comparații și vectorul p, dar CROUT_HESS face mai mulți flopi de la n = 3 în sus, 3n(n − 1)/2 față de n² − 1, și se oprește la un l_kk nul, cu k < n, și pe matrice nesingulare. În calcul exact, GPP_HESS merge până la capăt pe orice matrice superior Hessenberg nesingulară.',
        en: 'The n − 1 comparisons and the vector p are not needed, but CROUT_HESS takes more flops from n = 3 on, 3n(n − 1)/2 against n² − 1, and it stops at a zero l_kk, with k < n, also on nonsingular matrices. In exact arithmetic, GPP_HESS runs to the end on any nonsingular upper Hessenberg matrix.',
      },
    },
  ],

  zerouri: { tablou: 'H', zero: (i, j) => i > j + 1 },
  vederi,
  invariant,
  matriceRezultat: 'crout',

  numpy: [
    '# NumPy nu are factorizarea Crout: se verifica H = LU cu L, U luate din rezultat',
    'L = np.tril({H})',
    'U = np.triu({H}, 1) + np.eye(len(H))',
    dif('L @ U', 'H'),
  ],
  verifica: (d) => {
    // L este inferior bidiagonala: ce se afla sub subdiagonala nu este citit de algoritm
    const S = matrice(d, 'H', 'stare')
    const L = grila(S.n, S.n, (i, j) => (i === j || i === j + 1 ? la(S, i, j) : 0)).tablou
    const U = grila(S.n, S.n, (i, j) => (i === j ? 1 : i < j ? la(S, i, j) : 0)).tablou
    return [reziduu({ ro: 'LU față de H, cu L inferior bidiagonală și U unitate', en: 'LU against H, with L lower bidiagonal and unit U' }, produs(L, U), matrice(d, 'H', 'intrari'))]
  },
  teste: {
    cost: { intrari: (n, r) => ({ H: gen.banda(n, 1, n - 1, r) }), ordin: 2, exact: true },
    invariant: { intrari: (r) => ({ H: gen.cuNatura('hessenberg', [5, 5], r) }), pasi: 4 },
    stricat: ['h_kk - h_{k,k-1} h_{k-1,k}', 'h_kk + h_{k,k-1} h_{k-1,k}'],
  },
}

export default fisa

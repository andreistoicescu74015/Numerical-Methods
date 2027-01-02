import { identitate, produs, transpusa } from '../../motor/numeric'
import { scrie, type Matrice } from '../../motor/valori'
import type { DateVerificare } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { dif } from '../comun'
import { cate, la, matrice, vector } from '../factori'
import type { Fisa, Forma, Invariant, Moment } from '../fisa'
import { MATRICEA_H, NICIUN_PAS, PROBLEMA, TESTE_H, ZEROURI_H, subSubdiagonala } from './_hessenberg'
import { abatereProdus, factorR, subDiagonala, verificaProdus } from './_nescalat'

const ROTATIE: Sursa = { doc: 'slide', curs: 'IV', titlu: 'Transformari ortogonale - rotatii' }

// P_(k,k+1), de ordinul n + 1, din c_k si s_k
function rotatia({ stare }: Pick<Moment, 'stare'>, k: number): Matrice {
  const [c, s] = [vector(stare, 'c').d, vector(stare, 's').d].map((v) => v[k - 1])
  const P = identitate(matrice(stare, 'H').m)
  scrie(P, c, k, k)
  scrie(P, s, k, k + 1)
  scrie(P, -s, k + 1, k)
  scrie(P, c, k + 1, k + 1)
  return P
}
// Q = P_(1,2)ᵀ P_(2,3)ᵀ ··· din primele `cate` rotatii
const factorulQ = (m: Pick<Moment, 'stare'>, cate: number): Matrice => Array.from({ length: cate }, (_, k) => transpusa(rotatia(m, k + 1))).reduce(produs, identitate(matrice(m.stare, 'H').m))
// c_k si s_k ale pasului curent sunt calculate amandoua
const gata = (m: Moment): boolean => m.scalari.k !== undefined && m.scrise('s').has(`${m.scalari.k}:1`)

const invariant: Invariant = {
  tex: ({ completi: c }) => `H_{${c + 1}} = ${c === 0 ? '' : c === 1 ? 'P_{1,2}\\, ' : c === 2 ? 'P_{2,3} P_{1,2}\\, ' : `P_{${c},${c + 1}} \\cdots P_{1,2}\\, `}H`,
  text: ({ completi: c }) =>
    c === 0
      ? NICIUN_PAS
      : {
          ro: `Dacă H este superior Hessenberg, matricea curentă este H înmulțită cu ${cate(c, 'prima rotație, P_(1,2)', `primele {0} rotații, P_(1,2) până la P_(${c},${c + 1})`)}: are zerouri sub diagonală în ${cate(c, 'prima coloană', 'primele {0} coloane')} și este tot superior Hessenberg, iar norma euclidiană (lungimea) fiecărei coloane a rămas cea din H.`,
          en: `If H is upper Hessenberg, the current matrix is H multiplied by ${cate(c, 'the first rotation, P_(1,2)', `the first {0} rotations, P_(1,2) to P_(${c},${c + 1})`)}: it has zeros below the diagonal in ${cate(c, 'the first column', 'the first {0} columns')} and is still upper Hessenberg, and the Euclidean norm (the length) of every column is still the one in H.`,
        },
  abatere: (m) => Math.max(abatereProdus(m.completi, (k) => rotatia(m, k), matrice(m.intrari, 'H'), matrice(m.stare, 'H')), subSubdiagonala(m)),
  seMentine: {
    formula: 'H_{k+1} = P_{k,k+1} H_k = P_{k,k+1} \\cdots P_{1,2}\\, H, \\qquad c_k h_{kk} + s_k h_{k+1,k} = \\rho, \\quad -s_k h_{kk} + c_k h_{k+1,k} = 0',
    text: {
      ro: 'La începutul pasului k, primele k − 1 coloane au zerouri sub diagonală, iar matricea curentă este superior Hessenberg, deci în coloana k, de la diagonală în jos, doar h_kk și h_ik, cu i = k + 1, pot fi nenule. Rotația P_(k,i) este matricea unitate, în afară de blocul [c_k s_k; −s_k c_k] de pe liniile și coloanele k și i, deci schimbă doar liniile k și i. Cu c_k = h_kk / ρ și s_k = h_ik / ρ (împărțirea cere ρ ≠ 0), în coloana k ies (h_kk² + h_ik²) / ρ = ρ pe diagonală (instrucțiunea h_kk ← r_kk = ρ) și (−h_ik h_kk + h_kk h_ik) / ρ = 0 sub ea (instrucțiunea următoare). Ultimele trei instrucțiuni înmulțesc la fel coloana j > k; h_ij se calculează din vechiul h_kj, de aceea noul h_kj stă în τ până la sfârșit. În primele k − 1 coloane liniile k și i au doar zerouri, deci nu se schimbă nimic. Zerourile de sub diagonală ocupă astfel primele k coloane, iar liniile de sub linia i nu s-au schimbat, deci matricea este tot superior Hessenberg. Cum c_k² + s_k² = 1, rotația este ortogonală, deci păstrează norma euclidiană a fiecărei coloane.',
      en: 'At the start of step k, the first k − 1 columns have zeros below the diagonal, and the current matrix is upper Hessenberg, so in column k, from the diagonal down, only h_kk and h_ik, with i = k + 1, can be nonzero. The rotation P_(k,i) is the identity matrix, except for the block [c_k s_k; −s_k c_k] in rows and columns k and i, so it changes only rows k and i. With c_k = h_kk / ρ and s_k = h_ik / ρ (the division needs ρ ≠ 0), column k comes out with (h_kk² + h_ik²) / ρ = ρ on the diagonal (the instruction h_kk ← r_kk = ρ) and (−h_ik h_kk + h_kk h_ik) / ρ = 0 below it (the next instruction). The last three instructions multiply column j > k in the same way; h_ij is computed from the old h_kj, which is why the new h_kj waits in τ until the end. In the first k − 1 columns rows k and i have only zeros, so nothing changes. The zeros below the diagonal thus fill the first k columns, and the rows below row i have not changed, so the matrix is still upper Hessenberg. Since c_k² + s_k² = 1, the rotation is orthogonal, so it keeps the Euclidean norm of every column.',
    },
  },
}

const fisa: Fisa = {
  id: 'ORTHT_HROT',
  capitol: 'cmmp',
  grup: 'triangularizare',
  ordine: 40,
  fel: 'direct',
  problema: 'ortogonalizare',
  titlu: { ro: 'ORTHT_HROT, triangularizare ortogonală cu rotații pe o matrice superior Hessenberg', en: 'ORTHT_HROT, orthogonal triangularization of an upper Hessenberg matrix with rotations' },
  nume: { ro: 'ORTHT_HROT', en: 'ORTHT_HROT' },
  rezumat: { ro: 'R prin rotații, H Hessenberg', en: 'R by rotation, H Hessenberg' },
  descriere: {
    ro: 'Aduce o matrice superior Hessenberg H, cu n + 1 linii și n coloane, la forma superior triunghiulară R cu câte o rotație Givens pentru fiecare coloană: P_(n,n+1) ··· P_(2,3) P_(1,2) H = R, deci H = QR cu Q = P_(1,2)ᵀ P_(2,3)ᵀ ··· P_(n,n+1)ᵀ ortogonală. H are zerouri sub prima subdiagonală (h_ij = 0 pentru i > j + 1), deci în coloana k este de anulat un singur element, h_{k+1,k}. Cu ρ norma perechii (h_kk, h_{k+1,k}), c_k = h_kk / ρ și s_k = h_{k+1,k} / ρ, rotația P_(k,k+1) duce perechea în (ρ, 0); aceeași rotație se aplică apoi liniilor k și k + 1 din coloanele următoare. R se scrie peste H și are diagonala pozitivă, iar din fiecare rotație se păstrează două numere, c_k și s_k. Matricea Q nu se formează.',
    en: 'Brings an upper Hessenberg matrix H, with n + 1 rows and n columns, to upper triangular form R with one Givens rotation for each column: P_(n,n+1) ··· P_(2,3) P_(1,2) H = R, so H = QR with Q = P_(1,2)ᵀ P_(2,3)ᵀ ··· P_(n,n+1)ᵀ orthogonal. H has zeros below the first subdiagonal (h_ij = 0 for i > j + 1), so column k has a single entry to annihilate, h_{k+1,k}. With ρ the norm of the pair (h_kk, h_{k+1,k}), c_k = h_kk / ρ and s_k = h_{k+1,k} / ρ, the rotation P_(k,k+1) takes the pair into (ρ, 0); the same rotation is then applied to rows k and k + 1 in the next columns. R overwrites H and has a positive diagonal, and two numbers are kept from each rotation, c_k and s_k. The matrix Q is not formed.',
  },
  precizie: {
    ro: 'Când coloana k este combinație liniară a celor dinainte, sau foarte aproape de una, h_kk poate ieși la pasul k, din rotunjiri, 0 sau un număr foarte mic; dacă și h_{k+1,k} = 0, rularea se oprește în primul caz la împărțirea la ρ, chiar dacă toate coloanele sunt liniar independente, iar în al doilea merge mai departe și, când ajunge la capăt, H = QR până la rotunjiri. În dublă precizie, pătratele elementelor pot ieși prea mari, pot deveni 0 sau pot pierde cifre: la elemente de ordinul 10²⁰⁰ rularea se oprește la calculul lui ρ; la elemente de ordinul 10⁻¹⁷⁰ iese ρ = 0 și rularea se oprește la împărțirea la el; la elemente de ordinul 10⁻¹⁶¹ ajunge la capăt fără niciun semnal, dar QR poate avea doar primele două sau trei cifre ale lui H.',
    en: 'When column k is a linear combination of the ones before it, or very close to one, h_kk can come out at step k, from rounding, as 0 or as a very small number; if h_{k+1,k} = 0 too, in the first case the run stops at the division by ρ, even if all the columns are linearly independent, and in the second it goes on and, when it gets to the end, H = QR up to rounding. In double precision, the squares of the entries can come out too large, become 0 or lose digits: for entries of the order of 10²⁰⁰ the run stops at the computation of ρ; for entries of the order of 10⁻¹⁷⁰, ρ = 0 comes out and the run stops at the division by it; for entries of the order of 10⁻¹⁶¹ it gets to the end with no signal, but QR can have only the first two or three digits of H.',
  },
  alegere: {
    ro: 'Când nu se cer anume reflectorii: pe fiecare coloană j > k o rotație face 6 flopi, față de 8 la reflectorul din ORTHT_H.',
    en: 'When reflectors are not asked for: on each column j > k a rotation takes 6 flops, against 8 for the reflector of ORTHT_H.',
  },
  echivalent: [
    {
      apel: 'numpy.linalg.qr(H)',
      diferenta: {
        ro: 'Calculează aceeași factorizare H = QR, dar cu reflectori și pentru orice matrice, nu doar pentru una superior Hessenberg; când coloanele sunt liniar independente, R este, în calcul exact, cea de aici până la semnul liniilor. Întoarce Q și R ca două matrice, Q cu n + 1 linii și n coloane și R pătrată, fără ultima linie, nulă, nu perechile c_k, s_k; diagonala lui R poate avea și elemente negative.',
        en: 'It computes the same factorization H = QR, but with reflectors and for any matrix, not only for an upper Hessenberg one; when the columns are linearly independent, R is, in exact arithmetic, the one here up to the sign of its rows. It returns Q and R as two matrices, Q with n + 1 rows and n columns and R square, without the last row, which is zero, not the pairs c_k, s_k; the diagonal of R can have negative entries too.',
      },
    },
  ],

  surse: [
    { ...PROBLEMA, ce: 'pseudocod' },
    { ...ROTATIE, ce: 'teorie', pentru: { ro: 'Rotația', en: 'The rotation' } },
    { doc: 'carte', loc: 'secțiunea 3.8', ce: 'teorie', pentru: { ro: 'Stabilitatea', en: 'Stability' } },
    { ...PROBLEMA, ce: 'cost' },
    { doc: 'laborator', nr: 4, loc: 'sarcina B.3', ce: 'problema' },
    { doc: 'laborator', nr: 5, loc: 'sarcina B.1', ce: 'problema' },
  ],
  fataDeSursa: [
    {
      text: {
        ro: 'În seminar, algoritmul se numește ORTHT_H_ROT.',
        en: 'In the seminar, the algorithm is called ORTHT_H_ROT.',
      },
    },
    {
      linii: [1, 1],
      text: {
        ro: 'Linie adăugată: declarația vectorilor c și s. În seminar, pseudocodul scrie în ei fără să îi declare.',
        en: 'Added line: the declaration of the vectors c and s. In the seminar, the pseudocode writes into them without declaring them.',
      },
    },
    {
      text: {
        ro: 'H are n + 1 linii, ca în seminar. În laborator, printre sarcinile despre cele mai mici pătrate este și triangularizarea ortogonală a unei matrice H cu m > n linii; cele de după linia n + 1 sunt atunci nule, deci se pot lăsa deoparte. Tot în laborator, la algoritmul QR cu deplasare, matricea este pătrată: ultima coloană nu are nimic sub diagonală, deci ajung n − 1 rotații.',
        en: 'H has n + 1 rows, as in the seminar. In the laboratory, the tasks on least squares include the orthogonal triangularization of a matrix H with m > n rows; the ones after row n + 1 are then zero, so they can be left out. Also in the laboratory, in the QR algorithm with shifts, the matrix is square: the last column has nothing below the diagonal, so n − 1 rotations are enough.',
      },
    },
    {
      linii: [3, 3],
      text: {
        ro: 'Aici ρ ≥ 0, ca în seminar. În curs, algoritmul ROTG dă normei semnul componentei mai mari în modul; cu el, linia k a lui R și coloana k a lui Q și-ar putea schimba semnul împreună.',
        en: 'Here ρ ≥ 0, as in the seminar. In the course, algorithm ROTG gives the norm the sign of the component that is larger in absolute value; with it, row k of R and column k of Q could change sign together.',
      },
    },
    {
      linii: [4, 5],
      text: {
        ro: 'Aici coloanele lui H sunt cerute liniar independente, deci, în calcul exact, ρ ≠ 0 la fiecare pas și împărțirea nu are nevoie de un test.',
        en: 'Here the columns of H are required to be linearly independent, so, in exact arithmetic, ρ ≠ 0 at every step and the division needs no test.',
      },
      greseala: {
        loc: PROBLEMA,
        scrie: {
          ro: 'În seminar, din algoritmul cu rotații lipsește cazul ρ = 0, deși lui H i se cere doar să fie superior Hessenberg: în calcul exact, când o coloană este combinație liniară a celor dinainte, pasul ei împarte la 0.',
          en: 'In the seminar, the case ρ = 0 is missing from the algorithm with rotations, although H is only asked to be upper Hessenberg: in exact arithmetic, when a column is a linear combination of the ones before it, its step divides by 0.',
        },
        corect: {
          ro: 'Când ρ = 0, trebuie luate c_k = 1 și s_k = 0, adică rotația este matricea unitate: în calcul exact, atunci nu este nimic de anulat.',
          en: 'When ρ = 0, c_k = 1 and s_k = 0 must be taken, that is the rotation is the identity matrix: in exact arithmetic, there is then nothing to annihilate.',
        },
      },
    },
    {
      linii: [7, 8],
      greseala: {
        loc: PROBLEMA,
        scrie: {
          ro: 'În seminar, la algoritmul cu rotații, pasul "5. h_{k+1,k} = 0" și pasul "6. pentru j = k + 1 : n" sunt tipăriți pe același rând, unul peste altul.',
          en: 'In the seminar, in the algorithm with rotations, the step "5. h_{k+1,k} = 0" and the step "6. pentru j = k + 1 : n" (for j = k + 1 : n) are printed on the same row, one over the other.',
        },
        corect: {
          ro: 'Sunt doi pași, unul după altul: întâi elementul anulat devine 0, apoi începe bucla după j.',
          en: 'They are two steps, one after the other: first the annihilated entry becomes 0, then the loop over j starts.',
        },
      },
    },
  ],

  sursa: `fie c[n], s[n]
pentru k = 1 : n
    ρ ← √(h_kk^2 + h_{k+1,k}^2)
    c_k ← h_kk / ρ
    s_k ← h_{k+1,k} / ρ
    h_kk ← r_kk = ρ
    h_{k+1,k} ← 0
    pentru j = k+1 : n
        τ ← c_k h_kj + s_k h_{k+1,j}    % noul h_kj; cel vechi mai este necesar
        h_{k+1,j} ← -s_k h_kj + c_k h_{k+1,j}
        h_kj ← τ`,
  traduceri: { '% noul h_kj; cel vechi mai este necesar': '% the new h_kj; the old one is still needed' },
  variabile: {
    c: { ro: 'c_k = h_kk / ρ, elementul de pe diagonală al rotației P_(k,k+1)', en: 'c_k = h_kk / ρ, the diagonal entry of the rotation P_(k,k+1)' },
    s: { ro: 's_k = h_{k+1,k} / ρ, elementul de deasupra diagonalei lui P_(k,k+1); sub ea este −s_k', en: 's_k = h_{k+1,k} / ρ, the entry of P_(k,k+1) above the diagonal; below it there is −s_k' },
    H: { ro: 'R, cu diagonala pozitivă și zerouri sub ea', en: 'R, with a positive diagonal and zeros below it' },
    ρ: { ro: 'norma perechii (h_kk, h_{k+1,k}), adică r_kk', en: 'the norm of the pair (h_kk, h_{k+1,k}), that is r_kk' },
    τ: { ro: 'noul h_kj, ținut deoparte până când cel vechi intră în h_{k+1,j}', en: 'the new h_kj, kept aside until the old one enters h_{k+1,j}' },
  },

  intrari: [MATRICEA_H],
  exemple: [
    {
      id: 'aceeasi-rotatie',
      titlu: { ro: 'c = 3/5 și s = 4/5 la fiecare pas', en: 'c = 3/5 and s = 4/5 at every step' },
      explicatie: {
        ro: 'La fiecare pas perechea (h_kk, h_{k+1,k}) este (3, 4), deci ρ = 5, c_k = 0.6 și s_k = 0.8. R iese cu numere întregi: [5 4 5; 0 5 4; 0 0 5; 0 0 0]. Sunt 33 de flopi, față de 42 la ORTHT_H, care dă −R.',
        en: 'At every step the pair (h_kk, h_{k+1,k}) is (3, 4), so ρ = 5, c_k = 0.6 and s_k = 0.8. R comes out with integers: [5 4 5; 0 5 4; 0 0 5; 0 0 0]. This takes 33 flops, against 42 for ORTHT_H, which gives −R.',
      },
      valori: { H: [[3, 0, 3], [4, 5, 4], [0, 4, 5], [0, 0, 4]] },
      final: 'gata',
    },
    {
      id: 'diagonala-zero',
      titlu: { ro: 'h_11 = 0: rotație de un sfert de cerc', en: 'h_11 = 0: a quarter turn' },
      explicatie: {
        ro: 'ρ = 2, c_1 = 0 și s_1 = 1: linia 1 devine linia 2, iar linia 2 devine linia 1 cu semn schimbat, deci coloana 2 devine (3, −1, 4). La pasul 2, ρ = √17, c_2 = −1/√17 ≈ −0.243 și s_2 = 4/√17 ≈ 0.970, iar r_22 = √17 ≈ 4.123.',
        en: 'ρ = 2, c_1 = 0 and s_1 = 1: row 1 becomes row 2, and row 2 becomes row 1 with the sign changed, so column 2 becomes (3, −1, 4). At step 2, ρ = √17, c_2 = −1/√17 ≈ −0.243 and s_2 = 4/√17 ≈ 0.970, and r_22 = √17 ≈ 4.123.',
      },
      valori: { H: [[0, 1], [2, 3], [0, 4]] },
      final: 'gata',
    },
    {
      id: 'coloana-nula',
      titlu: { ro: 'coloane dependente: prima este nulă', en: 'dependent columns: the first one is zero' },
      explicatie: {
        ro: 'La pasul 1, h_11 = h_21 = 0, deci ρ = 0: nu este nimic de anulat, iar calculul lui c_1 împarte la ρ și rularea se oprește.',
        en: 'At step 1, h_11 = h_21 = 0, so ρ = 0: there is nothing to annihilate, and computing c_1 divides by ρ, so the run stops.',
      },
      valori: { H: [[0, 1], [0, 2], [0, 3]] },
      final: 'eroare',
    },
    {
      id: 'ultima-dependenta',
      titlu: { ro: 'doar ultima coloană este dependentă', en: 'only the last column is dependent' },
      explicatie: {
        ro: 'A doua coloană este dublul primei. La pasul 2, ultimul, ies h_22 = h_32 = 0, deci ρ = 0, iar rularea se oprește la calculul lui c_2. ORTHT_H duce aceeași matrice la capăt, pentru că la pasul n nu mai împarte la nimic.',
        en: 'The second column is twice the first. At step 2, the last one, h_22 = h_32 = 0 come out, so ρ = 0, and the run stops at the computation of c_2. ORTHT_H takes the same matrix to the end, because at step n it divides by nothing.',
      },
      valori: { H: [[1, 2], [1, 2], [0, 0]] },
      final: 'eroare',
    },
    {
      id: 'dependente-fara-oprire',
      titlu: { ro: 'coloane dependente, fără oprire', en: 'dependent columns, with no stop' },
      explicatie: {
        ro: 'A doua coloană este dublul primei, deci în calcul exact ρ = 0 la pasul 2 și rularea s-ar opri. Aici h_22 iese ≈ −9 · 10⁻¹⁶, iar h_32 = 0, deci c_2 = −1 și s_2 = 0: pasul 2 doar schimbă semnul liniilor 2 și 3, cu r_22 ≈ 9 · 10⁻¹⁶. Rularea merge până la capăt, iar H = QR până la rotunjiri.',
        en: 'The second column is twice the first, so in exact arithmetic ρ = 0 at step 2 and the run would stop. Here h_22 comes out ≈ −9 · 10⁻¹⁶, and h_32 = 0, so c_2 = −1 and s_2 = 0: step 2 only changes the sign of rows 2 and 3, with r_22 ≈ 9 · 10⁻¹⁶. The run goes to the end, and H = QR up to rounding.',
      },
      valori: { H: [[3, 6, 1], [4, 8, 2], [0, 0, 3], [0, 0, 4]] },
      final: 'gata',
    },
    {
      id: 'aproape-dependente',
      titlu: { ro: 'independente, foarte aproape de unele dependente', en: 'independent, very close to dependent ones' },
      explicatie: {
        ro: 'Elementul h_21 este primul număr din dubla precizie mai mare decât h_11 = 3.5, deci coloanele 1 și 2 nu sunt proporționale, iar toate trei sunt liniar independente. Rotunjite, c_1 și s_1 ies însă egale, deci h_22 devine −s_1 + c_1 = 0. Cum h_32 este 0 de la început, la pasul 2 ρ = 0 și rularea se oprește la împărțirea la el. În calcul exact ar ajunge la capăt.',
        en: 'The entry h_21 is the first number of double precision larger than h_11 = 3.5, so columns 1 and 2 are not proportional, and all three are linearly independent. Rounded, however, c_1 and s_1 come out equal, so h_22 becomes −s_1 + c_1 = 0. Since h_32 is 0 from the start, at step 2 ρ = 0 and the run stops at the division by it. In exact arithmetic it would run to the end.',
      },
      valori: { H: [[3.5, 1, 1], [3.5000000000000004, 1, 2], [0, 0, 3], [0, 0, 4]] },
      final: 'eroare',
    },
    {
      id: 'foarte-mici',
      titlu: { ro: 'elemente de ordinul 10⁻¹⁷⁰', en: 'entries of the order of 10⁻¹⁷⁰' },
      explicatie: {
        ro: 'Coloanele sunt liniar independente, dar pătratele elementelor, de ordinul 10⁻³⁴⁰, sunt mai mici decât jumătate din cel mai mic număr pozitiv reprezentabil în dublă precizie (≈ 4.9 · 10⁻³²⁴), deci se rotunjesc la 0. La pasul 1 iese ρ = 0, iar rularea se oprește la împărțirea la el, în calculul lui c_1. Cu H împărțită la 3 · 10⁻¹⁷⁰, cel mai mare element al ei, rularea ajunge la capăt.',
        en: 'The columns are linearly independent, but the squares of the entries, of the order of 10⁻³⁴⁰, are smaller than half of the smallest positive number representable in double precision (≈ 4.9 · 10⁻³²⁴), so they are rounded to 0. At step 1 ρ = 0 comes out, and the run stops at the division by it, in the computation of c_1. With H divided by 3 · 10⁻¹⁷⁰, its largest entry, the run gets to the end.',
      },
      valori: { H: [[1e-170, 1e-170], [2e-170, 3e-170], [0, 1e-170]] },
      final: 'eroare',
    },
    {
      id: 'plina',
      titlu: { ro: 'coloane independente, dar nu superior Hessenberg', en: 'independent columns, but not upper Hessenberg' },
      explicatie: {
        ro: 'Elementul h_31 = 5 nu este citit niciodată, deci nu intră în ρ și rămâne sub diagonală. Rularea se termină fără niciun semnal, cu [5 2.2; 0 6.013; 5 0], care nu este superior triunghiulară, iar QR nu este H.',
        en: 'The entry h_31 = 5 is never read, so it does not enter ρ and stays below the diagonal. The run ends with no signal, with [5 2.2; 0 6.013; 5 0], which is not upper triangular, and QR is not H.',
      },
      valori: { H: [[3, 1], [4, 2], [5, 6]] },
      final: 'altRezultat',
    },
    {
      id: 'patrata',
      titlu: { ro: 'matrice pătrată: lipsește linia n + 1', en: 'square matrix: row n + 1 is missing' },
      explicatie: {
        ro: 'La pasul k = n = 2 se cere h_32, care nu există: H are doar două linii. Rularea se oprește. La o matrice superior Hessenberg pătrată coloana n nu are nimic sub diagonală, deci ajung n − 1 rotații.',
        en: 'At step k = n = 2 the entry h_32 is asked for, and it does not exist: H has only two rows. The run stops. In a square upper Hessenberg matrix column n has nothing below the diagonal, so n − 1 rotations are enough.',
      },
      valori: { H: [[3, 1], [4, 2]] },
      final: 'eroare',
    },
  ],
  iesiri: ['c', 's', 'H'],

  cost: { ro: '3n² + 2n flopi și n radicali', en: '3n² + 2n flops and n square roots' },
  // 3 flopi pentru ρ, doi pentru c_k si s_k si 6 pentru fiecare coloana j > k; schimbarea de semn din −s_k nu se numara
  estimare: (x) => 3 * x.forme.H[1] ** 2 + 2 * x.forme.H[1],

  forma: 'P_{n,n+1} \\cdots P_{2,3} P_{1,2} H = R, \\qquad P_{k,k+1} = \\begin{bmatrix} I_{k-1} & & & \\\\ & c_k & s_k & \\\\ & -s_k & c_k & \\\\ & & & I_{n-k} \\end{bmatrix}, \\qquad c_k^2 + s_k^2 = 1',
  etape: [
    {
      linii: [3, 5],
      tex: '\\rho = \\sqrt{h_{kk}^2 + h_{k+1,k}^2}, \\qquad c_k = h_{kk} / \\rho, \\qquad s_k = h_{k+1,k} / \\rho',
      text: {
        ro: 'rotația care anulează h_{k+1,k}, dată de c_k și s_k; în coloana k, sub diagonală, doar acest element poate fi nenul',
        en: 'the rotation that annihilates h_{k+1,k}, given by c_k and s_k; in column k, below the diagonal, only this entry can be nonzero',
      },
      notiuni: ['rotatie', 'norma'],
    },
    {
      linii: [6, 7],
      tex: 'r_{kk} = \\rho, \\qquad h_{k+1,k} = 0',
      text: { ro: 'coloana k după rotație: ρ pe diagonală și zero sub ea', en: 'column k after the rotation: ρ on the diagonal and zero below it' },
    },
    {
      linii: [8, 11],
      tex: '\\begin{bmatrix} h_{kj} \\\\ h_{k+1,j} \\end{bmatrix} \\leftarrow \\begin{bmatrix} c_k & s_k \\\\ -s_k & c_k \\end{bmatrix} \\begin{bmatrix} h_{kj} \\\\ h_{k+1,j} \\end{bmatrix}, \\quad j = k+1 : n',
      text: {
        ro: 'aceeași rotație se aplică pe fiecare coloană j > k; se schimbă doar liniile k și k + 1, deci matricea rămâne superior Hessenberg',
        en: 'the same rotation is applied to every column j > k; only rows k and k + 1 change, so the matrix stays upper Hessenberg',
      },
      matrice: {
        nume: 'P_(k,k+1)',
        text: {
          ro: 'rotația ca matrice; algoritmul nu o formează, o aplică prin c_k și s_k',
          en: 'the rotation as a matrix; the algorithm never forms it, it applies it through c_k and s_k',
        },
        calcul: (m) => (gata(m) ? rotatia(m, m.scalari.k) : null),
      },
    },
  ],
  notiuni: ['hessenberg', 'qr', 'factorizare_qr', 'ortogonala'],

  legaturi: [
    {
      cu: 'ORTHT_H',
      fel: 'metoda',
      schimbare: {
        ro: 'Pasul k înmulțește cu o rotație, dată de c_k și s_k, în loc de un reflector cu două componente, dat de u_kk, u_{k+1,k} și β_k.',
        en: 'Step k multiplies by a rotation, given by c_k and s_k, instead of a reflector with two components, given by u_kk, u_{k+1,k} and β_k.',
      },
      castig: {
        ro: 'ORTHT_HROT face 3n² + 2n flopi, față de 4n² + 2n la ORTHT_H, și păstrează două numere pe pas, nu trei, dar se oprește și când ρ = 0 chiar la ultimul pas, unde ORTHT_H nu mai împarte la nimic. La n = 8 sunt 208 flopi, față de 272. În calcul exact, R este aceeași până la semnul liniilor.',
        en: 'ORTHT_HROT takes 3n² + 2n flops, against 4n² + 2n for ORTHT_H, and keeps two numbers per step, not three, but it stops also when ρ = 0 at the very last step, where ORTHT_H divides by nothing. For n = 8 there are 208 flops, against 272. In exact arithmetic, R is the same up to the sign of its rows.',
      },
    },
  ],

  zerouri: ZEROURI_H,
  vederi: [
    factorR('H'),
    {
      nume: 'Q',
      text: { ro: 'produsul transpuselor rotațiilor de până acum, P_(1,2)ᵀ P_(2,3)ᵀ ···: H = QR la final', en: 'the product of the transposes of the rotations so far, P_(1,2)ᵀ P_(2,3)ᵀ ···: H = QR at the end' },
      // s_k se scrie dupa c_k: cat timp lipseste, c_k singur nu da o rotatie
      calcul: (m) => (m.stare.s ? factorulQ(m, m.scrise('s').size) : null),
    },
  ],
  invariant,
  // H are n + 1 linii, deci costul se numara, ca la QR, pe o matrice cu o linie in plus
  liniaInPlus: true,
  scene: [
    {
      titlu: { ro: 'rotația perechii din coloana k', en: 'the rotation of the pair in column k' },
      text: {
        ro: 'Vectorul are componentele h_kk și h_{k+1,k} de la începutul pasului k. Rotația îl duce pe prima axă fără să îi schimbe lungimea, în punctul (ρ, 0) de pe cercul care trece prin vârful lui: a doua componentă, cea de sub diagonală, devine 0. Aceeași rotație se aplică apoi perechilor de pe liniile k și k + 1 din coloanele următoare. Imaginea vectorului apare după ce algoritmul calculează c_k și s_k.',
        en: 'The vector has the components h_kk and h_{k+1,k} at the start of step k. The rotation takes it onto the first axis without changing its length, to the point (ρ, 0) of the circle that passes through its tip: the second component, the one below the diagonal, becomes 0. The same rotation is then applied to the pairs in rows k and k + 1 of the next columns. The image of the vector appears after the algorithm computes c_k and s_k.',
      },
      legenda: {
        data: { ro: 'perechea (h_kk, h_{k+1,k})', en: 'the pair (h_kk, h_{k+1,k})' },
        rezultat: { ro: 'perechea rotită, (ρ, 0)', en: 'the rotated pair, (ρ, 0)' },
        ajutor: { ro: 'vectorii cu aceeași lungime', en: 'the vectors with the same length' },
      },
      forme: (m): Forma[] | null => {
        const { k, ρ } = m.scalari
        const H = matrice(m.stare, 'H')
        if (k === undefined || k >= H.m) return null
        // dupa c_k si s_k, in H perechea poate fi deja inlocuita cu (ρ, 0), deci se reface din ele
        const rotit = gata(m)
        const [x, y] = rotit ? [vector(m.stare, 'c').d[k - 1] * ρ, vector(m.stare, 's').d[k - 1] * ρ] : [la(H, k, k), la(H, k + 1, k)]
        const pereche: Forma = { fel: 'vector', la: [x, y], rol: 'data' }
        const raza = Math.hypot(x, y)
        if (raza === 0) return [pereche]
        const imaginea: Forma[] = rotit ? [{ fel: 'vector', la: [raza, 0], rol: 'rezultat' }] : []
        return [{ fel: 'cerc', centru: [0, 0], raza, rol: 'ajutor' }, pereche, ...imaginea]
      },
    },
  ],

  numpy: [
    '# liniile lui R pot avea semn opus fata de np.linalg.qr; R^T R = H^T H este aceeasi',
    'R_np = np.linalg.qr(H)[1]',
    'print("np.linalg.qr(H)[1] =", R_np, sep="\\n")',
    dif('{H}.T @ {H}', 'R_np.T @ R_np'),
  ],
  verifica: (d: DateVerificare) => [...verificaProdus('H', matrice(d.intrari, 'H'), factorulQ(d, vector(d.stare, 's').n), matrice(d.stare, 'H')), subDiagonala(d, 'H')],
  teste: {
    forme: TESTE_H.forme,
    cost: { intrari: TESTE_H.deOrdin, ordin: 2, exact: true },
    invariant: { intrari: (r) => TESTE_H.deOrdin(5, r), pasi: 5 },
    stricat: ['-s_k h_kj + c_k h_{k+1,j}', 's_k h_kj + c_k h_{k+1,j}'],
  },
}

export default fisa

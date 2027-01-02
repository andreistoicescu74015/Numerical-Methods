import { dif } from '../comun'
import { cate, invariantQR, matrice } from '../factori'
import type { Fisa, Invariant } from '../fisa'
import { TRIANGULARIZARE } from './_comun'
import { MATRICEA_H, NICIUN_PAS, PROBLEMA, PROGRAME, TESTE_H, ZEROURI_H, subSubdiagonala } from './_hessenberg'
import { abatereReflectori, factorQ, factorR, reflectorulPasului, subDiagonala, verificaReflectori } from './_nescalat'

// Formulele sunt cele de la QR; in plus, matricea curenta trebuie sa ramana superior Hessenberg.
const deLaQR = invariantQR('H', 'β', TRIANGULARIZARE)
const invariant: Invariant = {
  tex: deLaQR.tex,
  text: ({ completi: c }) =>
    c === 0
      ? NICIUN_PAS
      : {
          ro: `Dacă H este superior Hessenberg, matricea curentă este H înmulțită cu ${cate(c, 'primul reflector, U_1', 'primii {0} reflectori, U_1 până la U_{0}')}: are zerouri sub diagonală în ${cate(c, 'prima coloană', 'primele {0} coloane')} și este tot superior Hessenberg, iar norma euclidiană (lungimea) fiecărei coloane a rămas cea din H.`,
          en: `If H is upper Hessenberg, the current matrix is H multiplied by ${cate(c, 'the first reflector, U_1', 'the first {0} reflectors, U_1 to U_{0}')}: it has zeros below the diagonal in ${cate(c, 'the first column', 'the first {0} columns')} and is still upper Hessenberg, and the Euclidean norm (the length) of every column is still the one in H.`,
        },
  abatere: (m) => Math.max(abatereReflectori(m, matrice(m.intrari, 'H'), matrice(m.stare, 'H')), subSubdiagonala(m)),
  seMentine: {
    formula: deLaQR.seMentine?.formula,
    text: {
      ro: 'La începutul pasului k, primele k − 1 coloane au zerouri sub diagonală, iar matricea curentă este superior Hessenberg, deci în coloana k, de la diagonală în jos, doar h_kk și h_ik, cu i = k + 1, pot fi nenule. Vectorul u_k are aceste două elemente, cu σ adunat la primul, și zerouri în rest, deci U_k schimbă doar liniile k și i. Produsul scalar dintre u_k și coloana k este σ² + σ h_kk = σ u_kk = β_k, deci din coloana k se scade chiar u_k: pe diagonală rămâne −σ (instrucțiunea h_kk ← r_kk = −σ), iar sub ea, zero (instrucțiunea următoare). Ultimele două instrucțiuni scad din coloana j > k vectorul u_k înmulțit cu τ (împărțirea cere β_k ≠ 0). În primele k − 1 coloane liniile k și i au doar zerouri, deci nu se schimbă nimic. Zerourile de sub diagonală ocupă astfel primele k coloane, iar liniile de sub linia i nu s-au schimbat, deci matricea este tot superior Hessenberg. U_k este ortogonală, deci păstrează norma euclidiană a fiecărei coloane. Dacă la k = n iese σ = 0, atunci, în calcul exact, coloana n are deja zerouri de la diagonală în jos, iar pasul nu schimbă nimic.',
      en: 'At the start of step k, the first k − 1 columns have zeros below the diagonal, and the current matrix is upper Hessenberg, so in column k, from the diagonal down, only h_kk and h_ik, with i = k + 1, can be nonzero. The vector u_k has these two entries, with σ added to the first one, and zeros elsewhere, so U_k changes only rows k and i. The dot product of u_k and column k is σ² + σ h_kk = σ u_kk = β_k, so exactly u_k is subtracted from column k: −σ is left on the diagonal (the instruction h_kk ← r_kk = −σ), and zero below it (the next instruction). The last two instructions subtract the vector u_k times τ from column j > k (the division needs β_k ≠ 0). In the first k − 1 columns rows k and i have only zeros, so nothing changes. The zeros below the diagonal thus fill the first k columns, and the rows below row i have not changed, so the matrix is still upper Hessenberg. U_k is orthogonal, so it keeps the Euclidean norm of every column. If σ = 0 comes out at k = n, then, in exact arithmetic, column n already has zeros from the diagonal down, and the step changes nothing.',
    },
  },
}

const fisa: Fisa = {
  id: 'ORTHT_H',
  capitol: 'cmmp',
  grup: 'triangularizare',
  ordine: 30,
  fel: 'direct',
  problema: 'ortogonalizare',
  titlu: { ro: 'ORTHT_H, triangularizare ortogonală cu reflectori pe o matrice superior Hessenberg', en: 'ORTHT_H, orthogonal triangularization of an upper Hessenberg matrix with reflectors' },
  nume: { ro: 'ORTHT_H', en: 'ORTHT_H' },
  rezumat: { ro: 'R prin reflectori, H Hessenberg', en: 'R by reflection, H Hessenberg' },
  descriere: {
    ro: 'Aduce o matrice superior Hessenberg H, cu n + 1 linii și n coloane, la forma superior triunghiulară R prin n reflectori Householder: U_n ··· U_1 H = R, deci H = QR cu Q = U_1 ··· U_n ortogonală. H are zerouri sub prima subdiagonală (h_ij = 0 pentru i > j + 1), deci în coloana k este de anulat un singur element, h_{k+1,k}. De aceea vectorul u_k are doar două componente care pot fi nenule, u_kk și u_{k+1,k}, iar pasul k schimbă doar liniile k și k + 1. R se scrie peste H, vectorii u_k în coloanele lui U, iar scalarii β_k = ‖u_k‖²/2 în vectorul β. Matricea Q nu se formează.',
    en: 'Brings an upper Hessenberg matrix H, with n + 1 rows and n columns, to upper triangular form R with n Householder reflectors: U_n ··· U_1 H = R, so H = QR with Q = U_1 ··· U_n orthogonal. H has zeros below the first subdiagonal (h_ij = 0 for i > j + 1), so column k has a single entry to annihilate, h_{k+1,k}. This is why the vector u_k has only two components that can be nonzero, u_kk and u_{k+1,k}, and step k changes only rows k and k + 1. R overwrites H, the vectors u_k go into the columns of U, and the scalars β_k = ‖u_k‖²/2 into the vector β. The matrix Q is not formed.',
  },
  precizie: {
    ro: 'Când coloana k este combinație liniară a celor dinainte, sau foarte aproape de una, h_kk poate ieși la pasul k, din rotunjiri, 0 sau un număr foarte mic; dacă și h_{k+1,k} = 0, rularea se oprește în primul caz la împărțirea la β_k, pentru k < n, chiar dacă toate coloanele sunt liniar independente, iar în al doilea merge mai departe și, când ajunge la capăt, H = QR până la rotunjiri. În dublă precizie, pătratele elementelor pot ieși prea mari, pot deveni 0 sau pot pierde cifre: la elemente de ordinul 10²⁰⁰ rularea se oprește la calculul lui σ; la elemente de ordinul 10⁻¹⁷⁰ iese σ = 0 și rularea se oprește la împărțirea la β_k, pentru k < n; la elemente de ordinul 10⁻¹⁶¹ ajunge la capăt fără niciun semnal, dar QR poate avea doar primele două sau trei cifre ale lui H.',
    en: 'When column k is a linear combination of the ones before it, or very close to one, h_kk can come out at step k, from rounding, as 0 or as a very small number; if h_{k+1,k} = 0 too, in the first case the run stops at the division by β_k, for k < n, even if all the columns are linearly independent, and in the second it goes on and, when it gets to the end, H = QR up to rounding. In double precision, the squares of the entries can come out too large, become 0 or lose digits: for entries of the order of 10²⁰⁰ the run stops at the computation of σ; for entries of the order of 10⁻¹⁷⁰, σ = 0 comes out and the run stops at the division by β_k, for k < n; for entries of the order of 10⁻¹⁶¹ it gets to the end with no signal, but QR can have only the first two or three digits of H.',
  },
  alegere: {
    ro: 'Când se cer reflectorii, nu rotațiile: R este, în calcul exact și până la semnul liniilor, cea de la ORTHT_HROT, dar costă 4n² + 2n flopi, nu 3n² + 2n.',
    en: 'When reflectors are asked for, not rotations: R is, in exact arithmetic and up to the sign of its rows, the one of ORTHT_HROT, but it costs 4n² + 2n flops, not 3n² + 2n.',
  },
  echivalent: [
    {
      apel: 'numpy.linalg.qr(H)',
      diferenta: {
        ro: 'Calculează aceeași factorizare H = QR, pentru orice matrice, nu doar pentru una superior Hessenberg; când coloanele sunt liniar independente, R este, în calcul exact, cea de aici până la semnul liniilor. Întoarce Q și R ca două matrice, Q cu n + 1 linii și n coloane și R pătrată, fără ultima linie, nulă, nu vectorii Householder și β.',
        en: 'It computes the same factorization H = QR, for any matrix, not only for an upper Hessenberg one; when the columns are linearly independent, R is, in exact arithmetic, the one here up to the sign of its rows. It returns Q and R as two matrices, Q with n + 1 rows and n columns and R square, without the last row, which is zero, not the Householder vectors and β.',
      },
    },
  ],

  surse: [
    { ...PROBLEMA, ce: 'pseudocod' },
    { doc: 'laborator', nr: 4, loc: 'Algoritmul 4.4', ce: 'teorie', pentru: { ro: 'Vectorul nescalat', en: 'The unscaled vector' } },
    { doc: 'carte', loc: 'secțiunea 3.1', ce: 'teorie', pentru: { ro: 'Convenția sgn(0) = 1', en: 'The convention sgn(0) = 1' } },
    { doc: 'carte', loc: 'relația (3.152)', ce: 'teorie', pentru: { ro: 'Stabilitatea', en: 'Stability' } },
    { ...PROBLEMA, ce: 'cost' },
    { doc: 'laborator', nr: 4, loc: 'sarcina B.3', ce: 'problema' },
  ],
  fataDeSursa: [
    {
      linii: [1, 1],
      text: {
        ro: 'Linie adăugată: declarația lui U și a lui β. În seminar, pseudocodul scrie în ele fără să le declare.',
        en: 'Added line: the declaration of U and of β. In the seminar, the pseudocode writes into them without declaring them.',
      },
    },
    {
      linii: [4, 5],
      text: {
        ro: 'Cele două componente ale lui u_k se scriu aici în coloana k a lui U, U(k, k) și U(k + 1, k). În seminar, liniile dau u_kk și u_{k+1,k}, fără să numească tabloul.',
        en: 'The two components of u_k are written here into column k of U, U(k, k) and U(k + 1, k). In the seminar, the lines give u_kk and u_{k+1,k}, without naming the array.',
      },
    },
    {
      linii: [8, 8],
      text: {
        ro: 'Linie adăugată: zeroul de sub diagonală, ca H să fie la sfârșit chiar R. În seminar, pseudocodul lasă acolo vechiul h_{k+1,k}; linia este în programul MATLAB al aceluiași algoritm.',
        en: 'Added line: the zero below the diagonal, so that H is R itself at the end. In the seminar, the pseudocode leaves the old h_{k+1,k} there; the line is in the MATLAB program of the same algorithm.',
      },
    },
    {
      text: {
        ro: 'Ieșirile sunt U, β și H, în care rămâne R. În seminar, algoritmul care formează Q cere doar U și β, iar programul MATLAB întoarce R într-un tablou separat.',
        en: 'The outputs are U, β and H, which holds R. In the seminar, the algorithm that forms Q asks only for U and β, and the MATLAB program returns R in a separate array.',
      },
    },
    {
      text: {
        ro: 'H are n + 1 linii, ca în seminar. În laborator are m > n linii; cele de după linia n + 1 sunt atunci nule, deci se pot lăsa deoparte.',
        en: 'H has n + 1 rows, as in the seminar. In the laboratory it has m > n rows; the ones after row n + 1 are then zero, so they can be left out.',
      },
    },
    {
      linii: [3, 3],
      text: {
        ro: 'Aici sgn(0) = 1, ca în cartea cursului.',
        en: 'Here sgn(0) = 1, as in the course book.',
      },
      greseala: {
        loc: PROGRAME,
        scrie: {
          ro: 'În seminar, programul MATLAB ORTHT_H ia semnul lui σ cu "sign(H(k,k))".',
          en: 'In the seminar, the MATLAB program ORTHT_H takes the sign of σ with "sign(H(k,k))".',
        },
        corect: {
          ro: 'Pentru h_kk = 0 semnul trebuie luat 1, iar în MATLAB sign(0) = 0: pe H = [0 1; 2 3; 0 4], cu coloane liniar independente, programul găsește σ = 0 și β_1 = 0, împarte la 0 și întoarce r_12 = NaN.',
          en: 'For h_kk = 0 the sign must be taken as 1, and in MATLAB sign(0) = 0: on H = [0 1; 2 3; 0 4], with linearly independent columns, the program finds σ = 0 and β_1 = 0, divides by 0 and returns r_12 = NaN.',
        },
      },
    },
    {
      linii: [3, 3],
      greseala: {
        loc: PROGRAME,
        scrie: {
          ro: 'În seminar, sub radicalul din programul MATLAB ORTHT_H scrie "H(k,k)^H(k,k)".',
          en: 'In the seminar, under the square root of the MATLAB program ORTHT_H it says "H(k,k)^H(k,k)".',
        },
        corect: {
          ro: 'Este H(k,k)*H(k,k), pătratul lui h_kk. Cu linia tipărită, pe matricea exemplului de pornire iese r_11 = −√(3³ + 4²) ≈ −6.557, nu −5.',
          en: 'It is H(k,k)*H(k,k), the square of h_kk. With the printed line, the matrix of the starting example gives r_11 = −√(3³ + 4²) ≈ −6.557, not −5.',
        },
      },
    },
    {
      linii: [10, 10],
      text: {
        ro: 'Aici coloanele lui H sunt cerute liniar independente, deci, în calcul exact, β_k ≠ 0 la fiecare pas și împărțirea nu are nevoie de un test.',
        en: 'Here the columns of H are required to be linearly independent, so, in exact arithmetic, β_k ≠ 0 at every step and the division needs no test.',
      },
      greseala: {
        loc: PROBLEMA,
        scrie: {
          ro: 'În seminar, din algoritmul cu reflectori lipsește cazul σ = 0, deși lui H i se cere doar să fie superior Hessenberg: în calcul exact, când o coloană k < n este combinație liniară a celor dinainte, β_k = 0, iar pasul împarte la el.',
          en: 'In the seminar, the case σ = 0 is missing from the algorithm with reflectors, although H is only asked to be upper Hessenberg: in exact arithmetic, when a column k < n is a linear combination of the ones before it, β_k = 0, and the step divides by it.',
        },
        corect: {
          ro: 'Când σ = 0, pasul trebuie sărit, cu β_k = 0, adică U_k = I: în calcul exact, atunci nu este nimic de anulat.',
          en: 'When σ = 0, the step must be skipped, with β_k = 0, that is U_k = I: in exact arithmetic, there is then nothing to annihilate.',
        },
      },
    },
    {
      greseala: {
        loc: PROBLEMA,
        scrie: {
          ro: 'În seminar scrie "R = U_n ··· U_2 U_1 ZH".',
          en: 'The seminar writes "R = U_n ··· U_2 U_1 ZH".',
        },
        corect: {
          ro: 'Este R = U_n ··· U_2 U_1 H: nicio matrice Z nu intră în calcul.',
          en: 'It is R = U_n ··· U_2 U_1 H: no matrix Z enters the computation.',
        },
      },
    },
    {
      linii: [11, 12],
      greseala: {
        loc: PROBLEMA,
        scrie: {
          ro: 'În seminar, ultimii doi pași ai buclei după j au amândoi numărul "2.".',
          en: 'In the seminar, the last two steps of the loop over j both have the number "2.".',
        },
        corect: {
          ro: 'Sunt pașii 2 și 3 și se fac amândoi: primul schimbă linia k, al doilea linia k + 1.',
          en: 'They are steps 2 and 3, and both are done: the first changes row k, the second row k + 1.',
        },
      },
    },
  ],

  sursa: `fie U[n+1, n], β[n]
pentru k = 1 : n
    σ ← sgn(h_kk) √(h_kk^2 + h_{k+1,k}^2)
    U(k, k) ← u_kk = h_kk + σ
    U(k+1, k) ← u_{k+1,k} = h_{k+1,k}
    β_k ← u_kk σ
    h_kk ← r_kk = -σ
    h_{k+1,k} ← 0
    pentru j = k+1 : n
        τ ← (u_kk h_kj + u_{k+1,k} h_{k+1,j}) / β_k
        h_kj ← h_kj - τ u_kk
        h_{k+1,j} ← h_{k+1,j} - τ u_{k+1,k}`,
  pastrate: ['u'],
  variabile: {
    U: { ro: 'vectorii Householder nescalați: u_k în coloana k, nenul doar pe liniile k și k + 1', en: 'the unscaled Householder vectors: u_k in column k, nonzero only in rows k and k + 1' },
    β: { ro: 'β_k = σ u_kk = ‖u_k‖²/2', en: 'β_k = σ u_kk = ‖u_k‖²/2' },
    H: { ro: 'R, cu zerouri sub diagonală', en: 'R, with zeros below the diagonal' },
    σ: { ro: 'norma perechii (h_kk, h_{k+1,k}), cu semnul lui h_kk; r_kk = −σ', en: 'the norm of the pair (h_kk, h_{k+1,k}), with the sign of h_kk; r_kk = −σ' },
    τ: { ro: 'τ = u_kᵀ H(:, j) / β_k: de câte ori se scade u_k din coloana j', en: 'τ = u_kᵀ H(:, j) / β_k: how many times u_k is subtracted from column j' },
  },

  intrari: [MATRICEA_H],
  exemple: [
    {
      id: 'sigma-5',
      titlu: { ro: 'σ = 5 la fiecare pas', en: 'σ = 5 at every step' },
      explicatie: {
        ro: 'La fiecare pas perechea (h_kk, h_{k+1,k}) este (3, 4), deci σ = 5, u_k are componentele 8 și 4, iar β_k = 40. R iese cu numere întregi: [−5 −4 −5; 0 −5 −4; 0 0 −5; 0 0 0]. Sunt 42 de flopi, față de 74 la QR pe aceeași matrice.',
        en: 'At every step the pair (h_kk, h_{k+1,k}) is (3, 4), so σ = 5, u_k has the components 8 and 4, and β_k = 40. R comes out with integers: [−5 −4 −5; 0 −5 −4; 0 0 −5; 0 0 0]. This takes 42 flops, against 74 for QR on the same matrix.',
      },
      valori: { H: [[3, 0, 3], [4, 5, 4], [0, 4, 5], [0, 0, 4]] },
      final: 'gata',
    },
    {
      id: 'diagonala-zero',
      titlu: { ro: 'h_11 = 0: sgn(0) = 1', en: 'h_11 = 0: sgn(0) = 1' },
      explicatie: {
        ro: 'Cu sgn(0) = 1, σ = 2, u_11 = u_21 = 2, β_1 = 4 și r_11 = −2, iar coloana 2 devine (−3, −1, 4). La pasul 2, σ = −√17 și r_22 = √17 ≈ 4.123. Cu sgn(0) = 0, β_1 ar fi 0, iar calculul lui τ ar împărți la 0.',
        en: 'With sgn(0) = 1, σ = 2, u_11 = u_21 = 2, β_1 = 4 and r_11 = −2, and column 2 becomes (−3, −1, 4). At step 2, σ = −√17 and r_22 = √17 ≈ 4.123. With sgn(0) = 0, β_1 would be 0, and computing τ would divide by 0.',
      },
      valori: { H: [[0, 1], [2, 3], [0, 4]] },
      final: 'gata',
    },
    {
      id: 'coloana-nula',
      titlu: { ro: 'coloane dependente: prima este nulă', en: 'dependent columns: the first one is zero' },
      explicatie: {
        ro: 'La pasul 1, h_11 = h_21 = 0, deci σ = 0 și β_1 = 0, iar calculul lui τ pentru coloana 2 împarte la β_1: rularea se oprește. QR, care sare pasul cu σ = 0, duce aceeași matrice la capăt.',
        en: 'At step 1, h_11 = h_21 = 0, so σ = 0 and β_1 = 0, and computing τ for column 2 divides by β_1: the run stops. QR, which skips the step with σ = 0, takes the same matrix to the end.',
      },
      valori: { H: [[0, 1], [0, 2], [0, 3]] },
      final: 'eroare',
    },
    {
      id: 'ultima-dependenta',
      titlu: { ro: 'doar ultima coloană este dependentă', en: 'only the last column is dependent' },
      explicatie: {
        ro: 'A doua coloană este dublul primei. La pasul 2 ies h_22 = h_32 = 0, deci σ = 0 și β_2 = 0, dar după coloana 2 nu mai este alta, așa că nu se împarte la β_2: rularea merge până la capăt, cu R = [−√2 −2√2; 0 0; 0 0] și U_2 = I.',
        en: 'The second column is twice the first. At step 2, h_22 = h_32 = 0 come out, so σ = 0 and β_2 = 0, but there is no other column after column 2, so there is no division by β_2: the run goes to the end, with R = [−√2 −2√2; 0 0; 0 0] and U_2 = I.',
      },
      valori: { H: [[1, 2], [1, 2], [0, 0]] },
      final: 'gata',
    },
    {
      id: 'dependente-fara-oprire',
      titlu: { ro: 'coloane dependente, fără oprire', en: 'dependent columns, with no stop' },
      explicatie: {
        ro: 'A doua coloană este dublul primei, deci în calcul exact β_2 = 0 și rularea s-ar opri. Aici h_22 iese ≈ 4 · 10⁻¹⁶, iar h_32 = 0, așa că pasul 2 doar schimbă semnul liniei 2: r_22 ≈ −4 · 10⁻¹⁶ și r_23 ≈ 0.447. Rularea merge până la capăt, iar H = QR până la rotunjiri.',
        en: 'The second column is twice the first, so in exact arithmetic β_2 = 0 and the run would stop. Here h_22 comes out ≈ 4 · 10⁻¹⁶, and h_32 = 0, so step 2 only changes the sign of row 2: r_22 ≈ −4 · 10⁻¹⁶ and r_23 ≈ 0.447. The run goes to the end, and H = QR up to rounding.',
      },
      valori: { H: [[1, 2, 1], [2, 4, 1], [0, 0, 3], [0, 0, 4]] },
      final: 'gata',
    },
    {
      id: 'aproape-dependente',
      titlu: { ro: 'independente, foarte aproape de unele dependente', en: 'independent, very close to dependent ones' },
      explicatie: {
        ro: 'În dublă precizie 0.2 se păstrează rotunjit, puțin mai mare, deci 5 · 0.2 − 1 · 1 = 2⁻⁵⁴, nu 0, iar coloanele sunt liniar independente. La pasul 2 rotunjirile dau însă h_22 = 0, iar h_32 este 0 de la început: β_2 = 0 și rularea se oprește la împărțirea la el. În calcul exact ar ajunge la capăt.',
        en: 'In double precision 0.2 is stored rounded, slightly larger, so 5 · 0.2 − 1 · 1 = 2⁻⁵⁴, not 0, and the columns are linearly independent. At step 2, however, the roundings give h_22 = 0, and h_32 is 0 from the start: β_2 = 0 and the run stops at the division by it. In exact arithmetic it would run to the end.',
      },
      valori: { H: [[5, 1, 1], [1, 0.2, 1], [0, 0, 3], [0, 0, 4]] },
      final: 'eroare',
    },
    {
      id: 'foarte-mici',
      titlu: { ro: 'elemente de ordinul 10⁻¹⁷⁰', en: 'entries of the order of 10⁻¹⁷⁰' },
      explicatie: {
        ro: 'Coloanele sunt liniar independente, dar pătratele elementelor, de ordinul 10⁻³⁴⁰, sunt mai mici decât jumătate din cel mai mic număr pozitiv reprezentabil în dublă precizie (≈ 4.9 · 10⁻³²⁴), deci se rotunjesc la 0. La pasul 1 ies σ = 0 și β_1 = 0, iar rularea se oprește la împărțirea la β_1. Cu H împărțită la 3 · 10⁻¹⁷⁰, cel mai mare element al ei, rularea ajunge la capăt.',
        en: 'The columns are linearly independent, but the squares of the entries, of the order of 10⁻³⁴⁰, are smaller than half of the smallest positive number representable in double precision (≈ 4.9 · 10⁻³²⁴), so they are rounded to 0. At step 1 σ = 0 and β_1 = 0 come out, and the run stops at the division by β_1. With H divided by 3 · 10⁻¹⁷⁰, its largest entry, the run gets to the end.',
      },
      valori: { H: [[1e-170, 1e-170], [2e-170, 3e-170], [0, 1e-170]] },
      final: 'eroare',
    },
    {
      id: 'plina',
      titlu: { ro: 'coloane independente, dar nu superior Hessenberg', en: 'independent columns, but not upper Hessenberg' },
      explicatie: {
        ro: 'Elementul h_31 = 5 nu este citit niciodată, deci nu intră în σ și rămâne sub diagonală. Rularea se termină fără niciun semnal, cu [−5 −2.2; 0 −6.013; 5 0], care nu este superior triunghiulară, iar QR nu este H.',
        en: 'The entry h_31 = 5 is never read, so it does not enter σ and stays below the diagonal. The run ends with no signal, with [−5 −2.2; 0 −6.013; 5 0], which is not upper triangular, and QR is not H.',
      },
      valori: { H: [[3, 1], [4, 2], [5, 6]] },
      final: 'altRezultat',
    },
    {
      id: 'patrata',
      titlu: { ro: 'matrice pătrată: lipsește linia n + 1', en: 'square matrix: row n + 1 is missing' },
      explicatie: {
        ro: 'La pasul k = n = 2 se cere h_32, care nu există: H are doar două linii. Rularea se oprește. La o matrice superior Hessenberg pătrată coloana n nu are nimic sub diagonală, deci ajung n − 1 reflectori.',
        en: 'At step k = n = 2 the entry h_32 is asked for, and it does not exist: H has only two rows. The run stops. In a square upper Hessenberg matrix column n has nothing below the diagonal, so n − 1 reflectors are enough.',
      },
      valori: { H: [[3, 1], [4, 2]] },
      final: 'eroare',
    },
  ],
  iesiri: ['U', 'β', 'H'],

  cost: { ro: '4n² + 2n flopi și n radicali', en: '4n² + 2n flops and n square roots' },
  // 4 flopi pentru σ, unu pentru u_kk, unu pentru β_k si 8 pentru fiecare coloana j > k
  estimare: (x) => 4 * x.forme.H[1] ** 2 + 2 * x.forme.H[1],

  forma: 'U_n \\cdots U_2 U_1 H = R, \\qquad U_k = I_{n+1} - \\dfrac{u_k u_k^T}{\\beta_k}, \\qquad u_k = (0, \\dots, 0, u_{kk}, u_{k+1,k}, 0, \\dots, 0)^T',
  etape: [
    {
      linii: [3, 3],
      tex: '\\sigma = \\operatorname{sgn}(h_{kk}) \\sqrt{h_{kk}^2 + h_{k+1,k}^2}',
      text: {
        ro: 'norma perechii (h_kk, h_{k+1,k}), cu semnul lui h_kk; în coloana k, de la diagonală în jos, doar aceste două elemente pot fi nenule',
        en: 'the norm of the pair (h_kk, h_{k+1,k}), with the sign of h_kk; in column k, from the diagonal down, only these two entries can be nonzero',
      },
      notiuni: ['norma'],
    },
    {
      linii: [4, 6],
      tex: 'u_{kk} = h_{kk} + \\sigma, \\quad u_{k+1,k} = h_{k+1,k}, \\qquad \\beta_k = \\sigma u_{kk}',
      text: {
        ro: 'vectorul Householder nescalat al pasului k, cu două componente; h_kk și σ au același semn, deci h_kk + σ nu pierde cifre, iar β_k este jumătate din ‖u_k‖²',
        en: 'the unscaled Householder vector of step k, with two components; h_kk and σ have the same sign, so h_kk + σ loses no digits, and β_k is half of ‖u_k‖²',
      },
      notiuni: ['reflector', 'anulare'],
    },
    {
      linii: [7, 8],
      tex: 'r_{kk} = -\\sigma, \\qquad h_{k+1,k} = 0',
      text: { ro: 'coloana k după reflector: −σ pe diagonală și zero sub ea', en: 'column k after the reflector: −σ on the diagonal and zero below it' },
    },
    {
      linii: [9, 12],
      tex: 'H(k\\!:\\!k+1,\\, j) \\leftarrow H(k\\!:\\!k+1,\\, j) - \\tau \\begin{bmatrix} u_{kk} \\\\ u_{k+1,k} \\end{bmatrix}, \\qquad \\tau = \\dfrac{u_{kk} h_{kj} + u_{k+1,k} h_{k+1,j}}{\\beta_k}',
      text: {
        ro: 'reflectorul U_k se aplică pe fiecare coloană j > k; se schimbă doar liniile k și k + 1, deci matricea rămâne superior Hessenberg',
        en: 'the reflector U_k is applied to every column j > k; only rows k and k + 1 change, so the matrix stays upper Hessenberg',
      },
      matrice: reflectorulPasului,
    },
  ],
  notiuni: ['hessenberg', 'qr', 'ortogonala', 'stabilitate_inversa'],

  legaturi: [
    {
      cu: 'QR',
      fel: 'structura',
      schimbare: {
        ro: 'Suma din σ are doi termeni, vectorul u_k are două componente, iar actualizarea unei coloane schimbă două linii, pentru că sub h_{k+1,k} sunt doar zerouri. Vectorul nu se împarte la σ și stă în U, nu sub diagonală. Testul σ ≠ 0 lipsește.',
        en: 'The sum in σ has two terms, the vector u_k has two components, and the update of a column changes two rows, because below h_{k+1,k} there are only zeros. The vector is not divided by σ and sits in U, not below the diagonal. The test σ ≠ 0 is missing.',
      },
      castig: {
        ro: 'ORTHT_H face 4n² + 2n flopi, față de ≈ 4n³/3 + 7n²/2 la QR pe aceeași matrice, dar se oprește la un pas k < n cu σ = 0, pe care QR îl sare. La n = 8 sunt 272 de flopi, față de 924.',
        en: 'ORTHT_H takes 4n² + 2n flops, against ≈ 4n³/3 + 7n²/2 for QR on the same matrix, but it stops at a step k < n with σ = 0, which QR skips. For n = 8 there are 272 flops, against 924.',
      },
      intrari: { H: 'A' },
    },
  ],

  zerouri: ZEROURI_H,
  vederi: [factorR('H'), factorQ('H')],
  invariant,
  // H are n + 1 linii, deci costul se numara, ca la QR, pe o matrice cu o linie in plus
  liniaInPlus: true,

  numpy: [
    '# liniile lui R pot avea semn opus fata de np.linalg.qr; R^T R = H^T H este aceeasi',
    'R_np = np.linalg.qr(H)[1]',
    'print("np.linalg.qr(H)[1] =", R_np, sep="\\n")',
    dif('{H}.T @ {H}', 'R_np.T @ R_np'),
  ],
  verifica: (d) => [...verificaReflectori(d, 'H'), subDiagonala(d, 'H')],
  teste: {
    forme: TESTE_H.forme,
    cost: { intrari: TESTE_H.deOrdin, ordin: 2, exact: true },
    invariant: { intrari: (r) => TESTE_H.deOrdin(5, r), pasi: 5 },
    stricat: ['h_kj - τ u_kk', 'h_kj + τ u_kk'],
  },
}

export default fisa

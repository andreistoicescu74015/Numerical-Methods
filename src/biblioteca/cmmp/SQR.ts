import { diferenta, matvec, norma2, normaMax, transpusa } from '../../motor/numeric'
import { vectorDin } from '../../motor/valori'
import { matrice, scara, vector, verificaQR } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { dif } from '../comun'
import { factoriQR, invariantQR } from '../factori'
import type { Fisa, Moment, Scena } from '../fisa'
import * as gen from '../generatoare'
import { celeMaiMiciPatrate } from '../plan'
import { ALGORITM_QR, DEOSEBIRI_QR, ETAPE_QR, SURSA_QR, TRADUCERI_QR, TRIANGULARIZARE, VARIABILE_QR, reflectorulPasului, triangularizare } from './_comun'

const ALGORITM: Sursa = { doc: 'slide', curs: 'IV', titlu: 'Calculul solutiei CMMP: m > n' }
const TEOREMA: Sursa = { doc: 'slide', curs: 'IV', titlu: 'Rezolvarea problemei CMMP: m > n' }
const EXEMPLU: Sursa = { doc: 'slide', curs: 'IV', titlu: 'Problema CMMP - exemplul 1' }
const ALGORITM_CARTE: Sursa = { doc: 'carte', loc: 'Algoritmul 3.8' }

// Desenul are doua texte, dupa cum exista sau nu un singur punct cu reziduul de norma minima: ajutorul il pune pe
// desen, cu rolul 'rezultat', doar cand coloanele nu sunt dependente.
const desen = celeMaiMiciPatrate('A', 'b', 'x')
const cuSolutie = (da: boolean) => (m: Moment) => {
  const forme = desen(m)
  return forme?.some((f) => f.rol === 'rezultat') === da ? forme : null
}
const LEGENDA: NonNullable<Scena['legenda']> = {
  data: { ro: 'ecuațiile, ca drepte', en: 'the equations, as lines' },
  curent: { ro: 'x calculat de algoritm:', en: 'x computed by the algorithm:' },
}

const fisa: Fisa = {
  id: 'SQR',
  capitol: 'cmmp',
  grup: 'cmmp',
  ordine: 10,
  fel: 'direct',
  problema: 'cmmp',
  titlu: { ro: 'SQR, cele mai mici pătrate (CMMP)', en: 'SQR, least squares (CMMP)' },
  nume: { ro: 'SQR', en: 'SQR' },
  rezumat: { ro: 'x cu ‖b − Ax‖ minimă, pentru m > n, din QᵀA = R', en: 'the x with ‖b − Ax‖ minimal, for m > n, from QᵀA = R' },
  descriere: {
    ro: 'Pentru un sistem cu mai multe ecuații decât necunoscute (m > n), găsește x pentru care reziduul b − Ax are norma cât mai mică. Întâi triangularizează A cu algoritmul QR, apoi aplică aceiași reflectori pe b (d = Qᵀb) și rezolvă sistemul superior triunghiular format din primele n linii. Norma părții rămase din d, r = ‖d(n+1 : m)‖, este norma reziduului minim. Produsul AᵀA nu se formează, pentru că, în norma 2, numărul lui de condiționare este pătratul celui al lui A: κ(AᵀA) = κ(A)².',
    en: 'For a system with more equations than unknowns (m > n), finds the x for which the residual b − Ax has the smallest norm. It first triangularizes A with algorithm QR, then applies the same reflectors to b (d = Qᵀb) and solves the upper triangular system formed by the first n rows. The norm of the remaining part of d, r = ‖d(n+1 : m)‖, is the norm of the minimal residual. The product AᵀA is not formed, because, in the 2-norm, its condition number is the square of that of A: κ(AᵀA) = κ(A)².',
  },
  precizie: {
    ro: 'În dublă precizie algoritmul se poate opri la o împărțire la 0 și când coloanele sunt liniar independente, dar foarte apropiate de unele dependente. Dacă ajunge la capăt, x calculat este soluția exactă a aceleiași probleme cu A și b schimbate, relativ și în normă, cu cel mult de ordinul m n ε_M, unde ε_M este precizia mașinii; când A este rău condiționată, el poate fi totuși departe de soluția adevărată.',
    en: 'In double precision the algorithm can stop at a division by 0 also when the columns are linearly independent, but very close to dependent ones. If it runs to the end, the computed x is the exact solution of the same problem with A and b changed, relatively and in norm, by at most the order of m n ε_M, where ε_M is the machine precision; when A is ill conditioned, it can still be far from the true solution.',
  },
  echivalent: [
    {
      apel: 'numpy.linalg.lstsq(A, b, rcond=None)',
      diferenta: {
        ro: 'Întoarce, pe lângă x, pătratul normei reziduului, adică r², rangul și valorile singulare ale lui A. Dacă A are coloane liniar dependente, nu se oprește: dă soluția de normă minimă, iar în locul lui r² întoarce o listă goală.',
        en: 'It returns, besides x, the squared norm of the residual, that is r², the rank and the singular values of A. If A has linearly dependent columns, it does not stop: it gives the solution of minimal norm, and returns an empty list in place of r².',
      },
    },
  ],

  surse: [
    { ...ALGORITM, ce: 'pseudocod' },
    { ...ALGORITM_QR, ce: 'teorie', pentru: { ro: 'Triangularizarea', en: 'The triangularization' } },
    { ...TEOREMA, ce: 'teorie', pentru: { ro: 'Când este soluția unică', en: 'When the solution is unique' } },
    { doc: 'carte', loc: 'Propoziția 3.5', ce: 'teorie', pentru: { ro: 'κ(AᵀA) = κ(A)²', en: 'κ(AᵀA) = κ(A)²' } },
    { doc: 'carte', loc: 'relația (3.153)', ce: 'teorie', pentru: { ro: 'Stabilitatea', en: 'Stability' } },
    { ...TRIANGULARIZARE, ce: 'cost', pentru: { ro: 'Costul triangularizării', en: 'The cost of the triangularization' } },
    { ...ALGORITM_CARTE, ce: 'cost', pentru: { ro: 'Costul rezolvării', en: 'The cost of the solution' } },
  ],
  fataDeSursa: [
    {
      linii: [1, 14],
      text: {
        ro: 'Întâi este scris întreg algoritmul QR, desfășurat. În curs, SQR pornește de la ieșirea lui.',
        en: 'The whole algorithm QR is written first, unfolded. In the course, SQR starts from its output.',
      },
    },
    ...DEOSEBIRI_QR,
    {
      linii: [15, 15],
      greseala: {
        loc: ALGORITM,
        scrie: {
          ro: 'În curs scrie "Utilizand iesirea Alg. QR cu m ≥ n".',
          en: 'The course writes "Utilizand iesirea Alg. QR cu m ≥ n" (using the output of algorithm QR with m ≥ n).',
        },
        corect: {
          ro: 'Condiția este m > n: la m = n, algoritmul QR din curs calculează doar s = n − 1 reflectori, iar bucla ar citi β_n, care nu există.',
          en: 'The condition is m > n: for m = n, algorithm QR of the course computes only s = n − 1 reflectors, and the loop would read β_n, which does not exist.',
        },
      },
    },
    {
      linii: [16, 16],
      greseala: {
        loc: ALGORITM,
        scrie: {
          ro: 'În curs scrie "t = a_kk = 0".',
          en: 'The course writes "t = a_kk = 0".',
        },
        corect: {
          ro: 'Este t = a_kk, valoarea pe care ultima linie din buclă o pune la loc.',
          en: 'It is t = a_kk, the value that the last line of the loop puts back.',
        },
      },
    },
    {
      linii: [18, 18],
      text: {
        ro: 'Aici m > n, iar coloanele lui A sunt cerute liniar independente, deci, în calcul exact, β_k ≠ 0 la fiecare pas și împărțirea nu are nevoie de un test.',
        en: 'Here m > n, and the columns of A are required to be linearly independent, so, in exact arithmetic, β_k ≠ 0 at every step and the division needs no test.',
      },
      greseala: {
        loc: ALGORITM_CARTE,
        scrie: {
          ro: 'În cartea cursului scrie "Se presupune că matricea A este monică", adică doar cu coloanele liniar independente, ceea ce permite și o matrice pătrată nesingulară.',
          en: 'The course book writes "Se presupune că matricea A este monică" (A is assumed to be monic), that is only with linearly independent columns, which also allows a square nonsingular matrix.',
        },
        corect: {
          ro: 'Trebuie să se sară peste pașii cu β_k = 0: la m = n, algoritmul QR al cărții dă β_n = 0, iar la k = n se împarte la el.',
          en: 'The steps with β_k = 0 must be skipped: for m = n, algorithm QR of the book gives β_n = 0, and at k = n the algorithm divides by it.',
        },
      },
    },
    {
      linii: [21, 21],
      text: {
        ro: 'Linie adăugată: declarația vectorului x, de lungime n.',
        en: 'Added line: the declaration of the vector x, of length n.',
      },
    },
    {
      linii: [24, 24],
      text: {
        ro: 'Linie adăugată: r, norma reziduului minim. În curs ea apare în deducerea algoritmului, ca ‖d″‖.',
        en: 'Added line: r, the norm of the minimal residual. In the course it appears in the derivation of the algorithm, as ‖d″‖.',
      },
    },
    {
      greseala: {
        loc: EXEMPLU,
        scrie: {
          ro: 'În curs scrie "x* = [0.65; 0.003]", pentru că se taie la două zecimale elementele lui Qᵀ, apoi x_1 = 0.659.',
          en: 'The course writes "x* = [0.65; 0.003]", because the entries of Qᵀ, then x_1 = 0.659, are cut at two decimals.',
        },
        corect: {
          ro: 'Soluția este x* = (2/3, 0).',
          en: 'The solution is x* = (2/3, 0).',
        },
      },
    },
    {
      greseala: {
        loc: { doc: 'slide', curs: 'IV', titlu: 'Teme colocviu - cerinta' },
        scrie: {
          ro: 'În curs scrie "pentru CMMP aveti in Matlab A/b".',
          en: 'The course writes "pentru CMMP aveti in Matlab A/b" (for the least squares problem you have A/b in MATLAB).',
        },
        corect: {
          ro: 'Este A\\b, care pentru m > n dă o soluție în sensul celor mai mici pătrate. A/b înseamnă soluția X a ecuației Xb = A; cu b vector coloană, dă eroare de dimensiuni când A are cel puțin două coloane.',
          en: 'It is A\\b, which for m > n gives a least squares solution. A/b means the solution X of the equation Xb = A; with b a column vector, it gives a dimension error when A has at least two columns.',
        },
      },
    },
  ],

  sursa: `${SURSA_QR}
pentru k = 1 : n
    t ← a_kk    % r_kk, pus deoparte
    a_kk ← u_kk = β_k
    ν ← (Σ_{i=k}^{m} u_ik b_i) / β_k
    b_i ← b_i - ν u_ik, i = k : m
    a_kk ← t
fie x[n]
pentru k = n : -1 : 1
    x_k ← (b_k - Σ_{j=k+1}^{n} a_kj x_j) / a_kk
r ← ‖b(n+1:m)‖`,
  pastrate: ['u'],
  traduceri: { ...TRADUCERI_QR, '% r_kk, pus deoparte': '% r_kk, put aside' },
  variabile: {
    x: { ro: 'soluția în sensul celor mai mici pătrate', en: 'the least squares solution' },
    r: { ro: 'norma reziduului minim, ‖b − Ax‖', en: 'the norm of the minimal residual, ‖b − Ax‖' },
    ...VARIABILE_QR,
    ν: { ro: 'de câte ori se scade u_k din coloana j a lui A sau, în a doua buclă, din b', en: 'how many times u_k is subtracted from column j of A or, in the second loop, from b' },
    t: { ro: 'r_kk, pus deoparte cât timp a_kk ține u_kk = β_k', en: 'r_kk, put aside while a_kk holds u_kk = β_k' },
  },

  intrari: [
    { nume: 'A', tip: 'matrice', descriere: { ro: 'm × n', en: 'm × n' }, ipoteze: [{ natura: 'coloaneIndependente', sursa: TEOREMA }] },
    { nume: 'b', tip: 'vector', descriere: { ro: 'lungime m', en: 'length m' }, dimensiune: ['A', 'linii'] },
  ],
  exemple: [
    {
      id: 'trei-ecuatii',
      titlu: { ro: 'trei ecuații, două necunoscute', en: 'three equations, two unknowns' },
      explicatie: {
        ro: 'QᵀA = [−3 −1; 0 −√10; 0 0] și d = Qᵀb = (−2, 0, √10). Din −3x_1 − x_2 = −2 și −√10 x_2 = 0 rezultă x = (2/3, 0), iar r = √10 ≈ 3.162; zerourile exacte ies aici de ordinul rotunjirilor.',
        en: 'QᵀA = [−3 −1; 0 −√10; 0 0] and d = Qᵀb = (−2, 0, √10). From −3x_1 − x_2 = −2 and −√10 x_2 = 0 it follows that x = (2/3, 0), and r = √10 ≈ 3.162; the exact zeros come out here of the order of the roundings.',
      },
      valori: { A: [[2, 3], [-1, 1], [2, -1]], b: [1, 2, 3] },
      sursa: EXEMPLU,
      final: 'gata',
    },
    {
      id: 'coloane-dependente',
      titlu: { ro: 'coloane dependente', en: 'dependent columns' },
      explicatie: {
        ro: 'A doua coloană este zero, deci coloanele nu sunt liniar independente și x nu este unic. La pasul 2 nu mai este nimic de anulat (σ = 0): β_2 rămâne 0, iar aplicarea reflectorului pe b împarte la el și rularea se oprește. Și r_22 = 0, deci nici substituția înapoi nu ar putea împărți.',
        en: 'The second column is zero, so the columns are not linearly independent and x is not unique. At step 2 there is nothing left to annihilate (σ = 0): β_2 stays 0, and applying the reflector to b divides by it, so the run stops. Also r_22 = 0, so back substitution could not divide either.',
      },
      valori: { A: [[1, 0], [2, 0], [2, 0]], b: [1, 2, 3] },
      final: 'eroare',
    },
    {
      id: 'dependente-fara-oprire',
      titlu: { ro: 'coloane dependente, fără oprire', en: 'dependent columns, with no stop' },
      explicatie: {
        ro: 'A doua coloană este dublul primei, deci în calcul exact r_22 = 0. În dublă precizie iese r_22 ≈ 10⁻¹⁵, iar algoritmul ajunge la capăt fără niciun semnal: x are componente de ordinul 10¹⁵ și 10¹⁴, iar r ≈ 0.447, deși norma reziduului minim este 1/√2 ≈ 0.707.',
        en: 'The second column is twice the first, so in exact arithmetic r_22 = 0. In double precision r_22 comes out ≈ 10⁻¹⁵, and the algorithm runs to the end with no signal: x has components of the order of 10¹⁵ and 10¹⁴, and r ≈ 0.447, although the norm of the minimal residual is 1/√2 ≈ 0.707.',
      },
      valori: { A: [[1, 2], [1, 2], [2, 4]], b: [1, 2, 3] },
      final: 'altRezultat',
    },
    {
      id: 'aproape-dependente',
      titlu: { ro: 'independente, foarte aproape de unele dependente', en: 'independent, very close to dependent ones' },
      explicatie: {
        ro: 'În dublă precizie 1/3 se păstrează rotunjit, puțin mai mic, deci 3 · (1/3) − 1 · 1 = −2⁻⁵⁴, nu 0, iar coloanele sunt liniar independente. La pasul 2 rotunjirile dau însă σ = 0: β_2 rămâne 0, iar algoritmul se oprește la împărțirea la el. În calcul exact ar ajunge la capăt.',
        en: 'In double precision 1/3 is stored rounded, slightly smaller, so 3 · (1/3) − 1 · 1 = −2⁻⁵⁴, not 0, and the columns are linearly independent. At step 2, however, the roundings give σ = 0: β_2 stays 0, and the algorithm stops at the division by it. In exact arithmetic it would run to the end.',
      },
      valori: { A: [[3, 1], [1, 1 / 3], [1, 1 / 3]], b: [1, 2, 3] },
      final: 'eroare',
    },
    {
      id: 'gramian-singular',
      titlu: { ro: 'cu 4 cifre, AᵀA ar fi singulară', en: 'with 4 digits, AᵀA would be singular' },
      explicatie: {
        ro: 'Soluția exactă este (1, 2). Cu 4 cifre, SQR dă x = (1.001, 1.999). Cu aceleași 4 cifre, 1 + 0.01² = 1.0001 se rotunjește la 1, deci AᵀA calculată este [1 1; 1 1], singulară, și sistemul AᵀA x = Aᵀb nu mai are soluție unică: în norma 2, κ(A) ≈ 141, dar κ(AᵀA) ≈ 20 000.',
        en: 'The exact solution is (1, 2). With 4 digits, SQR gives x = (1.001, 1.999). With the same 4 digits, 1 + 0.01² = 1.0001 is rounded to 1, so the computed AᵀA is [1 1; 1 1], singular, and the system AᵀA x = Aᵀb no longer has a unique solution: in the 2-norm, κ(A) ≈ 141, but κ(AᵀA) ≈ 20 000.',
      },
      valori: { A: [[1, 1], [0.01, 0], [0, 0.01]], b: [3, 0.01, 0.02] },
      cifre: 4,
      final: 'gata',
    },
  ],
  iesiri: ['x', 'r'],

  cost: { ro: '≈ 2(mn² − n³/3) flopi pentru triangularizare, plus ≈ 4mn − n² pentru b și substituție', en: '≈ 2(mn² − n³/3) flops for the triangularization, plus ≈ 4mn − n² for b and the substitution' },
  // n reflectori aplicati pe b, cate ≈ 4(m − k + 1) flopi, si substitutia inapoi, n²
  estimare: (x) => triangularizare(x) + 4 * x.forme.A[0] * x.forme.A[1] - x.forme.A[1] ** 2,

  forma: '\\min_x \\|b - Ax\\|: \\qquad Q^T A = \\begin{bmatrix} R\' \\\\ 0 \\end{bmatrix}, \\qquad Q^T b = \\begin{bmatrix} d\' \\\\ d\'\' \\end{bmatrix}, \\qquad R\' x = d\'',
  etape: [
    ...ETAPE_QR,
    {
      linii: [15, 20],
      tex: 'b \\leftarrow U_k\\, b, \\quad k = 1 : n \\qquad (d = Q^T b)',
      text: {
        ro: 'reflectorii se aplică, în aceeași ordine, și termenului liber; cât se lucrează cu u_k, în a_kk stă u_kk = β_k, apoi elementul lui R se pune la loc',
        en: 'the reflectors are applied, in the same order, to the right-hand side as well; while u_k is in use, a_kk holds u_kk = β_k, then the entry of R is put back',
      },
      matrice: reflectorulPasului,
    },
    {
      linii: [21, 23],
      tex: 'R\' x = d\', \\qquad d\' = d(1\\!:\\!n)',
      text: {
        ro: 'sistemul superior triunghiular se rezolvă prin substituție înapoi; în calcul exact, când coloanele lui A sunt liniar independente, R′ este nesingulară, deci niciun a_kk nu este 0',
        en: 'the upper triangular system is solved by back substitution; in exact arithmetic, when the columns of A are linearly independent, R′ is nonsingular, so no a_kk is 0',
      },
      notiuni: ['substitutie'],
    },
    {
      linii: [24, 24],
      tex: 'r = \\|d\'\'\\| = \\min_x \\|b - Ax\\|, \\qquad d\'\' = d(n+1\\!:\\!m)',
      text: { ro: 'partea lui d pe care niciun x nu o poate schimba; norma ei este norma reziduului minim', en: 'the part of d that no x can change; its norm is the norm of the minimal residual' },
      notiuni: ['proiectie_cmmp'],
    },
  ],
  faze: [
    {
      linii: [1, 14],
      tex: 'Q^T A = R',
      text: { ro: 'triangularizarea ortogonală: reflectorii U_1, ..., U_n aduc A la forma superior triunghiulară (algoritmul QR)', en: 'the orthogonal triangularization: the reflectors U_1, ..., U_n bring A to upper triangular form (algorithm QR)' },
    },
    {
      linii: [15, 20],
      tex: 'd = Q^T b',
      text: { ro: 'aceiași reflectori, aplicați în aceeași ordine termenului liber b', en: 'the same reflectors, applied in the same order to the right-hand side b' },
    },
    {
      linii: [21, 24],
      tex: "R' x = d'",
      text: { ro: 'sistemul superior triunghiular din primele n linii, prin substituție înapoi; norma restului lui d este norma reziduului minim', en: 'the upper triangular system of the first n rows, by back substitution; the norm of the rest of d is the norm of the minimal residual' },
    },
  ],
  notiuni: ['cmmp', 'qr', 'gramian', 'conditionare_cmmp', 'stabilitate_inversa'],

  legaturi: [
    {
      cu: 'QR',
      fel: 'continua',
      schimbare: {
        ro: 'Cuprinde algoritmul QR, apoi aplică aceiași reflectori pe b și rezolvă sistemul superior triunghiular R′x = d′.',
        en: 'It contains algorithm QR, then applies the same reflectors to b and solves the upper triangular system R′x = d′.',
      },
      castig: {
        ro: 'Reflectorii rămân în A și β, deci un alt termen liber, cu aceeași matrice A, nu cere o triangularizare nouă, ci doar ≈ 4mn − n² flopi.',
        en: 'The reflectors stay in A and β, so another right-hand side, with the same matrix A, needs no new triangularization, only ≈ 4mn − n² flops.',
      },
    },
  ],

  vederi: factoriQR('A', 'β', 't'),
  invariant: invariantQR('A', 'β', TRIANGULARIZARE),
  scene: [
    {
      titlu: { ro: 'soluția CMMP printre dreptele ecuațiilor', en: 'the least squares solution among the lines of the equations' },
      text: {
        ro: 'O ecuație a_i1 x₁ + a_i2 x₂ = b_i cu cel puțin un coeficient nenul este o dreaptă. Cu m > n, dreptele trec rar toate prin același punct; când nu trec, sistemul nu are soluție. Coloanele lui A sunt liniar independente, deci norma ‖b − Ax‖ este cea mai mică într-un singur punct: soluția CMMP x*, cercul gol, calculată aici separat. Punctul plin apare după ce algoritmul calculează x. În Rᵐ, Ax* este proiecția ortogonală a lui b pe Im A.',
        en: 'An equation a_i1 x₁ + a_i2 x₂ = b_i with at least one nonzero coefficient is a line. With m > n, the lines rarely all pass through one point; when they do not, the system has no solution. The columns of A are linearly independent, so the norm ‖b − Ax‖ is smallest at a single point: the least squares solution x*, the hollow circle, computed here separately. The filled dot appears after the algorithm computes x. In Rᵐ, Ax* is the orthogonal projection of b onto Im A.',
      },
      legenda: { ...LEGENDA, rezultat: { ro: 'soluția CMMP x*,', en: 'the least squares solution x*,' } },
      forme: cuSolutie(true),
    },
    {
      titlu: { ro: 'dreptele ecuațiilor, cu coloane dependente', en: 'the lines of the equations, with dependent columns' },
      text: {
        ro: 'O ecuație a_i1 x₁ + a_i2 x₂ = b_i cu cel puțin un coeficient nenul este o dreaptă. Coloanele lui A sunt liniar dependente, exact sau până la rotunjiri, deci dreptele sunt paralele, iar, când A ≠ 0, norma ‖b − Ax‖ este cea mai mică pe o dreaptă întreagă, paralelă cu ele: nu există o soluție CMMP unică de desenat. Dacă algoritmul ajunge totuși la capăt, punctul plin este x calculat de el: locul lui pe dreapta aceea vine doar din rotunjiri. Când x este foarte departe, desenul se întinde până la el, iar ecuațiile se văd ca o singură dreaptă prin origine.',
        en: 'An equation a_i1 x₁ + a_i2 x₂ = b_i with at least one nonzero coefficient is a line. The columns of A are linearly dependent, exactly or up to roundings, so the lines are parallel, and, when A ≠ 0, the norm ‖b − Ax‖ is smallest on a whole line, parallel to them: there is no unique least squares solution to draw. If the algorithm runs to the end all the same, the filled dot is the x it computed: its place on that line comes only from the roundings. When x is very far, the drawing stretches to reach it, and the equations look like a single line through the origin.',
      },
      legenda: LEGENDA,
      forme: cuSolutie(false),
    },
  ],
  liniaInPlus: true,

  numpy: [
    'x_np = np.linalg.lstsq(A, b, rcond=None)[0]',
    'print("np.linalg.lstsq =", x_np)',
    dif('{x}', 'x_np'),
    'print("np.linalg.norm(b - A @ x_np) =", np.linalg.norm(b - A @ x_np))',
  ],
  verifica: (d) => {
    const A = matrice(d, 'A', 'intrari')
    const b = vector(d, 'b', 'intrari')
    const x = vector(d, 'x', 'stare')
    const rez = vectorDin(diferenta(b, matvec(A, x)))
    const ortogonal = normaMax(matvec(transpusa(A), rez).d) / (scara(A.d) * scara(b.d))
    const r = d.scalari.r ?? Number.NaN
    return [
      ...verificaQR(d),
      { text: { ro: 'Aᵀ(b - Ax), vectorul b - Ax este ortogonal pe Im A', en: 'Aᵀ(b - Ax), the vector b - Ax is orthogonal to Im A' }, fel: 'reziduu', valoare: ortogonal },
      { text: { ro: '‖b - Ax‖ față de r', en: '‖b - Ax‖ against r' }, fel: 'reziduu', valoare: Math.abs(norma2(rez.d) - r) / scara(b.d) },
    ]
  },
  teste: {
    forme: [{ A: [3, 2], b: [3, 1] }, { A: [5, 3], b: [5, 1] }, { A: [4, 1], b: [4, 1] }],
    cost: { intrari: (n, r) => ({ A: gen.aleatoare(2 * n, n, r), b: gen.vector(2 * n, r) }), ordin: 3 },
    invariant: { intrari: (r) => ({ A: gen.cuNatura('coloaneIndependente', [6, 3], r), b: gen.nenul(6, r) }), pasi: 3 },
    stricat: ['a_ij - ν u_ik', 'a_ij + ν u_ik'],
  },
}

export default fisa

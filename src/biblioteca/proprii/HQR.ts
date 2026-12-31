import { identitate, normaMax, produs, reflector, transpusa } from '../../motor/numeric'
import { vectorDin } from '../../motor/valori'
import { matrice, reziduu, scara } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { dif } from '../comun'
import { cate, la, matrice as tabloul, vector } from '../factori'
import type { Fisa, Invariant, Vedere } from '../fisa'
import * as gen from '../generatoare'

const ALGORITM: Sursa = { doc: 'slide', curs: 'V', titlu: 'Algoritm HQc' }
const REDUCERE: Sursa = { doc: 'slide', curs: 'V', titlu: 'Reducerea la forma superior Hessenberg' }
const CARTE: Sursa = { doc: 'carte', loc: 'Algoritmul 4.3' }
const LABORATOR: Sursa = { doc: 'laborator', nr: 5, loc: 'Algoritmul 5.11' }

// Reflectorul pasului curent ca matrice, din u și β. În u rămân, pe primele k poziții, valorile pașilor dinainte, iar
// reflectorul nu le folosește.
const reflectorulPasului: Vedere = {
  nume: 'U_(k+1)',
  text: {
    ro: 'matricea I − uuᵀ/β, cu u luat doar pe pozițiile k + 1 : n; algoritmul nu o formează, o aplică prin u și β',
    en: 'the matrix I − uuᵀ/β, with u taken only on positions k + 1 : n; the algorithm never forms it, it applies it through u and β',
  },
  calcul: ({ stare, scalari: { k, β } }) => (β && k !== undefined ? reflector(vectorDin(vector(stare, 'u').d.map((x, i) => (i < k ? 0 : x))), β) : null),
}

// cel mai mare modul de sub prima subdiagonală, în primele c coloane
const subSubdiagonala = (d: number[], n: number, c = n): number => d.reduce((m, x, k) => (Math.floor(k / n) > (k % n) + 1 && k % n < c ? Math.max(m, Math.abs(x)) : m), 0)

const invariant: Invariant = {
  sursa: REDUCERE,
  tex: ({ completi: c }) => (c === 0 ? 'A_1 = A, \\qquad Q = I_n' : `A_{${c + 1}} = Q^T A\\, Q, \\qquad Q = ${c === 1 ? 'U_2' : c === 2 ? 'U_2 U_3' : `U_2 \\cdots U_{${c + 1}}`}`),
  text: (m) => {
    const c = m.completi
    if (tabloul(m.stare, 'A').n < 3) return { ro: 'Sub prima subdiagonală nu este niciun element, deci A este deja superior Hessenberg: H = A și Q = I.', en: 'There is no entry below the first subdiagonal, so A is already upper Hessenberg: H = A and Q = I.' }
    if (c === 0) return { ro: 'A nu s-a schimbat încă, iar Q este matricea unitate.', en: 'A has not changed yet, and Q is the identity matrix.' }
    return {
      ro: `Matricea curentă este QᵀAQ, unde A este cea de la intrare, iar Q este ${cate(c, 'primul reflector, U_2', `produsul primilor {0} reflectori, U_2 până la U_(${c + 1})`)}. Are aceleași valori proprii ca A și zerouri sub prima subdiagonală în ${cate(c, 'prima coloană', 'primele {0} coloane')}.`,
      en: `The current matrix is QᵀAQ, where A is the one at the input and Q is ${cate(c, 'the first reflector, U_2', `the product of the first {0} reflectors, U_2 to U_(${c + 1})`)}. It has the same eigenvalues as A and zeros below the first subdiagonal in ${cate(c, 'the first column', 'the first {0} columns')}.`,
    }
  },
  seMentine: {
    text: {
      ro: 'Pasul k înmulțește matricea curentă și la stânga, și la dreapta cu același reflector U_(k+1), iar pe Q doar la dreapta. Reflectorul este simetric și ortogonal, deci dacă matricea curentă era QᵀAQ, cea nouă este U_(k+1)QᵀAQU_(k+1), adică aceeași formulă cu noul Q. Vectorul lui are zerouri în primele k poziții (ce a rămas acolo în u de la pașii dinainte nu se folosește), deci U_(k+1) nu schimbă primele k linii și nici primele k coloane. La stânga, în coloanele de dinaintea coloanei k liniile k + 1 : n au doar zerouri, care rămân; în coloana k rămâne −σ pe linia k + 1 și zero sub ea. La dreapta se schimbă doar coloanele k + 1 : n. Zerourile de sub subdiagonală ocupă astfel primele k coloane. Dacă σ = 0, coloana k le are deja, iar pasul nu schimbă nimic: U_(k+1) = I, iar formula este doar pentru σ ≠ 0.',
      en: 'Step k multiplies the current matrix both on the left and on the right by the same reflector U_(k+1), and Q only on the right. The reflector is symmetric and orthogonal, so if the current matrix was QᵀAQ, the new one is U_(k+1)QᵀAQU_(k+1), that is the same formula with the new Q. Its vector has zeros in the first k positions (what the earlier steps left there in u is not used), so U_(k+1) changes neither the first k rows nor the first k columns. On the left, in the columns before column k the rows k + 1 : n hold only zeros, which stay; in column k there remain −σ in row k + 1 and zeros below it. On the right only the columns k + 1 : n change. The zeros below the subdiagonal thus fill the first k columns. If σ = 0, column k already has them, and the step changes nothing: U_(k+1) = I, and the formula is only for σ ≠ 0.',
    },
    formula: 'A_{k+1} = U_{k+1} A_k\\, U_{k+1}, \\qquad U_{k+1} = I_n - \\dfrac{u u^T}{\\beta}, \\quad u_1 = \\cdots = u_k = 0',
  },
  abatere: (m) => {
    const [A0, S, Q] = [tabloul(m.intrari, 'A'), tabloul(m.stare, 'A'), tabloul(m.stare, 'Q')]
    const maxim = Math.max(1, normaMax(A0.d), normaMax(S.d))
    const asemanare = normaMax(produs(produs(transpusa(Q), A0), Q).d.map((x, k) => x - S.d[k]))
    const ortogonal = normaMax(produs(transpusa(Q), Q).d.map((x, k) => x - (k % (S.n + 1) === 0 ? 1 : 0)))
    return Math.max(asemanare / maxim, ortogonal, subSubdiagonala(S.d, S.n, m.completi) / maxim)
  },
}

const fisa: Fisa = {
  id: 'HQR',
  capitol: 'proprii',
  grup: 'hessenberg',
  ordine: 10,
  fel: 'direct',
  problema: 'valoriProprii',
  titlu: { ro: 'HQR, reducerea la forma superior Hessenberg cu reflectori', en: 'HQR, reduction to upper Hessenberg form with reflectors' },
  nume: { ro: 'HQR', en: 'HQR' },
  rezumat: { ro: 'H = QᵀAQ, superior Hessenberg', en: 'H = QᵀAQ, upper Hessenberg' },
  descriere: {
    ro: 'Aduce o matrice pătrată A la forma superior Hessenberg H, cu zerouri sub prima subdiagonală (h_ij = 0 pentru i > j + 1), printr-o transformare care păstrează valorile proprii: H = QᵀAQ, cu Q ortogonală. La pasul k, un reflector Householder U_(k+1) anulează elementele coloanei k de pe liniile k + 2 : n, ca la triangularizarea ortogonală, dar lucrează de la linia k + 1 în jos, nu de la diagonală. Reflectorul se aplică la stânga, pe liniile k + 1 : n, apoi la dreapta, pe coloanele k + 1 : n, ca H să fie asemenea cu A. Înmulțirea la dreapta nu atinge primele k coloane, deci zerourile abia create rămân. Aceleași înmulțiri la dreapta, făcute pe matricea unitate, dau Q = U_2 U_3 ··· U_(n−1). Pentru n ≤ 2 nu este nimic de anulat: H = A și Q = I. Reducerea este prima fază a algoritmului QR pentru valori proprii: un pas QR costă O(n²) flopi pe H, față de O(n³) pe o matrice plină.',
    en: 'Brings a square matrix A to upper Hessenberg form H, with zeros below the first subdiagonal (h_ij = 0 for i > j + 1), by a transformation that keeps the eigenvalues: H = QᵀAQ, with Q orthogonal. At step k, a Householder reflector U_(k+1) annihilates the entries of column k in rows k + 2 : n, as in orthogonal triangularization, but it works from row k + 1 down, not from the diagonal. The reflector is applied on the left, to rows k + 1 : n, then on the right, to columns k + 1 : n, so that H is similar to A. The multiplication on the right does not touch the first k columns, so the zeros just created stay. The same multiplications on the right, done on the identity matrix, give Q = U_2 U_3 ··· U_(n−1). For n ≤ 2 there is nothing to annihilate: H = A and Q = I. The reduction is the first phase of the QR algorithm for eigenvalues: a QR step costs O(n²) flops on H, against O(n³) on a full matrix.',
  },
  precizie: {
    ro: 'Dacă nu apar depășiri, H calculată este egală cu Q̂ᵀ(A + E)Q̂ pentru o matrice ortogonală Q̂ și o perturbație E cu ‖E‖ ≤ p(n) ε_M ‖A‖, unde ε_M este precizia mașinii, iar p(n) crește lent cu n. Când la un pas coloana, de la linia k + 1 în jos, ar fi nulă în calcul exact, dar iese de ordinul rotunjirilor, reflectorul vine doar din ele, iar restul lui H și al lui Q poate avea alte valori de la un program la altul, la fel de bune.',
    en: 'If no overflow or underflow occurs, the computed H equals Q̂ᵀ(A + E)Q̂ for an orthogonal matrix Q̂ and a perturbation E with ‖E‖ ≤ p(n) ε_M ‖A‖, where ε_M is the machine precision and p(n) grows slowly with n. When at a step the column, from row k + 1 down, would be zero in exact arithmetic but comes out of the order of the roundings, the reflector comes only from them, and the rest of H and of Q may have other values from one program to another, equally good.',
  },
  echivalent: [
    {
      apel: 'scipy.linalg.hessenberg(A, True)',
      diferenta: {
        ro: 'Face aceeași reducere, cu reflectori calculați la fel; al doilea argument cere și matricea Q, lângă H. Când sub subdiagonala unei coloane sunt deja doar zerouri, o lasă neschimbată, iar HQR aplică și atunci un reflector dacă elementul de pe subdiagonală nu este 0, deci unele linii și coloane ale lui H pot ieși cu semnul opus. Când o coloană ar fi nulă în calcul exact, dar iese de ordinul rotunjirilor, restul lui H poate avea alte valori.',
        en: 'It does the same reduction, with reflectors computed in the same way; the second argument asks for the matrix Q too, beside H. When a column already has only zeros below the subdiagonal, it leaves it unchanged, while HQR still applies a reflector if the entry on the subdiagonal is not 0, so some rows and columns of H may come out with the opposite sign. When a column would be zero in exact arithmetic but comes out of the order of the roundings, the rest of H may have other values.',
      },
    },
  ],

  surse: [
    { ...ALGORITM, ce: 'pseudocod' },
    { ...REDUCERE, ce: 'teorie' },
    { ...LABORATOR, ce: 'problema' },
    { ...CARTE, ce: 'teorie', pentru: { ro: 'Stabilitatea', en: 'Stability' } },
    { ...CARTE, ce: 'cost' },
  ],
  fataDeSursa: [
    {
      linii: [1, 2],
      text: {
        ro: 'Linii adăugate: declarațiile lui Q și u, apoi Q = I. În curs, Q este o matrice ortogonală dată la intrare, care se actualizează doar când opt = \'da\'; aici pornește de la I și se calculează mereu, ca în laborator.',
        en: 'Added lines: the declarations of Q and u, then Q = I. In the course, Q is an orthogonal matrix given at the input, updated only when opt = \'da\' (yes); here it starts from I and is always computed, as in the laboratory.',
      },
    },
    {
      linii: [4, 11],
      text: {
        ro: 'În curs, coloana transformată, u și β sunt rezultatul unui apel, [A(k + 1 : n, k), u, β] = Hr(A(k + 1 : n, k)). Aici calculul este scris desfășurat, cu formulele din algoritmul QR: u este coloana împărțită la σ, cu 1 adunat la prima componentă, care este chiar β.',
        en: 'In the course, the transformed column, u and β are the result of a call, [A(k + 1 : n, k), u, β] = Hr(A(k + 1 : n, k)). Here the computation is written out, with the formulas of algorithm QR: u is the column divided by σ, with 1 added to its first component, which is β itself.',
      },
    },
    {
      linii: [5, 5],
      text: {
        ro: 'Testul σ ≠ 0 este cel din algoritmul QR. În curs, la apelul Hr nu se spune ce se întâmplă când coloana k este nulă de la linia k + 1 în jos; aici pasul se sare.',
        en: 'The test σ ≠ 0 is the one of algorithm QR. In the course, nothing is said at the call of Hr about a column k that is zero from row k + 1 down; here the step is skipped.',
      },
    },
    {
      linii: [6, 6],
      text: {
        ro: 'Aici sgn(0) = 1, ca în cartea cursului: cu sgn(0) = 0, un element nul pe subdiagonală ar da σ = 0, iar linia următoare ar împărți la 0.',
        en: 'Here sgn(0) = 1, as in the course book: with sgn(0) = 0, a zero entry on the subdiagonal would give σ = 0, and the next line would divide by 0.',
      },
    },
    {
      linii: [12, 20],
      text: {
        ro: 'În curs, înmulțirea la stânga este apelul Hrs, iar cele două înmulțiri la dreapta, pe A și pe Q, apelul Hrd. Aici sunt scrise desfășurat: ν este produsul scalar dintre u și coloana sau linia care se schimbă, împărțit la β.',
        en: 'In the course, the multiplication on the left is the call Hrs, and the two multiplications on the right, on A and on Q, the call Hrd. Here they are written out: ν is the dot product of u and the column or the row that changes, divided by β.',
      },
    },
    {
      greseala: {
        loc: ALGORITM,
        scrie: {
          ro: 'În curs, titlul este "Algoritm HQc", iar algoritmul de sub el se numește "Algoritm HQr".',
          en: 'In the course, the title is "Algoritm HQc" (algorithm HQc), while the algorithm under it is called "Algoritm HQr" (algorithm HQr).',
        },
        corect: {
          ro: 'Numele este HQr, varianta pentru matrice reale. HQc este varianta pentru matrice complexe, din cartea cursului.',
          en: 'The name is HQr, the variant for real matrices. HQc is the variant for complex matrices, from the course book.',
        },
      },
    },
    {
      linii: [5, 5],
      greseala: {
        loc: LABORATOR,
        scrie: {
          ro: 'În laborator, din procedura Z, care calculează reflectorul pentru un vector x, lipsește cazul x = 0: atunci u_1 = 0 și β = u_1σ = 0, iar procedurile As și Ad, care aplică reflectorul, împart la β.',
          en: 'In the laboratory, the case x = 0 is missing from procedure Z, which computes the reflector for a vector x: then u_1 = 0 and β = u_1σ = 0, and procedures As and Ad, which apply the reflector, divide by β.',
        },
        corect: {
          ro: 'Când x = 0 nu este nimic de anulat: reflectorul este matricea unitate, deci pasul se sare. Așa se întâmplă, de exemplu, la fiecare pas al reducerii unei matrice superior triunghiulare.',
          en: 'When x = 0 there is nothing to annihilate: the reflector is the identity matrix, so the step is skipped. This happens, for example, at every step of the reduction of an upper triangular matrix.',
        },
      },
    },
    {
      linii: [18, 20],
      greseala: {
        loc: CARTE,
        scrie: {
          ro: 'În cartea cursului, la reducerea la forma Hessenberg, scrie "Acumularea matricei de transformare necesită N′_op ≈ 4n³/3 operații suplimentare".',
          en: 'The course book writes, at the reduction to Hessenberg form, "Acumularea matricei de transformare necesită N′_op ≈ 4n³/3 operații suplimentare" (accumulating the transformation matrix takes N′_op ≈ 4n³/3 additional operations).',
        },
        corect: {
          ro: 'Sunt ≈ 2n³: la pasul k, reflectorul schimbă n − k coloane ale lui Q pe toate cele n linii, cu ≈ 4n(n − k) flopi. 4n³/3 iese dacă Q se formează la sfârșit, înmulțind reflectorii de la ultimul la primul, pentru că atunci fiecare schimbă doar un bloc de ordin n − k.',
          en: 'They are ≈ 2n³: at step k, the reflector changes n − k columns of Q on all n rows, with ≈ 4n(n − k) flops. 4n³/3 comes out if Q is formed at the end, multiplying the reflectors from the last to the first, because then each of them changes only a block of order n − k.',
        },
      },
    },
    {
      greseala: {
        loc: { doc: 'seminar', nr: 4, loc: 'secțiunea 4.1' },
        scrie: {
          ro: 'În seminar scrie că forma superior Hessenberg este "calculată într-un număr finit de flopi (O(5/3 n³)) (algoritmul HQ)".',
          en: 'The seminar writes that the upper Hessenberg form is "calculată într-un număr finit de flopi (O(5/3 n³)) (algoritmul HQ)" (computed in a finite number of flops (O(5/3 n³)) (algorithm HQ)).',
        },
        corect: {
          ro: 'Pentru H, fără Q, se numără ≈ 10n³/3 flopi. 5n³/3 iese doar când o înmulțire și o adunare se numără împreună, ca o singură operație.',
          en: 'For H, without Q, the count is ≈ 10n³/3 flops. 5n³/3 comes out only when a multiplication and an addition are counted together, as a single operation.',
        },
      },
    },
  ],

  sursa: `fie Q[n,n], u[n]
q_ii ← 1, i = 1 : n    % Q = I
pentru k = 1 : n-2
    σ ← ‖A(k+1:n, k)‖
    dacă σ ≠ 0 atunci    % altfel coloana k are deja zerourile
        σ ← sgn(a_{k+1,k}) σ
        u_i ← a_ik / σ, i = k+1 : n
        u_{k+1} ← 1 + u_{k+1}
        β ← u_{k+1}
        a_{k+1,k} ← -σ
        a_ik ← 0, i = k+2 : n
        pentru j = k+1 : n    % A ← U_{k+1} A
            ν ← (Σ_{i=k+1}^{n} u_i a_ij) / β
            a_ij ← a_ij - ν u_i, i = k+1 : n
        pentru i = 1 : n    % A ← A U_{k+1}
            ν ← (Σ_{j=k+1}^{n} a_ij u_j) / β
            a_ij ← a_ij - ν u_j, j = k+1 : n
        pentru i = 1 : n    % Q ← Q U_{k+1}
            ν ← (Σ_{j=k+1}^{n} q_ij u_j) / β
            q_ij ← q_ij - ν u_j, j = k+1 : n`,
  traduceri: { '% altfel coloana k are deja zerourile': '% otherwise column k already has its zeros' },
  variabile: {
    A: { ro: 'H, forma superior Hessenberg a lui A; sub prima subdiagonală sunt doar zerouri', en: 'H, the upper Hessenberg form of A; below the first subdiagonal there are only zeros' },
    Q: { ro: 'matricea ortogonală pentru care QᵀAQ = H; prima ei linie și prima ei coloană sunt cele ale matricei unitate', en: 'the orthogonal matrix with QᵀAQ = H; its first row and its first column are those of the identity matrix' },
    u: { ro: 'vectorul Householder al ultimului reflector, pe pozițiile k + 1 : n; pe celelalte rămân 0 sau valori ale pașilor dinainte', en: 'the Householder vector of the last reflector, on positions k + 1 : n; the others keep 0 or values of the earlier steps' },
    σ: { ro: 'norma coloanei k de la linia k + 1 în jos, cu semnul lui a_(k+1,k)', en: 'the norm of column k from row k + 1 down, with the sign of a_(k+1,k)' },
    β: { ro: 'β = u_(k+1), numărul din formula reflectorului, I − uuᵀ/β', en: 'β = u_(k+1), the number in the formula of the reflector, I − uuᵀ/β' },
    ν: { ro: 'de câte ori se scade u din coloana care se schimbă, la înmulțirea la stânga, sau uᵀ din linia care se schimbă, la cea la dreapta', en: 'how many times u is subtracted from the column that changes, in the multiplication on the left, or uᵀ from the row that changes, in the one on the right' },
  },

  intrari: [{ nume: 'A', tip: 'matrice', descriere: { ro: 'n × n', en: 'n × n' }, ipoteze: [{ natura: 'patrata', sursa: REDUCERE }] }],
  exemple: [
    {
      id: 'simetrica',
      titlu: { ro: 'simetrică, deci H este tridiagonală', en: 'symmetric, so H is tridiagonal' },
      explicatie: {
        ro: 'n = 3, deci este un singur pas. Sub diagonala coloanei 1 sunt 3 și 4, cu norma σ = 5, deci u = (0, 1.6, 0.8) și β = 1.6. După cele două înmulțiri iese H = [1 −5 0; −5 3.6 −0.2; 0 −0.2 1.4], cu Q = [1 0 0; 0 −0.6 −0.8; 0 −0.8 0.6]. A este simetrică, deci și QᵀAQ: în calcul exact, zeroul din poziția (3, 1) apare și în (1, 3).',
        en: 'n = 3, so there is a single step. Below the diagonal of column 1 there are 3 and 4, with the norm σ = 5, so u = (0, 1.6, 0.8) and β = 1.6. After the two multiplications, H = [1 −5 0; −5 3.6 −0.2; 0 −0.2 1.4] comes out, with Q = [1 0 0; 0 −0.6 −0.8; 0 −0.8 0.6]. A is symmetric, so QᵀAQ is too: in exact arithmetic, the zero in position (3, 1) also appears in (1, 3).',
      },
      valori: { A: [[1, 3, 4], [3, 2, 1], [4, 1, 3]] },
      final: 'gata',
    },
    {
      id: 'doi-pasi',
      titlu: { ro: 'nesimetrică, doi pași', en: 'nonsymmetric, two steps' },
      explicatie: {
        ro: 'La pasul 1, coloana (0, 3, 4) are norma 5; elementul de pe subdiagonală este 0, iar sgn(0) = 1, deci σ = 5, u = (0, 1, 0.6, 0.8) și β = 1. La pasul 2, coloana (−0.72, −0.96) dă σ = −1.2 și β = 1.6. Iese H = [1 −1 −1 2; −5 −1 1 3; 0 1.2 1 −3.4; 0 0 −2 3], cu urma 4, ca A. Deasupra subdiagonalei H nu are zerouri impuse.',
        en: 'At step 1, the column (0, 3, 4) has norm 5; the entry on the subdiagonal is 0 and sgn(0) = 1, so σ = 5, u = (0, 1, 0.6, 0.8) and β = 1. At step 2, the column (−0.72, −0.96) gives σ = −1.2 and β = 1.6. The result is H = [1 −1 −1 2; −5 −1 1 3; 0 1.2 1 −3.4; 0 0 −2 3], with the trace 4, like A. Above the subdiagonal H has no zeros imposed.',
      },
      valori: { A: [[1, -1, -1, 2], [0, 1, 2, -3], [3, 1, 3, -3], [4, -2, 0, -1]] },
      final: 'gata',
    },
    {
      id: 'deja-hessenberg',
      titlu: { ro: 'A este deja superior Hessenberg', en: 'A is already upper Hessenberg' },
      explicatie: {
        ro: 'Nu este nimic de anulat, dar fiecare pas aplică un reflector, care aici schimbă doar semne: Q = diag(1, −1, −1, 1), iar H = QᵀAQ = [2 −3 −2 −6; −1 0 0 0; 0 1 0 0; 0 0 −1 0] are aceleași elemente ca A, unele cu semnul opus. Forma Hessenberg a unei matrice nu este unică. Valorile proprii, 3, 1 și −1 ± i, rămân aceleași, deși două sunt complexe, iar calculele sunt doar cu numere reale.',
        en: 'There is nothing to annihilate, but every step applies a reflector, which here only changes signs: Q = diag(1, −1, −1, 1), and H = QᵀAQ = [2 −3 −2 −6; −1 0 0 0; 0 1 0 0; 0 0 −1 0] has the same entries as A, some with the opposite sign. The Hessenberg form of a matrix is not unique. The eigenvalues, 3, 1 and −1 ± i, stay the same, although two are complex and the computation uses only real numbers.',
      },
      valori: { A: [[2, 3, 2, -6], [1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0]] },
      final: 'gata',
    },
    {
      id: 'coloana-nula',
      titlu: { ro: 'coloană deja nulă sub diagonală', en: 'column already zero below the diagonal' },
      explicatie: {
        ro: 'La singurul pas, coloana 1 este nulă de la linia 2 în jos, deci σ = 0 și pasul se sare: H = A și Q = I, cu 3 flopi, cei ai normei. Fără testul σ ≠ 0, vectorul u ar ieși dintr-o împărțire la 0.',
        en: 'At the only step, column 1 is zero from row 2 down, so σ = 0 and the step is skipped: H = A and Q = I, with 3 flops, those of the norm. Without the test σ ≠ 0, the vector u would come from a division by 0.',
      },
      valori: { A: [[1, 2, 3], [0, 4, 5], [0, 0, 6]] },
      final: 'gata',
    },
    {
      id: 'coloana-din-rotunjiri',
      titlu: { ro: 'coloană nulă doar în calcul exact', en: 'column zero only in exact arithmetic' },
      explicatie: {
        ro: 'La pasul 1, σ = −√3, iar în calcul exact coloana 2 rămâne apoi nulă de la linia 3 în jos, deci pasul 2 s-ar sări. Aici elementele ei ies de ordinul 10⁻¹⁶, iar reflectorul pasului 2 vine doar din rotunjiri. Blocul de pe liniile și coloanele 3 și 4 ale lui H, [−1.884 −1.823; −0.668 −0.116], nu are deci nicio cifră sigură; sigure sunt urma lui, −2, și determinantul, −1. Cu SciPy 1.17.1, scipy.linalg.hessenberg a dat [−0.934 −2.103; −0.949 −1.066], la fel de bun: și acolo QᵀAQ = H.',
        en: 'At step 1, σ = −√3, and in exact arithmetic column 2 is then zero from row 3 down, so step 2 would be skipped. Here its entries come out of the order of 10⁻¹⁶, and the reflector of step 2 comes only from the roundings. The block on rows and columns 3 and 4 of H, [−1.884 −1.823; −0.668 −0.116], thus has no digit that is certain; its trace, −2, and its determinant, −1, are certain. With SciPy 1.17.1, scipy.linalg.hessenberg gave [−0.934 −2.103; −0.949 −1.066], equally good: QᵀAQ = H there too.',
      },
      valori: { A: [[-1, -3, 0, 0], [-1, -1, 2, 3], [1, 0, -1, -1], [-1, 1, 1, 0]] },
      final: 'gata',
    },
    {
      id: 'nepatrata',
      titlu: { ro: 'matrice care nu este pătrată', en: 'matrix that is not square' },
      explicatie: {
        ro: 'A este 2 × 3. Înmulțirea la stânga ar cere un reflector de ordin 2, cea la dreapta unul de ordin 3, deci nu poate fi același, iar QᵀAQ nu există. Rularea se oprește la primul pas, când se citește linia 3 a coloanei 1.',
        en: 'A is 2 × 3. The multiplication on the left would need a reflector of order 2, the one on the right one of order 3, so they cannot be the same, and QᵀAQ does not exist. The run stops at the first step, when row 3 of column 1 is read.',
      },
      valori: { A: [[1, 2, 3], [4, 5, 6]] },
      final: 'eroare',
    },
  ],
  iesiri: ['A', 'Q'],

  cost: { ro: '≈ 10n³/3 flopi pentru H, plus ≈ 2n³ pentru Q', en: '≈ 10n³/3 flops for H, plus ≈ 2n³ for Q' },
  // numarat pe pseudocod: 10n³/3 − 5n²/2 − 23n/6 − 9 pentru H si 2n³ − 2n² − 4n pentru Q; la n = 1 si n = 2 nu este niciun pas
  estimare: (x) => {
    const n = Math.max(x.forme.A[0], 2)
    return (32 * n ** 3 - 27 * n * n - 47 * n - 54) / 6
  },

  forma: 'H = Q^T A\\, Q, \\qquad Q = U_2 U_3 \\cdots U_{n-1}, \\qquad U_{k+1} = I_n - \\dfrac{u u^T}{\\beta}, \\qquad h_{ij} = 0 \\;\\; (i > j + 1)',
  etape: [
    { linii: [1, 2], tex: 'Q = I_n', text: { ro: 'Q pornește ca matricea unitate', en: 'Q starts as the identity matrix' }, notiuni: ['identitate'] },
    {
      linii: [4, 6],
      tex: '\\sigma = \\operatorname{sgn}(a_{k+1,k})\\, \\|A(k+1\\!:\\!n,\\, k)\\|',
      text: { ro: 'norma coloanei k de la linia k + 1 în jos, cu semnul lui a_(k+1,k); dacă este 0, pasul nu are ce anula', en: 'the norm of column k from row k + 1 down, with the sign of a_(k+1,k); if it is 0, the step has nothing to annihilate' },
      notiuni: ['norma'],
    },
    {
      linii: [7, 9],
      tex: 'u_i = a_{ik} / \\sigma \\;\\; (i > k+1), \\qquad u_{k+1} = 1 + a_{k+1,k} / \\sigma = \\beta',
      text: { ro: 'vectorul Householder scalat al reflectorului U_(k+1), ținut separat, în u', en: 'the scaled Householder vector of the reflector U_(k+1), kept apart, in u' },
      notiuni: ['reflector'],
    },
    {
      linii: [10, 11],
      tex: 'U_{k+1} A(:, k) = (a_{1k}, \\ldots, a_{kk}, -\\sigma, 0, \\ldots, 0)^T',
      text: { ro: 'coloana k după reflector: −σ pe subdiagonală și zerouri sub ea, scrise direct', en: 'column k after the reflector: −σ on the subdiagonal and zeros below it, written directly' },
    },
    {
      linii: [12, 14],
      tex: 'A(k+1\\!:\\!n,\\, j) \\leftarrow A(k+1\\!:\\!n,\\, j) - \\nu\\, u, \\qquad \\nu = \\dfrac{u^T A(k+1\\!:\\!n,\\, j)}{\\beta}',
      text: { ro: 'înmulțirea la stânga, A ← U_(k+1)A, pe coloanele j > k: se schimbă liniile k + 1 : n', en: 'the multiplication on the left, A ← U_(k+1)A, on the columns j > k: rows k + 1 : n change' },
      notiuni: ['proceduri_hr_gr'],
      matrice: reflectorulPasului,
    },
    {
      linii: [15, 17],
      tex: 'A(i,\\, k+1\\!:\\!n) \\leftarrow A(i,\\, k+1\\!:\\!n) - \\nu\\, u^T, \\qquad \\nu = \\dfrac{A(i,\\, k+1\\!:\\!n)\\, u}{\\beta}',
      text: { ro: 'înmulțirea la dreapta, A ← AU_(k+1), pe toate liniile: se schimbă coloanele k + 1 : n, iar coloana k rămâne cu zerourile ei', en: 'the multiplication on the right, A ← AU_(k+1), on all rows: columns k + 1 : n change, and column k keeps its zeros' },
      notiuni: ['asemanare'],
      matrice: reflectorulPasului,
    },
    { linii: [18, 20], tex: 'Q \\leftarrow Q\\, U_{k+1}', text: { ro: 'aceeași înmulțire la dreapta, pe Q', en: 'the same multiplication on the right, on Q' }, matrice: reflectorulPasului },
  ],
  notiuni: ['hessenberg', 'reducere_hessenberg', 'valoare_proprie', 'ortogonala', 'calcul_iterativ_proprii', 'stabilitate_inversa'],

  legaturi: [
    {
      cu: 'QR',
      fel: 'continua',
      schimbare: {
        ro: 'Reflectorii se calculează cu formulele de la QR, dar de la linia k + 1, nu de la diagonală, și se aplică și la dreapta. Vectorul u stă separat, deci în A se scriu zerourile, iar matricea ortogonală Q se formează.',
        en: 'The reflectors are computed with the formulas of QR, but from row k + 1, not from the diagonal, and are applied on the right too. The vector u is kept apart, so the zeros are written in A, and the orthogonal matrix Q is formed.',
      },
      castig: {
        ro: 'H are valorile proprii ale lui A, pe care R de la QR, în general, nu le are, dar pentru o matrice n × n reducerea costă ≈ 10n³/3 flopi fără Q, față de ≈ 4n³/3 la QR.',
        en: 'H has the eigenvalues of A, which R of QR in general does not have, but for an n × n matrix the reduction costs ≈ 10n³/3 flops without Q, against ≈ 4n³/3 for QR.',
      },
    },
  ],

  invariant,

  numpy: [
    '# H este ortogonal asemenea cu A: Q^T A Q = H, Q^T Q = I',
    dif('{Q}.T @ A @ {Q}', '{A}'),
    dif('{Q}.T @ {Q}', 'np.eye(A.shape[0])'),
    'print("cel mai mare element de sub subdiagonala lui H:", np.max(np.abs(np.tril({A}, -2))))',
    '# aceleasi valori proprii',
    'print("np.linalg.eigvals(A) =", np.sort_complex(np.linalg.eigvals(A)))',
    dif('np.sort_complex(np.linalg.eigvals({A}))', 'np.sort_complex(np.linalg.eigvals(A))'),
  ],
  verifica: (d) => {
    const A = matrice(d, 'A', 'intrari')
    const H = matrice(d, 'A', 'stare')
    const Q = matrice(d, 'Q', 'stare')
    return [
      reziduu({ ro: 'QᵀAQ față de H', en: 'QᵀAQ against H' }, produs(produs(transpusa(Q), A), Q), H),
      reziduu({ ro: 'QᵀQ față de I', en: 'QᵀQ against I' }, produs(transpusa(Q), Q), identitate(A.n)),
      {
        text: { ro: 'cel mai mare modul al unui element de sub prima subdiagonală a lui H, față de cel mai mare din A', en: 'the largest absolute value of an entry below the first subdiagonal of H, against the largest in A' },
        fel: 'reziduu',
        valoare: subSubdiagonala(H.d, H.n) / scara(A.d),
      },
    ]
  },
  teste: {
    cost: { intrari: (n, r) => ({ A: gen.aleatoare(n, n, r) }), ordin: 3, exact: true },
    invariant: { intrari: (r) => ({ A: gen.aleatoare(6, 6, r) }), pasi: 4 },
    // la dreapta, reflectorul aplicat doar pe liniile k + 1 : n: H nu mai este asemenea cu A
    stricat: ['pentru i = 1 : n    % A ← A U_{k+1}', 'pentru i = k+1 : n    % A ← A U_{k+1}'],
  },
}

export default fisa

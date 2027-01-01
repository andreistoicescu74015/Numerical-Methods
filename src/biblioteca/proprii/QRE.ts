import { identitate, normaMax, produs, transpusa } from '../../motor/numeric'
import type { Matrice } from '../../motor/valori'
import { matrice, PRAG, reziduu } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { dif, MAXITER } from '../comun'
import { cate, la, matrice as tabloul, vector as sirul } from '../factori'
import type { Fisa, Invariant, Text, Vedere } from '../fisa'
import * as gen from '../generatoare'
import { produsulRotatiilor } from './_rotatii'

const ALGORITM: Sursa = { doc: 'laborator', nr: 5, loc: 'Algoritmul 5.12' }
const SIR: Sursa = { doc: 'slide', curs: 'V', titlu: 'Algoritm QR cu deplasare explicita' }
const PAS: Sursa = { doc: 'slide', curs: 'V', titlu: 'Un pas simplu QR cu deplasare explicita' }
const NECONVERGENTA: Sursa = { doc: 'slide', curs: 'V', titlu: 'Exemplu de neconvergenta Alg. QR' }

// Transformarea ultimului pas QR, din rotatiile lui. Pasul lucreaza pe un bloc de ordinul lui W; pe celelalte linii si
// coloane este matricea unitate.
const transformarea: Vedere = {
  nume: 'Q̃',
  text: {
    ro: 'matricea ortogonală a pasului QR, completată cu matricea unitate până la ordinul n; algoritmul nu o formează, aplică pe rând rotațiile din care este făcută',
    en: 'the orthogonal matrix of the QR step, completed with the identity matrix up to order n; the algorithm never forms it, it applies in turn the rotations that make it up',
  },
  calcul: ({ stare }) => (stare.Q && stare.c && stare.s ? transpusa(produsulRotatiilor(tabloul(stare, 'Q').n, sirul(stare, 'c').d, sirul(stare, 's').d, sirul(stare, 'c').d.length)) : null),
}

const invariant: Invariant = {
  sursa: SIR,
  tex: () => '(Q^T A\\, Q)_{ij} = h_{ij}, \\quad i \\le j, \\qquad Q^T Q = I_n',
  text: (m): Text => {
    const [c, separate] = [m.completi, tabloul(m.stare, 'H').n - (m.scalari.m ?? 0)]
    if (tabloul(m.intrari, 'A').n === 1) return { ro: 'A are ordinul 1, deci nu este niciun pas QR de făcut: H = A, iar singura valoare proprie este elementul ei.', en: 'A has order 1, so there is no QR step to make: H = A, and the only eigenvalue is its entry.' }
    if (c === 0) return { ro: 'HQR a dat o matrice ortogonală Q și H = QᵀAQ, superior Hessenberg, unde A este matricea de la intrare. Niciun pas QR nu s-a făcut încă.', en: 'HQR has given an orthogonal matrix Q and H = QᵀAQ, upper Hessenberg, where A is the matrix at the input. No QR step has been made yet.' }
    const [ro, en] =
      separate === 0
        ? ['Nicio valoare proprie nu este separată încă.', 'No eigenvalue has separated yet.']
        : m.final
          ? ['Toate valorile proprii sunt pe diagonala lui H.', 'All the eigenvalues are on the diagonal of H.']
          : [`${cate(separate, 'O valoare proprie este deja separată, pe ultima poziție', '{0} valori proprii sunt deja separate, pe ultimele {0} poziții')} a${separate === 1 ? '' : 'le'} diagonalei.`, `${cate(separate, 'One eigenvalue has already separated, in the last position', '{0} eigenvalues have already separated, in the last {0} positions')} of the diagonal.`]
    return {
      ro: `Q este ortogonală, iar QᵀAQ, cu A cea de la intrare, este egală cu H pe diagonală și deasupra ei. Sub diagonală, cele două diferă numai prin ce au lăsat elementele neglijabile înlocuite cu 0. ${ro}`,
      en: `Q is orthogonal, and QᵀAQ, with A the one at the input, equals H on the diagonal and above it. Below the diagonal, the two differ only by what the negligible entries replaced by 0 have left. ${en}`,
    }
  },
  seMentine: {
    text: {
      ro: 'O iterație înlocuiește H cu produsul dintre transpusa lui Q̃, H și Q̃, unde Q̃ este matricea ortogonală a pasului QR pe blocul activ, completată cu matricea unitate pe celelalte linii și coloane; IT_QRE face produsul în bloc, iar rotațiile aplicate în dreapta lui, pe coloanele m + 1 : n, fac restul. Q se înmulțește la dreapta cu aceeași Q̃, deci rămâne ortogonală, iar egalitatea dintre H și QᵀAQ se păstrează. O deflație pune 0 peste un singur element de sub diagonală, de modul mai mic decât tol, aflat pe linia m. Rotațiile de după ea schimbă doar liniile și coloanele 1 : m − 1, deci diferența rămâne pe linia m, sub diagonală, și nu ajunge niciodată pe diagonală sau deasupra ei.',
      en: 'An iteration replaces H by the product of the transpose of Q̃, H and Q̃, where Q̃ is the orthogonal matrix of the QR step on the active block, completed with the identity matrix on the other rows and columns; IT_QRE makes the product inside the block, and the rotations applied to its right, on the columns m + 1 : n, make the rest. Q is multiplied on the right by the same Q̃, so it stays orthogonal, and the equality between H and QᵀAQ is kept. A deflation puts 0 over a single entry below the diagonal, of absolute value below tol, in row m. The rotations after it change only the rows and the columns 1 : m − 1, so the difference stays in row m, below the diagonal, and never reaches the diagonal or the entries above it.',
    },
    formula: 'H \\leftarrow \\tilde Q^T H\\, \\tilde Q, \\quad Q \\leftarrow Q\\, \\tilde Q \\;\\Longrightarrow\\; (Q \\tilde Q)^T A\\, (Q \\tilde Q) = \\tilde Q^T (Q^T A\\, Q)\\, \\tilde Q',
  },
  abatere: (m) => {
    const [A, H, Q] = [tabloul(m.intrari, 'A'), tabloul(m.stare, 'H'), tabloul(m.stare, 'Q')]
    const B = produs(produs(transpusa(Q), A), Q)
    const sus = normaMax(B.d.map((x, k) => (Math.floor(k / H.n) <= k % H.n ? x - H.d[k] : 0)))
    return Math.max(sus / Math.max(1, normaMax(A.d)), normaMax(produs(transpusa(Q), Q).d.map((x, k) => x - (k % (H.n + 1) === 0 ? 1 : 0))))
  },
}

const fisa: Fisa = {
  id: 'QRE',
  capitol: 'proprii',
  grup: 'qr_proprii',
  ordine: 20,
  fel: 'iterativ',
  problema: 'valoriProprii',
  titlu: { ro: 'QRE, algoritmul QR cu deplasare explicită', en: 'QRE, the QR algorithm with explicit shift' },
  nume: { ro: 'QRE', en: 'QRE' },
  rezumat: { ro: 'valorile proprii, când sunt reale', en: 'the eigenvalues, when they are real' },
  descriere: {
    ro: 'Calculează toate valorile proprii ale unei matrice pătrate A care are numai valori proprii reale, împreună cu o formă Schur a ei: H = QᵀAQ, superior triunghiulară, cu valorile proprii pe diagonală și cu Q ortogonală. Faza 1: HQR aduce A la forma superior Hessenberg. Faza 2 repetă pasul QR cu deplasare, IT_QRE, pe blocul activ H(1:m, 1:m), cu m = n la început. Repetat, pasul face, de regulă, ca h_(m,m−1), singurul element de sub diagonală din ultima linie a blocului care poate fi nenul, să tindă la 0. Când |h_(m,m−1)| < tol, elementul se înlocuiește cu 0, h_mm rămâne pe diagonală ca valoare proprie calculată, iar blocul activ pierde ultima linie și ultima coloană: aceasta este deflația. Rotațiile fiecărui pas se aplică și în dreapta blocului activ, pe H(1:m, m+1:n), și pe coloanele lui Q, ca H să rămână egală cu QᵀAQ, până la elementele înlocuite cu 0. iter numără pașii QR făcuți. Șirul poate să nu conveargă nici când toate valorile proprii sunt reale, ca pentru [2 1; 1 2]: rularea se oprește atunci la maxiter.',
    en: 'Computes all the eigenvalues of a square matrix A that has only real eigenvalues, together with a Schur form of it: H = QᵀAQ, upper triangular, with the eigenvalues on the diagonal and with Q orthogonal. Phase 1: HQR brings A to upper Hessenberg form. Phase 2 repeats the QR step with shift, IT_QRE, on the active block H(1:m, 1:m), with m = n at the start. Repeated, the step makes, as a rule, h_(m,m−1), the only entry below the diagonal in the last row of the block that can be nonzero, tend to 0. When |h_(m,m−1)| < tol, the entry is replaced by 0, h_mm stays on the diagonal as a computed eigenvalue, and the active block loses its last row and its last column: this is the deflation. The rotations of each step are also applied to the right of the active block, on H(1:m, m+1:n), and on the columns of Q, so that H stays equal to QᵀAQ, up to the entries replaced by 0. iter counts the QR steps made. The sequence may fail to converge even when all the eigenvalues are real, as for [2 1; 1 2]: the run then stops at maxiter.',
  },
  precizie: {
    ro: 'Testul |h_(m,m−1)| < tol este absolut: fiecare deflație schimbă matricea cu mai puțin decât tol, deci tol se alege după mărimea elementelor lui A. O valoare proprie care se repetă și are mai puțini vectori proprii liniar independenți decât numărul de repetări poate ieși cu o eroare mult mai mare decât tol: pentru A = [−4 0 8; −8 3 9; −4 −1 9] și tol = 10⁻¹⁰, valoarea dublă 2 iese 1.99997 și 2.00003.',
    en: 'The test |h_(m,m−1)| < tol is absolute: each deflation changes the matrix by less than tol, so tol is chosen according to the size of the entries of A. An eigenvalue that repeats and has fewer linearly independent eigenvectors than the number of times it repeats may come out with an error much larger than tol: for A = [−4 0 8; −8 3 9; −4 −1 9] and tol = 10⁻¹⁰, the double value 2 comes out as 1.99997 and 2.00003.',
  },
  alegere: {
    ro: 'Când toate valorile proprii ale lui A sunt reale: de regulă ajung pași simpli, cu deplasări reale. La o pereche complexă, de regulă se oprește la maxiter, cu perechea nedespărțită într-un bloc 2 × 2.',
    en: 'When all the eigenvalues of A are real: as a rule, single steps with real shifts are enough. With a complex pair, as a rule the run stops at maxiter, with the pair unsplit in a 2 × 2 block.',
  },
  echivalent: [
    {
      apel: 'scipy.linalg.schur(A)',
      diferenta: {
        ro: 'Calculează tot o formă Schur, A = ZTZᵀ, dar pot fi altele ordinea valorilor proprii pe diagonală, semnele coloanelor lui Z și, când o valoare proprie se repetă, chiar coloanele. Merge și când A are valori proprii complexe: fiecare pereche rămâne un bloc 2 × 2 pe diagonala lui T.',
        en: 'It also computes a Schur form, A = ZTZᵀ, but the order of the eigenvalues on the diagonal, the signs of the columns of Z and, when an eigenvalue repeats, the columns themselves may be different. It also works when A has complex eigenvalues: each pair stays a 2 × 2 block on the diagonal of T.',
      },
    },
    {
      apel: 'numpy.linalg.eigvals(A)',
      diferenta: {
        ro: 'Întoarce doar valorile proprii, reale sau complexe, într-o ordine oarecare, fără H și Q.',
        en: 'It returns only the eigenvalues, real or complex, in no particular order, without H and Q.',
      },
    },
  ],

  surse: [
    { ...ALGORITM, ce: 'pseudocod' },
    { ...SIR, ce: 'teorie' },
    { doc: 'slide', curs: 'V', titlu: 'Algoritmul QR', ce: 'teorie', pentru: { ro: 'Cele două faze', en: 'The two phases' } },
    { doc: 'carte', loc: 'Observația 4.5', ce: 'teorie', pentru: { ro: 'Limita iterațiilor', en: 'The limit of iterations' } },
    { doc: 'laborator', nr: 5, loc: 'sarcina B.1', ce: 'problema' },
    { ...PAS, ce: 'cost', pentru: { ro: 'Costul unui pas', en: 'The cost of a step' } },
  ],
  fataDeSursa: [
    {
      text: {
        ro: 'În laborator, algoritmul se numește QR; aici se numește QRE, pentru că QR este triangularizarea ortogonală a unei matrice, un calcul fără iterații.',
        en: 'In the laboratory, the algorithm is called QR; here it is called QRE, because QR is the orthogonal triangularization of a matrix, a computation without iterations.',
      },
    },
    {
      linii: [1, 1],
      text: { ro: 'În laborator, reducerea întoarce matricele în ordinea [Q, H]; HQR întoarce întâi H.', en: 'In the laboratory, the reduction returns the matrices in the order [Q, H]; HQR returns H first.' },
    },
    {
      linii: [5, 5],
      text: {
        ro: 'Linie adăugată: testul iter ≥ maxiter lasă să treacă exact maxiter iterații.',
        en: 'Added line: the test iter ≥ maxiter lets exactly maxiter iterations through.',
      },
      greseala: {
        loc: ALGORITM,
        scrie: {
          ro: 'În laborator, din algoritm lipsește o limită a numărului de iterații, deși se cere doar ca A să aibă spectru real.',
          en: 'In the laboratory, a limit on the number of iterations is missing from the algorithm, although all that is asked of A is a real spectrum.',
        },
        corect: {
          ro: 'Limita este necesară, pentru că șirul poate să nu conveargă nici cu spectru real: pentru A = [2 1; 1 2], |h_21| rămâne 1 la fiecare iterație, deci bucla nu s-ar încheia niciodată.',
          en: 'The limit is necessary, because the sequence may fail to converge even with a real spectrum: for A = [2 1; 1 2], |h_21| stays 1 at every iteration, so the loop would never end.',
        },
      },
    },
    {
      linii: [6, 7],
      text: {
        ro: 'În laborator, pasul QR este scris în cinci instrucțiuni: deplasarea, factorizarea cu funcția qr, care formează matricea Q̃, produsul RQ̃ și anularea deplasării. Aici îl face IT_QRE, cu rotații, fără să formeze Q̃, cum cere sarcina B.1; blocul nou trece prin W, pentru că rezultatul unui apel nu se poate scrie direct într-un bloc.',
        en: 'In the laboratory, the QR step is written in five instructions: the shift, the factorization with the function qr, which forms the matrix Q̃, the product RQ̃ and undoing the shift. Here IT_QRE does it, with rotations, without forming Q̃, as task B.1 asks; the new block passes through W, because the result of a call cannot be written directly into a block.',
      },
    },
    {
      linii: [8, 18],
      text: {
        ro: 'În laborator, H(1 : m, m + 1 : n) se înmulțește la stânga cu Q̃ᵀ, iar Q(:, 1 : m) la dreapta cu Q̃, ca produse de matrice. Aici aceleași produse se fac cu rotațiile c_k și s_k, câte două linii sau două coloane deodată.',
        en: 'In the laboratory, H(1 : m, m + 1 : n) is multiplied on the left by Q̃ᵀ, and Q(:, 1 : m) on the right by Q̃, as matrix products. Here the same products are made with the rotations c_k and s_k, two rows or two columns at a time.',
      },
    },
    {
      linii: [19, 19],
      text: { ro: 'În laborator, după această instrucțiune se tipăresc iter și H; aici amândouă se văd la fiecare pas.', en: 'In the laboratory, iter and H are printed after this instruction; here both are visible at every step.' },
    },
    {
      linii: [20, 20],
      text: {
        ro: 'Aici este testul absolut din algoritm, |h_(m,m−1)| < tol.',
        en: 'Here the test is the absolute one of the algorithm, |h_(m,m−1)| < tol.',
      },
      greseala: {
        loc: { doc: 'laborator', nr: 5, loc: 'Observația 3' },
        scrie: {
          ro: 'În laborator, testul relativ preferat este "|H(k, k − 1)| < tol (|H(k − 1, k − 1)| + |H(k, k)|)". La fel este scris în curs.',
          en: 'In the laboratory, the relative test that is preferred is "|H(k, k − 1)| < tol (|H(k − 1, k − 1)| + |H(k, k)|)". The course writes the same.',
        },
        corect: {
          ro: 'Semnul este ≤. Cu <, un element subdiagonal egal cu 0, aflat între două elemente diagonale egale cu 0, nu trece niciodată testul: pentru [0 1; 0 0], deja superior triunghiulară, bucla nu s-ar încheia.',
          en: 'The sign is ≤. With <, a subdiagonal entry equal to 0, between two diagonal entries equal to 0, never passes the test: for [0 1; 0 0], already upper triangular, the loop would not end.',
        },
      },
    },
  ],

  sursa: `[H, Q] ← HQR(A)
iter ← 0
m ← n
cât timp m > 1
    dacă iter ≥ maxiter atunci stop 'nu a convers în maxiter iterații'
    [W, c, s] ← IT_QRE(H(1:m, 1:m))    % un pas QR pe blocul activ
    H(1:m, 1:m) ← W
    dacă m < n atunci    % aceleași rotații, în dreapta blocului activ
        pentru k = 1 : m-1
            pentru j = m+1 : n
                τ ← h_kj
                h_kj ← c_k τ + s_k h_{k+1,j}
                h_{k+1,j} ← -s_k τ + c_k h_{k+1,j}
    pentru k = 1 : m-1    % aceleași rotații, pe coloanele lui Q
        pentru i = 1 : n
            τ ← q_ik
            q_ik ← τ c_k + q_{i,k+1} s_k
            q_{i,k+1} ← -τ s_k + q_{i,k+1} c_k
    iter ← iter + 1
    dacă |h_{m,m-1}| < tol atunci    % deflație
        h_{m,m-1} ← 0
        m ← m - 1`,
  traduceri: {
    '% un pas QR pe blocul activ': '% a QR step on the active block',
    '% aceleași rotații, în dreapta blocului activ': '% the same rotations, to the right of the active block',
    '% aceleași rotații, pe coloanele lui Q': '% the same rotations, on the columns of Q',
    '% deflație': '% deflation',
  },
  variabile: {
    H: { ro: 'la sfârșit, o formă Schur a lui A: superior triunghiulară, cu valorile proprii pe diagonală, într-o ordine oarecare', en: 'at the end, a Schur form of A: upper triangular, with the eigenvalues on the diagonal, in no particular order' },
    Q: { ro: 'matricea ortogonală a transformării, cu QᵀAQ = H până la elemente mai mici decât tol, sub diagonală', en: 'the orthogonal matrix of the transformation, with QᵀAQ = H up to entries smaller than tol, below the diagonal' },
    iter: { ro: 'câți pași QR s-au făcut', en: 'how many QR steps were made' },
    m: { ro: 'ordinul blocului activ; pe pozițiile m + 1 : n ale diagonalei sunt valori proprii deja calculate', en: 'the order of the active block; positions m + 1 : n of the diagonal hold eigenvalues already computed' },
    W: { ro: 'blocul activ după pasul QR, înainte de a fi scris în H', en: 'the active block after the QR step, before it is written into H' },
    c: { ro: 'cosinusurile rotațiilor ultimului pas QR', en: 'the cosines of the rotations of the last QR step' },
    s: { ro: 'sinusurile rotațiilor ultimului pas QR', en: 'the sines of the rotations of the last QR step' },
    τ: { ro: 'copia primului element al perechii rotite, folosită după ce peste el s-a scris', en: 'the copy of the first entry of the rotated pair, used after that entry was overwritten' },
  },

  intrari: [
    {
      nume: 'A',
      tip: 'matrice',
      descriere: { ro: 'n × n', en: 'n × n' },
      ipoteze: [
        { natura: 'patrata', sursa: ALGORITM },
        { natura: 'spectruReal', sursa: ALGORITM },
      ],
      aleator: 'asemenea',
    },
    {
      nume: 'tol',
      tip: 'scalar',
      descriere: { ro: 'toleranța pentru |h_(m,m−1)|', en: 'tolerance for |h_(m,m−1)|' },
      ipoteze: [{ natura: 'toleranta' }, { text: { ro: 'dar nu 0, pentru că testul este strict', en: 'but not 0, because the test is strict' } }],
    },
    { nume: 'maxiter', tip: 'scalar', descriere: MAXITER, ipoteze: [{ natura: 'iteratii' }] },
  ],
  exemple: [
    {
      id: 'simetrica',
      titlu: { ro: 'simetrică, de ordinul 3', en: 'symmetric, of order 3' },
      explicatie: {
        ro: 'HQR dă H = [1 −5 0; −5 3.6 −0.2; 0 −0.2 1.4]. Cu m = 3, |h_32| trece din 0.2 în 2.4 · 10⁻⁵, apoi în 1.5 · 10⁻¹⁶: se separă 1.399383. Cu m = 2, |h_21| ia valorile 2.53, 0.185, 6.0 · 10⁻⁵ și 2.0 · 10⁻¹⁵, iar pe diagonală rămân 7.470361 și −2.869744. Sunt 6 iterații și 475 de flopi. A este simetrică, deci H iese diagonală, până la rotunjiri, iar coloanele lui Q sunt vectori proprii ai lui A.',
        en: 'HQR gives H = [1 −5 0; −5 3.6 −0.2; 0 −0.2 1.4]. With m = 3, |h_32| goes from 0.2 to 2.4 · 10⁻⁵, then to 1.5 · 10⁻¹⁶: 1.399383 separates. With m = 2, |h_21| takes the values 2.53, 0.185, 6.0 · 10⁻⁵ and 2.0 · 10⁻¹⁵, and 7.470361 and −2.869744 remain on the diagonal. It takes 6 iterations and 475 flops. A is symmetric, so H comes out diagonal, up to rounding, and the columns of Q are eigenvectors of A.',
      },
      valori: { A: [[1, 3, 4], [3, 2, 1], [4, 1, 3]], tol: 1e-10, maxiter: 100 },
      final: 'gata',
    },
    {
      id: 'nesimetrica',
      titlu: { ro: 'nesimetrică, de ordinul 4', en: 'nonsymmetric, of order 4' },
      explicatie: {
        ro: 'După 12 iterații, dintre care 6 cu m = 4, diagonala lui H este (−2.9483, −0.1880, 4.9483, 2.1880), cu suma 4, cât urma lui A. Deasupra diagonalei H nu are zerouri: H este superior triunghiulară, nu diagonală, iar dintre coloanele lui Q doar prima este vector propriu, pentru −2.9483.',
        en: 'After 12 iterations, 6 of them with m = 4, the diagonal of H is (−2.9483, −0.1880, 4.9483, 2.1880), with the sum 4, the trace of A. Above the diagonal H has no zeros: H is upper triangular, not diagonal, and among the columns of Q only the first is an eigenvector, for −2.9483.',
      },
      valori: { A: [[1, -1, -1, 2], [0, 1, 2, -3], [3, 1, 3, -3], [4, -2, 0, -1]], tol: 1e-10, maxiter: 100 },
      final: 'gata',
    },
    {
      id: 'nu-converge',
      titlu: { ro: 'valori proprii reale, dar șirul nu converge', en: 'real eigenvalues, yet the sequence does not converge' },
      explicatie: {
        ro: 'Valorile proprii sunt 1 și 3. Deplasarea μ = h_22 = 2 este la aceeași distanță de amândouă: H − μI = [0 1; 1 0], iar pasul QR dă [2 −1; −1 2]. |h_21| rămâne 1 la fiecare iterație și rularea se oprește la maxiter. O altă deplasare, folosită la un singur pas, ar scoate șirul din blocaj; algoritmul de aici nu are această măsură.',
        en: 'The eigenvalues are 1 and 3. The shift μ = h_22 = 2 is at the same distance from both: H − μI = [0 1; 1 0], and the QR step gives [2 −1; −1 2]. |h_21| stays 1 at every iteration and the run stops at maxiter. Another shift, used for a single step, would free the sequence; the algorithm here does not have this measure.',
      },
      valori: { A: [[2, 1], [1, 2]], tol: 1e-10, maxiter: 30 },
      final: 'stop',
    },
    {
      id: 'permutare',
      titlu: { ro: 'permutare ciclică: nimic nu scade', en: 'cyclic permutation: nothing decreases' },
      explicatie: {
        ro: 'Valorile proprii sunt 1, −1, i și −i, deci două sunt complexe. Deplasarea este μ = h_44 = 0, iar un pas QR întoarce aceeași matrice, cel mult cu unele semne schimbate: niciun element de sub diagonală nu scade în modul, iar rularea se oprește la maxiter cu m = 4.',
        en: 'The eigenvalues are 1, −1, i and −i, so two are complex. The shift is μ = h_44 = 0, and a QR step returns the same matrix, at most with some signs changed: no entry below the diagonal decreases in absolute value, and the run stops at maxiter with m = 4.',
      },
      valori: { A: [[0, 0, 0, 1], [1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0]], tol: 1e-10, maxiter: 20 },
      sursa: NECONVERGENTA,
      final: 'stop',
    },
    {
      id: 'pereche-complexa',
      titlu: { ro: 'două valori proprii complexe', en: 'two complex eigenvalues' },
      explicatie: {
        ro: 'Valorile proprii sunt 3, 1 și −1 ± i. Valoarea 1 se separă după 5 iterații, apoi |h_32| nu mai scade: trece din aproximativ 0.61 în aproximativ 1.59 și înapoi, iar rularea se oprește la maxiter. Pe poziția (1, 1) este 3, iar blocul de pe liniile și coloanele 2 și 3 are urma −2 și determinantul 2, deci valorile lui proprii sunt −1 ± i. Cu un bloc 2 × 2 pentru perechea complexă, H are structura unei forme Schur reale, până la h_21 ≈ −1.6 · 10⁻²¹, care nu a fost înlocuit cu 0.',
        en: 'The eigenvalues are 3, 1 and −1 ± i. The value 1 separates after 5 iterations, then |h_32| no longer decreases: it goes from about 0.61 to about 1.59 and back, and the run stops at maxiter. Position (1, 1) holds 3, and the block on rows and columns 2 and 3 has trace −2 and determinant 2, so its eigenvalues are −1 ± i. With a 2 × 2 block for the complex pair, H has the structure of a real Schur form, up to h_21 ≈ −1.6 · 10⁻²¹, which was not replaced by 0.',
      },
      valori: { A: [[2, 3, 2, -6], [1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0]], tol: 1e-10, maxiter: 40 },
      final: 'stop',
    },
    {
      id: 'pereche-luata-drept-reala',
      titlu: { ro: 'pereche complexă luată drept două valori reale', en: 'a complex pair taken for two real values' },
      explicatie: {
        ro: 'Valorile proprii sunt 1 ± 0.158i. Elementul de sub diagonală, −0.005, este mic în modul doar pentru că cel de deasupra ei, 5, este mare: produsul lor este −0.025, iar părțile imaginare sunt ±√0.025. Primul pas duce |h_21| la 5, al doilea îl aduce înapoi la 0.005, sub tol = 10⁻². Rularea pune 0 în locul lui și se încheie fără niciun semnal cu H = [1 5; 0 1], adică de două ori valoarea proprie 1. Cu tol = 10⁻³, aceeași rulare se oprește la maxiter.',
        en: 'The eigenvalues are 1 ± 0.158i. The entry below the diagonal, −0.005, is small in absolute value only because the one above it, 5, is large: their product is −0.025, and the imaginary parts are ±√0.025. The first step takes |h_21| to 5, the second brings it back to 0.005, below tol = 10⁻². The run puts 0 in its place and ends with no signal with H = [1 5; 0 1], that is the eigenvalue 1 twice. With tol = 10⁻³, the same run stops at maxiter.',
      },
      valori: { A: [[1, 5], [-0.005, 1]], tol: 0.01, maxiter: 30 },
      final: 'gata',
    },
    {
      id: 'defectiva',
      titlu: { ro: 'valoare proprie dublă, cu un singur vector propriu', en: 'double eigenvalue with a single eigenvector' },
      explicatie: {
        ro: 'Valorile proprii sunt 4, 2 și 2, iar vectorii proprii ai lui 2 sunt toți pe o singură direcție. Valoarea 4 se separă după 5 iterații, dar cu m = 2 elementul |h_21| scade doar de 4 ori la fiecare iterație, deci sunt necesare încă 14. Pe diagonală ies 1.99997 și 2.00003: eroarea, 2.7 · 10⁻⁵, este mult peste tol = 10⁻¹⁰.',
        en: 'The eigenvalues are 4, 2 and 2, and the eigenvectors of 2 all lie along a single direction. The value 4 separates after 5 iterations, but with m = 2 the entry |h_21| becomes only 4 times smaller at every iteration, so 14 more are needed. The diagonal gets 1.99997 and 2.00003: the error, 2.7 · 10⁻⁵, is far above tol = 10⁻¹⁰.',
      },
      valori: { A: [[-4, 0, 8], [-8, 3, 9], [-4, -1, 9]], tol: 1e-10, maxiter: 100 },
      sursa: { doc: 'seminar', nr: 4, loc: 'Problema 4.13' },
      final: 'gata',
    },
    {
      id: 'maxiter-mic',
      titlu: { ro: 'maxiter prea mic', en: 'maxiter too small' },
      explicatie: {
        ro: 'Matricea din exemplul de pornire are nevoie de 6 iterații. Cu maxiter = 5 rularea se oprește cu m = 2 și |h_21| = 6.0 · 10⁻⁵, încă peste tol, deși diagonala lui H este deja corectă la 8 zecimale. Mesajul spune doar că limita a fost atinsă, nu că șirul nu converge.',
        en: 'The matrix of the starting example needs 6 iterations. With maxiter = 5 the run stops with m = 2 and |h_21| = 6.0 · 10⁻⁵, still above tol, although the diagonal of H is already correct to 8 decimals. The message only says that the limit was reached, not that the sequence does not converge.',
      },
      valori: { A: [[1, 3, 4], [3, 2, 1], [4, 1, 3]], tol: 1e-10, maxiter: 5 },
      final: 'stop',
    },
    {
      id: 'toleranta-nula',
      titlu: { ro: 'tol = 0: testul nu este adevărat niciodată', en: 'tol = 0: the test is never true' },
      explicatie: {
        ro: 'A este deja superior triunghiulară, cu h_21 = 0, dar 0 < 0 este fals, deci nicio deflație nu are loc și rularea se oprește la maxiter.',
        en: 'A is already upper triangular, with h_21 = 0, but 0 < 0 is false, so no deflation takes place and the run stops at maxiter.',
      },
      valori: { A: [[1, 2], [0, 3]], tol: 0, maxiter: 10 },
      final: 'stop',
    },
    {
      id: 'nepatrata',
      titlu: { ro: 'matrice care nu este pătrată', en: 'matrix that is not square' },
      explicatie: {
        ro: 'A este 2 × 3. Valorile proprii au sens doar pentru o matrice pătrată, pentru că Av = λv cere ca Av să aibă lungimea lui v. Rularea se oprește la primul apel, în HQR.',
        en: 'A is 2 × 3. Eigenvalues make sense only for a square matrix, because Av = λv asks Av to have the length of v. The run stops at the first call, inside HQR.',
      },
      valori: { A: [[1, 2, 3], [4, 5, 6]], tol: 1e-10, maxiter: 100 },
      final: 'eroare',
    },
  ],
  iesiri: ['H', 'Q', 'iter'],

  cost: { ro: '≈ 16n³/3 flopi pentru HQR, apoi ≈ 12n(m − 1) pe iterație, jumătate dintre ei pentru Q, cu blocul activ de ordin m', en: '≈ 16n³/3 flops for HQR, then ≈ 12n(m − 1) per iteration, half of them for Q, with the active block of order m' },
  // O iteratie costa 12nm − 12n + 13m − 11 flopi. Cate s-au facut cu fiecare m nu se vede in marimi: 6n² este media lui
  // 12n(m − 1) cand ele se impart egal intre m = 2 : n.
  estimare: (x) => {
    const n = x.forme.A[0]
    return (16 * n ** 3) / 3 + 6 * x.iteratii * n * n
  },

  forma: 'H = Q^T A\\, Q, \\qquad H(1\\!:\\!m, 1\\!:\\!m) - \\mu I = \\tilde Q R, \\quad H(1\\!:\\!m, 1\\!:\\!m) \\leftarrow R \\tilde Q + \\mu I, \\quad \\mu = h_{mm}',
  etape: [
    {
      linii: [1, 1],
      tex: 'H = Q^T A\\, Q',
      text: { ro: 'faza 1: HQR aduce A la forma superior Hessenberg și dă matricea ortogonală Q', en: 'phase 1: HQR brings A to upper Hessenberg form; it also gives the orthogonal matrix Q' },
      notiuni: ['reducere_hessenberg'],
    },
    {
      linii: [2, 5],
      tex: 'm = n, \\qquad iter < maxiter',
      text: { ro: 'blocul activ este la început toată matricea; bucla merge cât timp el are mai mult de o linie și se oprește după maxiter iterații', en: 'the active block is the whole matrix at the start; the loop runs while it has more than one row and stops after maxiter iterations' },
      notiuni: ['deplasare_exceptionala'],
    },
    {
      linii: [6, 7],
      tex: 'H(1\\!:\\!m, 1\\!:\\!m) - \\mu I = \\tilde Q R, \\qquad H(1\\!:\\!m, 1\\!:\\!m) \\leftarrow R \\tilde Q + \\mu I, \\qquad \\mu = h_{mm}',
      text: { ro: 'un pas QR cu deplasarea μ = h_mm pe blocul activ, făcut de IT_QRE; c și s țin rotațiile din care este făcută Q̃', en: 'one QR step with the shift μ = h_mm on the active block, done by IT_QRE; c and s hold the rotations that make up Q̃' },
      notiuni: ['pas_qr', 'sir_qr'],
    },
    {
      linii: [8, 13],
      tex: 'H(1\\!:\\!m,\\, m+1\\!:\\!n) \\leftarrow \\tilde Q^T H(1\\!:\\!m,\\, m+1\\!:\\!n)',
      text: { ro: 'aceleași rotații pe liniile 1 : m, în coloanele din dreapta blocului activ', en: 'the same rotations on rows 1 : m, in the columns to the right of the active block' },
    },
    {
      linii: [14, 18],
      tex: 'Q(:,\\, 1\\!:\\!m) \\leftarrow Q(:,\\, 1\\!:\\!m)\\, \\tilde Q',
      text: { ro: 'aceleași rotații pe coloanele lui Q, ca H să rămână egală cu QᵀAQ', en: 'the same rotations on the columns of Q, so that H stays equal to QᵀAQ' },
      notiuni: ['asemanare'],
      matrice: transformarea,
    },
    {
      linii: [19, 22],
      tex: '|h_{m,m-1}| < tol \\;\\Rightarrow\\; h_{m,m-1} = 0, \\quad m \\leftarrow m - 1',
      text: { ro: 'deflația: elementul neglijabil se înlocuiește cu 0; h_mm este o valoare proprie calculată, iar blocul activ se micșorează', en: 'the deflation: the negligible entry is replaced by 0; h_mm is a computed eigenvalue, and the active block shrinks' },
      notiuni: ['element_neglijabil', 'deflatie'],
    },
  ],
  faze: [
    { linii: [1, 1], tex: 'H = Q^T A\\, Q', text: { ro: 'faza 1: forma superior Hessenberg', en: 'phase 1: the upper Hessenberg form' } },
    { linii: [2, 22], tex: 'H \\leftarrow \\tilde Q^T H\\, \\tilde Q', text: { ro: 'faza 2: iterațiile QR, cu deflație', en: 'phase 2: the QR iterations, with deflation' } },
  ],
  notiuni: ['algoritmul_qr', 'valoare_proprie', 'spectru', 'forma_schur', 'qr_metoda_puterii', 'defectiva', 'criteriu_oprire'],

  legaturi: [],

  vederi: [
    {
      nume: 'QᵀAQ',
      text: {
        ro: 'QᵀAQ, cu A cea de la intrare. La sfârșitul fiecărei iterații este egală cu H pe diagonală și deasupra ei, iar sub diagonală cele două diferă numai prin ce au lăsat elementele neglijabile înlocuite cu 0; în timpul iterației, H se schimbă înaintea lui Q',
        en: 'QᵀAQ, with A the one at the input. At the end of every iteration it equals H on the diagonal and above it, and below the diagonal the two differ only by what the negligible entries replaced by 0 have left; during the iteration, H changes before Q',
      },
      calcul: ({ intrari, stare }) => {
        const A = tabloul(intrari, 'A')
        if (!stare.Q || A.m !== A.n) return null
        const Q = tabloul(stare, 'Q')
        return produs(produs(transpusa(Q), A), Q)
      },
    },
  ],
  invariant,
  urmarite: [
    {
      nume: '|h_{m,m-1}|',
      text: {
        ro: 'modulul elementului de sub diagonală din ultima linie a blocului activ, după pasul QR, comparat cu tol; la fiecare deflație m scade cu 1, deci curba trece la elementul de pe linia de deasupra',
        en: 'the absolute value of the entry below the diagonal in the last row of the active block, after the QR step, compared with tol; at every deflation m decreases by 1, so the curve moves to the entry in the row above',
      },
      // W este blocul de dupa ultimul pas, cu m de atunci: in H elementul comparat poate fi deja inlocuit cu 0
      valoare: ({ stare }) => {
        if (!stare.W) return null
        const W = tabloul(stare, 'W')
        return Math.abs(la(W, W.n, W.n - 1))
      },
      prag: { nume: 'tol', valoare: ({ intrari }) => intrari.tol as number },
      logaritmic: true,
    },
  ],

  numpy: [
    '# H este o forma Schur a lui A: Q^T A Q = H, Q^T Q = I, H superior triunghiulara',
    dif('{Q}.T @ A @ {Q}', '{H}'),
    dif('{Q}.T @ {Q}', 'np.eye(A.shape[0])'),
    '# valorile proprii sunt pe diagonala lui H',
    'val = np.sort(np.linalg.eigvals(A).real)',
    'print("np.linalg.eigvals(A) =", val)',
    dif('np.sort(np.diag({H}))', 'val'),
  ],
  verifica: (d) => {
    const A = matrice(d, 'A', 'intrari')
    const H = matrice(d, 'H', 'stare')
    const Q = matrice(d, 'Q', 'stare')
    const n = A.n
    const tol = typeof d.intrari.tol === 'number' ? d.intrari.tol : PRAG
    const sc = Math.max(1, normaMax(A.d))
    const B = produs(produs(transpusa(Q), A), Q)
    const peParte = (M: Matrice, jos: boolean, scazut?: Matrice): number => normaMax(M.d.map((x, k) => (Math.floor(k / n) > k % n === jos ? x - (scazut?.d[k] ?? 0) : 0)))
    const urma = (M: Matrice): number => M.d.reduce((s, x, k) => (k % (n + 1) === 0 ? s + x : s), 0)
    return [
      { text: { ro: 'QᵀAQ față de H, pe diagonală și deasupra ei', en: 'QᵀAQ against H, on the diagonal and above it' }, fel: 'reziduu', valoare: peParte(B, false, H) / sc },
      {
        text: { ro: 'QᵀAQ față de H, sub diagonală: ce au lăsat elementele înlocuite cu 0 de deflații, față de tol', en: 'QᵀAQ against H, below the diagonal: what the entries replaced by 0 in the deflations have left, against tol' },
        fel: 'reziduu',
        valoare: peParte(B, true, H),
        prag: Math.max(PRAG * sc, tol),
      },
      reziduu({ ro: 'QᵀQ față de I', en: 'QᵀQ against I' }, produs(transpusa(Q), Q), identitate(n)),
      { text: { ro: 'cel mai mare modul al unui element de sub diagonala lui H, față de cel mai mare din A', en: 'the largest absolute value of an entry below the diagonal of H, against the largest in A' }, fel: 'reziduu', valoare: peParte(H, true) / sc },
      { text: { ro: 'urma lui H față de urma lui A', en: 'the trace of H against the trace of A' }, fel: 'reziduu', valoare: Math.abs(urma(H) - urma(A)) / sc },
      { text: { ro: 'pași QR făcuți (iter)', en: 'QR steps made (iter)' }, fel: 'valoare', valoare: d.scalari.iter ?? Number.NaN },
    ]
  },
  teste: {
    // o rulare oprita la maxiter este un final corect: sirul poate sa nu convearga
    stopAdmis: true,
    // `ordin` este al unei iteratii: O(n²)
    cost: { intrari: (n, r) => ({ A: gen.cuSpectru(Array.from({ length: n }, (_, k) => k + 1), r), tol: 1e-10, maxiter: 500 }), ordin: 2 },
    stricat: ['q_ik ← τ c_k + q_{i,k+1} s_k', 'q_ik ← τ c_k - q_{i,k+1} s_k'],
  },
}

export default fisa

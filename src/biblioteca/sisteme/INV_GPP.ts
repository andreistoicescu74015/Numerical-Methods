import { linii } from '../../motor/valori'
import type { Sursa } from '../../surse'
import { dif } from '../comun'
import { cate, grila, la, matrice, matricePk, vector } from '../factori'
import type { Fisa, Invariant, Moment, Vedere } from '../fisa'
import * as gen from '../generatoare'
import { verificaInversa } from '../inverse'
import GPP from './GPP'

const ALGORITM: Sursa = { doc: 'slide', curs: 'III', titlu: 'Algoritmul INV GPP' }
const SCHEMA: Sursa = { doc: 'slide', curs: 'III', titlu: 'Calculul inversei unei matrice' }
const CARTE: Sursa = { doc: 'carte', loc: 'Algoritmul 2.11' }
const LABORATOR: Sursa = { doc: 'laborator', nr: 3, loc: 'Algoritmul 3.9' }

// Dupa c treceri raman de desfacut r = n - c - 1 pasi ai eliminarii; urmeaza, sau este in curs, trecerea k = r.
const ramasi = (m: Moment): number => Math.max(0, matrice(m.intrari, 'A').n - m.completi - 1)
// Matricea X la momentul dat: grila A cu zerouri pe locurile unde stau inca multiplicatorii, sub diagonala primelor r
// coloane, in afara de elementele coloanei k scrise la trecerea in curs.
const inversaCurenta = (m: Moment) => {
  const [A, r] = [matrice(m.stare, 'A'), ramasi(m)]
  const scrise = m.scalari.k === undefined ? new Set<string>() : m.scriseInPas('A')
  return grila(A.n, A.n, (i, j) => (i > j && j <= r && !(j === r && scrise.has(`${i}:${j}`)) ? 0 : la(A, i, j))).tablou
}

const X: Vedere = {
  nume: 'X',
  text: { ro: 'grila lui A fără multiplicatorii nefolosiți încă; dacă A este nesingulară, pornește de la U⁻¹, iar la final este A⁻¹', en: 'the grid of A without the multipliers not used yet; if A is nonsingular, it starts from U⁻¹, and at the end it is A⁻¹' },
  // valorile lui A sunt, pe rand, cea de la intrare, cea data de GPP si cea data de UINV
  calcul: (m) => (m.drum('A').length < 3 ? null : inversaCurenta(m)),
}
const U: Vedere = {
  nume: 'U',
  text: { ro: 'matricea superior triunghiulară dată de GPP; când este nesingulară, UINV scrie peste ea inversa ei', en: 'the upper triangular matrix given by GPP; when it is nonsingular, UINV writes its inverse over it' },
  calcul: (m) => {
    const dupaGPP = m.drum('A')[1]
    const { n } = matrice(m.stare, 'A')
    return dupaGPP ? grila(n, n, (i, j) => (i > j ? 0 : dupaGPP[(i - 1) * n + j - 1])).tablou : null
  },
}

// M_k din multiplicatorii salvati in g la trecerea curenta
const MATRICEA_M: Vedere = {
  nume: 'M_k',
  text: { ro: 'matricea unitate cu multiplicatorii pasului k, cu semn schimbat, în coloana k', en: 'the identity matrix with the multipliers of step k, with the sign changed, in column k' },
  calcul: (m) => {
    const k = m.scalari.k
    const { n } = matrice(m.stare, 'A')
    if (k === undefined || m.scriseInPas('g').size < n - k) return null
    const g = vector(m.stare, 'g').d
    return grila(n, n, (i, j) => (i === j ? 1 : j === k && i > k ? -g[i - 1] : 0)).tablou
  },
}

const invariant: Invariant = {
  seMentine: {
    text: {
      ro: 'Fie A nesingulară și A_k matricea pe care GPP o are înaintea pasului k, cu zerouri în locul multiplicatorilor, deci A_i = M_k P_k A_k pentru i = k + 1, iar X, matricea din grilă fără multiplicatori. La începutul trecerii k, X este inversa lui A_i, adică X M_k P_k A_k = I. Trecerea înlocuiește X cu X M_k P_k, care este deci inversa lui A_k. Înmulțirea la dreapta cu M_k scade din coloana k coloanele t > k, înmulțite cu μ_tk, salvat în g_t (instrucțiunea a_ik ← a_ik − Σ, pentru i ≤ k). Sub diagonală, coloana k a lui X este încă cea a lui U⁻¹, deci are zerouri, iar pe locul lor stau multiplicatorii: acolo rămâne doar suma cu minus (instrucțiunea a_ik ← −Σ, pentru i > k). Înmulțirea la dreapta cu P_k interschimbă coloanele k și p_k (instrucțiunea cu ↔).',
      en: 'Let A be nonsingular and A_k the matrix that GPP has before step k, with zeros in the place of the multipliers, so A_i = M_k P_k A_k for i = k + 1, and X the matrix in the grid without the multipliers. At the start of pass k, X is the inverse of A_i, that is X M_k P_k A_k = I. The pass replaces X with X M_k P_k, which is therefore the inverse of A_k. The multiplication on the right by M_k subtracts from column k the columns t > k, times μ_tk, saved in g_t (the instruction a_ik ← a_ik − Σ, for i ≤ k). Below the diagonal, column k of X is still that of U⁻¹, so it has zeros, and the multipliers sit in their place: only the sum with a minus sign is left there (the instruction a_ik ← −Σ, for i > k). The multiplication on the right by P_k swaps columns k and p_k (the instruction with ↔).',
    },
    formula: 'X A_{k+1} = I, \\quad A_{k+1} = M_k P_k A_k \\quad \\Longrightarrow \\quad (X M_k P_k)\\, A_k = I',
  },
  tex: (m) => {
    const r = ramasi(m)
    const pas = (j: number) => `M_{${j}} P_{${j}}`
    const egalitatea = r === 0 ? 'X A = I_n' : m.completi === 0 ? 'X U = I_n' : `X\\, ${r === 1 ? pas(1) : r === 2 ? `${pas(2)} ${pas(1)}` : `${pas(r)} \\cdots ${pas(1)}`}\\, A = I_n`
    // pe o matrice singulara rotunjirile pot duce rularea pana la capat, cu o abatere mica fata de elementele uriase ale lui X
    return `\\det A \\neq 0 \\;\\Rightarrow\\; ${egalitatea}`
  },
  text: (m) => {
    const [c, r] = [m.completi, ramasi(m)]
    if (r === 0) return { ro: 'Toți pașii eliminării sunt desfăcuți: dacă A este nesingulară, X, matricea din grilă, este inversa lui A.', en: 'All steps of the elimination are undone: if A is nonsingular, X, the matrix in the grid, is the inverse of A.' }
    if (c === 0) return { ro: 'Dacă A este nesingulară, X, matricea din grilă fără multiplicatorii de sub diagonală, este inversa lui U, matricea la care ajunge eliminarea.', en: 'If A is nonsingular, X, the matrix in the grid without the multipliers below the diagonal, is the inverse of U, the matrix that the elimination ends with.' }
    return {
      ro: `${cate(c, 'Ultimul pas al eliminării este desfăcut', 'Ultimii {0} pași ai eliminării sunt desfăcuți')}: dacă A este nesingulară, X, matricea din grilă fără multiplicatorii rămași sub diagonală ${cate(r, 'în prima coloană', 'în primele {0} coloane')}, este inversa matricei pe care GPP o avea după ${cate(r, 'primul pas', 'primii {0} pași')}, cu zerouri în locul multiplicatorilor.`,
      en: `${cate(c, 'The last step of the elimination is undone', 'The last {0} steps of the elimination are undone')}: if A is nonsingular, X, the matrix in the grid without the multipliers left below the diagonal ${cate(r, 'in the first column', 'in the first {0} columns')}, is the inverse of the matrix that GPP had after ${cate(r, 'the first step', 'the first {0} steps')}, with zeros in the place of the multipliers.`,
    }
  },
  // matricea lui GPP dupa primii r pasi, refacuta din A, din p si din multiplicatorii ramasi, inmultita la stanga cu X
  abatere: (m) => {
    const [r, S, X, p] = [ramasi(m), matrice(m.stare, 'A'), inversaCurenta(m), vector(m.stare, 'p').d]
    const W = linii(matrice(m.intrari, 'A'))
    for (let j = 0; j < r; j++) {
      ;[W[j], W[p[j] - 1]] = [W[p[j] - 1], W[j]]
      for (let i = j + 1; i < W.length; i++) {
        const mu = la(S, i + 1, j + 1)
        W[i] = W[i].map((x, t) => x - mu * W[j][t])
      }
    }
    let ab = 0
    let scara = 1
    linii(X).forEach((l, i) =>
      W.forEach((_, j) => {
        const termeni = l.map((x, t) => x * W[t][j])
        ab = Math.max(ab, Math.abs(termeni.reduce((s, x) => s + x, i === j ? -1 : 0)))
        scara = Math.max(scara, termeni.reduce((s, x) => s + Math.abs(x), 0))
      }),
    )
    return ab / scara
  },
}

const fisa: Fisa = {
  id: 'INV_GPP',
  capitol: 'sisteme',
  grup: 'inverse',
  ordine: 10,
  fel: 'direct',
  problema: 'inversa',
  titlu: { ro: 'INV_GPP, inversa unei matrice', en: 'INV_GPP, inverse of a matrix' },
  nume: { ro: 'INV_GPP', en: 'INV_GPP' },
  rezumat: { ro: 'A⁻¹, cu pivotare parțială', en: 'A⁻¹, with partial pivoting' },
  descriere: {
    ro: 'Calculează A⁻¹ peste A, pentru o matrice nesingulară. Eliminarea gaussiană cu pivotare parțială dă M_(n−1) P_(n−1) ··· M_1 P_1 A = U, cu U superior triunghiulară, deci A⁻¹ = U⁻¹ M_(n−1) P_(n−1) ··· M_1 P_1. Algoritmul apelează GPP, inversează U cu UINV, apoi înmulțește rezultatul la dreapta, pe rând, cu M_k și P_k, pentru k de la n − 1 la 1. Înmulțirea la dreapta cu M_k schimbă doar coloana k, iar cea cu P_k interschimbă coloanele k și p_k. Multiplicatorii stau tot în A, chiar pe locurile pe care le va ocupa inversa, de aceea coloana lor se salvează întâi în vectorul g. Pe lângă A, algoritmul ține doar vectorii p și g.',
    en: 'Computes A⁻¹ over A, for a nonsingular matrix. Gaussian elimination with partial pivoting gives M_(n−1) P_(n−1) ··· M_1 P_1 A = U, with U upper triangular, so A⁻¹ = U⁻¹ M_(n−1) P_(n−1) ··· M_1 P_1. The algorithm calls GPP, inverts U with UINV, then multiplies the result on the right, in turn, by M_k and P_k, for k from n − 1 down to 1. Multiplying on the right by M_k changes only column k, and by P_k swaps columns k and p_k. The multipliers also sit in A, in the very places that the inverse will take, which is why their column is first saved in the vector g. Besides A, the algorithm keeps only the vectors p and g.',
  },
  precizie: {
    ro: 'Când A este rău condiționată, inversa calculată poate să nu aibă nicio cifră corectă, fără niciun semnal. În dublă precizie, pentru A = [80000001 80000000; 80000000 79999999] ies elemente de ≈ 6.7 · 10⁷ în modul, iar cele exacte sunt de ≈ 8 · 10⁷.',
    en: 'When A is ill conditioned, the computed inverse may have no correct digit, with no signal. In double precision, for A = [80000001 80000000; 80000000 79999999] the entries come out ≈ 6.7 · 10⁷ in absolute value, while the exact ones are ≈ 8 · 10⁷.',
  },
  alegere: {
    ro: 'Când se cer chiar elementele inversei. Pentru x = A⁻¹b sau pentru numărul cᵀA⁻¹b ajunge un singur sistem cu A, de aproximativ trei ori mai ieftin când n este mare.',
    en: 'When the entries of the inverse themselves are needed. For x = A⁻¹b or for the number cᵀA⁻¹b a single system with A is enough, about three times cheaper when n is large.',
  },
  echivalent: [
    {
      apel: 'numpy.linalg.inv(A)',
      diferenta: {
        ro: 'Calculează aceeași inversă, într-o matrice nouă; A rămâne neschimbată. Când iese un pivot 0, se oprește cu eroarea LinAlgError.',
        en: 'It computes the same inverse, in a new matrix; A stays unchanged. When a pivot comes out 0, it stops with the error LinAlgError.',
      },
    },
    {
      apel: 'scipy.linalg.inv(A, assume_a="general")',
      diferenta: {
        ro: 'Calculează aceeași inversă și estimează și numărul de condiționare al lui A: când A este foarte rău condiționată, dă avertismentul LinAlgWarning. Argumentul assume_a și avertismentul există din SciPy 1.17; tot de atunci, fără assume_a, metoda se alege după structura lui A.',
        en: 'It computes the same inverse and also estimates the condition number of A: when A is very ill conditioned, it gives the warning LinAlgWarning. The argument assume_a and the warning exist from SciPy 1.17 on; since then, without assume_a, the method is chosen by the structure of A.',
      },
    },
  ],

  surse: [
    { ...ALGORITM, ce: 'pseudocod' },
    { ...SCHEMA, ce: 'teorie', pentru: { ro: 'Formula și schema', en: 'The formula and the scheme' } },
    { ...CARTE, ce: 'teorie', pentru: { ro: 'Același algoritm', en: 'The same algorithm' } },
    { ...LABORATOR, ce: 'teorie', pentru: { ro: 'Același algoritm', en: 'The same algorithm' } },
    { ...SCHEMA, ce: 'cost' },
  ],
  fataDeSursa: [
    {
      linii: [1, 1],
      text: {
        ro: 'Linie adăugată: declarația că multiplicatorii μ_ik și elementele lui U se citesc din A. În curs, un comentariu spune că M și U sunt memorate în A.',
        en: 'Added line: the declaration that the multipliers μ_ik and the entries of U are read from A. In the course, a comment says that M and U are stored in A.',
      },
    },
    {
      linii: [2, 3],
      text: {
        ro: 'În curs, apelurile sunt [M, U, p] = GPP(A) și A ← X = UINV(U). Aici GPP întoarce A, cu U în triunghiul superior și multiplicatorii sub diagonală, și vectorul p, iar rezultatul lui UINV se scrie direct în A, fără numele X.',
        en: 'In the course, the calls are [M, U, p] = GPP(A) and A ← X = UINV(U). Here GPP returns A, with U in the upper triangle and the multipliers below the diagonal, and the vector p, and the result of UINV is written straight into A, without the name X.',
      },
    },
    {
      linii: [4, 4],
      text: {
        ro: 'Linie adăugată: declarația lui g. Are n componente, ca g_i să aibă indicele liniei lui, ca în curs, deci g_1 nu se folosește; în cartea cursului, g are lungimea n − 1.',
        en: 'Added line: the declaration of g. It has n components, so that g_i has the index of its row, as in the course, so g_1 is not used; in the course book, g has length n − 1.',
      },
    },
    {
      text: {
        ro: 'În cartea cursului, trecerea k a buclei este numărată cu 2n(n − k) flopi. Pe liniile de aici sunt (2n − 1)(n − k), pentru că sub diagonală suma nu se mai scade dintr-un element. Costul total este ≈ 2n³ în amândouă numărătorile.',
        en: 'In the course book, pass k of the loop is counted as 2n(n − k) flops. On the lines here there are (2n − 1)(n − k), because below the diagonal the sum is no longer subtracted from an entry. The total cost is ≈ 2n³ in both counts.',
      },
    },
    {
      linii: [12, 13],
      greseala: {
        loc: ALGORITM,
        scrie: {
          ro: 'În curs, sub "4. Daca p(k) ≠ k atunci", singura instrucțiune din corp este numerotată "2. Pentru i = 1 : n".',
          en: 'In the course, under "4. Daca p(k) ≠ k atunci" (if p(k) ≠ k then), the only instruction of the body is numbered "2. Pentru i = 1 : n" (for i = 1 : n).',
        },
        corect: {
          ro: 'Numărul ei este 1.',
          en: 'Its number is 1.',
        },
      },
    },
    {
      linii: [8, 11],
      greseala: {
        loc: CARTE,
        scrie: {
          ro: 'În cartea cursului, comentariile de la cele două sume sunt "relația (2.45), primele k linii" și "relația (2.45), celelalte linii", iar în textul de deasupra algoritmului multiplicatorii coloanei curente sunt "necesari pentru calculul din (2.45)".',
          en: 'In the course book, the comments next to the two sums are "relația (2.45), primele k linii" (relation (2.45), the first k rows) and "relația (2.45), celelalte linii" (relation (2.45), the other rows), and in the text above the algorithm the multipliers of the current column are "necesari pentru calculul din (2.45)" (needed for the computation in (2.45)).',
        },
        corect: {
          ro: 'Relația care dă elementele lui X M_k este (2.44). Numărul (2.45) îl are o relație de mai târziu, de la condiționarea sistemelor: x̂ = x + Δx, unde Δx este perturbația soluției.',
          en: 'The relation that gives the entries of X M_k is (2.44). The number (2.45) belongs to a later relation, at the conditioning of systems: x̂ = x + Δx, where Δx is the perturbation of the solution.',
        },
      },
    },
    {
      greseala: {
        loc: { doc: 'carte', loc: 'secțiunea 2.6' },
        scrie: {
          ro: 'Despre algoritmul INV_GPP, cartea cursului scrie: "memoria utilizată M_(INV_GPP) = n²".',
          en: 'About algorithm INV_GPP, the course book writes: "memoria utilizată M_(INV_GPP) = n²" (the memory used).',
        },
        corect: {
          ro: 'Pe lângă cele n² locații ale lui A, algoritmul din carte folosește vectorii p și g, de câte n − 1 componente, pe care cartea îi numește chiar înaintea algoritmului. În total sunt n² + 2(n − 1) ≈ n² locații.',
          en: 'Besides the n² locations of A, the algorithm of the book uses the vectors p and g, with n − 1 components each, which the book names just before the algorithm. In all there are n² + 2(n − 1) ≈ n² locations.',
        },
      },
    },
    {
      greseala: {
        loc: LABORATOR,
        scrie: {
          ro: 'În laboratorul 3, algoritmul începe cu "[U, M, p] = GPP(A)".',
          en: 'In laboratory 3, the algorithm begins with "[U, M, p] = GPP(A)".',
        },
        corect: {
          ro: 'În laboratorul 2, același apel este [M, U, p] = GPP(A). Ieșirile unui apel se iau după locul lor, deci ordinea trebuie să fie aceeași peste tot; altfel multiplicatorii ajung în U.',
          en: 'In laboratory 2, the same call is [M, U, p] = GPP(A). The outputs of a call are taken by their place, so the order must be the same everywhere; otherwise the multipliers end up in U.',
        },
      },
    },
    {
      greseala: {
        loc: { doc: 'carte', loc: 'secțiunea 2.6' },
        scrie: {
          ro: 'La inversarea prin factorizarea A = LU, cartea cursului numerotează la fel ultimele două instrucțiuni: "3. L ← Y = L⁻¹" și "3. A⁻¹ ← XY".',
          en: 'For the inversion through the factorization A = LU, the course book gives the same number to the last two instructions: "3. L ← Y = L⁻¹" and "3. A⁻¹ ← XY".',
        },
        corect: {
          ro: 'Numărul ultimei instrucțiuni este 4.',
          en: 'The number of the last instruction is 4.',
        },
      },
    },
    {
      greseala: {
        loc: { doc: 'laborator', nr: 3, loc: 'secțiunea 3.2.4' },
        scrie: {
          ro: 'La inversarea prin factorizarea A = LU, în laborator sunt două instrucțiuni cu numărul 3: "3. L ← Y = L⁻¹" și "3. A⁻¹ ← XY".',
          en: 'For the inversion through the factorization A = LU, the laboratory has two instructions with the number 3: "3. L ← Y = L⁻¹" and "3. A⁻¹ ← XY".',
        },
        corect: {
          ro: 'A doua dintre ele este instrucțiunea 4.',
          en: 'The second of them is instruction 4.',
        },
      },
    },
  ],

  sursa: `μ, U peste A
[A, p] ← GPP(A)
A ← UINV(U)    % inversa, peste U
fie g[n]
pentru k = n-1 : -1 : 1
    pentru i = k+1 : n
        g_i ← μ_ik    % salvează multiplicatorii
    pentru i = 1 : k
        a_ik ← a_ik - Σ_{t=k+1}^{n} a_it g_t
    pentru i = k+1 : n
        a_ik ← -Σ_{t=k+1}^{n} a_it g_t
    dacă p_k ≠ k atunci
        pentru i = 1 : n    % interschimbă coloanele k și p_k
            a_ik ↔ a_{i, p_k}`,
  traduceri: {
    '% inversa, peste U': '% the inverse, over U',
    '% salvează multiplicatorii': '% save the multipliers',
    '% interschimbă coloanele k și p_k': '% swap columns k and p_k',
  },
  variabile: {
    A: { ro: 'inversa lui A', en: 'the inverse of A' },
    p: GPP.variabile.p,
    g: { ro: 'g_i ține multiplicatorul μ_ik al trecerii k, pentru i > k; la sfârșit, pe cei ai pasului 1', en: 'g_i holds the multiplier μ_ik of pass k, for i > k; at the end, those of step 1' },
  },

  intrari: [{ nume: 'A', tip: 'matrice', descriere: { ro: 'n × n', en: 'n × n' }, ipoteze: [{ natura: 'nesingulara', sursa: ALGORITM }] }],
  exemple: [
    {
      id: 'doua-interschimbari',
      titlu: { ro: 'două interschimbări', en: 'two swaps' },
      explicatie: {
        ro: 'GPP dă U = [4 −3 8; 0 1 2; 0 0 −0.5], multiplicatorii μ_21 = 0.25, μ_31 = 0, μ_32 = 0.75 și p = (3, 3), iar UINV scrie peste U inversa ei, [0.25 0.75 7; 0 1 4; 0 0 −2]. La k = 2, din coloana 2 se scade coloana 3 înmulțită cu 0.75, de unde iese (−4.5, −2, 1.5), iar cele două coloane se interschimbă. La k = 1, coloana 1 devine (−1.5, −1, 0.5) și își schimbă locul cu coloana 3. Iese A⁻¹ = [−4.5 7 −1.5; −2 4 −1; 1.5 −2 0.5], după 39 de flopi.',
        en: 'GPP gives U = [4 −3 8; 0 1 2; 0 0 −0.5], the multipliers μ_21 = 0.25, μ_31 = 0, μ_32 = 0.75 and p = (3, 3), and UINV writes over U its inverse, [0.25 0.75 7; 0 1 4; 0 0 −2]. At k = 2, column 3 times 0.75 is subtracted from column 2, which becomes (−4.5, −2, 1.5), and the two columns are swapped. At k = 1, column 1 becomes (−1.5, −1, 0.5) and trades places with column 3. The result is A⁻¹ = [−4.5 7 −1.5; −2 4 −1; 1.5 −2 0.5], after 39 flops.',
      },
      valori: { A: [[0, 1, 2], [1, 0, 3], [4, -3, 8]] },
      final: 'gata',
    },
    {
      id: 'singulara',
      titlu: { ro: 'matrice singulară', en: 'singular matrix' },
      explicatie: {
        ro: 'Linia 2 este dublul liniei 1, deci A nu are inversă. GPP merge până la capăt, dar lasă u_22 = 2 − 0.5 · 4 = 0, iar UINV se oprește la prima împărțire, 1 / u_22.',
        en: 'Row 2 is twice row 1, so A has no inverse. GPP runs to the end, but leaves u_22 = 2 − 0.5 · 4 = 0, and UINV stops at its first division, 1 / u_22.',
      },
      valori: { A: [[1, 2], [2, 4]] },
      final: 'eroare',
    },
    {
      id: 'singulara-rotunjita',
      titlu: { ro: 'singulară, dar rularea ajunge la capăt', en: 'singular, but the run reaches the end' },
      explicatie: {
        ro: 'Linia 2 este media liniilor 1 și 3, deci A este singulară. În calcul exact ar ieși u_33 = 0 și UINV s-ar opri. În dublă precizie, rotunjirile lasă u_33 ≈ 1.1 · 10⁻¹⁶, iar rularea ajunge la capăt fără niciun semnal, cu elemente până la 1.8 · 10¹⁶ în modul. Ele nu sunt ale unei inverse: calculată fără rotunjiri, prima coloană a lui AX este (3, 6, 9), nu (1, 0, 0).',
        en: 'Row 2 is the average of rows 1 and 3, so A is singular. In exact arithmetic u_33 = 0 would come out and UINV would stop. In double precision, rounding leaves u_33 ≈ 1.1 · 10⁻¹⁶, and the run reaches the end with no signal, with entries up to 1.8 · 10¹⁶ in absolute value. They are not those of an inverse: computed without rounding, the first column of AX is (3, 6, 9), not (1, 0, 0).',
      },
      valori: { A: [[1, 2, 3], [4, 5, 6], [7, 8, 9]] },
      final: 'gata',
    },
    {
      id: 'coloana-nula',
      titlu: { ro: 'singulară, cu o coloană nulă', en: 'singular, with a zero column' },
      explicatie: {
        ro: 'Prima coloană este nulă, deci A este singulară, iar GPP nu are ce pivot să aducă: multiplicatorul ar fi 0 / 0. Rularea se oprește chiar la apelul lui GPP.',
        en: 'The first column is zero, so A is singular, and GPP has no pivot to bring up: the multiplier would be 0 / 0. The run stops in the very call of GPP.',
      },
      valori: { A: [[0, 1], [0, 2]] },
      final: 'eroare',
    },
    {
      id: 'rau-conditionata',
      titlu: { ro: 'rău condiționată', en: 'ill conditioned' },
      explicatie: {
        ro: 'A are determinantul −1, iar inversa ei exactă este [−79999999 80000000; 80000000 −80000001]. În dublă precizie, u_22 iese ≈ −1.49 · 10⁻⁸ în loc de ≈ −1.25 · 10⁻⁸, iar elementele inversei ies ≈ 6.7 · 10⁷ în modul: nici prima cifră nu este corectă, cu o eroare relativă de 16%. Rularea ajunge la capăt fără niciun semnal. A este foarte rău condiționată: κ(A) ≈ 2.6 · 10¹⁶ în norma ∞.',
        en: 'A has the determinant −1, and its exact inverse is [−79999999 80000000; 80000000 −80000001]. In double precision, u_22 comes out ≈ −1.49 · 10⁻⁸ instead of ≈ −1.25 · 10⁻⁸, and the entries of the inverse come out ≈ 6.7 · 10⁷ in absolute value: not even the first digit is correct, with a relative error of 16%. The run reaches the end with no signal. A is very ill conditioned: κ(A) ≈ 2.6 · 10¹⁶ in the ∞-norm.',
      },
      valori: { A: [[80000001, 80000000], [80000000, 79999999]] },
      final: 'gata',
    },
  ],
  iesiri: ['A'],

  cost: { ro: '2n³ − 2n² + n ≈ 2n³ flopi', en: '2n³ − 2n² + n ≈ 2n³ flops' },
  estimare: ({ forme: { A: [n] } }) => 2 * n ** 3 - 2 * n ** 2 + n,

  forma: 'A^{-1} = U^{-1} M_{n-1} P_{n-1} \\cdots M_1 P_1',
  etape: [
    {
      linii: [2, 2],
      tex: 'M_{n-1} P_{n-1} \\cdots M_1 P_1 A = U',
      text: {
        ro: 'eliminarea gaussiană cu pivotare parțială (GPP); U rămâne în triunghiul superior al lui A, multiplicatorii sub diagonală, iar p reține interschimbările',
        en: 'Gaussian elimination with partial pivoting (GPP); U stays in the upper triangle of A, the multipliers below the diagonal, and p records the swaps',
      },
      notiuni: ['eliminare', 'pivot'],
    },
    {
      linii: [3, 3],
      tex: 'X = U^{-1}',
      text: {
        ro: 'inversa matricei superior triunghiulare U (UINV), scrisă peste U; multiplicatorii de sub diagonală rămân neatinși',
        en: 'the inverse of the upper triangular matrix U (UINV), written over U; the multipliers below the diagonal are not touched',
      },
      notiuni: ['inversa_triunghiulara'],
    },
    {
      linii: [6, 7],
      tex: 'g_i = \\mu_{ik}, \\quad i = k+1 : n',
      text: {
        ro: 'multiplicatorii pasului k se salvează în g; la următoarele linii, locul lor este luat de elementele inversei',
        en: 'the multipliers of step k are saved in g; in the next lines, their place is taken by entries of the inverse',
      },
      notiuni: ['memorie'],
    },
    {
      linii: [8, 11],
      tex: 'X \\leftarrow X M_k: \\quad x_{ik} \\leftarrow x_{ik} - \\sum_{t=k+1}^{n} x_{it}\\, \\mu_{tk}, \\quad i = 1 : n',
      text: {
        ro: 'se schimbă doar coloana k; pe liniile de sub diagonală x_ik este 0 înainte (în grilă, pe locul lui stă μ_ik), de aceea acolo rămâne doar suma cu minus',
        en: 'only column k changes; in the rows below the diagonal x_ik is 0 beforehand (in the grid, μ_ik sits in its place), which is why only the sum with a minus sign is left there',
      },
      notiuni: ['ite'],
      matrice: MATRICEA_M,
    },
    {
      linii: [12, 14],
      tex: 'X \\leftarrow X P_k',
      text: { ro: 'coloanele k și p_k se interschimbă', en: 'columns k and p_k are swapped' },
      notiuni: ['permutare_elementara'],
      matrice: matricePk('A', 'p'),
    },
  ],
  faze: [
    {
      linii: [1, 2],
      tex: 'M_{n-1} P_{n-1} \\cdots M_1 P_1 A = U',
      text: { ro: 'triangularizarea lui A (algoritmul GPP)', en: 'the triangularization of A (algorithm GPP)' },
    },
    {
      linii: [3, 3],
      tex: 'X = U^{-1}',
      text: { ro: 'inversa lui U (algoritmul UINV)', en: 'the inverse of U (algorithm UINV)' },
    },
    {
      linii: [4, 14],
      tex: 'A^{-1} = U^{-1} M_{n-1} P_{n-1} \\cdots M_1 P_1',
      text: { ro: 'transformările eliminării, aplicate la dreapta, de la ultima la prima', en: 'the transformations of the elimination, applied on the right, from the last to the first' },
    },
  ],
  notiuni: ['nesingulara', 'identitate', 'calcul_inversa', 'conditionare', 'stabilitate_inversa'],

  legaturi: [],

  vederi: [U, X],
  invariant,

  numpy: ['print("np.linalg.inv(A) =", np.linalg.inv(A), sep="\\n")', dif('{A}', 'np.linalg.inv(A)'), '# produsul cu matricea data trebuie sa fie matricea unitate', dif('A @ {A}', 'np.eye(len(A))')],
  verifica: (d) => verificaInversa(d, 'A'),
  teste: {
    cost: { intrari: (n, r) => ({ A: gen.aleatoare(n, n, r) }), ordin: 3, exact: true },
    invariant: { intrari: (r) => ({ A: gen.cuNatura('nesingulara', [5, 5], r) }), pasi: 4 },
    stricat: ['a_ik - Σ', 'a_ik + Σ'],
  },
}

export default fisa

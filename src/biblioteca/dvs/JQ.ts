import { identitate, produs, transpusa } from '../../motor/numeric'
import { linii, type Matrice } from '../../motor/valori'
import { matrice, reziduu, vector } from '../../motor/verificare'
import type { Sursa } from '../../surse'
import { reflectorPastrat } from '../cmmp/_reflectori'
import { dif } from '../comun'
import { cate, grila, la, matrice as tabel, vector as tablou } from '../factori'
import type { Fisa, Moment, Vedere } from '../fisa'
import * as gen from '../generatoare'
import { bidiagonala } from './_comun'

const REDUCERE: Sursa = { doc: 'slide', curs: 'VI', titlu: 'Algoritmul DVS - reducerea la forma bidiagonala' }
const ALGORITM: Sursa = { doc: 'carte', loc: 'Algoritmul 5.1' }
const CARTE: Sursa = { doc: 'carte', loc: 'secțiunea 5.3' }

// Reflectorii pastrati in A: U_k in coloana k, cu β_k pe diagonala, iar V_(k+1) in linia k, cu γ_(k+1) langa ea. Ca
// vederi exista de cand este scris scalarul lor, pe care liniile 6 si 14 il scriu dupa ce vectorul este in A.
const reflectorulU = (A: Matrice, beta: number[], k: number): Matrice => reflectorPastrat(linii(transpusa(A))[k - 1], k, beta[k - 1])
const reflectorulV = (A: Matrice, gama: number[], k: number): Matrice => reflectorPastrat(linii(A)[k - 1], k + 1, gama[k])

const U_K: Vedere = {
  nume: 'U_k',
  text: { ro: 'matricea I − uuᵀ/β_k, cu vectorul u păstrat în coloana k a lui A; algoritmul nu o formează', en: 'the matrix I − uuᵀ/β_k, with the vector u kept in column k of A; the algorithm never forms it' },
  calcul: ({ stare, scrise, scalari: { k } }) => (scrise('β').has(`${k}:1`) ? reflectorulU(tabel(stare, 'A'), tablou(stare, 'β').d, k) : null),
}
const V_K: Vedere = {
  nume: 'V_(k+1)',
  text: { ro: 'matricea I − vvᵀ/γ_(k+1), cu vectorul v păstrat în linia k a lui A; algoritmul nu o formează', en: 'the matrix I − vvᵀ/γ_(k+1), with the vector v kept in row k of A; the algorithm never forms it' },
  calcul: ({ stare, scrise, scalari: { k } }) => (scrise('γ').has(`${k + 1}:1`) ? reflectorulV(tabel(stare, 'A'), tablou(stare, 'γ').d, k) : null),
}

const sir = (litera: string, indici: number[]): string => (indici.length > 2 ? `${litera}_{${indici[0]}} \\cdots ${litera}_{${indici.at(-1)}}` : indici.map((i) => `${litera}_{${i}}`).join(' '))
// U_c, ..., U_1 si V_2, ..., V_(c+1), reflectorii folositi in primii c pasi; ultimele doua linii nu cer unul la dreapta
const folositi = (m: Moment) => {
  const c = m.completi
  const laDreapta = Math.max(0, Math.min(c, tabel(m.intrari, 'A').n - 2))
  return { c, laDreapta, U: Array.from({ length: c }, (_, i) => c - i), V: Array.from({ length: laDreapta }, (_, i) => i + 2) }
}

const fisa: Fisa = {
  id: 'JQ',
  capitol: 'dvs',
  grup: 'bidiagonal',
  ordine: 10,
  fel: 'direct',
  problema: 'dvs',
  titlu: { ro: 'JQ, reducerea la forma superior bidiagonală', en: 'JQ, reduction to upper bidiagonal form' },
  nume: { ro: 'JQ', en: 'JQ' },
  rezumat: { ro: 'UᵀAV = J superior bidiagonală', en: 'UᵀAV = J upper bidiagonal' },
  descriere: {
    ro: 'Aduce o matrice A de tip m × n, cu m ≥ n, la forma superior bidiagonală J = UᵀAV, cu U și V ortogonale. În afara diagonalei lui J, care se ține în vectorul f, și a elementelor imediat de deasupra ei, ținute în g, sunt doar zerouri, iar J are valorile singulare ale lui A. La pasul k, un reflector U_k aplicat la stânga anulează coloana k sub diagonală, ca în QR. Apoi, cât timp k < n − 1, un reflector V_(k+1) aplicat la dreapta anulează linia k de la coloana k + 2 încolo; el nu schimbă primele k coloane, deci zerourile de sub diagonală rămân. Vectorii Householder se păstrează în A, în locul zerourilor. La sfârșit se formează din ei U = U_1 ··· U_p, cu p = min(m − 1, n), și V = V_2 ··· V_(n−1), de la ultimul reflector la primul.',
    en: 'Brings a matrix A of type m × n, with m ≥ n, to the upper bidiagonal form J = UᵀAV, with U and V orthogonal. Outside the diagonal of J, which is kept in the vector f, and the entries right above it, kept in g, there are only zeros, and J has the singular values of A. At step k, a reflector U_k applied on the left annihilates column k below the diagonal, as in QR. Then, as long as k < n − 1, a reflector V_(k+1) applied on the right annihilates row k from column k + 2 on; it does not change the first k columns, so the zeros below the diagonal stay. The Householder vectors are kept in A, in place of the zeros. At the end U = U_1 ··· U_p, with p = min(m − 1, n), and V = V_2 ··· V_(n−1) are formed from them, from the last reflector to the first.',
  },
  precizie: {
    ro: 'Normele se calculează din pătrate, fără scalare: un element peste ≈ 10¹⁵⁴ oprește rularea când intră într-o normă, iar norma unui vector cu toate elementele sub ≈ 10⁻¹⁵⁴ își pierde cifrele sau iese 0, deci f, g, U și V pot fi greșite fără niciun semnal. Pe unele matrice de rang 1 cu elemente obișnuite, ce lasă rotunjirile după primii pași coboară și el sub 10⁻¹⁵⁴: U sau V iese atunci neortogonală, dar valorile singulare ale lui J și produsul UJVᵀ rămân corecte până la rotunjiri.',
    en: 'The norms are computed from squares, without scaling: an entry above ≈ 10¹⁵⁴ stops the run when it enters a norm, and the norm of a vector with all entries below ≈ 10⁻¹⁵⁴ loses its digits or comes out 0, so f, g, U and V can be wrong with no signal. On some rank one matrices with ordinary entries, what rounding leaves after the first steps falls below 10⁻¹⁵⁴ too: U or V then comes out not orthogonal, but the singular values of J and the product UJVᵀ stay correct up to rounding.',
  },

  surse: [
    { ...ALGORITM, ce: 'pseudocod' },
    { ...REDUCERE, ce: 'teorie' },
    { ...REDUCERE, ce: 'cost', pentru: { ro: 'Costul lui f și g', en: 'The cost of f and g' } },
    { ...CARTE, ce: 'cost', pentru: { ro: 'Costul lui V și triangularizarea dinainte', en: 'The cost of V and the triangularization before' } },
    { doc: 'laborator', nr: 6, loc: 'Algoritmul 6.4', ce: 'problema' },
  ],
  fataDeSursa: [
    {
      linii: [2, 2],
      text: {
        ro: 'Linie adăugată: declarația vectorilor f, g, β și γ.',
        en: 'Added line: the declaration of the vectors f, g, β and γ.',
      },
    },
    {
      linii: [4, 6],
      text: {
        ro: 'Cartea cursului scrie algoritmul pentru matrice complexe, prin proceduri; aici este varianta pentru matrice reale. Reflectorul, în carte procedura Hc, este dat de RFG, care întoarce un singur vector: pe prima poziție −σ, adică f_k, iar sub ea restul vectorului Householder. De aceea β_k, prima componentă a acestuia, se scrie în u_1 înainte ca vectorul să fie pus în A.',
        en: 'The course book writes the algorithm for complex matrices, through procedures; here is the version for real matrices. The reflector, procedure Hc in the book, is given by RFG, which returns a single vector: −σ in the first position, that is f_k, and below it the rest of the Householder vector. This is why β_k, its first component, is written in u_1 before the vector is put into A.',
      },
    },
    {
      linii: [7, 10],
      text: {
        ro: 'Înmulțirea la stânga cu U_k, în carte procedura Hcs, este scrisă pe coloane, ca la QR. Condiția β_k ≠ 0 este adăugată: β_k = 0 înseamnă U_k = I, iar ν ar cere o împărțire la 0. Testul "Dacă k < n atunci" al cărții, de dinaintea înmulțirii, nu mai este aici: la k = n, bucla după j nu are niciun pas.',
        en: 'The multiplication by U_k on the left, procedure Hcs in the book, is written by columns, as in QR. The condition β_k ≠ 0 is added: β_k = 0 means U_k = I, and ν would need a division by 0. The test "Dacă k < n atunci" (if k < n then) of the book, before the multiplication, is no longer here: at k = n, the loop over j has no step.',
      },
    },
    {
      linii: [12, 14],
      text: {
        ro: 'Și reflectorul liniei k este dat de RFG, pe linia scrisă ca vector coloană: v_1 este întâi g_k, apoi γ_(k+1).',
        en: 'The reflector of row k is given by RFG too, on the row written as a column vector: v_1 is first g_k, then γ_(k+1).',
      },
    },
    {
      linii: [15, 18],
      text: {
        ro: 'Înmulțirea la dreapta cu V_(k+1), în carte procedura Hcd, este scrisă pe linii, cu condiția γ_(k+1) ≠ 0 adăugată din același motiv ca β_k ≠ 0.',
        en: 'The multiplication by V_(k+1) on the right, procedure Hcd in the book, is written by rows, with the condition γ_(k+1) ≠ 0 added for the same reason as β_k ≠ 0.',
      },
      greseala: {
        loc: ALGORITM,
        scrie: {
          ro: 'În cartea cursului, la înmulțirea la dreapta scrie "A(k + 1 : m, k + 1 : n) = Hcd(A(k : m, k + 1 : n), v, γ_(k+1))".',
          en: 'In the course book, the multiplication on the right is written "A(k + 1 : m, k + 1 : n) = Hcd(A(k : m, k + 1 : n), v, γ_(k+1))".',
        },
        corect: {
          ro: 'Primul argument este A(k + 1 : m, k + 1 : n). Blocul cu liniile k : m are o linie mai mult decât cel în care se scrie rezultatul, iar linia k ține deja vectorul v.',
          en: 'The first argument is A(k + 1 : m, k + 1 : n). The block with rows k : m has one row more than the one the result is written to, and row k already holds the vector v.',
        },
      },
    },
    {
      linii: [19, 19],
      text: {
        ro: 'Condiția n > 1 este adăugată: la o matrice cu o singură coloană, g nu are elemente.',
        en: 'The condition n > 1 is added: for a matrix with a single column, g has no entries.',
      },
      greseala: {
        loc: ALGORITM,
        scrie: {
          ro: 'În cartea cursului, "g_(n−1) = A(n − 1, n)" este ultimul pas din ramura "Dacă k < n − 1 atunci".',
          en: 'In the course book, "g_(n−1) = A(n − 1, n)" is the last step of the branch "Dacă k < n − 1 atunci" (if k < n − 1 then).',
        },
        corect: {
          ro: 'Elementul se citește după buclă: reflectorul U_(n−1) îl mai schimbă la pasul k = n − 1, iar pentru n = 2 ramura nu se face niciodată. Pentru A = [3 0; 4 5], g_1 = −4 nu ar mai fi scris.',
          en: 'The entry is read after the loop: the reflector U_(n−1) still changes it at step k = n − 1, and for n = 2 the branch is never taken. For A = [3 0; 4 5], g_1 = −4 would not be written.',
        },
      },
    },
    {
      linii: [21, 23],
      text: {
        ro: 'În carte, U = I_m și V = I_n sunt un singur pas; aici matricele se declară, pline cu zerouri, apoi primesc 1 pe diagonală.',
        en: 'In the book, U = I_m and V = I_n are a single step; here the matrices are declared, filled with zeros, then receive 1 on the diagonal.',
      },
    },
    {
      linii: [24, 33],
      text: {
        ro: 'Cartea formează U și V doar la cerere, prin două opțiuni; aici se formează mereu. Înmulțirile sunt scrise pe coloane, cu condițiile β_k ≠ 0 și γ_(k+1) ≠ 0 adăugate, ca în prima buclă.',
        en: 'The book forms U and V only on request, through two options; here they are always formed. The multiplications are written by columns, with the conditions β_k ≠ 0 and γ_(k+1) ≠ 0 added, as in the first loop.',
      },
    },
    {
      linii: [24, 28],
      greseala: {
        loc: CARTE,
        scrie: {
          ro: 'În cartea cursului scrie că, pentru calculul matricei U, "sunt necesare N′_op = 4m²n − (4/3)n³ flopi".',
          en: 'The course book writes that, to compute the matrix U, "sunt necesare N′_op = 4m²n − (4/3)n³ flopi" (N′_op = 4m²n − (4/3)n³ flops are needed).',
        },
        corect: {
          ro: 'Sunt ≈ 4m²n − 4mn² + (4/3)n³ flopi, pentru că U_k se aplică doar blocului U(k : m, k : m), cu 4(m − k + 1)² flopi. Pentru m = n = 24 se numără 19596, față de 18432 din această formulă și de 36864 din cea scrisă.',
          en: 'It takes ≈ 4m²n − 4mn² + (4/3)n³ flops, because U_k is applied only to the block U(k : m, k : m), with 4(m − k + 1)² flops. For m = n = 24 the count is 19596, against 18432 from this formula and 36864 from the one written.',
        },
      },
    },
    {
      greseala: {
        loc: CARTE,
        scrie: {
          ro: 'După demonstrația existenței formei bidiagonale, cartea cursului scrie că "întregul proces de diagonalizare se poate efectua pe loc".',
          en: 'After the proof that the bidiagonal form exists, the course book writes that "întregul proces de diagonalizare se poate efectua pe loc" (the whole process of diagonalization can be done in place).',
        },
        corect: {
          ro: 'Este vorba de bidiagonalizare: demonstrația aduce A la forma superior bidiagonală, iar forma diagonală vine abia din faza iterativă.',
          en: 'It is about bidiagonalization: the proof brings A to upper bidiagonal form, and the diagonal form comes only from the iterative phase.',
        },
      },
    },
    {
      greseala: {
        loc: { doc: 'laborator', nr: 6, loc: 'secțiunea 6.3' },
        scrie: {
          ro: 'În schema de bidiagonalizare din laborator, după calculul reflectorului V_(k+1), scrie "A ← AV_k" și "V ← VV_k".',
          en: 'In the bidiagonalization scheme of the laboratory, after the computation of the reflector V_(k+1), one reads "A ← AV_k" and "V ← VV_k".',
        },
        corect: {
          ro: 'Reflectorul aplicat este V_(k+1): A ← AV_(k+1) și V ← VV_(k+1), cum scriu și comentariile algoritmului de după schemă.',
          en: 'The reflector applied is V_(k+1): A ← AV_(k+1) and V ← VV_(k+1), as the comments of the algorithm after the scheme also write.',
        },
      },
    },
    {
      greseala: {
        loc: { doc: 'laborator', nr: 6, loc: 'Algoritmul 6.4' },
        scrie: {
          ro: 'Din algoritmul JQ al laboratorului lipsește cazul în care coloana k este nulă de la a_kk în jos sau linia k de la a_(k,k+1) încolo: atunci σ = 0, deci β sau γ este 0, iar τ se calculează împărțind la el. Lipsește și valoarea lui sign(0): cu sign(0) = 0, ca în MATLAB, σ iese 0 și când numai primul element, a_kk sau a_(k,k+1), este nul.',
          en: 'In algorithm JQ of the laboratory the case in which column k is zero from a_kk down, or row k from a_(k,k+1) on, is missing: then σ = 0, so β or γ is 0, and τ is computed by dividing by it. The value of sign(0) is missing too: with sign(0) = 0, as in MATLAB, σ comes out 0 also when only the first entry, a_kk or a_(k,k+1), is zero.',
        },
        corect: {
          ro: 'Pentru o coloană sau o linie nulă reflectorul este matricea unitate, iar înmulțirile cu el se sar; în rest se ia sign(0) = 1. Algoritmul scris împarte la 0 chiar la primul pas pentru A = [0 1; 0 3; 0 4], iar cu sign(0) = 0 și pentru A = [0 1; 3 0; 4 0].',
          en: 'For a zero column or row the reflector is the identity matrix, and the multiplications by it are skipped; otherwise sign(0) is taken as 1. The algorithm as written divides by 0 at the very first step for A = [0 1; 0 3; 0 4] and, with sign(0) = 0, for A = [0 1; 3 0; 4 0] too.',
        },
      },
    },
  ],

  sursa: `p ← min(m-1, n)
fie f[n], g[n-1], β[p], γ[n-1]
pentru k = 1 : p
    [u, b] ← RFG(A(k:m, k), 1)    % U_k, pentru coloana k
    f_k ← u_1
    u_1 ← b; A(k:m, k) ← u; β_k ← b    % vectorul întreg, în locul zerourilor
    dacă β_k ≠ 0 atunci    % β_k = 0 înseamnă U_k = I
        pentru j = k+1 : n    % A ← U_k A
            ν ← (Σ_{i=k}^{m} a_ik a_ij) / β_k
            a_ij ← a_ij - ν a_ik, i = k : m
    dacă k < n-1 atunci
        [v, b] ← RFG(A(k, k+1:n)^T, 1)    % V_{k+1}, pentru linia k
        g_k ← v_1
        v_1 ← b; A(k, k+1:n) ← v^T; γ_{k+1} ← b
        dacă γ_{k+1} ≠ 0 atunci
            pentru i = k+1 : m    % A ← A V_{k+1}
                ν ← (Σ_{j=k+1}^{n} a_ij a_kj) / γ_{k+1}
                a_ij ← a_ij - ν a_kj, j = k+1 : n
dacă n > 1 atunci g_{n-1} ← a_{n-1,n}
dacă m = n atunci f_n ← a_nn
fie U[m,m], V[n,n]
U(i,i) ← 1, i = 1 : m
V(i,i) ← 1, i = 1 : n
pentru k = p : -1 : 1
    dacă β_k ≠ 0 atunci
        pentru j = k : m    % U ← U_k U
            ν ← (Σ_{i=k}^{m} a_ik U(i,j)) / β_k
            U(i,j) ← U(i,j) - ν a_ik, i = k : m
pentru k = n-2 : -1 : 1
    dacă γ_{k+1} ≠ 0 atunci
        pentru j = k+1 : n    % V ← V_{k+1} V
            ν ← (Σ_{i=k+1}^{n} a_ki V(i,j)) / γ_{k+1}
            V(i,j) ← V(i,j) - ν a_ki, i = k+1 : n`,
  traduceri: {
    '% U_k, pentru coloana k': '% U_k, for column k',
    '% vectorul întreg, în locul zerourilor': '% the whole vector, in place of the zeros',
    '% β_k = 0 înseamnă U_k = I': '% β_k = 0 means U_k = I',
    '% V_{k+1}, pentru linia k': '% V_{k+1}, for row k',
  },
  variabile: {
    f: { ro: 'diagonala lui J, cu n elemente', en: 'the diagonal of J, with n entries' },
    g: { ro: 'elementele lui J imediat deasupra diagonalei, n − 1', en: 'the entries of J right above the diagonal, n − 1 of them' },
    U: { ro: 'm × m, ortogonală: produsul reflectorilor de la stânga, U_1 ··· U_p', en: 'm × m, orthogonal: the product of the reflectors on the left, U_1 ··· U_p' },
    V: { ro: 'n × n, ortogonală: produsul reflectorilor de la dreapta, V_2 ··· V_(n−1); prima linie și prima coloană sunt ale matricei unitate', en: 'n × n, orthogonal: the product of the reflectors on the right, V_2 ··· V_(n−1); the first row and the first column are those of the identity matrix' },
    p: { ro: 'numărul de reflectori de la stânga', en: 'the number of reflectors on the left' },
    β: { ro: 'β_k este scalarul lui U_k; 0 înseamnă U_k = I', en: 'β_k is the scalar of U_k; 0 means U_k = I' },
    γ: { ro: 'γ_(k+1) este scalarul lui V_(k+1); γ_1 nu se folosește', en: 'γ_(k+1) is the scalar of V_(k+1); γ_1 is not used' },
    u: { ro: 'vectorul Householder al pasului k, pentru coloană', en: 'the Householder vector of step k, for the column' },
    v: { ro: 'vectorul Householder al pasului k, pentru linie', en: 'the Householder vector of step k, for the row' },
    ν: { ro: 'de câte ori se scade vectorul Householder dintr-o coloană sau dintr-o linie', en: 'how many times the Householder vector is subtracted from a column or a row' },
    b: { ro: 'scalarul întors de RFG, înainte să fie pus în β sau în γ', en: 'the scalar returned by RFG, before it is put into β or γ' },
  },

  intrari: [{ nume: 'A', tip: 'matrice', descriere: { ro: 'm × n', en: 'm × n' }, ipoteze: [{ natura: 'inalta', sursa: REDUCERE }] }],
  exemple: [
    {
      id: 'patru-linii',
      titlu: { ro: 'patru linii, trei coloane', en: 'four rows, three columns' },
      explicatie: {
        ro: 'La pasul 1, coloana (1, 2, 0, 2) are norma 3, deci f_1 = −3, iar U_1 face prima linie (−3, 3, −4). Norma lui (3, −4) este 5, deci g_1 = −5. La pasul 2 iese f_2 = 1, iar la pasul 3, f_3 = −3. După buclă se citește g_2 = 3. J are pe diagonală −3, 1, −3 și deasupra ei −5, 3; valorile ei singulare, 5.927, 4.211 și 0.361, sunt cele ale lui A. Sunt 237 de flopi.',
        en: 'At step 1, the column (1, 2, 0, 2) has norm 3, so f_1 = −3, and U_1 makes the first row (−3, 3, −4). The norm of (3, −4) is 5, so g_1 = −5. Step 2 gives f_2 = 1, and step 3, f_3 = −3. After the loop g_2 = 3 is read. J has −3, 1, −3 on the diagonal and −5, 3 above it; its singular values, 5.927, 4.211 and 0.361, are those of A. This takes 237 flops.',
      },
      valori: { A: [[1, -1, 2], [2, -2, 2], [0, 3, 3], [2, -2, 3]] },
      final: 'gata',
    },
    {
      id: 'doua-coloane',
      titlu: { ro: 'două coloane: niciun reflector la dreapta', en: 'two columns: no reflector on the right' },
      explicatie: {
        ro: 'n = 2, deci după U_1 matricea este deja superior bidiagonală și V = I. La început a_12 = 0; U_1 îl face −4, iar g_1 se citește abia după buclă. Ies f = (−5, 3) și g = (−4).',
        en: 'n = 2, so after U_1 the matrix is already upper bidiagonal and V = I. At the start a_12 = 0; U_1 makes it −4, and g_1 is read only after the loop. The result is f = (−5, 3) and g = (−4).',
      },
      valori: { A: [[3, 0], [4, 5]] },
      final: 'gata',
    },
    {
      id: 'coloana-nula',
      titlu: { ro: 'prima coloană nulă: β_1 = 0', en: 'zero first column: β_1 = 0' },
      explicatie: {
        ro: 'La pasul 1, coloana 1 este nulă, cu tot cu a_11: RFG dă β_1 = 0, deci U_1 = I și f_1 = 0. La pasul 2, norma lui (3, 4) dă f_2 = −5, iar g_1 = 1. Un 0 în f arată că A are și valoarea singulară 0; cealaltă este √26.',
        en: 'At step 1, column 1 is zero, a_11 included: RFG gives β_1 = 0, so U_1 = I and f_1 = 0. At step 2, the norm of (3, 4) gives f_2 = −5, and g_1 = 1. A 0 in f shows that A also has the singular value 0; the other one is √26.',
      },
      valori: { A: [[0, 1], [0, 3], [0, 4]] },
      final: 'gata',
    },
    {
      id: 'deja-bidiagonala',
      titlu: { ro: 'matrice deja superior bidiagonală', en: 'matrix already upper bidiagonal' },
      explicatie: {
        ro: 'Nu este nimic de anulat, dar fiecare reflector schimbă un semn: din diagonala (1, 3, 5) și elementele (2, 4) de deasupra ei ies f = (−1, 3, 5) și g = (2, −4), cu U = diag(−1, −1, 1) și V = diag(1, −1, 1). Forma bidiagonală nu este deci unică.',
        en: 'There is nothing to annihilate, but every reflector changes a sign: from the diagonal (1, 3, 5) and the entries (2, 4) above it come f = (−1, 3, 5) and g = (2, −4), with U = diag(−1, −1, 1) and V = diag(1, −1, 1). So the bidiagonal form is not unique.',
      },
      valori: { A: [[1, 2, 0], [0, 3, 4], [0, 0, 5]] },
      final: 'gata',
    },
    {
      id: 'lata',
      titlu: { ro: 'mai multe coloane decât linii', en: 'more columns than rows' },
      explicatie: {
        ro: 'm = 2 și n = 4: g_3 ar fi a_34, care nu există. Cu o singură coloană în plus, algoritmul ar ajunge la capăt, dar f și g nu ar mai fi ale unei forme bidiagonale a lui A. Pentru m < n se lucrează pe Aᵀ: din Aᵀ = UJVᵀ rezultă A = VJᵀUᵀ.',
        en: 'm = 2 and n = 4: g_3 would be a_34, which does not exist. With a single column too many, the algorithm would run to the end, but f and g would not be those of a bidiagonal form of A. For m < n one works on Aᵀ: from Aᵀ = UJVᵀ it follows that A = VJᵀUᵀ.',
      },
      valori: { A: [[1, 0, 2, 1], [0, 1, 1, 2]] },
      final: 'eroare',
    },
    {
      id: 'depasire-inferioara',
      titlu: { ro: 'elemente foarte mici: depășire inferioară', en: 'very small entries: underflow' },
      explicatie: {
        ro: 'Pătratele de ordinul 10⁻³³⁹ sunt sub cel mai mic număr pozitiv din dubla precizie, ≈ 4.9 · 10⁻³²⁴, deci norma coloanei iese 0 și U_1 = I. f și g rămân elementele de pe diagonală și de deasupra ei, iar 4 · 10⁻¹⁷⁰ de sub diagonală se pierde, fără niciun semnal. Pentru A împărțită la cel mai mare element, 4 · 10⁻¹⁷⁰, algoritmul dă J bună, care apoi se înmulțește cu el. Funcția norm din MATLAB R2025b evită depășirea, deci codul MATLAB al algoritmului dă și pentru A însăși J bună.',
        en: 'The squares of the order of 10⁻³³⁹ are below the smallest positive number of double precision, ≈ 4.9 · 10⁻³²⁴, so the norm of the column comes out 0 and U_1 = I. f and g are left with the entries on the diagonal and above it, and 4 · 10⁻¹⁷⁰ below the diagonal is lost, with no signal. For A divided by its largest entry, 4 · 10⁻¹⁷⁰, the algorithm gives the right J, which is then multiplied by it. The function norm of MATLAB R2025b avoids the underflow, so the MATLAB code of the algorithm gives the right J for A itself too.',
      },
      valori: { A: [[3e-170, 1e-170], [4e-170, 2e-170]] },
      final: 'altRezultat',
    },
    {
      id: 'rang-1',
      titlu: { ro: 'rang 1: U iese neortogonală', en: 'rank 1: U comes out not orthogonal' },
      explicatie: {
        ro: 'Liniile sunt pe rând 2(1, 3, 5, ..., 21) și (1, 3, 5, ..., 21), deci A are rangul 1 și o singură valoare singulară nenulă, √30 · √1771 ≈ 230.5, pe care o are și J. După primul pas rămân doar rotunjiri, iar fiecare pas le face de vreo 10¹⁶ ori mai mici. La pasul 11, elementele coloanei sunt de ordinul 10⁻¹⁶², pătratele lor nu mai au nicio cifră sigură și U_11 nu este ortogonală. De aceea UᵀU diferă de I cu 0.25, fără niciun semnal, deși UJVᵀ = A până la rotunjiri. Codul Python și codul MATLAB ale algoritmului calculează normele altfel, deci rotunjirile sunt altele, iar U poate ieși acolo ortogonală.',
        en: 'The rows are in turn 2(1, 3, 5, ..., 21) and (1, 3, 5, ..., 21), so A has rank 1 and a single nonzero singular value, √30 · √1771 ≈ 230.5, which J has too. After the first step only rounding errors are left, and every step makes them about 10¹⁶ times smaller. At step 11, the entries of the column are of the order of 10⁻¹⁶², their squares have no digit that is certain and U_11 is not orthogonal. This is why UᵀU differs from I by 0.25, with no signal, although UJVᵀ = A up to rounding. The Python and the MATLAB code of the algorithm compute the norms in another way, so the rounding errors are different, and U can come out orthogonal there.',
      },
      valori: { A: Array.from({ length: 12 }, (_, i) => Array.from({ length: 11 }, (_, j) => (i % 2 ? 1 : 2) * (2 * j + 1))) },
      final: 'altRezultat',
    },
  ],
  iesiri: ['f', 'g', 'U', 'V'],

  cost: {
    ro: '≈ 4m²n + 4n³/3 flopi, din care ≈ 4mn² − 4n³/3 pentru f și g, ≈ 4m²n − 4mn² + 4n³/3 pentru U și ≈ 4n³/3 pentru V',
    en: '≈ 4m²n + 4n³/3 flops, of which ≈ 4mn² − 4n³/3 for f and g, ≈ 4m²n − 4mn² + 4n³/3 for U and ≈ 4n³/3 for V',
  },
  estimare: ({ forme: { A: [m, n] } }) => 4 * m * m * n + (4 * n ** 3) / 3,

  forma: 'J = U^T A V = U_p \\cdots U_2 U_1\\, A\\, V_2 V_3 \\cdots V_{n-1} = \\begin{bmatrix} f_1 & g_1 & & \\\\ & f_2 & \\ddots & \\\\ & & \\ddots & g_{n-1} \\\\ & & & f_n \\\\ & & & \\end{bmatrix}, \\qquad p = \\min(m-1, n)',
  etape: [
    {
      linii: [4, 6],
      tex: 'U_k\\, A(:,\\, k) = (\\dots,\\, f_k,\\, 0, \\dots, 0)^T',
      text: { ro: 'reflectorul pentru coloana k, de la diagonală în jos: f_k = −σ este elementul diagonal al lui J, iar vectorul u se păstrează în A', en: 'the reflector for column k, from the diagonal down: f_k = −σ is the diagonal entry of J, and the vector u is kept in A' },
      notiuni: ['reflector'],
    },
    {
      linii: [8, 10],
      tex: 'A(k\\!:\\!m,\\, j) \\leftarrow A(k\\!:\\!m,\\, j) - \\nu\\, u, \\qquad \\nu = \\dfrac{u^T A(k\\!:\\!m,\\, j)}{\\beta_k}',
      text: { ro: 'înmulțirea la stânga cu U_k: el se aplică pe rând coloanelor j > k și schimbă doar liniile k, ..., m; u se citește din coloana k', en: 'the multiplication by U_k on the left: it is applied in turn to the columns j > k and changes only rows k, ..., m; u is read from column k' },
      notiuni: ['produs_scalar'],
    },
    {
      linii: [12, 14],
      tex: 'A(k,\\, :)\\, V_{k+1} = (\\dots,\\, g_k,\\, 0, \\dots, 0)',
      text: { ro: 'reflectorul pentru linia k, de la coloana k + 1 încolo: g_k este elementul de deasupra diagonalei, iar v se păstrează în A', en: 'the reflector for row k, from column k + 1 on: g_k is the entry above the diagonal, and v is kept in A' },
      notiuni: ['bidiagonalizare'],
    },
    {
      linii: [16, 18],
      tex: 'A(i,\\, k+1\\!:\\!n) \\leftarrow A(i,\\, k+1\\!:\\!n) - \\nu\\, v^T, \\qquad \\nu = \\dfrac{A(i,\\, k+1\\!:\\!n)\\, v}{\\gamma_{k+1}}',
      text: { ro: 'înmulțirea la dreapta cu V_(k+1), pe rând pe liniile i > k; coloana k nu este schimbată, deci zerourile ei rămân', en: 'the multiplication by V_(k+1) on the right, in turn on the rows i > k; column k is not changed, so its zeros stay' },
    },
    {
      linii: [19, 20],
      tex: 'g_{n-1} = a_{n-1,n}, \\qquad f_n = a_{nn} \\;\\; (m = n)',
      text: { ro: 'ultimele elemente ale lui J, care nu mai cer un reflector', en: 'the last entries of J, which need no reflector' },
    },
    {
      linii: [21, 23],
      tex: 'U = I_m, \\qquad V = I_n',
      text: { ro: 'matricele de transformare pornesc de la matricea unitate', en: 'the transformation matrices start from the identity matrix' },
      notiuni: ['identitate'],
    },
    {
      linii: [26, 28],
      tex: 'U \\leftarrow U_k U, \\quad k = p : -1 : 1',
      text: { ro: 'de la ultimul reflector la primul: la pasul k, U diferă de matricea unitate doar în blocul U(k : m, k : m), deci numai el se calculează', en: 'from the last reflector to the first: at step k, U differs from the identity matrix only in the block U(k : m, k : m), so only this block is computed' },
      matrice: U_K,
    },
    {
      linii: [31, 33],
      tex: 'V \\leftarrow V_{k+1} V, \\quad k = n-2 : -1 : 1',
      text: { ro: 'la fel pentru V, cu vectorii păstrați în liniile lui A', en: 'the same for V, with the vectors kept in the rows of A' },
      matrice: V_K,
    },
  ],
  faze: [
    { linii: [1, 20], tex: 'U_p \\cdots U_1\\, A\\, V_2 \\cdots V_{n-1} = J', text: { ro: 'reducerea: reflectori la stânga și la dreapta, pe rând', en: 'the reduction: reflectors on the left and on the right, in turn' } },
    { linii: [21, 33], tex: 'U = U_1 \\cdots U_p, \\quad V = V_2 \\cdots V_{n-1}', text: { ro: 'matricele de transformare, din vectorii păstrați în A', en: 'the transformation matrices, from the vectors kept in A' } },
  ],
  notiuni: ['bidiagonala', 'echivalenta_ortogonala', 'gramian_dvs', 'algoritm_dvs'],

  legaturi: [
    {
      cu: 'QR',
      fel: 'continua',
      schimbare: {
        ro: 'După reflectorul de la stânga, care anulează coloana k sub diagonală ca în QR, JQ aplică unul la dreapta, care anulează și linia k dincolo de elementul de lângă diagonală.',
        en: 'After the reflector on the left, which annihilates column k below the diagonal as in QR, JQ applies one on the right, which also annihilates row k beyond the entry next to the diagonal.',
      },
      castig: {
        ro: 'J are, ca și R dată de QR, valorile singulare ale lui A, dar cel mult 2n − 1 elemente nenule; reducerea costă însă ≈ 4mn² − 4n³/3 flopi, dublul lui QR, iar formarea lui U și V încă ≈ 4m²n − 4mn² + 8n³/3. Când se cer doar f și g, iar n este mare și m > 5n/3, costă mai puțin dacă QR triangularizează întâi A, iar JQ lucrează pe R′, de ordinul n: ≈ 2mn² + 2n³ flopi.',
        en: 'J has, like the R given by QR, the singular values of A, but at most 2n − 1 nonzero entries; the reduction, however, costs ≈ 4mn² − 4n³/3 flops, twice as much as QR, and forming U and V another ≈ 4m²n − 4mn² + 8n³/3. When only f and g are wanted, n is large and m > 5n/3, it costs less to let QR triangularize A first and JQ work on R′, of order n: ≈ 2mn² + 2n³ flops.',
      },
    },
  ],

  vederi: [
    {
      nume: 'J',
      text: { ro: 'UᵀAV, cu f pe diagonală și cu g imediat deasupra ei; restul elementelor sunt 0 din forma ei', en: 'UᵀAV, with f on the diagonal and g right above it; the other entries are 0 by its form' },
      calcul: (m) => {
        const A = tabel(m.stare, 'A')
        if (!m.stare.f || !m.stare.g) return null
        const [f, g] = [tablou(m.stare, 'f').d, tablou(m.stare, 'g').d]
        const [areF, areG] = [m.scrise('f'), m.scrise('g')]
        return grila(A.m, A.n, (i, j) => (i === j ? (areF.has(`${i}:1`) ? f[i - 1] : null) : j === i + 1 ? (areG.has(`${i}:1`) ? g[i - 1] : null) : 0))
      },
    },
    U_K,
    V_K,
  ],
  invariant: {
    sursa: REDUCERE,
    seMentine: {
      text: {
        ro: 'La începutul pasului k, matricea curentă are forma bidiagonală în primele k − 1 linii și coloane. U_k schimbă doar liniile k, ..., m, unde aceste coloane au zerouri, deci forma lor rămâne; el face f_k pe diagonală și zerouri sub ea. Instrucțiunea a_ij ← a_ij − ν a_ik îl aplică pe coloanele j > k. Dacă k < n − 1, V_(k+1) schimbă doar coloanele k + 1, ..., n: în linia k face g_k și zerouri după el, iar primele k − 1 linii, care au elemente nenule cel mult până în coloana k, rămân cum sunt. Instrucțiunea a_ij ← a_ij − ν a_kj îl aplică pe liniile i > k. Forma bidiagonală cuprinde astfel și linia și coloana k. Când β_k sau γ_(k+1) este 0, reflectorul este I, iar zerourile erau deja acolo.',
        en: 'At the start of step k, the current matrix has the bidiagonal form in its first k − 1 rows and columns. U_k changes only rows k, ..., m, where these columns have zeros, so their form stays; it makes f_k on the diagonal and zeros below it. The instruction a_ij ← a_ij − ν a_ik applies it to the columns j > k. If k < n − 1, V_(k+1) changes only columns k + 1, ..., n: in row k it makes g_k and zeros after it, and the first k − 1 rows, which have nonzero entries at most up to column k, stay as they are. The instruction a_ij ← a_ij − ν a_kj applies it to the rows i > k. The bidiagonal form thus covers row k and column k too. When β_k or γ_(k+1) is 0, the reflector is I, and the zeros were already there.',
      },
      // ultimele doua linii nu cer un reflector la dreapta
      formula: 'A_k = U_k A_{k-1} V_{k+1}, \\qquad V_{k+1} = I \\;\\; (k \\ge n-1)',
    },
    tex: (m) => {
      const { c, U, V } = folositi(m)
      return `A_{${c}} = ${c === 0 ? '' : `${sir('U', U)}\\, `}A${V.length ? `\\, ${sir('V', V)}` : ''}`
    },
    text: (m) => {
      const { c, laDreapta } = folositi(m)
      if (c === 0) return { ro: 'Niciun pas nu s-a încheiat: matricea curentă este chiar A.', en: 'No step is complete: the current matrix is A itself.' }
      const stanga = cate(c, 'reflectorul U_1', 'reflectorii de la U_1 până la U_{0}')
      const left = cate(c, 'the reflector U_1', 'the reflectors from U_1 to U_{0}')
      const dreapta = laDreapta === 0 ? '' : laDreapta === 1 ? ' și la dreapta cu V_2' : ` și la dreapta cu reflectorii de la V_2 până la V_${laDreapta + 1}`
      // β_k si γ_(k+1) stau chiar pe locul lui f_k si g_k
      const vectori = { ro: `În grilă, pe coloana fiecărui pas încheiat stă vectorul lui U_k, cu β_k pe locul lui f_k${laDreapta ? ', iar pe linia lui, pentru k < n − 1, vectorul lui V_(k+1), cu γ_(k+1) pe locul lui g_k' : ''}.`, en: `In the grid, the column of every completed step holds the vector of U_k, with β_k in the place of f_k${laDreapta ? ', and its row, for k < n − 1, the vector of V_(k+1), with γ_(k+1) in the place of g_k' : ''}.` }
      const right = laDreapta === 0 ? '' : laDreapta === 1 ? ' and on the right by V_2' : ` and on the right by the reflectors from V_2 to V_${laDreapta + 1}`
      return {
        ro: `Matricea curentă este A înmulțită la stânga cu ${stanga}${dreapta}. ${cate(c, 'Prima coloană și prima linie au', 'Primele {0} coloane și linii au')} forma bidiagonală: în afara elementelor lui f și ale lui g sunt doar zerouri. ${vectori.ro}`,
        en: `The current matrix is A multiplied on the left by ${left}${right}. ${cate(c, 'The first column and the first row have', 'The first {0} columns and rows have')} the bidiagonal form: outside the entries of f and g there are only zeros. ${vectori.en}`,
      }
    },
    abatere: (m) => {
      const [A0, S, n] = [tabel(m.intrari, 'A'), tabel(m.stare, 'A'), tabel(m.intrari, 'A').n]
      const { c, laDreapta } = folositi(m)
      let W = A0
      for (let k = 1; k <= c; k++) {
        W = produs(reflectorulU(S, tablou(m.stare, 'β').d, k), W)
        if (k <= laDreapta) W = produs(W, reflectorulV(S, tablou(m.stare, 'γ').d, k))
      }
      // matricea curenta: f si g in locul scalarilor β si γ, zerouri in locul celorlalte componente pastrate
      const curent = (i: number, j: number): number => {
        if (j <= c && i >= j) return i === j ? tablou(m.stare, 'f').d[j - 1] : 0
        if (i <= laDreapta && j > i) return j === i + 1 ? tablou(m.stare, 'g').d[i - 1] : 0
        return la(S, i, j)
      }
      let ab = 0
      for (let i = 1; i <= A0.m; i++) for (let j = 1; j <= n; j++) ab = Math.max(ab, Math.abs(la(W, i, j) - curent(i, j)))
      return ab / (Math.max(...A0.d.map(Math.abs), ...W.d.map(Math.abs)) || 1)
    },
  },

  numpy: [
    '# J = U^T A V este superior bidiagonala, cu f pe diagonala si g deasupra ei',
    'J = np.zeros(A.shape)',
    'np.fill_diagonal(J, {f})',
    'J[np.arange(len({g})), np.arange(1, len({g}) + 1)] = {g}',
    dif('{U} @ J @ {V}.T', 'A'),
    dif('{U}.T @ {U}', 'np.eye(A.shape[0])'),
    dif('{V}.T @ {V}', 'np.eye(A.shape[1])'),
    '# J are aceleasi valori singulare ca A',
    'print("np.linalg.svd(A) =", np.linalg.svd(A, compute_uv=False))',
    dif('np.linalg.svd(J, compute_uv=False)', 'np.linalg.svd(A, compute_uv=False)'),
  ],
  verifica: (d) => {
    const [A, U, V] = [matrice(d, 'A', 'intrari'), matrice(d, 'U', 'stare'), matrice(d, 'V', 'stare')]
    const J = bidiagonala(vector(d, 'f', 'stare'), vector(d, 'g', 'stare'), A.m)
    return [
      reziduu({ ro: 'UJVᵀ față de A', en: 'UJVᵀ against A' }, produs(produs(U, J), transpusa(V)), A),
      reziduu({ ro: 'UᵀU față de I', en: 'UᵀU against I' }, produs(transpusa(U), U), identitate(A.m)),
      reziduu({ ro: 'VᵀV față de I', en: 'VᵀV against I' }, produs(transpusa(V), V), identitate(A.n)),
    ]
  },
  teste: {
    forme: [{ A: [3, 2] }, { A: [4, 4] }, { A: [5, 3] }, { A: [4, 1] }],
    cost: { intrari: (n, r) => ({ A: gen.aleatoare(n + 2, n, r) }), ordin: 3 },
    invariant: { intrari: (r) => ({ A: gen.cuNatura('inalta', [6, 4], r) }), pasi: 4 },
    stricat: ['a_ij - ν a_ik', 'a_ij + ν a_ik'],
  },
}

export default fisa

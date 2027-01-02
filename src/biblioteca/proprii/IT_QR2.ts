import { identitate, normaMax, produs, reflector, transpusa } from '../../motor/numeric'
import { vectorDin, type Matrice } from '../../motor/valori'
import { matrice, reziduu, scara, vector } from '../../motor/verificare'
import { genereaza } from '../../natura'
import type { Sursa } from '../../surse'
import { dif } from '../comun'
import { cate, la, matrice as tabloul, vector as sirul } from '../factori'
import type { Fisa, Invariant, Moment, Text, Vedere } from '../fisa'
import * as gen from '../generatoare'
import { ACELASI_SPECTRU, subSubdiagonala } from './_pasDublu'

const ALGORITM: Sursa = { doc: 'slide', curs: 'V', titlu: 'Pas dublu QR cu deplasare implicita pentru matrici reale' }
const SCHEMA: Sursa = { doc: 'slide', curs: 'V', titlu: 'Pas dublu QR cu deplasare implicita - schema de calcul' }
const CARTE: Sursa = { doc: 'carte', loc: 'Algoritmul 4.8' }
const COMPANION: Sursa = { doc: 'slide', curs: 'V', titlu: 'Exemple numerice MP/MPI' }
const SCHUR: Sursa = { doc: 'slide', curs: 'V', titlu: 'Exemplu - forma Schur reala' }

// Reflectorul U_i de ordin n, din coloana i a lui V și din b_i: lucrează pe pozițiile i, i + 1 și i + 2, iar cel din urmă,
// U_(n−1), doar pe n − 1 și n.
const reflectorul = (V: Matrice, b: number[], n: number, i: number): Matrice =>
  reflector(vectorDin(Array.from({ length: n }, (_, r) => (r + 1 >= i && r + 1 <= Math.min(i + 2, n) ? la(V, r + 2 - i, i) : 0))), b[i - 1])
// U_1 U_2 ... U_c
function produsul(V: Matrice, b: number[], n: number, c = n - 1): Matrice {
  let Q = identitate(n)
  for (let i = 1; i <= c; i++) Q = produs(Q, reflectorul(V, b, n, i))
  return Q
}
const asemanare = (Q: Matrice, H: Matrice): Matrice => produs(produs(transpusa(Q), H), Q)

// câți reflectori sunt păstrați până acum în V și în b
const pastrati = (m: Moment): number => (m.stare.b ? m.scrise('b').size : 0)
const patrata = (m: Moment): Matrice | null => {
  const H = tabloul(m.intrari, 'H')
  return H.m === H.n && H.n >= 3 ? H : null
}
const dinV = (m: Moment): [Matrice, number[]] => [tabloul(m.stare, 'V'), sirul(m.stare, 'b').d]

// Ultimul reflector păstrat, cu care înmulțesc etapele de după el; lipsește când β = 0, pentru că atunci nu se înmulțește
// cu nimic. Primul și ultimul se aplică în afara buclei principale, deci etapele lor nu îl au; se vede printre vederi.
const reflectorulPasului: Vedere = {
  nume: 'U_i',
  text: {
    ro: 'matricea unitate, cu un reflector de ordin 3, I − xxᵀ/β, pe liniile și coloanele i, i + 1 și i + 2; la U_1, w ține locul lui x, iar U_(n−1) are un reflector de ordin 2, pe n − 1 și n',
    en: 'the identity matrix, with a reflector of order 3, I − xxᵀ/β, on rows and columns i, i + 1 and i + 2; for U_1, w takes the place of x, and U_(n−1) has a reflector of order 2, on n − 1 and n',
  },
  calcul: (m) => {
    const [H, i] = [patrata(m), pastrati(m)]
    return H && i >= 1 && sirul(m.stare, 'b').d[i - 1] ? reflectorul(...dinV(m), H.n, i) : null
  },
}

// aceeași matrice, în bucla principală, unde textul etapei spune pe ce linii și coloane lucrează ea
const inBucla: Vedere = {
  ...reflectorulPasului,
  text: { ro: 'matricea unitate, cu reflectorul I − xxᵀ/β pe aceste linii și coloane', en: 'the identity matrix, with the reflector I − xxᵀ/β on these rows and columns' },
}

const vederi: Vedere[] = [
  {
    nume: 'Q',
    text: {
      ro: 'Q = U_1U_2 ···, din reflectorii păstrați până acum în V și b; algoritmul nu o formează. Dacă H este superior Hessenberg, la sfârșit H′ = QᵀHQ, cu H cea de la intrare',
      en: 'Q = U_1U_2 ···, from the reflectors kept so far in V and b; the algorithm never forms it. If H is upper Hessenberg, at the end H′ = QᵀHQ, with H the one at the input',
    },
    calcul: (m) => {
      const [H, c] = [patrata(m), pastrati(m)]
      return H && c ? produsul(...dinV(m), H.n, c) : null
    },
  },
  reflectorulPasului,
]

// Pozițiile de sub prima subdiagonală care pot fi nenule după c treceri prin buclă: grupul de trei de sub coloanele c + 1
// și c + 2, cu cât a rămas din el în matrice.
const inPlus = (c: number, n: number): [number, number][] => ([[c + 3, c + 1], [c + 4, c + 1], [c + 4, c + 2]] as [number, number][]).filter(([i]) => i <= n)

const invariant: Invariant = {
  sursa: SCHEMA,
  tex: ({ completi: c }) => `H_{${c + 1}} = Q_{${c + 1}}^T H\\, Q_{${c + 1}}, \\qquad Q_{${c + 1}} = ${c === 0 ? 'U_1' : c === 1 ? 'U_1 U_2' : `U_1 \\cdots U_{${c + 1}}`}`,
  text: (m): Text => {
    const c = m.completi
    const poz = inPlus(c, tabloul(m.stare, 'H').n).map(([i, j]) => `(${i}, ${j})`)
    const lista = (si: string) => (poz.length === 1 ? poz[0] : `${poz.slice(0, -1).join(', ')} ${si} ${poz.at(-1)}`)
    return {
      ro: `Dacă H este superior Hessenberg, matricea curentă este Q_${c + 1}ᵀHQ_${c + 1}, unde H este cea de la intrare, iar Q_${c + 1} este ${cate(c + 1, 'primul reflector, U_1', 'produsul primilor {0} reflectori')}. Sub prima subdiagonală poate fi nenul doar ce este ${poz.length === 1 ? 'în poziția' : 'în pozițiile'} ${lista('și')}.`,
      en: `If H is upper Hessenberg, the current matrix is Q_${c + 1}ᵀHQ_${c + 1}, where H is the one at the input and Q_${c + 1} is ${cate(c + 1, 'the first reflector, U_1', 'the product of the first {0} reflectors')}. Below the first subdiagonal only what is ${poz.length === 1 ? 'in position' : 'in positions'} ${lista('and')} can be nonzero.`,
    }
  },
  seMentine: {
    text: {
      ro: 'Pasul i pornește cu cel mult trei elemente nenule sub prima subdiagonală: (i + 1, i − 1), (i + 2, i − 1) și (i + 2, i). Reflectorul U_i, care este simetric și ortogonal, lucrează pe liniile și coloanele i, i + 1 și i + 2. La stânga, le anulează pe primele două, iar coloanele de dinaintea coloanei i − 1 au zerouri pe aceste linii. La dreapta, schimbă doar coloanele i, i + 1 și i + 2; în ele, sub linia i + 2 este nenul cel mult elementul (i + 3, i + 2), de pe subdiagonală, deci apar cel mult două elemente noi sub subdiagonală, (i + 3, i) și (i + 3, i + 1), cât timp linia i + 3 există. Grupul de trei a coborât astfel cu o linie și cu o coloană. Dacă matricea era Q_(i−1)ᵀHQ_(i−1), cea nouă este U_iQ_(i−1)ᵀHQ_(i−1)U_i, adică aceeași formulă cu Q_i = Q_(i−1)U_i. Când β = 0, cele două elemente erau deja 0, U_i = I, iar pasul nu schimbă nimic.',
      en: 'Step i starts with at most three nonzero entries below the first subdiagonal: (i + 1, i − 1), (i + 2, i − 1) and (i + 2, i). The reflector U_i, which is symmetric and orthogonal, works on rows and columns i, i + 1 and i + 2. On the left, it annihilates the first two, and the columns before column i − 1 have zeros in these rows. On the right, it changes only columns i, i + 1 and i + 2; in them, below row i + 2 at most the entry (i + 3, i + 2), on the subdiagonal, is nonzero, so at most two new entries appear below the subdiagonal, (i + 3, i) and (i + 3, i + 1), as long as row i + 3 exists. The group of three has thus moved down by one row and one column. If the matrix was Q_(i−1)ᵀHQ_(i−1), the new one is U_iQ_(i−1)ᵀHQ_(i−1)U_i, that is the same formula with Q_i = Q_(i−1)U_i. When β = 0, the two entries were already 0, U_i = I, and the step changes nothing.',
    },
    formula: 'H_i = U_i H_{i-1} U_i = Q_i^T H\\, Q_i, \\qquad Q_i = Q_{i-1} U_i',
  },
  abatere: (m) => {
    const [H, S] = [tabloul(m.intrari, 'H'), tabloul(m.stare, 'H')]
    const c = m.completi
    const poz = new Set(inPlus(c, H.n).map(String))
    const fata = normaMax(asemanare(produsul(...dinV(m), H.n, c + 1), H).d.map((x, k) => x - S.d[k]))
    return Math.max(fata, subSubdiagonala(S, (i, j) => poz.has(String([i, j])))) / scara(H.d)
  },
}

// H și vectorul ei de deplasare, cum îl dă VD2
const cuDeplasarea = (H: number[][], r: () => number) => ({ H, w: genereaza({ tip: 'vector', natura: 'vectorDeplasare', forma: [3, 1], cu: H }, r) as number[] })

const fisa: Fisa = {
  id: 'IT_QR2',
  capitol: 'proprii',
  grup: 'qr_proprii',
  ordine: 50,
  fel: 'direct',
  problema: 'valoriProprii',
  titlu: { ro: 'IT_QR2, un pas dublu QR cu deplasare implicită', en: 'IT_QR2, one double QR step with implicit shift' },
  nume: { ro: 'IT_QR2', en: 'IT_QR2' },
  rezumat: { ro: 'H după un pas dublu implicit', en: 'H after an implicit double step' },
  descriere: {
    ro: 'Face un pas dublu QR pe o matrice superior Hessenberg ireductibilă H, adică fără zerouri pe prima subdiagonală, de ordin n ≥ 3. O înlocuiește cu H′ = QᵀHQ, tot superior Hessenberg și cu aceleași valori proprii, fără să formeze matricea M = H² − sH + pI. Pornește de la w, începutul primei coloane a lui M, dat de VD2. Primul reflector, U_1, duce w într-un multiplu al lui e_1; aplicat la stânga și la dreapta, el poate strica forma Hessenberg în cel mult trei poziții, (3, 1), (4, 1) și (4, 2). Fiecare reflector următor anulează elementele în plus dintr-o coloană, iar înmulțirea lui la dreapta poate aduce altele două, cu o linie mai jos: grupul coboară până iese din matrice. Dacă cel mult una dintre cele două deplasări este valoare proprie a lui H, rezultatul este, în calcul exact și până la semne, cel al pasului explicit, IT_QR2E. Vectorii Householder rămân în V, iar scalarii β în b, ca aceiași reflectori să se poată aplica și altor matrice.',
    en: 'Performs one double QR step on an irreducible upper Hessenberg matrix H, that is with no zeros on the first subdiagonal, of order n ≥ 3. It replaces H by H′ = QᵀHQ, again upper Hessenberg and with the same eigenvalues, without forming the matrix M = H² − sH + pI. It starts from w, the beginning of the first column of M, given by VD2. The first reflector, U_1, takes w to a multiple of e_1; applied on the left and on the right, it can break the Hessenberg form in at most three positions, (3, 1), (4, 1) and (4, 2). Each following reflector annihilates the extra entries of one column, and its multiplication on the right can bring two others, one row further down: the group moves down until it leaves the matrix. If at most one of the two shifts is an eigenvalue of H, the result is, in exact arithmetic and up to signs, that of the explicit step, IT_QR2E. The Householder vectors stay in V, and the scalars β in b, so that the same reflectors can be applied to other matrices too.',
  },
  precizie: {
    ro: 'Când cele două deplasări sunt foarte aproape de două valori proprii diferite ale lui H sau, amândouă, de una dublă, ultimul reflector se construiește din elemente foarte mici, iar el și H′ pot avea multe cifre greșite față de calculul exact. H′ este și atunci ortogonal asemenea cu H, până la rotunjiri.',
    en: 'When the two shifts are very close to two different eigenvalues of H or, both of them, to a double one, the last reflector is built from very small entries, and it and H′ can have many wrong digits compared with exact arithmetic. Even then H′ is orthogonally similar to H, up to roundings.',
  },
  alegere: {
    ro: 'Când H nu are zerouri pe prima subdiagonală: costul pasului crește ca n², nu ca n³, ca la IT_QR2E. Dacă are, pasul se face pe un bloc diagonal fără ele, de ordin cel puțin 3, când există unul.',
    en: 'When H has no zeros on the first subdiagonal: the cost of the step grows like n², not n³, as for IT_QR2E. Otherwise the step is made on a diagonal block of order 3 or more without them, if one exists.',
  },

  surse: [
    { ...ALGORITM, ce: 'pseudocod' },
    { ...SCHEMA, ce: 'teorie' },
    { ...CARTE, ce: 'teorie', pentru: { ro: 'Ce țin V și b', en: 'What V and b hold' } },
    { ...ALGORITM, ce: 'cost' },
  ],
  fataDeSursa: [
    {
      linii: [1, 1],
      text: {
        ro: 'Linie adăugată: declarațiile lui V și b. În curs, ele apar doar ca rezultate ale procedurii Hr.',
        en: 'Added line: the declarations of V and b. In the course, they appear only as results of procedure Hr.',
      },
    },
    {
      linii: [3, 5],
      text: {
        ro: 'În curs, w, prima coloană a lui V și b_1 sunt rezultatul unui singur apel, Hr(w). Aici Hr este RFG, care lasă în vector −σ și restul vectorului Householder, iar prima lui componentă o dă separat, în β. Linia w_1 ← β este adăugată: cu ea, w devine chiar vectorul Householder u_1.',
        en: 'In the course, w, the first column of V and b_1 are the result of a single call, Hr(w). Here Hr is RFG, which leaves in the vector −σ and the rest of the Householder vector, and gives its first component separately, in β. The line w_1 ← β is added: with it, w becomes the Householder vector u_1 itself.',
      },
    },
    {
      linii: [6, 12],
      text: {
        ro: 'În curs, cele două înmulțiri cu U_1 sunt apelurile Hrs, la stânga, și Hrd, la dreapta. Aici, ca și la ceilalți reflectori, sunt scrise desfășurat, cu formulele din algoritmul QR: ν este produsul scalar dintre vectorul Householder și coloana sau linia care se schimbă, împărțit la β.',
        en: 'In the course, the two multiplications by U_1 are the calls Hrs, on the left, and Hrd, on the right. Here, as for the other reflectors, they are written out, with the formulas of algorithm QR: ν is the dot product of the Householder vector and the column or the row that changes, divided by β.',
      },
    },
    {
      linii: [6, 6],
      text: {
        ro: 'Linie adăugată, ca liniile 21 și 35: testul β ≠ 0. În curs nu se spune ce dă Hr pentru un vector nul. RFG dă atunci β = 0, adică reflectorul este matricea unitate, iar fără test s-ar împărți la 0.',
        en: 'Added line, like lines 21 and 35: the test β ≠ 0. The course does not say what Hr gives for a zero vector. RFG then gives β = 0, that is the reflector is the identity matrix, and without the test there would be a division by 0.',
      },
    },
    {
      linii: [15, 20],
      text: {
        ro: 'În curs, un singur apel scrie coloana H(i : i + 2, i − 1), V(:, i) și b_i. Aici un apel nu poate scrie într-un bloc, deci coloana trece printr-un vector de lucru, x. Linia k ← i − 1 este adăugată: cu ea, reflectorul lucrează pe liniile k + t, t = 1 : 3.',
        en: 'In the course, a single call writes the column H(i : i + 2, i − 1), V(:, i) and b_i. Here a call cannot write into a block, so the column goes through a work vector, x. The line k ← i − 1 is added: with it, the reflector works on rows k + t, t = 1 : 3.',
      },
    },
    {
      linii: [29, 34],
      text: {
        ro: 'Ultimul pas are aceleași schimbări: în locul unui apel care scrie într-un bloc, vectorul de lucru x, acum cu două componente, și linia adăugată k ← n − 2.',
        en: 'The last step has the same changes: instead of a call that writes into a block, the work vector x, now with two components, and the added line k ← n − 2.',
      },
    },
    {
      linii: [7, 7],
      greseala: {
        loc: ALGORITM,
        scrie: {
          ro: 'În curs, din enunțul algoritmului IT_QR2 lipsește condiția n ≥ 3: se cere doar o matrice superior Hessenberg ireductibilă H, n × n, dar primul pas lucrează cu blocul H(1 : 3, :). Condiția lipsește și din cartea cursului.',
          en: 'In the course, the condition n ≥ 3 is missing from the statement of algorithm IT_QR2: only an irreducible upper Hessenberg matrix H, n × n, is asked for, but the first step works with the block H(1 : 3, :). The condition is missing from the course book too.',
        },
        corect: {
          ro: 'Algoritmul cere n ≥ 3: la n = 2, blocul H(1 : 3, :) nu există.',
          en: 'The algorithm needs n ≥ 3: for n = 2, the block H(1 : 3, :) does not exist.',
        },
      },
    },
    {
      linii: [10, 12],
      greseala: {
        loc: ALGORITM,
        scrie: {
          ro: 'În curs, la pasul 1.3, apelul este "Hrd(H(1, min , 1 : 3), V(:, 1), b_1)", iar primul lui argument nu este un bloc.',
          en: 'In the course, at step 1.3, the call is "Hrd(H(1, min , 1 : 3), V(:, 1), b_1)", and its first argument is not a block.',
        },
        corect: {
          ro: 'Primul argument este H(1 : min(4, n), 1 : 3), același bloc ca în membrul stâng.',
          en: 'The first argument is H(1 : min(4, n), 1 : 3), the same block as on the left-hand side.',
        },
      },
    },
    {
      greseala: {
        loc: ALGORITM,
        scrie: {
          ro: 'În curs, costul unui pas este "N_op ≈ 24n² flopi". La fel scrie cartea cursului.',
          en: 'In the course, the cost of a step is "N_op ≈ 24n² flopi" (N_op ≈ 24n² flops). The course book writes the same.',
        },
        corect: {
          ro: 'Sunt ≈ 12n² flopi: un reflector de ordin 3 costă 12 flopi pe fiecare coloană sau linie pe care o schimbă, iar fiecare dintre cei n − 1 reflectori schimbă cel mult n + 4 coloane și linii, numărate împreună.',
          en: 'They are ≈ 12n² flops: a reflector of order 3 costs 12 flops for every column or row it changes, and each of the n − 1 reflectors changes at most n + 4 columns and rows, counted together.',
        },
      },
    },
  ],

  sursa: `fie V[3, n-1], b[n-1]
% reflectorul U_1, construit din w
[w, β] ← RFG(w, 1)
w_1 ← β    % w devine vectorul Householder u_1
v_t1 ← w_t, t = 1 : 3; b_1 ← β
dacă β ≠ 0 atunci    % altfel U_1 este matricea unitate
    pentru j = 1 : n    % H ← U_1 H
        ν ← (Σ_{t=1}^{3} w_t h_tj) / β
        h_tj ← h_tj - ν w_t, t = 1 : 3
    pentru r = 1 : min(4, n)    % H ← H U_1
        ν ← (Σ_{t=1}^{3} h_rt w_t) / β
        h_rt ← h_rt - ν w_t, t = 1 : 3
% refacerea formei superior Hessenberg
pentru i = 2 : n-2
    k ← i - 1    % coloana cu elementele de anulat
    x ← H(i:i+2, k)
    [x, β] ← RFG(x, 1)
    h_ik ← x_1; H(i+1:i+2, k) ← 0
    x_1 ← β    % x devine vectorul Householder u_i
    v_ti ← x_t, t = 1 : 3; b_i ← β
    dacă β ≠ 0 atunci    % altfel U_i este matricea unitate
        pentru j = i : n    % H ← U_i H
            ν ← (Σ_{t=1}^{3} x_t h_{k+t,j}) / β
            h_{k+t,j} ← h_{k+t,j} - ν x_t, t = 1 : 3
        pentru r = 1 : min(i+3, n)    % H ← H U_i
            ν ← (Σ_{t=1}^{3} h_{r,k+t} x_t) / β
            h_{r,k+t} ← h_{r,k+t} - ν x_t, t = 1 : 3
% ultimul reflector, U_{n-1}, de ordin 2
k ← n - 2
x ← H(n-1:n, k)
[x, β] ← RFG(x, 1)
h_{n-1,k} ← x_1; h_nk ← 0
x_1 ← β    % x devine vectorul Householder u_{n-1}
v_{t,n-1} ← x_t, t = 1 : 2; b_{n-1} ← β
dacă β ≠ 0 atunci    % altfel U_{n-1} este matricea unitate
    pentru j = n-1 : n    % H ← U_{n-1} H
        ν ← (Σ_{t=1}^{2} x_t h_{k+t,j}) / β
        h_{k+t,j} ← h_{k+t,j} - ν x_t, t = 1 : 2
    pentru r = 1 : n    % H ← H U_{n-1}
        ν ← (Σ_{t=1}^{2} h_{r,k+t} x_t) / β
        h_{r,k+t} ← h_{r,k+t} - ν x_t, t = 1 : 2`,
  traduceri: {
    '% reflectorul U_1, construit din w': '% the reflector U_1, built from w',
    '% w devine vectorul Householder u_1': '% w becomes the Householder vector u_1',
    '% altfel U_1 este matricea unitate': '% otherwise U_1 is the identity matrix',
    '% refacerea formei superior Hessenberg': '% restoring the upper Hessenberg form',
    '% coloana cu elementele de anulat': '% the column with the entries to annihilate',
    '% x devine vectorul Householder u_i': '% x becomes the Householder vector u_i',
    '% altfel U_i este matricea unitate': '% otherwise U_i is the identity matrix',
    '% ultimul reflector, U_{n-1}, de ordin 2': '% the last reflector, U_{n-1}, of order 2',
    '% x devine vectorul Householder u_{n-1}': '% x becomes the Householder vector u_{n-1}',
    '% altfel U_{n-1} este matricea unitate': '% otherwise U_{n-1} is the identity matrix',
  },
  bucla: 14,
  variabile: {
    H: { ro: 'H′ = QᵀHQ, superior Hessenberg, cu Q = U_1U_2 ··· U_(n−1)', en: 'H′ = QᵀHQ, upper Hessenberg, with Q = U_1U_2 ··· U_(n−1)' },
    V: { ro: 'coloana i ține vectorul Householder al lui U_i, pe pozițiile i, i + 1 și i + 2; ultima are doar două componente, urmate de un zero nefolosit', en: 'column i holds the Householder vector of U_i, on positions i, i + 1 and i + 2; the last one has only two components, followed by an unused zero' },
    b: { ro: 'b_i este scalarul β al lui U_i; 0 înseamnă U_i = I', en: 'b_i is the scalar β of U_i; 0 means U_i = I' },
    β: { ro: 'prima componentă a vectorului Householder curent, numărul din formula reflectorului, I − xxᵀ/β', en: 'the first component of the current Householder vector, the number in the formula of the reflector, I − xxᵀ/β' },
    k: { ro: 'coloana în care anulează reflectorul curent: i − 1, iar la ultimul, n − 2', en: 'the column in which the current reflector annihilates: i − 1, and n − 2 for the last one' },
    x: { ro: 'întâi elementele de anulat și cel de deasupra lor, apoi vectorul Householder al reflectorului', en: 'first the entries to annihilate and the one above them, then the Householder vector of the reflector' },
    ν: { ro: 'de câte ori se scade vectorul Householder din coloana j, la înmulțirea la stânga, sau din linia r, la cea la dreapta', en: 'how many times the Householder vector is subtracted from column j, in the multiplication on the left, or from row r, in the one on the right' },
  },

  intrari: [
    { nume: 'H', tip: 'matrice', descriere: { ro: 'n × n, cu n ≥ 3', en: 'n × n, with n ≥ 3' }, ipoteze: [{ natura: 'hessenberg', sursa: ALGORITM }, { natura: 'ireductibila', sursa: ALGORITM }] },
    { nume: 'w', tip: 'vector', descriere: { ro: 'lungime 3, vectorul de deplasare implicită', en: 'length 3, the implicit shift vector' }, ipoteze: [{ natura: 'vectorDeplasare', sursa: ALGORITM }], cu: 'H' },
  ],
  exemple: [
    {
      id: 'companion',
      titlu: { ro: 'valorile proprii 3, 1 și −1 ± i', en: 'the eigenvalues 3, 1 and −1 ± i' },
      explicatie: {
        ro: 'U_1, construit din w = (7, 2, 1), aduce elemente nenule în pozițiile (3, 1), (4, 1) și (4, 2). U_2 le anulează pe primele două, iar U_3, de ordin 2, pe (4, 2). Iese aceeași H′ ca la pasul explicit: |h_43| scade de la 1 la 0.544, iar jos începe să se despartă valoarea proprie 1.',
        en: 'U_1, built from w = (7, 2, 1), brings nonzero entries in positions (3, 1), (4, 1) and (4, 2). U_2 annihilates the first two, and U_3, of order 2, annihilates (4, 2). The result is the same H′ as for the explicit step: |h_43| goes down from 1 to 0.544, and the eigenvalue 1 begins to split off at the bottom.',
      },
      valori: { H: [[2, 3, 2, -6], [1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0]], w: [7, 2, 1] },
      sursa: COMPANION,
      final: 'gata',
    },
    {
      id: 'reductibila',
      titlu: { ro: 'h_21 = 0: pasul schimbă doar semne', en: 'h_21 = 0: the step only changes signs' },
      explicatie: {
        ro: 'h_21 = 0, deci w = (1, 0, 0) este deja un multiplu al lui e_1, iar reflectorii schimbă doar semne: elementele lui H′ au aceleași module ca ale lui H. H′ este asemenea cu H, dar nu este rezultatul pasului explicit, care schimbă blocul de pe liniile 2 : 4. Un pas folositor se face pe acel bloc, care nu are zerouri pe subdiagonală.',
        en: 'h_21 = 0, so w = (1, 0, 0) is already a multiple of e_1, and the reflectors only change signs: the entries of H′ have the same absolute values as those of H. H′ is similar to H, but it is not the result of the explicit step, which changes the block on rows 2 : 4. A useful step is made on that block, which has no zeros on the subdiagonal.',
      },
      valori: { H: [[5, 1, 1, 1], [0, 2, 1, 0], [0, 1, 3, 1], [0, 0, 1, 4]], w: [1, 0, 0] },
      final: 'gata',
    },
    {
      id: 'nu-hessenberg',
      titlu: { ro: 'H nu este superior Hessenberg', en: 'H is not upper Hessenberg' },
      explicatie: {
        ro: 'Elementul h_51 = 1 este sub prima subdiagonală. Fiecare reflector se aplică doar liniilor și coloanelor în care o matrice superior Hessenberg are elemente nenule, deci h_51 rămâne 1: H′ nu este nici superior Hessenberg, nici egală cu QᵀHQ, de care diferă cu până la 1. Rularea se încheie fără niciun semnal.',
        en: 'The entry h_51 = 1 is below the first subdiagonal. Each reflector is applied only to the rows and columns where an upper Hessenberg matrix has nonzero entries, so h_51 stays 1: H′ is neither upper Hessenberg nor equal to QᵀHQ, from which it differs by up to 1. The run ends with no signal.',
      },
      valori: { H: [[2, 1, 0, 0, 1], [1, 2, 1, 0, 0], [0, 1, 2, 1, 0], [0, 0, 1, 2, 1], [1, 0, 0, 1, 2]], w: [0, 0, 1] },
      final: 'altRezultat',
    },
    {
      id: 'alt-w',
      titlu: { ro: 'w pe altă direcție: alte deplasări', en: 'w along another direction: other shifts' },
      explicatie: {
        ro: 'VD2 dă pentru H vectorul (7, 2, 1). Cu w = (1, 1, 1), pasul se face și iese tot o matrice superior Hessenberg asemenea cu H, dar cu s = 1 și p = −4 în loc de 0 și 0. Deplasările nu mai sunt ale blocului din colțul din dreapta jos, iar |h_43| scade doar la 0.912, față de 0.544.',
        en: 'VD2 gives for H the vector (7, 2, 1). With w = (1, 1, 1), the step is made and again gives an upper Hessenberg matrix similar to H, but with s = 1 and p = −4 instead of 0 and 0. The shifts are no longer those of the block in the lower right corner, and |h_43| goes down only to 0.912, against 0.544.',
      },
      valori: { H: [[2, 3, 2, -6], [1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0]], w: [1, 1, 1] },
      final: 'gata',
    },
    {
      id: 'deplasari-proprii',
      titlu: { ro: 'deplasările sunt valori proprii ale lui H', en: 'the shifts are eigenvalues of H' },
      explicatie: {
        ro: 'Deplasările 1 și 3 sunt valori proprii ale lui H. În calcul exact, după U_1 coloana 1 are deja zerouri sub diagonală, deci U_2 = I, iar blocul rămas este [2.354 0.646; 1.354 1.646], ca la IT_QR2E. Aici iese [1.646 1.354; 0.646 2.354], pentru că în locul lui 0 este −8.3 · 10⁻¹⁷, iar din acest rest de rotunjire se construiește U_2. Amândouă blocurile au valorile proprii 3 și 1.',
        en: 'The shifts 1 and 3 are eigenvalues of H. In exact arithmetic, after U_1 column 1 already has zeros below the diagonal, so U_2 = I, and the remaining block is [2.354 0.646; 1.354 1.646], as for IT_QR2E. Here [1.646 1.354; 0.646 2.354] comes out, because in place of 0 there is −8.3 · 10⁻¹⁷, and U_2 is built from this rounding remainder. Both blocks have the eigenvalues 3 and 1.',
      },
      valori: { H: [[1, 0, 0], [1, 2, 1], [0, 1, 2]], w: [0, -1, 1] },
      final: 'gata',
    },
    {
      id: 'nu-schimba',
      titlu: { ro: 'un pas care nu schimbă nimic', en: 'a step that changes nothing' },
      explicatie: {
        ro: 'Blocul [1 1; 1 1] are valorile proprii 0 și 2, deci w = (0, 0, 1). U_1 schimbă între ele liniile 1 și 3, apoi coloanele 1 și 3, iar H rămâne aceeași când i se inversează ordinea liniilor și a coloanelor. Se schimbă doar semnele elementelor de lângă diagonală, pe care U_2 le aduce la loc: H′ = H. Repetat, pasul nu desparte nicio valoare proprie.',
        en: 'The block [1 1; 1 1] has the eigenvalues 0 and 2, so w = (0, 0, 1). U_1 swaps rows 1 and 3, then columns 1 and 3, and H stays the same when the order of its rows and columns is reversed. Only the signs of the entries next to the diagonal change, and U_2 brings them back: H′ = H. Repeated, the step splits off no eigenvalue.',
      },
      valori: { H: [[1, 1, 0], [1, 1, 1], [0, 1, 1]], w: [0, 0, 1] },
      sursa: SCHUR,
      final: 'gata',
    },
    {
      id: 'ordin-2',
      titlu: { ro: 'n = 2: primul reflector nu încape', en: 'n = 2: the first reflector does not fit' },
      explicatie: {
        ro: 'Primul reflector are ordinul 3, deci lucrează pe liniile 1, 2 și 3. La n = 2 linia 3 nu există, iar rularea se oprește când U_1 se aplică la stânga. Un pas dublu nici nu are ce face aici: M = H² − sH + pI este matricea nulă.',
        en: 'The first reflector has order 3, so it works on rows 1, 2 and 3. For n = 2 row 3 does not exist, and the run stops when U_1 is applied on the left. A double step has nothing to do here anyway: M = H² − sH + pI is the zero matrix.',
      },
      valori: { H: [[1, 2], [3, 4]], w: [1, 1, 1] },
      final: 'eroare',
    },
    {
      id: 'w-scurt',
      titlu: { ro: 'w cu două componente', en: 'w with two components' },
      explicatie: {
        ro: 'Un pas dublu are nevoie de primele trei componente ale primei coloane a lui M. Cu w = (7, 2), rularea se oprește când vectorul Householder se scrie în V, pentru că a treia componentă nu există. Un pas simplu, cu o singură deplasare, ar avea nevoie doar de două.',
        en: 'A double step needs the first three components of the first column of M. With w = (7, 2), the run stops when the Householder vector is written in V, because the third component does not exist. A single step, with one shift, would need only two.',
      },
      valori: { H: [[2, 3, 2, -6], [1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0]], w: [7, 2] },
      final: 'eroare',
    },
  ],
  iesiri: ['H', 'V', 'b'],

  cost: { ro: '12n² + 42n − 105 flopi și n − 1 radicali, pentru n ≥ 3', en: '12n² + 42n − 105 flops and n − 1 square roots, for n ≥ 3' },
  // numarat pe pseudocod: 10 flopi pentru fiecare RFG pe trei componente si 7 pentru cel pe doua, 12 pe fiecare coloana sau
  // linie schimbata de un reflector de ordin 3 si 8 de cel de ordin 2; un reflector cu β = 0 costa mai putin
  estimare: (x) => 12 * x.forme.H[0] ** 2 + 42 * x.forme.H[0] - 105,

  forma: "H' = Q^T H\\, Q, \\qquad Q = U_1 U_2 \\cdots U_{n-1}, \\qquad U_1 \\begin{bmatrix} w \\\\ 0 \\end{bmatrix} = -\\sigma e_1",
  etape: [
    {
      linii: [3, 5],
      tex: 'U_1 \\begin{bmatrix} w \\\\ 0 \\end{bmatrix} = -\\sigma e_1, \\qquad \\sigma = \\operatorname{sgn}(w_1)\\, \\|w\\|',
      text: { ro: 'primul reflector, U_1, construit din w; vectorul lui se păstrează în V(:, 1), iar β în b_1', en: 'the first reflector, U_1, built from w; its vector is kept in V(:, 1), and β in b_1' },
      notiuni: ['vector_deplasare', 'reflector'],
    },
    {
      linii: [7, 9],
      tex: 'H(1\\!:\\!3,\\, j) \\leftarrow H(1\\!:\\!3,\\, j) - \\nu\\, w, \\qquad \\nu = \\dfrac{w^T H(1\\!:\\!3,\\, j)}{\\beta}',
      text: { ro: 'înmulțirea la stânga, H ← U_1H: se schimbă liniile 1, 2 și 3; poate apărea un element nenul în (3, 1)', en: 'the multiplication on the left, H ← U_1H: rows 1, 2 and 3 change; a nonzero entry can appear in (3, 1)' },
      notiuni: ['proceduri_hr_gr'],
    },
    {
      linii: [10, 12],
      tex: 'H(r,\\, 1\\!:\\!3) \\leftarrow H(r,\\, 1\\!:\\!3) - \\nu\\, w^T, \\qquad \\nu = \\dfrac{H(r,\\, 1\\!:\\!3)\\, w}{\\beta}',
      text: { ro: 'înmulțirea la dreapta, H ← HU_1: se schimbă coloanele 1, 2 și 3; când n ≥ 4, pot apărea elemente nenule și în (4, 1) și (4, 2)', en: 'the multiplication on the right, H ← HU_1: columns 1, 2 and 3 change; when n ≥ 4, nonzero entries can appear in (4, 1) and (4, 2) too' },
      notiuni: ['asemanare'],
    },
    {
      linii: [15, 20],
      tex: 'U_i H(:, k) = (h_{1k}, \\ldots, h_{kk}, -\\sigma, 0, \\ldots, 0)^T, \\qquad k = i - 1',
      text: { ro: 'reflectorul U_i, care anulează elementele (i + 1, k) și (i + 2, k); în coloana k se scriu direct −σ și zerouri', en: 'the reflector U_i, which annihilates the entries (i + 1, k) and (i + 2, k); −σ and zeros are written directly in column k' },
    },
    {
      linii: [22, 24],
      tex: 'H(i\\!:\\!i+2,\\, j) \\leftarrow H(i\\!:\\!i+2,\\, j) - \\nu\\, x, \\qquad \\nu = \\dfrac{x^T H(i\\!:\\!i+2,\\, j)}{\\beta}',
      text: { ro: 'înmulțirea la stânga, H ← U_iH: se schimbă liniile i, i + 1 și i + 2', en: 'the multiplication on the left, H ← U_iH: rows i, i + 1 and i + 2 change' },
      matrice: inBucla,
    },
    {
      linii: [25, 27],
      tex: 'H(r,\\, i\\!:\\!i+2) \\leftarrow H(r,\\, i\\!:\\!i+2) - \\nu\\, x^T, \\qquad \\nu = \\dfrac{H(r,\\, i\\!:\\!i+2)\\, x}{\\beta}',
      text: { ro: 'înmulțirea la dreapta, H ← HU_i: se schimbă coloanele i, i + 1 și i + 2; grupul elementelor în plus coboară cu o linie, iar când i = n − 2 rămâne doar (n, n − 2)', en: 'the multiplication on the right, H ← HU_i: columns i, i + 1 and i + 2 change; the group of extra entries moves one row down, and when i = n − 2 only (n, n − 2) is left' },
      matrice: inBucla,
    },
    {
      linii: [29, 34],
      tex: 'U_{n-1} H(:, n-2) = (h_{1,n-2}, \\ldots, h_{n-2,n-2}, -\\sigma, 0)^T',
      text: { ro: 'ultimul reflector, de ordin 2, care anulează elementul (n, n − 2)', en: 'the last reflector, of order 2, which annihilates the entry (n, n − 2)' },
    },
    {
      linii: [36, 38],
      tex: 'H(n-1\\!:\\!n,\\, j) \\leftarrow H(n-1\\!:\\!n,\\, j) - \\nu\\, x, \\qquad \\nu = \\dfrac{x^T H(n-1\\!:\\!n,\\, j)}{\\beta}',
      text: { ro: 'înmulțirea la stânga, H ← U_(n−1)H, pe ultimele două linii', en: 'the multiplication on the left, H ← U_(n−1)H, on the last two rows' },
    },
    {
      linii: [39, 41],
      tex: 'H(r,\\, n-1\\!:\\!n) \\leftarrow H(r,\\, n-1\\!:\\!n) - \\nu\\, x^T, \\qquad \\nu = \\dfrac{H(r,\\, n-1\\!:\\!n)\\, x}{\\beta}',
      text: { ro: 'înmulțirea la dreapta, H ← HU_(n−1), pe ultimele două coloane; H este din nou superior Hessenberg', en: 'the multiplication on the right, H ← HU_(n−1), on the last two columns; H is upper Hessenberg again' },
    },
  ],
  faze: [
    { linii: [1, 12], tex: 'U_1 H\\, U_1', text: { ro: 'primul reflector, construit din w', en: 'the first reflector, built from w' } },
    { linii: [13, 27], tex: 'U_i \\cdots U_1 H\\, U_1 \\cdots U_i, \\quad i = 2 : n-2', text: { ro: 'refacerea formei superior Hessenberg, cu reflectori de ordin 3', en: 'restoring the upper Hessenberg form, with reflectors of order 3' } },
    { linii: [28, 41], tex: "H' = Q^T H\\, Q", text: { ro: 'ultimul pas, cu un reflector de ordin 2', en: 'the last step, with a reflector of order 2' } },
  ],
  notiuni: ['pas_dublu_implicit', 'ireductibila', 'q_implicit', 'hessenberg', 'pas_dublu', 'deplasare_exceptionala'],

  legaturi: [
    {
      cu: 'IT_QR2E',
      fel: 'metoda',
      schimbare: {
        ro: 'Nu formează matricea M și nu o factorizează: pornește de la w, începutul primei ei coloane, și reface forma superior Hessenberg cu reflectori de ordin 3, care lucrează doar pe trei linii și trei coloane.',
        en: 'It does not form the matrix M and does not factorize it: it starts from w, the beginning of its first column, and restores the upper Hessenberg form with reflectors of order 3, which work only on three rows and three columns.',
      },
      castig: {
        ro: 'Cu tot cu VD2, care îi dă pe w, IT_QR2 costă 12n² + 42n − 91 flopi, față de ≈ 22n³/3 la IT_QR2E, dar cere ca H să nu aibă zerouri pe prima subdiagonală. Numărat, sunt 269 de flopi față de 550 la n = 4 și 1013 față de 4124 la n = 8. Când amândouă deplasările sunt valori proprii ale lui H, cele două rezultate pot să difere, deși amândouă sunt ortogonal asemenea cu H.',
        en: 'Together with VD2, which gives it w, IT_QR2 costs 12n² + 42n − 91 flops, against ≈ 22n³/3 for IT_QR2E, but it needs H to have no zeros on the first subdiagonal. By count, there are 269 flops against 550 at n = 4 and 1013 against 4124 at n = 8. When both shifts are eigenvalues of H, the two results can differ, although both are orthogonally similar to H.',
      },
    },
    {
      cu: 'VD2',
      fel: 'continua',
      schimbare: {
        ro: 'Pornește de la w, vectorul calculat de VD2, și face restul pasului dublu.',
        en: 'It starts from w, the vector computed by VD2, and makes the rest of the double step.',
      },
      castig: {
        ro: 'IT_QR2 dă matricea H′ de după pas, pe care VD2 doar o pregătește, dar costă ≈ 12n² flopi, față de 14.',
        en: 'IT_QR2 gives the matrix H′ after the step, which VD2 only prepares, but it costs ≈ 12n² flops, against 14.',
      },
    },
  ],

  zerouri: { tablou: 'H', zero: (i, j) => i > j + 1 },
  vederi,
  invariant,

  numpy: [
    "# Q = U_1 U_2 ... U_{n-1}, refacuta din V si b: Q^T H Q trebuie sa fie H'",
    'ordin = H.shape[0]',
    'Q_np = np.eye(ordin)',
    'for i in range(ordin - 1):',
    '    t = min(3, ordin - i)',
    '    u = np.zeros(ordin)',
    '    u[i:i + t] = {V}[:t, i]',
    '    if {b}[i] != 0:',
    '        Q_np = Q_np @ (np.eye(ordin) - np.outer(u, u) / {b}[i])',
    dif('Q_np.T @ H @ Q_np', '{H}'),
    dif('Q_np.T @ Q_np', 'np.eye(ordin)'),
    ...ACELASI_SPECTRU,
  ],
  verifica: (d) => {
    const H = matrice(d, 'H', 'intrari')
    const nou = matrice(d, 'H', 'stare')
    const Q = produsul(matrice(d, 'V', 'stare'), vector(d, 'b', 'stare').d, H.n)
    // prima coloana a lui Q are directia lui w; impartirea la cel mai mare modul tine norma in dubla precizie
    const w = vector(d, 'w', 'intrari').d
    const mare = normaMax(w)
    const [w1, q1] = [w.map((x) => x / (mare || 1)), Array.from({ length: H.n }, (_, i) => la(Q, i + 1, 1))]
    const lungime = Math.hypot(...w1)
    const semn = q1.reduce((s, x, i) => s + x * (w1[i] ?? 0), 0) < 0 ? -1 : 1
    return [
      reziduu({ ro: 'QᵀHQ față de H′, cu Q din V și b', en: 'QᵀHQ against H′, with Q from V and b' }, asemanare(Q, H), nou, scara(H.d)),
      reziduu({ ro: 'QᵀQ față de I', en: 'QᵀQ against I' }, produs(transpusa(Q), Q), identitate(H.n)),
      // zerouri scrise de algoritm, nu calculate
      { text: { ro: 'cel mai mare modul al unui element de sub prima subdiagonală a lui H′', en: 'the largest absolute value of an entry below the first subdiagonal of H′' }, fel: 'reziduu', valoare: subSubdiagonala(nou), prag: 0 },
      // un w nul nu are directie: atunci U_1 = I
      ...(mare > 0 ? [{ text: { ro: 'prima coloană a lui Q față de w/‖w‖, până la semn', en: 'the first column of Q against w/‖w‖, up to sign' }, fel: 'reziduu' as const, valoare: normaMax(q1.map((x, i) => x - (semn * (w1[i] ?? 0)) / lungime)) }] : []),
    ]
  },
  teste: {
    forme: [3, 4, 5, 6].map((n) => ({ H: [n, n] as [number, number], w: [3, 1] as [number, number] })),
    // sub ordinul 3 algoritmul nu ruleaza, deci costul se masoara acolo tot pe o matrice de ordin 3
    cost: { intrari: (n, r) => cuDeplasarea(gen.aleatoare(Math.max(n, 3), Math.max(n, 3), r).map((l, i) => l.map((a, j) => (i > j + 1 ? 0 : a))), r), ordin: 2, exact: true },
    invariant: { intrari: (r) => cuDeplasarea(gen.cuNatura('hessenberg', [6, 6], r), r), pasi: 3 },
    stricat: ['h_tj ← h_tj - ν w_t', 'h_tj ← h_tj + ν w_t'],
  },
}

export default fisa

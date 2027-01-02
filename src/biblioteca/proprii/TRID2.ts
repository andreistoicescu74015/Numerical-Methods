import { produs, transpusa } from '../../motor/numeric'
import { matriceDin, type Matrice, type Tablou } from '../../motor/valori'
import { matrice, reziduu, scara, type DateVerificare, type Verificare } from '../../motor/verificare'
import { genereaza } from '../../natura'
import type { Sursa } from '../../surse'
import { dif } from '../comun'
import { grila, la, matrice as tabloul, vector as sirul } from '../factori'
import type { Fisa, Forma, Moment, Punct } from '../fisa'

const ALGORITM: Sursa = { doc: 'slide', curs: 'V', titlu: 'Triangularizarea blocurilor diagonale 2 × 2' }
const PROBLEMA: Sursa = { doc: 'seminar', nr: 4, loc: 'Problema 4.6' }

// blocul G = S(k : k + 1, k : k + 1); null când k nu este o linie de bloc a unei matrice pătrate
function blocul(S: Matrice, k: number | Tablou | undefined): Matrice | null {
  if (typeof k !== 'number' || !Number.isInteger(k) || k < 1 || k >= S.n || S.m !== S.n) return null
  return matriceDin([[la(S, k, k), la(S, k, k + 1)], [la(S, k + 1, k), la(S, k + 1, k + 1)]])
}
const rotatia = (c: number, s: number): Matrice => matriceDin([[c, s], [-s, c]])
// matricea unitate, cu P pe liniile și coloanele k și k + 1
const intreaga = (n: number, k: number, c: number, s: number): Matrice =>
  grila(n, n, (i, j) => (i === j ? (i === k || i === k + 1 ? c : 1) : i === k && j === k + 1 ? s : i === k + 1 && j === k ? -s : 0)).tablou

// c și s, după ce s-au calculat amândouă din x; până atunci ele sunt 1 și 0
function pereche(m: Moment): [number, number] | null {
  const { c, s, r } = m.scalari
  if (!r) return null
  const [x1, x2] = sirul(m.stare, 'x').d
  return Math.abs(c * r - x1) <= 1e-12 * r && Math.abs(s * r + x2) <= 1e-12 * r ? [c, s] : null
}

// Vectorul propriu x, adus la norma 1, și coloanele rotației P, pe măsură ce se calculează. Fără desen când blocul nu se
// rotește: valori proprii complexe, sau x = 0.
const desen = (m: Moment): Forma[] | null => {
  const G = blocul(tabloul(m.intrari, 'S'), m.intrari.k)
  if (!G) return null
  const [a, b, e, f] = G.d
  if ((a - f) ** 2 + 4 * b * e < 0 || (e === 0 && a === f)) return null
  const cerc: Forma = { fel: 'cerc', centru: [0, 0], raza: 1, rol: 'ajutor' }
  const { r } = m.scalari
  if (!r) return [cerc]
  const [x1, x2] = sirul(m.stare, 'x').d
  const x: Punct = [x1 / r, x2 / r]
  const cs = pereche(m)
  const rotit: Forma[] = cs ? [{ fel: 'vector', la: [cs[1], cs[0]], rol: 'ajutor', nume: 'Pe₂' }, { fel: 'vector', la: [1, 0], rol: 'rezultat', nume: 'Pᵀx' }] : []
  return [cerc, { fel: 'vector', la: x, rol: 'curent', nume: 'x' }, ...rotit]
}

function verificaTRID2(d: DateVerificare): Verificare[] {
  const [S0, S] = [matrice(d, 'S', 'intrari'), matrice(d, 'S', 'stare')]
  const k = d.intrari.k as number
  const { c, s } = d.scalari
  const P = intreaga(S0.n, k, c, s)
  const [a, b, e, f] = blocul(S0, k)!.d
  const delta = (a - f) ** 2 + 4 * b * e
  const rand = (ro: string, en: string, valoare: number): Verificare => ({ text: { ro, en }, fel: 'valoare', valoare, precis: true })
  return [
    reziduu({ ro: 'P̃ᵀSP̃ față de S la sfârșit, cu P̃ din c și s', en: 'P̃ᵀSP̃ against S at the end, with P̃ from c and s' }, produs(produs(transpusa(P), S0), P), S, scara(S0.d)),
    { text: { ro: '|c² + s² - 1|', en: '|c² + s² - 1|' }, fel: 'reziduu', valoare: Math.abs(c * c + s * s - 1) },
    ...(delta < 0
      ? [rand('partea reală a valorilor proprii ale blocului', 'the real part of the eigenvalues of the block', (a + f) / 2), rand('partea lor imaginară, în modul', 'their imaginary part, in absolute value', Math.sqrt(-delta) / 2)]
      : // un zero scris de algoritm, nu calculat
        [{ text: { ro: '|s_(k+1,k)| la sfârșit, care trebuie să fie 0', en: '|s_(k+1,k)| at the end, which must be 0' }, fel: 'reziduu' as const, valoare: Math.abs(la(S, k + 1, k)), prag: 0 }]),
  ]
}

const fisa: Fisa = {
  id: 'TRID2',
  capitol: 'proprii',
  grup: 'qr_proprii',
  ordine: 60,
  fel: 'direct',
  problema: 'valoriProprii',
  titlu: { ro: 'TRID2, triangularizarea unui bloc diagonal 2 × 2', en: 'TRID2, triangularization of a 2 × 2 diagonal block' },
  nume: { ro: 'TRID2', en: 'TRID2' },
  rezumat: { ro: 'S cu un bloc 2 × 2 triunghiular', en: 'S with a triangular 2 × 2 block' },
  descriere: {
    ro: 'Triangularizează un bloc diagonal 2 × 2 al unei matrice cvasi-superior triunghiulare S, dacă valorile lui proprii sunt reale. O astfel de matrice este superior triunghiulară pe blocuri, cu blocuri diagonale de ordin 1 sau 2. Blocul, notat G, stă pe liniile și coloanele k și k + 1. Dacă discriminantul Δ = (g_11 − g_22)² + 4g_12g_21 este negativ, valorile proprii ale lui G sunt complex conjugate, iar S rămâne neschimbată, cu c = 1 și s = 0. Altfel se calculează o valoare proprie, λ = (β + sgn(β)√Δ)/2, unde β este suma celor două, și un vector propriu x al ei. Rotația P = [c s; −s c] are prima coloană x/‖x‖, deci PᵀGP are λ în colțul din stânga sus și 0 sub el. Ca rezultatul să fie asemenea cu S, P se aplică întregii matrice: la dreapta, coloanelor k și k + 1, apoi Pᵀ la stânga, liniilor k și k + 1. Când x iese 0, blocul este deja superior triunghiular, cu aceeași valoare pe diagonală, și nu se rotește nimic.',
    en: 'Triangularizes a 2 × 2 diagonal block of a quasi-upper triangular matrix S, if its eigenvalues are real. Such a matrix is block upper triangular, with diagonal blocks of order 1 or 2. The block, denoted G, stands on rows and columns k and k + 1. If the discriminant Δ = (g_11 − g_22)² + 4g_12g_21 is negative, the eigenvalues of G are complex conjugate, and S stays unchanged, with c = 1 and s = 0. Otherwise the algorithm computes an eigenvalue, λ = (β + sgn(β)√Δ)/2, where β is the sum of the two, and an eigenvector x of it. The rotation P = [c s; −s c] has the first column x/‖x‖, so PᵀGP has λ in the upper left corner and 0 below it. For the result to be similar to S, P is applied to the whole matrix: on the right, to columns k and k + 1, then Pᵀ on the left, to rows k and k + 1. When x comes out 0, the block is already upper triangular, with the same value on the diagonal, and nothing is rotated.',
  },
  precizie: {
    ro: 'Dacă nu apar depășiri, elementul (k + 1, k), înlocuit la sfârșit cu 0, este cel mult de ordinul ε_M‖G‖, unde ε_M este precizia mașinii, deci S calculată este, până la rotunjiri, asemenea cu cea de la intrare. Când valorile proprii ale blocului sunt foarte apropiate și g_12g_21 < 0, semnul lui Δ poate ieși greșit, iar o pereche reală poate fi luată drept complexă sau invers.',
    en: 'If no overflow or underflow occurs, the entry (k + 1, k), replaced by 0 at the end, is at most of the order of ε_M‖G‖, where ε_M is the machine precision, so the computed S is, up to roundings, similar to the one at the input. When the eigenvalues of the block are very close and g_12g_21 < 0, the sign of Δ can come out wrong, and a real pair can be taken for a complex one or the other way round.',
  },
  echivalent: [
    {
      apel: 'scipy.linalg.schur(S[k - 1:k + 1, k - 1:k + 1])',
      diferenta: {
        ro: 'Face același lucru doar cu blocul, deci restul lui S rămâne de înmulțit; întoarce forma lui triunghiulară și matricea ortogonală. Valorile proprii pot fi în cealaltă ordine, iar elementul de deasupra diagonalei poate avea semnul opus. Când ele sunt complexe, aduce blocul la o formă cu elemente egale pe diagonală, pe când TRID2 îl lasă neschimbat. La o valoare proprie dublă, rotunjirile pot face ca blocul să rămână netriunghiular, ca la o pereche complexă: așa iese pentru [1 −2; 2 −3], cu SciPy 1.17.1.',
        en: 'It does the same only to the block, so the rest of S is still to be multiplied; it returns its triangular form and the orthogonal matrix. The eigenvalues can be in the other order, and the entry above the diagonal can have the opposite sign. When they are complex, it brings the block to a form with equal entries on the diagonal, while TRID2 leaves it unchanged. For a double eigenvalue, roundings can leave the block not triangular, as for a complex pair: this is what comes out for [1 −2; 2 −3], with SciPy 1.17.1.',
      },
    },
  ],

  surse: [
    { ...ALGORITM, ce: 'pseudocod' },
    { doc: 'slide', curs: 'V', titlu: 'Proceduri utilizate in alg. QR', ce: 'teorie', pentru: { ro: 'Rotația P și înmulțirile cu ea', en: 'The rotation P and the multiplications by it' } },
    { ...ALGORITM, ce: 'cost' },
    { doc: 'carte', loc: 'Algoritmul 4.9', ce: 'teorie', pentru: { ro: 'Ce se întoarce când valorile proprii sunt complexe', en: 'What is returned when the eigenvalues are complex' } },
  ],
  fataDeSursa: [
    {
      linii: [1, 1],
      text: {
        ro: 'Instrucțiune adăugată: l ← k + 1. Liniile blocului se numesc aici k și l; în curs, a doua este scrisă k + 1.',
        en: 'Added instruction: l ← k + 1. The rows of the block are called k and l here; in the course, the second one is written k + 1.',
      },
    },
    {
      linii: [3, 3],
      text: {
        ro: 'În curs, algoritmul calculează Δ = β² − 4γ, cu γ determinantul blocului. Aici Δ = (g_11 − g_22)² + 4g_12g_21, formula din teoria cursului, egală cu prima în calcul exact. Când |Δ| este de ordinul 10⁻¹⁶β² sau mai mic, β² − 4γ se poate rotunji la 0 sau la un număr negativ: pentru blocul [1 0.02; 2.1 · 10⁻¹⁵ 1] iese 0, deci λ = 1, iar elementul care se înlocuiește apoi cu 0 are modulul 0.02.',
        en: 'In the course, the algorithm computes Δ = β² − 4γ, with γ the determinant of the block. Here Δ = (g_11 − g_22)² + 4g_12g_21, the formula of the theory in the course, equal to the first one in exact arithmetic. When |Δ| is of the order of 10⁻¹⁶β² or smaller, β² − 4γ can be rounded to 0 or to a negative number: for the block [1 0.02; 2.1 · 10⁻¹⁵ 1] it comes out 0, so λ = 1, and the entry then replaced by 0 has absolute value 0.02.',
      },
    },
    {
      linii: [5, 5],
      text: {
        ro: 'Aici sgn(0) = 1, ca în cartea cursului. În Cursul V valoarea lui sgn în 0 nu este dată; cu sgn(0) = 0, pentru β = 0 ar ieși λ = 0, care este valoare proprie numai când și Δ = 0.',
        en: 'Here sgn(0) = 1, as in the course book. In Course V the value of sgn at 0 is not given; with sgn(0) = 0, β = 0 would give λ = 0, which is an eigenvalue only when Δ = 0 too.',
      },
    },
    {
      linii: [6, 7],
      text: {
        ro: 'În curs, x este scris dintr-o dată, ca o coloană cu două componente. Aici vectorul se declară pe o linie adăugată, iar componentele se scriu pe rând.',
        en: 'In the course, x is written at once, as a column with two components. Here the vector is declared on an added line, and the components are written in turn.',
      },
    },
    {
      linii: [8, 10],
      text: {
        ro: 'Linii adăugate: când |λ − g_11| > |λ − g_22|, x se ia din prima linie a sistemului (G − λI)x = 0. În curs se ia mereu din a doua, x = (λ − g_22, g_21). Când g_21 este foarte mic și λ foarte aproape de g_22, amândouă componentele acestui x sunt foarte mici, iar prima, o diferență, pierde cifre: pe blocul [1 5; 10⁻¹³ 3], elementul care se înlocuiește cu 0 ar avea modulul 6.1 · 10⁻⁵, față de mai puțin de 10⁻¹⁶ aici.',
        en: 'Added lines: when |λ − g_11| > |λ − g_22|, x is taken from the first row of the system (G − λI)x = 0. In the course it is always taken from the second, x = (λ − g_22, g_21). When g_21 is very small and λ very close to g_22, both components of this x are very small, and the first, a difference, loses digits: on the block [1 5; 10⁻¹³ 3], the entry replaced by 0 would have absolute value 6.1 · 10⁻⁵, against less than 10⁻¹⁶ here.',
      },
    },
    {
      linii: [8, 10],
      greseala: {
        loc: ALGORITM,
        scrie: {
          ro: 'În curs, x = (λ_1 − g_22, g_21) este numit vector propriu al lui G pentru orice bloc cu valori proprii reale: lipsește condiția ca el să fie nenul. La fel scrie cartea cursului.',
          en: 'In the course, x = (λ_1 − g_22, g_21) is called an eigenvector of G for every block with real eigenvalues: the condition that it is nonzero is missing. The course book writes the same.',
        },
        corect: {
          ro: 'Când g_21 = 0 și λ_1 = g_22, x este nul, deci nu este vector propriu și nu dă direcția primei coloane a rotației P: pentru G = [1 5; 0 3], λ_1 = 3 și x = (0, 0). Dacă g_11 ≠ g_22, prima linie a sistemului (G − λ_1I)x = 0 dă atunci un vector propriu, (g_12, λ_1 − g_11), aici (5, 2). Dacă g_11 = g_22, λ_1 este deja în colțul din stânga sus și nu este nimic de rotit.',
          en: 'When g_21 = 0 and λ_1 = g_22, x is zero, so it is not an eigenvector and gives no direction for the first column of the rotation P: for G = [1 5; 0 3], λ_1 = 3 and x = (0, 0). If g_11 ≠ g_22, the first row of the system (G − λ_1I)x = 0 then gives an eigenvector, (g_12, λ_1 − g_11), here (5, 2). If g_11 = g_22, λ_1 is already in the upper left corner and there is nothing to rotate.',
        },
      },
    },
    {
      linii: [11, 13],
      text: {
        ro: 'În curs, c și s sunt rezultatul apelului Gr(x). Aici sunt calculate pe loc: r este norma lui x, iar c = x_1/r și s = −x_2/r fac ca Pᵀx = (r, 0). Testul r ≠ 0 este adăugat: în curs nu se spune ce dă Gr pentru x = 0. Cu x luat din linia cu |λ − g_ii| mai mare, cazul acesta apare la un bloc superior triunghiular cu aceeași valoare pe diagonală.',
        en: 'In the course, c and s are the result of the call Gr(x). Here they are computed in place: r is the norm of x, and c = x_1/r and s = −x_2/r give Pᵀx = (r, 0). The test r ≠ 0 is added: the course does not say what Gr gives for x = 0. With x taken from the row with the larger |λ − g_ii|, this case appears for an upper triangular block with the same value on the diagonal.',
      },
    },
    {
      linii: [14, 21],
      text: {
        ro: 'În curs, înmulțirile cu P sunt apelurile Grd, la dreapta, și Grs, la stânga. Aici sunt scrise desfășurat, element cu element; τ ține valoarea de dinainte a primului element al perechii.',
        en: 'In the course, the multiplications by P are the calls Grd, on the right, and Grs, on the left. Here they are written out, entry by entry; τ holds the earlier value of the first entry of the pair.',
      },
    },
    {
      text: {
        ro: 'În curs se cere k ∈ 1 : n − 1 și se vorbește despre un bloc diagonal. Aici ce înseamnă aceasta este scris la intrarea k: liniile k și k + 1 nu țin de niciun alt bloc, altfel rezultatul nu mai este asemenea cu S.',
        en: 'The course asks for k ∈ 1 : n − 1 and speaks of a diagonal block. Here what this means is written at the input k: rows k and k + 1 belong to no other block, otherwise the result is no longer similar to S.',
      },
    },
    {
      greseala: {
        loc: ALGORITM,
        scrie: {
          ro: 'În curs, x "este un vector propriu asociat valorii proprii λ ∈ Λ(G) data de" formula lui λ_1, iar mai departe același vector este numit x_1.',
          en: 'In the course, x "este un vector propriu asociat valorii proprii λ ∈ Λ(G) data de" (is an eigenvector associated with the eigenvalue λ ∈ Λ(G) given by) the formula of λ_1, and further on the same vector is called x_1.',
        },
        corect: {
          ro: 'Numele λ și λ_1 sunt ale aceleiași valori proprii, cea din colțul din stânga sus al lui PᵀGP, iar x și x_1 ale aceluiași vector, (λ_1 − g_22, g_21), care este vector propriu când nu este nul.',
          en: 'The names λ and λ_1 stand for the same eigenvalue, the one in the upper left corner of PᵀGP, and x and x_1 for the same vector, (λ_1 − g_22, g_21), which is an eigenvector when it is not zero.',
        },
      },
    },
  ],

  sursa: `c ← 1; s ← 0; l ← k + 1    % blocul este pe liniile și coloanele k și l
β ← s_kk + s_ll
Δ ← (s_kk - s_ll)^2 + 4 s_kl s_lk
dacă Δ ≥ 0 atunci    % altfel valorile proprii sunt complexe
    λ ← (β + sgn(β) √Δ) / 2
    fie x[2]
    x_1 ← λ - s_ll; x_2 ← s_lk    % din a doua linie a lui (G - λI) x = 0
    δ ← λ - s_kk
    dacă |δ| > |x_1| atunci
        x_1 ← s_kl; x_2 ← δ    % din prima linie
    r ← ‖x‖
    dacă r ≠ 0 atunci    % altfel blocul este deja superior triunghiular
        c ← x_1 / r; s ← -x_2 / r
        pentru i = 1 : l    % S ← S P
            τ ← s_ik
            s_ik ← c τ - s s_il
            s_il ← s τ + c s_il
        pentru j = k : n    % S ← P^T S
            τ ← s_kj
            s_kj ← c τ - s s_lj
            s_lj ← s τ + c s_lj
        s_lk ← 0    % este 0 în calcul exact`,
  traduceri: {
    '% blocul este pe liniile și coloanele k și l': '% the block is on rows and columns k and l',
    '% altfel valorile proprii sunt complexe': '% otherwise the eigenvalues are complex',
    '% din a doua linie a lui (G - λI) x = 0': '% from the second row of (G - λI) x = 0',
    '% din prima linie': '% from the first row',
    '% altfel blocul este deja superior triunghiular': '% otherwise the block is already upper triangular',
    '% este 0 în calcul exact': '% it is 0 in exact arithmetic',
  },
  variabile: {
    S: { ro: 'matricea cu blocul triangularizat, cu λ în poziția (k, k); neschimbată când valorile proprii ale blocului sunt complexe', en: 'the matrix with the block made triangular, with λ in position (k, k); unchanged when the eigenvalues of the block are complex' },
    c: { ro: 'cosinusul rotației P = [c s; −s c]; 1 când nu se rotește nimic', en: 'the cosine of the rotation P = [c s; −s c]; 1 when nothing is rotated' },
    s: { ro: 'sinusul rotației P; 0 când nu se rotește nimic', en: 'the sine of the rotation P; 0 when nothing is rotated' },
    l: { ro: 'k + 1, a doua linie și a doua coloană a blocului', en: 'k + 1, the second row and the second column of the block' },
    β: { ro: 'urma blocului, adică suma valorilor lui proprii', en: 'the trace of the block, that is the sum of its eigenvalues' },
    Δ: { ro: 'discriminantul, pătratul diferenței valorilor proprii; negativ când ele sunt complexe', en: 'the discriminant, the square of the difference of the eigenvalues; negative when they are complex' },
    λ: { ro: 'valoarea proprie care ajunge în colțul din stânga sus al blocului', en: 'the eigenvalue that ends up in the upper left corner of the block' },
    x: { ro: 'un vector propriu al blocului de la intrare pentru λ; 0 când acel bloc este deja superior triunghiular, cu aceeași valoare pe diagonală', en: 'an eigenvector of the input block for λ; 0 when that block is already upper triangular, with the same value on the diagonal' },
    δ: { ro: 'λ − g_11, diferența de pe diagonală din prima linie a lui G − λI, cu semn schimbat', en: 'λ − g_11, the diagonal difference in the first row of G − λI, with the sign changed' },
    r: { ro: 'norma lui x; 0 înseamnă că nu este nimic de rotit', en: 'the norm of x; 0 means that there is nothing to rotate' },
    τ: { ro: 'copia primului element al perechii rotite, folosită după ce peste el s-a scris', en: 'the copy of the first entry of the rotated pair, used after that entry was overwritten' },
  },

  intrari: [
    { nume: 'S', tip: 'matrice', descriere: { ro: 'n × n', en: 'n × n' }, ipoteze: [{ natura: 'cvasitriunghiulara', sursa: ALGORITM }], cu: 'k' },
    { nume: 'k', tip: 'scalar', descriere: { ro: 'linia de la care începe blocul', en: 'the row where the block starts' }, ipoteze: [{ natura: 'inceputBloc', sursa: ALGORITM }], cu: 'S' },
  ],
  exemple: [
    {
      id: 'valori-reale',
      titlu: { ro: 'valorile proprii 5 și 2', en: 'the eigenvalues 5 and 2' },
      explicatie: {
        ro: 'Blocul [4 1; 2 3] are β = 7 și Δ = (4 − 3)² + 4 · 1 · 2 = 9, deci λ = (7 + 3)/2 = 5 și x = (2, 2). Rotația, cu c ≈ 0.707 și s ≈ −0.707, îl face [5 −1; 0 2]. Înmulțirea la stânga schimbă și coloana 3, în liniile 1 și 2: (2, 1) devine ≈ (2.121, −0.707).',
        en: 'The block [4 1; 2 3] has β = 7 and Δ = (4 − 3)² + 4 · 1 · 2 = 9, so λ = (7 + 3)/2 = 5 and x = (2, 2). The rotation, with c ≈ 0.707 and s ≈ −0.707, makes it [5 −1; 0 2]. The multiplication on the left also changes column 3, in rows 1 and 2: (2, 1) becomes ≈ (2.121, −0.707).',
      },
      valori: { S: [[4, 1, 2], [2, 3, 1], [0, 0, 6]], k: 1 },
      final: 'gata',
    },
    {
      id: 'pereche-complexa',
      titlu: { ro: 'valori proprii complexe: blocul rămâne', en: 'complex eigenvalues: the block stays' },
      explicatie: {
        ro: 'Blocul [1 1; −1 1], de pe liniile 2 și 3, are Δ = −4, deci valorile proprii 1 + i și 1 − i. O rotație cu numere reale nu îl poate triangulariza, așa că S rămâne neschimbată, cu c = 1 și s = 0. Așa stă o pereche complexă în forma Schur reală.',
        en: 'The block [1 1; −1 1], on rows 2 and 3, has Δ = −4, hence the eigenvalues 1 + i and 1 − i. A rotation with real numbers cannot make it triangular, so S stays unchanged, with c = 1 and s = 0. This is how a complex pair stands in the real Schur form.',
      },
      valori: { S: [[2, 1, 3], [0, 1, 1], [0, -1, 1]], k: 2 },
      final: 'gata',
    },
    {
      id: 'valoare-dubla',
      titlu: { ro: 'o valoare proprie dublă, Δ = 0', en: 'a double eigenvalue, Δ = 0' },
      explicatie: {
        ro: 'β = −2 și Δ = 16 − 16 = 0, deci λ = −1 este valoare proprie dublă. Toți vectorii ei proprii sunt multipli ai lui (1, 1), deci blocul nu se poate aduce la forma diagonală. Rotația îl face [−1 −4; 0 −1].',
        en: 'β = −2 and Δ = 16 − 16 = 0, so λ = −1 is a double eigenvalue. All its eigenvectors are multiples of (1, 1), so the block cannot be brought to diagonal form. The rotation makes it [−1 −4; 0 −1].',
      },
      valori: { S: [[1, -2], [2, -3]], k: 1 },
      sursa: PROBLEMA,
      final: 'gata',
    },
    {
      id: 'deja-triunghiular',
      titlu: { ro: 'x = 0: nimic de rotit', en: 'x = 0: nothing to rotate' },
      explicatie: {
        ro: 'Blocul [2 1; 0 2] este deja superior triunghiular, cu aceeași valoare pe diagonală: Δ = 0, λ = 2, iar x = (λ − g_22, g_21) iese (0, 0). S rămâne neschimbată, cu c = 1 și s = 0. Fără testul r ≠ 0, c și s ar ieși dintr-o împărțire la 0.',
        en: 'The block [2 1; 0 2] is already upper triangular, with the same value on the diagonal: Δ = 0, λ = 2, and x = (λ − g_22, g_21) comes out (0, 0). S stays unchanged, with c = 1 and s = 0. Without the test r ≠ 0, c and s would come from a division by 0.',
      },
      valori: { S: [[2, 1], [0, 2]], k: 1 },
      final: 'gata',
    },
    {
      id: 'urma-nula',
      titlu: { ro: 'β = 0: sgn(0) = 1', en: 'β = 0: sgn(0) = 1' },
      explicatie: {
        ro: 'β = 0 și Δ = 28, iar cu sgn(0) = 1 iese λ = √28/2 = √7 ≈ 2.646; cealaltă valoare proprie are același modul. Blocul devine ≈ [2.646 −1; 0 −2.646]. Cu sgn(0) = 0 ar ieși λ = 0, care nu este valoare proprie.',
        en: 'β = 0 and Δ = 28, and with sgn(0) = 1 the result is λ = √28/2 = √7 ≈ 2.646; the other eigenvalue has the same absolute value. The block becomes ≈ [2.646 −1; 0 −2.646]. With sgn(0) = 0, λ = 0 would come out, which is not an eigenvalue.',
      },
      valori: { S: [[1, 2], [3, -1]], k: 1 },
      final: 'gata',
    },
    {
      id: 'x-din-prima-linie',
      titlu: { ro: 'x luat din prima linie', en: 'x taken from the first row' },
      explicatie: {
        ro: 'λ ≈ 3, deci |λ − g_11| ≈ 2 este mai mare decât |λ − g_22| ≈ 2.5 · 10⁻¹³, iar x se ia din prima linie: x = (5, 2). Din a doua ar ieși (2.5 · 10⁻¹³, 10⁻¹³), cu doar vreo trei cifre bune în prima componentă, iar elementul înlocuit la sfârșit cu 0 ar avea modulul 6.1 · 10⁻⁵, nu sub 10⁻¹⁶.',
        en: 'λ ≈ 3, so |λ − g_11| ≈ 2 is larger than |λ − g_22| ≈ 2.5 · 10⁻¹³, and x is taken from the first row: x = (5, 2). The second one would give (2.5 · 10⁻¹³, 10⁻¹³), with only some three good digits in the first component, and the entry replaced by 0 at the end would have absolute value 6.1 · 10⁻⁵, not below 10⁻¹⁶.',
      },
      valori: { S: [[1, 5], [1e-13, 3]], k: 1 },
      final: 'gata',
    },
    {
      id: 'delta-mic',
      titlu: { ro: 'Δ mult mai mic decât β²', en: 'Δ much smaller than β²' },
      explicatie: {
        ro: 'Δ = 4 · 0.02 · 2.1 · 10⁻¹⁵ = 1.68 · 10⁻¹⁶, iar valorile proprii, ≈ 1 ± 6.5 · 10⁻⁹, sunt reale și diferite. Calculat ca β² − 4γ, cu γ determinantul blocului, Δ ar ieși 0: rotația ar schimba între ele cele două coordonate, iar elementul înlocuit cu 0 ar avea modulul 0.02. Cu formula de aici, el este sub 10⁻²¹.',
        en: 'Δ = 4 · 0.02 · 2.1 · 10⁻¹⁵ = 1.68 · 10⁻¹⁶, and the eigenvalues, ≈ 1 ± 6.5 · 10⁻⁹, are real and different. Computed as β² − 4γ, with γ the determinant of the block, Δ would come out 0: the rotation would swap the two coordinates, and the entry replaced by 0 would have absolute value 0.02. With the formula used here, it is below 10⁻²¹.',
      },
      valori: { S: [[1, 0.02], [2.1e-15, 1]], k: 1 },
      final: 'gata',
    },
    {
      id: 'interior-bloc',
      titlu: { ro: 'k este a doua linie a unui bloc', en: 'k is the second row of a block' },
      explicatie: {
        ro: 'Blocul 2 × 2 este pe liniile 1 și 2, dar k = 2. Rotația combină liniile 2 și 3 doar de la coloana 2 încolo, deci s_21 = −1 rămâne pe loc. Rezultatul, [1 2.2 0.4; −1 5 3; 0 0 1], nu mai este asemenea cu S: valorile ei proprii erau 1 ± i și 5. Rularea se încheie fără niciun semnal.',
        en: 'The 2 × 2 block is on rows 1 and 2, but k = 2. The rotation combines rows 2 and 3 only from column 2 on, so s_21 = −1 stays in place. The result, [1 2.2 0.4; −1 5 3; 0 0 1], is no longer similar to S: its eigenvalues were 1 ± i and 5. The run ends with no signal.',
      },
      valori: { S: [[1, 1, 2], [-1, 1, 3], [0, 0, 5]], k: 2 },
      final: 'altRezultat',
    },
    {
      id: 'taie-bloc',
      titlu: { ro: 'k + 1 este prima linie a altui bloc', en: 'k + 1 is the first row of another block' },
      explicatie: {
        ro: 'Blocul 2 × 2 este pe liniile 2 și 3, cu valorile proprii 2 ± i, iar k = 1 ia prima lui linie împreună cu linia 1. Înmulțirea la dreapta se oprește la linia 2, deci nu schimbă elementul s_32 = −1 și nici nu aduce altul în poziția (3, 1). Rezultatul nu mai este asemenea cu S, iar rularea se încheie fără niciun semnal.',
        en: 'The 2 × 2 block is on rows 2 and 3, with the eigenvalues 2 ± i, and k = 1 takes its first row together with row 1. The multiplication on the right stops at row 2, so it neither changes the entry s_32 = −1 nor brings another one in position (3, 1). The result is no longer similar to S, and the run ends with no signal.',
      },
      valori: { S: [[1, 1, 3], [0, 2, 1], [0, -1, 2]], k: 1 },
      final: 'altRezultat',
    },
    {
      id: 'nu-cvasi',
      titlu: { ro: 'S nu este cvasi-superior triunghiulară', en: 'S is not quasi-upper triangular' },
      explicatie: {
        ro: 'Elementul s_31 = 1 este sub prima subdiagonală. Înmulțirea la dreapta merge doar până la linia 2, pentru că sub bloc ar trebui să fie zerouri, deci linia 3 rămâne (1, 0, 6). Blocul iese triunghiular, dar matricea nu mai este asemenea cu S, iar rularea se încheie fără niciun semnal.',
        en: 'The entry s_31 = 1 is below the first subdiagonal. The multiplication on the right goes only down to row 2, because below the block there should be zeros, so row 3 stays (1, 0, 6). The block comes out triangular, but the matrix is no longer similar to S, and the run ends with no signal.',
      },
      valori: { S: [[4, 1, 2], [2, 3, 1], [1, 0, 6]], k: 1 },
      final: 'altRezultat',
    },
    {
      id: 'k-egal-n',
      titlu: { ro: 'k = n: lipsește a doua linie a blocului', en: 'k = n: the second row of the block is missing' },
      explicatie: {
        ro: 'Blocul are nevoie de liniile k și k + 1, deci k este cel mult n − 1. Cu k = 3 pe o matrice de ordin 3, rularea se oprește când citește s_44, care nu există.',
        en: 'The block needs rows k and k + 1, so k is at most n − 1. With k = 3 on a matrix of order 3, the run stops when it reads s_44, which does not exist.',
      },
      valori: { S: [[4, 1, 2], [2, 3, 1], [0, 0, 6]], k: 3 },
      final: 'eroare',
    },
  ],
  iesiri: ['S', 'c', 's'],

  cost: {
    ro: '6n + 28 flopi și 2 radicali când blocul se rotește, 14 flopi când x = 0 și 6 când valorile proprii ale blocului sunt complexe',
    en: '6n + 28 flops and 2 square roots when the block is rotated, 14 flops when x = 0 and 6 when the eigenvalues of the block are complex',
  },
  // numarat pe pseudocod: 6 pentru β si Δ, 5 pentru λ, x si δ, 3 pentru r, 2 pentru c si s, 6(k + 1) la dreapta si 6(n − k + 1) la
  // stanga; fara o rulare, costul cu rotatie
  estimare: (x) => {
    const f = x.finale
    return f && f.Δ < 0 ? 6 : f && f.r === 0 ? 14 : 6 * x.forme.S[0] + 28
  },

  forma: 'G = S(k\\!:\\!k+1,\\, k\\!:\\!k+1), \\qquad P^T G\\, P = \\begin{bmatrix} \\lambda & \\times \\\\ 0 & \\beta - \\lambda \\end{bmatrix}, \\qquad P = \\begin{bmatrix} c & s \\\\ -s & c \\end{bmatrix}',
  etape: [
    {
      linii: [1, 4],
      tex: '\\beta = g_{11} + g_{22}, \\qquad \\Delta = (g_{11} - g_{22})^2 + 4 g_{12} g_{21}',
      text: { ro: 'suma valorilor proprii ale blocului și discriminantul; dacă Δ < 0, ele sunt complexe, iar algoritmul se încheie', en: 'the sum of the eigenvalues of the block and the discriminant; if Δ < 0, they are complex, and the algorithm ends' },
      notiuni: ['bloc_2x2'],
    },
    {
      linii: [5, 5],
      tex: '\\lambda = \\dfrac{\\beta + \\operatorname{sgn}(\\beta) \\sqrt{\\Delta}}{2}',
      text: { ro: 'valoarea proprie cu modulul cel mai mare; când β = 0 și Δ > 0, cea pozitivă', en: 'the eigenvalue with the largest absolute value; when β = 0 and Δ > 0, the positive one' },
      notiuni: ['anulare'],
    },
    {
      linii: [6, 10],
      tex: '(G - \\lambda I_2)\\, x = 0',
      text: { ro: 'un vector propriu x, din linia sistemului cu |λ − g_ii| mai mare; la egalitate, din a doua. Dacă x iese 0, blocul este deja superior triunghiular', en: 'an eigenvector x, from the row of the system with the larger |λ − g_ii|; when they are equal, from the second. If x comes out 0, the block is already upper triangular' },
      notiuni: ['valoare_proprie'],
    },
    {
      linii: [11, 13],
      tex: 'P^T x = \\begin{bmatrix} r \\\\ 0 \\end{bmatrix}, \\qquad c = x_1 / r, \\quad s = -x_2 / r',
      text: { ro: 'rotația P, cu prima coloană pe direcția lui x', en: 'the rotation P, with its first column along x' },
      notiuni: ['rotatie'],
    },
    {
      linii: [14, 17],
      tex: 'S(1\\!:\\!k+1,\\, k\\!:\\!k+1) \\leftarrow S(1\\!:\\!k+1,\\, k\\!:\\!k+1)\\, P',
      text: { ro: 'înmulțirea la dreapta, pe coloanele k și k + 1; sub linia k + 1 ele au doar zerouri', en: 'the multiplication on the right, on columns k and k + 1; below row k + 1 they have only zeros' },
      notiuni: ['proceduri_hr_gr', 'asemanare'],
    },
    {
      linii: [18, 22],
      tex: 'S(k\\!:\\!k+1,\\, k\\!:\\!n) \\leftarrow P^T S(k\\!:\\!k+1,\\, k\\!:\\!n), \\qquad s_{k+1,k} = 0',
      text: { ro: 'înmulțirea la stânga, pe liniile k și k + 1; elementul (k + 1, k), nul în calcul exact, se scrie 0', en: 'the multiplication on the left, on rows k and k + 1; the entry (k + 1, k), zero in exact arithmetic, is written as 0' },
    },
  ],
  notiuni: ['forma_schur_reala', 'deflatie'],

  legaturi: [],

  zerouri: { tablou: 'S', zero: (i, j) => i > j + 1 },
  vederi: [
    {
      nume: 'G',
      text: { ro: 'blocul de la intrare, de pe liniile și coloanele k și k + 1', en: 'the block at the input, on rows and columns k and k + 1' },
      calcul: (m) => blocul(tabloul(m.intrari, 'S'), m.intrari.k),
    },
    {
      nume: 'PᵀGP',
      text: {
        ro: 'blocul după rotație, cu λ în colțul din stânga sus și cealaltă valoare proprie sub ea, pe diagonală; elementul (2, 1) este 0 până la rotunjiri',
        en: 'the block after the rotation, with λ in the upper left corner and the other eigenvalue below it, on the diagonal; the entry (2, 1) is 0 up to roundings',
      },
      calcul: (m) => {
        const [G, cs] = [blocul(tabloul(m.intrari, 'S'), m.intrari.k), pereche(m)]
        return G && cs && produs(produs(transpusa(rotatia(...cs)), G), rotatia(...cs))
      },
    },
    {
      nume: 'P̃',
      text: {
        ro: 'matricea unitate, cu P pe liniile și coloanele k și k + 1; algoritmul nu o formează. Dacă S și k respectă ce li se cere, rezultatul este P̃ᵀSP̃, cu S cea de la intrare',
        en: 'the identity matrix, with P on rows and columns k and k + 1; the algorithm never forms it. If S and k meet what is asked of them, the result is P̃ᵀSP̃, with S the one at the input',
      },
      calcul: (m) => {
        const [S, k, cs] = [tabloul(m.intrari, 'S'), m.intrari.k, pereche(m)]
        return cs && typeof k === 'number' ? intreaga(S.n, k, ...cs) : null
      },
    },
  ],
  scene: [
    {
      titlu: { ro: 'rotația care duce x pe prima axă', en: 'the rotation that takes x to the first axis' },
      text: {
        ro: 'Vectorul propriu x al blocului este desenat cu lungimea 1, pe cercul unitate. El este prima coloană a rotației P, iar Pe₂, perpendicular pe el, este a doua. Pᵀ rotește planul astfel încât x ajunge pe prima axă: în baza formată din coloanele lui P, x este (1, 0), de aceea prima coloană a lui PᵀGP este (λ, 0).',
        en: 'The eigenvector x of the block is drawn with length 1, on the unit circle. It is the first column of the rotation P, and Pe₂, perpendicular to it, is the second. Pᵀ rotates the plane so that x ends up on the first axis: in the basis formed by the columns of P, x is (1, 0), which is why the first column of PᵀGP is (λ, 0).',
      },
      legenda: {
        curent: { ro: 'vectorul propriu x, cu lungimea 1', en: 'the eigenvector x, with length 1' },
        rezultat: { ro: 'x după rotație, pe prima axă', en: 'x after the rotation, on the first axis' },
        ajutor: { ro: 'cercul unitate și a doua coloană a lui P', en: 'the unit circle and the second column of P' },
      },
      forme: desen,
    },
  ],

  numpy: [
    '# blocul 2 x 2 de la linia k si valorile lui proprii',
    'G = S[k - 1:k + 1, k - 1:k + 1]',
    'val = np.linalg.eigvals(G)',
    'print("np.linalg.eigvals(S[k - 1:k + 1, k - 1:k + 1]) =", val)',
    '# rezultatul este P^T S P, cu rotatia [c s; -s c] pe liniile si coloanele k si k + 1',
    'P_np = np.eye(S.shape[0])',
    'P_np[k - 1:k + 1, k - 1:k + 1] = [[{c}, {s}], [-{s}, {c}]]',
    dif('P_np.T @ S @ P_np', '{S}'),
    'print("elementul (k + 1, k), 0 cand valorile proprii sunt reale:", {S}[k, k - 1])',
  ],
  verifica: verificaTRID2,
  teste: {
    forme: [2, 3, 4, 5].map((n) => ({ S: [n, n] as [number, number] })),
    // blocul are valori proprii reale si nu este deja triunghiular, deci se roteste; la n = 1 nu exista un bloc, deci costul se
    // masoara acolo tot pe o matrice de ordin 2
    cost: { intrari: (n, r) => ({ S: genereaza({ tip: 'matrice', natura: 'cvasitriunghiulara', forma: [Math.max(n, 2), Math.max(n, 2)], cu: 1 }, r) as number[][], k: 1 }), ordin: 1, exact: true },
    stricat: ['s_ik ← c τ - s s_il', 's_ik ← c τ + s s_il'],
  },
}

export default fisa

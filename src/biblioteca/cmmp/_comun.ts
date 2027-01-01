// Ce impart fisele capitolului: triangularizarea ortogonala, pe care QR o face singura si SQR o are pe primele
// 14 linii: pseudocodul, costul, etapele, variabilele, deosebirile fata de curs.
import { reflector } from '../../motor/numeric'
import { vectorDin } from '../../motor/valori'
import type { Sursa } from '../../surse'
import { la, matrice, vector } from '../factori'
import type { Deosebire, Etapa, Marimi, Text, Vedere } from '../fisa'

export const ALGORITM_QR: Sursa = { doc: 'slide', curs: 'IV', titlu: 'Triangularizare ortogonala - algoritmul QR' }
export const TRIANGULARIZARE: Sursa = { doc: 'slide', curs: 'IV', titlu: 'Triangularizare ortogonala' }
export const EXEMPLU_QR: Sursa = { doc: 'slide', curs: 'IV', titlu: 'Triangularizare ortogonala - exemplu 1' }

// 2(mn² − n³/3) pentru m ≥ n; cu rolurile schimbate cand matricea e lata
export const triangularizare = (x: Marimi) => {
  const [m, n] = x.forme.A
  const mare = Math.max(m, n)
  const mic = Math.min(m, n)
  return 2 * (mare * mic * mic - mic ** 3 / 3)
}

// Reflectorul pasului curent ca matrice, din u_k scris sub diagonala coloanei k si din β_k; null pana cand β_k
// este calculat si cand coloana k este nula de la diagonala in jos (β_k = 0, U_k = I).
export const reflectorulPasului: Vedere = {
  nume: 'U_k',
  text: {
    ro: 'matricea I − u_k u_kᵀ/β_k; algoritmul nu o formează, o aplică prin u_k și β_k',
    en: 'the matrix I − u_k u_kᵀ/β_k; the algorithm never forms it, it applies it through u_k and β_k',
  },
  calcul: ({ stare, scalari: { k } }) => {
    if (!stare.β || k === undefined) return null
    const A = matrice(stare, 'A')
    const b = vector(stare, 'β').d[k - 1]
    return b ? reflector(vectorDin(Array.from({ length: A.m }, (_, r) => (r + 1 < k ? 0 : r + 1 === k ? b : la(A, r + 1, k)))), b) : null
  },
}

export const ETAPE_QR: Etapa[] = [
  {
    linii: [5, 7],
    tex: '\\sigma = \\operatorname{sgn}(a_{kk})\\, \\|A(k\\!:\\!m,\\, k)\\|',
    text: { ro: 'norma coloanei k de la diagonală în jos, cu semnul lui a_kk', en: 'the norm of column k from the diagonal down, with the sign of a_kk' },
    notiuni: ['norma'],
  },
  {
    linii: [8, 10],
    tex: 'u_{ik} = a_{ik} / \\sigma \\;\\; (i > k), \\qquad u_{kk} = 1 + a_{kk} / \\sigma = \\beta_k',
    text: {
      ro: 'vectorul Householder scalat al pasului k; partea de sub diagonală rămâne în A, iar u_kk se ține în β_k',
      en: 'the scaled Householder vector of step k; the part below the diagonal stays in A, and u_kk is kept in β_k',
    },
    notiuni: ['reflector'],
  },
  {
    linii: [11, 13],
    tex: 'A(k\\!:\\!m,\\, j) \\leftarrow A(k\\!:\\!m,\\, j) - \\nu\\, u_k(k\\!:\\!m), \\qquad \\nu = \\dfrac{u_k^T A(:,\\, j)}{\\beta_k}',
    text: { ro: 'reflectorul U_k se aplică pe fiecare coloană j > k; pentru o coloană sunt un produs scalar și o actualizare de vector', en: 'the reflector U_k is applied to every column j > k; a column takes one dot product and one vector update' },
    matrice: reflectorulPasului,
  },
  {
    linii: [14, 14],
    tex: 'r_{kk} = -\\sigma',
    text: { ro: 'elementul diagonal al lui R; sub el ar fi zerouri, dar acolo se păstrează u_k', en: 'the diagonal entry of R; below it there would be zeros, but u_k is kept there' },
  },
]

// Algoritmul QR din curs. Linia 10 este adaugata: cursul tine u_kk doar in β_k ("se tine seama ca u_kk = β_k"),
// iar aici se scrie si in A, ca sumele pe i = k : m sa citeasca u direct din A, cum face si algoritmul SQR.
export const SURSA_QR = `U peste A
s ← min(m-1, n)
fie β[s]
pentru k = 1 : s
    σ ← ‖A(k:m, k)‖
    dacă σ ≠ 0 atunci
        σ ← sgn(a_kk) σ
        a_ik ← u_ik = a_ik / σ, i = k : m
        β_k ← u_kk = 1 + a_kk
        a_kk ← u_kk = β_k    % sumele de mai jos citesc u_kk din A
        pentru j = k+1 : n
            ν ← (Σ_{i=k}^{m} u_ik a_ij) / β_k
            a_ij ← a_ij - ν u_ik, i = k : m
        a_kk ← -σ`
export const TRADUCERI_QR: Record<string, string> = { '% sumele de mai jos citesc u_kk din A': '% the sums below read u_kk from A' }

export const VARIABILE_QR: Record<'β' | 's' | 'σ', Text> = {
  β: { ro: 'β_k este prima componentă nenulă a vectorului Householder u_k, cea de pe linia k; 0 înseamnă U_k = I', en: 'β_k is the first nonzero component of the Householder vector u_k, the one in row k; 0 means U_k = I' },
  s: { ro: 'numărul de reflectori, cel mult m − 1: ultima linie nu are nimic sub ea', en: 'the number of reflectors, at most m − 1: the last row has nothing below it' },
  σ: { ro: 'norma coloanei k de la diagonală în jos, cu semnul lui a_kk; r_kk = −σ', en: 'the norm of column k from the diagonal down, with the sign of a_kk; r_kk = −σ' },
}

// Ce este altfel decat in curs pe cele 14 linii, la amandoua fisele. Greselile cursului despre algoritmul QR sunt
// doar in fisa lui: o greseala se scrie o singura data.
export const DEOSEBIRI_QR: Deosebire[] = [
  {
    linii: [1, 3],
    text: {
      ro: 'Linii adăugate: declarația că u_ik se scrie peste A, numărul de reflectori s și vectorul β, cu zerouri la început. În curs, antetul algoritmului spune în cuvinte unde se memorează u_ik, iar s este scris în antetul buclei.',
      en: 'Added lines: the declaration that u_ik is written over A, the number of reflectors s and the vector β, with zeros at the start. In the course, the header of the algorithm says in words where u_ik is stored, and s is written in the header of the loop.',
    },
  },
  {
    linii: [7, 7],
    text: {
      ro: 'Aici sgn(0) = 1, ca în cartea cursului. În Cursul IV valoarea lui sgn în 0 nu este dată; cu sgn(0) = 0, pentru a_kk = 0 ar ieși σ = 0, iar linia următoare ar împărți la 0.',
      en: 'Here sgn(0) = 1, as in the course book. In Course IV the value of sgn at 0 is not given; with sgn(0) = 0, a_kk = 0 would give σ = 0, and the next line would divide by 0.',
    },
  },
  {
    linii: [10, 10],
    text: {
      ro: 'Linie adăugată: a_kk ← u_kk. Componenta u_kk se scrie și în A până la sfârșitul pasului, ca sumele pe i = k : m să citească u_k direct din A; în curs stă doar în β_k.',
      en: 'Added line: a_kk ← u_kk. The component u_kk is also written into A until the end of the step, so that the sums over i = k : m read u_k straight from A; in the course it is kept only in β_k.',
    },
  },
]

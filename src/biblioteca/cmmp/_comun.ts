// Ce impart inregistrarile capitolului: costul triangularizarii ortogonale, pseudocodul si etapele QR.
import type { Sursa } from '../../surse'
import type { Etapa, Marimi } from '../tipuri'

export const EXEMPLU_QR: Sursa = { doc: 'slide', curs: 'IV', titlu: 'Triangularizare ortogonala - exemplu 1' }

// 2(mn² − n³/3) pentru m ≥ n; cu rolurile schimbate cand matricea e lata
export const triangularizare = (x: Marimi) => {
  const [m, n] = x.forme.A
  const mare = Math.max(m, n)
  const mic = Math.min(m, n)
  return 2 * (mare * mic * mic - mic ** 3 / 3)
}

export const ETAPE_QR: Etapa[] = [
  {
    linii: [5, 7],
    tex: '\\sigma = \\operatorname{sgn}(a_{kk})\\, \\|A(k\\!:\\!m,\\, k)\\|',
    text: { ro: 'norma coloanei k de la diagonală în jos, cu semnul lui a_kk', en: 'the norm of column k from the diagonal down, with the sign of a_kk' },
  },
  {
    linii: [8, 10],
    tex: 'u_{ik} = a_{ik} / \\sigma \\;\\; (i > k), \\qquad u_{kk} = 1 + a_{kk} / \\sigma = \\beta_k',
    text: {
      ro: 'vectorul Householder scalat al pasului k; partea de sub diagonală rămâne în A, iar u_kk se ține în β_k',
      en: 'the scaled Householder vector of step k; the part below the diagonal stays in A, and u_kk is kept in β_k',
    },
  },
  {
    linii: [11, 13],
    tex: 'A(k\\!:\\!m,\\, j) \\leftarrow A(k\\!:\\!m,\\, j) - \\nu\\, u_k(k\\!:\\!m), \\qquad \\nu = \\dfrac{u_k^T A(:,\\, j)}{\\beta_k}',
    text: { ro: 'reflectorul U_k aplicat pe fiecare coloană j > k: un produs scalar și o actualizare de vector', en: 'the reflector U_k applied to every column j > k: one dot product and one vector update' },
  },
  {
    linii: [14, 14],
    tex: 'r_{kk} = -\\sigma',
    text: { ro: 'elementul diagonal al lui R; sub el ar fi zerouri, dar acolo se păstrează u_k', en: 'the diagonal entry of R; below it there would be zeros, but u_k is kept there' },
  },
]

// Algoritmul QR de pe slide. Linia "a_kk ← u_kk = β_k" este in plus: slide-ul tine u_kk doar in
// β_k ("se tine seama ca u_kk = β_k"), iar aici se scrie si in A, ca sumele pe i = k : m sa
// citeasca u direct din A, cum face Algoritmul SQR de pe slide.
export const SURSA_QR = `U peste A
s ← min(m-1, n)
fie β[s]
pentru k = 1 : s
    σ ← ‖A(k:m, k)‖
    dacă σ ≠ 0 atunci
        σ ← sgn(a_kk) σ
        a_ik ← u_ik = a_ik / σ, i = k : m
        β_k ← u_kk = 1 + a_kk
        a_kk ← u_kk = β_k    % în plus față de slide
        pentru j = k+1 : n
            ν ← (Σ_{i=k}^{m} u_ik a_ij) / β_k
            a_ij ← a_ij - ν u_ik, i = k : m
        a_kk ← -σ`

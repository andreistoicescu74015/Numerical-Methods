// Ce impart fisele care pornesc de la reflectorii dati de RFG sau de QR: reflectorul ca matrice, din coloana in care
// este pastrat, si perechi (u, β) pentru datele de test.
import { reflector } from '../../motor/numeric'
import { vectorDin, type Matrice } from '../../motor/valori'

// U_k = I − u_k u_kᵀ/β, din coloana care tine u_k de la pozitia k + 1 in jos; pe pozitia k, u_k are β, iar deasupra ei, 0.
// Pentru β = 0 este matricea unitate.
export const reflectorPastrat = (coloana: number[], k: number, beta: number): Matrice =>
  reflector(vectorDin(coloana.map((x, i) => (i + 1 < k ? 0 : i + 1 === k ? beta : x))), beta)

// Ce lasa RFG, cu k = 1, dintr-un vector aleator de lungime m: −σ pe prima pozitie si restul vectorului Householder sub
// ea; β este separat.
export function dinRFG(m: number, rnd: () => number): { u: number[]; β: number } {
  const x = Array.from({ length: m }, () => 2 * rnd() - 1)
  const sigma = (x[0] >= 0 ? 1 : -1) * Math.hypot(...x)
  return { u: x.map((e, i) => (i === 0 ? -sigma : e / sigma)), β: 1 + x[0] / sigma }
}

// Ce lasa QR, pentru m ≥ n: sub diagonala, cate un vector Householder, iar deasupra ei un R aleator. Orice asemenea
// pereche este iesirea lui QR pentru matricea U_1 ··· U_s R.
export function dinQR(m: number, n: number, rnd: () => number): { A: number[][]; β: number[] } {
  const A = Array.from({ length: m }, () => Array.from({ length: n }, () => 2 * rnd() - 1))
  const beta = Array.from({ length: Math.min(m - 1, n) }, (_, k) => {
    const { u, β } = dinRFG(m - k, rnd)
    u.forEach((e, i) => (A[k + i][k] = e))
    return β
  })
  return { A, β: beta }
}

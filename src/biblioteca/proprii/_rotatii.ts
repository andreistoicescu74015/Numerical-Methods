// Rotatiile unui pas QR cu deplasare explicita, refacute din vectorii c si s: IT_QRE le intoarce asa, iar QRE le aplica
// restului lui H si lui Q.
import { identitate, produs } from '../../motor/numeric'
import type { Matrice } from '../../motor/valori'
import { grila } from '../factori'

// P_(k,k+1) de ordin n: matricea unitate, cu blocul [c s; −s c] pe liniile si coloanele k si k + 1
export const rotatie = (n: number, k: number, c: number, s: number): Matrice =>
  grila(n, n, (i, j) => (i === j ? (i === k || i === k + 1 ? c : 1) : i === k && j === k + 1 ? s : i === k + 1 && j === k ? -s : 0)).tablou

// Qᵀ = P_(j,j+1) ... P_12, din primele j rotatii
export function produsulRotatiilor(n: number, c: ArrayLike<number>, s: ArrayLike<number>, j = n - 1): Matrice {
  let Qt = identitate(n)
  for (let k = 1; k <= j; k++) Qt = produs(rotatie(n, k, c[k - 1], s[k - 1]), Qt)
  return Qt
}

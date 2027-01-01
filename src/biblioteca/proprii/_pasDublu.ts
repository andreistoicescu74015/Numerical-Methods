// Ce împart algoritmii pasului dublu QR: matricea M = H² − sH + pI și deplasările lui, refăcute din H de la intrare, nu
// luate din rulare, și elementele care ies din forma Hessenberg.
import { normaMax, produs } from '../../motor/numeric'
import type { Matrice } from '../../motor/valori'
import type { Verificare } from '../../motor/verificare'
import { la } from '../factori'

// Blocul 2 × 2 din colțul din dreapta jos: suma s și produsul p ale valorilor lui proprii și discriminantul
// Δ = (a − d)² + 4bc, pe blocul [a b; c d]. Deplasările sunt (s ± √Δ)/2, complexe când Δ < 0.
export function deplasari(H: Matrice): { s: number; p: number; delta: number } {
  const n = H.n
  const [a, b, c, d] = [la(H, n - 1, n - 1), la(H, n - 1, n), la(H, n, n - 1), la(H, n, n)]
  return { s: a + d, p: a * d - b * c, delta: (a - d) ** 2 + 4 * b * c }
}

// M = H² − sH + pI, cu H² ca produs întreg, și mărimea termenilor ei: M poate ieși mult mai mică decât ei, după o anulare.
export function matriceaM(H: Matrice): { M: Matrice; marime: number } {
  const { s, p } = deplasari(H)
  const H2 = produs(H, H)
  const M = { ...H2, d: H2.d.map((x, k) => x - s * H.d[k] + (k % (H.n + 1) === 0 ? p : 0)) }
  return { M, marime: Math.max(normaMax(H2.d), Math.abs(s) * normaMax(H.d), Math.abs(p)) || 1 }
}

// cel mai mare modul al unui element de sub prima subdiagonală; `liber`: pozițiile (i, j), de la 1, care nu se numără
export const subSubdiagonala = (S: Matrice, liber: (i: number, j: number) => boolean = () => false): number =>
  S.d.reduce((m, x, k) => {
    const [i, j] = [Math.floor(k / S.n) + 1, (k % S.n) + 1]
    return i > j + 1 && !liber(i, j) ? Math.max(m, Math.abs(x)) : m
  }, 0)

// Python: valorile proprii ale lui H′ față de ale lui H. Fiecare se compară cu cea mai apropiată din cealaltă listă: sortate,
// două perechi complexe cu aceeași parte reală ies în ordinea dată de rotunjiri.
export const ACELASI_SPECTRU = [
  "# H' are valorile proprii ale lui H: distanta de la fiecare la cea mai apropiata din cealalta lista",
  'dist = np.abs(np.subtract.outer(np.linalg.eigvals({H}), np.linalg.eigvals(H)))',
  'print("{dif}", max(dist.min(axis=0).max(), dist.min(axis=1).max()))',
]

// Deplasările, ca valori de arătat: două numere reale, sau partea reală și cea imaginară ale unei perechi.
export function randuriDeplasari(H: Matrice): Verificare[] {
  const { s, delta } = deplasari(H)
  const rand = (ro: string, en: string, valoare: number): Verificare => ({ text: { ro, en }, fel: 'valoare', valoare, precis: true })
  const r = Math.sqrt(Math.abs(delta)) / 2
  return delta < 0
    ? [rand('partea reală a deplasărilor μ_1 și μ_2', 'the real part of the shifts μ_1 and μ_2', s / 2), rand('partea lor imaginară, în modul', 'their imaginary part, in absolute value', r)]
    : [rand('deplasarea μ_1', 'the shift μ_1', s / 2 + r), rand('deplasarea μ_2', 'the shift μ_2', s / 2 - r)]
}

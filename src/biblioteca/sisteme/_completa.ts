// Ce impart algoritmii cu pivotare completa: matricele din PAQ = LU, citite din matricea in care stau U si
// multiplicatorii si din vectorii p (liniile aduse la pivot) si q (coloanele).
import { factoriEliminare, grila, matrice, vector } from '../factori'
import type { Vedere } from '../fisa'

// `A`: tabloul cu factorii. `din`: matricea factorizata, cand tabloul este cel intors de un apel, [U, p, q] ← GPC(A);
// atunci factorii sunt intregi de la inceput, iar textele nu mai vorbesc despre pasii facuti "pana acum".
export function factoriCompleti(A: string, din?: string): Vedere[] {
  const [P, L, U] = factoriEliminare(A, 'p', undefined, din)
  const pana = din === undefined ? { ro: 'de până acum', en: 'made so far' } : { ro: 'făcute de GPC', en: 'made by GPC' }
  const calculati = din === undefined ? { ro: ' calculați până acum', en: ' computed so far' } : { ro: '', en: '' }
  const egalitate = `P${din ?? A}Q = LU`
  return [
    { ...P, text: { ro: `interschimbările de linii ${pana.ro}, ca matrice: P = P_(n−1) ⋯ P_1`, en: `the row swaps ${pana.en}, as a matrix: P = P_(n−1) ⋯ P_1` } },
    {
      ...L,
      text: {
        ro: `multiplicatorii${calculati.ro}, cu 1 pe diagonală, permutați de interschimbările de linii de după pasul lor: ${egalitate}${din === undefined ? ' la final' : ''}`,
        en: `the multipliers${calculati.en}, with 1 on the diagonal, permuted by the row swaps after their step: ${egalitate}${din === undefined ? ' at the end' : ''}`,
      },
    },
    din === undefined ? U : { ...U, text: { ro: 'matricea întoarsă de GPC, fără multiplicatorii de sub diagonală', en: 'the matrix returned by GPC, without the multipliers below the diagonal' } },
    {
      nume: 'Q',
      text: { ro: `interschimbările de coloane ${pana.ro}, ca matrice: Q = Q_1 ⋯ Q_(n−1)`, en: `the column swaps ${pana.en}, as a matrix: Q = Q_1 ⋯ Q_(n−1)` },
      calcul: (m) => {
        if (!m.stare[A] || !m.stare.q) return null
        const n = matrice(m.stare, A).n
        const coloane = Array.from({ length: n }, (_, j) => j + 1)
        // q_k = 0: pasul k nu si-a ales inca pivotul
        vector(m.stare, 'q').d.forEach((qk, k) => {
          if (qk > 0) [coloane[k], coloane[qk - 1]] = [coloane[qk - 1], coloane[k]]
        })
        return grila(n, n, (i, j) => (coloane[j - 1] === i ? 1 : 0)).tablou
      },
    },
  ]
}

// Matrice banda de latime inferioara r si superioara q (`latimi`), cu submatricele lider
// principale A[k] nesingulare.
import { afaraBenzii, dominanta, inBanda, liderSingular, matrice, oarecare, pana, pivotNul, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'bandaLider',
  tip: 'matrice',
  patrata: true,
  aleator: { ro: 'aleator: bandă cu lățimile r și q, cu submatricele lider principale nesingulare', en: 'random: banded with widths r and q, with nonsingular leading principal submatrices' },
  enunt: { ro: 'bandă cu lățimile r și q, cu submatricele lider principale nesingulare', en: 'banded with widths r and q, with nonsingular leading principal submatrices' },
  notiune: 'banda',
  implica: [{ id: 'banda' }, { id: 'lider' }],
  incalca(v, { latimi }) {
    const n = v[0].length
    const [r, q] = latimi ?? [n - 1, n - 1]
    return afaraBenzii(v, r, q) ?? liderSingular(v)
  },
  genereaza({ forma: [m, n], latimi }, rnd) {
    const [r, q] = latimi ?? [n - 1, n - 1]
    const inauntru = inBanda(r, q)
    return pana(
      () => matrice(m, n, (i, j) => (inauntru(i, j) ? oarecare(rnd) : 0)),
      (A) => pivotNul(A, n) === 0,
      () => dominanta(m, n, rnd, inauntru),
    )
  },
  // `genereaza` o dă și pe A nesingulară
  oricare({ forma: [m, n], latimi }, rnd) {
    const [r, q] = latimi ?? [n - 1, n - 1]
    const inauntru = inBanda(r, q)
    return pana(
      () => matrice(m, n, (i, j) => (inauntru(i, j) ? oarecare(rnd) : 0)),
      (A) => !liderSingular(A),
      () => dominanta(m, n, rnd, inauntru),
    )
  },
}

export default natura

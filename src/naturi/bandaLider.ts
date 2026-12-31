// Matrice bandă cu lățimile r și q (`latimi`) și cu submatricele lider principale nesingulare: natura 'lider' și, cu
// aceste lățimi, 'banda' (singură nu: cu r = q = n - 1 matricea poate fi plină). Doar de generat.
import { dominanta, inBanda, liderSingular, matrice, oarecare, pana, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'bandaLider',
  tip: 'matrice',
  patrata: true,
  aleator: { ro: 'aleator: bandă cu lățimile r și q, cu submatricele lider principale nesingulare', en: 'random: banded with widths r and q, with nonsingular leading principal submatrices' },
  implica: [{ id: 'lider' }],
  genereaza({ forma: [m, n], latimi }, rnd) {
    const [r, q] = latimi ?? [n - 1, n - 1]
    const inauntru = inBanda(r, q)
    return pana(
      () => matrice(m, n, (i, j) => (inauntru(i, j) ? oarecare(rnd) : 0)),
      (A) => !liderSingular(A, n),
      () => dominanta(m, n, rnd, inauntru),
    )
  },
}

export default natura

// Matrice banda de latime inferioara r si superioara q (`latimi`), nesingulara.
import { afaraBenzii, dominanta, inBanda, matrice, matriceSingulara, oarecare, pana, rang, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'bandaNesingulara',
  tip: 'matrice',
  patrata: true,
  aleator: { ro: 'aleator: bandă cu lățimile r și q, nesingulară', en: 'random: banded with widths r and q, nonsingular' },
  enunt: { ro: 'bandă cu lățimile r și q, nesingulară', en: 'banded with widths r and q, nonsingular' },
  notiune: 'banda',
  implica: [{ id: 'banda' }, { id: 'nesingulara' }],
  incalca(v, { latimi }) {
    const n = v[0].length
    const [r, q] = latimi ?? [n - 1, n - 1]
    return afaraBenzii(v, r, q) ?? matriceSingulara(v)
  },
  genereaza({ forma: [m, n], latimi }, rnd) {
    const [r, q] = latimi ?? [n - 1, n - 1]
    const inauntru = inBanda(r, q)
    return pana(
      () => matrice(m, n, (i, j) => (inauntru(i, j) ? oarecare(rnd) : 0)),
      (A) => rang(A) === n,
      () => dominanta(m, n, rnd, inauntru),
    )
  },
}

export default natura

// Tipul din meniu: matrice superior bidiagonală, cu a_ij = 0 pentru i > j sau i < j - 1 (oglinda celei
// din carte, P 1.24). `genereaza` dă elemente nenule pe amândouă diagonalele, ca matricea să fie
// nesingulară și chiar bidiagonală.
import { dupaTipar, inBanda, intre, matrice, semn, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'bidiagonalaSup',
  tip: 'matrice',
  patrata: true,
  aleator: { ro: 'aleator: superior bidiagonală, cu elementele de pe amândouă diagonalele nenule, deci nesingulară', en: 'random: upper bidiagonal, with nonzero entries on both diagonals, hence nonsingular' },
  meniu: { ordine: 80, titlu: { ro: 'superior bidiagonală', en: 'upper bidiagonal' } },
  notiune: 'bidiagonala',
  implica: [{ id: 'tridiagonala' }, { id: 'superior' }],
  abateri: {
    naturaBidiagonalaSup: {
      ro: '{0} nu este superior bidiagonală: elementul ({1}, {2}) este {3}, iar în afara diagonalei și a primei supradiagonale trebuie să fie doar zerouri.',
      en: '{0} is not upper bidiagonal: entry ({1}, {2}) is {3}, and off the diagonal and the first superdiagonal there must be only zeros.',
    },
  },
  ...dupaTipar(inBanda(0, 1), 'naturaBidiagonalaSup', { ro: 'pune zerouri în afara diagonalei și a primei supradiagonale', en: 'put zeros off the diagonal and the first superdiagonal' }),
  genereaza: ({ forma: [m, n] }, rnd) => matrice(m, n, (i, j) => (i === j ? semn(rnd) * intre(rnd, 1, 5) : i - j === -1 ? semn(rnd) * intre(rnd, 1, 3) : 0)),
}

export default natura

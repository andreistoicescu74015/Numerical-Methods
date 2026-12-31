// Tipul din meniu: matrice inferior bidiagonală, cu a_ij = 0 pentru i < j sau i > j + 1 (cartea,
// P 1.24). `genereaza` dă elemente nenule pe amândouă diagonalele, ca matricea să fie nesingulară și
// chiar bidiagonală.
import { dupaTipar, inBanda, intre, matrice, semn, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'bidiagonalaInf',
  tip: 'matrice',
  patrata: true,
  aleator: { ro: 'aleator: inferior bidiagonală, cu elementele de pe amândouă diagonalele nenule, deci nesingulară', en: 'random: lower bidiagonal, with nonzero entries on both diagonals, hence nonsingular' },
  meniu: { ordine: 70, titlu: { ro: 'inferior bidiagonală', en: 'lower bidiagonal' } },
  notiune: 'bidiagonala',
  implica: [{ id: 'tridiagonala' }, { id: 'inferior' }],
  abateri: {
    naturaBidiagonalaInf: {
      ro: '{0} nu este inferior bidiagonală: elementul ({1}, {2}) este {3}, iar în afara diagonalei și a primei subdiagonale trebuie să fie doar zerouri.',
      en: '{0} is not lower bidiagonal: entry ({1}, {2}) is {3}, and off the diagonal and the first subdiagonal there must be only zeros.',
    },
  },
  ...dupaTipar(inBanda(1, 0), 'naturaBidiagonalaInf', { ro: 'pune zerouri în afara diagonalei și a primei subdiagonale', en: 'put zeros off the diagonal and the first subdiagonal' }),
  genereaza: ({ forma: [m, n] }, rnd) => matrice(m, n, (i, j) => (i === j ? semn(rnd) * intre(rnd, 1, 5) : i - j === 1 ? semn(rnd) * intre(rnd, 1, 3) : 0)),
}

export default natura

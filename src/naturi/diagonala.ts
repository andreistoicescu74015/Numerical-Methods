// Tipul din meniu: matrice diagonală, cu d_ij = 0 pentru i ≠ j. `genereaza` dă o diagonală nenulă, ca
// matricea să fie nesingulară.
import { dupaTipar, inBanda, intre, matrice, semn, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'diagonala',
  tip: 'matrice',
  patrata: true,
  aleator: { ro: 'aleator: diagonală, cu elementele de pe diagonală nenule, deci nesingulară', en: 'random: diagonal, with nonzero diagonal entries, hence nonsingular' },
  meniu: { ordine: 40, titlu: { ro: 'diagonală', en: 'diagonal' } },
  notiune: 'diagonala',
  implica: [{ id: 'bidiagonalaInf' }, { id: 'bidiagonalaSup' }, { id: 'simetrica' }],
  abateri: {
    naturaTiparDiagonala: {
      ro: '{0} nu este diagonală: elementul ({1}, {2}) este {3}, iar în afara diagonalei trebuie să fie doar zerouri.',
      en: '{0} is not diagonal: entry ({1}, {2}) is {3}, and off the diagonal there must be only zeros.',
    },
  },
  ...dupaTipar(inBanda(0, 0), 'naturaTiparDiagonala', { ro: 'pune zerouri în afara diagonalei', en: 'put zeros off the diagonal' }),
  genereaza: ({ forma: [m, n] }, rnd) => matrice(m, n, (i, j) => (i === j ? semn(rnd) * intre(rnd, 1, 5) : 0)),
}

export default natura

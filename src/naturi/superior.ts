// Matrice superior triunghiulară, cu zerouri sub diagonală. `genereaza` dă o diagonală nenulă, ca matricea să fie
// nesingulară.
import { dupaTipar, inBanda, intre, matrice, oarecare, semn, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'superior',
  tip: 'matrice',
  patrata: true,
  aleator: { ro: 'aleator: superior triunghiulară, cu diagonala nenulă', en: 'random: upper triangular with a nonzero diagonal' },
  meniu: { ordine: 60, titlu: { ro: 'superior triunghiulară', en: 'upper triangular' } },
  notiune: 'triunghiulara',
  // valorile proprii ale unei matrice triunghiulare sunt pe diagonală
  implica: [{ id: 'cvasitriunghiulara' }, { id: 'cuValoareReala' }],
  abateri: {
    naturaSuperior: {
      ro: '{0} nu este superior triunghiulară: elementul ({1}, {2}) este {3}, iar sub diagonală trebuie să fie doar zerouri.',
      en: '{0} is not upper triangular: entry ({1}, {2}) is {3}, and below the diagonal there must be only zeros.',
    },
  },
  ...dupaTipar(inBanda(0, Infinity), 'naturaSuperior', { ro: 'pune zerouri sub diagonală', en: 'put zeros below the diagonal' }),
  genereaza: ({ forma: [m, n] }, rnd) => matrice(m, n, (i, j) => (j < i ? 0 : j === i ? semn(rnd) * intre(rnd, 1, 5) : oarecare(rnd))),
}

export default natura

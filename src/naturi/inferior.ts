// Matrice inferior triunghiulară, cu zerouri deasupra diagonalei. `genereaza` dă o diagonală nenulă, ca matricea să fie
// nesingulară.
import { dupaTipar, inBanda, intre, matrice, oarecare, semn, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'inferior',
  tip: 'matrice',
  patrata: true,
  aleator: { ro: 'aleator: inferior triunghiulară, cu diagonala nenulă', en: 'random: lower triangular with a nonzero diagonal' },
  meniu: { ordine: 50, titlu: { ro: 'inferior triunghiulară', en: 'lower triangular' } },
  notiune: 'triunghiulara',
  // valorile proprii ale unei matrice triunghiulare sunt pe diagonală
  implica: [{ id: 'hessenbergInf' }, { id: 'cuValoareReala' }],
  abateri: {
    naturaInferior: {
      ro: '{0} nu este inferior triunghiulară: elementul ({1}, {2}) este {3}, iar deasupra diagonalei trebuie să fie doar zerouri.',
      en: '{0} is not lower triangular: entry ({1}, {2}) is {3}, and above the diagonal there must be only zeros.',
    },
  },
  ...dupaTipar(inBanda(Infinity, 0), 'naturaInferior', { ro: 'pune zerouri deasupra diagonalei', en: 'put zeros above the diagonal' }),
  genereaza: ({ forma: [m, n] }, rnd) => matrice(m, n, (i, j) => (j > i ? 0 : j === i ? semn(rnd) * intre(rnd, 1, 5) : oarecare(rnd))),
}

export default natura

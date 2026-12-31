// Matrice patrata cu diagonala nenula.
import { diagonalaNula, intre, matrice, oarecare, semn, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'diagonalaNenula',
  tip: 'matrice',
  patrata: true,
  aleator: { ro: 'aleator: cu diagonala nenulă', en: 'random: nonzero diagonal' },
  enunt: { ro: 'cu diagonala nenulă', en: 'with a nonzero diagonal' },
  implica: [{ id: 'liniiNenule' }],
  incalca: (v) => diagonalaNula(v),
  genereaza: ({ forma: [m, n] }, rnd) => matrice(m, n, (i, j) => (j === i ? semn(rnd) * intre(rnd, 1, 5) : oarecare(rnd))),
}

export default natura

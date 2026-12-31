// Matrice superior triunghiulara, banda de latime superioara q (a doua din `latimi`), cu diagonala nenula.
import { afaraBenzii, diagonalaNula, inBanda, intre, matrice, oarecare, semn, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'superiorBanda',
  tip: 'matrice',
  patrata: true,
  aleator: { ro: 'aleator: superior triunghiulară, bandă de lățime q, cu diagonala nenulă', en: 'random: upper triangular, banded with width q, with a nonzero diagonal' },
  enunt: {
    ro: 'superior triunghiulară, bandă cu q diagonale deasupra diagonalei, cu diagonala nenulă',
    en: 'upper triangular, banded with q diagonals above the main one, with a nonzero diagonal',
  },
  notiune: 'banda',
  implica: [{ id: 'superior' }, { id: 'diagonalaNenula' }],
  incalca(v, { latimi }) {
    const n = v[0].length
    return afaraBenzii(v, 0, latimi?.[1] ?? n - 1) ?? diagonalaNula(v)
  },
  genereaza({ forma: [m, n], latimi }, rnd) {
    const inauntru = inBanda(0, latimi?.[1] ?? n - 1)
    return matrice(m, n, (i, j) => (!inauntru(i, j) ? 0 : j === i ? semn(rnd) * intre(rnd, 1, 5) : oarecare(rnd)))
  },
}

export default natura

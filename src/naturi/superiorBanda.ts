// Matrice superior triunghiulară, bandă de lățime superioară q (a doua din `latimi`), cu diagonala nenulă: naturile
// 'superior', 'banda' și 'diagonalaNenula' împreună. Doar de generat.
import { inBanda, intre, matrice, oarecare, semn, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'superiorBanda',
  tip: 'matrice',
  patrata: true,
  aleator: { ro: 'aleator: superior triunghiulară, bandă de lățime q, cu diagonala nenulă', en: 'random: upper triangular, banded with width q, with a nonzero diagonal' },
  // determinantul este produsul diagonalei, și la fiecare submatrice lider principală
  implica: [{ id: 'superior' }, { id: 'diagonalaNenula' }, { id: 'nesingulara' }, { id: 'lider' }],
  genereaza({ forma: [m, n], latimi }, rnd) {
    const inauntru = inBanda(0, latimi?.[1] ?? n - 1)
    return matrice(m, n, (i, j) => (!inauntru(i, j) ? 0 : j === i ? semn(rnd) * intre(rnd, 1, 5) : oarecare(rnd)))
  },
}

export default natura

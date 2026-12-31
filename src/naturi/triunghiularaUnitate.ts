// Matrice triunghiulară unitate: inferior sau superior triunghiulară, cu toată diagonala 1. `genereaza` o
// dă pe cea inferioară, forma factorului L al eliminării.
import { abatere, intre, latimiBanda, matrice, oarecare, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'triunghiularaUnitate',
  tip: 'matrice',
  patrata: true,
  aleator: { ro: 'aleator: inferior triunghiulară unitate', en: 'random: unit lower triangular' },
  meniu: { ordine: 65, titlu: { ro: 'triunghiulară unitate', en: 'unit triangular' } },
  notiune: 'triunghiulara_unitate',
  // determinantul este produsul diagonalei, 1, și la fiecare submatrice lider principală, iar valorile proprii sunt
  // elementele diagonalei, deci singura este 1
  implica: [
    { id: 'banda' },
    { id: 'diagonalaNenula' },
    { id: 'cuValoareDominanta' },
    { id: 'nesingulara', sursa: { doc: 'slide', curs: 'III', titlu: 'Calculul determinantului' } },
    { id: 'lider', sursa: { doc: 'slide', curs: 'III', titlu: 'Calculul determinantului' } },
  ],
  abateri: {
    naturaTriunghiulara: {
      ro: '{0} nu este triunghiulară: are elemente nenule și sub diagonală, ca ({1}, {2}), și deasupra ei, ca ({3}, {4}).',
      en: '{0} is not triangular: it has nonzero entries both below the diagonal, such as ({1}, {2}), and above it, such as ({3}, {4}).',
    },
    naturaDiagonalaUnitate: { ro: 'Elementul ({1}, {1}) de pe diagonala lui {0} este {2}, nu 1.', en: 'Diagonal entry ({1}, {1}) of {0} is {2}, not 1.' },
  },
  incalca(v) {
    if (latimiBanda(v).every((x) => x > 0)) {
      const primul = (parte: (i: number, j: number) => boolean) => v.flatMap((l, i) => l.flatMap((x, j) => (x !== 0 && parte(i, j) ? [[i + 1, j + 1]] : [])))[0]
      return abatere('naturaTriunghiulara', ...primul((i, j) => i > j), ...primul((i, j) => i < j))
    }
    const i = v.findIndex((l, k) => l[k] !== 1)
    return i < 0 ? null : abatere('naturaDiagonalaUnitate', i + 1, v[i][i])
  },
  genereaza: ({ forma: [m, n] }, rnd) => matrice(m, n, (i, j) => (i === j ? 1 : i > j ? oarecare(rnd) : 0)),
  oricare({ forma: [m, n] }, rnd) {
    const jos = intre(rnd, 0, 1) === 1
    return matrice(m, n, (i, j) => (i === j ? 1 : i > j === jos ? oarecare(rnd) : 0))
  },
}

export default natura

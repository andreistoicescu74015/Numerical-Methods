// Matrice cu m > n si coloane liniar independente.
import { abatere, dominanta, matrice, oarecare, pana, rang, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'coloaneIndependente',
  tip: 'matrice',
  aleator: { ro: 'aleator: m > n și coloane liniar independente', en: 'random: m > n and linearly independent columns' },
  enunt: { ro: 'cu m > n și coloane liniar independente', en: 'with m > n and linearly independent columns' },
  notiune: 'independenta_liniara',
  abateri: {
    naturaInalta: { ro: '{0} trebuie să aibă mai multe linii decât coloane (m > n); are {1|linie|linii} și {2|coloană|coloane}.', en: '{0} must have more rows than columns (m > n); it has {1|row|rows} and {2|column|columns}.' },
    naturaColoane: {
      ro: 'Coloanele lui {0} nu sunt liniar independente (rangul este {1}, iar n = {2}): R are un zero pe diagonală și soluția nu este unică.',
      en: 'The columns of {0} are not linearly independent (the rank is {1} and n = {2}): R has a zero on its diagonal and the solution is not unique.',
    },
  },
  deForma: ['naturaInalta'],
  incalca(v) {
    const m = v.length
    const n = v[0].length
    if (m <= n) return abatere('naturaInalta', m, n)
    const r = rang(v)
    return r < n ? abatere('naturaColoane', r, n) : null
  },
  genereaza({ forma: [linii, n] }, rnd) {
    const m = linii <= n ? n + 1 : linii
    return pana(
      () => matrice(m, n, () => oarecare(rnd)),
      (A) => rang(A) === n,
      () => dominanta(m, n, rnd),
    )
  },
}

export default natura

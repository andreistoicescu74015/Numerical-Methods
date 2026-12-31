// Matrice m x n fara linii nule.
import { abatere, dominanta, matrice, oarecare, pana, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'liniiNenule',
  tip: 'matrice',
  aleator: { ro: 'aleator: fără linii nule', en: 'random: no zero rows' },
  enunt: { ro: 'fără linii nule', en: 'with no zero rows' },
  abateri: {
    naturaLinieNula: { ro: 'Linia {1} a lui {0} este nulă: are norma 0 și nu se poate împărți la ea.', en: 'Row {1} of {0} is zero: its norm is 0, and dividing by it is not possible.' },
  },
  incalca(v) {
    const i = v.findIndex((l) => l.every((x) => x === 0))
    return i < 0 ? null : abatere('naturaLinieNula', i + 1)
  },
  genereaza: ({ forma: [m, n] }, rnd) =>
    pana(
      () => matrice(m, n, () => oarecare(rnd)),
      (A) => A.every((l) => l.some((x) => x !== 0)),
      () => dominanta(m, n, rnd),
    ),
}

export default natura

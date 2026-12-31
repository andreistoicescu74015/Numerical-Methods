// Matrice m x n fara linii nule.
import { abatere, dominanta, matrice, oarecare, pana, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'liniiNenule',
  tip: 'matrice',
  aleator: { ro: 'aleator: fără linii nule', en: 'random: no zero rows' },
  enunt: { ro: 'fără linii nule', en: 'with no zero rows' },
  abateri: {
    naturaLinieNula: { ro: 'Linia {1} a lui {0} are toate elementele 0, iar pasul ei împarte la norma liniei.', en: 'Row {1} of {0} is all zeros, and its step divides by the norm of the row.' },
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

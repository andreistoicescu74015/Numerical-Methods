// Matrice patrata nesingulara.
import { dominanta, matrice, matriceSingulara, oarecare, pana, rang, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'nesingulara',
  tip: 'matrice',
  patrata: true,
  aleator: { ro: 'aleator: nesingulară', en: 'random: nonsingular' },
  meniu: { ordine: 130, titlu: { ro: 'nesingulară', en: 'nonsingular' } },
  notiune: 'nesingulara',
  implica: [{ id: 'liniiNenule' }],
  incalca: (v) => matriceSingulara(v),
  genereaza: ({ forma: [m, n] }, rnd) =>
    pana(
      () => matrice(m, n, () => oarecare(rnd)),
      (A) => rang(A) === n,
      () => dominanta(m, n, rnd),
    ),
}

export default natura

// Matrice patrata cu submatricele lider principale A[k], k = 1 : n-1, nesingulare.
import { dominanta, liderSingular, matrice, oarecare, pana, pivotNul, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'lider',
  tip: 'matrice',
  patrata: true,
  aleator: { ro: 'aleator: cu toate submatricele lider principale nesingulare', en: 'random: every leading principal submatrix nonsingular' },
  meniu: { ordine: 140, titlu: { ro: 'cu submatricele lider nesingulare', en: 'with nonsingular leading submatrices' } },
  incalca: (v) => liderSingular(v),
  genereaza: ({ forma: [m, n] }, rnd) =>
    pana(
      () => matrice(m, n, () => oarecare(rnd)),
      (A) => pivotNul(A, n) === 0,
      () => dominanta(m, n, rnd),
    ),
}

export default natura

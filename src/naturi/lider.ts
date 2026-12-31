// Matrice patrata cu submatricele lider principale A[k], k = 1 : n-1, nesingulare.
import { dominanta, intre, liderSingular, matrice, oarecare, pana, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'lider',
  tip: 'matrice',
  patrata: true,
  aleator: { ro: 'aleator: cu toate submatricele lider principale nesingulare', en: 'random: every leading principal submatrix nonsingular' },
  // numele tipului; condiția întreagă, k = 1 : n-1, este în `enunt`
  meniu: { ordine: 140, titlu: { ro: 'cu submatricele lider nesingulare', en: 'with nonsingular leading submatrices' } },
  enunt: {
    ro: 'cu submatricele lider principale A[k] nesingulare (A[k] = primele k linii și coloane, k = 1 : n-1)',
    en: 'with nonsingular leading principal submatrices A[k] (A[k] = the first k rows and columns, k = 1 : n-1)',
  },
  notiune: 'lider',
  incalca: (v) => liderSingular(v),
  genereaza: ({ forma: [m, n] }, rnd) =>
    pana(
      () => matrice(m, n, () => oarecare(rnd)),
      (A) => !liderSingular(A, n),
      () => dominanta(m, n, rnd),
    ),
  // `genereaza` o dă și pe A nesingulară; aici, cam o dată din patru ultima linie este o combinație a
  // celorlalte
  oricare: ({ forma: [m, n] }, rnd) =>
    pana(
      () => {
        const A = matrice(m, n, () => oarecare(rnd))
        if (n > 1 && intre(rnd, 1, 4) === 1) {
          const c = A.slice(1).map(() => intre(rnd, -1, 1))
          A[n - 1] = A[0].map((_, j) => c.reduce((s, x, i) => s + x * A[i][j], 0))
        }
        return A
      },
      (A) => !liderSingular(A),
      () => dominanta(m, n, rnd),
    ),
}

export default natura

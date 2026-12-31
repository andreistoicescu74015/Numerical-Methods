// Tipul din meniu: matrice tridiagonală, cu t_ij = 0 pentru |i - j| > 1. La `genereaza`, diagonalele de
// lângă cea principală sunt nenule, ca matricea să fie chiar tridiagonală, iar submatricele lider principale sunt
// nesingulare, ca eliminarea fără pivotare să nu dea un pivot nul.
import { cuLiderNesingulare, dupaTipar, inBanda, intre, matrice, oarecare, semn, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'tridiagonala',
  tip: 'matrice',
  patrata: true,
  aleator: {
    ro: 'aleator: tridiagonală, cu toate submatricele lider principale nesingulare, ca eliminarea fără pivotare să meargă',
    en: 'random: tridiagonal, with every leading principal submatrix nonsingular, so that elimination without pivoting works',
  },
  meniu: { ordine: 90, titlu: { ro: 'tridiagonală', en: 'tridiagonal' } },
  notiune: 'tridiagonala',
  implica: [{ id: 'hessenberg' }, { id: 'hessenbergInf' }],
  abateri: {
    naturaTridiagonala: {
      ro: '{0} nu este tridiagonală: elementul ({1}, {2}) este {3}, iar în afara diagonalei și a celor două de lângă ea trebuie să fie doar zerouri.',
      en: '{0} is not tridiagonal: entry ({1}, {2}) is {3}, and off the diagonal and the two next to it there must be only zeros.',
    },
  },
  ...dupaTipar(inBanda(1, 1), 'naturaTridiagonala', { ro: 'pune zerouri în afara celor trei diagonale', en: 'put zeros outside the three diagonals' }),
  genereaza: ({ forma: [m, n] }, rnd) => cuLiderNesingulare(() => matrice(m, n, (i, j) => (Math.abs(i - j) > 1 ? 0 : i === j ? oarecare(rnd) : semn(rnd) * intre(rnd, 1, 3))), rnd),
}

export default natura

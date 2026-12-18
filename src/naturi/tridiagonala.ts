// Tipul din meniu: matrice tridiagonala. Diagonalele de langa cea principala sunt nenule, ca
// matricea sa fie chiar tridiagonala; diagonala e dominanta, ca eliminarea fara pivotare sa nu dea
// un pivot nul.
import { cuDiagonalaDominanta, intre, matrice, semn, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'tridiagonala',
  tip: 'matrice',
  patrata: true,
  meniu: { ordine: 90, titlu: { ro: 'tridiagonală', en: 'tridiagonal' } },
  genereaza: ({ forma: [m, n] }, rnd) => cuDiagonalaDominanta(matrice(m, n, (i, j) => (Math.abs(i - j) > 1 ? 0 : i === j ? 0 : semn(rnd) * intre(rnd, 1, 3))), rnd),
}

export default natura

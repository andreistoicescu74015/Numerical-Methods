// Tipul din meniu: matrice superior bidiagonala. Diagonala si diagonala de deasupra ei sunt nenule
// (cartea, P 1.24).
import { intre, matrice, semn, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'bidiagonalaSup',
  tip: 'matrice',
  patrata: true,
  meniu: { ordine: 80, titlu: { ro: 'superior bidiagonală', en: 'upper bidiagonal' } },
  genereaza: ({ forma: [m, n] }, rnd) => matrice(m, n, (i, j) => (i === j ? semn(rnd) * intre(rnd, 1, 5) : i - j === -1 ? semn(rnd) * intre(rnd, 1, 3) : 0)),
}

export default natura

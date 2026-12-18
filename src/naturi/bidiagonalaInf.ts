// Tipul din meniu: matrice inferior bidiagonala. Diagonala si diagonala de sub ea sunt nenule
// (cartea, P 1.24).
import { intre, matrice, semn, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'bidiagonalaInf',
  tip: 'matrice',
  patrata: true,
  meniu: { ordine: 70, titlu: { ro: 'inferior bidiagonală', en: 'lower bidiagonal' } },
  genereaza: ({ forma: [m, n] }, rnd) => matrice(m, n, (i, j) => (i === j ? semn(rnd) * intre(rnd, 1, 5) : i - j === 1 ? semn(rnd) * intre(rnd, 1, 3) : 0)),
}

export default natura

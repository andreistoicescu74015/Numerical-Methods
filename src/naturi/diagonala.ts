// Tipul din meniu: matrice diagonala, cu diagonala nenula.
import { intre, matrice, semn, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'diagonala',
  tip: 'matrice',
  patrata: true,
  meniu: { ordine: 40, titlu: { ro: 'diagonală', en: 'diagonal' } },
  genereaza: ({ forma: [m, n] }, rnd) => matrice(m, n, (i, j) => (i === j ? semn(rnd) * intre(rnd, 1, 5) : 0)),
}

export default natura

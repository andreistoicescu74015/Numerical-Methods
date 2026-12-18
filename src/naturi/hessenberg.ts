// Tipul din meniu: matrice superior Hessenberg, cu zerouri sub prima subdiagonala. Subdiagonala si
// coltul din dreapta sus sunt nenule, ca matricea sa nu fie o banda mai ingusta; diagonala e
// dominanta, ca la tridiagonala.
import { cuDiagonalaDominanta, intre, matrice, oarecare, semn, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'hessenberg',
  tip: 'matrice',
  patrata: true,
  meniu: { ordine: 100, titlu: { ro: 'superior Hessenberg', en: 'upper Hessenberg' } },
  genereaza: ({ forma: [m, n] }, rnd) => cuDiagonalaDominanta(matrice(m, n, (i, j) => (i - j > 1 || i === j ? 0 : i - j === 1 || j - i === n - 1 ? semn(rnd) * intre(rnd, 1, 3) : oarecare(rnd))), rnd),
}

export default natura

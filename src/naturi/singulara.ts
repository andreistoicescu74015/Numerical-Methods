// Tipul din meniu: matrice singulară.
import { abatere, alege, intre, judecaRang, laLimita, matrice, pana, rang, type DefNatura, type Rnd } from './_comun'

// O matrice de rang n - 1: ultima linie este o combinatie a primelor doua (sau un multiplu al primei).
function singulara(n: number, rnd: Rnd): number[][] {
  if (n === 1) return [[0]]
  return pana(
    () => {
      const A = matrice(n, n, () => intre(rnd, -5, 5))
      const c = alege(rnd, [-2, -1, 1, 2])
      A[n - 1] = n > 2 ? A[0].map((x, k) => x + c * A[1][k]) : A[0].map((x) => c * x)
      return A
    },
    (A) => rang(A) === n - 1,
    // I cu ultima linie inlocuita de prima
    () => matrice(n, n, (i, j) => (i === n - 1 ? (j === 0 ? 1 : 0) : i === j ? 1 : 0)),
  )
}

const natura: DefNatura = {
  id: 'singulara',
  tip: 'matrice',
  patrata: true,
  aleator: { ro: 'aleator: singulară, de rang n - 1, cu ultima linie o combinație a celorlalte', en: 'random: singular, of rank n - 1, with the last row a combination of the others' },
  meniu: { ordine: 150, titlu: { ro: 'singulară', en: 'singular' } },
  notiune: 'nesingulara',
  // 0 este o valoare proprie
  implica: [{ id: 'cuValoareReala' }],
  abateri: {
    naturaNesingulara: { ro: '{0} nu este singulară: rangul ei este {1}, egal cu ordinul.', en: '{0} is not singular: its rank is {1}, equal to its order.' },
  },
  incalca(v) {
    const { r, sigur } = judecaRang(v)
    return r === v.length ? abatere('naturaNesingulara', r) : sigur ? null : laLimita('naturaAproapeSingulara')
  },
  genereaza: ({ forma: [, n] }, rnd) => singulara(n, rnd),
  // orice rang de la 0 la n - 1: produsul unei matrice n × r cu una r × n
  oricare({ forma: [m, n] }, rnd) {
    const r = intre(rnd, 0, n - 1)
    const B = matrice(m, r, () => intre(rnd, -2, 2))
    const C = matrice(r, n, () => intre(rnd, -2, 2))
    return matrice(m, n, (i, j) => B[i].reduce((s, x, k) => s + x * C[k][j], 0))
  },
}

export default natura

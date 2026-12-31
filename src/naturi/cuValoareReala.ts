// Matrice reală cu cel puțin o valoare proprie reală: numai atunci are și un vector propriu real, pe care îl poate găsi un
// algoritm care lucrează cu numere reale.
import { abatere, asimetrie, laLimita, latimiBanda, matrice, oarecare, pana, type Abatere, type DefNatura } from './_comun'
import { rangExact } from './_exact'
import { areValoareReala } from './_spectru'

// Un motiv pentru care o valoare proprie este reală oricum s-ar rotunji elementele: polinomul caracteristic are gradul
// impar, matricea este simetrică, este triunghiulară (valorile proprii sunt pe diagonală), are valoarea proprie 0 sau
// este I + uvᵀ (are valoarea proprie 1 sau, la ordinul 1, singurul ei element).
const sigurReala = (A: number[][]): boolean =>
  A.length % 2 === 1 || !asimetrie(A, '') || latimiBanda(A).includes(0) || rangExact(A) < A.length || rangExact(A.map((l, i) => l.map((x, j) => (i === j ? x - 1 : x)))) <= 1

export function verifica(A: number[][]): Abatere | null {
  if (sigurReala(A)) return null
  const are = areValoareReala(A)
  if (are) return null
  return are === null ? laLimita('naturaAproapeFaraValoriReale') : abatere('naturaFaraValoriReale')
}

const natura: DefNatura = {
  id: 'cuValoareReala',
  tip: 'matrice',
  patrata: true,
  aleator: { ro: 'aleator: cu cel puțin o valoare proprie reală', en: 'random: with at least one real eigenvalue' },
  enunt: { ro: 'cu cel puțin o valoare proprie reală', en: 'with at least one real eigenvalue' },
  notiune: 'valoare_proprie',
  abateri: {
    naturaFaraValoriReale: {
      ro: '{0} nu are nicio valoare proprie reală: valorile ei proprii sunt perechi de numere complexe conjugate.',
      en: '{0} has no real eigenvalue: its eigenvalues are pairs of complex conjugate numbers.',
    },
    naturaAproapeFaraValoriReale: {
      ro: '{0} nu are nicio valoare proprie reală sau este foarte aproape de o matrice care nu are: două valori proprii sunt atât de apropiate, încât numai rotunjirile ar putea face din două numere reale o pereche complexă, sau invers. În dublă precizie nu se poate spune care dintre cele două este cazul.',
      en: '{0} has no real eigenvalue or is very close to a matrix that has none: two eigenvalues are so close that rounding errors alone could turn two real numbers into a complex pair, or the other way round. In double precision one cannot tell which is the case.',
    },
  },
  incalca: verifica,
  genereaza: ({ forma: [m, n] }, rnd) =>
    pana(
      () => matrice(m, n, () => oarecare(rnd)),
      (A) => !verifica(A),
      () => matrice(m, n, (i, j) => (i === j ? 1 : 0)),
    ),
}

export default natura

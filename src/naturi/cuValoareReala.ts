// Matrice reală cu cel puțin o valoare proprie reală: numai atunci are și un vector propriu real, pe care îl poate găsi un
// algoritm care lucrează cu numere reale.
import { abatere, asimetrie, laLimita, latimiBanda, matrice, oarecare, pana, type Abatere, type DefNatura } from './_comun'
import { rangExact, rangExactFaraI } from './_exact'
import { areValoareReala } from './_spectru'

// Un motiv sigur, care vine din structura matricei, așa cum este păstrată: polinomul caracteristic are gradul impar,
// matricea este simetrică, este triunghiulară (valorile proprii sunt pe diagonală), are valoarea proprie 0 sau este
// I + uvᵀ (are valoarea proprie 1 sau, la ordinul 1, singurul ei element).
const sigurReala = (A: number[][]): boolean =>
  A.length % 2 === 1 || !asimetrie(A, '') || latimiBanda(A).includes(0) || rangExact(A) < A.length || rangExactFaraI(A) <= 1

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
      ro: 'Nu se poate hotărî aici dacă {0} are o valoare proprie reală: ținând seama de rotunjirile elementelor păstrate în dublă precizie, calculul nu dă un răspuns sigur. Se întâmplă, de exemplu, când două valori proprii sunt egale sau aproape egale.',
      en: 'It cannot be decided here whether {0} has a real eigenvalue: with the rounding of the entries stored in double precision taken into account, the computation gives no certain answer. This happens, for example, when two eigenvalues are equal or almost equal.',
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

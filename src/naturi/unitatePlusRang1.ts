// Matricea unitate plus una de rang cel mult 1: A = I + uvᵀ, adică A - I are rangul cel mult 1.
import { abatere, judecaRang, laLimita, matrice, nenul, oarecare, pana, type DefNatura } from './_comun'

const unitate = (i: number, j: number): number => (i === j ? 1 : 0)

const natura: DefNatura = {
  id: 'unitatePlusRang1',
  tip: 'matrice',
  patrata: true,
  aleator: { ro: 'aleator: I + uvᵀ cu u și v întregi, nenuli, cu vᵀu ≠ −1, deci nesingulară', en: 'random: I + uvᵀ with nonzero integer u and v and vᵀu ≠ −1, hence nonsingular' },
  meniu: { ordine: 127, titlu: { ro: 'unitate plus rang 1, I + uvᵀ', en: 'identity plus rank 1, I + uvᵀ' } },
  enunt: { ro: 'de forma I + uvᵀ', en: 'of the form I + uvᵀ' },
  notiune: 'unitate_plus_rang1',
  abateri: {
    naturaUnitatePlusRang1: { ro: '{0} nu se poate scrie ca I + uvᵀ: {0} − I are rangul cel puțin {1}, iar uvᵀ are rangul cel mult 1.', en: '{0} cannot be written as I + uvᵀ: {0} − I has rank at least {1}, and uvᵀ has rank at most 1.' },
    naturaAproapeUnitatePlusRang1: {
      ro: '{0} este de forma I + uvᵀ sau foarte aproape de una de forma aceasta: ajunge ca elementele lui {0} − I să se schimbe cu cel mult 10⁻⁹ din cel mai mare dintre ele ca să aibă rangul 1.',
      en: '{0} is of the form I + uvᵀ or very close to a matrix of this form: changing the entries of {0} − I by at most 10⁻⁹ of the largest one is enough to give it rank 1.',
    },
  },
  incalca(v) {
    const { r, sigur } = judecaRang(v.map((l, i) => l.map((x, j) => x - unitate(i, j))))
    return r > 1 ? abatere('naturaUnitatePlusRang1', r) : sigur ? null : laLimita('naturaAproapeUnitatePlusRang1')
  },
  genereaza({ forma: [m, n] }, rnd) {
    // det(I + uvᵀ) = 1 + vᵀu
    const [u, v] = pana(
      () => [nenul(m, rnd), nenul(n, rnd)],
      ([a, b]) => a.reduce((s, x, i) => s + x * b[i], 1) !== 0,
      () => [Array(m).fill(1), Array(n).fill(1)],
    )
    return matrice(m, n, (i, j) => unitate(i, j) + u[i] * v[j])
  },
  // orice u și v, și cu 1 + vᵀu = 0, când matricea este singulară
  oricare({ forma: [m, n] }, rnd) {
    const [u, v] = [m, n].map((l) => Array.from({ length: l }, () => oarecare(rnd)))
    return matrice(m, n, (i, j) => unitate(i, j) + u[i] * v[j])
  },
}

export default natura

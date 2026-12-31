// Matricea unitate plus una de rang cel mult 1: A = I + uvᵀ, adică A - I are rangul cel mult 1.
import { abatere, intregi, laLimita, matrice, nenul, oarecare, pana, rangCuPrag, type DefNatura } from './_comun'
import { rangExactFaraI } from './_exact'

const unitate = (i: number, j: number): number => (i === j ? 1 : 0)

const natura: DefNatura = {
  id: 'unitatePlusRang1',
  tip: 'matrice',
  patrata: true,
  aleator: { ro: 'aleator: I + uvᵀ cu u și v întregi, nenuli, cu vᵀu ≠ −1, deci nesingulară', en: 'random: I + uvᵀ with nonzero integer u and v and vᵀu ≠ −1, hence nonsingular' },
  meniu: { ordine: 127, titlu: { ro: 'unitate plus rang 1, I + uvᵀ', en: 'identity plus rank 1, I + uvᵀ' } },
  enunt: { ro: 'de forma I + uvᵀ', en: 'of the form I + uvᵀ' },
  notiune: 'unitate_plus_rang1',
  // un vector perpendicular pe v este propriu, pentru valoarea 1; la ordinul 1, singura valoare este elementul
  implica: [{ id: 'cuValoareReala' }],
  abateri: {
    naturaUnitatePlusRang1: { ro: '{0} nu se poate scrie ca I + uvᵀ: {0} − I are rangul cel puțin {1}, iar uvᵀ are rangul cel mult 1.', en: '{0} cannot be written as I + uvᵀ: {0} − I has rank at least {1}, and uvᵀ has rank at most 1.' },
    naturaAproapeUnitatePlusRang1: {
      ro: '{0} este de forma I + uvᵀ sau foarte aproape de una de forma aceasta: ajunge ca elementele ei să se schimbe cu cel mult 10⁻⁹ din cel mai mare modul al unui element al lui {0} sau al lui I ca {0} − I să aibă rangul cel mult 1.',
      en: '{0} is of the form I + uvᵀ or very close to a matrix of this form: changing its entries by at most 10⁻⁹ of the largest absolute value of an entry of {0} or of I is enough to make the rank of {0} − I at most 1.',
    },
  },
  // Pragul se ia după elementele lui A și ale lui I, nu ale lui A - I: când A este aproape de I, elementele diferenței
  // sunt mici, dar au rotunjirile celor din care se scad.
  incalca(v) {
    const B = v.map((l, i) => l.map((x, j) => x - unitate(i, j)))
    const exact = rangExactFaraI(v)
    const r = intregi(v) ? exact : rangCuPrag(B, 1e-9 * Math.max(1, ...v.flat().map(Math.abs)))
    return r > 1 ? abatere('naturaUnitatePlusRang1', r) : exact > 1 ? laLimita('naturaAproapeUnitatePlusRang1') : null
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

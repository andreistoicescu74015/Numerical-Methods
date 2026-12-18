// Matrice simetrica si pozitiv definita.
import { abatere, intre, matrice, pasNepozitiv, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'spd',
  tip: 'matrice',
  patrata: true,
  aleator: {
    ro: 'aleator: A = LLᵀ cu L inferior triunghiulară întreagă, cu diagonala pozitivă, deci simetrică și pozitiv definită',
    en: 'random: A = LLᵀ with an integer lower triangular L with a positive diagonal, hence symmetric positive definite',
  },
  meniu: { ordine: 30, titlu: { ro: 'simetrică pozitiv definită', en: 'symmetric positive definite' } },
  abateri: {
    naturaSimetrica: {
      ro: '{0} nu este simetrică: elementul ({1}, {2}) este {3}, iar ({2}, {1}) este {4}. Algoritmul citește doar triunghiul inferior.',
      en: '{0} is not symmetric: entry ({1}, {2}) is {3} and ({2}, {1}) is {4}. The algorithm reads only the lower triangle.',
    },
    naturaPozitivDefinita: {
      ro: '{0} nu este pozitiv definită sau este la limită: la pasul {1} al factorizării iese α ≤ 0 sau practic 0 (sub 10⁻⁹ față de cel mai mare element al lui {0}).',
      en: '{0} is not positive definite or is borderline: step {1} of the factorization gives α ≤ 0 or practically 0 (below 10⁻⁹ relative to the largest entry of {0}).',
    },
  },
  incalca(v) {
    const n = v[0].length
    for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) if (v[i][j] !== v[j][i]) return abatere('naturaSimetrica', i + 1, j + 1, v[i][j], v[j][i])
    const k = pasNepozitiv(v)
    return k ? abatere('naturaPozitivDefinita', k) : null
  },
  genereaza({ forma: [m, n] }, rnd) {
    // A = L Lᵀ cu L intreaga si diagonala pozitiva: factorul Cholesky iese exact L
    const L = matrice(m, n, (i, j) => (j > i ? 0 : j === i ? intre(rnd, 1, 3) : intre(rnd, -2, 2)))
    return matrice(m, n, (i, j) => L[i].reduce((s, x, k) => s + x * L[j][k], 0))
  },
}

export default natura

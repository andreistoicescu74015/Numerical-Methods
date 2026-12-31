// Matrice simetrica si pozitiv definita.
import { OGLINDA, abatere, asimetrie, intre, matrice, pana, pasNepozitiv, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'spd',
  tip: 'matrice',
  patrata: true,
  aleator: {
    ro: 'aleator: A = LLᵀ cu L inferior triunghiulară întreagă, cu diagonala pozitivă, deci simetrică și pozitiv definită',
    en: 'random: A = LLᵀ with an integer lower triangular L with a positive diagonal, hence symmetric positive definite',
  },
  meniu: { ordine: 30, titlu: { ro: 'simetrică pozitiv definită', en: 'symmetric positive definite' } },
  enunt: { ro: 'simetrică și pozitiv definită', en: 'symmetric and positive definite' },
  notiune: 'pozitiv_definita',
  // Ax = 0 ar da xᵀAx = 0, deci x = 0; orice submatrice principală, și un element diagonal, este pozitiv definită
  implica: [
    { id: 'semidefinita' },
    { id: 'nesingulara' },
    { id: 'diagonalaNenula', sursa: { doc: 'slide', curs: 'II', titlu: 'Matrice in Rᵐˣⁿ' } },
    { id: 'lider', sursa: { doc: 'slide', curs: 'II', titlu: 'Matrice in Rᵐˣⁿ' } },
  ],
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
    const stramba = asimetrie(v, 'naturaSimetrica')
    if (stramba) return stramba
    const k = pasNepozitiv(v)
    return k ? abatere('naturaPozitivDefinita', k) : null
  },
  repara: OGLINDA,
  genereaza({ forma: [m, n] }, rnd) {
    // A = L Lᵀ cu L intreaga si diagonala pozitiva: factorul Cholesky iese exact L
    const L = matrice(m, n, (i, j) => (j > i ? 0 : j === i ? intre(rnd, 1, 3) : intre(rnd, -2, 2)))
    return matrice(m, n, (i, j) => L[i].reduce((s, x, k) => s + x * L[j][k], 0))
  },
  // A = BBᵀ, cu B întreagă, n × (n + 1), de rang n: factorul Cholesky nu mai este întreg
  oricare: ({ forma: [m, n] }, rnd) =>
    pana(
      () => {
        const B = matrice(m, n + 1, () => intre(rnd, -2, 2))
        return B.map((l) => B.map((c) => l.reduce((s, x, k) => s + x * c[k], 0)))
      },
      (A) => pasNepozitiv(A) === 0,
      () => matrice(m, n, (i, j) => (i === j ? 2 : Math.abs(i - j) === 1 ? 1 : 0)),
    ),
}

export default natura

// Matrice simetrică, cu submatricele lider principale nesingulare: naturile 'simetrica' și 'lider' împreună. Doar de generat.
import { alege, intre, matrice, ori, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'simetricaLider',
  tip: 'matrice',
  patrata: true,
  aleator: {
    ro: 'aleator: A = LDLᵀ cu L inferior triunghiulară unitate întreagă și D diagonală, cu elemente întregi nenule, deci simetrică și cu submatricele lider principale nesingulare',
    en: 'random: A = LDLᵀ with an integer unit lower triangular L and a diagonal D with nonzero integer entries, hence symmetric and with nonsingular leading principal submatrices',
  },
  implica: [{ id: 'simetrica' }, { id: 'lider' }],
  // factorii ies exact L și D; det A[k] = d_1 ··· d_k, deci și A este nesingulară
  genereaza({ forma: [m, n] }, rnd) {
    const L = matrice(m, n, (i, j) => (i === j ? 1 : i > j ? intre(rnd, -2, 2) : 0))
    const d = Array.from({ length: n }, () => alege(rnd, [-3, -2, -1, 1, 2, 3]))
    return ori(L, matrice(n, m, (i, j) => d[i] * L[j][i]))
  },
}

export default natura

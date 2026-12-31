// Matrice tridiagonală, simetrică și pozitiv definită: naturile 'tridiagonala' și 'spd' împreună. Doar de generat.
import { intre, matrice, ori, semn, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'tridiagonalaSpd',
  tip: 'matrice',
  patrata: true,
  aleator: {
    ro: 'aleator: T = LLᵀ cu L inferior bidiagonală întreagă, cu diagonala pozitivă, deci tridiagonală, simetrică și pozitiv definită',
    en: 'random: T = LLᵀ with an integer lower bidiagonal L with a positive diagonal, hence tridiagonal, symmetric and positive definite',
  },
  implica: [{ id: 'tridiagonala' }, { id: 'spd' }],
  // factorul Cholesky iese exact L; elementele de sub diagonala lui sunt nenule, ca T să nu fie diagonală
  genereaza({ forma: [m, n] }, rnd) {
    const L = matrice(m, n, (i, j) => (i === j ? intre(rnd, 1, 4) : i - j === 1 ? semn(rnd) * intre(rnd, 1, 3) : 0))
    return ori(L, matrice(n, m, (i, j) => L[j][i]))
  },
}

export default natura

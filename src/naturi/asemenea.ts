// Matrice patrata asemenea cu una diagonala, cu o valoare proprie dominanta. Doar de generat.
import { intre, matrice, ori, semn, type DefNatura, type Rnd } from './_comun'

// Inversa unei matrice inferior triunghiulare unitate, prin substitutie: cu elemente intregi, iese intreaga.
function inversaInferioara(L: number[][]): number[][] {
  const n = L.length
  const X = matrice(n, n, (i, j) => (i === j ? 1 : 0))
  for (let j = 0; j < n; j++) for (let i = j + 1; i < n; i++) for (let k = j; k < i; k++) X[i][j] -= L[i][k] * X[k][j]
  return X
}

const transpusa = (A: number[][]): number[][] => A[0].map((_, j) => A.map((l) => l[j]))

// A = T D T⁻¹ cu T intreaga si det T = 1, deci si T⁻¹ e intreaga. A si D sunt matrice asemenea
// (cursul V), deci au aceleasi valori proprii: cele de pe diagonala lui D, dintre care prima are
// modulul de cel putin doua ori mai mare decat celelalte.
export function asemenea(n: number, rnd: Rnd): number[][] {
  const L = matrice(n, n, (i, j) => (j < i ? intre(rnd, -1, 1) : i === j ? 1 : 0))
  const U = matrice(n, n, (i, j) => (j > i ? intre(rnd, -1, 1) : i === j ? 1 : 0))
  const T = ori(L, U)
  // U⁻¹ = (Uᵀ⁻¹)ᵀ, iar Uᵀ este inferior triunghiulara unitate
  const invers = ori(transpusa(inversaInferioara(transpusa(U))), inversaInferioara(L))
  const l1 = semn(rnd) * intre(rnd, 4, 6)
  const jumatate = Math.floor(Math.abs(l1) / 2)
  const D = [l1, ...Array.from({ length: n - 1 }, () => intre(rnd, -jumatate, jumatate))]
  return ori(
    T.map((l) => l.map((x, j) => x * D[j])),
    invers,
  )
}

const natura: DefNatura = {
  id: 'asemenea',
  tip: 'matrice',
  patrata: true,
  aleator: {
    ro: 'aleator: A = T D T⁻¹ cu T întreagă și D diagonală; A și D sunt asemenea, deci au aceleași valori proprii, cele din D, dintre care una dominantă',
    en: 'random: A = T D T⁻¹ with an integer T and a diagonal D; A and D are similar, so they have the same eigenvalues, those in D, one of them dominant',
  },
  implica: [{ id: 'cuValoareDominanta' }],
  genereaza: ({ forma: [, n] }, rnd) => asemenea(n, rnd),
}

export default natura

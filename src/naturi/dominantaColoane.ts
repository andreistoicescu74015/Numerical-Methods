// Matrice pătrată strict diagonal dominantă pe coloane: transpusa ei este dominantă pe linii. Pe ea pivotarea parțială nu
// schimbă nicio linie.
import { abatere, cuDiagonalaDominanta, dominanta, dominantaLiniei, laLimita, matrice, oarecare, scurt, sumaCelorlalte, type DefNatura } from './_comun'

const transpusa = (A: number[][]): number[][] => A[0].map((_, j) => A.map((l) => l[j]))

const natura: DefNatura = {
  id: 'dominantaColoane',
  tip: 'matrice',
  patrata: true,
  aleator: {
    ro: 'aleator: strict diagonal dominantă pe coloane, deci nesingulară; pe ea pivotarea parțială nu schimbă nicio linie',
    en: 'random: strictly column diagonally dominant, hence nonsingular; partial pivoting swaps no row on it',
  },
  meniu: { ordine: 115, titlu: { ro: 'strict diagonal dominantă pe coloane', en: 'strictly column diagonally dominant' } },
  notiune: 'diagonal_dominanta',
  // A[k] este transpusa submatricei lider a lui Aᵀ, care este dominantă pe linii, iar o matrice și transpusa ei au același
  // determinant
  implica: [{ id: 'diagonalaNenula' }, { id: 'nesingulara' }, { id: 'lider' }],
  abateri: {
    naturaDominantaColoane: {
      ro: '{0} nu este strict diagonal dominantă pe coloane: pe coloana {1}, elementul diagonal are modulul {2}, iar celelalte au suma modulelor {3}, care trebuie să fie mai mică.',
      en: '{0} is not strictly column diagonally dominant: in column {1}, the diagonal entry has absolute value {2}, and the absolute values of the others add up to {3}, which must be smaller.',
    },
    naturaAproapeDominantaColoane: {
      ro: '{0} este strict diagonal dominantă pe coloane sau foarte aproape de una care este: pe coloana {1}, elementul diagonal are modulul {2}, iar celelalte au suma modulelor egală cu el sau diferită doar cât o pot face rotunjirile. În dublă precizie nu se poate spune care este mai mare.',
      en: '{0} is strictly column diagonally dominant or very close to a matrix that is: in column {1}, the diagonal entry has absolute value {2}, and the absolute values of the others add up to the same number, or to one that differs from it only as much as rounding can make it. In double precision one cannot tell which is larger.',
    },
  },
  incalca(v) {
    const T = transpusa(v)
    const coloane = T.map((c, j) => dominantaLiniei(c, j))
    const nu = coloane.indexOf(-1)
    if (nu >= 0) return abatere('naturaDominantaColoane', nu + 1, scurt(Math.abs(v[nu][nu])), scurt(sumaCelorlalte(T[nu], nu)))
    const j = coloane.indexOf(0)
    return j < 0 ? null : laLimita('naturaAproapeDominantaColoane', j + 1, scurt(Math.abs(v[j][j])))
  },
  genereaza: ({ forma: [m, n] }, rnd) => transpusa(dominanta(m, n, rnd)),
  // `genereaza` cere de două ori mai mult decât definiția, ca la dominanța pe linii
  oricare: ({ forma: [m, n] }, rnd) => transpusa(cuDiagonalaDominanta(matrice(m, n, () => oarecare(rnd)), rnd)),
}

export default natura

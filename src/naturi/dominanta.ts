// Matrice pătrată strict diagonal dominantă pe linii: o condiție suficientă de convergență pentru
// Jacobi și Gauss-Seidel.
import { abatere, cuDiagonalaDominanta, dominanta, dominantaLiniei, laLimita, matrice, oarecare, scurt, sumaCelorlalte, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'dominanta',
  tip: 'matrice',
  patrata: true,
  aleator: {
    ro: 'aleator: strict diagonal dominantă pe linii, o condiție suficientă ca iterația să conveargă',
    en: 'random: strictly row diagonally dominant, a sufficient condition for the iteration to converge',
  },
  meniu: { ordine: 110, titlu: { ro: 'strict diagonal dominantă', en: 'strictly diagonally dominant' } },
  enunt: { ro: 'strict diagonal dominantă pe linii', en: 'strictly row diagonally dominant' },
  notiune: 'diagonal_dominanta',
  // fiecare submatrice lider principală este și ea strict diagonal dominantă, deci nesingulară
  implica: [{ id: 'diagonalaNenula' }, { id: 'nesingulara', sursa: { doc: 'carte', loc: 'Problema 4.38' } }, { id: 'lider', sursa: { doc: 'carte', loc: 'Problema 4.38' } }],
  abateri: {
    naturaDominanta: {
      ro: '{0} nu este strict diagonal dominantă pe linii: pe linia {1}, elementul diagonal are modulul {2}, iar celelalte au suma modulelor {3}, care trebuie să fie mai mică.',
      en: '{0} is not strictly row diagonally dominant: in row {1}, the diagonal entry has absolute value {2}, and the absolute values of the others add up to {3}, which must be smaller.',
    },
    naturaAproapeDominanta: {
      ro: '{0} este strict diagonal dominantă pe linii sau foarte aproape de una care este: pe linia {1}, elementul diagonal are modulul {2}, iar celelalte au suma modulelor egală cu el sau diferită doar cât o pot face rotunjirile. În dublă precizie nu se poate spune care este mai mare.',
      en: '{0} is strictly row diagonally dominant or very close to a matrix that is: in row {1}, the diagonal entry has absolute value {2}, and the absolute values of the others add up to the same number, or to one that differs from it only as much as rounding can make it. In double precision one cannot tell which is larger.',
    },
  },
  incalca(v) {
    const linii = v.map((l, i) => dominantaLiniei(l, i))
    const nu = linii.indexOf(-1)
    if (nu >= 0) return abatere('naturaDominanta', nu + 1, scurt(Math.abs(v[nu][nu])), scurt(sumaCelorlalte(v[nu], nu)))
    const i = linii.indexOf(0)
    return i < 0 ? null : laLimita('naturaAproapeDominanta', i + 1, scurt(Math.abs(v[i][i])))
  },
  genereaza: ({ forma: [m, n] }, rnd) => dominanta(m, n, rnd),
  // `genereaza` cere de două ori mai mult decât definiția, ca iterația să conveargă repede
  oricare: ({ forma: [m, n] }, rnd) => cuDiagonalaDominanta(matrice(m, n, () => oarecare(rnd)), rnd),
}

export default natura

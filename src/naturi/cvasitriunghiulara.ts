// Matrice cvasi-superior triunghiulară: superior triunghiulară pe blocuri, cu blocuri diagonale de ordin 1 sau 2. Sub
// prima subdiagonală sunt zerouri, iar pe ea nu sunt două elemente nenule vecine.
import { abatere, intre, matrice, oarecare, type Abatere, type DefNatura } from './_comun'

export function verifica(S: number[][]): Abatere | null {
  for (let i = 0; i < S.length; i++) for (let j = 0; j < i - 1; j++) if (S[i][j] !== 0) return abatere('naturaCvasitriunghiulara', i + 1, j + 1, S[i][j])
  for (let i = 1; i + 1 < S.length; i++) if (S[i][i - 1] !== 0 && S[i + 1][i] !== 0) return abatere('naturaBlocMare', i + 1, i, i + 2)
  return null
}

const natura: DefNatura = {
  id: 'cvasitriunghiulara',
  tip: 'matrice',
  patrata: true,
  aleator: { ro: 'aleator: superior triunghiulară, în afară de un bloc diagonal 2 × 2 cu valori proprii întregi diferite, pus pe liniile k și k + 1 când k este dat', en: 'random: upper triangular, except for a 2 × 2 diagonal block with different integer eigenvalues, placed on rows k and k + 1 when k is given' },
  enunt: { ro: 'cvasi-superior triunghiulară', en: 'quasi-upper triangular' },
  notiune: 'forma_schur_reala',
  implica: [{ id: 'hessenberg' }],
  abateri: {
    naturaCvasitriunghiulara: {
      ro: '{0} nu este cvasi-superior triunghiulară: elementul ({1}, {2}) este {3}, iar sub prima subdiagonală trebuie să fie doar zerouri.',
      en: '{0} is not quasi-upper triangular: entry ({1}, {2}) is {3}, and below the first subdiagonal there must be only zeros.',
    },
    naturaBlocMare: {
      ro: '{0} nu este cvasi-superior triunghiulară: elementele ({1}, {2}) și ({3}, {1}), vecine pe prima subdiagonală, sunt amândouă nenule, deci un bloc diagonal are ordinul cel puțin 3.',
      en: '{0} is not quasi-upper triangular: entries ({1}, {2}) and ({3}, {1}), next to each other on the first subdiagonal, are both nonzero, so a diagonal block has order at least 3.',
    },
  },
  incalca: (S) => verifica(S),
  // Blocul este T diag(λ₁, λ₂) T⁻¹, cu T = [1 p; q 1 + pq] întreagă, de determinant 1, q ≠ 0 și λ₁ ≠ λ₂; se pune la linia din
  // `cu`, când ea este una permisă, altfel la întâmplare.
  genereaza({ forma: [n], cu: [k] }, rnd) {
    const S = matrice(n, n, (i, j) => (j >= i ? oarecare(rnd) : 0))
    if (n < 2) return S
    const r = typeof k === 'number' && Number.isInteger(k) && k >= 1 && k <= n - 1 ? k - 1 : intre(rnd, 0, n - 2)
    while (S[r + 1][r] === 0) {
      const p = intre(rnd, -1, 1)
      const q = rnd() < 0.5 ? -1 : 1
      const t = 1 + p * q
      const [unu, doi] = [oarecare(rnd), oarecare(rnd)]
      S[r][r] = unu * t - doi * p * q
      S[r][r + 1] = p * (doi - unu)
      S[r + 1][r] = q * t * (unu - doi)
      S[r + 1][r + 1] = doi * t - unu * p * q
    }
    return S
  },
  // orice blocuri, cu orice valori proprii
  oricare({ forma: [n] }, rnd) {
    const S = matrice(n, n, (i, j) => (j >= i ? oarecare(rnd) : 0))
    for (let i = 1; i < n; i++) if (i < 2 || S[i - 1][i - 2] === 0) S[i][i - 1] = rnd() < 0.5 ? oarecare(rnd) : 0
    return S
  },
}

export default natura

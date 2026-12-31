// Matrice simetrică și pozitiv semidefinită: xᵀAx ≥ 0 pentru orice x.
import { OGLINDA, abatere, asimetrie, intre, matrice, scurt, type DefNatura, type Rnd } from './_comun'

const forma2 = (A: number[][], x: number[]): number => A.reduce((s, l, i) => s + x[i] * l.reduce((t, a, j) => t + a * x[j], 0), 0)

// Un vector x cu xᵀAx < 0, sau null dacă nu există. Matricea S pornește de la A și se elimină simetric, cu
// cel mai mare element diagonal ca pivot; coloanele lui W țin schimbarea de variabilă, S = WᵀAW, deci
// s_jj = xᵀAx pentru x = coloana j a lui W. Un s_jj negativ este vectorul căutat. Dacă toate cele rămase sunt
// 0, dar un s_ij nu este, atunci w_i ∓ w_j dă -2|s_ij|. Altfel S rămas este 0, iar A este semidefinită.
function directieNegativa(A: number[][]): number[] | null {
  const n = A.length
  // sub acest prag un element rămas se socotește nul
  const prag = 1e-9 * Math.max(...A.flat().map(Math.abs))
  const S = A.map((l) => [...l])
  const W = matrice(n, n, (i, j) => (i === j ? 1 : 0))
  const col = (j: number) => W.map((l) => l[j])
  const ramase = new Set(S.keys())
  while (ramase.size) {
    const jos = [...ramase].find((j) => S[j][j] < -prag)
    if (jos !== undefined) return col(jos)
    const p = [...ramase].reduce((a, b) => (S[b][b] > S[a][a] ? b : a))
    if (S[p][p] <= prag) {
      for (const i of ramase) for (const j of ramase) if (Math.abs(S[i][j]) > prag && i !== j) return W.map((l) => l[i] - Math.sign(S[i][j]) * l[j])
      return null
    }
    ramase.delete(p)
    for (const j of ramase) {
      const mu = S[p][j] / S[p][p]
      for (const l of W) l[j] -= mu * l[p]
      for (const i of ramase) S[i][j] -= mu * S[i][p]
    }
  }
  return null
}

// BBᵀ, cu B întreagă, n × r
function gram(n: number, r: number, rnd: Rnd): number[][] {
  const B = matrice(n, r, () => intre(rnd, -2, 2))
  return B.map((l) => B.map((c) => l.reduce((s, x, k) => s + x * c[k], 0)))
}

const natura: DefNatura = {
  id: 'semidefinita',
  tip: 'matrice',
  patrata: true,
  aleator: { ro: 'aleator: A = BBᵀ cu B întreagă, n × (n - 1), deci pozitiv semidefinită și singulară', en: 'random: A = BBᵀ with an integer n × (n - 1) matrix B, hence positive semidefinite and singular' },
  enunt: { ro: 'simetrică și pozitiv semidefinită', en: 'symmetric and positive semidefinite' },
  notiune: 'semidefinita',
  implica: [{ id: 'simetrica' }],
  abateri: {
    naturaSemidefinita: { ro: '{0} nu este pozitiv semidefinită: pentru x = ({1}), xᵀ{0}x = {2}, care este sub 0.', en: '{0} is not positive semidefinite: for x = ({1}), xᵀ{0}x = {2}, which is below 0.' },
  },
  incalca(v) {
    const stramba = asimetrie(v, 'naturaNesimetrica')
    if (stramba) return stramba
    const x = directieNegativa(v)
    if (!x) return null
    // vectorul scris cu puține cifre trebuie să arate același lucru: valoarea se calculează pe el
    const rotunjit = x.map((e) => scurt(e, 4))
    const bun = forma2(v, rotunjit) < 0 ? rotunjit : x
    return abatere('naturaSemidefinita', bun.join(', '), scurt(forma2(v, bun)))
  },
  repara: OGLINDA,
  genereaza: ({ forma: [m, n] }, rnd) => gram(m, n - 1, rnd),
  // orice rang de la 0 la n, deci uneori și pozitiv definită
  oricare: ({ forma: [m, n] }, rnd) => gram(m, intre(rnd, 0, n), rnd),
}

export default natura

// Vectorul de pornire al metodei puterii inverse cu deplasare constantă: nenul, cu o componentă nenulă în subspațiul
// propriu al valorii proprii a lui A celei mai apropiate de μ. `cu` este [A, μ].
import { abatere, esteMatrice, laLimita, nenul, ori, pana, vectorNul, type Abatere, type DefNatura, type Valoare } from './_comun'
import { rangExact } from './_exact'

const norma = (v: number[]): number => Math.hypot(...v)
const peVector = (M: number[][], y: number[]): number[] => M.map((l) => l.reduce((s, x, j) => s + x * y[j], 0))

// inversa, prin eliminare Gauss-Jordan cu pivotare parțială; null la un pivot nul
function inversa(B: number[][]): number[][] | null {
  const n = B.length
  const T = B.map((l, i) => [...l, ...l.map((_, j) => (i === j ? 1 : 0))])
  for (let k = 0; k < n; k++) {
    let p = k
    for (let i = k + 1; i < n; i++) if (Math.abs(T[i][k]) > Math.abs(T[p][k])) p = i
    if (T[p][k] === 0) return null
    ;[T[k], T[p]] = [T[p], T[k]]
    T[k] = T[k].map((x) => x / T[k][k])
    for (let i = 0; i < n; i++) if (i !== k && T[i][k] !== 0) T[i] = T[i].map((x, j) => x - T[i][k] * T[k][j])
  }
  return T.map((l) => l.slice(n))
}

// Valoarea proprie λ a lui A cea mai apropiată de μ și proiectorul P pe subspațiul ei propriu, adus la norma 1. Puterile
// lui M = (μI − A)⁻¹, ridicată repetat la pătrat și adusă la norma 1, tind la P când λ este singura la distanța cea mai
// mică de μ și are destui vectori proprii. Altfel (o pereche complexă, două valori de o parte și de alta a lui μ, o
// valoare defectivă) șirul nu se stabilizează la un P cu MP = P/(μ − λ), iar răspunsul este null: nu este nimic de spus.
function ceaMaiApropiata(A: number[][], mu: number): { P: number[][]; lambda: number } | null {
  const M = inversa(A.map((l, i) => l.map((x, j) => (i === j ? mu : 0) - x)))
  const f = M && norma(M.flat())
  if (!M || !f || !Number.isFinite(f)) return null
  const unu = M.map((l) => l.map((x) => x / f))
  let P = unu
  for (let s = 0; s < 40; s++) {
    const patrat = ori(P, P)
    const g = norma(patrat.flat())
    if (g === 0) return null
    const nou = patrat.map((l) => l.map((x) => x / g))
    const mutare = Math.max(...nou.flatMap((l, i) => l.map((x, j) => Math.abs(x - P[i][j]))))
    P = nou
    if (s === 0 || mutare > 1e-12) continue
    // MP este P înmulțit cu 1/(μ − λ), aici împărțit la f
    const MP = ori(unu, P)
    const t = MP.flat().reduce((sum, x, k) => sum + x * P.flat()[k], 0)
    return MP.flat().every((x, k) => Math.abs(x - t * P.flat()[k]) <= 1e-9) ? { P, lambda: mu - 1 / (t * f) } : null
  }
  return null
}

// cât din y este în subspațiul căutat, față de y; null când nu este nimic de spus
function componenta(y: number[], A: Valoare | undefined, mu: Valoare | undefined): { parte: number; lambda: number; A: number[][] } | null {
  if (!esteMatrice(A) || typeof mu !== 'number' || A.length !== y.length || A.length !== A[0].length) return null
  const c = ceaMaiApropiata(A, mu)
  return c && { parte: norma(peVector(c.P, y)) / norma(y), lambda: c.lambda, A }
}

// O parte de cel mult 10⁻⁶ este nulă sau doar foarte mică. Când λ este exact un număr cu câteva cifre binare, se judecă
// exact: componenta este 0 dacă și numai dacă y este în imaginea lui A − λI, adică y nu îi mărește rangul.
function verifica(y: number[], A: Valoare | undefined, mu: Valoare | undefined): Abatere | null {
  const c = componenta(y, A, mu)
  if (!c || c.parte > 1e-6) return null
  const lambda = Math.round(c.lambda * 1024) / 1024
  const C = c.A.map((l, i) => l.map((x, j) => (i === j ? x - lambda : x)))
  const r = rangExact(C)
  const exact = Math.abs(lambda - c.lambda) <= 1e-6 * Math.max(1, Math.abs(lambda)) && r < y.length
  return exact && rangExact(C.map((l, i) => [...l, y[i]])) === r ? abatere('naturaPornireDeplasata') : laLimita('naturaAproapePornireDeplasata')
}

const natura: DefNatura = {
  id: 'pornireDeplasata',
  tip: 'vector',
  aleator: {
    ro: 'aleator: un vector nenul, cu o componentă nenulă în subspațiul propriu al valorii proprii a lui A celei mai apropiate de μ',
    en: 'random: a nonzero vector, with a nonzero part in the eigenspace of the eigenvalue of A closest to μ',
  },
  enunt: { ro: 'nenul, cu o componentă nenulă în subspațiul propriu al valorii proprii celei mai apropiate de μ', en: 'nonzero, with a nonzero part in the eigenspace of the eigenvalue closest to μ' },
  notiune: 'metoda_puterii_inverse',
  implica: [{ id: 'nenul' }],
  abateri: {
    naturaPornireDeplasata: {
      ro: '{0} nu are nicio componentă în subspațiul propriu al valorii proprii a lui A celei mai apropiate de μ. În calcul exact nu au nici vectorii (μI − A)⁻¹{0}, (μI − A)⁻²{0} și următorii, deci direcția lor nu tinde spre cea a unui vector propriu al acestei valori.',
      en: '{0} has no part in the eigenspace of the eigenvalue of A closest to μ. In exact arithmetic neither do the vectors (μI − A)⁻¹{0}, (μI − A)⁻²{0} and the next ones, so their direction does not tend to that of an eigenvector of this value.',
    },
    naturaAproapePornireDeplasata: {
      ro: 'Componenta lui {0} în subspațiul propriu al valorii proprii a lui A celei mai apropiate de μ este nulă sau foarte mică față de {0}. Dacă este nulă, în calcul exact direcția vectorilor (μI − A)⁻¹{0}, (μI − A)⁻²{0} și a următorilor nu tinde spre cea a unui vector propriu al acestei valori; dacă este doar foarte mică, primii dintre ei pot fi aproape de un vector propriu al altei valori.',
      en: 'The part of {0} in the eigenspace of the eigenvalue of A closest to μ is zero or very small compared with {0}. If it is zero, in exact arithmetic the direction of the vectors (μI − A)⁻¹{0}, (μI − A)⁻²{0} and the next ones does not tend to that of an eigenvector of this value; if it is only very small, the first of them may be close to an eigenvector of another value.',
    },
  },
  incalca: (v, { cu: [A, mu] }) => vectorNul(v) ?? verifica(v, A, mu),
  genereaza({ forma: [n], cu: [A, mu] }, rnd) {
    const m = esteMatrice(A) && A.length === A[0].length ? A.length : n
    // departe de vectorii fără componentă, ca iterația să nu se oprească lângă un vector propriu al altei valori
    return pana(
      () => nenul(m, rnd),
      (y) => (componenta(y, A, mu)?.parte ?? 1) >= 0.2,
      () => nenul(m, rnd),
    )
  },
  // orice componentă nenulă, oricât de mică
  oricare({ forma: [n], cu: [A, mu] }, rnd) {
    const m = esteMatrice(A) && A.length === A[0].length ? A.length : n
    return pana(
      () => nenul(m, rnd),
      (y) => !verifica(y, A, mu),
      () => nenul(m, rnd),
    )
  },
}

export default natura

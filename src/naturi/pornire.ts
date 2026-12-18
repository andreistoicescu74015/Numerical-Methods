// Vectorul de pornire al metodei puterii: nenul, cu o componenta pe vectorul propriu dominant al
// matricei `cu`.
import { abatere, esteMatrice, nenul, pana, vectorNul, type DefNatura } from './_comun'

// Directia vectorului propriu dominant al lui Aᵀ (cel "la stanga" al lui A), prin iteratiile
// metodei puterii; null cand sirul nu se stabilizeaza, de exemplu fara valoare proprie dominanta.
// Componenta unui vector y pe vectorul propriu dominant al lui A, γ₁ din cursul V, este zero
// exact cand y este perpendicular pe aceasta directie.
function stangaDominant(A: number[][]): number[] | null {
  const n = A.length
  let w = Array.from({ length: n }, (_, i) => 1 + (i + 1) / (n + 1))
  const norma = (v: number[]) => Math.sqrt(v.reduce((s, x) => s + x * x, 0))
  for (let k = 0; k < 5000; k++) {
    const z = Array.from({ length: n }, (_, j) => A.reduce((s, l, i) => s + l[j] * w[i], 0))
    const nz = norma(z)
    if (nz === 0) return null
    const nou = z.map((x) => x / nz)
    const cos = Math.abs(nou.reduce((s, x, i) => s + x * w[i], 0))
    // semnul se poate schimba la fiecare pas (valoare proprie negativa); directia conteaza
    w = nou
    // cos ajunge 1 in dubla precizie abia cand directia nu se mai misca deloc
    if (k > 20 && 1 - cos <= 1e-16) return w
  }
  return null
}

const natura: DefNatura = {
  id: 'pornire',
  tip: 'vector',
  aleator: { ro: 'aleator: un vector nenul cu o componentă pe vectorul propriu dominant al lui A', en: 'random: a nonzero vector with a component along the dominant eigenvector of A' },
  abateri: {
    naturaPornire: {
      ro: '{0} nu are componentă pe vectorul propriu dominant al lui A (în cursul V, γ₁ = 0): iterația nu se apropie de el.',
      en: '{0} has no component along the dominant eigenvector of A (in course V, γ₁ = 0): the iteration does not approach it.',
    },
  },
  incalca(v, { cu: [A] }) {
    const nul = vectorNul(v)
    if (nul) return nul
    if (esteMatrice(A) && A.length === v.length && A.length === A[0].length) {
      const w = stangaDominant(A)
      const ny = Math.sqrt(v.reduce((s, x) => s + x * x, 0))
      // componenta pe directia dominanta, raportata la ‖y‖; 1e-6 lasa loc erorii cu care se afla w
      if (w && Math.abs(w.reduce((s, x, i) => s + x * v[i], 0)) <= 1e-6 * ny) return abatere('naturaPornire')
    }
    return null
  },
  genereaza({ forma: [n], cu: [A] }, rnd) {
    if (!esteMatrice(A) || A.length !== A[0].length) return nenul(n, rnd)
    // departe de perpendiculara pe directia dominanta, ca iteratia sa nu porneasca aproape de alt vector propriu
    const w = stangaDominant(A)
    return pana(
      () => nenul(A.length, rnd),
      (y) => !w || Math.abs(w.reduce((s, x, i) => s + x * y[i], 0)) >= 0.2 * Math.sqrt(y.reduce((s, x) => s + x * x, 0)),
      () => nenul(A.length, rnd),
    )
  },
}

export default natura

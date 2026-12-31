// Vectorul de pornire al metodei puterii inverse: nenul. "aleator" il alege cu catul Rayleigh yᵀAy/yᵀy diferit de valorile
// proprii ale matricei `cu`: altfel μ ar nimeri una din prima, iar sistemul (μI − A) z = y ar fi singular.
import { esteMatrice, nenul, pana, rang, vectorNul, type DefNatura } from './_comun'

// Câtul este o valoare proprie exact când (yᵀy) A - (yᵀAy) I este singulară; la întregi se judecă fără împărțire.
function peValoareProprie(A: number[][], y: number[]): boolean {
  const Ay = A.map((l) => l.reduce((s, x, j) => s + x * y[j], 0))
  const [yy, yAy] = [y, Ay].map((v) => v.reduce((s, x, i) => s + x * y[i], 0))
  return rang(A.map((l, i) => l.map((x, j) => yy * x - (i === j ? yAy : 0)))) < A.length
}

const natura: DefNatura = {
  id: 'pornireInversa',
  tip: 'vector',
  aleator: { ro: 'aleator: un vector nenul al cărui cât Rayleigh yᵀAy/yᵀy nu este, când se poate, o valoare proprie a lui A', en: 'random: a nonzero vector whose Rayleigh quotient yᵀAy/yᵀy is not, when possible, an eigenvalue of A' },
  enunt: { ro: 'nenul', en: 'nonzero' },
  implica: [{ id: 'nenul' }],
  incalca: (v) => vectorNul(v),
  genereaza({ forma: [n], cu: [A] }, rnd) {
    if (!esteMatrice(A) || A.length !== A[0].length) return nenul(n, rnd)
    // la I, de exemplu, orice cât este o valoare proprie
    return pana(
      () => nenul(A.length, rnd),
      (y) => !peValoareProprie(A, y),
      () => nenul(A.length, rnd),
    )
  },
  oricare: ({ forma: [n] }, rnd) => nenul(n, rnd),
}

export default natura

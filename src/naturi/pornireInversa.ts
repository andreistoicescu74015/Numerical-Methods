// Vectorul de pornire al metodei puterii inverse: nenul. "aleator" il alege cu catul Rayleigh
// yᵀAy/yᵀy neintreg, ca μ sa nu nimereasca din prima o valoare proprie intreaga a matricei `cu`.
import { esteMatrice, nenul, oarecare, pana, vectorNul, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'pornireInversa',
  tip: 'vector',
  aleator: { ro: 'aleator: un vector nenul al cărui cât Rayleigh yᵀAy/yᵀy nu este o valoare proprie exactă a lui A', en: 'random: a nonzero vector whose Rayleigh quotient yᵀAy/yᵀy is not an exact eigenvalue of A' },
  enunt: { ro: 'nenul', en: 'nonzero' },
  implica: [{ id: 'nenul' }],
  incalca: (v) => vectorNul(v),
  genereaza({ forma: [n], cu: [A] }, rnd) {
    // fara o matrice patrata `cu`: intregi intre -5 si 5
    if (!esteMatrice(A) || A.length !== A[0].length) return Array.from({ length: n }, () => oarecare(rnd))
    // matricele generate pentru metoda puterii inverse au valori proprii intregi: un cat Rayleigh
    // neintreg tine primul sistem (μI − A) z = y departe de singularitate
    const rayleigh = (y: number[]) => {
      const Ay = A.map((l) => l.reduce((s, e, j) => s + e * y[j], 0))
      return y.reduce((s, e, i) => s + e * Ay[i], 0) / y.reduce((s, e) => s + e * e, 0)
    }
    return pana(
      () => nenul(A.length, rnd),
      (y) => Math.abs(rayleigh(y) - Math.round(rayleigh(y))) > 1e-9,
      () => nenul(A.length, rnd),
    )
  },
  oricare: ({ forma: [n] }, rnd) => nenul(n, rnd),
}

export default natura

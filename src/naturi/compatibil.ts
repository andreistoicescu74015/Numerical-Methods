// Vector nenul b pentru care Ax = b are solutie; A este intrarea `cu`.
import { abatere, esteMatrice, intre, nenul, pana, rang, vectorNul, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'compatibil',
  tip: 'vector',
  aleator: { ro: 'aleator: b = Ax pentru un x întreg, deci sistemul este compatibil', en: 'random: b = Ax for an integer x, so the system is consistent' },
  enunt: { ro: 'nenul, pentru care Ax = b are soluție', en: 'nonzero, for which Ax = b has a solution' },
  notiune: 'existenta_unicitate',
  implica: [{ id: 'nenul' }],
  abateri: {
    naturaCompatibil: {
      ro: 'Sistemul nu este compatibil: niciun x nu dă Ax = {0}, deci reziduul nu poate ajunge la 0.',
      en: 'The system is not consistent: no x gives Ax = {0}, so the residual cannot reach 0.',
    },
  },
  incalca(v, { cu: [A] }) {
    const nul = vectorNul(v)
    if (nul) return nul
    // un termen liber de alta lungime decat numarul de linii e semnalat de interpretor
    if (esteMatrice(A) && A.length === v.length && rang(A.map((l, i) => [...l, v[i]])) !== rang(A)) return abatere('naturaCompatibil')
    return null
  },
  genereaza({ forma: [n], cu: [A] }, rnd) {
    if (!esteMatrice(A)) return nenul(n, rnd)
    const peA = (x: number[]) => A.map((l) => l.reduce((s, e, j) => s + e * x[j], 0))
    // b = A x pentru un x cu intregi mici
    return pana(
      () => peA(Array.from({ length: A[0].length }, () => intre(rnd, -3, 3))),
      (b) => b.some((e) => e !== 0),
      () => nenul(A.length, rnd),
    )
  },
}

export default natura

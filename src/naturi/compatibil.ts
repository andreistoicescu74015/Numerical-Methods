// Vector nenul b pentru care Ax = b are solutie; A este intrarea `cu`.
import { ROTUNJIRI, abatere, esteMatrice, intre, intregi, judecaRang, laLimita, nenul, pana, rang, rangCuPrag, vectorNul, type Abatere, type DefNatura } from './_comun'

const mare = (v: number[]): number => Math.max(...v.map(Math.abs))

// Sistemul are soluție exact când [A | b] are același rang ca A. Asta nu ține de mărimea lui b, deci, când elementele
// nu sunt toate întregi, b se aduce întâi la mărimea lui A: altfel pragul s-ar lua după cel mai mare dintre ei. Un b la
// câteva rotunjiri de unul cu soluție este primit, pentru că nici b = Ax calculat nu iese mai exact; de acolo până la
// prag, răspunsul este la limită.
function verifica(A: number[][], b: number[]): Abatere | null {
  const cu = (f: number) => A.map((l, i) => [...l, b[i] * f])
  const { r, sigur } = judecaRang(A)
  if (intregi(cu(1))) return rang(cu(1)) <= r ? null : abatere('naturaCompatibil')
  const Ab = cu((mare(A.flat()) || 1) / mare(b))
  const rangAb = (parte: number) => rangCuPrag(Ab, parte * mare(Ab.flat()))
  if (rangAb(100 * ROTUNJIRI) <= r) return null
  // fără rangul sigur al lui A, sistemul poate avea soluție: doar o matrice foarte apropiată sigur nu o are
  return sigur && rangAb(1e-9) > r ? abatere('naturaCompatibil') : laLimita('naturaAproapeIncompatibil')
}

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
    naturaAproapeIncompatibil: {
      ro: 'Sistemul Ax = {0} este incompatibil sau foarte aproape de unul incompatibil: ajunge ca elementele lui A să se schimbe cu cel mult 10⁻⁹ din cel mai mare modul al unui element al ei ca niciun x să nu mai dea Ax = {0}.',
      en: 'The system Ax = {0} is inconsistent or very close to an inconsistent one: changing the entries of A by at most 10⁻⁹ of the largest absolute value of an entry is enough for no x to give Ax = {0}.',
    },
  },
  incalca(v, { cu: [A] }) {
    const nul = vectorNul(v)
    if (nul) return nul
    // un termen liber de alta lungime decat numarul de linii e semnalat de interpretor
    return esteMatrice(A) && A.length === v.length ? verifica(A, v) : null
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

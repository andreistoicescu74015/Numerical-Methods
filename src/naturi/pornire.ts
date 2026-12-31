// Vectorul de pornire al metodei puterii: nenul, cu o componenta nenula in subspatiul propriu al valorii
// proprii dominante a matricei `cu`.
import { abatere, esteMatrice, laLimita, nenul, ori, pana, vectorNul, type Abatere, type DefNatura } from './_comun'
import { faraComponentaDominanta } from './_spectru'
import { verifica as faraValoareDominanta } from './cuValoareDominanta'

const norma = (v: number[]): number => Math.hypot(...v)

// Cât de mare este, față de y, componenta lui pentru valoarea proprie dominantă a lui A: ‖My‖ / (‖M‖ ‖y‖), cu M = Aᵏ,
// k = 2¹⁴, adusă la norma 1 la fiecare ridicare la pătrat. M tinde la proiecția pe subspațiul propriu al acestei valori
// (înmulțită cu un număr), oricât s-ar repeta ea. Când îi lipsesc vectori proprii, M tinde la o matrice cu urma 0, iar
// numărul nu mai spune nimic: se întoarce 1.
function parteDominanta(A: number[][]): (y: number[]) => number {
  let M = A
  for (let s = 0; s <= 14; s++) {
    if (s) M = ori(M, M)
    const nm = norma(M.flat())
    if (nm === 0) return () => 1
    M = M.map((l) => l.map((x) => x / nm))
  }
  if (Math.abs(M.reduce((s, l, i) => s + l[i], 0)) < 1e-5) return () => 1
  return (y) => norma(M.map((l) => l.reduce((s, x, i) => s + x * y[i], 0))) / norma(y)
}

// De ce nu are y componenta cerută. Când A sigur nu are o valoare proprie dominantă, nu este nimic de spus; când este la
// limită, ca aproape orice matrice cu zecimale la care ea se repetă, judecata exactă nu se poate face, dar măsura da.
function verifica(A: number[][], y: number[]): Abatere | null {
  const fara = faraValoareDominanta(A)
  if (fara && !fara.laLimita) return null
  if (!fara && faraComponentaDominanta(A, y)) return abatere('naturaPornire')
  return parteDominanta(A)(y) <= 1e-6 ? laLimita('naturaAproapePornire') : null
}

const natura: DefNatura = {
  id: 'pornire',
  tip: 'vector',
  aleator: {
    ro: 'aleator: un vector nenul, cu o componentă nenulă în subspațiul propriu al valorii proprii dominante a lui A',
    en: 'random: a nonzero vector, with a nonzero part in the eigenspace of the dominant eigenvalue of A',
  },
  enunt: { ro: 'nenul, cu o componentă nenulă în subspațiul propriu al valorii proprii dominante', en: 'nonzero, with a nonzero part in the eigenspace of the dominant eigenvalue' },
  notiune: 'metoda_puterii',
  implica: [{ id: 'nenul' }],
  abateri: {
    naturaPornire: {
      ro: '{0} nu are nicio componentă în subspațiul propriu al valorii proprii dominante a lui A. În calcul exact, nici A{0}, A²{0} și următoarele nu au, deci direcția lor nu tinde spre cea a unui vector propriu al acestei valori.',
      en: '{0} has no part in the eigenspace of the dominant eigenvalue of A. In exact arithmetic neither do A{0}, A²{0} and the next ones, so their direction does not tend to that of an eigenvector of this value.',
    },
    naturaAproapePornire: {
      ro: 'Componenta lui {0} în subspațiul propriu al valorii proprii dominante a lui A este nulă sau foarte mică față de {0}. Dacă este nulă, în calcul exact direcția lui A{0}, A²{0} și a următoarelor nu tinde spre cea a unui vector propriu al acestei valori; dacă este doar foarte mică, poate fi nevoie de multe înmulțiri cu A până când direcția se apropie.',
      en: 'The part of {0} in the eigenspace of the dominant eigenvalue of A is zero or very small compared with {0}. If it is zero, in exact arithmetic the direction of A{0}, A²{0} and the next ones does not tend to that of an eigenvector of this value; if it is only very small, many multiplications by A may be needed before the direction gets close.',
    },
  },
  incalca(v, { cu: [A] }) {
    const nul = vectorNul(v)
    if (nul) return nul
    return esteMatrice(A) && A.length === v.length && A.length === A[0].length ? verifica(A, v) : null
  },
  genereaza({ forma: [n], cu: [A] }, rnd) {
    if (!esteMatrice(A) || A.length !== A[0].length) return nenul(n, rnd)
    // departe de vectorii fără componentă, ca iterația să nu pornească aproape de un vector propriu al altei valori
    const parte = parteDominanta(A)
    return pana(
      () => nenul(A.length, rnd),
      (y) => parte(y) >= 0.2 && !verifica(A, y),
      () => nenul(A.length, rnd),
    )
  },
  // orice componentă nenulă, oricât de mică
  oricare({ forma: [n], cu: [A] }, rnd) {
    if (!esteMatrice(A) || A.length !== A[0].length) return nenul(n, rnd)
    return pana(
      () => nenul(A.length, rnd),
      (y) => !verifica(A, y),
      () => nenul(A.length, rnd),
    )
  },
}

export default natura

// Vectorul de pornire al metodei puterii: nenul, cu o componenta nenula in subspatiul propriu al valorii
// proprii dominante a matricei `cu`.
import { abatere, esteMatrice, nenul, pana, vectorNul, type DefNatura } from './_comun'

// Directia vectorului propriu dominant al lui Aᵀ (cel "la stanga" al lui A), prin iteratiile
// metodei puterii; null cand sirul nu se stabilizeaza, de exemplu fara valoare proprie dominanta.
// Componenta unui vector y pe vectorul propriu dominant al lui A, γ₁ din cursul V, este zero
// exact cand y este perpendicular pe aceasta directie.
function stangaDominant(A: number[][]): number[] | null {
  const n = A.length
  // Iteratia ajunge la directia dominanta doar daca pornirea ei nu este perpendiculara pe vectorul
  // propriu dominant la dreapta. Una cu componente rationale poate fi: (7, 8, 9, 10, 11) este
  // perpendiculara pe (-1, 1, 0, 1, -1). Numerele e^(i/(n+1)) nu sunt legate prin nicio relatie
  // liniara cu coeficienti algebrici (teorema Lindemann-Weierstrass), iar un vector propriu al unei
  // matrice cu elemente rationale se poate scrie cu componente algebrice, deci niciunul nu este
  // perpendicular pe ea.
  let w = Array.from({ length: n }, (_, i) => Math.exp((i + 1) / (n + 1)))
  const norma = (v: number[]) => Math.sqrt(v.reduce((s, x) => s + x * x, 0))
  let mutare = Infinity
  for (let k = 0; k < 5000; k++) {
    const z = Array.from({ length: n }, (_, j) => A.reduce((s, l, i) => s + l[j] * w[i], 0))
    const nz = norma(z)
    if (nz === 0) return null
    const nou = z.map((x) => x / nz)
    // semnul se poate schimba la fiecare pas (valoare proprie negativa); directia conteaza
    const semn = nou.reduce((s, x, i) => s + x * w[i], 0) < 0 ? -1 : 1
    // Cat s-a mutat directia: cea mai mare diferenta intre componente, de marimea unghiului θ.
    // 1 - cos θ ≈ θ²/2 nu vede un unghi sub 10⁻⁸ si, din rotunjiri, poate ramane 10⁻¹⁶ si cand
    // directia sta pe loc.
    mutare = Math.max(...nou.map((x, i) => Math.abs(x - semn * w[i])))
    w = nou
    if (k > 20 && mutare <= 1e-13) return w
  }
  // Cu valori proprii apropiate si elemente mari, rotunjirile tin mutarea peste 10⁻¹³ si dupa ce
  // directia s-a asezat (7·10⁻¹³ pe o matrice de ordin 6 cu valorile proprii 21, 20 si -20). Dupa
  // toate iteratiile, o mutare sub 10⁻¹⁰ arata tot o directie gasita.
  return mutare <= 1e-10 ? w : null
}

// componenta lui y pe direcția w, de normă 1, raportată la ‖y‖
const componenta = (w: number[], y: number[]): number => Math.abs(w.reduce((s, x, i) => s + x * y[i], 0)) / Math.sqrt(y.reduce((s, x) => s + x * x, 0))
// sub acest prag componenta se socotește nulă; el lasă loc erorii cu care se află w
const NULA = 1e-6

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
  },
  incalca(v, { cu: [A] }) {
    const nul = vectorNul(v)
    if (nul) return nul
    if (esteMatrice(A) && A.length === v.length && A.length === A[0].length) {
      const w = stangaDominant(A)
      if (w && componenta(w, v) <= NULA) return abatere('naturaPornire')
    }
    return null
  },
  genereaza({ forma: [n], cu: [A] }, rnd) {
    if (!esteMatrice(A) || A.length !== A[0].length) return nenul(n, rnd)
    // departe de perpendiculara pe directia dominanta, ca iteratia sa nu porneasca aproape de alt vector propriu
    const w = stangaDominant(A)
    return pana(
      () => nenul(A.length, rnd),
      (y) => !w || componenta(w, y) >= 0.2,
      () => nenul(A.length, rnd),
    )
  },
  // orice componentă nenulă, oricât de mică
  oricare({ forma: [n], cu: [A] }, rnd) {
    if (!esteMatrice(A) || A.length !== A[0].length) return nenul(n, rnd)
    const w = stangaDominant(A)
    return pana(
      () => nenul(A.length, rnd),
      (y) => !w || componenta(w, y) > NULA,
      () => nenul(A.length, rnd),
    )
  },
}

export default natura

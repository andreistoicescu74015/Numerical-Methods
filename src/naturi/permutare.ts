// Matrice de permutare: liniile matricei unitate, în altă ordine. Pe fiecare linie și pe fiecare coloană
// are un singur 1, iar restul sunt 0.
import { abatere, intre, matrice, pana, type DefNatura, type Rnd } from './_comun'

// ordinea liniilor, amestecată (Fisher-Yates)
function ordine(n: number, rnd: Rnd): number[] {
  const p = Array.from({ length: n }, (_, i) => i)
  for (let i = n - 1; i > 0; i--) {
    const j = intre(rnd, 0, i)
    ;[p[i], p[j]] = [p[j], p[i]]
  }
  return p
}

const natura: DefNatura = {
  id: 'permutare',
  tip: 'matrice',
  patrata: true,
  aleator: { ro: 'aleator: liniile matricei unitate, amestecate', en: 'random: the rows of the identity matrix, shuffled' },
  meniu: { ordine: 125, titlu: { ro: 'de permutare', en: 'permutation' } },
  enunt: { ro: 'matrice de permutare', en: 'a permutation matrix' },
  notiune: 'permutare_elementara',
  // pe fiecare linie este un singur 1, deci vectorul cu toate componentele 1 este propriu, pentru valoarea 1
  implica: [{ id: 'ortogonala' }, { id: 'cuValoareReala' }],
  abateri: {
    naturaPermutareElement: { ro: '{0} nu este o matrice de permutare: elementul ({1}, {2}) este {3}, nu 0 sau 1.', en: '{0} is not a permutation matrix: entry ({1}, {2}) is {3}, not 0 or 1.' },
    naturaPermutareLinie: { ro: '{0} nu este o matrice de permutare: linia {1} are {2|element|elemente} egale cu 1, nu unul singur.', en: '{0} is not a permutation matrix: row {1} has {2|entry|entries} equal to 1, not exactly one.' },
    naturaPermutareColoana: { ro: '{0} nu este o matrice de permutare: coloana {1} are {2|element|elemente} egale cu 1, nu unul singur.', en: '{0} is not a permutation matrix: column {1} has {2|entry|entries} equal to 1, not exactly one.' },
  },
  incalca(v) {
    for (let i = 0; i < v.length; i++) for (let j = 0; j < v.length; j++) if (v[i][j] !== 0 && v[i][j] !== 1) return abatere('naturaPermutareElement', i + 1, j + 1, v[i][j])
    const peLinii = v.map((l) => l.reduce((s, x) => s + x, 0))
    const peColoane = v.map((_, j) => v.reduce((s, l) => s + l[j], 0))
    const i = peLinii.findIndex((s) => s !== 1)
    if (i >= 0) return abatere('naturaPermutareLinie', i + 1, peLinii[i])
    const j = peColoane.findIndex((s) => s !== 1)
    return j < 0 ? null : abatere('naturaPermutareColoana', j + 1, peColoane[j])
  },
  // de la n = 2, alta decât matricea unitate, ca permutarea să se vadă
  genereaza({ forma: [m, n] }, rnd) {
    const p = pana(
      () => ordine(n, rnd),
      (x) => n < 2 || x.some((e, i) => e !== i),
      () => Array.from({ length: n }, (_, i) => (i + 1) % n),
    )
    return matrice(m, n, (i, j) => (p[i] === j ? 1 : 0))
  },
  oricare({ forma: [m, n] }, rnd) {
    const p = ordine(n, rnd)
    return matrice(m, n, (i, j) => (p[i] === j ? 1 : 0))
  },
}

export default natura

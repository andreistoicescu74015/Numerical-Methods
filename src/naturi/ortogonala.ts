// Tipul din meniu: matrice ortogonală.
import { ROTUNJIRI, abatere, intre, laLimita, matrice, nenul, scurt, semn, type Abatere, type DefNatura, type Rnd } from './_comun'

// O matrice ortogonală cu zecimale scurte: rotații cu cosinusul și sinusul 0.6 și 0.8, în oricare ordine, pe perechi de
// linii aflate la distanța 1, apoi 2, 4, ..., ca fiecare linie să se combine cu cât mai multe altele; una din cinci
// lipsește, deci rămân și zerouri. Apoi liniile permutate și cu semne schimbate. Fiecare factor este ortogonal, deci și
// produsul.
function ortogonala(n: number, rnd: Rnd): number[][] {
  const Q = matrice(n, n, (i, j) => (i === j ? 1 : 0))
  // fiecare rând de rotații adaugă o zecimală; rotunjirea la atâtea scoate zgomotul de la înmulțiri
  let zece = 1
  for (let pas = 1; pas < n; pas *= 2) {
    zece *= 10
    for (let i = 0; i + pas < n; i++) {
      if (i & pas || rnd() < 0.2) continue
      const [c, s] = rnd() < 0.5 ? [0.6, 0.8] : [0.8, 0.6]
      const [sus, jos] = [Q[i], Q[i + pas]]
      Q[i] = sus.map((x, k) => c * x - s * jos[k])
      Q[i + pas] = jos.map((x, k) => s * sus[k] + c * x)
    }
  }
  const linii = Array.from({ length: n }, (_, i) => i)
  for (let i = n - 1; i > 0; i--) {
    const j = intre(rnd, 0, i)
    ;[linii[i], linii[j]] = [linii[j], linii[i]]
  }
  return linii.map((i) => {
    const s = semn(rnd)
    return Q[i].map((x) => Math.round(s * x * zece) / zece + 0)
  })
}

// QᵀQ = I, element cu element. Elementele unei matrice ortogonale nu se pot păstra toate exact, deci o abatere de
// mărimea rotunjirilor, cât lasă și 15 zecimale, este un da; de acolo până la 10⁻⁹ răspunsul este la limită.
export function verifica(v: number[][]): Abatere | null {
  const n = v[0].length
  let limita = false
  for (let j = 0; j < n; j++)
    for (let i = 0; i <= j; i++) {
      const s = v.reduce((t, l) => t + l[i] * l[j], 0)
      const diferenta = Math.abs(s - (i === j ? 1 : 0))
      if (diferenta > n * ROTUNJIRI) limita = true
      if (diferenta <= 1e-9) continue
      if (i < j) return abatere('naturaColoaneOblice', i + 1, j + 1, scurt(s))
      // o normă foarte aproape de 1 s-ar scrie tot 1 cu șase cifre
      const norma = Math.sqrt(s)
      return abatere('naturaColoanaNorma', j + 1, scurt(norma, scurt(norma) === 1 ? 12 : 6))
    }
  return limita ? laLimita('naturaAproapeOrtogonala') : null
}

const natura: DefNatura = {
  id: 'ortogonala',
  tip: 'matrice',
  patrata: true,
  aleator: { ro: 'aleator: un produs de rotații cu cosinusul și sinusul 0.6 și 0.8, cu liniile amestecate și unele cu semnul schimbat', en: 'random: a product of rotations with cosine and sine 0.6 and 0.8, with the rows shuffled and some of them with the sign changed' },
  meniu: { ordine: 120, titlu: { ro: 'ortogonală', en: 'orthogonal' } },
  notiune: 'ortogonala',
  implica: [{ id: 'nesingulara' }],
  abateri: {
    naturaColoanaNorma: { ro: '{0} nu este ortogonală: coloana {1} are norma {2}, nu 1.', en: '{0} is not orthogonal: column {1} has norm {2}, not 1.' },
    naturaColoaneOblice: {
      ro: '{0} nu este ortogonală: coloanele {1} și {2} nu sunt perpendiculare, produsul lor scalar este {3}, nu 0.',
      en: '{0} is not orthogonal: columns {1} and {2} are not perpendicular, their dot product is {3}, not 0.',
    },
    naturaAproapeOrtogonala: {
      ro: '{0} este ortogonală sau foarte aproape de una ortogonală: elementele lui {0}ᵀ{0} diferă de cele ale lui I cu cel mult 10⁻⁹, dar mai mult decât o pot face rotunjirile din dublă precizie. Așa iese, de exemplu, o matrice ortogonală scrisă cu prea puține zecimale.',
      en: '{0} is orthogonal or very close to an orthogonal matrix: the entries of {0}ᵀ{0} differ from those of I by at most 10⁻⁹, but by more than rounding in double precision can explain. This is what comes out, for example, when an orthogonal matrix is written with too few decimals.',
    },
  },
  incalca: verifica,
  genereaza: ({ forma: [, n] }, rnd) => ortogonala(n, rnd),
  // un produs de cel mult n reflectori I - 2uuᵀ/uᵀu: orice matrice ortogonală se poate scrie așa
  oricare({ forma: [m, n] }, rnd) {
    let Q = matrice(m, n, (i, j) => (i === j ? 1 : 0))
    for (let k = intre(rnd, 0, n); k > 0; k--) {
      const u = nenul(n, rnd)
      const beta = u.reduce((s, x) => s + x * x, 0) / 2
      const uQ = Q[0].map((_, j) => Q.reduce((s, l, i) => s + u[i] * l[j], 0) / beta)
      Q = Q.map((l, i) => l.map((x, j) => x - u[i] * uQ[j]))
    }
    return Q
  },
}

export default natura

// Tipul din meniu: matrice ortogonală.
import { ROTUNJIRI, abatere, intre, laLimita, matrice, nenul, scurt, semn, type DefNatura, type Rnd } from './_comun'

// O matrice ortogonala cu zecimale scurte: rotatii cu cos = 0.6 si sin = 0.8 pe doua perechi de
// linii, apoi liniile permutate si cu semne schimbate. Fiecare factor este ortogonal, deci si produsul.
function ortogonala(n: number, rnd: Rnd): number[][] {
  let Q = matrice(n, n, (i, j) => (i === j ? 1 : 0))
  for (let t = 0; t < Math.min(2, n - 1); t++) {
    const i = intre(rnd, 0, n - 2)
    const j = intre(rnd, i + 1, n - 1)
    const V = Q
    Q = V.map((l, a) => (a === i ? l.map((x, c) => 0.6 * x - 0.8 * V[j][c]) : a === j ? l.map((x, c) => 0.8 * V[i][c] + 0.6 * x) : l))
  }
  const linii = Array.from({ length: n }, (_, i) => i)
  for (let i = n - 1; i > 0; i--) {
    const j = intre(rnd, 0, i)
    ;[linii[i], linii[j]] = [linii[j], linii[i]]
  }
  // produsele lui 0.6 si 0.8 au cel mult patru zecimale; rotunjirea scoate zgomotul de la inmultiri
  return linii.map((i) => {
    const s = semn(rnd)
    return Q[i].map((x) => Math.round(s * x * 1e4) / 1e4 + 0)
  })
}

const natura: DefNatura = {
  id: 'ortogonala',
  tip: 'matrice',
  patrata: true,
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
  // QᵀQ = I, element cu element. Elementele unei matrice ortogonale nu se pot păstra toate exact, deci o abatere de
  // mărimea rotunjirilor, cât lasă și 15 zecimale, este un da; de acolo până la 10⁻⁹ răspunsul este la limită.
  incalca(v) {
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
  },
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

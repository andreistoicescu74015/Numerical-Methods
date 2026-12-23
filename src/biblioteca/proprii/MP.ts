import { diferenta, matvec, norma2 } from '../../motor/numeric'
import { vectorDin } from '../../motor/valori'
import { matrice, PRAG, valoareDominanta, vector } from '../../motor/verificare'
import { dif, MAXITER } from '../comun'
import * as gen from '../generatoare'
import type { Algoritm } from '../tipuri'

const alg: Algoritm = {
  id: 'MP',
  capitol: 'proprii',
  grup: 'putere',
  ordine: 10,
  fel: 'iterativ',
  notiuni: ['valoare_proprie', 'norma', 'produs_scalar', 'metoda_puterii', 'criteriu_oprire'],
  titlu: { ro: 'MP, metoda puterii', en: 'MP, power method' },
  nume: { ro: 'MP', en: 'MP' },
  descriere: {
    ro: 'Găsește un vector propriu al valorii proprii dominante, cea cu modulul cel mai mare. Vectorul y se înmulțește repetat cu A și se normează, y ← Ay / ‖Ay‖, iar direcția lui se apropie de cea a vectorului propriu. Iterația se oprește când doi vectori consecutivi au practic aceeași direcție: e = |1 − |zᵀy|| scade sub tol.',
    en: 'Finds an eigenvector of the dominant eigenvalue, the one with the largest absolute value. The vector y is repeatedly multiplied by A and normalized, y ← Ay / ‖Ay‖, and its direction approaches that of the eigenvector. The iteration stops when two consecutive vectors have practically the same direction: e = |1 − |zᵀy|| drops below tol.',
  },
  origine: 'slide',
  curs: {
    ro: 'Curs V, slide-ul "Metoda puterii", Algoritm MP, rând cu rând. Pe slide y se alege aleator; aici este o intrare, ca rularea să se poată repeta. Slide-ul scrie "tol > 1"; cum e pornește de la 1, bucla nu s-ar executa niciodată, deci toleranța trebuie să fie sub 1. Testul i > maxiter, luat de pe slide, lasă să treacă maxiter + 1 iterații. Exemplul este matricea companion de pe slide-ul "Exemple numerice MP/MPI", cu y⁰ = e₁ și toleranța 10⁻¹⁵ ca acolo: valorile proprii sunt 3, −1 ± i și 1, raportul |λ₂/λ₁| = √2/3 ≈ 0.47, iar metoda ajunge sub toleranță după 23 de iterații, ca în graficul de pe slide; pentru imaginea din planul vectorilor se poate reveni la ordinul 2.',
    en: 'Course V, slide "Metoda puterii", Algorithm MP, line by line. On the slide y is chosen at random; here it is an input, so that the run can be repeated. The slide writes "tol > 1"; since e starts from 1, the loop would never run, so the tolerance has to be below 1. The test i > maxiter, taken from the slide, lets maxiter + 1 iterations through. The example is the companion matrix on the slide "Exemple numerice MP/MPI", with y⁰ = e₁ and the tolerance 10⁻¹⁵ as there: the eigenvalues are 3, −1 ± i and 1, the ratio |λ₂/λ₁| = √2/3 ≈ 0.47, and the method gets below the tolerance after 23 iterations, as in the chart on the slide; for the picture in the plane of the vectors one can go back to order 2.',
  },
  cost: { ro: '≈ 2n² flopi pe iterație', en: '≈ 2n² flops per iteration' },
  estimare: (x) => 2 * x.iteratii * x.forme.A[0] ** 2,
  forma: 'y^{(k)} = \\dfrac{A\\, y^{(k-1)}}{\\|A\\, y^{(k-1)}\\|}, \\qquad e_k = \\left|1 - |(y^{(k)})^T y^{(k-1)}|\\right|',
  etape: [
    { linii: [1, 1], tex: 'y \\leftarrow y / \\|y\\|', text: { ro: 'vectorul de pornire se normează', en: 'the starting vector is normalized' } },
    {
      linii: [4, 5],
      tex: 'z = \\dfrac{A y}{\\|A y\\|}',
      text: { ro: 'o iterație: un produs matrice-vector și o normare', en: 'one iteration: a matrix-vector product and a normalization' },
    },
    {
      linii: [6, 6],
      tex: 'e = \\bigl|1 - |z^T y|\\bigr|',
      text: {
        ro: 'z și y au norma 1, deci zᵀy este cosinusul unghiului dintre ei; e arată cât s-a mai schimbat direcția',
        en: 'z and y have norm 1, so zᵀy is the cosine of the angle between them; e shows how much the direction still changed',
      },
    },
  ],
  practic: {
    ro: 'Ipotezele din curs (slide-ul "Metoda puterii"): A are o valoare proprie dominantă, |λ₁| > |λ₂| ≥ ... ≥ |λₙ|; vectorii proprii x₁, ..., xₙ formează o bază, deci y⁰ = Σ γᵢxᵢ; iar vectorul de pornire are γ₁ ≠ 0, adică o componentă nenulă pe direcția vectorului propriu dominant (un vector aleator o are, generic). Viteza de convergență este dată de raportul |λ₂/λ₁|: cu cât este mai mic, cu atât metoda este mai rapidă; fără valoare proprie dominantă, șirul poate să nu conveargă. Algoritmul MP de pe slide calculează doar vectorul propriu; valoarea proprie se obține apoi din câtul Rayleigh λ = yᵀAy (y având norma 1), cel pe care cursul îl folosește ca deplasare în metoda puterii inverse (MPI). Testul măsoară unghiul θ dintre doi vectori consecutivi: e = 1 − |cos θ|, care este 0 exact când cei doi vectori au aceeași direcție. Cursul notează că metoda este eficientă pentru matrice cu multe zerouri, pentru că o iterație este un singur produs matrice-vector.',
    en: 'The hypotheses of the course (slide "Metoda puterii"): A has a dominant eigenvalue, |λ₁| > |λ₂| ≥ ... ≥ |λₙ|; the eigenvectors x₁, ..., xₙ form a basis, so y⁰ = Σ γᵢxᵢ; and the starting vector has γ₁ ≠ 0, that is a nonzero component along the dominant eigenvector (a random vector generically has one). The speed of convergence is given by the ratio |λ₂/λ₁|: the smaller it is, the faster the method; without a dominant eigenvalue the sequence may not converge. Algorithm MP on the slide computes only the eigenvector; the eigenvalue is then obtained from the Rayleigh quotient λ = yᵀAy (y having norm 1), the one the course uses as the shift in the inverse power method (MPI). The test measures the angle θ between two consecutive vectors: e = 1 − |cos θ|, which is 0 exactly when the two vectors have the same direction. The course notes that the method is efficient for matrices with many zeros, because one iteration is a single matrix-vector product.',
  },
  iesiri: ['y', 'i'],
  numpy: [
    'lam = {y} @ A @ {y}',
    'print("lambda = y^T A y =", lam)',
    'val = np.linalg.eigvals(A)',
    'print("np.linalg.eigvals(A) =", val)',
    dif('abs(lam)', 'np.max(np.abs(val))'),
  ],
  sursa: `y ← y / ‖y‖; i ← 0; e ← 1
cât timp e > tol
    dacă i > maxiter atunci stop 'nu a convers în maxiter iterații'
    z ← A y
    z ← z / ‖z‖
    e ← |1 - |z^T y||
    y ← z; i ← i + 1`,
  intrari: [
    {
      nume: 'A',
      tip: 'matrice',
      exemplu: [
        [2, 3, 2, -6],
        [1, 0, 0, 0],
        [0, 1, 0, 0],
        [0, 0, 1, 0],
      ],
      descriere: { ro: 'n × n, cu o valoare proprie dominantă', en: 'n × n, with a dominant eigenvalue' },
      natura: 'patrata',
      aleator: 'asemenea',
    },
    {
      nume: 'y',
      tip: 'vector',
      exemplu: [1, 0, 0, 0],
      descriere: { ro: 'lungime n, vectorul de pornire: nenul, cu o componentă pe vectorul propriu dominant', en: 'length n, the starting vector: nonzero, with a component along the dominant eigenvector' },
      natura: 'pornire',
      cu: 'A',
      dimensiune: ['A', 'linii'],
    },
    { nume: 'tol', tip: 'scalar', exemplu: 1e-15, descriere: { ro: 'toleranța pentru e, între 0 și 1', en: 'tolerance for e, between 0 and 1' }, natura: 'toleranta' },
    { nume: 'maxiter', tip: 'scalar', exemplu: 50, descriere: MAXITER, natura: 'iteratii' },
  ],
  geometrie: 'putere',
  perechi: ['MPI'],
  contraexemple: [
    {
      titlu: { ro: 'fără valoare proprie dominantă', en: 'no dominant eigenvalue' },
      explicatie: {
        ro: 'Valorile proprii 1 și −1 au același modul, deci ipoteza de pe slide-ul "Metoda puterii" nu este îndeplinită. y sare între (1, 0) și (0, 1), e rămâne 1 și bucla se oprește la maxiter: în lipsa unei valori proprii dominante, șirul nu converge.',
        en: 'The eigenvalues 1 and −1 have the same absolute value, so the hypothesis on the slide "Metoda puterii" does not hold. y jumps between (1, 0) and (0, 1), e stays 1 and the loop stops at maxiter: without a dominant eigenvalue, the sequence does not converge.',
      },
      valori: { A: [[0, 1], [1, 0]], y: [1, 0], tol: 1e-6, maxiter: 20 },
      final: 'stop',
    },
    {
      titlu: { ro: 'pornire fără componentă dominantă', en: 'start with no dominant component' },
      explicatie: {
        ro: 'y = (1, −1) este chiar vectorul propriu al valorii proprii 1, deci γ₁ = 0 și ipoteza de pe slide nu este îndeplinită. Ay = y, iar metoda se oprește imediat pe un vector propriu care nu este cel al valorii dominante 2.',
        en: 'y = (1, −1) is the eigenvector of the eigenvalue 1 itself, so γ₁ = 0 and the hypothesis on the slide does not hold. Ay = y, and the method stops at once on an eigenvector that is not the one of the dominant eigenvalue 2.',
      },
      valori: { A: [[2, 1], [0, 1]], y: [1, -1], tol: 1e-6, maxiter: 20 },
      final: 'gata',
    },
  ],
  verifica: (d) => {
    const A = matrice(d, 'A', 'intrari')
    const y = vector(d, 'y', 'stare')
    const Ay = matvec(A, y)
    const lambda = y.d.reduce((s, v, k) => s + v * Ay.d[k], 0)
    const tol = typeof d.intrari.tol === 'number' ? d.intrari.tol : PRAG
    const dominanta = valoareDominanta(A)
    return [
      { text: { ro: 'λ = yᵀAy, câtul Rayleigh al lui y', en: 'λ = yᵀAy, the Rayleigh quotient of y' }, fel: 'valoare', valoare: lambda, precis: true },
      // doar de aratat: abaterea depinde si de matrice, nu numai de tol, deci niciun prag nu e bun pentru toate
      ...(dominanta === null
        ? []
        : [
            {
              text: {
                ro: '|λ| față de cea mai mare valoare proprie în modul, aflată separat cu metoda puterii și iterația inversă cu deplasare Rayleigh: abaterea relativă, care scade odată cu tol (ca tol pentru A simetrică, ca √tol altfel)',
                en: '|λ| against the largest eigenvalue in absolute value, found separately with the power method and inverse iteration with the Rayleigh shift: the relative gap, which shrinks with tol (like tol for a symmetric A, like √tol otherwise)',
              },
              fel: 'valoare' as const,
              valoare: Math.abs(Math.abs(lambda) - Math.abs(dominanta)) / Math.abs(dominanta),
            },
          ]),
      { text: { ro: 'e = |1 - |zᵀy|| la oprire, față de tol', en: 'e = |1 - |zᵀy|| at the stop, against tol' }, fel: 'reziduu', valoare: d.scalari.e ?? Number.NaN, prag: tol },
      {
        text: { ro: '‖Ay - λy‖₂ / ‖A‖_F, cât de bine e y vector propriu, față de √(2 tol)', en: '‖Ay - λy‖₂ / ‖A‖_F, how well y is an eigenvector, against √(2 tol)' },
        fel: 'reziduu',
        valoare: norma2(diferenta(Ay, vectorDin(y.d.map((v) => lambda * v)))) / (norma2(A.d) || 1),
        // y = Ap / ‖Ap‖ cu p iteratul dinainte, deci ‖Ay - λy‖ ≤ ‖A‖ sin θ, cu θ unghiul dintre p si
        // y; e = 1 - cos θ ≤ tol da sin θ ≤ √(2 tol). (n + 2) ε este eroarea de rotunjire a lui e, cu ε
        // precizia aritmeticii in care s-a rulat: 10^(1 - t) la t cifre, ca la `pragCifre`.
        prag: Math.sqrt(2 * (tol + (A.n + 2) * (d.cifre ? 10 ** (1 - d.cifre) : Number.EPSILON))),
      },
    ]
  },
  teste: {
    cost: { intrari: (n, r) => ({ A: gen.cuSpectru([5, 2, ...Array.from({ length: n - 2 }, (_, k) => 1 / (k + 1))], r), y: gen.vector(n, r), tol: 1e-10, maxiter: 500 }), ordin: 2 },
  },
}

export default alg

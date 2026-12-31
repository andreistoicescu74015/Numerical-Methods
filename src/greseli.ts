// Greselile gasite in surse: in curs, in cartea cursului, in seminar. Fiecare se scrie o singura data, la
// locul ei: cea despre un algoritm, in `fataDeSursa` al fisei lui, cu `greseala`; cea despre ce spune o
// notiune, in `greseli` al notiunii; aici, cele care nu tin de nicio fisa si de nicio notiune.
import type { Text } from './biblioteca/tipuri'
import type { Sursa } from './surse'

export interface Greseala {
  loc: Sursa
  // ce scrie sursa
  scrie: Text
  // ce este corect si, cand nu se vede din el, de ce
  corect: Text
}

export const FARA_LOC: Greseala[] = [
  {
    loc: { doc: 'slide', curs: 'I', titlu: 'Aplicatia 2 - valorile proprii ale unei matrici' },
    scrie: {
      ro: 'Pentru vehiculele cuplate: "dynamica data de ecuatia diferentiala: d²y/dt = Ay".',
      en: 'For the coupled vehicles: "dynamica data de ecuatia diferentiala: d²y/dt = Ay" (the dynamics given by the differential equation d²y/dt = Ay).',
    },
    corect: {
      ro: 'Derivata a doua se scrie d²y/dt², deci ecuația este d²y/dt² = Ay. Pentru y(t) = c e^(λt) ea dă λ²c = Ac.',
      en: 'The second derivative is written d²y/dt², so the equation is d²y/dt² = Ay. For y(t) = c e^(λt) it gives λ²c = Ac.',
    },
  },
  {
    loc: { doc: 'slide', curs: 'I', titlu: 'Aplicatia 2 - valorile proprii ale unei matrici' },
    scrie: {
      ro: 'Pentru o matrice A de ordin 3: "(A − λ²I₂)c = 0".',
      en: 'For a matrix A of order 3: "(A − λ²I₂)c = 0".',
    },
    corect: {
      ro: 'Matricea unitate are ordinul lui A, care este 3: (A − λ²I₃)c = 0.',
      en: 'The identity matrix has the order of A, which is 3: (A − λ²I₃)c = 0.',
    },
  },
  {
    loc: { doc: 'slide', curs: 'I', titlu: 'Aplicatia 3 - valorile proprii ale unei matrici cont.' },
    scrie: {
      ro: '"eˣ = 1 + x + x² + ...", de unde "e^(At) = I_n + At + A²t² + ...".',
      en: '"eˣ = 1 + x + x² + ...", hence "e^(At) = I_n + At + A²t² + ...".',
    },
    corect: {
      ro: 'Termenii se împart la factoriale: eˣ = 1 + x + x²/2! + x³/3! + ..., iar e^(At) = I_n + At + A²t²/2! + A³t³/3! + ...',
      en: 'The terms are divided by factorials: eˣ = 1 + x + x²/2! + x³/3! + ..., and e^(At) = I_n + At + A²t²/2! + A³t³/3! + ...',
    },
  },
  {
    loc: { doc: 'slide', curs: 'I', titlu: 'Aplicatia 3 - valorile proprii ale unei matrici cont.' },
    scrie: {
      ro: 'Pentru λ = α + jβ: "e^(λt) = e^((α+jβ)t) = e^(αt)(cos β + j sin β)".',
      en: 'For λ = α + jβ: "e^(λt) = e^((α+jβ)t) = e^(αt)(cos β + j sin β)".',
    },
    corect: {
      ro: 'Unghiul este βt: pentru λ = α + jβ, e^(λt) = e^(αt)(cos βt + j sin βt).',
      en: 'The angle is βt: for λ = α + jβ, e^(λt) = e^(αt)(cos βt + j sin βt).',
    },
  },
  {
    loc: { doc: 'slide', curs: 'I', titlu: 'Aplicatia 3 - valorile proprii ale unei matrici cont.' },
    scrie: {
      ro: 'Condiția echivalentă cu faptul că e^(αt) tinde la 0 când t tinde la ∞ este "α ≤ 0".',
      en: 'The condition equivalent to e^(αt) tending to 0 as t tends to ∞ is "α ≤ 0".',
    },
    corect: {
      ro: 'e^(αt) tinde la 0 când t tinde la ∞ dacă și numai dacă α < 0; pentru α = 0, e^(αt) rămâne 1.',
      en: 'e^(αt) tends to 0 as t tends to ∞ if and only if α < 0; for α = 0, e^(αt) stays 1.',
    },
  },
  {
    loc: { doc: 'slide', curs: 'IV', titlu: 'Regresie & Predictie cont.' },
    scrie: {
      ro: 'Populația planetei prezisă pentru 1990: "populatie 1990 = 5.32 mil.", adică milioane.',
      en: 'The population of the planet predicted for 1990: "populatie 1990 = 5.32 mil." (population 1990 = 5.32 million).',
    },
    corect: {
      ro: 'Populația planetei prezisă pentru 1990 este de 5.32 miliarde: datele sunt în miliarde.',
      en: 'The population of the planet predicted for 1990 is 5.32 billion: the data are in billions.',
    },
  },
  {
    loc: { doc: 'slide', curs: 'IV', titlu: 'Compressed sensing' },
    scrie: {
      ro: '"testul Shanon" și "Candez, Tao si Donoho".',
      en: '"testul Shanon" (the Shannon test) and "Candez, Tao si Donoho" (Candès, Tao and Donoho).',
    },
    corect: {
      ro: 'Numele sunt Shannon și Candès.',
      en: 'The names are Shannon and Candès.',
    },
  },
  {
    loc: { doc: 'seminar', nr: 2, loc: 'Problema 2.5' },
    scrie: {
      ro: 'Pentru un sistem de ordin 2n: "folosind algoritmul GPP care necesită ≈ (2n)³/3 = 8n³/3 flopi".',
      en: 'For a system of order 2n: "folosind algoritmul GPP care necesită ≈ (2n)³/3 = 8n³/3 flopi" (using algorithm GPP, which takes ≈ (2n)³/3 = 8n³/3 flops).',
    },
    corect: {
      ro: 'Costul algoritmului GPP la ordinul N este ≈ 2N³/3, deci la ordinul 2n este ≈ 2(2n)³/3 = 16n³/3 flopi.',
      en: 'The cost of algorithm GPP at order N is ≈ 2N³/3, so at order 2n it is ≈ 2(2n)³/3 = 16n³/3 flops.',
    },
  },
  {
    loc: { doc: 'seminar', nr: 3, loc: 'Problema 3.13' },
    scrie: {
      ro: '"reflectorul U = I₂ − 2uuᵀ/‖u‖".',
      en: '"reflectorul U = I₂ − 2uuᵀ/‖u‖" (the reflector U = I₂ − 2uuᵀ/‖u‖).',
    },
    corect: {
      ro: 'Reflectorul dat de vectorul u este U = I₂ − 2uuᵀ/‖u‖²; altfel matricea nu este ortogonală decât pentru ‖u‖ = 1.',
      en: 'The reflector given by the vector u is U = I₂ − 2uuᵀ/‖u‖²; otherwise the matrix is orthogonal only for ‖u‖ = 1.',
    },
  },
  {
    loc: { doc: 'carte', loc: 'Problema 1.15' },
    scrie: {
      ro: 'Pentru C = AB, cu A și B matrice bandă de lățimi p și q, elementele a_ik și b_kj pot fi amândouă nenule "dacă i + p > j − q sau i − p < j + q, ceea ce e echivalent cu |i − j| < p + q".',
      en: 'For C = AB, with A and B banded matrices of widths p and q, the entries a_ik and b_kj can both be nonzero "dacă i + p > j − q sau i − p < j + q, ceea ce e echivalent cu |i − j| < p + q" (if i + p > j − q or i − p < j + q, which is equivalent to |i − j| < p + q).',
    },
    corect: {
      ro: 'c_ij poate fi nenul doar dacă i + p ≥ j − q și i − p ≤ j + q, adică |i − j| ≤ p + q; lățimea lui C = AB este cel mult p + q. Pentru A = B = [1 1 0; 1 1 1; 0 1 1], cu p = q = 1, c_13 = 1.',
      en: 'c_ij can be nonzero only if i + p ≥ j − q and i − p ≤ j + q, that is |i − j| ≤ p + q; the width of C = AB is at most p + q. For A = B = [1 1 0; 1 1 1; 0 1 1], with p = q = 1, c_13 = 1.',
    },
  },
  {
    loc: { doc: 'carte', loc: 'Problema 1.21' },
    scrie: {
      ro: 'Pentru ‖x‖_A = √(xᵀAx), cu A simetrică pozitiv definită: "Demonstrația inegalității ‖x + y‖_A ≤ ‖x‖_A‖y‖_A".',
      en: 'For ‖x‖_A = √(xᵀAx), with A symmetric positive definite: "Demonstrația inegalității ‖x + y‖_A ≤ ‖x‖_A‖y‖_A" (the proof of the inequality ‖x + y‖_A ≤ ‖x‖_A‖y‖_A).',
    },
    corect: {
      ro: 'Inegalitatea triunghiului are o sumă: ‖x + y‖_A ≤ ‖x‖_A + ‖y‖_A. Cu produsul nu este adevărată: pentru A = [1] și x = y = 1 ar spune 2 ≤ 1.',
      en: 'The triangle inequality has a sum: ‖x + y‖_A ≤ ‖x‖_A + ‖y‖_A. With the product it is not true: for A = [1] and x = y = 1 it would say 2 ≤ 1.',
    },
  },
  {
    loc: { doc: 'slide', curs: 'VI', titlu: 'Aplicatia VI - sampling din distributie normala' },
    scrie: {
      ro: '"1/(2πdet(K))^(n/2)".',
      en: '"1/(2πdet(K))^(n/2)".',
    },
    corect: {
      ro: 'În densitatea distribuției normale N(μ, K) factorul este 1/((2π)^(n/2)(det K)^(1/2)), iar densitatea există doar pentru K pozitiv definită: altfel K⁻¹ nu există.',
      en: 'In the density of the normal distribution N(μ, K) the factor is 1/((2π)^(n/2)(det K)^(1/2)), and the density exists only for a positive definite K: otherwise K⁻¹ does not exist.',
    },
  },
]

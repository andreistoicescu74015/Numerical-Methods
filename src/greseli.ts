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
      ro: 'Pentru o matrice A de ordin 3, (A − λ²I₂)c = 0.',
      en: 'For a matrix A of order 3, (A − λ²I₂)c = 0.',
    },
    corect: {
      ro: '(A − λ²I₃)c = 0: matricea unitate are ordinul lui A.',
      en: '(A − λ²I₃)c = 0: the identity matrix has the order of A.',
    },
  },
  {
    loc: { doc: 'slide', curs: 'I', titlu: 'Aplicatia 3 - valorile proprii ale unei matrici cont.' },
    scrie: {
      ro: 'eˣ = 1 + x + x² + ..., de unde e^(At) = I + At + A²t² + ...',
      en: 'eˣ = 1 + x + x² + ..., hence e^(At) = I + At + A²t² + ...',
    },
    corect: {
      ro: 'Termenii se împart la factoriale: eˣ = 1 + x + x²/2! + x³/3! + ..., iar e^(At) = I + At + A²t²/2! + A³t³/3! + ...',
      en: 'The terms are divided by factorials: eˣ = 1 + x + x²/2! + x³/3! + ..., and e^(At) = I + At + A²t²/2! + A³t³/3! + ...',
    },
  },
  {
    loc: { doc: 'slide', curs: 'I', titlu: 'Aplicatia 3 - valorile proprii ale unei matrici cont.' },
    scrie: {
      ro: 'Pentru λ = α + jβ, e^(λt) = e^(αt)(cos β + j sin β).',
      en: 'For λ = α + jβ, e^(λt) = e^(αt)(cos β + j sin β).',
    },
    corect: {
      ro: 'e^(λt) = e^(αt)(cos βt + j sin βt).',
      en: 'e^(λt) = e^(αt)(cos βt + j sin βt).',
    },
  },
  {
    loc: { doc: 'slide', curs: 'I', titlu: 'Aplicatia 3 - valorile proprii ale unei matrici cont.' },
    scrie: {
      ro: 'e^(αt) tinde la 0 când t crește dacă și numai dacă α ≤ 0.',
      en: 'e^(αt) tends to 0 as t grows if and only if α ≤ 0.',
    },
    corect: {
      ro: 'Dacă și numai dacă α < 0; pentru α = 0, e^(αt) rămâne 1.',
      en: 'If and only if α < 0; for α = 0, e^(αt) stays 1.',
    },
  },
  {
    loc: { doc: 'slide', curs: 'III', titlu: 'Aplicatie -soarecele si labirintul' },
    scrie: {
      ro: 'Linia 2 a matricei sistemului are −1 și pe coloana 6.',
      en: 'Row 2 of the matrix of the system has −1 in column 6 too.',
    },
    corect: {
      ro: 'Elementul (2, 6) este 0: ecuația lui p_2 nu îl conține pe p_6, iar soluția dată este a matricei cu 0 acolo.',
      en: 'Entry (2, 6) is 0: the equation of p_2 does not contain p_6, and the solution given is that of the matrix with 0 there.',
    },
  },
  {
    loc: { doc: 'slide', curs: 'III', titlu: 'Aplicatie -soarecele si labirintul' },
    scrie: {
      ro: 'A noua componentă a soluției este notată p_4 = 0.52.',
      en: 'The ninth component of the solution is labelled p_4 = 0.52.',
    },
    corect: {
      ro: 'Este p_9 = 0.52; p_4 este 0.298.',
      en: 'It is p_9 = 0.52; p_4 is 0.298.',
    },
  },
  {
    loc: { doc: 'slide', curs: 'IV', titlu: 'Regresie & Predictie cont.' },
    scrie: {
      ro: 'Populația planetei prezisă pentru 1990 este de 5.32 milioane.',
      en: 'The population of the planet predicted for 1990 is 5.32 million.',
    },
    corect: {
      ro: 'Este de 5.32 miliarde: datele sunt în miliarde.',
      en: 'It is 5.32 billion: the data are in billions.',
    },
  },
  {
    loc: { doc: 'slide', curs: 'IV', titlu: 'Compressed sensing' },
    scrie: {
      ro: 'Shanon, Candez.',
      en: 'Shanon, Candez.',
    },
    corect: {
      ro: 'Numele sunt Shannon și Candès.',
      en: 'The names are Shannon and Candès.',
    },
  },
  {
    loc: { doc: 'seminar', nr: 2, loc: 'Problema 2.5' },
    scrie: {
      ro: 'Pentru un sistem de ordin 2n, algoritmul GPP necesită ≈ (2n)³/3 = 8n³/3 flopi.',
      en: 'For a system of order 2n, algorithm GPP takes ≈ (2n)³/3 = 8n³/3 flops.',
    },
    corect: {
      ro: 'Costul lui GPP la ordinul N este ≈ 2N³/3, deci ≈ 2(2n)³/3 = 16n³/3 flopi.',
      en: 'The cost of GPP at order N is ≈ 2N³/3, so ≈ 2(2n)³/3 = 16n³/3 flops.',
    },
  },
  {
    loc: { doc: 'seminar', nr: 3, loc: 'Problema 3.13' },
    scrie: {
      ro: 'Reflectorul dat de vectorul u este I₂ − 2uuᵀ/‖u‖.',
      en: 'The reflector given by the vector u is I₂ − 2uuᵀ/‖u‖.',
    },
    corect: {
      ro: 'Este I₂ − 2uuᵀ/‖u‖²; altfel matricea nu este ortogonală decât pentru ‖u‖ = 1.',
      en: 'It is I₂ − 2uuᵀ/‖u‖²; otherwise the matrix is orthogonal only for ‖u‖ = 1.',
    },
  },
  {
    loc: { doc: 'carte', loc: 'Problema 1.15' },
    scrie: {
      ro: 'Produsul C = AB a două matrice bandă, de lățimi p și q, poate avea c_ij ≠ 0 doar dacă i + p > j − q sau i − p < j + q, adică |i − j| < p + q.',
      en: 'The product C = AB of two banded matrices, of widths p and q, can have c_ij ≠ 0 only if i + p > j − q or i − p < j + q, that is |i − j| < p + q.',
    },
    corect: {
      ro: 'Doar dacă i + p ≥ j − q și i − p ≤ j + q, adică |i − j| ≤ p + q; lățimea lui C este cel mult p + q. Pentru A = B = [1 1 0; 1 1 1; 0 1 1], cu p = q = 1, c_13 = 1.',
      en: 'Only if i + p ≥ j − q and i − p ≤ j + q, that is |i − j| ≤ p + q; the width of C is at most p + q. For A = B = [1 1 0; 1 1 1; 0 1 1], with p = q = 1, c_13 = 1.',
    },
  },
]

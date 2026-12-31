// Soluția lui Ax = b fără nicio rotunjire: referința față de care se măsoară eroarea unei soluții calculate.
// `rezolva` din numeric.ts nu poate ține locul ei, fiindcă este tot o eliminare cu rotunjiri, greșită la fel.
// Orice număr în dublă precizie este un întreg împărțit la o putere a lui 2. O ecuație înmulțită cu o putere a lui
// 2 are deci coeficienți întregi și aceeași soluție, iar eliminarea pe întregi, cu BigInt, este exactă.
import type { Matrice, Vector } from './valori'

export type RezultatExact =
  // x_i = numaratori[i] / numitor
  | { fel: 'solutie'; numaratori: bigint[]; numitor: bigint }
  // det A = 0 pentru numerele scrise: sistemul nu are soluție unică
  | { fel: 'singulara' }
  // sistemul este prea mare, nu este pătrat sau are un element care nu este un număr finit
  | { fel: 'necalculata' }

// Cât se calculează fără ca pagina să înghețe. Eliminarea face cam n³ înmulțiri, iar la sfârșit numerele au până la
// de n ori mai multe cifre binare decât la început; o înmulțire de numere cu w cuvinte de 64 de biți face cel mult w²
// înmulțiri de cuvinte. La 4 · 10⁸, cât are un sistem de ordinul 40 cu elemente între 10⁻¹⁰ și 10¹⁰, timpul măsurat
// este între 120 și 200 ms.
export const LUCRU_MAXIM = 4e8

const modul = (x: bigint): bigint => (x < 0n ? -x : x)
const biti = (x: bigint): number => modul(x).toString(2).length
const maxim = (d: bigint[]): bigint => d.reduce((m, x) => (modul(x) > m ? modul(x) : m), 0n)

// Numerele înmulțite cu cea mai mică putere 2ᵖ, p ≥ 0, care le face pe toate întregi.
function caIntregi(d: number[]): { intregi: bigint[]; p: number } {
  const desfacute = d.map((x) => {
    let [m, e] = [x, 0]
    for (; !Number.isInteger(m); e++) m *= 2
    return [m, e]
  })
  const p = Math.max(0, ...desfacute.map(([, e]) => e))
  return { intregi: desfacute.map(([m, e]) => BigInt(m) << BigInt(p - e)), p }
}

export function rezolvaExact(A: Matrice, b: Vector): RezultatExact {
  const n = A.n
  if (A.m !== n || b.n !== n || ![...A.d, ...b.d].every(Number.isFinite)) return { fel: 'necalculata' }
  // [A | b], cu fiecare linie adusă la numere întregi
  const T = b.d.map((x, i) => caIntregi([...A.d.slice(i * n, (i + 1) * n), x]).intregi)
  if (n ** 3 * ((n * biti(maxim(T.flat()))) / 64) ** 2 > LUCRU_MAXIM) return { fel: 'necalculata' }
  // Eliminarea fără fracții, și deasupra pivotului, nu numai sub el: după pasul k, pe diagonala primelor k linii stă
  // peste tot același număr, iar împărțirea la cel de la pasul dinainte este exactă. La sfârșit diagonala este
  // determinantul matricei întregi, până la semn, iar coloana lui b, determinanții din regula lui Cramer, cu același semn.
  let dinainte = 1n
  for (let k = 0; k < n; k++) {
    const r = T.findIndex((l, i) => i >= k && l[k] !== 0n)
    if (r < 0) return { fel: 'singulara' }
    ;[T[k], T[r]] = [T[r], T[k]]
    const pivot = T[k][k]
    for (let i = 0; i < n; i++) {
      if (i === k) continue
      const m = T[i][k]
      for (let j = k; j <= n; j++) T[i][j] = (pivot * T[i][j] - m * T[k][j]) / dinainte
    }
    dinainte = pivot
  }
  return { fel: 'solutie', numaratori: T.map((l) => l[n]), numitor: dinainte }
}

// p / q în dublă precizie, pentru întregi oricât de lungi. Câtul se ia cu cel puțin 64 de cifre binare, iar ultima
// spune și dacă împărțirea are rest, deci rotunjirea este cea la numărul cel mai apropiat.
export function inDubla(p: bigint, q: bigint): number {
  const [a, c] = [modul(p), modul(q)]
  if (a === 0n) return 0
  const s = Math.max(0, 65 + biti(c) - biti(a))
  const cat = (a << BigInt(s)) / c
  const rest = (a << BigInt(s)) % c === 0n ? 0n : 1n
  // înmulțirea în două părți: 2⁻ˢ singur poate ieși din dubla precizie, deși rezultatul încape
  const x = Number((cat << 1n) | rest) * 2 ** -Math.floor((s + 1) / 2) * 2 ** -Math.ceil((s + 1) / 2)
  return p < 0n !== q < 0n ? -x : x
}

// ‖x - x*‖∞ / ‖x*‖∞, cu x* soluția exactă. Diferența se face pe întregi, deci arată și o eroare cât rotunjirea lui
// x* la dubla precizie. Când x* = 0, împărțirea nu are sens și rămâne ‖x‖∞.
export function eroareRelativa(x: number[], { numaratori, numitor }: Extract<RezultatExact, { fel: 'solutie' }>): number {
  if (!x.every(Number.isFinite)) return Number.NaN
  const { intregi, p } = caIntregi(x)
  const marime = maxim(numaratori)
  const abatere = maxim(intregi.map((v, i) => v * numitor - (numaratori[i] << BigInt(p))))
  return inDubla(abatere, (marime || modul(numitor)) << BigInt(p))
}

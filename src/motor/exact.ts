// Soluția lui Ax = b fără nicio rotunjire: referința față de care se măsoară eroarea unei soluții calculate.
// `rezolva` din numeric.ts nu poate ține locul ei, fiindcă este tot o eliminare cu rotunjiri, greșită la fel.
// Numerele se iau așa cum sunt scrise în intrări: 0.1 este 1/10, nu numărul vecin păstrat în dublă precizie, deci o
// matrice singulară pe hârtie este singulară și aici. O ecuație înmulțită cu o putere a lui 10 are coeficienți
// întregi și aceeași soluție, iar eliminarea pe întregi, cu BigInt, este exactă.
import { normaMax } from './numeric'
import type { Matrice, Vector } from './valori'

export type RezultatExact =
  // x_i = numaratori[i] / numitor
  | { fel: 'solutie'; numaratori: bigint[]; numitor: bigint }
  // det A = 0; `compatibil`: sistemul are o infinitate de soluții, altfel nu are niciuna
  | { fel: 'singulara'; compatibil: boolean }
  // sistemul este prea mare, nu este pătrat sau are un element care nu este un număr finit
  | { fel: 'necalculata' }

// Cât se calculează fără ca pagina să înghețe. Eliminarea face cam n³ pași. La sfârșit numerele au până la de n ori
// mai multe cifre binare decât la început; un pas pe numere cu w cuvinte de 64 de biți costă cam cât w² + 2500
// înmulțiri de cuvinte, unde 2500 ține locul alocărilor. La limită, timpul măsurat este sub un sfert de secundă.
export const LUCRU_MAXIM = 5e8

const modul = (x: bigint): bigint => (x < 0n ? -x : x)
const biti = (x: bigint): number => modul(x).toString(2).length
const maxim = (d: bigint[]): bigint => d.reduce((m, x) => (modul(x) > m ? modul(x) : m), 0n)

// Numerele înmulțite cu cea mai mică putere 10ᵖ, p ≥ 0, care le face pe toate întregi, după scrierea lor zecimală: cea
// mai scurtă care dă acel număr în dublă precizie, adică textul din intrare când are cel mult 15 cifre.
function dinZecimale(d: number[]): bigint[] {
  const desfacute = d.map((x) => {
    const [cifre, putere = '0'] = String(x).split('e')
    const [intreg, zecimale = ''] = cifre.split('.')
    return { m: BigInt(intreg + zecimale), e: Number(putere) - zecimale.length }
  })
  const p = Math.min(0, ...desfacute.map(({ e }) => e))
  return desfacute.map(({ m, e }) => m * 10n ** BigInt(e - p))
}

// Numerele păstrate în dublă precizie, înmulțite cu cea mai mică putere 2ᵖ, p ≥ 0, care le face pe toate întregi.
function dinBinare(d: number[]): { intregi: bigint[]; p: number } {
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
  const T = b.d.map((x, i) => dinZecimale([...A.d.slice(i * n, (i + 1) * n), x]))
  if (n ** 3 * (((n * biti(maxim(T.flat()))) / 64) ** 2 + 2500) > LUCRU_MAXIM) return { fel: 'necalculata' }
  // Eliminarea fără fracții, și deasupra pivotului, nu numai sub el. Elementele rămân minori ai matricei întregi, iar
  // împărțirea la pivotul dinainte este exactă. După ultimul pas, ultimul pivot este determinantul ei, până la semn,
  // iar coloana lui b ține determinanții din regula lui Cramer, cu același semn.
  let dinainte = 1n
  let r = 0
  for (let k = 0; k < n; k++) {
    const p = T.findIndex((l, i) => i >= r && l[k] !== 0n)
    // o coloană fără pivot: A este singulară, dar eliminarea continuă, ca să se vadă dacă sistemul are soluții
    if (p < 0) continue
    ;[T[r], T[p]] = [T[p], T[r]]
    const pivot = T[r][k]
    for (let i = 0; i < n; i++) {
      if (i === r) continue
      const m = T[i][k]
      for (let j = k; j <= n; j++) T[i][j] = (pivot * T[i][j] - m * T[r][j]) / dinainte
    }
    dinainte = pivot
    r++
  }
  if (r < n) return { fel: 'singulara', compatibil: T.slice(r).every((l) => l[n] === 0n) }
  return { fel: 'solutie', numaratori: T.map((l) => l[n]), numitor: dinainte }
}

// p / q rotunjit la cel mai apropiat număr în dublă precizie (la egalitate, la cel cu ultima cifră binară 0), pentru
// întregi oricât de lungi: câtul întreg cu 53 de cifre binare, mai puține sub 2⁻¹⁰²², se rotunjește după rest.
export function inDubla(p: bigint, q: bigint): number {
  const [a, c] = [modul(p), modul(q)]
  if (a === 0n) return 0
  // câtul întreg al lui p / (q 2ᵉ), dublul restului și împărțitorul
  const catul = (e: number) => {
    const [sus, jos] = e < 0 ? [a << BigInt(-e), c] : [a, c << BigInt(e)]
    return { cat: sus / jos, rest: 2n * (sus % jos), jos }
  }
  let e = Math.max(biti(a) - biti(c) - 53, -1074)
  if (catul(e).cat >= 1n << 53n) e++
  const { cat, rest, jos } = catul(e)
  const rotunjit = rest > jos || (rest === jos && cat % 2n === 1n) ? cat + 1n : cat
  // produsul este exact: câtul are cel mult 53 de cifre binare; peste cel mai mare număr finit iese Infinity
  return (p < 0n !== q < 0n ? -1 : 1) * Number(rotunjit) * 2 ** e
}

// ‖x - x*‖ / ‖x*‖, cu x* soluția exactă și cu norma dată. Diferențele se fac pe întregi, deci arată și o eroare cât
// rotunjirea lui x* la dubla precizie. Când x* = 0, împărțirea nu are sens și rămâne ‖x‖.
export function eroareRelativa(x: number[], { numaratori, numitor }: Extract<RezultatExact, { fel: 'solutie' }>, norma: (d: number[]) => number = normaMax): number {
  if (!x.every(Number.isFinite)) return Infinity
  const { intregi, p } = dinBinare(x)
  const marime = maxim(numaratori)
  // vectorii împărțiți amândoi la cel mai mare |x*_i|, ca să încapă în dubla precizie
  const abateri = intregi.map((v, i) => inDubla(v * numitor - (numaratori[i] << BigInt(p)), (marime || modul(numitor)) << BigInt(p)))
  return marime === 0n ? norma(abateri) : norma(abateri) / norma(numaratori.map((v) => inDubla(v, marime)))
}

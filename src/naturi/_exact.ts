// Judecata fără rotunjiri a unei matrice. Orice număr în dublă precizie este un întreg împărțit la o putere a
// lui 2, deci matricea înmulțită cu o putere a lui 2 are elemente întregi, iar eliminarea fără fracții (Bareiss) pe
// ele, cu BigInt, este exactă. Înmulțirea cu un număr pozitiv nu schimbă rangul, semnul unui minor sau al lui xᵀAx.

// A · 2ᵖ, cu cel mai mic p ≥ 0 care dă elemente întregi
export function caIntregi(A: number[][]): bigint[][] {
  const desfacute = A.map((l) =>
    l.map((x) => {
      let [m, e] = [x, 0]
      for (; !Number.isInteger(m); e++) m *= 2
      return [m, e]
    }),
  )
  const p = Math.max(...desfacute.flat().map(([, e]) => e))
  return desfacute.map((l) => l.map(([m, e]) => BigInt(m) << BigInt(p - e)))
}

// Elementul nou al liniei l, după un pas al eliminării cu pivotul `d` de pe linia `lp`, coloana `cp`. Împărțirea la
// pivotul pasului dinainte este exactă, iar elementele rămân minori ai matricei de la început.
const pas = (l: bigint[], lp: bigint[], cp: number, dinainte: bigint): bigint[] => {
  const [d, m] = [lp[cp], l[cp]]
  return l.map((x, c) => (x * d - m * lp[c]) / dinainte)
}

export const rangExact = (A: number[][]): number => rangul(caIntregi(A))

// Rangul lui A - I, cu scăderea făcută și ea fără rotunjiri: în dublă precizie, 10⁻²⁰ - 1 dă -1.
export function rangExactFaraI(A: number[][]): number {
  // linia adăugată ține pe 1 la scara elementelor
  const T = caIntregi([...A, A[0].map(() => 1)])
  const [unu] = T.pop()!
  return rangul(T.map((l, i) => l.map((x, j) => (i === j ? x - unu : x))))
}

function rangul(T: bigint[][]): number {
  let r = 0
  let dinainte = 1n
  for (let j = 0; j < T[0].length && r < T.length; j++) {
    const p = T.findIndex((l, i) => i >= r && l[j] !== 0n)
    if (p < 0) continue
    ;[T[r], T[p]] = [T[p], T[r]]
    for (let i = r + 1; i < T.length; i++) T[i] = pas(T[i], T[r], j, dinainte)
    dinainte = T[r][j]
    r++
  }
  return r
}

// Primul k ≤ pana la care minorul lider det A[k] este nul sau, cu `siNegativ`, nul ori negativ; 0 dacă niciunul.
export function minorLider(A: number[][], pana: number, siNegativ = false): number {
  const T = caIntregi(A)
  let dinainte = 1n
  for (let k = 0; k < pana; k++) {
    // după k pași fără interschimbări, elementul (k + 1, k + 1) este chiar det A[k + 1]
    const det = T[k][k]
    if (det === 0n || (siNegativ && det < 0n)) return k + 1
    for (let i = k + 1; i < T.length; i++) T[i] = pas(T[i], T[k], k, dinainte)
    dinainte = det
  }
  return 0
}

export function cmmdc(a: bigint, b: bigint): bigint {
  while (b !== 0n) [a, b] = [b, a % b]
  return a < 0n ? -a : a
}

// Un x cu xᵀAx < 0, din numere întregi fără factor comun, sau null dacă nu există: atunci A simetrică este pozitiv
// semidefinită. Se elimină simetric, cu pivoți pozitivi de pe diagonală, pe [A | I]: linia j ajunge [xᵀA | xᵀ], cu
// x_j > 0 și cu celelalte componente nenule doar la pivoți, unde xᵀA este 0, deci xᵀAx = x_j · s_jj. Un s_jj negativ
// dă vectorul căutat. Dacă pe diagonală au rămas doar zerouri, dar un s_ij nu este 0, îl dă diferența sau suma
// liniilor i și j, cu xᵀAx de semnul lui -2|s_ij|. Dacă tot ce a rămas este 0, A este semidefinită.
export function directieNegativa(A: number[][]): bigint[] | null {
  const n = A.length
  const S = caIntregi(A).map((l, i) => [...l, ...l.map((_, j) => (i === j ? 1n : 0n))])
  const vector = (l: bigint[]): bigint[] => {
    const x = l.slice(n)
    const c = x.reduce(cmmdc, 0n)
    return x.map((e) => e / c)
  }
  const ramase = new Set(S.keys())
  let dinainte = 1n
  while (ramase.size) {
    const negativ = [...ramase].find((j) => S[j][j] < 0n)
    if (negativ !== undefined) return vector(S[negativ])
    const p = [...ramase].find((j) => S[j][j] > 0n)
    if (p === undefined) {
      for (const i of ramase) for (const j of ramase) if (S[i][j] !== 0n) return vector(S[i].map((x, c) => (S[i][j] > 0n ? x - S[j][c] : x + S[j][c])))
      return null
    }
    ramase.delete(p)
    for (const j of ramase) S[j] = pas(S[j], S[p], p, dinainte)
    dinainte = S[p][p]
  }
  return null
}

// Operațiile din OPERATII, calculate în dublă precizie, și încercarea unei afirmații pe matrice care au doar
// definiția tipului. O încercare poate numai să infirme: adevărul unei afirmații stă în motivul ei.
import { generator, transpusa, unitate } from '../biblioteca/generatoare'
import { are, natura, oricare, rang } from '../natura'
import { latimiBanda, matrice, ori, type Rnd } from '../naturi/_comun'
import type { Afirmatie, Conditie, Fapt, Matrice, Matrici, OperatieTip, Rezultat, TipMatrice } from './_forma'

// sub acest prag, față de cel mai mare element, o valoare este o urmă de rotunjire; același ca la naturi
const PRAG = 1e-9
const scara = (A: Matrice): number => Math.max(1, ...A.flat().map(Math.abs))

// Rezultatul fără urmele rotunjirii: o valoare foarte aproape de un întreg devine acel întreg (deci 0 este chiar 0),
// iar două elemente oglindite devin egale când toată matricea este simetrică în limita pragului.
function curata(A: Matrice): Matrice {
  const prag = PRAG * scara(A)
  const C = A.map((l) => l.map((x) => (Math.abs(x - Math.round(x)) <= prag ? Math.round(x) + 0 : x)))
  return C.every((l, i) => l.every((x, j) => Math.abs(x - C[j][i]) <= prag)) ? C.map((l, i) => l.map((x, j) => (j > i ? C[j][i] : x))) : C
}

// PA = LU, cu P = I fără pivotare; null la primul pivot nul de dinaintea ultimului pas
function eliminare(A: Matrice, cuPivotare: boolean): { P: Matrice; L: Matrice; U: Matrice } | null {
  const n = A.length
  const [P, L, U] = [unitate(n), matrice(n, n, () => 0), A.map((l) => [...l])]
  const prag = PRAG * scara(A)
  for (let k = 0; k < n - 1; k++) {
    let p = k
    if (cuPivotare) for (let i = k + 1; i < n; i++) if (Math.abs(U[i][k]) > Math.abs(U[p][k])) p = i
    if (Math.abs(U[p][k]) <= prag) return null
    for (const M of [P, L, U]) [M[k], M[p]] = [M[p], M[k]]
    for (let i = k + 1; i < n; i++) {
      L[i][k] = U[i][k] / U[k][k]
      U[i][k] = 0
      for (let j = k + 1; j < n; j++) U[i][j] -= L[i][k] * U[k][j]
    }
  }
  return { P, L: L.map((l, i) => l.map((x, j) => (i === j ? 1 : x))), U }
}

function inversa(A: Matrice): Matrice | null {
  const n = A.length
  if (rang(A) < n) return null
  const { P, L, U } = eliminare(A, true)!
  // LY = P, apoi UX = Y
  const X = P
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) for (let k = 0; k < i; k++) X[i][j] -= L[i][k] * X[k][j]
    for (let i = n - 1; i >= 0; i--) {
      for (let k = i + 1; k < n; k++) X[i][j] -= U[i][k] * X[k][j]
      X[i][j] /= U[i][i]
    }
  }
  return X
}

function cholesky(A: Matrice): { L: Matrice } | null {
  if (!are('spd', A)) return null
  const L = matrice(A.length, A.length, () => 0)
  for (let k = 0; k < A.length; k++)
    for (let i = k; i < A.length; i++) {
      const s = A[i][k] - L[k].slice(0, k).reduce((t, x, j) => t + x * L[i][j], 0)
      L[i][k] = i === k ? Math.sqrt(s) : s / L[k][k]
    }
  return { L }
}

// Coloanele lui A, ortogonalizate pe rând (de două ori, ca să fie ortogonale și după rotunjiri), cu r_kk > 0. Doar
// pentru A nesingulară: atunci factorizarea este unică, până la semnele liniilor lui R.
function qr(A: Matrice): { Q: Matrice; R: Matrice } | null {
  const n = A.length
  if (rang(A) < n) return null
  const R = matrice(n, n, () => 0)
  const q: number[][] = []
  for (const [j, a] of transpusa(A).entries()) {
    let c = a
    for (let t = 0; t < 2; t++)
      for (let k = 0; k < j; k++) {
        const s = c.reduce((u, x, i) => u + x * q[k][i], 0)
        R[k][j] += s
        c = c.map((x, i) => x - s * q[k][i])
      }
    R[j][j] = Math.hypot(...c)
    q.push(c.map((x) => x / R[j][j]))
  }
  return { Q: transpusa(q), R }
}

const pasQR = (A: Matrice): Matrice | null => {
  const f = qr(A)
  return f && ori(f.R, f.Q)
}

const CALCUL: Record<OperatieTip, (A: Matrice, B: Matrice) => Matrici | Matrice | null> = {
  transpusa: (A) => transpusa(A),
  suma: (A, B) => A.map((l, i) => l.map((x, j) => x + B[i][j])),
  produs: ori,
  inversa,
  G: (A) => {
    const f = eliminare(A, false)
    return f && { L: f.L, U: f.U }
  },
  GPP: (A) => eliminare(A, true),
  cholesky,
  qr,
  pasQR,
}

// Matricele pe care le dă operația, cu numele din OPERATII; null când nu se poate face (un pivot nul, o matrice
// singulară, una care nu este pozitiv definită).
export function calculeaza(operatie: OperatieTip, A: Matrice, B: Matrice = A): Matrici | null {
  const d = CALCUL[operatie](A, B)
  if (!d) return null
  const dupaNume: Matrici = Array.isArray(d) ? { X: d } : d
  return Object.fromEntries(Object.entries(dupaNume).map(([f, M]) => [f, curata(M)]))
}

// det A, prin eliminare cu pivotare parțială
export function determinant(A: Matrice): number {
  const f = eliminare(A, true)
  if (!f) return 0
  // semnul permutării: câte perechi de linii și-au schimbat ordinea
  const unu = f.P.map((l) => l.indexOf(1))
  const inversiuni = unu.reduce((s, x, i) => s + unu.slice(i + 1).filter((y) => y < x).length, 0)
  return f.U.reduce((d, l, i) => d * l[i], inversiuni % 2 ? -1 : 1)
}

// Valorile proprii ale unei matrice simetrice, crescător: rotații care anulează pe rând elementele din afara
// diagonalei, până rămân neglijabile.
export function valoriProprii(A: Matrice): number[] {
  const S = A.map((l) => [...l])
  const n = S.length
  for (let tur = 0; tur < 60; tur++)
    for (let p = 0; p < n; p++)
      for (let q = p + 1; q < n; q++) {
        if (S[p][q] === 0) continue
        const u = Math.atan2(2 * S[p][q], S[q][q] - S[p][p]) / 2
        const [c, s] = [Math.cos(u), Math.sin(u)]
        for (const l of S) [l[p], l[q]] = [c * l[p] - s * l[q], s * l[p] + c * l[q]]
        for (let j = 0; j < n; j++) [S[p][j], S[q][j]] = [c * S[p][j] - s * S[q][j], s * S[p][j] + c * S[q][j]]
        S[p][q] = S[q][p] = 0
      }
  return S.map((l, i) => l[i]).sort((x, y) => x - y)
}

// În ce ordine intră operanzii în operație: la un produs cu o matrice de altă natură, în amândouă, dacă afirmația nu
// alege una.
export function inOrdine(a: Pick<Afirmatie, 'cu' | 'doar'>, A: Matrice, B?: Matrice): [Matrice, Matrice?][] {
  if (!B || !a.cu) return [[A, B]]
  return a.doar === 'AB' ? [[A, B]] : a.doar === 'BA' ? [[B, A]] : [[A, B], [B, A]]
}

// Are matricea `M`, ieșită din A și B, ce spune `r`? Lățimile unei benzi pot veni din ale operanzilor.
export function areRezultatul(r: Rezultat, da: Matrici, A: Matrice, B: Matrice = A): boolean {
  const M = da[r.factor ?? 'X']
  return !!M && are(r.natura, M, { latimi: typeof r.latimi === 'function' ? r.latimi(latimiBanda(A), latimiBanda(B)) : r.latimi })
}

const tine = (c: Conditie, A: Matrice, B?: Matrice): boolean => (typeof c === 'string' ? are(c, A) && (!B || are(c, B)) : c.tine(A, B))
// Au operanzii natura paginii și ipotezele din `daca`? Cu un al doilea operand de altă natură, ipotezele sunt ale
// primului.
export function auIpotezele(id: string, a: Pick<Afirmatie, 'cu' | 'daca'>, A: Matrice, B?: Matrice): boolean {
  return are(id, A) && (!B || are(a.cu ?? id, B)) && (a.daca ?? []).every((c) => tine(c, A, typeof c === 'string' && a.cu ? undefined : B))
}

// O matrice care are doar definițiile naturilor numite, fără să le verifice pe toate: pornește de la o valoare a
// uneia dintre ele, iar celelalte se repară pe loc (zerouri în afara tiparului, triunghiul inferior oglindit).
function aproape(ids: string[], k: number, n: number, rnd: Rnd): Matrice {
  const A = oricare(ids[k % ids.length], [n, n], rnd) as Matrice
  return ids.reduce((M, id) => {
    const d = natura(id)!
    return d.tip === 'matrice' && d.repara ? d.repara.aplica(M) : M
  }, A)
}

const INCERCARI = 2000
// Operanzii unei încercări, cu natura paginii și cu ipotezele afirmației. O afirmație ale cărei ipoteze nu se
// întâlnesc pe valorile generate ar trece neîncercată, deci oprește testul: ea își scrie operanzii în `valori`.
function operanzi(id: string, a: Pick<Afirmatie, 'operatie' | 'cu' | 'daca' | 'valori'>, n: number, rnd: Rnd): [Matrice, Matrice?] {
  const ids = [id, ...(a.daca ?? []).filter((c) => typeof c === 'string')]
  // al doilea operand pornește de la altă natură decât primul abia după ce primul le-a încercat pe toate
  const alDoilea = (k: number) => (a.cu ? (oricare(a.cu, [n, n], rnd) as Matrice) : aproape(ids, Math.floor(k / ids.length), n, rnd))
  const doi = a.operatie === 'suma' || a.operatie === 'produs'
  for (let k = 0; k < INCERCARI; k++) {
    const [A, B] = a.valori ? a.valori(n, rnd) : [aproape(ids, k, n, rnd), doi ? alDoilea(k) : undefined]
    if (auIpotezele(id, a, A, B)) return [A, B]
  }
  throw new Error(`nicio matrice "${id}" de ordin ${n} cu ipotezele afirmației, din ${INCERCARI}: scrie operanzii în \`valori\``)
}

// Semnele liniilor lui R se pot alege oricum: o afirmație nu are voie să țină de alegerea făcută aici.
function cuAlteSemne(operatie: OperatieTip, da: Matrici, rnd: Rnd): Matrici {
  if (operatie !== 'qr' && operatie !== 'pasQR') return da
  const n = (da.X ?? da.Q!).length
  const s = Array.from({ length: n }, () => (rnd() < 0.5 ? -1 : 1))
  const linii = (M: Matrice): Matrice => M.map((l, i) => l.map((x) => s[i] * x + 0))
  const coloane = (M: Matrice): Matrice => M.map((l) => l.map((x, j) => s[j] * x + 0))
  return operatie === 'qr' ? { Q: coloane(da.Q!), R: linii(da.R!) } : { X: linii(coloane(da.X!)) }
}

export interface Contra {
  // operanzii, în ordinea în care au intrat în operație
  A: Matrice
  B?: Matrice
  // null: operația nu s-a putut face, deși afirmația spune că rezultatul există
  da: Matrici | null
  lipseste: Rezultat
}

// Încearcă o afirmație cu `are` pe câte `cate` matrice de ordin n, pentru fiecare natură a paginii despre care
// vorbește: primul contraexemplu, sau null dacă nu l-a găsit.
export function incearca(t: Pick<TipMatrice, 'naturi'>, a: Afirmatie, o: { n: number; cate: number; samanta: number }): Contra | null {
  const rnd = generator(o.samanta)
  for (const id of t.naturi) {
    const cerute = (a.are ?? []).filter((r) => (r.din ?? id) === id)
    for (let k = 0; cerute.length && k < o.cate; k++) {
      const [A, B] = operanzi(id, a, o.n, rnd)
      for (const [S, D] of inOrdine(a, A, B)) {
        const calculat = calculeaza(a.operatie, S, D)
        const da = calculat && cuAlteSemne(a.operatie, calculat, rnd)
        const lipseste = da ? cerute.find((r) => !areRezultatul(r, da, A, B)) : cerute[0]
        if (lipseste) return { A: S, B: D, da, lipseste }
      }
    }
  }
  return null
}

// La fel pentru un fapt care are `proba`: prima matrice pe care nu ține, sau null.
export function incearcaFapt(t: Pick<TipMatrice, 'naturi'>, f: Fapt, o: { n: number; cate: number; samanta: number }): Matrice | null {
  const rnd = generator(o.samanta)
  for (const id of t.naturi)
    for (let k = 0; f.proba && k < o.cate; k++) {
      const [A] = operanzi(id, { operatie: 'transpusa', daca: f.daca }, o.n, rnd)
      if (!f.proba(A)) return A
    }
  return null
}

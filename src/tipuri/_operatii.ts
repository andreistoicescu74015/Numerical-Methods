// Operațiile din OPERATII, calculate în dublă precizie, și încercarea unei afirmații pe matrice care au doar
// definiția tipului. O încercare poate numai să infirme: adevărul unei afirmații stă în motivul ei.
import { generator, transpusa, unitate } from '../biblioteca/generatoare'
import { are, incalca, natura, oricare, rang } from '../natura'
import { latimiBanda, matrice, ori, prag, type Rnd } from '../naturi/_comun'
import type { Afirmatie, Calculat, Conditie, Fapt, Latimi, Matrice, Matrici, OperatieTip, Rezultat, TipMatrice } from './_forma'

// Rezultatul fără urmele rotunjirii: o valoare foarte aproape de un întreg devine acel întreg (deci 0 este chiar 0),
// iar două elemente oglindite devin egale când toată matricea este simetrică în limita pragului.
function curata(A: Matrice): Matrice {
  const sub = prag(A)
  const C = A.map((l) => l.map((x) => (Math.abs(x - Math.round(x)) <= sub ? Math.round(x) + 0 : x)))
  return C.every((l, i) => l.every((x, j) => Math.abs(x - C[j][i]) <= sub)) ? C.map((l, i) => l.map((x, j) => (j > i ? C[j][i] : x))) : C
}

// PA = LU, cu P = I fără pivotare; null la primul pivot nul de dinaintea ultimului pas
function eliminare(A: Matrice, cuPivotare: boolean): { P: Matrice; L: Matrice; U: Matrice } | null {
  const n = A.length
  const [P, L, U] = [unitate(n), matrice(n, n, () => 0), A.map((l) => [...l])]
  const sub = prag(A)
  for (let k = 0; k < n - 1; k++) {
    let p = k
    if (cuPivotare) for (let i = k + 1; i < n; i++) if (Math.abs(U[i][k]) > Math.abs(U[p][k])) p = i
    if (Math.abs(U[p][k]) <= sub) return null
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

// A = LDLᵀ: factorii eliminării fără pivotare, cu pivoții în D
function ldlt(A: Matrice): { L: Matrice; D: Matrice } | null {
  const f = are('simetrica', A) ? eliminare(A, false) : null
  return f && { L: f.L, D: f.U.map((l, i) => l.map((x, j) => (i === j ? x : 0))) }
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

const pasQR = (A: Matrice): Matrici | null => {
  const f = qr(A)
  return f && { X: ori(f.R, f.Q), ...f }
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
  ldlt,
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
export function inOrdine(cu: Afirmatie['cu'], A: Matrice, B?: Matrice): [Matrice, Matrice?][] {
  if (!B || !cu) return [[A, B]]
  return cu.doar === 'AB' ? [[A, B]] : cu.doar === 'BA' ? [[B, A]] : [[A, B], [B, A]]
}

// Sigur nu are matricea natura: la limită, unde dubla precizie nu poate hotărî, răspunsul este fals și aici, și la `are`.
// O condiție care neagă o natură se scrie așa, nu cu !are(...).
export const nuAre = (id: string, A: Matrice, latimi?: Latimi): boolean => !are(id, A, { latimi }) && !incalca(id, A, undefined, latimi)!.laLimita

// Are matricea ieșită din A și B ce spune `r`? Lățimile unei benzi pot veni din ale operanzilor. Un rezultat la limită
// trece: inversa lui I + uvᵀ, calculată, este de forma I + uvᵀ doar până la rotunjiri.
export function areRezultatul(r: Rezultat, da: Matrici, A: Matrice, B: Matrice = A): boolean {
  const M = da[r.factor ?? 'X']
  return !!M && !nuAre(r.natura, M, typeof r.latimi === 'function' ? r.latimi(latimiBanda(A), latimiBanda(B)) : r.latimi)
}

type Spus = Pick<Afirmatie, 'din' | 'daca' | 'valori'> & Partial<Pick<Afirmatie, 'operatie' | 'cu' | 'are'>>

// Naturile paginii despre care vorbește o afirmație sau un fapt.
export function naturiSpuse(t: Pick<TipMatrice, 'naturi'>, s: Pick<Spus, 'din' | 'are'>): string[] {
  const dinRezultat = (s.are ?? []).flatMap((r) => r.din ?? [])
  return s.din ? [s.din] : s.are?.length && dinRezultat.length === s.are.length ? t.naturi.filter((id) => dinRezultat.includes(id)) : t.naturi
}

const tine = (c: Conditie, A: Matrice, B?: Matrice): boolean => (typeof c === 'string' ? are(c, A) && (!B || are(c, B)) : c.tine(A, B))
// Au operanzii natura paginii și ipotezele din `daca`? Cu un al doilea operand de altă natură, ipotezele care sunt
// naturi sunt ale primului.
export function auIpotezele(id: string, s: Pick<Spus, 'cu' | 'daca'>, A: Matrice, B?: Matrice): boolean {
  return are(id, A) && (!B || are(s.cu?.natura ?? id, B)) && (s.daca ?? []).every((c) => tine(c, A, typeof c === 'string' && s.cu ? undefined : B))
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

// Nicio matrice de ordinul cerut cu ipotezele scrise: la ordinele mici poate să nu existe (orice matrice de ordin 1 este
// simetrică).
export class FaraMatrice extends Error {}

const INCERCARI = 2000
// Operanzii unei încercări, cu natura paginii și cu ipotezele scrise. Ce are ipoteze care nu se întâlnesc pe valorile
// generate ar trece neîncercat, deci oprește testul: își scrie matricele în `valori`.
function operanzi(id: string, s: Spus, n: number, rnd: Rnd): [Matrice, Matrice?] {
  const ids = [id, ...(s.daca ?? []).filter((c) => typeof c === 'string')]
  // al doilea operand pornește de la altă natură decât primul abia după ce primul le-a încercat pe toate
  const alDoilea = (k: number) => (s.cu ? (oricare(s.cu.natura, [n, n], rnd) as Matrice) : aproape(ids, Math.floor(k / ids.length), n, rnd))
  const doi = s.operatie === 'suma' || s.operatie === 'produs'
  for (let k = 0; k < INCERCARI; k++) {
    const [A, B] = s.valori ? s.valori(n, rnd) : [aproape(ids, k, n, rnd), doi ? alDoilea(k) : undefined]
    if (auIpotezele(id, s, A, B)) return [A, B]
  }
  throw new FaraMatrice(`nicio matrice "${id}" de ordin ${n} cu ipotezele scrise, din ${INCERCARI}: pune \`din\`, dacă nu este vorba despre toate naturile paginii, sau scrie matricele în \`valori\``)
}

// Semnele liniilor lui R se pot alege oricum: o afirmație nu are voie să țină de alegerea făcută aici.
function cuAlteSemne(operatie: OperatieTip, da: Matrici, rnd: Rnd): Matrici {
  if (operatie !== 'qr' && operatie !== 'pasQR') return da
  const s = da.Q!.map(() => (rnd() < 0.5 ? -1 : 1))
  const linii = (M: Matrice): Matrice => M.map((l, i) => l.map((x) => s[i] * x + 0))
  const coloane = (M: Matrice): Matrice => M.map((l) => l.map((x, j) => s[j] * x + 0))
  return { Q: coloane(da.Q!), R: linii(da.R!), ...(da.X && { X: linii(coloane(da.X)) }) }
}

export interface Incercare extends Calculat {
  // natura paginii din care este A
  natura: string
  // null: operația nu s-a putut face
  rezultat: Matrici | null
}
export interface Masura {
  n: number
  cate: number
  samanta: number
}

// Matricele pe care se încearcă o afirmație sau un fapt: câte `cate` de ordin n, pentru fiecare natură despre care
// vorbește, cu ce dă operația pe ele. Un produs cu o matrice de altă natură apare în fiecare ordine în care ține.
export function* incercari(t: Pick<TipMatrice, 'naturi'>, s: Spus, { n, cate, samanta }: Masura): Generator<Incercare> {
  const rnd = generator(samanta)
  for (const id of naturiSpuse(t, s))
    for (let k = 0; k < cate; k++) {
      const [A, B] = operanzi(id, s, n, rnd)
      if (!s.operatie) yield { n, A, da: {}, natura: id, rezultat: {} }
      else
        for (const [stanga, dreapta] of inOrdine(s.cu, A, B)) {
          const da = calculeaza(s.operatie, stanga, dreapta)
          const rezultat = da && cuAlteSemne(s.operatie, da, rnd)
          yield { n, A, B, da: rezultat ?? {}, natura: id, rezultat }
        }
    }
}

export interface Contra extends Incercare {
  // ce lipsește: rezultatul însuși, o natură a lui, ce spune `proba` sau, la `nuMerge`, oprirea
  lipseste: 'rezultatul' | 'proba' | 'oprirea' | Rezultat
}

// Primul contraexemplu al unei afirmații sau al unui fapt, sau null dacă nu l-a găsit. La `nuAre` se încearcă doar că
// rezultatul există și `proba`; că nu are natura o arată exemplul. La `nuMerge` cu ipoteze, operația se oprește pe toate
// matricele cu ele; fără ipoteze, exemplul arată una pe care se oprește.
export function incearca(t: Pick<TipMatrice, 'naturi'>, s: Afirmatie | Fapt, o: Masura): Contra | null {
  const oprire = 'nuMerge' in s && s.nuMerge
  if (oprire && !s.daca?.length) return null
  for (const x of incercari(t, s, o)) {
    if (oprire) {
      if (x.rezultat) return { ...x, lipseste: 'oprirea' }
      continue
    }
    if (!('operatie' in s)) {
      if (s.proba && !s.proba(x.A)) return { ...x, lipseste: 'proba' }
      continue
    }
    if (!x.rezultat) return { ...x, lipseste: 'rezultatul' }
    const natura = (s.are ?? []).find((r) => (r.din ?? x.natura) === x.natura && !areRezultatul(r, x.da, x.A, x.B))
    if (natura) return { ...x, lipseste: natura }
    if (s.proba && !s.proba(x)) return { ...x, lipseste: 'proba' }
  }
  return null
}

// Ce impart naturile din acest dosar: tipurile, algebra pe number[][], generatoarele cu intregi
// mici si verificarile cerute de mai multe naturi, cu textele lor. Numele incepe cu "_", deci
// fisierul nu este o natura.
import type { Text } from '../biblioteca/tipuri'
import type { Sursa } from '../surse'

export type Valoare = number | number[] | number[][]
export type Tip = 'matrice' | 'vector' | 'scalar'
export type Rnd = () => number

export interface Abatere {
  // cheia textului: din `abateri` al unei naturi, din ABATERI_COMUNE sau din src/i18n.ts
  cheie: string
  // argumentele mesajului, dupa numele intrarii
  args: (string | number)[]
}

// Ce primeste o natura pe langa valoare.
export interface Legaturi {
  // valorile intrarilor de care depinde natura (matricea sistemului, vectorul indexat), in ordinea
  // din campul `cu` al intrarii; una lipseste cat timp textul ei nu e o valoare
  cu: (Valoare | undefined)[]
  // latimile [inferioara, superioara] ale benzii, pentru naturile de tip banda
  latimi?: [number, number]
}

export interface Generare extends Legaturi {
  // dimensiunile cerute, cel putin 1: [linii, coloane] pentru o matrice, egale cand natura cere
  // una patrata; [lungime, 1] pentru un vector
  forma: [number, number]
}

// O natură: fișierul src/naturi/<id>.ts o exportă implicit. Aceeași înregistrare acoperă cele trei
// roluri: natura cerută de un algoritm (are `incalca`), felul doar de generat (fără `incalca`) și
// tipul de matrice din meniu (are `meniu` și `incalca`).
interface Def<T extends Tip, V extends Valoare> {
  // numele fisierului; cu el o numesc campurile `natura` si `aleator` ale unei intrari si meniul de tip
  id: string
  // tipul intrarii pe care o descrie
  tip: T
  // ce spune butonul "aleator" cand genereaza o valoare de felul acesta
  aleator?: Text
  // De ce valoarea nu are natura, sau null daca o are. Cu `incalca`, un algoritm o poate cere in
  // campul `natura` al unei intrari; fara, felul este doar de generat.
  incalca?: (v: V, l: Legaturi) => Abatere | null
  // textele abaterilor proprii, dupa cheie; {0} este numele intrarii, apoi vin argumentele abaterii
  abateri?: Record<string, Text>
  // cheile abaterilor de forma, cu care algoritmul nu poate rula
  deForma?: string[]
  // O valoare cu intregi mici care are natura. Lipsa: intregi intre -5 si 5, ca fara natura.
  genereaza?: (g: Generare, rnd: Rnd) => V
  // Proprietatea spusa despre intrare, ca in "n × n, nesingulara": randul unei ipoteze. Lipsa: titlul
  // din meniul de tipuri. O natura numita de o ipoteza are unul din doua.
  enunt?: Text
  // notiunea care o defineste
  notiune?: string
  // naturile pe care le are orice valoare cu natura aceasta, cu locul din curs; fara loc, decurge din definitie
  implica?: { id: string; sursa?: Sursa }[]
  // O valoare care are doar definitia, fara conditiile pe care le pune `genereaza` ca rularea sa reuseasca
  // (diagonala dominanta a unei tridiagonale). Lipsa: `genereaza` nu pune conditii in plus.
  oricare?: (g: Generare, rnd: Rnd) => V
  // O schimbare pe loc după care valoarea poate avea natura: zerouri în afara benzii, triunghiul inferior
  // copiat peste cel superior. Nu dă tot ce poate cere natura (o diagonală nenulă, pozitiv definirea), deci
  // rezultatul se verifică din nou. Lipsa: nu există una care să lase valoarea aproape aceeași.
  repara?: { text: Text; aplica: (v: V, l?: Legaturi) => V }
  // Pentru o matrice: trebuie sa fie patrata. "aleator" o genereaza patrata, iar una scrisa de mana
  // care nu e patrata opreste rularea.
  patrata?: T extends 'matrice' ? boolean : never
  // Pentru o matrice: tipul apare in meniul de langa ea, la locul `ordine`, cu acest titlu.
  meniu?: T extends 'matrice' ? { ordine: number; titlu: Text } : never
}

export type DefNatura = Def<'scalar', number> | Def<'vector', number[]> | Def<'matrice', number[][]>

export const abatere = (cheie: string, ...args: (string | number)[]): Abatere => ({ cheie, args })

export const esteMatrice = (v: Valoare | undefined): v is number[][] => Array.isArray(v) && Array.isArray(v[0])
export const esteVector = (v: Valoare | undefined): v is number[] => Array.isArray(v) && !Array.isArray(v[0])

// sub acest prag, fata de cel mai mare element, un pivot se socoteste nul
const PRAG = 1e-9

const scara = (A: number[][]): number => Math.max(1, ...A.flat().map(Math.abs))
export const matrice = (m: number, n: number, f: (i: number, j: number) => number): number[][] => Array.from({ length: m }, (_, i) => Array.from({ length: n }, (_, j) => f(i, j)))
export const ori = (A: number[][], B: number[][]): number[][] => A.map((l) => B[0].map((_, j) => l.reduce((s, x, k) => s + x * B[k][j], 0)))

// Primul pas k ≤ pana la care eliminarea fara pivotare da un pivot nul, adica det A[k] = 0; 0 daca niciunul.
export function pivotNul(A: number[][], pana: number): number {
  const T = A.map((l) => [...l])
  const prag = PRAG * scara(A)
  for (let k = 0; k < pana; k++) {
    if (Math.abs(T[k][k]) <= prag) return k + 1
    for (let i = k + 1; i < T.length; i++) {
      const mu = T[i][k] / T[k][k]
      for (let j = k; j < T.length; j++) T[i][j] -= mu * T[k][j]
    }
  }
  return 0
}

// Rangul, prin eliminare cu pivotare partiala pe o copie.
export function rang(A: number[][]): number {
  const T = A.map((l) => [...l])
  const m = T.length
  const n = T[0].length
  const prag = PRAG * scara(A)
  let r = 0
  for (let j = 0; j < n && r < m; j++) {
    let p = r
    for (let i = r + 1; i < m; i++) if (Math.abs(T[i][j]) > Math.abs(T[p][j])) p = i
    if (Math.abs(T[p][j]) <= prag) continue
    ;[T[r], T[p]] = [T[p], T[r]]
    for (let i = r + 1; i < m; i++) {
      const mu = T[i][j] / T[r][j]
      for (let c = j; c < n; c++) T[i][c] -= mu * T[r][c]
    }
    r++
  }
  return r
}

// Pasul la care factorizarea Cholesky da α ≤ 0; 0 daca reuseste. Citeste doar triunghiul inferior.
export function pasNepozitiv(A: number[][]): number {
  const n = A.length
  const prag = PRAG * scara(A)
  const L = A.map((l) => l.map(() => 0))
  for (let k = 0; k < n; k++) {
    let alfa = A[k][k]
    for (let j = 0; j < k; j++) alfa -= L[k][j] ** 2
    if (!(alfa > prag)) return k + 1
    L[k][k] = Math.sqrt(alfa)
    for (let i = k + 1; i < n; i++) {
      let s = A[i][k]
      for (let j = 0; j < k; j++) s -= L[i][j] * L[k][j]
      L[i][k] = s / L[k][k]
    }
  }
  return 0
}

// Ce poziții pot fi nenule; celelalte sunt 0 prin definiția tipului.
export type Tipar = (i: number, j: number) => boolean

// pozitia (i, j), de la 0, este in banda de latime inferioara r si superioara q
export const inBanda = (r: number, q: number): Tipar => (i, j) => i - j <= r && j - i <= q

// Lățimile benzii, citite din matrice: cât de departe de diagonală ajunge un element nenul, sub ea și
// deasupra ei.
export function latimiBanda(A: number[][]): [number, number] {
  let jos = 0
  let sus = 0
  A.forEach((l, i) =>
    l.forEach((x, j) => {
      if (x === 0) return
      jos = Math.max(jos, i - j)
      sus = Math.max(sus, j - i)
    }),
  )
  return [jos, sus]
}

// Textele abaterilor pe care le pot da mai multe naturi, prin verificarile de mai jos.
export const ABATERI_COMUNE: Record<string, Text> = {
  naturaDiagonala: { ro: 'Elementul ({1}, {1}) de pe diagonala lui {0} este 0, iar algoritmul împarte la el.', en: 'Diagonal entry ({1}, {1}) of {0} is 0, and the algorithm divides by it.' },
  naturaLider: {
    ro: 'Submatricea lider principală {0}[{1}] (colțul din stânga sus, de {1} x {1}) este singulară sau aproape: pivotul de la pasul {1} iese 0 sau practic 0 (sub 10⁻⁹ față de cel mai mare element al lui {0}), iar algoritmul împarte la el.',
    en: 'The leading principal submatrix {0}[{1}] (the top left corner, {1} x {1}) is singular or nearly so: the pivot of step {1} comes out 0 or practically 0 (below 10⁻⁹ relative to the largest entry of {0}), and the algorithm divides by it.',
  },
  naturaSingulara: {
    ro: '{0} este singulară sau aproape: chiar și cu pivotare, un pivot iese 0 sau practic 0 (sub 10⁻⁹ față de cel mai mare element al lui {0}). Dacă este singulară, Ax = b nu are soluție unică.',
    en: '{0} is singular or nearly so: even with pivoting, a pivot comes out 0 or practically 0 (below 10⁻⁹ relative to the largest entry of {0}). If it is singular, Ax = b has no unique solution.',
  },
  naturaNenul: { ro: '{0} nu poate fi vectorul nul: algoritmul împarte la norma lui.', en: '{0} cannot be the zero vector: the algorithm divides by its norm.' },
  naturaNesimetrica: { ro: '{0} nu este simetrică: elementul ({1}, {2}) este {3}, iar ({2}, {1}) este {4}.', en: '{0} is not symmetric: entry ({1}, {2}) is {3} and ({2}, {1}) is {4}.' },
  naturaBanda: {
    ro: '{0} nu este bandă de lățime inferioară {1} și superioară {2}: elementul ({3}, {4}) este {5}, dar algoritmul nu îl citește.',
    en: '{0} is not banded with lower width {1} and upper width {2}: entry ({3}, {4}) is {5}, but the algorithm does not read it.',
  },
}

// un zero pe diagonala unei matrice patrate
export function diagonalaNula(A: number[][]): Abatere | null {
  const i = A.findIndex((l, k) => l[k] === 0)
  return i < 0 ? null : abatere('naturaDiagonala', i + 1)
}

// o submatrice lider principala A[k], k = 1 : n-1, singulara
export function liderSingular(A: number[][]): Abatere | null {
  const k = pivotNul(A, A[0].length - 1)
  return k ? abatere('naturaLider', k) : null
}

export const matriceSingulara = (A: number[][]): Abatere | null => (rang(A) < A[0].length ? abatere('naturaSingulara') : null)

export const vectorNul = (v: number[]): Abatere | null => (v.every((x) => x === 0) ? abatere('naturaNenul') : null)

// primul element nenul din afara benzii de latime inferioara r si superioara q
export function afaraBenzii(A: number[][], r: number, q: number): Abatere | null {
  for (let i = 0; i < A.length; i++) for (let j = 0; j < A[i].length; j++) if ((i - j > r || j - i > q) && A[i][j] !== 0) return abatere('naturaBanda', r, q, i + 1, j + 1, A[i][j])
  return null
}

// matricea cu zerouri în afara tiparului
export const doarTiparul = (A: number[][], permis: Tipar): number[][] => A.map((l, i) => l.map((x, j) => (permis(i, j) ? x : 0)))

// Ce au la fel naturile care sunt doar un tipar de zerouri. Verificarea dă primul element nenul din afara
// lui, pe linii: argumentele abaterii sunt linia și coloana lui, de la 1, apoi valoarea. `oricare` pune
// în tipar orice valori, și zerouri. `text` spune ce face repararea.
export function dupaTipar(permis: Tipar, cheie: string, text: Text) {
  return {
    incalca(v: number[][]): Abatere | null {
      for (let i = 0; i < v.length; i++) for (let j = 0; j < v[i].length; j++) if (!permis(i, j) && v[i][j] !== 0) return abatere(cheie, i + 1, j + 1, v[i][j])
      return null
    },
    oricare: ({ forma: [m, n] }: Generare, rnd: Rnd): number[][] => matrice(m, n, (i, j) => (permis(i, j) ? oarecare(rnd) : 0)),
    repara: { text, aplica: (v: number[][]) => doarTiparul(v, permis) },
  }
}

// repararea simetriei; pe o matrice care nu este pătrată, un element fără oglindă rămâne cum era
export const OGLINDA = {
  text: { ro: 'copiază triunghiul inferior peste cel superior', en: 'copy the lower triangle over the upper one' },
  aplica: (A: number[][]): number[][] => A.map((l, i) => l.map((x, j) => (j > i ? (A[j]?.[i] ?? x) : x))),
}

// prima pereche de elemente care strică simetria: cel de sub diagonală, apoi oglinda lui
export function asimetrie(A: number[][], cheie: string): Abatere | null {
  for (let i = 0; i < A.length; i++) for (let j = 0; j < i; j++) if (A[i][j] !== A[j][i]) return abatere(cheie, i + 1, j + 1, A[i][j], A[j][i])
  return null
}

// suma modulelor elementelor de pe linia i, fără cel diagonal
export const sumaCelorlalte = (l: number[], i: number): number => l.reduce((s, x, j) => s + (j === i ? 0 : Math.abs(x)), 0)

// un număr calculat, scurtat pentru textul unei abateri
export const scurt = (x: number, cifre = 6): number => Number(x.toPrecision(cifre))

export const intre = (rnd: Rnd, a: number, b: number): number => a + Math.floor(rnd() * (b - a + 1))
export const semn = (rnd: Rnd): number => (rnd() < 0.5 ? -1 : 1)
export const alege = <T>(rnd: Rnd, variante: T[]): T => variante[intre(rnd, 0, variante.length - 1)]
// un intreg intre -5 si 5, ca fara natura
export const oarecare = (rnd: Rnd): number => intre(rnd, -5, 5)
// pana la 200 de incercari; aproape orice matrice de intregi mici trece din prima
export function pana<T>(genereaza: () => T, bun: (x: T) => boolean, altfel: () => T): T {
  for (let k = 0; k < 200; k++) {
    const x = genereaza()
    if (bun(x)) return x
  }
  return altfel()
}

// un vector de lungime n cu cel putin un element nenul
export const nenul = (n: number, rnd: Rnd): number[] =>
  pana(
    () => Array.from({ length: n }, () => oarecare(rnd)),
    (x) => x.some((e) => e !== 0),
    () => Array.from({ length: n }, () => 1),
  )

// Pe fiecare linie un element mai mare in modul decat de doua ori suma celorlalte, pe coloana
// i mod n. Pentru o matrice patrata inseamna strict diagonal dominanta pe linii, deci Jacobi si
// Gauss-Seidel converg si toate submatricele lider principale sunt nesingulare.
export function dominanta(m: number, n: number, rnd: Rnd, pastrat: (i: number, j: number) => boolean = () => true): number[][] {
  const A = matrice(m, n, (i, j) => (pastrat(i, j) ? intre(rnd, -2, 2) : 0))
  A.forEach((l, i) => {
    const j = i % n
    l[j] = semn(rnd) * (2 * l.reduce((s, x, c) => s + (c === j ? 0 : Math.abs(x)), 0) + intre(rnd, 1, 3))
  })
  return A
}

// Pe diagonala, un element mai mare in modul decat suma modulelor celorlalte de pe linie: strict
// diagonal dominanta pe linii, deci cu submatricele lider principale nesingulare.
export function cuDiagonalaDominanta(A: number[][], rnd: Rnd): number[][] {
  return A.map((l, i) => l.map((x, j) => (i === j ? semn(rnd) * (l.reduce((s, y, k) => s + (k === i ? 0 : Math.abs(y)), 0) + intre(rnd, 1, 3)) : x)))
}

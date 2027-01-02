// Ce impart naturile din acest dosar: tipurile, algebra pe number[][], generatoarele cu intregi
// mici si verificarile cerute de mai multe naturi, cu textele lor. Numele incepe cu "_", deci
// fisierul nu este o natura.
import type { Text } from '../biblioteca/tipuri'
import type { Sursa } from '../surse'
import { caIntregi, minorLider, rangExact } from './_exact'

export type Valoare = number | number[] | number[][]
export type Tip = 'matrice' | 'vector' | 'scalar'
export type Rnd = () => number

export interface Abatere {
  // cheia textului: din `abateri` al unei naturi, din ABATERI_COMUNE sau din src/i18n.ts
  cheie: string
  // argumentele mesajului, dupa numele intrarii
  args: (string | number)[]
  // Dubla precizie nu poate hotărî dacă valoarea are natura: este prea aproape de granița dintre cele care o au și
  // cele care nu o au. `are` răspunde nu și abaterea se arată, dar natura nu se socotește încălcată.
  laLimita?: true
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
export const laLimita = (cheie: string, ...args: (string | number)[]): Abatere => ({ cheie, args, laLimita: true })

export const esteMatrice = (v: Valoare | undefined): v is number[][] => Array.isArray(v) && Array.isArray(v[0])
export const esteVector = (v: Valoare | undefined): v is number[] => Array.isArray(v) && !Array.isArray(v[0])

// Un pivot de cel mult atât, 10⁻⁹ din cel mai mare modul al unui element, nu se deosebește sigur de 0 în dublă precizie.
// Ce rămâne sub prag se judecă exact (_exact.ts); dacă nici exact nu este 0, răspunsul este `laLimita`.
export const prag = (A: number[][]): number => 1e-9 * Math.max(...A.flat().map(Math.abs))
// Elementele sunt numere întregi păstrate exact, deci matricea scrisă și cea păstrată sunt aceeași și răspunsul
// exact este categoric. La 0.1 sau 1/3 nu sunt: [0.1 0.7; 0.3 2.1] este singulară doar așa cum e scrisă.
export const intregi = (A: number[][]): boolean => A.every((l) => l.every(Number.isSafeInteger))
// Câteva rotunjiri, față de mărimea unui număr: cu atât se poate deosebi de cel scris o zecimală păstrată în dublă
// precizie sau ieșită dintr-un calcul scurt.
export const ROTUNJIRI = 2 ** -50
export const matrice = (m: number, n: number, f: (i: number, j: number) => number): number[][] => Array.from({ length: m }, (_, i) => Array.from({ length: n }, (_, j) => f(i, j)))
export const ori = (A: number[][], B: number[][]): number[][] => A.map((l) => B[0].map((_, j) => l.reduce((s, x, k) => s + x * B[k][j], 0)))

// Rangul, prin eliminare cu pivotare completă pe o copie, cu pivoții de cel mult `sub` socotiți nuli. Pivotul este cel
// mai mare dintre elementele rămase, deci multiplicatorii sunt cel mult 1 în modul, iar rotunjirile rămân mult sub
// prag: ce trece de prag este sigur nenul, iar rangul adevărat nu este mai mic. Când tot ce rămâne este cel mult `sub`,
// se poate scădea chiar din A, de pe aceleași poziții, deci o matrice atât de apropiată de A are chiar rangul acesta.
export function rangCuPrag(A: number[][], sub: number): number {
  const T = A.map((l) => [...l])
  const pasi = Math.min(T.length, T[0].length)
  for (let r = 0; r < pasi; r++) {
    let [p, q] = [r, r]
    for (let i = r; i < T.length; i++) for (let j = r; j < T[0].length; j++) if (Math.abs(T[i][j]) > Math.abs(T[p][q])) [p, q] = [i, j]
    if (Math.abs(T[p][q]) <= sub) return r
    ;[T[r], T[p]] = [T[p], T[r]]
    for (const l of T) [l[r], l[q]] = [l[q], l[r]]
    for (let i = r + 1; i < T.length; i++) {
      const mu = T[i][r] / T[r][r]
      for (let j = r; j < T[0].length; j++) T[i][j] -= mu * T[r][j]
    }
  }
  return pasi
}

// A cu diagonala înmulțită cu f
export const cuDiagonala = (A: number[][], f: number): number[][] => A.map((l, i) => l.map((x, j) => (i === j ? f * x : x)))
// Simetrică și pozitiv definită (criteriul lui Sylvester), și dacă fiecare element al diagonalei scade cu 10⁻⁹ din el.
// Scăderea este relativă, deci răspunsul nu ține de mărimile elementelor: diag(1, 10⁻¹⁰) este sigur pozitiv definită.
export const sigurPozitivDefinita = (A: number[][]): boolean => !asimetrie(A, '') && !minorLider(intregi(A) ? A : cuDiagonala(A, 1 - 1e-9), A.length, true)

// Un motiv pentru care A și toate submatricele ei lider principale sunt nesingulare, oricât de mici ar fi unele elemente
// față de altele: este triunghiulară cu diagonala nenulă, strict diagonal dominantă, pe linii sau pe coloane, sau simetrică
// și pozitiv definită, iar fiecare submatrice lider principală este la fel. De aici, un "da" sigur la o natură trece la cele
// implicate de ea.
const sigurNesingulara = (A: number[][]): boolean =>
  A.length === A[0].length && (latimiBanda(A).includes(0) ? !diagonalaNula(A) : A.every((l, i) => dominantaLiniei(l, i) === 1) || A.every((_, j) => dominantaLiniei(A.map((l) => l[j]), j) === 1) || sigurPozitivDefinita(A))

// Rangul lui A. Cu `sigur` false, r este doar rangul unei matrice foarte apropiate: al lui A este cel puțin r.
export function judecaRang(A: number[][]): { r: number; sigur: boolean } {
  if (intregi(A)) return { r: rangExact(A), sigur: true }
  const r = rangCuPrag(A, prag(A))
  if (r === Math.min(A.length, A[0].length)) return { r, sigur: true }
  if (sigurNesingulara(A)) return { r: A.length, sigur: true }
  return { r, sigur: r === rangExact(A) }
}
export const rang = (A: number[][]): number => judecaRang(A).r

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

// Textele abaterilor pe care le pot da mai multe naturi, prin verificarile de mai jos. Ca și textele din fișierele
// naturilor, ele spun faptul și nu numesc un algoritm: pagina unui tip de matrice le arată singure.
export const ABATERI_COMUNE: Record<string, Text> = {
  naturaDiagonala: { ro: 'Elementul ({1}, {1}) de pe diagonala lui {0} este 0, iar pe diagonală trebuie să fie doar elemente nenule.', en: 'Diagonal entry ({1}, {1}) of {0} is 0, and all the diagonal entries must be nonzero.' },
  naturaLider: {
    ro: 'Submatricea lider principală {0}[{1}] (colțul din stânga sus, de {1} x {1}) este singulară: determinantul ei este 0.',
    en: 'The leading principal submatrix {0}[{1}] (the top left corner, {1} x {1}) is singular: its determinant is 0.',
  },
  naturaAproapeLider: {
    ro: 'Submatricea lider principală {0}[{1}] (colțul din stânga sus, de {1} x {1}) este singulară sau foarte aproape de una singulară: ajunge ca elementele ei să se schimbe cu cel mult 10⁻⁹ din cel mai mare modul al unui element al lui {0} ca să devină singulară.',
    en: 'The leading principal submatrix {0}[{1}] (the top left corner, {1} x {1}) is singular or very close to a singular matrix: changing its entries by at most 10⁻⁹ of the largest absolute value of an entry of {0} is enough to make it singular.',
  },
  naturaSingulara: {
    ro: '{0} este singulară: rangul ei este {1}, mai mic decât ordinul {2}. Un sistem cu {0} nu are soluție unică.',
    en: '{0} is singular: its rank is {1}, smaller than its order {2}. A system with {0} has no unique solution.',
  },
  naturaAproapeSingulara: {
    ro: '{0} este singulară sau foarte aproape de una singulară: ajunge ca elementele ei să se schimbe cu cel mult 10⁻⁹ din cel mai mare modul al unui element al ei ca să devină singulară. În dublă precizie, eliminarea se poate opri la un pivot 0, iar soluția unui sistem cu {0} poate avea multe cifre greșite.',
    en: '{0} is singular or very close to a singular matrix: changing its entries by at most 10⁻⁹ of the largest absolute value of an entry is enough to make it singular. In double precision the elimination may stop at a pivot 0, and the solution of a system with {0} may have many wrong digits.',
  },
  naturaNenul: { ro: '{0} este vectorul nul: are norma 0 și nu se poate împărți la ea.', en: '{0} is the zero vector: its norm is 0, and dividing by it is not possible.' },
  naturaNesimetrica: { ro: '{0} nu este simetrică: elementul ({1}, {2}) este {3}, iar ({2}, {1}) este {4}.', en: '{0} is not symmetric: entry ({1}, {2}) is {3} and ({2}, {1}) is {4}.' },
  naturaBanda: {
    ro: '{0} nu este bandă de lățime inferioară {1} și superioară {2}: elementul ({3}, {4}) este {5}, iar în afara benzii trebuie să fie doar zerouri.',
    en: '{0} is not banded with lower width {1} and upper width {2}: entry ({3}, {4}) is {5}, and outside the band there must be only zeros.',
  },
}

// un zero pe diagonala unei matrice patrate
export function diagonalaNula(A: number[][]): Abatere | null {
  const i = A.findIndex((l, k) => l[k] === 0)
  return i < 0 ? null : abatere('naturaDiagonala', i + 1)
}

// O submatrice lider principala A[k], k = 1 : pana, singulara; la limită, prima care nu se deosebește de una singulară.
export function liderSingular(A: number[][], pana = A[0].length - 1): Abatere | null {
  const k = minorLider(A, pana)
  if (k) return abatere('naturaLider', k)
  if (intregi(A) || sigurNesingulara(A)) return null
  const colt = (i: number) => A.slice(0, i).map((l) => l.slice(0, i))
  for (let i = 1; i <= pana; i++) if (rangCuPrag(colt(i), prag(A)) < i) return laLimita('naturaAproapeLider', i)
  return null
}

export function matriceSingulara(A: number[][]): Abatere | null {
  const { r, sigur } = judecaRang(A)
  return r === A[0].length ? null : sigur ? abatere('naturaSingulara', r, A[0].length) : laLimita('naturaAproapeSingulara')
}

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

// Este |a_ii| mai mare decât suma modulelor celorlalte elemente de pe linie: 1 da, -1 nu, 0 nu se poate spune, când
// diferența este de mărimea rotunjirilor (0.7 + 0.1 față de 0.8). O egalitate exactă în dublă precizie este un nu.
export function dominantaLiniei(l: number[], i: number): 1 | 0 | -1 {
  const z = caIntregi([l])[0].map((x) => (x < 0n ? -x : x))
  const suma = z.reduce((s, x) => s + x, 0n)
  const diferenta = 2n * z[i] - suma
  const mica = (diferenta < 0n ? -diferenta : diferenta) * BigInt(1 / ROTUNJIRI) <= suma
  return diferenta && mica && !intregi([l]) ? 0 : diferenta > 0n ? 1 : -1
}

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

// Valoarea dată de `genereaza` cu toate submatricele lider principale nesingulare, și A: pe ea merge eliminarea fără
// pivotare. Dacă 200 de încercări nu ajung, una cu diagonala dominantă.
export const cuLiderNesingulare = (genereaza: () => number[][], rnd: Rnd): number[][] =>
  pana(genereaza, (A) => !liderSingular(A, A.length), () => cuDiagonalaDominanta(genereaza(), rnd))

// Pe diagonala, un element mai mare in modul decat suma modulelor celorlalte de pe linie: strict
// diagonal dominanta pe linii, deci cu submatricele lider principale nesingulare.
export function cuDiagonalaDominanta(A: number[][], rnd: Rnd): number[][] {
  return A.map((l, i) => l.map((x, j) => (i === j ? semn(rnd) * (l.reduce((s, y, k) => s + (k === i ? 0 : Math.abs(y)), 0) + intre(rnd, 1, 3)) : x)))
}

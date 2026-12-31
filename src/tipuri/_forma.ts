// Pagina unui tip de matrice, src/tipuri/<id>.ts: aici sunt câmpurile care se scriu. Restul paginii vine din date
// (src/tipuri/index.ts): definiția, din noțiunile naturilor; desenul, din valorile generate; legăturile cu alte
// tipuri, din `implica`; algoritmii și câștigul lor, din fișe; verificarea și generatorul, din naturi.
import type { Text } from '../biblioteca/tipuri'
import type { Rnd } from '../naturi/_comun'
import type { Notiune } from '../notiuni/_tipuri'
import type { LocSursa } from '../surse'

export type { Rnd, Text }
export type Matrice = number[][]
// [inferioară, superioară]: câte diagonale sub cea principală și câte deasupra ei pot avea elemente nenule
export type Latimi = [number, number]

// Operațiile despre care vorbește o pagină, în ordinea în care se arată: listă închisă. Lângă fiecare, matricele
// pe care le dă; X este rezultatul care nu are un nume al lui.
export const OPERATII = {
  transpusa: ['X'],
  suma: ['X'],
  produs: ['X'],
  inversa: ['X'],
  // A = LU, fără pivotare, cu 1 pe diagonala lui L
  G: ['L', 'U'],
  // PA = LU, cu pivotare parțială
  GPP: ['P', 'L', 'U'],
  // A = LLᵀ
  cholesky: ['L'],
  // A = QR
  qr: ['Q', 'R'],
  // A = QR, apoi RQ: un pas al algoritmului QR, fără deplasare
  pasQR: ['X'],
} as const satisfies Record<string, readonly string[]>
export type OperatieTip = keyof typeof OPERATII
export type Factor = 'X' | 'P' | 'L' | 'U' | 'Q' | 'R'
export type Matrici = Partial<Record<Factor, Matrice>>
// Ce înseamnă o literă dintr-o formulă: un număr, o matrice (un vector este o coloană) sau un șir, d_k.
export type Semn = number | Matrice | ((k: number) => number)

// O ipoteză în plus față de tip: id-ul unei naturi sau, când nu există una (AB = BA), o condiție cu verificarea ei.
export type Conditie = string | { text: Text; tine: (A: Matrice, B?: Matrice) => boolean }

// Ce are la fel o afirmație și un fapt.
interface Spus {
  // Una sau două propoziții adevărate singure, cu toate ipotezele lor, și cele din `daca`.
  text: Text
  // LaTeX
  formula?: string
  // De ce, în câteva rânduri. Ține pentru orice n: ce iese pe matricele încercate nu este un motiv.
  motiv: Text
  // Demonstrația întreagă, pliată, când motivul nu ajunge; are forma celei a unei noțiuni.
  demonstratie?: Notiune['demonstratie']
  // Noțiunea care spune același lucru mai pe larg. Demonstrația ei se deschide de aici, deci nu se repetă.
  notiune?: string
  // Ce trebuie să aibă matricea, pe lângă tip; la o sumă sau la un produs, fiecare dintre cele două, în afară de cea
  // din `cu`. O condiție fără natură le primește pe amândouă.
  daca?: Conditie[]
  // De unde este; lipsa: demonstrat aici, în `motiv` sau în `demonstratie`.
  sursa?: LocSursa[]
}

// Ce are rezultatul unei operații.
export interface Rezultat {
  natura: string
  // Pentru natura 'banda': lățimile, sau cum ies din ale operanzilor (r și q se adună la un produs).
  latimi?: Latimi | ((a: Latimi, b: Latimi) => Latimi)
  // Matricea despre care este vorba, când operația dă mai multe; lipsa: X.
  factor?: Factor
  // Pe o pagină cu mai multe naturi, natura operandului: transpusa uneia inferior triunghiulare este superior
  // triunghiulară. Lipsa: oricare dintre ele.
  din?: string
}

// Un exemplu calculat de mână, cu numere mici. Testul reface calculul.
export interface Exemplu {
  A: Matrice
  B?: Matrice
  // La `qr` și la `pasQR`, R are diagonala pozitivă: semnele liniilor lui se pot alege.
  rezultat: Matrici
}

// Ce se știe despre rezultatul unei operații cu matrice de acest tip. O afirmație spune un singur lucru.
export type Afirmatie = Spus & {
  operatie: OperatieTip
  // Al doilea operand, B, este de altă natură decât tipul paginii. A este mereu matricea paginii.
  cu?: string
  // La un produs cu `cu`: singura ordine în care ține afirmația. Lipsa: ține și pentru AB, și pentru BA.
  doar?: 'AB' | 'BA'
  // Operanzii de încercat, când cei generați au prea rar ipotezele (două matrice simetrice cu AB = BA).
  valori?: (n: number, rnd: Rnd) => [Matrice] | [Matrice, Matrice]
} & (
    | // Rezultatul există și are toate acestea, pentru orice matrice cu ipotezele scrise.
    { are: Rezultat[]; exemplu?: Exemplu; nuAre?: never; nuMerge?: never }
    // Rezultatul există, dar în general nu are asta: exemplul o arată.
    | { nuAre: Rezultat; exemplu: Exemplu; are?: never; nuMerge?: never }
    // Operația nu se poate face pe orice matrice a tipului: exemplul este una pe care se oprește.
    | { nuMerge: true; exemplu: Omit<Exemplu, 'rezultat'>; are?: never; nuAre?: never }
  )

export type Fapt = Spus & {
  ce: 'memorie' | 'determinant' | 'valoriProprii' | 'sistem' | 'altul'
  // Faptul, încercat pe o matrice care are tipul și ipotezele din `daca`. Poate doar să îl infirme.
  proba?: (A: Matrice) => boolean
}

export interface TipMatrice {
  // numele fișierului și cheia din adresă
  id: string
  // locul în lista tipurilor
  ordine: number
  titlu: Text
  // Naturile paginii: triunghiulara are și `inferior`, și `superior`. O natură stă pe o singură pagină.
  naturi: string[]
  // De ce contează tipul, în câteva rânduri: unde apare și ce se câștigă cu el.
  rost: Text
  // de unde este ce spune `rost`, când nu se vede din el
  sursa?: LocSursa[]
  // Alte noțiuni de citit, în afara celor care definesc naturile paginii.
  notiuni: string[]
  // În ordinea din OPERATII. La aceeași operație, întâi ce are rezultatul, apoi ce nu are.
  afirmatii: Afirmatie[]
  fapte: Fapt[]
}

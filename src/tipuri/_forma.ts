// Pagina unui tip de matrice, src/tipuri/<id>.ts: aici sunt câmpurile care se scriu. Restul paginii vine din date
// (src/tipuri/index.ts): definiția, din noțiunile naturilor; desenul, din valorile generate; legăturile cu alte
// tipuri, din `implica`; algoritmii și câștigul lor, din fișe; verificarea și generatorul, din naturi.
//
// Ce se scrie se leagă de ce se încearcă: testul calculează fiecare formulă pe matrice ale tipului, socotește din nou
// fiecare număr din `numere`, compară cele două limbi și cere ca textul să numească operația, tipul, ipotezele și
// naturile rezultatului, și niciuna în plus.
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
  // A = LDLᵀ, pentru A simetrică, cu 1 pe diagonala lui L
  ldlt: ['L', 'D'],
  // A = LLᵀ
  cholesky: ['L'],
  // A = QR
  qr: ['Q', 'R'],
  // A = QR, apoi X = RQ: un pas al algoritmului QR, fără deplasare
  pasQR: ['X', 'Q', 'R'],
} as const satisfies Record<string, readonly string[]>
export type OperatieTip = keyof typeof OPERATII
export type Factor = 'X' | 'P' | 'L' | 'U' | 'D' | 'Q' | 'R'
export type Matrici = Partial<Record<Factor, Matrice>>

// O ipoteză în plus față de tip: id-ul unei naturi sau, când nu există una, o condiție cu verificarea ei. `spus` sunt
// cuvintele cu care o spune textul, la literă: 'AB = BA', 'nu este simetrică'.
export type Conditie = string | { spus: Text; tine: (A: Matrice, B?: Matrice) => boolean }

// Ce s-a calculat într-o încercare: operanzii și ce a dat operația ({} la un fapt).
export interface Calculat {
  n: number
  A: Matrice
  B?: Matrice
  da: Matrici
}
// Ce înseamnă o literă dintr-o formulă: un număr, o matrice (un vector este o coloană) sau un șir, d_k.
export type Semn = number | Matrice | ((k: number) => number)

// Ce au la fel o afirmație și un fapt.
interface Spus {
  // Una sau două propoziții adevărate singure: numesc tipul și toate ipotezele, și cele din `daca`.
  text: Text
  // LaTeX pe care testul îl calculează pe matricele încercate, la toți indicii: tests/calcul-latex.ts spune ce poate
  // conține. Domeniul indicilor se scrie la sfârșit, în paranteză: `\quad (k = 1 : n - 1)`. La o afirmație numește
  // rezultatul: un factor, (TS), T^T, T^{-1}. Un factor egal cu matricea unitate se spune aici: 'L = I'.
  formula?: string
  // Ce înseamnă literele formulelor care nu sunt nici matricele operației, nici n, nici indici.
  semne?: (c: Calculat) => Record<string, Semn>
  // De ce, în câteva rânduri. Ține pentru orice n: ce iese pe matricele încercate, sau pe un exemplu, nu este un motiv.
  motiv: Text
  // Demonstrația întreagă, pliată, când motivul nu ajunge; are forma celei a unei noțiuni.
  demonstratie?: Notiune['demonstratie']
  // Noțiunea care spune același lucru mai pe larg; dacă are o demonstrație, ea se deschide de aici și nu se repetă.
  notiune?: string
  // Pe o pagină cu mai multe naturi: cea despre care vorbește. Lipsa: toate.
  din?: string
  // Ce trebuie să aibă matricea, pe lângă tip, și la un fapt; la o sumă sau la un produs, fiecare dintre cele două, în afară de cea
  // din `cu`. O condiție fără natură le primește pe amândouă, deci așa se cere ceva și de la cea din `cu`: U cu diagonala
  // nenulă. Fiecare trebuie să fie necesară.
  daca?: Conditie[]
  // Matricele de încercat, când cele generate au prea rar ipotezele (două matrice simetrice cu AB = BA). Textul și `daca`
  // spun care sunt: ce ține numai pe ele, spus despre toate, este refuzat.
  valori?: (n: number, rnd: Rnd) => [Matrice] | [Matrice, Matrice]
  // Numerele spuse în text sau în motiv, scrise ca acolo ('8n − 7', '539'), fiecare cu socoteala lui: o numărătoare,
  // nu încă o dată formula. Orice cost și orice număr de elemente este aici și ține de la n = 1; altfel textul spune
  // "pentru n ≥ 2".
  numere?: Record<string, (n: number) => number>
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
  // Ca la Spus, când aceeași afirmație spune altceva despre fiecare natură: transpusa uneia inferior triunghiulare este
  // superior triunghiulară, și invers.
  din?: string
}

// Un exemplu calculat de mână, cu numere mici. Testul reface calculul.
export interface Exemplu {
  A: Matrice
  B?: Matrice
  // La `qr` și la `pasQR`, R are diagonala pozitivă: semnele liniilor lui se pot alege.
  rezultat: Matrici
  // ce se vede pe el, când nu se vede singur: de ce a ajuns prima linie ultima, care sunt u și v
  text?: Text
}

// Ce se știe despre rezultatul unei operații cu matrice de acest tip. O afirmație spune un singur lucru.
export type Afirmatie = Spus & {
  operatie: OperatieTip
  // Al doilea operand, B, este de altă natură decât tipul paginii; A este mereu matricea paginii. `litera` este a lui
  // B. `doar`: singura ordine în care ține afirmația, la un produs; lipsa: ține și pentru AB, și pentru BA.
  cu?: { natura: string; litera: string; doar?: 'AB' | 'BA' }
  // Ce spune textul și nu are o natură: un singur element pe coloană, pivoți pozitivi, un rang. Se încearcă pe fiecare
  // rezultat, la orice fel de afirmație, și trebuie să poată cădea: pe un rezultat cu un element schimbat.
  proba?: (c: Calculat) => boolean
} & (
    | // Rezultatul există și are toate acestea, pentru orice matrice cu ipotezele scrise.
    { are: Rezultat[]; exemplu?: Exemplu; nuAre?: never; nuMerge?: never; seFace?: never }
    // Operația se poate face pe orice matrice cu ipotezele scrise, iar rezultatul trece de `proba` sau de `formula`: cel
    // puțin una este scrisă.
    | { seFace: true; exemplu?: Exemplu; are?: never; nuAre?: never; nuMerge?: never }
    // Rezultatul există, dar în general nu are asta: exemplul o arată.
    | { nuAre: Rezultat; exemplu: Exemplu; are?: never; nuMerge?: never; seFace?: never }
    // Operația nu se poate face pe orice matrice a tipului: exemplul este una pe care se oprește. Fără `daca`, textul spune
    // "se poate opri"; cu `daca`, "se oprește", iar testul o încearcă pe toate.
    | { nuMerge: true; exemplu: Omit<Exemplu, 'rezultat'>; are?: never; nuAre?: never; seFace?: never }
  )

export type Fapt = Spus & {
  // `dvs`: valorile singulare și descompunerea; `cmmp`: cele mai mici pătrate. Numele care sunt și ale unei probleme
  // din fișe (`Problema`) sunt aceleași.
  ce: 'memorie' | 'produsVector' | 'norma' | 'determinant' | 'rang' | 'valoriProprii' | 'dvs' | 'sistem' | 'cmmp' | 'altul'
  // despre ce este, în câteva cuvinte; se cere la 'altul'
  titlu?: Text
  // Faptul, încercat pe o matrice care are tipul și ipotezele din `daca`. Un fapt are `proba`, `formula` sau `numere`.
  proba?: (A: Matrice) => boolean
}

export interface TipMatrice {
  // numele fișierului și cheia din adresă
  id: string
  // După el se sortează lista tipurilor. Numărul arătat, "4 din 15", este locul în lista sortată, deci nu se scrie.
  ordine: number
  titlu: Text
  // Definiția tipului, în lista celor 15 tipuri, sub titlu sau după el, pe cel mult două rânduri (85 de caractere; 60 când
  // rândul are două desene). Verificarea o spune și la un da, după două puncte: "A este tridiagonală: doar zerouri în afara
  // ...". Matricea verificată poate fi și o copie, deci textul nu numește nicio matrice.
  definitie: Text
  // Naturile paginii: triunghiulara are și `inferior`, și `superior`. O natură stă pe o singură pagină.
  naturi: string[]
  // Cele care sunt chiar tipul din titlu: o matrice este de tipul paginii când are una dintre ele. De aici vin răspunsul
  // verificării, bifa din lista tipurilor și ce se păstrează la o operație. Pagina "Matrice nesingulară" vorbește și despre
  // cele singulare, dar o matrice singulară nu este de tipul ei. Lipsa: toate; se cere când pagina are mai multe.
  tipul?: string[]
  // Când pagina are mai multe naturi, numele scurt al fiecăreia: "inferior", "superior", "unitate". Stă sub desenul ei, în
  // comutatorul care alege un fel și deasupra unei afirmații. Felul afirmației nu se scrie: îl spun `din`, `daca` și `cu`.
  feluri?: Record<string, Text>
  // Ce spune verificarea la un da când numele naturii și definiția scurtă nu ajung: la o pagină cu mai multe naturi, câte un
  // text pentru fiecare; la una singură, când cele două puse împreună nu se citesc bine. {0} este matricea verificată.
  confirmare?: Record<string, Text>
  // Literele paginii: A este matricea tipului, B a doua, la o sumă sau la un produs. Elementele au litera mică, t_ij. Nu
  // sunt literele unui factor dintr-o afirmație a paginii: într-o formulă, factorul le-ar lua locul.
  litere: { A: string; B: string }
  // Literele, spuse o singură dată, la începutul paginii, împreună cu definiția scurtă: "T și S sunt tridiagonale,
  // adică t_ij = 0 pentru |i − j| > 1". Zerourile se spun chiar așa, pentru fiecare natură care are un tipar, iar testul
  // le compară cu desenul. O literă care nu este aici, nici factor al operației, se spune în textul care o folosește.
  notatie: Text
  // De ce contează tipul, în câteva rânduri: unde apare, ce algoritm îl dă și ce se câștigă cu el.
  rost: Text
  // de unde este ce spune `rost`, când nu se vede din el
  sursa?: LocSursa[]
  // Alte noțiuni de citit, în afara celor care definesc naturile paginii.
  notiuni: string[]
  // În ordinea din OPERATII. La aceeași operație, întâi ce are rezultatul, apoi ce nu are. Din ele se calculează dacă tipul
  // se păstrează (_raspuns.ts), deci afirmațiile unei operații spun și asta: `are` cu o natură a paginii sau cu una mai
  // îngustă, `nuAre` cu natura paginii.
  afirmatii: Afirmatie[]
  // Operațiile fără nicio afirmație: de ce, într-o propoziție pentru student ("Eliminarea strică simetria ..."). Pe rând se
  // arată cu "fără enunț" în locul răspunsului.
  faraAfirmatie: Partial<Record<OperatieTip, Text>>
  fapte: Fapt[]
}

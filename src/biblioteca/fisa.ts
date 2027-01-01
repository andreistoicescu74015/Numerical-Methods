// Fisa unui algoritm: ce scrie un fisier src/biblioteca/<capitol>/<ID>.ts, fiecare fapt o singura data.
// Biblioteca da mai departe un `Algoritm` (src/biblioteca/tipuri.ts), cu campurile deduse din fisa la
// incarcare (src/biblioteca/deduse.ts) si cu fisa alaturi, in `fisa`. Ce se poate deduce din pseudocod sau
// din rulare nu are camp. Aici sunt doar tipuri.
import type { Algoritm as AlgoritmAzi, Etapa as EtapaAzi, Intrare as IntrareAzi, Marimi, Teste as TesteAzi, Text, Zerouri } from './tipuri'
import type { ExempluCarte } from '../conditionare'
import type { Greseala } from '../greseli'
import type { Tablou } from '../motor/valori'
import type { Verificator } from '../motor/verificare'
import type { LocSursa, Sursa } from '../surse'

export type { Marimi, Text, Zerouri }

// Valorile intrarilor unui algoritm, dupa numele lor.
export type Valori = Record<string, number | number[] | number[][]>

// ---------------------------------------------------------------- sursele

// Un loc care descrie algoritmul sau pe care se sprijina textele lui. Locul unui exemplu, al unei
// ipoteze, al unui invariant sau al unei marimi se scrie langa ele, nu aici. In partea "Sursa" se arata
// "Pseudocodul: Cursul IV", iar cu `pentru`, "Stabilitatea: cartea cursului, sectiunea 2.8"; dupa locurile
// acestea vin al invariantului si al exemplului de pornire, luate de langa ele.
export type SursaAlgoritm = LocSursa & { ce: 'pseudocod' | 'teorie' | 'cost' | 'problema' }

// Ce nu este aici ca in sursa: o linie adaugata sau schimbata, o notatie, un cost numarat altfel, o
// greseala a sursei. Se arata in partea "Sursa" si este singurul text al fisei care vorbeste despre surse,
// pentru ca aici sursa este chiar informatia.
export type Deosebire = {
  // Liniile de aici de care tine; lipsa: nu tine de o anumita linie. Fiecare linie adaugata sau
  // schimbata are o deosebire; comentariul ei din pseudocod spune ce face linia, nu ca lipseste din sursa.
  linii?: [number, number]
} & (
  // ce este aici, de ce, si ce este in sursa, destul cat sa nu fie nevoie de ea
  | { text: Text; greseala?: undefined }
  // Sursa greseste. O greseala corectata in pseudocod este tot o singura deosebire. Aici sunt toate greselile gasite
  // despre algoritmul acesta, si cele din derivarea lui. `scrie` este o propozitie intreaga, cu fragmentul gresit intre
  // ghilimele, acelasi in amandoua limbile (in engleza, cu intelesul in paranteza); cand sursa omite ceva, spune ce
  // lipseste, fara ghilimele. `corect` nu repeta ca este corect: pagina are eticheta. Fiecare tine si singura, pentru ca
  // greseala se vede si pe pagina care le strange pe toate. `text`: ce este aici, doar cand nu reiese din greseala.
  | { text?: Text; greseala: Greseala }
)

// ---------------------------------------------------------------- intrarile

// O ipoteza din curs despre o intrare. Starea ei pe valoarea scrisa o da natura; ce se intampla fara ea
// arata exemplele care o incalca, gasite prin calcul, deci nu se scrie aici.
export type Ipoteza = (
  | {
      // id-ul unei naturi care are `incalca`; enuntul randului este al ei
      natura: string
      text?: never
    }
  | {
      // enuntul unei ipoteze pe care aplicatia nu o poate verifica pe o valoare; continua descrierea
      // intrarii, ca enuntul unei naturi: "n × n, cu vectorii proprii care formeaza o baza"
      text: Text
      natura?: never
    }
) & {
  // conditie suficienta: cu ea algoritmul reuseste sigur, fara ea se poate sa reuseasca sau nu.
  // Lipsa: ipoteza este ceruta.
  suficienta?: true
  // teorema sau locul care o cere; lipsa la cerintele de forma ale aplicatiei (toleranta, maxiter)
  sursa?: Sursa
}

export interface Intrare {
  nume: string
  tip: 'matrice' | 'vector' | 'scalar'
  // forma si rolul, fara ipoteze: "n × n", "lungime n, vectorul de pornire"
  descriere: Text
  ipoteze?: Ipoteza[]
  // ce genereaza "aleator", cand nu ajunge generatorul primei ipoteze cerute: id-ul unei naturi care le
  // are pe toate (tridiagonala si pozitiv definita) sau care da mai mult (o conditie de convergenta)
  aleator?: string
  // Intrarea este o iesire a altui algoritm: u si β ale lui RF sunt date de RFG. "aleator" il ruleaza pe o valoare a primei
  // lui intrari si ii ia iesirea `iesire`, odata cu celelalte intrari care vin de la el; `cu` da restul intrarilor lui.
  // Cand prima dintre ele este o matrice, tipul ei se poate alege din meniu; atunci algoritmul nu se ruleaza, deci natura
  // fiecareia dintre celelalte trebuie sa genereze o valoare potrivita cu orice matrice: la GQR, β cu zerouri.
  vineDin?: IntrareAzi['vineDin']
  // intrarile de care depinde o ipoteza, latimile benzii, dimensiunea luata de la alta intrare, ca in `Algoritm`
  cu?: IntrareAzi['cu']
  latimi?: IntrareAzi['latimi']
  dimensiune?: IntrareAzi['dimensiune']
}

// Un set de intrari cu rost: cel de pornire, un caz la limita, unul pe care algoritmul se opreste sau
// da alt rezultat. Ce ipoteza incalca, linia la care se opreste si ce algoritm inrudit il duce la capat
// se afla ruland, deci nu se scriu.
export interface Exemplu {
  // cheia din adresa, din lectii si din "Arata-mi" al unei notiuni; nu se mai schimba dupa publicare
  id: string
  titlu: Text
  // ce se vede pe el si de ce, cu numerele care ies din rulare
  explicatie: Text
  // valorile tuturor intrarilor
  valori: Valori
  // cifrele semnificative ale aritmeticii; lipsa: dubla precizie
  cifre?: number
  // de unde este; lipsa: ales in aplicatie
  sursa?: Sursa
  // cum se termina; 'altRezultat': ajunge la capat fara niciun semnal, dar un reziduu din `verifica`
  // trece de prag
  final: 'gata' | 'altRezultat' | 'stop' | 'eroare'
}

// ---------------------------------------------------------------- functiile de biblioteca

export interface Echivalent {
  // apelul, cu numele intreg al functiei: 'scipy.linalg.lu_factor(A)'
  apel: string
  // cu ce difera de algoritm ce intoarce functia sau cum lucreaza, in propozitii intregi; lipsa: nimic
  diferenta?: Text
}

// ---------------------------------------------------------------- relatiile cu alti algoritmi

// 'structura': aceeasi problema, pe o matrice cu o forma anume (zerouri, simetrie, rang 1);
// 'caz': cazul particular al celuilalt (o singura coloana, L = I);
// 'ordine': aceleasi operatii, cu buclele in alta ordine;
// 'scriere': acelasi algoritm, cu alta memorare sau scalare (forma din laborator);
// 'oglinda': pe linii in loc de coloane, sau de la coada la cap;
// 'metoda': alta metoda pentru aceeasi problema;
// 'continua': porneste de la iesirile celuilalt sau il cuprinde desfasurat.
// La primele patru, algoritmul se arata in catalog sub celalalt, daca sunt in acelasi grup.
export type FelLegatura = 'structura' | 'caz' | 'ordine' | 'scriere' | 'oglinda' | 'metoda' | 'continua'

// O relatie se scrie o singura data, in fisa care vorbeste despre celalalt (varianta, nu baza); pagina
// celuilalt o afla prin calcul. Ordinea din lista este ordinea importantei. Apelurile din pseudocod nu
// se scriu: "foloseste" si "folosit de" se citesc din `sursa`.
export interface Legatura {
  cu: string
  fel: FelLegatura
  // ce este altfel aici fata de celalalt
  schimbare: Text
  // Ce se castiga sau ce se pierde: flopi, memorie, stabilitate. Prima propozitie spune castigul si pretul, pentru ca
  // blocul "De reținut" o poate arata doar pe ea. Se poate citi si pe pagina celuilalt algoritm, deci nu spune "aici".
  castig?: Text
  // Cum se obtin intrarile celuilalt din cele de aici: numele care difera ({ T: 'A' }), sau o functie,
  // cand matricea celuilalt nu este o intrare de aici (A = I + uvᵀ, din u si v). Lipsa: aceleasi nume.
  intrari?: Record<string, string> | ((v: Valori) => Valori)
}

// ---------------------------------------------------------------- ce se arata pe parcursul rularii

// Ce primesc functiile fisei la un pas al rularii. Il construieste aplicatia (moment.ts), deci fisa nu
// importa interpretorul. Pozitiile sunt de la 1, ca in pseudocod.
export interface Moment {
  // intrarile, asa cum au fost date
  intrari: Record<string, Tablou | number>
  // tablourile si scalarii dupa pasul curent
  stare: Record<string, Tablou>
  scalari: Record<string, number>
  // pasii incheiati ai buclei principale, "pentru" sau "cat timp"; 0 cat timp nu s-a incheiat niciunul
  // si la un algoritm fara bucla
  completi: number
  // bucla principala s-a incheiat sau nu a avut niciun pas; ramane false cand rularea se opreste ori se incheie
  // cu "ieși" in mijlocul unui pas. La un algoritm fara bucla: rularea a ajuns la capat
  final: boolean
  // pozitiile "i:j" ale unui tablou calculate pana acum (un vector are j = 1); o declaratie, "fie L[n,n]", nu
  // calculeaza niciuna
  scrise: (tablou: string) => ReadonlySet<string>
  // dintre ele, cele calculate de la inceputul pasului in curs al buclei principale; inainte de bucla, de la
  // inceputul rularii, iar dupa ea, de la iesirea din bucla
  scriseInPas: (tablou: string) => ReadonlySet<string>
  // dintre cele calculate pana acum, cele a caror ultima scriere a fost o valoare pastrata pentru mai tarziu, cu
  // eticheta μ sau u: celulele mov din grila
  pastrate: (tablou: string) => ReadonlySet<string>
  // tabloul este rezultatul unui apel, U ← GPP(A): algoritmul apelat s-a incheiat, deci ce nu a scris el nu mai
  // urmeaza sa fie calculat
  dinApel: (tablou: string) => boolean
  // valorile unui tablou, de la intrare si dupa fiecare pas care il schimba, pana acum; zerourile unei
  // declaratii nu sunt printre ele
  drum: (tablou: string) => number[][]
}

// O grila cu pozitii care nu au inca o valoare; ele se deseneaza goale, nu cu 0.
export interface Grila {
  tablou: Tablou
  necalculate: ReadonlySet<string>
}

// O matrice sau un vector din formula pe care pseudocodul nu il are ca tablou: L, U, P, Q, B = D⁻¹N.
export interface Vedere {
  // numele grilei, ca in formula din `forma`
  nume: string
  // ce tine si cum intra in formula
  text: Text
  // null: la acest pas nu are ce arata
  calcul: (m: Moment) => Tablou | Grila | null
}

// Ce ramane adevarat dupa fiecare pas al buclei principale, cu masura abaterii.
export interface Invariant {
  // enuntul la momentul dat, ca formula si in cuvinte, cu singularul lui ("prima coloana") si cu forma
  // de la sfarsit
  tex: (m: Moment) => string
  text: (m: Moment) => Text
  // cea mai mare abatere, raportata la cele mai mari valori care intra in calcul
  abatere: (m: Moment) => number
  // De ce enuntul se mentine dupa inca o trecere prin bucla: se pleaca de la enuntul la pasul k, se spune ce face
  // trecerea, cu linia de pseudocod care o face, si se ajunge la cel de la k + 1. Aceeasi forma ca un pas din
  // `demonstratie` a unei notiuni; `formula` este LaTeX.
  seMentine?: { text: Text; formula?: string }
  // locul care il enunta; lipsa: gasit si verificat aici, iar atunci `seMentine` ii tine locul
  sursa?: Sursa
}

export type Punct = [number, number]
// 'data': din intrari; 'curent': la pasul acesta; 'vechi': de la pasii dinainte; 'rezultat': spre ce se
// merge sau ce iese; 'ajutor': constructie
export type RolForma = 'data' | 'curent' | 'vechi' | 'rezultat' | 'ajutor'
export type Forma =
  | { fel: 'punct'; la: Punct; rol: RolForma; nume?: string }
  // sageata porneste din origine, daca nu se da `din`
  | { fel: 'vector'; la: Punct; din?: Punct; rol: RolForma; nume?: string }
  // a_1 x + a_2 y = b
  | { fel: 'dreapta'; a: Punct; b: number; rol: RolForma; nume?: string }
  // o linie franta: drumul aproximarilor sau o curba data prin puncte
  | { fel: 'linie'; puncte: Punct[]; rol: RolForma; nume?: string }
  | { fel: 'cerc'; centru: Punct; raza: number; rol: RolForma }

// Un desen in plan, cu aceeasi scara pe ambele axe.
export interface Scena {
  titlu: Text
  // ce se vede si ce arata
  text: Text
  // Ce este pe desen fiecare rol: "ecuatiile, ca drepte", "aproximarea curenta", "solutia CMMP x*". Componenta care
  // deseneaza face din ele legenda si descrierea pentru cititorul de ecran si adauga ea coordonatele, deci textul
  // nu are numere. Un rol fara text nu are rand in legenda.
  legenda?: Partial<Record<RolForma, Text>>
  // null: cu intrarile acestea nu se poate desena (alt numar de necunoscute)
  forme: (m: Moment) => Forma[] | null
}

// O marime calculata din stare la fiecare pas al buclei principale si desenata ca o curba: factorul de
// crestere, catul Rayleigh, |h_(m,m-1)|. Marimea din testul unei bucle "cat timp" nu se scrie aici:
// panoul "Convergenta" o are din rulare.
export interface Marime {
  // LaTeX
  nume: string
  text: Text
  // null: nu are sens la acest pas; o lista: cate o curba pentru fiecare element (|h_21|, |h_32|, ...), in aceeasi
  // ordine la fiecare pas
  valoare: (m: Moment) => number | number[] | null
  // Pragul cu care se compara marimea (tol), desenat ca o linie langa curba: numele lui (LaTeX) si valoarea la
  // pasul acesta, una pentru toate curbele sau o lista, cate una pentru fiecare; null: nu are sens la acest pas
  prag?: { nume: string; valoare: (m: Moment) => number | number[] | null }
  // curba se deseneaza pe scara logaritmica
  logaritmic?: true
  sursa?: Sursa
}

// ---------------------------------------------------------------- etapele

// Textul unei etape are intai ce face ea, pana la primul ";": banda etapei arata uneori doar partea aceasta, pe un rand, deci
// ea incape pe rand (tests/latimi.ts) si este adevarata singura.
export interface Etapa extends EtapaAzi {
  // notiunile de care e nevoie chiar la etapa aceasta, cel mult doua
  notiuni?: string[]
  // matricea cu care inmulteste etapa (M_k, P_k, U_k), pe care pseudocodul nu o formeaza; null cat timp
  // numerele ei nu sunt calculate
  matrice?: Vedere
}

// ---------------------------------------------------------------- testele

export interface Teste extends TesteAzi {
  // O bucata din `sursa` si forma ei gresita. Cu ea, pe exemplul de pornire si pe intrarile de test,
  // rularea nu se mai termina cu 'gata' sau un reziduu din `verifica` trece de prag, iar invariantul,
  // unde exista, se strica si el; altfel testele nu ar vedea o greseala in pseudocod.
  stricat: [string, string]
}

// ---------------------------------------------------------------- fisa

// Problema pe care o rezolva: randul din tabelul "problema pe structura" al catalogului. Un algoritm sta la ce
// calculeaza, nu la mijlocul prin care ajunge acolo: rangul aflat din DVS este la 'rang'.
export type Problema =
  // produse de vectori si de matrice: scalar, exterior, matrice cu vector, matrice cu matrice
  | 'produs'
  // norma unui vector sau a unei matrice
  | 'norma'
  // un sistem cu matricea triunghiulara, prin substitutie
  | 'sistemTriunghiular'
  // aducerea unei matrice la forma superior triunghiulara prin eliminare gaussiana, cu sau fara pivotare
  | 'triangularizare'
  // scrierea unei matrice ca produs de factori triunghiulari sau diagonali: LU, LDLᵀ, LLᵀ
  | 'factorizare'
  // solutia unui sistem Ax = b, cu o metoda directa sau prin iteratii
  | 'sistem'
  // A⁻¹ sau, cand A nu este inversabila, A⁺; sau o marime scrisa cu inversa si calculata fara a o forma
  | 'inversa'
  // determinantul unei matrice patrate
  | 'determinant'
  // o singura transformare ortogonala, reflector sau rotatie: constructia si aplicarea ei
  | 'transformare'
  // aducerea unei matrice la forma triunghiulara prin transformari ortogonale (QR, QL, LQ) si ortogonalizarea
  // coloanelor ei
  | 'ortogonalizare'
  // solutia in sensul celor mai mici patrate sau de norma minima si marimile ei: reziduul, scorurile leverage
  | 'cmmp'
  // valorile si vectorii proprii, formele prin care se ajunge la ele (Hessenberg, Schur) si polinomul caracteristic
  | 'valoriProprii'
  // valorile si vectorii singulari si formele prin care se ajunge la ele (bidiagonala)
  | 'dvs'
  // cate linii sau coloane liniar independente are o matrice, in calcul exact sau peste o toleranta
  | 'rang'
  // o matrice de rang dat, cat mai aproape de una data sau de elementele ei cunoscute
  | 'aproximareRang'

// Asezarea unui sistem ca ecuatie A · x = b.
export type Ecuatie = NonNullable<AlgoritmAzi['ecuatie']>

// Matricea problemei, cand nu este o intrare: o dau alte intrari (I + uvᵀ prin u si v, T prin diagonalele f si g, LLᵀ prin
// factorul ei). Cu ea, pagina unui tip de matrice si tabelul "problema pe structura" gasesc algoritmul, iar contractul
// (src/contract.ts) nu il incearca pe alta matrice pe care o primeste, L sau U.
export interface MatriceData {
  // Tipurile de forma pe care le are mereu, fara cele implicate de altul din lista: 'bidiagonalaSup' singura, dar
  // 'tridiagonala' si 'simetrica' amandoua. Ca este nesingulara nu se declara, nici cand este mereu: la I + wwᵀ o
  // spune spd. La o matrice m × n cu m > n, care sub primele n linii are doar zerouri (J din A = UJVᵀ), sunt doar tiparele de
  // zerouri ale primelor n linii: simetrica, ortogonala sau pozitiv definita nu poate fi.
  naturi: [string, ...string[]]
  // care matrice este si ce intrari o dau, fiecare cu numele ei, fara punct la sfarsit: "I + uvᵀ, dată prin vectorii u și v"
  text: Text
  // matricea, calculata din intrari; toate, cand sunt mai multe: factorii unui produs
  calcul: (v: Valori) => number[][][]
}

export interface Fisa {
  // cheia din catalog si din adresa, numele fisierului si numele cu care se apeleaza din pseudocod
  id: string
  // capitolul cursului si grupul lui (catalog.ts); capitolul este si folderul fisierului
  capitol: string
  grup: string
  // locul in grup
  ordine: number
  // 'iterativ': are o bucla "cat timp" pe date, iar costul depinde de numarul de iteratii
  fel: 'direct' | 'iterativ'
  problema: Problema

  // ---- textele; fiecare propozitie este adevarata singura, cu ipotezele ei, si nu numeste o sursa. Un
  // autor ramane doar la o recomandare fara motiv, la un prag al lui sau la o masuratoare.
  // "ID, numele lung"
  titlu: Text
  // numele scurt, din tabele, legende si serii
  nume: Text
  // Ce calculeaza, ca o continuare a cuvantului "Calculează": intai rezultatul, apoi prin ce se deosebeste. Se vede intreg pe
  // randul din catalog si in blocul "De reținut", deci incape pe rand langa id (tests/latimi.ts); fara punct la sfarsit.
  rezumat: Text
  // ce calculeaza si cum, pentru cineva care il vede prima data
  descriere: Text
  // Comportarea numerica proprie algoritmului: cand se opreste mai devreme, cand pierde cifre. Cel mult doua
  // propozitii, fiecare adevarata singura. Ce tine de mai multi algoritmi este intr-o notiune.
  precizie?: Text
  // Cand il alegi in locul altui algoritm care face acelasi lucru: situatia (ce are matricea, ce se cere), apoi
  // motivul. Cel mult doua propozitii, prima incepe cu "Când". Lipsa: niciun alt algoritm nu face acelasi lucru
  // prin alta metoda.
  alegere?: Text
  // functiile de biblioteca ce calculeaza acelasi lucru; lipsa: nu se stie niciuna
  echivalent?: Echivalent[]

  // ---- sursele
  // Prima este cea urmata de pseudocod, singura cu 'pseudocod'. Daca nici ea nu il are, algoritmul este
  // scris aici dupa o formula sau o teorema, iar eticheta lui este "compus".
  surse: [SursaAlgoritm, ...SursaAlgoritm[]]
  // ce nu este ca in sursa; lista goala: rand cu rand
  fataDeSursa: Deosebire[]

  // ---- pseudocodul
  sursa: string
  // comentariile ("% ...") si mesajele ("'...'") din `sursa`, in engleza; cele comune mai multor
  // algoritmi sunt in src/motor/traducere.ts
  traduceri?: Record<string, string>
  // Linia antetului buclei principale: cea ai carei pasi ii numara invariantul, marimile urmarite si
  // treapta "iteratie". Este o bucla de pe primul nivel, nu una din alta bucla. Lipsa: prima dintre ele.
  bucla?: number
  // Etichetele din `sursa` ale valorilor pastrate. O valoare pastrata este pusa in locul unui element de care
  // algoritmul nu mai are nevoie, de obicei unul facut 0, ca sa fie folosita mai tarziu: multiplicatorul μ_ik,
  // componenta u_ik a unui vector Householder. Grila o arata altfel decat pe elementele rezultatului. Lipsa: μ, ν, u
  // si v. Un pseudocod cu eticheta u sau v scrie campul de fiecare data, pentru ca literele acestea numesc si altceva:
  // ['u'] la QR, dar [] la LU, unde u_kj este un element al lui U.
  pastrate?: string[]
  // Ce tine fiecare iesire la sfarsit si fiecare scalar sau tablou pe care il face algoritmul, dupa
  // nume. Intrarile au `descriere`, iar indicii de bucla se citesc din grila.
  variabile: Record<string, Text>

  // ---- intrarile si iesirile
  intrari: Intrare[]
  // primul este cel de pornire
  exemple: [Exemplu, ...Exemplu[]]
  // Lipsa: matricea problemei este o intrare, iar tipul ei se citeste din `ipoteze`, sau problema nu porneste de la o
  // matrice (norma unui vector, un reflector), sau o intrare este ce a lasat alt algoritm (R si vectorii u_k, de la QR),
  // iar matricea de la care a pornit el nu are un tip de forma.
  matrice?: MatriceData
  // numele iesirilor, in ordinea in care le intoarce un apel si functia Python
  iesiri: string[]

  // ---- costul
  cost: Text
  // formula din `cost` ca numar de flopi, pentru marimile date
  estimare: (x: Marimi) => number

  // ---- ideea pe matrice
  // ce calculeaza, in forma matriceala (LaTeX)
  forma: string
  // Operatiile intre matrice, cu liniile care le fac. Fiecare linie care calculeaza este intr-o singura
  // etapa: etapele taie si treapta de mijloc a pasului.
  etape: Etapa[]
  // fazele, cand pseudocodul pune mai multi algoritmi ai cursului unul dupa altul
  faze?: { linii: [number, number]; tex: string; text: Text }[]
  // notiunile de care e nevoie inainte de prima etapa; cele numite de o etapa nu se repeta aici
  notiuni: string[]

  // ---- relatiile
  // lista goala: nicio sursa nu il compara cu altul, sau relatia este scrisa in fisa celuilalt
  legaturi: Legatura[]

  // ---- ce se arata pe parcurs
  // zerourile stiute dinainte ale unui tablou de intrare
  zerouri?: Zerouri | Zerouri[]
  vederi?: Vedere[]
  invariant?: Invariant
  scene?: Scena[]
  urmarite?: Marime[]
  // o lista, cand algoritmul rezolva doua sisteme (By = d, apoi Cx = y)
  ecuatie?: Ecuatie | Ecuatie[]

  // ---- panourile si comparatiile, ca in `Algoritm`
  conditionare?: { matrice: string; citit?: 'inferior' | 'superior' | 'bandaSuperioara'; exemple: ExempluCarte['id'][] }
  liniaInPlus?: boolean
  matriceRezultat?: string

  // ---- verificarea si testele
  verifica: Verificator
  numpy?: string[]
  teste: Teste
}

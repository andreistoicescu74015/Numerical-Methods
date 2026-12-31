// Tipurile bibliotecii de algoritmi. O inregistrare (src/biblioteca/<capitol>/<ID>.ts) spune tot
// ce stie aplicatia despre un algoritm: pseudocodul, textele, intrarile, costul, verificarile,
// panourile pe care le are si datele testelor lui. Aici sunt doar tipuri si functiile care citesc
// un camp al inregistrarii (marimiDin, intrariBaza, zerouriStiute), fara importuri la rulare, ca o
// inregistrare sa nu ajunga sa incarce parserul sau interpretorul, care incarca ei biblioteca.
import type { FelGeometrie } from '../componente/Geometrie'
import type { ExempluCarte } from '../conditionare'
import type { Contraexemplu } from '../contraexemple'
import type { FelInvariant } from '../invarianti'
import type { Intrari } from '../motor/interpretor'
import type { Limba } from '../motor/mesaje'
import type { Verificator } from '../motor/verificare'
import type { Aleator, Natura } from '../natura'
import type { FelVederi } from '../vederi'
import type { Fisa, Scena } from './fisa'

export type Text = Record<Limba, string>

// Marimile de care depinde costul: formele intrarilor, scalarii dati si numarul de iteratii.
export interface Marimi {
  // [linii, coloane] pentru fiecare tablou de intrare; un vector are o coloana
  forme: Record<string, [number, number]>
  scalari: Record<string, number>
  // de cate ori s-a executat corpul buclei "cat timp"
  iteratii: number
  // scalarii de la sfarsitul rularii, cu iesirile scalare ale unui algoritm apelat, pentru un cost care depinde de
  // date; lipsa: costul se estimeaza fara rulare
  finale?: Record<string, number>
}

export function marimiDin(intrari: Intrari, iteratii = 0, finale?: Record<string, number>): Marimi {
  const forme: Marimi['forme'] = {}
  const scalari: Marimi['scalari'] = {}
  for (const [nume, v] of Object.entries(intrari)) {
    if (typeof v === 'number') scalari[nume] = v
    else if (Array.isArray(v[0])) forme[nume] = [v.length, (v[0] as number[]).length]
    else forme[nume] = [v.length, 1]
  }
  return { forme, scalari, iteratii, finale }
}

// Intrarile algoritmului de baza al unei variante, luate din intrarile ei: fiecare intrare a bazei
// dupa numele pe care il are in varianta (`numeInBaza`), altfel dupa acelasi nume.
export function intrariBaza(varianta: Varianta, baza: Algoritm, intrari: Intrari): Intrari {
  const aici = (nume: string): string => Object.keys(varianta.numeInBaza ?? {}).find((k) => varianta.numeInBaza![k] === nume) ?? nume
  return Object.fromEntries(baza.intrari.map((i) => [i.nume, intrari[aici(i.nume)]]))
}

// Pozitiile "i:j" (de la 1) care sunt zero stiut dinainte, pentru fiecare tablou din `zerouri` care
// este o matrice intre intrari; null cand nu este niciunul.
export function zerouriStiute(alg: Pick<Algoritm, 'zerouri'>, intrari: Intrari): Map<string, Set<string>> | null {
  const scalari = marimiDin(intrari).scalari
  const rez = new Map<string, Set<string>>()
  for (const z of [alg.zerouri ?? []].flat()) {
    const t = intrari[z.tablou]
    if (!Array.isArray(t) || !Array.isArray(t[0])) continue
    const pozitii = new Set<string>()
    ;(t as number[][]).forEach((l, i) => l.forEach((_, j) => (z.zero(i + 1, j + 1, scalari) ? pozitii.add(`${i + 1}:${j + 1}`) : undefined)))
    rez.set(z.tablou, pozitii)
  }
  return rez.size ? rez : null
}

export interface Intrare {
  nume: string
  tip: 'matrice' | 'vector' | 'scalar'
  exemplu: number | number[] | number[][]
  descriere: Text
  // proprietatea din descriere, ca "aleator" sa o respecte si o valoare scrisa de mana care nu o are
  // sa fie semnalata: id-ul unei naturi din src/naturi
  natura?: Natura
  // toate naturile cerute, cand sunt mai multe; se verifica pe rand
  naturi?: Natura[]
  // ce genereaza "aleator" cand e nevoie de mai mult decat cere natura (o conditie suficienta de
  // convergenta): id-ul unei naturi sau al unui fel doar de generat din src/naturi
  aleator?: Aleator
  // Algoritmul a carui iesire este intrarea, numele iesirii si intrarile lui in afara de prima: "aleator" il ruleaza.
  // Intrarile care numesc acelasi algoritm vin din aceeasi rulare.
  vineDin?: { algoritm: string; iesire: string; cu?: Record<string, number> }
  // intrarea de care depinde natura: matricea sistemului pentru un termen liber, vectorul pentru un
  // indice; o lista, in ordinea in care le asteapta natura, cand depinde de mai multe
  cu?: string | string[]
  // conditia suficienta de convergenta din curs; o matrice scrisa de mana care nu o are primeste o nota
  garantie?: 'dominanta' | 'dominantaSauSpd'
  // pentru o matrice banda: latimea inferioara si cea superioara, ca numar sau ca numele scalarului care o da
  latimi?: [string | number, string | number]
  // Dimensiunea luata de la alta intrare, numita aici, care nu ia la randul ei dimensiunea de la
  // alta. 'linii' sau 'coloane': lungimea vectorului (sau numarul de linii al matricei) este numarul
  // de linii sau de coloane al unei matrice. 'lungime': lungimea vectorului este lungimea altui
  // vector. 'ordin': matricea este patrata, de ordinul altei matrice.
  dimensiune?: [string, 'linii' | 'coloane' | 'lungime' | 'ordin']
}

// O operatie a algoritmului scrisa intre matrice si vectori, cu liniile din pseudocod care o fac.
export interface Etapa {
  linii: [number, number]
  // LaTeX
  tex: string
  text: Text
}

// [linii, coloane] pentru fiecare tablou de intrare
export type FormeTest = Record<string, [number, number]>

// Datele cu care bateria de teste (src/teste.ts) si testele din tests/ incearca algoritmul.
export interface Teste {
  // formele pe care se apasa "aleator" pe fiecare intrare; lipsa: toate tablourile patrate, cu n = 2 : 5
  forme?: FormeTest[]
  // pe intrari aleatoare rularea se poate incheia corect si cu "stop"
  stopAdmis?: boolean
  // iesirile care nu sunt unice (Q pana la semnul coloanelor): doua rulari corecte le pot da diferite, deci nu se
  // compara element cu element
  neunice?: string[]
  // Masurarea costului: intrari de marime n pe clasa de matrice pe care merge algoritmul, cu rnd
  // dat (aceeasi samanta, aceleasi intrari), si ordinul costului in n (la metodele iterative, al
  // unei iteratii). `exact`: formula din `estimare` este numarul exact de flopi, nu doar termenul dominant.
  cost: { intrari: (n: number, rnd: () => number) => Intrari; ordin: number; exact?: boolean }
  // pentru un algoritm cu `invariant`: intrari pe care se verifica si cati pasi are bucla exterioara pe ele
  invariant?: { intrari: (rnd: () => number) => Intrari; pasi: number }
}

// De unde vine pseudocodul: de pe un slide al cursului, din cartea cursului, din seminar, din
// laborator, sau 'compus', cand pune unul dupa altul mai multi algoritmi ai cursului.
export type Origine = 'slide' | 'carte' | 'seminar' | 'laborator' | 'compus'

// Legatura unei variante cu algoritmul din care e adaptata (algoritmul pentru matrice oarecare, la
// o varianta pentru matrice cu structura).
export interface Varianta {
  // id-ul algoritmului de baza; i se numara flopii pe aceleasi intrari
  baza: string
  // numele din algoritmul de baza al intrarilor care se numesc altfel aici: { H: 'A' } cand
  // matricea se numeste H aici si A in baza. O intrare care lipseste de aici are acelasi nume.
  numeInBaza?: Record<string, string>
  // ce se schimba fata de algoritmul de baza
  schimbare?: Text
  // ce se castiga prin adaptare
  castig?: Text
}

// Un tablou de intrare si pozitiile lui (de la 1) care sunt zero stiut dinainte si pe care
// algoritmul nu le atinge; s are scalarii dati (latimile benzii).
export interface Zerouri {
  tablou: string
  zero: (i: number, j: number, s: Record<string, number>) => boolean
}

export interface Algoritm {
  // fisa din care s-au dedus campurile de mai jos (src/biblioteca/deduse.ts); lipseste la un algoritm
  // al carui fisier le scrie direct
  fisa?: Fisa
  // cheia din meniu si din adresa (?algoritm=), numele fisierului si numele cu care se apeleaza din pseudocod
  id: string
  // capitolul cursului (src/biblioteca/catalog.ts); este si dosarul in care sta fisierul
  capitol: string
  // grupul din meniu, unul dintre grupurile capitolului (src/biblioteca/catalog.ts)
  grup: string
  // locul in grup: biblioteca se ordoneaza dupa capitol, grup si `ordine`
  ordine: number
  // 'direct': costul depinde doar de marimea intrarilor. 'iterativ': are o bucla "cat timp" pe
  // date si costul depinde si de numarul ei de iteratii; nu are panoul "Cost in functie de n", iar
  // o oprire la maxiter lasa o stare de verificat
  fel: 'direct' | 'iterativ'
  titlu: Text
  // numele scurt, din tabele, legende si serii
  nume: Text
  // ce calculeaza si cum, pe intelesul cuiva care il vede prima data
  descriere: Text
  origine: Origine
  // unde este in cursul din anul curent si ce difera aici fata de slide
  curs: Text
  cost: Text
  // formula din `cost` ca numar de flopi, pentru marimile date: termenul dominant, ca in curs
  estimare: (x: Marimi) => number
  sursa: string
  intrari: Intrare[]
  // notiunile de baza (src/notiuni) de care are nevoie cineva ca sa urmareasca algoritmul
  notiuni: string[]
  // ce calculeaza, in forma matriceala (LaTeX)
  forma: string
  etape: Etapa[]
  // ce intoarce functia Python generata, in ordine
  iesiri: string[]
  // liniile Python care compara rezultatul cu functia standard din NumPy, la sfarsitul fisierului
  // generat; {x} este variabila rezultatului x, {dif} eticheta diferentei
  numpy?: string[]
  // pentru metodele iterative: metoda directa cu care se compara costul
  direct?: { nume: Text; flopi: (n: number) => number }
  // algoritmul din care e adaptat acesta
  varianta?: Varianta
  // zerourile stiute dinainte ale unui tablou de intrare, sau ale mai multora
  zerouri?: Zerouri | Zerouri[]
  // precizia exemplului, in cifre semnificative, cand exemplul din curs o cere
  cifre?: number
  // sistemul liniar pe care il rezolva sau il aproximeaza, pentru grilele asezate ca ecuatie
  // A · x = b: numele matricei, al necunoscutei si al termenului liber. `linie` este variabila
  // de linie a pseudocodului (ecuatia i se marcheaza si se scrie in card); fara ea ramane doar
  // asezarea. `deLaLinia`: ecuatia se marcheaza doar de la acea linie, cand matricea si termenul
  // liber sunt transformate impreuna (la S_G si S_GPP, substitutia). `triunghi`: coeficientii
  // ecuatiei se iau doar din triunghiul superior, pentru ca sub diagonala stau multiplicatorii.
  // `tex` scrie sistemul cand numele grilelor nu il spun singure.
  ecuatie?: { A: string; x: string; b: string; linie?: string; deLaLinia?: number; triunghi?: 'superior'; tex?: string }
  // fazele algoritmului, cu titlul in forma matriceala, cand pseudocodul pune mai multi algoritmi
  // ai cursului unul dupa altul
  faze?: { linii: [number, number]; tex: string; text: Text }[]
  // in "Cost in functie de n" si in "Complexitate la scara" matricea are o linie in plus (m = n + 1),
  // pentru algoritmii care lucreaza cu m > n
  liniaInPlus?: boolean
  // ce tine matricea rezultat, ca eticheta: diferenta dintre matricele rezultat a doi algoritmi are
  // sens doar cand eticheta e aceeasi ('eliminare': U peste A, cu multiplicatorii sub diagonala)
  matriceRezultat?: string
  // identitatile pe care le promite algoritmul la sfarsit, recalculate independent de urma (panoul
  // "Verificare"); ajutoarele sunt in src/motor/verificare.ts
  verifica: Verificator
  // ce ramane adevarat dupa fiecare pas al buclei exterioare (panoul "Ce ramane adevarat"), ca fel;
  // enunturile si calculul sunt in src/biblioteca/factori.ts, iar src/invarianti.ts alege ajutorul felului
  invariant?: FelInvariant
  // matricele din formula aratate sub grile (L, U, Q, R, B, c...), ca fel; calculul este in
  // src/biblioteca/factori.ts, iar src/vederi.ts alege ajutorul felului
  vederi?: FelVederi
  // desenul din "Vedere geometrica", ca fel, cu desenele in src/componente/Geometrie.tsx, sau ca
  // scenele scrise in fisa
  geometrie?: FelGeometrie | Scena[]
  // Panoul "Conditionare", pentru un algoritm care rezolva direct un sistem cu termenul liber b si
  // solutia x: intrarea care tine matricea sistemului, partea ei pe care o citeste algoritmul
  // (lipsa: toata) si exemplele din carte care se pot incarca
  conditionare?: { matrice: string; citit?: 'inferior' | 'superior' | 'bandaSuperioara'; exemple: ExempluCarte['id'][] }
  // intrari care incalca o ipoteza a algoritmului sau ating un caz limita, aratate sub intrari
  contraexemple?: Contraexemplu[]
  // id-urile algoritmilor cu care il compara cursul: primii in panoul "Comparatie" si seriile
  // implicite din "Complexitate la scara"
  perechi?: string[]
  // A doua serie din "Cost in functie de n": id-ul algoritmului pereche si ce spune cursul sau
  // cartea despre comparatie ({0} este numele acestui algoritm, {1} al perechii). Perechea ruleaza
  // pe aceleasi intrari cand formele se potrivesc, altfel pe intrari aleatoare ale ei, de acelasi n.
  perecheCost?: { cu: string; nota: Text }
  teste: Teste
}

export interface Grup {
  id: string
  titlu: Text
}

export interface Capitol {
  id: string
  // cursul din care vine, cu cifre romane, ca in textele `curs` ale algoritmilor
  curs: string
  titlu: Text
  // grupurile lui din meniu, in ordine
  grupuri: Grup[]
}

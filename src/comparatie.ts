// Comparatia cu alt algoritm din biblioteca pe aceleasi intrari si cu aceeasi aritmetica: cum se
// termina, cati flopi numara, cate iteratii face si ce rezultat da.
import { blocaj, type Definitie } from './intrari'
import { evaluari, type Evaluare } from './motor/analiza'
import { BIBLIOTECA, algoritm, type Algoritm } from './biblioteca'
import { urma, type Intrari, type Rezultat } from './motor/interpretor'
import { parseaza } from './motor/parser'

// Perechile pe care le compara cursul sunt in inregistrarea fiecarui algoritm (campul `perechi`):
// pivotare sau nu (slide-urile de pivotare), Cholesky fata de eliminare (de doua ori mai putine
// operatii), QR fata de eliminare in cazul patrat (cost dublu), metodele iterative intre ele si fata
// de GPP (aplicatia de pe slide-ul cu Gauss-Seidel), metoda puterii fata de metoda puterii inverse
// (slide-ul "Exemple numerice MP/MPI"), varianta banda fata de algoritmul plin.
// Algoritmii care pot rula pe definitiile date: fiecare intrare a lor exista, cu acelasi nume si
// tip, si are forma ceruta (patrata, cu dimensiunile potrivite). Perechile din curs vin primele.
export function compatibili(curent: string, definitii: Definitie[]): Algoritm[] {
  // un algoritm din biblioteca se compara doar cu unul care calculeaza macar un rezultat cu acelasi nume
  const al = algoritm(curent)
  const comun = (a: Algoritm) => !al || a.iesiri.some((n) => al.iesiri.includes(n))
  const potrivit = (a: Algoritm) => a.id !== curent && comun(a) && a.intrari.every((i) => definitii.some((d) => d.nume.trim() === i.nume && d.tip === i.tip)) && !blocaj(definitii, a.intrari)
  const perechi = (al?.perechi ?? []).map((id) => algoritm(id)!).filter(potrivit)
  return [...perechi, ...BIBLIOTECA.filter((a) => potrivit(a) && !perechi.includes(a))]
}

// Iteratiile buclei "cat timp" exterioare: evaluarile conditiei ei, fara prima.
export function nrIteratii(rez: Rezultat): number {
  const toate = rez.pasi.filter((p) => p.iteratie)
  const prima = toate.filter((p) => p.linie === toate[0]?.linie)
  return Math.max(prima.length - 1, 0)
}

export interface Rulat {
  alg: Algoritm
  rez: Rezultat
  iteratii: number
  // evaluarile conditiei de oprire, pentru curbele suprapuse ale celor doua rulari
  puncte: Evaluare[]
}

export const rulat = (alg: Algoritm, rez: Rezultat): Rulat => ({ alg, rez, iteratii: nrIteratii(rez), puncte: evaluari(rez.pasi) })

// Ruleaza algoritmul `a` pe intrarile lui luate din `intrari`, cu aceeasi precizie.
export function ruleazaPe(a: Algoritm, intrari: Intrari, cifre: number): Rulat {
  const ale = Object.fromEntries(a.intrari.map((i) => [i.nume, intrari[i.nume]]))
  return rulat(a, urma(parseaza(a.sursa), ale, { cifre: cifre || undefined }))
}

// Pragul comun al celor doua rulari: partea dreapta a conditiei, cand este aceeasi la fiecare
// evaluare a amandurora (aceeasi toleranta); altfel curbele se arata fara prag.
export function pragComun(a: Rulat, b: Rulat): number | undefined {
  const toate = [...a.puncte, ...b.puncte]
  const prag = toate[0]?.dreapta
  return prag !== undefined && toate.every((p) => p.dreapta === prag) ? prag : undefined
}

// Algoritmii a caror matrice rezultat tine acelasi lucru (U peste A, cu multiplicatorii sub
// diagonala) au aceeasi eticheta in campul `matriceRezultat`: doar intre ei diferenta dintre
// matrice are sens. L de la Cholesky, R de la QR sau factorii Crout, scrisi tot peste A, nu se
// compara cu U.
const aceeasiMatrice = (a: Algoritm, b: Algoritm): boolean => !!a.matriceRezultat && a.matriceRezultat === b.matriceRezultat

// Interschimbarile de linii si de coloane pe care rularea le-a facut in matricea `nume`, in ordinea
// lor, citite din pasii ei: doua elemente din aceeasi coloana schimba linii, doua din aceeasi linie
// schimba coloane. O bucla schimba aceleasi doua linii element cu element, deci repetarile se strang;
// un element schimbat cu el insusi (i_k = k) nu muta nimic.
function interschimbari(r: Rulat, nume: string): { linii: string; coloane: string } {
  const linii: string[] = []
  const coloane: string[] = []
  const noteaza = (lista: string[], a: number, b: number) => {
    const pereche = `${Math.min(a, b)}-${Math.max(a, b)}`
    if (a !== b && lista.at(-1) !== pereche) lista.push(pereche)
  }
  for (const p of r.rez.pasi) {
    const [x, y] = p.celule
    if (p.fel !== 'schimb' || x?.nume !== nume || y?.nume !== nume) continue
    noteaza(linii, x.i, y.i)
    noteaza(coloane, x.j ?? 1, y.j ?? 1)
  }
  return { linii: linii.join(), coloane: coloane.join() }
}

// ce difera intre doua matrice rezultat cu interschimbari diferite
export type AltaOrdine = 'linii' | 'coloane' | 'liniiColoane'

// Tabloul rezultat comun celor doua rulari (x, y, A), daca amandoua l-au calculat cu aceeasi forma
// si inseamna acelasi lucru: cea mai mare diferenta dintre ele, pe elemente. Cu interschimbari
// diferite, cele doua matrice sunt factorii a doua eliminari facute cu ecuatiile sau necunoscutele in
// alta ordine: elementele de pe aceeasi pozitie nu inseamna acelasi lucru, deci in locul diferentei
// se intoarce ce este in alta ordine.
export function diferenta(a: Rulat, b: Rulat): { nume: string; valoare: number } | { nume: string; altaOrdine: AltaOrdine } | null {
  if (a.rez.final !== 'gata' || b.rez.final !== 'gata') return null
  for (const nume of a.alg.iesiri) {
    if (!b.alg.iesiri.includes(nume)) continue
    const u = a.rez.stare[nume]
    const v = b.rez.stare[nume]
    if (!u || !v || u.tip !== v.tip || u.d.length !== v.d.length) continue
    if (u.tip === 'matrice' && v.tip === 'matrice' && (u.m !== v.m || u.n !== v.n || !aceeasiMatrice(a.alg, b.alg))) continue
    if (u.tip === 'matrice') {
      const [x, y] = [interschimbari(a, nume), interschimbari(b, nume)]
      const [linii, coloane] = [x.linii !== y.linii, x.coloane !== y.coloane]
      if (linii || coloane) return { nume, altaOrdine: linii && coloane ? 'liniiColoane' : linii ? 'linii' : 'coloane' }
    }
    return { nume, valoare: Math.max(...u.d.map((x, i) => Math.abs(x - v.d[i]))) }
  }
  return null
}

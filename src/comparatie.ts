// Comparatia cu alt algoritm din biblioteca pe aceleasi intrari si cu aceeasi aritmetica: cum se
// termina, cati flopi numara, cate iteratii face si ce rezultat da.
import { abatere, intrariDinDefinitii, type Definitie } from './intrari'
import { evaluari, type Evaluare } from './motor/analiza'
import { BIBLIOTECA, algoritm, type Algoritm } from './biblioteca'
import type { Problema } from './biblioteca/fisa'
import { urma, type Intrari, type Rezultat } from './motor/interpretor'
import { parseaza } from './motor/parser'
import { verifica } from './motor/verificare'
import { definitiiPe, dupaNume, relatii, type Relatie } from './relatii'

// Problemele cu o singura intrebare: doi algoritmi care le rezolva dau acelasi x, aceeasi inversa, oricare le-ar fi
// metoda. Un sistem are cel mult un raspuns numai cand coloanele lui A sunt liniar independente, adica, la o matrice
// patrata, cand A este nesingulara: vezi `Rulat.maiMulteSolutii`.
const UN_RASPUNS: Problema[] = ['sistemTriunghiular', 'sistem', 'inversa', 'determinant', 'rang']
// Problemele care strang mai multe intrebari, fiecare cu raspunsul ei: y = Ax si y = y + Ax, norma 1 si norma Frobenius,
// cele mai mici patrate cu si fara un termen in plus. Ca doi algoritmi raspund la aceeasi o spune relatia scrisa intre ei.
const MAI_MULTE_INTREBARI: Problema[] = ['produs', 'norma', 'cmmp']

// Algoritmii a caror matrice rezultat tine acelasi lucru (U peste A, cu multiplicatorii sub
// diagonala) au aceeasi eticheta in campul `matriceRezultat`: doar intre ei diferenta dintre
// matrice are sens. L de la Cholesky, R de la QR sau factorii Crout, scrisi tot peste A, nu se
// compara cu U.
const aceeasiMatrice = (a: Algoritm, b: Algoritm): boolean => !!a.matriceRezultat && a.matriceRezultat === b.matriceRezultat

// Rezultatele cu acelasi nume ale celor doi inseamna acelasi lucru. La celelalte probleme rezultatul tine factorii sau
// transformarea in forma in care ii memoreaza fiecare algoritm (r si z la ROTG, −σ si u la RFG), sau nu este unic (un
// vector propriu), deci numai eticheta poate spune ca este acelasi.
function acelasiRezultat(a: Algoritm, b: Algoritm, inruditi: boolean): boolean {
  const p = a.fisa?.problema
  return aceeasiMatrice(a, b) || (!!p && p === b.fisa?.problema && (UN_RASPUNS.includes(p) || (inruditi && MAI_MULTE_INTREBARI.includes(p))))
}

// Algoritmii care pot rula pe definitiile date, fiecare cu felul in care isi ia intrarile din ele: intai
// rudele algoritmului curent, in ordinea din src/relatii.ts, si cand isi numesc altfel intrarile, apoi
// restul bibliotecii, cand intrarile lor sunt aici cu aceleasi nume si rezultatul inseamna acelasi lucru.
export function compatibili(curent: string, definitii: Definitie[], rude: Relatie[] = relatii(curent)): Relatie[] {
  const v = intrariDinDefinitii(definitii)
  const al = algoritm(curent)
  // O relatie scrisa spune ca rezolva aceeasi problema, deci ajunge; nu si 'continua', care porneste de la iesirile
  // celuilalt. Fara ea, doi algoritmi se compara cand calculeaza macar un rezultat cu acelasi nume si cu acelasi inteles.
  const scrisa = (r: Relatie) => !!r.fel && r.fel !== 'continua'
  const comun = (r: Relatie) => !al || scrisa(r) || (r.alg.iesiri.some((n) => al.iesiri.includes(r.numeAici(n))) && acelasiRezultat(al, r.alg, false))
  // O varianta pentru o structura sau un caz particular rezolva problema de aici doar pe intrari care au
  // structura; pe altele ar da un rezultat fara inteles. La fel un algoritm adus doar de nume: Cholesky ar citi numai
  // jumatate dintr-o matrice nesimetrica si ar rezolva alt sistem.
  const peStructura = (r: Relatie) => {
    if (scrisa(r) && (!r.inversa || (r.fel !== 'structura' && r.fel !== 'caz'))) return true
    const ale = definitiiPe(r.alg, r.intrari(v)!)
    return ale.every((_, k) => {
      const a = abatere(ale, k, r.alg.intrari)
      // la limita nu se stie ca structura lipseste, deci comparatia ramane
      return !a || a.laLimita
    })
  }
  const inrudite = rude.filter((r) => comun(r) && r.intrari(v) && peStructura(r))
  const restul = BIBLIOTECA.filter((a) => a.id !== curent && !inrudite.some((r) => r.alg === a)).map(dupaNume)
  return [...inrudite, ...restul.filter((r) => comun(r) && r.intrari(v) && peStructura(r))]
}

// De cate ori s-a executat corpul primei bucle "cat timp" (cea de afara, cand una este in alta): evaluarile conditiei
// ei, fara cea cu care incepe fiecare parcurgere. In corpul unui "pentru" bucla se parcurge de mai multe ori, iar
// fiecare parcurgere isi numara iteratiile de la 0.
export function nrIteratii(rez: Rezultat): number {
  const linie = rez.pasi.find((p) => p.iteratie)?.linie
  return rez.pasi.filter((p) => p.linie === linie && p.iteratie && p.iteratie.iter > 0).length
}

export interface Rulat {
  alg: Algoritm
  rez: Rezultat
  iteratii: number
  // evaluarile conditiei de oprire, pentru curbele suprapuse ale celor doua rulari
  puncte: Evaluare[]
  // Sistemul rezolvat are o matrice singulara, cum spune randul erorii din verificare: doua metode pot ajunge la doua
  // solutii diferite, amandoua bune. Randul acela este numai la un sistem patrat, deci unul cu mai multe necunoscute decat
  // ecuatii nu este recunoscut.
  maiMulteSolutii?: boolean
}

export const rulat = (alg: Algoritm, rez: Rezultat): Rulat => ({ alg, rez, iteratii: nrIteratii(rez), puncte: evaluari(rez.pasi) })

// Ruleaza algoritmul `a` pe intrarile lui luate din `intrari`, cu aceeasi precizie.
export function ruleazaPe(a: Algoritm, intrari: Intrari, cifre: number): Rulat {
  const ale = Object.fromEntries(a.intrari.map((i) => [i.nume, intrari[i.nume]]))
  const rez = urma(parseaza(a.sursa), ale, { cifre: cifre || undefined })
  return { ...rulat(a, rez), maiMulteSolutii: rez.final === 'gata' && verifica(a, ale, rez.stare, rez.scalari).some((r) => r.solutii) }
}

// Pragul comun al celor doua rulari: partea dreapta a conditiei, cand este aceeasi la fiecare
// evaluare a amandurora (aceeasi toleranta); altfel curbele se arata fara prag.
export function pragComun(a: Rulat, b: Rulat): number | undefined {
  const toate = [...a.puncte, ...b.puncte]
  const prag = toate[0]?.dreapta
  return prag !== undefined && toate.every((p) => p.dreapta === prag) ? prag : undefined
}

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
// se intoarce ce este in alta ordine. `numeAici` da numele din `a` al unei iesiri din `b`, cand difera.
export function diferenta(a: Rulat, b: Rulat, numeAici: (nume: string) => string = (n) => n): { nume: string; valoare: number } | { nume: string; altaOrdine: AltaOrdine } | null {
  if (a.rez.final !== 'gata' || b.rez.final !== 'gata' || !acelasiRezultat(a.alg, b.alg, true) || a.maiMulteSolutii || b.maiMulteSolutii) return null
  for (const nume of a.alg.iesiri) {
    const acolo = b.alg.iesiri.find((n) => numeAici(n) === nume)
    if (!acolo) continue
    const u = a.rez.stare[nume]
    const v = b.rez.stare[acolo]
    if (!u || !v || u.tip !== v.tip || u.d.length !== v.d.length) continue
    if (u.tip === 'matrice' && v.tip === 'matrice' && (u.m !== v.m || u.n !== v.n)) continue
    if (u.tip === 'matrice' && aceeasiMatrice(a.alg, b.alg)) {
      const [x, y] = [interschimbari(a, nume), interschimbari(b, acolo)]
      const [linii, coloane] = [x.linii !== y.linii, x.coloane !== y.coloane]
      if (linii || coloane) return { nume, altaOrdine: linii && coloane ? 'liniiColoane' : linii ? 'linii' : 'coloane' }
    }
    return { nume, valoare: Math.max(...u.d.map((x, i) => Math.abs(x - v.d[i]))) }
  }
  return null
}

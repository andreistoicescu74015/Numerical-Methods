// Relațiile unui algoritm cu ceilalți, citite dintr-un singur loc. O relație se scrie o singură dată, în
// fișa care vorbește despre celălalt algoritm (`legaturi` din src/biblioteca/fisa.ts); aici se vede din
// amândouă părțile. De aici își iau algoritmii înrudiți panoul "Comparație", a doua serie din "Cost în
// funcție de n" și seriile de pornire din "Complexitate la scară", și tot de aici se află baza unei variante.
import { BIBLIOTECA, algoritm, intrariBaza, type Algoritm, type Text } from './biblioteca'
import type { FelLegatura, Legatura } from './biblioteca/fisa'
import { blocaj, textDinValoare, type Definitie } from './intrari'
import type { Intrari } from './motor/interpretor'

export interface Relatie {
  // celălalt algoritm
  alg: Algoritm
  // ce este algoritmul care a scris relația față de celălalt; lipsește la formele vechi, unde perechea
  // este doar un id
  fel?: FelLegatura
  // ce câștigă sau ce pierde algoritmul care a scris relația
  castig?: Text
  // relația este scrisă în fișa celuilalt, care vorbește despre algoritmul de aici
  inversa: boolean
  // Intrările celuilalt, luate din cele de aici; null când una lipsește sau nu are forma cerută de el (o
  // matrice care nu este pătrată).
  intrari: (v: Intrari) => Intrari | null
  // numele de aici al unei intrări a celuilalt, și al unei ieșiri scrise peste ea
  numeAici: (nume: string) => string
  // celălalt ia intrările de aici sub aceleași nume
  aceleasiNume: boolean
}

export const definitiiPe = (a: Algoritm, v: Intrari): Definitie[] => a.intrari.map((i) => ({ nume: i.nume, tip: i.tip, text: textDinValoare(v[i.nume]) }))

const tipul = (x: Intrari[string] | undefined) => (typeof x === 'number' ? 'scalar' : !x ? undefined : Array.isArray(x[0]) ? 'matrice' : 'vector')

function relatie(alg: Algoritm, s: Partial<Pick<Legatura, 'fel' | 'castig' | 'intrari'>>, inversa: boolean): Relatie {
  const { fel, castig, intrari } = s
  const calcul = typeof intrari === 'function' ? intrari : null
  // o corespondență { T: 'A' } leagă numele din fișa care o scrie de numele din fișa celuilalt
  const nume = new Map(calcul ? [] : Object.entries(intrari ?? {}).map(([scris, altul]): [string, string] => (inversa ? [scris, altul] : [altul, scris])))
  const numeAici = (n: string) => nume.get(n) ?? n
  return {
    alg,
    fel,
    castig,
    inversa,
    numeAici,
    aceleasiNume: !calcul && alg.intrari.every((i) => numeAici(i.nume) === i.nume),
    intrari(v) {
      // din A = I + uvᵀ nu se scot u și v: o funcție merge doar dinspre fișa care o scrie
      if (calcul && inversa) return null
      const sursa = calcul ? calcul(v) : v
      const ale = Object.fromEntries(alg.intrari.map((i) => [i.nume, sursa[numeAici(i.nume)]]))
      if (alg.intrari.some((i) => tipul(ale[i.nume]) !== i.tip)) return null
      return blocaj(definitiiPe(alg, ale), alg.intrari) ? null : ale
    },
  }
}

// un algoritm fără nicio relație scrisă, căruia i se dau intrările de aici după nume
export const dupaNume = (alg: Algoritm): Relatie => relatie(alg, {}, false)

// Relațiile scrise în fișa lui `a`. În forma veche sunt id-urile din `perechi`, iar singurul text este nota
// perechii de cost.
const scrise = (a: Algoritm): (Partial<Legatura> & { cu: string })[] => a.fisa?.legaturi ?? (a.perechi ?? []).map((cu) => ({ cu, castig: a.perecheCost?.cu === cu ? a.perecheCost.nota : undefined }))

// Relațiile oricărui algoritm dintr-o bibliotecă, de la cea mai apropiată rudă, cu care se deschide comparația.
// Întâi vin algoritmii care rezolvă aceeași problemă în același fel, direct sau iterativ, oricare dintre fișe ar fi
// scris relația: Jacobi se compară cu Gauss-Seidel înaintea eliminării. În fiecare parte, întâi cele scrise de
// algoritm, în ordinea lui, apoi cele scrise de ceilalți. Dintre acestea vin întâi algoritmii care primesc
// intrările de aici cum sunt, apoi cei care le numesc altfel, la urmă cei care mai cer ceva (varianta pentru o
// matrice bandă, lățimile ei). Forma veche își scrie perechile pe amândouă părțile, deci se întoarce doar spre o
// fișă, care scrie numai relațiile despre care vorbește ea.
export function leaga(biblioteca: Algoritm[]): (id: string) => Relatie[] {
  const dupaId = new Map(biblioteca.map((a) => [a.id, a]))
  return (id) => {
    const a = dupaId.get(id)
    if (!a) return []
    const ale = scrise(a).map((s) => relatie(dupaId.get(s.cu)!, s, false))
    const inapoi = biblioteca.flatMap((b) => {
      const l = ale.some((r) => r.alg === b) || !(a.fisa || b.fisa) ? undefined : scrise(b).find((x) => x.cu === id)
      return l ? [relatie(b, l, true)] : []
    })
    const exemplu = Object.fromEntries(a.intrari.map((i) => [i.nume, i.exemplu]))
    const loc = (r: Relatie) => (r.intrari(exemplu) === null ? 2 : r.aceleasiNume ? 0 : 1)
    const toate = [...ale, ...inapoi.sort((x, y) => loc(x) - loc(y))]
    // toate felurile de relații sunt între algoritmi pentru aceeași problemă, în afară de 'continua'
    const apropiata = (r: Relatie) => r.fel !== 'continua' && r.alg.fel === a.fel
    return [...toate.filter(apropiata), ...toate.filter((r) => !apropiata(r))]
  }
}

export const relatii = leaga(BIBLIOTECA)

// Baza unei variante: algoritmul pentru matrice oarecare din care este adaptată, cu intrările lui luate din `v`,
// intrările variantei (null când din ele nu se pot obține). Este prima relație 'structura' scrisă de `a`; o formă
// veche își numește baza în `varianta`. null: `a` nu este varianta altui algoritm.
export function baza(a: Algoritm, v: Intrari, rude: Relatie[] = relatii(a.id)): { alg: Algoritm; intrari: Intrari | null } | null {
  // `rude` au altă ordine decât relațiile scrise în fișă
  const scrisa = a.fisa?.legaturi.find((l) => l.fel === 'structura')
  const r = scrisa && rude.find((x) => x.fel === 'structura' && x.alg.id === scrisa.cu)
  if (r) return { alg: r.alg, intrari: r.intrari(v) }
  const b = a.varianta && algoritm(a.varianta.baza)
  return b ? { alg: b, intrari: intrariBaza(a.varianta!, b, v) } : null
}

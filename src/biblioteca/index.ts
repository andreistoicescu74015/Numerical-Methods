// Biblioteca: algoritmii din cursul de Metode numerice (slide-urile din anul curent), scrisi in
// pseudocodul acceptat de parser, cate unul pe fisier, in src/biblioteca/<capitol>/<ID>.ts. Fiecare
// are in campul `curs` locul lui in slide-uri si ce difera fata de slide. Inmultirea matrice-vector
// nu are algoritm pe slide-uri si vine din cartea cursului, ca variantele pentru matrice banda.
// Exemplele de intrare sunt cele din slide-uri pentru G, Jacobi, Gauss-Seidel, QR si SQR, iar RFG
// foloseste prima coloana a exemplului de la QR; celelalte sunt alese ca urma sa fie scurta.
import { CAPITOLE, GRUPURI_ALGORITMI } from './catalog'
import { natura } from '../natura'
import { dinFisa } from './deduse'
import type { Fisa } from './fisa'
import type { Algoritm, Capitol, Grup } from './tipuri'

export * from './tipuri'
export { CAPITOLE, GRUPURI_ALGORITMI }

// Fiecare fisier dintr-un dosar de capitol exporta implicit o inregistrare: o `Fisa`, din care se deduc
// campurile lui `Algoritm`, sau direct un `Algoritm`. O fisa se cunoaste dupa `exemple`. Cele cu numele inceput
// cu "_" tin ce impart inregistrarile capitolului si nu sunt algoritmi.
const fisiere = import.meta.glob<Algoritm | Fisa>(['./*/*.ts', '!./*/_*.ts'], { eager: true, import: 'default' })

const loc = (lista: { id: string }[], id: string): number => lista.findIndex((x) => x.id === id)

// Inregistrarile, ordonate dupa capitol, grup si `ordine`. Un fisier al carui nume nu este id-ul
// sau care sta in alt dosar decat capitolul lui, ori un capitol care nu e in catalog sau un grup
// care nu e al capitolului, opresc incarcarea: altfel algoritmul ar ajunge tacut in alt loc sau ar
// lipsi din meniu.
function aduna(): Algoritm[] {
  const rez: Algoritm[] = []
  // algoritmii ai caror fise au o relatie cu `id`: ea se scrie o singura data, in fisa celuilalt
  const inapoi = (id: string) => Object.values(fisiere).flatMap((x) => ('exemple' in x && x.legaturi.some((l) => l.cu === id) ? [x.id] : []))
  for (const [cale, a] of Object.entries(fisiere)) {
    if (cale !== `./${a.capitol}/${a.id}.ts`) throw new Error(`${cale}: inregistrarea are id-ul "${a.id}" si capitolul "${a.capitol}"`)
    const capitol = CAPITOLE.find((c) => c.id === a.capitol)
    if (!capitol || loc(capitol.grupuri, a.grup) < 0) throw new Error(`${cale}: capitolul "${a.capitol}" nu este in catalog.ts sau nu are grupul "${a.grup}"`)
    rez.push('exemple' in a ? dinFisa(a, natura, inapoi(a.id)) : a)
  }
  return rez.sort((a, b) => loc(CAPITOLE, a.capitol) - loc(CAPITOLE, b.capitol) || loc(GRUPURI_ALGORITMI, a.grup) - loc(GRUPURI_ALGORITMI, b.grup) || a.ordine - b.ordine || (a.id < b.id ? -1 : 1))
}

export const BIBLIOTECA: Algoritm[] = aduna()

const dupaId = new Map(BIBLIOTECA.map((a) => [a.id, a]))
// acelasi id in doua capitole: al doilea l-ar ascunde pe primul
if (dupaId.size !== BIBLIOTECA.length) throw new Error(`id-uri repetate in biblioteca: ${BIBLIOTECA.map((a) => a.id).filter((id, k, toate) => toate.indexOf(id) !== k).join(', ')}`)

export const algoritm = (id: string): Algoritm | undefined => dupaId.get(id)

// Catalogul: capitolele, in fiecare grupurile care au algoritmi, cu algoritmii lor in ordine.
export interface CapitolCatalog {
  capitol: Capitol
  grupuri: { grup: Grup; algoritmi: Algoritm[] }[]
}

export const CATALOG: CapitolCatalog[] = CAPITOLE.map((capitol) => ({
  capitol,
  grupuri: capitol.grupuri.map((grup) => ({ grup, algoritmi: BIBLIOTECA.filter((a) => a.capitol === capitol.id && a.grup === grup.id) })).filter((g) => g.algoritmi.length > 0),
})).filter((c) => c.grupuri.length > 0)

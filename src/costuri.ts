// Costul unui algoritm din biblioteca in functie de n: ruleaza pe intrari aleatoare cu natura
// ceruta, pentru n de la 2 la 8, iar flopii numarati se pun langa formula de cost din curs. Un algoritm care
// cere un n mai mare incepe de la el.
import { aleatoare, intrariDinDefinitii, type Definitie } from './intrari'
import { marimiDin, type Algoritm } from './biblioteca'
import { urma, type Intrari } from './motor/interpretor'
import { dimensiuniForme, formeDin } from './motor/numarare'
import { parseaza } from './motor/parser'
import { rndDeterminist } from './natura'
import { relatii, type Relatie } from './relatii'
import { lungimeFixa } from './scalare'

export const DIMENSIUNI = [2, 3, 4, 5, 6, 7, 8]

// Un algoritm iterativ are un cost care depinde de numarul de iteratii, nu doar de n, iar unul cu cost
// constant (`ordin` 0: o rotatie, trei componente ale unui vector) nu depinde de n deloc.
export const areCostPeN = (a: Algoritm): boolean => a.fel === 'direct' && a.teste.cost.ordin > 0

export interface PunctCost {
  n: number
  flopi: number
  formula: number
  // flopii numarati de algoritmul pereche la acelasi n
  pereche?: number
  // perechea a rulat pe aceleasi intrari; altfel pe intrari aleatoare ale ei, de acelasi n
  aceleasi?: boolean
}

// Intrarile pentru dimensiunea n: tablourile au forma ceruta, scalarii raman cei curenti (latimile
// de banda cel mult n - 1, indicele reflectorului 1), ca si numarul de indici extrasi, apoi "aleator" pe fiecare
// tablou, in ordine.
function intrariPentru(a: Algoritm, n: number, curente: Intrari): Intrari {
  const rnd = rndDeterminist(n)
  // o linie in plus la algoritmii care lucreaza cu m > n
  const m = a.liniaInPlus ? n + 1 : n
  let defs: Definitie[] = a.intrari.map((i) => {
    if (i.tip === 'scalar') {
      const v = typeof curente[i.nume] === 'number' ? (curente[i.nume] as number) : (i.exemplu as number)
      return { nume: i.nume, tip: i.tip, text: String(i.natura === 'latime' ? Math.min(v, n - 1) : i.natura === 'indice' ? 1 : v) }
    }
    // un vector legat de o matrice (b, x) isi ia lungimea din ea la "aleator"
    const text = i.tip === 'vector' ? Array(lungimeFixa(i, curente[i.nume]) ?? n).fill(0).join(' ') : Array.from({ length: m }, () => Array(n).fill(0).join(' ')).join('\n')
    return { nume: i.nume, tip: i.tip, text }
  })
  a.intrari.forEach((i, k) => {
    if (i.tip !== 'scalar') defs = aleatoare(defs, k, a.intrari, rnd)
  })
  return intrariDinDefinitii(defs)
}

// Flopii perechii la dimensiunea n: pe intrarile algoritmului cand le poate lua (matricea banda sau cea
// simetrica pozitiv definita data lui G), altfel pe intrari ale ei. QR cere aici m > n, iar G o matrice
// patrata, deci G primeste o matrice n × n a lui.
function punctPereche(r: Relatie, intrari: Intrari, n: number, curente: Intrari): Pick<PunctCost, 'pereche' | 'aceleasi'> {
  const ale = r.intrari(intrari)
  const rez = urma(parseaza(r.alg.sursa), ale ?? intrariPentru(r.alg, n, curente))
  return rez.final === 'gata' ? { pereche: rez.flopi, aceleasi: ale !== null } : {}
}

// A doua serie a graficului: prima ruda directa cu alt numar de flopi, dintre cele despre care vorbeste
// fisa algoritmului. 'continua' nu intra: porneste de la iesirile celuilalt, deci cele doua costuri nu sunt
// ale aceleiasi probleme. In forma veche perechea este aleasa de mana: singura care are o nota.
export function perecheCost(a: Algoritm, rude: Relatie[] = relatii(a.id)): Relatie | null {
  const n = DIMENSIUNI.at(-1)!
  const posibile = rude.filter((r) => !r.inversa && r.fel !== 'continua' && r.alg.fel === 'direct' && (a.fisa || r.castig))
  if (!areCostPeN(a) || !posibile.length) return null
  const intrari = intrariPentru(a, n, {})
  const { flopi, final } = urma(parseaza(a.sursa), intrari)
  // o rulare oprita nu are costul algoritmului
  if (final !== 'gata') return null
  return posibile.find((r) => (punctPereche(r, intrari, n, {}).pereche ?? flopi) !== flopi) ?? null
}

export function costuriPeN(a: Algoritm, curente: Intrari, pereche: Relatie | null = perecheCost(a)): PunctCost[] {
  const program = parseaza(a.sursa)
  const rez: PunctCost[] = []
  for (const n of DIMENSIUNI) {
    const intrari = intrariPentru(a, n, curente)
    // sub ordinul cerut de algoritm (3 la un pas DVS), naturile lui genereaza tot intrari de ordinul acela: punctul
    // ar fi al altui n
    if (dimensiuniForme(formeDin(intrari)).n !== n) continue
    const r = urma(program, intrari)
    if (r.final !== 'gata') continue
    rez.push({ n, flopi: r.flopi, formula: a.estimare(marimiDin(intrari)), ...(pereche ? punctPereche(pereche, intrari, n, curente) : {}) })
  }
  return rez
}

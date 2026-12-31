// Momentul unei rulari, asa cum il primesc functiile din fise (vederi, invariant, desene, marimi
// urmarite, matricea unei etape). Fisele nu importa acest fisier: el incarca interpretorul.
import type { Instr, Program } from './motor/ast'
import { stareLa, type Intrari, type Pas, type Rezultat } from './motor/interpretor'
import { cloneaza, matriceDin, scrie, vectorDin, type Tablou } from './motor/valori'
import type { Fisa, Moment } from './biblioteca/fisa'

// O granita dintre doi pasi ai buclei principale: inceputul unui pas, sau iesirea din bucla.
export interface Granita {
  pas: number
  completi: number
  final: boolean
}

type Bucla = Extract<Instr, { tip: 'pentru' | 'cattimp' }>
const esteBucla = (s: Instr): s is Bucla => s.tip === 'pentru' || s.tip === 'cattimp'

// bucla principala: cea de la linia `bucla` din fisa, altfel prima de pe primul nivel
export const buclaPrincipala = (program: Program, linie?: number): Bucla | undefined => program.instr.filter(esteBucla).find((s) => linie === undefined || s.linie === linie)

// ultima linie a unei instructiuni, cu tot ce cuprinde ea
export function ultimaLinie(s: Instr): number {
  if (esteBucla(s)) return Math.max(s.linie, ...s.corp.map(ultimaLinie))
  if (s.tip === 'daca') return Math.max(s.linie, ...s.atunci.map(ultimaLinie), ...(s.altfel ?? []).map(ultimaLinie))
  return s.linie
}

// Granitele buclei principale. La "pentru", inceputul fiecarui pas si iesirea; la "cat timp",
// evaluarile conditiei, ultima fiind iesirea. O bucla fara niciun pas (k = 1 : 0) are doar iesirea. O rulare
// oprita in bucla, sau incheiata acolo cu "ieși", ramane la inceputul pasului intrerupt.
export function granite(program: Program, rez: Rezultat, linie?: number): Granita[] {
  const b = buclaPrincipala(program, linie)
  if (!b) return []
  const lista: Granita[] = []
  const ultima = ultimaLinie(b)
  let completi = 0
  for (let k = 0; k < rez.pasi.length; k++) {
    const p = rez.pasi[k]
    if (b.tip === 'cattimp') {
      if (p.fel !== 'conditie' || p.linie !== b.linie) continue
      lista.push({ pas: k, completi, final: !p.adevarat })
      if (!p.adevarat) break
      completi++
    } else if (p.fel === 'antet' && p.linie === b.linie) {
      lista.push({ pas: k, completi, final: false })
      completi++
    } else if (p.fel === 'gol' && p.linie === b.linie) {
      lista.push({ pas: k, completi, final: true })
      break
    } else if (completi > 0 && (p.linie < b.linie || p.linie > ultima) && (p.fel !== 'final' || rez.final === 'gata')) {
      // pasul final are linia 0 dupa ultima linie a programului si linia lui "ieși" cand se incheie acolo
      lista.push({ pas: k, completi, final: true })
      break
    }
  }
  return lista
}

const tablouri = (intrari: Intrari): Record<string, Tablou | number> =>
  Object.fromEntries(Object.entries(intrari).map(([n, v]) => [n, typeof v === 'number' ? v : Array.isArray(v[0]) ? matriceDin(v as number[][]) : vectorDin(v as number[])]))

// Momentul de la pasul k al rularii `rez`.
export function moment(fisa: Pick<Fisa, 'bucla'>, program: Program, rez: Rezultat, intrari: Intrari, k: number): Moment {
  const date = tablouri(intrari)
  const g = granite(program, rez, fisa.bucla)
  const ultima = g.filter((x) => x.pas <= k).at(-1)
  const cu = buclaPrincipala(program, fisa.bucla) !== undefined
  const pasi = rez.pasi.slice(0, Math.max(k + 1, 0))
  const inPas = pasi.slice(ultima?.pas ?? 0)
  // "fie" face tabloul din nou, plin cu zerouri: nicio pozitie a lui nu este calculata
  const declara = (p: Pas, tablou: string): boolean => p.fel === 'fie' && !!p.noi?.[tablou]
  // ultima scriere a fiecarei celule: a fost sau nu o valoare pastrata (μ, u)
  const celule = (tablou: string, din = pasi): Map<string, boolean> => {
    const s = new Map<string, boolean>()
    for (const p of din) {
      if (declara(p, tablou)) s.clear()
      else for (const c of p.celule) if (c.nume === tablou && c.rol === 'scris') s.set(`${c.i}:${c.j ?? 1}`, !!c.mult)
    }
    return s
  }
  return {
    intrari: date,
    stare: stareLa(rez, k),
    scalari: rez.pasi[k]?.scalari ?? {},
    completi: ultima?.completi ?? 0,
    final: cu ? (ultima?.final ?? false) : rez.final === 'gata' && k === rez.pasi.length - 1,
    scrise: (t) => new Set(celule(t).keys()),
    scriseInPas: (t) => new Set(celule(t, inPas).keys()),
    pastrate: (t) => new Set([...celule(t)].filter(([, mult]) => mult).map(([c]) => c)),
    dinApel: (t) => pasi.filter((p) => p.noi?.[t]).at(-1)?.fel === 'apel',
    drum: (nume) => {
      const start = date[nume]
      let t: Tablou | undefined = typeof start === 'object' ? cloneaza(start) : undefined
      let rezultat = t ? [[...t.d]] : []
      for (const p of pasi) {
        const nou = p.noi?.[nume]?.nou
        const scrieri = p.scrieri.filter((w) => w.nume === nume)
        if (nou) t = cloneaza(nou)
        if (t) for (const w of scrieri) scrie(t, w.nou, w.i, w.j)
        if (declara(p, nume)) rezultat = []
        else if (t && (nou || scrieri.length)) rezultat.push([...t.d])
      }
      return rezultat
    },
  }
}

// Treptele parcursului: aceeași urmă citită câte o iterație, câte un tact sau câte un element. O iterație
// este o trecere prin bucla exterioară. Un tact este o etapă din fișă la o valoare a buclelor care o
// cuprind; la un pseudocod fără etape, o instrucțiune din corpul buclei exterioare. Un element este un
// pas al urmei.
import type { Algoritm } from './biblioteca/tipuri'
import { ultimaLinie } from './moment'
import type { Instr, Program } from './motor/ast'
import { PRIORITATE, stareLa, type Celula, type FelPas, type Rezultat, type Scriere } from './motor/interpretor'
import { cloneaza, scrie, type Tablou } from './motor/valori'

export type Nivel = 'iteratie' | 'tact' | 'element'

// O oprire a parcursului. Opririle unui nivel împart urma fără rest: fiecare pas este într-una singură,
// în ordine; prima, 'inceput', nu are niciun pas. Un tact stă într-o singură iterație.
export interface Oprire {
  // primul și ultimul pas din urmă; la 'inceput' amândouă sunt -1
  de: number
  pana: number
  // 'inceput': starea dinaintea primului pas; 'final': pasul care încheie urma, cu ce s-a lipit de el
  fel: 'inceput' | 'lucru' | 'final'
  // indicele etapei din fișă, când oprirea este într-una singură
  etapa: number | null
  // Buclele în care se află, din afară înăuntru: la iterație cea exterioară, la tact cele de care ține
  // etapa. `valoare` este a variabilei la `pentru`, iar la `cât timp` numărul trecerii, de la 1.
  bucle: { linie: number; variabila: string | null; valoare: number }[]
  // liniile de evidențiat în editor, fără cele ale pașilor lipiți; [0, 0]: niciuna
  linii: [number, number]
}

export type Opriri = Record<Nivel, Oprire[]>

type Etape = { linii: [number, number] }[] | null

type Bucla = Extract<Instr, { tip: 'pentru' | 'cattimp' }>
const copii = (s: Instr): Instr[] => ('corp' in s ? s.corp : s.tip === 'daca' ? [...s.atunci, ...(s.altfel ?? [])] : [])
// O buclă cu corpul pe linia ei este forma scurtă "u_ik ← a_ik, i = k : m" desfăcută în arbore: ca și
// forma scurtă, o singură instrucțiune. Parserul nu dă o astfel de buclă.
const esteBucla = (s: Instr): s is Bucla => 'corp' in s && ultimaLinie(s) > s.linie

// Pentru fiecare linie, instrucțiunile care o cuprind, din afară înăuntru; ultima este prima
// instrucțiune scrisă pe ea.
function lanturi(program: Program): Map<number, Instr[]> {
  const rez = new Map<number, Instr[]>()
  const mergi = (lista: Instr[], sus: Instr[]): void => {
    for (const s of lista) {
      const lant = [...sus, s]
      if (!rez.has(s.linie)) rez.set(s.linie, lant)
      mergi(copii(s), lant)
    }
  }
  mergi(program.instr, [])
  return rez
}

// Locul unui pas în program. Pașii vecini cu aceeași cheie sunt în aceeași oprire; cu cheia null, pasul
// nu este munca nimănui (antetul buclei exterioare, ieșirea din ea, o linie din afara etapelor).
interface Loc {
  iteratie: string | null
  tact: string | null
  etapa: number | null
  bucle: Oprire['bucle']
  // câte dintre bucle, din afară, țin de tact
  aleTactului: number
}

function locuri(program: Program, rez: Rezultat, etape: Etape): Loc[] {
  const lant = lanturi(program)
  // pentru fiecare buclă, după linia ei: de câte ori i-a început corpul și valoarea ei de acum
  const treceri = new Map<number, { nr: number; valoare: number }>()
  return rez.pasi.map((p): Loc => {
    if (p.fel === 'final') return { iteratie: 'final', tact: 'final', etapa: null, bucle: [], aleTactului: 0 }
    const cuprind = lant.get(p.linie)!
    const ultima = cuprind.at(-1)!
    // intervalul gol și condiția falsă nu încep o trecere: bucla s-a încheiat
    const iese = esteBucla(ultima) && (p.fel === 'gol' || (p.fel === 'conditie' && !p.adevarat))
    if (esteBucla(ultima)) {
      const t = treceri.get(ultima.linie) ?? { nr: 0, valoare: 0 }
      treceri.set(ultima.linie, iese ? { ...t, valoare: 0 } : { nr: t.nr + 1, valoare: ultima.tip === 'pentru' ? p.scalari[ultima.var] : t.valoare + 1 })
    }
    const bucle = cuprind.filter(esteBucla).filter((b) => !(iese && b === ultima))
    const trecere = (b: Bucla) => `${b.linie}#${treceri.get(b.linie)!.nr}`
    const inBucla = bucle.length > 0
    const indice = (etape ?? []).findIndex(({ linii: [de, la] }) => p.linie >= de && p.linie <= la)
    const etapa = indice < 0 ? null : indice
    const loc = {
      etapa,
      bucle: bucle.map((b) => ({ linie: b.linie, variabila: b.tip === 'pentru' ? b.var : null, valoare: treceri.get(b.linie)!.valoare })),
      aleTactului: inBucla ? 1 : 0,
    }
    // ieșirea din bucla exterioară nu ține de nicio etapă, chiar dacă linia ei este într-una
    if (iese && !inBucla) return { ...loc, iteratie: null, tact: null }
    let tact: string | null = null
    if (etape && etapa !== null) {
      const [de, la] = etape[etapa].linii
      loc.aleTactului = Math.max(loc.aleTactului, bucle.filter((b) => b.linie < de && ultimaLinie(b) >= la).length)
      tact = `etapa ${etapa}, ${bucle.slice(0, loc.aleTactului).map(trecere)}`
    } else if (!etape) {
      // instrucțiunea din corpul buclei exterioare; în afara buclelor, un `dacă` nu este o operație, ci
      // o condiție a celor din el
      const instr = inBucla ? cuprind[cuprind.indexOf(bucle[0]) + 1] : ultima.tip === 'daca' ? null : ultima
      if (instr) tact = `linia ${instr.linie}`
    }
    return { ...loc, iteratie: inBucla ? trecere(bucle[0]) : tact, tact }
  })
}

// Împarte pașii de la `de` la `pana` după chei. Un pas fără cheie se lipește de grupul care urmează, iar
// după ultima cheie, de cel dinainte; fără nicio cheie, toți sunt un singur grup.
function imparte(chei: (string | null)[], de: number, pana: number): [number, number][] {
  const grupuri: [number, number][] = []
  let ultima: string | null = null
  let start = de
  for (let k = de; k <= pana; k++) {
    if (chei[k] === null) continue
    if (chei[k] === ultima) grupuri.at(-1)![1] = k
    else grupuri.push([start, k])
    ultima = chei[k]
    start = k + 1
  }
  if (!grupuri.length) return [[de, pana]]
  grupuri.at(-1)![1] = pana
  return grupuri
}

// `etape`: etapele din fișă când pseudocodul este cel din bibliotecă, altfel null. Tactele se caută în
// interiorul fiecărei iterații, deci un pas din afara etapelor nu trece în altă iterație.
export function opriri(program: Program, rez: Rezultat, etape: Etape): Opriri {
  const loc = locuri(program, rez, etape)
  const iteratii = imparte(loc.map((l) => l.iteratie), 0, loc.length - 1)
  const tacte = loc.map((l) => l.tact)
  const grupuri: Record<Nivel, [number, number][]> = {
    iteratie: iteratii,
    tact: iteratii.flatMap(([de, pana]) => imparte(tacte, de, pana)),
    element: loc.map((_, k) => [k, k]),
  }
  const lista = (nivel: Nivel): Oprire[] => [
    { de: -1, pana: -1, fel: 'inceput', etapa: null, bucle: [], linii: [0, 0] },
    ...grupuri[nivel].map(([de, pana]): Oprire => {
      const toti = Array.from({ length: pana - de + 1 }, (_, k) => de + k)
      // pașii care dau numele opririi, nu cei lipiți de ea; o iterație fără nicio etapă este ea însăși un tact
      const cuCheie = (n: 'iteratie' | 'tact') => toti.filter((k) => loc[k][n] !== null)
      const deTact = nivel === 'tact' ? cuCheie('tact') : []
      const proprii = nivel === 'element' ? toti : deTact.length ? deTact : cuCheie('iteratie')
      const { bucle, aleTactului } = loc[proprii[0]]
      const etapele = new Set(proprii.map((k) => loc[k].etapa).filter((e) => e !== null))
      const linii = proprii.map((k) => rez.pasi[k].linie)
      return {
        de,
        pana,
        fel: rez.pasi[pana].fel === 'final' ? 'final' : 'lucru',
        etapa: etapele.size === 1 ? [...etapele][0] : null,
        bucle: nivel === 'element' ? bucle : bucle.slice(0, nivel === 'tact' ? aleTactului : 1),
        linii: [Math.min(...linii), Math.max(...linii)],
      }
    }),
  ]
  return { iteratie: lista('iteratie'), tact: lista('tact'), element: lista('element') }
}

// indicele opririi care cuprinde pasul k al urmei; k = -1: începutul
export const oprireaLa = (lista: Oprire[], k: number): number => lista.findIndex((o) => k <= o.pana)

const TREPTE: Nivel[] = ['iteratie', 'tact', 'element']

// Pasul la care ajunge parcursul când trece de la un nivel la altul. La urcare, sfârșitul opririi care
// cuprinde pasul k. La coborâre, prima oprire dinăuntrul celei de acum, ca să se vadă cum se face, nu
// cum s-a terminat. La element parcursul începe cu primul pas al urmei, care nu are o stare înaintea lui.
export function schimbaNivelul(o: Opriri, k: number, din: Nivel, inNivel: Nivel): number {
  const coboara = TREPTE.indexOf(inNivel) > TREPTE.indexOf(din)
  const pas = coboara ? o[din][oprireaLa(o[din], k)].de : k
  const { pana } = o[inNivel][oprireaLa(o[inNivel], pas)]
  return inNivel === 'element' ? Math.max(0, pana) : pana
}

// Nivelul cu care pornește un algoritm; pseudocodul propriu (null) pornește ca o metodă directă.
export const nivelDePornire = (alg: Pick<Algoritm, 'fel'> | null): Nivel => (alg?.fel === 'iterativ' ? 'iteratie' : 'tact')

// Ce s-a întâmplat într-o oprire, în forma pe care o citesc grilele și cardul.
export interface PasMare {
  oprire: Oprire
  // celulele atinse, fiecare cu rolul cel mai important: o celulă scrisă rămâne 'scris'
  celule: Celula[]
  // Fiecare celulă scrisă, o dată: valoarea dinaintea opririi și cea de după. Un tablou creat în oprire
  // nu are o valoare dinainte: elementele lui sunt aici doar când se scriu după creare.
  scrieri: Scriere[]
  // flopii opririi, nu cei adunați de la început
  flopi: number
  // scalarii de la sfârșitul opririi; la 'inceput' niciunul
  scalari: Record<string, number>
  // felul pasului care lucrează (nu un antet sau o condiție), când oprirea are unul singur
  felPas?: FelPas
}

const FARA_LUCRU: FelPas[] = ['antet', 'gol', 'conditie', 'final']

export function pasMare(rez: Rezultat, o: Oprire): PasMare {
  if (o.fel === 'inceput') return { oprire: o, celule: [], scrieri: [], flopi: 0, scalari: {} }
  const celule = new Map<string, Celula>()
  const scrieri = new Map<string, Scriere>()
  const cheie = (c: { nume: string; i: number; j?: number }) => `${c.nume}:${c.i}:${c.j ?? ''}`
  const noteaza = (w: Scriere) => scrieri.set(cheie(w), { ...w, vechi: (scrieri.get(cheie(w)) ?? w).vechi })
  const pasi = rez.pasi.slice(o.de, o.pana + 1)
  for (const p of pasi) {
    // un tablou înlocuit cu altul de aceeași formă are scrise celulele pe care le spune pasul: toate sau, după un apel
    // care scrie peste intrarea lui, doar cele atinse; unul creat acum sau cu altă formă ia locul a tot ce s-a notat
    // despre cel vechi
    const scriseAcum = new Set(p.celule.filter((c) => c.rol === 'scris').map(cheie))
    for (const [nume, { nou, vechi }] of Object.entries(p.noi ?? {})) {
      if (vechi && vechi.tip === nou.tip && vechi.n === nou.n && vechi.d.length === nou.d.length) {
        nou.d.forEach((x, k) => {
          const w = { nume, ...(nou.tip === 'matrice' ? { i: Math.floor(k / nou.n) + 1, j: (k % nou.n) + 1 } : { i: k + 1 }), vechi: vechi.d[k], nou: x }
          if (scriseAcum.has(cheie(w))) noteaza(w)
        })
        continue
      }
      for (const harta of [celule, scrieri]) for (const [c, x] of harta) if (x.nume === nume) harta.delete(c)
    }
    for (const c of p.celule) if (PRIORITATE[c.rol] >= PRIORITATE[celule.get(cheie(c))?.rol ?? 'citit']) celule.set(cheie(c), c)
    for (const w of p.scrieri) noteaza(w)
  }
  const lucreaza = pasi.filter((p) => !FARA_LUCRU.includes(p.fel))
  const { flopi, scalari } = rez.pasi[o.pana]
  return {
    oprire: o,
    celule: [...celule.values()],
    scrieri: [...scrieri.values()],
    flopi: flopi - (rez.pasi[o.de - 1]?.flopi ?? 0),
    scalari,
    ...(lucreaza.length === 1 ? { felPas: lucreaza[0].fel } : {}),
  }
}

// Tablourile dinaintea primului pas, refăcute din valorile vechi ale pasului 0: urma nu le are.
export function stareInitiala(rez: Rezultat): Record<string, Tablou> {
  const stare = stareLa(rez, 0)
  const { scrieri, noi } = rez.pasi[0]
  for (const w of scrieri) scrie(stare[w.nume], w.vechi, w.i, w.j)
  for (const [nume, { vechi }] of Object.entries(noi ?? {})) {
    if (vechi) stare[nume] = cloneaza(vechi)
    else delete stare[nume]
  }
  return stare
}

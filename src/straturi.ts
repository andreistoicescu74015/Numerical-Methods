// Straturile unei grile: ce se poate pune peste valorile ei, celulă cu celulă, și cum se adună mai multe.
// Conturul celulei rămâne mereu al rolului; fondul îl ia un strat doar în poziția Mărimi.
import type { Algoritm } from './biblioteca/tipuri'
import { formateaza } from './i18n'
import type { Expr, Instr, Program } from './motor/ast'
import { getLimba } from './motor/mesaje'
import type { Tablou } from './motor/valori'
import type { Tema } from './preferinte'
import { TEXTE_LENTILE } from './texte/lentile'

// cum se citesc grilele: poziția comutatorului de deasupra lor
export type Lentila = 'valori' | 'structura' | 'marimi'

// Indicii sunt de la 1; un vector are j = 1. O funcție care lipsește sau dă undefined lasă celula cum era.
export interface Strat {
  // ce se scrie în locul numărului
  text?: (i: number, j: number) => string | undefined
  // culoarea fondului, ca #rrggbb: grila o animă
  fond?: (i: number, j: number) => string | undefined
  // una sau mai multe clase, despărțite prin spațiu
  clasa?: (i: number, j: number) => string | undefined
  // o propoziție scurtă, pusă la titlul și la eticheta accesibilă a celulei
  nota?: (i: number, j: number) => string | undefined
}

// Straturile unei celule la un loc. Un text sau un fond îl acoperă pe cel al stratului dinainte; clasele și
// notele se adună, deci banda cifrelor corecte stă și peste semnele structurii.
export function compune(straturi: readonly Strat[], i: number, j: number): { text?: string; fond?: string; clase: string[]; note: string[] } {
  const ale = <T>(f: (s: Strat) => T | undefined): T[] => straturi.map(f).filter((x): x is NonNullable<typeof x> => x !== undefined && x !== '')
  return { text: ale((s) => s.text?.(i, j)).at(-1), fond: ale((s) => s.fond?.(i, j)).at(-1), clase: ale((s) => s.clasa?.(i, j)), note: ale((s) => s.nota?.(i, j)) }
}

// Un zero ratat de rotunjiri: 1e-16 lângă valori de ordinul 1. Pragul este față de cel mai mare element al
// tabloului, luat cel puțin 1; grila scrie atunci ≈0.
export const PRAG_ZGOMOT = 1e-13
export const scara = (d: number[]): number => Math.max(1, ...d.map((x) => (Number.isFinite(x) ? Math.abs(x) : 0)))
export const esteZgomot = (x: number, scara: number): boolean => x !== 0 && Math.abs(x) < PRAG_ZGOMOT * scara

// Fondul zeroului, apoi treptele de la cea mai slabă la cea mai plină: o singură nuanță, un gri albăstrui care
// nu este al niciunui rol, cu pași egali de luminozitate. tests/straturi.test.ts măsoară contrastul numărului și
// al conturului fiecărui rol pe ele.
export const PALETA_MARIMI: Record<Tema, string[]> = {
  luminos: ['#ffffff', '#e5effd', '#d2deef', '#bfcde2', '#acbdd5', '#9aadc8'],
  intunecat: ['#262b33', '#2f3742', '#394351', '#434f61', '#4e5c72', '#586983'],
}

// Pragurile treptelor, ca numitori: peste 1/10 din cel mai mare element, peste 1/100 și așa mai departe.
const PRAGURI = [10, 100, 1000, 10000]

// Treapta unui număr față de cel mai mare din tablou: 5, cea mai plină, peste 1/10 din el; 1, cel mult
// 1/10000; 0, zero. Marginea de 1e-12 judecă 0.1 ca o zecime din 1 oricum s-ar fi rotunjit.
export function treaptaMarime(x: number, maxim: number): number {
  if (x === 0 || Number.isNaN(x)) return 0
  const sub = PRAGURI.filter((p) => Math.abs(x) * p <= maxim * (1 + 1e-12)).length
  return PRAGURI.length + 1 - sub
}

const text = (cheie: keyof typeof TEXTE_LENTILE, ...args: string[]) => formateaza(getLimba(), TEXTE_LENTILE[cheie][getLimba()], ...args)

// "peste 1/10", pentru legendă și pentru nota unei celule
export const textTreapta = (treapta: number): string => (treapta === 0 ? text('zero') : treapta === 1 ? text('celMult', `1/${PRAGURI.at(-1)}`) : text('peste', `1/${PRAGURI[PRAGURI.length + 1 - treapta]}`))

// Fondul după cât de mare este elementul, față de cel mai mare din tabloul lui. Celula își păstrează numărul,
// iar nota spune treapta și fără culoare.
export function stratMarimi(t: Tablou, tema: Tema): Strat {
  const n = t.tip === 'vector' ? 1 : t.n
  const maxim = Math.max(0, ...t.d.map((x) => (Number.isFinite(x) ? Math.abs(x) : 0)))
  const prag = scara(t.d)
  const zgomot = (i: number, j: number) => esteZgomot(t.d[(i - 1) * n + j - 1], prag)
  const treapta = (i: number, j: number) => (zgomot(i, j) ? 0 : treaptaMarime(t.d[(i - 1) * n + j - 1], maxim))
  return {
    fond: (i, j) => PALETA_MARIMI[tema][treapta(i, j)],
    nota: (i, j) => (zgomot(i, j) ? text('zgomot') : treapta(i, j) === 0 ? text('zero') : text('notaMarime', textTreapta(treapta(i, j)))),
  }
}

// Inelul celulei (i, j), când cardul pasului arată calculul ei cu numere.
export const stratExemplu = (i: number, j: number): Strat => ({
  clasa: (a, b) => (a === i && b === j ? 'exemplu' : undefined),
  nota: (a, b) => (a === i && b === j ? text('exemplu') : undefined),
})

// nodurile unei părți din arbore, în ordinea în care sunt scrise
const noduri = (x: unknown): (Expr | Instr)[] => (typeof x !== 'object' || x === null ? [] : [...('tip' in x ? [x as Expr | Instr] : []), ...Object.values(x).flatMap(noduri)])

// O buclă "cât timp" care ia o matrice de la trecerea dinainte și o dă schimbată celei următoare: matricea este
// citită în buclă înainte să fie scrisă. Matricea făcută din nou la fiecare trecere (B = μI - A la MPI) nu este una.
function duceOMatrice(program: Program, intrari: string[]): boolean {
  const toate = noduri(program.instr)
  // un tablou cu doi indici: a_ij și A(i, j) sunt ale lui A
  const matricea = (e: Expr | Instr | string): string | null =>
    typeof e === 'string' ? e : e.tip === 'var' ? e.nume : (e.tip === 'elem' || e.tip === 'felie') && e.idx.length === 2 ? e.nume.toUpperCase() : null
  const matrice = new Set<string | null>([
    ...intrari,
    ...toate.flatMap((e) => (e.tip === 'elem' || e.tip === 'felie' ? [e.idx.length === 2 ? matricea(e) : null] : e.tip === 'fie' ? e.decl.filter((d) => d.dims.length === 2).map((d) => d.nume) : [])),
  ])
  matrice.delete(null)
  return toate.some((bucla) => {
    if (bucla.tip !== 'cattimp') return false
    // matricele citite înainte de prima lor scriere, și cele scrise
    const citite = new Set<string | null>()
    const scrise = new Set<string | null>()
    const dusa = (s: Instr): boolean => {
      const [din, tinte]: [unknown, (Expr | string)[]] =
        s.tip === 'atrib' ? [s.expr, [s.tinta]] : s.tip === 'apel' ? [s.args, s.tinte] : s.tip === 'schimb' ? [[s.a, s.b], [s.a, s.b]] : ['cond' in s ? s.cond : null, []]
      noduri(din).map(matricea).forEach((m) => scrise.has(m) || citite.add(m))
      tinte.map(matricea).forEach((m) => scrise.add(m))
      return tinte.some((t) => matrice.has(matricea(t)) && citite.has(matricea(t))) || ('corp' in s ? s.corp : s.tip === 'daca' ? [...s.atunci, ...(s.altfel ?? [])] : []).some(dusa)
    }
    return bucla.corp.some(dusa)
  })
}

// Cu ce poziție pornește comutatorul. Zerouri declarate (o bandă): se citește structura. O matrice dusă de la o
// iterație la alta (șirul QR): se vede ce se stinge și ce rămâne. Altfel numerele. `alg` este null la un
// pseudocod propriu sau schimbat.
export function lentilaDePornire(alg: Pick<Algoritm, 'zerouri' | 'intrari'> | null, program: Program): Lentila {
  if ([alg?.zerouri ?? []].flat().length) return 'structura'
  return duceOMatrice(program, (alg?.intrari ?? []).filter((i) => i.tip === 'matrice').map((i) => i.nume)) ? 'marimi' : 'valori'
}

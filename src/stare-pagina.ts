// Starea paginii scrisă în adresă și citită din ea: algoritmul, pseudocodul și intrările schimbate, pasul,
// felul în care se privește și foaia deschisă. Aceeași scriere o au și stările unei lecții (src/lectie.ts).
// O adresă poate fi veche sau scrisă de mână: la citire, o valoare necunoscută se lasă deoparte, iar în
// locul ei rămâne cea cu care pornește pagina.
import { adaptare } from './adaptari'
import { algoritm } from './biblioteca'
import type { Definitie, TipIntrare } from './intrari'
import type { Limba } from './motor/mesaje'
import { STRUCTURI } from './natura'
import { notiune } from './notiuni'
import type { Tema } from './preferinte'
import type { Sursa } from './surse'

// preciziile din meniu, în cifre semnificative; 0 este dubla precizie
export const PRECIZII = [0, 2, 3, 4, 5, 6, 8]

const NIVELURI = ['iteratie', 'tact', 'element'] as const
const LENTILE = ['valori', 'structura', 'marimi'] as const
const FILE = ['despre', 'pas', 'incearca', 'cod'] as const
const VEDERI_CATALOG = ['cursuri', 'structura'] as const
const CURSURI = ['I', 'II', 'III', 'IV', 'V', 'VI'] as const satisfies readonly Extract<Sursa, { doc: 'slide' }>['curs'][]

export type Fila = (typeof FILE)[number]

// O foaie deschisă peste pagina algoritmului; `drum`: noțiunile deschise una din alta, ultima în față.
export type Foaie =
  | { fel: 'catalog'; vedere: (typeof VEDERI_CATALOG)[number] }
  | { fel: 'notiune'; drum: string[] }
  | { fel: 'tip'; id: string }
  | { fel: 'capitol'; curs: (typeof CURSURI)[number]; sectiune?: string }
  | { fel: 'greseli' }
// foile deschise una din alta; "înapoi" o închide pe ultima, iar adresa o ține doar pe ea
export type DrumFoi = Foaie[]

export interface StarePagina {
  // id-ul algoritmului, 'propriu' sau 'adaptare:<id>'
  algoritm: string
  // doar când nu este cel din bibliotecă, respectiv exemplul de pornire
  sursa?: string
  definitii?: Definitie[]
  cifre?: number
  nivel?: (typeof NIVELURI)[number]
  // Pasul din urmă, de la 1, și lungimea urmei: dacă urma are altă lungime, pasul nu mai înseamnă
  // același lucru. Lipsa pasului este începutul.
  pas?: number
  dinPasi?: number
  lentila?: (typeof LENTILE)[number]
  // valorile din grile scrise ca fracții
  fractii?: boolean
  fila?: Fila
  // vederea aleasă în fila Pas
  vedere?: string
  foaie?: Foaie
  limba?: Limba
  tema?: Tema
}

// Un capăt de rând ocupă trei caractere în adresă, iar un spațiu devine "+", care înseamnă spațiu doar
// pentru cine citește adresa ca pe un formular; "*" și "_" rămân cum sunt. Semnele se schimbă între ele două
// câte două, deci funcția este și inversa ei, iar niciun text nu se pierde.
const PERECHE: Record<string, string> = { ' ': '_', _: ' ', '\n': '*', '*': '\n' }
const cuPerechi = (text: string): string => text.replace(/[ _\n*]/g, (c) => PERECHE[c])

// O intrare are cheia "m.A", "v.b" sau "s.tol", după tip, iar cu un tip de matrice ales din meniu,
// "m-spd.A". Numele stă la urmă, pentru că poate fi orice, cât timp se scrie.
const LITERA: Record<TipIntrare, string> = { matrice: 'm', vector: 'v', scalar: 's' }
const TIPUL: Record<string, TipIntrare> = { m: 'matrice', v: 'vector', s: 'scalar' }
const CHEIE_INTRARE = /^([mvs])(?:-(\w+))?\.(.*)$/s
// o problemă fără nicio intrare se deosebește de o adresă care nu spune nimic despre intrări
const FARA_INTRARI = 'intrari'

function definitiiDinAdresa(p: URLSearchParams): Definitie[] | undefined {
  const rez: Definitie[] = []
  for (const [cheie, valoare] of p) {
    const m = CHEIE_INTRARE.exec(cheie)
    if (!m) continue
    const [, litera, structura, nume] = m
    rez.push({ nume, tip: TIPUL[litera], text: cuPerechi(valoare), ...(STRUCTURI.includes(structura) ? { structura } : {}) })
  }
  return rez.length || p.get(FARA_INTRARI) === '0' ? rez : undefined
}

const dintre = <T extends string>(valori: readonly T[], x: string | null): T | undefined => valori.find((v) => v === x)

const PREFIX_ADAPTARE = 'adaptare:'
const existaAlgoritm = (id: string): boolean => id === 'propriu' || !!algoritm(id) || (id.startsWith(PREFIX_ADAPTARE) && !!adaptare(id.slice(PREFIX_ADAPTARE.length)))

function foaieDinAdresa(p: URLSearchParams): Foaie | undefined {
  const drum = (p.get('notiune') ?? '').split('.').filter((id) => notiune(id))
  if (drum.length) return { fel: 'notiune', drum }
  const id = p.get('tip')
  if (id) return { fel: 'tip', id }
  const curs = dintre(CURSURI, p.get('capitol'))
  const sectiune = p.get('sectiune')
  if (curs) return { fel: 'capitol', curs, ...(sectiune ? { sectiune } : {}) }
  const vedere = dintre(VEDERI_CATALOG, p.get('catalog'))
  if (vedere) return { fel: 'catalog', vedere }
  return p.has('greseli') ? { fel: 'greseli' } : undefined
}

function pozitiv(x: string | null): number | undefined {
  const n = Number(x)
  return Number.isInteger(n) && n >= 1 ? n : undefined
}

function cifreDin(x: string | null): number | undefined {
  return x && PRECIZII.includes(Number(x)) ? Number(x) : undefined
}

function temaDin(x: string | null): Tema | undefined {
  if (x === 'dark') return 'intunecat'
  if (x === 'light') return 'luminos'
  return dintre(['luminos', 'intunecat'], x)
}

// Un câmp care lipsește din adresă lipsește și din rezultat, ca el să se poată pune peste starea cu care
// pornește pagina. Fără algoritm, sau cu unul necunoscut, pagina se deschide la G.
export function dinAdresa(p: URLSearchParams): StarePagina {
  const cerut = p.get('algoritm')
  const sursa = p.get('sursa')
  // toate câmpurile, ca unul nou în `StarePagina` să nu poată fi uitat aici
  const s: { [K in keyof Required<StarePagina>]: StarePagina[K] } = {
    algoritm: cerut && existaAlgoritm(cerut) ? cerut : 'G',
    sursa: sursa === null ? undefined : cuPerechi(sursa),
    definitii: definitiiDinAdresa(p),
    cifre: cifreDin(p.get('cifre')),
    nivel: dintre(NIVELURI, p.get('nivel')),
    pas: pozitiv(p.get('pas')),
    dinPasi: pozitiv(p.get('din')),
    lentila: dintre(LENTILE, p.get('lentila')),
    fractii: p.has('fractii') ? p.get('fractii') !== '0' : undefined,
    fila: dintre(FILE, p.get('fila')),
    vedere: p.get('vedere') || undefined,
    foaie: foaieDinAdresa(p),
    limba: dintre(['ro', 'en'], p.get('limba') ?? p.get('lang')),
    tema: temaDin(p.get('tema') ?? p.get('theme')),
  }
  return Object.fromEntries(Object.entries(s).filter(([, v]) => v !== undefined)) as unknown as StarePagina
}

export function inAdresa(s: StarePagina): URLSearchParams {
  const p = new URLSearchParams({ algoritm: s.algoritm })
  const pune = (cheie: string, v: string | number | undefined) => {
    if (v !== undefined) p.append(cheie, String(v))
  }
  if (s.sursa !== undefined) pune('sursa', cuPerechi(s.sursa))
  for (const d of s.definitii ?? []) pune(`${LITERA[d.tip]}${d.structura ? `-${d.structura}` : ''}.${d.nume}`, cuPerechi(d.text))
  if (s.definitii?.length === 0) pune(FARA_INTRARI, 0)
  pune('cifre', s.cifre)
  pune('nivel', s.nivel)
  pune('pas', s.pas)
  pune('din', s.dinPasi)
  pune('lentila', s.lentila)
  if (s.fractii !== undefined) pune('fractii', s.fractii ? 1 : 0)
  pune('fila', s.fila)
  pune('vedere', s.vedere)
  const f = s.foaie
  if (f?.fel === 'notiune') pune('notiune', f.drum.join('.'))
  else if (f?.fel === 'tip') pune('tip', f.id)
  else if (f?.fel === 'catalog') pune('catalog', f.vedere)
  else if (f?.fel === 'greseli') pune('greseli', 1)
  else if (f?.fel === 'capitol') {
    pune('capitol', f.curs)
    pune('sectiune', f.sectiune)
  }
  pune('limba', s.limba)
  if (s.tema) pune('tema', s.tema === 'intunecat' ? 'dark' : 'light')
  return p
}

const aceeasi = (a: Definitie, b: Definitie): boolean => a.nume === b.nume && a.tip === b.tip && a.text === b.text && a.structura === b.structura

// Starea fără ce știe orice cititor al adresei: pseudocodul din bibliotecă, exemplul de pornire și precizia
// lui. Nivelul, lentila și fila se scriu mereu, pentru că pornirea lor poate ține de ce a ales fiecare.
export function faraPornire(s: StarePagina, pornire: Required<Pick<StarePagina, 'sursa' | 'definitii' | 'cifre'>>): StarePagina {
  const rez = { ...s }
  if (rez.sursa === pornire.sursa) delete rez.sursa
  if (rez.definitii?.length === pornire.definitii.length && rez.definitii.every((d, k) => aceeasi(d, pornire.definitii[k]))) delete rez.definitii
  if (rez.cifre === pornire.cifre) delete rez.cifre
  return rez
}

// Pasul, de la 0, la care se deschide o stare pe o urmă de `lungime` pași; null: începutul. `altaUrma`:
// pasul a fost scris pentru o urmă de altă lungime, deci nu se mai folosește, iar pagina o spune.
export function pasDeschis(s: Pick<StarePagina, 'pas' | 'dinPasi'>, lungime: number): { k: number | null; altaUrma: boolean } {
  if (s.pas === undefined) return { k: null, altaUrma: false }
  if (s.dinPasi !== undefined && s.dinPasi !== lungime) return { k: null, altaUrma: true }
  // o adresă fără lungimea urmei: un pas de după sfârșit este ultimul
  return { k: Math.min(s.pas, lungime) - 1, altaUrma: false }
}

// Ține adresa la zi. O alegere (algoritmul, limba, fila) se scrie pe loc. Pasul, pseudocodul și intrările
// se scriu abia după `intarziere` milisecunde fără schimbări: la redare și la tastare ele se schimbă de
// mai multe ori pe secundă, iar un browser poate refuza scrierile prea dese.
export function scriitorAdresa(scrie: (p: URLSearchParams) => void, intarziere = 1000) {
  let alegeri: string | null = null
  let nescrisa: StarePagina | null = null
  let cronometru: ReturnType<typeof setTimeout> | undefined
  // și la plecarea din pagină, ca ultima stare să nu se piardă
  const scrieAcum = () => {
    clearTimeout(cronometru)
    if (nescrisa) scrie(inAdresa(nescrisa))
    nescrisa = null
  }
  return {
    noteaza(s: StarePagina) {
      const { pas, dinPasi, sursa, definitii, ...restul } = s
      const noi = inAdresa(restul).toString()
      nescrisa = s
      clearTimeout(cronometru)
      if (noi === alegeri) cronometru = setTimeout(scrieAcum, intarziere)
      else scrieAcum()
      alegeri = noi
    },
    scrieAcum,
    opreste() {
      clearTimeout(cronometru)
      nescrisa = null
    },
  }
}

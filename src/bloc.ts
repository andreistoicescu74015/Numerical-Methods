// Cardul tactului, partea de calcul. O buclă interioară de o singură instrucțiune se rescrie, în arborele
// sintactic, ca operație pe o linie, o coloană sau un bloc, a(2:3, 2:3) ← a(2:3, 2:3) - μ(2:3, 1) a(1, 2:3),
// pe care limbajul o are deja. Programul rescris rulează pe aceleași intrări; o buclă rămâne rescrisă doar
// dacă la sfârșitul fiecărui tact se află aceleași valori ca în urmă. Formulele cardului sunt cele scrise de
// motor la rularea aceasta, desfăcute în operanzi, ca fiecare să-și poată purta numele.
import type { Etapa, Vedere } from './biblioteca/fisa'
import { buclaPrincipala, moment } from './moment'
import type { Expr, Instr, Interval, Program } from './motor/ast'
import { stareLa, urma, type Intrari, type Optiuni, type Pas, type Rezultat } from './motor/interpretor'
import { contine, fmt, numeLatex } from './motor/latex'
import { mesaj } from './motor/mesaje'
import type { Tablou } from './motor/valori'
import { opriri, type Oprire } from './niveluri'

type Pentru = Extract<Instr, { tip: 'pentru' }>
type Atrib = Extract<Instr, { tip: 'atrib' }>
type Element = Extract<Expr, { tip: 'elem' }>
type Felie = Extract<Expr, { tip: 'felie' }>

// ---------------------------------------------------------------- rescrierea unei bucle pe bloc

// Axele de pe care se scriu blocurile: variabila buclei sau a sumei și intervalul ei.
type Axe = Record<string, [Expr, Expr]>
// O expresie pe axe: ce axă are pe linii și ce axă are pe coloane; null: are un singur element pe direcția aceea.
interface PeAxe {
  expr: Expr
  linii: string | null
  coloane: string | null
}
type Asezare = Pick<PeAxe, 'linii' | 'coloane'>

// Axa fiecărui interval dintr-un bloc făcut aici: k+1:n pe linii și k+1:n pe coloane arată la fel, dar au
// venit din două bucle.
const AXE_FELIE = new WeakMap<Felie, (string | null)[]>()
// instrucțiunile făcute dintr-o acumulare, s ← s + f(k): cu intervalul gol, bucla lor nu lucra deloc
const ACUMULARI = new WeakSet<Instr>()

const depinde = (e: Expr, v: string): boolean => contine(e, new Set([v]))
const suma = (op: '+' | '-', a: Expr, b: Expr): Expr => ({ tip: 'bin', op, a, b })

// decalajul unui indice v, v + c, v - c; altfel null
function decalaj(e: Expr, v: string): ['+' | '-', Expr] | [] | null {
  if (e.tip === 'var') return []
  if (e.tip === 'bin' && (e.op === '+' || e.op === '-') && e.a.tip === 'var' && e.a.nume === v && !depinde(e.b, v)) return [e.op, e.b]
  return null
}

// capătul unui interval mutat cu decalajul; (n - 1) + 1 se scrie n
function muta(capat: Expr, d: ['+' | '-', Expr] | []): Expr {
  if (!d.length) return capat
  const [op, b] = d
  if (b.tip !== 'num') return suma(op, capat, b)
  const c = op === '+' ? b.v : -b.v
  if (capat.tip === 'num') return { tip: 'num', v: capat.v + c }
  if (capat.tip === 'bin' && (capat.op === '+' || capat.op === '-') && capat.b.tip === 'num') {
    const s = (capat.op === '+' ? capat.b.v : -capat.b.v) + c
    return s === 0 ? capat.a : suma(s > 0 ? '+' : '-', capat.a, { tip: 'num', v: Math.abs(s) })
  }
  return suma(op, capat, b)
}

// Un element sau un bloc, cu indicii care țin de axe trecuți în intervale: a_ij cu i = k+1 : n devine a(k+1:n, j).
function felie(e: Element | Felie, axe: Axe): PeAxe | null {
  const idx: (Expr | Interval | null)[] = []
  const peIndice: (string | null)[] = []
  for (const [k, x] of e.idx.entries()) {
    if (x === null || x.tip === 'interval') {
      if (x && Object.keys(axe).some((v) => depinde(x.de, v) || depinde(x.la, v))) return null
      idx.push(x)
      peIndice.push((e.tip === 'felie' && AXE_FELIE.get(e)?.[k]) || `?${k}`)
      continue
    }
    const ale = Object.keys(axe).filter((v) => depinde(x, v))
    if (ale.length > 1) return null
    const [v] = ale
    const d = v === undefined ? null : decalaj(x, v)
    if (v !== undefined && !d) return null
    idx.push(d ? { tip: 'interval', de: muta(axe[v][0], d), la: muta(axe[v][1], d) } : x)
    peIndice.push(v ?? null)
  }
  const [linii, coloane = null] = peIndice
  // a_ii cu i pe interval este o diagonală, nu un bloc
  if (linii !== null && linii === coloane) return null
  const expr: Felie = { tip: 'felie', nume: e.nume, idx }
  AXE_FELIE.set(expr, peIndice)
  return { expr, linii, coloane }
}

const transpusa = (f: PeAxe): PeAxe => ({ expr: f.expr.tip === 'transp' ? f.expr.a : { tip: 'transp', a: f.expr }, linii: f.coloane, coloane: f.linii })
const factori = (e: Expr): Expr[] => (e.tip === 'bin' && e.op === '*' ? [...factori(e.a), ...factori(e.b)] : [e])
const ori = (a: Expr, b: Expr): Expr => ({ tip: 'bin', op: '*', a, b, juxta: true })

function areBloc(e: Expr): boolean {
  switch (e.tip) {
    case 'felie':
      return true
    case 'bin':
      return areBloc(e.a) || areBloc(e.b)
    case 'neg':
    case 'transp':
    case 'abs':
    case 'norma':
      return areBloc(e.a)
    case 'suma':
      return areBloc(e.corp)
    default:
      return false
  }
}
const areAxe = (e: Expr, axe: Axe): boolean => Object.keys(axe).some((v) => depinde(e, v)) || areBloc(e)

// Expresia pe axe, cu așezarea cerută; null când nu se poate scrie ca operație cu blocuri.
function peAxe(e: Expr, axe: Axe, cum: Asezare): PeAxe | null {
  if (!areAxe(e, axe)) return null
  switch (e.tip) {
    case 'elem':
    case 'felie': {
      const f = felie(e, axe)
      if (!f) return null
      if (f.linii === cum.linii && f.coloane === cum.coloane) return f
      return f.coloane === cum.linii && f.linii === cum.coloane ? transpusa(f) : null
    }
    case 'neg': {
      const a = peAxe(e.a, axe, cum)
      return a && { ...cum, expr: { tip: 'neg', a: a.expr } }
    }
    case 'transp': {
      const a = peAxe(e.a, axe, { linii: cum.coloane, coloane: cum.linii })
      return a && transpusa(a)
    }
    case 'bin': {
      if (e.op === '+' || e.op === '-') {
        const a = peAxe(e.a, axe, cum)
        const b = peAxe(e.b, axe, cum)
        return a && b && { ...cum, expr: suma(e.op, a.expr, b.expr) }
      }
      if (e.op === '/') {
        const a = areAxe(e.b, axe) ? null : peAxe(e.a, axe, cum)
        return a && { ...cum, expr: { ...e, a: a.expr } }
      }
      return e.op === '*' ? produs(factori(e), axe, cum) : null
    }
    case 'suma':
      return areAxe(e.de, axe) || areAxe(e.la, axe) ? null : produs(factori(e.corp), { ...axe, [e.var]: [e.de, e.la] }, cum, e.var)
    default:
      return null
  }
}

// Un produs cu cel mult doi factori pe axe; ceilalți sunt numere. `peste`: axa pe care se adună, la o sumă.
function produs(fs: Expr[], axe: Axe, cum: Asezare, peste?: string): PeAxe | null {
  const numere = fs.filter((f) => !areAxe(f, axe))
  let blocuri = fs.filter((f) => areAxe(f, axe))
  const [unul] = blocuri
  // Σ u_i^2 este Σ u_i u_i
  if (peste && blocuri.length === 1 && unul.tip === 'bin' && unul.op === '^' && unul.b.tip === 'num' && unul.b.v === 2) blocuri = [unul.a, unul.a]
  const cuNumere = (x: Expr) => numere.reduceRight((acc, f) => ori(f, acc), x)
  if (blocuri.length === 1) {
    const a = peste ? null : peAxe(blocuri[0], axe, cum)
    return a && { ...cum, expr: cuNumere(a.expr) }
  }
  if (blocuri.length !== 2) return null
  const [f, g] = blocuri.map((x) => (x.tip === 'elem' || x.tip === 'felie' ? felie(x, axe) : null))
  if (!f || !g) return null
  // axa comună: cea pe care se adună, sau una rămasă dintr-o rescriere dinainte
  const axeDe = (x: PeAxe) => [x.linii, x.coloane].filter((a) => a !== null)
  const comune = axeDe(f).filter((x) => axeDe(g).includes(x))
  if (peste ? comune.length !== 1 || comune[0] !== peste : comune.length > 1) return null
  const [comuna = null] = comune
  if (comuna !== null && (comuna === cum.linii || comuna === cum.coloane)) return null
  for (const [a0, b0] of [[f, g], [g, f]])
    for (const a of [a0, transpusa(a0)])
      for (const b of [b0, transpusa(b0)])
        if (a.coloane === comuna && b.linii === comuna && a.linii === cum.linii && b.coloane === cum.coloane) return { ...cum, expr: cuNumere(ori(a.expr, b.expr)) }
  return null
}

const curat = (e: unknown): string => JSON.stringify(e, (cheie, x: unknown) => (cheie === 'sursa' || cheie === 'juxta' ? undefined : x))

// Instrucțiunea unei bucle, scrisă pe tot intervalul buclei; null când nu are o astfel de formă. Dacă dă
// același rezultat hotărăște doar rularea: într-o recurență, x_i ← x_i + x_{i-1}, blocul citește valorile vechi.
function inlocuieste(b: Pentru): Atrib | null {
  const s = b.corp[0] as Atrib
  const pas = !b.pas ? 1 : b.pas.tip === 'num' ? b.pas.v : b.pas.tip === 'neg' && b.pas.a.tip === 'num' ? -b.pas.a.v : 0
  if (Math.abs(pas) !== 1) return null
  const axe: Axe = { [b.var]: pas === 1 ? [b.de, b.la] : [b.la, b.de] }
  const { tinta: t, expr: e } = s
  if (t.tip === 'var' || !t.idx.some((x) => x && (x.tip === 'interval' ? depinde(x.de, b.var) || depinde(x.la, b.var) : depinde(x, b.var)))) {
    // o acumulare: s ← s ± f(k) devine s ← s ± linie · coloană
    if (e.tip !== 'bin' || (e.op !== '+' && e.op !== '-')) return null
    const [vechi, restul] = curat(e.a) === curat(t) ? [e.a, e.b] : e.op === '+' && curat(e.b) === curat(t) ? [e.b, e.a] : []
    if (!vechi || !restul || !depinde(restul, b.var)) return null
    const cum = t.tip === 'felie' ? felie(t, {}) : { linii: null, coloane: null }
    const r = cum && produs(factori(restul), axe, cum, b.var)
    if (!r) return null
    const nou: Atrib = { tip: 'atrib', linie: s.linie, tinta: t, expr: suma(e.op, vechi, r.expr) }
    ACUMULARI.add(nou)
    return nou
  }
  const tinta = felie(t, axe)
  const r = tinta && peAxe(e, axe, tinta)
  if (!tinta || !r) return null
  const eticheta = s.eticheta && s.eticheta.tip !== 'var' ? felie(s.eticheta, axe) : null
  if (s.eticheta && !eticheta) return null
  const nou: Atrib = { tip: 'atrib', linie: s.linie, tinta: tinta.expr as Felie, ...(eticheta ? { eticheta: eticheta.expr as Felie } : {}), expr: r.expr }
  if (ACUMULARI.has(s)) ACUMULARI.add(nou)
  return nou
}

// aceeași listă de instrucțiuni, cu `f` aplicată pe fiecare și pe cele din ele; ce nu se schimbă rămâne același obiect
function peInstructiuni(lista: Instr[], f: (s: Instr) => Instr): Instr[] {
  const noi = lista.map((s0) => {
    const s = f(s0)
    if ('corp' in s) {
      const corp = peInstructiuni(s.corp, f)
      return corp === s.corp ? s : { ...s, corp }
    }
    if (s.tip !== 'daca') return s
    const atunci = peInstructiuni(s.atunci, f)
    const altfel = s.altfel && peInstructiuni(s.altfel, f)
    return atunci === s.atunci && altfel === s.altfel ? s : { ...s, atunci, altfel }
  })
  return noi.some((s, k) => s !== lista[k]) ? noi : lista
}

// "u_ik ← a_ik, i = k : m" este o buclă cu corpul pe linia ei
const desfa = (s: Instr): Instr =>
  s.tip === 'atrib' && s.bucla ? { tip: 'pentru', linie: s.linie, var: s.bucla.var, de: s.bucla.de, la: s.bucla.la, corp: [{ ...s, bucla: undefined }] } : s

// Buclele `pentru` de o singură instrucțiune care se pot rescrie. Bucla de pe primul nivel dă iterațiile, deci
// rămâne; forma scurtă este o singură instrucțiune oriunde ar sta.
function candidate(program: Program): Pentru[] {
  const rez: Pentru[] = []
  const cauta = (lista: Instr[], inBucla: boolean): void => {
    for (const s of lista) {
      if (s.tip === 'pentru' && s.corp.length === 1 && s.corp[0].tip === 'atrib' && (inBucla || s.corp[0].linie === s.linie)) rez.push(s)
      else if ('corp' in s) cauta(s.corp, true)
      else if (s.tip === 'daca') for (const l of [s.atunci, s.altfel ?? []]) cauta(l, inBucla)
    }
  }
  cauta(program.instr, false)
  return rez
}

// Programul cu buclele interioare de o singură instrucțiune scrise pe linii, coloane și blocuri; liniile își
// păstrează numerele. `pastreaza` judecă fiecare rescriere, pe programul cu ea; fără el rămân toate cele care
// au o formă pe bloc.
export function peBlocuri(program: Program, pastreaza: (cu: Program) => boolean = () => true): { program: Program; inlocuite: number } {
  let p: Program = { instr: peInstructiuni(program.instr, desfa) }
  const incercate = new Set<Pentru>()
  let inlocuite = 0
  for (;;) {
    // după o rescriere, bucla de deasupra poate rămâne și ea cu o singură instrucțiune
    const bucla = candidate(p).find((b) => !incercate.has(b))
    if (!bucla) return { program: p, inlocuite }
    incercate.add(bucla)
    const nou = inlocuieste(bucla)
    if (!nou) continue
    const cu: Program = { instr: peInstructiuni(p.instr, (s) => (s === bucla ? nou : s)) }
    if (!pastreaza(cu)) continue
    p = cu
    inlocuite++
  }
}

// ---------------------------------------------------------------- aceleași valori ca în urmă

// Variabilele de buclă nu se compară: a unei bucle rescrise nu mai primește valori.
function variabileDeBucla(program: Program): Set<string> {
  const rez = new Set<string>()
  peInstructiuni(program.instr, (s) => {
    if (s.tip === 'pentru') rez.add(s.var)
    if (s.tip === 'atrib' && s.bucla) rez.add(s.bucla.var)
    return s
  })
  return rez
}

// Ce se află la sfârșitul unui tact: tablourile și scalarii.
const laCapat = (rez: Rezultat, o: Oprire): Record<string, number[]> => ({
  ...Object.fromEntries(Object.entries(rez.pasi[o.pana].scalari).map(([nume, v]) => [nume, [v]])),
  ...Object.fromEntries(Object.entries(stareLa(rez, o.pana)).map(([nume, t]) => [nume, t.d])),
})

const celula = (w: { nume: string; i: number; j?: number }): string => `${w.nume}:${w.i}:${w.j ?? ''}`

// Valorile pe care le scrie un tact în fiecare celulă și în fiecare scalar, pe linii de cod, în ordine.
function scrieri(rez: Rezultat, o: Oprire): Map<string, { vechi?: number; nou: number }[]> {
  const m = new Map<string, { vechi?: number; nou: number }[]>()
  for (const p of rez.pasi.slice(o.de, o.pana + 1)) {
    const pune = (unde: string, w: { vechi?: number; nou: number }) => {
      const cheie = `${p.linie}|${unde}`
      if (!m.has(cheie)) m.set(cheie, [])
      m.get(cheie)!.push(w)
    }
    for (const w of p.scrieri) pune(celula(w), w)
    for (const [nume, { nou }] of Object.entries(p.noi ?? {})) nou.d.forEach((x, k) => pune(`${nume}#${k}`, { nou: x }))
    if (p.scalarScris) pune(p.scalarScris.nume, { vechi: p.scalarScris.vechi, nou: p.scalari[p.scalarScris.nume] })
  }
  return m
}

// Rularea pe blocuri dă aceleași valori ca urma la sfârșitul fiecărui tact, iar pe parcursul lui fiecare rezultat
// scris de un bloc a fost scris și de urmă, la aceeași linie și în aceeași ordine. A doua condiție prinde un
// rezultat trecător, pe care altul îl acoperă până la sfârșitul tactului.
function aceleasiValori(urma: { rez: Rezultat; tacte: Oprire[] }, blocuri: { rez: Rezultat; tacte: Oprire[] }, indici: Set<string>, cifre?: number): boolean {
  // Cu t cifre contează și ordinea operațiilor, deci valorile trebuie să fie chiar aceleași. În dublă precizie,
  // două ordini diferă la ultimele cifre, dar numerele scrise pe ecran trebuie să fie aceleași.
  const aceeasi = (x: number, y: number) => x === y || (!cifre && Math.abs(x - y) <= 1e-12 * Math.max(1, Math.abs(x)) && fmt(x) === fmt(y))
  return urma.tacte.every((o, k) => {
    if (o.fel === 'inceput') return true
    const alt = blocuri.tacte[k]
    const [aici, acolo] = [laCapat(urma.rez, o), laCapat(blocuri.rez, alt)]
    if (!Object.entries(aici).every(([nume, d]) => indici.has(nume) || (acolo[nume]?.length === d.length && d.every((x, i) => aceeasi(x, acolo[nume][i]))))) return false
    const scrise = scrieri(urma.rez, o)
    return [...scrieri(blocuri.rez, alt)].every(([unde, valori]) => {
      const ale = scrise.get(unde)
      // un bloc cu intervalul gol scrie la loc ce era
      if (!ale) return valori.every((w) => w.vechi === w.nou)
      let i = -1
      return valori.every((w) => (i = ale.findIndex((x, j) => j > i && aceeasi(x.nou, w.nou))) >= 0) && aceeasi(ale.at(-1)!.nou, valori.at(-1)!.nou)
    })
  })
}

// ---------------------------------------------------------------- formula, desfăcută în operanzi

// O bucată din formula cu numere. Cele cu `nume` sunt operanzi: numele este cel din forma cu litere a formulei.
export interface Bucata {
  tex: string
  nume?: string
  // 'inainte': ținta, cu valorile de dinaintea operației
  rol?: 'citit' | 'pivot' | 'inainte'
  // liniile unui tablou scris desfășurat; lipsa: un număr sau un semn
  linii?: number
  // un produs de blocuri cu intervalul gol: 0, pentru că nu are niciun termen de adunat
  gol?: true
}

// Formula unui rând, T ← μ = S = N = R: ținta, eticheta ei, expresia cu nume, cea cu numere, rezultatul.
export interface Parti {
  tinta: string
  eticheta?: string
  simbolic: string
  // goală la o copiere, x ← y = [...]
  numere: Bucata[]
  // lipsește când tabloul este prea mare ca să fie scris
  rezultat?: Bucata
  // semnul dinaintea rezultatului: = sau \\approx, când numerele scrise, citite exact, nu îl dau
  semn: string
}

const TABLOU = /^\\begin\{bmatrix\}(.*?)\\end\{bmatrix\}/
const linii = (tex: string): number | undefined => {
  const m = TABLOU.exec(tex)
  return m ? m[1].split('\\\\').length : undefined
}
const TABLOU_GOL = '\\begin{bmatrix}  \\end{bmatrix}'

// Locurile unei formule care nu sunt într-o paranteză, o acoladă, o normă sau un tablou, cu ce urmează acolo.
function* laPrimulNivel(tex: string): Generator<number> {
  let adancime = 0
  for (let i = 0; i < tex.length; i++) {
    const rest = tex.slice(i, i + 8)
    if (adancime === 0) yield i
    if (/^\\(left|right)[^a-z]/.test(rest)) {
      adancime += rest.startsWith('\\left') ? 1 : -1
      // delimitatorul este un caracter sau o comandă de unul: \left(, \left\|
      i += rest.startsWith('\\left') ? 5 : 6
      if (tex[i] === '\\') i++
    } else if (/^\\(begin|end)\{/.test(rest)) adancime += rest.startsWith('\\begin') ? 1 : -1
    else if (tex[i] === '\\') {
      if (tex[i + 1] === '{') adancime++
      else if (tex[i + 1] === '}') adancime--
      i += /^\\([a-zA-Z]+|.)/.exec(tex.slice(i))![1].length
    } else if ('{(['.includes(tex[i])) adancime++
    else if ('})]'.includes(tex[i])) adancime--
  }
}

// taie o formulă la ultimul dintre semne de pe primul nivel
function laUltimul(tex: string, semne: string[]): { inainte: string; semn: string; dupa: string } | null {
  let rez: ReturnType<typeof laUltimul> = null
  for (const i of laPrimulNivel(tex)) {
    const semn = semne.find((x) => tex.startsWith(x, i))
    // 4.4 \cdot 10^{-16} este un singur număr
    if (semn && !tex.startsWith(' \\cdot 10^{', i)) rez = { inainte: tex.slice(0, i), semn, dupa: tex.slice(i + semn.length) }
  }
  return rez
}

// părțile unei formule, despărțite de "=" și de "≈", și ultimul semn
function laEgal(tex: string): { buc: string[]; semn: string } {
  const buc: string[] = []
  let [de, semn] = [0, '=']
  for (const i of laPrimulNivel(tex)) {
    const aici = ['=', '\\approx'].find((x) => tex.startsWith(` ${x} `, i))
    if (!aici) continue
    buc.push(tex.slice(de, i))
    ;[de, semn] = [i + aici.length + 2, aici]
  }
  return { buc: [...buc, tex.slice(de)], semn }
}

// ce este între \left( și perechea lui, dacă ele cuprind toată formula
function dinDelimitatori(tex: string, st: string, dr: string): string | null {
  if (!tex.startsWith(`\\left${st}`) || !tex.endsWith(`\\right${dr}`)) return null
  const locuri = laPrimulNivel(tex)
  locuri.next()
  return locuri.next().done ? tex.slice(5 + st.length, -6 - dr.length) : null
}

const faraCuloare = (tex: string): { tex: string; pivot: boolean } => {
  const m = /^\\htmlClass\{([\w-]+)\}\{(.*)\}$/.exec(tex)
  return m ? { tex: m[2], pivot: m[1] === 'rol-pivot' } : { tex, pivot: false }
}

const SEMNE: Record<'+' | '-' | '*' | '/', string> = { '+': ' + ', '-': ' - ', '*': ' \\cdot ', '/': ' / ' }

// Pune alături forma cu litere și cea cu numere ale aceleiași expresii, așa cum le scrie `latex`: bucățile celei
// cu numere, cu numele operanzilor. Null când cele două nu se potrivesc: formula rămâne atunci întreagă.
function operanzi(e: Expr, simbolic: string, numeric: string): Bucata[] | null {
  const n = dinDelimitatori(numeric, '(', ')')
  if (n !== null) {
    // un număr negativ primește paranteze doar în forma cu numere
    const inauntru = operanzi(e, dinDelimitatori(simbolic, '(', ')') ?? simbolic, n)
    return inauntru && [{ tex: '\\left(' }, ...inauntru, { tex: '\\right)' }]
  }
  switch (e.tip) {
    case 'var':
    case 'elem':
    case 'felie': {
      const { tex: nume, pivot } = faraCuloare(simbolic)
      if (!nume.startsWith(`${numeLatex(e.nume)}${e.tip === 'elem' ? '_{' : e.tip === 'felie' ? '(' : ''}`)) return null
      return [numeric === simbolic ? { tex: numeric } : { tex: numeric, nume, rol: pivot ? 'pivot' : 'citit', linii: linii(numeric) }]
    }
    case 'transp': {
      if (!simbolic.endsWith('^{T}') || !numeric.endsWith('^{T}')) return null
      const a = operanzi(e.a, simbolic.slice(0, -4), numeric.slice(0, -4))
      if (a?.length !== 1 || !a[0].nume) return a && [...a, { tex: '^{T}' }]
      return [{ ...a[0], tex: `${a[0].tex}^{T}`, nume: `${a[0].nume}^{T}` }]
    }
    case 'neg': {
      const a = simbolic.startsWith('-') && numeric.startsWith('-') ? operanzi(e.a, simbolic.slice(1), numeric.slice(1)) : null
      return a && [{ tex: '-' }, ...a]
    }
    case 'norma': {
      const dr = `\\|${e.F ? '_F' : ''}`
      const [s, x] = [simbolic, numeric].map((t) => dinDelimitatori(t, '\\|', dr))
      const a = s === null || x === null ? null : operanzi(e.a, s, x)
      return a && [{ tex: '\\left\\|' }, ...a, { tex: `\\right${dr}` }]
    }
    case 'abs': {
      const [s, x] = [simbolic, numeric].map((t) => dinDelimitatori(t, '|', '|'))
      const a = s === null || x === null ? null : operanzi(e.a, s, x)
      return a && [{ tex: '\\left|' }, ...a, { tex: '\\right|' }]
    }
    case 'bin': {
      if (e.op === '^') {
        const [s, x] = [simbolic, numeric].map((t) => laUltimul(t, ['^{']))
        const a = s && x && s.dupa === x.dupa ? operanzi(e.a, s.inainte, x.inainte) : null
        return a && [...a, { tex: `^{${x!.dupa}` }]
      }
      const deAcelasiFel = e.op === '+' || e.op === '-' ? [SEMNE['+'], SEMNE['-']] : [SEMNE['*'], SEMNE['/']]
      const s = laUltimul(simbolic, e.op === '*' || e.op === '/' ? [...deAcelasiFel, '\\,'] : deAcelasiFel)
      const x = laUltimul(numeric, deAcelasiFel)
      if (!s || !x || x.semn !== SEMNE[e.op] || (s.semn !== x.semn && !(e.op === '*' && s.semn === '\\,'))) return null
      const a = operanzi(e.a, s.inainte, x.inainte)
      const b = operanzi(e.b, s.dupa, x.dupa)
      if (!a || !b) return null
      // produsul a două blocuri cu intervalul gol, l(1:3, 1:0) u(1:0, 1), adună zero termeni
      if (e.op === '*' && [...a, ...b].every((y) => y.tex.startsWith(TABLOU_GOL))) return [{ tex: '0', nume: simbolic, gol: true }]
      return [...a, { tex: x.semn }, ...b]
    }
    // un număr, o sumă, o funcție: fără operanzi numiți
    default:
      return [{ tex: numeric }]
  }
}

const eFrunza = (e: Expr): boolean => e.tip === 'num' || e.tip === 'var' || e.tip === 'elem' || e.tip === 'felie'
const SAGEATA = ' \\leftarrow '

// Desface formula unei atribuiri. Motorul nu scrie de două ori aceeași valoare, deci N sau R pot lipsi.
function desfaFormula(s: Atrib, formula: string): Parti | null {
  const [tinta, dreapta] = formula.split(SAGEATA)
  const numeTinta = faraCuloare(tinta).tex
  const { buc, semn } = laEgal(dreapta ?? '')
  const eticheta = s.eticheta ? faraCuloare(buc.shift()!).tex : undefined
  const simbolic = buc.shift()
  // o copiere nu are o formă cu numere, doar valoarea copiată
  const copiere = eFrunza(s.expr)
  const numeric = (copiere ? undefined : buc.shift()) ?? simbolic
  const numere = copiere ? [] : operanzi(s.expr, simbolic ?? '', numeric ?? '')
  const rezultat = buc.shift() ?? (copiere ? undefined : numeric)
  if (!simbolic || !numere || buc.length || !numeTinta.startsWith(`${numeLatex(s.tinta.nume)}${s.tinta.tip === 'elem' ? '_{' : ''}`)) return null
  return {
    tinta,
    eticheta,
    simbolic,
    numere: numere.map((b) => (b.nume === numeTinta ? { ...b, rol: 'inainte' as const } : b)),
    rezultat: rezultat === undefined || rezultat === simbolic ? undefined : { tex: rezultat, linii: linii(rezultat) },
    semn,
  }
}

// Formula întreagă a unui rând. Motorul scrie un bloc cu intervalul gol ca paranteze fără nimic între ele; aici este
// 0, cu "nimic de adunat" sub numele lui, ca la o sumă fără termeni.
function formulaIntreaga(formula: string, parti?: Parti): string {
  const goale = parti?.numere.filter((b) => b.gol) ?? []
  if (!parti || !goale.length) return formula
  const simbolic = goale.reduce((t, b) => t.replace(b.nume!, () => `\\underbrace{${b.nume}}_{\\text{${mesaj('sumaGoala')}}}`), parti.simbolic)
  return `${parti.tinta}${SAGEATA}${parti.eticheta ? `${parti.eticheta} = ` : ''}${simbolic} = ${parti.numere.map((b) => b.tex).join('')}${parti.rezultat ? ` ${parti.semn} ${parti.rezultat.tex}` : ''}`
}

// ---------------------------------------------------------------- cardurile

// Liniile (sau coloanele) `unu` și `doi` ale unui tablou, interschimbate între pozițiile `de` și `la`; la un vector
// se schimbă două elemente, fără `de` și `la`. `unu` egal cu `doi`: nimic nu s-a mutat.
export interface Schimb {
  nume: string
  pe: 'linii' | 'coloane'
  unu: number
  doi: number
  de?: number
  la?: number
}

export interface RandCard {
  linie: number
  // 'bloc': o operație care scrie mai multe elemente deodată; 'schimb': o interschimbare, cu toate elementele ei
  fel: 'bloc' | 'instructiune' | 'schimb'
  // formula întreagă, cum o scrie motorul (`Pas.formula`)
  tex: string
  // aceeași formulă, desfăcută; lipsește la o interschimbare, la un apel și la o formulă care nu se poate desface
  parti?: Parti
  // câte elemente scrie
  scrise: number
  // Un singur element al blocului, calculat cu numere: pasul din urmă care îl scrie. Lipsește când îl scriu mai
  // mulți pași, ca într-o acumulare.
  element?: { nume: string; i: number; j?: number; tex: string; parti?: Parti }
  schimb?: Schimb
}

export interface MatriceEtapa {
  // LaTeX, cu indicele de acum: M_{1}
  nume: string
  vedere: Vedere
  tablou: Tablou
  necalculate: ReadonlySet<string>
}

export interface Card {
  // cel mult MAX_RANDURI
  randuri: RandCard[]
  // câte rânduri mai are tactul în afara lor
  ramase: number
  // Ce face un tact fără rânduri: 'gol', o buclă fără nicio valoare (j = 3 : 2); 'fie', un tablou nou, cu zerouri;
  // 'conditie', doar un test (k ≥ maxiter); 'antet', doar trecerea la altă valoare a buclei (j ← 2).
  faraRanduri: { fel: 'gol' | 'fie' | 'conditie' | 'antet'; tex: string } | null
  // matricea cu care înmulțește etapa; null: etapa nu are una, numerele ei nu sunt calculate sau tactul nu lucrează
  matrice: MatriceEtapa | null
}

export const MAX_RANDURI = 4

type EtapaCard = Pick<Etapa, 'linii' | 'matrice'>

interface DateCarduri {
  program: Program
  intrari: Intrari
  rez: Rezultat
  // etapele din fișă; null la pseudocodul propriu
  etape: EtapaCard[] | null
  // opririle de la nivelul tact ale lui `rez`
  tacte: Oprire[]
  // cifrele aritmeticii; lipsa sau 0: dublă precizie
  cifre?: number
  // opțiunile cu care a fost făcută `rez`; ajung la rularea pe blocuri
  optiuni?: Optiuni
  // `Fisa.bucla`
  bucla?: number
}

type Schimba = Extract<Instr, { tip: 'schimb' }>

// ca `valoareLatex`: rândurile cu fracții au loc între ele
const bmatrix = (linii: string[][]): string => `\\begin{bmatrix} ${linii.map((l) => l.join(' & ')).join(linii.flat().some((x) => x.includes('\\tfrac')) ? ' \\\\[0.4em] ' : ' \\\\ ')} \\end{bmatrix}`

// Interschimbarea nu are o scriere pe bloc în limbaj: pașii vecini ai aceleiași linii de cod se adună într-un rând.
function randSchimb(s: Schimba, pasi: Pas[]): RandCard | null {
  const perechi = pasi.map((p) => p.scrieri)
  const [[a, b]] = perechi
  // un element schimbat cu el însuși nu spune singur dacă bucla merge pe o linie sau pe o coloană
  const pe = a.j === b.j && perechi.every(([x]) => x.i === a.i) ? 'linii' : 'coloane'
  // indicele care se schimbă și cel de-a lungul căruia merge bucla
  const [mutat, curent] = pe === 'linii' ? (['i', 'j'] as const) : (['j', 'i'] as const)
  if (a.nume !== b.nume || perechi.some(([x, y]) => x[mutat] !== a[mutat] || y[mutat] !== b[mutat] || x[curent] !== y[curent])) return null
  const pozitii = perechi.flatMap(([x]) => x[curent] ?? [])
  const [de, la] = [Math.min(...pozitii), Math.max(...pozitii)]
  const schimb: Schimb = { nume: a.nume, pe, unu: a[mutat]!, doi: b[mutat]!, ...(pozitii.length ? { de, la } : {}) }
  const rand = { linie: s.linie, fel: 'schimb' as const, scrise: 2 * pasi.length, schimb }
  if (pasi.length === 1) return { ...rand, tex: pasi[0].formula! }
  if (s.a.tip !== 'elem' || pozitii.some((x, k) => x !== de + k)) return null
  // numerele sunt cele scrise de motor, "a_11 ↔ a_31: 0.01 ↔ 2"
  const valori = pasi.map((p) => p.formula!.split(': \\; ')[1].split(' \\leftrightarrow '))
  const litera = numeLatex(s.a.nume)
  const nume = (x: number) => (pe === 'linii' ? `${litera}(${x},\\,${de}\\!:\\!${la})` : `${litera}(${de}\\!:\\!${la},\\,${x})`)
  const tablou = (k: number) => bmatrix(pe === 'linii' ? [valori.map((v) => v[k])] : valori.map((v) => [v[k]]))
  return { ...rand, tex: `${nume(schimb.unu)} \\leftrightarrow ${nume(schimb.doi)}: \\; ${tablou(0)} \\leftrightarrow ${tablou(1)}` }
}

// instrucțiunile fiecărei linii, în ordinea lor
function peLinii(program: Program): Map<number, Instr[]> {
  const rez = new Map<number, Instr[]>()
  peInstructiuni(program.instr, (s) => {
    rez.set(s.linie, [...(rez.get(s.linie) ?? []), s])
    return s
  })
  return rez
}

// Instrucțiunea care a făcut pasul și formula lui, desfăcută: pe o linie pot sta mai multe, r ← A x - b; e ← ‖r‖.
function desfaPasul(p: Pas, program: Map<number, Instr[]>): { s?: Atrib; parti?: Parti } {
  for (const s of program.get(p.linie) ?? []) {
    const parti = s.tip === 'atrib' && p.fel === 'atrib' ? desfaFormula(s, p.formula ?? '') : null
    if (parti) return { s: s as Atrib, parti }
  }
  return {}
}

// Rândurile unui tact: pașii care lucrează, din rularea pe blocuri. `inUrma` sunt pașii aceluiași tact din urmă,
// iar `cu` și `fara`, instrucțiunile programului rescris și ale celui de la început.
function randuri(pasi: Pas[], inUrma: Pas[], cu: Map<number, Instr[]>, fara: Map<number, Instr[]>): RandCard[] {
  const rez: RandCard[] = []
  for (let k = 0; k < pasi.length; k++) {
    const p = pasi[k]
    if (p.fel === 'schimb') {
      const grup = [p]
      // antetul buclei stă între două interschimbări
      for (; pasi[k + 1]?.fel === 'antet' && pasi[k + 2]?.fel === 'schimb' && pasi[k + 2].linie === p.linie; k += 2) grup.push(pasi[k + 2])
      const unul = randSchimb(cu.get(p.linie)!.find((s) => s.tip === 'schimb')!, grup)
      rez.push(...(unul ? [unul] : grup.map((x): RandCard => ({ linie: x.linie, fel: 'schimb', tex: x.formula!, scrise: 2 }))))
      continue
    }
    if ((p.fel !== 'atrib' && p.fel !== 'apel') || !p.formula) continue
    const { s, parti } = desfaPasul(p, cu)
    const scrise = p.scrieri.length || p.celule.filter((c) => c.rol === 'scris' && p.noi?.[c.nume]).length
    // un bloc cu intervalul gol: în urmă, bucla lui nu are niciun pas care lucrează
    if (s && ((s.tinta.tip === 'felie' && !scrise) || (ACUMULARI.has(s) && parti?.numere.some((b) => b.gol)))) continue
    // pasul din urmă care scrie primul element al operației, când este unul singur
    const [w] = p.scrieri
    const ai = w ? inUrma.filter((x) => x.linie === p.linie && x.fel === 'atrib' && x.scrieri.some((y) => celula(y) === celula(w))) : []
    const unu = ai.length === 1 && ai[0].scrieri.length === 1 ? ai[0] : undefined
    // un bloc de un singur element, a(3:3, 3:3), se scrie ca în urmă, a_33
    const pas = scrise === 1 && unu ? unu : p
    const cuParti = pas === p ? parti : desfaPasul(pas, fara).parti
    rez.push({
      linie: p.linie,
      fel: scrise > 1 ? 'bloc' : 'instructiune',
      tex: formulaIntreaga(pas.formula!, cuParti),
      ...(cuParti ? { parti: cuParti } : {}),
      scrise,
      ...(scrise > 1 && unu ? { element: { nume: w.nume, i: w.i, j: w.j, tex: unu.formula!, parti: desfaPasul(unu, fara).parti } } : {}),
    })
  }
  return rez
}

// Programul cu blocurile care dau aceleași valori ca urma, rularea lui și tactele ei.
export function rulareaPeBlocuri({ program, intrari, rez, etape, tacte, cifre, optiuni }: DateCarduri): { program: Program; rez: Rezultat; tacte: Oprire[]; inlocuite: number } {
  const t = (cifre ?? optiuni?.cifre) || undefined
  const indici = variabileDeBucla(program)
  let bun = { rez, tacte }
  const { program: rescris, inlocuite } = peBlocuri(program, (cu) => {
    const r = urma(cu, intrari, { culori: true, ...optiuni, cifre: t })
    if (r.final !== rez.final) return false
    const ale = opriri(cu, r, etape).tact
    if (ale.length !== tacte.length || ale.some((o, k) => o.etapa !== tacte[k].etapa || o.fel !== tacte[k].fel)) return false
    if (!aceleasiValori({ rez, tacte }, { rez: r, tacte: ale }, indici, t)) return false
    bun = { rez: r, tacte: ale }
    return true
  })
  return { program: rescris, inlocuite, ...bun }
}

// Cardurile tuturor tactelor, în ordinea lui `tacte`; cel al opririi 'inceput' este gol.
export function carduri(date: DateCarduri): Card[] {
  const { program, intrari, rez, etape, tacte, bucla } = date
  const pe = rulareaPeBlocuri(date)
  const [cu, fara] = [peLinii(pe.program), peLinii(program)]
  return tacte.map((o, nr): Card => {
    if (o.fel === 'inceput') return { randuri: [], ramase: 0, faraRanduri: null, matrice: null }
    const alt = pe.tacte[nr]
    const inUrma = rez.pasi.slice(o.de, o.pana + 1)
    const toate = randuri(pe.rez.pasi.slice(alt.de, alt.pana + 1), inUrma, cu, fara)
    const altfel = toate.length || o.fel === 'final' ? undefined : (['gol', 'fie', 'conditie', 'antet'] as const).flatMap((fel) => inUrma.filter((p) => p.fel === fel).at(-1) ?? [])[0]
    const vedere = o.etapa === null ? undefined : etape?.[o.etapa].matrice
    const m = vedere && toate.length && o.fel === 'lucru' ? moment({ bucla }, program, rez, intrari, o.pana) : null
    const x = m && vedere!.calcul(m)
    return {
      randuri: toate.slice(0, MAX_RANDURI),
      ramase: Math.max(0, toate.length - MAX_RANDURI),
      faraRanduri: altfel ? { fel: altfel.fel as 'gol', tex: altfel.formula!.split(' \\qquad ')[0] } : null,
      matrice: !x ? null : { nume: vedere!.nume.replace(/_([a-z])$/, (_, k: string) => `_{${m!.scalari[k] ?? k}}`), vedere: vedere!, ...('tablou' in x ? x : { tablou: x, necalculate: new Set<string>() }) },
    }
  })
}

// ---------------------------------------------------------------- cardul unei iterații

// Ce a schimbat o etapă într-o iterație: valorile de după și, unde comparația spune ceva, cele dinainte.
export type Schimbare =
  // un bloc m x n scris întreg; `nume` este al tabloului, iar (i, j) primul lui element (la un vector, fără j)
  | { fel: 'tablou'; nume: string; i: number; j?: number; m: number; n: number; inainte?: number[]; dupa: number[] }
  // elemente care nu umplu un bloc
  | { fel: 'elemente'; nume: string; cate: number }
  // un scalar, sau un singur element; mai multe valori când etapa se repetă în iterație (α la KACZMARZ)
  | { fel: 'numar'; tex: string; inainte?: number; dupa: number[] }
  | { fel: 'schimb'; schimb: Schimb }
  | { fel: 'gol'; tex: string }

export interface RandIteratie {
  // indicele etapei din fișă; null la pseudocodul propriu
  etapa: number | null
  linii: [number, number]
  // null: etapa doar trece la altă valoare a buclei
  schimbare: Schimbare | null
}

export interface CardIteratie {
  randuri: RandIteratie[]
  // evaluarea condiției "cât timp" de după iterație: 0.02157 > 0.001, deci mai urmează una
  bucla: { linie: number; tex: string; stanga: number; op: string; dreapta: number; continua: boolean } | null
}

const OPERATORI: Record<string, string> = { '≤': '\\le', '≥': '\\ge', '≠': '\\ne' }

// un scalar poate avea indicele în nume, i_k
const numeScalar = (nume: string): string => nume.replace(/^([^_]+)(?:_(.+))?$/, (_, litera: string, k?: string) => `${numeLatex(litera)}${k ? `_{${k}}` : ''}`)

interface CelulaScrisa {
  i: number
  j?: number
  vechi?: number
  nou: number
}

// Celulele scrise ale unui tablou, ca un singur element, ca bloc sau, când nu umplu un dreptunghi, doar numărate.
function schimbareaTabloului(nume: string, celule: CelulaScrisa[], cuVechi: boolean): Schimbare {
  const w = [...celule].sort((a, b) => a.i - b.i || (a.j ?? 0) - (b.j ?? 0))
  const [prima, ultima] = [w[0], w.at(-1)!]
  if (w.length === 1) {
    const indici = [prima.i, prima.j].filter((x) => x !== undefined)
    return { fel: 'numar', tex: `${numeLatex(nume.length === 1 ? nume.toLowerCase() : nume)}_{${indici.join(indici.some((x) => x > 9) ? ',' : '')}}`, dupa: [prima.nou] }
  }
  const [m, n] = [ultima.i - prima.i + 1, (ultima.j ?? 1) - (prima.j ?? 1) + 1]
  if (w.length !== m * n || w.some((x, k) => x.i !== prima.i + Math.floor(k / n) || (x.j ?? 1) !== (prima.j ?? 1) + (k % n))) return { fel: 'elemente', nume, cate: w.length }
  const vechi = w.flatMap((x) => x.vechi ?? [])
  return { fel: 'tablou', nume, i: prima.i, j: prima.j, m, n, ...(cuVechi && vechi.length === w.length ? { inainte: vechi } : {}), dupa: w.map((x) => x.nou) }
}

// Rezultatul unei etape: mărimea din condiția buclei "cât timp", dacă o calculează; altfel ultimul lucru calculat,
// fără copieri (p_k ← i_k), valori de pornire și contoare. `aproximari`: tablourile pe care metoda le îmbunătățește
// la fiecare trecere, la care valorile dinainte spun ceva.
function schimbareaEtapei(pasi: Pas[], program: Map<number, Instr[]>, testate: Set<string>, aproximari: Set<string>, date: Set<string>): Schimbare | null {
  const lucreaza = pasi.filter((p) => p.fel === 'atrib' || p.fel === 'apel' || p.fel === 'schimb')
  if (lucreaza.length && lucreaza.every((p) => p.fel === 'schimb')) {
    const [r] = randuri(pasi, pasi, program, program).sort((a, b) => b.scrise - a.scrise)
    if (r.schimb) return { fel: 'schimb', schimb: r.schimb }
  }
  const scalari = new Map<string, { inainte?: number; dupa: number[] }>()
  const tablouri = new Map<string, Map<string, CelulaScrisa>>()
  const noteaza = (nume: string, w: CelulaScrisa) => {
    if (!tablouri.has(nume)) tablouri.set(nume, new Map())
    const ale = tablouri.get(nume)!
    const loc = celula({ nume, ...w })
    ale.set(loc, { i: w.i, j: w.j, vechi: ale.has(loc) ? ale.get(loc)!.vechi : w.vechi, nou: w.nou })
  }
  // ce s-a calculat, în ordine; o valoare cu etichetă, β_k ← u_kk = 1 + a_kk, este o componentă a altui rezultat
  const calculate: { nume: string; componenta: boolean }[] = []
  for (const p of lucreaza) {
    const { s } = desfaPasul(p, program)
    const copiere = !!s && eFrunza(s.expr)
    const nume = p.scalarScris?.nume
    if (nume !== undefined) {
      if (copiere || (!date.has(nume) && s?.expr.tip !== 'extrem')) continue
      const v = scalari.get(nume) ?? { inainte: p.scalarScris!.vechi, dupa: [] }
      // σ ← sgn(x_k) σ schimbă valoarea dinainte, nu mai adaugă una
      if (s && depinde(s.expr, nume)) v.dupa.pop()
      v.dupa.push(p.scalari[nume])
      scalari.set(nume, v)
      calculate.push({ nume, componenta: !!s?.eticheta })
      continue
    }
    // un apel care scrie peste intrarea lui, A ← UINV(U), lasă neatinse celulele pe care pasul nu le spune ca scrise
    for (const c of p.celule) {
      const nou = c.rol === 'scris' ? p.noi?.[c.nume]?.nou : undefined
      if (nou) noteaza(c.nume, { i: c.i, j: c.j, nou: nou.tip === 'matrice' ? nou.d[(c.i - 1) * nou.n + c.j! - 1] : nou.d[c.i - 1] })
    }
    for (const w of p.scrieri) noteaza(w.nume, w)
    const unde = p.scrieri[0]?.nume ?? Object.keys(p.noi ?? {})[0]
    if (unde !== undefined && !(copiere && p.scrieri.length === 1)) calculate.push({ nume: unde, componenta: !!s?.eticheta })
  }
  const numar = (nume: string, cuVechi: boolean): Schimbare => {
    const { inainte, dupa } = scalari.get(nume)!
    return { fel: 'numar', tex: numeScalar(nume), ...(cuVechi && inainte !== undefined ? { inainte } : {}), dupa }
  }
  const testat = calculate.filter((c) => scalari.has(c.nume) && testate.has(c.nume)).at(-1)
  if (testat) return numar(testat.nume, true)
  const eBloc = (nume: string) => (tablouri.get(nume)?.size ?? 0) > 1
  const cuBloc = calculate.some((c) => eBloc(c.nume))
  const rezultat = calculate.filter((c) => !(c.componenta && cuBloc && !eBloc(c.nume))).at(-1)
  if (rezultat) return scalari.has(rezultat.nume) ? numar(rezultat.nume, false) : schimbareaTabloului(rezultat.nume, [...tablouri.get(rezultat.nume)!.values()], aproximari.has(rezultat.nume))
  const gol = pasi.find((p) => p.fel === 'gol')
  return gol ? { fel: 'gol', tex: gol.formula! } : null
}

// Ce a făcut o iterație, câte un rând pe etapă, în ordinea etapelor. `iteratie`: o oprire de la nivelul iterație
// a aceleiași rulări.
export function cardIteratie({ program, intrari, rez, tacte, bucla }: Pick<DateCarduri, 'program' | 'intrari' | 'rez' | 'tacte' | 'bucla'>, iteratie: Oprire): CardIteratie {
  const principala = program.instr.find((s) => s.linie === iteratie.bucle[0]?.linie) ?? buclaPrincipala(program, bucla)
  const testate = new Set<string>()
  if (principala?.tip === 'cattimp')
    peInstructiuni(principala.corp, (s) => {
      if (s.tip === 'atrib' && s.tinta.tip === 'var' && depinde(principala.cond, s.tinta.nume)) testate.add(s.tinta.nume)
      return s
    })
  const cu = peLinii(program)
  const grupuri = new Map<string, { etapa: number | null; linii: [number, number]; pasi: Pas[] }>()
  for (const o of tacte) {
    if (o.fel === 'inceput' || o.de < iteratie.de || o.pana > iteratie.pana) continue
    const cheie = o.etapa === null ? o.linii.join() : `etapa ${o.etapa}`
    const g = grupuri.get(cheie) ?? { etapa: o.etapa, linii: o.linii, pasi: [] }
    g.linii = [Math.min(g.linii[0], o.linii[0]), Math.max(g.linii[1], o.linii[1])]
    g.pasi.push(...rez.pasi.slice(o.de, o.pana + 1))
    grupuri.set(cheie, g)
  }
  const urmator = iteratie.bucle.length && principala?.tip === 'cattimp' ? rez.pasi[iteratie.pana + 1] : undefined
  const test = urmator?.linie === principala?.linie ? urmator?.iteratie : undefined
  return {
    randuri: [...grupuri.values()]
      .sort((a, b) => a.linii[0] - b.linii[0])
      .map(({ etapa, linii, pasi }) => ({ etapa, linii, schimbare: schimbareaEtapei(pasi, cu, testate, new Set(testate.size ? Object.keys(intrari) : []), rez.date) })),
    bucla: test ? { linie: test.linie, tex: `${test.texStanga} ${OPERATORI[test.op] ?? test.op} ${test.texDreapta}`, stanga: test.stanga, op: test.op, dreapta: test.dreapta, continua: !!urmator!.adevarat } : null,
  }
}

// Locul unei opriri de la nivelul iterație. Se numără doar trecerile prin bucle, la toate buclele la rând: la JACOBI,
// a șasea trecere este iterația 6, deși înaintea ei mai sunt o oprire și reziduul de pornire. La un algoritm fără
// bucle se numără opririle.
export type PozitieIteratie = { fel: 'iteratie' | 'parte'; nr: number; din: number } | { fel: 'inainte' | 'intre' | 'dupa' | 'incheiere' }

export function pozitiaIteratiei(iteratii: Oprire[], k: number): PozitieIteratie {
  if (iteratii[k].fel === 'final') return { fel: 'incheiere' }
  const lucru = iteratii.filter((o) => o.fel === 'lucru')
  const treceri = lucru.filter((o) => o.bucle.length)
  const nr = lucru.indexOf(iteratii[k])
  if (!treceri.length) return { fel: 'parte', nr: nr + 1, din: lucru.length }
  const trecute = lucru.slice(0, nr).filter((o) => o.bucle.length).length
  if (iteratii[k].bucle.length) return { fel: 'iteratie', nr: trecute + 1, din: treceri.length }
  return { fel: trecute === 0 ? 'inainte' : trecute === treceri.length ? 'dupa' : 'intre' }
}

// Așezarea cardului de pași: ce formă ia fiecare rând ca să încapă și cât de înalt este cardul. Înălțimea este
// una singură pe rulare, cea mai mare de care are nevoie o oprire, ca grilele de sub card să nu se miște de la un
// pas la altul. Mărimile sunt ale desenelor paginii, în pixeli CSS; lățimea unei formule se estimează din comenzile
// ei, pentru că toate cardurile rulării se judecă înainte de a fi desenate.
import type { Bucata, Card, CardIteratie, RandCard, Schimbare } from './bloc'

// Cum se scrie un rând: 'intreg', formula motorului; 'numere', T ← N = R, cu numele fiecărui operand sub el; 'rezultat',
// T ← S = R, fără numerele din care se calculează; 'nume', T ← S, când rezultatul se vede doar în grilă.
export type Forma = 'intreg' | 'numere' | 'rezultat' | 'nume'

export interface RandAsezat {
  forma: Forma
  // sub operația scrisă pe nume, un singur element al ei, calculat cu numere: cum este scris, sau null
  element: 'intreg' | 'numere' | null
}

export interface Asezare {
  inaltime: number
  // pe carduri: rândurile care se văd; cele care lipsesc se numără la "și încă N"
  randuri: RandAsezat[][]
}

export const CAP = 41
// banda etapei: formula ei și o propoziție de un rând
export const BANDA = 58
export const MINIM = 184
export const MAXIM = 230
// marginile corpului, sus și jos (`strans`: cât se pot micșora), și ale cardului, la stânga și la dreapta
export const MARGINE = { corp: 18, strans: 10, lateral: 34 }

// un rând de cod sau de text al corpului, o linie a unui tablou, numele de sub operanzi
const RAND = 28
// 1 em în formulele cardului: 0.98rem, mărit de KaTeX de 1.21 ori
export const EM = 19
export const LINIE = 1.2 * EM
const NUME = 17
// între două formule de pe același rând
const SPATIU = 24

// ---------------------------------------------------------------- lățimea unei formule

// lățimile comenzilor fără argument, în em
const COMENZI: Record<string, number> = { cdot: 0.72, leftarrow: 1.56, leftrightarrow: 1.56, le: 1.33, ge: 1.33, ne: 1.33, approx: 1.33, sum: 1.06, min: 1.67, max: 1.83, cdots: 1.51, infty: 1, quad: 1, qquad: 2, nobreak: 0, sqrt: 0.85, lvert: 0.28, rvert: 0.28, lVert: 0.5, rVert: 0.5, ',': 0.17, '!': -0.17, ';': 0.28, '{': 0.5, '}': 0.5, '|': 0.5 }

// argumentul de la poziția `i` (o acoladă întreagă, o comandă sau un caracter) și locul de după el
function argument(tex: string, i: number): [string, number] {
  if (tex[i] !== '{') {
    const [unul] = /^(\\([a-zA-Z]+|.)|.)/s.exec(tex.slice(i)) ?? ['']
    return [unul, i + unul.length]
  }
  let adancime = 0
  for (let k = i; k < tex.length; k++) {
    if (tex[k] === '\\') k++
    else if (tex[k] === '{') adancime++
    else if (tex[k] === '}' && --adancime === 0) return [tex.slice(i + 1, k), k + 1]
  }
  return [tex.slice(i + 1), tex.length]
}

// lățimea unui caracter din afara comenzilor; semnul minus dintr-un număr nu are spațiu în jur
function caracter(c: string, urmator: string | undefined): number {
  if (/[0-9]/.test(c)) return 0.5
  if (/[a-z]/.test(c)) return 0.53
  if (/[A-Z]/.test(c)) return 0.75
  if ('=<>'.includes(c)) return 1.33
  if ('+-'.includes(c)) return urmator === ' ' ? 1.22 : 0.78
  if (c === ' ') return 0
  return c === ':' ? 0.56 : c === '.' ? 0.28 : 0.4
}

// Lățimea aproximativă, în em, a unei formule scrise de motor sau de fișă: pe cele din bibliotecă, între 0.86 și
// 1.16 din cea desenată. Una estimată prea îngustă se rupe pe două rânduri, iar cardul crește, nu taie nimic.
export function latimeTex(tex: string): number {
  let i = 0
  const urmatorul = (): string => {
    const [a, dupa] = argument(tex, i)
    i = dupa
    return a
  }
  const lat = () => latimeTex(urmatorul())
  let w = 0
  while (i < tex.length) {
    if (tex[i] === '{') {
      w += lat()
      continue
    }
    const c = urmatorul()
    if (c === '_' || c === '^') {
      // un indice și un exponent stau unul sub altul
      let lung = lat()
      if (tex[i] === '^' || tex[i] === '_') {
        i++
        lung = Math.max(lung, lat())
      }
      w += 0.7 * lung + 0.05
      continue
    }
    if (c[0] !== '\\') {
      w += caracter(c, tex[i])
      continue
    }
    const nume = c.slice(1)
    switch (nume) {
      case 'begin': {
        const pana = tex.indexOf('\\end{bmatrix}', i)
        const linii = tex.slice(i + 9, pana).split(/\\\\(?:\[[^\]]*\])?/).map((l) => l.split('&').map(latimeTex))
        // 1 em între coloane, 0.5 em la fiecare paranteză
        w += linii[0].reduce((s, _, j) => s + 1 + Math.max(...linii.map((l) => l[j] ?? 0)), 0)
        i = pana + 13
        break
      }
      case 'htmlClass':
        urmatorul()
        w += lat()
        break
      case 'smash':
        i += 3
        break
      case 'vphantom':
        urmatorul()
        break
      case 'xrightarrow':
        w += 0.7 * lat() + 0.8
        break
      case 'underset':
        w += Math.max(0.7 * lat(), lat())
        break
      case 'underbrace': {
        const sus = lat()
        i++
        w += Math.max(sus, 0.7 * lat())
        break
      }
      case 'left':
      case 'right':
        // paranteza unui număr negativ sau bara dublă a unei norme
        w += urmatorul() === '\\|' ? 0.73 : 0.5
        break
      case 'text':
      case 'mathrm':
      case 'mathit':
      case 'operatorname':
        w += 0.5 * urmatorul().length + 0.17
        break
      case 'tfrac':
      case 'dfrac':
      case 'frac':
        w += Math.max(lat(), lat()) * (nume === 'tfrac' ? 0.7 : 1) + 0.24
        break
      default:
        // o literă grecească, dacă nu este între ele
        w += COMENZI[nume] ?? 0.58
    }
  }
  return w
}

// ---------------------------------------------------------------- formula unui rând, în forma aleasă

// cuvintele de sub operanzi, în limba paginii; `gol` stă sub zeroul unui produs fără niciun termen
export interface Cuvinte {
  inainte: string
  dupa: string
  gol: string
}

type CuFormula = Pick<RandCard, 'tex' | 'parti' | 'schimb'>

const ROLURI = { citit: 'card-citit', pivot: 'card-pivot', inainte: 'card-inainte' }
// O formulă fără tablouri, pe un rând de text. Acolada cu "nimic de adunat" de sub o sumă fără termeni ar înălța
// rândul cât două; cardul o lasă la 0 din forma cu numere. Parantezele rămân la mărimea literei.
const DELIMITATORI: Record<string, string> = { '\\left(': '(', '\\right)': ')', '\\left|': '\\lvert ', '\\right|': '\\rvert ', '\\left\\|': '\\lVert ', '\\right\\|': '\\rVert ' }
const peUnRand = (tex: string): string => tex.replace(/\\underbrace\{(.*?)\}_\{\\text\{[^}]*\}\}/g, '$1').replace(/\\(?:left|right)(?:[()|]|\\\|)/g, (d) => DELIMITATORI[d])

// Parantezele unui număr negativ intră în bucata lui: lângă un tablou, ele ar crește cât tabloul.
function cuParanteze(numere: Bucata[]): Bucata[] {
  const inParanteze = (k: number) => numere[k]?.nume && !numere[k].linii && numere[k - 1]?.tex === '\\left(' && numere[k + 1]?.tex === '\\right)'
  return numere.flatMap((b, k) => (inParanteze(k) ? [{ ...b, tex: `(${b.tex})` }] : inParanteze(k - 1) || inParanteze(k + 1) ? [] : [b]))
}

// Un rând cu fracții are 0.4 em în plus față de unul cu zecimale.
const DISTANTA = /\\\\\[([\d.]+)em\]/
const inaltimeTablou = ({ tex, linii = 0 }: Bucata): number => linii * LINIE + (linii - 1) * EM * Number(DISTANTA.exec(tex)?.[1] ?? 0)

// cel mai înalt tablou scris cu numere; lipsa: rândul are doar numere
const celMaiInalt = ({ parti, tex, schimb }: CuFormula): Bucata | undefined =>
  parti
    ? [...parti.numere, ...(parti.rezultat ? [parti.rezultat] : [])].filter((b) => b.linii).sort((a, b) => inaltimeTablou(b) - inaltimeTablou(a))[0]
    : schimb && tex.includes('bmatrix')
      ? { tex, linii: schimb.pe === 'linii' ? 1 : schimb.la! - schimb.de! + 1 }
      : undefined

export function texRand(rand: CuFormula, forma: Forma, cuvinte: Cuvinte): string {
  const { parti } = rand
  // interschimbarea fără numere: a(1, 1:3) ↔ a(3, 1:3)
  if (!parti) return forma === 'nume' ? rand.tex.split(': \\; ')[0] : rand.tex
  const { eticheta, numere, rezultat, semn } = parti
  // un produs cu intervalul gol, l(1:3, 1:0) u(1:0, 1), nu are ce spune scris pe nume
  const simbolic = peUnRand(numere.reduce((t, b) => (b.gol ? t.replace(b.nume!, '0') : t), parti.simbolic))
  const tinta = `${parti.tinta} \\leftarrow ${eticheta ? `${eticheta} = ` : ''}`
  if (forma === 'nume') return `${tinta}${simbolic}`
  // cu t cifre, "0.3333333333 → 0.333": doar valoarea rotunjită este cea scrisă
  const [, exact = '', valoare = ''] = /^(.*\\xrightarrow\{\\text\{[^}]*\}\}\\; )?(.*)$/.exec(rezultat?.tex ?? '')!
  const scris = rezultat && `${exact}\\htmlClass{rol-scris}{${valoare}}`
  // -σ = -3: rezultatul este deja scris în forma cu numere
  const calcul = numere.map((b) => b.tex).join('')
  const repetat = calcul === rezultat?.tex
  if (forma === 'intreg') return `${tinta}${simbolic}${numere.length && !repetat ? ` = ${peUnRand(calcul)}` : ''}${scris ? ` ${semn} ${scris}` : ''}`
  if (forma === 'rezultat') return `${tinta}${simbolic}${scris ? ` ${semn} ${scris}` : ''}`

  // Înălțimea celui mai înalt tablou, fără lățime: o coloană de zerouri nevăzute. Stă înaintea a ce înalță; la capăt,
  // sau cu tot tabloul, conținutul nevăzut ar ieși din rând și ar aduce o bară de derulare.
  const inalt = celMaiInalt(rand)
  const inaltime = inalt ? `\\vphantom{\\begin{bmatrix} ${Array.from({ length: inalt.linii! }, () => '0').join(` \\\\${DISTANTA.exec(inalt.tex)?.[0].slice(2) ?? ''} `)} \\end{bmatrix}}` : ''
  // Numele stau toate pe un rând, sub cel mai înalt tablou. `smash` ține parantezele la înălțimea tabloului, iar
  // locul numelor îl lasă stilul. Un interval, 2:3, își pierde în litera mică spațiile pe care le strâng cei doi \!.
  const cuNume = (tex: string, nume: string, clasa: string) =>
    `\\smash[b]{\\underset{\\htmlClass{card-nume ${clasa}}{${nume.replaceAll('\\!:\\!', '{:}')}}}{${inaltime}\\htmlClass{${clasa}}{${tex}}}}`
  const dupa = rezultat?.linii ? cuNume(rezultat.tex, `\\text{${cuvinte.dupa}}`, 'rol-scris') : scris
  const bucati = cuParanteze(numere).map((b, k, toate) => {
    // produsul a două tablouri se scrie prin alăturare
    if (b.tex === ' \\cdot ' && toate[k - 1]?.linii && toate[k + 1]?.linii) return '\\,'
    if (!inalt || !b.nume) return b.tex
    return cuNume(b.tex, b.gol ? `\\text{${cuvinte.gol}}` : b.rol === 'inainte' ? `\\text{${cuvinte.inainte}}` : b.nume, ROLURI[b.gol ? 'inainte' : (b.rol ?? 'citit')])
  })
  // o copiere, x ← y = [...], nu are numere din care să se calculeze
  const cu = !numere.length ? `${simbolic} = ` : repetat ? '' : `${inalt ? bucati.join('') : peUnRand(bucati.join(''))}${dupa ? ` ${semn} ` : ''}`
  return `${inaltime}${tinta}${cu}${dupa ?? ''}`
}

// ---------------------------------------------------------------- formele care încap

interface Loc {
  latime: number
  inaltime: number
}

// bucățile puse una după alta pe rânduri, cât încap, ca în pagină (flex-wrap)
function inaltimeCorp(bucati: Loc[], latime: number): number {
  let total = 0
  let [w, h] = [0, 0]
  for (const b of bucati) {
    if (w && w + SPATIU + b.latime > latime) {
      total += h
      ;[w, h] = [0, 0]
    }
    w += (w ? SPATIU : 0) + b.latime
    h = Math.max(h, b.inaltime)
  }
  return total + h
}

// cu o rezervă, mai mare la tablouri, a căror lățime se estimează mai slab
const latimeFormula = (rand: CuFormula, forma: Forma, cuvinte: Cuvinte): number => (forma === 'numere' && celMaiInalt(rand) ? 1.1 : 1.03) * EM * latimeTex(texRand(rand, forma, cuvinte))
// un text de 13.6 px: "și încă 34 de instrucțiuni", "liniile 1 și 3 se schimbă"
const latimeText = (semne: number): number => semne * 6.4

// formele unui rând, de la cea mai bogată la cea mai scurtă
function forme(rand: RandCard): Forma[] {
  if (rand.schimb) return ['intreg', 'nume']
  if (!rand.parti) return ['intreg']
  if (rand.scrise > 1) return ['numere', 'nume']
  if (celMaiInalt(rand)) return ['numere', 'rezultat']
  // m ← linii(A): matricea din argumentul unei funcții nu ajută la nimic scrisă pe larg
  return rand.tex.includes('bmatrix') ? ['rezultat'] : ['intreg', 'numere', 'rezultat']
}

// cât ocupă un rând într-o formă; un tablou cu numere are sub el numele operanzilor
function marime(rand: RandCard, forma: Forma, cuvinte: Cuvinte): Loc[] {
  const inalt = forma === 'numere' || (forma === 'intreg' && rand.schimb) ? celMaiInalt(rand) : undefined
  const formula = { latime: latimeFormula(rand, forma, cuvinte), inaltime: inalt ? Math.max(RAND, inaltimeTablou(inalt) + (rand.schimb ? 4 : NUME)) : RAND }
  const { schimb } = rand
  if (!schimb) return [formula]
  // propoziția stă înaintea formulei; când nimic nu se mută, rămâne doar ea
  return [...(schimb.de !== undefined || schimb.unu === schimb.doi ? [{ latime: latimeText(28), inaltime: RAND }] : []), ...(schimb.unu === schimb.doi ? [] : [formula])]
}

// Alege forma fiecărui rând al unui card, ca toate să încapă în `loc` pixeli: dintre alegerile care încap, cea care
// păstrează cele mai multe numere. Întâi contează rândul principal, blocul care scrie cele mai multe elemente, apoi
// celelalte rânduri cu tablouri. Când nici formele scurte nu încap, ultimele rânduri trec la "și încă N".
function alege(card: Card, latime: number, loc: number, cuvinte: Cuvinte): { randuri: RandAsezat[]; inaltime: number } {
  const { randuri } = card
  // o copiere, y ← z, nu este rândul principal
  const scrise = randuri.map((r) => (r.parti && !r.parti.numere.length ? 0 : r.scrise))
  const principal = Math.max(...scrise) > 1 ? scrise.lastIndexOf(Math.max(...scrise)) : -1
  const variante = randuri.map((r, nr) => {
    const f = forme(r)
    const pret = nr === principal ? 10 : celMaiInalt(r) ? 3 : 1
    const toate = f.map((forma, k) => ({ forma, loc: marime(r, forma, cuvinte), valoare: f.length > 1 ? pret * (1 - k / (f.length - 1)) : 0, latime: latimeFormula(r, forma, cuvinte) }))
    const incap = toate.filter((v) => v.latime <= latime)
    return incap.length ? incap : toate.slice(-1)
  })
  type Alegere = (typeof variante)[number]
  const inalt = (ale: Alegere, element?: Loc) =>
    inaltimeCorp([...ale.flatMap((v, nr) => [...v.loc, ...(element && nr === principal ? [element] : [])]), ...(card.ramase + randuri.length - ale.length ? [{ latime: latimeText(28), inaltime: RAND }] : [])], latime)
  let ales: Alegere = []
  for (let cate = randuri.length; cate > 0; cate--) {
    const posibile = variante.slice(0, cate).reduce<Alegere[]>((toate, v) => toate.flatMap((a) => v.map((x) => [...a, x])), [[]])
    const valoare = (a: Alegere) => a.reduce((sum, v) => sum + v.valoare, 0)
    const [bun] = posibile.filter((a) => inalt(a) <= loc).sort((a, b) => valoare(b) - valoare(a) || inalt(a) - inalt(b))
    ales = bun ?? variante.slice(0, 1).map((v) => v.at(-1)!)
    if (bun) break
  }
  const rez = ales.map(({ forma }): RandAsezat => ({ forma, element: null }))
  let inaltime = inalt(ales)
  // sub operația scrisă pe nume, un element calculat cu numere, dacă mai încape
  const element = rez[principal]?.forma === 'nume' ? randuri[principal].element : undefined
  for (const forma of element ? (['intreg', 'numere'] as const) : []) {
    const bucata = { latime: latimeText(16) + latimeFormula(element!, forma, cuvinte), inaltime: RAND }
    const cu = inalt(ales, bucata)
    if (bucata.latime > latime || cu > loc) continue
    rez[principal].element = forma
    inaltime = cu
    break
  }
  return { randuri: rez, inaltime }
}

// Formele rândurilor pe toate cardurile unei rulări și înălțimea lor comună. `latime`: a cardului. `benzi`: înălțimea
// benzii la fiecare card, când nu toate au BANDA (o propoziție de două rânduri, o formulă lată).
export function aseaza(carduri: Card[], { latime, benzi, cuvinte }: { latime: number; benzi?: number[]; cuvinte: Cuvinte }): Asezare {
  const lat = latime - MARGINE.lateral
  const alese = carduri.map((c, k) => {
    const rest = CAP + 2 + (benzi?.[k] ?? BANDA)
    const a = alege(c, lat, MAXIM - rest - MARGINE.strans, cuvinte)
    return { randuri: a.randuri, inaltime: Math.min(MAXIM, a.inaltime + rest + MARGINE.corp) }
  })
  return { inaltime: Math.round(Math.max(MINIM, ...alese.map((a) => a.inaltime))), randuri: alese.map((a) => a.randuri) }
}

// Celula dată ca exemplu sub blocul unui card, pe care grila o încercuiește; null când cardul nu are una.
export function celulaExemplu(card: Card, randuri: RandAsezat[]): { nume: string; i: number; j?: number } | null {
  const k = randuri.findIndex((r) => r.element)
  if (k < 0) return null
  const { nume, i, j } = card.randuri[k].element!
  return { nume, i, j }
}

// ---------------------------------------------------------------- planul etapelor și cardul unei iterații

// Formula unei etape, strânsă cât să stea pe un rând de text: spațiul dintre două relații, fracțiile și parantezele
// mari se micșorează.
export const formulaEtapei = (tex: string): string => tex.replace(/\\q?quad\b/g, '\\;').replace(/\\dfrac/g, '\\tfrac').replace(/\\Big([lr])/g, '\\big$1')

// litera formulelor de pe rândurile etapelor (0.9rem) și ce rămâne lângă "etapa 1, liniile 4-5"
const EM_ETAPA = 17.4
const STANGA_ETAPA = 165
// eticheta unei noțiuni: un caracter și marginile ei
const latimeNotiune = (nume: string): number => 6.2 * nume.length + 30
// sub atât, o formulă micșorată nu se mai citește: rămâne la mărimea ei, pe două rânduri
const SCARA_MINIMA = 0.7

export interface RandPlan {
  // cu cât se micșorează formula ca să stea pe un rând
  scara: number
  // etichetele noțiunilor: rămân doar când formula încape lângă ele
  notiuni: boolean
}

// Planul de la tactul 0: 32 px pe etapă, sau 24 când sunt multe.
export function aseazaPlan(etape: { tex: string; notiuni: { nume: string }[] }[], latime: number): { randuri: RandPlan[]; inaltime: number } {
  let inalt = 0
  const randuri = etape.map(({ tex, notiuni }): RandPlan => {
    const lat = 1.05 * EM_ETAPA * latimeTex(formulaEtapei(tex))
    const loc = latime - STANGA_ETAPA
    const cu = loc - notiuni.reduce((s, n) => s + latimeNotiune(n.nume), 0)
    const incap = cu / lat >= SCARA_MINIMA
    const scara = Math.min(1, (incap ? cu : loc) / lat)
    inalt += scara < SCARA_MINIMA ? 48 : 32
    return { scara: scara < SCARA_MINIMA ? 1 : scara, notiuni: incap }
  })
  return { randuri, inaltime: Math.min(MAXIM, Math.max(MINIM, CAP + 15 + inalt)) }
}

// Cum se scriu valorile unei etape: "[2 -0.5; 1 0.995]", cu cele dinainte când încap amândouă. Null: un bloc prea
// lat, care se vede în grilă.
const LUNG = 44
export function scrieValori(s: Extract<Schimbare, { fel: 'tablou' | 'numar' }>, scrie: (v: number) => string): { inainte?: string; dupa: string } | null {
  if (s.fel === 'numar') return { ...(s.inainte === undefined ? {} : { inainte: scrie(s.inainte) }), dupa: s.dupa.map(scrie).join(', ') }
  const tablou = (d: number[]) => `[${Array.from({ length: s.m }, (_, i) => d.slice(i * s.n, (i + 1) * s.n).map(scrie).join(' ')).join('; ')}]`
  const dupa = tablou(s.dupa)
  const inainte = s.inainte && tablou(s.inainte)
  if (dupa.length > LUNG) return null
  return inainte && inainte.length + dupa.length <= LUNG ? { inainte, dupa } : { dupa }
}

// Înălțimea comună a cardurilor de la nivelul iterație: 32 px pe etapă la o buclă "pentru", 33.5 la "cât timp", unde
// se adaugă rândul condiției; un rând în plus unde formula și valorile nu încap alături.
export function inaltimeIteratii(carduri: CardIteratie[], etape: { tex: string }[] | null, latime: number, scrie: (v: number) => string): number {
  const inalte = carduri.map(({ randuri, bucla }) => {
    const lungi = randuri.map(({ etapa, schimbare: s }): number => {
      const lat = etapa === null || !etape ? 0 : 1.05 * EM_ETAPA * latimeTex(formulaEtapei(etape[etapa].tex))
      const v = s?.fel === 'tablou' || s?.fel === 'numar' ? scrieValori(s, scrie) : null
      const semne = v ? v.dupa.length + (v.inainte ? v.inainte.length + 3 : 0) + (s?.fel === 'numar' && !v.inainte ? 6 : 0) : 26
      return lat + 7.6 * semne + 10 > latime - STANGA_ETAPA ? 48 : 0
    })
    const pas = bucla ? 33.5 : 32
    return CAP + (bucla ? 23 + pas : 15) + lungi.reduce((h, x) => h + (x || pas), 0)
  })
  return Math.round(Math.min(MAXIM, Math.max(MINIM, ...inalte)))
}

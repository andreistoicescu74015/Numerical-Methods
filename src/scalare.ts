// Costul la scară: numărul de flopi ca polinom în n, aflat din pseudocod prin numărătoarea fără
// calcul (src/motor/numarare.ts) la câteva dimensiuni mici și interpolare exactă, verificat la
// alte dimensiuni; apoi evaluat la n oricât de mare, comparat cu alți algoritmi din bibliotecă
// și cu formulele din curs, și tradus în timp și memorie.
import type { Program } from './motor/ast'
import { algoritm, type Algoritm, type Intrare } from './biblioteca'
import type { Intrari } from './motor/interpretor'
import type { Limba } from './motor/mesaje'
import { EroareNumarare, dimensiuniForme, formeDin, numara, type CheieEroareNumarare, type Forme, type Numaratoare, type Treceri } from './motor/numarare'
import { parseaza } from './motor/parser'
import { genereaza, rndDeterminist } from './natura'
import type { Sursa } from './surse'

type Text = Record<Limba, string>

// ---- numere raționale, ca interpolarea să dea coeficienții exacți (2/3, 1/6)

interface Rat {
  num: number
  den: number
}

const cmmdc = (a: number, b: number): number => (b === 0 ? Math.abs(a) : cmmdc(b, a % b))
function rat(num: number, den = 1): Rat {
  if (!Number.isFinite(num) || !Number.isFinite(den) || den === 0) return { num: NaN, den: 1 }
  if (den < 0) {
    num = -num
    den = -den
  }
  const d = cmmdc(num, den) || 1
  return { num: num / d, den: den / d }
}
const adun = (a: Rat, b: Rat): Rat => rat(a.num * b.den + b.num * a.den, a.den * b.den)
const scad = (a: Rat, b: Rat): Rat => rat(a.num * b.den - b.num * a.den, a.den * b.den)
const inmult = (a: Rat, b: Rat): Rat => rat(a.num * b.num, a.den * b.den)
const impart = (a: Rat, b: Rat): Rat => rat(a.num * b.den, a.den * b.num)

// ---- polinoame în n

export interface Termen {
  grad: number
  num: number
  den: number
}
// termenii în ordinea gradelor, de la cel mare, fără coeficienți nuli
export type Polinom = Termen[]

export const polinom = (...termeni: [grad: number, num: number, den?: number][]): Polinom =>
  termeni
    .map(([grad, num, den = 1]) => ({ grad, ...rat(num, den) }))
    .filter((t) => t.num !== 0)
    .sort((a, b) => b.grad - a.grad)

// Valoarea polinomului: numărătorul se adună întreg pe numitorul comun, ca un număr de flopi să
// iasă întreg (2n³/3 − n²/2 − n/6 la n = 2 este 3, nu 2.9999999999999996).
export function evalueaza(p: Polinom, n: number): number {
  const den = p.reduce((d, t) => (d * t.den) / cmmdc(d, t.den), 1)
  return p.reduce((s, t) => s + t.num * (den / t.den) * n ** t.grad, 0) / den
}
export const gradul = (p: Polinom): number => p[0]?.grad ?? 0

export function aduna(p: Polinom, q: Polinom): Polinom {
  const m = new Map<number, Rat>()
  for (const t of [...p, ...q]) m.set(t.grad, adun(m.get(t.grad) ?? rat(0), rat(t.num, t.den)))
  return [...m.entries()]
    .map(([grad, c]) => ({ grad, num: c.num, den: c.den }))
    .filter((t) => t.num !== 0)
    .sort((a, b) => b.grad - a.grad)
}

export const scaleaza = (p: Polinom, k: number): Polinom => p.map((t) => ({ grad: t.grad, ...inmult(rat(t.num, t.den), rat(k)) })).filter((t) => t.num !== 0)

// Interpolarea Newton pe noduri întregi, cu diferențe divizate raționale: polinomul de grad
// x.length − 1 care trece prin toate punctele.
export function interpoleaza(x: number[], y: number[]): Polinom {
  const n = x.length
  const dd: Rat[][] = [y.map((v) => rat(v))]
  for (let k = 1; k < n; k++) {
    const sus = dd[k - 1]
    const rand: Rat[] = []
    for (let i = 0; i + k < n; i++) rand.push(impart(scad(sus[i + 1], sus[i]), rat(x[i + k] - x[i])))
    dd.push(rand)
  }
  // P(x) = Σ c_k Π_{i<k} (x − x_i), strâns pe monoame
  const coef: Rat[] = []
  let baza: Rat[] = [rat(1)]
  for (let k = 0; k < n; k++) {
    const c = dd[k][0]
    baza.forEach((b, j) => {
      coef[j] = adun(coef[j] ?? rat(0), inmult(c, b))
    })
    const noua: Rat[] = Array.from({ length: baza.length + 1 }, () => rat(0))
    baza.forEach((b, j) => {
      noua[j + 1] = adun(noua[j + 1], b)
      noua[j] = scad(noua[j], inmult(b, rat(x[k])))
    })
    baza = noua
  }
  return coef
    .map((c, grad) => ({ grad, num: c.num, den: c.den }))
    .filter((t) => t.num !== 0)
    .reverse()
}

const SUPER: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' }
export const exponent = (k: number): string => [...String(k)].map((c) => SUPER[c] ?? c).join('')

// "2n³/3 − n²/2 − n/6", pentru rezumate și tabele
export function textPolinom(p: Polinom, variabila = 'n'): string {
  if (p.length === 0) return '0'
  return p
    .map((t, k) => {
      const a = Math.abs(t.num)
      const putere = t.grad === 0 ? '' : t.grad === 1 ? variabila : `${variabila}${exponent(t.grad)}`
      const sus = a === 1 && putere ? putere : `${a}${putere}`
      const corp = t.den === 1 ? sus : `${sus}/${t.den}`
      const semn = t.num < 0 ? '− ' : k === 0 ? '' : '+ '
      return `${semn}${corp}`
    })
    .join(' ')
}

// același polinom în LaTeX: \frac{2n^{3}}{3} - \frac{n^{2}}{2} - \frac{n}{6}
export function latexPolinom(p: Polinom, variabila = 'n'): string {
  if (p.length === 0) return '0'
  return p
    .map((t, k) => {
      const a = Math.abs(t.num)
      const putere = t.grad === 0 ? '' : t.grad === 1 ? variabila : `${variabila}^{${t.grad}}`
      const sus = a === 1 && putere ? putere : `${a}${putere}`
      const corp = t.den === 1 ? sus : `\\frac{${sus}}{${t.den}}`
      const semn = t.num < 0 ? '- ' : k === 0 ? '' : '+ '
      return `${semn}${corp}`
    })
    .join(' ')
}

// termenul dominant singur, ca text: "2n³/3"
export const textDominant = (p: Polinom): string => (p.length ? textPolinom([p[0]]) : '0')
export const latexDominant = (p: Polinom): string => (p.length ? latexPolinom([p[0]]) : '0')

// ---- ajustarea: polinomul exact al unei numărători

export interface Ajustare {
  polinom: Polinom
  // de la ce n încolo polinomul reproduce numărătoarea
  deLa: number
  // nodurile în plus la care s-a verificat
  verificatLa: number[]
  // formula ține doar la n par: la n impar algoritmul nu rulează (blocuri n/2 × n/2) sau costul are altă formulă
  par?: true
}

const aproape = (a: number, b: number): boolean => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b))

// Caută cel mai mic grad și cel mai mic început de la care polinomul interpolat pe nodurile
// n0 .. n0 + d reproduce numărătoarea la n0 + d + 1, n0 + d + 2, 2(n0 + d), 3(n0 + d) + 1,
// 4(n0 + d) + 3 și, dacă e dat, la `celPutin` (dincolo de lățimile de bandă sau de alți scalari
// care dau limite). O numărătoare care nu e polinomială (sau are grad peste `gradMax`) nu se
// ajustează. `limite`: cel mai mare scalar de intrare dintr-o limită; începuturile încercate trec
// și dincolo de el, unde forma numărătorii nu se mai schimbă. `minim`: cel mai mic început.
export function ajusteaza(f: (n: number) => number, gradMax = 6, limite = 0, minim = 2): Ajustare | null {
  const memo = new Map<number, number>()
  const g = (n: number): number => {
    let v = memo.get(n)
    if (v === undefined) {
      v = f(n)
      memo.set(n, v)
    }
    return v
  }
  const inceputuri = [...new Set([2, 3, 4, 6, 8, 12, limite + 2, 2 * limite + 2])].sort((a, b) => a - b)
  for (const n0 of inceputuri) {
    for (let d = 0; d <= gradMax; d++) {
      const xs = Array.from({ length: d + 1 }, (_, k) => n0 + k)
      const p = interpoleaza(xs, xs.map(g))
      const ultim = n0 + d
      const verificatLa = [...new Set([ultim + 1, ultim + 2, 2 * ultim, 3 * ultim + 1, 4 * ultim + 3, ultim + 2 * limite + 3])].sort((a, b) => a - b)
      if (!verificatLa.every((n) => aproape(evalueaza(p, n), g(n)))) continue
      let deLa = n0
      while (deLa > minim && aproape(evalueaza(p, deLa - 1), g(deLa - 1))) deLa--
      return { polinom: p, deLa, verificatLa }
    }
  }
  return null
}

// Polinomul numărătorii la n par, când la n oarecare nu este unul. Se ajustează în k = n/2; coeficientul lui kᵈ împărțit
// la 2ᵈ este cel al lui nᵈ.
export function ajusteazaPar(f: (n: number) => number, gradMax = 6, limite = 0): Ajustare | null {
  const a = ajusteaza((k) => f(2 * k), gradMax, Math.ceil(limite / 2), 1)
  return a && { polinom: a.polinom.map((t) => ({ grad: t.grad, ...rat(t.num, t.den * 2 ** t.grad) })), deLa: 2 * a.deLa, verificatLa: a.verificatLa.map((k) => 2 * k), par: true }
}

// Dacă polinomul reproduce numărătoarea la n.
export const tineLa = (a: Pick<Ajustare, 'deLa' | 'par'>, n: number): boolean => n >= a.deLa && !(a.par && n % 2 !== 0)

// ---- cum cresc intrările odată cu n

export interface Scalat {
  // formele intrărilor pentru dimensiunea n
  forme: (n: number) => Forme
  // n al intrărilor curente
  n0: number
  // ce înseamnă n, în LaTeX: fiecare tablou cu forma lui
  simboluri: string
  // câți indici se extrag, aceiași la orice n; lipsa: algoritmul nu ia indici extrași
  extrageri?: number
}

const numeTex = (nume: string): string => (nume.length > 1 ? `\\mathit{${nume}}` : nume)
const dimTex = (d: string): string => (/^n\b/.test(d) && d !== 'n' ? `(${d})` : d)
const tablouTex = (nume: string, dims: string[]): string => `${numeTex(nume)} \\in \\mathbb{R}^{${dims.map(dimTex).join(' \\times ')}}`

// Lungimea unui vector care nu crește cu n; null: crește. Indicii extrași rămân atâția câți sunt în `curent`: numărul de
// extrageri se alege, ca un scalar, nu vine din ordinul matricelor. Un vector care are mereu același număr de componente
// (perechea din care se face o rotație) are un generator care dă aceeași lungime, oricâte componente i se cer.
export function lungimeFixa(i: Intrare, curent: unknown): number | null {
  if (i.tip !== 'vector' || i.dimensiune) return null
  if (i.natura === 'extrageri') return (Array.isArray(curent) ? curent : (i.exemplu as number[])).length
  const [a, b] = [5, 6].map((n) => (genereaza({ tip: 'vector', natura: i.aleator ?? i.natura, forma: [n, 1] }, rndDeterminist(n)) as number[]).length)
  return a === b ? a : null
}

// Regula bibliotecii, ca în „Cost în funcție de n”: fiecare matrice n × n (cu o linie în plus la
// QR și SQR, care cer m > n), fiecare vector de n, în afară de cei care nu cresc cu n; scalarii rămân cei
// curenți, lățimile de bandă cel mult n − 1, indicele reflectorului 1.
export function scalatBiblioteca(a: Algoritm, intrari: Intrari): Scalat {
  const n0 = dimensiuniForme(formeDin(intrari)).n ?? 2
  const m = !!a.liniaInPlus
  // un vector legat de liniile matricei (b la SQR) are lungimea ei, n + 1
  const peLinii = (i: Intrare): boolean => i.dimensiune?.[1] === 'linii' && a.intrari.some((x) => x.nume === i.dimensiune?.[0] && x.tip === 'matrice')
  const fixe = new Map(a.intrari.map((i) => [i.nume, lungimeFixa(i, intrari[i.nume])]))
  const forme = (n: number): Forme => {
    const rez: Forme = {}
    for (const i of a.intrari) {
      if (i.tip === 'scalar') {
        const v = typeof intrari[i.nume] === 'number' ? (intrari[i.nume] as number) : (i.exemplu as number)
        rez[i.nume] = { tip: 'scalar', v: i.natura === 'latime' ? Math.min(v, n - 1) : i.natura === 'indice' ? 1 : v }
      } else if (i.tip === 'vector') rez[i.nume] = { tip: 'vector', n: fixe.get(i.nume) ?? (m && peLinii(i) ? n + 1 : n) }
      else rez[i.nume] = { tip: 'matrice', m: m ? n + 1 : n, n }
    }
    return rez
  }
  const simboluri = a.intrari
    .filter((i) => i.tip !== 'scalar')
    .map((i) => tablouTex(i.nume, i.tip === 'vector' ? [String(fixe.get(i.nume) ?? (m && peLinii(i) ? 'n + 1' : 'n'))] : [m ? 'n + 1' : 'n', 'n']))
    .join(',\\quad ')
  const extrasi = a.intrari.find((i) => i.natura === 'extrageri')
  return { forme, n0, simboluri, extrageri: (extrasi && fixe.get(extrasi.nume)) ?? undefined }
}

// Formele intrărilor, ca text scurt: "A 4 × 3, x 3"
export const textForme = (forme: Forme): string =>
  Object.entries(forme)
    .filter(([, f]) => f.tip !== 'scalar')
    .map(([nume, f]) => (f.tip === 'matrice' ? `${nume} ${f.m} × ${f.n}` : f.tip === 'vector' ? `${nume} ${f.n}` : ''))
    .join(', ')

// Aceleași forme ale tablourilor (scalarii nu contează la numărat decât prin valorile lor).
export const aceleasiForme = (a: Forme, b: Forme): boolean => textForme(a) === textForme(b)

// Regula pentru pseudocodul propriu: n este numărul de coloane al primei matrice (fără matrice,
// lungimea primului vector); orice altă dimensiune crește odată cu n, păstrând diferența.
export function scalatPropriu(intrari: Intrari): Scalat | null {
  const forme0 = formeDin(intrari)
  const n0 = dimensiuniForme(forme0).n
  if (!n0) return null
  const dim = (d: number, n: number) => Math.max(d - n0 + n, 1)
  const simbol = (d: number) => (d === n0 ? 'n' : d > n0 ? `n + ${d - n0}` : `n - ${n0 - d}`)
  const forme = (n: number): Forme => {
    const rez: Forme = {}
    for (const [nume, f] of Object.entries(forme0)) {
      if (f.tip === 'scalar') rez[nume] = f
      else if (f.tip === 'vector') rez[nume] = { tip: 'vector', n: dim(f.n, n) }
      else rez[nume] = { tip: 'matrice', m: dim(f.m, n), n: dim(f.n, n) }
    }
    return rez
  }
  const simboluri = Object.entries(forme0)
    .flatMap(([nume, f]) => (f.tip === 'scalar' ? [] : [tablouTex(nume, f.tip === 'vector' ? [simbol(f.n)] : [simbol(f.m), simbol(f.n)])]))
    .join(',\\quad ')
  return { forme, n0, simboluri }
}

// ---- costul unui program la scară

export interface Cost {
  flopi: Ajustare | null
  // numărul de elemente ale tablourilor, ca polinom în n
  memorie: Ajustare | null
  // flopii fiecărei linii, ca polinom; null unde numărătoarea liniei nu e polinomială
  peLinii: { linie: number; polinom: Polinom | null; laN0: number }[]
  // numărătoarea pe formele reale ale rulării, cu iterațiile ei, de comparat cu flopii rulării
  laRulare: Numaratoare
  // numărătoarea pe formele regulii la n0, cu iter-ul cerut (spune dacă un stop pe contoare a oprit-o)
  laN0: Numaratoare
  // câte iterații ale buclelor pe date numără polinomul: iter-ul cerut, sau câte se încheie înainte ca un stop pe
  // contoare (maxiter) să oprească numărătoarea
  iteratii: number
  // pentru programele cu bucle „cât timp”: partea fixă și costul unei iterații, când costul este
  // afin în iter (`afin`); altfel polinomul e numărat direct cu iter-ul cerut
  fix?: Ajustare | null
  peIteratie?: Ajustare | null
  afin: boolean
}

export interface Rulare {
  forme: Forme
  iter: number
}

export interface EroareCost {
  eroare: string
  cheie: CheieEroareNumarare
  arg: string
}

// Costul programului la scară, cu `iter` iterații ale buclelor pe date; `real` sunt formele și
// iterațiile rulării curente, pe care se face numărătoarea de verificare.
export function costLaScara(program: Program, s: Scalat, iter: number, real?: Rulare): Cost | EroareCost {
  try {
    const memo = new Map<string, Numaratoare>()
    const la = (n: number, it: number): Numaratoare => {
      const cheie = `${n}:${it}`
      let v = memo.get(cheie)
      if (!v) {
        v = numara(program, s.forme(n), it)
        memo.set(cheie, v)
      }
      return v
    }
    const laN0 = la(s.n0, iter)
    const laRulare = real ? numara(program, real.forme, real.iter) : laN0
    // cu mai multe iterații decât lasă un stop pe contoare, numărătoarea rămâne aceeași: cele mai multe cu care nu ajunge la el
    let [iteratii, oprit] = [laN0.oprit ? 0 : iter, iter]
    while (oprit - iteratii > 1) {
      const mijloc = Math.floor((iteratii + oprit) / 2)
      if (la(s.n0, mijloc).oprit) oprit = mijloc
      else iteratii = mijloc
    }
    const limite = la(s.n0, 0).limite
    const memorie = ajusteaza((n) => la(n, 1).elemente, 4, limite) ?? ajusteazaPar((n) => la(n, 1).elemente, 4, limite)
    // Corpul unei bucle „cât timp” se numără de iter ori; când el nu depinde de iterație, costul
    // este afin în iter și ajunge numărătoarea cu 0 și cu 1 iterații. Afinitatea se verifică la
    // două n, cu 2 și 3 iterații și cu iter-ul cerut (un stop pe contoare, cum e maxiter, o strică).
    const afin = laN0.catTimp && [s.n0, s.n0 + 3].every((n) => [2, 3, iter].every((it) => la(n, it).flopi === la(n, 0).flopi + it * (la(n, 1).flopi - la(n, 0).flopi)))
    const ajustat = (f: (r: Numaratoare) => number): Ajustare | null => {
      if (!afin) return ajusteaza((n) => f(la(n, iter)), 6, limite) ?? ajusteazaPar((n) => f(la(n, iter)), 6, limite)
      const fix = ajusteaza((n) => f(la(n, 0)), 6, limite)
      const pe = ajusteaza((n) => f(la(n, 1)) - f(la(n, 0)), 6, limite)
      if (!fix || !pe) return null
      const verificatLa = [...new Set([...fix.verificatLa, ...pe.verificatLa])].sort((a, b) => a - b)
      return { polinom: aduna(fix.polinom, scaleaza(pe.polinom, iter)), deLa: Math.max(fix.deLa, pe.deLa), verificatLa }
    }
    const flopi = ajustat((r) => r.flopi)
    const linii = new Set<number>()
    for (const r of memo.values()) for (const l of Object.keys(r.peLinii)) linii.add(Number(l))
    // o linie care are o formulă doar la n par o arată numai când și formula întregului program este doar pentru n par
    const peLinie = (linie: number): Polinom | null => {
      const a = ajustat((r) => r.peLinii[linie] ?? 0)
      return a && (!a.par || flopi?.par) ? a.polinom : null
    }
    const peLinii = [...linii].sort((a, b) => a - b).map((linie) => ({ linie, polinom: peLinie(linie), laN0: laRulare.peLinii[linie] ?? 0 }))
    const cost: Cost = { flopi, memorie, peLinii, laRulare, laN0, iteratii, afin }
    if (afin) {
      cost.fix = ajusteaza((n) => la(n, 0).flopi, 6, limite)
      cost.peIteratie = ajusteaza((n) => la(n, 1).flopi - la(n, 0).flopi, 6, limite)
    }
    return cost
  } catch (e) {
    if (e instanceof EroareNumarare) return { eroare: e.message, cheie: e.cheie, arg: e.arg }
    throw e
  }
}

export const areEroare = (c: Cost | EroareCost): c is EroareCost => 'eroare' in c

// flopii la n: polinomul, iar unde el nu ține, numărătoarea directă (doar la n mici; o numărătoare la n mare ar dura)
export function flopiLa(program: Program, s: Scalat, iter: number, a: Ajustare, n: number): number {
  if (tineLa(a, n)) return evalueaza(a.polinom, n)
  return n <= 60 ? numara(program, s.forme(n), iter).flopi : NaN
}

// ---- seriile de comparat

export interface Serie {
  id: string
  titlu: Text
  // numele scurt al unui algoritm din bibliotecă; o formulă din curs îl are în titlu, înainte de virgulă
  nume?: Text
  polinom: Polinom
  deLa: number
  // polinomul ține doar la n par
  par?: true
  // câte iterații ale buclelor „cât timp” pe date numără polinomul; lipsa: costul nu depinde de ele
  iteratii?: number
  // Câte treceri prin buclele „cât timp” pe contoare numără polinomul: 'stiute', pe toate, deci este costul; 'minime',
  // cele mai puține, iar o rulare poate face mai multe. Cu treceri care depind altfel de date nu există o serie.
  treceri: Exclude<Treceri, 'dinDate'>
  // pentru câți indici extrași este polinomul, la un algoritm care ia astfel de indici
  extrageri?: number
}

// Costul depinde de numărul de iterații cerut. Un algoritm apelat poate fi iterativ fără ca numărătoarea lui să
// folosească `iter` (bucla lui e pe un contor), iar corpul unei bucle pe date poate să nu facă niciun flop.
export const depindeDeIter = (c: Cost): boolean => c.laN0.catTimp && !(c.afin && c.peIteratie?.polinom.length === 0)

// Ce ia o serie din numărătoarea unui program; null când numărătoarea nu dă o formulă a costului: nu este un polinom
// în n, sau trecerile depind de date, iar numărul găsit nu este nici costul, nici al celor mai puține treceri.
export function dinCost(c: Cost | EroareCost): Pick<Serie, 'polinom' | 'deLa' | 'par' | 'iteratii' | 'treceri'> | null {
  if (areEroare(c) || !c.flopi || c.laN0.treceri === 'dinDate') return null
  return { polinom: c.flopi.polinom, deLa: c.flopi.deLa, ...(c.flopi.par && { par: c.flopi.par }), iteratii: depindeDeIter(c) ? c.iteratii : undefined, treceri: c.laN0.treceri }
}

// Formulele de cost de pe slide-uri pentru algoritmi care nu sunt în bibliotecă, de pus pe
// același grafic, cu slide-ul fiecăreia și cu ce se scrie sub grafic.
export const FORMULE_CURS: (Serie & { sursa: Extract<Sursa, { doc: 'slide' }>; text: Text })[] = []

const seriiMemo = new Map<string, Serie | null>()

// Seria unui algoritm din bibliotecă, pe regula bibliotecii, cu scalarii exemplului lui.
export function serieBiblioteca(id: string, iter: number): Serie | null {
  const cheie = `${id}:${iter}`
  if (seriiMemo.has(cheie)) return seriiMemo.get(cheie)!
  const a = algoritm(id)
  let rez: Serie | null = null
  if (a) {
    const intrari = Object.fromEntries(a.intrari.map((i) => [i.nume, i.exemplu])) as Intrari
    const s = scalatBiblioteca(a, intrari)
    const c = dinCost(costLaScara(parseaza(a.sursa), s, iter))
    if (c) rez = { id, titlu: a.titlu, nume: a.nume, extrageri: s.extrageri, ...c }
  }
  seriiMemo.set(cheie, rez)
  return rez
}

export const serieCurs = (id: string): Serie | null => FORMULE_CURS.find((f) => f.id === id) ?? null

// ---- de la ce n încolo un algoritm e mai ieftin decât altul

export type Raport =
  // p costă mai puțin decât q la orice n din interval, sau mai mult, sau la fel
  | { fel: 'mereu' | 'niciodata' | 'egal' }
  // p costă mai puțin de la n încolo, sau doar până la n
  | { fel: 'deLa' | 'panaLa'; n: number }

export function maiIeftin(p: Polinom, q: Polinom, nMin = 2, nMax = 1e9): Raport {
  // „mai ieftin” înseamnă strict mai puțin; la egalitate (Strassen la n = 18) nu e mai ieftin
  const maiPutin = (n: number) => evalueaza(p, n) < evalueaza(q, n)
  const puncte = 2000
  const grila = [...new Set(Array.from({ length: puncte + 1 }, (_, k) => Math.round(nMin * (nMax / nMin) ** (k / puncte))))]
  // ultima schimbare pe grilă
  let ultim: [number, number] | null = null
  for (let k = 1; k < grila.length; k++) if (maiPutin(grila[k - 1]) !== maiPutin(grila[k])) ultim = [grila[k - 1], grila[k]]
  if (!ultim) {
    if (maiPutin(nMax)) return { fel: 'mereu' }
    return grila.some((n) => evalueaza(p, n) !== evalueaza(q, n)) ? { fel: 'niciodata' } : { fel: 'egal' }
  }
  let [a, b] = ultim
  while (b - a > 1) {
    const mijloc = Math.floor((a + b) / 2)
    if (maiPutin(mijloc) === maiPutin(b)) b = mijloc
    else a = mijloc
  }
  return maiPutin(b) ? { fel: 'deLa', n: b } : { fel: 'panaLa', n: a }
}

// ---- dimensiuni, timp, memorie

export const DIMENSIUNI_MARI = [10, 100, 1000, 10000, 100000, 1000000]
export const VITEZE = [1e9, 1e10, 1e11, 1e12, 1e13]
// un număr în dublă precizie
export const OCTETI = 8

// "666 667" sub un milion, altfel "6.67·10¹¹"; un număr de flopi este întreg, deci o abatere de
// rotunjire de sub o milionime se îndreaptă
export function fmtMare(x: number): string {
  if (!Number.isFinite(x)) return String(x)
  if (x === 0) return '0'
  const rotund = Math.round(x)
  if (rotund !== 0 && Math.abs(x - rotund) < 1e-6 * Math.abs(rotund)) x = rotund
  const a = Math.abs(x)
  if (a < 1e6) {
    const intreg = Number.isInteger(x) ? x : Number(x.toPrecision(4))
    return intreg.toLocaleString('en-US').replace(/,/g, ' ')
  }
  let e = Math.floor(Math.log10(a))
  let m = Number((a / 10 ** e).toPrecision(3))
  // 9.996 se rotunjește la 10: trece la puterea următoare
  if (m >= 10) {
    m = Number((m / 10).toPrecision(3))
    e++
  }
  const semn = x < 0 ? '−' : ''
  return m === 1 ? `${semn}10${exponent(e)}` : `${semn}${m}·10${exponent(e)}`
}

export type UnitateTimp = 'ns' | 'µs' | 'ms' | 's' | 'min' | 'h' | 'zile' | 'ani'

const scurt = (x: number): string => (x >= 100 ? fmtMare(Math.round(x)) : String(Number(x.toPrecision(3))))

const UNITATI_TIMP: [number, UnitateTimp][] = [
  [1e-9, 'ns'],
  [1e-6, 'µs'],
  [1e-3, 'ms'],
  [1, 's'],
  [60, 'min'],
  [3600, 'h'],
  [86400, 'zile'],
  [365.25 * 86400, 'ani'],
]

// Secundele ca durată citibilă: ns, µs, ms, s, min, ore, zile, ani. O valoare care, rotunjită la
// trei cifre, atinge unitatea următoare (0.9999 s) trece la ea (1 s).
export function fmtTimp(sec: number): { v: string; u: UnitateTimp } {
  if (!Number.isFinite(sec) || sec <= 0) return { v: '0', u: 'ns' }
  let k = 0
  while (k + 1 < UNITATI_TIMP.length && sec >= UNITATI_TIMP[k + 1][0]) k++
  while (k + 1 < UNITATI_TIMP.length && Number((sec / UNITATI_TIMP[k][0]).toPrecision(3)) * UNITATI_TIMP[k][0] >= UNITATI_TIMP[k + 1][0]) k++
  return { v: scurt(sec / UNITATI_TIMP[k][0]), u: UNITATI_TIMP[k][1] }
}

// Octeții ca B, KB, MB, GB, TB, PB, EB (zecimal: 1 MB = 10⁶ B).
export function fmtOcteti(b: number): string {
  const unitati = ['B', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB']
  let k = 0
  while (k < unitati.length - 1 && Number(b.toPrecision(3)) >= 1000) {
    b /= 1000
    k++
  }
  return `${scurt(b)} ${unitati[k]}`
}

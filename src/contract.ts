// Contractul intrărilor: ce cere un algoritm de la fiecare intrare, dacă valorile de acum au ce cere, ce se întâmplă
// fără o ipoteză și ce se poate face în loc; apoi același lucru pe tipuri de matrice (TABEL), pentru toată biblioteca.
// Nimic din ce se întâmplă nu este scris de mână: exemplele, remediile și numerele tabelului ies din rulări. "Garantat"
// iese doar din ipotezele fișei și din `implica` al naturilor, oricâte rulări ar reuși.
import { BIBLIOTECA, algoritm, type Algoritm, type Intrare, type Text } from './biblioteca'
import { enunt, incalcate } from './biblioteca/deduse'
import type { Exemplu, Ipoteza } from './biblioteca/fisa'
import { generator } from './biblioteca/generatoare'
import CELULE from './contract-tabel.json'
import { formateaza } from './i18n'
import { blocaj, incalcaIn, textDinValoare, valoareDinText, type Definitie } from './intrari'
import { urma, type Intrari } from './motor/interpretor'
import { getLimba } from './motor/mesaje'
import { parseaza } from './motor/parser'
import { inEngleza } from './motor/traducere'
import { linii, type Tablou } from './motor/valori'
import { PRAG, verifica } from './motor/verificare'
import { STRUCTURI, esteDeForma, esteMatrice, fataDeUnu, genereaza, implicate, incalca, matriceIteratie, natura, oricare, razaSpectrala, type Abatere, type Natura, type Structura, type Valoare } from './natura'
import { latimiBanda } from './naturi/_comun'
import { definitiiPe, relatii } from './relatii'
import type { Sursa } from './surse'
import { CONTRACT } from './texte/contract'

// ---------------------------------------------------------------- cum se încheie o rulare

export interface Capat {
  // 'altRezultat': ajunge la capăt fără niciun semnal, dar un reziduu din `verifica` trece de prag
  final: Exemplu['final']
  // linia la care se oprește și mesajul motorului, în limba lui
  linie?: number
  mesaj?: string
  flopi: number
}

const programe = new Map<string, ReturnType<typeof parseaza>>()
function programul(alg: Algoritm): ReturnType<typeof parseaza> {
  const sursa = getLimba() === 'en' ? inEngleza(alg.sursa, alg.fisa?.traduceri) : alg.sursa
  if (!programe.has(sursa)) programe.set(sursa, parseaza(sursa))
  return programe.get(sursa)!
}

function ruleaza(alg: Algoritm, valori: Intrari, cifre?: number): Capat & { stare: ReturnType<typeof urma>['stare'] } {
  const rez = urma(programul(alg), valori, { cifre })
  const { flopi, stare } = rez
  const ultim = rez.pasi.at(-1)!
  if (rez.final !== 'gata') return { final: rez.final, linie: ultim.linie, mesaj: rez.eroareText ?? ultim.mesaj, flopi, stare }
  const cade = verifica(alg, valori, stare, rez.scalari, cifre).some((r) => r.fel === 'reziduu' && !(r.valoare <= (r.prag ?? PRAG)))
  return { final: cade ? 'altRezultat' : 'gata', flopi, stare }
}

export function capat(alg: Algoritm, valori: Intrari, cifre?: number): Capat {
  const { stare: _, ...rest } = ruleaza(alg, valori, cifre)
  return rest
}

// ---------------------------------------------------------------- ipotezele, pe valorile de acum

export interface StareIpoteza {
  intrare: string
  ipoteza: Ipoteza
  enunt: Text
  // noțiunea care definește ipoteza
  notiune?: string
  // 'laLimita': în dublă precizie nu se poate hotărî, deci nici respectată, nici încălcată; 'necunoscut': ipoteza are
  // doar text, sau o valoare de care are nevoie nu este scrisă încă
  stare: 'tine' | 'incalcata' | 'laLimita' | 'necunoscut'
  // de ce nu ține, sau de ce nu se poate hotărî
  abatere?: Abatere
  // valoarea nu are forma cerută, deci algoritmul nici nu pornește
  blocheaza?: true
  // raza spectrală a matricei de iterație, la ipoteza despre ea
  rho?: number
  // ce se întâmplă fără ea: exemplele fișei care o încalcă și cum se încheie ele
  fara: { exemplu: Exemplu; capat: Capat }[]
}

const scrisa = (definitii: Definitie[], i: Pick<Intrare, 'nume' | 'tip'>): Valoare | undefined => {
  const d = definitii.find((x) => x.nume.trim() === i.nume && x.tip === i.tip)
  try {
    return d && valoareDinText(d.tip, d.nume, d.text)
  } catch {
    return undefined
  }
}

function starea(h: Ipoteza, i: Intrare, alg: Algoritm, definitii: Definitie[]): Pick<StareIpoteza, 'stare' | 'abatere' | 'blocheaza' | 'rho'> {
  const v = scrisa(definitii, i)
  const depinde = [i.cu ?? [], i.latimi ?? []].flat().filter((x) => typeof x === 'string')
  if (v === undefined || depinde.some((nume) => scrisa(definitii, alg.intrari.find((x) => x.nume === nume)!) === undefined)) return { stare: 'necunoscut' }
  if (h.natura) {
    const a = incalcaIn(h.natura, v, i, definitii)
    return a ? { stare: a.laLimita ? 'laLimita' : 'incalcata', abatere: a, ...(esteDeForma(a.cheie) && { blocheaza: true }) } : { stare: 'tine' }
  }
  // la Jacobi și Gauss-Seidel, singura condiție de convergență scrisă doar ca text este cea despre raza spectrală
  if (!h.suficienta || !i.garantie || !esteMatrice(v) || v.length !== v[0].length || v.some((l, k) => l[k] === 0)) return { stare: 'necunoscut' }
  const rho = razaSpectrala(matriceIteratie(v, i.garantie === 'dominanta' ? 'jacobi' : 'gs'))
  return { stare: (['tine', 'laLimita', 'incalcata'] as const)[fataDeUnu(rho) + 1], rho }
}

// Exemplele care încalcă ipoteza `h`. La o condiție suficientă, cele care nu o au, dar respectă tot ce se cere: pe ele
// se vede că fără ea algoritmul poate reuși sau nu. Rulările lor nu depind de ce este scris, deci se fac o dată.
const cazuri = new Map<string, StareIpoteza['fara']>()
function faraIpoteza(h: Ipoteza, i: Intrare, alg: Algoritm, cheie: string): StareIpoteza['fara'] {
  const f = alg.fisa!
  const oArata = (e: Exemplu) => {
    const rupte = incalcate(f, e.valori, natura)
    return h.suficienta ? !rupte.length && starea(h, i, alg, definitiiPe(alg, e.valori)).stare === 'incalcata' : rupte.some((x) => x.ipoteza === h)
  }
  if (!cazuri.has(cheie)) cazuri.set(cheie, f.exemple.filter(oArata).map((exemplu) => ({ exemplu, capat: capat(alg, exemplu.valori, exemplu.cifre) })))
  return cazuri.get(cheie)!
}

// Fiecare ipoteză a fiecărei intrări, cerută sau suficientă, cu starea ei pe valorile scrise.
export function starileIpotezelor(alg: Algoritm, definitii: Definitie[]): StareIpoteza[] {
  return (alg.fisa?.intrari ?? []).flatMap(({ nume, ipoteze }) => {
    const i = alg.intrari.find((x) => x.nume === nume)!
    return (ipoteze ?? []).map((h, k) => ({
      intrare: nume,
      ipoteza: h,
      enunt: enunt(h, natura),
      notiune: natura(h.natura)?.notiune,
      ...starea(h, i, alg, definitii),
      fara: faraIpoteza(h, i, alg, `${alg.id}/${nume}/${k}/${getLimba()}`),
    }))
  })
}

// ---------------------------------------------------------------- tabelul "algoritm pe tip de matrice"

// matricea despre care vorbește tabelul: prima intrare matrice; fără ea, algoritmul nu are rând
export const principala = <I extends { tip: string }>(intrari: I[]): I | undefined => intrari.find((i) => i.tip === 'matrice')
// Algoritmul primește matricea problemei. Când o dau alte intrări (`matrice` din fișă) sau când a primit-o alt algoritm, din
// ieșirile căruia se pornește (`vineDin`), prima intrare matrice este altceva (factorul lui Cholesky, U din descompunere, ce
// lasă QR), deci nu spune nimic despre un tip.
export function primesteMatricea(a: Algoritm): boolean {
  const M = principala(a.intrari)
  return !!M && !M.vineDin && !a.fisa?.matrice
}

// O ipoteză cerută, sau condiția suficientă a unei metode iterative, pe care o are sigur orice matrice a tipului.
export interface Temei {
  natura: Natura
  // naturile dintre tip și ea; niciuna când este chiar tipul sau când implicația este scrisă la el
  prin: Natura[]
  // teorema care dă implicația; lipsa: decurge din definiție
  sursa?: Sursa
  // ipoteza despre bandă: lățimile se citesc din matrice, deci orice matrice o are
  citita?: true
  // condiția suficientă de convergență, nu o ipoteză cerută
  suficienta?: true
}

// Temeiurile pentru care `alg` merge pe orice matrice de tipul `tip`, când celelalte intrări respectă ce li se cere;
// null când din fișă și din naturi nu urmează. O ipoteză scrisă doar ca text nu urmează din niciun tip. La o metodă
// iterativă ipotezele cerute nu ajung, ele spun doar când se poate calcula o iterație: trebuie și o condiție suficientă.
export function garantie(alg: Algoritm, tip: Structura): Temei[] | null {
  const i = principala(alg.fisa?.intrari ?? [])
  if (!i || !primesteMatricea(alg)) return null
  const are = implicate(tip)
  const temei = ({ natura: id }: Ipoteza): Temei | null => {
    if (id === 'banda' && i.latimi) {
      // o lățime dată ca 0, nu citită, cere ca partea aceea să fie nulă la orice matrice a tipului
      const fixe = [i.latimi[0] === 0 && 'superior', i.latimi[1] === 0 && 'inferior'].filter((x) => x !== false)
      return fixe.every((x) => are.has(x)) ? { natura: id, prin: [], citita: true } : null
    }
    const drum = id && are.get(id)
    return id && drum ? { natura: id, prin: drum.prin, ...(drum.sursa && { sursa: drum.sursa }) } : null
  }
  const cerute = (i.ipoteze ?? []).filter((h) => !h.suficienta).map(temei)
  if (!cerute.every((t) => t !== null)) return null
  if (alg.fel === 'direct') return cerute
  const suficienta = (i.ipoteze ?? []).filter((h) => h.suficienta).map(temei).find((t) => t !== null)
  return suficienta ? [...cerute, { ...suficienta, suficienta: true }] : null
}

export interface Masura {
  // pe câte matrice s-a încercat, câte rulări ajung la capăt și câte dintre ele dau și rezultatul promis. La o metodă
  // iterativă garantată, cu o limită foarte mare de iterații, iar `inLimita` spune câte ajung în cea din exemplul fișei.
  rulate: number
  laCapat: number
  trec: number
  inLimita?: number
  // mărimea matricelor, când nu sunt pătrate, de ordinul tabelului
  forma?: [number, number]
  // câte dintre matrice sunt la limita unei ipoteze cerute, deci nu se știe dacă o au; lipsa: niciuna
  laLimita?: number
  // la un algoritm direct, cei mai mulți flopi ai unei rulări care a dat rezultatul promis
  flopi?: number
  // prima încercare care nu a dat rezultatul promis, gata de încărcat
  prima?: { valori: Intrari; final: Exclude<Capat['final'], 'gata'>; linie?: number }
}

export type VerdictTip =
  | ({ fel: 'garantat'; temei: Temei[] } & Masura)
  | ({ fel: 'incercat' } & Masura)
  | { fel: 'nuPorneste'; intrare: string; abatere: Abatere }
  // algoritmul sau tipul este mai nou decât fișierul tabelului; scriptul îl calculează la următoarea rulare
  | { fel: 'necalculat' }
// algoritm, apoi tipul din meniu
export type TabelTipuri = Record<string, Record<Structura, VerdictTip>>

export interface OptiuniTabel {
  rulate: number
  samanta: number
  ordin: number
}

// Intrările lui `alg` cu matricea A: lățimile benzii se citesc din ea, ce este în `date` și se potrivește rămâne, un
// scalar are valoarea din exemplu, iar un vector sau altă matrice se generează cu natura cerută. `fel` alege între
// valorile care au doar definiția naturii și cele ale butonului "aleator", cu care o metodă iterativă pornește din 0.
function cuMatricea(alg: Algoritm, A: number[][], rnd: () => number, fel: 'oricare' | 'genereaza', date: Intrari = {}): Intrari {
  const M = principala(alg.intrari)!
  const latimi = latimiBanda(A)
  const v: Intrari = { [M.nume]: A, ...Object.fromEntries((M.latimi ?? []).flatMap((x, k) => (typeof x === 'string' ? [[x, latimi[k]]] : []))) }
  for (const i of alg.intrari) {
    if (i.nume in v) continue
    // dimensiunea luată de la altă intrare; fără ea, câte coloane are A
    const [deLa, dim] = i.dimensiune ?? [M.nume, 'coloane']
    const sursa = v[deLa] as number[] | number[][]
    const cat = dim === 'coloane' ? (sursa as number[][])[0].length : sursa.length
    const data = date[i.nume]
    if (i.tip === 'scalar' ? typeof data === 'number' : Array.isArray(data) && Array.isArray(data[0]) === (i.tip === 'matrice') && data.length === cat) v[i.nume] = data
    else if (i.tip === 'scalar') v[i.nume] = i.exemplu
    else if (fel === 'genereaza' && i.nume === alg.ecuatie?.x) v[i.nume] = Array<number>(cat).fill(0)
    else {
      const [cu, ...siCu] = [i.cu ?? []].flat().map((nume) => v[nume])
      const forma: [number, number] = [cat, i.tip === 'matrice' ? cat : 1]
      v[i.nume] = fel === 'oricare' && i.natura ? oricare(i.natura, forma, rnd, { cu: [cu, ...siCu] }) : genereaza({ tip: i.tip, natura: i.aleator ?? i.natura, forma, cu, siCu }, rnd)
    }
  }
  return v
}

// cel mult atâtea iterații la o metodă pentru care o teoremă promite convergența
const MULTE = 100_000

// Rularea dusă mai departe de unde s-a oprit la limita de iterații: ieșirile care sunt și intrări (aproximarea x) devin
// noua pornire. Este aceeași rulare ca una cu limita mai mare, fără o urmă de sute de mii de pași în memorie.
function panaConverge(alg: Algoritm, valori: Intrari, r: ReturnType<typeof ruleaza>): Capat {
  const limita = valori[alg.intrari.find((i) => i.natura === 'iteratii')!.nume] as number
  let v = valori
  for (let facute = limita; r.final === 'stop' && facute < MULTE; facute += limita) {
    const ajunsa = (t: Tablou) => (t.tip === 'matrice' ? linii(t) : [...t.d])
    v = { ...v, ...Object.fromEntries(alg.iesiri.filter((nume) => nume in v).map((nume) => [nume, ajunsa(r.stare[nume])])) }
    r = ruleaza(alg, v)
  }
  return r
}

// Mărimea cu care se încearcă un tip: pătrată, în afară de cel oarecare, care ia forma cerută de algoritm (m > n la
// cele mai mici pătrate). O matrice pătrată de altă formă decât cea cerută nu pornește.
function formaPentru(alg: Algoritm, tip: Structura, n: number): [number, number] {
  const merge = (forma: [number, number]) => !blocaj(definitiiPe(alg, cuMatricea(alg, oricare(tip, forma, generator(0)) as number[][], generator(0), 'oricare')), alg.intrari)
  const forme: [number, number][] = [[n, n], [n + 1, n], [n, n + 1]]
  return natura(tip)?.patrata ? forme[0] : (forme.find(merge) ?? forme[0])
}

// felul unei celule vine din temeiuri, nu din câte încercări au reușit
function cuFelul(alg: Algoritm, tip: Structura, m: Masura): Extract<VerdictTip, Masura> {
  const temei = garantie(alg, tip)
  return temei ? { fel: 'garantat', temei, ...m } : { fel: 'incercat', ...m }
}

// O celulă a tabelului. O cheamă scriptul pentru toate și testul pentru câteva: aceeași sămânță dă aceleași matrice.
export function verdict(alg: Algoritm, tip: Structura, o: OptiuniTabel): Exclude<VerdictTip, { fel: 'necalculat' }> {
  const rnd = generator(o.samanta)
  const forma = formaPentru(alg, tip, o.ordin)
  const cerute = (principala(alg.fisa?.intrari ?? [])?.ipoteze ?? []).flatMap((h) => (h.suficienta ? [] : (h.natura ?? [])))
  const m: Masura = { rulate: o.rulate, laCapat: 0, trec: 0, ...(forma[0] !== forma[1] && { forma }) }
  if (alg.fel === 'iterativ' && garantie(alg, tip)) m.inLimita = 0
  for (let k = 0; k < o.rulate; k++) {
    const A = oricare(tip, forma, rnd) as number[][]
    const valori = cuMatricea(alg, A, rnd, 'oricare')
    const b = k === 0 && blocaj(definitiiPe(alg, valori), alg.intrari)
    if (b) return { fel: 'nuPorneste', intrare: b.nume, abatere: b.abatere }
    if (cerute.some((id) => incalca(id, A)?.laLimita)) m.laLimita = (m.laLimita ?? 0) + 1
    const inLimita = ruleaza(alg, valori)
    if (m.inLimita !== undefined && inLimita.final === 'gata') m.inLimita++
    const r = m.inLimita === undefined ? inLimita : panaConverge(alg, valori, inLimita)
    if (r.final === 'gata' || r.final === 'altRezultat') m.laCapat++
    if (r.final === 'gata') {
      m.trec++
      if (alg.fel === 'direct') m.flopi = Math.max(m.flopi ?? 0, r.flopi)
    } else m.prima ??= { valori, final: r.final, ...(r.linie && { linie: r.linie }) }
  }
  return cuFelul(alg, tip, m)
}

// Numerele tabelului, scrise de scripts/contract.mjs: `optiuni` sunt cele cu care s-au făcut rulările, iar `suma` este a
// celulelor, ca o schimbare de mână să se vadă. Temeiurile nu sunt în fișier: ies din fișe și din naturi.
type Scrisa = Masura | Extract<VerdictTip, { fel: 'nuPorneste' }>
const SCRIS = CELULE as unknown as { optiuni: { samanta: number; ordin: number; rulate: Record<Algoritm['fel'], number> }; suma: string; celule: Record<string, Record<Structura, Scrisa>> }
export const OPTIUNI = SCRIS.optiuni

// FNV-1a pe 32 de biți
export function sumaCelulelor(celule: unknown): string {
  let h = 0x811c9dc5
  for (const c of JSON.stringify(celule)) h = Math.imul(h ^ c.codePointAt(0)!, 0x01000193) >>> 0
  return h.toString(16)
}

// Toți algoritmii care primesc matricea problemei, pe toate tipurile din meniu. O celulă care nu este în fișier este 'necalculat',
// deci un algoritm nou nu cere nicio schimbare aici sau în fișier.
export const tabelDin = (celule: Record<string, Record<Structura, Scrisa>>): TabelTipuri =>
  Object.fromEntries(
    BIBLIOTECA.filter(primesteMatricea).map((a) => [
      a.id,
      Object.fromEntries(
        STRUCTURI.map((tip): [Structura, VerdictTip] => {
          const c = celule[a.id]?.[tip]
          return [tip, !c ? { fel: 'necalculat' } : 'abatere' in c ? c : cuFelul(a, tip, c)]
        }),
      ),
    ]),
  )
export const TABEL = tabelDin(SCRIS.celule)

// variantele lui `id` pentru o matrice cu structură
const variante = (id: string): Algoritm[] => relatii(id).flatMap((r) => (r.fel === 'structura' && r.inversa ? [r.alg] : []))

// Cea mai ieftină variantă a lui `id` pe un tip, dacă este mai ieftină decât el: orice matrice a tipului are zerourile și
// simetria cerute de ea, a dat rezultatul promis cel puțin de atâtea ori ca `id`, iar cei mai mulți flopi ai ei sunt mai
// puțini decât ai lui.
export function maiIeftin(id: string, tip: Structura): string | undefined {
  const masura = (a: string): Partial<Masura> => {
    const v = TABEL[a]?.[tip]
    return v?.fel === 'garantat' || v?.fel === 'incercat' ? v : {}
  }
  const { flopi = 0, trec = 0 } = masura(id)
  // un tipar de zerouri este o natură care implică banda; de la una care implică simetria, tipul trebuie să aibă simetria
  const are = implicate(tip)
  const areTiparul = (a: Algoritm) =>
    (principala(a.fisa?.intrari ?? [])?.ipoteze ?? []).every(({ natura: h }) => !h || ((!implicate(h).has('banda') || are.has(h)) && (!implicate(h).has('simetrica') || are.has('simetrica'))))
  return variante(id)
    .filter((a) => masura(a.id).trec! >= trec && masura(a.id).flopi! < flopi && areTiparul(a))
    .sort((a, b) => masura(a.id).flopi! - masura(b.id).flopi!)[0]?.id
}

// ---------------------------------------------------------------- ce se poate face în loc

export interface Remediu {
  text: Text
  // alt algoritm, cu intrările lui luate din cele scrise, sau aceleași intrări, cu una reparată
  duce: { algoritm: string; intrari: Intrari } | { definitii: Definitie[] }
}

const TEXT = (cheie: keyof typeof CONTRACT, ro: (string | number)[], en = ro): Text => ({ ro: formateaza('ro', CONTRACT[cheie].ro, ...ro), en: formateaza('en', CONTRACT[cheie].en, ...en) })

// toate valorile scrise; null cât timp una nu este o valoare
function valorile(alg: Algoritm, definitii: Definitie[]): Intrari | null {
  const v = alg.intrari.map((i) => [i.nume, scrisa(definitii, i)] as const)
  return v.some(([, x]) => x === undefined) ? null : (Object.fromEntries(v) as Intrari)
}
const reuseste = (alg: Algoritm, v: Intrari, cifre?: number): boolean => !blocaj(definitiiPe(alg, v), alg.intrari) && capat(alg, v, cifre).final === 'gata'

// Ce duce la rezultatul promis când `alg` nu ajunge la el pe intrările scrise: o reparare a intrării care încalcă o
// ipoteză, sau o rudă pentru aceeași problemă. Fiecare este încercată aici, iar una care se oprește sau dă alt rezultat
// nu se oferă; lista goală spune și că algoritmul reușește, și că nu s-a găsit nimic. `cifre` este precizia aleasă în
// pagină: un remediu care merge în dublă precizie se poate opri cu 3 cifre.
export function remedii(alg: Algoritm, definitii: Definitie[], cifre?: number): Remediu[] {
  const v = valorile(alg, definitii)
  if (!v || reuseste(alg, v, cifre)) return []
  const reparate = starileIpotezelor(alg, definitii).flatMap(({ stare, ipoteza, intrare }): Remediu[] => {
    const repara = stare === 'incalcata' ? natura(ipoteza.natura)?.repara : undefined
    if (!repara) return []
    const i = alg.intrari.find((x) => x.nume === intrare)!
    const latimi = i.latimi?.map((x) => (typeof x === 'number' ? x : v[x])) as [number, number] | undefined
    const noua = (repara.aplica as (x: Valoare, l: { cu: []; latimi?: [number, number] }) => Valoare)(v[intrare], { cu: [], latimi })
    // tipul ales din meniu nu mai este neapărat al matricei reparate
    const noi = definitii.map((d): Definitie => (d.nume.trim() === intrare ? { nume: d.nume, tip: d.tip, text: textDinValoare(noua) } : d))
    return reuseste(alg, { ...v, [intrare]: noua }, cifre) ? [{ text: TEXT('repara', [intrare, repara.text.ro], [intrare, repara.text.en]), duce: { definitii: noi } }] : []
  })
  // două ipoteze se pot repara cu aceeași schimbare
  const diferite = reparate.filter((r, k) => reparate.findIndex((x) => JSON.stringify(x.duce) === JSON.stringify(r.duce)) === k)
  return [
    ...diferite,
    // 'continua' pornește de la ieșirile celuilalt, deci rezolvă altă problemă
    ...relatii(alg.id).flatMap(({ alg: ruda, fel, intrari }): Remediu[] => {
      const ale = fel === 'continua' ? null : intrari(v)
      return ale && reuseste(ruda, ale, cifre) ? [{ text: TEXT('altAlgoritm', [ruda.nume.ro], [ruda.nume.en]), duce: { algoritm: ruda.id, intrari: ale } }] : []
    }),
  ]
}

// ---------------------------------------------------------------- "merge pe matricea mea"

export interface Potrivire {
  id: string
  // 'merge': tot ce se cere este respectat, iar rularea dă rezultatul promis; la o metodă iterativă, și cu o condiție
  // suficientă. 'faraGarantie': rularea îl dă, dar nu urma din ipoteze. 'laLimita': în dublă precizie nu se poate hotărî
  // dacă o ipoteză este respectată. 'ipotezaIncalcata' și 'nuAjunge': rularea nu îl dă, cu sau fără o ipoteză încălcată.
  // 'nuPorneste': matricea nu are forma cerută sau algoritmul nu primește matricea problemei.
  fel: 'merge' | 'faraGarantie' | 'laLimita' | 'ipotezaIncalcata' | 'nuAjunge' | 'nuPorneste'
  // ipoteza încălcată sau la limită, ori forma nepotrivită
  intrare?: string
  abatere?: Abatere
  // când algoritmul nu primește matricea problemei: care este și ce intrări o dau, sau ce algoritm a dat intrarea matrice
  matrice?: Text
  // rularea făcută: intrările ei, numele celor alese de aplicație și cum s-a încheiat
  intrari?: Intrari
  alese?: string[]
  capat?: Capat
  // cea mai ieftină variantă pentru structura matricei, dacă merge și ea și face mai puțini flopi
  maiIeftin?: string
}

function potrivire(alg: Algoritm, A: number[][], date: Intrari, cifre?: number): Potrivire {
  const { id } = alg
  const M = principala(alg.intrari)
  if (!M || !primesteMatricea(alg)) {
    const dinAltul = M?.vineDin && algoritm(M.vineDin.algoritm)!.nume
    return { id, fel: 'nuPorneste', matrice: alg.fisa?.matrice?.text ?? (dinAltul && TEXT('iesirea', [M.nume, dinAltul.ro], [M.nume, dinAltul.en])) }
  }
  const intrari = cuMatricea(alg, A, generator(1), 'genereaza', date)
  const definitii = definitiiPe(alg, intrari)
  const b = blocaj(definitii, alg.intrari)
  if (b) return { id, fel: 'nuPorneste', intrare: b.nume, abatere: b.abatere }
  const stari = starileIpotezelor(alg, definitii)
  const cerute = stari.filter((s) => !s.ipoteza.suficienta)
  const rea = cerute.find((s) => s.stare === 'incalcata') ?? cerute.find((s) => s.stare === 'laLimita')
  const c = capat(alg, intrari, cifre)
  const gata = c.final === 'gata'
  const sigur = cerute.every((s) => s.stare === 'tine') && (alg.fel === 'direct' || stari.some((s) => s.ipoteza.suficienta && s.stare === 'tine'))
  const fel = rea?.stare === 'laLimita' ? 'laLimita' : gata ? (sigur ? 'merge' : 'faraGarantie') : rea ? 'ipotezaIncalcata' : 'nuAjunge'
  const alese = alg.intrari.flatMap((i) => (i === M || intrari[i.nume] === date[i.nume] ? [] : [i.nume]))
  return { id, fel, ...(rea && { intrare: rea.intrare, abatere: rea.abatere }), intrari, alese, capat: c }
}

// Pentru fiecare algoritm din bibliotecă, ce iese pe prima matrice scrisă, câte unul la fiecare pas, ca pagina să
// răspundă între rulări. Intrările cu același nume și de aceeași mărime se iau din cele scrise; lățimile benzii se citesc
// din matrice, iar restul se aleg aici și sunt numite în `alese`. Fără o matrice scrisă nu este nimic de spus.
export function* potriviri(definitii: Definitie[], cifre?: number): Generator<Potrivire> {
  const valori = definitii.map((d) => [d.nume.trim(), scrisa([d], { nume: d.nume.trim(), tip: d.tip })] as const).filter(([, v]) => v !== undefined)
  const prima = valori.find(([, v]) => esteMatrice(v))
  if (!prima) return
  const A = prima[1] as number[][]
  const date = Object.fromEntries(valori.filter((x) => x !== prima)) as Intrari
  for (const alg of BIBLIOTECA) {
    const p = potrivire(alg, A, date, cifre)
    const ieftine = p.fel === 'merge' ? variante(alg.id).map((a) => potrivire(a, A, date, cifre)).filter((v) => v.fel === 'merge' && v.capat!.flopi < p.capat!.flopi) : []
    const [ieftina] = ieftine.sort((v, w) => v.capat!.flopi - w.capat!.flopi)
    yield ieftina ? { ...p, maiIeftin: ieftina.id } : p
  }
}

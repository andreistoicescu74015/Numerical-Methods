// Bateria de teste a unui algoritm din biblioteca, cu rezultate structurate: ce s-a verificat, pe
// cate cazuri, cea mai rea valoare si pragul ei. Are doua parti. Pe intrari aleatoare cu natura
// declarata (cele ale butonului "aleator", la mai multe marimi): natura e respectata, dimensiunile
// se pastreaza, rularea se termina, identitatile din `verifica` au reziduul sub prag, iar flopii
// numarati se pun langa `estimare`. Pe intrarile de masurat costul din `teste.cost`, la n = 12 si
// n = 24: estimarea se apropie de flopii numarati, abaterea scade cand n creste, iar ordinul masurat
// este cel declarat. Samanta e fixa, deci un caz picat pica la fel si a doua oara. Testele din
// tests/natura.test.ts si tests/cost.test.ts o ruleaza pentru fiecare algoritm; aplicatia o poate
// rula si ea, pentru algoritmul curent.
import { marimiDin, type Algoritm, type FormeTest, type Text } from './biblioteca'
import { generator } from './biblioteca/generatoare'
import { nrIteratii } from './comparatie'
import { abatere, aleatoare, forma, intrariDinDefinitii, textDinValoare, type Definitie } from './intrari'
import { urma, type Rezultat } from './motor/interpretor'
import { parseaza } from './motor/parser'
import { PRAG, verifica } from './motor/verificare'

// samanta si numarul de runde pe fiecare forma, cand nu se dau altele
export const SAMANTA = 2026
export const RUNDE = 40
// marimile la care se masoara costul si cele la care o formula exacta trebuie sa coincida cu numaratoarea
export const N_MIC = 12
export const N_MARE = 24
export const N_EXACT = [1, 2, 3, 7, 12]
// la n = 24 termenul dominant explica cel putin 88% din cost; la dublarea lui n abaterea scade la
// cel mult 70%; ordinul masurat este la cel mult 0.3 de cel declarat
export const PRAG_ABATERE = 0.12
export const PRAG_SCADERE = 0.7
export const PRAG_ORDIN = 0.3

export type FelRand = 'natura' | 'forma' | 'terminare' | 'reziduu' | 'flopi' | 'costExact' | 'costAproape' | 'costScade' | 'costOrdin'

export interface RandTeste {
  fel: FelRand
  // ce s-a verificat
  text: Text
  // pe cate cazuri
  cazuri: number
  // cate nu au trecut
  picate: number
  // cea mai rea valoare masurata, cand verificarea are una: reziduul, abaterea relativa, ordinul
  valoare?: number
  // pragul ei: valoare ≤ prag la reziduuri si la formulele exacte, valoare < prag la cost, intre cele
  // doua margini la ordin; lipsa: valoarea e doar de aratat
  prag?: number | [number, number]
  trece: boolean
  // primul caz care nu a trecut
  primul?: string
}

// Costul masurat la marimea n.
export interface Masurat {
  n: number
  final: Rezultat['final']
  eroare?: string
  flopi: number
  // formula din `estimare`, pentru intrarile rulate, iteratiile facute si scalarii de la sfarsit
  estimat: number
  // de cate ori s-a executat corpul primei bucle "cat timp"
  iteratii: number
}

export interface RaportTeste {
  id: string
  randuri: RandTeste[]
  // masuratorile de cost facute, in ordinea lui n
  masurari: Masurat[]
  trece: boolean
}

export interface OptiuniTeste {
  // samanta intrarilor aleatoare; costul se masoara mereu pe intrarile cu samanta n
  samanta?: number
  // de cate ori se apasa "aleator" pe fiecare forma
  runde?: number
  // partile bateriei; lipsa: amandoua
  parti?: ('natura' | 'cost')[]
}

// toate matricele n x n, toti vectorii de lungime n
export const formePatrate = (alg: Algoritm, n: number): FormeTest => Object.fromEntries(alg.intrari.filter((i) => i.tip !== 'scalar').map((i) => [i.nume, i.tip === 'matrice' ? [n, n] : [n, 1]]))

// formele pe care se incearca algoritmul: cele declarate, altfel patrate cu n = 2 : 5
export const formeDeTest = (alg: Algoritm): FormeTest[] => alg.teste.forme ?? [2, 3, 4, 5].map((n) => formePatrate(alg, n))

// Definitii cu formele date si zerouri in loc de valori. Latimile unei benzi (scalarii numiti in
// `latimi` al altei intrari) pornesc de la valorile din exemplu: matricea se genereaza inaintea lor,
// iar cu latimi 0 ar iesi diagonala si ar ramane asa, fiindca o matrice diagonala incape in orice banda.
function goale(alg: Algoritm, forme: FormeTest): Definitie[] {
  const latimi = new Set(alg.intrari.flatMap((i) => i.latimi ?? []))
  return alg.intrari.map((i) => {
    const [m, n] = forme[i.nume] ?? [1, 1]
    const text = i.tip === 'scalar' ? (latimi.has(i.nume) ? textDinValoare(i.exemplu) : '0') : i.tip === 'vector' ? Array(m).fill(0).join(' ') : Array.from({ length: m }, () => Array(n).fill(0).join(' ')).join('\n')
    return { nume: i.nume, tip: i.tip, text }
  })
}

// "aleator" apasat pe rand la fiecare intrare, in ordinea din biblioteca
export function toateAleatoare(alg: Algoritm, forme: FormeTest, rnd: () => number): Definitie[] {
  let defs = goale(alg, forme)
  alg.intrari.forEach((_, k) => {
    defs = aleatoare(defs, k, alg.intrari, rnd)
  })
  return defs
}

const abatereRelativa = (flopi: number, estimat: number): number => (estimat === 0 ? (flopi === 0 ? 0 : Infinity) : Math.abs(flopi / estimat - 1))

// Algoritmul rulat pe intrarile de masurat costul, de marime n, generate cu samanta n.
export function masoara(alg: Algoritm, n: number): Masurat {
  const intrari = alg.teste.cost.intrari(n, generator(n))
  const rez = urma(parseaza(alg.sursa), intrari, { maxPasi: 2_000_000 })
  const iteratii = nrIteratii(rez)
  return { n, final: rez.final, eroare: rez.eroare, flopi: rez.flopi, estimat: alg.estimare(marimiDin(intrari, iteratii, rez.scalari)), iteratii }
}

// Un rand care aduna cazuri: numara, tine minte primul caz picat si cea mai rea valoare. Cu prag pe
// fiecare caz (toleranta rularii), cel mai rau caz este cel cu raportul valoare / prag cel mai mare.
function rand(fel: FelRand, text: Text) {
  const r: RandTeste = { fel, text, cazuri: 0, picate: 0, trece: true }
  let celMaiRau = -1
  return {
    r,
    caz(trece: boolean, unde: string, valoare?: number, prag?: number) {
      r.cazuri++
      if (!trece) {
        r.picate++
        r.trece = false
        r.primul ??= unde
      }
      if (valoare === undefined) return
      const cat = prag === undefined ? valoare : valoare <= prag ? (prag > 0 ? valoare / prag : 0) : Infinity
      // un NaN este cel mai rau caz
      if (r.valoare === undefined || Number.isNaN(cat) || cat > celMaiRau) {
        celMaiRau = Number.isNaN(cat) ? Infinity : cat
        r.valoare = valoare
        if (prag !== undefined) r.prag = prag
      }
    },
  }
}

function peIntrariAleatoare(alg: Algoritm, samanta: number, runde: number): RandTeste[] {
  const rnd = generator(samanta)
  const program = parseaza(alg.sursa)
  const natura = rand('natura', { ro: 'intrările generate de „aleator” au natura cerută', en: 'the inputs generated by "random" have the required nature' })
  const forme = rand('forma', { ro: 'dimensiunile cerute se păstrează', en: 'the requested sizes are kept' })
  const terminare = rand('terminare', alg.teste.stopAdmis ? { ro: 'rularea se termină, sau se oprește cu mesajul algoritmului', en: 'the run finishes, or stops with the message of the algorithm' } : { ro: 'rularea se termină', en: 'the run finishes' })
  const exact = !!alg.teste.cost.exact
  const flopi = rand('flopi', exact ? { ro: 'flopii numărați sunt exact formula de cost', en: 'the counted flops are exactly the cost formula' } : { ro: 'abaterea relativă a flopilor numărați față de formula de cost (termenul dominant)', en: 'the relative deviation of the counted flops from the cost formula (the dominant term)' })
  const reziduuri = new Map<string, ReturnType<typeof rand>>()
  for (const f of formeDeTest(alg)) {
    for (let runda = 0; runda < runde; runda++) {
      const defs = toateAleatoare(alg, f, rnd)
      const unde = `${alg.id} ${JSON.stringify(defs.map((d) => d.text))}`
      natura.caz(defs.every((_, k) => abatere(defs, k, alg.intrari) === null), unde)
      forme.caz(defs.every((d) => !f[d.nume] || (forma(d)[0] === f[d.nume][0] && forma(d)[1] === f[d.nume][1])), unde)
      const intrari = intrariDinDefinitii(defs)
      // aceeasi limita de pasi ca in aplicatie
      const rez = urma(program, intrari)
      if (rez.final !== 'gata') {
        terminare.caz(!!alg.teste.stopAdmis && rez.final === 'stop', `${unde}: ${rez.eroare ?? rez.pasi.at(-1)?.mesaj ?? ''}`)
        continue
      }
      terminare.caz(true, unde)
      for (const v of verifica(alg, intrari, rez.stare, rez.scalari)) {
        if (v.fel !== 'reziduu') continue
        let r = reziduuri.get(v.text.ro)
        if (!r) reziduuri.set(v.text.ro, (r = rand('reziduu', v.text)))
        const prag = v.prag ?? PRAG
        r.caz(v.valoare <= prag, `${unde}: ${v.text.ro}`, v.valoare, prag)
      }
      const estimat = alg.estimare(marimiDin(intrari, nrIteratii(rez), rez.scalari))
      const ab = abatereRelativa(rez.flopi, estimat)
      if (exact) flopi.caz(rez.flopi === estimat, `${unde}: ${rez.flopi} ≠ ${estimat}`, ab, 0)
      else flopi.caz(true, unde, ab)
    }
  }
  return [natura.r, forme.r, terminare.r, ...[...reziduuri.values()].map((x) => x.r), flopi.r]
}

function peCost(alg: Algoritm): { randuri: RandTeste[]; masurari: Masurat[] } {
  const { ordin, exact } = alg.teste.cost
  const masurari = new Map<number, Masurat>()
  const la = (n: number): Masurat => {
    let m = masurari.get(n)
    if (!m) masurari.set(n, (m = masoara(alg, n)))
    return m
  }
  const randuri: RandTeste[] = []
  const unde = (m: Masurat) => `${alg.id}, n = ${m.n}: ${m.final === 'gata' ? `${m.flopi} numărați, ${Math.round(m.estimat)} estimați` : (m.eroare ?? m.final)}`
  if (exact) {
    const r = rand('costExact', { ro: 'formula de cost este exactă: coincide cu flopii numărați', en: 'the cost formula is exact: it equals the counted flops' })
    for (const n of N_EXACT) {
      // o rulare oprita nu are costul formulei: MPI la n = 1 se opreste mereu, y fiind chiar vectorul propriu
      if (alg.teste.stopAdmis && la(n).final === 'stop') continue
      r.caz(la(n).final === 'gata' && la(n).flopi === la(n).estimat, unde(la(n)), abatereRelativa(la(n).flopi, la(n).estimat), 0)
    }
    randuri.push(r.r)
  }
  const mic = la(N_MIC)
  const mare = la(N_MARE)
  const terminate = mic.final === 'gata' && mare.final === 'gata'
  const neterminat = mic.final === 'gata' ? mare : mic
  const abMic = abatereRelativa(mic.flopi, mic.estimat)
  const abMare = abatereRelativa(mare.flopi, mare.estimat)
  const un = (fel: FelRand, text: Text, valoare: number, prag: number | [number, number], bun: boolean): RandTeste => {
    const trece = terminate && bun
    return { fel, text, cazuri: 1, picate: trece ? 0 : 1, valoare, prag, trece, ...(trece ? {} : { primul: unde(terminate ? mare : neterminat) }) }
  }
  randuri.push(un('costAproape', { ro: `la n = ${N_MARE}, abaterea relativă a flopilor numărați față de formula de cost`, en: `at n = ${N_MARE}, the relative deviation of the counted flops from the cost formula` }, abMare, PRAG_ABATERE, abMare < PRAG_ABATERE))
  // termenii lasati deoparte au un ordin mai mic: la dublarea lui n, abaterea scade
  if (abMic > 0) randuri.push(un('costScade', { ro: `abaterea la n = ${N_MARE}, față de ${PRAG_SCADERE} din abaterea la n = ${N_MIC}`, en: `the deviation at n = ${N_MARE}, against ${PRAG_SCADERE} of the deviation at n = ${N_MIC}` }, abMare, PRAG_SCADERE * abMic, abMare < PRAG_SCADERE * abMic))
  // la metodele iterative ordinul este al unei iteratii
  const peIteratie = (x: Masurat) => x.flopi / Math.max(x.iteratii, 1)
  // un cost care nu creste are ordinul 0, si cand este nul: 0/0 nu ar da nimic
  const masurat = peIteratie(mic) === peIteratie(mare) ? 0 : Math.log2(peIteratie(mare) / peIteratie(mic))
  randuri.push(un('costOrdin', { ro: `ordinul măsurat prin dublarea lui n, față de ${ordin}`, en: `the order measured by doubling n, against ${ordin}` }, masurat, [ordin - PRAG_ORDIN, ordin + PRAG_ORDIN], masurat > ordin - PRAG_ORDIN && masurat < ordin + PRAG_ORDIN))
  return { randuri, masurari: [...masurari.values()].sort((a, b) => a.n - b.n) }
}

export function testeaza(alg: Algoritm, optiuni: OptiuniTeste = {}): RaportTeste {
  const parti = optiuni.parti ?? ['natura', 'cost']
  const randuri: RandTeste[] = []
  let masurari: Masurat[] = []
  if (parti.includes('natura')) randuri.push(...peIntrariAleatoare(alg, optiuni.samanta ?? SAMANTA, optiuni.runde ?? RUNDE))
  if (parti.includes('cost')) {
    const cost = peCost(alg)
    randuri.push(...cost.randuri)
    masurari = cost.masurari
  }
  return { id: alg.id, randuri, masurari, trece: randuri.every((r) => r.trece) }
}

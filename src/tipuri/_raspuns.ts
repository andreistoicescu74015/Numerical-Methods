// Răspunsul unei operații pe pagina unui tip: tipul se păstrează, nu se păstrează sau depinde. Se calculează din ce spun
// afirmațiile despre rezultat, deci nu îl scrie nimeni.
//
// - O afirmație spune că tipul se păstrează când fiecare factor numit în `are` are tipul paginii sau unul mai îngust, și
//   îl are fiecare factor despre care altă afirmație a operației spune că îl pierde. Ce este un factor la orice matrice,
//   din felul în care este definită factorizarea (L cu 1 pe diagonală), nu spune nimic despre tip.
// - O afirmație spune că tipul se pierde când `nuAre` neagă o natură pe care o are orice matrice a tipului. O margine mai
//   largă în `are` nu ajunge: "cel mult două diagonale deasupra celei principale" ține și la un factor care are una.
// - Când sunt de amândouă felurile, răspunsul depinde, iar rândul spune de ce.
//
// Pe rândul operației este vorba despre tipul din titlu (`tipul`): ce spune pagina "Matrice nesingulară" despre o sumă de
// matrice singulare nu intră în răspuns. Pe o pagină cu mai multe naturi, fiecare are și răspunsul ei.
import type { Limba } from '../motor/mesaje'
import { formateaza } from '../i18n'
import { are, implicate, natura } from '../natura'
import { TEXTE_TIPURI } from '../texte/tipuri'
import type { Afirmatie, Conditie, Factor, Latimi, OperatieTip, Rezultat, Text, TipMatrice } from './_forma'
import { naturiSpuse } from './_operatii'

type Pagina = Pick<TipMatrice, 'naturi' | 'tipul' | 'litere' | 'afirmatii'>

// Naturile care sunt chiar tipul din titlu.
export const tipul = (t: Pick<TipMatrice, 'naturi' | 'tipul'>): string[] => t.tipul ?? t.naturi

// ---------------------------------------------------------------- ce stă în ce

const TOATE = Infinity
// Naturile care cer doar zerouri, ca benzi: câte diagonale sub cea principală și câte deasupra ei pot fi nenule.
export const BENZI: Record<string, Latimi> = {
  diagonala: [0, 0],
  bidiagonalaInf: [1, 0],
  bidiagonalaSup: [0, 1],
  tridiagonala: [1, 1],
  inferior: [TOATE, 0],
  superior: [0, TOATE],
  hessenberg: [1, TOATE],
  hessenbergInf: [TOATE, 1],
}
// Ce este un factor la orice matrice. L are 1 pe diagonală la toate factorizările în afară de Cholesky.
export const DIN_DEFINITIE: Record<Factor, string[]> = { X: [], P: ['permutare'], L: ['inferior', 'triunghiularaUnitate'], U: ['superior'], D: ['diagonala'], Q: ['ortogonala'], R: ['superior'] }
// Zerourile lui, tot la orice matrice: un L care nu este inferior bidiagonal nu este nici tridiagonal.
const zerouri = (f: Factor): Latimi => BENZI[DIN_DEFINITIE[f][0]] ?? [TOATE, TOATE]

const incape = ([r, q]: Latimi, [s, p]: Latimi): boolean => r <= s && q <= p
const comuna = ([r, q]: Latimi, [s, p]: Latimi): Latimi => [Math.min(r, s), Math.min(q, p)]
const inversata = ([r, q]: Latimi): Latimi => [q, r]

// Pe pagina benzii tipul are lățimile matricei, r și q, deci o comparație trebuie să țină la orice lățimi. Se încearcă pe
// acestea: lățimile unui rezultat sunt sume și maxime ale celor doi operanzi, iar o sumă trece de maxim și la 1 și 2.
const LATIMI: Latimi[] = [0, 1, 2].flatMap((r) => [0, 1, 2].map((q): Latimi => [r, q]))

// Lățimile celor doi operanzi și ale tipului paginii, ca bandă: un singur rând, dacă natura le are fixe.
function latimile(id: string, a: Afirmatie): { A: Latimi; B: Latimi; tip: Latimi }[] {
  const altul = a.cu && (BENZI[a.cu.natura] ?? [TOATE, TOATE])
  if (id !== 'banda') return BENZI[id] ? [{ A: BENZI[id], B: altul ?? BENZI[id], tip: BENZI[id] }] : []
  const simetrica = (a.daca ?? []).some((c) => typeof c === 'string' && implicate(c).has('simetrica'))
  const ale = LATIMI.filter(([r, q]) => !simetrica || r === q)
  if (altul) return ale.map((A) => ({ A, B: altul, tip: A }))
  if (a.operatie !== 'suma' && a.operatie !== 'produs') return ale.map((A) => ({ A, B: A, tip: A }))
  // banda cea mai îngustă care îi cuprinde pe amândoi
  return ale.flatMap((A) => ale.map((B) => ({ A, B, tip: [Math.max(A[0], B[0]), Math.max(A[1], B[1])] as Latimi })))
}
const banda = (r: Rezultat, A: Latimi, B: Latimi): Latimi | undefined => (typeof r.latimi === 'function' ? r.latimi(A, B) : (r.latimi ?? BENZI[r.natura]))

// Un factor cu toate naturile `rr` este sigur de tipul `id`? "Este bandă", fără lățimi, nu ajunge pe pagina benzii: și
// produsul este bandă, dar mai lată.
function areTipul(rr: Rezultat[], f: Factor, id: string, a: Afirmatie): boolean {
  if (id !== 'banda' && rr.some((r) => !r.latimi && implicate(r.natura).has(id))) return true
  const cazuri = latimile(id, a)
  return (
    cazuri.length > 0 &&
    cazuri.every(({ A, B, tip }) => {
      const benzi = rr.flatMap((r) => [banda(r, A, B)]).filter((x) => x !== undefined)
      const toate = benzi.reduce(comuna, zerouri(f))
      // transpusa unei benzi are lățimile schimbate între ele, ca transpusa uneia inferior triunghiulare
      return benzi.length > 0 && (incape(toate, tip) || (id === 'banda' && f === 'X' && incape(toate, inversata(tip))))
    })
  )
}

const dinDefinitie = (r: Rezultat, f: Factor): boolean => !r.latimi && DIN_DEFINITIE[f].some((x) => implicate(x).has(r.natura))

// Un factor care nu are ce spune `r` sigur nu este de tipul `id`?
function pierdeTipul(r: Rezultat, id: string, a: Afirmatie): boolean {
  if (!r.latimi && implicate(id).has(r.natura)) return true
  const cazuri = latimile(id, a)
  return (
    cazuri.length > 0 &&
    cazuri.every(({ A, B, tip }) => {
      const negata = banda(r, A, B)
      return !!negata && incape(comuna(tip, zerouri(r.factor ?? 'X')), negata)
    })
  )
}

// ---------------------------------------------------------------- ce spune fiecare afirmație

// Felurile despre care este o afirmație, pe o pagină cu mai multe naturi: eticheta de deasupra ei și ce alege comutatorul.
// Le spun `din`, o natură a paginii cerută în `daca` ("triunghiulare unitate") și cea a celeilalte matrice, din `cu`.
export function felurile(t: Pick<TipMatrice, 'naturi'>, a: Afirmatie): string[] {
  const cerute = t.naturi.filter((id) => a.daca?.includes(id))
  return t.naturi.filter((id) => (cerute.length ? cerute : naturiSpuse(t, a)).includes(id) || a.cu?.natura === id)
}

export interface Judecata {
  afirmatia: Afirmatie
  // dintre felurile întrebate, cele despre care vorbește, cele al căror tip spune că se păstrează și cele la care se pierde
  despre: string[]
  pastreaza: string[]
  pierde: string[]
}

function judecati(t: Pagina, operatie: OperatieTip, feluri: string[]): Judecata[] {
  const toate = t.afirmatii.filter((a) => a.operatie === operatie)
  // Naturile din care iese rezultatul când matricea este de felul `id`: el însuși sau, când felul este doar cerut în
  // `daca`, toate: o matrice unitate este inferioară sau superioară.
  const prin = (a: Afirmatie, id: string) => (naturiSpuse(t, a).includes(id) ? [id] : a.daca?.includes(id) ? naturiSpuse(t, a) : [])
  const pierde = (a: Afirmatie, id: string) => !!a.nuAre && prin(a, id).some((x) => (a.nuAre!.din ?? x) === x) && pierdeTipul(a.nuAre, id, a)
  const pastreaza = (a: Afirmatie, id: string, rr: Rezultat[]) => {
    const pierduti = toate.flatMap((b) => (pierde(b, id) ? [b.nuAre!.factor ?? 'X'] : []))
    const ale = (f: Factor) => rr.filter((r) => (r.factor ?? 'X') === f)
    // Rezultatul însuși poate fi de alt fel din titlu: transpusa uneia inferior triunghiulare este superior triunghiulară.
    // Un factor, nu: U este superior triunghiular la orice matrice.
    const auTipul = (f: Factor) => (f === 'X' && tipul(t).includes(id) ? tipul(t) : [id]).some((x) => areTipul(ale(f), f, x, a))
    const numiti = [...new Set(rr.map((r) => r.factor ?? 'X'))]
    return numiti.some(auTipul) && numiti.every((f) => auTipul(f) || ale(f).every((r) => dinDefinitie(r, f))) && pierduti.every(auTipul)
  }
  return toate.map((a) => {
    const despre = feluri.filter((id) => prin(a, id).length)
    return {
      afirmatia: a,
      despre,
      pierde: despre.filter((id) => pierde(a, id)),
      pastreaza: despre.filter((id) => prin(a, id).every((x) => pastreaza(a, id, (a.are ?? []).filter((r) => (r.din ?? x) === x)))),
    }
  })
}

// ---------------------------------------------------------------- răspunsul și condițiile lui

// Fără acestea operația nu se poate face. La GPP, la QR și la un pas QR nu este nimic: se pot face și pe matrice
// singulare, deci "nesingulară" este acolo ipoteza enunțurilor.
export const CERE: Partial<Record<OperatieTip, string[]>> = { inversa: ['nesingulara'], G: ['lider'], ldlt: ['simetrica', 'lider'], cholesky: ['spd'] }

// Când ține o afirmație, pe lângă ce au la fel cele din care vine răspunsul.
export interface Caz {
  // felurile despre care este; gol: toate cele întrebate
  din: string[]
  daca: Conditie[]
  cu?: Afirmatie['cu']
}

export interface RaspunsOperatie {
  // null: nicio afirmație nu spune dacă tipul se păstrează
  raspuns: 'pastreaza' | 'nuPastreaza' | 'depinde' | null
  // naturile fără care operația nu se poate face și pe care tipul nu le are deja
  cere: string[]
  // ipotezele comune ale afirmațiilor din care vine răspunsul
  pentru: Caz
  // La 'depinde', cazurile în care tipul se păstrează sau, dacă se păstrează în general, cele în care nu. La celelalte
  // două, cazurile din care vine răspunsul, când nicio afirmație nu este despre toate matricele.
  cazuri: Caz[]
  cazuriCandNu: boolean
  // exemplul unei afirmații este o matrice a tipului pe care algoritmul se oprește
  sePoateOpri: boolean
  // Felurile despre care o afirmație spune ceva, dar nicio afirmație la fel de generală nu spune dacă tipul se păstrează. Pe
  // rândul operației nu rămâne niciunul: altfel pagina nu este gata.
  nespuse: string[]
}

const areMereu = (id: string, alta: string) => implicate(id).has(alta)
const cheia = (c: Conditie) => (typeof c === 'string' ? c : c.spus.ro)
const gol = (c: Caz) => !c.din.length && !c.daca.length && !c.cu

// `fel`: una dintre naturile paginii, când răspunsul este doar despre ea; lipsa: tipul din titlu, pe rândul operației.
export function raspunsOperatie(t: Pagina, operatie: OperatieTip, fel?: string): RaspunsOperatie {
  const intrebate = fel ? [fel] : tipul(t)
  const toate = judecati(t, operatie, intrebate)
  const hotarasc = toate.filter((j) => j.pastreaza.length || j.pierde.length)
  const feluri = intrebate.filter((id) => hotarasc.some((j) => j.pastreaza.includes(id) || j.pierde.includes(id)))
  const cerute = CERE[operatie] ?? []

  // ipotezele care nu vin nici din tip, nici din ce cere operația
  const ipoteze = (a: Afirmatie) => (a.daca ?? []).filter((c) => typeof c !== 'string' || !(cerute.some((x) => areMereu(x, c)) || feluri.every((id) => areMereu(id, c))))
  const comune = hotarasc.length ? ipoteze(hotarasc[0].afirmatia).filter((c) => hotarasc.every((j) => ipoteze(j.afirmatia).some((x) => cheia(x) === cheia(c)))) : []
  // `a` ține pe toate matricele despre care vorbește `b`
  const laFelDeGenerala = (a: Afirmatie, b: Afirmatie) =>
    ipoteze(a).every((c) => (b.daca ?? []).some((x) => cheia(x) === cheia(c))) && (!a.cu || (a.cu.natura === b.cu?.natura && (!a.cu.doar || a.cu.doar === b.cu.doar)))

  const cazuri = (care: 'pastreaza' | 'pierde'): Caz[] => {
    const rez = new Map<string, Caz>()
    for (const { afirmatia: a, [care]: din } of hotarasc) {
      if (!din.length) continue
      const daca = ipoteze(a).filter((c) => !comune.some((x) => cheia(x) === cheia(c)))
      const k = JSON.stringify([daca.map(cheia), a.cu])
      rez.set(k, { din: [...(rez.get(k)?.din ?? []), ...din], daca, cu: a.cu })
    }
    const lista = [...rez.values()].map((c) => (feluri.every((id) => c.din.includes(id)) ? { ...c, din: [] } : c))
    return lista.some(gol) ? [] : lista
  }
  const [da, nu] = [hotarasc.some((j) => j.pastreaza.length), hotarasc.some((j) => j.pierde.length)]
  const candDa = da ? cazuri('pastreaza') : []
  const cazuriCandNu = nu && !candDa.length

  return {
    raspuns: da && nu ? 'depinde' : da ? 'pastreaza' : nu ? 'nuPastreaza' : null,
    cere: cerute.filter((c) => !feluri.every((id) => areMereu(id, c))),
    pentru: { din: feluri.length < intrebate.length ? feluri : [], daca: comune },
    cazuri: cazuriCandNu ? cazuri('pierde') : candDa,
    cazuriCandNu,
    // o matrice singulară nu are inversă: acolo nu se oprește un algoritm
    sePoateOpri: operatie !== 'inversa' && toate.some(({ afirmatia: a }) => a.nuMerge && intrebate.some((id) => are(id, a.exemplu.A))),
    nespuse: intrebate.filter(
      (id) =>
        !toate.some((j) => j.pierde.includes(id)) &&
        toate.some(({ afirmatia: a, despre }) => !a.nuMerge && despre.includes(id) && !toate.some((j) => j.pastreaza.includes(id) && laFelDeGenerala(j.afirmatia, a))),
    ),
  }
}

// ---------------------------------------------------------------- rândul operației, în cuvinte

export interface RandOperatie {
  // "fără enunț" când nu este nicio afirmație; null: sunt, dar niciuna nu spune dacă tipul se păstrează
  raspuns: Text | null
  // de ce depinde, când se poate face, pentru ce matrice; la o operație fără afirmații, propoziția din `faraAfirmatie`
  conditii: Text[]
  // "se poate opri"
  nota: Text | null
  // enunțurile desfăcute sub rând, ale felului ales sau toate
  afirmatii: Afirmatie[]
}

// Cum se spune o natură lângă litera matricei. Enunțul naturii `lider` explică A[k] cu altă literă decât a paginii.
const numele = (id: string, l: Limba): string => {
  const d = natura(id)!
  return ((id !== 'lider' && d.enunt) || d.meniu?.titlu || d.enunt)![l]
}

export function randOperatie(t: Pagina & Pick<TipMatrice, 'faraAfirmatie'>, operatie: OperatieTip, fel?: string): RandOperatie {
  const afirmatii = t.afirmatii.filter((a) => a.operatie === operatie && (!fel || felurile(t, a).includes(fel)))
  if (!afirmatii.length) return { raspuns: TEXTE_TIPURI.faraEnunt, conditii: [t.faraAfirmatie[operatie] ?? []].flat(), nota: null, afirmatii }
  const r = raspunsOperatie(t, operatie, fel)
  const { A, B } = t.litere
  const doi = operatie === 'suma' || operatie === 'produs'
  const text = (f: (l: Limba) => string): Text => ({ ro: f('ro'), en: f('en') })
  const spune = (l: Limba, cheie: keyof typeof TEXTE_TIPURI, ...args: string[]) => formateaza(l, TEXTE_TIPURI[cheie][l], ...args)
  // însușirile cerute matricei: felul paginii, apoi naturile; și condițiile care nu sunt naturi, cu cuvintele lor
  const insusiri = (c: Caz, l: Limba, leaga: string) =>
    [...(c.din.length ? [c.din.map((id) => numele(id, l)).join(TEXTE_TIPURI.sau[l])] : []), ...c.daca.flatMap((x) => (typeof x === 'string' ? [numele(x, l)] : []))].join(leaga)
  const cuvinte = (c: Caz, l: Limba) => c.daca.flatMap((x) => (typeof x === 'string' ? [] : [x.spus[l]]))

  // "la TD și DT, cu D diagonală", "dacă T este simetrică", "dacă AB = BA"
  const caz = (c: Caz, l: Limba): string => {
    const ce = insusiri(c, l, TEXTE_TIPURI.si[l])
    const conditii = [...(ce ? [doi && !c.cu ? spune(l, 'fiecareEste', A, B, ce) : spune(l, 'este', A, ce)] : []), ...cuvinte(c, l)].join(TEXTE_TIPURI.si[l])
    const daca = conditii ? [spune(l, 'daca', conditii)] : []
    if (!c.cu) return daca.join()
    const { litera, doar } = c.cu
    const unde = operatie === 'suma' ? `${A} + ${litera}` : [...(doar === 'BA' ? [] : [A + litera]), ...(doar === 'AB' ? [] : [litera + A])].join(TEXTE_TIPURI.si[l])
    return [spune(l, 'la', unde, litera, numele(c.cu.natura, l)), ...daca].join(', ')
  }

  const conditii: Text[] = []
  if (r.cazuri.length)
    conditii.push(text((l) => {
      const lista = r.cazuri.map((c) => caz(c, l)).join('; ')
      return r.raspuns === 'depinde' ? `${TEXTE_TIPURI[r.cazuriCandNu ? 'nuPastreaza' : 'pastreaza'][l]} ${lista}` : lista
    }))
  if (r.cere.length) conditii.push(text((l) => spune(l, 'cere', `${A} ${r.cere.map((id) => numele(id, l)).join(', ')}`)))
  if (insusiri(r.pentru, 'ro', '')) conditii.push(text((l) => spune(l, 'pentru', doi ? spune(l, 'fiecare', A, B, insusiri(r.pentru, l, ', ')) : `${A} ${insusiri(r.pentru, l, ', ')}`)))
  if (cuvinte(r.pentru, 'ro').length) conditii.push(text((l) => spune(l, 'daca', cuvinte(r.pentru, l).join(TEXTE_TIPURI.si[l]))))
  return { raspuns: r.raspuns && TEXTE_TIPURI[r.raspuns], conditii, nota: r.sePoateOpri ? TEXTE_TIPURI.sePoateOpri : null, afirmatii }
}

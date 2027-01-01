// Răspunsul unei operații pe pagina unui tip: tipul se păstrează, nu se păstrează sau depinde. Se calculează din ce spun
// afirmațiile despre rezultat, deci nu îl scrie nimeni.
//
// - Tipul se păstrează când îl are, el sau unul mai îngust, fiecare factor în afară de P, care spune doar ordinea liniilor.
//   Un factor îl poate avea din definiția factorizării (R superior triunghiulară este și superior Hessenberg), dar numai
//   atât nu răspunde: o afirmație spune despre un factor mai mult decât este el la orice matrice. Despre un factor care nu
//   are tipul se scrie că îl pierde; că altul îl are nu ajunge: la LDLᵀ, D este simetrică, L nu.
// - O afirmație spune că tipul se pierde când `nuAre` neagă o natură pe care o are orice matrice a tipului. O margine mai
//   largă în `are` nu ajunge: "cel mult două diagonale deasupra celei principale" ține și la un factor care are una.
// - Când sunt de amândouă felurile, răspunsul depinde, iar rândul spune de ce.
//
// Pe o pagină cu mai multe naturi, rezultatul se compară cu felul matricei, nu cu pagina: L este inferior triunghiular și U
// superior triunghiular la orice matrice, deci "unul dintre felurile paginii" nu ar spune nimic. Transpusa uneia superior
// triunghiulare trece în felul celălalt. Pe rândul operației intră doar tipul din titlu (`tipul`): ce spune pagina "Matrice
// nesingulară" despre o sumă de matrice singulare nu contează.
import type { Limba } from '../motor/mesaje'
import { formateaza } from '../i18n'
import { are, implicate, natura } from '../natura'
import { TEXTE_TIPURI } from '../texte/tipuri'
import { OPERATII, type Afirmatie, type Conditie, type Factor, type Latimi, type OperatieTip, type Rezultat, type Text, type TipMatrice } from './_forma'
import { naturiSpuse, nuAre } from './_operatii'

type Pagina = Pick<TipMatrice, 'naturi' | 'tipul' | 'feluri' | 'litere' | 'afirmatii'>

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
const prinDefinitie = (o: OperatieTip, f: Factor): Rezultat[] => DIN_DEFINITIE[f].filter((x) => o !== 'cholesky' || x !== 'triunghiularaUnitate').map((natura) => ({ natura, factor: f }))
// Factorii după care se judecă o operație. La un pas QR, rezultatul este X; Q și R sunt doar drumul până la el.
const judecatiFactori = (o: OperatieTip): Factor[] => (o === 'pasQR' ? ['X'] : (OPERATII[o] as readonly Factor[]).filter((f) => f !== 'P'))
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
      return benzi.length > 0 && (incape(toate, tip) || (id === 'banda' && a.operatie === 'transpusa' && incape(toate, inversata(tip))))
    })
  )
}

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

// O natură a paginii cerută în `daca`, ca "triunghiulare unitate": afirmația este despre ea.
const cerutele = (t: Pick<TipMatrice, 'naturi'>, a: Afirmatie): string[] => t.naturi.filter((id) => a.daca?.includes(id))
// Felurile despre care este o afirmație, pe o pagină cu mai multe naturi: eticheta de deasupra ei și ce alege comutatorul.
// Le spun `din`, o natură cerută în `daca` și cea a celeilalte matrice, din `cu`.
export function felurile(t: Pick<TipMatrice, 'naturi'>, a: Afirmatie): string[] {
  const cerute = cerutele(t, a)
  return t.naturi.filter((id) => (cerute.length ? cerute : naturiSpuse(t, a)).includes(id) || a.cu?.natura === id)
}

// Pentru fiecare fel, partea din el despre care este vorba: [el însuși] sau, la un fel cuprins în altele, acelea dintre ele.
// "O superior triunghiulară unitate" este doar o parte dintre cele unitate.
type Parti = Map<string, string[]>

export interface Judecata {
  afirmatia: Afirmatie
  // dintre felurile întrebate, cele despre care vorbește, cele al căror tip spune că se păstrează și cele la care se pierde
  despre: Parti
  pastreaza: Parti
  // rezultatul este sigur de alt fel al paginii
  trece: Parti
  pierde: Parti
}

// Un fel cuprins în altele două: o matrice triunghiulară unitate este inferioară sau superioară. Deci ce se spune despre
// acelea este spus despre toate matricele paginii, iar o unitate care devine inferioară nu trece în alt fel.
const CUPRINS: Record<string, string[] | undefined> = { triunghiularaUnitate: ['inferior', 'superior'] }
const inrudite = (x: string, y: string): boolean => x === y || !!CUPRINS[x]?.includes(y) || !!CUPRINS[y]?.includes(x)
const acopera = (toate: string[], ids: string[]): boolean => toate.every((x) => ids.includes(x) || CUPRINS[x]?.every((y) => ids.includes(y)))

const cheia = (c: Conditie) => (typeof c === 'string' ? c : c.spus.ro)
const DOI: OperatieTip[] = ['suma', 'produs']

function judecati(t: Pagina, operatie: OperatieTip, feluri: string[]): Judecata[] {
  const toate = t.afirmatii.filter((a) => a.operatie === operatie)
  const factori = judecatiFactori(operatie)
  // Naturile din care iese rezultatul când matricea este de felul `id`: el însuși sau, când felul este doar cerut în
  // `daca`, cele numite: o matrice unitate este inferioară sau superioară.
  const prin = (a: Afirmatie, id: string): string[] => {
    const [cerute, spuse] = [cerutele(t, a), naturiSpuse(t, a)]
    return cerute.length && !cerute.includes(id) ? [] : spuse.includes(id) ? [id] : cerute.length ? spuse : []
  }
  // ce spune `a` despre un factor, când matricea are natura `x`
  const ale = (a: Afirmatie, x: string, f: Factor) => (a.are ?? []).filter((r) => (r.din ?? x) === x && (r.factor ?? 'X') === f)
  // `b` ține pe toate matricele despre care vorbește `a`: ce spune despre un factor se adună cu ce spune `a` despre altul
  const cuprinde = (b: Afirmatie, a: Afirmatie) => (b.daca ?? []).every((c) => (a.daca ?? []).some((y) => cheia(y) === cheia(c))) && JSON.stringify(b.cu) === JSON.stringify(a.cu)

  const pastreaza = (a: Afirmatie, id: string, x: string) => {
    const spuse = (f: Factor) => toate.filter((b) => naturiSpuse(t, b).includes(x) && cuprinde(b, a)).flatMap((b) => ale(b, x, f))
    const maiMult = (f: Factor) => (r: Rezultat) => !!r.latimi || !prinDefinitie(operatie, f).some((d) => implicate(d.natura).has(r.natura))
    return (
      factori.some((f) => areTipul(spuse(f).filter(maiMult(f)), f, id, a)) &&
      factori.every((f) => areTipul([...spuse(f), ...prinDefinitie(operatie, f)], f, id, a))
    )
  }
  // Transpusa uneia inferior triunghiulare este superior triunghiulară. Doar rezultatul însuși: forma unui factor este dată
  // de factorizare.
  const trece = (a: Afirmatie, id: string, x: string) => tipul(t).some((y) => !inrudite(y, id) && areTipul(ale(a, x, 'X'), 'X', y, a))
  // "nu este inferior triunghiulară", lângă "este superior triunghiulară", nu adaugă nimic
  const pierde = (a: Afirmatie, id: string, x: string) =>
    !!a.nuAre && factori.includes(a.nuAre.factor ?? 'X') && (a.nuAre.din ?? x) === x && pierdeTipul(a.nuAre, id, a) && !toate.some((b) => cuprinde(b, a) && prin(b, id).includes(x) && trece(b, id, x))

  return toate.map((a) => {
    const unde = (ce: (id: string, x: string) => boolean): Parti => new Map(feluri.map((id): [string, string[]] => [id, prin(a, id).filter((x) => ce(id, x))]).filter(([, parti]) => parti.length))
    return {
      afirmatia: a,
      despre: unde(() => true),
      pastreaza: unde((id, x) => pastreaza(a, id, x)),
      trece: unde((id, x) => trece(a, id, x) && !pastreaza(a, id, x)),
      pierde: unde((id, x) => pierde(a, id, x)),
    }
  })
}

// Suma nu ține seama de ordine: dacă o inferioară plus o superioară nu este inferioară, iar rezultatul din exemplu nu este
// nici superioară, tipul se pierde la amândouă felurile. Enunțul o spune la primul; aici este același, citit de la `fel`.
// Ipotezele lui erau despre prima matrice, deci rămâne doar ce arată exemplul.
const cititeInvers = (t: Pagina, fel: string): Afirmatie[] =>
  t.afirmatii.flatMap((a) => (a.operatie === 'suma' && a.nuAre && a.din && a.din !== fel && a.cu?.natura === fel && nuAre(fel, a.exemplu.rezultat.X!) ? [{ ...a, din: fel, daca: [], cu: { ...a.cu, natura: a.din }, nuAre: { natura: fel } }] : []))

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
  // Matricea are una dintre aceste naturi; la o sumă sau la un produs, amândouă matricele o au pe aceeași. Numai când
  // enunțurile nu sunt despre tot felul: eliminarea păstrează o matrice triunghiulară unitate dacă este superioară.
  parti?: string[]
}

export interface RaspunsOperatie {
  // 'trece': rezultatul este de alt fel al paginii; null: nicio afirmație nu spune dacă tipul se păstrează
  raspuns: 'pastreaza' | 'trece' | 'nuPastreaza' | 'depinde' | null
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
  // Felurile despre care o afirmație spune ceva, dar nicio afirmație la fel de generală nu spune dacă tipul se păstrează, și
  // un fel cuprins în altele, despre care nu se spune nimic deși acelea se păstrează: suma a două matrice triunghiulare
  // unitate este triunghiulară, dar nu unitate. La fel unul despre care se spune doar o parte. Pe rândul operației nu rămâne
  // niciunul: altfel pagina nu este gata.
  nespuse: string[]
  // La o sumă sau la un produs care păstrează fiecare fel: perechile de feluri diferite la care nu se răspunde. Suma dintre
  // o inferior și o superior triunghiulară nu este triunghiulară, deci pagina o spune, cu `cu`.
  perechiNespuse: [string, string][]
}

const areMereu = (id: string, alta: string) => implicate(id).has(alta)
const gol = (c: Caz) => !c.din.length && !c.daca.length && !c.cu && !c.parti?.length

// `fel`: una dintre naturile paginii, când răspunsul este doar despre ea; lipsa: tipul din titlu, pe rândul operației.
export function raspunsOperatie(t: Pagina, operatie: OperatieTip, fel?: string): RaspunsOperatie {
  const intrebate = fel ? [fel] : tipul(t)
  // pe rândul paginii, enunțul citit invers ar spune încă o dată același caz
  const toate = judecati(fel ? { ...t, afirmatii: [...t.afirmatii, ...cititeInvers(t, fel)] } : t, operatie, intrebate)
  const hotarasc = toate.filter((j) => j.pastreaza.size || j.trece.size || j.pierde.size)
  const [da, trec, nu] = (['pastreaza', 'trece', 'pierde'] as const).map((care) => hotarasc.flatMap((j) => [...j[care].keys()]))
  const feluri = intrebate.filter((id) => [...da, ...trec, ...nu].includes(id))
  const cerute = CERE[operatie] ?? []

  // ipotezele care nu vin nici din tip, nici din ce cere operația
  const ipoteze = (a: Afirmatie) => (a.daca ?? []).filter((c) => typeof c !== 'string' || !(cerute.some((x) => areMereu(x, c)) || feluri.every((id) => areMereu(id, c))))
  const comune = hotarasc.length ? ipoteze(hotarasc[0].afirmatia).filter((c) => hotarasc.every((j) => ipoteze(j.afirmatia).some((x) => cheia(x) === cheia(c)))) : []
  // `a` ține pe toate matricele de felul `id` despre care vorbește `b`
  const laFelDeGenerala = (a: Afirmatie, b: Afirmatie, id: string) =>
    ipoteze(a).every((c) => (typeof c === 'string' && areMereu(id, c)) || (b.daca ?? []).some((x) => cheia(x) === cheia(c))) && (!a.cu || (a.cu.natura === b.cu?.natura && (!a.cu.doar || a.cu.doar === b.cu.doar)))

  // Toate matricele cazului `c` sunt și ale cazului `b`: lângă "dacă A este simetrică", "dacă A este simetrică și
  // nesingulară" nu adaugă nimic.
  const acoperit = (c: Caz, b: Caz): boolean =>
    (b.cu ? !!c.cu && areMereu(c.cu.natura, b.cu.natura) && (!b.cu.doar || b.cu.doar === c.cu.doar) : !c.cu) &&
    (c.din.length ? c.din : feluri).every((id) =>
      (c.parti?.length ? c.parti : [id]).every((x) => {
        const sigur = (alta: string) => [id, x, ...c.daca.filter((y) => typeof y === 'string')].some((y) => areMereu(y, alta))
        return (!b.din.length || b.din.some(sigur)) && (!b.parti?.length || b.parti.some(sigur)) && b.daca.every((d) => (typeof d === 'string' ? sigur(d) : c.daca.some((y) => cheia(y) === cheia(d))))
      }),
    )

  const cazuri = (care: 'pastreaza' | 'trece' | 'pierde'): Caz[] => {
    // câte un rând pentru fiecare fel, cu aceleași condiții: părțile lui se adună, și din enunțuri separate
    const peFel = new Map<string, Omit<Caz, 'din' | 'parti'> & { id: string; parti: string[] }>()
    for (const { afirmatia: a, [care]: din } of hotarasc) {
      const daca = ipoteze(a).filter((c) => !comune.some((x) => cheia(x) === cheia(c)) && !(typeof c === 'string' && [...din.keys()].every((id) => areMereu(id, c))))
      for (const [id, parti] of din) {
        const k = JSON.stringify([id, daca.map(cheia), a.cu])
        peFel.set(k, { id, daca, cu: a.cu, parti: [...new Set([...(peFel.get(k)?.parti ?? []), ...parti])] })
      }
    }
    const rez = new Map<string, Caz>()
    for (const { id, daca, cu, parti: spuse } of peFel.values()) {
      // Când părțile sunt tot felul, nu rămâne nicio condiție. La două matrice, amândouă jumătățile nu sunt tot: produsul a
      // două unitate este unitate când sunt amândouă inferioare sau amândouă superioare.
      const parti = spuse.includes(id) || (acopera([id], spuse) && (cu || !DOI.includes(operatie))) ? [] : spuse
      const k = JSON.stringify([daca.map(cheia), cu, parti])
      rez.set(k, { din: [...(rez.get(k)?.din ?? []), id], daca, cu, parti })
    }
    const lista = [...rez.values()].map((c) => (acopera(feluri, c.din) ? { ...c, din: [] } : c))
    // din două care spun același lucru rămâne primul
    return lista.some(gol) ? [] : lista.filter((c, k) => !lista.some((b, j) => acoperit(c, b) && (j < k || !acoperit(b, c))))
  }
  const trecToate = trec.length > 0 && !nu.length && acopera(feluri, trec)
  const candDa = trecToate ? cazuri('trece') : cazuri('pastreaza')
  const cazuriCandNu = nu.length > 0 && !candDa.length

  // Perechile (stânga, dreapta) la care răspunde o afirmație cu o matrice de alt fel; la o sumă ordinea nu contează. "Este
  // tridiagonală", despre suma a două bidiagonale de feluri diferite, este adevărat și nu spune că tipul se pierde.
  const spuse = hotarasc.flatMap(({ afirmatia: a, ...j }) => [...j.pastreaza.keys(), ...j.trece.keys(), ...j.pierde.keys()].flatMap((id) => (a.cu ? [...(a.cu.doar === 'BA' ? [] : [`${id} ${a.cu.natura}`]), ...(a.cu.doar === 'AB' ? [] : [`${a.cu.natura} ${id}`])] : [])))
  const perechi = DOI.includes(operatie) && da.length && !candDa.length ? intrebate.flatMap((x) => intrebate.map((y): [string, string] => [x, y])).filter(([x, y]) => !inrudite(x, y)) : []

  return {
    raspuns: trecToate ? 'trece' : [da, trec, nu].filter((x) => x.length).length > 1 ? 'depinde' : da.length ? 'pastreaza' : nu.length ? 'nuPastreaza' : null,
    cere: cerute.filter((c) => !feluri.every((id) => areMereu(id, c))),
    pentru: { din: acopera(intrebate, feluri) ? [] : feluri, daca: comune },
    cazuri: cazuriCandNu ? cazuri('pierde') : candDa,
    cazuriCandNu,
    // o matrice singulară nu are inversă: acolo nu se oprește un algoritm
    sePoateOpri: operatie !== 'inversa' && toate.some(({ afirmatia: a }) => a.nuMerge && intrebate.some((id) => are(id, a.exemplu.A))),
    nespuse: intrebate.filter((id) => {
      if (nu.includes(id)) return false
      if (CUPRINS[id]?.every((x) => [...da, ...trec].includes(x) && !nu.includes(x)) && !toate.some((j) => j.despre.has(id))) return true
      // pe rând, fiecare parte a felului: ce se spune despre una nu răspunde pentru cealaltă
      const despre = toate.filter((j) => !j.afirmatia.nuMerge && j.despre.has(id))
      const cuprinde = (parti: Parti, x: string) => !!parti.get(id)?.some((y) => y === id || y === x)
      return despre.length > 0 && (CUPRINS[id] ?? [id]).some((x) => {
        const aici = despre.filter((j) => cuprinde(j.despre, x))
        return !aici.length || aici.some(({ afirmatia: a }) => !toate.some((j) => (cuprinde(j.pastreaza, x) || cuprinde(j.trece, x)) && laFelDeGenerala(j.afirmatia, a, id)))
      })
    }),
    perechiNespuse: perechi.filter(([x, y]) => !spuse.includes(`${x} ${y}`)),
  }
}

// ---------------------------------------------------------------- rândul operației, în cuvinte

export interface RandOperatie {
  // "fără enunț" când nu este nicio afirmație; null: sunt, dar niciuna nu spune dacă tipul se păstrează, sau nu sunt despre
  // felul ales
  raspuns: Text | null
  // de ce depinde, când se poate face, pentru ce matrice; la o operație fără afirmații, propoziția din `faraAfirmatie`; când
  // niciuna nu este despre felul ales, despre care sunt
  conditii: Text[]
  // "se poate opri"
  nota: Text | null
  // enunțurile desfăcute sub rând, ale felului ales sau toate
  afirmatii: Afirmatie[]
}

// Cum se spune o natură lângă litera matricei. Enunțul naturii `lider` explică A[k] cu altă literă decât a paginii.
export const numele = (id: string, l: Limba): string => {
  const d = natura(id)!
  return ((id !== 'lider' && d.enunt) || d.meniu?.titlu || d.enunt)![l]
}

// "este simetrică și are submatricele lider nesingulare": un nume care începe cu "cu" se spune cu "are".
export function cuVerb(nume: string[], l: Limba): string {
  const cu = /^(?:cu|with) /
  const [este, are] = [nume.filter((x) => !cu.test(x)), nume.filter((x) => cu.test(x)).map((x) => x.replace(cu, ''))].map((x) => x.join(TEXTE_TIPURI.si[l]))
  return [...(este ? [formateaza(l, TEXTE_TIPURI.este[l], este)] : []), ...(are ? [formateaza(l, TEXTE_TIPURI.are[l], are)] : [])].join(TEXTE_TIPURI.si[l])
}

export function randOperatie(t: Pagina & Pick<TipMatrice, 'faraAfirmatie' | 'feluri'>, operatie: OperatieTip, fel?: string): RandOperatie {
  const text = (f: (l: Limba) => string): Text => ({ ro: f('ro'), en: f('en') })
  const spune = (l: Limba, cheie: keyof typeof TEXTE_TIPURI, ...args: string[]) => formateaza(l, TEXTE_TIPURI[cheie][l], ...args)
  const toate = t.afirmatii.filter((a) => a.operatie === operatie)
  const afirmatii = toate.filter((a) => !fel || felurile(t, a).includes(fel))
  if (!toate.length) return { raspuns: TEXTE_TIPURI.faraEnunt, conditii: [t.faraAfirmatie[operatie] ?? []].flat(), nota: null, afirmatii }
  if (!afirmatii.length) {
    const despre = t.naturi.filter((id) => toate.some((a) => felurile(t, a).includes(id)))
    return { raspuns: null, conditii: [text((l) => spune(l, 'doarDespre', despre.map((id) => t.feluri![id][l]).join(', ')))], nota: null, afirmatii }
  }
  const r = raspunsOperatie(t, operatie, fel)
  const { A, B } = t.litere
  const doi = operatie === 'suma' || operatie === 'produs'
  // însușirile cerute matricei: partea felului, felul paginii, apoi naturile; și condițiile care nu sunt naturi, cu cuvintele lor
  const deAcelasiFel = (c: Caz) => (doi && !c.cu && c.parti && c.parti.length > 1 ? c.parti : [])
  const unele = (ids: string[], l: Limba) => (ids.length ? [ids.map((id) => numele(id, l)).join(TEXTE_TIPURI.sau[l])] : [])
  const insusiri = (c: Caz, l: Limba) => [...(deAcelasiFel(c).length ? [] : unele(c.parti ?? [], l)), ...unele(c.din, l), ...c.daca.flatMap((x) => (typeof x === 'string' ? [numele(x, l)] : []))]
  const cuvinte = (c: Caz, l: Limba) => c.daca.flatMap((x) => (typeof x === 'string' ? [] : [x.spus[l]]))

  // "la TD și DT, cu D diagonală", "dacă T este simetrică", "dacă AB = BA"
  const caz = (c: Caz, l: Limba): string => {
    const cine = doi && !c.cu ? spune(l, 'fiecareDintre', A, B) : A
    const verbe = cuVerb(insusiri(c, l), l)
    const conditii = [
      ...(verbe ? [`${cine} ${verbe}`] : []),
      ...(deAcelasiFel(c).length ? [spune(l, 'acelasiFel', A, B, deAcelasiFel(c).map((id) => t.feluri![id][l]).join(TEXTE_TIPURI.sau[l]))] : []),
      ...cuvinte(c, l),
    ].join(TEXTE_TIPURI.si[l])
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
  if (insusiri(r.pentru, 'ro').length) conditii.push(text((l) => spune(l, 'pentru', doi ? spune(l, 'fiecare', A, B, insusiri(r.pentru, l).join(', ')) : `${A} ${insusiri(r.pentru, l).join(', ')}`)))
  if (cuvinte(r.pentru, 'ro').length) conditii.push(text((l) => spune(l, 'daca', cuvinte(r.pentru, l).join(TEXTE_TIPURI.si[l]))))
  return { raspuns: r.raspuns && TEXTE_TIPURI[r.raspuns], conditii, nota: r.sePoateOpri ? TEXTE_TIPURI.sePoateOpri : null, afirmatii }
}

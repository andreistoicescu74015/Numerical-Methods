import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { MotionConfig } from 'motion/react'
import { CodPython } from './componente/CodPython'
import { Comparatie } from './componente/Comparatie'
import { Conditionare } from './componente/Conditionare'
import { CostPeN } from './componente/CostPeN'
import { Scalare } from './componente/Scalare'
import { Comenzi } from './componente/Comenzi'
import { Convergenta, relatie } from './componente/Convergenta'
import { Editor } from './componente/Editor'
import { Formula } from './componente/Formula'
import { Geometrie, areGeometrie, type FelGeometrie } from './componente/Geometrie'
import { Invariant, invariantOk } from './componente/Invariant'
import { Grila, TEXT_ROL, fmtCelula } from './componente/Grila'
import { Intrari } from './componente/Intrari'
import { Notiuni } from './componente/Notiuni'
import { OperatiiAlgoritm, OperatiiPas, etapaCurenta } from './componente/Operatii'
import { Panou } from './componente/Panou'
import { Raspuns } from './componente/Raspuns'
import { RanduriVerificare, Verificare, randOk } from './componente/Verificare'
import { ADAPTARI, adaptare as gasesteAdaptare, type Adaptare } from './adaptari'
import { ExercitiuAdaptare } from './componente/ExercitiuAdaptare'
import type { Contraexemplu } from './contraexemple'
import { invariant } from './invarianti'
import { vederi } from './vederi'
import { areCostPeN } from './costuri'
import type { ExempluCarte } from './conditionare'
import { asteptat } from './exercitiu'
import { nrFlopi, nrPasi, text, type CheieText } from './i18n'
import { definitiiDin, textDinValoare, type Definitie } from './intrari'
import { CATALOG, algoritm } from './biblioteca'
import { PRIORITATE, type Intrari as IntrariMotor, type Pas } from './motor/interpretor'
import type { Limba } from './motor/mesaje'
import type { Tablou, Vector } from './motor/valori'
import { estePatrata } from './natura'
import { notiune } from './notiuni'
import { anotareLinie, costBaza, costEstimat, cuScriere, deriva, etapele } from './pagina/deriva'
import { eSursa, executa, sursaIn, type RulareCurenta } from './pagina/problema'
import { PALETA } from './paleta'
import { Preferinte, usePreferinte } from './preferinte'

// Modul fara algoritm predefinit: pseudocodul si intrarile tale, pastrate in localStorage.
const PROPRIU = 'propriu'
const CHEIE_PROPRIU = 'mn.propriu'
const CHEIE_INTREBARI = 'mn.intrebari'
const CHEIE_PASTREAZA = 'mn.pastreaza'
const CHEIE_VEDERI = 'mn.vederi'

// ?cifre=3 porneste cu aritmetica pe 3 cifre semnificative, ?cifre=0 cu dubla precizie; se primesc
// doar preciziile din meniu, ca meniul sa arate aritmetica folosita
function cifreDinAdresa(): number | null {
  const s = new URLSearchParams(window.location.search).get('cifre')
  return s && PRECIZII.includes(Number(s)) ? Number(s) : null
}
// peste atatea celule, grilele se deseneaza fara animatii
const CELULE_ANIMATE = 150
// peste atatea celule, grilele trec in formatul compact
const CELULE_COMPACT = 36
// La redare, un pas cu rezultat ascuns are doua faze: intrebarea, cat aceasta parte din intervalul
// unui pas, apoi rezultatul, cat un interval intreg.
const PARTE_INTREBARE = 0.6

interface Salvat {
  sursa: string
  definitii: Definitie[]
}

function incarcaPropriu(limba: Limba): Salvat {
  try {
    const s = localStorage.getItem(CHEIE_PROPRIU)
    if (s) {
      const v = JSON.parse(s) as Salvat
      if (typeof v.sursa === 'string' && Array.isArray(v.definitii)) return v
    }
  } catch {
    // o valoare stricata in localStorage se inlocuieste cu sablonul
  }
  return {
    sursa: text(limba, 'propriuSablon'),
    definitii: [
      { nume: 'A', tip: 'matrice', text: '4 1 0\n1 3 1\n0 1 2' },
      { nume: 'x', tip: 'vector', text: '1 2 3' },
      { nume: 'b', tip: 'vector', text: '5 9 7' },
    ],
  }
}

// Exercitiile de adaptare au id-ul "adaptare:" urmat de id-ul exercitiului.
const PREFIX_ADAPTARE = 'adaptare:'
const adaptareDin = (id: string): Adaptare | null => (id.startsWith(PREFIX_ADAPTARE) ? (gasesteAdaptare(id.slice(PREFIX_ADAPTARE.length)) ?? null) : null)
// intrarile exemplului unui exercitiu: matricea, apoi vectorii
const definitiiAdaptare = (e: Adaptare): Definitie[] =>
  Object.entries(e.exemplu).map(([nume, v]) => ({
    nume,
    tip: typeof v === 'number' ? 'scalar' : Array.isArray(v[0]) ? 'matrice' : 'vector',
    text: textDinValoare(v),
    ...(nume === e.matrice ? { structura: e.structura } : {}),
  }))

// ?algoritm=GPP sau ?algoritm=propriu deschide direct acel program; ?pas=12 sare la acel pas.
function idInitial(): string {
  const cerut = new URLSearchParams(window.location.search).get('algoritm')
  if (cerut === PROPRIU || (cerut && (algoritm(cerut) || adaptareDin(cerut)))) return cerut
  return 'G'
}

function pasInitial(): number {
  const pas = Number(new URLSearchParams(window.location.search).get('pas'))
  return Number.isInteger(pas) && pas >= 1 ? pas - 1 : 0
}

// cat dureaza un pas la redare, fata de intervalul de baza: anteturile de bucla trec repede
const RITM: Partial<Record<Pas['fel'], number>> = { antet: 0.35, gol: 0.7, conditie: 0.7, fie: 0.7, mesaj: 0.7 }

interface Eroare {
  linie: number | null
  mesaj: string
}

// preciziile din meniu, in cifre semnificative; 0 este dubla precizie
const PRECIZII = [0, 2, 3, 4, 5, 6, 8]

const aceleasi = (a: Definitie[], b: Definitie[]) => a.length === b.length && a.every((d, k) => d.nume === b[k].nume && d.tip === b[k].tip && d.text === b[k].text)

// panourile din sertar; Convergenta si Geometria pornesc deschise, restul inchise
type NumePanou = 'adaptare' | 'despre' | 'operatii' | 'invariant' | 'convergenta' | 'geometrie' | 'verificare' | 'conditionare' | 'costN' | 'scalare' | 'comparatie' | 'python' | 'notiuni'
const PANOURI_DESCHISE: Record<NumePanou, boolean> = { adaptare: true, despre: true, operatii: true, invariant: false, convergenta: true, geometrie: true, verificare: false, conditionare: false, costN: false, scalare: false, comparatie: false, python: false, notiuni: false }

const ROLURI_LEGENDA = ['pivot', 'scris', 'citit', 'gata', 'mult'] as const
const EXPLICATII: Record<(typeof ROLURI_LEGENDA)[number], CheieText> = { pivot: 'legendaPivot', scris: 'legendaScris', citit: 'legendaCitit', gata: 'legendaGata', mult: 'legendaMult' }

// rezumatul unei intrari pentru antetul sectiunii: „A 3×3”, „b 3”, „tol = 0.001”
function rezumatDefinitie(d: Definitie): string {
  const nume = d.nume.trim()
  if (d.tip === 'scalar') return `${nume} = ${d.text.trim()}`
  const linii = d.text.split('\n').filter((l) => l.trim() !== '')
  const coloane = linii[0]?.trim().split(/[\s,;]+/).filter(Boolean).length ?? 0
  return d.tip === 'vector' ? `${nume} ${coloane}` : `${nume} ${linii.length}×${coloane}`
}

// rezumatul panoului "Despre algoritm": costul pana la prima virgula din afara parantezelor,
// ca sa incapa langa titlu („≈ 2n² flopi pe iterație”); restul ramane in descriere
function rezumatCost(cost: string): string {
  let adancime = 0
  for (let i = 0; i < cost.length; i++) {
    if (cost[i] === '(') adancime++
    else if (cost[i] === ')') adancime--
    else if (cost[i] === ',' && adancime === 0) return cost.slice(0, i)
  }
  return cost
}

export default function App() {
  return (
    <Preferinte>
      {/* cu "reduce motion" cerut in sistem, celulele isi schimba doar culoarea, fara miscare */}
      <MotionConfig reducedMotion="user">
        <Continut />
      </MotionConfig>
    </Preferinte>
  )
}

function Continut() {
  const { limba, tema, t, setLimba, setTema } = usePreferinte()
  const [id, setId] = useState(idInitial)
  const alg = id === PROPRIU ? null : (algoritm(id) ?? null)
  // un exercitiu de adaptare: pseudocodul algoritmului de pornire si intrarile cu structura
  const ex = adaptareDin(id)
  const [sursa, setSursa] = useState(() => (alg ? sursaIn(alg, limba) : ex ? sursaIn(algoritm(ex.pornire)!, limba) : incarcaPropriu(limba).sursa))
  const [definitii, setDefinitii] = useState<Definitie[]>(() => (alg ? definitiiDin(alg) : ex ? definitiiAdaptare(ex) : incarcaPropriu(limba).definitii))
  const [rulare, setRulare] = useState<RulareCurenta | null>(null)
  const [eroare, setEroare] = useState<Eroare | null>(null)
  const [k, setK] = useState(0)
  // rezultatul pasului curent e inca ascuns sub "?"
  const [ascuns, setAscuns] = useState(false)
  // modul exercitiu: rezultatele apar intai cu "?", cu campul de raspuns
  const [intrebari, setIntrebari] = useState(() => localStorage.getItem(CHEIE_INTREBARI) !== '0')
  const [redare, setRedare] = useState(false)
  const [viteza, setViteza] = useState(2)
  // modul prezentare: textul mai mare, pentru proiector
  const [prezentare, setPrezentare] = useState(false)
  // ?notiune=pivot deschide panoul "Notiuni de baza" la acea notiune
  const [deschise, setDeschise] = useState(() => {
    const ceruta = new URLSearchParams(window.location.search).get('notiune')
    return { ...PANOURI_DESCHISE, notiuni: !!ceruta && !!notiune(ceruta) }
  })
  // intrarile pornesc desfacute pe ecranele late; pe cele inguste raman la rezumat
  const [intrariDeschise, setIntrariDeschise] = useState(() => !window.matchMedia || window.matchMedia('(min-width: 90em)').matches)
  const [notiuneAleasa, setNotiuneAleasa] = useState<{ id: string; cerere: number } | null>(() => {
    const ceruta = new URLSearchParams(window.location.search).get('notiune')
    return ceruta && notiune(ceruta) ? { id: ceruta, cerere: 1 } : null
  })
  const pasCerut = useRef(pasInitial())
  const idAnterior = useRef<string | null>(null)
  const cuIntrebari = useRef(intrebari)
  cuIntrebari.current = intrebari
  // precizia aritmeticii: exemplul din curs cu pivotul 10⁻⁴ cere 3 cifre
  const [cifre, setCifre] = useState(() => cifreDinAdresa() ?? alg?.cifre ?? 0)
  const cifreAlese = useRef(cifre)
  cifreAlese.current = cifre
  // la schimbarea algoritmului, intrarile cu aceleasi nume si tipuri raman (pentru comparatii)
  const [pastreaza, setPastreaza] = useState(() => localStorage.getItem(CHEIE_PASTREAZA) === '1')
  // matricele din formula (L, U, Q, R...), calculate din starea curenta si aratate sub grile
  const [cuVederi, setCuVederi] = useState(() => localStorage.getItem(CHEIE_VEDERI) !== '0')
  // algoritmul si limba curente, pentru ruleaza(), care nu se reface la fiecare randare
  const idCurent = useRef(id)
  idCurent.current = id
  const limbaCurenta = useRef(limba)
  limbaCurenta.current = limba
  // modul exercitiu: raspunsurile date in rularea curenta si verdictul pasului la care s-a raspuns
  const [scor, setScor] = useState({ corecte: 0, total: 0 })
  const [verdict, setVerdict] = useState<{ k: number; corect: boolean } | null>(null)
  // pasii la care s-a raspuns deja: un pas se numara o singura data, oricate raspunsuri ar primi
  const raspunse = useRef(new Set<number>())

  // `pastreazaScor`: aceeasi rulare, reluata doar pentru alta limba
  const ruleaza = useCallback((textSursa: string, defs: Definitie[], pasDorit?: number, pastreazaScor = false) => {
    setRedare(false)
    // pasul din adresa se foloseste o singura data, la prima rulare, chiar daca ea nu reuseste
    const cerut = pasCerut.current
    pasCerut.current = 0
    const r = executa({ id: idCurent.current, sursa: textSursa, definitii: defs, cifre: cifreAlese.current }, limbaCurenta.current)
    if (r.fel === 'eroare') {
      setRulare(null)
      setK(0)
      setAscuns(false)
      setEroare({ linie: r.linie, mesaj: r.mesaj })
      return
    }
    const { pasi } = r.rulare.rez
    setRulare(r.rulare)
    setEroare(null)
    if (!pastreazaScor) {
      setScor({ corecte: 0, total: 0 })
      setVerdict(null)
      raspunse.current.clear()
    }
    const nou = Math.min(pasDorit ?? cerut, pasi.length - 1)
    setK(nou)
    // o rulare noua porneste cu intrebarea primului pas; un pas cerut anume se arata intreg
    if (pasDorit === undefined) setAscuns(nou === 0 && cuIntrebari.current && !!pasi[0].intrebare)
    // la schimbarea limbii textul din editor poate fi altul decat cel rulat: semnul ramane doar unde are ce ascunde
    else setAscuns((a) => a && !!pasi[nou].intrebare)
  }, [])

  // la alt algoritm se ruleaza de la inceput; la alta limba se ruleaza din nou, pastrand pasul
  useEffect(() => {
    const acelasi = idAnterior.current === id
    idAnterior.current = id
    // pseudocodul din biblioteca, needitat, trece in limba noua; la fel sablonul pseudocodului propriu
    const baza = alg ?? (ex ? algoritm(ex.pornire)! : null)
    const sablonVechi = text(limba === 'en' ? 'ro' : 'en', 'propriuSablon')
    const s = baza && eSursa(baza, sursa) ? sursaIn(baza, limba) : id === PROPRIU && sursa === sablonVechi ? text(limba, 'propriuSablon') : sursa
    if (s !== sursa) setSursa(s)
    ruleaza(s, definitii, acelasi ? k : undefined, acelasi)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, limba, ruleaza])

  // adresa tine algoritmul, limba, tema si precizia, ca o reincarcare sa pastreze ce s-a ales
  useEffect(() => {
    const p = new URLSearchParams(window.location.search)
    p.set('algoritm', id)
    p.set('limba', limba)
    p.set('tema', tema === 'intunecat' ? 'dark' : 'light')
    // precizia se scrie cand difera de cea cu care porneste algoritmul: dubla precizie la S_G e cifre=0
    if (cifre !== (algoritm(id)?.cifre ?? 0)) p.set('cifre', String(cifre))
    else p.delete('cifre')
    // pasul din adresa s-a folosit la prima rulare
    p.delete('pas')
    window.history.replaceState(null, '', `?${p}`)
  }, [id, limba, tema, cifre])

  useEffect(() => {
    localStorage.setItem(CHEIE_PASTREAZA, pastreaza ? '1' : '0')
  }, [pastreaza])

  useEffect(() => {
    localStorage.setItem(CHEIE_VEDERI, cuVederi ? '1' : '0')
  }, [cuVederi])

  useEffect(() => {
    if (id === PROPRIU) localStorage.setItem(CHEIE_PROPRIU, JSON.stringify({ sursa, definitii }))
  }, [id, sursa, definitii])

  useEffect(() => {
    localStorage.setItem(CHEIE_INTREBARI, intrebari ? '1' : '0')
    if (!intrebari) setAscuns(false)
  }, [intrebari])

  useEffect(() => {
    document.documentElement.classList.toggle('prezentare', prezentare)
  }, [prezentare])

  // `cuIntrarile`: intrarile raman chiar fara bifa "pastreaza" (trecerea din panoul de comparatie)
  const alege = (nou: string, cuIntrarile = false) => {
    setId(nou)
    if (nou === PROPRIU) {
      const s = incarcaPropriu(limba)
      setSursa(s.sursa)
      setDefinitii(s.definitii)
      // pseudocodul propriu porneste in dubla precizie, ca exercitiile; nu ia cele 3 cifre de la S_G
      setCifre(0)
      cifreAlese.current = 0
      return
    }
    const e = adaptareDin(nou)
    if (e) {
      setSursa(sursaIn(algoritm(e.pornire)!, limba))
      setDefinitii(definitiiAdaptare(e))
      setCifre(0)
      cifreAlese.current = 0
      return
    }
    const a = algoritm(nou)!
    setSursa(sursaIn(a, limba))
    // cu "pastreaza", intrarile raman cand noul algoritm are aceleasi nume si tipuri, si precizia la fel
    const potrivite = (pastreaza || cuIntrarile) && a.intrari.every((i) => definitii.some((d) => d.nume.trim() === i.nume && d.tip === i.tip))
    if (potrivite) return
    setDefinitii(definitiiDin(a))
    // precizia exemplului, sau dubla precizie
    setCifre(a.cifre ?? 0)
    cifreAlese.current = a.cifre ?? 0
  }

  // algoritmul apelat la pasul curent, deschis cu intrarile apelului, cu aceeasi precizie
  const deschideApel = (a: { id: string; intrari: IntrariMotor }) => {
    const nou = algoritm(a.id)
    if (!nou) return
    setId(a.id)
    setSursa(sursaIn(nou, limba))
    setDefinitii(nou.intrari.map((i) => ({ nume: i.nume, tip: i.tip, text: textDinValoare(a.intrari[i.nume]) })))
  }

  // alta precizie: se ruleaza din nou, cu aceleasi intrari
  const schimbaCifre = (c: number) => {
    setCifre(c)
    cifreAlese.current = c
    ruleaza(sursa, definitii)
  }

  // valori noi cerute anume ("aleator", exemplul initial): se si ruleaza
  const cuValori = (noi: Definitie[]) => {
    setDefinitii(noi)
    ruleaza(sursa, noi)
  }

  // un contraexemplu din curs: valorile lui, in dubla precizie, si rularea
  const incarcaContraexemplu = (c: Contraexemplu) => {
    if (!alg) return
    setCifre(0)
    cifreAlese.current = 0
    cuValori(alg.intrari.map((i) => ({ nume: i.nume, tip: i.tip, text: textDinValoare(c.valori[i.nume]) })))
  }

  // un exemplu de conditionare din carte: matricea sistemului si b, in dubla precizie, si rularea
  const incarcaExemplu = (ex: ExempluCarte) => {
    if (!alg?.conditionare) return
    setCifre(0)
    cifreAlese.current = 0
    const valori: Record<string, number[] | number[][]> = { [alg.conditionare.matrice]: ex.A, b: ex.b }
    cuValori(alg.intrari.map((i) => ({ nume: i.nume, tip: i.tip, text: textDinValoare(valori[i.nume] ?? i.exemplu) })))
  }

  const deschide = (p: NumePanou) => (d: boolean) => setDeschise((s) => ({ ...s, [p]: d }))

  const rez = rulare?.rez ?? null
  // textul din editor sau intrarile s-au schimbat de la ultima rulare: grilele arata valorile vechi
  const invechit = !!rulare && (rulare.din.sursa !== sursa || !aceleasi(rulare.din.definitii, definitii))
  const total = rez?.pasi.length ?? 0
  const d = useMemo(() => (rulare ? deriva(rulare, alg, k) : null), [rulare, alg, k])
  const pas = d?.pas

  // Merge la pasul `nou`. Cu `intreaba`, rezultatul lui ramane ascuns pana la urmatorul pas inainte.
  const mergi = useCallback(
    (nou: number, intreaba = false) => {
      if (!rez) return
      const tinta = Math.min(Math.max(nou, 0), rez.pasi.length - 1)
      setK(tinta)
      setAscuns(intreaba && intrebari && !!rez.pasi[tinta].intrebare)
    },
    [rez, intrebari],
  )

  // Un pas inainte dezvaluie intai rezultatul ascuns, apoi trece la pasul urmator.
  const inainte = useCallback(() => {
    if (ascuns) setAscuns(false)
    else mergi(k + 1, true)
  }, [ascuns, k, mergi])

  // Un pas inapoi ascunde intai rezultatul pasului curent, apoi trece la pasul dinainte.
  const inapoi = useCallback(() => {
    if (!ascuns && intrebari && pas?.intrebare) setAscuns(true)
    else if (k > 0) mergi(k - 1)
  }, [ascuns, intrebari, pas, k, mergi])

  useEffect(() => {
    if (!redare) return
    if (k >= total - 1 && !ascuns) {
      setRedare(false)
      return
    }
    const factor = (pas && RITM[pas.fel]) ?? 1
    const timer = setTimeout(inainte, (1000 / viteza) * factor * (ascuns ? PARTE_INTREBARE : 1))
    return () => clearTimeout(timer)
  }, [redare, k, ascuns, total, viteza, pas, inainte])

  // urmatorul sau precedentul pas care schimba ceva in grile
  const laScriere = useCallback(
    (directie: 1 | -1) => {
      if (!rez) return
      let tinta = directie > 0 ? rez.pasi.length - 1 : 0
      for (let s = k + directie; s >= 0 && s < rez.pasi.length; s += directie) {
        if (cuScriere(rez.pasi[s])) {
          tinta = s
          break
        }
      }
      mergi(tinta, directie > 0)
    },
    [rez, k, mergi],
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tinta = e.target as HTMLElement
      // pe un meniu, stanga si dreapta merg prin pasi (sus si jos raman ale meniului); in rest, campurile isi pastreaza tastele
      const meniu = tinta.tagName === 'SELECT' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')
      // telecomanda trimite PageDown si PageUp: in modul prezentare fac un pas, ca sagetile, si cand focusul
      // a ramas pe un meniu sau pe cursorul urmei; in afara lui deruleaza pagina
      const telecomanda = prezentare && (e.key === 'PageDown' || e.key === 'PageUp')
      if (!meniu && tinta.closest(telecomanda ? '.editor, textarea, input:not([type="range"])' : '.editor, textarea, input, select')) return
      if (e.ctrlKey || e.metaKey || e.altKey) return
      // spatiul pe un buton sau pe un titlu de panou il apasa, nu porneste redarea
      if (e.key === ' ' && tinta.closest('button, summary, a, label')) return
      if (e.key === 'ArrowRight' || (telecomanda && e.key === 'PageDown')) {
        if (e.shiftKey) laScriere(1)
        else inainte()
      } else if (e.key === 'ArrowLeft' || (telecomanda && e.key === 'PageUp')) {
        if (e.shiftKey) laScriere(-1)
        else inapoi()
      } else if (e.key === 'Home') mergi(0, true)
      else if (e.key === 'End') mergi(total - 1)
      else if (e.key === ' ') setRedare((r) => !r)
      else if (e.key === 'e' || e.key === 'E') setIntrebari((v) => !v)
      else if (e.key === 'p' || e.key === 'P') setPrezentare((v) => !v)
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [total, laScriere, inainte, inapoi, mergi, prezentare])

  const porneste = (r: boolean) => {
    if (r && k >= total - 1) mergi(0, true)
    setRedare(r)
  }

  // latimea coloanelor unei grile din formula: cel mai lung text din fiecare coloana la pasul curent
  // (valorile ei se recalculeaza la fiecare pas, deci nu au o urma din care sa se ia latimea)
  const latimiVedere = (t: Tablou): number[] => {
    const n = t.tip === 'vector' ? 1 : t.n
    const l: number[] = Array.from({ length: n }, () => 1)
    t.d.forEach((v, idx) => (l[idx % n] = Math.max(l[idx % n], fmtCelula(v).length)))
    return l
  }

  const dinBiblioteca = !!d?.dinBiblioteca
  const tablouri = d?.tablouri ?? []
  const verificari = d?.verificari ?? []
  const zerouri = d?.zerouri ?? null
  const iteratii = d?.iteratii ?? []
  // matricele din formula algoritmului din biblioteca, la pasul curent
  // (cat rezultatul pasului e ascuns, cele de dinaintea lui: altfel ar arata raspunsul)
  const pasVederi = ascuns ? Math.max(k - 1, 0) : k
  const listaVederi = useMemo(() => (rulare && dinBiblioteca && alg ? vederi(alg, rulare.program, rulare.rez, rulare.intrari, pasVederi) : []), [rulare, dinBiblioteca, alg, pasVederi])
  // una dintre matricele aratate are elemente inca necalculate: legenda spune ce este o celula goala
  const cuGoale = cuVederi && listaVederi.some((v) => !!v.necalculate?.size)
  const etape = useMemo(() => (rulare ? etapele(rulare, alg, limba) : []), [alg, rulare, limba])
  const vazute = iteratii.filter((p) => p.pas <= k).length

  const sistem = d?.sistem ?? null
  const inSistem = (nume: string) => !!sistem && (nume === sistem.A || nume === sistem.x || nume === sistem.b)
  const esteIntrare = (nume: string) => definitii.some((d) => d.nume.trim() === nume)
  // faza algoritmului (SQR pune QR, d = Qᵀb si substitutia unul dupa altul)
  const faza = alg?.faze && dinBiblioteca && pas && pas.linie > 0 ? alg.faze.findIndex((f) => pas.linie >= f.linii[0] && pas.linie <= f.linii[1]) : -1

  const intrariScalare = new Set(definitii.filter((d) => d.tip === 'scalar').map((d) => d.nume.trim()))
  const scalari = pas
    ? Object.entries(pas.scalari)
        .filter(([n]) => n !== 'n' && n !== 'm' && !intrariScalare.has(n))
        .map(([nume, v]) => `${nume} = ${ascuns && pas.scalarScris?.nume === nume ? '?' : fmtCelula(v)}`)
    : []
  // linia de pseudocod a pasului, citata in card
  const textLinie = pas && pas.linie > 0 && rulare ? (rulare.din.sursa.split('\n')[pas.linie - 1] ?? '').trim() : ''
  // prima propozitie spune locul din curs; restul, ce difera aici fata de slide, se deschide la cerere
  const [locCurs, ...restCurs] = alg ? alg.curs[limba].split(/(?<=\.) (?=\p{Lu})/u) : []
  const paleta = PALETA[tema]
  const celuleTotal = tablouri.reduce((s, [, t]) => s + t.d.length, 0)
  const animat = celuleTotal <= CELULE_ANIMATE
  const compact = celuleTotal > CELULE_COMPACT
  const durata = Math.min(0.35, 0.6 / viteza)
  const linieEroare = eroare?.linie ?? (rez?.final === 'eroare' && k === total - 1 && pas ? pas.linie : null)
  // formula de cost a algoritmului, evaluata pentru intrarile rulate, langa flopii numarati
  const estimat = alg && dinBiblioteca && rulare ? costEstimat(rulare, alg, iteratii.length) : null
  // flopii algoritmului pentru matrice oarecare din care e adaptat acesta, pe aceleasi intrari
  const plin = useMemo(() => (alg && dinBiblioteca && rulare ? costBaza(rulare, alg, limba) : null), [alg, dinBiblioteca, rulare, limba])
  // ce trebuie sa raspunda studentul la pasul curent, cat timp rezultatul e ascuns
  const dorit = ascuns && pas ? asteptat(pas) : null
  const n = rulare?.rez.scalari.n
  const nota = alg?.direct && dinBiblioteca && n && iteratii[vazute - 1] ? t(n < 6 ? 'convergentaDirectMic' : 'convergentaDirect', nrFlopi(limba, iteratii[vazute - 1].flopi), n, alg.direct.nume[limba], nrFlopi(limba, alg.direct.flopi(n))) : undefined

  // verificarea: inainte de ultimul pas, la ultimul pas, sau dupa o oprire
  const stareVerificare: 'inainte' | 'gata' | 'oprit' = rulare?.rez.final !== 'gata' ? 'oprit' : k === total - 1 ? 'gata' : 'inainte'
  const cuVerificare = !!alg
  // la sfarsit panoul de verificare se deschide singur
  useEffect(() => {
    if (cuVerificare && stareVerificare === 'gata') setDeschise((s) => ({ ...s, verificare: true }))
  }, [cuVerificare, stareVerificare])

  const geometrie = !!alg && dinBiblioteca && !!rulare && areGeometrie(alg.geometrie, rulare.intrari, rulare.program, rulare.rez)
  // invariantul se verifica si pe un pseudocod modificat, cat timp are tablourile algoritmului
  // in modul exercitiu, invariantul algoritmului de pornire: o adaptare corecta il pastreaza
  const algInvariant = alg ?? (ex ? (algoritm(ex.pornire) ?? null) : null)
  const cuInvariant = !!(algInvariant?.invariant ?? algInvariant?.fisa?.invariant) && !!rulare
  const inv = useMemo(() => (cuInvariant && rulare ? invariant(algInvariant!, rulare.program, rulare.rez, rulare.intrari, k) : null), [cuInvariant, algInvariant, rulare, k])
  const etapa = etapaCurenta(etape, pas && pas.linie > 0 ? pas.linie : null)
  const ultimaIteratie = iteratii[vazute - 1]
  const rezumatVerificare = stareVerificare === 'inainte' ? t('verificareRezumatLaFinal') : stareVerificare === 'oprit' ? (verificari.length ? '' : t('verificareRezumatOprit')) : verificari.every(randOk) ? t('verificareOk') : t('verificareRau')
  const rezumatIntrari = [...definitii.map(rezumatDefinitie), cifre > 0 ? t('cifreScurt', cifre) : t('dublaScurt')].join(' · ')
  const numeFisier = alg ? alg.id : 'program'

  // celulele pasului curent si pivotul pasului k, in ordinea in care un rol il acopera pe altul in grila:
  // pivotul ramane pivot si cand pasul il citeste, dar nu si cand se scrie in celula lui (interschimbarea)
  const celulePas = [...(pas?.celule ?? []), ...(pas?.pivot ?? [])].sort((a, b) => PRIORITATE[a.rol] - PRIORITATE[b.rol])
  const grila = ([nume, tablou]: readonly [string, Tablou]) => (
    <Grila
      key={nume}
      nume={nume}
      tablou={tablou}
      celule={celulePas}
      gata={d?.gata.get(nume)}
      mult={d?.pastrate.get(nume)}
      householder={d?.householder.get(nume)}
      zerouri={zerouri?.get(nume)}
      latimi={d?.latimi.get(nume)}
      ecuatie={inSistem(nume) ? d?.ecuatie?.linie : undefined}
      pasIdx={k}
      fel={pas?.fel}
      intrebare={ascuns}
      durata={durata}
      animat={animat}
    />
  )
  // necunoscuta nu exista inca (S_G o creeaza cu x ← b): locul ei in ecuatie, gol
  const fantoma = (nume: string, n: number) => (
    <figure key={nume} className="grila fantoma" aria-label={t('ecuatieFantoma', nume)}>
      <figcaption>
        {nume} <span>{n}</span>
      </figcaption>
      <div className="celule" style={{ gridTemplateColumns: 'var(--indice) var(--cel-min)' }}>
        {Array.from({ length: n }, (_, i) => (
          <div key={i} className="rand">
            <div className="indice">{i + 1}</div>
            <div className="celula" />
          </div>
        ))}
      </div>
    </figure>
  )

  return (
    <div className="aplicatie">
      <header>
        <div className="marca" aria-hidden="true">
          MN
        </div>
        <h1>{t('titlu')}</h1>
        <label className="alegere">
          {t('algoritm')}
          <select value={id} onChange={(e) => alege(e.target.value)}>
            {CATALOG.flatMap((c) => c.grupuri).map(({ grup, algoritmi }) => (
              <optgroup key={grup.id} label={grup.titlu[limba]}>
                {algoritmi.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.titlu[limba]}
                  </option>
                ))}
              </optgroup>
            ))}
            <optgroup label={t('adaptari')}>
              {ADAPTARI.map((a) => (
                <option key={a.id} value={PREFIX_ADAPTARE + a.id}>
                  {a.titlu[limba]}
                </option>
              ))}
            </optgroup>
            <option value={PROPRIU}>{t('propriu')}</option>
          </select>
        </label>
        <span className="spatiu" />
        <button type="button" className="icon" aria-pressed={prezentare} title={t('prezentareAjutor')} onClick={() => setPrezentare((v) => !v)}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <rect x="1.5" y="2.5" width="13" height="8.5" rx="1" />
            <path d="M8 11v3M5 14h6" />
          </svg>
          <span className="vizual-ascuns">{t('prezentare')}</span>
        </button>
        <button type="button" className="icon" title={t('schimbaTema')} onClick={() => setTema(tema === 'intunecat' ? 'luminos' : 'intunecat')}>
          {tema === 'intunecat' ? (
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <circle cx="8" cy="8" r="3" />
              <path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1" />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M13.5 10A6 6 0 0 1 6 2.5a6 6 0 1 0 7.5 7.5z" />
            </svg>
          )}
          <span className="vizual-ascuns">{tema === 'intunecat' ? t('temaLuminoasa') : t('temaIntunecata')}</span>
        </button>
        <button type="button" className="preferinta" title={t('schimbaLimba')} onClick={() => setLimba(limba === 'ro' ? 'en' : 'ro')}>
          {limba === 'ro' ? 'EN' : 'RO'}
        </button>
        <details className="taste">
          <summary>{t('taste')}</summary>
          <ul>
            {t('tasteLista')
              .split('\n')
              .map((r) => r.split('|'))
              .map(([taste, ce]) => (
                <li key={taste}>
                  <kbd>{taste}</kbd>
                  <span>{ce}</span>
                </li>
              ))}
          </ul>
        </details>
      </header>

      <section className="cod" aria-label={t('pseudocod')}>
        <div className="antet-cod">
          <h2>{t('pseudocod')}</h2>
          <button type="button" className={invechit ? 'principal' : ''} title={t('ruleazaScurt')} onClick={() => ruleaza(sursa, definitii)}>
            {t('ruleaza')}
          </button>
        </div>
        <Editor
          text={sursa}
          onChange={setSursa}
          onRun={() => ruleaza(sursa, definitii)}
          linie={pas?.linie ?? null}
          eroare={linieEroare}
          anotare={(d && anotareLinie(d)) || null}
          tema={tema}
        />
        {eroare && (
          <p className="eroare" role="alert">
            {eroare.linie ? `${t('linia', eroare.linie)}: ` : ''}
            {eroare.mesaj}
          </p>
        )}
        <details className="intrari-panou" open={intrariDeschise} onToggle={(e) => setIntrariDeschise((e.currentTarget as HTMLDetailsElement).open)}>
          <summary>
            <h2>{t('intrari')}</h2>
            <span className="rezumat">{rezumatIntrari}</span>
          </summary>
          <div className="continut">
            {alg && (
              <div className="titlu-intrari">
                <label className="bifa" title={t('pastreazaAjutor')}>
                  <input type="checkbox" checked={pastreaza} onChange={(e) => setPastreaza(e.target.checked)} />
                  {t('pastreaza')}
                </label>
              </div>
            )}
            <Intrari
              definitii={definitii}
              // in modul exercitiu, intrarile algoritmului de pornire: b urmeaza dimensiunea matricei
              cerute={alg?.intrari ?? (ex ? algoritm(ex.pornire)!.intrari : [])}
              onChange={setDefinitii}
              onAleator={cuValori}
              onExemplu={
                alg
                  ? () => {
                      setCifre(alg.cifre ?? 0)
                      cifreAlese.current = alg.cifre ?? 0
                      cuValori(definitiiDin(alg))
                    }
                  : undefined
              }
            />
            {alg?.contraexemple && (
              <details className="contraexemple">
                <summary title={t('contraexempleAjutor')}>{t('contraexemple', alg.contraexemple.length)}</summary>
                <ul>
                  {alg.contraexemple.map((c) => (
                    <li key={c.titlu.ro}>
                      <button type="button" className="mic" onClick={() => incarcaContraexemplu(c)}>
                        {c.titlu[limba]}
                      </button>
                      <p>{c.explicatie[limba]}</p>
                    </li>
                  ))}
                </ul>
              </details>
            )}
            <label className="precizie" title={t('precizieAjutor')}>
              {t('aritmetica')}
              <select value={cifre} onChange={(e) => schimbaCifre(Number(e.target.value))}>
                {PRECIZII.map((c) => (
                  <option key={c} value={c}>
                    {c === 0 ? t('dublaPrecizie') : t('cifreSemnificative', c)}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </details>
      </section>

      <section className={`scena${invechit ? ' veche' : ''}`} aria-label={t('pasulCurent')}>
        {invechit && (
          <p className="invechit" role="status">
            {t('invechit')}
            <button type="button" className="mic" onClick={() => ruleaza(sursa, definitii)}>
              {t('ruleazaDinNou')}
            </button>
          </p>
        )}
        {rez && rez.final !== 'gata' && k < total - 1 && (
          <p className="invechit oprire" role="status">
            {t(rez.final === 'eroare' ? 'seOpresteEroare' : 'seOpresteStop', total, rez.pasi[total - 1].mesaj ?? '')}
            <button type="button" className="mic" onClick={() => mergi(total - 1)}>
              {t('mergiAcolo')}
            </button>
          </p>
        )}
        {!rulare && <p className="ajutor fara-urma">{t('faraUrma')}</p>}
        {/* in timpul redarii cititorul de ecran nu e intrerupt la fiecare pas */}
        <div className="pas" aria-live={redare ? 'off' : 'polite'} aria-atomic="true">
          <div className="stare-rand">
            <p className="stare">
              {pas && (
                <>
                  <strong>{t('pasul', k + 1, total)}</strong>
                  {pas.linie > 0 && <span> · {t('linia', pas.linie)}</span>}
                  <span> · {nrFlopi(limba, pas.flopi)}</span>
                  {rulare && rulare.din.cifre > 0 && <span> · {t('cuCifre', rulare.din.cifre)}</span>}
                </>
              )}
            </p>
            <div className="mod" role="group" aria-label={t('mod')}>
              <span className="segmente">
                <button type="button" aria-pressed={!intrebari} title={t('parcurgereAjutor')} onClick={() => setIntrebari(false)}>
                  {t('parcurgere')}
                </button>
                <button type="button" aria-pressed={intrebari} title={t('intrebariAjutor')} onClick={() => setIntrebari(true)}>
                  {t('exercitiu')}
                </button>
              </span>
              {intrebari && scor.total > 0 && <span className="scor">{t('scor', scor.corecte, scor.total)}</span>}
            </div>
          </div>
          {pas && (pas.linie > 0 || scalari.length > 0) && (
            <p className="linie">
              {pas.linie > 0 && (
                <>
                  <span className="nr">{t('linia', pas.linie)}</span>
                  <code>{textLinie}</code>
                </>
              )}
              {scalari.length > 0 && <span className="valori">{scalari.join(', ')}</span>}
            </p>
          )}
          {pas?.apel && (
            <p className="apel-card">
              <span>{t('apelRezumat', pas.apel.id, nrPasi(limba, pas.apel.pasi), nrFlopi(limba, pas.apel.flopi))}</span>
              <button type="button" className="mic" onClick={() => deschideApel(pas.apel!)}>
                {t('apelDeschide', pas.apel.id)}
              </button>
            </p>
          )}
          {d?.ecuatie && (
            <p className="ecuatie-card">
              <span className="nr">{t('ecuatia', d.ecuatie.linie)}</span>
              <Formula tex={d.ecuatie.curenta.tex} inline />
              {!ascuns && d.ecuatie.curenta.verificare && (
                <span className={`cu-valori${d.ecuatie.curenta.satisfacuta ? ' satisfacuta' : ''}`}>
                  {t('ecuatiaCuValori', sistem!.x)} <Formula tex={d.ecuatie.curenta.verificare} inline />
                </span>
              )}
            </p>
          )}
          <Formula tex={ascuns ? pas?.intrebare : pas?.formula} />
          {ascuns && (
            <div className="actiuni-pas">
              {dorit !== null && (
                <Raspuns
                  key={k}
                  dorit={dorit}
                  onRaspuns={(corect) => {
                    // dupa un pas inapoi, pasul se poate rezolva din nou, dar se numara o singura data
                    if (!raspunse.current.has(k)) {
                      raspunse.current.add(k)
                      setScor((s) => ({ corecte: s.corecte + (corect ? 1 : 0), total: s.total + 1 }))
                    }
                    setVerdict({ k, corect })
                    setAscuns(false)
                  }}
                />
              )}
              <button type="button" className="mic arata" onClick={inainte}>
                {t('arataRezultatul')}
              </button>
            </div>
          )}
          {verdict?.k === k && !ascuns && (
            <p className={`verdict ${verdict.corect ? 'corect' : 'gresit'}`} role="status">
              {verdict.corect ? t('raspunsCorect') : t('raspunsGresit')} {t('scor', scor.corecte, scor.total)}
            </p>
          )}
          {pas?.mesaj && <p className={`mesaj ${pas.final ?? ''}`}>{pas.mesaj}</p>}
          {pas?.final === 'gata' && cuVerificare && verificari.length > 0 && (
            <>
              <RanduriVerificare randuri={verificari} clasa="verificare-scurta" />
              <p className="catre-verificare">
                <a
                  href="#panou-verificare"
                  onClick={(e) => {
                    e.preventDefault()
                    setDeschise((s) => ({ ...s, verificare: true }))
                    document.getElementById('panou-verificare')?.scrollIntoView({ block: 'start' })
                  }}
                >
                  {t('detaliiVerificare')}
                </a>
              </p>
            </>
          )}
          <OperatiiPas operatii={pas?.operatii} />
        </div>
        {!animat && <p className="ajutor matrice-mare">{t('matriceMare', CELULE_ANIMATE)}</p>}
        {faza >= 0 && (
          <p className="faza">
            <span className="nr">{t('faza', faza + 1, alg!.faze!.length)}</span>
            <Formula tex={alg!.faze![faza].tex} inline />
            <span className="text">{alg!.faze![faza].text[limba]}</span>
          </p>
        )}
        <div className={`grile${compact ? ' compact' : ''}`}>
          {d && sistem ? (
            <>
              {tablouri.filter(([nume]) => !inSistem(nume) && esteIntrare(nume)).map(grila)}
              <div className="ecuatie" role="group" aria-label={t('ecuatieGrup', `${sistem.A} ${sistem.x} = ${sistem.b}`)}>
                {sistem.tex && (
                  <div className="titlu-ecuatie">
                    <Formula tex={sistem.tex} inline />
                  </div>
                )}
                {grila([sistem.A, d.stare[sistem.A]])}
                <span className="op" aria-hidden="true">
                  ·
                </span>
                {d.stare[sistem.x] ? grila([sistem.x, d.stare[sistem.x]]) : fantoma(sistem.x, (d.stare[sistem.b] as Vector).n)}
                <span className="op" aria-hidden="true">
                  =
                </span>
                {grila([sistem.b, d.stare[sistem.b]])}
              </div>
              {tablouri.filter(([nume]) => !inSistem(nume) && !esteIntrare(nume)).map(grila)}
            </>
          ) : (
            tablouri.map(grila)
          )}
        </div>
        {listaVederi.length > 0 && (
          <div className="vederi">
            <label className="bifa" title={t('vederiAjutor')}>
              <input type="checkbox" checked={cuVederi} onChange={(e) => setCuVederi(e.target.checked)} />
              {t('vederiArata')}
            </label>
            {cuVederi && (
              <div className={`grile vederi-grile${compact ? ' compact' : ''}`}>
                {listaVederi.map((v) => (
                  <div key={v.nume} className="vedere">
                    <Grila nume={v.nume} tablou={v.tablou} celule={[]} necalculate={v.necalculate} latimi={latimiVedere(v.tablou)} pasIdx={k} intrebare={false} durata={0} animat={false} />
                    <p className="explicatie">{v.text[limba]}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        <div className="legenda-rand">
          <ul className="legenda" aria-label={t('legenda')}>
            {ROLURI_LEGENDA.map((rol) => (
              <li key={rol}>
                <span className={`celula rol-${rol}`} style={{ backgroundColor: paleta[rol] }} aria-hidden="true" />
                {t(TEXT_ROL[rol]!)}
              </li>
            ))}
            {zerouri && (
              <li>
                <span className="celula rol-neatins zero-stiut" style={{ backgroundColor: paleta.neatins }} aria-hidden="true" />
                {t('zeroStiut')}
              </li>
            )}
            {cuGoale && (
              <li>
                <span className="celula goala" aria-hidden="true" />
                {t('vedereGol')}
              </li>
            )}
          </ul>
          <details className="legenda-explicatii">
            <summary>{t('ceInseamna')}</summary>
            <ul>
              {ROLURI_LEGENDA.map((rol) => (
                <li key={rol}>{t(EXPLICATII[rol])}</li>
              ))}
              {zerouri && <li>{t('legendaZero')}</li>}
              {cuGoale && <li>{t('legendaGol')}</li>}
            </ul>
          </details>
        </div>
      </section>

      <Comenzi
        k={k}
        total={total}
        poateInapoi={k > 0 || (!ascuns && intrebari && !!pas?.intrebare)}
        poateInainte={k < total - 1 || ascuns}
        ascuns={ascuns}
        redare={redare}
        viteza={viteza}
        marcaje={d?.marcaje ?? []}
        onK={(x) => mergi(x, x === 0)}
        onInainte={inainte}
        onInapoi={inapoi}
        onScriere={laScriere}
        onRedare={porneste}
        onViteza={setViteza}
      />

      <aside className="sertar" aria-label={t('panouri')}>
        {ex && (
          <Panou clasa="adaptare" titlu={t('adaptare')} deschis={deschise.adaptare} onToggle={deschide('adaptare')}>
            <ExercitiuAdaptare
              ex={ex}
              sursaRulata={rulare?.din.sursa ?? null}
              intrariRulate={rulare?.intrari}
              onSolutie={(s) => {
                setSursa(s)
                ruleaza(s, definitii)
              }}
            />
          </Panou>
        )}
        <Panou clasa="despre" titlu={t('despre')} rezumat={alg ? rezumatCost(alg.cost[limba]) : undefined} deschis={deschise.despre} onToggle={deschide('despre')}>
          <p className="descriere">
            {alg ? alg.descriere[limba] : t('propriuAjutor')}
            {alg && (
              <span className="cost">
                {' '}
                {t('cost')}: {alg.cost[limba]}.
                {estimat !== null && <> {estimat === rulare!.rez.flopi ? t('costExact', nrFlopi(limba, estimat)) : t('costEstimat', nrFlopi(limba, Math.round(estimat)), nrFlopi(limba, rulare!.rez.flopi))}</>}
                {plin && <> {t('costPlin', plin.titlu, nrFlopi(limba, plin.flopi))}</>}
              </span>
            )}
          </p>
          {alg &&
            (restCurs.length > 0 ? (
              <details className="in-curs">
                <summary>
                  <span>{t('inCurs')}</span> {locCurs}
                </summary>
                <p>{restCurs.join(' ')}</p>
              </details>
            ) : (
              <p className="in-curs">
                <span>{t('inCurs')}</span> {locCurs}
              </p>
            ))}
          {alg && (
            <details className="practic">
              <summary>{t('inPractica')}</summary>
              <p>{alg.practic[limba]}</p>
            </details>
          )}
          {alg && alg.notiuni.length > 0 && (
            <p className="etichete">
              <span>{t('notiuniNecesare')}</span>
              {alg.notiuni.map((x) => (
                <button
                  key={x}
                  type="button"
                  className="chip"
                  onClick={() => {
                    setNotiuneAleasa({ id: x, cerere: Date.now() })
                    setDeschise((s) => ({ ...s, notiuni: true }))
                  }}
                >
                  {notiune(x)?.titlu[limba] ?? x}
                </button>
              ))}
            </p>
          )}
        </Panou>
        <Panou
          clasa="operatii"
          titlu={t('operatii')}
          rezumat={etapa ? (etapa.de === etapa.la ? t('linia', etapa.de) : t('liniile', etapa.de, etapa.la)) : undefined}
          deschis={deschise.operatii}
          onToggle={deschide('operatii')}
        >
          <OperatiiAlgoritm forma={dinBiblioteca ? alg?.forma : undefined} etape={etape} linie={pas && pas.linie > 0 ? pas.linie : null} />
        </Panou>
        {cuInvariant && (
          <Panou
            clasa="invariant"
            titlu={t('invariant')}
            rezumat={inv ? `${nrPasi(limba, inv.complete, true)} · ${invariantOk(inv, rulare!.din.cifre) ? t('verificareOk') : t('verificareRau')}` : undefined}
            deschis={deschise.invariant}
            onToggle={deschide('invariant')}
          >
            <Invariant inv={inv} cifre={rulare!.din.cifre} onPas={(x) => mergi(x)} />
          </Panou>
        )}
        {iteratii.length >= 2 && (
          <Panou
            clasa="convergenta"
            titlu={t('convergenta')}
            rezumat={ultimaIteratie ? relatie(ultimaIteratie) : undefined}
            deschis={deschise.convergenta}
            onToggle={deschide('convergenta')}
          >
            <Convergenta puncte={iteratii} vazute={vazute} onPas={(x) => mergi(x)} nota={nota} />
          </Panou>
        )}
        {geometrie && (
          <Panou clasa="geometrie" titlu={t('geometrie')} deschis={deschise.geometrie} onToggle={deschide('geometrie')}>
            <Geometrie fel={alg!.geometrie as FelGeometrie} program={rulare!.program} rez={rulare!.rez} intrari={rulare!.intrari} k={k} ascuns={ascuns} />
          </Panou>
        )}
        {cuVerificare && (
          <Panou clasa="verificare" titlu={t('verificare')} rezumat={rezumatVerificare} deschis={deschise.verificare} onToggle={deschide('verificare')}>
            <Verificare randuri={verificari} stare={stareVerificare} cifre={rulare?.din.cifre ?? 0} onFinal={() => mergi(total - 1)} />
          </Panou>
        )}
        {alg && dinBiblioteca && rulare && rulare.rez.final === 'gata' && alg.conditionare && (
          <Panou clasa="conditionare" titlu={t('conditionare')} deschis={deschise.conditionare} onToggle={deschide('conditionare')}>
            <Conditionare alg={alg} intrari={rulare.intrari} onExemplu={incarcaExemplu} deschis={deschise.conditionare} />
          </Panou>
        )}
        {alg && dinBiblioteca && rulare && areCostPeN(alg) && (
          <Panou clasa="cost-n" titlu={t('costN')} deschis={deschise.costN} onToggle={deschide('costN')}>
            <CostPeN alg={alg} intrari={rulare.intrari} deschis={deschise.costN} />
          </Panou>
        )}
        {rulare && (
          <Panou clasa="scalare" titlu={t('scalare')} deschis={deschise.scalare} onToggle={deschide('scalare')}>
            <Scalare key={id} alg={dinBiblioteca ? alg : null} program={rulare.program} intrari={rulare.intrari} rez={rulare.rez} deschis={deschise.scalare} />
          </Panou>
        )}
        {alg && dinBiblioteca && rulare && (
          <Panou clasa="comparatie" titlu={t('comparatie')} deschis={deschise.comparatie} onToggle={deschide('comparatie')}>
            <Comparatie alg={alg} rez={rulare.rez} intrari={rulare.intrari} cifre={rulare.din.cifre} definitii={rulare.din.definitii} onTreci={(nou) => alege(nou, true)} />
          </Panou>
        )}
        <Panou clasa="python" titlu={t('codPython')} rezumat={`${numeFisier}.py`} deschis={deschise.python} onToggle={deschide('python')}>
          <CodPython
            nume={numeFisier}
            sursa={sursa}
            definitii={definitii}
            // lista de iesiri si forma patrata sunt ale pseudocodului din biblioteca, nu ale unuia editat
            iesiri={alg && eSursa(alg, sursa) ? alg.iesiri : undefined}
            patrata={!!alg && eSursa(alg, sursa) && estePatrata(alg.intrari.find((i) => i.tip === 'matrice')?.natura)}
            numpy={alg && eSursa(alg, sursa) && alg.intrari.every((i) => definitii.some((d) => d.nume.trim() === i.nume && d.tip === i.tip)) ? alg.numpy : undefined}
            cifre={cifre}
            deschis={deschise.python}
          />
        </Panou>
        <Panou clasa="notiuni" titlu={t('notiuni')} deschis={deschise.notiuni} onToggle={deschide('notiuni')}>
          {deschise.notiuni && <Notiuni tinta={notiuneAleasa?.id ?? null} cerere={notiuneAleasa?.cerere ?? 0} />}
        </Panou>
      </aside>
    </div>
  )
}

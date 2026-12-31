// Ce este deschis și ales pe pagină. Doar aici se citesc și se scriu adresa și localStorage; limba și tema
// le ține `Preferinte`.
import { useEffect, useMemo, useState } from 'react'
import { algoritm } from '../biblioteca'
import type { Limbaj } from '../componente/CodTradus'
import { text } from '../i18n'
import type { Definitie } from '../intrari'
import type { Limba } from '../motor/mesaje'
import { notiune } from '../notiuni'
import type { Tema } from '../preferinte'
import { PRECIZII, dinAdresa, type Fila } from '../stare-pagina'
import { lentilaDePornire, type Lentila } from '../straturi'
import { PROPRIU, eSursa, esteProblema, type Problema } from './problema'

const CHEIE_PROPRIU = 'mn.propriu'
const CHEIE_INTREBARI = 'mn.intrebari'
const CHEIE_PASTREAZA = 'mn.pastreaza'
const CHEIE_VEDERI = 'mn.vederi'

// Cu ce se deschide pagina.
export interface Inceput {
  id: string
  // null: precizia cu care pornește algoritmul
  cifre: number | null
  // pasul cerut, de la 0
  pas: number
  // noțiunea cerută, dacă există
  notiune: string | null
  // fila cerută; null: o alege pagina
  fila: Fila | null
  limbajCod: Limbaj
  // modul exercițiu, ales data trecută
  intrebari: boolean
}

// ?algoritm=GPP, ?algoritm=propriu sau ?algoritm=adaptare:<id> deschide acel program, ?pas=12 sare la acel pas,
// ?cifre=3 pornește cu aritmetica pe 3 cifre semnificative, iar ?cifre=0 cu dublă precizie; se primesc doar
// preciziile din meniu, ca meniul să arate aritmetica folosită. ?notiune=pivot deschide acea noțiune, iar
// ?fila=cod aduce în față acea filă din dreapta. ?cod=matlab arată codul în MATLAB, nu în Python.
export function citesteInceputul(): Inceput {
  const p = new URLSearchParams(window.location.search)
  const id = p.get('algoritm')
  const cifre = p.get('cifre')
  const pas = Number(p.get('pas'))
  const ceruta = p.get('notiune')
  return {
    id: id && esteProblema(id) ? id : 'G',
    cifre: cifre && PRECIZII.includes(Number(cifre)) ? Number(cifre) : null,
    pas: Number.isInteger(pas) && pas >= 1 ? pas - 1 : 0,
    notiune: ceruta && notiune(ceruta) ? ceruta : null,
    fila: dinAdresa(p).fila ?? null,
    limbajCod: p.get('cod') === 'matlab' ? 'matlab' : 'python',
    intrebari: localStorage.getItem(CHEIE_INTREBARI) !== '0',
  }
}

export interface Propriu {
  sursa: string
  definitii: Definitie[]
}

// Pseudocodul și intrările proprii, păstrate de data trecută; altfel șablonul.
export function citestePropriu(limba: Limba): Propriu {
  try {
    const s = localStorage.getItem(CHEIE_PROPRIU)
    if (s) {
      const v = JSON.parse(s) as Propriu
      if (typeof v.sursa === 'string' && Array.isArray(v.definitii)) return v
    }
  } catch {
    // o valoare stricată în localStorage se înlocuiește cu șablonul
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

// Panourile din filele din dreapta. Pornesc deschise cele care se schimbă la fiecare pas și codul, singur în fila lui.
export type NumePanou = 'adaptare' | 'operatii' | 'invariant' | 'convergenta' | 'geometrie' | 'verificare' | 'conditionare' | 'costN' | 'scalare' | 'comparatie' | 'python' | 'notiuni'
const PANOURI_DESCHISE: Record<NumePanou, boolean> = { adaptare: true, operatii: true, invariant: false, convergenta: true, geometrie: true, verificare: false, conditionare: false, costN: false, scalare: false, comparatie: false, python: true, notiuni: false }

export type Vedere = ReturnType<typeof useVedere>

interface LocInUrma {
  k: number
  // la pasul final, cu identitățile algoritmului de verificat
  deVerificat: boolean
  intrebari: boolean
}

export function useVedere(inceput: Inceput, { id, alg, sursa, definitii, cifre, ex, rulare }: Problema, { k, deVerificat, intrebari }: LocInUrma, limba: Limba, tema: Tema) {
  const [panouri, setPanouri] = useState({ ...PANOURI_DESCHISE, notiuni: inceput.notiune !== null })
  // Fila aleasă de student; null: o alege pagina. Alegerea ține până la alt algoritm, care se deschide la numele lui, iar
  // un exercițiu la enunțul lui.
  const [aleasa, setAleasa] = useState(inceput.fila)
  // La ultimul pas vine în față verificarea, oricare ar fi fila aleasă, și rămâne până când studentul alege alta
  // sau pleacă de acolo. O adresă care numește fila se deschide la ea.
  const [cuVerificarea, setCuVerificarea] = useState(inceput.fila === null)
  // Fila ținută în față până la primul pas făcut, și peste o rulare nouă: cea în care lucrează studentul, sau Despre când
  // adresa cere o noțiune. Nu este o alegere a lui, deci nu trece în adresă.
  const [tinuta, setTinuta] = useState<Fila | null>(inceput.notiune === null ? null : 'despre')
  // Cum se citesc grilele, ales de student; null: cu poziția care se potrivește algoritmului. Ține, ca fila, până la alt
  // algoritm.
  const [lentilaAleasa, setLentila] = useState<Lentila | null>(null)
  const lentilaPornirii = useMemo(() => (rulare ? lentilaDePornire(alg && eSursa(alg, rulare.din.sursa) ? alg : null, rulare.program) : 'valori'), [alg, rulare])
  // la un exercițiu, fiecare rulare este o verificare: starea cerințelor stă în Despre
  const verificat = ex ? rulare : null
  const [loc, setLoc] = useState({ id, k, verificat, rulare })
  if (loc.id !== id || loc.k !== k || loc.verificat !== verificat || loc.rulare !== rulare) {
    setLoc({ id, k, verificat, rulare })
    const alta = loc.id !== id || loc.verificat !== verificat
    if (alta) setAleasa(null)
    if (loc.id !== id) setLentila(null)
    // la o rulare nouă pasul se schimbă fără ca studentul să fi făcut unul
    if (alta || loc.rulare === rulare) setTinuta(null)
  }
  // Ce alege pagina: Despre la pasul de pornire, verificarea la ultimul, Pas între ele.
  const aPaginii: Fila = k === 0 ? 'despre' : deVerificat ? 'incearca' : 'pas'
  const fila = tinuta ?? (deVerificat && cuVerificarea ? 'incearca' : (aleasa ?? aPaginii))
  // intrările pornesc desfăcute pe ecranele late; pe cele înguste rămân la rezumat
  const [intrariDeschise, setIntrariDeschise] = useState(() => !window.matchMedia || window.matchMedia('(min-width: 90em)').matches)
  // `cerere` se schimbă la fiecare apăsare, ca aceeași noțiune să fie adusă din nou în față
  const [notiuneAleasa, setNotiuneAleasa] = useState(inceput.notiune === null ? null : { id: inceput.notiune, cerere: 1 })
  // modul prezentare: textul mai mare, pentru proiector
  const [prezentare, setPrezentare] = useState(false)
  // limbajul în care se arată codul
  const [limbajCod, setLimbajCod] = useState(inceput.limbajCod)
  // la schimbarea algoritmului, intrările cu aceleași nume și tipuri rămân (pentru comparații)
  const [pastreaza, setPastreaza] = useState(() => localStorage.getItem(CHEIE_PASTREAZA) === '1')
  // matricele din formulă (L, U, Q, R...), calculate din starea curentă și arătate sub grile
  const [cuVederi, setCuVederi] = useState(() => localStorage.getItem(CHEIE_VEDERI) !== '0')

  // adresa ține algoritmul, limba, tema, precizia, fila aleasă și limbajul codului, ca o reîncărcare să păstreze ce s-a ales
  useEffect(() => {
    const p = new URLSearchParams(window.location.search)
    p.set('algoritm', id)
    p.set('limba', limba)
    p.set('tema', tema === 'intunecat' ? 'dark' : 'light')
    // precizia se scrie când diferă de cea cu care pornește algoritmul: dubla precizie la S_G este cifre=0
    if (cifre !== (algoritm(id)?.cifre ?? 0)) p.set('cifre', String(cifre))
    else p.delete('cifre')
    // fila aleasă de pagină nu se scrie: la deschidere ar trece drept alegerea studentului
    if (aleasa) p.set('fila', aleasa)
    else p.delete('fila')
    if (limbajCod === 'matlab') p.set('cod', limbajCod)
    else p.delete('cod')
    // pasul din adresă s-a folosit la prima rulare
    p.delete('pas')
    window.history.replaceState(null, '', `?${p}`)
  }, [id, limba, tema, cifre, aleasa, limbajCod])

  useEffect(() => {
    if (id === PROPRIU) localStorage.setItem(CHEIE_PROPRIU, JSON.stringify({ sursa, definitii }))
  }, [id, sursa, definitii])
  useEffect(() => localStorage.setItem(CHEIE_INTREBARI, intrebari ? '1' : '0'), [intrebari])
  useEffect(() => localStorage.setItem(CHEIE_PASTREAZA, pastreaza ? '1' : '0'), [pastreaza])
  useEffect(() => localStorage.setItem(CHEIE_VEDERI, cuVederi ? '1' : '0'), [cuVederi])

  useEffect(() => {
    document.documentElement.classList.toggle('prezentare', prezentare)
  }, [prezentare])

  const comutaPanoul = (p: NumePanou, deschis: boolean) => setPanouri((s) => ({ ...s, [p]: deschis }))
  useEffect(() => {
    // următoarea sosire la ultimul pas aduce din nou verificarea în față
    if (deVerificat) comutaPanoul('verificare', true)
    else setCuVerificarea(true)
  }, [deVerificat])

  return {
    fila,
    // o filă apăsată după nume este aleasă, și când o arăta deja pagina
    alegeFila: (f: Fila) => {
      setTinuta(null)
      setAleasa(f)
      if (deVerificat) setCuVerificarea(false)
    },
    // studentul lucrează în fila din față: ce rulează din ea se vede tot acolo
    tineFila: () => setTinuta(fila),
    // Un panou din fila `f` se vede: este deschis, iar fila este în față. Ce costă la fiecare pas se calculează
    // și se desenează doar atunci.
    seVede: (f: Fila, p: NumePanou) => fila === f && panouri[p],
    // proprietățile unui panou pliabil
    panou: (p: NumePanou) => ({ deschis: panouri[p], onToggle: (deschis: boolean) => comutaPanoul(p, deschis) }),
    arataVerificarea: () => {
      comutaPanoul('verificare', true)
      setCuVerificarea(true)
      setTinuta(null)
    },
    notiuneAleasa,
    deschideNotiunea: (id: string) => {
      setNotiuneAleasa({ id, cerere: Date.now() })
      comutaPanoul('notiuni', true)
    },
    intrariDeschise,
    setIntrariDeschise,
    limbajCod,
    setLimbajCod,
    prezentare,
    setPrezentare,
    pastreaza,
    setPastreaza,
    lentila: lentilaAleasa ?? lentilaPornirii,
    setLentila,
    cuVederi,
    setCuVederi,
  }
}

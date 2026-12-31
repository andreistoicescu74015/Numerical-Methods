// Ce este deschis și ales pe pagină. Doar aici se citesc și se scriu adresa și localStorage; limba și tema
// le ține `Preferinte`.
import { useEffect, useState } from 'react'
import { algoritm } from '../biblioteca'
import { text } from '../i18n'
import type { Definitie } from '../intrari'
import type { Limba } from '../motor/mesaje'
import { notiune } from '../notiuni'
import type { Tema } from '../preferinte'
import { PRECIZII } from '../stare-pagina'
import { PROPRIU, esteProblema, type StareProblema } from './problema'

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
  // modul exercițiu, ales data trecută
  intrebari: boolean
}

// ?algoritm=GPP, ?algoritm=propriu sau ?algoritm=adaptare:<id> deschide acel program, ?pas=12 sare la acel pas,
// ?cifre=3 pornește cu aritmetica pe 3 cifre semnificative, iar ?cifre=0 cu dublă precizie; se primesc doar
// preciziile din meniu, ca meniul să arate aritmetica folosită. ?notiune=pivot deschide acea noțiune.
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

// panourile din sertar; Convergența și Geometria pornesc deschise, restul închise
export type NumePanou = 'adaptare' | 'despre' | 'operatii' | 'invariant' | 'convergenta' | 'geometrie' | 'verificare' | 'conditionare' | 'costN' | 'scalare' | 'comparatie' | 'python' | 'notiuni'
const PANOURI_DESCHISE: Record<NumePanou, boolean> = { adaptare: true, despre: true, operatii: true, invariant: false, convergenta: true, geometrie: true, verificare: false, conditionare: false, costN: false, scalare: false, comparatie: false, python: false, notiuni: false }

export type Vedere = ReturnType<typeof useVedere>

export function useVedere(inceput: Inceput, { id, sursa, definitii, cifre }: StareProblema, intrebari: boolean, limba: Limba, tema: Tema) {
  const [panouri, setPanouri] = useState({ ...PANOURI_DESCHISE, notiuni: inceput.notiune !== null })
  // intrările pornesc desfăcute pe ecranele late; pe cele înguste rămân la rezumat
  const [intrariDeschise, setIntrariDeschise] = useState(() => !window.matchMedia || window.matchMedia('(min-width: 90em)').matches)
  // `cerere` se schimbă la fiecare apăsare, ca aceeași noțiune să fie adusă din nou în față
  const [notiuneAleasa, setNotiuneAleasa] = useState(inceput.notiune === null ? null : { id: inceput.notiune, cerere: 1 })
  // modul prezentare: textul mai mare, pentru proiector
  const [prezentare, setPrezentare] = useState(false)
  // la schimbarea algoritmului, intrările cu aceleași nume și tipuri rămân (pentru comparații)
  const [pastreaza, setPastreaza] = useState(() => localStorage.getItem(CHEIE_PASTREAZA) === '1')
  // matricele din formulă (L, U, Q, R...), calculate din starea curentă și arătate sub grile
  const [cuVederi, setCuVederi] = useState(() => localStorage.getItem(CHEIE_VEDERI) !== '0')

  // adresa ține algoritmul, limba, tema și precizia, ca o reîncărcare să păstreze ce s-a ales
  useEffect(() => {
    const p = new URLSearchParams(window.location.search)
    p.set('algoritm', id)
    p.set('limba', limba)
    p.set('tema', tema === 'intunecat' ? 'dark' : 'light')
    // precizia se scrie când diferă de cea cu care pornește algoritmul: dubla precizie la S_G este cifre=0
    if (cifre !== (algoritm(id)?.cifre ?? 0)) p.set('cifre', String(cifre))
    else p.delete('cifre')
    // pasul din adresă s-a folosit la prima rulare
    p.delete('pas')
    window.history.replaceState(null, '', `?${p}`)
  }, [id, limba, tema, cifre])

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
  return {
    panouri,
    comutaPanoul,
    notiuneAleasa,
    deschideNotiunea: (id: string) => {
      setNotiuneAleasa({ id, cerere: Date.now() })
      comutaPanoul('notiuni', true)
    },
    intrariDeschise,
    setIntrariDeschise,
    prezentare,
    setPrezentare,
    pastreaza,
    setPastreaza,
    cuVederi,
    setCuVederi,
  }
}

// Toate greselile gasite in surse, stranse din locurile in care se scriu (src/greseli.ts): fisele algoritmilor,
// notiunile si lista celor fara loc. Fiecare apare o data, sub sursa ei, cu locul din aplicatie la care se vede.
import { BIBLIOTECA } from './biblioteca'
import type { Text } from './biblioteca/tipuri'
import { FARA_LOC, type Greseala } from './greseli'
import { NOTIUNI } from './notiuni'
import { numeSursa } from './notiuni/_sursa'
import type { Sursa } from './surse'

export interface GresealaAratata {
  // locul din sursa, asa cum se arata: `Cursul III, "Metoda Jacobi"`, "Cartea cursului, Tabelul 4.1"
  loc: Text
  scrie: Text
  corect: Text
  // unde se vede in aplicatie; null: nu tine de niciun algoritm si de nicio notiune
  la: { fel: 'algoritm' | 'notiune'; id: string } | null
}

// un curs, cartea, seminarul sau laboratorul
export type IdSursa = Extract<Sursa, { doc: 'slide' }>['curs'] | Exclude<Sursa['doc'], 'slide'>
export interface GresealaSursei {
  sursa: IdSursa
  titlu: Text
  // intai cele ale algoritmilor, in ordinea bibliotecii, apoi cele ale notiunilor, in ordinea panoului
  greseli: GresealaAratata[]
}

const curs = (id: string): Text => ({ ro: `Cursul ${id}`, en: `Course ${id}` })
const SURSE: Record<IdSursa, Text> = {
  I: curs('I'),
  II: curs('II'),
  III: curs('III'),
  IV: curs('IV'),
  V: curs('V'),
  VI: curs('VI'),
  carte: { ro: 'Cartea cursului', en: 'The course book' },
  seminar: { ro: 'Seminarul', en: 'The seminar' },
  laborator: { ro: 'Laboratorul', en: 'The laboratory' },
}

// Aplicatia nu spune nimic despre evaluare, nici printr-un titlu de slide ("Tema - colocviu"). Cuvintele sunt intregi,
// deci "Notatii" nu este printre ele; semnele se scot inainte, pentru ca titlurile sunt tiparite cu si fara diacritice.
// "grade" lipseste: in romana inseamna altceva ("rotația cu 30 de grade").
const EVALUARE = /(?<!\p{L})(?:colocvi(?:u|ul|ului|i|ile)|examen(?:ul|ului|e|ele|elor)?|nota|colloqui(?:um|ums|a)|exams?|examinations?|grades)(?!\p{L})/iu
const faraSemne = (text: string): string => text.normalize('NFD').replace(/\p{M}/gu, '')
export const despreEvaluare = (text: string): boolean => EVALUARE.test(faraSemne(text))

// Un titlu cu "Tema" sau "Teme" numeste un lucru de facut acasa, nu un subiect.
const TEMA = /(?<!\p{L})tem[ae](?!\p{L})/iu

// Locul unei greseli: cursul cu titlul slide-ului, sau doar cursul, cand titlul este despre evaluare sau este al unei
// teme. Ghilimelele din titlu devin simple, pentru ca titlul este el insusi intre ghilimele.
export function loculAratat(s: Sursa): Text {
  const nume = numeSursa(s)
  if (s.doc !== 'slide' || despreEvaluare(s.titlu) || TEMA.test(faraSemne(s.titlu))) return nume
  const titlu = s.titlu.replaceAll('"', "'")
  return { ro: `${nume.ro}, "${titlu}"`, en: `${nume.en}, "${titlu}"` }
}

// o greseala, cu locul din aplicatie la care se vede
type Adunata = [Greseala, GresealaAratata['la']]

export function greseli(): GresealaSursei[] {
  const adunate: Adunata[] = [
    ...BIBLIOTECA.flatMap((a) => (a.fisa?.fataDeSursa ?? []).flatMap((d): Adunata[] => (d.greseala ? [[d.greseala, { fel: 'algoritm', id: a.id }]] : []))),
    ...NOTIUNI.flatMap((n) => (n.greseli ?? []).map((g): Adunata => [g, { fel: 'notiune', id: n.id }])),
    ...FARA_LOC.map((g): Adunata => [g, null]),
  ]
  return (Object.keys(SURSE) as IdSursa[]).flatMap((sursa) => {
    const aleEi = adunate.filter(([{ loc }]) => (loc.doc === 'slide' ? loc.curs : loc.doc) === sursa)
    return aleEi.length ? [{ sursa, titlu: SURSE[sursa], greseli: aleEi.map(([{ loc, scrie, corect }, la]) => ({ loc: loculAratat(loc), scrie, corect, la })) }] : []
  })
}

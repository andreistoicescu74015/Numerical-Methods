// Locurile din care vine o informatie: cursul, cartea, seminarul, laboratorul. Aplicatia este sursa
// informatiei, deci un loc este provenienta, nu trimitere: se arata o singura data, in partea "Sursa", si
// nu apare in celelalte texte. Modul mic, fara alta incarcare, pentru ca il folosesc si fisele
// algoritmilor, si notiunile.
import type { Text } from './biblioteca/tipuri'

export type Sursa =
  // `titlu`: cel tiparit pe slide, din fisierele separate ale celor sase cursuri, care sunt ultima
  // versiune. Nu se arata; il folosesc cautarea, ordinea "pe slide-uri" si testul care verifica daca
  // slide-ul este al cursului numit. Pagina nu se tine, nici a slide-ului, nici a cartii.
  | { doc: 'slide'; curs: 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI'; titlu: string }
  // `loc`: ce se gaseste dupa numar, "Algoritmul 2.15", "secțiunea 2.8", "Problema 2.8", "sarcina B.3".
  | { doc: 'carte'; loc: string }
  | { doc: 'seminar' | 'laborator'; nr: number; loc: string }

// Un loc din lista unei fise sau a unei notiuni.
export type LocSursa = Sursa & {
  // ce s-a luat de acolo, in doua-trei cuvinte, cand nu este tot textul: "Stabilitatea"
  pentru?: Text
}

// cuvintele din `loc`, in engleza
const CUVINTE: Record<string, string> = {
  Algoritmul: 'Algorithm',
  Teorema: 'Theorem',
  Lema: 'Lemma',
  Problema: 'Problem',
  Exemplul: 'Example',
  Tabelul: 'Table',
  capitolul: 'chapter',
  secțiunea: 'section',
  relația: 'relation',
  sarcina: 'task',
}
const inEngleza = (loc: string): string => loc.replace(/\p{L}+/gu, (c) => CUVINTE[c] ?? c)

// Singurul loc din cod in care o sursa devine text.
export function textSursa(s: Sursa): Text {
  if (s.doc === 'slide') return { ro: `Cursul ${s.curs}`, en: `Course ${s.curs}` }
  if (s.doc === 'carte') return { ro: `cartea cursului, ${s.loc}`, en: `the course book, ${inEngleza(s.loc)}` }
  return s.doc === 'seminar' ? { ro: `Seminarul ${s.nr}, ${s.loc}`, en: `Seminar ${s.nr}, ${inEngleza(s.loc)}` } : { ro: `Laboratorul ${s.nr}, ${s.loc}`, en: `Laboratory ${s.nr}, ${inEngleza(s.loc)}` }
}

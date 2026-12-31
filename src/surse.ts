// Locurile din care vine o informatie: cursul, cartea, seminarul, laboratorul. Aplicatia este sursa
// informatiei, deci un loc este provenienta, nu trimitere: se arata o singura data, in partea "Sursa", si
// nu apare in celelalte texte. Modul mic, fara alta incarcare, pentru ca il folosesc si fisele
// algoritmilor, si notiunile.
import type { Text } from './biblioteca/tipuri'

export type Sursa =
  // `titlu`: cel tiparit pe slide, din fisierele separate ale celor sase cursuri, care sunt ultima
  // versiune. Se arata doar la o greseala a sursei; il folosesc cautarea, ordinea "pe slide-uri" si testul care verifica daca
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

// cuvintele din `loc`, in engleza; majuscula de la inceput se pastreaza
const CUVINTE: Record<string, string> = {
  algoritmul: 'algorithm',
  algoritmii: 'algorithms',
  anexa: 'appendix',
  anexele: 'appendices',
  capitolul: 'chapter',
  capitolele: 'chapters',
  corolarul: 'corollary',
  corolarele: 'corollaries',
  definiția: 'definition',
  definițiile: 'definitions',
  exemplul: 'example',
  exemplele: 'examples',
  exercițiul: 'exercise',
  exercițiile: 'exercises',
  figura: 'figure',
  figurile: 'figures',
  formula: 'formula',
  formulele: 'formulas',
  lema: 'lemma',
  lemele: 'lemmas',
  linia: 'line',
  liniile: 'lines',
  nota: 'note',
  notele: 'notes',
  observația: 'remark',
  observațiile: 'remarks',
  pasul: 'step',
  pașii: 'steps',
  precizarea: 'remark',
  precizările: 'remarks',
  problema: 'problem',
  problemele: 'problems',
  propoziția: 'proposition',
  propozițiile: 'propositions',
  punctul: 'point',
  punctele: 'points',
  recurența: 'recurrence',
  recurențele: 'recurrences',
  relația: 'relation',
  relațiile: 'relations',
  sarcina: 'task',
  sarcinile: 'tasks',
  secțiunea: 'section',
  secțiunile: 'sections',
  tabelul: 'table',
  tabelele: 'tables',
  teorema: 'theorem',
  teoremele: 'theorems',
  din: 'of',
  și: 'and',
}
const inEngleza = (loc: string): string =>
  loc.replace(/\p{L}+/gu, (c) => {
    const en = CUVINTE[c.toLowerCase()]
    return !en ? c : c[0] === c[0].toLowerCase() ? en : en[0].toUpperCase() + en.slice(1)
  })

// Cuvintele unui loc care nu au forma engleza, deci ar ramane in romana: testele cer sa nu fie niciunul.
// Notatia (P 2.29, A.2) nu este un cuvant.
export const cuvinteFaraEngleza = (loc: string): string[] => (loc.match(/\p{L}{3,}/gu) ?? []).filter((c) => !CUVINTE[c.toLowerCase()])

// Singurul loc din cod in care o sursa devine text.
export function textSursa(s: Sursa): Text {
  if (s.doc === 'slide') return { ro: `Cursul ${s.curs}`, en: `Course ${s.curs}` }
  if (s.doc === 'carte') return { ro: `cartea cursului, ${s.loc}`, en: `the course book, ${inEngleza(s.loc)}` }
  return s.doc === 'seminar' ? { ro: `Seminarul ${s.nr}, ${s.loc}`, en: `Seminar ${s.nr}, ${inEngleza(s.loc)}` } : { ro: `Laboratorul ${s.nr}, ${s.loc}`, en: `Laboratory ${s.nr}, ${inEngleza(s.loc)}` }
}

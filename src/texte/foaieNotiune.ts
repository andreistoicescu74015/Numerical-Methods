// Textele foii unei noțiuni (src/componente/FoaieNotiune.tsx).
import type { Dictionar } from './_comun'

export const FOAIE = {
  notiune: { ro: 'noțiune', en: 'notion' },
  inapoi: { ro: 'înapoi', en: 'back' },
  // {0}: cursul, {1}: titlul secțiunii
  loc: { ro: 'Cursul {0}, {1}', en: 'Course {0}, {1}' },
  exemplu: { ro: 'Exemplu.', en: 'Example.' },
  sprijina: { ro: 'Se sprijină pe', en: 'Builds on' },
  duceLa: { ro: 'Duce la', en: 'Leads to' },
  // {0}: câte noțiuni nu se văd
  inca: { ro: 'și încă {0}', en: 'and {0} more' },
  maiPutine: { ro: 'arată mai puține', en: 'show fewer' },
  // pentru unul și pentru mai mulți; nu "o folosesc": o noțiune poate spune și ce nu merge la un algoritm
  algoritm: { ro: 'Apare la algoritmul', en: 'Appears in the algorithm' },
  algoritmi: { ro: 'Apare la algoritmii', en: 'Appears in the algorithms' },
  sursa: { ro: 'Sursa', en: 'Source' },
  greseli: { ro: 'Greșeli din materiale ({0})', en: 'Mistakes in the course materials ({0})' },
  // ce scrie sursa; ce lasă ea deoparte; ce este corect
  scrie: { ro: 'Scrie', en: 'Written' },
  lipseste: { ro: 'Lipsește', en: 'Missing' },
  corect: { ro: 'Corect', en: 'Correct' },
} satisfies Dictionar

// Oprirea la care duce butonul din dreapta, cu cuvântul din capul cardului ei. Una fără număr (încheierea, ce este în
// afara buclei) nu are nume: butonul spune rularea sau algoritmul.
export const OPRIREA = {
  tact: { ro: 'tactul {0}', en: 'beat {0}' },
  iteratie: { ro: 'iterația {0}', en: 'iteration {0}' },
  parte: { ro: 'partea {0}', en: 'part {0}' },
  element: { ro: 'pasul {0}', en: 'step {0}' },
} satisfies Dictionar

export const INAPOI_LA = {
  // {0}: oprirea, "tactul 4", când foaia stă peste pasul ei; sau algoritmul, peste altă pagină, la o oprire fără număr
  loc: { ro: 'înapoi la {0}', en: 'back to {0}' },
  // peste altă pagină; {0}: algoritmul, {1}: oprirea
  algoritm: { ro: 'înapoi la {0}, {1}', en: 'back to {0}, {1}' },
  // peste pas, la o oprire fără număr
  rulare: { ro: 'înapoi la rulare', en: 'back to the run' },
} satisfies Dictionar

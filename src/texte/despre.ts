// Textele filei "Despre": blocul "De reținut", montat din câmpurile fișei (src/pagina/deRetinut.ts), și
// titlurile părților de sub el.
import type { FelLegatura } from '../biblioteca/fisa'
import type { Text } from '../biblioteca/tipuri'

export const DESPRE = {
  deRetinut: { ro: 'De reținut', en: 'To remember' },
  // etichetele rândurilor
  calculeaza: { ro: 'Calculează', en: 'Computes' },
  mergePe: { ro: 'Merge pe', en: 'Works on' },
  cost: { ro: 'Cost', en: 'Cost' },
  rude: { ro: 'Rude', en: 'Relatives' },
  biblioteci: { ro: 'În biblioteci', en: 'In libraries' },
  // {0}: ce se întâmplă pe exemplele care nu respectă cerința
  altfel: { ro: '; altfel, de exemplu, {0}', en: '; otherwise, for example, it {0}' },
  sau: { ro: ' sau ', en: ' or ' },
  oConditie: { ro: 'Condiție suficientă de convergență, dacă intrările respectă ce li se cere: {0}.', en: 'A sufficient condition for convergence, when the inputs meet their requirements: {0}.' },
  conditii: {
    ro: 'Condiții suficiente de convergență, fiecare de ajuns singură dacă intrările respectă ce li se cere: {0}.',
    en: 'Sufficient conditions for convergence, each enough by itself when the inputs meet their requirements: {0}.',
  },
  fataDe: { ro: 'Față de', en: 'Compared with' },
  maiMult: { ro: 'mai mult', en: 'more' },
  maiPutin: { ro: 'mai puțin', en: 'less' },
  // părțile de sub bloc
  ceCalculeaza: { ro: 'Ce calculează', en: 'What it computes' },
  precizie: { ro: 'Cât de precis', en: 'Accuracy' },
  ceObtii: { ro: 'Ce obții', en: 'What you get' },
  exemplulInitial: { ro: 'Exemplul inițial', en: 'The initial example' },
  sursa: { ro: 'Sursa', en: 'Source' },
  ceDifera: { ro: 'Ce diferă aici ({0})', en: 'What differs here ({0})' },
  corect: { ro: 'Corect', en: 'Correct' },
} satisfies Record<string, Text>

// Rudele care își scriu ele relația cu algoritmul de aici, după fel: ce sunt ele față de el.
export const FELURI: Record<FelLegatura, Text> = {
  structura: { ro: 'Pentru o matrice cu structură', en: 'For a matrix with structure' },
  caz: { ro: 'Pentru un caz particular', en: 'For a particular case' },
  ordine: { ro: 'Cu buclele în altă ordine', en: 'With the loops in another order' },
  scriere: { ro: 'Cu altă memorare sau scalare', en: 'With another storage or scaling' },
  oglinda: { ro: 'În oglindă', en: 'Mirrored' },
  metoda: { ro: 'Prin altă metodă', en: 'By another method' },
  continua: { ro: 'Folosit mai departe în', en: 'Used further in' },
}

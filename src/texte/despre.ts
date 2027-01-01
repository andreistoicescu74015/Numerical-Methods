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
  alegere: { ro: 'Când îl alegi', en: 'When to choose it' },
  // cum se încheie un exemplu care nu respectă o cerință
  faraSemnal: { ro: 'se termină fără niciun semnal', en: 'finishes with no signal' },
  // {0}: linia, {1}: mesajul
  oprit: { ro: 'se oprește la linia {0} ({1})', en: 'stops at line {0} ({1})' },
  gresit: { ro: 'dă fără semnal un rezultat greșit', en: 'gives a wrong result with no signal' },
  // {0}: ce se întâmplă pe exemplele care nu respectă cerința
  altfel: { ro: '; altfel, de exemplu, {0}', en: '; otherwise, for example, it {0}' },
  sau: { ro: ' sau ', en: ' or ' },
  oConditie: { ro: 'Condiție suficientă de convergență, dacă intrările respectă ce li se cere: {0}.', en: 'A sufficient condition for convergence, when the inputs meet their requirements: {0}.' },
  conditii: {
    ro: 'Condiții suficiente de convergență, fiecare de ajuns singură dacă intrările respectă ce li se cere: {0}.',
    en: 'Sufficient conditions for convergence, each enough by itself when the inputs meet their requirements: {0}.',
  },
  // {0}: cum se încheie exemplele care respectă tot ce se cere
  nuAjung: {
    ro: 'Cerințele nu garantează convergența: și când sunt respectate toate, algoritmul, de exemplu, {0}.',
    en: 'The requirements do not guarantee convergence: even when all of them are met, the algorithm, for example, {0}.',
  },
  fataDe: { ro: 'Față de', en: 'Compared with' },
  // la un algoritm care pornește de la celălalt sau îl cuprinde
  sprijinit: { ro: 'Se sprijină pe', en: 'Builds on' },
  // după apelul unei funcții despre care fișa mai spune ceva: ce face altfel, cum se mai scrie, cât durează
  cuNota: { ro: ', cu o notă', en: ', with a note' },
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
  // la algoritmul de la care pornește celălalt sau pe care celălalt îl cuprinde
  continua: { ro: 'Cuprins sau folosit în', en: 'Contained or used in' },
}

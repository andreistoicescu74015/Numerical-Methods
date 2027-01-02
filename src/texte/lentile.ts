// Textele celor trei feluri de a citi o grilă: comutatorul lor, legenda mărimilor și notele puse pe celule de
// straturile din src/straturi.ts.
import type { Text } from '../biblioteca/tipuri'

export const TEXTE_LENTILE = {
  comutator: { ro: 'ce arată celulele grilelor', en: 'what the cells of the grids show' },

  // pozițiile comutatorului, apoi explicația fiecăreia; cheia este cea din `Lentila`
  valori: { ro: 'Valori', en: 'Values' },
  structura: { ro: 'Structură', en: 'Structure' },
  marimi: { ro: 'Mărimi', en: 'Magnitudes' },
  valoriAjutor: { ro: 'fiecare celulă arată numărul din ea', en: 'each cell shows its number' },
  structuraAjutor: {
    ro: 'în tablourile algoritmului, o celulă arată dacă elementul este nenul sau zero și rămâne goală cât el nu are valoare; semnele + și ∅ arată zerourile stricate și cele făcute acum; matricele din formulă își păstrează numerele',
    en: 'in the arrays of the algorithm, a cell shows whether the entry is nonzero or zero, and stays empty while the entry has no value; the signs + and ∅ show the zeros destroyed and the ones made now; the matrices of the formula keep their numbers',
  },
  marimiAjutor: {
    ro: 'fondul unei celule este cu atât mai plin cu cât elementul este mai mare în modul, față de cel mai mare din tabloul lui',
    en: 'the larger an entry is in absolute value, compared with the largest one in its array, the fuller the background of its cell',
  },

  // legenda mărimilor: titlul, treptele (de la cea mai plină) și zeroul
  legendaMarimi: { ro: 'cât din cel mai mare element, în modul', en: 'fraction of the largest entry, in absolute value' },
  // {0}: 1/10, 1/100, 1/1000 sau 1/10000
  peste: { ro: 'peste {0}', en: 'above {0}' },
  celMult: { ro: 'cel mult {0}', en: 'at most {0}' },
  zero: { ro: 'zero', en: 'zero' },

  // nota unei celule; {0}: treapta ei, ca în legendă
  notaMarime: { ro: '{0} din cel mai mare element al tabloului, în modul', en: '{0} of the largest entry of the array, in absolute value' },
  // un rest al rotunjirilor, scris ≈0 în grilă
  zgomot: { ro: 'zero, până la erorile de rotunjire', en: 'zero, up to rounding errors' },

  // nota celulei din care cardul pasului face exemplul lui
  exemplu: { ro: 'elementul calculat cu numere în cardul pasului', en: 'the entry worked out with numbers in the step card' },
} satisfies Record<string, Text>

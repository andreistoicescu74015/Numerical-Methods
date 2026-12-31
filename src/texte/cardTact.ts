// Textele cardului de pași la nivelurile tact și iterație (src/componente/CardTact.tsx).
import type { Dictionar } from './_comun'

export const CARD = {
  // {0}: a câta oprire, {1}: câte sunt; 0 este oprirea dinaintea primului pas
  tact: { ro: 'tactul {0} din {1}', en: 'beat {0} of {1}' },
  iteratie: { ro: 'iterația {0} din {1}', en: 'iteration {0} of {1}' },
  parte: { ro: 'partea {0} din {1}', en: 'part {0} of {1}' },
  inainteDeBucle: { ro: 'înainte de buclă', en: 'before the loop' },
  intreBucle: { ro: 'între bucle', en: 'between the loops' },
  dupaBucle: { ro: 'după buclă', en: 'after the loop' },
  incheiere: { ro: 'încheierea', en: 'the end' },
  inceput: { ro: 'intrările, așa cum sunt scrise', en: 'the inputs, as written' },
  // {0}: "8 flopi"
  aici: { ro: '{0} aici', en: '{0} here' },
  panaAcum: { ro: '{0} până acum', en: '{0} so far' },

  // numele de sub operanzi: ținta, cu valorile de dinaintea operației, și rezultatul
  inainte: { ro: 'înainte', en: 'before' },
  dupa: { ro: 'după', en: 'after' },
  // sub zeroul unui produs de blocuri fără niciun termen, ca la o sumă goală
  produsGol: { ro: 'nimic de adunat', en: 'nothing to add' },
  // {0}: poziția, "2, 2"
  element: { ro: 'elementul ({0})', en: 'entry ({0})' },
  inca: { ro: 'și încă {0|instrucțiune|instrucțiuni}', en: 'and {0|more instruction|more instructions}' },
  incaTitlu: { ro: 'vezi tactul element cu element', en: 'see the beat entry by entry' },

  liniiSchimbate: { ro: 'liniile {0} și {1} se schimbă', en: 'rows {0} and {1} are swapped' },
  coloaneSchimbate: { ro: 'coloanele {0} și {1} se schimbă', en: 'columns {0} and {1} are swapped' },
  elementeSchimbate: { ro: 'elementele {0} și {1} se schimbă', en: 'entries {0} and {1} are swapped' },
  liniePeLoc: { ro: 'linia {0} rămâne pe loc', en: 'row {0} stays in place' },
  coloanaPeLoc: { ro: 'coloana {0} rămâne pe loc', en: 'column {0} stays in place' },
  elementPeLoc: { ro: 'elementul {0} rămâne pe loc', en: 'entry {0} stays in place' },

  // ce face un tact fără calcule; după fiecare vine formula: j = 3 : 2, x ← 0, k ≥ maxiter, j ← 2
  gol: { ro: 'nimic de făcut: bucla nu are nicio valoare de luat', en: 'nothing to do: the loop has no value to take' },
  golScurt: { ro: 'nimic de făcut', en: 'nothing to do' },
  fie: { ro: 'un tablou nou, cu zerouri', en: 'a new array, filled with zeros' },
  conditie: { ro: 'doar un test', en: 'only a test' },
  antet: { ro: 'bucla trece la altă valoare', en: 'the loop moves to another value' },

  // comutatorul din capul cardului
  ceArata: { ro: 'Ce arată cardul', en: 'What the card shows' },
  operatia: { ro: 'operația', en: 'operation' },
  matricea: { ro: 'matricea', en: 'matrix' },

  // rândurile planului și ale iterației
  etapa: { ro: 'etapa {0}', en: 'stage {0}' },
  linia: { ro: 'linia {0}', en: 'line {0}' },
  liniile: { ro: 'liniile {0}-{1}', en: 'lines {0}-{1}' },
  bucla: { ro: 'bucla', en: 'loop' },
  // {0}: tabloul, {1}: câte
  elemente: { ro: '{0}, {1|element|elemente}', en: '{0}, {1|entry|entries}' },
  urmeaza: { ro: 'deci urmează iterația {0}', en: 'so iteration {0} follows' },
  seIncheie: { ro: 'este fals, deci bucla se încheie', en: 'is false, so the loop ends' },
  faraEtape: {
    ro: 'Pseudocodul nu are etape descrise: un tact este o instrucțiune din corpul buclei exterioare.',
    en: 'The pseudocode has no described stages: a beat is one instruction of the body of the outer loop.',
  },
} satisfies Dictionar

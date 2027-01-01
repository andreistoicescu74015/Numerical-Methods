// Textele benzii etapei (src/componente/BandaEtapei.tsx) și ale legendei variabilelor
// (src/componente/LegendaVariabile.tsx). Ce face o etapă și ce ține o variabilă scrie fișa.
import type { Dictionar } from './_comun'
import { CARD } from './cardTact'

export const BANDA = {
  // {0}: a câta etapă, {1}: câte sunt
  etapa: { ro: 'etapa {0} din {1}', en: 'stage {0} of {1}' },
  linia: CARD.linia,
  liniile: CARD.liniile,
  // butonul care desface ce nu încape
  maiMult: { ro: 'mai mult', en: 'more' },
  maiPutin: { ro: 'mai puțin', en: 'less' },
  // numele butonului pentru un cititor de ecran; {0}: ce scrie pe el, {1}: a câta etapă
  despre: { ro: '{0} despre etapa {1}', en: '{0} about stage {1}' },
} satisfies Dictionar

export const VARIABILE = {
  titlu: { ro: 'Variabile', en: 'Variables' },
  // fără "pe marginea grilei": numele nu este acolo la o oprire care nu atinge nicio celulă a lui
  indice: { ro: 'indice de buclă', en: 'loop index' },
  // înaintea textului unui scalar rămas de la alți indici; {0}: "k = 1" sau "k = 1, j = 3"
  la: { ro: 'la {0}:', en: 'at {0}:' },
  laDinainte: { ro: 'la {0}, într-o iterație anterioară:', en: 'at {0}, in an earlier iteration:' },
  // în locul valorii unui tablou de numere
  inGrila: { ro: 'în grilă', en: 'in the grid' },
  // {0}: pozițiile, "p_2" sau "p_2, p_3"; fără "încă": o rulare oprită nu le mai calculează
  necalculat: { ro: '{0} nu are o valoare calculată', en: '{0} has no computed value' },
  necalculate: { ro: '{0} nu au o valoare calculată', en: '{0} have no computed value' },
} satisfies Dictionar

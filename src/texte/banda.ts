// Textele benzii etapei (src/componente/BandaEtapei.tsx). Ce face o etapă scrie fișa.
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
} satisfies Dictionar

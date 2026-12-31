// Textele desenului în plan care nu țin de un algoritm; ce se vede și ce este fiecare formă scrie fișa.
import type { Text } from '../biblioteca/tipuri'

export const TEXTE_SCENE = {
  // eticheta unei drepte; {0}: numărul ecuației, sau numerele celor care au aceeași dreaptă
  ecuatia: { ro: 'ec. {0}', en: 'eq. {0}' },
  // ({0}, {1}): coordonatele aproximării
  afara: {
    ro: 'Aproximarea curentă, ({0}, {1}), a ieșit din desen: pătratul de pe margine arată în ce direcție. Asta singur nu arată că metoda diverge: și un șir care converge se poate depărta întâi de soluție.',
    en: 'The current approximation, ({0}, {1}), has left the drawing: the square on the edge shows in which direction. This alone does not show that the method diverges: a convergent sequence can also move away from the solution at first.',
  },
} satisfies Record<string, Text>

// Textele vederii "Ce rămâne adevărat" (src/componente/Invariant.tsx) care nu sunt în src/i18n.ts.
import type { Dictionar } from './_comun'

export const INVARIANT = {
  faraPasi: { ro: 'Bucla nu are niciun pas de făcut:', en: 'The loop has no step to make:' },
  seMentine: { ro: 'De ce se menține după încă un pas, în calcul exact', en: 'Why it still holds after one more step, in exact arithmetic' },
  // Când este adevărat enunțul, după ce pasul în curs sau restul algoritmului a schimbat grila. {0}: "k = 2"
  laInceputulPasului: { ro: 'La începutul pasului {0}:', en: 'At the start of step {0}:' },
  // la o buclă "cât timp"; {0}: numărul iterației
  laInceputulIteratiei: { ro: 'La începutul iterației {0}:', en: 'At the start of iteration {0}:' },
  laIesire: { ro: 'La ieșirea din buclă:', en: 'On leaving the loop:' },
  // {0}: abaterea; {1}: "ok"
  verificatAtunci: { ro: 'Verificat pe valorile de atunci: abaterea {0}, {1}.', en: 'Checked on the values at that moment: deviation {0}, {1}.' },
  // pseudocodul sau intrările schimbate nu mai au tablourile din formulă
  neverificat: {
    ro: 'Pe acest pseudocod și pe aceste intrări, proprietatea nu se poate verifica.',
    en: 'On this pseudocode and on these inputs, the property cannot be checked.',
  },
} satisfies Dictionar

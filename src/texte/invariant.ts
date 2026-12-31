// Textele vederii "Ce rămâne adevărat" (src/componente/Invariant.tsx) care nu sunt în src/i18n.ts.
import type { Dictionar } from './_comun'

export const INVARIANT = {
  faraPasi: { ro: 'Bucla nu are niciun pas de făcut:', en: 'The loop has no step to make:' },
  seMentine: { ro: 'De ce se menține după încă un pas, în calcul exact', en: 'Why it still holds after one more step, in exact arithmetic' },
  // Pasul în curs a schimbat deja grila, deci valorile verificate nu mai sunt cele de pe ecran. {0}: "k = 2" sau, la
  // "cât timp", numărul pasului; {1}: abaterea; {2}: "ok"
  verificatLaInceput: {
    ro: 'Verificat pe valorile de la începutul pasului {0}: abaterea {1}, {2}.',
    en: 'Checked on the values at the start of step {0}: deviation {1}, {2}.',
  },
  // bucla s-a încheiat, iar algoritmul lucrează mai departe
  verificatLaIesire: {
    ro: 'Verificat pe valorile de la ieșirea din buclă: abaterea {0}, {1}.',
    en: 'Checked on the values at the exit from the loop: deviation {0}, {1}.',
  },
  // pseudocodul sau intrările schimbate nu mai au tablourile din formulă
  neverificat: {
    ro: 'Pe acest pseudocod și pe aceste intrări, proprietatea nu se poate verifica.',
    en: 'On this pseudocode and on these inputs, the property cannot be checked.',
  },
} satisfies Dictionar

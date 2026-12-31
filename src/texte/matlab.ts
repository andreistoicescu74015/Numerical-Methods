// Textele panoului de cod pentru alegerea limbajului și pentru codul MATLAB; cele despre Python sunt în src/i18n.ts.
import type { Text } from '../biblioteca/tipuri'

export const TEXTE_MATLAB = {
  limbaj: { ro: 'Limbajul codului', en: 'Code language' },
  // {0}: numele fișierului
  ajutor: {
    ro: 'Același algoritm ca funcție MATLAB, cu aceiași indici, numărați de la 1, aceleași bucle și aceleași nume ca în pseudocod; o literă grecească se scrie cu numele ei. Fișierul trebuie să se numească {0}, pentru că MATLAB găsește o funcție după numele fișierului. Codul nu are nevoie de niciun toolbox. Un vector poate fi dat ca linie sau ca coloană, iar funcția întoarce coloane.',
    en: 'The same algorithm as a MATLAB function, with the same indices, counted from 1, the same loops and the same names as the pseudocode; a Greek letter is written by its name. The file must be named {0}, because MATLAB finds a function by the name of its file. The code needs no toolbox. A vector may be given as a row or as a column, and the function returns columns.',
  },
  apel: {
    ro: 'Apelul pe intrările de mai sus se scrie în Command Window, din folderul în care este fișierul:',
    en: 'The call on the inputs above is typed in the Command Window, from the folder that holds the file:',
  },
  copiazaApelul: { ro: 'copiază apelul', en: 'copy the call' },
  // {0}: cu câte cifre calculează vizualizatorul
  cifre: {
    ro: 'MATLAB calculează în dublă precizie; rotunjirea la {0} cifre este doar a vizualizatorului, deci rezultatele pot diferi de grilă.',
    en: 'MATLAB computes in double precision; rounding to {0} digits belongs to the visualizer only, so the results may differ from the grid.',
  },
} satisfies Record<string, Text>

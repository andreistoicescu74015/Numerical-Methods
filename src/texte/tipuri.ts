// Textele paginii unui tip de matrice: răspunsul unei operații și condițiile scrise pe rândul ei (src/tipuri/_raspuns.ts).
import type { Text } from '../biblioteca/tipuri'

export const TEXTE_TIPURI = {
  // cele trei răspunsuri; cheia este cea din `RaspunsOperatie`
  pastreaza: { ro: 'se păstrează', en: 'is kept' },
  nuPastreaza: { ro: 'nu se păstrează', en: 'is not kept' },
  depinde: { ro: 'depinde', en: 'depends' },
  // o operație despre care pagina are doar o propoziție
  faraEnunt: { ro: 'fără enunț', en: 'no statement' },

  // o condiție fără care operația nu se poate face, apoi una a enunțurilor
  cere: { ro: 'când se poate face: {0}', en: 'when it can be done: {0}' },
  pentru: { ro: 'pentru {0}', en: 'for {0}' },
  sePoateOpri: { ro: 'se poate opri', en: 'can stop' },

  // un caz în care tipul se păstrează sau nu
  daca: { ro: 'dacă {0}', en: 'if {0}' },
  // {0}: produsele sau suma, "TD și DT"; {1}: litera celeilalte matrice; {2}: ce este ea
  la: { ro: 'la {0}, cu {1} {2}', en: 'for {0}, with {1} {2}' },
  este: { ro: '{0} este {1}', en: '{0} is {1}' },
  fiecareEste: { ro: 'fiecare dintre {0} și {1} este {2}', en: 'each of {0} and {1} is {2}' },
  fiecare: { ro: '{0} și {1}, fiecare {2}', en: '{0} and {1}, each {2}' },
  // Cum numește verificarea o matrice care nu este A din intrări: o copie, una generată sau una scrisă pe loc. Capul casetei
  // spune care dintre ele este.
  matricea: { ro: 'Matricea', en: 'The matrix' },

  si: { ro: ' și ', en: ' and ' },
  sau: { ro: ' sau ', en: ' or ' },
} satisfies Record<string, Text>

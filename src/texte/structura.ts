// Textele structurii: nota fiecărui semn, legenda, mesajul când semnele vin chiar din valorile rulării.
import type { Text } from '../biblioteca/tipuri'

export const TEXTE_STRUCTURA = {
  // cele patru semne; cheia este cea din `Semn`
  nenul: { ro: 'nenul', en: 'nonzero' },
  zero: { ro: 'zero', en: 'zero' },
  umplut: { ro: 'zero stricat acum: a devenit nenul', en: 'zero destroyed now: it has become nonzero' },
  nou: { ro: 'zero făcut acum', en: 'zero made now' },

  // Adaosurile unei note; cheia este cea din `TablouStructura.adaos`. Primul stă lângă un zero (un
  // multiplicator sau o componentă a lui u scrisă în locul lui), al doilea lângă un nenul.
  pastrat: { ro: 'locul lui ține o valoare păstrată pentru mai târziu', en: 'its place holds a value kept for later' },
  intamplator: { ro: 'valoarea de aici este 0, dar nu din cauza structurii', en: 'the value here is 0, but not because of the structure' },

  semne: { ro: 'semnele structurii', en: 'the signs of the structure' },
  legenda: {
    ro: 'Semnele arată unde sunt zerourile și care s-au schimbat de la starea dinainte. Un element este socotit zero dacă rămâne zero și când numerele nenule din intrări se schimbă puțin, iar o matrice simetrică rămâne simetrică.',
    en: 'The signs show where the zeros are and which ones have changed since the previous state. An entry counts as zero if it stays zero when the nonzero numbers of the inputs change a little, with a symmetric matrix staying symmetric.',
  },
  // `FilmStructura.sursa` este 'proprii'
  proprii: {
    ro: 'Aici semnele sunt citite din valorile rulării, pentru că pe numere puțin schimbate algoritmul face alți pași. Un zero poate fi deci o potrivire a numerelor, nu o urmare a structurii.',
    en: 'Here the signs are read from the values of the run, because on slightly changed numbers the algorithm takes other steps. A zero may therefore be a coincidence of the numbers, not a consequence of the structure.',
  },
} satisfies Record<string, Text>

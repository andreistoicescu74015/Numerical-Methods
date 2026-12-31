// Textele cifrelor corecte: nota unei celule, legenda benzii, mesajul de la desprinderea celor două rulări,
// curba erorii. Cealaltă rulare se numește peste tot "cu 16 cifre", nu "exactă": are și ea rotunjirile ei.
import type { Text } from '../biblioteca/tipuri'

export const TEXTE_UMBRA = {
  // {0}: câte cifre sunt corecte; {1}: cu câte cifre se calculează; {2}: valoarea cu 16 cifre
  nota: { ro: '{0|cifră corectă|cifre corecte} din {1}; cu 16 cifre: {2}', en: '{0|correct digit|correct digits} out of {1}; with 16 digits: {2}' },
  notaNiciuna: { ro: 'nicio cifră corectă din {1}; cu 16 cifre: {2}', en: 'no correct digit out of {1}; with 16 digits: {2}' },

  legenda: {
    ro: 'Banda din josul unei celule arată câte cifre ale valorii sunt corecte, față de aceeași rulare cu 16 cifre.',
    en: 'The strip at the bottom of a cell shows how many digits of its value are correct, compared with the same run with 16 digits.',
  },
  // cele patru trepte ale benzii, clasele cifre-0 ... cifre-3
  treapta0: { ro: 'nicio cifră corectă', en: 'no correct digit' },
  treapta1: { ro: 'cel mult jumătate din cifre corecte', en: 'at most half of the digits correct' },
  treapta2: { ro: 'mai mult de jumătate din cifre corecte', en: 'more than half of the digits correct' },
  treapta3: { ro: 'toate cifrele corecte', en: 'all digits correct' },

  // Ce s-a întâmplat la pasul {0} (de la 1) al rulării cu {1} cifre. Cheia este `desprindere.fel`, iar când
  // `dupa` este 'rezultat', 'rezultat'.
  ramura: {
    ro: 'La pasul {0}, rularea cu {1} cifre și cea cu 16 cifre trec la linii diferite, pentru că o condiție sau capătul unei bucle a ieșit altfel. De aici valorile nu se mai compară.',
    en: 'At step {0}, the run with {1} digits and the one with 16 digits move to different lines, because a condition or the end of a loop came out differently. From here on the values are no longer compared.',
  },
  celule: {
    ro: 'La pasul {0}, rularea cu {1} cifre lucrează cu alte celule decât cea cu 16 cifre, de obicei pentru că a ales alt pivot. De aici valorile nu se mai compară.',
    en: 'At step {0}, the run with {1} digits works on other cells than the one with 16 digits, usually because it chose another pivot. From here on the values are no longer compared.',
  },
  sfarsit: {
    ro: 'La pasul {0}, una dintre cele două rulări, cu {1} cifre și cu 16 cifre, se oprește, iar cealaltă merge mai departe. De aici valorile nu se mai compară.',
    en: 'At step {0}, one of the two runs, with {1} digits and with 16 digits, stops while the other goes on. From here on the values are no longer compared.',
  },
  rezultat: {
    ro: 'La pasul {0}, rularea cu 16 cifre a ieșit deja din buclă și s-a încheiat, iar cea cu {1} cifre continuă. De aici valorile se compară cu rezultatul final al celei cu 16 cifre.',
    en: 'At step {0}, the run with 16 digits has already left the loop and finished, while the one with {1} digits goes on. From here on the values are compared with the final result of the run with 16 digits.',
  },

  curba: { ro: 'Cea mai mare eroare relativă după fiecare pas, față de aceeași rulare cu 16 cifre', en: 'The largest relative error after each step, compared with the same run with 16 digits' },
  // semnul de la `Umbra.salt`
  salt: { ro: 'aici eroarea crește cel mai mult', en: 'the error grows most here' },
} satisfies Record<string, Text>

// Textele rândurilor de verificare: cum se numește fiecare fel de rând și ce înseamnă el. Explicația este a
// interfeței, scrisă o singură dată pentru fiecare fel, nu a rândului dintr-o fișă.
import type { Text } from '../biblioteca/tipuri'
import type { Verificare } from '../motor/verificare'

export const FELURI: Record<Verificare['fel'], Text> = {
  reziduu: { ro: 'reziduu', en: 'residual' },
  eroare: { ro: 'eroare', en: 'error' },
  valoare: { ro: 'valoare', en: 'value' },
}

export const EXPLICATII_FEL: Record<Verificare['fel'], Text> = {
  reziduu: {
    ro: 'Reziduul arată cât de bine respectă rezultatul calculat ce promite algoritmul pentru intrările pe care le cere, de exemplu Ax = b sau LU = A: este diferența dintre cele două părți ale egalității, raportată la mărimea datelor. "ok" înseamnă că nu depășește pragul lui, 10⁻⁹ în dublă precizie dacă rândul nu numește altul; un 0 poate fi și un reziduu prea mic ca să se vadă în dublă precizie. Un reziduu mic nu spune cât de aproape este rezultatul de răspunsul exact.',
    en: 'The residual shows how well the computed result satisfies what the algorithm promises for the inputs it requires, for example Ax = b or LU = A: it is the difference between the two sides of the equality, relative to the size of the data. "ok" means that it does not exceed its threshold, 10⁻⁹ in double precision unless the row names another one; a 0 can also be a residual too small to be seen in double precision. A small residual does not say how close the result is to the exact answer.',
  },
  eroare: {
    ro: 'Eroarea este distanța relativă dintre rezultatul calculat și un răspuns de referință, numit în rând. Ea depinde și de condiționarea problemei, adică de cât se poate schimba răspunsul când datele se schimbă puțin, de aceea nu are prag. La un sistem Ax = b cu A nesingulară și b nenul, eroarea relativă a lui x este cel mult κ(A) = ‖A‖ ‖A⁻¹‖ ori reziduul relativ ‖b − Ax‖ / ‖b‖, în aceeași normă. O eroare mare lângă un reziduu mic arată deci că κ(A) este mare, adică A este rău condiționată, nu că algoritmul a greșit: x este soluția exactă a unui sistem cu b foarte puțin schimbat.',
    en: 'The error is the relative distance between the computed result and a reference answer, named in the row. It also depends on the conditioning of the problem, that is on how much the answer can change when the data change a little, so it has no threshold. For a system Ax = b with A nonsingular and b nonzero, the relative error of x is at most κ(A) = ‖A‖ ‖A⁻¹‖ times the relative residual ‖b − Ax‖ / ‖b‖, in the same norm. A large error next to a small residual therefore shows that κ(A) is large, that is A is ill conditioned, not that the algorithm went wrong: x is the exact solution of a system with b changed very little.',
  },
  valoare: {
    ro: 'Valoarea este un număr obținut la rulare, arătat doar ca să fie citit, de exemplu câte treceri a făcut o metodă iterativă. Nu se compară cu nimic, deci nu spune dacă rezultatul este bun.',
    en: 'The value is a number obtained in the run, shown only to be read, for example how many sweeps an iterative method made. It is not compared with anything, so it does not say whether the result is good.',
  },
}

export const VERIFICARE = {
  // lângă o eroare, în locul lui "ok" sau "prea mare"
  faraPrag: { ro: 'depinde și de condiționare', en: 'depends on conditioning too' },
  // Titlul panoului, când rândurile au și o eroare. {0}: "ok" sau "prea mare", al reziduurilor; {1}: eroarea
  rezumatReziduu: { ro: 'reziduu {0}', en: 'residual {0}' },
  rezumatEroare: { ro: 'reziduu {0}, eroare {1}', en: 'residual {0}, error {1}' },
} satisfies Record<string, Text>

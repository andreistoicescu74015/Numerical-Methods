// Textele rândurilor de verificare: cum se numește fiecare fel de rând și ce înseamnă el. Explicația este a
// interfeței, scrisă o singură dată pentru fiecare fel, nu a rândului dintr-o fișă.
import type { Text } from '../biblioteca/tipuri'
import type { Verificare } from '../motor/verificare'

export const FELURI: Record<Verificare['fel'], Text> = {
  reziduu: { ro: 'reziduu', en: 'residual' },
  eroare: { ro: 'eroare', en: 'error' },
  valoare: { ro: 'valoare', en: 'value' },
}

// pe alineate
export const EXPLICATII_FEL: Record<Verificare['fel'], Text[]> = {
  reziduu: [
    {
      ro: 'Reziduul arată cât de bine respectă rezultatul calculat ce promite algoritmul pentru intrările pe care le cere, de exemplu Ax = b sau LU = A: este diferența dintre cele două părți ale egalității, raportată la mărimea lor sau a datelor. "ok" înseamnă că nu depășește pragul scris lângă el, de obicei 10⁻⁹ în dublă precizie. Se calculează și el cu rotunjiri, deci un 0 poate fi un reziduu prea mic ca să se vadă. Un reziduu mic nu spune cât de aproape este rezultatul de răspunsul exact.',
      en: 'The residual shows how well the computed result satisfies what the algorithm promises for the inputs it requires, for example Ax = b or LU = A: it is the difference between the two sides of the equality, relative to their size or to that of the data. "ok" means that it does not exceed the threshold written next to it, usually 10⁻⁹ in double precision. It is computed with rounding too, so a 0 can be a residual too small to be seen. A small residual does not say how close the result is to the exact answer.',
    },
  ],
  // Partea despre Ax = b vine din A(x* − x) = b − Ax și ‖b‖ ≤ ‖A‖ ‖x*‖. Din ea nu urmează că algoritmul a lucrat bine:
  // un reziduu sub prag poate fi cu multe ordine peste rotunjiri, iar atunci și eroarea este mai mare decât trebuia.
  eroare: [
    {
      ro: 'Eroarea este distanța relativă dintre rezultatul calculat și un răspuns de referință, pe care rândul îl numește, când există unul. Nu are prag, pentru că depinde și de condiționarea problemei, adică de cât se poate schimba răspunsul când datele se schimbă puțin.',
      en: 'The error is the relative distance between the computed result and a reference answer, which the row names, when there is one. It has no threshold, because it also depends on the conditioning of the problem, that is on how much the answer can change when the data change a little.',
    },
    {
      ro: 'La un sistem Ax = b cu A nesingulară și b nenul, eroarea lui x se citește împreună cu reziduul relativ ‖b − Ax‖ / ‖b‖. Când reziduul este de ordinul rotunjirilor (10⁻¹⁶ în dublă precizie, 10^(1 − t) cu t cifre), x este soluția exactă a unui sistem cu b schimbat foarte puțin, deci o eroare mare vine din condiționarea lui A. Când reziduul este sub prag, dar peste acest ordin, eroarea poate veni și din algoritm, de exemplu din eliminarea fără pivotare, iar alt algoritm poate da un x mai precis.',
      en: 'For a system Ax = b with A nonsingular and b nonzero, the error of x is read together with the relative residual ‖b − Ax‖ / ‖b‖. When the residual is of the order of the rounding (10⁻¹⁶ in double precision, 10^(1 − t) with t digits), x is the exact solution of a system with b changed very little, so a large error comes from the conditioning of A. When the residual is under the threshold but above that order, the error can also come from the algorithm, for example from elimination without pivoting, and another algorithm may give a more accurate x.',
    },
    {
      ro: 'La un sistem Ax = b cu A nesingulară și b nenul, eroarea relativă a lui x este cel mult κ(A) înmulțit cu reziduul relativ ‖b − Ax‖ / ‖b‖ calculat fără rotunjiri. κ(A) = ‖A‖ ‖A⁻¹‖ este numărul de condiționare, cu norma de matrice care vine din norma vectorilor: pentru ‖·‖∞, cea mai mare sumă de module de pe o linie. Soluția exactă ia numerele din intrări așa cum sunt scrise, 0.1 ca 1/10; unul cu mai mult de 15 cifre poate fi citit ca un număr vecin.',
      en: 'For a system Ax = b with A nonsingular and b nonzero, the relative error of x is at most κ(A) times the relative residual ‖b − Ax‖ / ‖b‖ computed without rounding. κ(A) = ‖A‖ ‖A⁻¹‖ is the condition number, with the matrix norm that comes from the norm of the vectors: for ‖·‖∞, the largest sum of absolute values on a row. The exact solution takes the numbers in the inputs as they are written, 0.1 as 1/10; one with more than 15 digits may be read as a neighbouring number.',
    },
  ],
  valoare: [
    {
      ro: 'Valoarea este un număr obținut la rulare, arătat doar ca să fie citit, de exemplu câte treceri a făcut o metodă iterativă. Nu se compară cu nimic, deci nu spune dacă rezultatul este bun.',
      en: 'The value is a number obtained in the run, shown only to be read, for example how many sweeps an iterative method made. It is not compared with anything, so it does not say whether the result is good.',
    },
  ],
}

export const VERIFICARE = {
  // lângă un reziduu; {0}: "ok" sau "prea mare", {1}: pragul lui
  subPrag: { ro: '{0}, ≤ {1}', en: '{0}, ≤ {1}' },
  pestePrag: { ro: '{0}, > {1}', en: '{0}, > {1}' },
  // lângă o eroare
  faraPrag: { ro: 'depinde și de condiționare', en: 'depends on conditioning too' },
  // Titlul panoului, când rândurile au și o eroare. {0}: "ok" sau "prea mare", al reziduurilor; {1}: eroarea
  rezumatNicioSolutie: { ro: 'reziduu {0}, fără soluție', en: 'residual {0}, no solution' },
  rezumatFaraSolutie: { ro: 'reziduu {0}, fără soluție unică', en: 'residual {0}, no unique solution' },
  rezumatEroare: { ro: 'reziduu {0}, eroare {1}', en: 'residual {0}, error {1}' },
} satisfies Record<string, Text>

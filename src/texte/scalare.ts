// Textele panourilor de cost care nu sunt în src/i18n.ts.
import type { Text } from '../biblioteca/tipuri'

// panoul "Cost în funcție de n"
export const COST_PE_N = {
  // {0}: primul n care are un punct
  deLa: {
    ro: 'Aici punctele încep de la n = {0}: pe intrări mai mici algoritmul nu are o rulare încheiată.',
    en: 'Here the dots start at n = {0}: on smaller inputs the algorithm has no finished run.',
  },
} satisfies Record<string, Text>

// panoul "Complexitate la scară", când numărătoarea nu este costul oricărei rulări
export const SCALARE = {
  treceriMinime: {
    ro: 'O buclă "cât timp", a programului sau a unui algoritm apelat, se încheie după valoarea unui contor, care se schimbă doar când este îndeplinită o condiție pe date. Formula numără o singură trecere pentru fiecare schimbare, deci o rulare dusă până la capăt face cel puțin atâtea treceri.',
    en: 'A "while" loop, of the program or of a called algorithm, ends by the value of a counter, which changes only when a condition on data holds. The formula counts a single pass for each change, so a run that reaches the end makes at least as many passes.',
  },
  treceriDinDate: {
    ro: 'Câte treceri fac buclele "cât timp" ale programului sau ale algoritmilor apelați depinde de valorile din intrări. Numărătoarea fără rulare nu le știe, deci nu dă o formulă în n.',
    en: 'How many passes the "while" loops of the program or of the called algorithms make depends on the values in the inputs. A count without a run does not know them, so it gives no formula in n.',
  },
  // {0}: formula de cost a algoritmului, {1}: valoarea ei, {2}: flopii rulării
  estimat: {
    ro: 'Formula de cost a algoritmului ({0}) dă {1|flop|flopi} pentru rularea curentă, care a numărat {2|flop|flopi}.',
    en: 'The cost formula of the algorithm ({0}) gives {1|flop|flops} for the current run, which counted {2|flop|flops}.',
  },
  // {0}: numele unei serii a cărei formulă are cele mai puține treceri
  cuMinime: { ro: '{0} cu cele mai puține treceri', en: '{0} with the fewest passes' },
  // sub propozițiile care compară seriile
  treceriMinimeSerii: {
    ro: '"Cu cele mai puține treceri" înseamnă o singură trecere prin bucla "cât timp" pentru fiecare schimbare a contorului după care se încheie ea. O rulare poate face mai multe, deci poate costa mai mult decât arată curba.',
    en: '"With the fewest passes" means a single pass of the "while" loop for each change of the counter that ends it. A run may make more, so it may cost more than the curve shows.',
  },
  // formula ajustată doar pe n par
  doarPar: {
    ro: 'Formula este doar pentru n par: la n impar algoritmul nu rulează sau costul are altă formulă.',
    en: 'The formula is only for even n: at odd n the algorithm does not run or the cost has another formula.',
  },
  // {0}: numele unei serii a cărei formulă ține doar la n par
  cuPar: { ro: '{0} (n par)', en: '{0} (n even)' },
  // {0}: numele unei serii, {1}: numărul de extrageri pentru care este formula ei
  cuExtrageri: { ro: '{0} cu {1|extragere|extrageri}', en: '{0} with {1|draw|draws}' },
  // {0}: numele unui algoritm ales pentru comparație
  faraSerie: {
    ro: '{0} nu are o curbă: numărătoarea fără rulare nu dă o formulă în n pentru costul lui.',
    en: '{0} has no curve: the count without a run gives no formula in n for its cost.',
  },
} satisfies Record<string, Text>

// Textele parametrului: intervalul lui, cum s-a încheiat rularea pentru fiecare valoare și ce se poate spune din
// valorile încercate.
import type { Text } from '../biblioteca/tipuri'
import type { FelPunct } from '../parametri'

// {0}: numele parametrului
export const BALEIAJ = {
  titlu: { ro: 'Pentru ce valori ale lui {0} merge algoritmul', en: 'For which values of {0} the algorithm works' },
  // Un cuvânt scris greșit este și el un nume, deci panoul spune ce a citit.
  citit: {
    ro: '{0} este citit ca parametru: în locul lui se pune valoarea aleasă mai jos. Dacă este o greșeală de scriere, corecteaz-o în intrare.',
    en: '{0} is read as a parameter: the value chosen below is put in its place. If it is a typing mistake, correct it in the input.',
  },
  // {0}: ce este scris, {1}: numele intrării în care este scris
  refuzatNume: {
    ro: '"{0}" din {1} nu este nici număr, nici nume de parametru. Un nume este o literă urmată de litere sau cifre, cu un semn în față dacă este nevoie; puterile, produsele și sumele, ca α², 2α sau 1-α, nu se pot scrie.',
    en: '"{0}" in {1} is neither a number nor the name of a parameter. A name is a letter followed by letters or digits, with a sign in front if needed; powers, products and sums, such as α², 2α or 1-α, cannot be written.',
  },
  refuzatIntrare: {
    ro: '"{0}" din {1} este numele unei intrări, deci nu poate fi și parametru: alege alt nume.',
    en: '"{0}" in {1} is the name of an input, so it cannot be a parameter too: choose another name.',
  },
  deLa: { ro: 'de la', en: 'from' },
  la: { ro: 'la', en: 'to' },
  capatStang: { ro: 'cea mai mică valoare a lui {0}', en: 'the smallest value of {0}' },
  capatDrept: { ro: 'cea mai mare valoare a lui {0}', en: 'the largest value of {0}' },
  intervalGresit: { ro: 'Primul număr trebuie să fie mai mic decât al doilea.', en: 'The first number must be smaller than the second.' },
  cursor: { ro: 'valoarea lui {0}', en: 'the value of {0}' },

  // {0}: câte s-au încercat, {1}: câte sunt
  progres: { ro: 'Se încearcă: {0} din {1|valoare|valori}.', en: 'Trying: {0} of {1|value|values}.' },
  // {1}: intervalele, despărțite prin ";"
  undeMerge: { ro: 'Merge pentru {0} {1}.', en: 'It works for {0} {1}.' },
  interval: { ro: 'de la {0} la {1}', en: 'from {0} to {1}' },
  oValoare: { ro: 'egal cu {0}', en: 'equal to {0}' },
  pesteTot: { ro: 'Merge pentru toate valorile încercate ale lui {0}.', en: 'It works for all the values of {0} that were tried.' },
  nicaieri: { ro: 'Nu merge pentru nicio valoare încercată a lui {0}.', en: 'It works for none of the values of {0} that were tried.' },
  // {0}: câte valori, {1}: distanța dintre două vecine
  incercate: {
    ro: 'S-au încercat {0|valoare|valori}, din {1} în {1}; ce se întâmplă între două valori vecine nu se vede aici.',
    en: '{0|value was|values were} tried, in steps of {1}; what happens between two neighbouring values is not seen here.',
  },
  iterativ: {
    ro: 'Aici "merge" înseamnă că metoda ajunge la toleranță în numărul maxim de iterații, deci capetele depind și de aceste două intrări: aproape de marginea convergenței sunt necesare mai multe iterații.',
    en: 'Here "it works" means that the method reaches the tolerance within the maximum number of iterations, so the ends also depend on these two inputs: near the edge of convergence more iterations are needed.',
  },

  // rândul valorii alese sau arătate; {0}: "α = 0.46"
  lucreaza: { ro: '{0}: ajunge la capăt, cu {1|flop|flopi}.', en: '{0}: runs to the end, with {1|flop|flops}.' },
  lucreazaIteratii: { ro: '{0}: ajunge la capăt după {2|iterație|iterații}, cu {1|flop|flopi}.', en: '{0}: runs to the end after {2|iteration|iterations}, with {1|flop|flops}.' },
  altRezultat: { ro: '{0}: ajunge la capăt, dar un reziduu este peste pragul lui.', en: '{0}: runs to the end, but a residual is above its threshold.' },
  oprit: { ro: '{0}: se oprește înainte de sfârșit.', en: '{0}: stops before the end.' },
  opritPas: { ro: '{0}: se oprește la pasul {1}.', en: '{0}: stops at step {1}.' },
  opritIteratii: { ro: '{0}: se oprește după {1|iterație|iterații}, fără să ajungă la capăt.', en: '{0}: stops after {1|iteration|iterations}, without reaching the end.' },
  nuPorneste: { ro: '{0}: rularea nu pornește.', en: '{0}: the run does not start.' },
} satisfies Record<string, Text>

export const LEGENDA_BALEIAJ: Record<FelPunct | 'capat', Text> = {
  merge: { ro: 'merge: ajunge la capăt, cu reziduurile sub prag', en: 'works: runs to the end, with the residuals below the threshold' },
  // un pseudocod propriu nu are ce să verifice
  capat: { ro: 'ajunge la capăt', en: 'runs to the end' },
  altRezultat: { ro: 'ajunge la capăt, cu un reziduu peste prag', en: 'runs to the end, with a residual above the threshold' },
  seOpreste: { ro: 'se oprește înainte de sfârșit', en: 'stops before the end' },
  nuPorneste: { ro: 'nu pornește (niciun semn)', en: 'does not start (no mark)' },
}

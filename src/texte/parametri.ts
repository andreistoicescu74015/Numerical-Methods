// Textele parametrului: intervalul lui, cum s-a încheiat rularea pentru fiecare valoare și ce se poate spune din
// valorile încercate.
import type { Text } from '../biblioteca/tipuri'
import type { FelPunct } from '../parametri'

// {0}: numele parametrului
export const BALEIAJ = {
  titlu: { ro: 'Cum se încheie algoritmul când {0} se schimbă', en: 'How the algorithm ends as {0} changes' },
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
  intervalGresit: {
    ro: 'Capetele trebuie să fie două numere, primul mai mic decât al doilea, la o distanță la care între ele încap valori diferite în dublă precizie.',
    en: 'The ends must be two numbers, the first smaller than the second, at a distance at which different values fit between them in double precision.',
  },
  cursor: { ro: 'valoarea lui {0}', en: 'the value of {0}' },

  // {0}: câte s-au încercat, {1}: câte sunt
  progres: { ro: 'Se încearcă: {0} din {1|valoare|valori}.', en: 'Trying: {0} of {1|value|values}.' },
  // Câte o propoziție pentru fiecare fel de reușită. {0}: pentru ce valori, unul dintre cele trei texte de mai jos
  undeMerge: { ro: 'Merge pentru {0}.', en: 'It works for {0}.' },
  undeSolutie: { ro: 'Ajunge la una dintre infinitatea de soluții pentru {0}.', en: 'It reaches one of the infinitely many solutions for {0}.' },
  undeFaraEroare: { ro: 'Ajunge la capăt cu reziduurile sub prag pentru {0}; eroarea nu se măsoară aici.', en: 'It runs to the end with the residuals below the threshold for {0}; the error is not measured here.' },
  undeNeverificat: { ro: 'Ajunge la capăt pentru {0}; rezultatul nu se verifică.', en: 'It runs to the end for {0}; the result is not checked.' },
  nicaieri: { ro: 'Nu merge pentru nicio valoare încercată a lui {0}.', en: 'It works for none of the values of {0} that were tried.' },
  // numele și intervalele, despărțite prin ";", toate valorile sau, când intervalele sunt prea multe, câte din câte
  interval: { ro: 'de la {0} la {1}', en: 'from {0} to {1}' },
  oValoare: { ro: 'egal cu {0}', en: 'equal to {0}' },
  toateValorile: { ro: 'toate valorile încercate ale lui {0}', en: 'all the values of {0} that were tried' },
  dinValori: { ro: '{1} din cele {2|valoare|valori} încercate ale lui {0}', en: '{1} of the {2|value|values} of {0} that were tried' },
  // în legendă, când intervalele sunt prea multe
  catValori: { ro: '{0|valoare|valori}', en: '{0|value|values}' },
  // {0}: câte valori, {1}: distanța dintre două vecine
  incercate: {
    ro: 'S-au încercat {0|valoare|valori}, din {1} în {1}; ce se întâmplă între două valori vecine nu se vede aici.',
    en: '{0|value was|values were} tried, in steps of {1}; what happens between two neighbouring values is not seen here.',
  },
  pragEroare: { ro: 'Pragul de 10% pentru eroare este o alegere a aplicației.', en: 'The threshold of 10% for the error is a choice of the app.' },
  // ce înseamnă aici cuvintele "ajunge la capăt", din care sunt făcute și legenda, și rândul valorii alese
  iterativ: {
    ro: 'La o metodă iterativă, "ajunge la capăt" înseamnă că, din intrările date, atinge toleranța fără să depășească numărul maxim de iterații. Convergența din orice pornire este altceva: aproape de marginea ei sunt necesare mai multe iterații, iar pentru anumite intrări metoda atinge toleranța și unde nu converge din orice pornire.',
    en: 'For an iterative method, "runs to the end" means that, from the given inputs, it reaches the tolerance without exceeding the maximum number of iterations. Convergence from any start is something else: near its edge more iterations are needed, and for some inputs the method reaches the tolerance also where it does not converge from any start.',
  },

  // rândul valorii alese sau arătate; {0}: "α = 0.46"
  lucreaza: { ro: '{0}: ajunge la capăt, cu {1|flop|flopi}.', en: '{0}: runs to the end, with {1|flop|flops}.' },
  lucreazaIteratii: { ro: '{0}: ajunge la capăt după {2|iterație|iterații}, cu {1|flop|flopi}.', en: '{0}: runs to the end after {2|iteration|iterations}, with {1|flop|flops}.' },
  // {0}: eroarea față de răspunsul de referință
  cuEroare: { ro: 'Eroarea este {0}.', en: 'The error is {0}.' },
  faraEroare: { ro: 'Eroarea nu se măsoară aici.', en: 'The error is not measured here.' },
  // {1}: câte iterații
  oSolutie: { ro: '{0}: A este singulară, iar metoda ajunge după {1|iterație|iterații} la una dintre infinitatea de soluții.', en: '{0}: A is singular, and after {1|iteration|iterations} the method reaches one of the infinitely many solutions.' },
  eroareMare: { ro: '{0}: ajunge la capăt cu reziduurile sub prag, dar eroarea este {1}.', en: '{0}: runs to the end with the residuals below the threshold, but the error is {1}.' },
  singulara: { ro: '{0}: ajunge la capăt, dar matricea sistemului este singulară, deci nu există o soluție unică.', en: '{0}: runs to the end, but the matrix of the system is singular, so there is no unique solution.' },
  altRezultat: { ro: '{0}: ajunge la capăt, dar un reziduu este peste pragul lui.', en: '{0}: runs to the end, but a residual is above its threshold.' },
  oprit: { ro: '{0}: algoritmul se oprește înainte de sfârșit.', en: '{0}: the algorithm stops before the end.' },
  // {1}: variabila buclei principale, {2}: valoarea ei
  opritLa: { ro: '{0}: algoritmul se oprește la {1} = {2}.', en: '{0}: the algorithm stops at {1} = {2}.' },
  opritIteratii: { ro: '{0}: algoritmul se oprește după {1|iterație|iterații}, fără să ajungă la capăt.', en: '{0}: the algorithm stops after {1|iteration|iterations}, without reaching the end.' },
  // {1}: câți pași
  limita: { ro: '{0}: aplicația oprește rularea după {1|pas|pași}; algoritmul nu s-a încheiat.', en: '{0}: the app stops the run after {1|step|steps}; the algorithm has not finished.' },
  limitaIteratii: {
    ro: '{0}: aplicația oprește rularea după {1|pas|pași}, la {2|iterație|iterații}; metoda ar putea continua.',
    en: '{0}: the app stops the run after {1|step|steps}, at {2|iteration|iterations}; the method could go on.',
  },
  nuPorneste: { ro: '{0}: rularea nu pornește.', en: '{0}: the run does not start.' },
} satisfies Record<string, Text>

// cuvintele legendei
export const LEGENDA_BALEIAJ: Record<FelPunct, Text> = {
  merge: { ro: 'merge: ajunge la capăt, cu reziduurile sub prag și cu eroarea sub 10%', en: 'works: runs to the end, with the residuals below the threshold and the error under 10%' },
  faraEroare: { ro: 'ajunge la capăt, cu reziduurile sub prag; eroarea nu se măsoară aici', en: 'runs to the end, with the residuals below the threshold; the error is not measured here' },
  neverificat: { ro: 'ajunge la capăt; rezultatul nu se verifică', en: 'runs to the end; the result is not checked' },
  oSolutie: { ro: 'A este singulară, iar algoritmul ajunge la una dintre infinitatea de soluții', en: 'A is singular, and the algorithm reaches one of the infinitely many solutions' },
  eroareMare: { ro: 'ajunge la capăt cu reziduurile sub prag, dar cu o eroare de cel puțin 10%', en: 'runs to the end with the residuals below the threshold, but with an error of at least 10%' },
  singulara: { ro: 'ajunge la capăt, dar matricea sistemului este singulară: nu există o soluție unică', en: 'runs to the end, but the matrix of the system is singular: there is no unique solution' },
  altRezultat: { ro: 'ajunge la capăt, cu un reziduu peste prag', en: 'runs to the end, with a residual above the threshold' },
  seOpreste: { ro: 'algoritmul se oprește înainte de sfârșit', en: 'the algorithm stops before the end' },
  limita: { ro: 'aplicația oprește rularea, care are prea mulți pași', en: 'the app stops the run, which has too many steps' },
  nuPorneste: { ro: 'rularea nu pornește (niciun semn)', en: 'the run does not start (no mark)' },
}

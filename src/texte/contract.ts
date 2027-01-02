// Textele contractului intrărilor: starea unei ipoteze pe valorile scrise, ce se întâmplă fără ea, remediile, tabelul
// "algoritm pe tip de matrice" și rândul unui algoritm din "merge pe matricea mea". "Garantat" se scrie doar lângă
// motivul lui, iar un număr de încercări se numește mereu încercare.
import type { Capat, Potrivire, Temei, VerdictTip } from '../contract'
import { enunt } from '../biblioteca/deduse'
import type { Algoritm, Text } from '../biblioteca/tipuri'
import { formateaza } from '../i18n'
import { textAbatere } from '../intrari'
import type { Limba } from '../motor/mesaje'
import { natura, type Structura } from '../natura'

export const CONTRACT = {
  // starea unei ipoteze, după enunțul ei: "nesingulară: nu"
  tine: { ro: 'da', en: 'yes' },
  incalcata: { ro: 'nu', en: 'no' },
  laLimita: { ro: 'la limită', en: 'at the limit' },
  necunoscut: { ro: 'neverificată', en: 'not checked' },
  laLimitaExplicat: {
    ro: 'Valoarea este prea aproape de granița dintre cele care respectă ipoteza și cele care nu o respectă: în dublă precizie nu se poate hotărî de care parte este, deci ipoteza nu se socotește nici respectată, nici încălcată.',
    en: 'The value is too close to the boundary between those that meet the assumption and those that do not: double precision cannot decide on which side it is, so the assumption counts neither as met nor as broken.',
  },
  blocheaza: { ro: 'Cu o valoare de forma aceasta algoritmul nu pornește.', en: 'With a value of this shape the algorithm does not start.' },
  necunoscutExplicat: {
    ro: 'Aplicația nu poate verifica ipoteza pe valorile scrise: ori nu are o verificare pentru ea, ori lipsește o valoare de care are nevoie.',
    en: 'The app cannot check the assumption on the values written: either it has no check for it, or a value that the check needs is missing.',
  },
  // sub o condiție suficientă, care nu este cerută
  suficienta: {
    ro: 'Condiție suficientă: cu ea și cu ipotezele cerute, algoritmul reușește sigur în calcul exact; numai din lipsa ei nu urmează că nu reușește.',
    en: 'A sufficient condition: with it and with the required assumptions, the algorithm surely succeeds in exact arithmetic; its absence alone does not mean that it fails.',
  },
  // {0}: raza spectrală a matricei de iterație
  rho: { ro: 'raza spectrală este ≈ {0}', en: 'the spectral radius is ≈ {0}' },
  // înaintea exemplelor care încalcă ipoteza
  fara: { ro: 'Fără ea:', en: 'Without it:' },

  // cum se încheie o rulare; {0}: linia, {1}: mesajul motorului
  gata: { ro: 'ajunge la capăt, iar rezultatul trece verificarea', en: 'reaches the end, and the result passes the check' },
  altRezultat: { ro: 'ajunge la capăt fără niciun semnal, dar rezultatul nu trece verificarea', en: 'reaches the end with no signal, but the result does not pass the check' },
  oprit: { ro: 'se oprește la linia {0}', en: 'stops at line {0}' },
  opritMesaj: { ro: 'se oprește la linia {0}: {1}', en: 'stops at line {0}: {1}' },

  // remediile; {0}: algoritmul, sau intrarea și ce i se schimbă
  altAlgoritm: { ro: '{0} ajunge la capăt pe intrările acestea, iar rezultatul lui trece verificarea', en: '{0} reaches the end on these inputs, and its result passes the check' },
  repara: { ro: 'schimbă {0}: {1}', en: 'change {0}: {1}' },

  // verdictul unui tip de matrice, pe scurt
  garantat: { ro: 'garantat', en: 'guaranteed' },
  nuPorneste: { ro: 'nu pornește', en: 'does not start' },
  necalculat: { ro: 'încă necalculat', en: 'not computed yet' },
  necalculatExplicat: { ro: 'Algoritmul nu a fost încercat încă pe matrice de tipul acesta.', en: 'The algorithm has not been tried yet on matrices of this type.' },
  // {0}: câte au mers, {1}: câte s-au încercat
  toate: { ro: 'a mers pe toate cele {1} încercate, fără garanție', en: 'worked on all {1} tried, with no guarantee' },
  unele: { ro: 'a mers pe {0} din {1} încercate', en: 'worked on {0} out of {1} tried' },
  niciuna: { ro: 'nu a mers pe niciuna din {1} încercate', en: 'worked on none of the {1} tried' },

  // de ce este garantat; {0}: tipul, {1}: ce cere algoritmul
  temei: { ro: 'Algoritmul cere: "{1}". Orice matrice de tipul "{0}" este așa.', en: 'The algorithm asks for: "{1}". Every matrix of the type "{0}" is like that.' },
  temeiTip: { ro: 'Algoritmul cere: "{0}". Este chiar tipul acesta.', en: 'The algorithm asks for: "{0}". This is exactly the type.' },
  temeiCitit: { ro: 'Lățimile benzii se citesc din matrice, deci ea nu poate avea elemente nenule în afara lor.', en: 'The widths of the band are read from the matrix, so it cannot have nonzero entries outside them.' },
  temeiSuficienta: {
    ro: 'Orice matrice de tipul "{0}" respectă o condiție suficientă de convergență: "{1}".',
    en: 'Every matrix of the type "{0}" meets a sufficient condition for convergence: "{1}".',
  },
  temeiTipSuficienta: { ro: 'Tipul acesta este o condiție suficientă ca metoda să conveargă.', en: 'This type is a sufficient condition for the method to converge.' },
  temeiNimic: { ro: 'Algoritmul nu cere nimic de la matrice.', en: 'The algorithm asks nothing of the matrix.' },
  garantatDirect: {
    ro: 'De aceea, în calcul exact, algoritmul dă rezultatul promis pe orice matrice de tipul acesta, dacă și celelalte intrări respectă ce li se cere.',
    en: 'Hence, in exact arithmetic, the algorithm gives the promised result on every matrix of this type, when the other inputs also meet what is asked of them.',
  },
  garantatIterativ: {
    ro: 'De aceea, în calcul exact, metoda converge din orice pornire pe orice matrice de tipul acesta. Câte iterații cere depinde de matrice.',
    en: 'Hence, in exact arithmetic, the method converges from any start on every matrix of this type. How many iterations it needs depends on the matrix.',
  },
  // {0}: mărimea, "4 × 4", {1}: câte matrice, {2}: câte ajung la capăt, {3}: câte trec verificarea
  incercari: {
    ro: 'Încercat pe {1|matrice întâmplătoare|matrice întâmplătoare} de tipul acesta, {0}: {2|rulare a ajuns|rulări au ajuns} la capăt, iar {3|rezultat a trecut|rezultate au trecut} verificarea.',
    en: 'Tried on {1|random matrix|random matrices} of this type, {0}: {2|run|runs} reached the end, and {3|result|results} passed the check.',
  },
  // {0}: câte ajung sub toleranță în limita din exemplu, {1}: câte matrice, {2}: limita
  inLimita: {
    ro: 'Rulările au avut o limită mult mai mare de iterații. Cu limita din exemplul cu care pornește algoritmul, {2}, ajung sub toleranță {0} din {1}.',
    en: 'The runs were given a much larger iteration limit. With the limit of the example the algorithm starts with, {2}, {0} out of {1} get below the tolerance.',
  },
  // {0}: limita
  limitaIteratii: {
    ro: 'Limita de iterații a fost cea din exemplul cu care pornește algoritmul, {0}: o rulare oprită la ea poate și să conveargă, dar mai încet.',
    en: 'The iteration limit was the one of the example the algorithm starts with, {0}: a run stopped there may also converge, only more slowly.',
  },
  incercatExplicat: {
    ro: 'Din ce știe aplicația nu urmează că algoritmul reușește pe orice matrice de tipul acesta: numărul spune doar ce s-a întâmplat pe cele încercate.',
    en: 'From what the app knows it does not follow that the algorithm succeeds on every matrix of this type: the number only says what happened on those tried.',
  },
  // {0}: câte matrice
  limitaIncercari: {
    ro: 'La {0|matrice|matrice} dintre cele încercate, în dublă precizie nu se poate hotărî dacă au ce se cere.',
    en: 'For {0|matrix|matrices} among those tried, double precision cannot decide whether they have what is asked.',
  },
  // {0}: cum s-a încheiat
  prima: { ro: 'Prima care nu a mers {0}.', en: 'The first that did not work {0}.' },
  incearca: { ro: 'încarcă matricea', en: 'load the matrix' },
  // {0}: varianta, {1}: flopii ei, {2}: algoritmul, {3}: flopii lui
  maiIeftin: {
    ro: 'Pe tipul acesta există ceva mai ieftin: {0} a făcut cel mult {1|flop|flopi}, iar {2} cel mult {3|flop|flopi}.',
    en: 'There is something cheaper on this type: {0} did at most {1|flop|flops}, and {2} at most {3|flop|flops}.',
  },

  // rândul unui algoritm în "merge pe matricea mea"; {0}: cum se încheie rularea
  rularea: { ro: 'Rularea {0}.', en: 'The run {0}.' },
  nuUrma: { ro: 'Din ce se poate verifica aici nu urma că reușește.', en: 'What can be checked here did not imply that it would succeed.' },
  faraMatrice: { ro: 'Algoritmul nu primește o matrice.', en: 'The algorithm takes no matrix.' },
  // {0}: care este matricea problemei și ce intrări o dau, sau `iesirea`
  matriceData: { ro: 'Matricea problemei nu este o intrare: {0}.', en: 'The matrix of the problem is not an input: {0}.' },
  // {0}: intrarea matrice, {1}: algoritmul care a dat-o
  iesirea: { ro: '{0} este ieșirea algoritmului {1}', en: '{0} is the output of algorithm {1}' },
  // {0}: numele intrărilor care nu sunt scrise de student sau nu au mărimea potrivită
  alese: { ro: 'alese de aplicație: {0}', en: 'chosen by the app: {0}' },
} satisfies Record<string, Text>

// Semnul unui algoritm în "merge pe matricea mea"; 'maiIeftin' este cel al unui algoritm care merge și are o variantă
// mai ieftină.
export const POTRIVIRI: Record<Potrivire['fel'] | 'maiIeftin', Text> = {
  merge: { ro: 'merge', en: 'works' },
  maiIeftin: { ro: 'merge, dar există ceva mai ieftin', en: 'works, but there is something cheaper' },
  faraGarantie: { ro: 'merge, fără garanție', en: 'works, with no guarantee' },
  laLimita: { ro: 'la limita unei ipoteze', en: 'at the limit of an assumption' },
  nuAjunge: { ro: 'pornește, dar nu ajunge la rezultat', en: 'starts, but does not reach the result' },
  ipotezaIncalcata: { ro: 'nu merge: o ipoteză nu este respectată', en: 'does not work: an assumption is not met' },
  nuPorneste: { ro: 'nu pornește', en: 'does not start' },
}

type Cheie = keyof typeof CONTRACT
const scrie = (limba: Limba, cheie: Cheie, ...args: (string | number)[]): string => formateaza(limba, CONTRACT[cheie][limba], ...args)

export const numeTip = (tip: Structura): Text => enunt({ natura: tip }, natura)

export function textCapat(limba: Limba, c: Pick<Capat, 'final' | 'linie' | 'mesaj'>): string {
  if (c.final === 'gata' || c.final === 'altRezultat') return scrie(limba, c.final)
  return c.mesaj ? scrie(limba, 'opritMesaj', c.linie!, c.mesaj) : scrie(limba, 'oprit', c.linie!)
}

function textTemei(limba: Limba, t: Temei, tip: Structura): string {
  if (t.citita) return scrie(limba, 'temeiCitit')
  const [nume, cerut] = [numeTip(tip)[limba], numeTip(t.natura)[limba]]
  if (t.natura === tip) return scrie(limba, t.suficienta ? 'temeiTipSuficienta' : 'temeiTip', nume)
  return scrie(limba, t.suficienta ? 'temeiSuficienta' : 'temei', nume, cerut)
}

// Verdictul unei celule: pe scurt, pentru tabel, și propozițiile de sub ea. `ordin` este al matricelor din tabel.
export function textVerdict(limba: Limba, alg: Pick<Algoritm, 'intrari'>, tip: Structura, v: VerdictTip, ordin: number): { scurt: string; randuri: string[] } {
  if (v.fel === 'nuPorneste') return { scurt: scrie(limba, 'nuPorneste'), randuri: [textAbatere(limba, v.abatere, v.intrare)] }
  if (v.fel === 'necalculat') return { scurt: scrie(limba, 'necalculat'), randuri: [scrie(limba, 'necalculatExplicat')] }
  const { rulate, laCapat, trec, inLimita, laLimita, prima } = v
  const garantat = v.fel === 'garantat'
  const [linii, coloane] = v.forma ?? [ordin, ordin]
  // limita de iterații, la o metodă iterativă
  const limita = alg.intrari.find((i) => i.natura === 'iteratii')?.exemplu as number | undefined
  const motiv = garantat
    ? [...(v.temei.length ? v.temei.map((t) => textTemei(limba, t, tip)) : [scrie(limba, 'temeiNimic')]), scrie(limba, limita === undefined ? 'garantatDirect' : 'garantatIterativ')]
    : [scrie(limba, 'incercatExplicat')]
  return {
    scurt: scrie(limba, garantat ? 'garantat' : trec === rulate ? 'toate' : trec ? 'unele' : 'niciuna', trec, rulate),
    randuri: [
      ...motiv,
      scrie(limba, 'incercari', `${linii} × ${coloane}`, rulate, laCapat, trec),
      ...(limita === undefined ? [] : inLimita !== undefined ? [scrie(limba, 'inLimita', inLimita, rulate, limita)] : trec < rulate ? [scrie(limba, 'limitaIteratii', limita)] : []),
      ...(laLimita ? [scrie(limba, 'limitaIncercari', laLimita)] : []),
      ...(prima ? [scrie(limba, 'prima', textCapat(limba, prima))] : []),
    ],
  }
}

// De ce un algoritm merge sau nu merge pe matricea scrisă.
export function textPotrivire(limba: Limba, p: Potrivire): string {
  const abatere = p.abatere ? textAbatere(limba, p.abatere, p.intrare!) : ''
  if (!p.capat) return abatere || (p.matrice ? scrie(limba, 'matriceData', p.matrice[limba]) : scrie(limba, 'faraMatrice'))
  const inPlus = p.fel === 'laLimita' ? scrie(limba, 'laLimitaExplicat') : p.fel === 'faraGarantie' ? scrie(limba, 'nuUrma') : ''
  return [abatere, scrie(limba, 'rularea', textCapat(limba, p.capat)), inPlus].filter(Boolean).join(' ')
}

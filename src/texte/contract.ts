// Textele contractului intrărilor: starea unei ipoteze pe valorile scrise și ce se întâmplă fără ea.
import type { Capat } from '../contract'
import type { Text } from '../biblioteca/tipuri'
import { formateaza } from '../i18n'
import type { Limba } from '../motor/mesaje'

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
} satisfies Record<string, Text>

type Cheie = keyof typeof CONTRACT
const scrie = (limba: Limba, cheie: Cheie, ...args: (string | number)[]): string => formateaza(limba, CONTRACT[cheie][limba], ...args)

export function textCapat(limba: Limba, c: Pick<Capat, 'final' | 'linie' | 'mesaj'>): string {
  if (c.final === 'gata' || c.final === 'altRezultat') return scrie(limba, c.final)
  return c.mesaj ? scrie(limba, 'opritMesaj', c.linie!, c.mesaj) : scrie(limba, 'oprit', c.linie!)
}

// Textele vederilor din fila "Pas" (src/componente/VederiPas.tsx) și ale curbei unei mărimi
// (src/componente/CurbaPasi.tsx). Ce este mărimea și ce arată ea scrie fișa.
import type { Dictionar } from './_comun'

export const VEDERI_PAS = {
  // numele grupului de butoane, pentru cititorul de ecran
  alege: { ro: 'desenul de lângă pas', en: 'the drawing beside the step' },
  inPlan: { ro: 'În plan', en: 'In the plane' },
} satisfies Dictionar

// Numele scurt al unei mărimi urmărite, după LaTeX-ul ei. Fișa nu are încă un câmp pentru el; o mărime care lipsește
// de aici își arată formula.
export const NUME_MARIMI: Dictionar = {
  '\\max_{i,j} |a^{(k)}_{ij}| \\,/\\, \\max_{i,j} |a_{ij}|': { ro: 'Factorul de creștere', en: 'Growth factor' },
  'y^T A y': { ro: 'Câtul Rayleigh', en: 'Rayleigh quotient' },
  '|h_{m,m-1}|': { ro: 'Elementul subdiagonal', en: 'Subdiagonal entry' },
  '\\|C_k - AB\\|_F': { ro: 'Distanța până la AB', en: 'Distance to AB' },
}

export const CURBA = {
  // axa orizontală a unei bucle "pentru"; la "cât timp" este iterația
  incheiati: { ro: 'pași încheiați ai buclei', en: 'completed steps of the loop' },
  logaritmica: { ro: 'Pe scară logaritmică.', en: 'On a logarithmic scale.' },
  salt: { ro: 'sari la acest pas', en: 'jump to this step' },
  // ce rând al tabelului și ce curbă este a câtelea element; {0}: numărul lui
  element: { ro: 'elementul {0}', en: 'entry {0}' },
  prag: { ro: 'pragul', en: 'the threshold' },
  // descrierea pentru cititorul de ecran; {0}: câte valori se văd; {1}: ultima
  descriere: { ro: 'grafic cu {0|valoare|valori}; ultima este {1}', en: 'chart with {0|value|values}; the last is {1}' },
  descriereMulte: { ro: 'grafic cu {0|curbă|curbe}, fiecare cu {1|valoare|valori}; ultimele sunt {2}', en: 'chart with {0|curve|curves}, each with {1|value|values}; the last are {2}' },
  // {0}: valorile pragului la pasul curent
  descrierePrag: { ro: 'pragul este {0}', en: 'the threshold is {0}' },
} satisfies Dictionar

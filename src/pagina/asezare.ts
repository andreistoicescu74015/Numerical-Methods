// Cum stau grilele în scenă, după cât loc au: distanța dintre ele, mărimea celulelor, locul comutatoarelor și al
// explicațiilor. Totul se hotărăște din toate tablourile rulării, deci este la fel la orice pas; doar un tablou nou care
// stă înaintea altora le împinge când apare. Lățimile sunt în rem.
import { latimeGrila } from '../componente/Grila'
import type { Margini } from '../margini'
import type { Derivate } from './deriva'

export interface DeAsezat {
  // cel mai lung text din fiecare coloană, pe toată rularea
  latimi: number[]
  loc?: Margini['loc']
}

const latime = ({ latimi, loc }: DeAsezat, compacta: boolean) => latimeGrila(latimi, loc, compacta)
const suma = (l: number[]) => l.reduce((s, x) => s + x, 0)

// cel mai mic loc dintre două grile de pe același rând
const SPATIU_MINIM = 0.4
// cel mai mare spațiu, de la `maxim` la `minim`, cu care ce este pe rând încape în `loc`; null când nu încape cu niciunul
function spatiul(maxim: number, ocupat: (spatiu: number) => number, loc: number, minim = SPATIU_MINIM): number | null {
  for (let x = maxim; x > minim - 0.001; x -= 0.05) if (ocupat(x) <= loc) return Number(x.toFixed(2))
  return null
}

// între grile, obișnuit și cu celule mici; lângă comutatoare rămâne cel puțin al doilea
const SPATIU = 1.25
const SPATIU_MIC = 0.75
// semnele "·" și "=" dintre grilele unei ecuații, și spațiul de lângă ele, când rândul are loc
const SEMNE = 1.2
export const SPATIU_ECUATIE = 0.6
// O matrice se derulează în cutia ei de la 6 coloane în sus; una mai mică rămâne întreagă, iar celelalte grile trec pe alt
// rând, cât timp ecuația încape pe rândul ei. O cutie mai îngustă de 12 rem nu mai are ce arăta.
const COLOANE_DERULATE = 6
const CUTIE_MINIMA = 12

type Sistem = Pick<NonNullable<Derivate['sistem']>, 'A' | 'x' | 'b'>

export interface AsezareaRularii {
  compacta: boolean
  spatiu: number
  // nici celulele mici nu încap pe un rând: grilele trec pe mai multe
  randuri: boolean
  // în loc de mai multe rânduri, grila care se derulează în cutia ei, lângă celelalte
  derulata: string | null
  // comutatoarele stau la dreapta grilelor, nu pe un rând al lor, deasupra
  alaturi: boolean
}

// Grilele algoritmului: de mărime obișnuită cât încap pe un rând, fie și mai apropiate. `sistem`: cele trei care stau ca
// ecuație, A · x = b, dacă sunt; `comutatoare`: cât loc cer ele, unul sub altul.
export function asazaRularea(grile: Map<string, DeAsezat>, sistem: Sistem | null, comutatoare: number, loc: number): AsezareaRularii {
  const intre = (x: number) => (sistem ? x * (grile.size - 3) + 4 * Math.min(SPATIU_ECUATIE, x) + SEMNE : x * (grile.size - 1))
  const lat = (compacta: boolean) => [...grile].map(([nume, g]) => [nume, latime(g, compacta)] as const)
  const ocupat = (compacta: boolean) => (x: number) => suma(lat(compacta).map(([, l]) => l)) + intre(x)
  const langa = spatiul(SPATIU, ocupat(false), loc - SPATIU_MIC - comutatoare, SPATIU_MIC)
  if (langa !== null) return { compacta: false, spatiu: langa, randuri: false, derulata: null, alaturi: true }
  for (const compacta of [false, true]) {
    const spatiu = spatiul(compacta ? SPATIU_MIC : SPATIU, ocupat(compacta), loc)
    if (spatiu !== null) return { compacta, spatiu, randuri: false, derulata: null, alaturi: false }
  }
  const [cea, ...restul] = lat(true).sort((a, b) => b[1] - a[1])
  const inEcuatie = lat(true).filter(([nume]) => sistem && [sistem.A, sistem.x, sistem.b].includes(nume))
  const incapRanduri = cea[1] <= loc && suma(inEcuatie.map(([, l]) => l)) + 4 * SPATIU_ECUATIE + SEMNE <= loc
  const intreaga = grile.get(cea[0])!.latimi.length < COLOANE_DERULATE && incapRanduri
  const derulata = !intreaga && loc - suma(restul.map(([, l]) => l)) - intre(SPATIU_MINIM) >= CUTIE_MINIMA
  return { compacta: true, spatiu: derulata ? SPATIU_MINIM : SPATIU_MIC, randuri: !derulata, derulata: derulata ? cea[0] : null, alaturi: false }
}

export interface AsezareaFormulei {
  compacta: boolean
  spatiu: number
  // unde stau explicațiile: fiecare sub grila ei; toate la dreapta grilelor; toate sub ele
  texte: 'sub' | 'dreapta' | 'jos'
}

// între matricele din formulă, când au loc
const SPATIU_FORMULA = 1.6
// cea mai îngustă coloană de explicații și cea mai îngustă grilă sub care încape una
const COLOANA_TEXTELOR = 14
const GRILA_CU_TEXT = 8

// Matricele din formulă: una lângă alta, cu celule mici când o cere lățimea.
export function asazaFormula(grile: DeAsezat[], loc: number): AsezareaFormulei {
  const nr = grile.length - 1
  const lat = (compacta: boolean) => grile.map((g) => latime(g, compacta))
  const obisnuite = lat(false)
  const liber = loc - suma(obisnuite) - nr * SPATIU_FORMULA
  if (liber >= 0) {
    if (liber - SPATIU_FORMULA >= COLOANA_TEXTELOR) return { compacta: false, spatiu: SPATIU_FORMULA, texte: 'dreapta' }
    // locul rămas se împarte între grile, ca textul de sub fiecare să fie mai lat decât ea
    if (Math.min(...obisnuite) >= GRILA_CU_TEXT) return { compacta: false, spatiu: nr ? Math.min(3.5, SPATIU_FORMULA + liber / nr) : SPATIU_FORMULA, texte: 'sub' }
    return { compacta: false, spatiu: SPATIU_FORMULA, texte: 'jos' }
  }
  return { compacta: true, spatiu: spatiul(SPATIU_FORMULA, (x) => suma(lat(true)) + nr * x, loc) ?? SPATIU_MIC, texte: 'jos' }
}

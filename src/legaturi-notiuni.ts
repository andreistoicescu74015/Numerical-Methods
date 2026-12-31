// Legăturile unei noțiuni cu restul aplicației, scoase prin calcul: pe ce se sprijină, la ce duce, algoritmii care o
// folosesc și locul ei într-un capitol. Pe noțiune este scris doar `cere`.
import { BIBLIOTECA } from './biblioteca'
import { CAPITOLELE, type Curs, type SectiuneCapitol } from './capitole'
import { notiune } from './notiuni'

export interface LegaturiNotiune {
  // cele din `cere`, în ordinea lor
  sprijina: string[]
  // cele care o au în `cere`, în ordinea în care se citesc capitolele, de la locul ei înainte; apoi cele de dinaintea ei
  duceLa: string[]
  // id-urile algoritmilor care o numesc în fișă sau la o etapă, în ordinea bibliotecii
  algoritmi: string[]
  loc: { curs: Curs; sectiune: SectiuneCapitol }
}

// fiecare noțiune este într-o singură secțiune (tests/capitole.test.ts)
const LOCURI = new Map(CAPITOLELE.flatMap(({ curs, sectiuni }) => sectiuni.flatMap((sectiune) => sectiune.notiuni.map((id) => [id, { curs, sectiune }] as const))))

const ORDINEA = [...LOCURI.keys()]

export function legaturi(id: string): LegaturiNotiune {
  const k = ORDINEA.indexOf(id)
  return {
    sprijina: notiune(id)!.cere,
    duceLa: [...ORDINEA.slice(k), ...ORDINEA.slice(0, k)].filter((x) => notiune(x)!.cere.includes(id)),
    algoritmi: BIBLIOTECA.filter((a) => a.notiuni.includes(id)).map((a) => a.id),
    loc: LOCURI.get(id)!,
  }
}

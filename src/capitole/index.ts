// Capitolele materiei, cate unul pe curs: notiunile puse in ordinea in care se citesc, pe sectiuni, si algoritmii in
// care se vad. Fiecare capitol sta in fisierul cursului lui, src/capitole/<curs>.ts; aici se aduna.
import { BIBLIOTECA, CAPITOLE, type Algoritm } from '../biblioteca'
import { notiune } from '../notiuni'
import type { Capitolul, Curs, FisierCapitol, SectiuneCapitol } from './_forma'

export type { Capitolul, Curs, FisierCapitol, SectiuneCapitol }

// Fiecare fisier din acest dosar exporta implicit un capitol. Cele cu numele inceput cu "_" nu sunt capitole.
const fisiere = import.meta.glob<FisierCapitol>(['./*.ts', '!./_*.ts', '!./index.ts'], { eager: true, import: 'default' })

export const CURSURI: Curs[] = ['I', 'II', 'III', 'IV', 'V', 'VI']

// Algoritmii unui curs pe sectiunile capitolului: cei numiti de o sectiune raman la ea, iar ceilalti se aseaza la
// prima sectiune care are o notiune din fisa lor; cand nu este niciuna, la prima care are o notiune pe care se
// sprijina acelea. Asa un algoritm nou nu cere nicio schimbare in capitol.
export function cuAlgoritmi(sectiuni: SectiuneCapitol[], algoritmi: Pick<Algoritm, 'id' | 'notiuni'>[], cere: (id: string) => string[]): SectiuneCapitol[] {
  const numiti = new Set(sectiuni.flatMap((s) => s.algoritmi))
  const rez = sectiuni.map((s) => ({ ...s, algoritmi: [...s.algoritmi] }))
  const primaCu = (notiuni: string[]): SectiuneCapitol | undefined =>
    notiuni.length === 0 ? undefined : (rez.find((s) => s.notiuni.some((n) => notiuni.includes(n))) ?? primaCu([...new Set(notiuni.flatMap(cere))]))
  for (const a of algoritmi) if (!numiti.has(a.id)) primaCu(a.notiuni)?.algoritmi.push(a.id)
  return rez
}

// Capitolele, in ordinea cursurilor. Un fisier al carui nume nu este cursul lui sau un capitol fara titlu opresc
// incarcarea.
export const CAPITOLELE: Capitolul[] = Object.entries(fisiere)
  .map(([cale, f]) => {
    if (cale !== `./${f.curs}.ts`) throw new Error(`${cale}: capitolul este al cursului ${f.curs}`)
    const catalog = CAPITOLE.find((c) => c.curs === f.curs)
    const titlu = catalog?.titlu ?? f.titlu
    if (!titlu) throw new Error(`${cale}: capitolul nu are titlu`)
    return { ...f, titlu, sectiuni: cuAlgoritmi(f.sectiuni, BIBLIOTECA.filter((a) => a.capitol === catalog?.id), (id) => notiune(id)?.cere ?? []) }
  })
  .sort((a, b) => CURSURI.indexOf(a.curs) - CURSURI.indexOf(b.curs))

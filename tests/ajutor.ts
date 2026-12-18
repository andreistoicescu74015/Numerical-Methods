// Unelte pentru testele de logica: algebra liniara marunta pe number[][], scrisa separat de
// motor, si matrice aleatoare cu samanta fixa, pe clasele cerute de algoritmi. Generatoarele sunt in
// src/biblioteca/generatoare.ts, de unde le iau si datele de test ale inregistrarilor.
import { algoritm } from '../src/biblioteca'
import type { M } from '../src/biblioteca/generatoare'
import { urma, type Intrari, type Rezultat } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { linii } from '../src/motor/valori'

export { aleatoare, banda, cuSpectru, dominanta, generator, inferioara, ori, ortogonala, peVector, pozitivDefinita, superioara, transpusa, unitate, vector, type M } from '../src/biblioteca/generatoare'

export const norma = (x: number[]): number => Math.sqrt(x.reduce((s, v) => s + v * v, 0))
export const maxim = (A: M): number => Math.max(0, ...A.flat().map(Math.abs))
// cea mai mare diferenta in modul; zero inseamna egalitate exacta (-0 si 0 sunt la fel)
export const abatere = (A: M, B: M): number => Math.max(0, ...A.flatMap((r, i) => r.map((a, j) => Math.abs(a - B[i][j]))))
export const abatereV = (x: number[], y: number[]): number => Math.max(0, ...x.map((a, i) => Math.abs(a - y[i])))
export const coloana = (A: M, j: number): number[] => A.map((r) => r[j])

// determinantul prin dezvoltare dupa prima linie, pentru matrice mici
export function det(A: M): number {
  if (A.length === 1) return A[0][0]
  return A[0].reduce((s, a, j) => s + (j % 2 ? -1 : 1) * a * det(A.slice(1).map((r) => r.filter((_, c) => c !== j))), 0)
}

// Ruleaza algoritmul `id` din biblioteca prin interpretor; o eroare la rulare pica testul.
export function ruleaza(id: string, intrari: Intrari): Rezultat {
  const rez = urma(parseaza(algoritm(id)!.sursa), intrari, { maxPasi: 2_000_000 })
  if (rez.final === 'eroare') throw new Error(`${id}: ${rez.eroare}`)
  return rez
}

export const matrice = (rez: Rezultat, nume: string): M => {
  const t = rez.stare[nume]
  if (t.tip !== 'matrice') throw new Error(`${nume} nu e matrice`)
  return linii(t)
}

export const vec = (rez: Rezultat, nume: string): number[] => rez.stare[nume].d

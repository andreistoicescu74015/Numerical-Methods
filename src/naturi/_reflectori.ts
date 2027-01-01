// Perechea (u, β) a unui reflector scalat, I − uuᵀ/β, cu u₁ = β. Numele începe cu "_", deci fișierul nu este o natură.
import { scurt } from './_comun'

// Jumătate din ‖u‖², cu β pe prima poziție și cu `rest` sub ea; la un reflector este chiar β.
const jumatate = (rest: number[], beta: number): number => rest.reduce((s, x) => s + x * x, beta * beta) / 2

// null când (β, rest) dă un reflector sau când β = 0, care înseamnă U = I; altfel, jumătate din ‖u‖² și β, scurtate pentru
// text la atâtea cifre la câte se deosebesc. O pereche scrisă cu prea puține zecimale nu este una bună: abaterea de la
// ortogonalitate este de mărimea celei de aici.
export function nuEsteReflector(rest: number[], beta: number): [number, number] | null {
  const j = jumatate(rest, beta)
  if (beta === 0 || Math.abs(j - beta) <= 1e-9) return null
  let cifre = 6
  while (scurt(j, cifre) === scurt(beta, cifre)) cifre++
  return [scurt(j, cifre), scurt(beta, cifre)]
}

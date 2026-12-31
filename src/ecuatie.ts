// Ecuatia i a sistemului A x = b din scena, scrisa cu numerele curente: coeficientii liniei i si
// termenul liber b_i din starea de la pasul curent, necunoscutele cu numele lor; dedesubt,
// aceeasi ecuatie cu valorile curente ale necunoscutei, ca sa se vada daca este satisfacuta.
import type { Algoritm } from './biblioteca'
import type { Pas } from './motor/interpretor'
import { cuPutere, fmt, numeLatex, type Scriitor } from './motor/latex'
import type { Matrice, Vector } from './motor/valori'

export interface Ecuatie {
  // LaTeX: "2\,x_{1} + 3\,x_{2} = 7"
  tex: string
  // LaTeX, cu valorile curente ale necunoscutei: "2 \cdot 1 + 3 \cdot 2 = 8 \ne 7"; lipsa fara x
  verificare: string | null
  satisfacuta: boolean | null
}

// Linia marcata la pasul curent (de la 1): valoarea variabilei de linie a algoritmului, cand linia
// de pseudocod a pasului o foloseste si pasul a ajuns la liniile unde sistemul se poate scrie;
// altfel nicio linie.
export function linieEcuatie(alg: Algoritm, pas: Pas | undefined, variabile: string[]): number | null {
  const e = alg.ecuatie
  if (!e?.linie || !pas || pas.linie <= 0 || !variabile.includes(e.linie)) return null
  if (e.deLaLinia !== undefined && pas.linie < e.deLaLinia) return null
  const v = pas.scalari[e.linie]
  return Number.isInteger(v) && v >= 1 ? v : null
}

// Ecuatia i: termenii cu coeficient nenul, in ordinea coloanelor, cu semnul in fata si fara
// coeficientul 1; o linie nula se scrie "0". Cu `triunghi` superior, coeficientii de sub
// diagonala nu sunt ai sistemului (acolo stau multiplicatorii) si se sar. `numar` scrie valorile, ca
// optiunea cu acelasi nume a lui `urma`.
export function ecuatia(A: Matrice, b: Vector, x: Vector | null, numeX: string, i: number, triunghi?: 'superior', numar: Scriitor = fmt): Ecuatie {
  const termeni: string[] = []
  const numeric: string[] = []
  // un factor: un numar negativ sau scris cu o putere a lui 10 sta in paranteza
  const factor = (s: string): string => (s.startsWith('-') || cuPutere(s) ? `(${s})` : s)
  let suma = 0
  for (let j = 0; j < A.n; j++) {
    const c = A.d[(i - 1) * A.n + j]
    if (c === 0 || (triunghi === 'superior' && j < i - 1)) continue
    const primul = termeni.length === 0
    const semn = primul ? (c < 0 ? '-' : '') : c < 0 ? ' - ' : ' + '
    const modul = Math.abs(c)
    termeni.push(`${semn}${modul === 1 ? '' : `${numar(modul)}\\,`}${numeLatex(numeX)}_{${j + 1}}`)
    if (x) {
      const v = x.d[j]
      suma += c * v
      numeric.push(`${semn}${factor(numar(modul))} \\cdot ${factor(numar(v))}`)
    }
  }
  const bi = b.d[i - 1]
  const tex = `${termeni.length ? termeni.join('') : '0'} = ${numar(bi)}`
  if (!x || termeni.length === 0) return { tex, verificare: null, satisfacuta: null }
  const satisfacuta = Math.abs(suma - bi) <= 1e-9 * Math.max(Math.abs(bi), Math.abs(suma), 1)
  // egala, la fel scrisa, sau diferita
  const dreapta = satisfacuta ? `= ${numar(bi)}` : numar(suma) === numar(bi) ? `\\approx ${numar(bi)}` : `= ${numar(suma)} \\ne ${numar(bi)}`
  return { tex, verificare: `${numeric.join('')} ${dreapta}`, satisfacuta }
}

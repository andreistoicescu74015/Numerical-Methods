// Afișarea ca fracție: o valoare calculată care este, până la rotunjirile dublei precizii, o fracție
// cu termeni mici se citește 1/3, nu 0.3333. Se schimbă doar scrierea; valoarea rămâne cea calculată.
import { fmtCelula } from './componente/Grila'
import { fmt } from './motor/latex'

// p/q ireductibilă, cu q <= qmax și |p| <= pmax, dacă x este acea fracție până la rotunjiri; altfel
// null. Se caută printre redusele fracției continue a lui |x|: o fracție cu termeni mici, atât de
// apropiată de x, este mereu una dintre ele. Fără margine pe p, un număr mare oarecare trece drept
// fracție: -42708581499/35. Cu marginile implicite, textul "p/q" are cel mult 7 caractere, câte încap
// într-o celulă.
export function fractie(x: number, qmax = 99, pmax = 999): { p: number; q: number } | null {
  const v = Math.abs(x)
  let [p0, q0, p, q] = [0, 1, 1, 0]
  let y = v
  for (;;) {
    const a = Math.floor(y)
    ;[p0, q0, p, q] = [p, q, a * p + p0, a * q + q0]
    // condiția este negată ca să oprească și NaN, adică x infinit sau NaN
    if (!(p <= pmax && q <= qmax)) return null
    // 1e-11 lasă loc rotunjirilor adunate într-o eliminare de ordin 8; eroarea este relativă la v, deci
    // un rest de 1e-16 nu trece drept 0
    if (Math.abs(p / q - v) <= 1e-11 * v) return { p: x < 0 ? -p : p, q }
    y = 1 / (y - a)
  }
}

// Textul unei celule: "1/3"; întregii și ce nu este o fracție cu termeni mici, în scrierea zecimală.
export function scrieFractie(x: number): string {
  const f = fractie(x)
  return f && f.q > 1 ? `${f.p}/${f.q}` : fmtCelula(x)
}

// Același număr în formule (LaTeX), pentru opțiunea `numar` a lui `urma`: \tfrac{1}{3} unde celula scrie 1/3,
// altfel scrierea zecimală a formulelor. Ca text, 1/3 / 11/3 s-ar citi greșit de la stânga la dreapta.
export function latexFractie(x: number): string {
  const f = fractie(x)
  return f && f.q > 1 ? `${f.p < 0 ? '-' : ''}\\tfrac{${Math.abs(f.p)}}{${f.q}}` : fmt(x)
}

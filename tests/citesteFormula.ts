// Citește partea cu numere a unei formule așa cum o citește un om: a / b · c este (a / b) · c, 1/3 este o treime, iar
// 0.3333 este 3333/10000. Pleacă de la LaTeX, nu de la expresia din pseudocod, deci este o a doua socoteală, separată
// de cea a motorului (src/motor/scris.ts).
type Q = [bigint, bigint]
interface Tabel {
  m: number
  n: number
  d: Q[]
}

const q = (p: bigint, r = 1n): Q => {
  let [a, b] = [p < 0n ? -p : p, r < 0n ? -r : r]
  while (b) [a, b] = [b, a % b]
  return r < 0n ? [-p / a, -r / a] : [p / a, r / a]
}
const plus = (a: Q, b: Q): Q => q(a[0] * b[1] + b[0] * a[1], a[1] * b[1])
const ori = (a: Q, b: Q): Q => q(a[0] * b[0], a[1] * b[1])
const minus = (a: Q): Q => [-a[0], a[1]]
const compara = (a: Q, b: Q): bigint => a[0] * b[1] - b[0] * a[1]
const numar = (d: Q): Tabel => ({ m: 1, n: 1, d: [d] })

// 'nume': partea are litere, deci nu se poate socoti; 'irational': are un radical care nu este o fracție
export type Citit = Tabel | 'nume' | 'irational'
class Oprit extends Error {
  constructor(public fel: 'nume' | 'irational') {
    super(fel)
  }
}

export function citeste(tex: string): Citit {
  const s = tex.replace(/\\htmlClass\{[^}]*\}/g, '').replace(/\\(?:left|right)(?![a-z])|\\[,;!]|\[0\.4em\]/g, '')
  let i = 0
  const vezi = (t: string): boolean => {
    while (s[i] === ' ') i++
    return s.startsWith(t, i)
  }
  const ia = (t: string): boolean => {
    if (!vezi(t)) return false
    i += t.length
    return true
  }
  const cere = (t: string): void => {
    if (!ia(t)) throw new Oprit('nume')
  }
  const intre = (sfarsit: string): Tabel => {
    const v = suma()
    cere(sfarsit)
    return v
  }
  const pe = (a: Tabel, f: (x: Q) => Q): Tabel => ({ ...a, d: a.d.map(f) })
  function suma(): Tabel {
    let a = produs()
    for (;;) {
      const semn = ia('+') ? 1n : ia('-') ? -1n : 0n
      if (!semn) return a
      const b = produs()
      if (a.m !== b.m || a.n !== b.n) throw new Error(`forme diferite: ${tex}`)
      a = { ...a, d: a.d.map((x, k) => plus(x, ori([semn, 1n], b.d[k]))) }
    }
  }
  // ‖r‖ / ‖b‖ este radicalul câtului pătratelor, deci poate fi o fracție și când normele nu sunt; null: altceva
  function catDeRadicali(): Tabel | null {
    const inceput = i
    const eRadical = (): boolean => vezi('\\|') || vezi('\\sqrt{')
    if (eRadical()) {
      const sus = atom(true).d[0]
      if (ia('/') && eRadical()) {
        const jos = atom(true).d[0]
        if (!vezi('^{') && jos[0] !== 0n) return radical(ori(sus, q(jos[1], jos[0])), false)
      }
    }
    i = inceput
    return null
  }
  function produs(): Tabel {
    let a = catDeRadicali() ?? unar()
    for (;;) {
      if (ia('\\cdot')) a = inmultit(a, unar())
      else if (ia('/')) {
        const [x, y] = unar().d[0]
        a = pe(a, (z) => ori(z, q(y, x)))
      } else return a
    }
  }
  function inmultit(a: Tabel, b: Tabel): Tabel {
    if (a.d.length === 1) return pe(b, (x) => ori(a.d[0], x))
    if (b.d.length === 1) return pe(a, (x) => ori(x, b.d[0]))
    if (a.n !== b.m) throw new Error(`forme diferite: ${tex}`)
    const d = Array.from({ length: a.m * b.n }, (_, r) => Array.from({ length: a.n }, (_, k) => ori(a.d[Math.floor(r / b.n) * a.n + k], b.d[k * b.n + (r % b.n)])).reduce(plus))
    return { m: a.m, n: b.n, d }
  }
  const unar = (): Tabel => (ia('-') ? pe(unar(), minus) : putere())
  function putere(): Tabel {
    const inceput = i
    let a: Tabel
    try {
      a = atom()
    } catch (e) {
      // ‖x‖² este o fracție și când ‖x‖ nu este: se citește ca suma pătratelor
      if (!(e instanceof Oprit) || e.fel !== 'irational' || !ia('^{2}')) throw e
      const dupa = i
      i = inceput
      a = atom(true)
      i = dupa
    }
    while (ia('^{')) {
      if (ia('T}')) a = { m: a.n, n: a.m, d: a.d.map((_, k) => a.d[(k % a.m) * a.n + Math.floor(k / a.m)]) }
      else {
        const k = Number(intre('}').d[0][0])
        a = numar(Array.from({ length: Math.abs(k) }, () => a.d[0]).reduce(ori, [1n, 1n]))
        if (k < 0) a = numar(q(a.d[0][1], a.d[0][0]))
      }
    }
    return a
  }
  // Partea întreagă a radicalului, prin metoda lui Newton pe întregi: pătratul lui 10²⁰⁰ nu încape în dublă precizie.
  function radacina(y: bigint): bigint {
    if (y < 2n) return y
    let a = 1n << BigInt(Math.floor(y.toString(2).length / 2) + 1)
    for (;;) {
      const b = (a + y / a) / 2n
      if (b >= a) return a
      a = b
    }
  }
  function radical(x: Q, patrat: boolean): Tabel {
    if (patrat) return numar(x)
    const r = x.map(radacina) as Q
    if (r[0] * r[0] !== x[0] || r[1] * r[1] !== x[1]) throw new Oprit('irational')
    return numar(r)
  }
  const lista = (sfarsit: string): Q[] => {
    const l = [suma().d[0]]
    while (ia(',')) l.push(suma().d[0])
    cere(sfarsit)
    return l
  }
  const alege = (l: Q[], semn: bigint): Tabel => numar(l.reduce((a, b) => (compara(b, a) * semn > 0n ? b : a)))
  // `patrat`: radicalul de la început se citește fără radical
  function atom(patrat = false): Tabel {
    vezi('')
    const z = /^(\d+)(?:\.(\d+))?/.exec(s.slice(i))
    if (z) {
      i += z[0].length
      return numar(q(BigInt(z[1] + (z[2] ?? '')), 10n ** BigInt(z[2]?.length ?? 0)))
    }
    const f = /^\\tfrac\{(\d+)\}\{(\d+)\}/.exec(s.slice(i))
    if (f) {
      i += f[0].length
      return numar(q(BigInt(f[1]), BigInt(f[2])))
    }
    if (ia('(')) return intre(')')
    if (ia('\\sqrt{')) {
      const x = intre('}').d[0]
      return radical(x, patrat)
    }
    if (ia('\\|')) {
      const v = intre('\\|')
      ia('_F')
      return radical(v.d.map((x) => ori(x, x)).reduce(plus), patrat)
    }
    if (ia('|')) return pe(intre('|'), (x) => (x[0] < 0n ? minus(x) : x))
    if (ia('\\operatorname{sgn}(')) return numar([intre(')').d[0][0] < 0n ? -1n : 1n, 1n])
    if (ia('\\max(')) return alege(lista(')'), 1n)
    if (ia('\\min(')) return alege(lista(')'), -1n)
    if (ia('\\operatorname{max}\\{')) return alege(lista('\\}'), 1n)
    if (ia('\\operatorname{min}\\{')) return alege(lista('\\}'), -1n)
    if (ia('\\begin{bmatrix}')) {
      const d: Q[] = []
      let m = 1
      for (;;) {
        d.push(suma().d[0])
        if (ia('&')) continue
        if (ia('\\\\')) m++
        else break
      }
      cere('\\end{bmatrix}')
      return { m, n: d.length / m, d }
    }
    throw new Oprit('nume')
  }
  try {
    const v = suma()
    return vezi('') && i < s.length ? 'nume' : v
  } catch (e) {
    if (e instanceof Oprit) return e.fel
    throw e
  }
}

// Fiecare "=" și "≈" dintre două părți cu numere, cu ce scrie formula și dacă ele sunt chiar egale.
export function egalitati(formula: string): { semn: '=' | '≈'; egale: boolean; tex: string }[] {
  const bucati = formula.split(/ (=|\\approx) /)
  const rez: ReturnType<typeof egalitati> = []
  for (let k = 2; k < bucati.length; k += 2) {
    const [a, b] = [citeste(bucati[k - 2]), citeste(bucati[k])]
    if (a === 'nume' || b === 'nume') continue
    const egale = a !== 'irational' && b !== 'irational' && a.d.length === b.d.length && a.d.every((x, j) => compara(x, b.d[j]) === 0n)
    rez.push({ semn: bucati[k - 1] === '=' ? '=' : '≈', egale, tex: `${bucati[k - 2]} ${bucati[k - 1]} ${bucati[k]}` })
  }
  return rez
}

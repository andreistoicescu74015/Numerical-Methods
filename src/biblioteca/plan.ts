// Ajutoarele cu care o fisa isi scrie desenele in plan (campul `scene`): dreptele unui sistem cu drumul
// aproximarilor, solutia CMMP, un vector pe cercul unitate cu directiile proprii, reflexia unui vector. Primesc
// numele tablourilor din pseudocod si citesc doar un `Moment`. Dau null cand nu sunt doua necunoscute.
//
// Componenta care deseneaza (src/componente/ScenaPlana.tsx) pune formele in ordinea din lista, deci ultima
// este deasupra. Numele unei drepte din date este numarul ecuatiei ei.
import { linii, type Matrice } from '../motor/valori'
import { matrice, vector } from './factori'
import type { Forma, Moment, Punct } from './fisa'

type Desen = (m: Moment) => Forma[] | null

const punct = (v: number[]): Punct => [v[0], v[1]]
const ecuatii = (A: Matrice, b: number[]): Forma[] => linii(A).map((l, i) => ({ fel: 'dreapta', a: punct(l), b: b[i], rol: 'data', nume: `${i + 1}` }))

// Solutia unui sistem cu doua necunoscute in sensul celor mai mici patrate, din AᵀA x = Aᵀb; null cand
// coloanele sunt dependente.
function solutia(A: Matrice, b: number[]): Punct | null {
  let [a, c, d, e, f] = [0, 0, 0, 0, 0]
  linii(A).forEach((l, i) => {
    a += l[0] * l[0]
    c += l[0] * l[1]
    d += l[1] * l[1]
    e += l[0] * b[i]
    f += l[1] * b[i]
  })
  // det / (a d) este patratul sinusului unghiului dintre coloane, deci nu depinde de marimea elementelor
  const det = a * d - c * c
  if (det <= 1e-12 * a * d) return null
  return [(d * e - c * f) / det, (a * f - c * e) / det]
}
const cercul = (la: Punct | null): Forma[] => (la ? [{ fel: 'punct', la, rol: 'rezultat' }] : [])

// Ecuatiile lui A x = b, ca drepte, si aproximarile lui x de la pornire pana la pasul curent:
//   drumulAproximarilor('A', 'b', 'x')
export const drumulAproximarilor =
  (A: string, b: string, x: string): Desen =>
  (m) => {
    const M = matrice(m.intrari, A)
    if (M.n !== 2) return null
    const d = vector(m.intrari, b).d
    const s = solutia(M, d)
    // un sistem cu mai multe ecuatii poate sa nu aiba solutie: punctul de mai sus nu este atunci pe toate dreptele
    const peToate = s && linii(M).every(([p, q], i) => Math.abs(p * s[0] + q * s[1] - d[i]) <= 1e-6 * (Math.abs(p * s[0]) + Math.abs(q * s[1]) + Math.abs(d[i])))
    const drum = m.drum(x).map(punct)
    return [
      ...ecuatii(M, d),
      ...(drum.length > 1 ? [{ fel: 'linie', puncte: drum, rol: 'vechi' } as const] : []),
      ...cercul(peToate ? s : null),
      ...drum.map((la, i): Forma => ({ fel: 'punct', la, rol: i === drum.length - 1 ? 'curent' : 'vechi' })),
    ]
  }

// Mai multe ecuatii decat necunoscute: dreptele nu trec, de regula, prin acelasi punct. Solutia CMMP se vede de
// la inceput, iar x dupa ce algoritmul i-a calculat amandoua componentele:
//   celeMaiMiciPatrate('A', 'b', 'x')
export const celeMaiMiciPatrate =
  (A: string, b: string, x: string): Desen =>
  (m) => {
    const M = matrice(m.intrari, A)
    if (M.n !== 2 || M.m <= 2) return null
    const d = vector(m.intrari, b).d
    return [...ecuatii(M, d), ...cercul(solutia(M, d)), ...(m.scrise(x).size === 2 ? [{ fel: 'punct', la: punct(m.drum(x).at(-1)!), rol: 'curent' } as const] : [])]
  }

// Directiile vectorilor proprii ai unei matrice 2 x 2 cu valori proprii reale, cea a valorii cu modulul mai mare
// prima; null cand valorile proprii sunt complexe. O valoare dubla are o singura directie, sau pe toate
// (A = λI), si atunci lista este goala. `dominanta`: exista o valoare proprie nenula cu modulul strict mai mare
// decat al oricarei valori diferite de ea, ca in natura "cuValoareDominanta".
function proprii(A: Matrice): { directii: Punct[]; dominanta: boolean } | null {
  const [p, q, r, s] = A.d
  const disc = (p - s) ** 2 + 4 * q * r
  // cat de mult se pot anula cei doi termeni din rotunjiri
  const prag = 1e-12 * ((p - s) ** 2 + 4 * Math.abs(q * r))
  if (disc < -prag) return null
  const dubla = disc <= prag
  const radical = dubla ? 0 : Math.sqrt(disc)
  const lambdas = [(p + s + radical) / 2, (p + s - radical) / 2].sort((x, y) => Math.abs(y) - Math.abs(x))
  const directii = lambdas.map((l): Punct => {
    const v: Punct = Math.abs(q) > 1e-12 ? [q, l - p] : Math.abs(r) > 1e-12 ? [l - s, r] : Math.abs(l - p) < 1e-12 ? [1, 0] : [0, 1]
    const n = Math.hypot(v[0], v[1])
    return [v[0] / n, v[1] / n]
  })
  const [mare, mic] = lambdas.map(Math.abs)
  return {
    directii: !dubla ? directii : q === 0 && r === 0 ? [] : directii.slice(0, 1),
    dominanta: mare - (dubla ? 0 : mic) > 1e-9 * mare,
  }
}

// Vectorul de norma 1 al unei metode de putere, de la pornire pana la pasul curent, pe cercul unitate, printre
// directiile proprii ale lui A. `cand` spune pentru ce matrice este desenul; la celelalte da null, deci cele doua
// cazuri ale unei metode sunt doua scene, fiecare cu textul ei:
//   vectorPeCerc('A', 'y', 'cuDominanta')     si  vectorPeCerc('A', 'y', 'faraDominanta')      metoda puterii
//   vectorPeCerc('A', 'y', 'propriiReale')    si  vectorPeCerc('A', 'y', 'propriiComplexe')    puterea inversa
// Fara o valoare dominanta si fara valori proprii reale se deseneaza doar cercul si vectorul.
export const vectorPeCerc =
  (A: string, y: string, cand: 'cuDominanta' | 'faraDominanta' | 'propriiReale' | 'propriiComplexe'): Desen =>
  (m) => {
    const M = matrice(m.intrari, A)
    if (M.m !== 2 || M.n !== 2) return null
    const p = proprii(M)
    const dominanta = p?.dominanta ?? false
    if (!{ cuDominanta: dominanta, faraDominanta: !dominanta, propriiReale: p !== null, propriiComplexe: p === null }[cand]) return null
    const directii = p && cand !== 'faraDominanta' ? p.directii : []
    const drum = m.drum(y).map((v): Punct => {
      const n = Math.hypot(v[0], v[1]) || 1
      return [v[0] / n, v[1] / n]
    })
    return [
      { fel: 'cerc', centru: [0, 0], raza: 1, rol: 'ajutor' },
      // dreapta prin origine cu directia d: -d_2 x + d_1 y = 0
      ...directii.map((d): Forma => ({ fel: 'dreapta', a: [-d[1], d[0]], b: 0, rol: 'rezultat' })),
      ...drum.map((la, i): Forma => ({ fel: 'vector', la, rol: i === drum.length - 1 ? 'curent' : 'vechi' })),
    ]
  }

// Un vector x de lungime 2 si, dupa ce algoritmul a calculat β, reflexia lui pe prima axa: imaginea U₁x = (-σ, 0),
// vectorul Householder u = x + σ e₁ si oglinda, dreapta perpendiculara pe u.
//   reflexia('x', 'k', 'β')
export const reflexia =
  (x: string, k: string, beta: string): Desen =>
  (m) => {
    const v = vector(m.intrari, x).d
    if (v.length !== 2 || m.intrari[k] !== 1) return null
    const sigma = (v[0] >= 0 ? 1 : -1) * Math.hypot(v[0], v[1])
    const u: Punct = [v[0] + sigma, v[1]]
    const intrare: Forma = { fel: 'vector', la: punct(v), rol: 'data', nume: 'x' }
    if (!m.scalari[beta]) return [intrare]
    return [
      { fel: 'dreapta', a: u, b: 0, rol: 'ajutor' },
      intrare,
      { fel: 'vector', la: [-sigma, 0], rol: 'rezultat', nume: 'U₁x' },
      { fel: 'vector', la: u, rol: 'ajutor', nume: 'u' },
    ]
  }

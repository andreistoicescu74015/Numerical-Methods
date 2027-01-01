// Unelte pentru testele de logica: algebra liniara marunta pe number[][], scrisa separat de
// motor, si matrice aleatoare cu samanta fixa, pe clasele cerute de algoritmi. Generatoarele sunt in
// src/biblioteca/generatoare.ts, de unde le iau si datele de test ale inregistrarilor.
import { algoritm, type Algoritm } from '../src/biblioteca'
import { ori, transpusa, unitate, type M } from '../src/biblioteca/generatoare'
import { blocaj, type Definitie } from '../src/intrari'
import { urma, type Intrari, type Rezultat } from '../src/motor/interpretor'
import { mesaj } from '../src/motor/mesaje'
import { parseaza } from '../src/motor/parser'
import { linii } from '../src/motor/valori'
import { scalatBiblioteca } from '../src/scalare'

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

// A = T D T⁻¹ cu valorile proprii date pe diagonala lui D si cu T intreaga, de determinant 1: A
// si T⁻¹ ies intregi, calculate exact. Vectorii proprii la dreapta sunt coloanele lui T, cei la
// stanga liniile lui T⁻¹, deci y = T c are in baza vectorilor proprii coordonatele c = T⁻¹ y.
export function cuVectoriProprii(valori: number[], rnd: () => number): { A: M; T: M; invers: M } {
  const n = valori.length
  const mic = () => Math.floor(rnd() * 3) - 1
  const L = unitate(n).map((l, i) => l.map((e, j) => (j < i ? mic() : e)))
  const U = unitate(n).map((l, i) => l.map((e, j) => (j > i ? mic() : e)))
  // inversa unei matrice inferior triunghiulare unitate, prin substitutie: ramane intreaga
  const inversa = (X: M): M => {
    const Y = unitate(n)
    for (let j = 0; j < n; j++) for (let i = j + 1; i < n; i++) for (let k = j; k < i; k++) Y[i][j] -= X[i][k] * Y[k][j]
    return Y
  }
  const T = ori(L, U)
  const invers = ori(transpusa(inversa(transpusa(U))), inversa(L))
  return { A: ori(T.map((l) => l.map((x, j) => x * valori[j])), invers), T, invers }
}

// Ruleaza algoritmul `id` din biblioteca prin interpretor; o eroare la rulare pica testul.
export function ruleaza(id: string, intrari: Intrari): Rezultat {
  const rez = urma(parseaza(algoritm(id)!.sursa), intrari, { maxPasi: 2_000_000 })
  if (rez.final === 'eroare') throw new Error(`${id}: ${rez.eroare}`)
  return rez
}

// Tablourile de ordin n, cu formele pe care se masoara costul (o linie in plus la SQR), au forma ceruta de algoritm. Unul
// care isi taie matricele in blocuri n/2 x n/2 cere n par: la n impar nu ruleaza, deci nu are niciun cost.
export const acceptaOrdinul = (a: Algoritm, n: number): boolean => {
  const forme = scalatBiblioteca(a, Object.fromEntries(a.intrari.map((i) => [i.nume, i.exemplu]))).forme(n)
  const linie = (k: number) => Array(k).fill(0).join(' ')
  const defs = a.intrari.map(({ nume, tip }): Definitie => {
    const f = forme[nume]
    return { nume, tip, text: f.tip === 'scalar' ? '0' : f.tip === 'vector' ? linie(f.n) : Array(f.m).fill(linie(f.n)).join('\n') }
  })
  return !blocaj(defs, a.intrari)
}

// Rularea s-a oprit la o impartire la zero, la o depasire sau la un radical dintr-un numar negativ, nu la un indice sau
// la o forma.
export const deCalcul = (rez: Rezultat): boolean =>
  rez.final === 'eroare' && [mesaj('impartireZero'), mesaj('rezultatInfinit'), mesaj('radicalNegativ', '')].some((m) => rez.eroareText!.includes(m))

export const matrice = (rez: Rezultat, nume: string): M => {
  const t = rez.stare[nume]
  if (t.tip !== 'matrice') throw new Error(`${nume} nu e matrice`)
  return linii(t)
}

export const vec = (rez: Rezultat, nume: string): number[] => rez.stare[nume].d

// S_GPP scris cu apeluri, ca pe slide: GPP, aceleasi interschimbari si multiplicatori pe b, UTRIS.
// Sta aici pentru ca o folosesc doua fisiere de test: importata dintr-un fisier de test, i-ar
// inregistra testele a doua oara.
export const SURSA = `[U, p] ← GPP(A)
d ← b
pentru k = 1 : n-1
    d_k ↔ d_{p_k}
    pentru i = k+1 : n
        d_i ← d_i - u_ik d_k
x ← UTRIS(U, d)`

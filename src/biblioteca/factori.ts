// Ajutoarele cu care o fisa isi scrie vederile si invariantul: eliminarea, Crout, Cholesky, QR, reflectorul,
// matricea deplasata, matricea de iteratie, cele doua substitutii. Primesc numele tablourilor din pseudocod
// si citesc doar un `Moment`; nu se importa interpretorul.
import { identitate, inferior, produs, reflector, rezolva } from '../motor/numeric'
import { linii, matriceDin, vectorDin, type Matrice, type Tablou, type Vector } from '../motor/valori'
import { matriceIteratie } from '../natura'
import type { Sursa } from '../surse'
import type { Grila, Intrare, Invariant, Marime, Moment, Text, Vedere, Zerouri } from './fisa'

export const matrice = (s: Record<string, Tablou | number>, nume: string): Matrice => {
  const t = s[nume]
  if (typeof t !== 'object' || t.tip !== 'matrice') throw new Error(`${nume} nu este o matrice`)
  return t
}
export const vector = (s: Record<string, Tablou | number>, nume: string): Vector => {
  const t = s[nume]
  if (typeof t !== 'object' || t.tip !== 'vector') throw new Error(`${nume} nu este un vector`)
  return t
}
export const la = (A: Matrice, i: number, j: number): number => A.d[(i - 1) * A.n + (j - 1)]

// O matrice m x n din valorile lui f(i, j), cu indici de la 1; null inseamna "inca necalculat" si se
// deseneaza gol. Matricea tine 0 acolo, ca produsele cu ea sa ramana definite.
export function grila(m: number, n: number, f: (i: number, j: number) => number | null): Grila & { tablou: Matrice } {
  const necalculate = new Set<string>()
  const linii = Array.from({ length: m }, (_, i) =>
    Array.from({ length: n }, (_, j) => {
      const x = f(i + 1, j + 1)
      if (x === null) necalculate.add(`${i + 1}:${j + 1}`)
      return x ?? 0
    }),
  )
  return { tablou: matriceDin(linii), necalculate }
}

// O matrice din formula se poate arata doar cat timp exista tablourile din care se calculeaza: unul facut in
// timpul rularii (U ← A, [U, p] ← GPP(A)) lipseste pana atunci, sau de tot, cand rularea se opreste inainte.
const cuTablouri =
  <T>(nume: string[], calcul: (m: Moment) => T) =>
  (m: Moment): T | null =>
    nume.every((n) => m.stare[n]) ? calcul(m) : null

// scalarii de intrare, cu care o banda isi spune zerourile stiute
const scalariiIntrarii = (m: Moment): Record<string, number> => Object.fromEntries(Object.entries(m.intrari).flatMap(([nume, v]) => (typeof v === 'number' ? [[nume, v]] : [])))

// "prima coloana", "primele 3 coloane": forma cu numarul doar de la 2 in sus
export const cate = (c: number, una: string, maiMulte: string): string => (c === 1 ? una : maiMulte.replaceAll('{0}', String(c)))

// Abaterea unui invariant se raporteaza la cele mai mari valori care intra in calcul (datele, valorile
// intermediare, produsele), pentru ca rotunjirile cresc odata cu ele; altfel un calcul corect cu elemente
// care cresc, sau cu t cifre, ar parea gresit.
const maxim = (...valori: number[][]): number => valori.reduce((m, l) => l.reduce((s, x) => Math.max(s, Math.abs(x)), m), 1)

// produsul primilor c factori, de la ultimul la primul: "M_3 ⋯ M_1", "M_2 M_1", "M_1", nimic pentru c = 0
const sirFactori = (factor: (j: number) => string, c: number): string => (c === 0 ? '' : c === 1 ? `${factor(1)}\\, ` : c === 2 ? `${factor(2)} ${factor(1)}\\, ` : `${factor(c)} \\cdots ${factor(1)}\\, `)

// Latimile unei benzi, ca `latimi` al intrarii: cea inferioara si cea superioara, un numar sau numele scalarului.
type Latimi = NonNullable<Intrare['latimi']>
const latimeIn = (m: Moment, x: string | number): number => (typeof x === 'number' ? x : (m.intrari[x] as number))
// o suma scrisa ca in text: numele, apoi numerele adunate: "k + r", "q + r + 2", "3"
function suma(...termeni: (string | number)[]): string {
  const numar = termeni.reduce<number>((s, x) => (typeof x === 'number' ? s + x : s), 0)
  const nume = termeni.filter((x) => typeof x === 'string')
  return [...nume, ...(numar || !nume.length ? [numar] : [])].join(' + ')
}

// un text urmat de altul, cand exista
const siApoi = (t: Text, apoi?: Text): Text => (apoi ? { ro: `${t.ro} ${apoi.ro}`, en: `${t.en} ${apoi.en}` } : t)

// un enunt care este adevarat doar cu conditia dinaintea lui
const cuConditie = (conditie: Text, t: Text): Text => {
  const mic = (x: string) => `${x[0].toLowerCase()}${x.slice(1)}`
  return { ro: `${conditie.ro}, ${mic(t.ro)}`, en: `${conditie.en}, ${mic(t.en)}` }
}

// Motivele din `seMentine` pleaca doar de la enuntul de la inceputul pasului k si citeaza instructiunile din
// pseudocod asa cum sunt scrise acolo; elementele unei matrice au litera ei mica.

// enuntul de dinaintea primului pas, cand algoritmul inlocuieste matricea A pas cu pas
const neschimbata = (A: string): Text => ({ ro: `Niciun pas nu s-a încheiat: matricea curentă este chiar ${A}.`, en: `No step is complete: the current matrix is ${A} itself.` })

// Abaterea dintre W, refacuta din A initial cu primii c pasi, si matricea curenta S, in care pozitiile
// anulate, unde stau valorile pastrate, se citesc ca zerouri.
function fataDeCurenta(W: number[][], S: Matrice, c: number, A0: Matrice): number {
  let ab = 0
  W.forEach((l, i) => l.forEach((x, j) => (ab = Math.max(ab, Math.abs(x - (j < c && i > j ? 0 : la(S, i + 1, j + 1)))))))
  return ab / maxim(A0.d, S.d, ...W)
}

// ---------------------------------------------------------------- eliminarea

// Factorii eliminarii peste tabloul A, cu multiplicatorii sub diagonala: L si U, iar cu pivotare
// partiala (vectorul p) si P, cu PA = LU. `zero`: zerourile stiute ale lui A, la o matrice banda; fara
// pivotare sunt si ale lui L, de la inceput, iar cu pivotare o interschimbare poate aduce acolo un multiplicator.
// `din`: matricea factorizata, cand tabloul are alt nume decat ea: factoriEliminare('U', 'p', undefined, 'A')
// dupa [U, p] ← GPP(A) sau U ← A.
export function factoriEliminare(A: string, p?: string, zero?: Zerouri['zero'], din = A): Vedere[] {
  const tablouri = p === undefined ? [A] : [A, p]
  // liniile interschimbate dupa pasul j, in ordinea pasilor: [k, p_k]
  const schimburi = (m: Moment, dupa: number): [number, number][] =>
    p === undefined ? [] : vector(m.stare, p).d.flatMap((pk, k): [number, number][] => (k + 1 > dupa && pk > 0 && pk !== k + 1 ? [[k + 1, pk]] : []))
  const L: Vedere = {
    nume: 'L',
    text:
      p === undefined
        ? { ro: `multiplicatorii calculați până acum, cu 1 pe diagonală: ${din} = LU la final`, en: `the multipliers computed so far, with 1 on the diagonal: ${din} = LU at the end` }
        : { ro: `multiplicatorii calculați până acum, cu 1 pe diagonală, permutați de interschimbările de după pasul lor: P${din} = LU la final`, en: `the multipliers computed so far, with 1 on the diagonal, permuted by the swaps after their step: P${din} = LU at the end` },
    calcul: cuTablouri(tablouri, (m) => {
      const S = matrice(m.stare, A)
      const n = S.n
      const mult = m.pastrate(A)
      const incheiata = m.dinApel(A)
      const scalari = scalariiIntrarii(m)
      const stiut = (i: number, j: number) => p === undefined && !!zero?.(i, j, scalari)
      const coloane = Array.from({ length: n }, (_, k) => {
        const j = k + 1
        // sub diagonala: multiplicatorul, gol cat timp nu e calculat, 0 daca pasul s-a incheiat fara el (banda)
        const c = Array.from({ length: n }, (_, r): number | null => {
          const i = r + 1
          if (i <= j) return i === j ? 1 : 0
          if (mult.has(`${i}:${j}`)) return la(S, i, j)
          return j <= m.completi || incheiata || stiut(i, j) ? 0 : null
        })
        for (const [a, b] of schimburi(m, j)) [c[a - 1], c[b - 1]] = [c[b - 1], c[a - 1]]
        return c
      })
      return grila(n, n, (i, j) => coloane[j - 1][i - 1])
    }),
  }
  const U: Vedere = {
    nume: 'U',
    text: { ro: `matricea curentă fără multiplicatori (${din}_(k+1)); la sfârșit este U`, en: `the current matrix without the multipliers (${din}_(k+1)); at the end it is U` },
    calcul: cuTablouri(tablouri, (m) => {
      const S = matrice(m.stare, A)
      const mult = m.pastrate(A)
      return grila(S.m, S.n, (i, j) => (mult.has(`${i}:${j}`) ? 0 : la(S, i, j))).tablou
    }),
  }
  if (p === undefined) return [L, U]
  const P: Vedere = {
    nume: 'P',
    text: { ro: 'interschimbările de până acum, ca matrice: P = P_(n−1) ⋯ P_1', en: 'the swaps made so far, as a matrix: P = P_(n−1) ⋯ P_1' },
    calcul: cuTablouri(tablouri, (m) => {
      const n = matrice(m.stare, A).n
      const linii = Array.from({ length: n }, (_, i) => i + 1)
      for (const [a, b] of schimburi(m, 0)) [linii[a - 1], linii[b - 1]] = [linii[b - 1], linii[a - 1]]
      return grila(n, n, (i, j) => (linii[i - 1] === j ? 1 : 0)).tablou
    }),
  }
  return [P, L, U]
}

// Ce ramane din banda [r, q] a lui A in matricea curenta, dupa c pasi. Fara pivotare, toata. Cu pivotare, un pas
// atinge doar liniile pana la k + r, iar linia adusa la pivot le poate lungi pana la coloana k + q + r; linia k nu se
// mai schimba dupa el, deci U are latimea superioara q + r.
const conditiaBenzii = (A: string, [r, q]: Latimi): Text => ({ ro: `Dacă ${A} are zerouri în afara benzii (i − j > ${r} sau j − i > ${q})`, en: `If ${A} has zeros outside the band (i − j > ${r} or j − i > ${q})` })
// inaintea primului pas: abaterea numara de pe acum ce are A in afara benzii, deci enuntul spune de ce conteaza
const pornireBanda = (A: string, [r, q]: Latimi): Text => ({
  ro: `Buclele trec doar prin bandă, deci ${A} trebuie să aibă zerouri în afara ei (i − j > ${r} sau j − i > ${q}).`,
  en: `The loops go only through the band, so ${A} must have zeros outside it (i − j > ${r} or j − i > ${q}).`,
})
const enuntBanda = ([r, q]: Latimi, pivotare: boolean, c: number): Text =>
  pivotare
    ? {
        ro: `Linia i a lui U, terminată la pasul i, are zerouri după coloana ${suma('i', q, r)}; liniile următoare, până la ${suma(r, c)}, au zerouri după coloana ${suma(q, r, c)}, iar cele de sub ele sunt încă cele ale matricei inițiale.`,
        en: `Row i of U, finished at step i, has zeros after column ${suma('i', q, r)}; the next rows, down to ${suma(r, c)}, have zeros after column ${suma(q, r, c)}, and the ones below them are still those of the initial matrix.`,
      }
    : { ro: 'Zerourile din afara benzii au rămas zerouri.', en: 'The zeros outside the band are still zeros.' }
const motivBanda = ([r, q]: Latimi, A: string, a: string, pivotare: boolean): Text =>
  pivotare
    ? {
        ro: `Căutarea pivotului și buclele se opresc cel târziu la linia ${suma('k', r)}: sub ea liniile sunt încă cele inițiale și, ${A} fiind matrice bandă, au zero în coloana k. Se opresc și la coloana ${suma('k', q, r)}: liniile de deasupra liniei ${suma('k', r)} au zerouri încă dinaintea ei, iar linia ${suma('k', r)}, tot una inițială, se termină cel târziu acolo. După pas, linia k nu se mai schimbă și are zerouri după coloana ${suma('k', q, r)}, ca și liniile următoare, până la ${suma('k', r)}, iar cele de sub ele sunt tot cele inițiale.`,
        en: `The search for the pivot and the loops stop at the latest at row ${suma('k', r)}: below it the rows are still the initial ones and, since ${A} is banded, have a zero in column k. They also stop at column ${suma('k', q, r)}: the rows above row ${suma('k', r)} have zeros even before it, and row ${suma('k', r)}, still an initial one, ends there at the latest. After the step, row k no longer changes and has zeros after column ${suma('k', q, r)}, like the next rows, down to ${suma('k', r)}, and the ones below them are still the initial ones.`,
      }
    : {
        ro: `Banda rămâne: buclele se opresc cel târziu la linia ${suma('k', r)}, sub care ${a}_ik = 0, și la coloana ${suma('k', q)}, după care ${a}_kj = 0, iar elementele pe care le schimbă sunt toate în bandă.`,
        en: `The band stays: the loops stop at the latest at row ${suma('k', r)}, below which ${a}_ik = 0, and at column ${suma('k', q)}, after which ${a}_kj = 0, and all the entries they change are inside the band.`,
      }
// cel mai mare element care contrazice `enuntBanda`
function inAfaraBenzii(m: Moment, latimi: Latimi, pivotare: boolean, S: Matrice, A0: Matrice): number {
  const [r, q] = latimi.map((x) => latimeIn(m, x))
  const c = m.completi
  let ab = 0
  for (let i = 1; i <= S.m; i++)
    for (let j = 1; j <= S.n; j++) {
      const x = la(S, i, j)
      if (!pivotare) ab = Math.max(ab, i - j > r || j - i > q ? Math.abs(x) : 0)
      else ab = Math.max(ab, i > r + c ? Math.abs(x - la(A0, i, j)) : j > q + r + Math.min(i, c) ? Math.abs(x) : 0)
    }
  return ab
}

// A_(c+1) = M_c P_c ... M_1 P_1 A dupa c pasi, refacut din interschimbarile din p si din
// multiplicatorii pastrati in A. `banda`: latimile benzii lui A, cand buclele trec doar prin ea; atunci enuntul spune
// si ce zerouri raman, fara de care pasul urmator nu s-ar putea opri la marginea benzii.
export function invariantEliminare(A: string, sursa: Sursa, p?: string, banda?: Latimi): Invariant {
  const factor = (j: number): string => (p === undefined ? `M_{${j}}` : `M_{${j}} P_{${j}}`)
  const a = A.toLowerCase()
  const cuPivotare = p !== undefined
  return {
    sursa,
    seMentine: {
      text: siApoi(
        cuPivotare
          ? {
              ro: `La pasul k, instrucțiunea cu ↔ schimbă între ele linia k și linia i_k ≥ k, în care s-a găsit pivotul, adică înmulțește matricea curentă la stânga cu P_k, iar ${p}_k reține linia adusă; în primele k − 1 coloane amândouă liniile au zerouri (în grilă, acolo stau multiplicatorii pașilor dinainte, care rămân pe loc), de aceea schimbul începe din coloana k. Apoi din fiecare linie i de sub linia pivotului (linia k) se scade linia pivotului înmulțită cu μ_ik = ${a}_ik / ${a}_kk (împărțirea cere ${a}_kk ≠ 0), adică se înmulțește la stânga cu M_k. Instrucțiunea ${a}_ij ← ${a}_ij − μ_ik ${a}_kj scade doar de la coloana k + 1 încolo: în coloana k iese ${a}_ik − μ_ik ${a}_kk = 0, iar în primele k − 1 coloane linia pivotului are deja zerouri. Zerourile de sub diagonală ocupă astfel primele k coloane.`,
              en: `At step k, the instruction with ↔ swaps row k and row i_k ≥ k, where the pivot was found, that is, it multiplies the current matrix on the left by P_k, and ${p}_k records the row brought up; in the first k − 1 columns both rows have zeros (in the grid, the multipliers of the earlier steps sit there and stay in place), which is why the swap starts at column k. Then the pivot row times μ_ik = ${a}_ik / ${a}_kk is subtracted from every row i below the pivot row, row k (the division needs ${a}_kk ≠ 0), that is, the matrix is multiplied on the left by M_k. The instruction ${a}_ij ← ${a}_ij − μ_ik ${a}_kj subtracts only from column k + 1 on: column k comes out ${a}_ik − μ_ik ${a}_kk = 0, and in the first k − 1 columns the pivot row already has zeros. The zeros below the diagonal thus fill the first k columns.`,
            }
          : {
              ro: `La pasul k, din fiecare linie i de sub linia pivotului (linia k) se scade linia pivotului înmulțită cu μ_ik = ${a}_ik / ${a}_kk (împărțirea cere ${a}_kk ≠ 0), adică matricea curentă se înmulțește la stânga cu M_k (în formulă, μ_k este vectorul cu multiplicatorii μ_ik pe pozițiile i > k și zero în rest, iar e_k este coloana k a matricei unitate). Instrucțiunea ${a}_ij ← ${a}_ij − μ_ik ${a}_kj scade doar de la coloana k + 1 încolo: în coloana k iese ${a}_ik − μ_ik ${a}_kk = 0, iar în primele k − 1 coloane linia pivotului are deja zerouri. Zerourile de sub diagonală ocupă astfel primele k coloane. Multiplicatorii noi intră în coloana k a lui L. Coloanele lui L de la k încolo erau încă cele ale matricei unitate, deci noul L este cel vechi înmulțit la dreapta cu M_k⁻¹, iar L înmulțită cu noua matrice curentă dă tot ${A}.`,
              en: `At step k, the pivot row (row k) times μ_ik = ${a}_ik / ${a}_kk is subtracted from every row i below it (the division needs ${a}_kk ≠ 0), that is, the current matrix is multiplied on the left by M_k (in the formula, μ_k is the vector with the multipliers μ_ik in positions i > k and zero elsewhere, and e_k is column k of the identity matrix). The instruction ${a}_ij ← ${a}_ij − μ_ik ${a}_kj subtracts only from column k + 1 on: column k comes out ${a}_ik − μ_ik ${a}_kk = 0, and in the first k − 1 columns the pivot row already has zeros. The zeros below the diagonal thus fill the first k columns. The new multipliers go into column k of L. The columns of L from k on were still those of the identity matrix, so the new L is the old one multiplied on the right by M_k⁻¹, and L times the new current matrix still gives ${A}.`,
            },
        banda && motivBanda(banda, A, a, cuPivotare),
      ),
      formula: cuPivotare ? `${A}_{k+1} = M_k P_k ${A}_k = M_k P_k \\cdots M_1 P_1\\, ${A}` : `${A}_{k+1} = M_k ${A}_k = M_k \\cdots M_1\\, ${A}, \\qquad M_k = I - \\mu_k e_k^T`,
    },
    tex: (m) => `${A}_{${m.completi + 1}} = ${sirFactori(factor, m.completi)}${A}`,
    text: ({ completi: c }): Text => {
      if (c === 0) return siApoi(neschimbata(A), banda && pornireBanda(A, banda))
      const coloane = { ro: cate(c, 'prima coloană', 'primele {0} coloane'), en: cate(c, 'the first column', 'the first {0} columns') }
      const enunt = p === undefined
        ? {
            ro: `Matricea curentă este ${A} înmulțită cu ${cate(c, 'prima matrice de eliminare, M_1', 'primele {0} matrice de eliminare, M_1 până la M_{0}')}: are zerouri sub diagonală în ${coloane.ro} (în grilă, acolo stau multiplicatorii). Cu multiplicatorii păstrați, L înmulțită cu matricea curentă dă ${A}, unde L are 1 pe diagonală și multiplicatorii sub ea.`,
            en: `The current matrix is ${A} multiplied by ${cate(c, 'the first elimination matrix, M_1', 'the first {0} elimination matrices, M_1 to M_{0}')}: it has zeros below the diagonal in ${coloane.en} (in the grid, the multipliers sit there). With the stored multipliers, L times the current matrix gives ${A}, where L has ones on the diagonal and the multipliers below it.`,
          }
        : {
            ro: `Matricea curentă se obține din ${A} cu ${cate(c, 'prima interschimbare și prima eliminare', 'primele {0} interschimbări și eliminări, în ordinea lor')}: are zerouri sub diagonală în ${coloane.ro} (în grilă, acolo stau multiplicatorii), iar vectorul ${p} ține interschimbările.`,
            en: `The current matrix comes from ${A} by ${cate(c, 'the first swap and the first elimination', 'the first {0} swaps and eliminations, in their order')}: it has zeros below the diagonal in ${coloane.en} (in the grid, the multipliers sit there), and the vector ${p} holds the swaps.`,
          }
      return banda ? cuConditie(conditiaBenzii(A, banda), siApoi(enunt, enuntBanda(banda, cuPivotare, c))) : enunt
    },
    abatere: (m) => {
      const A0 = matrice(m.intrari, A)
      const S = matrice(m.stare, A)
      const c = m.completi
      const W = linii(A0)
      for (let j = 0; j < c; j++) {
        if (p !== undefined) {
          const i = vector(m.stare, p).d[j] - 1
          ;[W[j], W[i]] = [W[i], W[j]]
        }
        for (let i = j + 1; i < W.length; i++) {
          const mu = la(S, i + 1, j + 1)
          W[i] = W[i].map((x, k) => x - mu * W[j][k])
        }
      }
      const ab = fataDeCurenta(W, S, c, A0)
      return banda ? Math.max(ab, inAfaraBenzii(m, banda, cuPivotare, S, A0) / maxim(A0.d, S.d)) : ab
    },
  }
}

// Matricea P_k (liniile k si p_k schimbate intre ele) a pasului curent, pentru etapa care o aplica.
export const matricePk = (A: string, p: string): Vedere => ({
  nume: 'P_k',
  text: { ro: 'matricea unitate cu liniile k și p_k schimbate între ele', en: 'the identity matrix with rows k and p_k swapped' },
  calcul: cuTablouri([A, p], (m) => {
    const k = m.scalari.k
    if (k === undefined || !m.scrise(p).has(`${k}:1`)) return null
    const n = matrice(m.stare, A).n
    const pk = vector(m.stare, p).d[k - 1]
    return grila(n, n, (i, j) => (j === (i === k ? pk : i === pk ? k : i) ? 1 : 0)).tablou
  }),
})

// Matricea M_k a pasului curent, din multiplicatorii coloanei k; null pana cand sunt calculati toti. `zero`:
// zerourile stiute ale lui A, la o matrice banda sau Hessenberg: acolo nu este nimic de eliminat, nici cu
// pivotare, pentru ca pana la pasul k liniile de sub banda coloanei k nu s-au schimbat.
export const matriceMk = (A: string, zero?: Zerouri['zero']): Vedere => ({
  nume: 'M_k',
  text: { ro: 'matricea unitate cu multiplicatorii pasului k, cu semn schimbat, în coloana k', en: 'the identity matrix with the multipliers of step k, with the sign changed, in column k' },
  calcul: cuTablouri([A], (m) => {
    const k = m.scalari.k
    const S = matrice(m.stare, A)
    const mult = m.pastrate(A)
    const scalari = scalariiIntrarii(m)
    if (k === undefined || Array.from({ length: S.n - k }, (_, r) => k + 1 + r).some((i) => !mult.has(`${i}:${k}`) && !zero?.(i, k, scalari))) return null
    return grila(S.n, S.n, (i, j) => (i === j ? 1 : j === k && mult.has(`${i}:${k}`) ? -la(S, i, k) : 0)).tablou
  }),
})

// Factorul de crestere al unei eliminari scrise peste A: cel mai mare element al matricei curente, in modul, fata de
// cel din A. Multiplicatorii pastrati sub diagonala nu sunt ai ei. `pivotare`: spune in text marginea lui γ.
export function factorCrestere(A: string, sursa?: Sursa, pivotare?: 'partiala'): Marime {
  const a = A.toLowerCase()
  const maxModul = (d: number[]): number => d.reduce((m, x) => Math.max(m, Math.abs(x)), 0)
  const margine: Text = pivotare
    ? { ro: 'cu pivotare parțială γ este cel mult 2ⁿ⁻¹', en: 'with partial pivoting γ is at most 2ⁿ⁻¹' }
    : { ro: 'fără pivotare γ poate fi oricât de mare', en: 'without pivoting γ can be arbitrarily large' }
  return {
    nume: `\\max_{i,j} |${a}^{(k)}_{ij}| \\,/\\, \\max_{i,j} |${a}_{ij}|`,
    text: {
      ro: `de câte ori a ajuns cel mai mare element în modul mai mare decât la început; maximul curbei este factorul de creștere γ. Marginea erorilor de rotunjire ale eliminării este proporțională cu γ, iar ${margine.ro}.`,
      en: `how many times larger the largest entry in absolute value has become than at the start; the maximum of the curve is the growth factor γ. The bound on the rounding errors of the elimination is proportional to γ, and ${margine.en}.`,
    },
    sursa,
    valoare: cuTablouri([A], (m) => {
      const S = matrice(m.stare, A)
      const mult = m.pastrate(A)
      const start = maxModul(matrice(m.intrari, A).d)
      return start === 0 ? null : maxModul(S.d.filter((_, k) => !mult.has(`${Math.floor(k / S.n) + 1}:${(k % S.n) + 1}`))) / start
    }),
  }
}

// ---------------------------------------------------------------- Crout

// Factorii lui Crout scrisi peste A: L pe diagonala si sub ea, U deasupra, cu 1 pe diagonala ei.
export function factoriCrout(A: string): Vedere[] {
  // fiecare celula se scrie o singura data, cu elementul ei din L sau din U
  const elemente = (m: Moment) => {
    const S = matrice(m.stare, A)
    const scrise = m.scrise(A)
    return { n: S.n, x: (i: number, j: number) => (scrise.has(`${i}:${j}`) ? la(S, i, j) : null) }
  }
  return [
    {
      nume: 'L',
      text: { ro: `elementele calculate ale lui L (Crout): ${A} = LU`, en: `the computed entries of L (Crout): ${A} = LU` },
      calcul: cuTablouri([A], (m) => {
        const { n, x } = elemente(m)
        return grila(n, n, (i, j) => (i < j ? 0 : x(i, j)))
      }),
    },
    {
      nume: 'U',
      text: { ro: 'elementele calculate ale lui U, cu 1 pe diagonală', en: 'the computed entries of U, with 1 on the diagonal' },
      calcul: cuTablouri([A], (m) => {
        const { n, x } = elemente(m)
        return grila(n, n, (i, j) => (i === j ? 1 : j < i ? 0 : x(i, j)))
      }),
    },
  ]
}

// Dupa c pasi, A = LU pe primele c coloane si pe primele c linii.
export function invariantCrout(A: string, sursa: Sursa): Invariant {
  const a = A.toLowerCase()
  return {
    sursa,
    seMentine: {
      text: {
        ro: `Pasul k folosește primele k − 1 coloane ale lui L și primele k − 1 linii ale lui U, care sunt gata, elemente ale lui ${A} peste care nu s-a scris încă (fiecare celulă se scrie o singură dată) și, la împărțire, pe l_kk, aflat chiar la acest pas. Cum u_kk = 1, ecuația lui ${a}_ik din ${A} = LU îl dă pe l_ik pentru i ≥ k (instrucțiunea ${a}_ik ← l_ik), apoi cea a lui ${a}_kj îl dă pe u_kj pentru j > k (instrucțiunea ${a}_kj ← u_kj; împărțirea cere l_kk ≠ 0). Celelalte elemente ale coloanei k și ale liniei k sunt în primele k − 1 linii sau coloane, unde ${A} era deja egală cu LU, iar ce era gata nu s-a schimbat. Egalitatea ține deci în primele k coloane și în primele k linii.`,
        en: `Step k uses the first k − 1 columns of L and the first k − 1 rows of U, which are done, entries of ${A} that have not been overwritten yet (every cell is written only once) and, in the division, l_kk, found in this very step. Since u_kk = 1, the equation of ${a}_ik in ${A} = LU gives l_ik for i ≥ k (the instruction ${a}_ik ← l_ik), then that of ${a}_kj gives u_kj for j > k (the instruction ${a}_kj ← u_kj; the division needs l_kk ≠ 0). The other entries of column k and of row k are in the first k − 1 rows or columns, where ${A} already equalled LU, and what was done has not changed. The equality therefore holds in the first k columns and in the first k rows.`,
      },
      formula: `${a}_{ik} = \\sum_{s=1}^{k-1} l_{is} u_{sk} + l_{ik}, \\qquad ${a}_{kj} = \\sum_{s=1}^{k-1} l_{ks} u_{sj} + l_{kk} u_{kj}`,
    },
    // toate sunt gata dupa n pasi, nu la iesirea din bucla: un pseudocod schimbat poate iesi mai devreme
    tex: (m) => {
      const c = m.completi
      const p = `1\\!:\\!${c}`
      return c === 0 || c === matrice(m.intrari, A).n ? `${A} = LU` : `${A}(:, ${p}) = L(:, ${p})\\, U(${p}, ${p}), \\quad ${A}(${p}, :) = L(${p}, ${p})\\, U(${p}, :)`
    },
    text: (m) => {
      const c = m.completi
      if (c === 0) return { ro: `Nicio coloană a lui L și nicio linie a lui U nu este încă gata: ${A} = LU este egalitatea pe care o construiește bucla.`, en: `No column of L and no row of U is done yet: ${A} = LU is the equality that the loop builds.` }
      if (c === matrice(m.intrari, A).n) return { ro: `Toate coloanele lui L și toate liniile lui U sunt gata: ${A} = LU.`, en: `All columns of L and all rows of U are done: ${A} = LU.` }
      return {
        ro: `${cate(c, 'Prima coloană a lui L și prima linie a lui U sunt gata: în prima coloană și în prima linie', 'Primele {0} coloane ale lui L și primele {0} linii ale lui U sunt gata: în primele {0} coloane și în primele {0} linii')}, ${A} este deja egală cu produsul LU.`,
        en: `${cate(c, 'The first column of L and the first row of U are done: in the first column and in the first row', 'The first {0} columns of L and the first {0} rows of U are done: in the first {0} columns and in the first {0} rows')}, ${A} already equals the product LU.`,
      }
    },
    abatere: (m) => {
      const A0 = matrice(m.intrari, A)
      const S = matrice(m.stare, A)
      let ab = 0
      let scara = maxim(A0.d)
      for (let i = 1; i <= S.n; i++)
        for (let j = 1; j <= S.n; j++) {
          if (i > m.completi && j > m.completi) continue
          let s = 0
          let modul = 0
          for (let t = 1; t <= Math.min(i, j); t++) {
            const x = la(S, i, t) * (t === j ? 1 : la(S, t, j))
            s += x
            modul += Math.abs(x)
          }
          ab = Math.max(ab, Math.abs(la(A0, i, j) - s))
          scara = Math.max(scara, modul)
        }
      return ab / scara
    },
  }
}

// ---------------------------------------------------------------- Cholesky

// L scris peste triunghiul inferior al lui A, coloana cu coloana; `banda`: latimea lui sub diagonala,
// cand structura o margineste (1 la o matrice tridiagonala)
const elementL = (A: string, banda: number) => (m: Moment) => {
  const S = matrice(m.stare, A)
  const scrise = m.scrise(A)
  const inBanda = (i: number, j: number) => i >= j && i - j <= banda
  // Cate coloane, de la prima, sunt gata: cate un pas incheiat pentru fiecare, sau, cand prima este scoasa in
  // fata buclei, cate au toate elementele scrise.
  let coloane = m.completi
  while (coloane < S.n && Array.from({ length: S.n }, (_, i) => i + 1).every((i) => !inBanda(i, coloane + 1) || scrise.has(`${i}:${coloane + 1}`))) coloane++
  return { S, n: S.n, coloane, inBanda, l: (i: number, j: number): number | null => (!inBanda(i, j) ? 0 : scrise.has(`${i}:${j}`) ? la(S, i, j) : null) }
}

export function factoriCholesky(A: string, banda = Infinity): Vedere[] {
  const L = elementL(A, banda)
  return [
    {
      nume: 'L',
      text: { ro: `elementele calculate ale lui L: ${A} = LLᵀ`, en: `the computed entries of L: ${A} = LLᵀ` },
      calcul: cuTablouri([A], (m) => {
        const { n, l } = L(m)
        return grila(n, n, l)
      }),
    },
    {
      nume: 'Lᵀ',
      text: { ro: 'transpusa lui L, al doilea factor', en: 'the transpose of L, the second factor' },
      calcul: cuTablouri([A], (m) => {
        const { n, l } = L(m)
        return grila(n, n, (i, j) => l(j, i))
      }),
    },
  ]
}

export function invariantCholesky(A: string, sursa: Sursa, banda = Infinity): Invariant {
  const L = elementL(A, banda)
  const a = A.toLowerCase()
  const cuBanda = Number.isFinite(banda)
  const forma: Text = {
    ro: `${A} este simetrică${cuBanda ? ` și are zerouri în afara benzii (|i − j| > ${banda})` : ''}`,
    en: `${A} is symmetric${cuBanda ? ` and has zeros outside the band (|i − j| > ${banda})` : ''}`,
  }
  const zerouriL: Text | undefined = cuBanda ? { ro: 'În afara benzii, L are zerouri.', en: 'Outside the band, L has zeros.' } : undefined
  // pentru motiv: ce elemente ale coloanei k se citesc si care se calculeaza, si incheierea lui, despre cele de deasupra
  // diagonalei
  const citite: Text = cuBanda
    ? { ro: `partea din bandă a coloanei k a lui ${A}, de la diagonală în jos`, en: `the part of column k of ${A} inside the band, from the diagonal down` }
    : { ro: `coloana k a lui ${A} de la diagonală în jos`, en: `column k of ${A} from the diagonal down` }
  const calculate: Text = cuBanda ? { ro: ` din bandă, adică i ≤ ${suma('k', banda)}`, en: ` inside the band, that is i ≤ ${suma('k', banda)}` } : { ro: '', en: '' }
  const deasupra: Text = {
    ro: `Pentru i < k, elementele din pozițiile (i, k) și (k, i) sunt egale în ${A}, când ea este simetrică, și în LLᵀ, care este simetrică întotdeauna; (k, i) este într-una din primele k − 1 coloane, unde egalitatea ținea deja, iar coloanele acelea ale lui L nu s-au schimbat. ${cuBanda ? `Când este simetrică și are zerouri în afara benzii, ${A}` : A} este deci egală cu LLᵀ în primele k coloane.`,
    en: `For i < k, the entries in positions (i, k) and (k, i) are equal in ${A}, when it is symmetric, and in LLᵀ, which is always symmetric; (k, i) is in one of the first k − 1 columns, where the equality already held, and those columns of L have not changed. So${cuBanda ? ', when it is symmetric and has zeros outside the band,' : ''} ${A} equals LLᵀ in the first k columns.`,
  }
  return {
    sursa,
    seMentine: {
      text: siApoi(siApoi(
        {
          ro: `Pasul k folosește primele k − 1 coloane ale lui L, care sunt gata, ${citite.ro}, peste care nu s-a scris încă, și, la împărțire, pe l_kk, aflat chiar la acest pas. Ecuația lui ${a}_kk din ${A} = LLᵀ îl dă pe l_kk, scris peste ${a}_kk, apoi, pentru i > k${calculate.ro}, cea a lui ${a}_ik îl dă pe l_ik, scris peste ${a}_ik (radicalul cere ca sub el să nu fie o valoare negativă, iar împărțirea, ca l_kk să nu fie 0).`,
          en: `Step k uses the first k − 1 columns of L, which are done, ${citite.en}, which has not been overwritten yet, and, in the division, l_kk, found in this very step. The equation of ${a}_kk in ${A} = LLᵀ gives l_kk, written over ${a}_kk, then, for i > k${calculate.en}, that of ${a}_ik gives l_ik, written over ${a}_ik (the square root needs a value under it that is not negative, and the division needs l_kk ≠ 0).`,
        },
        cuBanda
          ? {
              ro: `În afara benzii, la i > ${suma('k', banda)}, ${a}_ik = 0, când ${A} are zerouri acolo, iar în sumă l_ij = 0 pentru fiecare j < k, pentru că și (i, j) este în afara benzii; deci l_ik = 0, fără calcul.`,
              en: `Outside the band, at i > ${suma('k', banda)}, ${a}_ik = 0, when ${A} has zeros there, and in the sum l_ij = 0 for every j < k, because (i, j) is outside the band too; so l_ik = 0, with no computation.`,
            }
          : undefined,
      ), deasupra),
      formula: `${a}_{kk} = \\sum_{j=1}^{k-1} l_{kj}^2 + l_{kk}^2, \\qquad ${a}_{ik} = \\sum_{j=1}^{k-1} l_{ij} l_{kj} + l_{ik} l_{kk}`,
    },
    tex: (m) => {
      const { n, coloane: c } = L(m)
      return c === 0 || c === n ? `${A} = LL^T` : `${A}(:, 1\\!:\\!${c}) = L(:, 1\\!:\\!${c})\\, L(1\\!:\\!${c}, 1\\!:\\!${c})^T`
    },
    text: (m) => {
      const { n, coloane: c } = L(m)
      if (c === 0) return { ro: `Nicio coloană a lui L nu este încă gata: ${A} = LLᵀ este egalitatea pe care o construiește bucla.`, en: `No column of L is done yet: ${A} = LLᵀ is the equality that the loop builds.` }
      if (c === n) return siApoi({ ro: `Toate coloanele lui L sunt gata: dacă ${forma.ro}, ${A} = LLᵀ.`, en: `All columns of L are done: if ${forma.en}, ${A} = LLᵀ.` }, zerouriL)
      return siApoi({
        ro: `${cate(c, 'Prima coloană a lui L este gata', 'Primele {0} coloane ale lui L sunt gata')}: dacă ${forma.ro}, în ${cate(c, 'prima coloană', 'primele {0} coloane')} este deja egală cu produsul LLᵀ, iar restul lui L se calculează din coloanele următoare.`,
        en: `${cate(c, 'The first column of L is done', 'The first {0} columns of L are done')}: if ${forma.en}, in ${cate(c, 'the first column', 'the first {0} columns')} it already equals the product LLᵀ, and the rest of L comes from the next columns.`,
      }, zerouriL)
    },
    abatere: (m) => {
      const A0 = matrice(m.intrari, A)
      const { S, n, coloane, inBanda } = L(m)
      let ab = 0
      let scara = maxim(A0.d)
      // coloanele intregi, si deasupra diagonalei, unde algoritmul nu citeste: acolo se vede o matrice nesimetrica
      for (let j = 1; j <= coloane; j++)
        for (let i = 1; i <= n; i++) {
          let s = 0
          let modul = 0
          for (let t = 1; t <= j; t++) {
            const x = inBanda(i, t) && inBanda(j, t) ? la(S, i, t) * la(S, j, t) : 0
            s += x
            modul += Math.abs(x)
          }
          ab = Math.max(ab, Math.abs(la(A0, i, j) - s))
          scara = Math.max(scara, modul)
        }
      return ab / scara
    },
  }
}

// ---------------------------------------------------------------- triangularizarea ortogonala

// vectorul Householder u_k, pastrat in coloana k: β_k pe diagonala, restul sub ea
const householder = (S: Matrice, beta: Vector, k: number): Vector => vectorDin(Array.from({ length: S.m }, (_, r) => (r + 1 < k ? 0 : r + 1 === k ? beta.d[k - 1] : la(S, r + 1, k))))

// Factorii triangularizarii ortogonale peste A, cu vectorii Householder sub diagonala si cu u_kk = β_k in
// vectorul `beta`: R, u (vectorii pe coloane) si Q. In timpul pasului k, a_kk tine β_k pana la scrierea lui
// r_kk. `t`: scalarul in care pseudocodul pune deoparte r_kk cand il inlocuieste si mai tarziu cu β_k, ca sa
// aplice reflectorul (SQR, pe termenul liber).
export function factoriQR(A: string, beta: string, t?: string): Vedere[] {
  // vectorii scrisi pana acum: unul exista de cand β_k al lui este nenul. O coloana nula de la diagonala in
  // jos lasa β_k = 0 si nu are reflector (u_k = 0, U_k = I), dar urmatorii da.
  const vectori = (m: Moment): { S: Matrice; b: Vector; cati: number } | null => {
    if (!m.stare[A] || !m.stare[beta]) return null
    const b = vector(m.stare, beta)
    return { S: matrice(m.stare, A), b, cati: b.d.reduce((s, x, j) => (x !== 0 ? j + 1 : s), 0) }
  }
  return [
    {
      nume: 'R',
      text: { ro: 'elementele calculate ale lui R, triunghiul superior', en: 'the computed entries of R, the upper triangle' },
      calcul: (m) => {
        const v = vectori(m)
        if (!v) return null
        const { S, b } = v
        const pastrate = m.pastrate(A)
        // Linia i a lui R este terminata cand pasul i este complet; dupa ultimul pas (β are cate un element
        // pentru fiecare) sunt terminate toate, si ultima linie a unei matrice patrate sau late, care nu are
        // un pas al ei.
        const terminate = m.completi === b.n ? S.m : m.completi
        // linia pasului in curs: elementele scrise in el, fara β_k
        const inPas = m.scriseInPas(A)
        return grila(S.m, S.n, (i, j) => {
          if (j < i) return 0
          if (i <= terminate) return i === j && pastrate.has(`${i}:${i}`) ? (t === undefined ? null : m.scalari[t]) : la(S, i, j)
          return i === m.completi + 1 && inPas.has(`${i}:${j}`) && !pastrate.has(`${i}:${j}`) ? la(S, i, j) : null
        })
      },
    },
    {
      nume: 'u',
      text: { ro: `vectorii Householder u_k pe coloane: ${beta}_k pe diagonală, restul de sub diagonala lui ${A}`, en: `the Householder vectors u_k as columns: ${beta}_k on the diagonal, the rest from below the diagonal of ${A}` },
      calcul: (m) => {
        const v = vectori(m)
        if (!v || v.cati === 0) return null
        const u = Array.from({ length: v.cati }, (_, j) => householder(v.S, v.b, j + 1))
        return grila(v.S.m, v.cati, (i, j) => u[j - 1].d[i - 1]).tablou
      },
    },
    {
      nume: 'Q',
      text: { ro: `Q = U₁ ⋯ U_k, reconstruit din vectorii Householder: ${A} = QR la final`, en: `Q = U₁ ⋯ U_k, rebuilt from the Householder vectors: ${A} = QR at the end` },
      calcul: (m) => {
        const v = vectori(m)
        if (!v) return null
        let Q = identitate(v.S.m)
        for (let j = 1; j <= v.cati; j++) Q = produs(Q, reflector(householder(v.S, v.b, j), v.b.d[j - 1]))
        return Q
      },
    },
  ]
}

// A_(c+1) = U_c ... U_1 A dupa c pasi, refacut din vectorii Householder pastrati in A si din β.
export function invariantQR(A: string, beta: string, sursa: Sursa): Invariant {
  const a = A.toLowerCase()
  return {
    sursa,
    seMentine: {
      text: {
        ro: `Pasul k înmulțește matricea curentă la stânga cu reflectorul U_k, al cărui vector u_k are zerouri în primele k − 1 poziții, deci primele k − 1 linii nu se schimbă. Instrucțiunea ${a}_ij ← ${a}_ij − ν u_ik îl aplică de la coloana k + 1 încolo; ν este produsul scalar dintre u_k și coloana j, împărțit la ${beta}_k = u_kk. De la linia k în jos, u_k este coloana k împărțită la σ (norma acestei părți, cu semnul lui ${a}_kk), cu 1 adunat la prima componentă; pentru coloana k, ν iese chiar σ, deci scăderea lasă −σ pe diagonală (instrucțiunea ${a}_kk ← −σ) și zero sub ea. În primele k − 1 coloane u_k întâlnește doar zerouri, deci nu se schimbă nimic. Zerourile de sub diagonală ocupă astfel primele k coloane. U_k este ortogonală, deci păstrează norma euclidiană a fiecărei coloane. Dacă σ = 0, coloana k are deja zerouri de la diagonală în jos, iar pasul nu schimbă nimic: U_k = I, iar formula este doar pentru σ ≠ 0.`,
        en: `Step k multiplies the current matrix on the left by the reflector U_k, whose vector u_k has zeros in the first k − 1 positions, so the first k − 1 rows do not change. The instruction ${a}_ij ← ${a}_ij − ν u_ik applies it from column k + 1 on; ν is the dot product of u_k and column j, divided by ${beta}_k = u_kk. From row k down, u_k is column k divided by σ (the norm of this part, with the sign of ${a}_kk), with 1 added to the first component; for column k, ν comes out equal to σ, so the subtraction leaves −σ on the diagonal (the instruction ${a}_kk ← −σ) and zeros below it. In the first k − 1 columns u_k meets only zeros, so nothing changes. The zeros below the diagonal thus fill the first k columns. U_k is orthogonal, so it keeps the Euclidean norm of every column. If σ = 0, column k already has zeros from the diagonal down, and the step changes nothing: U_k = I, and the formula is only for σ ≠ 0.`,
      },
      formula: `${A}_{k+1} = U_k ${A}_k = U_k \\cdots U_1\\, ${A}, \\qquad U_k = I - \\frac{u_k u_k^T}{${beta}_k}`,
    },
    tex: ({ completi: c }) => `${A}_{${c + 1}} = ${sirFactori((j) => `U_{${j}}`, c)}${A}`,
    text: ({ completi: c }) =>
      c === 0
        ? neschimbata(A)
        : {
            ro: `Matricea curentă este ${A} înmulțită cu ${cate(c, 'primul reflector, U_1: are zerouri sub diagonală în prima coloană (în grilă, acolo stă vectorul Householder), iar reflectorul păstrează', 'primii {0} reflectori, U_1 până la U_{0}: are zerouri sub diagonală în primele {0} coloane (în grilă, acolo stau vectorii Householder), iar reflectorii păstrează')} norma euclidiană (lungimea) fiecărei coloane.`,
            en: `The current matrix is ${A} multiplied by ${cate(c, 'the first reflector, U_1: it has zeros below the diagonal in the first column (in the grid, the Householder vector sits there), and the reflector keeps', 'the first {0} reflectors, U_1 to U_{0}: it has zeros below the diagonal in the first {0} columns (in the grid, the Householder vectors sit there), and the reflectors keep')} the Euclidean norm (the length) of every column.`,
          },
    abatere: (m) => {
      const A0 = matrice(m.intrari, A)
      const S = matrice(m.stare, A)
      const b = vector(m.stare, beta)
      const W = linii(A0)
      for (let k = 1; k <= m.completi; k++) {
        if (b.d[k - 1] === 0) continue
        const u = householder(S, b, k).d
        for (let j = 0; j < S.n; j++) {
          const nu = u.reduce((s, x, i) => s + x * W[i][j], 0) / b.d[k - 1]
          for (let i = k - 1; i < S.m; i++) W[i][j] -= nu * u[i]
        }
      }
      return fataDeCurenta(W, S, m.completi, A0)
    },
  }
}

// Reflectorul U_k ca matrice, din vectorul lui scris peste x si din scalarul `beta`; `k` este intrarea care da
// prima componenta pe care o schimba.
export const matriceReflector = (x: string, beta: string, k: string): Vedere => ({
  nume: 'U',
  text: { ro: `U_${k} = I − uuᵀ/${beta}, reflectorul ca matrice; algoritmul nu îl formează, îl aplică prin u și ${beta}`, en: `U_${k} = I − uuᵀ/${beta}, the reflector as a matrix; the algorithm never forms it, it applies it through u and ${beta}` },
  calcul: cuTablouri([x], (m) => {
    const b = m.scalari[beta]
    const kk = m.intrari[k]
    if (!b || typeof kk !== 'number') return null
    return reflector(vectorDin(vector(m.stare, x).d.map((v, i) => (i + 1 < kk ? 0 : i + 1 === kk ? b : v))), b)
  }),
})

// ---------------------------------------------------------------- matrice care nu se factorizeaza

// matricea sistemului (μI − A) z = y dintr-un pas al metodei puterii inverse, din deplasarea curenta
export const matriceDeplasata = (A: string, mu: string, z: string, y: string): Vedere => ({
  nume: `${mu}I−${A}`,
  text: { ro: `matricea sistemului (${mu}I − ${A}) ${z} = ${y} la iterația curentă, înainte de eliminare`, en: `the matrix of the system (${mu}I − ${A}) ${z} = ${y} at the current iteration, before the elimination` },
  calcul: cuTablouri([A], (m) => {
    const S = matrice(m.stare, A)
    const x = m.scalari[mu]
    return x === undefined ? null : grila(S.n, S.n, (i, j) => (i === j ? x : 0) - la(S, i, j)).tablou
  }),
})

// Matricea de iteratie B si vectorul c ale metodei Jacobi sau Gauss-Seidel pentru sistemul A x = b, cu
// A = D - N, respectiv A = L - U (L are si diagonala).
export function factoriIteratie(metoda: 'jacobi' | 'gs', A: string, b: string): Vedere[] {
  const [inversa, rest] = metoda === 'jacobi' ? ['D⁻¹', 'N'] : ['L⁻¹', 'U']
  return [
    {
      nume: 'B',
      text: { ro: `B = ${inversa}${rest}, matricea de iterație: x⁽ᵏ⁺¹⁾ = Bx⁽ᵏ⁾ + c`, en: `B = ${inversa}${rest}, the iteration matrix: x⁽ᵏ⁺¹⁾ = Bx⁽ᵏ⁾ + c` },
      calcul: cuTablouri([A], (m) => matriceDin(matriceIteratie(linii(matrice(m.stare, A)), metoda))),
    },
    {
      nume: 'c',
      text: { ro: `c = ${inversa}${b}`, en: `c = ${inversa}${b}` },
      calcul: cuTablouri([A, b], (m) => {
        const S = matrice(m.stare, A)
        const d = vector(m.stare, b)
        return metoda === 'jacobi' ? vectorDin(d.d.map((x, i) => x / la(S, i + 1, i + 1))) : rezolva(inferior(S, true), d)
      }),
    },
  ]
}

// ---------------------------------------------------------------- substitutiile

// Abaterea ecuatiilor deja rezolvate din T x = b: primele c, cu T inferior triunghiulara, sau ultimele c, cu T
// superior triunghiulara. Din T se citeste tot blocul din formula aratata, si elementele pe care algoritmul nu le
// citeste: pe o matrice care nu este triunghiulara, x nu este solutia sistemului scris, iar abaterea o arata.
function abatereSubstitutie(m: Moment, T: string, x: string, b: string, inainte: boolean): number {
  const M = matrice(m.intrari, T)
  const d = vector(m.intrari, b).d
  const y = vector(m.stare, x).d
  let ab = 0
  let scara = maxim(d)
  for (let r = 1; r <= m.completi; r++) {
    const i = inainte ? r : M.n + 1 - r
    let s = 0
    let modul = 0
    for (let j = inainte ? 1 : M.n + 1 - m.completi; j <= (inainte ? m.completi : M.n); j++) {
      s += la(M, i, j) * y[j - 1]
      modul += Math.abs(la(M, i, j) * y[j - 1])
    }
    ab = Math.max(ab, Math.abs(s - d[i - 1]))
    scara = Math.max(scara, modul)
  }
  return ab / scara
}

const NICIUNA: Text = { ro: 'Nicio necunoscută nu este încă aflată.', en: 'No unknown is found yet.' }
// `forma`: ce trebuie sa fie matricea; pe alta, algoritmul rezolva alt sistem, deci enuntul spune conditia. Toate sunt
// aflate dupa n pasi, nu la iesirea din bucla: un pseudocod schimbat poate iesi mai devreme.
const toateAflate = (forma: Text): Text => ({ ro: `Toate necunoscutele sunt aflate; dacă ${forma.ro}, ele verifică toate ecuațiile sistemului.`, en: `All unknowns are found; if ${forma.en}, they satisfy all equations of the system.` })

// Substitutia inainte, L x = b cu L inferior triunghiulara.
export function invariantInainte(L: string, x: string, b: string, sursa: Sursa): Invariant {
  const l = L.toLowerCase()
  const forma: Text = { ro: `${L} este inferior triunghiulară`, en: `${L} is lower triangular` }
  return {
    sursa,
    seMentine: {
      text: {
        ro: `Cu ${L} inferior triunghiulară, pasul i află ${x}_i din ecuația i, în care celelalte necunoscute, ${x}_j cu j < i, sunt deja aflate. Înainte de buclă, ${x} pornește ca o copie a lui ${b} (instrucțiunea ${x} ← ${b}), iar ${x}_i se schimbă numai la pasul i, deci la începutul lui ${x}_i este încă ${b}_i. Instrucțiunea ${x}_i ← ${x}_i − ${l}_ij ${x}_j scade termenii necunoscutelor aflate, iar ${x}_i ← ${x}_i / ${l}_ii împarte la coeficientul lui ${x}_i (împărțirea cere ${l}_ii ≠ 0). Ecuația i este astfel verificată, iar primele i − 1 rămân verificate, pentru că necunoscutele lor nu se mai schimbă.`,
        en: `With ${L} lower triangular, step i finds ${x}_i from equation i, in which the other unknowns, ${x}_j with j < i, are already found. Before the loop, ${x} starts as a copy of ${b} (the instruction ${x} ← ${b}), and ${x}_i changes only at step i, so at its start ${x}_i is still ${b}_i. The instruction ${x}_i ← ${x}_i − ${l}_ij ${x}_j subtracts the terms of the unknowns already found, and ${x}_i ← ${x}_i / ${l}_ii divides by the coefficient of ${x}_i (the division needs ${l}_ii ≠ 0). Equation i is thus satisfied, and the first i − 1 stay satisfied, because their unknowns no longer change.`,
      },
      formula: `${l}_{ii} ${x}_i = ${b}_i - \\sum_{j=1}^{i-1} ${l}_{ij} ${x}_j`,
    },
    tex: (m) => {
      const c = m.completi
      const p = `1\\!:\\!${c}`
      return c === 0 || c === matrice(m.intrari, L).n ? `${L}${x} = ${b}` : `${L}(${p}, ${p})\\, ${x}(${p}) = ${b}(${p})`
    },
    text: ({ completi: c, intrari }) =>
      c === 0
        ? NICIUNA
        : c === matrice(intrari, L).n
          ? toateAflate(forma)
          : {
              ro: `${cate(c, `Prima necunoscută este aflată și, dacă ${forma.ro}, verifică prima ecuație`, `Primele {0} necunoscute sunt aflate și, dacă ${forma.ro}, verifică primele {0} ecuații`)}; fiecare ecuație următoare aduce atunci o singură necunoscută nouă.`,
              en: `${cate(c, `The first unknown is found and, if ${forma.en}, satisfies the first equation`, `The first {0} unknowns are found and, if ${forma.en}, satisfy the first {0} equations`)}; each following equation then brings one new unknown.`,
            },
    abatere: (m) => abatereSubstitutie(m, L, x, b, true),
  }
}

// Substitutia inapoi, U x = b cu U superior triunghiulara. `banda`: latimea lui U deasupra diagonalei, un numar sau
// numele scalarului, cand bucla se opreste la marginea ei; intra atunci in conditia din enunt.
export function invariantInapoi(U: string, x: string, b: string, sursa: Sursa, banda?: string | number): Invariant {
  const u = U.toLowerCase()
  const forma: Text = {
    ro: `${U} este superior triunghiulară${banda === undefined ? '' : `, cu lățimea superioară a benzii ${banda}`}`,
    en: `${U} is upper triangular${banda === undefined ? '' : `, with upper bandwidth ${banda}`}`,
  }
  return {
    sursa,
    seMentine: {
      text: siApoi(
        {
          ro: `Cu ${U} superior triunghiulară, pasul i află ${x}_i din ecuația i, în care celelalte necunoscute, ${x}_j cu j > i, sunt deja aflate. Înainte de buclă, ${x} pornește ca o copie a lui ${b} (instrucțiunea ${x} ← ${b}), iar ${x}_i se schimbă numai la pasul i, deci la începutul lui ${x}_i este încă ${b}_i. Instrucțiunea ${x}_i ← ${x}_i − ${u}_ij ${x}_j scade termenii necunoscutelor aflate, iar ${x}_i ← ${x}_i / ${u}_ii împarte la coeficientul lui ${x}_i (împărțirea cere ${u}_ii ≠ 0). Ecuația i este astfel verificată, iar cele de sub ea rămân verificate, pentru că necunoscutele lor nu se mai schimbă.`,
          en: `With ${U} upper triangular, step i finds ${x}_i from equation i, in which the other unknowns, ${x}_j with j > i, are already found. Before the loop, ${x} starts as a copy of ${b} (the instruction ${x} ← ${b}), and ${x}_i changes only at step i, so at its start ${x}_i is still ${b}_i. The instruction ${x}_i ← ${x}_i − ${u}_ij ${x}_j subtracts the terms of the unknowns already found, and ${x}_i ← ${x}_i / ${u}_ii divides by the coefficient of ${x}_i (the division needs ${u}_ii ≠ 0). Equation i is thus satisfied, and the ones below it stay satisfied, because their unknowns no longer change.`,
        },
        banda === undefined
          ? undefined
          : {
              ro: `Termenii cu j > ${suma('i', banda)} lipsesc din buclă, pentru că în afara benzii ${u}_ij = 0.`,
              en: `The terms with j > ${suma('i', banda)} are not in the loop, because outside the band ${u}_ij = 0.`,
            },
      ),
      formula: `${u}_{ii} ${x}_i = ${b}_i - \\sum_{j=i+1}^{n} ${u}_{ij} ${x}_j`,
    },
    tex: (m) => {
      const c = m.completi
      // ultimele c pozitii: n - c + 1 : n, adica n : n dupa primul pas
      const p = `${c === 1 ? 'n' : `n\\!-\\!${c - 1}`}\\!:\\!n`
      return c === 0 || c === matrice(m.intrari, U).n ? `${U}${x} = ${b}` : `${U}(${p},\\, ${p})\\, ${x}(${p}) = ${b}(${p})`
    },
    text: ({ completi: c, intrari }) =>
      c === 0
        ? NICIUNA
        : c === matrice(intrari, U).n
          ? toateAflate(forma)
          : {
              ro: `${cate(c, `Ultima necunoscută este aflată și, dacă ${forma.ro}, verifică ultima ecuație`, `Ultimele {0} necunoscute sunt aflate și, dacă ${forma.ro}, verifică ultimele {0} ecuații`)}; fiecare ecuație de deasupra aduce atunci o singură necunoscută nouă.`,
              en: `${cate(c, `The last unknown is found and, if ${forma.en}, satisfies the last equation`, `The last {0} unknowns are found and, if ${forma.en}, satisfy the last {0} equations`)}; each equation above then brings one new unknown.`,
            },
    abatere: (m) => abatereSubstitutie(m, U, x, b, false),
  }
}

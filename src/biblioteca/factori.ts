// Ajutoarele cu care o fisa isi scrie vederile si invariantul: eliminarea, Crout, Cholesky, QR, reflectorul,
// matricea deplasata, matricea de iteratie, cele doua substitutii. Primesc numele tablourilor din pseudocod
// si citesc doar un `Moment`; nu se importa interpretorul.
import { identitate, inferior, produs, reflector, rezolva } from '../motor/numeric'
import { linii, matriceDin, vectorDin, type Matrice, type Tablou, type Vector } from '../motor/valori'
import { matriceIteratie } from '../natura'
import type { Sursa } from '../surse'
import type { Grila, Invariant, Moment, Text, Vedere, Zerouri } from './fisa'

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

// enuntul de dinaintea primului pas, cand algoritmul inlocuieste matricea A pas cu pas
const neschimbata = (A: string): Text => ({ ro: `Niciun pas nu s-a încheiat: matricea curentă este chiar ${A}.`, en: `No step is complete yet: the current matrix is ${A} itself.` })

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

// A_(c+1) = M_c P_c ... M_1 P_1 A dupa c pasi, refacut din interschimbarile din p si din
// multiplicatorii pastrati in A.
export function invariantEliminare(A: string, sursa: Sursa, p?: string): Invariant {
  const factor = (j: number): string => (p === undefined ? `M_{${j}}` : `M_{${j}} P_{${j}}`)
  return {
    sursa,
    tex: (m) => `${A}_{${m.completi + 1}} = ${sirFactori(factor, m.completi)}${A}`,
    text: ({ completi: c }): Text => {
      if (c === 0) return neschimbata(A)
      const coloane = { ro: cate(c, 'prima coloană', 'primele {0} coloane'), en: cate(c, 'the first column', 'the first {0} columns') }
      return p === undefined
        ? {
            ro: `Matricea curentă este ${A} înmulțită cu ${cate(c, 'prima matrice de eliminare, M_1', 'primele {0} matrice de eliminare, M_1 până la M_{0}')}: are zerouri sub diagonală în ${coloane.ro} (în grilă, acolo stau multiplicatorii). Cu multiplicatorii păstrați, L înmulțită cu matricea curentă dă ${A}, unde L are 1 pe diagonală și multiplicatorii sub ea.`,
            en: `The current matrix is ${A} multiplied by ${cate(c, 'the first elimination matrix, M_1', 'the first {0} elimination matrices, M_1 to M_{0}')}: it has zeros below the diagonal in ${coloane.en} (in the grid, the multipliers sit there). With the stored multipliers, L times the current matrix gives ${A}, where L has ones on the diagonal and the multipliers below it.`,
          }
        : {
            ro: `Matricea curentă se obține din ${A} cu ${cate(c, 'prima interschimbare și prima eliminare', 'primele {0} interschimbări și eliminări, în ordinea lor')}: are zerouri sub diagonală în ${coloane.ro} (în grilă, acolo stau multiplicatorii), iar vectorul ${p} ține interschimbările.`,
            en: `The current matrix comes from ${A} by ${cate(c, 'the first swap and the first elimination', 'the first {0} swaps and eliminations, in their order')}: it has zeros below the diagonal in ${coloane.en} (in the grid, the multipliers sit there), and the vector ${p} holds the swaps.`,
          }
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
      return fataDeCurenta(W, S, c, A0)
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
  return {
    sursa,
    tex: ({ completi: c, final }) => {
      const p = `1\\!:\\!${c}`
      return c === 0 || final ? `${A} = LU` : `${A}(:, ${p}) = L(:, ${p})\\, U(${p}, ${p}), \\quad ${A}(${p}, :) = L(${p}, ${p})\\, U(${p}, :)`
    },
    text: ({ completi: c, final }) => {
      if (c === 0) return { ro: 'Nicio coloană a lui L și nicio linie a lui U nu este încă gata.', en: 'No column of L and no row of U is done yet.' }
      if (final) return { ro: `Toate coloanele lui L și toate liniile lui U sunt gata: ${A} = LU.`, en: `All columns of L and all rows of U are done: ${A} = LU.` }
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
  return {
    sursa,
    tex: (m) => {
      const { n, coloane: c } = L(m)
      return c === 0 || c === n ? `${A} = LL^T` : `${A}(:, 1\\!:\\!${c}) = L(:, 1\\!:\\!${c})\\, L(1\\!:\\!${c}, 1\\!:\\!${c})^T`
    },
    text: (m) => {
      const { n, coloane: c } = L(m)
      if (c === 0) return { ro: 'Nicio coloană a lui L nu este încă gata.', en: 'No column of L is done yet.' }
      if (c === n) return { ro: `Toate coloanele lui L sunt gata: ${A} = LLᵀ.`, en: `All columns of L are done: ${A} = LLᵀ.` }
      return {
        ro: `${cate(c, 'Prima coloană a lui L este gata', 'Primele {0} coloane ale lui L sunt gata')}: în ${cate(c, 'prima coloană', 'primele {0} coloane')}, ${A} este deja egală cu produsul LLᵀ, iar restul lui L se calculează din coloanele următoare.`,
        en: `${cate(c, 'The first column of L is done', 'The first {0} columns of L are done')}: in ${cate(c, 'the first column', 'the first {0} columns')}, ${A} already equals the product LLᵀ, and the rest of L comes from the next columns.`,
      }
    },
    abatere: (m) => {
      const A0 = matrice(m.intrari, A)
      const { S, n, coloane, inBanda } = L(m)
      let ab = 0
      let scara = maxim(A0.d)
      for (let j = 1; j <= coloane; j++)
        for (let i = j; i <= n; i++) {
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

// Cate coloane a trecut pana acum prin reflector pasul k, inainte ca a_kk sa primeasca r_kk. Dupa ce β_k ajunge
// in a_kk, reflectorul rescrie pe rand coloanele k+1, k+2, ..., fiecare de la linia k la m, cate un element pe
// pas al urmei, deci ajunge numarul scrierilor. Scrierea lui β_k se recunoaste in drumul lui A: inainte de ea,
// in a_kk statea a_kk / σ = β_k - 1.
function reflectate(m: Moment, A: string, S: Matrice, beta: Vector, k: number): number {
  if (la(S, k, k) !== beta.d[k - 1]) return 0
  const drum = m.drum(A)
  const kk = (k - 1) * S.n + (k - 1)
  let scrieri = 0
  while (scrieri < drum.length - 1 && drum[drum.length - 2 - scrieri][kk] === la(S, k, k)) scrieri++
  return Math.ceil(scrieri / (S.m - k + 1))
}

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
        // Linia k, a pasului in curs: coloanele trecute prin reflector, iar dupa ce a_kk a primit r_kk, toata.
        const k = m.completi + 1
        const cuReflector = k <= b.n && b.d[k - 1] !== 0
        const intreaga = cuReflector && !pastrate.has(`${k}:${k}`)
        const pana = cuReflector && !intreaga ? k + reflectate(m, A, S, b, k) : k
        return grila(S.m, S.n, (i, j) => {
          if (j < i) return 0
          if (i <= terminate) return i === j && pastrate.has(`${i}:${i}`) ? (t === undefined ? null : m.scalari[t]) : la(S, i, j)
          return i === k && (intreaga || (j > k && j <= pana)) ? la(S, i, j) : null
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
  return {
    sursa,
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
// superior triunghiulara. Din T se citeste doar triunghiul.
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
    for (let j = inainte ? 1 : i; j <= (inainte ? i : M.n); j++) {
      s += la(M, i, j) * y[j - 1]
      modul += Math.abs(la(M, i, j) * y[j - 1])
    }
    ab = Math.max(ab, Math.abs(s - d[i - 1]))
    scara = Math.max(scara, modul)
  }
  return ab / scara
}

const NICIUNA: Text = { ro: 'Nicio necunoscută nu este încă aflată.', en: 'No unknown is found yet.' }
const toateAflate = (x: string): Text => ({ ro: `Toate necunoscutele sunt aflate și verifică toate ecuațiile: ${x} este soluția.`, en: `All unknowns are found and satisfy all equations: ${x} is the solution.` })

// Substitutia inainte, L x = b cu L inferior triunghiulara.
export function invariantInainte(L: string, x: string, b: string, sursa: Sursa): Invariant {
  return {
    sursa,
    tex: ({ completi: c, final }) => {
      const p = `1\\!:\\!${c}`
      return c === 0 || final ? `${L}${x} = ${b}` : `${L}(${p}, ${p})\\, ${x}(${p}) = ${b}(${p})`
    },
    text: ({ completi: c, final }) =>
      c === 0
        ? NICIUNA
        : final
          ? toateAflate(x)
          : {
              ro: `${cate(c, 'Prima necunoscută este aflată și verifică prima ecuație', 'Primele {0} necunoscute sunt aflate și verifică primele {0} ecuații')}; fiecare ecuație următoare aduce o singură necunoscută nouă.`,
              en: `${cate(c, 'The first unknown is found and satisfies the first equation', 'The first {0} unknowns are found and satisfy the first {0} equations')}; each following equation brings one new unknown.`,
            },
    abatere: (m) => abatereSubstitutie(m, L, x, b, true),
  }
}

// Substitutia inapoi, U x = b cu U superior triunghiulara.
export function invariantInapoi(U: string, x: string, b: string, sursa: Sursa): Invariant {
  return {
    sursa,
    tex: ({ completi: c, final }) => {
      // ultimele c pozitii: n - c + 1 : n, adica n : n dupa primul pas
      const p = `${c === 1 ? 'n' : `n\\!-\\!${c - 1}`}\\!:\\!n`
      return c === 0 || final ? `${U}${x} = ${b}` : `${U}(${p},\\, ${p})\\, ${x}(${p}) = ${b}(${p})`
    },
    text: ({ completi: c, final }) =>
      c === 0
        ? NICIUNA
        : final
          ? toateAflate(x)
          : {
              ro: `${cate(c, 'Ultima necunoscută este aflată și verifică ultima ecuație', 'Ultimele {0} necunoscute sunt aflate și verifică ultimele {0} ecuații')}; fiecare ecuație de deasupra aduce o singură necunoscută nouă.`,
              en: `${cate(c, 'The last unknown is found and satisfies the last equation', 'The last {0} unknowns are found and satisfy the last {0} equations')}; each equation above brings one new unknown.`,
            },
    abatere: (m) => abatereSubstitutie(m, U, x, b, false),
  }
}

// Ajutoarele algoritmilor care scriu inversa peste matrice: randurile de verificare si, la o matrice triunghiulara,
// coloanele calculate si invariantul. Ca in factori.ts, citesc doar un `Moment`; nu se importa interpretorul.
import { inDubla, rezolvaExact } from '../motor/exact'
import { diferenta, identitate, produs } from '../motor/numeric'
import { matriceDin, vectorDin, type Matrice } from '../motor/valori'
import { matrice as dinDate, type DateVerificare, type Verificare } from '../motor/verificare'
import type { Sursa } from '../surse'
import { cate, grila, la, matrice } from './factori'
import type { Invariant, Moment, Text, Vedere } from './fisa'

// cea mai mare suma a modulelor de pe o linie
const normaInf = (d: number[], n: number): number => Math.max(...Array.from({ length: d.length / n }, (_, i) => d.slice(i * n, (i + 1) * n).reduce((s, x) => s + Math.abs(x), 0)))

// Distanta pana la inversa exacta a matricei scrise in intrari, calculata coloana cu coloana, fara rotunjiri. Pe o matrice
// singulara rotunjirile pot lasa algoritmul sa ajunga la capat, cu un reziduu mic; atunci randul spune ca nu exista inversa.
// O matrice prea mare pentru calculul exact nu are randul acesta.
function eroareInversei(A: Matrice, X: Matrice, nume: string): Verificare[] {
  const coloane: number[][] = []
  for (let j = 0; j < A.n; j++) {
    const x = rezolvaExact(A, vectorDin(Array.from({ length: A.n }, (_, i) => (i === j ? 1 : 0))))
    if (x.fel === 'necalculata') return []
    if (x.fel === 'singulara') {
      const text = { ro: `${nume} este singulară: matricea scrisă în intrări nu are inversă, deci nu există una față de care să se măsoare eroarea lui X`, en: `${nume} is singular: the matrix written in the inputs has no inverse, so there is none against which to measure the error of X` }
      return [{ text, fel: 'eroare', valoare: Number.NaN, solutii: 'niciuna' }]
    }
    coloane.push(x.numaratori.map((p) => inDubla(p, x.numitor)))
  }
  const exacta = matriceDin(coloane.map((_, i) => coloane.map((c) => c[i])))
  const raport = `‖X - ${nume}⁻¹‖∞ / ‖${nume}⁻¹‖∞`
  return [{ text: { ro: `${raport}, eroarea față de inversa exactă a matricei scrise în intrări`, en: `${raport}, the error against the exact inverse of the matrix written in the inputs` }, fel: 'eroare', valoare: normaInf(diferenta(X, exacta), A.n) / normaInf(exacta.d, A.n) }]
}

// Inversa X, scrisa peste matricea `nume`: cat de departe de I sunt produsele lor, in amandoua ordinile, si, alaturi, eroarea
// lui X. Diferenta de la I se raporteaza la ‖A‖ ‖X‖, pentru ca rotunjirile din produs cresc odata cu ele, oricat de bun ar fi
// algoritmul. Raportata la termenii fiecarui element, ca la o matrice triunghiulara, ar fi mare si la o rulare buna: un element
// al lui X care este 0 in calcul exact poate iesi din rotunjiri, iar diferenta de langa el este atunci cat termenii
// (A = [3 2 1; 1 -1 0; 0 -1 0]). De aceea, cand liniile lui A au marimi foarte diferite, un element gresit poate trece.
export function verificaInversa(d: DateVerificare, nume: string): Verificare[] {
  const [A, X] = [dinDate(d, nume, 'intrari'), dinDate(d, nume, 'stare')]
  const rand = (produsul: string, P: Matrice): Verificare => {
    const raport = `‖${produsul} - I‖∞ / (‖${nume}‖∞ ‖X‖∞)`
    return { text: { ro: `${raport}, cu X inversa calculată`, en: `${raport}, with X the computed inverse` }, fel: 'reziduu', valoare: normaInf(diferenta(P, identitate(A.n)), A.n) / (normaInf(A.d, A.n) * normaInf(X.d, A.n)) }
  }
  return [rand(`${nume}X`, produs(A, X)), rand(`X${nume}`, produs(X, A)), ...eroareInversei(A, X, nume)]
}

// La fel, pentru o matrice triunghiulara. Fiecare coloana a lui X vine dintr-o substitutie, care greseste fiecare ecuatie cu putin
// fata de termenii ei, deci diferenta de la I se raporteaza, la fiecare element, la termenii care il dau: un element gresit se vede
// si cand altele sunt mult mai mari.
export function verificaInversaTriunghiulara(d: DateVerificare, nume: string): Verificare[] {
  const [T, X] = [dinDate(d, nume, 'intrari'), dinDate(d, nume, 'stare')]
  let valoare = 0
  for (let i = 1; i <= T.n; i++)
    for (let j = 1; j <= T.n; j++) {
      const termeni = Array.from({ length: T.n }, (_, k) => la(T, i, k + 1) * la(X, k + 1, j))
      const marime = termeni.reduce((s, x) => s + Math.abs(x), 0)
      valoare = Math.max(valoare, Math.abs(termeni.reduce((s, x) => s + x, i === j ? -1 : 0)) / (marime || 1))
    }
  const text = {
    ro: `${nume}X față de I, cu X inversa calculată; cel mai mare raport dintre diferența de la un element și suma modulelor termenilor lui`,
    en: `${nume}X against I, with X the computed inverse; the largest ratio of the difference at an entry to the sum of the absolute values of its terms`,
  }
  return [{ text, fel: 'reziduu', valoare }, ...eroareInversei(T, X, nume)]
}

// ---------------------------------------------------------------- inversa unei matrice triunghiulare

// Inversa X a lui T, scrisa peste ea coloana cu coloana; `jos`: T este inferior triunghiulara, iar coloanele se iau de
// la prima la ultima, altfel este superior triunghiulara, iar coloanele se iau de la ultima la prima.

const esteTriunghiulara = (T: string, jos: boolean): Text => (jos ? { ro: `${T} este inferior triunghiulară`, en: `${T} is lower triangular` } : { ro: `${T} este superior triunghiulară`, en: `${T} is upper triangular` })

export const coloaneInversa = (T: string, jos: boolean): Vedere => ({
  nume: 'X',
  text: { ro: `dacă ${esteTriunghiulara(T, jos).ro}, elementele calculate ale inversei ei; la final, ${T}X = I`, en: `if ${esteTriunghiulara(T, jos).en}, the computed entries of its inverse; at the end, ${T}X = I` },
  // fiecare celula se scrie o singura data, cu elementul ei din X
  calcul: (m) => {
    const S = matrice(m.stare, T)
    const scrise = m.scrise(T)
    return grila(S.m, S.n, (i, j) => ((jos ? i < j : i > j) ? 0 : scrise.has(`${i}:${j}`) ? la(S, i, j) : null))
  },
})

export function invariantInversa(T: string, jos: boolean, sursa: Sursa): Invariant {
  const t = T.toLowerCase()
  const forma = esteTriunghiulara(T, jos)
  const ordinul = (m: Moment): number => matrice(m.intrari, T).n
  return {
    sursa,
    seMentine: jos
      ? {
          text: {
            ro: `Pasul j află coloana j a lui X, adică soluția sistemului ${T} x_j = e_j. Cu ${T} inferior triunghiulară și cu ${t}_ii ≠ 0 pentru i < j (pașii de dinainte au împărțit la ele), primele j − 1 ecuații dau 0 pentru componentele de deasupra diagonalei. Ecuația j devine ${t}_jj x_jj = 1 și îl dă pe x_jj (instrucțiunea ${t}_jj ← x_jj = 1 / ${t}_jj), apoi fiecare ecuație i > j, cu termenul liber 0, îl dă pe x_ij din elementele x_kj cu j ≤ k < i, aflate deja (împărțirile cer ${t}_jj ≠ 0 și ${t}_ii ≠ 0). Elementele ${t}_ik citite, cu j ≤ k ≤ i, sunt încă ale lui ${T}: s-a scris doar peste primele j − 1 coloane și, în coloana j, deasupra liniei i. Coloanele aflate înainte nu se mai schimbă, deci egalitatea ține în primele j coloane.`,
            en: `Step j finds column j of X, that is the solution of the system ${T} x_j = e_j. With ${T} lower triangular and with ${t}_ii ≠ 0 for i < j (the earlier steps have divided by them), the first j − 1 equations give 0 for the components above the diagonal. Equation j becomes ${t}_jj x_jj = 1 and gives x_jj (the instruction ${t}_jj ← x_jj = 1 / ${t}_jj), then every equation i > j, with the right-hand side 0, gives x_ij from the entries x_kj with j ≤ k < i, already found (the divisions need ${t}_jj ≠ 0 and ${t}_ii ≠ 0). The entries ${t}_ik that are read, with j ≤ k ≤ i, are still those of ${T}: only the first j − 1 columns have been overwritten and, in column j, the part above row i. The columns found before no longer change, so the equality holds in the first j columns.`,
          },
          formula: `${t}_{jj} x_{jj} = 1, \\qquad \\sum_{k=j}^{i} ${t}_{ik} x_{kj} = 0 \\quad (i > j)`,
        }
      : {
          text: {
            ro: `Pasul j, de la n spre 1, află coloana j a lui X, adică soluția sistemului ${T} x_j = e_j. Cu ${T} superior triunghiulară și cu ${t}_ii ≠ 0 pentru i > j (pașii de dinainte au împărțit la ele), ultimele n − j ecuații dau 0 pentru componentele de sub diagonală. Ecuația j devine ${t}_jj x_jj = 1 și îl dă pe x_jj (instrucțiunea ${t}_jj ← x_jj = 1 / ${t}_jj), apoi, de jos în sus, fiecare ecuație i < j, cu termenul liber 0, îl dă pe x_ij din elementele x_kj cu i < k ≤ j, aflate deja (împărțirile cer ${t}_jj ≠ 0 și ${t}_ii ≠ 0). Elementele ${t}_ik citite, cu i ≤ k ≤ j, sunt încă ale lui ${T}: s-a scris doar peste ultimele n − j coloane și, în coloana j, sub linia i. Coloanele aflate înainte nu se mai schimbă, deci egalitatea ține în ultimele n − j + 1 coloane.`,
            en: `Step j, from n down to 1, finds column j of X, that is the solution of the system ${T} x_j = e_j. With ${T} upper triangular and with ${t}_ii ≠ 0 for i > j (the earlier steps have divided by them), the last n − j equations give 0 for the components below the diagonal. Equation j becomes ${t}_jj x_jj = 1 and gives x_jj (the instruction ${t}_jj ← x_jj = 1 / ${t}_jj), then, from the bottom up, every equation i < j, with the right-hand side 0, gives x_ij from the entries x_kj with i < k ≤ j, already found (the divisions need ${t}_jj ≠ 0 and ${t}_ii ≠ 0). The entries ${t}_ik that are read, with i ≤ k ≤ j, are still those of ${T}: only the last n − j columns have been overwritten and, in column j, the part below row i. The columns found before no longer change, so the equality holds in the last n − j + 1 columns.`,
          },
          formula: `${t}_{jj} x_{jj} = 1, \\qquad \\sum_{k=i}^{j} ${t}_{ik} x_{kj} = 0 \\quad (i < j)`,
        },
    tex: (m) => {
      const c = m.completi
      const coloane = jos ? (c === 1 ? '1' : `1\\!:\\!${c}`) : c === 1 ? 'n' : `n\\!-\\!${c - 1}\\!:\\!n`
      return c === 0 || c === ordinul(m) ? `${T}X = I_n` : `${T}\\, X(:, ${coloane}) = I_n(:, ${coloane})`
    },
    text: (m) => {
      const c = m.completi
      const raman = ordinul(m) - c
      if (c === 0) return { ro: `Nicio coloană a inversei nu este încă gata: ${T}X = I este egalitatea pe care o construiește bucla.`, en: `No column of the inverse is done yet: ${T}X = I is the equality that the loop builds.` }
      if (raman === 0) return { ro: `Toate coloanele inversei sunt gata: dacă ${forma.ro}, ${T}X = I.`, en: `All columns of the inverse are done: if ${forma.en}, ${T}X = I.` }
      const cap = jos ? { una: 'prima', multe: 'primele', en: 'first', restul: 'Ultima', restulEn: 'last' } : { una: 'ultima', multe: 'ultimele', en: 'last', restul: 'Prima', restulEn: 'first' }
      const mare = (x: string) => `${x[0].toUpperCase()}${x.slice(1)}`
      return {
        ro: `${cate(c, `${mare(cap.una)} coloană a inversei este gata: dacă ${forma.ro}, ${T} înmulțită cu ea dă ${cap.una} coloană a matricei unitate`, `${mare(cap.multe)} {0} coloane ale inversei sunt gata: dacă ${forma.ro}, ${T} înmulțită cu ele dă ${cap.multe} {0} coloane ale matricei unitate`)}. ${cate(raman, `${cap.restul} coloană a grilei este încă cea a lui ${T}.`, `Celelalte coloane ale grilei sunt încă ale lui ${T}.`)}`,
        en: `${cate(c, `The ${cap.en} column of the inverse is done: if ${forma.en}, ${T} times it gives the ${cap.en} column of the identity matrix`, `The ${cap.en} {0} columns of the inverse are done: if ${forma.en}, ${T} times them gives the ${cap.en} {0} columns of the identity matrix`)}. ${cate(raman, `The ${cap.restulEn} column of the grid is still that of ${T}.`, `The other columns of the grid are still those of ${T}.`)}`,
      }
    },
    // coloanele gata, inmultite cu toata matricea de la intrare, si cele peste care nu s-a scris inca; T se citeste intreaga, deci
    // o matrice care nu este triunghiulara se vede
    abatere: (m) => {
      const [M, S] = [matrice(m.intrari, T), matrice(m.stare, T)]
      let ab = 0
      let scara = 1
      for (let j = 1; j <= M.n; j++) {
        const gata = jos ? j <= m.completi : j > M.n - m.completi
        for (let i = 1; i <= M.n; i++) {
          if (!gata) {
            ab = Math.max(ab, Math.abs(la(S, i, j) - la(M, i, j)))
            continue
          }
          let s = i === j ? -1 : 0
          let modul = 0
          for (let k = 1; k <= M.n; k++) {
            s += la(M, i, k) * la(S, k, j)
            modul += Math.abs(la(M, i, k) * la(S, k, j))
          }
          ab = Math.max(ab, Math.abs(s))
          scara = Math.max(scara, modul)
        }
      }
      return ab / scara
    },
  }
}

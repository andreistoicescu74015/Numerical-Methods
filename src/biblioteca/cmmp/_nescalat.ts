// Ce impart fisele care tin vectorii Householder nescalati intr-un tablou U al lor, cate unul pe coloana, cu β_k = ‖u_k‖²/2
// separat (TORT, CMMP, ORTHT_H): reflectorul pasului, Q, abaterea invariantului, verificarea. Cu β_k = 0, U_k = I.
import { diferenta, identitate, normaMax, produs, reflector, transpusa } from '../../motor/numeric'
import { vectorDin, type Matrice, type Tablou } from '../../motor/valori'
import { reziduu, scara, type DateVerificare, type Verificare } from '../../motor/verificare'
import { grila, la, matrice, vector } from '../factori'
import type { Moment, Text, Vedere } from '../fisa'

// U_k de ordinul dat: cel al lui U, sau numarul de linii al matricei pe care se aplica, cand ea nu are forma ceruta
function reflectorul({ stare }: Pick<Moment, 'stare'>, k: number, ordin = matrice(stare, 'U').m): Matrice {
  const U = matrice(stare, 'U')
  return reflector(vectorDin(Array.from({ length: ordin }, (_, i) => (i < U.m ? la(U, i + 1, k) : 0))), vector(stare, 'β').d[k - 1])
}

// Reflectorul pasului curent ca matrice; null pana cand β_k este calculat si cand pasul se sare (β_k = 0).
export const reflectorulPasului: Vedere = {
  nume: 'U_k',
  text: {
    ro: 'matricea I − u_k u_kᵀ/β_k, cu u_k din coloana k a lui U; algoritmul nu o formează, o aplică prin u_k și β_k',
    en: 'the matrix I − u_k u_kᵀ/β_k, with u_k from column k of U; the algorithm never forms it, it applies it through u_k and β_k',
  },
  calcul: (m) => (m.scalari.k !== undefined && m.stare.β && vector(m.stare, 'β').d[m.scalari.k - 1] ? reflectorul(m, m.scalari.k) : null),
}

// Elementele terminate ale lui R, calculata peste tabloul A in min(m − 1, n) pasi: linia i nu se mai schimba dupa pasul i,
// iar cand pasii s-au incheiat sunt terminate toate. Din linia pasului in curs, doar ce s-a scris in el. Sub diagonala, o
// coloana terminata arata ce a ramas in tablou, ca R sa fie aceeasi cu cea verificata la sfarsit.
export const factorR = (A: string): Vedere => ({
  nume: 'R',
  text: { ro: 'elementele calculate ale lui R', en: 'the computed entries of R' },
  calcul: (m) => {
    const S = matrice(m.stare, A)
    const gata = m.completi === Math.min(S.m - 1, S.n) ? S.m : m.completi
    const inPas = m.scriseInPas(A)
    return grila(S.m, S.n, (i, j) => (j < i ? (j <= m.completi ? la(S, i, j) : 0) : i <= gata || (i === m.completi + 1 && inPas.has(`${i}:${j}`)) ? la(S, i, j) : null))
  },
})

// Q = U_1 ··· U_k din vectorii calculati pana acum
export const factorulQ = (m: Pick<Moment, 'stare'>, ordin: number): Matrice => vector(m.stare, 'β').d.reduce((Q, _, k) => produs(Q, reflectorul(m, k + 1, ordin)), identitate(ordin))
// `A`: matricea de la intrare, pentru textul lui Q cat timp reflectorii se calculeaza; `text`: cand ei exista deja toti
export const factorQ = (A: string, text: Text = { ro: `Q = U₁ ⋯ U_k, reconstruit din U și β: ${A} = QR la final`, en: `Q = U₁ ⋯ U_k, rebuilt from U and β: ${A} = QR at the end` }): Vedere => ({
  nume: 'Q',
  text,
  calcul: (m) => (m.stare.β ? factorulQ(m, matrice(m.intrari, A).m) : null),
})

// cel mai mare element in modul din pozitiile alese, fata de cel mai mare element al matricei de la intrare
export const fataDe = (A: Matrice, A0: Matrice, ales: (i: number, j: number) => boolean): number => normaMax(A.d.filter((_, q) => ales(Math.floor(q / A.n) + 1, (q % A.n) + 1))) / scara(A0.d)

// Cat difera `curent`, o matrice sau un vector, de `initial` inmultit la stanga cu matricele primilor c pasi, fata de cel mai
// mare element al lui `initial`. La o matrice se uita si sub diagonala primelor c coloane, unde trebuie sa fie zerouri: un
// pas sarit are matricea unitate, deci produsul singur nu l-ar arata.
export function abatereProdus(c: number, matricea: (k: number) => Matrice, initial: Tablou, curent: Tablou): number {
  const coloane = (t: Tablou): Matrice => (t.tip === 'matrice' ? t : { tip: 'matrice', m: t.n, n: 1, d: t.d })
  let W = coloane(initial)
  for (let k = 1; k <= c; k++) W = produs(matricea(k), W)
  const sub = curent.tip === 'matrice' ? fataDe(curent, coloane(initial), (i, j) => i > j && j <= c) : 0
  return Math.max(normaMax(diferenta(W, coloane(curent))) / scara(initial.d), sub)
}
export const abatereReflectori = (m: Moment, initial: Tablou, curent: Tablou): number => abatereProdus(m.completi, (k) => reflectorul(m, k, initial.tip === 'matrice' ? initial.m : initial.n), initial, curent)

// A = QR si Q ortogonala, cu R = tabloul A de la sfarsit, asa cum l-a lasat algoritmul
export const verificaProdus = (A: string, A0: Matrice, Q: Matrice, R: Matrice): Verificare[] => [
  reziduu({ ro: `QR față de ${A}`, en: `QR against ${A}` }, produs(Q, R), A0),
  reziduu({ ro: 'QᵀQ față de I', en: 'QᵀQ against I' }, produs(transpusa(Q), Q), identitate(Q.m)),
]
export const verificaReflectori = (d: DateVerificare, A: string, R = A): Verificare[] =>
  verificaProdus(A, matrice(d.intrari, A), factorulQ(d, matrice(d.intrari, A).m), matrice(d.stare, R))

// R este la sfarsit superior triunghiulara: A = QR tine si cand un pas este sarit, cu U_k = I, desi nu a anulat nimic
export const subDiagonala = (d: DateVerificare, A: string): Verificare => ({
  text: { ro: `elementele lui R de sub diagonală față de ${A}`, en: `the entries of R below the diagonal against ${A}` },
  fel: 'reziduu',
  valoare: fataDe(matrice(d.stare, A), matrice(d.intrari, A), (i, j) => i > j),
})

// Flopii lui TORT pe o matrice m × n, cand niciun pas nu se sare: la pasul k, 2(m − k + 1) pentru σ, 2 pentru u_kk si β_k
// si 4(m − k + 1) pentru fiecare coloana j > k. Pentru m > n suma este 2mn² − 2n³/3 + n² + 5n/3.
export function flopiTORT(m: number, n: number): number {
  let s = 0
  for (let k = 1; k <= Math.min(m - 1, n); k++) s += 2 * (m - k + 1) * (1 + 2 * (n - k)) + 2
  return s
}

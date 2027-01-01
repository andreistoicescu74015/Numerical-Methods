// Verificarile numerice de dupa rulare: identitatile pe care le promite fiecare algoritm din
// curs (LU = A, LL^T = A, QR = A, Ax = b...), calculate independent de urma, cu eroarea raportata
// la marimea datelor. Un reziduu sub 1e-9 spune ca identitatea e satisfacuta pana la rotunjiri;
// pentru Ax = b nu spune cat de precis e x, care depinde si de conditionarea lui A. Identitatile
// unui algoritm sunt in inregistrarea lui din biblioteca (campul `verifica`); aici sunt ajutoarele
// cu care se scriu si verificarile pe care le impart mai multi algoritmi.
import type { Algoritm } from '../biblioteca/tipuri'
import type { Intrari } from './interpretor'
import { eroareRelativa, rezolvaExact } from './exact'
import type { Limba } from './mesaje'
import { diferenta, identitate, matvec, norma2, normaMax, produs, reflector, rezolva, superior, transpusa } from './numeric'
import { citeste, matriceDin, vectorDin, vectorNou, type Matrice, type Tablou, type Vector } from './valori'

export interface Verificare {
  text: Record<Limba, string>
  // 'reziduu': ce promite algoritmul pe orice intrare cu natura ceruta; trebuie sa fie sub prag (PRAG,
  // daca nu e dat altul). 'eroare': distanta pana la raspunsul adevarat, care depinde si de conditionarea
  // problemei, deci nu arata o greseala a algoritmului. 'valoare': doar de aratat
  fel: 'reziduu' | 'eroare' | 'valoare'
  // NaN la 'eroare': nu exista un singur raspuns fata de care sa se masoare; `solutii` spune cate are sistemul
  valoare: number
  solutii?: 'multe' | 'niciuna'
  // la 'eroare': cat permite problema (κ(A) ori precizia aritmeticii), cand se stie
  prag?: number
  // o valoare de aratat cu toate cifrele (λ, μ), ca sa se poata compara cu tabelele din carte
  precis?: boolean
}

export const PRAG = 1e-9

// ce primeste un verificator: intrarile rularii si starea de la sfarsitul ei
export interface DateVerificare {
  intrari: Record<string, Tablou | number>
  stare: Record<string, Tablou>
  scalari: Record<string, number>
  // cifrele semnificative la care rularea a rotunjit fiecare operatie; lipsa: dubla precizie
  cifre?: number
}

export type Verificator = (d: DateVerificare) => Verificare[]

export function matrice(d: DateVerificare, nume: string, deUnde: 'intrari' | 'stare'): Matrice {
  const v = d[deUnde][nume]
  if (typeof v !== 'object' || v.tip !== 'matrice') throw new Error(`${nume} nu este matrice`)
  return v
}

export function vector(d: DateVerificare, nume: string, deUnde: 'intrari' | 'stare'): Vector {
  const v = d[deUnde][nume]
  if (typeof v !== 'object' || v.tip !== 'vector') throw new Error(`${nume} nu este vector`)
  return v
}

// marimea la care se raporteaza un reziduu: cel mai mare element in modul, sau 1 cand toate sunt 0. Fara alta margine de
// jos, ca aceeasi matrice inmultita cu 10⁻¹⁰ sa aiba acelasi reziduu.
export const scara = (d: number[]): number => normaMax(d) || 1

// `marime`: a datelor, cand `asteptat` se calculeaza din ele si poate fi mult mai mic, dupa o anulare
export function reziduu(text: Record<Limba, string>, obtinut: Matrice | Vector, asteptat: Matrice | Vector, marime = scara(asteptat.d)): Verificare {
  return { text, fel: 'reziduu', valoare: normaMax(diferenta(obtinut, asteptat)) / marime }
}

// reziduul relativ, ca eroarea lui x sa fie cel mult κ(A) ori el (teorema de conditionare din curs)
export const sistem = (A: Matrice, x: Vector, b: Vector, nume = 'A'): Verificare => ({
  text: { ro: `‖b - ${nume}x‖∞ / ‖b‖∞`, en: `‖b - ${nume}x‖∞ / ‖b‖∞` },
  fel: 'reziduu',
  valoare: normaMax(diferenta(b, matvec(A, x))) / (normaMax(b.d) || 1),
})

// Distanta de la x la solutia lui Ax = b, calculata fara rotunjiri: o solutie calculata tot prin eliminare ar fi gresita
// la fel ca x cand A este rau conditionata, iar eroarea ar iesi 0. Sistemul este cel cu numerele scrise in intrari (0.1
// este 1/10), pe care le vede studentul, nu cel cu vecinele lor din dubla precizie. Cand A este singulara, nu exista o
// solutie fata de care sa se masoare, iar randul o spune. Pentru un sistem prea mare sau care nu este patrat nu este
// niciun rand. Norma este cea a reziduului de langa el, ca eroarea sa fie cel mult de κ(A) ori reziduul. `nume` este al
// matricei sistemului.
function randEroare(A: Matrice, x: Vector, b: Vector, norma: '∞' | '2', nume = 'A'): Verificare[] {
  const exact = rezolvaExact(A, b)
  if (exact.fel === 'necalculata') return []
  if (exact.fel === 'solutie') {
    const raport = norma === '∞' ? '‖x - x*‖∞ / ‖x*‖∞' : '‖x - x*‖ / ‖x*‖'
    return [{ text: { ro: `${raport}, eroarea față de x*, soluția exactă a sistemului cu numerele scrise în intrări`, en: `${raport}, the error against x*, the exact solution of the system with the numbers written in the inputs` }, fel: 'eroare', valoare: eroareRelativa(x.d, exact, norma === '∞' ? normaMax : norma2) }]
  }
  const text = exact.compatibil
    ? { ro: `${nume} este singulară: sistemul cu numerele scrise în intrări are o infinitate de soluții, deci nu există una singură față de care să se măsoare eroarea lui x`, en: `${nume} is singular: the system with the numbers written in the inputs has infinitely many solutions, so there is no single one against which to measure the error of x` }
    : { ro: `${nume} este singulară: sistemul cu numerele scrise în intrări nu are nicio soluție, deci nu există una față de care să se măsoare eroarea lui x`, en: `${nume} is singular: the system with the numbers written in the inputs has no solution, so there is none against which to measure the error of x` }
  return [{ text, fel: 'eroare', valoare: Number.NaN, solutii: exact.compatibil ? 'multe' : 'niciuna' }]
}

// Pentru un algoritm care rezolva direct sistemul cu matricea `nume`: reziduul si, langa el, eroarea lui x. Amandoua sunt
// ale sistemului scris in intrari, cu toate elementele matricei. Substitutia nu le citeste pe cele din afara triunghiului
// sau a benzii: cand unul nu este 0, x este solutia altui sistem, iar cele doua randuri o arata.
export function rezolvareDirecta(d: DateVerificare, nume = 'A'): Verificare[] {
  const [A, x, b] = [matrice(d, nume, 'intrari'), vector(d, 'x', 'stare'), vector(d, 'b', 'intrari')]
  return [sistem(A, x, b, nume), ...randEroare(A, x, b, '∞', nume)]
}

// Valoarea proprie de modul maxim, prin iteratiile metodei puterii pornite dintr-un vector fara
// legatura cu cel al utilizatorului; null cand sirul nu se stabilizeaza (fara valoare dominanta).
export function valoareDominanta(A: Matrice): number | null {
  const n = A.n
  // catul Rayleigh al lui y, care are norma 1, si reziduul ‖Ay - λy‖
  const masoara = (y: Vector): [number, number] => {
    const Ay = matvec(A, y)
    const lambda = y.d.reduce((s, x, i) => s + x * Ay.d[i], 0)
    return [lambda, norma2(Ay.d.map((x, i) => x - lambda * y.d[i]))]
  }
  // Niciun vector propriu la stanga al unei matrice cu numere rationale nu este perpendicular pe aceasta pornire, ale carei
  // componente sunt puteri ale lui e cu exponenti rationali diferiti. Partea ei pe vectorul dominant poate fi insa prea mica
  // pentru a se vedea: cand valorile proprii sunt foarte rau conditionate (s-a vazut doar la matrice cu elemente de cel putin
  // 10⁵), sirul se poate opri la vectorul alteia, iar referinta este atunci acea valoare
  let y = vectorDin(Array.from({ length: n }, (_, i) => Math.exp((i + 1) / (n + 1))))
  let mutare = Infinity
  for (let k = 0; k < 5000; k++) {
    const z = matvec(A, y)
    const nz = norma2(z.d)
    if (nz === 0) return 0
    const nou = vectorDin(z.d.map((x) => x / nz))
    const semn = nou.d.reduce((s, x, i) => s + x * y.d[i], 0) < 0 ? -1 : 1
    mutare = normaMax(nou.d.map((x, i) => x - semn * y.d[i]))
    y = nou
    if (k > 20 && mutare <= 1e-13) break
  }
  if (mutare > 1e-10) return null
  let [lambda, rest] = masoara(y)
  // metoda puterii lasa in λ o eroare de ordinul lui √tol; cateva iteratii inverse cu deplasarea
  // Rayleigh (algoritmul MPI) o aduc la precizia masinii, ca referinta sa fie mai buna decat λ-ul
  // verificat. Cand valorile proprii sunt foarte rau conditionate, rotunjirile le pot duce insa departe de λ, pana la un numar
  // care nu este valoare proprie, deci ramane iteratul cu cel mai mic reziduu
  let referinta = lambda
  for (let k = 0; k < 8; k++) {
    const mu = lambda
    const B = matriceDin(Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? mu : 0) - A.d[i * n + j])))
    const z = rezolva(B, y)
    if (!z) break
    const nz = norma2(z.d)
    if (!Number.isFinite(nz) || nz === 0) break
    y = vectorDin(z.d.map((x) => x / nz))
    const [nou, restNou] = masoara(y)
    if (!Number.isFinite(nou)) break
    if (restNou < rest) [referinta, rest] = [nou, restNou]
    const gata = Math.abs(nou - lambda) <= 1e-15 * Math.max(1, Math.abs(nou))
    lambda = nou
    if (gata) break
  }
  return referinta
}

// Metodele iterative promit doar testul de oprire. Langa el se arata numarul de iteratii si, pentru o matrice patrata,
// eroarea fata de solutia exacta: reziduul mic nu e totuna cu eroarea mica.
export function iterativ(d: DateVerificare): Verificare[] {
  const A = matrice(d, 'A', 'intrari')
  const b = vector(d, 'b', 'intrari')
  const x = vector(d, 'x', 'stare')
  const tol = typeof d.intrari.tol === 'number' ? d.intrari.tol : PRAG
  return [
    { text: { ro: '‖Ax - b‖ / ‖b‖ la oprire, recalculat, față de tol', en: '‖Ax - b‖ / ‖b‖ at the stop, recomputed, against tol' }, fel: 'reziduu', valoare: norma2(diferenta(matvec(A, x), b)) / norma2(b.d), prag: tol },
    { text: { ro: 'treceri făcute (k)', en: 'sweeps done (k)' }, fel: 'valoare', valoare: d.scalari.k ?? Number.NaN },
    ...randEroare(A, x, b, '2'),
  ]
}

export function liniiDin(M: Matrice): number[][] {
  return Array.from({ length: M.m }, (_, i) => M.d.slice(i * M.n, (i + 1) * M.n))
}

// Q = U_1 ··· U_s, cu vectorii Householder asa cum ii lasa Algoritmul QR: u_k are zerouri pana la
// k, β_k pe pozitia k si, sub ea, ce a ramas in coloana k a lui A.
export function verificaQR(d: DateVerificare): Verificare[] {
  const A0 = matrice(d, 'A', 'intrari')
  const F = matrice(d, 'A', 'stare')
  const beta = vector(d, 'β', 'stare')
  const R = superior(F, true)
  let Q = identitate(A0.m)
  for (let k = 1; k <= beta.n; k++) {
    const u = vectorNou(A0.m)
    u.d[k - 1] = beta.d[k - 1]
    for (let i = k + 1; i <= A0.m; i++) u.d[i - 1] = citeste(F, i, k)
    Q = produs(Q, reflector(u, beta.d[k - 1]))
  }
  return [
    reziduu({ ro: 'QR față de A', en: 'QR against A' }, produs(Q, R), A0),
    reziduu({ ro: 'QᵀQ față de I', en: 'QᵀQ against I' }, produs(transpusa(Q), Q), identitate(A0.m)),
  ]
}

function dinIntrari(intrari: Intrari): Record<string, Tablou | number> {
  const rez: Record<string, Tablou | number> = {}
  for (const [nume, v] of Object.entries(intrari)) {
    if (typeof v === 'number') rez[nume] = v
    else if (Array.isArray(v[0])) rez[nume] = matriceDin(v as number[][])
    else rez[nume] = vectorDin(v as number[])
  }
  return rez
}

// Pragul reziduurilor cand rularea rotunjeste fiecare operatie la t cifre semnificative: 10^(2-t),
// de zece ori precizia masinii, care pe slide-ul "Reprezentarea numerelor" este de ordinul 10^(1-t).
// Pragul este o alegere a aplicatiei, nu vine din curs.
export const pragCifre = (cifre: number): number => Math.max(PRAG, 10 ** (2 - cifre))

// Verificarile algoritmului `alg`; [] daca starea nu mai are formele asteptate
// (programul a fost editat). Cu `cifre`, pragul fiecarui reziduu este cel putin cel al aritmeticii cu
// atatea cifre: o margine valabila in calcul exact nu poate fi mai stransa decat rotunjirile rularii.
export function verifica(alg: Pick<Algoritm, 'verifica'>, intrari: Intrari, stare: Record<string, Tablou>, scalari: Record<string, number>, cifre?: number): Verificare[] {
  try {
    const rez = alg.verifica({ intrari: dinIntrari(intrari), stare, scalari, cifre })
    return cifre ? rez.map((x) => (x.fel === 'reziduu' ? { ...x, prag: Math.max(x.prag ?? 0, pragCifre(cifre)) } : x)) : rez
  } catch {
    return []
  }
}

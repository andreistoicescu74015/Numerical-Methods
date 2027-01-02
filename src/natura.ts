// Natura unei intrari: proprietatea pe care algoritmul o cere de la ea (triunghiulara, pozitiv
// definita, sistem compatibil, banda). Butonul "aleator" genereaza valori care o au, iar o
// valoare scrisa de mana care nu o are primeste un avertisment sub campul ei. Fiecare natura sta
// in fisierul ei, src/naturi/<id>.ts, cu verificarea, generatorul si textele ei; aici se aduna si
// se cauta dupa id.
import type { Text } from './biblioteca/tipuri'
import type { CheieText } from './i18n'
import type { Sursa } from './surse'
import { ABATERI_COMUNE, abatere, esteMatrice, esteVector, intregi, judecaRang, latimiBanda, liderSingular, matrice, oarecare, ori, rang, type Abatere, type DefNatura, type Legaturi, type Rnd, type Tip, type Valoare } from './naturi/_comun'

export { esteMatrice, esteVector, rang }
export type { Abatere, DefNatura, Tip, Valoare }

// Id-ul unei naturi pe care un algoritm o poate cere: se verifica pe valorile scrise de mana.
export type Natura = string

// Id-ul a ceea ce genereaza "aleator": o natura, un fel doar de generat (cand e nevoie de mai mult
// decat cere natura, de exemplu o conditie suficienta de convergenta) sau tipul de matrice ales de
// student din meniu.
export type Aleator = string

// Id-ul unui tip de matrice din meniul de langa o matrice, cu definitiile din curs (notatiile din
// cursul I, matricele banda din carte). 'oarecare' nu cere nimic.
export type Structura = string

// Fiecare fisier din src/naturi exporta implicit o natura. Cele cu numele inceput cu "_" tin ce
// impart naturile si nu sunt naturi. Un fisier al carui nume nu este id-ul opreste incarcarea:
// altfel intrarile care il numesc nu l-ar gasi.
const fisiere = import.meta.glob<DefNatura>(['./naturi/*.ts', '!./naturi/_*.ts'], { eager: true, import: 'default' })

export const NATURI: DefNatura[] = Object.entries(fisiere).map(([cale, d]) => {
  if (cale !== `./naturi/${d.id}.ts`) throw new Error(`${cale}: natura are id-ul "${d.id}"`)
  return d
})

const dupaId = new Map(NATURI.map((d) => [d.id, d]))

export const natura = (id: string | undefined): DefNatura | undefined => (id === undefined ? undefined : dupaId.get(id))

// Textele abaterilor date de naturi, dupa cheie: cele comune si cele din fisierul fiecarei naturi.
// Aceeasi cheie cu doua texte opreste incarcarea.
export const TEXTE_ABATERI: Record<string, Text> = { ...ABATERI_COMUNE }
for (const d of NATURI)
  for (const [cheie, text] of Object.entries(d.abateri ?? {})) {
    if (cheie in TEXTE_ABATERI && TEXTE_ABATERI[cheie] !== text) throw new Error(`natura "${d.id}": abaterea "${cheie}" are deja alt text`)
    TEXTE_ABATERI[cheie] = text
  }

// Abaterile de forma, cu care un algoritm nu poate rula: o matrice care trebuie sa fie patrata si
// nu este, si cele pe care o natura le declara in `deForma`.
const DE_FORMA = new Set(['naturaPatrata', ...NATURI.flatMap((d) => d.deForma ?? [])])
export const esteDeForma = (cheie: string): boolean => DE_FORMA.has(cheie)

// Tipurile din meniul de langa o matrice, in ordinea din meniu.
export const STRUCTURI: Structura[] = NATURI.filter((d) => d.meniu)
  .sort((a, b) => a.meniu!.ordine - b.meniu!.ordine || (a.id < b.id ? -1 : 1))
  .map((d) => d.id)

// Raza spectrala, cel mai mare modul al unei valori proprii, din ‖B^k‖^(1/k) pentru k = 2^16:
// B se ridica la patrat de 16 ori, cu normarea dusa separat, ca sa nu iasa din dubla precizie.
export function razaSpectrala(B: number[][]): number {
  const fro = (M: number[][]) => Math.sqrt(M.reduce((s, l) => s + l.reduce((t, x) => t + x * x, 0), 0))
  let n0 = fro(B)
  if (n0 === 0) return 0
  let M = B.map((l) => l.map((x) => x / n0))
  let log = Math.log(n0)
  for (let s = 0; s < 16; s++) {
    const P = ori(M, M)
    const np = fro(P)
    if (np === 0) return 0
    M = P.map((l) => l.map((x) => x / np))
    log = 2 * log + Math.log(np)
  }
  n0 = Math.exp(log / 2 ** 16)
  return n0
}

// Raza cum se scrie: cu trei cifre, iar la mai puțin de o sutime de 1, cu patru, ca numărul să arate de ce parte a lui este.
const cuPatru = (rho: number): number => Number(rho.toPrecision(4))
export const scrieRaza = (rho: number): number => (Math.abs(rho - 1) < 0.01 ? cuPatru(rho) : Number(rho.toPrecision(3)))

// De ce parte a lui 1 este raza: -1 sub, 1 peste, iar 0 când numărul calculat nu o spune. Se judecă numărul scris, ca de la
// același număr să nu se tragă două concluzii. Cel calculat, ‖Bᵏ‖^(1/k) cu k = 2¹⁶, nu este niciodată sub rază, pentru că
// ρᵏ este raza lui Bᵏ, deci cel mult ‖Bᵏ‖: scris sub 1, metoda converge. Peste rază poate fi cu până la 1.5 · 10⁻³, măsurat
// pe blocuri Jordan de ordin 8, deci 1 și 1.001 pot veni și de la o rază de sub 1.
export const fataDeUnu = (rho: number): -1 | 0 | 1 => (cuPatru(rho) < 1 ? -1 : cuPatru(rho) < 1.0015 ? 0 : 1)

// Matricea de iteratie a metodei Jacobi, D⁻¹N = I - D⁻¹A, si a metodei Gauss-Seidel, L⁻¹U, cu
// A = L - U: L este triunghiul inferior cu diagonala, U minus partea de deasupra diagonalei.
export function matriceIteratie(A: number[][], metoda: 'jacobi' | 'gs'): number[][] {
  const n = A.length
  if (metoda === 'jacobi') return A.map((l, i) => l.map((x, j) => (i === j ? 0 : -x / A[i][i])))
  // coloana j a lui L⁻¹U, prin substitutie inainte
  const B = matrice(n, n, () => 0)
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      let s = i < j ? -A[i][j] : 0
      for (let k = 0; k < i; k++) s -= A[i][k] * B[k][j]
      B[i][j] = s / A[i][i]
    }
  return B
}

// Toate naturile pe care le are sigur o valoare cu natura `id`: ea însăși și cele din `implica`, din
// aproape în aproape. `prin` numește naturile dintre `id` și cea găsită, pe unul dintre cele mai scurte
// drumuri (niciuna, când implicația este scrisă la `id`), iar `sursa` este locul ultimei implicații de pe
// drum. O natură cu `patrata` are și natura 'patrata', deci și ce implică ea. O implicație vorbește despre
// valoare, nu despre o anumită intrare: o matrice tridiagonală este bandă, dar cu lățimile ei, nu cu oricare
// două numere r și q.
export function implicate(id: Natura): Map<Natura, { prin: Natura[]; sursa?: Sursa }> {
  const rez = new Map<Natura, { prin: Natura[]; sursa?: Sursa }>([[id, { prin: [] }]])
  // parcurgere în lățime: un Map își dă și cheile adăugate în timp ce este parcurs
  for (const [deLa, { prin }] of rez) {
    for (const i of natura(deLa)?.implica ?? []) if (!rez.has(i.id)) rez.set(i.id, { prin: deLa === id ? [] : [...prin, deLa], sursa: i.sursa })
    if (natura(id)?.patrata && !rez.has('patrata')) rez.set('patrata', { prin: [] })
  }
  return rez
}

// Valoarea are natura `id`. `l` sunt valorile de care depinde verificarea, ca la `incalca`. O valoare de alt
// tip nu o are; o natură fără `incalca` nu se poate verifica, deci întrebarea este o greșeală a celui care o pune.
// La limită răspunsul este nu și pentru o natură, și pentru opusa ei: matricea nu este nici nesingulară, nici singulară.
export function are(id: Natura, v: Valoare, l: Partial<Legaturi> = {}): boolean {
  const d = natura(id)
  if (!d?.incalca) throw new Error(`natura "${id}" nu se poate verifica`)
  const tip: Tip = typeof v === 'number' ? 'scalar' : esteVector(v) ? 'vector' : 'matrice'
  const [cu, ...siCu] = l.cu ?? []
  return d.tip === tip && !incalca(id, v, cu, l.latimi, siCu)
}

// natura cere o matrice patrata
export const estePatrata = (id: Natura | undefined): boolean => {
  const d = natura(id)
  return !!d?.incalca && !!d.patrata
}

// De ce valoarea `v` nu are natura ceruta, sau null daca o are. `cu` este valoarea intrarii de
// care depinde natura (matricea sistemului, vectorul indexat), cand exista, iar `siCu` valorile
// celorlalte intrari de care depinde, cand sunt mai multe; `latimi` sunt latimile [inferioara,
// superioara] ale benzii, pentru naturile de tip banda. O natura judeca doar valori de tipul ei.
export function incalca(id: Natura, v: Valoare, cu?: Valoare, latimi?: [number, number], siCu: (Valoare | undefined)[] = []): Abatere | null {
  const d = natura(id)
  if (!d?.incalca) return null
  const l: Legaturi = { cu: [cu, ...siCu], latimi }
  if (typeof v === 'number') return d.tip === 'scalar' ? d.incalca(v, l) : null
  if (esteVector(v)) return d.tip === 'vector' ? d.incalca(v, l) : null
  if (d.tip !== 'matrice') return null
  if (d.patrata && v.length !== v[0].length) return abatere('naturaPatrata', v.length, v[0].length)
  return d.incalca(v, l)
}

export interface Cerere {
  tip: Tip
  natura?: Aleator
  // dimensiunile valorii curente: [linii, coloane] pentru o matrice, [lungime, 1] pentru un vector
  forma: [number, number]
  // valoarea intrarii de care depinde natura
  cu?: Valoare
  // valorile celorlalte intrari de care depinde natura, cand sunt mai multe
  siCu?: (Valoare | undefined)[]
  // latimile [inferioara, superioara] ale benzii
  latimi?: [number, number]
}

// Un sir pseudoaleator determinist (congruential liniar): aceleasi intrari la fiecare rulare.
export function rndDeterminist(samanta: number): Rnd {
  let s = samanta >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 2 ** 32
  }
}

// O valoare aleatoare, cu intregi mici, care are natura ceruta. Fara natura, cu una de alt tip
// decat intrarea sau cu una fara generator: intregi intre -5 si 5.
export function genereaza(c: Cerere, rnd: Rnd = Math.random): Valoare {
  return dinNatura(natura(c.natura), c, rnd)
}

// O valoare care are doar definiția naturii `id`, fără ce adaugă `genereaza` ca rularea să reușească sau ca
// structura să se vadă: pe ea se încearcă ce merge pe un tip de matrice.
export function oricare(id: Natura, forma: [number, number], rnd: Rnd, l: Partial<Legaturi> = {}): Valoare {
  const d = natura(id)
  if (!d) throw new Error(`natura "${id}" nu există`)
  const [cu, ...siCu] = l.cu ?? []
  return dinNatura(d.oricare ? ({ ...d, genereaza: d.oricare } as DefNatura) : d, { tip: d.tip, forma, cu, siCu, latimi: l.latimi }, rnd)
}

function dinNatura(d: DefNatura | undefined, c: Cerere, rnd: Rnd): Valoare {
  const l: Legaturi = { cu: [c.cu, ...(c.siCu ?? [])], latimi: c.latimi }
  if (c.tip === 'scalar') return d?.tip === 'scalar' && d.genereaza ? d.genereaza({ ...l, forma: [1, 1] }, rnd) : oarecare(rnd)
  if (c.tip === 'vector') {
    const n = Math.max(1, c.forma[0])
    return d?.tip === 'vector' && d.genereaza ? d.genereaza({ ...l, forma: [n, 1] }, rnd) : Array.from({ length: n }, () => oarecare(rnd))
  }
  const m = Math.max(1, c.forma[0])
  const n = d?.tip === 'matrice' && d.patrata ? m : Math.max(1, c.forma[1])
  return d?.tip === 'matrice' && d.genereaza ? d.genereaza({ ...l, forma: [m, n] }, rnd) : matrice(m, n, () => oarecare(rnd))
}

// natura sau tipul cer o matrice patrata
export const cerePatrata = (a: Aleator | undefined): boolean => !!natura(a)?.patrata

// Ce proprietati din curs are o matrice, pentru randul de sub ea: forma (diagonala, triunghiulara,
// tridiagonala, Hessenberg, banda), simetria, ortogonalitatea, dominanta diagonala, rangul,
// submatricele lider, pozitiv definirea, valoarea proprie dominanta si, pentru o metoda iterativa, raza spectrala a matricei de iteratie.
export interface Proprietate {
  cheie: CheieText
  args: (string | number)[]
}

export function proprietati(A: number[][], iteratie?: 'jacobi' | 'gs'): Proprietate[] {
  const p = (cheie: CheieText, ...args: (string | number)[]): Proprietate => ({ cheie, args })
  const m = A.length
  const n = A[0].length
  const { r, sigur } = judecaRang(A)
  if (m !== n) return [m > n && r === n ? p('propColoane') : p(sigur ? 'propRang' : 'propAproapeRang', r)]
  const rez: Proprietate[] = []
  const [jos, sus] = latimiBanda(A)
  if (n > 1) {
    if (jos === 0 && sus === 0) rez.push(p('propDiagonala'))
    else if (n > 2 && sus === 0 && jos === 1) rez.push(p('propBidiagonalaInf'))
    else if (n > 2 && jos === 0 && sus === 1) rez.push(p('propBidiagonalaSup'))
    else if (sus === 0) rez.push(p('propInferior'))
    else if (jos === 0) rez.push(p('propSuperior'))
    // orice matrice 2 x 2 este tridiagonala si Hessenberg; structura de banda se spune de la n = 3
    else if (n > 2 && jos === 1 && sus === 1) rez.push(p('propTridiagonala'))
    // Hessenberg este banda cu o singura diagonala de o parte si toate de cealalta
    else if (n > 2 && jos === 1 && sus === n - 1) rez.push(p('propHessenbergSup'))
    else if (n > 2 && sus === 1 && jos === n - 1) rez.push(p('propHessenbergInf'))
    else if (n > 2 && (jos < n - 1 || sus < n - 1)) rez.push(p('propBanda', jos, sus))
  }
  if (n > 1 && are('triunghiularaUnitate', A)) rez.push(p('propTriunghiularaUnitate'))
  const simetrica = A.every((l, i) => l.every((x, j) => x === A[j][i]))
  if (simetrica && n > 1) rez.push(p('propSimetrica'))
  // la limită, rândul spune că nu se poate hotărî, ca la rang și la pozitiv definire
  const judeca = (id: Natura, da: CheieText, aproape: CheieText) => {
    const a = incalca(id, A)
    if (!a) rez.push(p(da))
    else if (a.laLimita) rez.push(p(aproape))
  }
  judeca('ortogonala', 'propOrtogonala', 'propAproapeOrtogonala')
  if (n > 1 && are('permutare', A)) rez.push(p('propPermutare'))
  if (n > 1 && are('unitatePlusRang1', A)) rez.push(p('propUnitatePlusRang1'))
  judeca('dominanta', 'propDominanta', 'propAproapeDominanta')
  rez.push(r === n ? p('propNesingulara') : sigur ? p('propSingulara', r) : p('propAproapeSingulara'))
  if (n > 1) {
    const a = liderSingular(A)
    rez.push(a ? p(a.laLimita ? 'propAproapeLider' : 'propLiderNu', ...a.args) : p('propLider', n - 1))
  }
  if (simetrica) {
    const a = incalca('spd', A)
    rez.push(a ? p(a.laLimita ? 'propAproapeNedefinita' : 'propNuSpd', ...a.args) : p('propSpd'))
    // una pozitiv definită este și semidefinită
    if (a && !a.laLimita && are('semidefinita', A)) rez.push(p('propSemidefinita'))
  }
  // la zecimale, peste ordinul 12, judecata ar opri pagina o jumătate de secundă sau mai mult, deci rândul tace
  if (n > 1 && (n <= 12 || intregi(A))) judeca('cuValoareDominanta', 'propValoareDominanta', 'propAproapeValoareDominanta')
  if (iteratie && A.every((l, i) => l[i] !== 0)) {
    const rho = scrieRaza(razaSpectrala(matriceIteratie(A, iteratie)))
    rez.push(p(iteratie === 'jacobi' ? 'propRhoJacobi' : 'propRhoGS', rho))
  }
  return rez
}

// Matricele din formulele cursului (A = LU, A = LLᵀ, A = QR, μI − A, D⁻¹N...), calculate din
// starea de la pasul curent si aratate ca grile doar de citit. Pseudocodul ramane cel din curs,
// care scrie factorii peste A; aici se vede ce inseamna celulele lui.
import { zerouriStiute, type Algoritm } from './biblioteca/tipuri'
import { limite } from './invarianti'
import type { Program } from './motor/ast'
import { stareLa, type Intrari, type Rezultat } from './motor/interpretor'
import type { Limba } from './motor/mesaje'
import { identitate, inferior, produs, reflector, rezolva } from './motor/numeric'
import { linii, matriceDin, vectorDin, type Matrice, type Tablou, type Vector } from './motor/valori'
import { moment } from './moment'
import { matriceIteratie } from './natura'

type Text = Record<Limba, string>

export interface Vedere {
  // numele grilei (L, U, Q, R, B, c...)
  nume: string
  text: Text
  tablou: Tablou
  // Elementele "i:j" (de la 1) care nu au inca valoare: se arata goale, nu ca 0. In `tablou` au 0.
  // Lipseste la matricele care au in orice moment toate elementele (U de la eliminare, Q, B...).
  necalculate?: ReadonlySet<string>
}

// ultima limita dintre pasii buclei exterioare de pana la pasul k: cati pasi sunt compleți si unde
// incepe cel in curs
function limita(program: Program, rez: Rezultat, k: number): { complete: number; pas: number } {
  return limite(program, rez).filter((l) => l.pas <= k).at(-1) ?? { complete: 0, pas: 0 }
}

// celulele "i:j" (de la 0) ale matricei A scrise de la pasul `de` pana la pasul k: cu `mult`, doar cele
// scrise ca valori pastrate (multiplicatori, vectori Householder: exact celulele mov din grila), cu
// `mult` false doar celelalte
function scrise(rez: Rezultat, k: number, { mult, de = 0 }: { mult?: boolean; de?: number } = {}): Set<string> {
  const s = new Set<string>()
  for (const p of rez.pasi.slice(de, k + 1)) for (const c of p.celule) if (c.nume === 'A' && c.rol === 'scris' && (mult === undefined || !!c.mult === mult)) s.add(`${c.i - 1}:${(c.j ?? 1) - 1}`)
  return s
}

const matrice = (s: Record<string, Tablou>, nume: string): Matrice | null => (s[nume]?.tip === 'matrice' ? s[nume] : null)
const vector = (s: Record<string, Tablou>, nume: string): Vector | null => (s[nume]?.tip === 'vector' ? s[nume] : null)
const din = (m: number, n: number, f: (i: number, j: number) => number): Matrice => matriceDin(Array.from({ length: m }, (_, i) => Array.from({ length: n }, (_, j) => f(i, j))))
const la = (A: Matrice, i: number, j: number) => A.d[i * A.n + j]
// O matrice m x n in care f da valoarea elementului (i, j) (de la 0), sau null cat nu este calculat:
// acele elemente raman goale. Un zero sau un 1 pe care il da forma factorului (triunghiul celalalt,
// diagonala unitate) este o valoare, nu un gol.
function cuGoluri(m: number, n: number, f: (i: number, j: number) => number | null): { tablou: Matrice; necalculate: Set<string> } {
  const necalculate = new Set<string>()
  const tablou = din(m, n, (i, j) => {
    const v = f(i, j)
    if (v === null) necalculate.add(`${i + 1}:${j + 1}`)
    return v ?? 0
  })
  return { tablou, necalculate }
}

// L din multiplicatorii scrisi pana acum (1 pe diagonala) si matricea curenta fara multiplicatori:
// L A_(k+1) = A la fiecare iesire din bucla (cu 0 in locurile goale), iar la final A_(n) = U.
// Un multiplicator nescris este gol cat pasul coloanei lui nu e complet; dupa el este 0, pentru ca
// algoritmul a sarit linia aceea (in afara benzii). Fara pivotare, zerourile din afara benzii
// (`zerouri`, pozitii "i:j" de la 1) sunt ale lui L de la inceput; cu pivotare, o interschimbare de mai
// tarziu poate aduce acolo un multiplicator.
function eliminare(A: Matrice, mult: Set<string>, complete: number, zerouri?: Set<string>, p?: Vector): Vedere[] {
  const n = A.n
  const { tablou: L, necalculate } = cuGoluri(n, n, (i, j) => {
    if (i <= j) return i === j ? 1 : 0
    if (mult.has(`${i}:${j}`)) return la(A, i, j)
    return j < complete || (!p && zerouri?.has(`${i + 1}:${j + 1}`)) ? 0 : null
  })
  // cu pivotare, coloana j a lui L este m_j permutata de interschimbarile de dupa pasul j (p_k scris)
  if (p) {
    for (let j = 0; j < n - 1; j++) {
      const col = Array.from({ length: n }, (_, i) => (i > j && mult.has(`${i}:${j}`) ? la(A, i, j) : 0))
      for (let k = j + 1; k < n - 1; k++) {
        const pk = p.d[k] - 1
        if (pk >= 0 && pk !== k) [col[k], col[pk]] = [col[pk], col[k]]
      }
      for (let i = j + 1; i < n; i++) L.d[i * n + j] = col[i]
    }
  }
  const U = din(n, n, (i, j) => (mult.has(`${i}:${j}`) ? 0 : la(A, i, j)))
  return [
    {
      nume: 'L',
      text: p
        ? { ro: 'multiplicatorii calculați până acum, cu 1 pe diagonală, permutați de interschimbările de după pasul lor: PA = LU la final', en: 'the multipliers computed so far, with 1 on the diagonal, permuted by the swaps after their step: PA = LU at the end' }
        : { ro: 'multiplicatorii calculați până acum, cu 1 pe diagonală: A = LU la final', en: 'the multipliers computed so far, with 1 on the diagonal: A = LU at the end' },
      tablou: L,
      necalculate,
    },
    {
      nume: 'U',
      text: { ro: 'matricea curentă fără multiplicatori (A_(k+1)); la sfârșit este U', en: 'the current matrix without the multipliers (A_(k+1)); at the end it is U' },
      tablou: U,
    },
  ]
}

// vectorul Householder u_k din coloana k: β_k pe diagonala, A(k+1:m, k) sub ea
function householder(A: Matrice, beta: Vector, k: number): Vector {
  return vectorDin(Array.from({ length: A.m }, (_, i) => (i < k ? 0 : i === k ? beta.d[k] : la(A, i, k))))
}

// Valoarea pe care o avea celula (i, j) (de la 0) a matricei `nume` inainte de ultima ei scriere de
// pana la pasul k, cand acea scriere a pus acolo o componenta a unui vector Householder (eticheta u);
// altfel nimic. SQR tine u_kk = β_k in a_kk cat aplica reflectorul pe b: elementul lui R este cel
// de dinainte, pe care algoritmul il pastreaza in t si il pune la loc.
function subHouseholder(rez: Rezultat, nume: string, i: number, j: number, k: number): number | undefined {
  const aceasta = (c: { nume: string; i: number; j?: number }) => c.nume === nume && c.i - 1 === i && (c.j ?? 1) - 1 === j
  for (let idx = Math.min(k, rez.pasi.length - 1); idx >= 0; idx--) {
    const scrisa = rez.pasi[idx].celule.find((c) => c.rol === 'scris' && aceasta(c))
    if (scrisa) return scrisa.mult && scrisa.litera === 'u' ? rez.pasi[idx].scrieri.find(aceasta)?.vechi : undefined
  }
  return undefined
}

// felul matricelor din formula, ales de inregistrarea algoritmului (campul `vederi`): factorii
// eliminarii fara si cu pivotare, Crout, Cholesky, QR, reflectorul lui RFG, matricea μI − A a
// metodei puterii inverse, matricea de iteratie Jacobi si Gauss-Seidel
export type FelVederi = 'eliminare' | 'eliminarePP' | 'crout' | 'cholesky' | 'qr' | 'reflector' | 'deplasare' | 'jacobi' | 'gs'

export function vederi(alg: Pick<Algoritm, 'vederi' | 'zerouri' | 'fisa'>, program: Program, rez: Rezultat, intrari: Intrari, k: number): Vedere[] {
  const { fisa } = alg
  if (fisa) {
    const x = moment(fisa, program, rez, intrari, k)
    return (fisa.vederi ?? []).flatMap((v) => {
      // o intrare careia i s-a schimbat tipul (A scalar) lasa vederea fara tabloul ei
      try {
        const g = v.calcul(x)
        return g ? [{ nume: v.nume, text: v.text, ...('tablou' in g ? g : { tablou: g }) }] : []
      } catch {
        return []
      }
    })
  }
  const s = stareLa(rez, k)
  const scalari = rez.pasi[k]?.scalari ?? {}
  const { complete: c, pas: inceput } = limita(program, rez, k)
  const fel = alg.vederi
  switch (fel) {
    case 'eliminare': {
      const A = matrice(s, 'A')
      return A ? eliminare(A, scrise(rez, k, { mult: true }), c, zerouriStiute(alg, intrari)?.get('A')) : []
    }
    case 'eliminarePP': {
      const A = matrice(s, 'A')
      const p = vector(s, 'p')
      return A && p ? eliminare(A, scrise(rez, k, { mult: true }), c, undefined, p) : []
    }
    case 'crout': {
      const A = matrice(s, 'A')
      if (!A) return []
      const n = A.n
      // fiecare celula din A se scrie o singura data, cu elementul ei din L sau din U
      const gata = scrise(rez, k)
      const element = (i: number, j: number) => (gata.has(`${i}:${j}`) ? la(A, i, j) : null)
      return [
        { nume: 'L', text: { ro: 'elementele calculate ale lui L (Crout): A = LU', en: 'the computed entries of L (Crout): A = LU' }, ...cuGoluri(n, n, (i, j) => (i < j ? 0 : element(i, j))) },
        { nume: 'U', text: { ro: 'elementele calculate ale lui U, cu 1 pe diagonală', en: 'the computed entries of U, with 1 on the diagonal' }, ...cuGoluri(n, n, (i, j) => (i === j ? 1 : j < i ? 0 : element(i, j))) },
      ]
    }
    case 'cholesky': {
      const A = matrice(s, 'A')
      if (!A) return []
      const n = A.n
      // fiecare celula din triunghiul inferior se scrie o singura data, cu elementul ei din L
      const gata = scrise(rez, k)
      const L = (i: number, j: number) => (i < j ? 0 : gata.has(`${i}:${j}`) ? la(A, i, j) : null)
      return [
        { nume: 'L', text: { ro: 'elementele calculate ale lui L: A = LLᵀ', en: 'the computed entries of L: A = LLᵀ' }, ...cuGoluri(n, n, L) },
        { nume: 'Lᵀ', text: { ro: 'transpusa lui L, al doilea factor', en: 'the transpose of L, the second factor' }, ...cuGoluri(n, n, (i, j) => L(j, i)) },
      ]
    }
    case 'qr': {
      const A = matrice(s, 'A')
      const beta = vector(s, 'β')
      if (!A || !beta) return []
      const { m, n } = A
      // Linia i a lui R este terminata cand pasul i al buclei este complet; dupa ultimul pas (β are
      // cate un element pentru fiecare) sunt terminate toate, si ultima linie a unei matrice patrate
      // sau late, care nu are un pas al ei.
      const terminate = c === beta.n ? m : c
      // Linia pasului in curs se scrie o singura data in el, deci un element al ei este al lui R de cand e
      // scris; componentele lui u_k, scrise in aceeasi coloana, nu sunt ale lui R.
      const inPas = scrise(rez, k, { mult: false, de: inceput })
      const R = cuGoluri(m, n, (i, j) => {
        if (j < i) return 0
        // pe diagonala unei linii terminate poate sta, pentru cateva linii de pseudocod, u_kk in locul lui r_kk
        if (i < terminate) return (i === j ? subHouseholder(rez, 'A', i, j, k) : undefined) ?? la(A, i, j)
        return i === c && inPas.has(`${i}:${j}`) ? la(A, i, j) : null
      })
      // Vectorii Householder scrisi pana acum: un vector exista de cand β_k al lui este nenul. O coloana
      // nula de la diagonala in jos lasa β_k = 0 si nu are reflector (u_k = 0, U_k = I), dar urmatorii da.
      const nU = beta.d.reduce((s, b, j) => (b !== 0 ? j + 1 : s), 0)
      const U = din(m, nU, (i, j) => householder(A, beta, j).d[i])
      let Q = identitate(m)
      for (let j = 0; j < nU; j++) Q = produs(Q, reflector(householder(A, beta, j), beta.d[j]))
      const lista: Vedere[] = [{ nume: 'R', text: { ro: 'elementele calculate ale lui R, triunghiul superior', en: 'the computed entries of R, the upper triangle' }, ...R }]
      if (U.n > 0) lista.push({ nume: 'u', text: { ro: 'vectorii Householder u_k pe coloane: β_k pe diagonală, restul de sub diagonala lui A', en: 'the Householder vectors u_k as columns: β_k on the diagonal, the rest from below the diagonal of A' }, tablou: U })
      lista.push({ nume: 'Q', text: { ro: 'Q = U₁ ⋯ U_k, reconstruit din vectorii Householder: A = QR la final', en: 'Q = U₁ ⋯ U_k, rebuilt from the Householder vectors: A = QR at the end' }, tablou: Q })
      return lista
    }
    case 'reflector': {
      const x = vector(s, 'x')
      const beta = scalari['β']
      const kk = typeof intrari.k === 'number' ? intrari.k : 1
      if (!x || !beta) return []
      const u = vectorDin(x.d.map((v, i) => (i + 1 < kk ? 0 : i + 1 === kk ? beta : v)))
      return [{ nume: 'U', text: { ro: 'U_k = I − uuᵀ/β, reflectorul ca matrice; algoritmul nu îl formează, îl aplică prin u și β', en: 'U_k = I − uuᵀ/β, the reflector as a matrix; the algorithm never forms it, it applies it through u and β' }, tablou: reflector(u, beta) }]
    }
    case 'deplasare': {
      const A = matrice(s, 'A')
      const mu = scalari['μ']
      if (!A || mu === undefined) return []
      return [{ nume: 'μI−A', text: { ro: 'matricea sistemului (μI − A) z = y la iterația curentă, înainte de eliminare', en: 'the matrix of the system (μI − A) z = y at the current iteration, before the elimination' }, tablou: din(A.n, A.n, (i, j) => (i === j ? mu : 0) - la(A, i, j)) }]
    }
    case 'jacobi':
    case 'gs': {
      const A = matrice(s, 'A')
      const b = vector(s, 'b')
      if (!A || !b) return []
      const B = matriceDin(matriceIteratie(linii(A), fel))
      const cc = fel === 'jacobi' ? vectorDin(b.d.map((v, i) => v / la(A, i, i))) : rezolva(inferior(A, true), b)
      const lista: Vedere[] = [
        {
          nume: 'B',
          text: fel === 'jacobi' ? { ro: 'B = D⁻¹N, matricea de iterație: x⁽ᵏ⁺¹⁾ = Bx⁽ᵏ⁾ + c', en: 'B = D⁻¹N, the iteration matrix: x⁽ᵏ⁺¹⁾ = Bx⁽ᵏ⁾ + c' } : { ro: 'B = L⁻¹U, matricea de iterație: x⁽ᵏ⁺¹⁾ = Bx⁽ᵏ⁾ + c', en: 'B = L⁻¹U, the iteration matrix: x⁽ᵏ⁺¹⁾ = Bx⁽ᵏ⁾ + c' },
          tablou: B,
        },
      ]
      if (cc) lista.push({ nume: 'c', text: fel === 'jacobi' ? { ro: 'c = D⁻¹b', en: 'c = D⁻¹b' } : { ro: 'c = L⁻¹b', en: 'c = L⁻¹b' }, tablou: cc })
      return lista
    }
    default:
      return []
  }
}

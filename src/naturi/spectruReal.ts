// Matrice cu toate valorile proprii reale. Că este pătrată spune natura 'patrata', cerută alături; despre o matrice de
// altă formă aici nu se spune nimic.
//
// Verificarea este exactă, fără prag și fără valori proprii calculate. Fie s_k = tr(Aᵏ), suma puterilor k ale valorilor
// proprii, și S matricea n x n cu elementele s_(i+j), i, j = 0 : n-1. Pentru un vector v cu elemente reale,
// vᵀSv = Σ q(λ)², suma peste cele n valori proprii, cu q(x) = v_0 + v_1 x + ... + v_(n-1) xⁿ⁻¹. Cu toate λ reale suma nu
// poate fi negativă, deci S este pozitiv semidefinită. Cu o pereche complexă z și conjugata ei se poate alege un q real
// nul în celelalte valori proprii și egal cu i și -i în cele două, iar suma este negativă. Deci toate valorile proprii
// sunt reale exact când S este pozitiv semidefinită.
//
// Numerele se iau din scrierea lor zecimală, cu care A se înmulțește până ajunge întreagă: 0.1 nu are o scriere binară
// finită, iar la o valoare proprie care se repetă rotunjirea lui ar face din două rădăcini egale o pereche complexă.
import { abatere, matrice, oarecare, pana, type DefNatura } from './_comun'
import { asemenea } from './asemenea'

type Z = bigint[][]

// A · 10ᵈ, cu d destul de mare ca toate elementele să fie întregi
function intreaga(A: number[][]): Z {
  const scrise = A.map((l) =>
    l.map((x) => {
      const [, semn, intreg, zecimale = '', exponent = '0'] = /^(-?)(\d+)(?:\.(\d+))?(?:e([+-]\d+))?$/.exec(String(x))!
      return { cifre: BigInt(semn + intreg + zecimale), exponent: Number(exponent) - zecimale.length }
    }),
  )
  const d = Math.max(0, ...scrise.flat().map((x) => -x.exponent))
  return scrise.map((l) => l.map((x) => x.cifre * 10n ** BigInt(x.exponent + d)))
}

const ori = (A: Z, B: Z): Z => A.map((l) => B[0].map((_, j) => l.reduce((s, x, k) => s + x * B[k][j], 0n)))

// Eliminare simetrică pe întregi, fără fracții: după fiecare pas, T este complementul Schur înmulțit cu pivotul lui. Un
// element diagonal negativ o contrazice, iar lângă unul nul trebuie să fie doar zerouri.
function semidefinita(S: Z): boolean {
  let T = S
  let dinainte = 1n
  while (T.length > 0) {
    const [linia, ...rest] = T
    const p = linia[0]
    if (p < 0n || (p === 0n && linia.some((x) => x !== 0n))) return false
    T = rest.map((l) => l.slice(1).map((x, j) => (p === 0n ? x : (p * x - l[0] * linia[j + 1]) / dinainte)))
    if (p !== 0n) dinainte = p
  }
  return true
}

function toateReale(A: number[][]): boolean {
  const n = A.length
  const B = intreaga(A)
  const s = [BigInt(n)]
  for (let P = B, k = 1; k <= 2 * n - 2; k++, P = ori(P, B)) s.push(P.reduce((t, l, i) => t + l[i], 0n))
  return semidefinita(B.map((_, i) => B.map((_, j) => s[i + j])))
}

const natura: DefNatura = {
  id: 'spectruReal',
  tip: 'matrice',
  aleator: { ro: 'aleator: A = T D T⁻¹ cu T întreagă și D diagonală, deci cu valorile proprii din D, toate reale', en: 'random: A = T D T⁻¹ with an integer T and a diagonal D, so with the eigenvalues in D, all real' },
  enunt: { ro: 'cu toate valorile proprii reale', en: 'with all the eigenvalues real' },
  notiune: 'spectru',
  abateri: {
    naturaSpectruReal: {
      ro: '{0} are valori proprii care nu sunt reale. Ele nu pot fi pe diagonala unei matrice reale superior triunghiulare, deci {0} nu este asemenea cu niciuna.',
      en: '{0} has eigenvalues that are not real. They cannot stand on the diagonal of a real upper triangular matrix, so {0} is similar to none.',
    },
  },
  incalca: (A) => (A.length !== A[0].length || toateReale(A) ? null : abatere('naturaSpectruReal')),
  genereaza: ({ forma: [m, n] }, rnd) => (m === n ? asemenea(n, rnd) : matrice(m, n, () => oarecare(rnd))),
  // orice matrice întreagă care o are, și fără o valoare proprie dominantă
  oricare: ({ forma: [m, n] }, rnd) =>
    pana(
      () => matrice(m, n, () => oarecare(rnd)),
      (A) => m !== n || toateReale(A),
      () => asemenea(n, rnd),
    ),
}

export default natura

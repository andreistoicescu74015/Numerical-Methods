// Matrice simetrică și pozitiv semidefinită: xᵀAx ≥ 0 pentru orice x.
import { OGLINDA, abatere, asimetrie, cuDiagonala, intre, intregi, laLimita, matrice, scurt, type Abatere, type DefNatura, type Rnd } from './_comun'
import { directieNegativa } from './_exact'

const forma2 = (A: bigint[][], x: bigint[]): bigint => A.reduce((s, l, i) => s + x[i] * l.reduce((t, a, j) => t + a * x[j], 0n), 0n)

// Un vector x cu xᵀAx < 0, scris cu puține cifre, și valoarea aceasta: A nu este semidefinită. La limită: A nu este
// semidefinită, dar cu fiecare element al diagonalei mărit cu 10⁻⁹ din el devine. La o matrice întreagă x este întreg,
// deci valoarea se poate verifica de mână; la una cu zecimale, x este al matricei cu diagonala mărită, deci valoarea lui
// rămâne sub 0 și după rotunjiri.
function verifica(A: number[][]): Abatere | null {
  const x = directieNegativa(A)
  if (!x) return null
  if (intregi(A)) return abatere('naturaSemidefinita', x.join(', '), Number(forma2(A.map((l) => l.map(BigInt)), x)))
  const y = directieNegativa(cuDiagonala(A, 1 + 1e-9))
  if (!y) return laLimita('naturaAproapeSemidefinita')
  // cel mai mare element devine 1 sau -1; unul mult mai mic își păstrează cifrele
  const mare = y.reduce((m, e) => (e > m ? e : -e > m ? -e : m), 0n)
  const [scris, deplin] = [4, 15].map((cifre) => y.map((e) => scurt(Number((e * 10n ** 300n) / mare) / 1e300, cifre)))
  const valoare = (v: number[], M = A): number => v.reduce((s, xi, i) => s + xi * M[i].reduce((u, a, j) => u + a * v[j], 0), 0)
  // cu 4 cifre, dacă valoarea rămâne sub 0 și față de termenii ei
  const bun = valoare(scris) < -1e-9 * valoare(scris.map(Math.abs), A.map((l) => l.map(Math.abs))) ? scris : deplin
  return abatere('naturaSemidefinita', bun.join(', '), scurt(valoare(bun)))
}

// BBᵀ, cu B întreagă, n × r
function gram(n: number, r: number, rnd: Rnd): number[][] {
  const B = matrice(n, r, () => intre(rnd, -2, 2))
  return B.map((l) => B.map((c) => l.reduce((s, x, k) => s + x * c[k], 0)))
}

const natura: DefNatura = {
  id: 'semidefinita',
  tip: 'matrice',
  patrata: true,
  aleator: {
    ro: 'aleator: A = BBᵀ cu B întreagă, n × (n - 1) sau n × n, deci pozitiv semidefinită; în primul caz singulară, în al doilea de obicei și pozitiv definită',
    en: 'random: A = BBᵀ with an integer matrix B, n × (n - 1) or n × n, hence positive semidefinite; singular in the first case, usually positive definite too in the second',
  },
  meniu: { ordine: 35, titlu: { ro: 'simetrică pozitiv semidefinită', en: 'symmetric positive semidefinite' } },
  enunt: { ro: 'simetrică și pozitiv semidefinită', en: 'symmetric and positive semidefinite' },
  notiune: 'semidefinita',
  implica: [{ id: 'simetrica' }],
  abateri: {
    naturaSemidefinita: { ro: '{0} nu este pozitiv semidefinită: pentru x = ({1}), xᵀ{0}x = {2}, care este sub 0.', en: '{0} is not positive semidefinite: for x = ({1}), xᵀ{0}x = {2}, which is below 0.' },
    naturaAproapeSemidefinita: {
      ro: '{0} este pozitiv semidefinită sau foarte aproape de una care este: ajunge ca fiecare element de pe diagonala ei să crească cu 10⁻⁹ din el ca să fie.',
      en: '{0} is positive semidefinite or very close to a matrix that is: raising each of its diagonal entries by 10⁻⁹ of itself is enough for it to be.',
    },
  },
  incalca: (v) => asimetrie(v, 'naturaNesimetrica') ?? verifica(v),
  repara: OGLINDA,
  genereaza: ({ forma: [m, n] }, rnd) => gram(m, intre(rnd, n - 1, n), rnd),
  // orice rang de la 0 la n, deci uneori și pozitiv definită
  oricare: ({ forma: [m, n] }, rnd) => gram(m, intre(rnd, 0, n), rnd),
}

export default natura

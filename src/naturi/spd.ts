// Matrice simetrica si pozitiv definita.
import { OGLINDA, abatere, asimetrie, intre, intregi, laLimita, matrice, pana, prag, type Abatere, type DefNatura } from './_comun'
import { minorLider } from './_exact'

// O matrice simetrică este pozitiv definită exact când toți minorii ei lideri sunt pozitivi (criteriul lui
// Sylvester). Primul care nu este arată și pasul la care factorizarea Cholesky dă α ≤ 0, pentru că α este câtul
// dintre el și cel dinainte. La limită: scăzând pragul din diagonală, matricea nu mai este pozitiv definită.
function verifica(A: number[][]): Abatere | null {
  const k = minorLider(A, A.length, true)
  if (k) return abatere('naturaPozitivDefinita', k)
  const scazuta = A.map((l, i) => l.map((x, j) => (i === j ? x - prag(A) : x)))
  return !intregi(A) && minorLider(scazuta, A.length, true) ? laLimita('naturaAproapeNedefinita') : null
}

const natura: DefNatura = {
  id: 'spd',
  tip: 'matrice',
  patrata: true,
  aleator: {
    ro: 'aleator: A = LLᵀ cu L inferior triunghiulară întreagă, cu diagonala pozitivă, deci simetrică și pozitiv definită',
    en: 'random: A = LLᵀ with an integer lower triangular L with a positive diagonal, hence symmetric positive definite',
  },
  meniu: { ordine: 30, titlu: { ro: 'simetrică pozitiv definită', en: 'symmetric positive definite' } },
  enunt: { ro: 'simetrică și pozitiv definită', en: 'symmetric and positive definite' },
  notiune: 'pozitiv_definita',
  // Ax = 0 ar da xᵀAx = 0, deci x = 0; orice submatrice principală, și un element diagonal, este pozitiv definită;
  // toate valorile proprii sunt pozitive, deci oricare alta decât cea mai mare are modulul mai mic
  implica: [
    { id: 'semidefinita' },
    { id: 'nesingulara' },
    { id: 'cuValoareDominanta' },
    { id: 'diagonalaNenula', sursa: { doc: 'slide', curs: 'II', titlu: 'Matrice in Rᵐˣⁿ' } },
    { id: 'lider', sursa: { doc: 'slide', curs: 'II', titlu: 'Matrice in Rᵐˣⁿ' } },
  ],
  abateri: {
    naturaSimetrica: {
      ro: '{0} nu este simetrică: elementul ({1}, {2}) este {3}, iar ({2}, {1}) este {4}. Algoritmul citește doar triunghiul inferior.',
      en: '{0} is not symmetric: entry ({1}, {2}) is {3} and ({2}, {1}) is {4}. The algorithm reads only the lower triangle.',
    },
    naturaPozitivDefinita: {
      ro: '{0} nu este pozitiv definită: determinantul submatricei lider principale {0}[{1}] (colțul din stânga sus, de {1} x {1}) nu este pozitiv, iar la o matrice pozitiv definită toți acești determinanți sunt.',
      en: '{0} is not positive definite: the determinant of the leading principal submatrix {0}[{1}] (the top left corner, {1} x {1}) is not positive, and for a positive definite matrix all these determinants are.',
    },
    naturaAproapeNedefinita: {
      ro: '{0} nu este pozitiv definită sau este foarte aproape de una care nu este: ajunge ca elementele de pe diagonala ei să scadă cu cel mult 10⁻⁹ din cel mai mare element ca să nu fie. În dublă precizie, factorizarea Cholesky se poate opri la un α ≤ 0, iar soluția unui sistem cu {0} poate avea multe cifre greșite.',
      en: '{0} is not positive definite or is very close to a matrix that is not: lowering its diagonal entries by at most 10⁻⁹ of the largest entry is enough for it not to be. In double precision the Cholesky factorization may stop at an α ≤ 0, and the solution of a system with {0} may have many wrong digits.',
    },
  },
  incalca: (v) => asimetrie(v, 'naturaSimetrica') ?? verifica(v),
  repara: OGLINDA,
  genereaza({ forma: [m, n] }, rnd) {
    // A = L Lᵀ cu L intreaga si diagonala pozitiva: factorul Cholesky iese exact L
    const L = matrice(m, n, (i, j) => (j > i ? 0 : j === i ? intre(rnd, 1, 3) : intre(rnd, -2, 2)))
    return matrice(m, n, (i, j) => L[i].reduce((s, x, k) => s + x * L[j][k], 0))
  },
  // A = BBᵀ, cu B întreagă, n × (n + 1), de rang n: factorul Cholesky nu mai este întreg
  oricare: ({ forma: [m, n] }, rnd) =>
    pana(
      () => {
        const B = matrice(m, n + 1, () => intre(rnd, -2, 2))
        return B.map((l) => B.map((c) => l.reduce((s, x, k) => s + x * c[k], 0)))
      },
      (A) => !verifica(A),
      () => matrice(m, n, (i, j) => (i === j ? 2 : Math.abs(i - j) === 1 ? 1 : 0)),
    ),
}

export default natura

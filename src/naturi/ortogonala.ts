// Tipul din meniu: matrice ortogonala.
import { intre, matrice, semn, type DefNatura, type Rnd } from './_comun'

// O matrice ortogonala cu zecimale scurte: rotatii cu cos = 0.6 si sin = 0.8 pe doua perechi de
// linii, apoi liniile permutate si cu semne schimbate. Fiecare factor este ortogonal, deci si produsul.
function ortogonala(n: number, rnd: Rnd): number[][] {
  let Q = matrice(n, n, (i, j) => (i === j ? 1 : 0))
  for (let t = 0; t < Math.min(2, n - 1); t++) {
    const i = intre(rnd, 0, n - 2)
    const j = intre(rnd, i + 1, n - 1)
    const V = Q
    Q = V.map((l, a) => (a === i ? l.map((x, c) => 0.6 * x - 0.8 * V[j][c]) : a === j ? l.map((x, c) => 0.8 * V[i][c] + 0.6 * x) : l))
  }
  const linii = Array.from({ length: n }, (_, i) => i)
  for (let i = n - 1; i > 0; i--) {
    const j = intre(rnd, 0, i)
    ;[linii[i], linii[j]] = [linii[j], linii[i]]
  }
  // produsele lui 0.6 si 0.8 au cel mult patru zecimale; rotunjirea scoate zgomotul de la inmultiri
  return linii.map((i) => {
    const s = semn(rnd)
    return Q[i].map((x) => Math.round(s * x * 1e4) / 1e4 + 0)
  })
}

const natura: DefNatura = {
  id: 'ortogonala',
  tip: 'matrice',
  patrata: true,
  meniu: { ordine: 120, titlu: { ro: 'ortogonală', en: 'orthogonal' } },
  genereaza: ({ forma: [, n] }, rnd) => ortogonala(n, rnd),
}

export default natura

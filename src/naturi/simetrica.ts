// Tipul din meniu: matrice simetrică.
import { OGLINDA, asimetrie, matrice, oarecare, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'simetrica',
  tip: 'matrice',
  patrata: true,
  meniu: { ordine: 20, titlu: { ro: 'simetrică', en: 'symmetric' } },
  notiune: 'simetrica',
  implica: [{ id: 'cuValoareReala', sursa: { doc: 'slide', curs: 'V', titlu: 'Matrici simetrice - Teorema Spectrala' } }],
  incalca: (v) => asimetrie(v, 'naturaNesimetrica'),
  repara: OGLINDA,
  genereaza({ forma: [m, n] }, rnd) {
    const A = matrice(m, n, () => oarecare(rnd))
    return A.map((l, i) => l.map((x, j) => (j < i ? A[j][i] : x)))
  },
}

export default natura

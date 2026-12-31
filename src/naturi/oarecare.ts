// Tipul din meniu care nu cere nimic: o matrice m x n cu intregi intre -5 si 5.
import type { DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'oarecare',
  tip: 'matrice',
  notiune: 'matrice',
  // orice matrice este una oarecare
  incalca: () => null,
  meniu: { ordine: 10, titlu: { ro: 'oarecare', en: 'general' } },
}

export default natura

// Matrice patrata, fara alta cerinta. Cu m = n, are si cel putin atatea linii cate coloane.
import type { DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'patrata',
  tip: 'matrice',
  patrata: true,
  aleator: { ro: 'aleator: pătrată', en: 'random: square' },
  enunt: { ro: 'pătrată', en: 'square' },
  implica: [{ id: 'inalta' }],
  // forma patrata se verifica pentru orice natura cu `patrata`; aici nu mai e nimic de cerut
  incalca: () => null,
}

export default natura

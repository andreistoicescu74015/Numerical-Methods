// Matrice patrata, fara alta cerinta.
import type { DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'patrata',
  tip: 'matrice',
  patrata: true,
  aleator: { ro: 'aleator: pătrată', en: 'random: square' },
  enunt: { ro: 'pătrată', en: 'square' },
  // forma patrata se verifica pentru orice natura cu `patrata`; aici nu mai e nimic de cerut
  incalca: () => null,
}

export default natura

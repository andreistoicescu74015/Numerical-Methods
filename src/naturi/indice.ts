// Scalar intreg intre 1 si lungimea vectorului `cu`.
import { abatere, esteVector, intre, oarecare, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'indice',
  tip: 'scalar',
  aleator: { ro: 'aleator: un indice sub lungimea vectorului, ca reflectorul să aibă ce anula', en: 'random: an index below the length of the vector, so that the reflector has something to annihilate' },
  enunt: { ro: 'un număr întreg, între 1 și lungimea vectorului', en: 'an integer, between 1 and the length of the vector' },
  abateri: {
    naturaIndice: { ro: '{0} trebuie să fie un număr întreg între 1 și {1}.', en: '{0} must be an integer between 1 and {1}.' },
  },
  incalca(v, { cu: [x] }) {
    if (!esteVector(x)) return null
    return Number.isInteger(v) && v >= 1 && v <= x.length ? null : abatere('naturaIndice', x.length)
  },
  // sub ultimul indice, ca reflectorul sa aiba ce anula
  genereaza: ({ cu: [x] }, rnd) => (esteVector(x) ? intre(rnd, 1, Math.max(1, x.length - 1)) : oarecare(rnd)),
  oricare: ({ cu: [x] }, rnd) => (esteVector(x) ? intre(rnd, 1, x.length) : oarecare(rnd)),
}

export default natura

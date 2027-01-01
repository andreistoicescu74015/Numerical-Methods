// Scalarul β al unui reflector scalat, pentru vectorul u din `cu`, a cărui primă componentă este β și nu se citește din u.
import { abatere, esteVector, type DefNatura } from './_comun'
import { nuEsteReflector } from './_reflectori'

const natura: DefNatura = {
  id: 'scalarReflector',
  tip: 'scalar',
  aleator: { ro: 'aleator: dat de RFG, odată cu u, pe un vector cu numere întregi', en: 'random: given by RFG, together with u, on a vector of integers' },
  enunt: { ro: '0 sau egal cu jumătate din β² + u_2² + ... + u_m²', en: '0 or equal to half of β² + u_2² + ... + u_m²' },
  notiune: 'reflector',
  abateri: {
    naturaScalarReflector: {
      ro: 'Cu acest {0}, I − uuᵀ/{0} nu este un reflector: jumătate din {0}² + u_2² + ... + u_m² este {1}, nu {0} = {2}.',
      en: 'With this {0}, I − uuᵀ/{0} is not a reflector: half of {0}² + u_2² + ... + u_m² is {1}, not {0} = {2}.',
    },
  },
  incalca(v, { cu: [u] }) {
    if (!esteVector(u)) return null
    const j = nuEsteReflector(u.slice(1), v)
    return j === null ? null : abatere('naturaScalarReflector', ...j)
  },
}

export default natura

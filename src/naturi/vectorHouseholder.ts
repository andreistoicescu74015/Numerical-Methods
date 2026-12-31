// Vectorul Householder dat de RFG. Doar de generat: îl scrie rularea lui RFG (`vineDin` la intrare), iar perechea lui cu
// β o verifică natura lui β.
import type { DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'vectorHouseholder',
  tip: 'vector',
  aleator: { ro: 'aleator: dat de RFG, odată cu β, pe un vector cu numere întregi', en: 'random: given by RFG, together with β, on a vector of integers' },
}

export default natura

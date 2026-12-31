// Matricea lăsată de QR: sub diagonală, în coloana k, vectorul Householder u_k fără prima lui componentă, β_k, care stă în
// vectorul din `cu`. Triunghiul superior poate fi oricare. O scrie rularea lui QR (`vineDin` la intrare).
import { abatere, esteVector, type DefNatura } from './_comun'
import { nuEsteReflector } from './_reflectori'

const natura: DefNatura = {
  id: 'iesireQR',
  tip: 'matrice',
  aleator: { ro: 'aleator: dată de QR, odată cu β, pe o matrice cu numere întregi și cu m ≥ n', en: 'random: given by QR, together with β, on a matrix of integers with m ≥ n' },
  enunt: { ro: 'cu ‖u_k‖² = 2β_k pentru fiecare β_k ≠ 0', en: 'with ‖u_k‖² = 2β_k for every β_k ≠ 0' },
  notiune: 'reflector',
  abateri: {
    naturaReflectori: {
      ro: 'Partea de sub diagonală a coloanei {1} din {0} și β_{1} nu dau un reflector: cu β_{1} pe prima poziție, jumătate din pătratul normei lui u_{1} este {2}, nu β_{1} = {3}.',
      en: 'The part of column {1} of {0} below the diagonal and β_{1} do not give a reflector: with β_{1} in the first position, half of the squared norm of u_{1} is {2}, not β_{1} = {3}.',
    },
  },
  incalca(v, { cu: [beta] }) {
    if (!esteVector(beta)) return null
    for (let k = 0; k < Math.min(beta.length, v[0].length); k++) {
      const j = nuEsteReflector(v.slice(k + 1).map((l) => l[k]), beta[k])
      if (j !== null) return abatere('naturaReflectori', k + 1, j, beta[k])
    }
    return null
  },
}

export default natura

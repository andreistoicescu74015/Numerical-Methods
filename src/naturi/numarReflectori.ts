// Vectorul β al reflectorilor care triangularizează matricea m × n din `cu`: câte un scalar pentru fiecare dintre cei
// min(m − 1, n) reflectori. Pentru o matrice 1 × 1 nu este niciunul, dar un vector gol nu se poate scrie, deci rămâne unul.
import { abatere, esteMatrice, type DefNatura } from './_comun'

const cati = (A: number[][]): number => Math.max(1, Math.min(A.length - 1, A[0].length))

const natura: DefNatura = {
  id: 'numarReflectori',
  tip: 'vector',
  aleator: { ro: 'aleator: dat de QR, odată cu A; când tipul lui A este ales din meniu, zerouri', en: 'random: given by QR, together with A; when the type of A is chosen from the menu, zeros' },
  enunt: { ro: 'cu min(m − 1, n) componente', en: 'with min(m − 1, n) components' },
  notiune: 'qr',
  abateri: {
    naturaNumarReflectori: {
      ro: '{0} trebuie să aibă câte o componentă pentru fiecare dintre cei min(m − 1, n) reflectori, adică {1}; are {2}.',
      en: '{0} must have one component for each of the min(m − 1, n) reflectors, that is {1}; it has {2}.',
    },
  },
  incalca: (v, { cu: [A] }) => (!esteMatrice(A) || v.length === cati(A) ? null : abatere('naturaNumarReflectori', cati(A), v.length)),
  // β_k = 0 înseamnă U_k = I, deci zerourile se potrivesc cu orice matrice
  genereaza: ({ cu: [A], forma: [n] }) => Array<number>(esteMatrice(A) ? cati(A) : n).fill(0),
}

export default natura

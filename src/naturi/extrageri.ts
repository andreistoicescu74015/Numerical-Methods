// Vector de indici extrași: numere întregi de la 1 la lungimea vectorului `cu`, care are probabilitățile lor.
import { abatere, esteVector, intre, type DefNatura, type Rnd } from './_comun'

// un indice extras cu probabilități proporționale cu componentele pozitive ale lui p
function extrage(p: number[], rnd: Rnd): number {
  const ponderi = p.map((x) => Math.max(x, 0))
  let u = rnd() * ponderi.reduce((s, x) => s + x, 0)
  // ultimul indice care poate ieși: la capătul intervalului, din cauza rotunjirilor, u poate rămâne peste toate ponderile
  let ultimul = 1
  for (let i = 0; i < p.length; i++) {
    if (u < ponderi[i]) return i + 1
    u -= ponderi[i]
    if (ponderi[i] > 0) ultimul = i + 1
  }
  return ultimul
}

const natura: DefNatura = {
  id: 'extrageri',
  tip: 'vector',
  aleator: { ro: 'aleator: indici extrași cu probabilitățile date', en: 'random: indices drawn with the given probabilities' },
  enunt: { ro: 'numere întregi de la 1 la numărul de probabilități', en: 'integers from 1 to the number of probabilities' },
  abateri: {
    naturaExtrageri: { ro: 'Componenta {1} a lui {0} este {2}, nu un număr întreg de la 1 la {3}.', en: 'Component {1} of {0} is {2}, not an integer from 1 to {3}.' },
  },
  incalca(v, { cu: [p] }) {
    if (!esteVector(p)) return null
    const k = v.findIndex((i) => !Number.isInteger(i) || i < 1 || i > p.length)
    return k < 0 ? null : abatere('naturaExtrageri', k + 1, v[k], p.length)
  },
  genereaza: ({ forma: [s], cu: [p] }, rnd) => Array.from({ length: s }, () => (esteVector(p) ? extrage(p, rnd) : 1)),
  oricare: ({ forma: [s], cu: [p] }, rnd) => Array.from({ length: s }, () => (esteVector(p) ? intre(rnd, 1, p.length) : 1)),
}

export default natura

// Numărul z în care ROTG păstrează o rotație. Doar de generat: orice z dă o rotație, deci nu este nimic de verificat. Nu vine
// dintr-o rulare a lui ROTG, pentru că acolo z este a doua componentă a unei ieșiri, nu o ieșire.
import { oarecare, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'rotatiePastrata',
  tip: 'scalar',
  aleator: { ro: 'aleator: cel lăsat de ROTG pe un vector cu numere întregi', en: 'random: the one left by ROTG on a vector of integers' },
  // pe (0, 0) rotația este I, pe care o dă z = 0
  genereaza(_, rnd) {
    const [x1, x2] = [oarecare(rnd), oarecare(rnd)]
    if (x2 === 0) return 0
    if (x1 === 0) return 1
    const r = Math.sqrt(x1 * x1 + x2 * x2)
    // 1/c, respectiv s, cu r de semnul componentei mai mari în modul
    return Math.abs(x2) >= Math.abs(x1) ? 1 / (x1 / (Math.sign(x2) * r)) : x2 / (Math.sign(x1) * r)
  },
}

export default natura

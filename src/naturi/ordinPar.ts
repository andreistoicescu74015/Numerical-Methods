// Matrice cu un număr par de linii. Împreună cu "pătrată", are ordinul par, deci se taie în patru blocuri pătrate egale.
// Forma pătrată este altă cerință, cu enunțul ei, de aceea natura nu are `patrata`; `genereaza` le dă pe amândouă.
import { abatere, matrice, oarecare, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'ordinPar',
  tip: 'matrice',
  aleator: { ro: 'aleator: pătrată, de ordin par', en: 'random: square, of even order' },
  enunt: { ro: 'cu număr par de linii', en: 'with an even number of rows' },
  notiune: 'bloc',
  abateri: {
    naturaOrdinPar: { ro: '{0} are {1|linie|linii}, iar numărul de linii trebuie să fie par.', en: '{0} has {1|row|rows}, and the number of rows must be even.' },
  },
  deForma: ['naturaOrdinPar'],
  incalca: (v) => (v.length % 2 === 0 ? null : abatere('naturaOrdinPar', v.length)),
  // un ordin cerut impar crește cu 1
  genereaza({ forma: [m] }, rnd) {
    const n = m + (m % 2)
    return matrice(n, n, () => oarecare(rnd))
  },
}

export default natura

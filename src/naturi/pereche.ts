// Vector cu exact două componente, cum cere o rotație plană. Unul de altă lungime oprește rularea: x_2 lipsește sau
// norma le-ar lua pe toate, iar c și s nu ar mai fi ale unei rotații.
import { abatere, nenul, oarecare, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'pereche',
  tip: 'vector',
  aleator: { ro: 'aleator: vector nenul cu două componente', en: 'random: nonzero vector with two components' },
  enunt: { ro: 'cu exact două componente', en: 'with exactly two components' },
  notiune: 'vector',
  abateri: {
    naturaPereche: { ro: '{0} nu are exact două componente: lungimea lui este {1}.', en: '{0} does not have exactly two components: its length is {1}.' },
  },
  deForma: ['naturaPereche'],
  incalca: (v) => (v.length === 2 ? null : abatere('naturaPereche', v.length)),
  // lungimea este a naturii, oricare ar fi cea ceruta
  genereaza: (_, rnd) => nenul(2, rnd),
  oricare: (_, rnd) => [oarecare(rnd), oarecare(rnd)],
}

export default natura

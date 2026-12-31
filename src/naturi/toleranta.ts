// Scalar in [0, 1).
import { abatere, alege, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'toleranta',
  tip: 'scalar',
  aleator: { ro: 'aleator: 0.01, 0.001, 0.0001 sau 0.000001', en: 'random: 0.01, 0.001, 0.0001 or 0.000001' },
  enunt: { ro: 'între 0 și 1', en: 'between 0 and 1' },
  notiune: 'criteriu_oprire',
  abateri: {
    naturaToleranta: { ro: '{0} trebuie să fie între 0 și 1.', en: '{0} must be between 0 and 1.' },
  },
  incalca: (v) => (v >= 0 && v < 1 ? null : abatere('naturaToleranta')),
  genereaza: (_, rnd) => alege(rnd, [1e-2, 1e-3, 1e-4, 1e-6]),
  oricare: (_, rnd) => rnd(),
}

export default natura

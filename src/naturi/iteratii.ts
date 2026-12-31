// Scalar intreg, cel putin 1.
import { abatere, alege, intre, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'iteratii',
  tip: 'scalar',
  aleator: { ro: 'aleator: 20, 50 sau 100', en: 'random: 20, 50 or 100' },
  enunt: { ro: 'un număr întreg, cel puțin 1', en: 'an integer, at least 1' },
  notiune: 'criteriu_oprire',
  abateri: {
    naturaIteratii: { ro: '{0} trebuie să fie un număr întreg, cel puțin 1.', en: '{0} must be an integer, at least 1.' },
  },
  incalca: (v) => (Number.isInteger(v) && v >= 1 ? null : abatere('naturaIteratii')),
  genereaza: (_, rnd) => alege(rnd, [20, 50, 100]),
  oricare: (_, rnd) => intre(rnd, 1, 200),
}

export default natura

// Vector cu toate componentele strict pozitive.
import { abatere, intre, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'pozitive',
  tip: 'vector',
  aleator: { ro: 'aleator: componente pozitive', en: 'random: positive components' },
  enunt: { ro: 'cu toate componentele pozitive', en: 'with all components positive' },
  abateri: {
    naturaPozitive: { ro: 'Componenta {1} a lui {0} este {2}, iar toate trebuie să fie pozitive.', en: 'Component {1} of {0} is {2}, and all of them must be positive.' },
  },
  incalca(v) {
    const i = v.findIndex((x) => !(x > 0))
    return i < 0 ? null : abatere('naturaPozitive', i + 1, v[i])
  },
  genereaza: ({ forma: [n] }, rnd) => Array.from({ length: n }, () => intre(rnd, 1, 5)),
}

export default natura

// Vector cu cel putin un element nenul.
import { nenul, vectorNul, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'nenul',
  tip: 'vector',
  aleator: { ro: 'aleator: vector nenul', en: 'random: nonzero vector' },
  enunt: { ro: 'nenul', en: 'nonzero' },
  incalca: (v) => vectorNul(v),
  genereaza: ({ forma: [n] }, rnd) => nenul(n, rnd),
}

export default natura

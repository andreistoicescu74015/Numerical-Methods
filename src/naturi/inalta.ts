// Matrice cu cel puțin atâtea linii câte coloane (m ≥ n), cum cer factorizarea QR economică și forma bidiagonală. Una cu
// mai multe coloane oprește rularea: la m = n − 1 bidiagonalizarea ar ajunge altfel la capăt cu un rezultat greșit.
import { abatere, matrice, oarecare, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'inalta',
  tip: 'matrice',
  aleator: { ro: 'aleator: cel puțin atâtea linii câte coloane', en: 'random: at least as many rows as columns' },
  enunt: { ro: 'cu m ≥ n', en: 'with m ≥ n' },
  notiune: 'matrice',
  abateri: {
    naturaPreaPutineLinii: {
      ro: '{0} trebuie să aibă cel puțin atâtea linii câte coloane (m ≥ n); are {1|linie|linii} și {2|coloană|coloane}.',
      en: '{0} must have at least as many rows as columns (m ≥ n); it has {1|row|rows} and {2|column|columns}.',
    },
  },
  deForma: ['naturaPreaPutineLinii'],
  incalca: (v) => (v.length < v[0].length ? abatere('naturaPreaPutineLinii', v.length, v[0].length) : null),
  genereaza: ({ forma: [m, n] }, rnd) => matrice(Math.max(m, n), n, () => oarecare(rnd)),
}

export default natura

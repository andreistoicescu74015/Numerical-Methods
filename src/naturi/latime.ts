// Latimea unei benzi: scalar intreg intre 0 si n - 1, unde n este numarul de linii al matricei `cu`.
import { abatere, esteMatrice, intre, oarecare, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'latime',
  tip: 'scalar',
  aleator: { ro: 'aleator: 1 sau 2, ca banda să se vadă', en: 'random: 1 or 2, so that the band shows' },
  enunt: { ro: 'un număr întreg, între 0 și n − 1', en: 'an integer, between 0 and n − 1' },
  notiune: 'banda',
  abateri: {
    naturaLatime: { ro: '{0} trebuie să fie un număr întreg între 0 și {1}.', en: '{0} must be an integer between 0 and {1}.' },
  },
  incalca(v, { cu: [A] }) {
    if (!esteMatrice(A)) return null
    return Number.isInteger(v) && v >= 0 && v <= A.length - 1 ? null : abatere('naturaLatime', A.length - 1)
  },
  // o banda ingusta, ca structura sa se vada
  genereaza: ({ cu: [A] }, rnd) => (esteMatrice(A) ? intre(rnd, Math.min(1, A.length - 1), Math.min(2, A.length - 1)) : oarecare(rnd)),
  oricare: ({ cu: [A] }, rnd) => (esteMatrice(A) ? intre(rnd, 0, A.length - 1) : oarecare(rnd)),
}

export default natura

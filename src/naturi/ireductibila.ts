// Matrice cu toate elementele de pe prima subdiagonală nenule, și când nu este pătrată. Împreună cu forma superior
// Hessenberg, pe care o cere natura `hessenberg`, este o matrice Hessenberg ireductibilă.
import { abatere, intre, matrice, oarecare, semn, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'ireductibila',
  tip: 'matrice',
  aleator: { ro: 'aleator: cu elementele de pe prima subdiagonală nenule', en: 'random: with nonzero entries on the first subdiagonal' },
  enunt: { ro: 'cu toate elementele de pe prima subdiagonală nenule', en: 'with all the entries on the first subdiagonal nonzero' },
  notiune: 'ireductibila',
  abateri: {
    naturaIreductibila: {
      ro: 'Elementul ({1}, {2}) al lui {0}, de pe prima subdiagonală, este 0. Dacă {0} este superior Hessenberg, ea este reductibilă: valorile ei proprii sunt cele ale blocului de pe primele {2} linii și coloane și cele ale blocului rămas.',
      en: 'Entry ({1}, {2}) of {0}, on the first subdiagonal, is 0. If {0} is upper Hessenberg, it is reducible: its eigenvalues are those of the block on the first {2} rows and columns and those of the remaining block.',
    },
  },
  incalca(H) {
    for (let j = 0; j + 1 < H.length && j < H[0].length; j++) if (H[j + 1][j] === 0) return abatere('naturaIreductibila', j + 2, j + 1)
    return null
  },
  genereaza: ({ forma: [m, n] }, rnd) => matrice(m, n, (i, j) => (i === j + 1 ? semn(rnd) * intre(rnd, 1, 5) : oarecare(rnd))),
}

export default natura

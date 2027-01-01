// Matrice superior Hessenberg cu n + 1 linii și n coloane: sub diagonală, fiecare coloană are un singur element care poate fi
// nenul. La `genereaza`, elementele acestea sunt nenule, deci coloanele sunt liniar independente: liniile 2 : n + 1
// formează o matrice superior triunghiulară cu diagonala nenulă. Nu implică natura 'hessenberg', care este a unei matrice
// pătrate.
import { abatere, dupaTipar, inBanda, intre, matrice, oarecare, semn, type DefNatura } from './_comun'

// zerourile, cu abaterea și textul ei, sunt cele ale tipului din meniu
const { incalca, oricare } = dupaTipar(inBanda(1, Infinity), 'naturaHessenberg', { ro: 'pune zerouri sub prima subdiagonală', en: 'put zeros below the first subdiagonal' })

const natura: DefNatura = {
  id: 'hessenbergInalta',
  tip: 'matrice',
  aleator: {
    ro: 'aleator: superior Hessenberg (n + 1) × n, cu subdiagonala nenulă, deci cu coloane liniar independente',
    en: 'random: upper Hessenberg (n + 1) × n, with a nonzero subdiagonal, so with linearly independent columns',
  },
  enunt: { ro: 'superior Hessenberg (n + 1) × n', en: 'upper Hessenberg (n + 1) × n' },
  notiune: 'hessenberg',
  abateri: {
    naturaHessenbergLinii: {
      ro: '{0} trebuie să aibă cu o linie mai mult decât coloane (n + 1 linii și n coloane); are {1|linie|linii} și {2|coloană|coloane}.',
      en: '{0} must have one more row than columns (n + 1 rows and n columns); it has {1|row|rows} and {2|column|columns}.',
    },
  },
  deForma: ['naturaHessenbergLinii'],
  incalca: (v) => (v.length === v[0].length + 1 ? incalca(v) : abatere('naturaHessenbergLinii', v.length, v[0].length)),
  genereaza: ({ forma: [, n] }, rnd) => matrice(n + 1, n, (i, j) => (i - j > 1 ? 0 : i - j === 1 ? semn(rnd) * intre(rnd, 1, 5) : oarecare(rnd))),
  oricare: (g, rnd) => oricare({ ...g, forma: [g.forma[1] + 1, g.forma[1]] }, rnd),
}

export default natura

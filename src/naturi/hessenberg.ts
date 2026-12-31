// Tipul din meniu: matrice superior Hessenberg, cu zerouri sub prima subdiagonală. La `genereaza`,
// subdiagonala și colțul din dreapta sus sunt nenule, ca matricea să nu fie o bandă mai îngustă, iar
// submatricele lider principale sunt nesingulare, ca la tridiagonală.
import { cuLiderNesingulare, dupaTipar, inBanda, intre, matrice, oarecare, semn, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'hessenberg',
  tip: 'matrice',
  patrata: true,
  aleator: {
    ro: 'aleator: superior Hessenberg, cu toate submatricele lider principale nesingulare, ca eliminarea fără pivotare să meargă',
    en: 'random: upper Hessenberg, with every leading principal submatrix nonsingular, so that elimination without pivoting works',
  },
  meniu: { ordine: 100, titlu: { ro: 'superior Hessenberg', en: 'upper Hessenberg' } },
  notiune: 'hessenberg',
  implica: [{ id: 'banda' }],
  abateri: {
    naturaHessenberg: {
      ro: '{0} nu este superior Hessenberg: elementul ({1}, {2}) este {3}, iar sub prima subdiagonală trebuie să fie doar zerouri.',
      en: '{0} is not upper Hessenberg: entry ({1}, {2}) is {3}, and below the first subdiagonal there must be only zeros.',
    },
  },
  ...dupaTipar(inBanda(1, Infinity), 'naturaHessenberg', { ro: 'pune zerouri sub prima subdiagonală', en: 'put zeros below the first subdiagonal' }),
  genereaza: ({ forma: [m, n] }, rnd) => cuLiderNesingulare(() => matrice(m, n, (i, j) => (i - j > 1 ? 0 : i - j === 1 || j - i === n - 1 ? semn(rnd) * intre(rnd, 1, 3) : oarecare(rnd))), rnd),
}

export default natura

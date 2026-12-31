// Matrice inferior Hessenberg, cu zerouri deasupra primei supradiagonale. La `genereaza`, supradiagonala
// și colțul din stânga jos sunt nenule, ca matricea să nu fie o bandă mai îngustă, iar submatricele lider
// principale sunt nesingulare, ca la superior Hessenberg.
import { cuLiderNesingulare, dupaTipar, inBanda, intre, matrice, oarecare, semn, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'hessenbergInf',
  tip: 'matrice',
  patrata: true,
  aleator: {
    ro: 'aleator: inferior Hessenberg, cu toate submatricele lider principale nesingulare, ca eliminarea fără pivotare să meargă',
    en: 'random: lower Hessenberg, with every leading principal submatrix nonsingular, so that elimination without pivoting works',
  },
  meniu: { ordine: 105, titlu: { ro: 'inferior Hessenberg', en: 'lower Hessenberg' } },
  notiune: 'hessenberg',
  implica: [{ id: 'banda' }],
  abateri: {
    naturaHessenbergInf: {
      ro: '{0} nu este inferior Hessenberg: elementul ({1}, {2}) este {3}, iar deasupra primei supradiagonale trebuie să fie doar zerouri.',
      en: '{0} is not lower Hessenberg: entry ({1}, {2}) is {3}, and above the first superdiagonal there must be only zeros.',
    },
  },
  ...dupaTipar(inBanda(Infinity, 1), 'naturaHessenbergInf', { ro: 'pune zerouri deasupra primei supradiagonale', en: 'put zeros above the first superdiagonal' }),
  genereaza: ({ forma: [m, n] }, rnd) => cuLiderNesingulare(() => matrice(m, n, (i, j) => (j - i > 1 ? 0 : j - i === 1 || i - j === n - 1 ? semn(rnd) * intre(rnd, 1, 3) : oarecare(rnd))), rnd),
}

export default natura

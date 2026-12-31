// Matrice cu m > n si coloane liniar independente.
import { abatere, dominanta, judecaRang, laLimita, matrice, oarecare, pana, rang, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'coloaneIndependente',
  tip: 'matrice',
  aleator: { ro: 'aleator: m > n și coloane liniar independente', en: 'random: m > n and linearly independent columns' },
  enunt: { ro: 'cu m > n și coloane liniar independente', en: 'with m > n and linearly independent columns' },
  notiune: 'independenta_liniara',
  abateri: {
    naturaInalta: { ro: '{0} trebuie să aibă mai multe linii decât coloane (m > n); are {1|linie|linii} și {2|coloană|coloane}.', en: '{0} must have more rows than columns (m > n); it has {1|row|rows} and {2|column|columns}.' },
    naturaColoane: {
      ro: 'Coloanele lui {0} nu sunt liniar independente: rangul lui {0} este {1}, mai mic decât numărul lor, {2}. O problemă de cele mai mici pătrate cu {0} nu are soluție unică.',
      en: 'The columns of {0} are not linearly independent: the rank of {0} is {1}, smaller than their number, {2}. A least squares problem with {0} has no unique solution.',
    },
    naturaAproapeColoane: {
      ro: 'Coloanele lui {0} sunt liniar dependente sau foarte aproape de a fi: ajunge ca elementele lui {0} să se schimbe cu cel mult 10⁻⁹ din cel mai mare modul al unui element al ei ca să devină dependente. În dublă precizie, soluția unei probleme de cele mai mici pătrate cu {0} poate avea multe cifre greșite.',
      en: 'The columns of {0} are linearly dependent or very close to being so: changing the entries of {0} by at most 10⁻⁹ of the largest absolute value of an entry is enough to make the columns dependent. In double precision, the solution of a least squares problem with {0} may have many wrong digits.',
    },
  },
  deForma: ['naturaInalta'],
  incalca(v) {
    const m = v.length
    const n = v[0].length
    if (m <= n) return abatere('naturaInalta', m, n)
    const { r, sigur } = judecaRang(v)
    return r === n ? null : sigur ? abatere('naturaColoane', r, n) : laLimita('naturaAproapeColoane')
  },
  genereaza({ forma: [linii, n] }, rnd) {
    const m = linii <= n ? n + 1 : linii
    return pana(
      () => matrice(m, n, () => oarecare(rnd)),
      (A) => rang(A) === n,
      () => dominanta(m, n, rnd),
    )
  },
}

export default natura

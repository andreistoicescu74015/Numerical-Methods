// Linia de la care începe un bloc diagonal 2 × 2 al matricei `cu`: liniile k și k + 1 nu țin de blocul de dinaintea lor și
// nici de cel de după, adică s_(k,k−1) = 0 și s_(k+2,k+1) = 0, unde aceste elemente există.
import { abatere, alege, esteMatrice, type Abatere, type DefNatura } from './_comun'
import { verifica as nuEsteCvasitriunghiulara } from './cvasitriunghiulara'

// Elementul nenul care leagă liniile k și k + 1 de un bloc vecin. Blocuri de ordin 1 și 2 are doar o matrice
// cvasi-superior triunghiulară; la alta, abaterea este a ei, nu a lui k.
function legatura(k: number, S: number[][]): Abatere | null {
  if (nuEsteCvasitriunghiulara(S)) return null
  if (k > 1 && S[k - 1][k - 2] !== 0) return abatere('naturaInteriorBloc', k, k + 1, k, k - 1)
  if (k + 2 <= S.length && S[k + 1][k] !== 0) return abatere('naturaInteriorBloc', k, k + 1, k + 2, k + 1)
  return null
}

const natura: DefNatura = {
  id: 'inceputBloc',
  tip: 'scalar',
  aleator: { ro: 'aleator: linia de început a unui bloc diagonal 2 × 2 care nu este deja triunghiular, când există unul', en: 'random: the first row of a 2 × 2 diagonal block that is not triangular already, when there is one' },
  enunt: { ro: 'un număr întreg între 1 și n − 1, pentru care liniile și coloanele k și k + 1 formează singure un bloc diagonal', en: 'an integer between 1 and n − 1 for which rows and columns k and k + 1 form a diagonal block by themselves' },
  notiune: 'bloc_2x2',
  abateri: {
    naturaInceputBloc: { ro: '{0} trebuie să fie un număr întreg între 1 și {1}.', en: '{0} must be an integer between 1 and {1}.' },
    naturaInteriorBloc: {
      ro: 'Pentru {0} = {1}, liniile și coloanele {1} și {2} nu formează singure un bloc diagonal: elementul ({3}, {4}), de pe prima subdiagonală, le leagă de linia vecină, pentru că este nenul.',
      en: 'For {0} = {1}, rows and columns {1} and {2} do not form a diagonal block by themselves: entry ({3}, {4}), on the first subdiagonal, ties them to the neighbouring row, because it is nonzero.',
    },
  },
  incalca(k, { cu: [S] }) {
    if (!esteMatrice(S) || S.length !== S[0].length || S.length < 2) return null
    return Number.isInteger(k) && k >= 1 && k < S.length ? legatura(k, S) : abatere('naturaInceputBloc', S.length - 1)
  },
  genereaza({ cu: [S] }, rnd) {
    if (!esteMatrice(S) || S.length !== S[0].length || S.length < 2) return 1
    const permise = Array.from({ length: S.length - 1 }, (_, i) => i + 1).filter((k) => !legatura(k, S))
    const blocuri = permise.filter((k) => S[k][k - 1] !== 0)
    return blocuri.length ? alege(rnd, blocuri) : permise.length ? alege(rnd, permise) : 1
  },
}

export default natura

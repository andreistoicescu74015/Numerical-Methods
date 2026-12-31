// Deplasarea constantă a metodei puterii inverse: un număr care nu este o valoare proprie a matricei `cu`, deci matricea
// μI − A este nesingulară.
import { abatere, alege, esteMatrice, intre, judecaRang, laLimita, pana, rang, type Abatere, type DefNatura, type Valoare } from './_comun'

const minus = (mu: number, A: number[][]): number[][] => A.map((l, i) => l.map((x, j) => (i === j ? mu : 0) - x))
const patrata = (A: Valoare | undefined): A is number[][] => esteMatrice(A) && A.length === A[0].length

function verifica(mu: number, A: number[][]): Abatere | null {
  const { r, sigur } = judecaRang(minus(mu, A))
  return r === A.length ? null : sigur ? abatere('naturaMuPropriu') : laLimita('naturaAproapeMuPropriu')
}

// Valorile proprii întregi ale lui A, căutate până la cea mai mare sumă a modulelor de pe o linie, care mărginește
// modulul oricărei valori proprii.
function propriiIntregi(A: number[][]): number[] {
  const raza = Math.min(100, Math.ceil(Math.max(...A.map((l) => l.reduce((s, x) => s + Math.abs(x), 0)))))
  return Array.from({ length: 2 * raza + 1 }, (_, k) => k - raza).filter((l) => rang(minus(l, A)) < A.length)
}

const natura: DefNatura = {
  id: 'deplasare',
  tip: 'scalar',
  aleator: {
    ro: 'aleator: o valoare proprie întreagă a lui A, mutată cu un sfert din distanța până la cea mai apropiată altă valoare proprie întreagă',
    en: 'random: an integer eigenvalue of A, moved by a quarter of the distance to the closest other integer eigenvalue',
  },
  enunt: { ro: 'diferită de orice valoare proprie a lui A', en: 'different from every eigenvalue of A' },
  notiune: 'deplasare',
  abateri: {
    naturaMuPropriu: {
      ro: '{0} este o valoare proprie a lui A, deci matricea {0}I − A este singulară.',
      en: '{0} is an eigenvalue of A, so the matrix {0}I − A is singular.',
    },
    naturaAproapeMuPropriu: {
      ro: '{0} este o valoare proprie a lui A sau foarte aproape de una: ajunge ca elementele matricei {0}I − A să se schimbe cu cel mult 10⁻⁹ din cel mai mare modul al unui element al ei ca să devină singulară. În dublă precizie, un sistem cu ea se poate opri la o împărțire la 0.',
      en: '{0} is an eigenvalue of A or very close to one: changing the entries of the matrix {0}I − A by at most 10⁻⁹ of the largest absolute value of an entry is enough to make it singular. In double precision, solving a system with it may stop at a division by 0.',
    },
  },
  incalca: (v, { cu: [A] }) => (patrata(A) ? verifica(v, A) : null),
  genereaza({ cu: [A] }, rnd) {
    if (!patrata(A)) return intre(rnd, -5, 5) + 0.25
    const intregi = propriiIntregi(A)
    if (intregi.length === 0)
      return pana(
        () => intre(rnd, -5, 5) + 0.25,
        (x) => !verifica(x, A),
        () => 5.25,
      )
    const aleasa = alege(rnd, intregi)
    const altele = intregi.filter((l) => l !== aleasa)
    // valoarea căutată rămâne cea mai apropiată: distanța până la ea este o treime din cea până la vecina ei
    const vecina = altele.reduce((b, l) => (Math.abs(l - aleasa) < Math.abs(b - aleasa) ? l : b), altele[0] ?? aleasa + 1)
    return aleasa + (vecina - aleasa) / 4
  },
  oricare({ cu: [A] }, rnd) {
    return pana(
      () => intre(rnd, -20, 20) / 4,
      (x) => !patrata(A) || !verifica(x, A),
      () => 100.25,
    )
  },
}

export default natura

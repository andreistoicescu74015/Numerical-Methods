// Matrice cu o valoare proprie dominantă: una nenulă, cu modulul strict mai mare decât al oricărei alte
// valori proprii (cursul V). Poate fi multiplă, ca la matricea unitate: metoda puterii ajunge atunci la un
// vector propriu al ei.
import { ROTUNJIRI, abatere, asimetrie, intregi, laLimita, latimiBanda, matrice, oarecare, pana, sigurPozitivDefinita, type Abatere, type DefNatura } from './_comun'
import { capeteNeopuse, spectru } from './_spectru'
import { asemenea } from './asemenea'
import { verifica as faraOrtogonalitate } from './ortogonala'

// Toate valorile proprii ale unei matrice ortogonale au modulul 1, iar ele sunt egale doar la I și -I. O matrice la
// câteva rotunjiri de una dintre ele nu se judecă așa.
const ortogonalaDeparteDeI = (A: number[][]): boolean => !faraOrtogonalitate(A) && A.some((l, i) => l.some((x, j) => i !== j && Math.abs(x) > 1e-7))

export function verifica(A: number[][]): Abatere | null {
  let cate = 'una'
  if (latimiBanda(A).includes(0)) {
    // valorile proprii ale unei matrice triunghiulare sunt pe diagonală: contează cea mai mare și cea mai mică
    const [sus, jos] = [1, -1].map((s) => Math.max(0, ...A.map((l, i) => s * l[i])))
    if (sus === jos) cate = sus ? 'maiMulte' : 'nule'
    else if (!intregi(A) && Math.abs(sus - jos) <= ROTUNJIRI * Math.max(sus, jos)) cate = 'nesigur'
  } else if (ortogonalaDeparteDeI(A)) cate = 'maiMulte'
  // la una pozitiv definită, toate valorile proprii sunt pozitive
  else if (!sigurPozitivDefinita(A) && (asimetrie(A, '') || !capeteNeopuse(A))) cate = spectru(A)
  if (cate === 'una') return null
  if (cate === 'nesigur') return laLimita('naturaAproapeValoareDominanta')
  return abatere(cate === 'nule' ? 'naturaToateNule' : 'naturaValoareDominanta')
}

const natura: DefNatura = {
  id: 'cuValoareDominanta',
  tip: 'matrice',
  patrata: true,
  aleator: { ro: 'aleator: asemenea cu o matrice diagonală care are o valoare proprie dominantă', en: 'random: similar to a diagonal matrix that has a dominant eigenvalue' },
  meniu: { ordine: 145, titlu: { ro: 'cu o valoare proprie dominantă', en: 'with a dominant eigenvalue' } },
  notiune: 'valoare_dominanta',
  // conjugata unei valori proprii complexe este tot valoare proprie, cu același modul
  implica: [{ id: 'cuValoareReala' }],
  abateri: {
    naturaValoareDominanta: {
      ro: '{0} nu are o valoare proprie dominantă: cel puțin două valori proprii diferite au cel mai mare modul.',
      en: '{0} has no dominant eigenvalue: at least two different eigenvalues have the largest absolute value.',
    },
    naturaAproapeValoareDominanta: {
      ro: '{0} nu are o valoare proprie dominantă sau este foarte aproape de o matrice care nu are: primele două valori proprii în ordinea modulelor, sau doar modulele lor, sunt atât de apropiate încât diferența ar putea fi dată numai de rotunjiri. În dublă precizie nu se poate spune care dintre cele două este cazul.',
      en: '{0} has no dominant eigenvalue or is very close to a matrix that has none: the first two eigenvalues by absolute value, or only their absolute values, are so close that rounding errors alone could account for the difference. In double precision one cannot tell which is the case.',
    },
    naturaToateNule: { ro: '{0} nu are o valoare proprie dominantă: toate valorile ei proprii sunt 0.', en: '{0} has no dominant eigenvalue: all its eigenvalues are 0.' },
  },
  incalca: verifica,
  genereaza: ({ forma: [, n] }, rnd) => asemenea(n, rnd),
  // orice matrice întreagă care o are, oricât de aproape ar fi modulul următor
  oricare: ({ forma: [m, n] }, rnd) =>
    pana(
      () => matrice(m, n, () => oarecare(rnd)),
      (A) => !verifica(A),
      () => asemenea(n, rnd),
    ),
}

export default natura

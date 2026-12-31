// Matrice cu o valoare proprie dominantă: una nenulă, cu modulul strict mai mare decât al oricărei alte
// valori proprii (cursul V). Poate fi multiplă, ca la matricea unitate: metoda puterii ajunge atunci la un
// vector propriu al ei.
import { abatere, matrice, oarecare, ori, pana, type Abatere, type DefNatura } from './_comun'
import { asemenea } from './asemenea'

const norma = (M: number[][]): number => Math.hypot(...M.flat())
const urma = (M: number[][]): number => M.reduce((s, l, i) => s + l[i], 0)

// Urma lui Aᵏ este Σ λᵢᵏ, iar la un k mare rămân în ea doar valorile proprii de modul maxim. Numerele
// t_j = tr(Aᵏ⁺ʲ), j = 0 : n, sunt atunci în progresie geometrică, t_j = λʲt₀ cu t₀ ≠ 0, exact când toate
// acelea sunt egale cu λ (un sistem Vandermonde). Cu k = 2¹⁴, o valoare proprie cu modulul mai mic cu cel puțin 0.05%
// dispare din urme. Un k mai mare sau un prag mai strâns ar lăsa rotunjirile să despartă o valoare
// dominantă multiplă căreia îi lipsesc vectori proprii.
function verifica(A: number[][]): Abatere | null {
  const n = A.length
  let M = A
  for (let s = 0; s <= 14; s++) {
    const nm = norma(M)
    // o putere a unei matrice nilpotente este 0, până la rotunjirile produsului
    if (nm <= (s ? 1e-14 : 0)) return abatere('naturaToateNule')
    M = M.map((l) => l.map((x) => x / nm))
    if (s < 14) M = ori(M, M)
  }
  const t = [urma(M)]
  for (let j = 1; j <= n; j++) {
    M = ori(M, A)
    t.push(urma(M))
  }
  const lambda = t[1] / t[0]
  return t.every((x, j) => Math.abs(x - lambda ** j * t[0]) <= 1e-3 * Math.abs(lambda ** j * t[0])) ? null : abatere('naturaValoareDominanta')
}

const natura: DefNatura = {
  id: 'cuValoareDominanta',
  tip: 'matrice',
  patrata: true,
  aleator: { ro: 'aleator: asemenea cu o matrice diagonală care are o valoare proprie dominantă', en: 'random: similar to a diagonal matrix that has a dominant eigenvalue' },
  meniu: { ordine: 145, titlu: { ro: 'cu o valoare proprie dominantă', en: 'with a dominant eigenvalue' } },
  notiune: 'valoare_dominanta',
  abateri: {
    naturaValoareDominanta: {
      ro: '{0} nu are o valoare proprie dominantă: cel puțin două valori proprii diferite au, exact sau aproape, cel mai mare modul.',
      en: '{0} has no dominant eigenvalue: at least two different eigenvalues have, exactly or nearly, the largest absolute value.',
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

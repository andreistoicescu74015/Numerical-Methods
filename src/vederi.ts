// Matricele din formulele cursului (A = LU, A = LLᵀ, A = QR, μI − A, D⁻¹N...), calculate din
// starea de la pasul curent si aratate ca grile doar de citit. Pseudocodul ramane cel din curs,
// care scrie factorii peste A; aici se vede ce inseamna celulele lui. Calculul este in ajutoarele din
// src/biblioteca/factori.ts, pe care le cheama fisa; o inregistrare fara fisa le numeste prin `vederi`.
import { factoriCholesky, factoriCrout, factoriEliminare, factoriIteratie, factoriQR, matriceDeplasata, matriceReflector } from './biblioteca/factori'
import type { Vedere as VedereFisa } from './biblioteca/fisa'
import type { Algoritm } from './biblioteca/tipuri'
import type { Program } from './motor/ast'
import type { Intrari, Rezultat } from './motor/interpretor'
import type { Limba } from './motor/mesaje'
import type { Tablou } from './motor/valori'
import { moment } from './moment'

type Text = Record<Limba, string>

export interface Vedere {
  // numele grilei (L, U, Q, R, B, c...)
  nume: string
  text: Text
  tablou: Tablou
  // Elementele "i:j" (de la 1) care nu au inca valoare: se arata goale, nu ca 0. In `tablou` au 0.
  // Lipseste la matricele care au in orice moment toate elementele (U de la eliminare, Q, B...).
  necalculate?: ReadonlySet<string>
}

type Alg = Pick<Algoritm, 'vederi' | 'zerouri' | 'fisa'>

// felul matricelor din formula, ales de o inregistrare fara fisa (campul `vederi`): factorii
// eliminarii fara si cu pivotare, Crout, Cholesky, QR, reflectorul lui RFG, matricea μI − A a
// metodei puterii inverse, matricea de iteratie Jacobi si Gauss-Seidel
export type FelVederi = 'eliminare' | 'eliminarePP' | 'crout' | 'cholesky' | 'qr' | 'reflector' | 'deplasare' | 'jacobi' | 'gs'

// ajutorul fiecarui fel, cu numele tablourilor din pseudocodurile care il folosesc
const FELURI: Record<FelVederi, (alg: Alg) => VedereFisa[]> = {
  eliminare: (alg) => factoriEliminare('A', undefined, [alg.zerouri ?? []].flat().find((z) => z.tablou === 'A')?.zero),
  // P se arata doar la o fisa, care il cere prin ajutor
  eliminarePP: () => factoriEliminare('A', 'p').filter((v) => v.nume !== 'P'),
  crout: () => factoriCrout('A'),
  cholesky: () => factoriCholesky('A'),
  // t este al lui SQR; la QR nu se citeste
  qr: () => factoriQR('A', 'β', 't'),
  reflector: () => [matriceReflector('x', 'β', 'k')],
  deplasare: () => [matriceDeplasata('A', 'μ', 'z', 'y')],
  jacobi: () => factoriIteratie('jacobi', 'A', 'b'),
  gs: () => factoriIteratie('gs', 'A', 'b'),
}

export function vederi(alg: Alg, program: Program, rez: Rezultat, intrari: Intrari, k: number): Vedere[] {
  const lista = alg.fisa ? alg.fisa.vederi : alg.vederi && FELURI[alg.vederi](alg)
  if (!lista) return []
  const x = moment(alg.fisa ?? {}, program, rez, intrari, k)
  return lista.flatMap((v) => {
    // o intrare careia i s-a schimbat tipul (A scalar) lasa vederea fara tabloul ei
    try {
      const g = v.calcul(x)
      return g ? [{ nume: v.nume, text: v.text, ...('tablou' in g ? g : { tablou: g }) }] : []
    } catch {
      return []
    }
  })
}

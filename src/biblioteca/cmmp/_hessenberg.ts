// Ce impart ORTHT_H si ORTHT_HROT: matricea de la intrare, superior Hessenberg cu n + 1 linii, zerourile ei, sursele si
// partea din invariant despre forma matricei curente.
import type { Sursa } from '../../surse'
import { matrice } from '../factori'
import type { Intrare, Moment, Text, Zerouri } from '../fisa'
import * as gen from '../generatoare'
import { fataDe } from './_nescalat'

export const PROBLEMA: Sursa = { doc: 'seminar', nr: 3, loc: 'Problema 3.5' }
export const PROGRAME: Sursa = { doc: 'seminar', nr: 3, loc: 'secțiunea 3.5' }

export const MATRICEA_H: Intrare = {
  nume: 'H',
  tip: 'matrice',
  descriere: { ro: 'matricea de triangularizat', en: 'the matrix to triangularize' },
  ipoteze: [{ natura: 'hessenbergInalta', sursa: PROBLEMA }, { natura: 'coloaneIndependente' }],
}
export const ZEROURI_H: Zerouri = { tablou: 'H', zero: (i, j) => i > j + 1 }
export const TESTE_H = {
  forme: [1, 2, 3, 4, 5].map((n): { H: [number, number] } => ({ H: [n + 1, n] })),
  deOrdin: (n: number, r: () => number) => ({ H: gen.cuNatura('hessenbergInalta', [n + 1, n], r) }),
}

// Matricea curenta trebuie sa ramana superior Hessenberg, ca pasul urmator sa aiba din nou un singur element de anulat.
export const subSubdiagonala = (m: Moment): number => fataDe(matrice(m.stare, 'H'), matrice(m.intrari, 'H'), (i, j) => i > j + 1)
export const NICIUN_PAS: Text = {
  ro: 'Niciun pas nu s-a încheiat: matricea curentă este chiar H. Un pas lucrează doar pe două linii vecine, deci H trebuie să fie superior Hessenberg: cu zerouri sub prima subdiagonală.',
  en: 'No step is complete: the current matrix is H itself. A step works only on two neighbouring rows, so H must be upper Hessenberg: with zeros below the first subdiagonal.',
}

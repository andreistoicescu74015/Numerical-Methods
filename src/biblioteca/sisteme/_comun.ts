// Ce impart inregistrarile capitolului: texte, formule de cost, pseudocodul si etapele GPP.
import type { Etapa, Marimi, Text } from '../tipuri'

export const REZIDUU_PORNIRE: Text = { ro: 'reziduul aproximării de pornire, raportat la mărimea lui b', en: 'the residual of the starting approximation, relative to the size of b' }
export const TEST_OPRIRE: Text = { ro: 'testul de oprire: cât de departe este Ax de b după această trecere', en: 'the stopping test: how far Ax is from b after this sweep' }
export const GPP_DIRECT = {
  nume: { ro: 'eliminarea gaussiană cu pivotare parțială și substituția înapoi (S_GPP)', en: 'Gaussian elimination with partial pivoting and back substitution (S_GPP)' },
  flopi: (n: number) => Math.round((2 * n ** 3) / 3 + 2 * n * n),
}

// 2n³/3, costul eliminarii gaussiene pentru matricea patrata `nume`
export const eliminare = (nume: string) => (x: Marimi) => (2 * x.forme[nume][0] ** 3) / 3
// Flopii eliminarii pe o matrice banda n x n: la pasul k, r_k impartiri si r_k q_k actualizari de
// cate 2 flopi, cu r_k = min(r, n - k) si q_k = min(q, n - k)
export const banda = (n: number, r: number, q: number): number => {
  let s = 0
  for (let k = 1; k < n; k++) s += Math.min(r, n - k) * (2 * Math.min(q, n - k) + 1)
  return s
}

export const LIDER: Text = {
  ro: 'n × n, cu submatricele lider principale A[k] nesingulare (A[k] = primele k linii și coloane, k = 1 : n-1)',
  en: 'n × n, with nonsingular leading principal submatrices A[k] (A[k] = the first k rows and columns, k = 1 : n-1)',
}
export const TOLERANTA: Text = { ro: 'toleranța pentru ‖Ax − b‖ / ‖b‖, între 0 și 1', en: 'tolerance for ‖Ax − b‖ / ‖b‖, between 0 and 1' }
export const PORNIRE: Text = { ro: 'lungime n, aproximarea de pornire', en: 'length n, the starting approximation' }

// nota din "Cost in functie de n" pentru variantele banda, langa algoritmul plin: {0} este algoritmul, {1} perechea
export const NOTA_COST_BANDA: Text = {
  ro: 'A doua serie: {1} pe aceeași matrice, cu zerourile din afara benzii tratate ca orice element. Cartea cursului (paginile 107-108): dacă r ≪ n sau q ≪ n, numărul de operații al variantei bandă este ≪ 2n³/3. Raportul din tabel este costul numărat al lui {0} împărțit la cel al lui {1}, cu lățimile curente.',
  en: 'The second series: {1} on the same matrix, with the zeros outside the band treated like any entry. The book of the course (pages 107-108): if r ≪ n or q ≪ n, the number of operations of the banded variant is ≪ 2n³/3. The ratio in the table is the counted cost of {0} divided by that of {1}, with the current widths.',
}

export const ETAPE_GPP: Etapa[] = [
  {
    linii: [4, 5],
    tex: '|a_{i_k k}| = \\max_{i = k:n} |a_{ik}|',
    text: { ro: 'alegerea pivotului în coloana k, de la diagonală în jos; p_k reține linia lui', en: 'choosing the pivot in column k, on or below the diagonal; p_k records its row' },
  },
  {
    linii: [6, 7],
    tex: 'A \\leftarrow P_k A',
    text: {
      ro: 'liniile k și i_k se interschimbă de la coloana k încolo (P_k este matricea care face această interschimbare); multiplicatorii din coloanele dinainte rămân pe loc, de aceea în PA = LU coloana k a lui L este m_k permutată de interschimbările următoare (slide-ul "Factorizari LU rezultate din eliminarea gaussiana")',
      en: 'rows k and i_k are swapped from column k onwards (P_k is the matrix that performs this swap); the multipliers of the earlier columns stay in place, which is why in PA = LU column k of L is m_k permuted by the later swaps (slide "Factorizari LU rezultate din eliminarea gaussiana")',
    },
  },
  {
    linii: [8, 9],
    tex: '\\mu_{ik} = a_{ik} / a_{kk}, \\quad i = k+1 : n',
    text: { ro: 'multiplicatorii pasului k; după pivotare toți au modulul cel mult 1', en: 'the multipliers of step k; after pivoting they all have absolute value at most 1' },
  },
  {
    linii: [10, 12],
    tex: 'A \\leftarrow M_k A',
    text: {
      ro: 'din fiecare linie de sub pivot se scade linia pivotului înmulțită cu multiplicatorul ei (M_k este matricea care face aceste scăderi)',
      en: 'the pivot row times its multiplier is subtracted from every row below the pivot (M_k is the matrix that performs these subtractions)',
    },
  },
]

export const SURSA_GPP = `pentru k = 1 : n-1
    i_k ← argmax_{i=k:n} |a_ik|
    p_k ← i_k
    pentru j = k : n
        a_kj ↔ a_{i_k, j}
    pentru i = k+1 : n
        a_ik ← μ_ik = a_ik / a_kk
    pentru j = k+1 : n
        pentru i = k+1 : n
            a_ij ← a_ij - μ_ik a_kj`

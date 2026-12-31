// Ce ramane adevarat dupa fiecare pas complet al buclei exterioare: proprietatea pe care o
// folosesc demonstratiile din curs (A_k superior triunghiulara in primele k-1 coloane, coloanele
// lui L calculate din A = LLᵀ, ecuatiile deja rezolvate). Se verifica numeric, reconstruind din
// valorile din grila ce spune cursul si masurand abaterea. Enunturile si calculul sunt in ajutoarele din
// src/biblioteca/factori.ts, pe care le cheama fisa; o inregistrare fara fisa le numeste prin `invariant`.
import { invariantCholesky, invariantCrout, invariantEliminare, invariantInainte, invariantInapoi, invariantQR } from './biblioteca/factori'
import type { Invariant as InvariantFisa } from './biblioteca/fisa'
import type { Algoritm } from './biblioteca/tipuri'
import { buclaPrincipala, granite, moment } from './moment'
import type { Program } from './motor/ast'
import type { Intrari, Rezultat } from './motor/interpretor'
import type { Limba } from './motor/mesaje'
import { textSursa } from './surse'

type Text = Record<Limba, string>

// felul invariantului, ales de o inregistrare fara fisa (campul `invariant`)
export type FelInvariant = 'eliminare' | 'eliminarePP' | 'crout' | 'cholesky' | 'qr' | 'inainte' | 'inapoi'

// ajutorul fiecarui fel, cu numele tablourilor din pseudocodurile care il folosesc si cu locul din curs
const FELURI: Record<FelInvariant, InvariantFisa> = {
  eliminare: invariantEliminare('A', { doc: 'slide', curs: 'III', titlu: 'Triangularizare prin eliminare gaussiana' }),
  eliminarePP: invariantEliminare('A', { doc: 'slide', curs: 'III', titlu: 'Algoritmul GPP - Eliminare gaussiana cu pivotare partiala' }, 'p'),
  crout: invariantCrout('A', { doc: 'slide', curs: 'III', titlu: 'Factorizari LU compacte' }),
  cholesky: invariantCholesky('A', { doc: 'slide', curs: 'III', titlu: 'Sisteme simetrice pozitiv definite' }),
  qr: invariantQR('A', 'β', { doc: 'slide', curs: 'IV', titlu: 'Triangularizare ortogonala' }),
  inainte: invariantInainte('L', 'x', 'b', { doc: 'slide', curs: 'II', titlu: 'Rezolvarea sistemelor triunghiulare' }),
  inapoi: invariantInapoi('U', 'x', 'b', { doc: 'slide', curs: 'II', titlu: 'Rezolvarea sistemelor triunghiulare' }),
}

export interface Invariant {
  // pasii completi ai buclei exterioare la momentul verificat
  complete: number
  // toti pasii buclei au fost facuti
  final: boolean
  // pasul urmei la care s-a verificat (inceputul pasului urmator, sau iesirea din bucla)
  pas: number
  // variabila buclei exterioare la inceputul pasului verificat ("k = 2"); lipsa la iesirea din bucla
  variabila?: string
  tex: string
  text: Text
  // de ce se mentine enuntul dupa inca un pas, la orice pas; lipsa: fisa nu il are
  seMentine?: InvariantFisa['seMentine']
  // locul din curs; lipsa: gasit si verificat aici
  curs?: Text
  // cea mai mare abatere, raportata la marimea datelor
  abatere: number
}

// Invariantul algoritmului `alg` la ultima granita dintre pasii buclei principale de pana la pasul `k`
// (inclusiv). Pe un pseudocod modificat (alte capete de bucla) sau pe intrari de alta forma, reconstructia
// poate iesi din tablouri: atunci nu se arata nimic, in loc sa se opreasca aplicatia.
export function invariant(alg: Pick<Algoritm, 'invariant' | 'fisa'>, program: Program, rez: Rezultat, intrari: Intrari, k: number): Invariant | null {
  const inv = alg.fisa ? alg.fisa.invariant : alg.invariant && FELURI[alg.invariant]
  const linie = alg.fisa?.bucla
  const g = granite(program, rez, linie).filter((x) => x.pas <= k).at(-1)
  if (!inv || !g) return null
  try {
    const x = moment({ bucla: linie }, program, rez, intrari, g.pas)
    const abatere = inv.abatere(x)
    if (!Number.isFinite(abatere)) return null
    const b = buclaPrincipala(program, linie)
    const v = b?.tip === 'pentru' && !g.final ? x.scalari[b.var] : undefined
    return { complete: g.completi, final: g.final, pas: g.pas, variabila: b?.tip === 'pentru' && v !== undefined ? `${b.var} = ${v}` : undefined, tex: inv.tex(x), text: inv.text(x), seMentine: inv.seMentine, curs: inv.sursa && textSursa(inv.sursa), abatere }
  } catch {
    return null
  }
}

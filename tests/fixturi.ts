// Cazurile oracolului Python: cate un fisier pe algoritm, tests/fixtures/<ID>.json, scris de
// python/genereaza_fixturi.py din python/mn/alg/<ID>.py. Testele le citesc de aici, adunate.
import type { Intrari } from '../src/motor/interpretor'

export interface Caz {
  algoritm: string
  descriere: string
  intrari: Intrari
  // tablourile si scalarii asteptati la sfarsit, sau `final: 'stop'` cand algoritmul se opreste
  iesiri: Record<string, unknown>
}

const fisiere = import.meta.glob<{ cazuri: Caz[] }>('./fixtures/*.json', { eager: true, import: 'default' })

// cazurile fiecarui algoritm, dupa id-ul din numele fisierului
export const FIXTURI: Record<string, Caz[]> = Object.fromEntries(Object.entries(fisiere).map(([cale, f]) => [cale.slice('./fixtures/'.length, -'.json'.length), f.cazuri]))

// toate cazurile, in ordinea fisierelor
export default { cazuri: Object.values(FIXTURI).flat() }

// Problema și rularea unui algoritm, ca pe pagină, pentru testele funcțiilor pure din src/pagina.
import { algoritm } from '../src/biblioteca'
import { definitiiDin, textDinValoare, type Definitie, type TipIntrare } from '../src/intrari'
import type { Intrari } from '../src/motor/interpretor'
import { executa, type RulareCurenta, type StareProblema } from '../src/pagina/problema'

const tipul = (v: Intrari[string]): TipIntrare => (typeof v === 'number' ? 'scalar' : Array.isArray(v[0]) ? 'matrice' : 'vector')
export const definitiiCu = (valori: Intrari): Definitie[] => Object.entries(valori).map(([nume, v]) => ({ nume, tip: tipul(v), text: textDinValoare(v) }))

// un algoritm din bibliotecă pe exemplul lui, sau pe valorile date
export function problema(id: string, valori?: Intrari): StareProblema {
  const a = algoritm(id)!
  return { id, sursa: a.sursa, definitii: valori ? definitiiCu(valori) : definitiiDin(a), cifre: a.cifre ?? 0 }
}

// un pseudocod propriu
export const propriu = (sursa: string, valori: Intrari = {}): StareProblema => ({ id: 'propriu', sursa, definitii: definitiiCu(valori), cifre: 0 })

export function rulata(p: StareProblema): RulareCurenta {
  const r = executa(p, 'ro')
  if (r.fel === 'eroare') throw new Error(r.mesaj)
  return r.rulare
}

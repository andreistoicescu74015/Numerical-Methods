// Cat loc are rezumatul unui algoritm pe randul lui din catalog: id-ul, apoi textul, pe o singura linie, in coloana
// cursului lui. Latimile se calculeaza din fisierele de font, deci nu cer un browser.
import { fileURLToPath } from 'node:url'
import type { Algoritm } from '../src/biblioteca'
import { CAPITOLE } from '../src/biblioteca/catalog'
import { bucati, type Bucata } from '../src/scriere'
import { latimeaScrisa } from './fonturi'

const [sans, mono] = ['Sans', 'Mono'].map((f) => latimeaScrisa(fileURLToPath(new URL(`../src/fonturi/IBMPlex${f}-Regular.woff2`, import.meta.url))))

// coloanele catalogului, dupa curs, si marimea literei, a id-ului si a textului, la cele doua latimi ale ferestrei
const RANDUL: Record<number, { coloane: Record<string, number>; id: number; text: number }> = {
  1440: { coloane: { II: 234, III: 266, IV: 258, V: 244, VI: 288 }, id: 13, text: 13.2 },
  1280: { coloane: { II: 220, III: 249, IV: 240, V: 228, VI: 223 }, id: 12, text: 12.4 },
}
// intre id si text
const SPATIU = 5
// Latimile calculate difera de cele din browser cu cel mult 1.8 px.
export const REZERVA = 2
// indicii si exponentii, ca in Scris.css
const INDICE = 0.72

const latimea = (b: Bucata[], litera: number): number => b.reduce((s, x) => s + (x.fel === 'text' ? sans(x.text) * litera : latimea(x.bucati, x.fel === 'matrice' ? litera : litera * INDICE)), 0)

// Cati px raman liberi pe un rand al benzii de deasupra cardului dupa prima parte a textului unei etape, cea de pana la
// primul ";". Cel care desparte liniile unei matrice, [2 1; 5 7], nu conteaza.
export function locPeBanda(text: string): number {
  const [prima] = text.replace(/\[[^\]]*\]/g, (m) => m.replaceAll(';', ',')).split(';')
  return Math.round((496 - latimea(bucati(prima), 13.6)) * 10) / 10
}

// Cati px raman liberi pe rand dupa `text`, la fiecare latime a ferestrei; negativ: textul depaseste randul.
export function locRamas({ id, capitol }: Pick<Algoritm, 'id' | 'capitol'>, text: string): Record<number, number> {
  const { curs } = CAPITOLE.find((c) => c.id === capitol)!
  return Object.fromEntries(Object.entries(RANDUL).map(([fereastra, r]) => [fereastra, Math.round((r.coloane[curs] - SPATIU - mono(id) * r.id - latimea(bucati(text), r.text)) * 10) / 10]))
}

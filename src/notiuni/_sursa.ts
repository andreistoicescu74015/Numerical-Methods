// Randul "Sursa" al unei notiuni. Numele incepe cu "_", deci fisierul nu este un grup de notiuni.
import type { Limba } from '../motor/mesaje'
import { textSursa, type LocNotiune, type Sursa } from '../surse'

type Text = Record<Limba, string>

// `pentru` al unui loc din care este exemplul notiunii. Fara el, exemplul este ales pentru aplicatie.
export const EXEMPLUL: Text = { ro: 'Exemplul', en: 'Example' }

const cuMajuscula = (s: string): string => s[0].toUpperCase() + s.slice(1)

// Locul la inceput de rand: "Cartea cursului, secțiunea 2.7"
export const numeSursa = (s: Sursa): Text => {
  const { ro, en } = textSursa(s)
  return { ro: cuMajuscula(ro), en: cuMajuscula(en) }
}

const LISTA: Record<Limba, { cursuri: string; si: string }> = { ro: { cursuri: 'Cursurile', si: ' și ' }, en: { cursuri: 'Courses', si: ' and ' } }

// Fiecare loc o singura data, cursurile stranse: "Cursurile I și II; Seminarul 1, secțiunea 1.1.2." Un loc cu
// `pentru` vine dupa ele, cu numele lui: "Stabilitatea: cartea cursului, secțiunea 3.8."
export function randSursa(locuri: LocNotiune[]): Text {
  const inLimba = (l: Limba): string => {
    const faraNume = locuri.filter((s) => !s.pentru)
    const cursuri = [...new Set(faraNume.flatMap((s) => (s.doc === 'slide' ? [s.curs] : [])))].sort()
    const stranse = cursuri.length > 1 ? `${LISTA[l].cursuri} ${cursuri.slice(0, -1).join(', ')}${LISTA[l].si}${cursuri.at(-1)}` : null
    const texte = faraNume.map((s) => (s.doc === 'slide' && stranse ? stranse : textSursa(s)[l]))
    const cuNume = locuri.flatMap((s) => (s.pentru ? [`${s.pentru[l]}: ${textSursa(s)[l]}`] : []))
    const fraze = [[...new Set(texte)].join('; '), ...new Set(cuNume)].filter(Boolean)
    return fraze.map((f) => `${cuMajuscula(f)}.`).join(' ')
  }
  return { ro: inLimba('ro'), en: inLimba('en') }
}

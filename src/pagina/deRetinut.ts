// Blocul "De reținut" din fila Despre: ce trebuie să rămână din fișa unui algoritm, montat din câmpurile ei. Un
// rând fără câmp lipsește.
import { algoritm, type Algoritm } from '../biblioteca'
import { enunt, incalcate } from '../biblioteca/deduse'
import type { Echivalent, Exemplu } from '../biblioteca/fisa'
import { capat, type Capat } from '../contract'
import { formateaza } from '../i18n'
import type { Limba } from '../motor/mesaje'
import { natura } from '../natura'
import { relatii } from '../relatii'
import { DESPRE, FELURI } from '../texte/despre'

export interface DeRetinut {
  calculeaza: string | null
  mergePe: string[]
  cost: string
  // rudele despre care vorbește fișa, cu ce se câștigă față de ele
  fata: { ruda: Algoritm; castig: string }[]
  // cele ale căror fișe vorbesc despre algoritmul de aici, după fel
  altele: { fel: string; rude: Algoritm[] }[]
  biblioteci: Echivalent[]
}

const cuPunct = (t: string) => (t.endsWith('.') ? t : `${t}.`)

// Cum se încheie un exemplu, pe scurt. Unul care ajunge la capăt nu primește "corect": verificarea poate trece și pe
// alt răspuns decât cel căutat, cum trece la metoda puterii pornită fără componentă dominantă.
const sfarsit = (c: Capat, limba: Limba) => (c.final === 'gata' ? DESPRE.faraSemnal[limba] : c.final === 'altRezultat' ? DESPRE.gresit[limba] : formateaza(limba, DESPRE.oprit[limba], c.linie!, c.mesaj!))

// Algoritmii cu o cerință scrisă doar ca text ale căror exemple au fost citite: la MPI, matricele pe care se oprește cu
// toate cerințele respectate, [2 1; 1 2] și [14 −8; 16 −10], au valori proprii reale.
const CITITE = ['MPI']

// Pe ce intrări merge: fiecare cerință, cu ce se întâmplă fără ea pe exemplele fișei. Matricele apar toate, un vector
// doar când i se cere ceva; limitele scalarilor (lățimile benzii, toleranța) stau lângă câmpurile lor.
function mergePe(a: Algoritm, limba: Limba): string[] {
  const f = a.fisa!
  const incalca = f.exemple.map((e) => ({ e, cerinte: incalcate(f, e.valori, natura).map((x) => x.ipoteza) }))
  // cum se încheie exemplele, aflat rulându-le; cele care se încheie la fel dau un singur text
  const urmari = (exemple: Exemplu[]) => [...new Set(exemple.map((e) => sfarsit(capat(a, e.valori, e.cifre), limba)))].join(DESPRE.sau[limba])
  const randuri = f.intrari
    .filter((i) => i.tip !== 'scalar')
    .flatMap((i) => {
      const cerute = (i.ipoteze ?? []).filter((h) => !h.suficienta)
      const forma = `${i.nume}, ${i.descriere[limba]}`
      if (!cerute.length) return i.tip === 'matrice' ? [`${forma}.`] : []
      return cerute.map((h, k) => {
        // un exemplu care nu respectă mai multe cerințe stă la prima, cât timp cealaltă are unul al ei
        const ale = incalca.filter((x) => x.cerinte.includes(h))
        const doarAle = ale.filter((x) => x.cerinte[0] === h)
        const u = urmari((doarAle.length ? doarAle : ale).map((x) => x.e))
        return `${k === 0 ? forma : i.nume}, ${enunt(h, natura)[limba]}${u && formateaza(limba, DESPRE.altfel[limba], u)}.`
      })
    })
  // la un algoritm direct, o condiție suficientă spune altceva decât convergența
  const suficiente = f.fel !== 'iterativ' ? [] : f.intrari.flatMap((i) => (i.ipoteze ?? []).filter((h) => h.suficienta).map((h) => `${i.nume} ${enunt(h, natura)[limba]}`))
  if (suficiente.length) return [...randuri, formateaza(limba, DESPRE[suficiente.length === 1 ? 'oConditie' : 'conditii'][limba], suficiente.join('; '))]
  // Fără o astfel de condiție, cerințele unei metode iterative spun doar când se poate calcula o iterație: dacă un
  // exemplu le respectă pe toate și tot se oprește, blocul o spune. O cerință scrisă doar ca text nu se poate verifica
  // aici: fără o citire a exemplelor (CITITE), rândul lipsește.
  const verificate = CITITE.includes(a.id) || f.intrari.every((i) => (i.ipoteze ?? []).every((h) => h.natura))
  const oprite = f.fel === 'iterativ' && verificate ? incalca.filter((x) => !x.cerinte.length && x.e.final !== 'gata').map((x) => x.e) : []
  return oprite.length ? [...randuri, formateaza(limba, DESPRE.nuAjung[limba], urmari(oprite))] : randuri
}

export function deRetinut(a: Algoritm, limba: Limba): DeRetinut {
  const f = a.fisa
  const altele = new Map<string, Algoritm[]>()
  for (const r of relatii(a.id)) if (r.inversa && r.fel) altele.set(FELURI[r.fel][limba], [...(altele.get(FELURI[r.fel][limba]) ?? []), r.alg])
  return {
    calculeaza: f ? cuPunct(f.rezumat[limba]) : null,
    mergePe: f ? mergePe(a, limba) : [],
    cost: cuPunct(a.cost[limba]),
    fata: (f?.legaturi ?? []).map((l) => ({ ruda: algoritm(l.cu)!, castig: (l.castig ?? l.schimbare)[limba] })),
    altele: [...altele].map(([fel, rude]) => ({ fel, rude })),
    biblioteci: f?.echivalent ?? [],
  }
}

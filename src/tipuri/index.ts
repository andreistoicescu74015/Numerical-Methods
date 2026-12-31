// Tipurile de matrice: paginile din src/tipuri/<id>.ts, adunate în ordine, și ce arată o pagină fără să o scrie
// nimeni. Definiția vine din noțiunile naturilor, desenul din valorile generate, legăturile cu alte tipuri din
// `implica`, algoritmii din fișe, răspunsul la "este matricea mea de tipul acesta?" din `incalca`. Generatorul este
// cel al naturii (`genereaza` din src/natura.ts), iar textul unei abateri îl dă `textAbatere` din src/intrari.ts.
import { BIBLIOTECA, type Algoritm } from '../biblioteca'
import { NATURI, genereaza, implicate, incalca, natura, rndDeterminist, type Abatere } from '../natura'
import type { Latimi, Matrice, Text, TipMatrice } from './_forma'

export type { Afirmatie, Exemplu, Fapt, OperatieTip, TipMatrice } from './_forma'

// Fiecare fișier din acest dosar exportă implicit o pagină. Cele cu numele început cu "_" nu sunt pagini.
const fisiere = import.meta.glob<TipMatrice>(['./*.ts', '!./_*.ts', '!./index.ts'], { eager: true, import: 'default' })

// Un fișier al cărui nume nu este id-ul paginii oprește încărcarea: adresa lui nu ar duce la ea.
export const TIPURI: TipMatrice[] = Object.entries(fisiere)
  .map(([cale, t]) => {
    if (cale !== `./${t.id}.ts`) throw new Error(`${cale}: pagina are id-ul "${t.id}"`)
    return t
  })
  .sort((a, b) => a.ordine - b.ordine || (a.id < b.id ? -1 : 1))

export const tip = (id: string): TipMatrice | undefined => TIPURI.find((t) => t.id === id)
export const tipDupaNatura = (id: string): TipMatrice | undefined => TIPURI.find((t) => t.naturi.includes(id))

// Noțiunile care definesc tipul: cele ale naturilor lui, fiecare o dată.
export const definitii = (t: Pick<TipMatrice, 'naturi'>): string[] => [...new Set(t.naturi.flatMap((id) => natura(id)?.notiune ?? []))]

// ---------------------------------------------------------------- desenul

export interface Desen {
  // pozițiile în care măcar o valoare generată este nenulă
  nenul: boolean[][]
  // a_ij = a_ji în toate valorile generate
  simetric: boolean
}

// Desenul unei naturi la ordinul n, din valori generate, întotdeauna aceleași. Fără tipar de zerouri iese plin, deci
// spune ceva doar prin `simetric`. `latimi` alege banda care se desenează. null: natura nu este a unei matrice.
export function desenTip(id: string, n: number, latimi?: Latimi): Desen | null {
  if (natura(id)?.tip !== 'matrice') return null
  const rnd = rndDeterminist(1)
  const valori = Array.from({ length: 60 }, () => genereaza({ tip: 'matrice', natura: id, forma: [n, n], latimi }, rnd) as Matrice)
  const pozitii = <T>(f: (i: number, j: number) => T): T[][] => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => f(i, j)))
  return {
    nenul: pozitii((i, j) => valori.some((A) => A[i][j] !== 0)),
    simetric: pozitii((i, j) => valori.every((A) => A[i][j] === A[j][i])).flat().every(Boolean),
  }
}

// ---------------------------------------------------------------- legăturile cu alte tipuri

// Naturile care cer două lucruri deodată: o fișă le cere pe rând, dar înregistrările în forma veche le numesc încă. Se
// șterg odată cu ele.
const COMPUSE: Record<string, string[]> = {
  bandaLider: ['banda', 'lider'],
  bandaNesingulara: ['banda', 'nesingulara'],
  superiorBanda: ['superior', 'banda'],
}
// forma pătrată o are orice tip, deci nu spune nimic despre el
const deLa = (id: string): string[] => [...implicate(id).keys()].filter((x) => x !== 'patrata')

export interface Inrudita {
  // natura celuilalt tip
  natura: string
  // naturile paginii de care ține legătura: doar inferior triunghiulara este și inferior Hessenberg
  din: string[]
}
const inrudite = (t: Pick<TipMatrice, 'naturi'>, altele: string[], leaga: (a: string, alta: string) => boolean): Inrudita[] =>
  altele.filter((x) => !t.naturi.includes(x) && !(x in COMPUSE)).flatMap((x) => {
    const din = t.naturi.filter((id) => leaga(id, x))
    return din.length ? [{ natura: x, din }] : []
  })

// Ce mai este orice matrice de acest tip: naturile pe care le implică ale lui, de la cele mai apropiate.
export const esteSi = (t: Pick<TipMatrice, 'naturi'>): Inrudita[] => inrudite(t, [...new Set(t.naturi.flatMap(deLa))], (id, alta) => deLa(id).includes(alta))
// Tipurile ale căror matrice sunt toate de acest tip.
export const cuprinde = (t: Pick<TipMatrice, 'naturi'>): Inrudita[] => inrudite(t, NATURI.filter((d) => d.tip === 'matrice' && d.incalca).map((d) => d.id), (id, alta) => deLa(alta).includes(id))

// ---------------------------------------------------------------- algoritmii

export interface AlgoritmDeTip {
  id: string
  // 'cere': o ipoteză a lui este chiar tipul; 'suficient': tipul este condiția cu care reușește sigur;
  // 'adaptat': folosește zerourile sau simetria unui tip mai larg, din care face parte și acesta (Gb la tridiagonală)
  fel: 'cere' | 'suficient' | 'adaptat'
  // intrarea în care se pune matricea
  intrare: string
  // natura paginii și ipoteza algoritmului care îi leagă
  natura: string
  prin: string
  // ce mai cere de la aceeași intrare și tipul nu dă
  inPlus: string[]
  // algoritmul din care este adaptat la această structură și ce se câștigă
  baza?: string
  castig?: Text
}

const desface = (ids: string[]): string[] => [...new Set(ids.flatMap((id) => COMPUSE[id] ?? [id]))]

// Naturile pe care le cere o intrare și cele care doar garantează reușita, din fișă sau din forma veche.
function ipoteze(a: Algoritm, intrare: string): { cerute: string[]; suficiente: string[] } {
  const h = a.fisa?.intrari.find((i) => i.nume === intrare)?.ipoteze
  if (h) return { cerute: desface(h.flatMap((x) => (!x.suficienta && x.natura) || [])), suficiente: h.flatMap((x) => (x.suficienta && x.natura) || []) }
  const i = a.intrari.find((x) => x.nume === intrare)
  return { cerute: desface(i?.naturi ?? (i?.natura ? [i.natura] : [])), suficiente: !i?.garantie ? [] : i.garantie === 'dominanta' ? ['dominanta'] : ['dominanta', 'spd'] }
}

interface Adaptare {
  baza: string
  // numele care diferă, de aici în bază
  nume: Record<string, string>
  castig?: Text
}
// Algoritmii din care este adaptat la o structură. Când o funcție construiește matricea bazei din alte intrări
// (I + uvᵀ, din u și v), nicio intrare de aici nu are tipul, deci legătura nu spune nimic despre el.
const adaptari = (a: Algoritm): Adaptare[] =>
  a.fisa
    ? a.fisa.legaturi.flatMap((l) => (l.fel === 'structura' && typeof l.intrari !== 'function' ? [{ baza: l.cu, nume: l.intrari ?? {}, castig: l.castig }] : []))
    : a.varianta
      ? [{ baza: a.varianta.baza, nume: a.varianta.numeInBaza ?? {}, castig: a.varianta.castig }]
      : []

const FELURI: AlgoritmDeTip['fel'][] = ['cere', 'suficient', 'adaptat']

// Algoritmii care folosesc tipul: întâi cei care îl cer, apoi cei pe care îi garantează, la urmă cei adaptați la un
// tip mai larg. Un algoritm care merge pe orice matrice pătrată sau nesingulară nu folosește tipul, deci lipsește.
export function algoritmiiTipului(t: Pick<TipMatrice, 'naturi'>, biblioteca: Algoritm[] = BIBLIOTECA): AlgoritmDeTip[] {
  const nenule = (id: string) => desenTip(id, 5)?.nenul ?? []
  // `alta` cere zerouri pe care natura `id` nu le are: algoritmul este al unui tip mai îngust
  const maiIngusta = (alta: string, id: string) => nenule(alta).some((l, i) => l.some((x, j) => !x && nenule(id)[i]?.[j]))
  const rez = biblioteca.flatMap((a) => {
    const gasite = a.intrari.filter((i) => i.tip === 'matrice').flatMap(({ nume }) =>
      t.naturi.flatMap((id): AlgoritmDeTip[] => {
        const { cerute, suficiente } = ipoteze(a, nume)
        const are = deLa(id)
        const inPlus = cerute.filter((x) => !are.includes(x) && x !== 'patrata')
        // Structura la care este adaptat este ce cere în plus față de bază, de la aceeași intrare; câștigul ține de
        // tip doar când tipul o are.
        const [structura] = adaptari(a).flatMap(({ baza, nume: altele, castig }) => {
          const b = biblioteca.find((x) => x.id === baza)
          const prin = b && cerute.find((x) => are.includes(x) && !ipoteze(b, altele[nume] ?? nume).cerute.includes(x))
          return prin ? [{ prin, baza, castig }] : []
        })
        const rand = (fel: AlgoritmDeTip['fel'], prin: string) => [{ id: a.id, fel, intrare: nume, natura: id, prin, inPlus, baza: structura?.baza, castig: structura?.castig }]
        if (cerute.includes(id)) return rand('cere', id)
        if (suficiente.includes(id)) return rand('suficient', id)
        return structura && !inPlus.some((x) => maiIngusta(x, id)) ? rand('adaptat', structura.prin) : []
      }),
    )
    return gasite.sort((x, y) => FELURI.indexOf(x.fel) - FELURI.indexOf(y.fel)).slice(0, 1)
  })
  return rez.sort((x, y) => FELURI.indexOf(x.fel) - FELURI.indexOf(y.fel))
}

// ---------------------------------------------------------------- "este matricea mea de tipul acesta?"

type Loc = [number, number]
export interface Raspuns {
  natura: string
  // null: da
  abatere: Abatere | null
  // elementele numite de abatere, de la 1: cele care se marchează pe matrice
  elemente: Loc[]
}

const unul = ([i, j]: number[]): Loc[] => [[i, j]]
const oglindite = ([i, j]: number[]): Loc[] => [[i, j], [j, i]]
const pePrincipala = ([i]: number[]): Loc[] => [[i, i]]
// Elementele numite de o abatere, din argumentele ei, după cheie. Lipsa: abaterea este despre toată matricea, o linie
// sau o coloană (rangul, norma unei coloane).
const ELEMENTE: Record<string, (args: number[]) => Loc[]> = {
  naturaTiparDiagonala: unul,
  naturaInferior: unul,
  naturaSuperior: unul,
  naturaBidiagonalaInf: unul,
  naturaBidiagonalaSup: unul,
  naturaTridiagonala: unul,
  naturaHessenberg: unul,
  naturaHessenbergInf: unul,
  naturaPermutareElement: unul,
  naturaNesimetrica: oglindite,
  naturaSimetrica: oglindite,
  naturaDiagonala: pePrincipala,
  naturaDiagonalaUnitate: pePrincipala,
  naturaDominanta: pePrincipala,
  naturaTriunghiulara: ([i, j, k, l]) => [[i, j], [k, l]],
  naturaBanda: ([, , i, j]) => [[i, j]],
  naturaFaraBanda: ([n]) => [[n, 1], [1, n]],
}

// Câte un răspuns pentru fiecare natură a paginii.
export const verificaTip = (t: Pick<TipMatrice, 'naturi'>, A: Matrice): Raspuns[] =>
  t.naturi.map((id) => {
    const abatere = incalca(id, A)
    return { natura: id, abatere, elemente: abatere ? (ELEMENTE[abatere.cheie]?.(abatere.args as number[]) ?? []) : [] }
  })

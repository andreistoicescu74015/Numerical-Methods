// Tipurile de matrice: paginile din src/tipuri/<id>.ts, adunate în ordine, și ce arată o pagină fără să o scrie
// nimeni. Definiția vine din noțiunile naturilor, desenul din valorile generate, legăturile cu alte tipuri din
// `implica`, algoritmii din fișe, răspunsul la "este matricea mea de tipul acesta?" din `incalca`, iar dacă o operație
// păstrează tipul, din afirmațiile despre ea (_raspuns.ts). Generatorul este cel al naturii (`genereaza` din
// src/natura.ts), iar textul unei abateri îl dă `textAbatere` din src/intrari.ts.
import { BIBLIOTECA, type Algoritm } from '../biblioteca'
import type { Problema } from '../biblioteca/fisa'
import { formateaza } from '../i18n'
import type { Limba } from '../motor/mesaje'
import { NATURI, STRUCTURI, genereaza, implicate, incalca, natura, rndDeterminist, type Abatere } from '../natura'
import type { Latimi, Matrice, Text, TipMatrice } from './_forma'
import { cuVerb, numele, tipul } from './_raspuns'

export type { Afirmatie, Exemplu, Fapt, OperatieTip, TipMatrice } from './_forma'
export { felurile, randOperatie, raspunsOperatie, tipul, type RandOperatie, type RaspunsOperatie } from './_raspuns'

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

// Naturi care nu sunt tipuri de matrice, deci nu au pagină și nu sunt rude: condițiile pe care le cere un algoritm și
// cele care cer două lucruri deodată.
const NU_TIPURI = ['patrata', 'inalta', 'diagonalaNenula', 'liniiNenule', 'coloaneIndependente', 'bandaLider', 'bandaNesingulara', 'superiorBanda']
const deLa = (id: string): string[] => [...implicate(id).keys()]

export interface Inrudita {
  // natura celuilalt tip
  natura: string
  // naturile paginii de care ține legătura: doar inferior triunghiulara este și inferior Hessenberg
  din: string[]
}
const inrudite = (t: Pick<TipMatrice, 'naturi'>, altele: string[], leaga: (a: string, alta: string) => boolean): Inrudita[] =>
  altele.filter((x) => !t.naturi.includes(x) && !NU_TIPURI.includes(x)).flatMap((x) => {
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
  // 'cere': o ipoteză a lui este chiar tipul sau o natură care nu este în meniu și ține de el (`tipulCerut`);
  // 'data': nu cere tipul de la nicio intrare; matricea problemei o dau alte intrări (`matrice`) și are mereu tipul sau, când
  // nu este pătrată, zerourile lui în primele n linii;
  // 'suficient': tipul este condiția cu care reușește sigur;
  // 'adaptat': folosește zerourile sau simetria unui tip mai larg, din care face parte și acesta (Gb la tridiagonală)
  fel: 'cere' | 'data' | 'suficient' | 'adaptat'
  // intrarea în care se pune matricea; lipsa: doar la 'data'
  intrare?: string
  // doar la 'data': care este matricea și ce intrări o dau
  matrice?: Text
  // naturile paginii pentru care ține rândul și ipoteza algoritmului care îi leagă de ele; la 'data', primul tip al matricei
  // care este pe pagină
  naturi: string[]
  prin: string
  // ce mai cere de la aceeași intrare, în afară de `prin`, și tipul nu dă; la 'data', ce mai este mereu matricea
  inPlus: string[]
  // algoritmul care nu cere tipul și ce se câștigă față de el: cel din care este adaptat sau, pentru unul care cere
  // chiar tipul, și o altă metodă (Cholesky față de eliminare)
  baza?: string
  castig?: Text
}

// Naturile pe care le cere o intrare și cele care doar garantează reușita, din fișă sau din forma veche.
function ipoteze(a: Algoritm, intrare: string): { cerute: string[]; suficiente: string[] } {
  const h = a.fisa?.intrari.find((i) => i.nume === intrare)?.ipoteze
  if (h) return { cerute: h.flatMap((x) => (!x.suficienta && x.natura) || []), suficiente: h.flatMap((x) => (x.suficienta && x.natura) || []) }
  const i = a.intrari.find((x) => x.nume === intrare)
  return { cerute: i?.naturi ?? (i?.natura ? [i.natura] : []), suficiente: !i?.garantie ? [] : i.garantie === 'dominanta' ? ['dominanta'] : ['dominanta', 'spd'] }
}

// Tipul din meniu de care ține o ipoteză: natura ei, dacă este în meniu, altfel primul și cel mai apropiat tip din `implica`
// (superior Hessenberg, la una cvasi-superior triunghiulară). Un tip este al unei matrice pătrate, deci o natură a
// matricelor cu n + 1 linii și n coloane nu îl poate implica: pentru ea, primul tip cu același desen în primele n
// linii; una plină sub un triunghi superior nu se vede. O condiție fără zerouri și fără simetrie (diagonala nenulă, coloanele
// independente) nu ține de niciun tip, deci rămâne ea însăși.
const tipuriCerute = new Map<string, string>()
function tipulCerut(id: string): string {
  const desen = (x: string) => JSON.stringify(desenTip(x, 5))
  const cuAcelasiDesen = () => STRUCTURI.find((x) => desen(x) === desen(id))
  if (!tipuriCerute.has(id)) {
    const tip = deLa(id).find((x) => natura(x)?.meniu) ?? cuAcelasiDesen()
    tipuriCerute.set(id, !tip || tip === 'oarecare' ? id : tip)
  }
  return tipuriCerute.get(id)!
}

interface Comparatie {
  fel: 'structura' | 'metoda'
  baza: string
  // numele care diferă, de aici în bază
  nume: Record<string, string>
  castig?: Text
}
// Algoritmii cu care se compară: întâi cei din care este adaptat la o structură, apoi celelalte metode. Când o funcție
// construiește matricea bazei din alte intrări (I + uvᵀ, din u și v), nicio intrare de aici nu are tipul: atunci îl
// spune `matrice` din fișă, citită de `dinMatrice`.
const comparatii = (a: Algoritm): Comparatie[] =>
  (['structura', 'metoda'] as const).flatMap((fel) => (a.fisa?.legaturi ?? []).flatMap((l) => (l.fel === fel && typeof l.intrari !== 'function' ? [{ fel, baza: l.cu, nume: l.intrari ?? {}, castig: l.castig }] : [])))

// Rândul unui algoritm a cărui matrice o dau alte intrări. Câștigul este față de prima legătură, întâi una de structură,
// cu un algoritm care nu are și el tipul.
const dinMatrice = (a: Algoritm, naturi: string[], biblioteca: Algoritm[]): AlgoritmDeTip[] => {
  const m = a.fisa?.matrice
  const ale = m?.naturi.filter((x) => naturi.includes(x)) ?? []
  if (!m || !ale.length) return []
  const [prin] = ale
  const naturile = (b: Algoritm) => [...(b.fisa?.matrice?.naturi ?? []), ...b.intrari.flatMap((i) => (i.tip === 'matrice' ? ipoteze(b, i.nume).cerute : []))]
  // și printr-unul mai îngust: o matrice pozitiv definită este simetrică
  const areTipul = (b: Algoritm) => naturile(b).some((x) => tipulCerut(x) === prin || deLa(x).includes(prin))
  const l = (['structura', 'metoda'] as const).flatMap((fel) => a.fisa!.legaturi.filter((x) => x.fel === fel)).find((x) => biblioteca.some((b) => b.id === x.cu && !areTipul(b)))
  return [{ id: a.id, fel: 'data', matrice: m.text, naturi: ale, prin, inPlus: m.naturi.filter((x) => !deLa(prin).includes(x)), baza: l?.cu, castig: l?.castig }]
}

// Ce se află direct pe o matrice triunghiulară: un sistem și inversa prin substituție, determinantul și valorile proprii
// de pe diagonală, iar o eliminare nu are ce pregăti.
const DIRECT_PE_TRIUNGHI: (Problema | undefined)[] = ['triangularizare', 'factorizare', 'sistem', 'inversa', 'determinant', 'valoriProprii']

const FELURI: AlgoritmDeTip['fel'][] = ['cere', 'data', 'suficient', 'adaptat']

// Algoritmii care folosesc tipul: întâi cei care îl cer, apoi cei cu matricea dată de alte intrări, cei pe care îi
// garantează, la urmă cei adaptați la un tip mai larg. Un algoritm care merge pe orice matrice pătrată sau nesingulară nu
// folosește tipul, deci lipsește.
export function algoritmiiTipului(t: Pick<TipMatrice, 'naturi'>, biblioteca: Algoritm[] = BIBLIOTECA): AlgoritmDeTip[] {
  const nenule = (id: string) => desenTip(id, 5)?.nenul ?? []
  // `alta` cere zerouri pe care natura `id` nu le are: algoritmul este al unui tip mai îngust
  const maiIngusta = (alta: string, id: string) => nenule(alta).some((l, i) => l.some((x, j) => !x && nenule(id)[i]?.[j]))
  const triunghiulara = (id: string) => {
    const x = nenule(id)
    return x.length > 0 && (x.every((l, i) => l.every((e, j) => !e || i <= j)) || x.every((l, i) => l.every((e, j) => !e || i >= j)))
  }
  // Pe o matrice triunghiulară, un algoritm adaptat la un tip mai larg (Gb, la bandă) nu are ce câștiga la o problemă
  // care se rezolvă direct, iar comparația cu metoda pentru o matrice plină ar fi falsă. Rămân cei care cer ei înșiși o
  // matrice triunghiulară.
  const inutil = (a: Algoritm, id: string, cerute: string[]) => DIRECT_PE_TRIUNGHI.includes(a.fisa?.problema) && triunghiulara(id) && !cerute.some(triunghiulara)
  const rez = biblioteca.flatMap((a) => {
    const gasite = a.intrari.filter((i) => i.tip === 'matrice').flatMap(({ nume }) =>
      t.naturi.flatMap((id): AlgoritmDeTip[] => {
        const { cerute, suficiente } = ipoteze(a, nume)
        const are = deLa(id)
        const inPlus = cerute.filter((x) => !are.includes(x))
        // Câștigul vine din ce cere în plus față de bază, de la aceeași intrare, deci ține de tip doar când tipul îl
        // are. La altă metodă trebuie să fie chiar tipul: altfel câștigul poate veni din altă parte.
        const [dinTip] = comparatii(a).flatMap(({ fel, baza, nume: altele, castig }) => {
          const b = biblioteca.find((x) => x.id === baza)
          const aleBazei = b && ipoteze(b, altele[nume] ?? nume).cerute.map(tipulCerut)
          const prin = aleBazei && cerute.find((x) => (tipulCerut(x) === id || (fel === 'structura' && are.includes(x) && !NU_TIPURI.includes(x))) && !aleBazei.includes(tipulCerut(x)))
          return prin ? [{ prin, baza, castig }] : []
        })
        const rand = (fel: AlgoritmDeTip['fel'], prin: string) => [{ id: a.id, fel, intrare: nume, naturi: [id], prin, inPlus: inPlus.filter((x) => x !== prin), baza: dinTip?.baza, castig: dinTip?.castig }]
        const cere = cerute.includes(id) ? id : cerute.find((x) => tipulCerut(x) === id)
        if (cere) return rand('cere', cere)
        if (suficiente.includes(id)) return rand('suficient', id)
        return dinTip && !inPlus.some((x) => maiIngusta(x, id)) && !inutil(a, id, cerute) ? rand('adaptat', dinTip.prin) : []
      }),
    )
    // același rând pentru toate naturile paginii care îl au la fel; dacă diferă, rămâne cel mai apropiat de tip
    const [primul, ...restul] = gasite.sort((x, y) => FELURI.indexOf(x.fel) - FELURI.indexOf(y.fel))
    if (!primul) return dinMatrice(a, t.naturi, biblioteca)
    const laFel = (x: AlgoritmDeTip) => x.fel === primul.fel && x.intrare === primul.intrare && x.inPlus.join() === primul.inPlus.join()
    return [{ ...primul, naturi: [primul, ...restul.filter(laFel)].flatMap((x) => x.naturi) }]
  })
  return rez.sort((x, y) => FELURI.indexOf(x.fel) - FELURI.indexOf(y.fel))
}

// ---------------------------------------------------------------- "este matricea mea de tipul acesta?"

type Loc = [number, number]
export interface Raspuns {
  natura: string
  // null: da; cu `laLimita`, dubla precizie nu poate hotărî, deci răspunsul nu este nici da, nici nu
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
  naturaDiagonalaUnitate: pePrincipala,
  naturaDominanta: pePrincipala,
  naturaTriunghiulara: ([i, j, k, l]) => [[i, j], [k, l]],
  naturaFaraBanda: ([n]) => [[n, 1], [1, n]],
}

// Câte un răspuns pentru fiecare natură a paginii. Dacă matricea este de tipul paginii spune `esteDeTip`: pe pagina
// "Matrice nesingulară", una singulară are un da la natura `singulara`.
export const verificaTip = (t: Pick<TipMatrice, 'naturi'>, A: Matrice): Raspuns[] =>
  t.naturi.map((id) => {
    const abatere = incalca(id, A)
    return { natura: id, abatere, elemente: abatere ? (ELEMENTE[abatere.cheie]?.(abatere.args as number[]) ?? []) : [] }
  })

// Este matricea de tipul din titlu? Răspunsul verificării și bifa din lista tipurilor. 'laLimita': dubla precizie nu poate
// hotărî.
export function esteDeTip(t: Pick<TipMatrice, 'naturi' | 'tipul'>, A: Matrice): 'da' | 'nu' | 'laLimita' {
  const abateri = verificaTip({ naturi: tipul(t) }, A).map((r) => r.abatere)
  return abateri.includes(null) ? 'da' : abateri.some((a) => a!.laLimita) ? 'laLimita' : 'nu'
}

// Ce spune verificarea la un da, despre matricea numită `nume`: "A" sau, când nu este cea din intrări, TEXTE_TIPURI.matricea.
// Fără un text al paginii: "A este tridiagonală: doar zerouri în afara ...", "A are o valoare proprie dominantă: ...".
export function textConfirmare(t: Pick<TipMatrice, 'definitie' | 'confirmare'>, id: string, limba: Limba, nume: string): string {
  const scris = t.confirmare?.[id]
  if (scris) return formateaza(limba, scris[limba], nume)
  const definitia = t.definitie[limba].replace(/^\p{Lu}(?=\p{Ll}| )/u, (x) => x.toLowerCase())
  return `${nume} ${cuVerb([numele(id, limba)], limba)}: ${definitia}`
}

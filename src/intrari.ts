// Intrarile se editeaza ca text: o linie pe rand sau cu ";" intre linii, numerele despartite prin spatii sau virgule.
// O definitie are nume, tip si textul cu valorile; biblioteca da definitiile de pornire.
import { algoritm, type Algoritm, type Intrare } from './biblioteca'
import { urma, type Intrari, type Rezultat } from './motor/interpretor'
import { mesaj, type Limba } from './motor/mesaje'
import { parseaza } from './motor/parser'
import { linii as liniileMatricei } from './motor/valori'
import { TEXTE, formateaza, type CheieText } from './i18n'
import { TEXTE_ABATERI, esteDeForma, esteMatrice, esteVector, genereaza, incalca, matriceIteratie, razaSpectrala, type Abatere, type Natura, type Structura, type Valoare } from './natura'

export type TipIntrare = Intrare['tip']

export interface Definitie {
  nume: string
  tip: TipIntrare
  text: string
  // tipul ales din meniu pentru o matrice; lipsa: cel cerut de algoritm
  structura?: Structura
}

export class EroareIntrare extends Error {}

export function textDinValoare(v: Intrare['exemplu']): string {
  if (typeof v === 'number') return String(v)
  if (Array.isArray(v[0])) return (v as number[][]).map((l) => l.join(' ')).join('\n')
  return (v as number[]).join(' ')
}

export function definitiiDin(alg: Algoritm): Definitie[] {
  return alg.intrari.map((i) => ({ nume: i.nume, tip: i.tip, text: textDinValoare(i.exemplu) }))
}

const EXEMPLE: Record<TipIntrare, string> = { matrice: '1 2\n3 4', vector: '1 2 3', scalar: '1' }
const NUME: Record<TipIntrare, string[]> = { matrice: ['A', 'B', 'C', 'L', 'U'], vector: ['x', 'b', 'y', 'z', 'v'], scalar: ['c', 'tol', 't', 'r'] }

// O definitie noua, cu primul nume liber pentru tipul ei.
export function definitieNoua(existente: Definitie[], tip: TipIntrare): Definitie {
  const luate = new Set(existente.map((d) => d.nume))
  const nume = NUME[tip].find((n) => !luate.has(n)) ?? `${NUME[tip][0]}${existente.length + 1}`
  return { nume, tip, text: EXEMPLE[tip] }
}

// „0,5” si „0,5 1,5” sunt zecimale cu virgula; „1,2,3”, „1, 2, 3” si „1.5,2.5” sunt numere despartite prin virgula.
export function virgulaZecimala(linie: string): string {
  const t = linie.trim()
  if (!/\d,\d/.test(t) || /,\s|\s,/.test(t) || /^\S*(\.\d*,\d|,\d+\.\d)\S*$/.test(t)) return t
  if (/[\s;]/.test(t) || !/,.*,/.test(t)) return t.replace(/(\d),(\d)/g, '$1.$2')
  return t
}

function numere(linie: string, nume: string): number[] {
  const parti = virgulaZecimala(linie).split(/[\s,;]+/).filter(Boolean)
  // bucata din linie care a dat `p`, dinainte ca virgula ei sa devina punct
  const scris = (p: string) => linie.split(/\s+/).find((x) => virgulaZecimala(`0 ${x}`) === `0 ${p}`) ?? p
  return parti.map((p) => {
    // minusul tiparit, U+2212, este cel din matricele scrise in textele aplicatiei
    const x = Number(p.replaceAll('\u2212', '-'))
    // Infinity si 1e400 nu sunt numere cu care sa se poata calcula sau desena
    if (!Number.isFinite(x)) throw new EroareIntrare(mesaj('nuEsteNumar', nume, linie.includes(p) ? p : scris(p)))
    return x
  })
}

// Liniile unui text. O matrice lipită din MATLAB, [1 2; 3 4], sau din NumPy, [[1, 2], [3, 4]], are aceleași linii ca
// una scrisă pe rânduri: între ele stă ";" sau "], [", iar parantezele de la capete se scot. În paranteze, o linie fără
// spații are numerele despărțite prin virgule, deci [1,2;3,4] este tot 2 × 2; fără paranteze, "1,2" este 1.2. Numele
// de la început, "A = [1 2; 3 4]", se sare. O matrice cu mai multe linii, fiecare cu o singură virgulă și fără spații, are
// două coloane, ca într-un fișier cu valorile despărțite prin virgulă, nu una de zecimale.
function liniile(scris: string, tip: TipIntrare): string[] {
  const text = scris.replace(/^\s*\p{L}[\p{L}\p{N}_]*\s*=/u, '')
  const inParanteze = /^\s*\[/.test(text)
  const deschis = inParanteze ? text.replace(/\]\s*,?\s*\[/g, '\n').replace(/^[\s[]+|[\s\];]+$/g, '') : text
  const linii = deschis.split(/[\n;]/).flatMap((l) => l.trim() || [])
  const douaColoane = tip === 'matrice' && linii.length > 1 && linii.every((l) => /^[^\s,]+,[^\s,]+$/.test(l))
  return inParanteze || douaColoane ? linii.map((l) => (/\s/.test(l) ? l : l.replaceAll(',', ', '))) : linii
}

export function valoareDinText(tip: TipIntrare, nume: string, text: string): number | number[] | number[][] {
  const linii = liniile(text, tip)
  if (tip === 'scalar') {
    const v = numere(linii.join(' '), nume)
    if (v.length !== 1) throw new EroareIntrare(mesaj('unSingurNumar', nume))
    return v[0]
  }
  if (tip === 'vector') {
    const v = linii.flatMap((l) => numere(l, nume))
    if (v.length === 0) throw new EroareIntrare(mesaj('vectorGol', nume))
    return v
  }
  const m = linii.map((l) => numere(l, nume))
  if (m.length === 0) throw new EroareIntrare(mesaj('matriceGoala', nume))
  const alta = m.findIndex((l) => l.length !== m[0].length)
  if (alta > 0) throw new EroareIntrare(mesaj('liniiLungimi', nume, alta + 1, m[alta].length, m[0].length))
  return m
}

// Dimensiunile textului curent, numarate ingaduitor, ca sa mearga si pe un text cu greseli;
// 3 x 3 si 3 cand e gol.
export function forma(d: Definitie): [number, number] {
  const linii = liniile(d.text, d.tip)
  const bucati = (l: string) => virgulaZecimala(l).split(/[\s,;]+/).filter(Boolean).length
  if (d.tip === 'scalar') return [1, 1]
  if (d.tip === 'vector') return [linii.reduce((s, l) => s + bucati(l), 0) || 3, 1]
  return [linii.length || 3, (linii[0] && bucati(linii[0])) || 3]
}

function valoare(d: Definitie | undefined): Valoare | undefined {
  if (!d) return undefined
  try {
    return valoareDinText(d.tip, d.nume, d.text)
  } catch {
    return undefined
  }
}

// ce cere algoritmul de la intrarea `d`, cat timp ea are numele si tipul din biblioteca
const cerinta = (d: Definitie, cerute: Intrare[]): Intrare | undefined => cerute.find((i) => i.nume === d.nume.trim() && i.tip === d.tip)
const dupaNume = (definitii: Definitie[], nume: string | undefined): Definitie | undefined => definitii.find((x) => x.nume.trim() === nume)

// latimile benzii cerute de intrare, citite din scalarii numiti in `latimi`; lipsesc cat timp unul nu e un numar
function latimiPentru(c: Intrare | undefined, definitii: Definitie[]): [number, number] | undefined {
  if (!c?.latimi) return undefined
  const v = c.latimi.map((x) => (typeof x === 'number' ? x : valoare(dupaNume(definitii, x))))
  return typeof v[0] === 'number' && typeof v[1] === 'number' ? [v[0], v[1]] : undefined
}

// numele intrarilor de care depinde natura intrarii `c`, in ordinea din `cu`
const numeCu = (c: Intrare | undefined): string[] => (c?.cu === undefined ? [] : typeof c.cu === 'string' ? [c.cu] : c.cu)

// De ce valoarea `v` nu are natura `natura` ceruta de intrarea `c`, cu valorile intrarilor de care
// depinde si latimile benzii luate din definitii.
export function incalcaIn(natura: Natura, v: Valoare, c: Intrare, definitii: Definitie[]): Abatere | null {
  const [cu, ...siCu] = numeCu(c).map((n) => valoare(dupaNume(definitii, n)))
  return incalca(natura, v, cu, latimiPentru(c, definitii), siCu)
}

// prima natura ceruta de la intrarea `c` pe care valoarea `v` sigur nu o are; altfel prima la limita careia este
function primaAbatere(v: Valoare, c: Intrare, definitii: Definitie[]): Abatere | null {
  const toate = (c.naturi ?? (c.natura ? [c.natura] : [])).flatMap((id) => incalcaIn(id, v, c, definitii) ?? [])
  return toate.find((a) => !a.laLimita) ?? toate[0] ?? null
}

// Numarul pe care il da intrarea de la care se ia dimensiunea: liniile, coloanele sau ordinul unei
// matrice, lungimea unui vector. null cat timp valoarea ei nu este de tipul asteptat.
function dimensiuneData(fel: NonNullable<Intrare['dimensiune']>[1], altul: Valoare | undefined): number | null {
  if (fel === 'lungime') return esteVector(altul) ? altul.length : null
  if (!esteMatrice(altul)) return null
  return fel === 'coloane' ? altul[0].length : altul.length
}

// intrarea `c` depinde de intrarea numita `nume`: o foloseste ca matrice a sistemului, vector indexat sau latime de banda
const depinde = (c: Intrare, nume: string): boolean => numeCu(c).includes(nume) || !!c.latimi?.includes(nume) || c.dimensiune?.[0] === nume

// Textul unei iesiri a rularii. Un vector gol (β al lui QR pe o matrice 1 × 1) nu se poate scrie ca intrare, deci devine 0.
function textIesire({ stare, scalari }: Rezultat, nume: string): string {
  const t = stare[nume]
  return textDinValoare(!t ? scalari[nume] : t.tip === 'matrice' ? liniileMatricei(t) : [...t.d]) || '0'
}

// Cati pasi pot avea impreuna rularile din care se iau intrarile date de alt algoritm: cat limita unei singure rulari
const PASI_INCERCARI = 20000

// Valori noi pentru intrarea k, cu dimensiunile ei si cu natura ceruta de algoritm, sau cu tipul
// ales din meniu. `schimbare` da alt tip sau alte dimensiuni pentru intrarea k. Intrarile a caror
// natura sau dimensiune depinde de ea (termenul liber al unui sistem compatibil, un vector cu
// lungimea data de matrice, o matrice banda dupa o latime noua) si nu mai e respectata se
// genereaza si ele din nou. Intrarile care sunt iesirile altui algoritm vin dintr-o rulare a lui, toate odata: valoarea
// generata, cu forma si natura primei dintre ele, este prima intrare a acelui algoritm. O rulare care nu ajunge la capat
// nu da valori: se incearca alta, iar daca niciuna nu ajunge, intrarile raman cum erau. Cu un tip ales din meniu pentru
// prima, algoritmul nu se ruleaza, pentru ca iesirea lui nu ar avea tipul: prima are tipul, iar celelalte vin din natura
// lor, care trebuie sa dea o valoare potrivita cu orice matrice.
export function aleatoare(
  definitii: Definitie[],
  k: number,
  cerute: Intrare[],
  rnd: () => number = Math.random,
  schimbare: { structura?: Structura | null; forma?: [number, number] } = {},
): Definitie[] {
  const rez = [...definitii]
  if (schimbare.structura !== undefined) {
    const { structura: _, ...fara } = rez[k]
    rez[k] = schimbare.structura === null ? fara : { ...fara, structura: schimbare.structura }
  }
  // Rularea care da intrarea `idx`: algoritmul si toate intrarile care vin de la el, in ordinea din biblioteca, nu in cea
  // de pe pagina, unde o intrare stearsa si adaugata din nou ajunge ultima. null cand intrarea nu vine de la altul si cand
  // prima dintre ele nu mai este aici, pentru ca si-a schimbat numele sau felul.
  const rularea = (idx: number) => {
    const alg = algoritm(cerinta(rez[idx], cerute)?.vineDin?.algoritm ?? '')
    if (!alg) return null
    const toate = cerute.flatMap((c) => rez.flatMap((d, i) => (c.vineDin?.algoritm === alg.id && cerinta(d, cerute) === c ? [{ i, ...c.vineDin }] : [])))
    return rez[toate[0].i].tip !== alg.intrari[0].tip ? null : { alg, toate }
  }
  // genereaza intrarea `idx` si da toate intrarile schimbate odata cu ea
  const noua = (idx: number): number[] => {
    const d = rez[idx]
    const c = cerinta(d, cerute)
    const alta = rularea(idx)
    const prima = alta && rez[alta.toate[0].i]
    if (alta && prima && !prima.structura) {
      const { alg, toate } = alta
      const cerere = { tip: prima.tip, natura: cerinta(prima, cerute)!.natura, forma: (toate[0].i === k && schimbare.forma) || forma(prima) }
      const program = parseaza(alg.sursa)
      for (let pasi = 0; pasi < PASI_INCERCARI; ) {
        const r = urma(program, { ...toate[0].cu, [alg.intrari[0].nume]: genereaza(cerere, rnd) })
        pasi += r.pasi.length
        if (r.final !== 'gata') continue
        for (const { i, iesire } of toate) rez[i] = { ...rez[i], text: textIesire(r, iesire) }
        return toate.map(({ i }) => i)
      }
      return []
    }
    // o intrare cu dimensiunea legata de alta o primeste de la ea; cu 'ordin', si liniile, si coloanele
    const data = c?.dimensiune ? dimensiuneData(c.dimensiune[1], valoare(dupaNume(rez, c.dimensiune[0]))) : null
    const dorita: [number, number] | null = data === null ? null : [data, c?.dimensiune?.[1] === 'ordin' ? data : forma(d)[1]]
    const ceruta = idx === k ? schimbare.forma : undefined
    const natura = d.tip === 'matrice' && d.structura ? d.structura : (c?.aleator ?? c?.natura)
    const [cu, ...siCu] = numeCu(c).map((n) => valoare(dupaNume(rez, n)))
    const cerere = { tip: d.tip, natura, forma: ceruta ?? dorita ?? forma(d), cu, siCu, latimi: latimiPentru(c, rez) }
    rez[idx] = { ...d, text: textDinValoare(genereaza(cerere, rnd)) }
    return [idx, ...(alta && d === prima ? alta.toate.slice(1).flatMap(({ i }) => noua(i)) : [])]
  }
  const schimbate = noua(k)
  rez.forEach((d, idx) => {
    const c = cerinta(d, cerute)
    if (schimbate.includes(idx) || !c || (!c.natura && !c.dimensiune) || !schimbate.some((i) => depinde(c, rez[i].nume.trim()))) return
    const v = valoare(d)
    if (v === undefined || primaAbatere(v, c, rez) || abatereDimensiune(rez, idx, cerute)) noua(idx)
  })
  return rez
}

// De ce valoarea scrisa a intrarii k nu are natura ceruta de algoritm; null daca o are, daca
// algoritmul nu cere nimic sau daca textul inca nu e o valoare.
export function abatere(definitii: Definitie[], k: number, cerute: Intrare[]): Abatere | null {
  const c = cerinta(definitii[k], cerute)
  const v = valoare(definitii[k])
  if (!c?.natura || v === undefined) return null
  return primaAbatere(v, c, definitii)
}

// Textul unei abateri pentru intrarea `nume`: al naturii care a dat-o (src/naturi), altfel al interfetei.
export function textAbatere(limba: Limba, a: Abatere, nume: string): string {
  return formateaza(limba, (TEXTE_ABATERI[a.cheie] ?? TEXTE[a.cheie as CheieText])[limba], nume, ...a.args)
}

// Nota pentru o matrice scrisa de mana care are natura ceruta, dar nu si conditia suficienta de
// convergenta din curs, cu raza spectrala a matricei de iteratie: sub 1, metoda converge (cealalta
// conditie din curs). null daca matricea are conditia sau daca nu se cere. La limita, nota spune ca nu se poate hotari.
export function faraGarantie(definitii: Definitie[], k: number, cerute: Intrare[]): { cheie: CheieText; rho: number } | null {
  const c = cerinta(definitii[k], cerute)
  const v = valoare(definitii[k])
  if (!c?.garantie || !esteMatrice(v) || v.length !== v[0].length) return null
  const abateri = (c.garantie === 'dominanta' ? ['dominanta'] : ['dominanta', 'spd']).map((id) => incalca(id, v))
  if (abateri.includes(null)) return null
  // natura (diagonala nenula) este semnalata separat
  if (v.some((l, i) => l[i] === 0)) return null
  const rho = razaSpectrala(matriceIteratie(v, c.garantie === 'dominanta' ? 'jacobi' : 'gs'))
  const laLimita = abateri.some((a) => a?.laLimita)
  return { cheie: c.garantie === 'dominanta' ? (laLimita ? 'garantieJacobiLaLimita' : 'garantieJacobi') : laLimita ? 'garantieGSLaLimita' : 'garantieGS', rho }
}

// Dimensiunea pe care trebuie sa o aiba intrarea: lungimea unui vector, numarul de linii al unei
// matrice, dupa liniile sau coloanele unei matrice ori dupa lungimea unui vector; ordinul unei
// matrice, dupa ordinul alteia. Gresita, algoritmul ar rula pe alta problema.
export function abatereDimensiune(definitii: Definitie[], k: number, cerute: Intrare[]): Abatere | null {
  const c = cerinta(definitii[k], cerute)
  const v = valoare(definitii[k])
  if (!c?.dimensiune || v === undefined || typeof v === 'number') return null
  const [nume, dim] = c.dimensiune
  const dorit = dimensiuneData(dim, valoare(dupaNume(definitii, nume)))
  if (dorit === null) return null
  const are = v.length
  if (esteMatrice(v) && dim === 'ordin') return are === dorit && v[0].length === dorit ? null : { cheie: 'naturaOrdin', args: [dorit, nume, are, v[0].length] }
  if (are === dorit) return null
  if (esteVector(v)) return { cheie: dim === 'lungime' ? 'naturaLungimeVector' : dim === 'coloane' ? 'naturaLungimeColoane' : 'naturaLungimeLinii', args: [dorit, nume, are] }
  return { cheie: 'naturaLiniiColoane', args: [dorit, nume, are] }
}

// Abaterile cu care un algoritm din biblioteca nu poate rula: forma gresita sau dimensiuni care nu
// se potrivesc. Prima gasita, cu numele intrarii; null daca nu e niciuna.
export function blocaj(definitii: Definitie[], cerute: Intrare[]): { nume: string; abatere: Abatere } | null {
  for (let k = 0; k < definitii.length; k++) {
    const dim = abatereDimensiune(definitii, k, cerute)
    const nat = abatere(definitii, k, cerute)
    const a = dim ?? (nat && esteDeForma(nat.cheie) ? nat : null)
    if (a) return { nume: definitii[k].nume.trim(), abatere: a }
  }
  return null
}

const NUME_VALID = /^[\p{L}][\p{L}\p{N}]*$/u

export function intrariDinDefinitii(definitii: Definitie[]): Intrari {
  const rez: Intrari = {}
  for (const d of definitii) {
    const nume = d.nume.trim()
    if (!NUME_VALID.test(nume)) throw new EroareIntrare(mesaj('numeInvalid', d.nume))
    if (nume in rez) throw new EroareIntrare(mesaj('numeDublat', nume))
    rez[nume] = valoareDinText(d.tip, nume, d.text)
  }
  return rez
}

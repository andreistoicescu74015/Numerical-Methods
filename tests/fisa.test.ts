// Ce trebuie sa fie adevarat despre fiecare fisa (src/biblioteca/fisa.ts): exemplele se termina cum scriu,
// ipotezele si invariantul se vad prin calcul, textele sunt complete in ambele limbi si nu trimit la o sursa.
// Se ruleaza pe fiecare algoritm care are `fisa`, deci o fisa adaugata nu cere nicio schimbare aici.
import katex from 'katex'
import { describe, expect, it } from 'vitest'
import { BIBLIOTECA, algoritm, marimiDin, type Algoritm } from '../src/biblioteca'
import { dinFisa, enunt, incalcate, randuriSursa, surseFisa } from '../src/biblioteca/deduse'
import type { Fisa, Ipoteza, Text, Valori } from '../src/biblioteca/fisa'
import { buclaPrincipala, granite, moment } from '../src/moment'
import type { Program } from '../src/motor/ast'
import { urma, type Rezultat } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { inEngleza } from '../src/motor/traducere'
import { PRAG, verifica } from '../src/motor/verificare'
import { NATURI, implicate, incalca, natura } from '../src/natura'
import { notiune } from '../src/notiuni'
import { relatii } from '../src/relatii'
import { PRECIZII } from '../src/stare-pagina'
import { cuvinteFaraEngleza, textSursa } from '../src/surse'
import { desenTip } from '../src/tipuri'
import TITLURI from '../src/titluri-slide.json'
import { generator } from './ajutor'
import { REZERVA, locPeBanda, locRamas } from './latimi'
import { TIPARE, areCuvinte, autoriNumiti, greseliSursa, greseliText, intreaga, netradus, propozitii } from './tipare'

const CU_FISA: [string, Algoritm, Fisa][] = BIBLIOTECA.flatMap((a) => (a.fisa ? [[a.id, a, a.fisa] as [string, Algoritm, Fisa]] : []))
const ruleaza = (sursa: string, v: Valori, cifre?: number) => {
  const program = parseaza(sursa)
  return { program, rez: urma(program, v, { cifre }) }
}
const cade = (a: Algoritm, v: Valori, rez: Rezultat, cifre?: number) => verifica(a, v, rez.stare, rez.scalari, cifre).some((r) => r.fel === 'reziduu' && !(r.valoare <= (r.prag ?? PRAG)))
// Tipurile din meniu pe care le poate declara `matrice`. Dintre celelalte, 'oarecare' nu cere nimic, o bandă are nevoie de
// lățimi, care nu sunt aici, iar restul (nesingulară, singulară, cu submatricele lider nesingulare, diagonal dominantă, cu o
// valoare proprie dominantă) nu se declară nici când sunt adevărate la orice intrări: că I + wwᵀ este nesingulară o spune spd.
const NU_FORME = ['oarecare', 'banda', 'nesingulara', 'singulara', 'lider', 'dominanta', 'dominantaColoane', 'cuValoareDominanta']
const FORME = NATURI.filter((d) => d.meniu && d.incalca && !NU_FORME.includes(d.id)).map((d) => d.id)
// Ce este greșit în `matrice` a unei fișe, pe valorile date. Tipurile declarate, cu cele implicate de ele, sunt exact
// tipurile de formă ale matricei calculate din intrări: niciunul fals, niciunul prea larg, niciunul uitat. Textul numește
// intrările din care se calculează ea, și numai pe ele.
function greseliMatrice(f: Fisa, date: Valori[]): string[] {
  const m = f.matrice
  if (!m) return f.intrari.some((i) => i.tip === 'matrice') || ['produs', 'norma', 'transformare'].includes(f.problema) ? [] : ['nicio intrare nu este matrice: `matrice` spune care este cea a problemei']
  // Și cu semnul fiecărui tablou schimbat, dacă o permit ipotezele pe care le verifică o natură: numai cu f pozitiv, Σ ar părea
  // mereu pozitiv definită. O ipoteză scrisă doar ca text nu oprește schimbarea, deci o intrare al cărei semn contează, sau una
  // cu indici, are nevoie de o natură.
  const negat = (x: Valori[string]) => (typeof x === 'number' ? -x : x.map((e) => (typeof e === 'number' ? -e : e.map((y) => -y)))) as Valori[string]
  const schimbate = date.flatMap((v) => f.intrari.filter((i) => i.tip !== 'scalar').map(({ nume }) => ({ ...v, [nume]: negat(v[nume]) })))
  const valori = [...date, ...schimbate.filter((v) => !incalcate(f, v, natura).length)]
  const citite = new Set<string>()
  for (const v of valori) m.calcul(new Proxy(v, { get: (o, nume) => (citite.add(String(nume)), o[String(nume)]) }))
  // "a" urmat de alt cuvânt decât "și" sau "and" este articolul, nu intrarea a: "given by a lower triangular matrix L"
  const numita = (nume: string, t: string) => new RegExp(`(?<![\\p{L}\\d])${nume}(?![\\p{L}\\d]${nume === 'a' ? '| (?!și |and )\\p{L}' : ''})`, 'u').test(t)
  const chiarEa = (nume: string) => valori.every((v) => JSON.stringify(m.calcul(v)) === JSON.stringify([v[nume]]))
  // Un tip din meniu este al unei matrice pătrate. La una cu m ≠ n, ca J din descompunerea valorilor singulare, se compară doar
  // tiparele de zerouri, pe pătratul din stânga sus, dacă în afara lui are doar zerouri: simetrică, ortogonală sau pozitiv
  // definită nu poate fi.
  const calculate = valori.flatMap(m.calcul)
  const patrata = calculate.every((A) => A.length === A[0].length)
  const posibile = patrata ? FORME : FORME.filter((id) => desenTip(id, 5)!.nenul.flat().includes(false))
  const patrate = calculate.map((A) => A.slice(0, A[0].length).map((l) => l.slice(0, A.length)))
  // la limită este o rotunjire a calculului, nu altă formă
  const are = (id: string) => patrate.every((A) => incalca(id, A)?.laLimita ?? !incalca(id, A))
  const spuse = posibile.filter((id) => m.naturi.some((n) => implicate(n).has(id)))
  return [
    ...m.naturi.filter((n) => !posibile.includes(n)).map((n) => `"${n}" nu este un tip ${FORME.includes(n) ? 'al unei matrice care nu este pătrată' : 'de formă din meniu'}`),
    ...m.naturi.filter((n) => m.naturi.some((x) => x !== n && implicate(x).has(n))).map((n) => `"${n}" este implicat de altul din listă`),
    ...(calculate.some((A) => A.some((l, i) => l.some((x, j) => x !== 0 && (i >= l.length || j >= A.length)))) ? ['matricea nu este pătrată și are elemente nenule în afara pătratului din stânga sus: niciun tip din meniu nu o descrie'] : []),
    ...spuse.filter((id) => !are(id)).map((id) => `matricea nu are "${id}"`),
    ...posibile.filter((id) => are(id) && !spuse.includes(id)).map((id) => `matricea are și "${id}"`),
    ...f.intrari.filter((i) => chiarEa(i.nume)).map((i) => `matricea este chiar intrarea ${i.nume}: fișa nu are nevoie de \`matrice\``),
    ...f.intrari.filter(({ nume }) => Object.values(m.text).some((t) => numita(nume, t) !== citite.has(nume))).map(({ nume }) => (citite.has(nume) ? `textul nu numește ${nume}, din care se calculează matricea` : `textul numește ${nume}, din care nu se calculează matricea`)),
    ...(Object.values(m.text).some((t) => t.endsWith('.')) ? ['textul este o parte de propoziție, fără punct la sfârșit'] : []),
  ]
}
const comentarii = (f: Fisa) => f.sursa.split('\n').flatMap((l, i) => (l.includes('%') ? [{ linie: i + 1, text: l.slice(l.indexOf('%')).trim() }] : []))
// ce scrie o deosebire: ce este aici, iar la o greseala, si ce scrie sursa, si ce este corect
const scriseIn = (d: Fisa['fataDeSursa'][number]): Text[] => [d.text, d.greseala?.scrie, d.greseala?.corect].flatMap((t) => t ?? [])
const inLinii = (linie: number, l?: [number, number]) => !!l && linie >= l[0] && linie <= l[1]
const deTest = (f: Fisa) => [f.exemple[0].valori, f.teste.invariant?.intrari(generator(1)) ?? f.teste.cost.intrari(4, generator(1))]
const abateri = (f: Fisa, sursa: string, v: Valori) => {
  const { program, rez } = ruleaza(sursa, v)
  return granite(program, rez, f.bucla).map((g) => {
    try {
      return f.invariant!.abatere(moment(f, program, rez, v, g.pas))
    } catch {
      return Infinity
    }
  })
}
// Pasii la care se cheama vederile, desenele si marimile. Momentul unui pas se reface de la inceputul rularii, deci
// timpul creste cu patratul numarului de pasi. Pana la 300 sunt toti; la o rulare mai lunga, primii 200, inca vreo
// 100 din rest la distante egale, granitele dintre pasii buclei si ultimul pas de pe fiecare linie, deci si cel
// final: o matrice a unei etape prin care se trece o singura data tot se vede.
const pasiDeVazut = (f: Fisa, program: Program, rez: Rezultat): number[] => {
  const toti = rez.pasi.map((_, k) => k)
  if (toti.length <= 300) return toti
  const alesi = new Set([...granite(program, rez, f.bucla).map((g) => g.pas), ...new Map(rez.pasi.map((p, k) => [p.linie, k])).values()])
  const distanta = Math.ceil((toti.length - 200) / 100)
  return toti.filter((k) => k < 200 || (k - 200) % distanta === 0 || alesi.has(k))
}
// toate textele aratate, in afara de partea "Sursa"
const texte = (f: Fisa): Text[] => [
  f.titlu, f.nume, f.rezumat, f.descriere, f.cost, ...(f.precizie ? [f.precizie] : []), ...(f.alegere ? [f.alegere] : []), ...(f.echivalent ?? []).flatMap((e) => e.diferenta ?? []), ...Object.values(f.variabile), ...f.etape.flatMap((e) => [e.text, ...(e.matrice ? [e.matrice.text] : [])]), ...(f.faze ?? []).map((x) => x.text),
  ...f.exemple.flatMap((e) => [e.titlu, e.explicatie]), ...f.legaturi.flatMap((l) => [l.schimbare, ...(l.castig ? [l.castig] : [])]),
  ...(f.matrice ? [f.matrice.text] : []), ...f.intrari.flatMap((i) => [i.descriere, ...(i.ipoteze ?? []).map((h) => enunt(h, natura))]),
  ...(f.vederi ?? []).map((v) => v.text), ...(f.scene ?? []).flatMap((s) => [s.titlu, s.text, ...Object.values(s.legenda ?? {})]), ...(f.urmarite ?? []).map((u) => u.text),
  ...(f.invariant?.seMentine ? [f.invariant.seMentine.text] : []),
]
// textele randurilor de verificare, pe exemplele care ajung la capat
const verificari = (a: Algoritm, f: Fisa): Text[] =>
  f.exemple.flatMap((e) => {
    const { rez } = ruleaza(f.sursa, e.valori, e.cifre)
    return rez.final === 'gata' ? verifica(a, e.valori, rez.stare, rez.scalari, e.cifre).map((r) => r.text) : []
  })
const latex = (tex: string) => expect(() => katex.renderToString(tex, { throwOnError: true, strict: false }), tex).not.toThrow()
// propozitiile unei relatii, cum le taie blocul "De reținut" (src/pagina/FilaDespre.tsx)
const peBloc = (t: string) => t.split(/(?<=\.) (?=\p{Lu})/u)
const norma = (t: string) => t.replace(/[ᵐ×ˣⁿ]/g, (c) => ({ 'ᵐ': 'm', '×': 'x', 'ˣ': 'x', 'ⁿ': 'n' })[c]!).normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g, '')

describe('fișele algoritmilor', () => {
  it('există cel puțin una, ca testele de mai jos să verifice ceva', () => expect(CU_FISA.length).toBeGreaterThan(0))

  it('formula costului poate citi scalarii de la sfârșitul rulării, când există o rulare', () => {
    const intrari = { A: [[1, 2], [3, 4], [5, 6]], tol: 1e-3 }
    expect(marimiDin(intrari, 7, { iter: 7, k: 2 })).toEqual({ forme: { A: [3, 2] }, scalari: { tol: 1e-3 }, iteratii: 7, finale: { iter: 7, k: 2 } })
    expect(marimiDin(intrari, 7).finale).toBeUndefined()
  })

  it('o condiție suficientă este despre convergență doar la o metodă iterativă', () => {
    // de proba: fisa lui GPP, cu alte ipoteze si cu alt fel
    const [, , f] = CU_FISA.find(([id]) => id === 'GPP')!
    const garantie = (fel: Fisa['fel'], ...naturi: string[]) => dinFisa({ ...f, fel, intrari: [{ ...f.intrari[0], ipoteze: naturi.map((x): Ipoteza => ({ natura: x, suficienta: true })) }] }, natura, algoritm).intrari[0].garantie
    expect([garantie('iterativ', 'dominanta'), garantie('iterativ', 'dominanta', 'spd'), garantie('iterativ', 'spd')]).toEqual(['dominanta', 'dominantaSauSpd', undefined])
    expect([garantie('direct', 'dominanta'), garantie('direct', 'dominanta', 'spd')]).toEqual([undefined, undefined])
  })

  it('descrierea unei intrări are doar ipotezele cerute, nu și condițiile suficiente', () => {
    const [, , f] = CU_FISA.find(([id]) => id === 'GPP')!
    for (const fel of ['iterativ', 'direct'] as const) {
      const [A] = dinFisa({ ...f, fel, intrari: [{ ...f.intrari[0], ipoteze: [{ natura: 'diagonalaNenula' }, { natura: 'dominanta', suficienta: true }] }] }, natura, algoritm).intrari
      expect([A.descriere, A.natura, A.naturi], fel).toEqual([{ ro: 'n × n, cu diagonala nenulă', en: 'n × n, with a nonzero diagonal' }, 'diagonalaNenula', undefined])
    }
  })

  it('prețul stă în prima propoziție și când nimic din text nu îl anunță', () => {
    for (const [id, cu, ro, en] of [['S_LU', 'S_G', 'n flopi mai mult', 'n more flops'], ['QR', 'GPP', 'costul este puțin peste dublu', 'the cost is slightly more than double'], ['KACZMARZ', 'S_GPP', 'n/12 treceri', 'n/12 sweeps'], ['GS', 'JACOBI', 'Gauss-Seidel nu', 'Gauss-Seidel does not']]) {
      const { castig } = CU_FISA.find((x) => x[0] === id)![2].legaturi.find((x) => x.cu === cu)!
      expect([peBloc(castig!.ro)[0], peBloc(castig!.en)[0]], `${id} și ${cu}`).toEqual([expect.stringContaining(ro), expect.stringContaining(en)])
    }
  })

  it('nota de lângă scipy.linalg.lu începe cu ce hotărăște: funcția face altă factorizare decât LU', () => {
    const [{ diferenta }] = CU_FISA.find(([id]) => id === 'LU')![2].echivalent!
    expect([propozitii(diferenta!.ro)[0], propozitii(diferenta!.en)[0]]).toEqual([expect.stringMatching(/^Este altă factorizare: pivotează /), expect.stringMatching(/^It is another factorization: it pivots /)])
  })

  it('un rezumat despre valori și vectori proprii numește valoarea cu termenul întreg, în amândouă limbile', () => {
    // vectorul se poate spune "al ei"; "valoarea unui vector" nu este un termen
    for (const [id, , { rezumat }] of CU_FISA) if (/eigen/.test(rezumat.en)) expect(rezumat.ro, id).not.toMatch(/valo\p{L}+(?!\p{L}| propri)/u)
  })

  it('etapa care interschimbă linii spune de la ce coloană, chiar în partea care rămâne când banda o pliază', () => {
    for (const id of ['GPP', 'GPPb', 'S_GPP']) {
      const { text } = CU_FISA.find((x) => x[0] === id)![2].etape[1]
      expect([text.ro.split(';')[0], text.en.split(';')[0]], id).toEqual(['liniile k și i_k se interschimbă de la coloana k încolo', 'rows k and i_k are swapped from column k onwards'])
    }
  })

  it('un titlu de slide are semnul lui, deci o fișă poate numi slide-ul "m ≠ n"', () => {
    expect(TITLURI.IV.map(norma)).toContain(norma('Rezolvarea de sisteme liniare: m ≠ n'))
  })

  it('matricea dată prin alte intrări: tipul greșit, prea larg, uitat sau nedeclarat', () => {
    const cu = (naturi: string[], calcul: (v: Valori) => number[][][], ro = 'T, dată prin f și g', ...intrari: [string, 'vector' | 'matrice', ...string[]][]) =>
      ({ intrari: intrari.map(([nume, tip, ...x]) => ({ nume, tip, ipoteze: x.map((natura) => ({ natura })) })), problema: 'sistem', matrice: { naturi, text: { ro, en: ro.replace('dată prin', 'given by').replace(' și ', ' and ') }, calcul } }) as unknown as Fisa
    const din = (n: number, g: (i: number, j: number) => number) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => g(i, j)))
    const plusRang1 = (v: Valori) => [din(3, (i, j) => +(i === j) + (v.u as number[])[i] * (v.v as number[])[j])]
    const T = (v: Valori) => [din(3, (i, j) => (i === j ? (v.f as number[])[i] : Math.abs(i - j) === 1 ? (v.g as number[])[Math.min(i, j)] : 0))]
    const J = (v: Valori) => T(v).map((A) => A.map((l, i) => l.map((x, j) => (i > j ? 0 : x))))
    // T din prima pereche este din întâmplare semidefinită; a doua valoare o desparte de tipul declarat
    const [uv, fg] = [[{ u: [1, 2, 3], v: [2, -1, 1] }], [{ f: [1, 2, 1], g: [1, 1] }, { f: [-1, 2, 0], g: [1, -2] }]]
    expect(greseliMatrice(cu(['unitatePlusRang1'], plusRang1), uv)).toEqual([])
    expect(greseliMatrice(cu(['simetrica'], plusRang1), uv)).toEqual(['matricea nu are "simetrica"', 'matricea are și "unitatePlusRang1"'])
    expect(greseliMatrice(cu(['nesingulara'], plusRang1), uv)[0]).toBe('"nesingulara" nu este un tip de formă din meniu')
    expect(greseliMatrice(cu(['tridiagonala', 'simetrica'], T), fg)).toEqual([])
    expect(greseliMatrice(cu(['tridiagonala'], T), fg)).toEqual(['matricea are și "simetrica"'])
    expect(greseliMatrice(cu(['tridiagonala'], J), fg)).toEqual(['matricea are și "bidiagonalaSup"', 'matricea are și "superior"'])
    expect(greseliMatrice(cu(['bidiagonalaSup', 'superior'], J), fg)).toEqual(['"superior" este implicat de altul din listă'])
    expect(greseliMatrice(cu(['tridiagonala', 'simetrica'], T, 'T, dată prin f și g.'), fg)).toEqual(['textul este o parte de propoziție, fără punct la sfârșit'])
    // J cu o linie nulă în plus, apoi cu o coloană nulă în plus: tipul este al pătratului; cu un element nenul acolo, al niciunuia
    for (const plus of [(A: number[][], x: number) => [...A, [x, 0, 0]], (A: number[][], x: number) => A.map((l, i) => [...l, i ? 0 : x])]) {
      expect(greseliMatrice(cu(['bidiagonalaSup'], (v) => J(v).map((A) => plus(A, 0))), fg)).toEqual([])
      expect(greseliMatrice(cu(['bidiagonalaSup'], (v) => J(v).map((A) => plus(A, 5))), fg)).toEqual(['matricea nu este pătrată și are elemente nenule în afara pătratului din stânga sus: niciun tip din meniu nu o descrie'])
    }
    // T cu o linie nulă în plus nu mai este simetrică: rămâne tiparul de zerouri
    const inalta = (...naturi: string[]) => greseliMatrice(cu(naturi, (v) => T(v).map((A) => [...A, [0, 0, 0]])), fg)
    expect([inalta('tridiagonala'), inalta('tridiagonala', 'simetrica')]).toEqual([[], ['"simetrica" nu este un tip al unei matrice care nu este pătrată']])
    // rotunjirile lui uvᵀ lasă I + uvᵀ la limită, ceea ce nu este altă formă
    expect(greseliMatrice(cu(['unitatePlusRang1'], plusRang1), [{ u: [0.1, 0.2, 0.3], v: [0.7, 0.1, 0.3] }])).toEqual([])
    // Σ numai pe valori pozitive: cu semnul schimbat se vede că nu este mereu pozitiv definită
    const sigma = (...naturi: string[]) => cu(naturi, (v) => T({ f: v.f, g: [0, 0] }), 'Σ, dată prin f', ['f', 'vector'])
    expect(greseliMatrice(sigma('diagonala'), [{ f: [1, 3, 2] }])).toEqual([])
    expect(greseliMatrice(sigma('diagonala', 'spd'), [{ f: [1, 3, 2] }]).sort()).toEqual(['matricea nu are "semidefinita"', 'matricea nu are "spd"'])
    // la fel când elementele vin dintr-o matrice
    expect(greseliMatrice(cu(['diagonala', 'spd'], (v) => T({ f: (v.F as number[][])[0], g: [0, 0] }), 'Σ, dată prin F', ['F', 'matrice']), [{ F: [[1, 3, 2]] }]).sort()).toEqual(['matricea nu are "semidefinita"', 'matricea nu are "spd"'])
    // un semn schimbat pe care ipotezele nu îl permit nu se încearcă: −L nu mai are 1 pe diagonală
    const L = { L: [[1, 0, 0], [2, 1, 0], [-1, 3, 1]] }
    const transpusa = (v: Valori) => [din(3, (i, j) => (v.L as number[][])[j][i])]
    expect(greseliMatrice(cu(['triunghiularaUnitate', 'superior'], transpusa, 'Lᵀ, dată prin L', ['L', 'matrice', 'triunghiularaUnitate']), [L])).toEqual([])
    // matricea este o intrare, deci tipul ei se citește din ipotezele ei
    expect(greseliMatrice(cu(['triunghiularaUnitate', 'inferior'], (v) => [v.L as number[][]], 'L, dată prin L', ['L', 'matrice', 'triunghiularaUnitate']), [L])).toEqual(['matricea este chiar intrarea L: fișa nu are nevoie de `matrice`'])
    // textul numește altă intrare decât cele din care se calculează matricea
    expect(greseliMatrice(cu(['tridiagonala', 'simetrica'], T, 'T, dată prin f și h', ['f', 'vector'], ['g', 'vector'], ['h', 'vector']), fg.map((v) => ({ ...v, h: [1] })))).toEqual(['textul nu numește g, din care se calculează matricea', 'textul numește h, din care nu se calculează matricea'])
    // articolul englez nu este vectorul a
    const numite = (ro: string, en: string, [d, s]: string) => {
      const f = cu(['tridiagonala', 'simetrica'], (v) => T({ f: v[d], g: v[s] }), ro, [d, 'vector'], [s, 'vector'])
      return greseliMatrice({ ...f, matrice: { ...f.matrice!, text: { ro, en } } }, fg.map((v) => ({ [d]: v.f, [s]: v.g })))
    }
    expect(numite('T, dată prin f și a', 'T, given by a vector f', 'fa')).toEqual(['textul nu numește a, din care se calculează matricea'])
    expect(['T, given by a vector f and by a', 'T, given by a and f', 'T, given by a, f'].map((en) => numite('T, dată prin a și f', en, 'fa'))).toEqual([[], [], []])
    // nici o literă dintr-un cuvânt, iar textul englez se verifică și el
    expect(numite('T, dată prin diagonala f', 'T, given by f and g', 'fg')).toEqual(['textul nu numește g, din care se calculează matricea'])
    expect(numite('T, dată prin f, care este diagonala', 'T, given by f and a', 'fa')).toEqual(['textul nu numește a, din care se calculează matricea'])
    expect(numite('T, dată prin f și g', 'T, given by f', 'fg')).toEqual(['textul nu numește g, din care se calculează matricea'])
    const faraMatrice = (problema: string) => greseliMatrice({ intrari: [{ nume: 'f', tip: 'vector' }], problema } as unknown as Fisa, fg).length
    expect([faraMatrice('sistem'), faraMatrice('transformare')]).toEqual([1, 0])
  })

  describe.each(CU_FISA)('%s', (id, a, f) => {
    it('matricea problemei este o intrare, sau `matrice` spune ce tip are ea', () => {
      const bune = f.exemple.filter((e) => e.final === 'gata' && !incalcate(f, e.valori, natura).length).map((e) => e.valori)
      expect(greseliMatrice(f, [...bune, ...deTest(f).slice(1)])).toEqual([])
    })

    it('fiecare exemplu are toate intrările și se termină cum spune; cel de pornire respectă ipotezele', () => {
      expect(new Set(f.exemple.map((e) => e.id)).size).toBe(f.exemple.length)
      for (const e of f.exemple) {
        expect(Object.keys(e.valori).sort(), e.id).toEqual(f.intrari.map((i) => i.nume).sort())
        // pagina ruleaza exemplul cu aceleasi cifre, alese din meniul ei
        expect(PRECIZII, `${e.id}: ${e.cifre} cifre`).toContain(e.cifre ?? 0)
        const { rez } = ruleaza(f.sursa, e.valori, e.cifre)
        expect(rez.final === 'gata' && cade(a, e.valori, rez, e.cifre) ? 'altRezultat' : rez.final, e.id).toBe(e.final)
      }
      expect(incalcate(f, f.exemple[0].valori, natura)).toEqual([])
    })

    it('fiecare ipoteză cerută despre un tablou, pe care o natură o verifică, are un exemplu care o încalcă; un enunț liber nu ține locul unei naturi', () => {
      const rupte = new Set(f.exemple.flatMap((e) => incalcate(f, e.valori, natura).map((x) => x.ipoteza)))
      for (const i of f.intrari)
        for (const h of i.ipoteze ?? []) {
          const d = h.natura ? natura(h.natura) : undefined
          if (h.natura) expect([typeof d?.incalca, !!(d?.enunt ?? d?.meniu?.titlu)], `${i.nume}: natura "${h.natura}", cu verificare și cu enunț`).toEqual(['function', true])
          else expect(NATURI.filter((d) => d.incalca && [d.enunt?.ro, d.meniu?.titlu.ro].includes(h.text!.ro)).map((d) => d.id), `${i.nume}: "${h.text!.ro}"`).toEqual([])
          if (i.tip !== 'scalar' && h.natura && !h.suficienta) expect(rupte.has(h), `${i.nume}: ${h.natura}`).toBe(true)
        }
    })

    it('fiecare linie care calculează este într-o singură etapă', () => {
      // un scalar citit din tablouri (linia pivotului) este calculat; un contor sau o dimensiune (i ← i + 1, m ← linii(A)), nu
      for (const e of f.exemple) {
        const { rez } = ruleaza(f.sursa, e.valori, e.cifre)
        rez.pasi.forEach((p, k) => {
          const calculeaza = p.linie > 0 && ['atrib', 'schimb', 'apel'].includes(p.fel) && (p.flopi > (rez.pasi[k - 1]?.flopi ?? 0) || p.scrieri.length > 0 || !!p.noi || (!!p.scalarScris && p.celule.length > 0))
          if (calculeaza) expect(f.etape.filter((x) => inLinii(p.linie, x.linii)).length, `linia ${p.linie}`).toBe(1)
        })
      }
    })

    it('liniile deosebirilor există; un comentariu spune ce face linia, iar el și fiecare mesaj au forma engleză', () => {
      const n = f.sursa.split('\n').length
      for (const d of f.fataDeSursa) if (d.linii) expect([d.linii[0] >= 1, d.linii[0] <= d.linii[1], d.linii[1] <= n], scriseIn(d)[0].ro).toEqual([true, true, true])
      for (const c of comentarii(f)) expect(c.text, `linia ${c.linie}`).not.toMatch(TIPARE.comentariu)
      const en = inEngleza(f.sursa, f.traduceri)
      for (const t of [...comentarii(f).map((c) => c.text), ...(f.sursa.replace(/%.*/g, '').match(/'[^']*'/g) ?? [])]) if (areCuvinte(t)) expect(en.includes(t), t).toBe(false)
      for (const [ro, engleza] of Object.entries(f.traduceri ?? {})) {
        expect(f.sursa, `traducere fără loc în pseudocod: ${ro}`).toContain(ro)
        expect(greseliText(engleza, 'en')).toEqual([])
      }
    })

    it('nota "În curs" arată tot ce scrie o deosebire: ce este aici, ce scrie sursa, ce este corect', () => {
      for (const { text, greseala: g } of f.fataDeSursa)
        for (const [l, corect] of [['ro', 'Corect'], ['en', 'Correct']] as const) expect(a.curs[l]).toContain([...(text ? [text[l]] : []), ...(g ? [g.scrie[l], `${corect}: ${g.corect[l]}`] : [])].join(' '))
    })

    it('"variabile" spune ce ține fiecare ieșire și fiecare nume făcut de algoritm, și nimic în plus', () => {
      const program = parseaza(f.sursa)
      const deBucla = new Set<string>()
      const atribuite = new Set<string>()
      const mergi = (l: any[]): void =>
        l.forEach((s) => {
          if (s.tip === 'pentru') deBucla.add(s.var)
          if (s.bucla) deBucla.add(s.bucla.var)
          if (s.tip === 'atrib' && s.tinta.tip === 'var') atribuite.add(s.tinta.nume)
          if (s.tip === 'apel') s.tinte.forEach((t: string) => atribuite.add(t))
          for (const c of [s.corp, s.atunci, s.altfel]) if (Array.isArray(c)) mergi(c)
        })
      mergi(program.instr)
      // m si n sunt dimensiunile primei matrice, cat timp algoritmul nu le da el alta valoare
      for (const n of ['m', 'n']) if (!atribuite.has(n)) deBucla.add(n)
      const nume = new Set(f.iesiri)
      for (const e of f.exemple) for (const p of ruleaza(f.sursa, e.valori, e.cifre).rez.pasi) for (const n of [...Object.keys(p.scalari), ...Object.keys(p.noi ?? {})]) if (!deBucla.has(n) && !f.intrari.some((i) => i.nume === n)) nume.add(n)
      expect(Object.keys(f.variabile).sort()).toEqual([...nume].sort())
    })

    it('vederile, matricele etapelor, desenele și mărimile, cu pragurile lor, dau numere pe parcursul fiecărui exemplu', () => {
      // fiecare se vede pe cel putin un exemplu; o matrice poate fi a mai multor etape, iar o vedere si matricea
      // unei etape pot avea acelasi nume
      const vazute = new Set<string>()
      const declarate = new Set([...(f.vederi ?? []).map((v) => `vederea ${v.nume}`), ...f.etape.flatMap((s) => (s.matrice ? [`etapa ${s.matrice.nume}`] : [])), ...(f.scene ?? []).map((_, i) => `scena ${i}`), ...(f.urmarite ?? []).flatMap((u) => [`mărimea ${u.nume}`, ...(u.prag ? [`pragul ${u.nume}`] : [])])])
      for (const e of f.exemple) {
        const { program, rez } = ruleaza(f.sursa, e.valori, e.cifre)
        for (const k of pasiDeVazut(f, program, rez)) {
          const x = moment(f, program, rez, e.valori, k)
          const aici = f.etape.flatMap((s) => (s.matrice && inLinii(rez.pasi[k].linie, s.linii) ? [s.matrice] : []))
          for (const [fel, v] of [...(f.vederi ?? []).map((v) => ['vederea', v] as const), ...aici.map((v) => ['etapa', v] as const)]) {
            const g = v.calcul(x)
            if (!g) continue
            vazute.add(`${fel} ${v.nume}`)
            if (rez.final === 'gata') expect(('tablou' in g ? g.tablou : g).d.every(Number.isFinite), `${e.id}, pasul ${k + 1}, ${v.nume}`).toBe(true)
          }
          f.scene?.forEach((s, i) => { const d = s.forme(x); if (d) { vazute.add(`scena ${i}`); expect(JSON.stringify(d)).not.toContain('null') } })
          for (const u of f.urmarite ?? []) {
            // un numar sau o lista, cate unul pentru fiecare curba; o lista goala nu arata nimic
            const [v, prag] = [u.valoare(x), u.prag?.valoare(x) ?? null]
            for (const [fel, numere] of [['mărimea', v], ['pragul', prag]] as const) {
              if (numere === null || [numere].flat().length === 0) continue
              vazute.add(`${fel} ${u.nume}`)
              if (rez.final === 'gata') expect([numere].flat().every(Number.isFinite), `${e.id}, pasul ${k + 1}, ${fel} ${u.nume}`).toBe(true)
            }
            if (Array.isArray(prag) && v !== null) expect(prag.length, `${e.id}, pasul ${k + 1}: câte un prag pentru fiecare curbă ${u.nume}`).toBe([v].flat().length)
          }
        }
      }
      expect([...vazute].sort()).toEqual([...declarate].sort())
    })

    it('invariantul ține la fiecare graniță, iar linia stricată se vede în verificare și, dinaintea ultimei granițe, în el', () => {
      const bucla = buclaPrincipala(parseaza(f.sursa), f.bucla)
      if (f.bucla !== undefined) expect(bucla, `linia ${f.bucla} nu este o buclă de pe primul nivel`).toBeDefined()
      // numarul de pasi ai buclei se verifica in tests/invarianti.test.ts, pe intrarile din `teste.invariant`
      if (f.invariant && bucla?.tip === 'pentru') expect(f.teste.invariant).toBeDefined()
      // fara un loc care sa il enunte, un invariant isi spune singur motivul
      if (f.invariant && !f.invariant.sursa) expect(f.invariant.seMentine, 'un invariant fără sursă spune de ce se menține').toBeDefined()
      const [bun, rau] = f.teste.stricat
      expect(f.sursa.split(bun)).toHaveLength(2)
      const stricata = f.sursa.replace(bun, rau)
      for (const v of deTest(f)) {
        if (f.invariant) {
          expect(Math.max(...abateri(f, f.sursa, v))).toBeLessThan(1e-9)
          // un invariant care spune ceva abia la sfarsit nu arata de ce este corect un pas
          const rele = abateri(f, stricata, v)
          expect(Math.max(...(rele.length > 2 ? rele.slice(0, -1) : rele))).toBeGreaterThan(1e-3)
        }
        const { rez } = ruleaza(stricata, v)
        expect(rez.final !== 'gata' || cade(a, v, rez)).toBe(true)
      }
    })

    it('textele spun faptele ca atare, în ambele limbi; sursele sunt numite doar în partea "Sursa", fără pagini și fără slide-uri', () => {
      // enunturile invariantului, la fiecare granita a exemplelor si a intrarilor de test
      const enunturi = f.invariant
        ? [...f.exemple.map((e) => e.valori), ...deTest(f)].flatMap((v) => {
            const { program, rez } = ruleaza(f.sursa, v)
            return granite(program, rez, f.bucla).map((g) => {
              const x = moment(f, program, rez, v, g.pas)
              latex(f.invariant!.tex(x))
              return f.invariant!.text(x)
            })
          })
        : []
      f.urmarite?.forEach((u) => [u.nume, ...(u.prag ? [u.prag.nume] : [])].forEach(latex))
      if (f.invariant?.seMentine?.formula) latex(f.invariant.seMentine.formula)
      for (const t of enunturi) expect(`${t.ro} ${t.en}`).not.toMatch(TIPARE.plural)
      const parteaSursa = [...randuriSursa(f), ...surseFisa(f).map(textSursa), ...f.fataDeSursa.flatMap(scriseIn)]
      const aratate = [...texte(f), ...enunturi, ...verificari(a, f)]
      for (const t of aratate) for (const l of ['ro', 'en'] as const) expect(greseliText(t[l], l)).toEqual([])
      for (const t of parteaSursa) for (const l of ['ro', 'en'] as const) expect(greseliSursa(t[l], l)).toEqual([])
      for (const t of [...aratate, ...parteaSursa]) {
        expect([t.ro.trim() !== '', t.en.trim() !== '']).toEqual([true, true])
        expect(netradus(t), t.ro).toBe(false)
        expect(`${t.ro} ${t.en}`).not.toMatch(TIPARE.stil)
        expect(autoriNumiti(t.en, 'en'), t.ro).toBe(autoriNumiti(t.ro, 'ro'))
      }
    })

    it('rezumatul stă pe un singur rând al catalogului, lângă id, în amândouă limbile, și spune întâi rezultatul, nu un sistem', () => {
      for (const l of ['ro', 'en'] as const) {
        const text = f.rezumat[l]
        const peste = Object.entries(locRamas(a, text)).flatMap(([fereastra, px]) => (px < REZERVA ? [`la ${fereastra} px trece cu ${(REZERVA - px).toFixed(1)} px`] : []))
        expect(peste, `"${text}"`).toEqual([])
        expect(text).not.toMatch(/^[A-Z]\w*x = |\.$/)
      }
    })

    it('prima parte a textului unei etape, până la ";", încape pe un rând al benzii, în amândouă limbile', () => {
      for (const { text } of f.etape) for (const l of ['ro', 'en'] as const) expect(locPeBanda(text[l]), `px rămași: "${text[l].split(';')[0]}"`).toBeGreaterThanOrEqual(REZERVA)
    })

    it('"Când îl alegi" spune întâi situația, în cel mult două propoziții și 200 de semne, și numește doar rude; îl are orice fișă care scrie o relație cu altă metodă', () => {
      if (f.legaturi.some((l) => l.fel === 'metoda')) expect(f.alegere, 'o altă metodă pentru aceeași problemă, fără cuvântul despre când se alege aceasta').toBeDefined()
      if (!f.alegere) return
      const rude = relatii(id).map((r) => r.alg.id)
      for (const [l, inceput] of [['ro', 'Când '], ['en', 'When ']] as const) {
        const text = f.alegere[l]
        expect([text.startsWith(inceput), text.length <= 200, propozitii(text).length <= 2, propozitii(text).every(intreaga)], text).toEqual([true, true, true, true])
        const numiti = BIBLIOTECA.filter((a) => a.id !== id && [a.id, a.nume[l]].some((nume) => new RegExp(`(?<![\\p{L}\\d_])${nume}(?![\\p{L}\\d_])`, 'u').test(text)))
        for (const a of numiti) expect(rude, `"${text}" numește ${a.id}`).toContain(a.id)
      }
    })

    it('precizia are cel mult două propoziții; o funcție echivalentă este un apel cu numele întreg, iar deosebirea ei este scrisă în propoziții întregi', () => {
      for (const l of ['ro', 'en'] as const) {
        const spuse = f.precizie ? propozitii(f.precizie[l]) : []
        expect(spuse.length, f.precizie?.[l]).toBeLessThanOrEqual(2)
        for (const s of [...spuse, ...(f.echivalent ?? []).flatMap((e) => (e.diferenta ? propozitii(e.diferenta[l]) : []))]) expect(intreaga(s), s).toBe(true)
      }
      for (const { apel } of f.echivalent ?? []) expect(apel).toMatch(/^(?:numpy|scipy)(?:\.\w+)+\(.+\)$/)
    })

    it('un singur loc pentru pseudocod, primul; titlul fiecărui slide numit este al unui slide din cursul lui, iar alt loc are forma engleză', () => {
      expect(f.surse.slice(1).filter((s) => s.ce === 'pseudocod')).toEqual([])
      for (const s of surseFisa(f)) {
        if (s.doc === 'slide') expect((TITLURI as Record<string, string[]>)[s.curs].map(norma), `Curs ${s.curs}, "${s.titlu}"`).toContain(norma(s.titlu))
        else expect(cuvinteFaraEngleza(s.loc), s.loc).toEqual([])
      }
    })

    it('relațiile numesc alți algoritmi, scrise o singură dată, iar celălalt rulează pe exemplul acestuia', () => {
      for (const l of f.legaturi) {
        const alt = algoritm(l.cu)
        expect(alt, l.cu).toBeDefined()
        expect(l.cu).not.toBe(id)
        expect(alt!.fisa?.legaturi.some((x) => x.cu === id) ?? false, `${id} și ${l.cu} se numesc unul pe altul`).toBe(false)
        const { valori } = f.exemple[0]
        const nume = l.intrari ?? {}
        if (typeof nume !== 'function')
          for (const [aici, acolo] of Object.entries(nume)) expect([f.intrari.some((i) => i.nume === aici), alt!.intrari.some((i) => i.nume === acolo)], `${id} și ${l.cu}: ${aici} este ${acolo}`).toEqual([true, true])
        const v = typeof nume === 'function' ? nume(valori) : Object.fromEntries(alt!.intrari.map((i) => [i.nume, valori[Object.keys(nume).find((k) => nume[k] === i.nume) ?? i.nume]]))
        if (l.fel === 'structura' || typeof nume === 'function') expect(ruleaza(alt!.sursa, v).rez.final, `${l.cu} pe exemplul lui ${id}`).toBe('gata')
      }
    })

    it('ce se câștigă față de alt algoritm rămâne adevărat și pe pagina lui: textul nu spune "aici"', () => {
      for (const { cu, castig } of f.legaturi) for (const l of ['ro', 'en'] as const) expect(castig?.[l] ?? '', `${id} și ${cu}`).not.toMatch(/(?<!\p{L})(?:aici|here)(?!\p{L})/iu)
    })

    it('factorul de creștere este explicat unde este numit, sau fișa trimite la noțiunea lui', () => {
      const legate = [...f.notiuni, ...f.etape.flatMap((e) => e.notiuni ?? [])]
      if (!legate.includes('stabilitate')) for (const t of texte(f)) for (const [l, nume, explicat] of [['ro', 'factorul de creștere', 'de câte ori'], ['en', 'the growth factor', 'how many times']] as const) if (t[l].includes(nume)) expect(t[l]).toContain(explicat)
    })

    it('o lățime din descrierea unei intrări este a benzii: o spune descrierea sau prima cerință, scrisă după ea', () => {
      for (const { nume, descriere, ipoteze } of f.intrari)
        for (const [l, latime, banda] of [['ro', /lățim/, /band|benzi/], ['en', /width/, /band/]] as const) {
          const rand = `${descriere[l]}, ${ipoteze?.length ? enunt(ipoteze[0], natura)[l] : ''}`
          if (latime.test(descriere[l])) expect(rand, nume).toMatch(banda)
        }
    })

    it('titlul nu este doar un nume: după id sau după numele scurt urmează ce face algoritmul', () => {
      for (const l of ['ro', 'en'] as const) expect(f.titlu[l]).toMatch(/\S \S/)
    })

    it('prima propoziție despre ce se câștigă spune și prețul; la o variantă pentru o matrice cu structură, câți flopi rămân', () => {
      for (const { cu, fel, castig } of f.legaturi)
        for (const [l, pret, flopi] of [['ro', /(?<!\p{L})(?:în schimb|însă)(?!\p{L})/iu, 'flopi'], ['en', /\b(?:in exchange|on the other hand|however,|though)(?!\w)|, however/i, 'flops']] as const) {
          if (!castig) continue
          const [prima, ...restul] = peBloc(castig[l])
          // ce matrice se cere nu este un preț: blocul "De reținut" o spune la "Merge pe"
          expect(restul.filter((s) => pret.test(s) && !/^(?:Merge însă doar|It works, however, only)/.test(s)), `${id} și ${cu}`).toEqual([])
          if (fel === 'structura') expect(prima, `${id} și ${cu}`).toContain(flopi)
        }
    })

    it('noțiunile există, cel mult două la o etapă, iar una numită de o etapă nu se repetă în listă', () => {
      const etape = f.etape.flatMap((e) => e.notiuni ?? [])
      for (const n of [...f.notiuni, ...etape]) expect(notiune(n), n).toBeDefined()
      for (const e of f.etape) expect((e.notiuni ?? []).length, e.text.ro).toBeLessThanOrEqual(2)
      expect(f.notiuni.filter((n) => etape.includes(n))).toEqual([])
    })
  })
})

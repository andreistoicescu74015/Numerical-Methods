// Ce spune pagina benzii și nu vede testul comun: rândurile celor zece operații, lățimile spuse în cuvinte față de cele
// din formulă, costurile în n, r și q față de flopii rulărilor lui Gb, GPPb și UTRISb, de ce ordin sunt ele și memoria, câte
// elemente sunt în bandă, când un rezultat este chiar bandă și când suma nu mai este.
import { describe, expect, it } from 'vitest'
import { are, oricare, rang } from '../src/natura'
import { latimiBanda } from '../src/naturi/_comun'
import { randOperatie } from '../src/tipuri'
import { OPERATII, type Matrice, type OperatieTip } from '../src/tipuri/_forma'
import { calculeaza, incearca } from '../src/tipuri/_operatii'
import tip from '../src/tipuri/banda'
import hessenberg from '../src/tipuri/hessenberg'
import { banda, generator, ruleaza, superioara } from './ajutor'
import { LIMBI, type Limba } from './nume-naturi'

const RANDURI: Record<'ro' | 'en', Record<OperatieTip, string>> = {
  ro: {
    transpusa: 'se păstrează',
    suma: 'depinde | nu se păstrează dacă n ≥ 3, iar colțul din stânga jos al uneia și cel din dreapta sus al celeilalte sunt nenule',
    produs: 'depinde | se păstrează la AD și DA, cu D diagonală',
    inversa: 'nu se păstrează | când se poate face: A nesingulară',
    G: 'se păstrează | când se poate face: A cu submatricele lider nesingulare | se poate opri',
    GPP: 'nu se păstrează | pentru A nesingulară',
    ldlt: 'se păstrează | când se poate face: A simetrică, cu submatricele lider nesingulare',
    cholesky: 'se păstrează | când se poate face: A simetrică și pozitiv definită',
    qr: 'nu se păstrează | pentru A nesingulară',
    pasQR: 'depinde | se păstrează dacă A este simetrică | pentru A nesingulară',
  },
  en: {
    transpusa: 'is kept',
    suma: 'depends | is not kept if n ≥ 3 and the lower left corner of one and the upper right one of the other are nonzero',
    produs: 'depends | is kept for AD and DA, with D diagonal',
    inversa: 'is not kept | when it can be done: A nonsingular',
    G: 'is kept | when it can be done: A with nonsingular leading submatrices | can stop',
    GPP: 'is not kept | for A nonsingular',
    ldlt: 'is kept | when it can be done: A symmetric, with nonsingular leading submatrices',
    cholesky: 'is kept | when it can be done: A symmetric and positive definite',
    qr: 'is not kept | for A nonsingular',
    pasQR: 'depends | is kept if A is symmetric | for A nonsingular',
  },
}
it.each(LIMBI)('se păstrează tipul? rândurile celor zece operații, %s', (l) => {
  const rand = (o: OperatieTip) => {
    const r = randOperatie(tip, o)
    return [r.raspuns, ...r.conditii, r.nota].flatMap((x) => x?.[l] ?? []).join(' | ')
  }
  expect(Object.fromEntries((Object.keys(OPERATII) as OperatieTip[]).map((o) => [o, rand(o)]))).toEqual(RANDURI[l])
})

// O bandă cu lățimile scrise, [n − 1, n − 1], poate fi toată matricea: testul comun compară doar lățimile, deci nu vede un
// rezultat despre care textul spune că este bandă și nu este.
it.each(LIMBI)('"este o matrice bandă", spus despre un rezultat, ține la orice lățimi, %s', (l) => {
  const spuse = tip.afirmatii.filter((a) => a.are && (l === 'ro' ? /^(?!Dacă).* este o matrice bandă/u : /^(?!If).* is a banded matrix/u).test(a.text[l]))
  expect(spuse.map((a) => a.operatie)).toEqual(['transpusa', 'produs'])
  for (const a of spuse) for (const n of [3, 4, 5]) expect(incearca(tip, { ...a, are: [{ natura: 'banda' }] } as typeof a, { n, cate: 200, samanta: n }), a.text[l]).toBeNull()
})

it('suma a două matrice bandă iese din tip exact când spune condiția', () => {
  const conditie = tip.afirmatii.find((a) => a.operatie === 'suma' && a.nuAre)!.daca![0]
  if (typeof conditie === 'string') throw new Error('condiția nu este o natură')
  const rnd = generator(23)
  const pierdute = Array.from({ length: 1500 }, (_, k) => {
    const [A, B] = [0, 0].map(() => oricare('banda', [1 + (k % 5), 1 + (k % 5)], rnd) as Matrice)
    const pierde = conditie.tine(A, B)
    expect(are('banda', calculeaza('suma', A, B)!.X!), JSON.stringify([A, B])).toBe(!pierde)
    return pierde
  })
  expect(pierdute.filter(Boolean).length).toBeGreaterThan(50)
})

it('p și s sunt doar lățimile lui B, nu și elementele altcuiva', () => expect(JSON.stringify(tip)).not.toMatch(/(?<![\p{L}\\])[ps]_/u))

// Testul comun nu compară literele r, q, s, p dintr-un text cu nimic: aici, ce urmează după fiecare "cel mult" este, în
// ordine, ce stă după fiecare ">" din formulă.
describe('lățimile spuse în cuvinte sunt cele din formulă', () => {
  const MARGINE = '(max\\([rqsp], [rqsp]\\)|[rqsp](?: \\+ [rqsp])?)(?![\\p{L}\\d])'
  const inText = (t: string, l: Limba) => [...t.matchAll(new RegExp(`${l === 'ro' ? 'cel mult' : 'at most'} ${MARGINE}`, 'gu'))].map((m) => m[1])
  const inFormula = (f: string) => [...f.matchAll(new RegExp(`> \\\\?${MARGINE}`, 'gu'))].map((m) => m[1])
  const cuLatimi = tip.afirmatii.flatMap((a, k) => (a.are?.some((r) => r.latimi) ? [[`${k + 1}, ${a.operatie}`, a] as const] : []))
  it('sunt la fiecare operație care dă o bandă', () => expect(new Set(cuLatimi.map(([, a]) => a.operatie))).toEqual(new Set(['transpusa', 'suma', 'produs', 'G', 'GPP', 'ldlt', 'cholesky', 'qr', 'pasQR'])))
  it.each(cuLatimi)('afirmația %s', (_, a) => {
    // produsul cu o matrice diagonală are altă formulă; lățimile rămân ale lui A
    const asteptate = a.cu ? ['r', 'q'] : inFormula(a.formula!)
    expect(asteptate.length).toBeGreaterThan(0)
    for (const l of LIMBI) expect(inText(a.text[l], l), a.text[l]).toEqual(asteptate)
  })
})

// Care linii, care coloane, ce rang și până la ce k: cuvintele despre blocul inversei, citite și calculate pe matrice. O
// matrice superior Hessenberg este o bandă cu r = 1, iar blocul ei este cel de sub diagonală.
describe.each([['banda', tip], ['hessenberg', hessenberg]] as const)('%s: blocul inversei are rangul spus în cuvinte', (natura, pagina) => {
  const TIPAR = {
    ro: /blocul din (primele|ultimele) (.+?) linii și (primele|ultimele) (.+?) coloane ale .*? are rangul (\w+), pentru orice k de la 1 la (.+?)\.$/u,
    en: /the block of the (first|last) (.+?) rows and the (first|last) (.+?) columns of .*? has rank (\w+), for every k from 1 to (.+?)\.$/u,
  }
  const text = pagina.afirmatii.find((a) => a.operatie === 'inversa' && a.seFace)!.text
  it.each(LIMBI)('%s', (l) => {
    const [, linii, cateLinii, coloane, cateColoane, rangul, pana] = text[l].match(TIPAR[l])!
    const rnd = generator(17)
    let incercate = 0
    for (let t = 0; t < 150; t++) {
      const n = 2 + (t % 5)
      const A = oricare(natura, [n, n], rnd) as Matrice
      if (!are('nesingulara', A)) continue
      const X = calculeaza('inversa', A)!.X!
      const q = latimiBanda(A)[1]
      const cat = (e: string, k: number) => new Function('n', 'k', 'q', `return ${e.replace(/−/gu, '-')}`)(n, k, q) as number
      const bucata = <T>(x: T[], care: string, c: number) => (care === 'primele' || care === 'first' ? x.slice(0, c) : x.slice(x.length - c))
      for (let k = 1; k <= Math.min(cat(pana, 0), n - 1); k++) {
        const bloc = bucata(X, linii, cat(cateLinii, k)).map((r) => bucata(r, coloane, cat(cateColoane, k)))
        expect(rang(bloc), `k = ${k}, ${JSON.stringify(A)}`).toBe(cat(rangul, k))
        incercate++
      }
    }
    expect(incercate).toBeGreaterThan(100)
  })
})

const calculat = (e: string, v: Record<'n' | 'r' | 'q', number>): number =>
  new Function('n', 'r', 'q', `return ${e.replace(/−/gu, '-').replace(/²/gu, '**2').replace(/([nrq)2-9])(?=[nrq(])/gu, '$1*')}`)(v.n, v.r, v.q)
// prima expresie în n, r și q de după un nume: "n(2rq + r)", "2nr", calculată
const marginea = (text: string, dupa: string, v: Record<'n' | 'r' | 'q', number>): number => {
  const k = text.indexOf(dupa)
  expect(k, `${dupa}: ${text}`).toBeGreaterThanOrEqual(0)
  return calculat(text.slice(k + dupa.length).match(/n\([^()]*\)|\d?nr/u)![0], v)
}
const fapt = (cuvinte: string) => tip.fapte.find((f) => f.text.ro.includes(cuvinte))!

it.each(LIMBI)('câte elemente pot fi nenule: câte poziții sunt în bandă, %s', (l) => {
  const scris = fapt('încape într-un tablou').text[l].match(/(?:cel mult|at most) (n\(.+?\/2 − .+?\/2)/u)![1]
  for (const [n, r, q] of [[1, 0, 0], [3, 2, 0], [5, 1, 1], [7, 2, 4], [9, 3, 8]]) {
    const pozitii = Array.from({ length: n * n }, (_, k) => Math.floor(k / n) - (k % n)).filter((d) => d <= r && -d <= q).length
    expect(calculat(scris, { n, r, q }), `${scris}, n = ${n}, r = ${r}, q = ${q}`).toBe(pozitii)
  }
})

// "De ordinul" din rost: raportul rămâne între două numere care nu depind de n, r și q, dar nu este același la orice lățimi,
// cum ar cere "proporțional".
it.each(LIMBI)('memoria și costul unui sistem sunt de ordinul spus în rost, %s', (l) => {
  const scrise = [...tip.rost[l].matchAll(l === 'ro' ? /de ordinul (n\([^()]*\)|n[rq]+)/gu : /of the order of (n\([^()]*\)|n[rq]+)/gu)].map((m) => m[1])
  expect(scrise.length, tip.rost[l]).toBe(2)
  for (let r = 1; r <= 30; r++) {
    for (let q = 1; q <= 30; q++) {
      const v = { n: 1000, r, q }
      const pozitii = Array.from({ length: r + q + 1 }, (_, k) => v.n - Math.abs(k - r)).reduce((s, x) => s + x, 0)
      const rapoarte = [pozitii / calculat(scrise[0], v), marginea(fapt('algoritmul Gb').text[l], 'Ax = b', v) / calculat(scrise[1], v)]
      expect([rapoarte[0] >= 1 && rapoarte[0] <= 1.5, rapoarte[1] >= 2 && rapoarte[1] <= 8], `${JSON.stringify(v)}: ${rapoarte}`).toEqual([true, true])
    }
  }
})

describe.each([[3, 1, 1], [6, 2, 1], [7, 0, 3], [7, 3, 0], [8, 3, 4], [40, 2, 3], [40, 1, 1]])('costurile la n = %i, r = %i, q = %i', (n, r, q) => {
  const A = banda(n, r, q, generator(n + r + q))
  const [b, v] = [Array(n).fill(1), { n, r, q }]
  const inapoi = (lat: number) => ruleaza('UTRISb', { U: superioara(banda(n, 0, lat, generator(1)), false), b, q: lat }).flopi
  // Ly = b, cu 1 pe diagonală: o înmulțire și o scădere pentru fiecare multiplicator, cel mult r pe coloană
  const inainte = Array.from({ length: n }, (_, k) => 2 * Math.min(r, n - 1 - k)).reduce((s, x) => s + x, 0)
  // costul numărat nu trece de cel scris, iar la n mult mai mare decât lățimile este aproape de el
  const sub = (numarat: number, scris: number) => {
    expect(numarat).toBeLessThanOrEqual(scris)
    if (n === 40) expect(numarat).toBeGreaterThan(0.85 * scris)
  }
  it.each(LIMBI)('fără pivotare, %s', (l) => {
    const t = fapt('algoritmul Gb').text[l]
    const gb = ruleaza('Gb', { A, r, q }).flopi
    sub(gb, marginea(t, l === 'ro' ? 'algoritmul Gb' : 'algorithm Gb', v))
    sub(inainte, marginea(t, 'Ly = b', v))
    sub(inapoi(q), marginea(t, 'UTRISb', v))
    sub(gb + inainte + inapoi(q), marginea(t, 'Ax = b', v))
  })
  it.each(LIMBI)('cu pivotare parțială, %s', (l) => {
    const t = fapt('algoritmul GPPb').text[l]
    const gppb = ruleaza('GPPb', { A, r, q }).flopi
    const u = inapoi(Math.min(q + r, n - 1))
    sub(gppb, marginea(t, l === 'ro' ? 'algoritmul GPPb' : 'algorithm GPPb', v))
    sub(inainte, marginea(t, 'Ly = Pb', v))
    sub(u, marginea(t, 'UTRISb', v))
    sub(gppb + inainte + u, marginea(t, 'Ax = b', v))
    // comparațiile pentru pivot: câte una pentru fiecare element de sub diagonală, în bandă
    sub(inainte / 2, marginea(t, l === 'ro' ? 'plus cel mult' : 'plus at most', v))
  })
  it.each(LIMBI)('un produs cu un vector și factorizarea Cholesky, %s', (l) => {
    const peLinii = A.map((_, i) => 2 * (Math.min(i, r) + 1 + Math.min(n - 1 - i, q)) - 1).reduce((s, x) => s + x, 0)
    sub(peLinii, marginea(fapt('Produsul y = Ax').text[l], 'vector x', v))
    const pasi = Array.from({ length: n }, (_, k) => Math.min(r, n - 1 - k))
    const t = fapt('factorizarea Cholesky').text[l]
    sub(pasi.reduce((s, m) => s + m + m * (m + 1), 0), marginea(t, 'Cholesky', v))
    sub(pasi.reduce((s, m) => s + m * (2 * m + 1), 0), marginea(t, l === 'ro' ? 'față de' : 'against', { ...v, q: r }))
  })
})

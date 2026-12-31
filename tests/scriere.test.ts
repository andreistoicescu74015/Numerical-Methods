import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ADAPTARI } from '../src/adaptari'
import { BIBLIOTECA, type Algoritm, type Text } from '../src/biblioteca'
import { CAPITOLELE } from '../src/capitole'
import { Scris, ScrisSvg } from '../src/componente/Scris'
import { FARA_LOC } from '../src/greseli'
import { TEXTE } from '../src/i18n'
import { invariant } from '../src/invarianti'
import { urma } from '../src/motor/interpretor'
import { emiteMatlab } from '../src/motor/matlab'
import { parseaza } from '../src/motor/parser'
import { emitePython } from '../src/motor/python'
import { inEngleza } from '../src/motor/traducere'
import { verifica } from '../src/motor/verificare'
import { NATURI } from '../src/natura'
import { NOTIUNI } from '../src/notiuni'
import { randSursa } from '../src/notiuni/_sursa'
import { bucati, type Bucata } from '../src/scriere'
import { textSursa, type Sursa } from '../src/surse'
import { vederi } from '../src/vederi'
import { semnele, semneleFontului } from './fonturi'
import { cumSeVede } from './scris'

// ---------------------------------------------------------------- textele aratate studentului

interface Loc {
  unde: string
  text: string
}

// Toate modulele cu date: un algoritm, o notiune, un capitol, o natura sau un fisier de texte nou intra singur.
const MODULE = import.meta.glob<Record<string, unknown>>(['../src/*.ts', '../src/{biblioteca,capitole,naturi,notiuni,texte,tipuri}/**/*.ts'], { eager: true })

const esteText = (x: object): x is Text => 'ro' in x && 'en' in x && typeof x.ro === 'string' && typeof x.en === 'string'
const inLimbi = (unde: string, t: Text): Loc[] => [
  { unde: `${unde} (ro)`, text: t.ro },
  { unde: `${unde} (en)`, text: t.en },
]

// Textele { ro, en } dintr-o valoare exportata, oricat de adanc, si locurile din surse, scrise cum se arata. O valoare
// la care ajung doua module se citeste o singura data.
function textele(unde: string, x: unknown, vazute: Set<object>): Loc[] {
  if (typeof x !== 'object' || x === null || vazute.has(x)) return []
  vazute.add(x)
  if (esteText(x)) return inLimbi(unde, x)
  const sursa = 'doc' in x && typeof x.doc === 'string' ? inLimbi(unde, textSursa(x as Sursa)) : []
  return [...sursa, ...Object.entries(x).flatMap(([k, v]) => textele(`${unde}.${'id' in x && typeof x.id === 'string' ? `${x.id}.` : ''}${k}`, v, vazute))]
}

const vazute = new Set<object>()
const DATE = Object.entries(MODULE).flatMap(([cale, m]) => textele(cale.replace('../src/', ''), { ...m }, vazute))

// Textele care apar abia la rulare, pe exemplul de pornire al fiecarui algoritm: invariantul la fiecare pas, randurile
// verificarii si mesajele pasilor. Numele matricelor din formula se strang separat, sunt scrise cu fontul codului.
const NUME_GRILE: Loc[] = []
const exemplul = (a: Algoritm) => Object.fromEntries(a.intrari.map((i) => [i.nume, i.exemplu]))
const LA_RULARE = BIBLIOTECA.flatMap((a) => {
  const intrari = exemplul(a)
  const program = parseaza(a.sursa)
  const rez = urma(program, intrari)
  const pasi = rez.pasi.flatMap((p, k) => {
    const inv = invariant(a, program, rez, intrari, k)
    for (const v of vederi(a, program, rez, intrari, k)) NUME_GRILE.push({ unde: `${a.id}, matricea din formula`, text: v.nume })
    return [...(inv ? inLimbi(`${a.id}, invariantul`, inv.text) : []), ...(p.mesaj ? [{ unde: `${a.id}, pasul ${k + 1}`, text: p.mesaj }] : [])]
  })
  return [...pasi, ...verifica(a, intrari, rez.stare, rez.scalari).flatMap((r) => inLimbi(`${a.id}, verificarea`, r.text))]
})

// Un text care apare in mai multe locuri se incearca o data.
const unice = (l: Loc[]): Loc[] => [...new Map(l.map((x) => [x.text, x])).values()]

// Textele care spun ce se tasteaza in editor: raman cum sunt scrise, deci nu trec prin Scris.
const SE_TASTEAZA = new Set<string>([TEXTE.operatiiBlocuri, TEXTE.propriuAjutor, TEXTE.propriuSablon].flatMap((t) => [t.ro, t.en]))
const TOATE = unice([...DATE, ...NOTIUNI.flatMap((n) => inLimbi(`${n.id}, sursa`, randSursa(n.sursa))), ...LA_RULARE])
const SCRISE = TOATE.filter((x) => !SE_TASTEAZA.has(x.text))

// Ce se arata cu fontul codului: pseudocodul in amandoua limbile, codul Python si MATLAB al lui si apelurile de
// biblioteca.
const COD = unice([
  ...BIBLIOTECA.flatMap((a) => [
    ...(['ro', 'en'] as const).flatMap((limba) => {
      const sursa = limba === 'en' ? inEngleza(a.sursa, a.fisa?.traduceri) : a.sursa
      const optiuni = { nume: a.id, intrari: a.intrari.map(({ nume, tip }) => ({ nume, tip })), iesiri: a.iesiri, limba, exemplu: exemplul(a) }
      return [
        { unde: `${a.id}, pseudocodul (${limba})`, text: sursa },
        { unde: `${a.id}, codul Python (${limba})`, text: emitePython(parseaza(sursa), { ...optiuni, numpy: a.numpy }).cod },
        { unde: `${a.id}, codul MATLAB (${limba})`, text: emiteMatlab(sursa, optiuni).cod },
      ]
    }),
    ...(a.fisa?.echivalent ?? []).map((e) => ({ unde: `${a.id}, echivalent`, text: e.apel })),
  ]),
  ...ADAPTARI.map((a) => ({ unde: `${a.id}, solutia`, text: a.solutie })),
  ...inLimbi('propriuSablon', TEXTE.propriuSablon),
])

// ---------------------------------------------------------------- ce se cauta in ele

// bucatile de pe rand, de jos si de sus, cu forma ▁jos▁ si ▔sus▔
const vazut = (b: Bucata[]): string => b.map((x) => (x.fel === 'text' ? x.text : x.fel === 'matrice' ? vazut(x.bucati) : x.fel === 'jos' ? `▁${vazut(x.bucati)}▁` : `▔${vazut(x.bucati)}▔`)).join('')
const scris = (text: string) => vazut(bucati(text))

const ID = new Set(BIBLIOTECA.map((a) => a.id))
// Numele de cod cu o singura litera dupa "_", pe care forma lor nu le deosebeste de un produs cu indice (av_i).
const NUME_DE_COD = new Set(['assume_a'])
// un nume de cod dupa forma: cu punct, cu un cuvant dupa "_" sau un algoritm (INV_GPP), chiar daca nu este inca aici
const areFormaDeNume = (s: string) => /^[A-Za-z]\w*(\.[A-Za-z]\w*)+$/.test(s) || /^[a-z]{2,}\d*(_[A-Za-z]\w*)*_[A-Za-z]{4,}$/.test(s) || /^[A-Z][A-Z\d]{2,}(_[A-Z][A-Z\d]*)+$/.test(s) || /^[A-Z][A-Z\d]+(_[A-Z][A-Z\d]+)+$/.test(s)

// Ce nu a citit regula cum a vrut autorul, cu ce este de scris in loc.
function neclare(text: string): string[] {
  const b = scris(text)
  return [
    // un "_" sau un "^" ramas pe rand, in afara unui nume
    ...[...b.matchAll(/[\w.]*[_^][\w.]*/g)].map(([m]) => m.replace(/^\.+|\.+$/g, '')).filter((m) => !ID.has(m) && !NUME_DE_COD.has(m) && !areFormaDeNume(m)).map((m) => `"${m}" a rămas scris pe rând: scrie indicele în paranteze, x_(k+1), sau produsul cu spațiu, a v_i`),
    ...[...b.matchAll(/▁\d+▁[i-np-t](?![\p{L}\d▁])/gu)].map(([m]) => `"${m}": un indice cu cifre și litere se scrie în paranteze, a_(1j)`),
    ...[...b.matchAll(/▁[i-np-t]+▁\p{Ll}{2,}(?![\p{L}▁])/gu)].map(([m]) => `"${m}": un indice de un cuvânt scurt se scrie în paranteze, x_(nou)`),
    ...[...text.matchAll(/(?<![\p{L}\d_])[A-Z]_[A-Z]{2,}\w*/gu)].filter(([m]) => !ID.has(m)).map(([m]) => `"${m}": dacă este un algoritm, nu este în bibliotecă; dacă este un indice, se scrie în paranteze, N_(GPP)`),
  ]
}

// drept si cursiv, la 400 si la 600: exemplele notiunilor sunt cursive
const stilurile = (v: '--font' | '--mono') => ([400, 600] as const).flatMap((g) => [semnele(v, g, false), semnele(v, g, true)])
const FONTURI = { text: stilurile('--font'), cod: stilurile('--mono') }
// semnele unui sir care nu au glif in niciun font livrat, la una dintre grosimi sau intr-unul dintre stiluri
const faraGlif = (sir: string, font: keyof typeof FONTURI): string[] =>
  [...new Set(sir)].filter((c) => c >= ' ' && FONTURI[font].some((are) => !are.has(c.codePointAt(0)!))).map((c) => `"${c}" (U+${c.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')}) nu are glif în fonturile aplicației`)

const raport = (l: Loc[], probleme: (text: string) => string[]) => l.flatMap((x) => probleme(x.text).map((p) => `${x.unde}: ${p}`))

// ---------------------------------------------------------------- testele

describe('regula scrierii, pe forme', () => {
  it.each([
    // un indice: litere de indice si cifre, un cuvant, un grup
    ['a_ik ← μ_ik', 'a▁ik▁ ← μ▁ik▁'],
    ['a_11 x_1 + a_i1', 'a▁11▁ x▁1▁ + a▁i1▁'],
    ['x_(k+1)', 'x▁k+1▁'],
    ['h_{k+1, k}', 'h▁k+1, k▁'],
    ['a_(i_k, j)', 'a▁i▁k▁, j▁'],
    ['λ_max, x_initial, ‖A‖_tr', 'λ▁max▁, x▁initial▁, ‖A‖▁tr▁'],
    ['‖A‖_F, ‖x‖_∞, ‖A‖_*', '‖A‖▁F▁, ‖x‖▁∞▁, ‖A‖▁*▁'],
    ['‖A‖∞, κ∞(A) și n → ∞', '‖A‖▁∞▁, κ▁∞▁(A) și n → ∞'],
    ['max_i |a_ij|', 'max▁i▁ |a▁ij▁|'],
    // o litera urmata de "_" incepe un simbol nou
    ['f_ig_i, Q_kR_k, σ_1u_1v_1ᵀ', 'f▁i▁g▁i▁, Q▁k▁R▁k▁, σ▁1▁u▁1▁v▁1▁▔T▔'],
    ['UΛ_AUᵀ', 'UΛ▁A▁U▔T▔'],
    ['αv_1, av_i', 'αv▁1▁, av▁i▁'],
    // exponentii
    ['2^(n-1), 10^q, n^2.81, e^(λt)', '2▔n-1▔, 10▔q▔, n▔2.81▔, e▔λt▔'],
    ['A^[k], A^#', 'A▔[k]▔, A▔#▔'],
    ['x^(k), x^(2), x^{k}', 'x▔(k)▔, x▔(2)▔, x▔k▔'],
    // semnele Unicode devin cele obisnuite
    ['A⁻¹, Lᵀ, Aᴴ, n³', 'A▔−1▔, L▔T▔, A▔H▔, n▔3▔'],
    ['x₁, x₁₂', 'x▁1▁, x▁12▁'],
    ['a_ij⁽ᵏ⁺¹⁾', 'a▁ij▁▔(k+1)▔'],
    ['Rᵐˣⁿ, dar eˣ', 'R▔m×n▔, dar e▔x▔'],
    // o litera cu accent care nu este in font devine litera si accentul
    ['\u1E7C_k', 'V\u0303▁k▁'],
    // numele raman cum sunt
    ['S_GPP(A, b), S_G și INV_GPP', 'S_GPP(A, b), S_G și INV_GPP'],
    ['scipy.linalg.lu_factor, np.linalg.norm(x_k)', 'scipy.linalg.lu_factor, np.linalg.norm(x▁k▁)'],
    ["assume_a='pos', cu lu_factor și full_matrices", "assume_a='pos', cu lu_factor și full_matrices"],
    // ce nu este un indice
    ['"_" și "^", _gesv, a _ b', '"_" și "^", _gesv, a _ b'],
    ['x_(k+1', 'x_(k+1'],
  ])('%s', (text, asteptat) => expect(scris(text)).toBe(asteptat))

  it('o matrice scrisă pe un rând este o singură bucată, cu indicii ei', () => {
    expect(bucati('A = [a_11 0; 0 2]⁻¹')).toEqual([
      { fel: 'text', text: 'A = ' },
      { fel: 'matrice', bucati: [{ fel: 'text', text: '[' }, { fel: 'text', text: 'a' }, { fel: 'jos', bucati: [{ fel: 'text', text: '11' }] }, { fel: 'text', text: ' 0; 0 2' }, { fel: 'text', text: ']' }] },
      { fel: 'sus', bucati: [{ fel: 'text', text: '−1' }] },
    ])
  })

  it('un text fără indici este o singură bucată, neschimbată', () => {
    expect(bucati('Fiecare linie, de sus în jos.')).toEqual([{ fel: 'text', text: 'Fiecare linie, de sus în jos.' }])
    expect(bucati('')).toEqual([])
  })
})

describe('componenta', () => {
  it('scrie indicii cu <sub> și exponenții cu <sup>, iar matricea în elementul ei', () => {
    expect(renderToStaticMarkup(createElement(Scris, { text: 'a_(i_k, j)⁻¹ < [1 2; 3 4]' }))).toBe('a<sub>i<sub>k</sub>, j</sub><sup>−1</sup> &lt; <span class="matrice-rand">[1 2; 3 4]</span>')
  })

  it('în SVG fiecare bucată își mută rândul, iar următoarea îl aduce înapoi', () => {
    const rand = [...renderToStaticMarkup(createElement(ScrisSvg, { text: '10⁻⁴ și x_1' })).matchAll(/dy="([^"]+)em" font-size="([^"]+)em">([^<]*)/g)].map(([, dy, marime, text]) => ({ text, urca: Number(dy) * Number(marime) }))
    expect(rand.map((x) => x.text)).toEqual(['10', '−4', ' și x', '1'])
    expect(rand[1].urca).toBeLessThan(0)
    expect(rand[3].urca).toBeGreaterThan(0)
    expect(rand[0].urca + rand[1].urca + rand[2].urca).toBeCloseTo(0, 2)
    expect(renderToStaticMarkup(createElement(ScrisSvg, { text: 'ec. 1' }))).toBe('ec. 1')
  })
})

describe('textele arătate studentului', () => {
  it('se găsesc: noțiunile, capitolele, fișele, naturile, interfața și ce apare la rulare', () => {
    const toate = new Set(TOATE.map((x) => x.text))
    const are = (unde: string, t: Text) => { for (const x of [t.ro, t.en]) expect(toate.has(x), `${unde}: ${x}`).toBe(true) }
    for (const n of NOTIUNI) for (const t of [n.titlu, n.text, ...(n.demonstratie ?? []).map((p) => p.text), ...(n.greseli ?? []).flatMap((g) => [g.scrie, g.corect]), randSursa(n.sursa)]) are(n.id, t)
    for (const c of CAPITOLELE) for (const t of [c.titlu, c.introducere, ...c.sectiuni.flatMap((x) => [x.titlu, x.text])]) are(c.curs, t)
    for (const a of BIBLIOTECA) for (const t of [a.titlu, a.descriere, a.cost, ...a.etape.map((e) => e.text), ...a.intrari.map((i) => i.descriere), ...(a.fisa?.fataDeSursa ?? []).flatMap((d) => (d.greseala ? [d.greseala.scrie, d.greseala.corect] : [d.text]))]) are(a.id, t)
    for (const d of NATURI) for (const t of [d.enunt, d.meniu?.titlu, ...Object.values(d.abateri ?? {})]) if (t) are(d.id, t)
    for (const [cheie, t] of Object.entries(TEXTE)) are(cheie, t)
    for (const g of FARA_LOC) are('greseli.ts', g.scrie)
    // cel putin un text de la rulare pentru fiecare algoritm: o verificare sau un invariant
    for (const a of BIBLIOTECA) expect(LA_RULARE.some((x) => x.unde.startsWith(`${a.id}, `)), a.id).toBe(true)
    expect(NUME_GRILE.length).toBeGreaterThan(0)
  })

  it('nu au niciun indice sau exponent nescris ori citit pe jumătate', () => {
    expect(raport(SCRISE, neclare)).toEqual([])
  })

  it('verificarea de mai sus prinde un indice nescris, unul citit pe jumătate și un algoritm care nu este în bibliotecă', () => {
    for (const text of ['pivotul x_ k', 'a_(1j și b', 'a_1j', 'x_nou', 'tol_k', 'S_ALTUL(A)', 'N_GPP flopi', 'A^+']) expect(neclare(text), text).toHaveLength(1)
    for (const text of ['a_ik', 'a_(1j)', 'x_(nou)', 'N_(GPP)', 'S_GPP(A)', 'f_ig_i', 'a_ikuvw_k', 'a_1v', 'np.linalg.norm', 'cholesky cu assume_a']) expect(neclare(text), text).toEqual([])
  })

  it('păstrează numele: algoritmii, noțiunile, naturile, funcțiile și argumentele de bibliotecă, fișierele', () => {
    const apeluri = BIBLIOTECA.flatMap((a) => (a.fisa?.echivalent ?? []).map((e) => e.apel))
    const nume = [...ID, ...NOTIUNI.map((n) => n.id), ...NATURI.map((d) => d.id), ...apeluri.flatMap((x) => x.match(/[A-Za-z]\w*(?:\.\w+)+|[A-Za-z]\w*_\w+/g) ?? []), 'curs4_MN.pdf']
    expect(nume.length).toBeGreaterThan(200)
    for (const x of nume) expect(scris(x)).toBe(x)
    // si in mijlocul unui text: de cate ori apare un nume cu "_" sau cu punct, de atatea ori ramane
    const deCod = [...new Set(nume)].filter((x) => /[_.]/.test(x))
    const intregi = (text: string) => deCod.filter((x) => text.includes(x)).flatMap((x) => [...text.matchAll(new RegExp(`(?<![\\p{L}\\d_.])${x.replaceAll('.', '\\.')}(?![\\p{L}\\d_])`, 'gu'))].map(() => x))
    for (const { unde, text } of SCRISE) expect(intregi(scris(text)), unde).toEqual(intregi(text))
  })
})

describe('fonturile livrate', () => {
  it('au un glif pentru fiecare semn al fiecărui text, la 400 și la 600, drept și cursiv', () => {
    expect(raport(SCRISE, (t) => faraGlif(cumSeVede(t), 'text'))).toEqual([])
    expect(raport(TOATE.filter((x) => SE_TASTEAZA.has(x.text)), (t) => faraGlif(t, 'text'))).toEqual([])
  })

  it('au un glif pentru fiecare semn din pseudocod, din codul generat, din apelurile de bibliotecă și din numele grilelor', () => {
    expect(raport(COD, (t) => faraGlif(t, 'cod'))).toEqual([])
    expect(raport(unice(NUME_GRILE), (t) => faraGlif(cumSeVede(t), 'cod'))).toEqual([])
    // semnul stratului "Structura" al grilei si cele acceptate de editor
    expect(faraGlif('∅←‖Σ√≤≥≠∈αβγμσν', 'cod')).toEqual([])
  })

  it('verificarea de mai sus prinde un semn fără glif', () => {
    expect(faraGlif('x ᵀ ∰', 'text')).toHaveLength(2)
    expect(faraGlif(cumSeVede('xᵀ'), 'text')).toEqual([])
  })

  it('un fișier de font se citește corect: Plex Sans are ‖, Plex Mono nu', () => {
    const [sans, mono] = ['Sans', 'Mono'].map((f) => semneleFontului(new URL(`../src/fonturi/IBMPlex${f}-Regular.woff2`, import.meta.url).pathname.replace(/^\/(?=[A-Z]:)/, '')))
    expect([sans.size, mono.size]).toEqual([951, 1049])
    expect(['‖', 'ș', 'λ', 'ᵀ'].map((c) => sans.has(c.codePointAt(0)!))).toEqual([true, true, true, false])
    expect(mono.has('‖'.codePointAt(0)!)).toBe(false)
  })
})

// Starea paginii dusă în adresă și adusă înapoi, adresele de până acum și scrierea cu întârziere.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ADAPTARI } from '../src/adaptari'
import { BIBLIOTECA } from '../src/biblioteca'
import { definitiiDin } from '../src/intrari'
import { urma } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { STRUCTURI } from '../src/natura'
import { dinAdresa, faraPornire, inAdresa, pasDeschis, scriitorAdresa, type Foaie, type StarePagina } from '../src/stare-pagina'
import { generator } from './ajutor'

// ca în bara browserului: starea trece printr-un text, nu prin obiectul din memorie
const citeste = (adresa: string) => dinAdresa(new URL(adresa, 'https://exemplu.ro/').searchParams)
const dusIntors = (s: StarePagina) => citeste(`?${inAdresa(s)}`)

const lungimea = (a: (typeof BIBLIOTECA)[number]) => urma(parseaza(a.sursa), Object.fromEntries(a.intrari.map((i) => [i.nume, i.exemplu])), { cifre: a.cifre }).pasi.length

// Toate câmpurile: unul nou în `StarePagina` face ca testul să nu mai compileze până nu are aici o valoare,
// iar dacă adresa nu îl scrie, comparația de mai jos îl arată lipsă.
const DEPLINA: Required<StarePagina> = {
  algoritm: 'S_GPP',
  sursa: 'pentru k = 1 : n-1\n    a_ik ← a_ik * 2 % "jumătate" + 1 & altceva = 50%\n',
  definitii: [
    { nume: 'A', tip: 'matrice', text: '1 2\n3 4', structura: 'spd' },
    { nume: 'b', tip: 'vector', text: '0,5 1,5' },
    { nume: 'tol', tip: 'scalar', text: '1e-6' },
  ],
  cifre: 3,
  nivel: 'tact',
  pas: 17,
  dinPasi: 37,
  lentila: 'structura',
  fractii: false,
  fila: 'incearca',
  vedere: 'convergenta',
  foaie: { fel: 'notiune', drum: ['pivot', 'eliminare'] },
  limba: 'en',
  tema: 'intunecat',
}

const FOI: Record<Foaie['fel'], Foaie> = {
  catalog: { fel: 'catalog', vedere: 'structura' },
  notiune: { fel: 'notiune', drum: ['pivot'] },
  tip: { fel: 'tip', id: 'tridiagonala' },
  capitol: { fel: 'capitol', curs: 'III', sectiune: 'pivotare' },
  greseli: { fel: 'greseli' },
}

describe('starea dusă în adresă și adusă înapoi', () => {
  it('este aceeași pe exemplele tuturor algoritmilor, la fiecare nivel', () => {
    for (const a of BIBLIOTECA)
      for (const nivel of ['iteratie', 'tact', 'element'] as const) {
        const dinPasi = lungimea(a)
        const s: StarePagina = { algoritm: a.id, definitii: definitiiDin(a), nivel, pas: dinPasi, dinPasi, fila: 'pas', lentila: 'valori' }
        expect(dusIntors(s), a.id).toStrictEqual(s)
      }
  })

  it('păstrează fiecare câmp, iar ce lipsește rămâne lipsă', () => {
    expect(dusIntors(DEPLINA)).toStrictEqual(DEPLINA)
    for (const camp of Object.keys(DEPLINA) as (keyof StarePagina)[]) {
      const s: StarePagina = { algoritm: 'GPP', [camp]: DEPLINA[camp] }
      expect(dusIntors(s), camp).toStrictEqual(s)
    }
    expect(dusIntors({ algoritm: 'GPP', fractii: true, tema: 'luminos', limba: 'ro', cifre: 0 })).toStrictEqual({ algoritm: 'GPP', fractii: true, tema: 'luminos', limba: 'ro', cifre: 0 })
    for (const algoritm of ['propriu', ...ADAPTARI.map((e) => `adaptare:${e.id}`)]) expect(dusIntors({ algoritm })).toStrictEqual({ algoritm })
  })

  it('păstrează fiecare fel de foaie', () => {
    for (const foaie of Object.values(FOI)) expect(dusIntors({ algoritm: 'G', foaie })).toStrictEqual({ algoritm: 'G', foaie })
    expect(dusIntors({ algoritm: 'G', foaie: { fel: 'capitol', curs: 'V' } }).foaie).toStrictEqual({ fel: 'capitol', curs: 'V' })
  })

  it('păstrează intrările așa cum sunt scrise, și cele neterminate', () => {
    const definitii: StarePagina['definitii'] = [
      { nume: '', tip: 'matrice', text: '' },
      { nume: 'A.b', tip: 'matrice', text: ' 1  2 \n\n3;4\n' },
      { nume: 'm.A', tip: 'scalar', text: '1_000 * 2' },
      { nume: 'A', tip: 'matrice', text: '1 α\nα 1' },
      // același nume de două ori: pagina arată greșeala, deci adresa nu are voie să o repare
      { nume: 'A', tip: 'vector', text: '1+2&x=3#4%20?' },
      ...STRUCTURI.map((structura) => ({ nume: 'B', tip: 'matrice' as const, text: '1', structura })),
    ]
    expect(dusIntors({ algoritm: 'propriu', sursa: '', definitii })).toStrictEqual({ algoritm: 'propriu', sursa: '', definitii })
    // un pseudocod fără intrări nu înseamnă "exemplul de pornire"
    expect(dusIntors({ algoritm: 'propriu', sursa: 'x ← 1', definitii: [] })).toStrictEqual({ algoritm: 'propriu', sursa: 'x ← 1', definitii: [] })
  })

  it('păstrează orice text', () => {
    const rnd = generator(7)
    const semne = [...' _*\n\t+&=%#;,.?/\\"\'<>αă‖←𝑥10']
    for (let k = 0; k < 500; k++) {
      const text = Array.from({ length: 12 }, () => semne[Math.floor(rnd() * semne.length)]).join('')
      const s: StarePagina = { algoritm: 'propriu', sursa: text, definitii: [{ nume: text, tip: 'vector', text }] }
      expect(dusIntors(s)).toStrictEqual(s)
    }
  })

  it('rămâne scurtă: capătul de rând și spațiul ocupă câte un caracter', () => {
    const vedere: Partial<StarePagina> = { nivel: 'tact', pas: 17, dinPasi: 37, fila: 'pas', lentila: 'structura' }
    const lungime = (s: StarePagina) => inAdresa({ ...s, ...vedere }).toString().length
    const intregi = Array.from({ length: 8 }, (_, i) => Array.from({ length: 8 }, (_, j) => ((i * 7 + j * 3) % 11) - 5).join(' ')).join('\n')
    expect(inAdresa({ algoritm: 'GPP', definitii: [{ nume: 'A', tip: 'matrice', text: '1 -2\n3 4' }] }).toString()).toBe('algoritm=GPP&m.A=1_-2*3_4')
    expect(lungime({ algoritm: 'GPP', definitii: [{ nume: 'A', tip: 'matrice', text: intregi }] })).toBe(224)
    for (const a of BIBLIOTECA) expect(lungime({ algoritm: a.id, definitii: definitiiDin(a) }), a.id).toBeLessThan(200)
  })
})

describe('adresele de până acum', () => {
  it.each<[string, StarePagina]>([
    ['?algoritm=GPP&pas=17', { algoritm: 'GPP', pas: 17 }],
    ['?algoritm=S_G&cifre=0', { algoritm: 'S_G', cifre: 0 }],
    ['?algoritm=propriu&pas=6', { algoritm: 'propriu', pas: 6 }],
    ['?algoritm=adaptare%3AG-tridiagonala', { algoritm: 'adaptare:G-tridiagonala' }],
    ['?algoritm=G&limba=en&tema=dark', { algoritm: 'G', limba: 'en', tema: 'intunecat' }],
    ['?lang=en&theme=light', { algoritm: 'G', limba: 'en', tema: 'luminos' }],
    ['?tema=intunecat', { algoritm: 'G', tema: 'intunecat' }],
    // numele românesc are întâietate, chiar dacă valoarea lui nu este bună
    ['?limba=fr&lang=en&tema=luminos&theme=dark', { algoritm: 'G', tema: 'luminos' }],
    ['?notiune=pivot', { algoritm: 'G', foaie: { fel: 'notiune', drum: ['pivot'] } }],
    ['', { algoritm: 'G' }],
  ])('%s înseamnă același lucru', (adresa, stare) => {
    expect(citeste(adresa)).toStrictEqual(stare)
  })

  it('o valoare necunoscută se lasă deoparte', () => {
    expect(citeste('?algoritm=NUEXISTA&pas=0&din=x&cifre=7&nivel=pas&lentila=1&fila=&vedere=&notiune=nuexista&capitol=VII&catalog=toate&limba=fr&tema=roz')).toStrictEqual({ algoritm: 'G' })
    expect(citeste('?algoritm=adaptare:nuexista&pas=2.5&tip=&m-nuexista.A=1')).toStrictEqual({ algoritm: 'G', definitii: [{ nume: 'A', tip: 'matrice', text: '1' }] })
    expect(citeste('?notiune=nuexista.pivot').foaie).toStrictEqual({ fel: 'notiune', drum: ['pivot'] })
  })
})

describe('ce se scrie și ce se deschide', () => {
  it('exemplul de pornire nu se scrie; o schimbare a lui, da', () => {
    for (const a of BIBLIOTECA) {
      const pornire = { sursa: a.sursa, definitii: definitiiDin(a), cifre: a.cifre ?? 0 }
      const s: StarePagina = { algoritm: a.id, ...pornire, nivel: 'tact' }
      expect(faraPornire(s, pornire), a.id).toStrictEqual({ algoritm: a.id, nivel: 'tact' })
      const [d, ...rest] = s.definitii!
      const schimbari: Partial<StarePagina>[] = [
        { sursa: `${a.sursa}\n` },
        { cifre: 5 },
        { definitii: rest },
        { definitii: [...rest, d, d] },
        { definitii: [{ ...d, text: `${d.text} ` }, ...rest] },
        { definitii: [{ ...d, nume: 'Z' }, ...rest] },
        { definitii: [{ ...d, tip: d.tip === 'matrice' ? 'vector' : 'matrice' }, ...rest] },
        { definitii: [{ ...d, structura: 'spd' }, ...rest] },
      ]
      for (const c of schimbari) expect(faraPornire({ ...s, ...c }, pornire), a.id).toStrictEqual({ algoritm: a.id, nivel: 'tact', ...c })
    }
  })

  it('pasul se deschide doar pe o urmă de aceeași lungime', () => {
    expect(pasDeschis({ pas: 17, dinPasi: 37 }, 37)).toEqual({ k: 16, altaUrma: false })
    expect(pasDeschis({ pas: 17, dinPasi: 37 }, 36)).toEqual({ k: null, altaUrma: true })
    expect(pasDeschis({}, 37)).toEqual({ k: null, altaUrma: false })
    // adresele de până acum nu au lungimea: un pas de după sfârșit este ultimul
    expect(pasDeschis({ pas: 17 }, 36)).toEqual({ k: 16, altaUrma: false })
    expect(pasDeschis({ pas: 99 }, 36)).toEqual({ k: 35, altaUrma: false })
  })
})

describe('scrierea adresei', () => {
  beforeEach(() => void vi.useFakeTimers())
  afterEach(() => void vi.useRealTimers())

  const scriitor = () => {
    const scrise: string[] = []
    return { scrise, ...scriitorAdresa((p) => scrise.push(p.toString())) }
  }

  it('o alegere se scrie pe loc, iar redarea abia după ce se oprește', () => {
    const { scrise, noteaza } = scriitor()
    noteaza({ algoritm: 'GPP', pas: 1, dinPasi: 37 })
    expect(scrise).toEqual(['algoritm=GPP&pas=1&din=37'])
    // redarea cu viteza de pornire, 2 pași pe secundă
    for (let pas = 2; pas <= 20; pas++) {
      noteaza({ algoritm: 'GPP', pas, dinPasi: 37 })
      vi.advanceTimersByTime(500)
    }
    expect(scrise).toHaveLength(1)
    vi.advanceTimersByTime(1000)
    expect(scrise.slice(1)).toEqual(['algoritm=GPP&pas=20&din=37'])
    // o alegere duce cu ea și pasul nescris, care nu se mai scrie a doua oară
    noteaza({ algoritm: 'GPP', pas: 21, dinPasi: 37 })
    noteaza({ algoritm: 'GPP', pas: 21, dinPasi: 37, fila: 'cod' })
    vi.advanceTimersByTime(5000)
    expect(scrise.slice(2)).toEqual(['algoritm=GPP&pas=21&din=37&fila=cod'])
  })

  it('textele scrise la tastatură așteaptă și ele; la plecarea din pagină se scriu pe loc', () => {
    const { scrise, noteaza, scrieAcum, opreste } = scriitor()
    const cu = (text: string): StarePagina => ({ algoritm: 'GPP', sursa: text, definitii: [{ nume: 'A', tip: 'scalar', text }] })
    for (const text of ['1', '12', '123']) noteaza(cu(text))
    expect(scrise).toEqual(['algoritm=GPP&sursa=1&s.A=1'])
    scrieAcum()
    expect(scrise.slice(1)).toEqual(['algoritm=GPP&sursa=123&s.A=123'])
    // nimic nou de scris, nici acum, nici după oprire
    scrieAcum()
    noteaza(cu('1234'))
    opreste()
    vi.advanceTimersByTime(5000)
    scrieAcum()
    expect(scrise).toHaveLength(2)
  })
})

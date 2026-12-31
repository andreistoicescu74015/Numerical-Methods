// Parcursul urmei ca reducer: pasul înainte și înapoi, întrebarea, scorul și ce rămâne după o rulare nouă.
import { describe, expect, it } from 'vitest'
import type { Rezultat } from '../src/motor/interpretor'
import { PORNIRE, parcurs, type ActiuneParcurs, type StareParcurs } from '../src/pagina/parcurs'
import { problema, propriu, rulata } from './rulare'

// Pașii: 0 s ← 0; 1 antet i = 1; 2 s ← s + b_1; 3 antet i = 2; 4 s ← s + b_2; 5 final.
// Întrebare au doar pașii care calculează: 2 și 4.
const { rez } = rulata(propriu('s ← 0\npentru i = 1 : 2\n    s ← s + b_i', { b: [3, 5] }))

const dupa = (s: StareParcurs, ...actiuni: ActiuneParcurs[]) => actiuni.reduce((x, a) => parcurs(x, a, { rez }), s)
const laPasul = (k: number, altele: Partial<StareParcurs> = {}): StareParcurs => ({ ...PORNIRE, k, ...altele })
const inainte = { fel: 'inainte' } as const
const inapoi = { fel: 'inapoi' } as const
const unde = ({ k, ascuns }: StareParcurs) => `${k}${ascuns ? '?' : ''}`

it('urma de probă întreabă la pașii 2 și 4', () => {
  expect(rez.pasi.map((p) => !!p.intrebare)).toEqual([false, false, true, false, true, false])
})

describe('înainte și înapoi', () => {
  it('în modul exercițiu, un pas cu calcul se oprește întâi la întrebare, apoi îi arată rezultatul', () => {
    const drum = [laPasul(0)]
    for (let i = 0; i < 8; i++) drum.push(dupa(drum[i], inainte))
    expect(drum.map(unde)).toEqual(['0', '1', '2?', '2', '3', '4?', '4', '5', '5'])
  })

  it('înapoi ascunde întâi rezultatul pasului, apoi trece la pasul dinainte, care se arată întreg', () => {
    const drum = [laPasul(5)]
    for (let i = 0; i < 8; i++) drum.push(dupa(drum[i], inapoi))
    expect(drum.map(unde)).toEqual(['5', '4', '4?', '3', '2', '2?', '1', '0', '0'])
  })

  it('în modul parcurgere un pas este un pas al urmei', () => {
    const s = laPasul(1, { intrebari: false })
    expect(unde(dupa(s, inainte))).toBe('2')
    expect(unde(dupa(s, inainte, inainte, inapoi))).toBe('2')
  })

  it('oprirea întrebărilor descoperă rezultatul; pornirea lor nu îl ascunde pe cel arătat', () => {
    const s = laPasul(2, { ascuns: true })
    expect(dupa(s, { fel: 'intrebari', da: false })).toMatchObject({ intrebari: false, ascuns: false })
    expect(dupa(laPasul(2, { intrebari: false }), { fel: 'intrebari', da: true })).toMatchObject({ intrebari: true, ascuns: false })
  })
})

describe('salturile', () => {
  it('un pas din afara urmei devine primul sau ultimul', () => {
    expect(dupa(laPasul(3), { fel: 'mergi', k: 99 }).k).toBe(5)
    expect(dupa(laPasul(3), { fel: 'mergi', k: -4 }).k).toBe(0)
  })

  it('un salt arată rezultatul, dacă nu cere întrebarea', () => {
    expect(unde(dupa(laPasul(0), { fel: 'mergi', k: 4 }))).toBe('4')
    expect(unde(dupa(laPasul(0), { fel: 'mergi', k: 4, intreaba: true }))).toBe('4?')
    expect(unde(dupa(laPasul(0), { fel: 'mergi', k: 3, intreaba: true }))).toBe('3')
  })

  it('la scrierea următoare se sar anteturile și se întreabă; la cea dinainte se arată rezultatul', () => {
    const urmatoarea = { fel: 'scriere', directie: 1 } as const
    const precedenta = { fel: 'scriere', directie: -1 } as const
    expect(unde(dupa(laPasul(0), urmatoarea))).toBe('2?')
    expect(unde(dupa(laPasul(2), urmatoarea))).toBe('4?')
    expect(unde(dupa(laPasul(4), precedenta))).toBe('2')
    // la capete rămâne capătul
    expect(unde(dupa(laPasul(5), urmatoarea))).toBe('5')
    expect(unde(dupa(laPasul(0), precedenta))).toBe('0')
  })
})

describe('răspunsul și scorul', () => {
  const corect = { fel: 'raspuns', corect: true } as const
  const gresit = { fel: 'raspuns', corect: false } as const

  it('un răspuns descoperă rezultatul, se numără și lasă verdictul pe pasul lui', () => {
    const s = dupa(laPasul(2, { ascuns: true }), gresit)
    expect(s).toMatchObject({ k: 2, ascuns: false, verdict: { k: 2, corect: false }, scor: { corecte: 0, total: 1 } })
    expect(dupa(s, { fel: 'scriere', directie: 1 }, corect)).toMatchObject({ verdict: { k: 4, corect: true }, scor: { corecte: 1, total: 2 } })
  })

  it('un pas se numără o singură dată, chiar dacă al doilea răspuns este altul', () => {
    const s = dupa(laPasul(2, { ascuns: true }), gresit, inapoi, corect)
    expect(s).toMatchObject({ verdict: { k: 2, corect: true }, scor: { corecte: 0, total: 1 } })
  })
})

describe('o rulare nouă', () => {
  const jucata = dupa(laPasul(2, { ascuns: true, redare: true }), { fel: 'raspuns', corect: true }, { fel: 'scriere', directie: 1 })
  const noua = (a: Omit<Extract<ActiuneParcurs, { fel: 'rulareNoua' }>, 'fel'>, pe: Rezultat | null, s = jucata) => parcurs(s, { fel: 'rulareNoua', ...a }, { rez: pe })
  // prima linie calculează, deci primul pas întreabă
  const cuIntrebareLaInceput = rulata(propriu('s ← b_1 + 1\ns ← s + 1', { b: [1] })).rez

  it('pornește de la primul pas, cu întrebarea lui, cu scorul la zero și cu redarea oprită', () => {
    expect(noua({}, cuIntrebareLaInceput)).toEqual({ ...PORNIRE, ascuns: true })
    expect(noua({}, rez).ascuns).toBe(false)
    expect(noua({}, cuIntrebareLaInceput, { ...jucata, intrebari: false }).ascuns).toBe(false)
  })

  it('un pas cerut anume, cel din adresă, se arată întreg; peste capăt, este ultimul', () => {
    expect(unde(noua({ pas: 4 }, rez))).toBe('4')
    expect(unde(noua({ pas: 999 }, rez))).toBe('5')
    expect(unde(noua({ pas: 0 }, cuIntrebareLaInceput))).toBe('0?')
  })

  it('aceeași rulare în altă limbă păstrează pasul, scorul și semnul întrebării', () => {
    expect(jucata).toMatchObject({ k: 4, ascuns: true, scor: { corecte: 1, total: 1 }, redare: true })
    expect(noua({ pastreazaScor: true }, rez)).toEqual({ ...jucata, redare: false })
    // textul din editor s-a schimbat între timp: semnul rămâne doar la un pas care calculează
    const scurta = rulata(propriu('s ← 0')).rez
    expect(unde(noua({ pastreazaScor: true }, scurta))).toBe('1')
  })

  it('o rulare nereușită duce la început și oprește redarea; până la alta reușită, pașii nu fac nimic', () => {
    const s = noua({}, null)
    expect(s).toEqual({ ...jucata, k: 0, ascuns: false, redare: false })
    for (const a of [inainte, inapoi, { fel: 'mergi', k: 3 }, { fel: 'scriere', directie: 1 }, { fel: 'raspuns', corect: true }] as ActiuneParcurs[]) expect(parcurs(s, a, { rez: null })).toBe(s)
    expect(parcurs(s, { fel: 'intrebari', da: false }, { rez: null }).intrebari).toBe(false)
  })
})

it('pe urma lui GPP, "următoarea scriere" trece numai prin pașii care schimbă grilele', () => {
  const gpp = rulata(problema('GPP')).rez
  const vazuti: string[] = []
  for (let s = { ...PORNIRE, intrebari: false }; s.k < gpp.pasi.length - 1; ) {
    s = parcurs(s, { fel: 'scriere', directie: 1 }, { rez: gpp })
    vazuti.push(gpp.pasi[s.k].fel)
  }
  expect(new Set(vazuti)).toEqual(new Set(['atrib', 'schimb', 'final']))
  expect(vazuti).toHaveLength(gpp.pasi.filter((p, k) => k > 0 && ['atrib', 'schimb', 'final'].includes(p.fel)).length)
})

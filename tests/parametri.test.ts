// Parametrul dintr-o intrare și baleiajul lui: numele devin numere înaintea citirii, iar intervalele pe care merg
// algoritmii sunt cele date de teoremele cursului, până la distanța dintre două valori încercate.
import { describe, expect, it } from 'vitest'
import { algoritm } from '../src/biblioteca'
import { intrariDinDefinitii, type Definitie } from '../src/intrari'
import { urma } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { baleiaj, cuValori, felPunct, intervale, parametriDin, parametruNou, refuzate, valoriDeIncercat, type Baleiaj, type PunctBaleiaj } from '../src/parametri'
import { BALEIAJ, LEGENDA_BALEIAJ } from '../src/texte/parametri'
import { TIPARE } from './tipare'

const matrice = (text: string): Definitie => ({ nume: 'A', tip: 'matrice', text })
const vector = (nume: string, text: string): Definitie => ({ nume, tip: 'vector', text })
const scalar = (nume: string, text: string): Definitie => ({ nume, tip: 'scalar', text })
const citit = (d: Definitie, valori: Record<string, number>) => Object.values(intrariDinDefinitii(cuValori([d], valori)))[0]

describe('numele din intrări', () => {
  it('se găsesc o dată fiecare, în ordinea apariției, oricum ar fi scrisă matricea', () => {
    expect(parametriDin([matrice('1 α α\nα 1 β'), vector('b', '1 β γ2'), scalar('tol', 'δ')])).toEqual(['α', 'β', 'γ2', 'δ'])
    expect(parametriDin([matrice('[1, a; -b, +a]')])).toEqual(['a', 'b'])
    expect(parametriDin([matrice('[[1, a], [b, 2]]')])).toEqual(['a', 'b'])
  })

  it('un număr, un text care începe cu o cifră și un număr care nu se poate folosi nu sunt nume', () => {
    expect(parametriDin([matrice('1 -2.5 1e5\n2a a_1 a+b'), vector('b', 'Infinity NaN inf 0,5')])).toEqual([])
    // un exponent nu este o cifră: α² nu devine alt parametru, cu altă valoare decât pătratul lui α
    expect(parametriDin([matrice('1 α²\nα 1')])).toEqual(['α'])
    expect(() => citit(matrice('1 α²\nα 1'), { α: 0.5 })).toThrow('α²')
    expect(parametriDin([matrice('α₁ α1 ½ α³')])).toEqual(['α₁', 'α1'])
  })

  it('numele unei intrări nu este un parametru, iar ce nu se poate citi se spune, cu locul lui', () => {
    const definitii = [matrice('1 b -α²\n2α 1e5 o'), vector('b', '-1 α 1-α α'), scalar('tol', '1e')]
    expect(parametriDin(definitii)).toEqual(['o', 'α'])
    expect(refuzate(definitii)).toEqual([
      { scris: 'b', intrare: 'A', fel: 'intrare' },
      { scris: '-α²', intrare: 'A', fel: 'nume' },
      { scris: '2α', intrare: 'A', fel: 'nume' },
      { scris: '1-α', intrare: 'b', fel: 'nume' },
      { scris: '1e', intrare: 'tol', fel: 'nume' },
    ])
    expect(refuzate([matrice('[[1, -α], [+α₁, 2.5e-3]]'), vector('b', 'inf 1')])).toEqual([])
  })

  it('se înlocuiesc cu valorile lor, cu semnul scris în fața numelui', () => {
    const d = { ...matrice('1 α -α\nβ 1 α'), structura: 'oarecare' }
    expect(cuValori([d], { α: 0.5, β: -2 })).toEqual([{ ...d, text: '1 0.5 -0.5\n-2 1 0.5' }])
    expect(citit(matrice('1 -α'), { α: 1e-7 })).toEqual([[1, -1e-7]])
    expect(citit(scalar('tol', 'α'), { α: 0.001 })).toBe(0.001)
  })

  it('lângă o virgulă, numărul nu se lipește de vecinul lui', () => {
    for (const text of ['1,α\nα,1', '[1,α;α,1]', '[[1,α],[α,1]]', '1, α; α, 1']) expect(citit(matrice(text), { α: 0.5 }), text).toEqual([[1, 0.5], [0.5, 1]])
    expect(citit(vector('b', 'α,0.25,α'), { α: 0.5 })).toEqual([0.5, 0.25, 0.5])
  })

  it('un nume fără valoare rămâne, iar intrarea îl refuză', () => {
    expect(cuValori([matrice('1 α constructor')], { β: 1 })[0].text).toBe('1 α constructor')
    expect(() => citit(matrice('1 α'), {})).toThrow()
  })
})

describe('valorile încercate', () => {
  it('de la -1 la 1.2 sunt 111, din 0.02 în 0.02, iar cele rotunde sunt exacte', () => {
    const v = valoriDeIncercat(-1, 1.2)
    expect(v).toHaveLength(111)
    expect([v[0], v[26], v[50], v[100], v[110]]).toEqual([-1, -0.48, 0, 1, 1.2])
    expect(valoriDeIncercat(-0.7, 0.7)).toContain(0)
  })

  it('sunt între 60 și 151 pe orice interval, fără să iasă din el', () => {
    for (const [de, la] of [[0, 1], [-1, 1], [-6, 6], [0, 1e-8], [1e-4, 1], [-1000, 250], [0.3, 0.7], [0, 3], [2, 1e12]]) {
      const v = valoriDeIncercat(de, la)
      expect(v.length, `${de} ${la}`).toBeGreaterThanOrEqual(60)
      expect(v.length, `${de} ${la}`).toBeLessThanOrEqual(151)
      expect(v[0]).toBe(de)
      expect(v.at(-1)).toBeLessThanOrEqual(la)
      expect(new Set(v).size).toBe(v.length)
    }
  })

  it('un interval gol, întors, fără capăt, prea lung sau prea scurt nu are nicio valoare', () => {
    for (const [de, la] of [[1, 1], [1, 0], [0, Infinity], [NaN, 1], [-1e308, 1e308], [1, 1 + 1e-15]]) expect(valoriDeIncercat(de, la), `${de} ${la}`).toEqual([])
  })
})

const ALFA = matrice('1 α α\nα 1 α\nα α 1')
const ITERATIV = [ALFA, vector('b', '1 2 3'), vector('x', '0 0 0'), scalar('tol', '1e-6'), scalar('maxiter', '200')]
const baleiajul = (id: string, definitii: Definitie[], altele: Partial<Baleiaj> = {}): PunctBaleiaj[] => {
  const alg = algoritm(id)!
  return [...baleiaj({ alg, sursa: alg.sursa, definitii, parametri: [{ nume: 'α', de: -1, la: 1.2, acum: 0.5 }], dupa: 'α', cifre: 0, ...altele })]
}
const la = (puncte: PunctBaleiaj[], valoare: number) => puncte.find((p) => p.valoare === valoare)!

describe('baleiajul pe A(α) = [1 α α; α 1 α; α α 1], α de la -1 la 1.2', () => {
  // valorile proprii ale lui A(α) sunt 1 + 2α și de două ori 1 - α
  const pozitivDefinita = (a: number) => 1 + 2 * a > 0 && 1 - a > 0

  it('CHOL merge exact unde A este pozitiv definită, -1/2 < α < 1', () => {
    const puncte = baleiajul('CHOL', [ALFA])
    expect(intervale(puncte, 'faraEroare')).toEqual([[-0.48, 0.98]])
    for (const p of puncte) expect(felPunct(p) === 'faraEroare', `α = ${p.valoare}`).toBe(pozitivDefinita(p.valoare))
    // la α = -1/2 cad primii doi pivoți, 1 și 3/4, și se oprește la al treilea, 0
    expect(la(puncte, -0.5)).toMatchObject({ final: 'stop', oprit: { variabila: 'k', valoare: 3 }, iteratii: 0, reziduu: null })
  })

  it('G merge peste tot în afară de -1 și 1, unde al doilea pivot, 1 - α², este 0', () => {
    const puncte = baleiajul('G', [ALFA])
    expect(puncte.filter((p) => felPunct(p) !== 'faraEroare').map((p) => [p.valoare, p.oprit]).sort()).toEqual([-1, 1].map((a) => [a, { variabila: 'k', valoare: 2 }]))
    expect(intervale(puncte, 'faraEroare')).toEqual([[-0.98, 0.98], [1.02, 1.2]])
  })

  it('JACOBI și GS merg de la -0.46 la 0.46 și de la -0.48 la 0.94, în cel mult 200 de iterații', () => {
    const jacobi = baleiajul('JACOBI', ITERATIV)
    expect(intervale(jacobi, 'merge')).toEqual([[-0.46, 0.46]])
    expect(la(jacobi, 0.48)).toMatchObject({ final: 'stop', iteratii: 200 })
    expect(la(jacobi, 0.48).oprit).toBeUndefined()
    expect(la(jacobi, 0.46).iteratii).toBe(165)
    expect(la(jacobi, 0.46).reziduu).toBeLessThanOrEqual(1)
    expect(intervale(baleiajul('GS', ITERATIV), 'merge')).toEqual([[-0.48, 0.94]])
  })

  it('cu destule iterații, JACOBI ajunge la |α| < 1/2, iar GS la -1/2 < α < 1: raza spectrală este sub 1 exact acolo', () => {
    const converge = (id: string, a: number) => {
      const intrari = intrariDinDefinitii(cuValori([...ITERATIV.slice(0, 4), scalar('maxiter', '1000')], { α: a }))
      return urma(parseaza(algoritm(id)!.sursa), intrari, { maxPasi: 1_000_000 }).final === 'gata'
    }
    // matricea de iterație a lui Jacobi are valorile proprii -2α și de două ori α
    expect([-0.5, -0.48, 0.48, 0.5].map((a) => converge('JACOBI', a))).toEqual([false, true, true, false])
    // valorile proprii nenule ale celei Gauss-Seidel sunt rădăcinile lui λ² - (3α² - α³) λ + α³
    const raza = (a: number) => {
      const [s, p] = [3 * a * a - a ** 3, a ** 3]
      const d = s * s - 4 * p
      return d < 0 ? Math.sqrt(p) : (Math.abs(s) + Math.sqrt(d)) / 2
    }
    for (const a of [-0.5, -0.48, 0.94, 0.96, 0.98, 1, 1.02]) expect(converge('GS', a), `α = ${a}`).toBe(raza(a) < 1 - 1e-9)
    // la 0.96 și la 0.48, razele 0.941 și 0.96 cer mai mult de 200 de iterații ca să coboare reziduul sub 10⁻⁶
    expect(raza(0.96) ** 200).toBeGreaterThan(1e-6)
    expect(0.96 ** 200).toBeGreaterThan(1e-6)
  })

  it('încearcă fiecare valoare o singură dată, întâi rar, apoi des', () => {
    const k = baleiajul('G', [ALFA]).map((p) => p.k)
    expect([...k].sort((a, b) => a - b)).toEqual(Array.from({ length: 111 }, (_, i) => i))
    expect(k.slice(0, 7)).toEqual([0, 64, 32, 96, 16, 48, 80])
  })
})

describe('ce este arătat ca reușită', () => {
  const pe = (id: string, linii: string, b: string, de: number, la: number, cifre = 0) => baleiajul(id, [matrice(linii), vector('b', b)], { parametri: [{ nume: 'α', de, la, acum: 1 }], cifre })

  it('nu este o matrice singulară, deși rularea ajunge la capăt: [1 2 3; 4 5 6; 7 8 α] la α = 9', () => {
    const puncte = pe('S_GPP', '1 2 3\n4 5 6\n7 8 α', '6 15 24', 8, 10)
    expect(la(puncte, 9)).toMatchObject({ final: 'gata', eroare: NaN })
    expect(la(puncte, 9).reziduu).toBeLessThanOrEqual(1)
    expect(intervale(puncte, 'singulara')).toEqual([[9, 9]])
    expect(intervale(puncte, 'merge')).toEqual([[8, 8.98], [9.02, 10]])
    // la fel cu numerele împărțite la 10, care nu se păstrează exact
    expect(intervale(pe('S_GPP', '0.1 0.2 0.3\n0.4 0.5 0.6\n0.7 0.8 α', '0.6 1.5 2.4', 0, 1), 'singulara')).toEqual([[0.9, 0.9]])
  })

  it('KACZMARZ, care cere doar un sistem compatibil, reușește și pe o matrice singulară; JACOBI promite soluția', () => {
    const intrari = [vector('b', '6 15 24'), vector('x', '0 0 0'), scalar('tol', '1e-6'), scalar('maxiter', '300')]
    const puncte = baleiajul('KACZMARZ', [matrice('1 2 3\n4 5 6\n7 8 α'), ...intrari], { parametri: [{ nume: 'α', de: 8, la: 10, acum: 1 }] })
    expect(intervale(puncte, 'oSolutie')).toEqual([[9, 9]])
    expect(intervale(puncte, 'singulara')).toEqual([])
    // fără soluții nu ajunge la toleranță
    expect(felPunct(la(baleiajul('KACZMARZ', [matrice('1 2 3\n4 5 6\n7 8 α'), vector('b', '6 15 25'), ...intrari.slice(1)], { parametri: [{ nume: 'α', de: 8, la: 10, acum: 1 }] }), 9))).toBe('seOpreste')
  })

  it('nu este un x greșit pe jumătate, deși reziduul este sub prag: UTRIS la un element de mărimea lui 10¹⁶', () => {
    // x_2 = 1/3, iar x_1 = b_1 - 10¹⁶/3 iese 1 în loc de 2/3
    const alg = algoritm('UTRIS')!
    const definitii: Definitie[] = [{ nume: 'U', tip: 'matrice', text: '1 α\n0 3' }, vector('b', '3333333333333334 1')]
    const puncte = [...baleiaj({ alg, sursa: alg.sursa, definitii, parametri: [{ nume: 'α', de: 0, la: 2e16, acum: 1 }], dupa: 'α', cifre: 0 })]
    expect(la(puncte, 1e16).reziduu).toBeLessThanOrEqual(1)
    expect(la(puncte, 1e16).eroare).toBeCloseTo(0.5, 12)
    expect(felPunct(la(puncte, 1e16))).toBe('eroareMare')
    // cu un element nenul sub diagonală, matricea scrisă poate fi singulară: α = 3 dă [1 1; 3 3]
    const subDiagonala: Definitie[] = [{ nume: 'U', tip: 'matrice', text: '1 1\nα 3' }, vector('b', '2 3')]
    const [singular] = [...baleiaj({ alg, sursa: alg.sursa, definitii: subDiagonala, parametri: [{ nume: 'α', de: 3, la: 4, acum: 3 }], dupa: 'α', cifre: 0 })]
    expect([singular.valoare, felPunct(singular)]).toEqual([3, 'singulara'])
    expect(urma(parseaza(alg.sursa), { U: [[1, 1e16], [0, 3]], b: [3333333333333334, 1] }).stare.x.d[0]).toBe(1)
  })

  it('o matrice fără valoare proprie dominantă nu are eroare, chiar dacă vecinele ei au', () => {
    const intrari = [vector('y', '1 1'), scalar('tol', '1e-6'), scalar('maxiter', '200')]
    const puncte = baleiajul('MP', [matrice('0 1\n1 α'), ...intrari], { parametri: [{ nume: 'α', de: -1, la: 1, acum: 1 }] })
    expect([felPunct(la(puncte, 0)), felPunct(la(puncte, 1))]).toEqual(['faraEroare', 'merge'])
  })

  it('nu este un x cu eroarea mare, deși reziduul este sub prag', () => {
    const puncte = pe('S_GPP', '80000001 80000000\n80000000 α', '160000001 159999999', 79999998, 80000000)
    expect(la(puncte, 79999999)).toMatchObject({ final: 'gata', reziduu: 0, eroare: 1 })
    expect(felPunct(la(puncte, 79999999))).toBe('eroareMare')
    // cu 3 cifre, S_G pierde o ecuație la un pivot mic; reziduul rămâne sub pragul celor 3 cifre
    expect(felPunct(la(pe('S_G', 'α 7\n-1 0', '42.016 -4', 0, 0.01, 3), 0.004))).toBe('eroareMare')
  })

  it('oprirea la limita de pași a aplicației nu este a metodei', () => {
    const definitii = [...ITERATIV.slice(0, 4), scalar('maxiter', '5000')]
    const alg = algoritm('JACOBI')!
    // doar prima valoare: fiecare rulare are 20000 de pași
    const prima = baleiaj({ alg, sursa: alg.sursa, definitii, parametri: [{ nume: 'α', de: 0.496, la: 0.5, acum: 1 }], dupa: 'α', cifre: 0 }).next().value as PunctBaleiaj
    expect(prima).toMatchObject({ valoare: 0.496, final: 'limita', iteratii: 1666 })
    expect(felPunct(prima)).toBe('limita')
    // fără limită, metoda ajunge la toleranță
    const intrari = intrariDinDefinitii(cuValori(definitii, { α: 0.496 }))
    expect(urma(parseaza(alg.sursa), intrari, { maxPasi: 100_000 }).final).toBe('gata')
  })

  it('JACOBI cu un termen liber potrivit merge și unde nu converge în general', () => {
    const puncte = baleiajul('JACOBI', [ALFA, vector('b', '1 0 -1'), ...ITERATIV.slice(2)])
    expect(intervale(puncte, 'merge')).toEqual([[-0.92, -0.52], [-0.48, 0.92]])
    // la -1/2 ajunge la o soluție, dar nu este singura
    expect(intervale(puncte, 'singulara')).toEqual([[-0.5, -0.5]])
  })
})

describe('un punct al baleiajului', () => {
  it('cu 3 cifre, S_G ajunge la capăt cu un pivot mic, dar cu alt rezultat', () => {
    const puncte = baleiajul('S_G', [matrice('δ 1\n1 1'), vector('b', '1 2')], { parametri: [{ nume: 'δ', de: 0, la: 0.01, acum: 1 }], dupa: 'δ', cifre: 3 })
    expect([0, 0.0001, 0.005].map((d) => felPunct(la(puncte, d)))).toEqual(['seOpreste', 'altRezultat', 'merge'])
  })

  it('mută un singur parametru; celălalt rămâne la valoarea de acum', () => {
    // [1 α; β 1] este singulară când αβ = 1, iar S_G se oprește acolo
    const definitii = [matrice('1 α\nβ 1'), vector('b', '1 2')]
    const oprite = (beta: number) => baleiajul('S_G', definitii, { parametri: [{ nume: 'α', de: -1, la: 1, acum: 7 }, { nume: 'β', de: 0, la: 1, acum: beta }] }).filter((p) => felPunct(p) !== 'merge').map((p) => p.valoare)
    expect(oprite(2)).toEqual([0.5])
    expect(oprite(-2)).toEqual([-0.5])
  })

  it('un pseudocod propriu nu are ce să verifice: se spune doar că ajunge la capăt', () => {
    const puncte = baleiajul('G', [scalar('a', 'α')], { alg: null, sursa: 'x ← 1 / a' })
    expect(puncte.filter((p) => felPunct(p) !== 'neverificat').map((p) => p.valoare)).toEqual([0])
    expect(la(puncte, 0.5).reziduu).toBeNull()
  })

  it('nu pornește pe o intrare de altă formă, cu un nume fără valoare sau cu o greșeală în pseudocod', () => {
    for (const p of [
      baleiajul('G', [matrice('1 α 2\nα 1 3')]),
      baleiajul('G', [matrice('1 α\nα')]),
      baleiajul('G', [matrice('1 α\nβ 1')]),
      baleiajul('G', [ALFA], { alg: null, sursa: 'pentru k = \n' }),
    ])
      expect(new Set(p.map(felPunct))).toEqual(new Set(['nuPorneste']))
  })

  it('un parametru abia scris are un interval și o valoare încercată', () => {
    const p = parametruNou('α')
    expect(valoriDeIncercat(p.de, p.la)).toContain(p.acum)
  })
})

it('textele au aceleași argumente în cele două limbi și doar semne de pe tastatură', () => {
  for (const [cheie, t] of [...Object.entries(BALEIAJ), ...Object.entries(LEGENDA_BALEIAJ)]) {
    const argumente = (s: string) => [...new Set([...s.matchAll(/\{(\d)/g)].map((m) => m[1]))].sort().join()
    expect(argumente(t.ro), cheie).toBe(argumente(t.en))
    for (const s of [t.ro, t.en]) expect(s, cheie).not.toMatch(TIPARE.stil)
  }
})

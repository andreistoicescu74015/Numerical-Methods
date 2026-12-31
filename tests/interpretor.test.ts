// Cazurile de margine ale interpretorului: depășirile, indicii unui bloc în formulă, felul
// argumentelor unui apel.
import { describe, expect, it, vi } from 'vitest'
import { urma } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'

// O rotație aplicată unei perechi de numere: niciun algoritm din bibliotecă nu face calcule între
// scalarii lui de intrare, deci biblioteca este înlocuită aici cu el.
const ROTS = vi.hoisted(() => ({
  id: 'ROTS',
  sursa: 't ← c a + s b\nb ← c b - s a\na ← t',
  intrari: ['c', 's', 'a', 'b'].map((nume) => ({ nume, tip: 'scalar' })),
  iesiri: ['a', 'b'],
}))
vi.mock('../src/biblioteca', async (original) => ({
  ...(await original<typeof import('../src/biblioteca')>()),
  BIBLIOTECA: [ROTS],
  algoritm: (id: string) => (id === 'ROTS' ? ROTS : undefined),
}))

describe('o depășire oprește rularea', () => {
  const mare = 1e160
  const w = [mare, mare]
  for (const [sursa, intrari] of [
    ['r ← ‖w‖', { w }],
    ['r ← w^T w', { w }],
    ['r ← Σ_{i=1}^{n} w_i', { w: [1e308, 1e308] }],
    ['z ← A w', { A: [w, [1, 1]], w }],
    ['z ← w^T A', { A: [w, w], w }],
    ['Z ← A A', { A: [w, w] }],
    ['Z ← w w^T', { w }],
    ['z ← w_1 * w', { w }],
    ['z ← w / t', { w: [1e308, 1], t: 1e-10 }],
    ['z ← w + w', { w: [1e308, 1] }],
    ['z ← w - v', { w: [1e308, 1], v: [-1e308, 1] }],
    ['r ← ‖A‖_F', { A: [w, w] }],
  ] as const)
    it(sursa, () => {
      const rez = urma(parseaza(`k ← 1\n${sursa}`), JSON.parse(JSON.stringify(intrari)))
      expect(rez.final).toBe('eroare')
      expect(rez.eroare).toBe('linia 2: rezultat infinit sau nedefinit')
    })

  it('și când abia rotunjirea la t cifre trece de cel mai mare număr', () => {
    // suma este 1.79 · 10³⁰⁸, iar la două cifre 1.8 · 10³⁰⁸, care nu mai încape
    const intrari = { w: [8.9e307], v: [9e307] }
    expect(urma(parseaza('z ← w + v'), intrari).final).toBe('gata')
    expect(urma(parseaza('z ← w + v'), intrari, { cifre: 2 }).final).toBe('eroare')
  })
})

describe('indicii unui bloc apar în formulă cu valorile pasului', () => {
  // coloana de multiplicatori, dintr-o dată: linia 2 este bucla de împărțiri din G scrisă pe bloc
  const program = parseaza('pentru k = 1 : n-1\n    A(k+1:n, k) ← A(k+1:n, k) / a_kk')

  it('în eticheta pe bloc, pe care o pune rescrierea unei bucle în arborele sintactic', () => {
    const cu = structuredClone(program)
    const bucla = cu.instr[0]
    const eticheta = parseaza('μ(k+1:n, k) ← 0').instr[0]
    if (bucla.tip !== 'pentru' || bucla.corp[0].tip !== 'atrib' || eticheta.tip !== 'atrib') throw new Error('alt arbore')
    bucla.corp[0].eticheta = eticheta.tinta
    const pasi = urma(cu, { A: [[2, 1, 1], [4, 5, 1], [6, 3, 4]] }).pasi.filter((p) => p.fel === 'atrib')
    expect(pasi.map((p) => p.formula!.split(' / ')[0])).toEqual([
      'A(2\\!:\\!3,\\,1) \\leftarrow \\mu(2\\!:\\!3,\\,1) = A(2\\!:\\!3,\\,1)',
      'A(3\\!:\\!3,\\,2) \\leftarrow \\mu(3\\!:\\!3,\\,2) = A(3\\!:\\!3,\\,2)',
    ])
    // celulele scrise sunt multiplicatori, ca la eticheta unui element
    expect(pasi[0].celule.filter((c) => c.mult).map((c) => [c.i, c.j, c.litera])).toEqual([[2, 1, 'μ'], [3, 1, 'μ']])
  })

  it('în ținta unui calcul oprit de o eroare, nu cu valorile de la iterația dinainte', () => {
    const rez = urma(program, { A: [[2, 1, 1], [4, 0, 1], [6, 3, 4]] })
    expect(rez.eroare).toBe('linia 2: împărțire la zero')
    expect(rez.pasi.at(-1)!.formula).toMatch(/^A\(3\\!:\\!3,\\,2\) \\leftarrow A\(3\\!:\\!3,\\,2\) \/ a_\{22\}/)
  })
})

describe('valorile păstrate pentru mai târziu', () => {
  // celulele marcate la sfârșitul rulării, cu litera lor
  const pastrate = (sursa: string, A: number[][]) => {
    const ultime = new Map<string, string | undefined>()
    const rez = urma(parseaza(sursa), { A })
    expect(rez.final).toBe('gata')
    for (const p of rez.pasi) for (const c of p.celule) if (c.nume === 'A' && c.rol === 'scris') ultime.set(`${c.i}${c.j}`, c.mult ? c.litera : undefined)
    return Object.fromEntries([...ultime].filter(([, litera]) => litera))
  }

  it('multiplicatorii ν ai eliminării de la ultima coloană spre prima', () => {
    const sursa = 'ν peste A\npentru k = n : -1 : 2\n    pentru i = 1 : k-1\n        a_ik ← ν_ik = a_ik / a_kk\n    pentru j = 1 : k-1\n        pentru i = 1 : k-1\n            a_ij ← a_ij - ν_ik a_kj'
    expect(pastrate(sursa, [[5, 0, -3], [0, 3, 3], [-1, 2, 3]])).toEqual({ '13': 'ν', '23': 'ν', '12': 'ν' })
  })

  it('componentele v ale unui reflector aplicat la dreapta; o altă etichetă nu marchează nimic', () => {
    const sursa = 'V peste A\nσ ← sgn(a_11) ‖A(1, 1:n)‖\na_1j ← v_1j = a_1j / σ, j = 1 : n\nβ ← v_11 = 1 + a_11\na_11 ← v_11 = β\na_21 ← l_21 = a_21 / 2'
    expect(pastrate(sursa, [[3, 4], [2, 1]])).toEqual({ '11': 'v', '12': 'v' })
  })
})

describe('un apel deschis singur, cu ce ține pasul lui', () => {
  const singur = (sursa: string, x: number[]) => {
    const { apel } = urma(parseaza(sursa), { x }).pasi.find((p) => p.apel)!
    const rez = urma(parseaza(ROTS.sursa), apel!.intrari, { date: apel!.date })
    return { date: [...apel!.date], card: apel!.flopi, singur: rez.flopi }
  }

  it('numără flopii de pe card, și când datele au valori întregi', () => {
    // x = (0, 5) dă c = 0 și s = 1: date, deși sunt întregi
    expect(singur('r ← ‖x‖\nc ← x_1 / r\ns ← x_2 / r\n[u, v] ← ROTS(c, s, x_1, x_2)', [0, 5])).toEqual({ date: ['c', 's', 'a', 'b'], card: 6, singur: 6 })
  })

  it('nu numără nimic când argumentele sunt contoare', () => {
    expect(singur('k ← 2\n[u, v] ← ROTS(0, 1, k, 3)', [1])).toEqual({ date: [], card: 0, singur: 0 })
  })
})

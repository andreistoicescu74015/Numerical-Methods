import { describe, expect, it } from 'vitest'
import { BIBLIOTECA, algoritm, type Algoritm } from '../src/biblioteca'
import { urma, type Intrari } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { matriceDin } from '../src/motor/valori'
import { PRAG, valoareDominanta, verifica } from '../src/motor/verificare'
import { cuVectoriProprii, generator } from './ajutor'
import fixturi from './fixturi'

function intrariExemplu(alg: Algoritm) {
  return Object.fromEntries(alg.intrari.map((i) => [i.nume, i.exemplu]))
}

describe('verificările numerice', () => {
  it('fiecare algoritm din bibliotecă are verificare', () => {
    for (const alg of BIBLIOTECA) expect(typeof alg.verifica, alg.id).toBe('function')
  })

  for (const alg of BIBLIOTECA) {
    it(`${alg.id}: reziduurile sunt sub prag pe exemplul din bibliotecă`, () => {
      const rez = urma(parseaza(alg.sursa), intrariExemplu(alg))
      expect(rez.final).toBe('gata')
      const v = verifica(alg, intrariExemplu(alg), rez.stare, rez.scalari)
      expect(v.length).toBeGreaterThan(0)
      // ca in aplicatie, un reziduu egal cu pragul trece: cu tol = 0, un rezultat exact da reziduul 0 fata de pragul 0
      for (const x of v) if (x.fel === 'reziduu') expect(x.valoare, `${alg.id}: ${x.text.ro}`).toBeLessThanOrEqual(x.prag ?? PRAG)
    })
  }

  it('și pe cazurile din fixture-uri, când algoritmul se termină', () => {
    for (const caz of (fixturi as unknown as { cazuri: { algoritm: string; intrari: Record<string, number | number[] | number[][]>; iesiri: Record<string, unknown> }[] }).cazuri) {
      if ('final' in caz.iesiri) continue
      const alg = BIBLIOTECA.find((a) => a.id === caz.algoritm)!
      const rez = urma(parseaza(alg.sursa), caz.intrari)
      for (const x of verifica(alg, caz.intrari, rez.stare, rez.scalari)) {
        if (x.fel === 'reziduu') expect(x.valoare, `${alg.id}: ${x.text.ro}`).toBeLessThanOrEqual(x.prag ?? PRAG)
      }
    }
  })

  it('un rezultat greșit dă un reziduu mare; o ieșire greșită cu 10⁻⁶ din ea trece peste pragul unui reziduu, la fiecare algoritm în afară de MPI', () => {
    const alg = BIBLIOTECA.find((a) => a.id === 'CHOL')!
    const rez = urma(parseaza(alg.sursa), intrariExemplu(alg))
    rez.stare.A.d[0] += 0.5
    const v = verifica(alg, intrariExemplu(alg), rez.stare, rez.scalari)
    expect(v[0].valoare).toBeGreaterThan(0.1)
    const gresit = (x: number) => x * (1 + 1e-6)
    const nevazute: string[] = []
    for (const a of BIBLIOTECA) {
      const intrari: Intrari = intrariExemplu(a)
      // la Jacobi, Gauss-Seidel si Kaczmarz pragul este tol: fata de 10⁻³ sau 10⁻⁶, cat are in exemple, greseala nu s-ar vedea
      if (typeof intrari.tol === 'number') intrari.tol = Math.min(intrari.tol, 1e-12)
      const { final, stare, scalari } = urma(parseaza(a.sursa), intrari)
      expect(final, a.id).toBe('gata')
      // regula aplicatiei: niciun reziduu nu este peste pragul lui
      const trece = (s: typeof stare, sc: typeof scalari) => verifica(a, intrari, s, sc).every((x) => x.fel === 'valoare' || x.valoare <= (x.prag ?? PRAG))
      expect(trece(stare, scalari), a.id).toBe(true)
      // p, k si i sunt pozitii si numere de iteratii, deci intregi: la ele 10⁻⁶ nu este o greseala posibila
      for (const nume of a.iesiri.filter((x) => !['p', 'k', 'i'].includes(x))) {
        const t = stare[nume]
        if (t ? trece({ ...stare, [nume]: { ...t, d: t.d.map(gresit) } }, scalari) : trece(stare, { ...scalari, [nume]: gresit(scalari[nume]) })) nevazute.push(`${a.id}: ${nume}`)
      }
      // la MP si MPI testul de oprire ia e din rulare, nu din iesiri: cu e = 1, cat are la pornire, nu trebuie sa treaca
      if (['MP', 'MPI'].includes(a.id)) expect(trece(stare, { ...scalari, e: 1 }), a.id).toBe(false)
    }
    // testul de oprire este singurul reziduu al lui MPI, deci y nu e verificat; ‖Ay - μy‖ este doar o valoare de aratat
    expect(nevazute).toEqual(['MPI: y'])
  })

  it('MP raportează valoarea proprie dominantă', () => {
    const alg = BIBLIOTECA.find((a) => a.id === 'MP')!
    const rez = urma(parseaza(alg.sursa), intrariExemplu(alg))
    const v = verifica(alg, intrariExemplu(alg), rez.stare, rez.scalari)
    const rand = (inceput: string) => v.find((x) => x.text.ro.startsWith(inceput))!
    expect(rand('λ = yᵀAy').fel).toBe('valoare')
    expect(rand('λ = yᵀAy').valoare).toBeCloseTo(3, 4)
    expect(rand('e = ').prag).toBe(1e-15)
    expect(rand('|λ| față de').valoare).toBeLessThanOrEqual(rand('|λ| față de').prag!)
  })

  it('MP pe un vector de pornire fără componentă pe vectorul propriu dominant: λ nu este cea dominantă, iar verificarea o spune', () => {
    const alg = BIBLIOTECA.find((a) => a.id === 'MP')!
    const intrari = { A: [[-2, 3], [0, -5]], y: [1, 0], tol: 1e-6, maxiter: 50 }
    const rez = urma(parseaza(alg.sursa), intrari)
    const v = verifica(alg, intrari, rez.stare, rez.scalari)
    const comparatie = v.find((x) => x.text.ro.startsWith('|λ| față de'))!
    // λ = -2, iar valoarea dominanta este -5
    expect(comparatie.valoare).toBeCloseTo(0.6, 6)
    expect(comparatie.valoare).toBeGreaterThan(comparatie.prag!)
  })

  it('valoarea dominantă de referință este cea bună și când vectorul propriu la stânga are componente întregi', () => {
    // valorile proprii sunt -4, 2, -1, iar vectorul propriu la stânga al lui -4 este (1, -2, 1),
    // perpendicular pe orice vector cu componentele în progresie aritmetică
    expect(valoareDominanta(matriceDin([[-4, 9, -3], [0, 2, 0], [0, 3, -1]]))).toBeCloseTo(-4, 12)
    const rnd = generator(23)
    for (let n = 2; n <= 8; n++)
      for (let runda = 0; runda < 300; runda++) {
        const l1 = (rnd() < 0.5 ? -1 : 1) * 6
        const { A } = cuVectoriProprii([l1, ...Array.from({ length: n - 1 }, () => Math.floor(rnd() * 11) - 5)], rnd)
        expect(valoareDominanta(matriceDin(A)), JSON.stringify(A)).toBeCloseTo(l1, 9)
      }
  })

  it('un program editat care nu mai produce formele așteptate nu aruncă', () => {
    expect(verifica(algoritm('G')!, { A: [[1, 2], [3, 4]] }, {}, {})).toEqual([])
  })
})

// Ecuatia i a sistemului din scena: scrisa cu numerele curente, verificata cu x curent, iar linia
// marcata este variabila de linie a algoritmului, cand linia de pseudocod o foloseste.
import { describe, expect, it } from 'vitest'
import { ecuatia, linieEcuatie } from '../src/ecuatie'
import { variabilePeLinie } from '../src/motor/analiza'
import { BIBLIOTECA, algoritm } from '../src/biblioteca'
import { urma } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { matriceDin, vectorDin } from '../src/motor/valori'

const exemplu = (id: string) => Object.fromEntries(algoritm(id)!.intrari.map((i) => [i.nume, i.exemplu]))

describe('ecuația i a sistemului', () => {
  const L = matriceDin([
    [2, 0, 0],
    [1, 3, 0],
    [-1, 2, 4],
  ])
  const b = vectorDin([2, 7, 9])

  it('scrie termenii cu coeficient nenul, fără coeficientul 1, cu semnul în față, și termenul liber', () => {
    expect(ecuatia(L, b, null, 'x', 1).tex).toBe('2\\,x_{1} = 2')
    expect(ecuatia(L, b, null, 'x', 2).tex).toBe('x_{1} + 3\\,x_{2} = 7')
    expect(ecuatia(L, b, null, 'x', 3).tex).toBe('-x_{1} + 2\\,x_{2} + 4\\,x_{3} = 9')
    expect(ecuatia(matriceDin([[0, 0]]), vectorDin([1]), null, 'x', 1).tex).toBe('0 = 1')
    expect(ecuatia(matriceDin([[0.5, -1]]), vectorDin([-2.5]), null, 'z', 1).tex).toBe('0.5\\,z_{1} - z_{2} = -2.5')
    // fara necunoscuta nu exista verificare
    expect(ecuatia(L, b, null, 'x', 2).verificare).toBeNull()
    expect(ecuatia(L, b, null, 'x', 2).satisfacuta).toBeNull()
  })

  it('cu x curent spune dacă ecuația este satisfăcută', () => {
    const x = vectorDin([1, 2, 1])
    const e2 = ecuatia(L, b, x, 'x', 2)
    expect(e2.satisfacuta).toBe(true)
    expect(e2.verificare).toBe('1 \\cdot 1 + 3 \\cdot 2 = 7')
    const e3 = ecuatia(L, b, x, 'x', 3)
    expect(e3.satisfacuta).toBe(false)
    expect(e3.verificare).toBe('-1 \\cdot 1 + 2 \\cdot 2 + 4 \\cdot 1 = 7 \\ne 9')
    // valorile negative stau in paranteze; o egalitate pana la cele 4 cifre scrise se arata cu ≈
    expect(ecuatia(L, b, vectorDin([-1, 0, 0]), 'x', 1).verificare).toBe('2 \\cdot (-1) = -2 \\ne 2')
    expect(ecuatia(L, b, vectorDin([1.00001, 0, 0]), 'x', 1).verificare).toBe('2 \\cdot 1 \\approx 2')
  })

  it('linia marcată la LTRIS: antetul "pentru i" și corpul lui, nu copierea x ← b', () => {
    const alg = algoritm('LTRIS')!
    const program = parseaza(alg.sursa)
    const rez = urma(program, exemplu('LTRIS'))
    const variabile = variabilePeLinie(program)
    const linii = rez.pasi.map((p) => linieEcuatie(alg, p, variabile.get(p.linie) ?? []))
    expect(linii[0]).toBeNull()
    expect(linii[1]).toBe(1)
    // ultimul pas cu o linie de cod este x_3 ← x_3 / l_33; pasul final nu are linie
    expect(linii.at(-2)).toBe(3)
    expect(linii.at(-1)).toBeNull()
    expect(new Set(linii.filter((l) => l !== null))).toEqual(new Set([1, 2, 3]))
    // un algoritm fara sistem nu marcheaza nimic
    expect(linieEcuatie(algoritm('G')!, rez.pasi[1], ['i'])).toBeNull()
  })

  it('fiecare algoritm cu sistem are matricea, necunoscuta și termenul liber în starea finală a exemplului, iar variabila de linie este o variabilă de buclă', () => {
    const cu = BIBLIOTECA.filter((a) => a.ecuatie)
    // un algoritm nou poate avea sau nu campul; cei care il au azi nu il pierd
    expect(cu.map((a) => a.id)).toEqual(expect.arrayContaining(['LTRIS', 'UTRIS', 'UTRISb', 'S_G', 'S_GPP', 'JACOBI', 'GS', 'KACZMARZ', 'MPI']))
    for (const a of cu) {
      const program = parseaza(a.sursa)
      const rez = urma(program, exemplu(a.id))
      // o fisa poate avea doua sisteme, unul dupa altul
      for (const e of [a.fisa?.ecuatie ?? a.ecuatie!].flat()) {
        expect(rez.stare[e.A]?.tip, a.id).toBe('matrice')
        expect(rez.stare[e.x]?.tip, a.id).toBe('vector')
        expect(rez.stare[e.b]?.tip, a.id).toBe('vector')
        if (!e.linie) continue
        expect([...variabilePeLinie(program).values()].some((v) => v.includes(e.linie!)), a.id).toBe(true)
        expect(rez.pasi.some((p) => linieEcuatie({ ...a, ecuatie: e }, p, variabilePeLinie(program).get(p.linie) ?? []) !== null), a.id).toBe(true)
      }
    }
    // MPI: doar asezarea (μI − A) z = y pe copia B; z este pe rand copia lui y, membrul drept
    // transformat si solutia, deci ecuatia l nu se poate scrie cu numerele curente
    expect(algoritm('MPI')!.ecuatie).toEqual({ A: 'B', x: 'z', b: 'y', tex: '(\\mu I - A)\\, z = y' })
  })

  it('S_G și S_GPP marchează ecuația doar din substituție, cu sistemul U x = d din triunghiul superior', () => {
    for (const [id, deLa] of [
      ['S_G', 11],
      ['S_GPP', 17],
    ] as const) {
      const a = algoritm(id)!
      expect(a.ecuatie).toMatchObject({ deLaLinia: deLa, triunghi: 'superior' })
      const program = parseaza(a.sursa)
      const rez = urma(program, { A: [[2, 1], [1, 3]], b: [3, 4] })
      const variabile = variabilePeLinie(program)
      const marcate = rez.pasi.filter((p) => linieEcuatie(a, p, variabile.get(p.linie) ?? []) !== null)
      expect(marcate.length, id).toBeGreaterThan(0)
      // in faza de eliminare (A transformata, b nu inca) si in cea de aplicare pe b nu se marcheaza nimic
      expect(marcate.every((p) => p.linie >= deLa), id).toBe(true)
    }
    // dupa eliminare A = [[2, 1], [0.5, 2.5]] (μ_21 = 0.5 sub diagonala) si d = (3, 2.5): ecuatia 2 este 2.5 x_2 = 2.5
    const U = matriceDin([
      [2, 1],
      [0.5, 2.5],
    ])
    const d = vectorDin([3, 2.5])
    expect(ecuatia(U, d, null, 'x', 2, 'superior').tex).toBe('2.5\\,x_{2} = 2.5')
    expect(ecuatia(U, d, null, 'x', 2).tex).toBe('0.5\\,x_{1} + 2.5\\,x_{2} = 2.5')
    expect(ecuatia(U, d, vectorDin([1, 1]), 'x', 1, 'superior').verificare).toBe('2 \\cdot 1 + 1 \\cdot 1 = 3')
  })

  it('fazele unui algoritm sunt în ordine, iar fiecare linie care calculează este în una singură', () => {
    const cu = BIBLIOTECA.filter((a) => a.faze)
    expect(cu.length).toBeGreaterThan(0)
    for (const a of cu) {
      const faze = a.faze!.map((f) => f.linii)
      faze.forEach(([de, la], k) => expect(de > (faze[k - 1]?.[1] ?? 0) && de <= la && la <= a.sursa.split('\n').length, `${a.id}: faza ${k + 1}`).toBe(true))
      const { pasi } = urma(parseaza(a.sursa), exemplu(a.id))
      pasi.forEach((p, k) => {
        const calculeaza = p.linie > 0 && ['atrib', 'schimb', 'apel'].includes(p.fel) && (p.flopi > (pasi[k - 1]?.flopi ?? 0) || p.scrieri.length > 0 || !!p.noi)
        if (calculeaza) expect(faze.some(([de, la]) => p.linie >= de && p.linie <= la), `${a.id}: linia ${p.linie}`).toBe(true)
      })
    }
  })

  it('fazele SQR acoperă toate liniile pseudocodului', () => {
    const sqr = algoritm('SQR')!
    expect(sqr.faze!.map((f) => f.linii)).toEqual([
      [1, 14],
      [15, 20],
      [21, 24],
    ])
    expect(sqr.sursa.split('\n')).toHaveLength(24)
    expect(sqr.faze!.map((f) => f.tex)).toEqual(['Q^T A = R', 'd = Q^T b', "R' x = d'"])
  })
})

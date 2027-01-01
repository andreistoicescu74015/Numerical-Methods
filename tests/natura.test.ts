// Natura intrarilor: valorile generate de "aleator" au proprietatea ceruta de algoritm, algoritmul
// se termina pe ele si identitatile lui se verifica; valorile care nu o au sunt semnalate. Bucla pe
// intrari aleatoare este bateria din src/teste.ts, cu formele din inregistrarea fiecarui algoritm.
import { describe, expect, it } from 'vitest'
import { BIBLIOTECA, algoritm, type Intrare } from '../src/biblioteca'
import { TEXTE } from '../src/i18n'
import { abatere, aleatoare, blocaj, definitiiDin, faraGarantie, forma, incalcaIn, intrariDinDefinitii, textAbatere, textDinValoare, valoareDinText, type Definitie } from '../src/intrari'
import { urma } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { NATURI, STRUCTURI, TEXTE_ABATERI, are, genereaza, incalca, natura as naturaDupaId, oricare, rang, type Natura, type Valoare } from '../src/natura'
import { latimiBanda } from '../src/naturi/_comun'
import { notiune } from '../src/notiuni'
import { RUNDE, SAMANTA, formeDeTest, formePatrate as patrat, testeaza, toateAleatoare, type FelRand } from '../src/teste'
import { cuVectoriProprii, det, generator, ori, peVector } from './ajutor'
import { TIPARE, greseliText } from './tipare'

describe('valorile aleatoare respectă natura cerută de algoritm', () => {
  for (const alg of BIBLIOTECA) {
    it(`${alg.id}: natura e respectată, algoritmul se termină și identitățile lui se verifică`, () => {
      // "aleator" pe fiecare intrare, de 40 de ori pe fiecare forma, cu samanta 2026
      const r = testeaza(alg, { parti: ['natura'] })
      const randuri = (fel: FelRand) => r.randuri.filter((x) => x.fel === fel)
      // natura e respectata si dimensiunile cerute se pastreaza, pe toate cazurile
      for (const x of [...randuri('natura'), ...randuri('forma')]) {
        expect(x.cazuri, x.text.ro).toBe(RUNDE * formeDeTest(alg).length)
        expect(x.picate, `${x.text.ro}: ${x.primul}`).toBe(0)
      }
      // rularea se termina; la un algoritm cu `stopAdmis` (MPI) se poate si opri cu mesajul lui
      for (const x of randuri('terminare')) expect(x.picate, `${x.text.ro}: ${x.primul}`).toBe(0)
      // fiecare reziduu din verificarile algoritmului este sub pragul lui, pe fiecare rulare terminata
      for (const x of randuri('reziduu')) {
        expect(x.picate, `${x.text.ro}: ${x.primul}`).toBe(0)
        expect(x.valoare, x.text.ro).toBeLessThanOrEqual(x.prag as number)
      }
      // verdictul bateriei este acelasi, cu tot cu formulele de cost exacte
      expect(r.randuri.filter((x) => !x.trece).map((x) => `${x.text.ro}: ${x.primul}`), alg.id).toEqual([])
    })
  }

  it('Jacobi și Gauss-Seidel primesc matrice strict diagonal dominante pe linii', () => {
    const rnd = generator(7)
    for (const id of ['JACOBI', 'GS']) {
      const alg = algoritm(id)!
      for (const n of [2, 3, 4, 5]) {
        const A = intrariDinDefinitii(toateAleatoare(alg, patrat(alg, n), rnd)).A as number[][]
        A.forEach((l, i) => expect(Math.abs(l[i])).toBeGreaterThan(l.reduce((s, x, j) => s + (j === i ? 0 : Math.abs(x)), 0)))
      }
    }
  })

  it('Gb, GPPb și UTRISb primesc matrice bandă, nu diagonale: în cel puțin un sfert din cazurile bateriei, banda de deasupra diagonalei are chiar lățimea q declarată', () => {
    for (const id of ['Gb', 'GPPb', 'UTRISb']) {
      const alg = algoritm(id)!
      const matricea = alg.intrari.find((i) => i.tip === 'matrice')!.nume
      // aceleasi cazuri ca in baterie: aceeasi samanta, aceleasi forme, acelasi numar de runde
      const rnd = generator(SAMANTA)
      let cazuri = 0
      let atinse = 0
      for (const f of formeDeTest(alg))
        for (let runda = 0; runda < RUNDE; runda++) {
          const intrari = intrariDinDefinitii(toateAleatoare(alg, f, rnd))
          const A = intrari[matricea] as number[][]
          // cat de departe de diagonala, deasupra ei, ajunge un element nenul
          const sus = Math.max(0, ...A.flatMap((l, i) => l.map((x, j) => (x === 0 ? 0 : j - i))))
          cazuri++
          if (sus === intrari.q) atinse++
        }
      // Matricea are latimile din exemplu (1), iar "aleator" da apoi q = 1 sau 2: cam jumatate din cazuri
      // au banda cat spune q. Doar pe ele se vede o bucla oprita cu o coloana prea devreme.
      expect(atinse, id).toBeGreaterThan(cazuri / 4)
    }
  })

  it('Cholesky primește A = LLᵀ cu L întreagă: simetrică, cu factorul exact', () => {
    const rnd = generator(11)
    const alg = algoritm('CHOL')!
    for (const n of [2, 3, 4]) {
      const intrari = intrariDinDefinitii(toateAleatoare(alg, patrat(alg, n), rnd))
      const A = intrari.A as number[][]
      A.forEach((l, i) => l.forEach((x, j) => expect(x).toBe(A[j][i])))
      const L = urma(parseaza(alg.sursa), intrari).stare.A
      for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) expect(Number.isInteger(L.d[i * n + j])).toBe(true)
    }
  })

  it('metoda puterii primește A asemenea cu o matrice diagonală: valoarea proprie găsită este cea dominantă aleasă, un întreg de modul 4, 5 sau 6', () => {
    const rnd = generator(13)
    const alg = algoritm('MP')!
    for (const n of [2, 3, 4])
      for (let k = 0; k < 10; k++) {
        const intrari = intrariDinDefinitii(toateAleatoare(alg, patrat(alg, n), rnd))
        const A = intrari.A as number[][]
        expect(A.flat().every(Number.isInteger)).toBe(true)
        const rez = urma(parseaza(alg.sursa), { ...intrari, tol: 1e-12, maxiter: 500 })
        expect(rez.final).toBe('gata')
        const y = rez.stare.y.d
        const lambda = y.reduce((s, v, i) => s + v * A[i].reduce((t, a, j) => t + a * y[j], 0), 0)
        expect([4, 5, 6]).toContain(Math.round(Math.abs(lambda)))
        expect(Math.abs(Math.abs(lambda) - Math.round(Math.abs(lambda)))).toBeLessThan(1e-4)
      }
  })

  it('un vector de pornire perpendicular pe vectorul propriu dominant este semnalat', () => {
    // A = diag(3, 1): vectorul propriu dominant este e₁, iar y = (0, 1) nu are componentă pe el
    expect(incalca('pornire', [0, 1], [[3, 0], [0, 1]])).toEqual({ cheie: 'naturaPornire', args: [] })
    expect(incalca('pornire', [1, 1], [[3, 0], [0, 1]])).toBeNull()
    // o valoare dominantă care se repetă: contează tot subspațiul ei propriu, nu un singur vector din el
    const D = [[3, 0, 0], [0, 3, 0], [0, 0, 1]]
    expect(incalca('pornire', [0, 0, 1], D)).toEqual({ cheie: 'naturaPornire', args: [] })
    for (const y of [[1, 0, 1], [0, 1, 1]]) expect(incalca('pornire', y, D)).toBeNull()
    // noțiunea arătată este cea care definește cuvântul, iar mesajul nu numește un curs
    expect(naturaDupaId('cuValoareDominanta')!.notiune).toBe('valoare_dominanta')
    for (const l of ['ro', 'en'] as const) expect([naturaDupaId('pornire')!.enunt![l], textAbatere(l, { cheie: 'naturaPornire', args: [] }, 'y')].join(' ')).not.toMatch(/curs|course|vectorul propriu dominant|dominant eigenvector/)
    // fără valoare proprie dominantă (rotație) nu se poate spune: nicio notă
    expect(incalca('pornire', [0, 1], [[0, -1], [1, 0]])).toBeNull()
  })

  it('natura pornire află direcția dominantă și când vectorul propriu dominant are componente întregi', () => {
    // valorile proprii sunt -6, 3, 3, 1, -1; vectorul propriu dominant la dreapta este
    // (-1, 1, 0, 1, -1), iar cel la stânga e₁, deci γ₁ = 0 exact când prima componentă este 0
    const A = [[-6, 0, 0, 0, 0], [21, -5, 10, 6, -14], [-16, 8, -9, -8, 16], [5, 0, -2, 1, 2], [-25, 8, -12, -8, 19]]
    expect(incalca('pornire', [0, 1, 0, -3, 5], A)).toEqual({ cheie: 'naturaPornire', args: [] })
    expect(incalca('pornire', [0, 1, 0, 0, 0], A)).toEqual({ cheie: 'naturaPornire', args: [] })
    expect(incalca('pornire', [1, 0, 0, 0, 0], A)).toBeNull()
    // "aleator" nu dă un vector cu prima componentă nulă
    const rnd = generator(19)
    for (let k = 0; k < 200; k++) {
      const y = genereaza({ tip: 'vector', natura: 'pornire', forma: [5, 1], cu: A }, rnd) as number[]
      expect(y[0], JSON.stringify(y)).not.toBe(0)
    }
  })

  it('natura pornire deosebește o componentă nulă de una foarte mică, și la o valoare dominantă multiplă', () => {
    const D = [[2, 0], [0, 1]]
    // γ₁ = 1, dar foarte mică față de y; în calcul exact direcția tinde totuși la e₁
    for (const y of [[1, 2000000], [1e-7, 1]]) expect(incalca('pornire', y, D), String(y)).toEqual({ cheie: 'naturaAproapePornire', args: [], laLimita: true })
    expect(incalca('pornire', [0, 1], D)).toEqual({ cheie: 'naturaPornire', args: [] })
    // orice vector nenul este în subspațiul propriu al lui 2I, iar e₁ este chiar un vector propriu al blocurilor Jordan
    for (const y of [[-1464, 1049], [-1957, 2731], [1, 0]]) expect(incalca('pornire', y, [[2, 0], [0, 2]]), String(y)).toBeNull()
    const bloc = (n: number) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 2 : j === i + 1 ? 1 : 0)))
    for (let n = 2; n <= 8; n++) expect(incalca('pornire', [1, ...Array(n - 1).fill(0)], bloc(n)), `ordinul ${n}`).toBeNull()
    // același bloc, lângă valoarea proprie 1: doar e₄ nu are nicio componentă pentru 2
    const cuBloc = [[2, 1, 0, 0], [0, 2, 1, 0], [0, 0, 2, 0], [0, 0, 0, 1]]
    expect([[1, 0, 0, 0], [0, 0, 1, 5], [0, 0, 0, 1]].map((y) => incalca('pornire', y, cuBloc)?.cheie)).toEqual([undefined, undefined, 'naturaPornire'])
    // cu zecimale, zeroul de pe hârtie poate ieși nenul, dar tot nu trece drept o componentă
    const rnd = generator(71)
    for (let k = 0; k < 60; k++) {
      const n = 2 + (k % 5)
      const { A, T } = cuVectoriProprii([6, ...Array.from({ length: n - 1 }, () => Math.floor(rnd() * 9) - 4)], rnd)
      const y = peVector(T, [0, ...Array.from({ length: n - 1 }, () => 1 + Math.floor(rnd() * 3))])
      expect(['naturaPornire', 'naturaAproapePornire'], JSON.stringify([A, y])).toContain(incalca('pornire', y, A.map((l) => l.map((x) => x / 7)))?.cheie)
    }
    expect(incalca('pornire', [0, 1], [[0.3, 0], [0, 0.1]])?.cheie).toBe('naturaPornire')
    for (const l of ['ro', 'en'] as const) expect(textAbatere(l, incalca('pornire', [1, 2000000], D)!, 'y')).toMatch(/este nulă sau foarte mică|is zero or very small/)
  })

  it('când valoarea dominantă a lui A este la limită, o pornire fără componentă rămâne semnalată', () => {
    const rnd = generator(97)
    let laLimita = 0
    for (let k = 0; k < 300; k++) {
      const n = 3 + (k % 4)
      // 0.6 de două ori: păstrate rotunjit, cele două valori se despart, deci A este aproape mereu la limită
      const { A, T } = cuVectoriProprii([6, 6, ...Array.from({ length: n - 2 }, () => Math.floor(rnd() * 7) - 3)], rnd)
      const Z = A.map((l) => l.map((x) => x / 10))
      if (incalca('cuValoareDominanta', Z)?.laLimita) laLimita++
      const rest = Array.from({ length: n - 2 }, () => 1 + Math.floor(rnd() * 3))
      expect(incalca('pornire', peVector(T, [0, 0, ...rest]), Z), JSON.stringify(Z)).not.toBeNull()
      expect(incalca('pornire', peVector(T, [1, -2, ...rest]), Z), JSON.stringify(Z)).toBeNull()
    }
    expect(laLimita).toBeGreaterThan(200)
    // fără o valoare proprie dominantă, sigur, nu este nimic de spus
    expect(incalca('pornire', [0, 0, 1], [[0, -0.7, 0], [0.7, 0, 0], [0, 0, 0.1]])).toBeNull()
  })

  it('natura pornire pe A = T D T⁻¹ cu T întreagă: y = T c este semnalat exact când c₁ = 0', () => {
    const rnd = generator(17)
    const intre = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1))
    for (let n = 2; n <= 8; n++)
      for (let runda = 0; runda < 300; runda++) {
        // λ₁ = ±6, celelalte între -5 și 5: raportul |λ₂/λ₁| ajunge până la 5/6
        const { A, T } = cuVectoriProprii([(rnd() < 0.5 ? -1 : 1) * 6, ...Array.from({ length: n - 1 }, () => intre(-5, 5))], rnd)
        const c = Array.from({ length: n }, () => (rnd() < 0.5 ? -1 : 1) * intre(1, 3))
        const unde = JSON.stringify(A)
        expect(incalca('pornire', peVector(T, [0, ...c.slice(1)]), A), unde).toEqual({ cheie: 'naturaPornire', args: [] })
        expect(incalca('pornire', peVector(T, c), A), unde).toBeNull()
      }
  })

  it('fără natură cerută: întregi între -5 și 5, cu dimensiunile textului', () => {
    const rnd = generator(3)
    const defs = aleatoare([{ nume: 'B', tip: 'matrice', text: '1 2 3 4\n5 6 7 8' }], 0, [], rnd)
    const B = intrariDinDefinitii(defs).B as number[][]
    expect([B.length, B[0].length]).toEqual([2, 4])
    expect(B.flat().every((x) => Number.isInteger(x) && Math.abs(x) <= 5)).toBe(true)
    // un text gol sau cu greseli isi pastreaza forma numarata ingaduitor
    expect(forma({ nume: 'x', tip: 'vector', text: '1 a 3' })).toEqual([3, 1])
    expect(forma({ nume: 'A', tip: 'matrice', text: '' })).toEqual([3, 3])
  })
})

describe('textul unei intrări', () => {
  const A = (text: string) => valoareDinText('matrice', 'A', text)
  // pe rânduri, cu ";" ca la MATLAB, în paranteze ca la MATLAB, în liste ca la NumPy și cum o tipărește NumPy
  it.each(['1 2\n3 4', '1 2; 3 4', '1 2;\n3 4;', '[1 2; 3 4]', '[1, 2; 3, 4];', '[1,2;3,4]', '[1 2\n 3 4]', '[[1, 2], [3, 4]]', '[[1,2],[3,4]]', '[[1., 2.],\n [3., 4.]]', '[[1 2]\n [3 4]]'])('%j este matricea 2 × 2 cu liniile 1 2 și 3 4', (text) => {
    expect(A(text)).toEqual([[1, 2], [3, 4]])
    // dimensiunile din butoane se numără pe același text
    expect(forma({ nume: 'A', tip: 'matrice', text })).toEqual([2, 2])
  })

  it('o linie de altă lungime și un text care nu este număr rămân greșeli, în orice formă', () => {
    for (const text of ['1 2\n3', '1 2; 3', '[1 2; 3]', '[[1, 2], [3]]', '[1 2; 3 4 5]']) expect(() => A(text), text).toThrow('A: liniile au lungimi diferite')
    expect(() => A('[1 2; 3 4; 5]')).toThrow('A: liniile au lungimi diferite: linia 3 are lungimea 1, iar linia 1 are lungimea 2')
    expect(() => A('[1 a; 3 4]')).toThrow('A: "a" nu este număr')
    expect(() => A('1 [2; 3 4')).toThrow('A: "[2" nu este număr')
    expect(() => A('1 2; 3 4]')).toThrow('A: "4]" nu este număr')
    for (const text of ['', '[]', ';']) expect(() => A(text), text).toThrow('A: matricea este goală')
  })

  it('virgula zecimală se citește ca înainte, iar între paranteze doar când spațiile despart numerele', () => {
    expect(A('0,5 1,5\n2 3')).toEqual([[0.5, 1.5], [2, 3]])
    expect(A('0,5 1,5; 2 3')).toEqual([[0.5, 1.5], [2, 3]])
    expect(A('[0,5 1,5; 2,5 3]')).toEqual([[0.5, 1.5], [2.5, 3]])
    expect(A('0,5')).toEqual([[0.5]])
    expect(A('[-1.5e-3, 2]')).toEqual([[-0.0015, 2]])
  })

  it('lângă un punct zecimal virgula desparte numerele, iar o greșeală se citează cum este scrisă', () => {
    expect(A('1.5,2.5')).toEqual([[1.5, 2.5]])
    expect(A('1.5,2\n3,4.5')).toEqual([[1.5, 2], [3, 4.5]])
    expect(forma({ nume: 'A', tip: 'matrice', text: '1.5,2\n3,4.5' })).toEqual([2, 2])
    // spațiile despart deja numerele, deci "1,234.5" este unul singur, scris greșit
    expect(() => A('1,234.5 2')).toThrow('A: "1,234.5" nu este număr')
    expect(() => A('0,5 1,a')).toThrow('A: "a" nu este număr')
  })

  it('semnul minus tipărit, cu care sunt scrise matricele din texte, este un minus', () => {
    expect(A('[2 \u22121; \u22121 2]')).toEqual([[2, -1], [-1, 2]])
    expect(A('\u22120,5 1e\u22123')).toEqual([[-0.5, 0.001]])
    expect(valoareDinText('scalar', 't', '\u22124')).toBe(-4)
    expect(() => A('1 \u2212a')).toThrow('A: "\u2212a" nu este număr')
  })

  it('numele dinaintea semnului egal, ca în MATLAB, se sare', () => {
    // și cum afișează MATLAB o matrice, cu numele pe linia lui
    for (const text of ['A = [1 2; 3 4]', 'A=[1,2;3,4];', 'A_1 = 1 2; 3 4', 'A =\n\n     1     2\n     3     4\n']) {
      expect(A(text), text).toEqual([[1, 2], [3, 4]])
      expect(forma({ nume: 'A', tip: 'matrice', text }), text).toEqual([2, 2])
    }
    expect(valoareDinText('vector', 'b', 'b = [1; 2]')).toEqual([1, 2])
    expect(valoareDinText('scalar', 'tol', 'tol = 1e-3')).toBe(0.001)
    expect(() => A('A = ')).toThrow('A: matricea este goală')
    expect(() => A('A [1 2]')).toThrow('A: "A" nu este număr')
  })

  it('mai multe linii cu câte o singură virgulă, fără spații, sunt o matrice cu două coloane', () => {
    for (const text of ['1,2\n3,4', '1,2;3,4', 'A = 1,2\n3,4\n']) {
      expect(A(text), text).toEqual([[1, 2], [3, 4]])
      expect(forma({ nume: 'A', tip: 'matrice', text }), text).toEqual([2, 2])
    }
    expect(() => A('1,2\n3,a')).toThrow('A: "a" nu este număr')
    // un singur rând, un rând cu spații sau unul fără virgulă: virgula rămâne zecimală
    expect(A('1,2')).toEqual([[1.2]])
    expect(A('0,5 1\n0,5 2')).toEqual([[0.5, 1], [0.5, 2]])
    expect(A('0,5\n2')).toEqual([[0.5], [2]])
    // la un vector scris pe coloană, și ea rămâne zecimală
    expect(valoareDinText('vector', 'b', '0,5\n1,5')).toEqual([0.5, 1.5])
    expect(forma({ nume: 'b', tip: 'vector', text: '0,5\n1,5' })).toEqual([2, 1])
  })

  it('un vector se citește din aceleași forme, pe linie sau pe coloană', () => {
    for (const text of ['1 2 3', '1; 2; 3', '1\n2\n3', '[1, 2, 3]', '[1; 2; 3]', '[1,2,3]', '[[1], [2], [3]]']) {
      expect(valoareDinText('vector', 'b', text), text).toEqual([1, 2, 3])
      expect(forma({ nume: 'b', tip: 'vector', text }), text).toEqual([3, 1])
    }
    expect(valoareDinText('vector', 'b', '0,5;1,5')).toEqual([0.5, 1.5])
  })
})

describe('intrările care depind una de alta', () => {
  it('Kaczmarz cu mai multe ecuații decât necunoscute: o matrice nouă aduce și un termen liber compatibil', () => {
    const rnd = generator(5)
    const alg = algoritm('KACZMARZ')!
    let defs: Definitie[] = [
      { nume: 'A', tip: 'matrice', text: '1 0\n0 1\n1 1' },
      { nume: 'b', tip: 'vector', text: '1 2 3' },
      { nume: 'x', tip: 'vector', text: '0 0' },
      { nume: 'tol', tip: 'scalar', text: '0.001' },
      { nume: 'maxiter', tip: 'scalar', text: '100' },
    ]
    for (let k = 0; k < 20; k++) {
      defs = aleatoare(defs, 0, alg.intrari, rnd)
      const { A, b } = intrariDinDefinitii(defs) as { A: number[][]; b: number[] }
      expect(A).toHaveLength(3)
      expect(rang(A.map((l, i) => [...l, b[i]]))).toBe(rang(A))
    }
  })

  it('un termen liber compatibil rămâne neschimbat când matricea nouă e nesingulară', () => {
    const alg = algoritm('KACZMARZ')!
    const defs = aleatoare(toateAleatoare(alg, { A: [2, 2], b: [2, 1], x: [2, 1] }, generator(1)), 0, alg.intrari, generator(2))
    const inainte = toateAleatoare(alg, { A: [2, 2], b: [2, 1], x: [2, 1] }, generator(1))
    expect(defs[1].text).toBe(inainte[1].text)
    expect(defs[0].text).not.toBe(inainte[0].text)
  })

  it('RFG: indicele rămâne între 1 și lungimea vectorului', () => {
    const rnd = generator(9)
    const alg = algoritm('RFG')!
    for (const m of [2, 3, 6]) {
      for (let k = 0; k < 20; k++) {
        const { x, k: indice } = intrariDinDefinitii(toateAleatoare(alg, { x: [m, 1] }, rnd)) as { x: number[]; k: number }
        expect(x).toHaveLength(m)
        expect(indice).toBeGreaterThanOrEqual(1)
        expect(indice).toBeLessThan(m)
      }
    }
  })
})

describe('valorile scrise de mână care nu au natura cerută', () => {
  const CAZURI: [Natura, Valoare, Valoare | undefined, string, (string | number)[]][] = [
    ['inferior', [[1, 2], [0, 3]], undefined, 'naturaInferior', [1, 2, 2]],
    ['superior', [[1, 2], [5, 3]], undefined, 'naturaSuperior', [2, 1, 5]],
    ['superior', [[1, 2, 3], [0, 1, 2]], undefined, 'naturaPatrata', [2, 3]],
    ['lider', [[0, 1], [1, 0]], undefined, 'naturaLider', [1]],
    ['lider', [[1, 2, 3], [2, 4, 5], [1, 1, 1]], undefined, 'naturaLider', [2]],
    ['nesingulara', [[1, 2, 3], [4, 5, 6], [7, 8, 9]], undefined, 'naturaSingulara', [2, 3]],
    // zecimale scurte: nu sunt întregi, dar matricea este singulară exact
    ['nesingulara', [[0.5, 1], [1, 2]], undefined, 'naturaSingulara', [1, 2]],
    ['lider', [[0, 0.1], [0.1, 0.3]], undefined, 'naturaLider', [1]],
    ['patrata', [[1, 2, 3], [4, 5, 6]], undefined, 'naturaPatrata', [2, 3]],
    ['spd', [[4, 1], [2, 3]], undefined, 'naturaNesimetrica', [2, 1, 2, 1]],
    ['spd', [[1, 2], [2, 1]], undefined, 'naturaPozitivDefinita', [2]],
    ['spd', [[-1, 0], [0, 1]], undefined, 'naturaPozitivDefinita', [1]],
    ['diagonalaNenula', [[1, 2], [3, 0]], undefined, 'naturaDiagonala', [2]],
    // prima linie are un zero, dar nula este doar a doua
    ['liniiNenule', [[1, 0], [0, 0]], undefined, 'naturaLinieNula', [2]],
    ['coloaneIndependente', [[1, 2], [3, 4]], undefined, 'naturaInalta', [2, 2]],
    ['coloaneIndependente', [[1, 2], [2, 4], [3, 6]], undefined, 'naturaColoane', [1, 2]],
    ['nenul', [0, 0, 0], undefined, 'naturaNenul', []],
    ['compatibil', [1, 2, 4], [[1, 0], [0, 1], [1, 1]], 'naturaCompatibil', []],
    ['compatibil', [0, 0], [[1, 0], [0, 1]], 'naturaNenul', []],
    ['toleranta', 1, undefined, 'naturaToleranta', []],
    ['toleranta', -0.001, undefined, 'naturaToleranta', []],
    ['iteratii', 0, undefined, 'naturaIteratii', []],
    ['iteratii', 2.5, undefined, 'naturaIteratii', []],
    ['indice', 4, [1, 2, 3], 'naturaIndice', [3]],
    ['indice', 0, [1, 2, 3], 'naturaIndice', [3]],
    // tipurile date de un tipar de zerouri: primul element nenul din afara lui, cu linia și coloana
    ['diagonala', [[1, 0], [4, 2]], undefined, 'naturaTiparDiagonala', [2, 1, 4]],
    ['bidiagonalaInf', [[1, 0, 0], [2, 3, 0], [5, 4, 6]], undefined, 'naturaBidiagonalaInf', [3, 1, 5]],
    ['bidiagonalaInf', [[1, 7], [2, 3]], undefined, 'naturaBidiagonalaInf', [1, 2, 7]],
    ['bidiagonalaSup', [[1, 2, 8], [0, 3, 4], [0, 0, 6]], undefined, 'naturaBidiagonalaSup', [1, 3, 8]],
    ['tridiagonala', [[1, 2, 0], [3, 4, 5], [9, 6, 7]], undefined, 'naturaTridiagonala', [3, 1, 9]],
    ['hessenberg', [[1, 2, 3], [4, 5, 6], [7, 8, 9]], undefined, 'naturaHessenberg', [3, 1, 7]],
    ['simetrica', [[2, 1], [5, 7]], undefined, 'naturaNesimetrica', [2, 1, 5, 1]],
    // pe linia 2, 3 nu este mai mare decat 1 + 2
    ['dominanta', [[4, 1, 2], [1, 3, 2], [0, 0, 1]], undefined, 'naturaDominanta', [2, 3, 3]],
    // pe coloana 2, 3 nu este mai mare decat 1 + 2, desi pe linii este dominanta
    ['dominantaColoane', [[4, 1, 0], [1, 3, 0], [0, 2, 3]], undefined, 'naturaDominantaColoane', [2, 3, 3]],
    ['ortogonala', [[1, 1], [0, 1]], undefined, 'naturaColoaneOblice', [1, 2, 1]],
    ['ortogonala', [[2, 0], [0, 1]], undefined, 'naturaColoanaNorma', [1, 2]],
    ['ortogonala', [[1.0000001, 0], [0, 1]], undefined, 'naturaColoanaNorma', [1, 1.0000001]],
    ['singulara', [[1, 2], [3, 4]], undefined, 'naturaNesingulara', [2]],
    // lățimile citite din matrice: amândouă colțurile nenule înseamnă o bandă cât matricea
    ['banda', [[1, 0, 2], [0, 3, 0], [4, 0, 5]], undefined, 'naturaFaraBanda', [3]],
    ['hessenbergInf', [[1, 2, 3], [4, 5, 6], [7, 8, 9]], undefined, 'naturaHessenbergInf', [1, 3, 3]],
    ['semidefinita', [[2, 1], [0, 2]], undefined, 'naturaNesimetrica', [2, 1, 0, 1]],
    // xᵀAx = x_1² + 4x_1x_2 + x_2²
    ['semidefinita', [[1, 2], [2, 1]], undefined, 'naturaSemidefinita', ['-2, 1', -3]],
    // diagonala nu are niciun element negativ, dar 2x_1x_2 este -2 pentru x = (1, -1)
    ['semidefinita', [[0, 1], [1, 0]], undefined, 'naturaSemidefinita', ['1, -1', -2]],
    ['semidefinita', [[1, 0], [0, -4]], undefined, 'naturaSemidefinita', ['0, 1', -4]],
    ['triunghiularaUnitate', [[1, 2, 0], [0, 1, 0], [3, 0, 1]], undefined, 'naturaTriunghiulara', [3, 1, 1, 2]],
    ['triunghiularaUnitate', [[1, 0], [5, 2]], undefined, 'naturaDiagonalaUnitate', [2, 2]],
    ['permutare', [[0, 1], [2, 0]], undefined, 'naturaPermutareElement', [2, 1, 2]],
    ['permutare', [[1, 1], [0, 0]], undefined, 'naturaPermutareLinie', [1, 2]],
    ['permutare', [[1, 0], [1, 0]], undefined, 'naturaPermutareColoana', [1, 2]],
    ['unitatePlusRang1', [[2, 0], [0, 3]], undefined, 'naturaUnitatePlusRang1', [2]],
    ['cuValoareDominanta', [[0, 1], [1, 0]], undefined, 'naturaValoareDominanta', []],
    ['cuValoareDominanta', [[0, -1], [1, 0]], undefined, 'naturaValoareDominanta', []],
    // valorile proprii sunt rădăcinile de ordinul 3 ale unității: urma unei puteri este 0 sau 3
    ['cuValoareDominanta', [[0, 0, 1], [1, 0, 0], [0, 1, 0]], undefined, 'naturaValoareDominanta', []],
    // 2, 2 și -2: două valori proprii diferite cu cel mai mare modul
    ['cuValoareDominanta', [[2, 0, 0], [0, 2, 0], [0, 0, -2]], undefined, 'naturaValoareDominanta', []],
    ['cuValoareDominanta', [[1, -1], [1, -1]], undefined, 'naturaToateNule', []],
    ['cuValoareDominanta', [[0, 0], [0, 0]], undefined, 'naturaToateNule', []],
  ]
  it.each(CAZURI)('%s: %j', (natura, v, cu, cheie, args) => {
    expect(incalca(natura, v, cu)).toEqual({ cheie, args })
  })

  // 1/3 și 0.1 nu se păstrează exact, deci dubla precizie nu poate spune de ce parte a graniței este matricea
  const HILBERT = (n: number) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => 1 / (i + j + 1)))
  const LA_LIMITA: [Natura, Valoare, Valoare | undefined, string, (string | number)[]][] = [
    ...['nesingulara', 'singulara'].flatMap((id) =>
      [[[3, 1, 0], [1, 1 / 3, 1], [1, 1 / 3, 2]], [[1, 1], [1, 1 + 1e-10]], [[0.1, 0.7], [0.3, 2.1]], HILBERT(9), HILBERT(12)].map((A): [Natura, Valoare, undefined, string, []] => [id, A, undefined, 'naturaAproapeSingulara', []]),
    ),
    // pivotul 10⁻²⁰ nu este 0, dar nici nu se deosebește de 0 lângă 1
    ['lider', [[1e-20, 1], [1, 1]], undefined, 'naturaAproapeLider', [1]],
    ['lider', [[3, 1, 0], [1, 1 / 3, 1], [1, 1 / 3, 2]], undefined, 'naturaAproapeLider', [2]],
    ['coloaneIndependente', [[3, 1], [1, 1 / 3], [1, 1 / 3]], undefined, 'naturaAproapeColoane', []],
    ['spd', [[1, 1], [1, 1 + 1e-10]], undefined, 'naturaAproapeNedefinita', []],
    // determinantul valorilor păstrate este puțin sub 0, al celor scrise este 0
    ['spd', [[0.1, 0.3], [0.3, 0.9]], undefined, 'naturaAproapeNedefinita', []],
    ['spd', HILBERT(9), undefined, 'naturaAproapeNedefinita', []],
    ['spd', HILBERT(12), undefined, 'naturaAproapeNedefinita', []],
    ['semidefinita', [[1, 1], [1, 1 - 1e-12]], undefined, 'naturaAproapeSemidefinita', []],
    // 0.7 + 0.1 = 0.8 pe hârtie, dar 0.7999999999999999 în dublă precizie; 0.1 + 0.3 = 0.4 și acolo
    ['dominanta', [[0.8, -0.7, -0.1], [-0.7, 0.8, -0.1], [-0.1, -0.7, 0.8]], undefined, 'naturaAproapeDominanta', [1, 0.8]],
    ['dominanta', [[2, 1, 0], [0.1, 0.4, 0.3], [0, 0, 1]], undefined, 'naturaAproapeDominanta', [2, 0.4]],
    ['dominantaColoane', [[2, 0.1, 0], [1, 0.4, 0], [0, 0.3, 1]], undefined, 'naturaAproapeDominantaColoane', [2, 0.4]],
    // QᵀQ = (1 + 10⁻¹⁰) I; apoi o rotație cu 1/√2 scris cu 10 zecimale
    ['ortogonala', [[1, -0.00001], [0.00001, 1]], undefined, 'naturaAproapeOrtogonala', []],
    ['ortogonala', [[0.7071067812, 0.7071067812], [-0.7071067812, 0.7071067812]], undefined, 'naturaAproapeOrtogonala', []],
    // A este nesingulară, deci sistemul are soluție, dar o matrice foarte apropiată de A nu îl mai are compatibil
    ['compatibil', [1, 2, 3], [[3, 1, 0], [1, 1 / 3, 1], [1, 1 / 3, 2]], 'naturaAproapeIncompatibil', []],
    // a doua ecuație este 0 = 10⁻¹⁰
    ['compatibil', [1, 1e-10], [[0.5, 0], [0, 0]], 'naturaAproapeIncompatibil', []],
    ['unitatePlusRang1', [[1.1, 0.3], [0.7, 3.1]], undefined, 'naturaAproapeUnitatePlusRang1', []],
    // I + uvᵀ cu u = 10⁻⁴(1, 2) și v = 10⁻⁴(1, 3): rotunjirea lui 1.00000001 este mare față de 10⁻⁸
    ['unitatePlusRang1', [[1.00000001, 0.00000003], [0.00000002, 1.00000006]], undefined, 'naturaAproapeUnitatePlusRang1', []],
    ['unitatePlusRang1', [[1.0000000000000002, 0], [0, 1.0000000000000004]], undefined, 'naturaAproapeUnitatePlusRang1', []],
  ]
  it.each(LA_LIMITA)('la limită, %s nu se socotește încălcată: %j', (natura, v, cu, cheie, args) => {
    expect(incalca(natura, v, cu)).toEqual({ cheie, args, laLimita: true })
    expect(are(natura, v, { cu: cu === undefined ? [] : [cu] })).toBe(false)
  })

  it('la limită, textul nu spune un rang și nici că matricea ar fi sigur singulară sau nedefinită', () => {
    for (const [natura, v, cu] of LA_LIMITA)
      for (const [limba, sau] of [['ro', /sau (este )?foarte aproape/], ['en', /or (is )?very close/]] as const) {
        const scris = textAbatere(limba, incalca(natura, v, cu)!, 'A')
        expect(scris).toMatch(sau)
        expect(scris).not.toMatch(natura === 'unitatePlusRang1' ? /[{}]/ : /[{}]|rang|rank/)
      }
  })

  it('un element mic nu face singură o matrice triunghiulară, strict diagonal dominantă sau pozitiv definită', () => {
    // fiecare element se păstrează cu eroarea lui, oricât de mare ar fi altul de lângă el
    const sigure: [Natura[], number[][]][] = [
      [['dominanta', 'diagonala', 'semidefinita', 'spd', 'nesingulara', 'lider'], [[1, 0], [0, 1e-10]]],
      [['triunghiularaUnitate', 'nesingulara', 'lider'], [[1, 0], [50000.5, 1]]],
      [['superior', 'diagonalaNenula', 'nesingulara', 'lider'], [[2, 1, 0.3], [0, 1, 1], [0, 0, 1e-16]]],
      [['dominanta', 'nesingulara', 'lider'], [[3e-10, 0], [4, 6]]],
      [['spd', 'semidefinita', 'nesingulara', 'lider', 'cuValoareDominanta'], [[1, 1e-6], [1e-6, 1e-11]]],
    ]
    for (const [naturi, A] of sigure) {
      for (const id of naturi) expect(incalca(id, A), `${id} ${JSON.stringify(A)}`).toBeNull()
      expect(incalca('singulara', A)).toEqual({ cheie: 'naturaNesingulara', args: [A.length] })
    }
    // la fel, un element negativ pe diagonală este un nu, oricât de mic: x = e_2
    expect(incalca('semidefinita', [[1, 0], [0, -1e-12]])).toEqual({ cheie: 'naturaSemidefinita', args: ['0, 1', -1e-12] })
    expect(incalca('spd', [[1, 0], [0, -1e-12]])).toEqual({ cheie: 'naturaPozitivDefinita', args: [2] })
    // o submatrice lider mică față de restul matricei rămâne la limită: pivotul 10⁻¹⁰ strică eliminarea
    expect(incalca('lider', [[1e-10, 1], [1, 1]])).toEqual({ cheie: 'naturaAproapeLider', args: [1], laLimita: true })
  })

  it('vectorul x arătat dă o valoare sub 0 și când elementele au mărimi foarte diferite', () => {
    const rnd = generator(61)
    const intre = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1))
    let nu = 0
    for (let k = 0; k < 600; k++) {
      const n = 2 + (k % 6)
      const s = Array.from({ length: n }, () => 10 ** -intre(0, 20))
      const S = (oricare('simetrica', [n, n], rnd) as number[][]).map((l, i) => l.map((x, j) => (x / 7 + (i === j ? 1 : 0)) * (s[i] * s[j])))
      const a = incalca('semidefinita', S)
      if (!a || a.laLimita) continue
      nu++
      // valoarea scrisă, refăcută pe x scris; termenii ei arată că semnul nu vine din rotunjiri
      const x = String(a.args[0]).split(', ').map(Number)
      const termeni = S.flatMap((l, i) => l.map((e, j) => x[i] * e * x[j]))
      const valoare = termeni.reduce((t, e) => t + e, 0)
      expect(valoare, JSON.stringify(S)).toBeLessThan(-1e-12 * termeni.reduce((t, e) => t + Math.abs(e), 0))
      expect(Math.abs((a.args[1] as number) / valoare - 1), JSON.stringify(S)).toBeLessThan(1e-3)
    }
    expect(nu).toBeGreaterThan(200)
  })

  it('o matrice singulară așa cum este scrisă nu primește un "nesingulară" sigur', () => {
    const rnd = generator(59)
    const intre = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1))
    // elementele cu 12 zecimale, scrise ca text: linia 3 este suma primelor două, iar coloanele 1 și 2 sunt aproape egale
    const scris = (x: number) => Number(`${Math.floor(x / 1e12)}.${String(x % 1e12).padStart(12, '0')}`)
    expect(incalca('nesingulara', [[0.1, 0.1, 0.7], [0.2, 0.200000006509, 0.3], [0.3, 0.300000006509, 1]])).not.toBeNull()
    for (let k = 0; k < 2000; k++) {
      const [a, b] = [intre(1, 9) * 1e11, intre(1, 9) * 1e11]
      const l1 = [a, a, intre(1, 9) * 1e11]
      const l2 = [b, b + intre(1, 9000), intre(1, 9) * 1e11]
      const A = [l1, l2, l1.map((x, j) => x + l2[j])].map((l) => l.map(scris))
      expect(are('nesingulara', A), JSON.stringify(A)).toBe(false)
      expect(incalca('singulara', A)?.cheie, JSON.stringify(A)).not.toBe('naturaNesingulara')
    }
  })

  it('dominanța pe o linie cu |a_ii| egal cu suma celorlalte nu iese dintr-o rotunjire', () => {
    const stari = { da: 0, nu: 0, limita: 0 }
    for (let b = 1; b <= 30; b++)
      for (let c = 1; c <= 30; c++) {
        const a = incalca('dominanta', [[(b + c) / 10, b / 10, -c / 10], [0, 1, 0], [0, 0, 1]])
        stari[!a ? 'da' : a.laLimita ? 'limita' : 'nu']++
      }
    expect(stari.da).toBe(0)
    // nota despre convergență rămâne: condiția suficientă nu este sigură
    const jacobi = algoritm('JACOBI')!.intrari
    expect(faraGarantie([{ nume: 'A', tip: 'matrice', text: '0.8 -0.7 -0.1\n-0.7 0.8 -0.1\n-0.1 -0.7 0.8' }], 0, jacobi)?.cheie).toBe('garantieJacobiLaLimita')
    // o egalitate păstrată exact este un nu, iar o diferență de o unitate la a zecea zecimală se vede
    expect(incalca('dominanta', [[0.5, 0.25, 0.25], [0, 1, 0], [0, 0, 1]])).toEqual({ cheie: 'naturaDominanta', args: [1, 0.5, 0.5] })
    expect(incalca('dominanta', [[0.8000000001, 0.7, 0.1], [0, 1, 0], [0, 0, 1]])).toBeNull()
    expect(incalca('dominanta', [[0.7999999999, 0.7, 0.1], [0, 1, 0], [0, 0, 1]])?.cheie).toBe('naturaDominanta')
    // o linie care sigur nu o are se spune înaintea uneia la limită
    expect(incalca('dominanta', [[0.8, 0.7, 0.1], [2, 1, 0], [0, 0, 1]])?.args[0]).toBe(2)
  })

  it('dominanța pe coloane este cea pe linii a transpusei: același răspuns, cu numărul coloanei în locul liniei', () => {
    const rnd = generator(71)
    const stari = { da: 0, nu: 0, limita: 0 }
    for (let k = 0; k < 600; k++) {
      const n = 1 + (k % 6)
      // dominante, cu suma modulelor de pe coloană egală cu elementul diagonal, în zecimi, și oarecare
      const M = oricare(k % 3 === 2 ? 'patrata' : 'dominantaColoane', [n, n], rnd) as number[][]
      const suma = (j: number) => M.reduce((s, l, i) => s + (i === j ? 0 : Math.abs(l[j])), 0)
      const A = M.map((l, i) => l.map((x, j) => (k % 3 === 1 ? (i === j ? suma(j) : x) / 10 : k % 3 === 2 && i === j ? 3 * x : x)))
      const [pe, peLinii] = [incalca('dominantaColoane', A), incalca('dominanta', A[0].map((_, j) => A.map((l) => l[j])))]
      expect(pe && { ...pe, cheie: pe.cheie.replace('Coloane', '') }, JSON.stringify(A)).toEqual(peLinii)
      stari[!pe ? 'da' : pe.laLimita ? 'limita' : 'nu']++
    }
    for (const cate of Object.values(stari)) expect(cate).toBeGreaterThan(10)
  })

  it('răspunsul nu ține de mărimea elementelor: A și cA au aceleași naturi', () => {
    const rnd = generator(41)
    for (const [A, id] of [[[[2, 1], [1, 3]], 'spd'], [[[2, 1], [1, 3]], 'nesingulara'], [[[2, 1], [1, 3]], 'lider']] as const) for (const c of [1e-10, 1e-5, 1e12]) expect(incalca(id, A.map((l) => l.map((x) => c * x))), `${id}, ${c}`).toBeNull()
    for (let k = 0; k < 200; k++) {
      const n = 2 + (k % 4)
      const A = oricare(['spd', 'semidefinita', 'singulara', 'nesingulara', 'lider'][k % 5], [n, n], rnd) as number[][]
      // 10⁻⁹ nu este o putere a lui 2, deci elementele nu mai sunt păstrate exact
      const mica = A.map((l) => l.map((x) => x * 1e-9))
      for (const id of ['nesingulara', 'lider', 'spd']) expect(are(id, mica), `${id} ${JSON.stringify(A)}`).toBe(are(id, A))
    }
    // termenul liber, mult mai mic sau mult mai mare decât A
    for (const c of [1e-12, 0.1, 1e12]) {
      expect(incalca('compatibil', [1 * c, 2 * c, 3 * c], [[1, 0], [0, 1], [1, 1]])).toBeNull()
      expect(incalca('compatibil', [1 * c, 2 * c, 4 * c], [[1, 0], [0, 1], [1, 1]])).toEqual({ cheie: 'naturaCompatibil', args: [] })
    }
  })

  it('I + uvᵀ scrisă cu zecimale nu primește un nu, oricât de mic este uvᵀ', () => {
    for (let k = 0; k < 6561; k += 7) {
      const [u1, u2, v1, v2] = [k, k / 9, k / 81, k / 729].map((x) => 1 + (Math.floor(x) % 9))
      // elementele cu 10 zecimale, scrise ca text
      const scris = (i: number, x: number) => Number(`${i}.${String(x).padStart(10, '0')}`)
      const A = [[scris(1, u1 * v1), scris(0, u1 * v2)], [scris(0, u2 * v1), scris(1, u2 * v2)]]
      expect(incalca('unitatePlusRang1', A)?.cheie, JSON.stringify(A)).not.toBe('naturaUnitatePlusRang1')
    }
    expect(incalca('unitatePlusRang1', [[1.0000001, 0], [0, 1.0000001]])?.cheie).toBe('naturaUnitatePlusRang1')
  })

  it('un termen liber calculat, b = Ax, este compatibil deși rotunjirile îl scot din imaginea lui A', () => {
    const rnd = generator(67)
    for (let k = 0; k < 400; k++) {
      const [m, n] = [2 + (k % 5), 1 + (k % 3)]
      const A = (oricare('oarecare', [m, n], rnd) as number[][]).map((l) => l.map((x) => x / 7))
      const b = peVector(A, Array.from({ length: n }, () => Math.floor(rnd() * 60 - 30) / 10))
      if (b.some((x) => x !== 0)) expect(incalca('compatibil', b, A), JSON.stringify([A, b])).toBeNull()
    }
    // sistemul [1/7 2/7; 3/7 6/7; 1 2] x = b cu a doua ecuație schimbată la a șasea zecimală
    expect(incalca('compatibil', [1 / 7, 3.000001 / 7, 1], [[1 / 7, 2 / 7], [3 / 7, 6 / 7], [1, 2]])?.cheie).toBe('naturaCompatibil')
  })

  it('o matrice întreagă primește un răspuns categoric, oricât de aproape este de cealaltă parte', () => {
    // determinantul este -1, iar elementele au opt cifre
    const A = [[80000001, 80000000], [80000000, 79999999]]
    expect(incalca('nesingulara', A)).toBeNull()
    expect(incalca('singulara', A)).toEqual({ cheie: 'naturaNesingulara', args: [2] })
    expect(incalca('spd', A)).toEqual({ cheie: 'naturaPozitivDefinita', args: [2] })
    // x întreg: 80000001 · 80000000² - 2 · 80000000² · 80000001 + 79999999 · 80000001² = -80000001
    expect(incalca('semidefinita', A)).toEqual({ cheie: 'naturaSemidefinita', args: ['-80000000, 80000001', -80000001] })
    expect(incalca('nesingulara', [[1, 0], [0, 1e10]])).toBeNull()
    expect(incalca('semidefinita', [[1e10, 0], [0, -1]])).toEqual({ cheie: 'naturaSemidefinita', args: ['0, 1', -1] })
    expect(incalca('compatibil', [1, 1], [[1, 0], [0, 1e10]])).toBeNull()
  })

  it('pe matrice întregi, rangul și minorii lideri sunt cei din algebră', () => {
    const rnd = generator(43)
    const intre = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1))
    for (let k = 0; k < 300; k++) {
      const [m, n] = [intre(1, 5), intre(1, 5)]
      const r = intre(0, Math.min(m, n))
      // B are pe primele r linii o matrice inferior triunghiulară unitate, C pe primele r coloane una superior: BC are rangul r
      const B = Array.from({ length: m }, (_, i) => Array.from({ length: r }, (_, j) => (i === j ? 1 : i > j ? intre(-900, 900) : 0)))
      const C = Array.from({ length: r }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : i < j ? intre(-900, 900) : 0)))
      const A = Array.from({ length: m }, (_, i) => Array.from({ length: n }, (_, j) => B[i].reduce((s, x, p) => s + x * C[p][j], 0)))
      expect(rang(A), JSON.stringify(A)).toBe(r)
      const S = Array.from({ length: n }, () => Array(n).fill(0) as number[])
      for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) S[i][j] = S[j][i] = intre(i === j ? 0 : -3, 6)
      const minori = S.map((_, i) => det(S.slice(0, i + 1).map((l) => l.slice(0, i + 1))))
      const primul = (rau: (d: number) => boolean, pana: number) => minori.slice(0, pana).findIndex(rau) + 1
      expect(incalca('lider', S)?.args ?? [0], JSON.stringify(S)).toEqual([primul((d) => d === 0, n - 1)])
      expect(incalca('spd', S)?.args ?? [0], JSON.stringify(S)).toEqual([primul((d) => d <= 0, n)])
      // semidefinită înseamnă toți minorii principali cel puțin 0, nu doar cei lideri
      const principali = Array.from({ length: 2 ** n - 1 }, (_, b) => S.map((_, i) => i).filter((i) => ((b + 1) >> i) & 1)).map((ales) => det(ales.map((i) => ales.map((j) => S[i][j]))))
      const semi = incalca('semidefinita', S)
      expect(!semi, JSON.stringify(S)).toBe(principali.every((d) => d >= 0))
      if (!semi) continue
      const x = String(semi.args[0]).split(', ').map(Number)
      expect([semi.args[1], (semi.args[1] as number) < 0]).toEqual([peVector(S, x).reduce((s, e, i) => s + e * x[i], 0), true])
    }
  })

  // la naturile de tip banda, al patrulea este perechea latimilor [r, q]
  const BUNE: [Natura, Valoare, Valoare | undefined, [number, number]?][] = [
    ['inferior', [[2, 0], [1, 3]], undefined],
    ['superior', [[2, 1], [0, 3]], undefined],
    // o matrice triunghiulară poate avea zerouri și pe diagonală
    ['inferior', [[1, 0], [4, 0]], undefined],
    ['superior', [[0, 1], [0, 3]], undefined],
    // A[1] si A[2] nesingulare; A insasi poate fi singulara
    ['lider', [[1, 2, 3], [4, 5, 6], [7, 8, 9]], undefined],
    ['nesingulara', [[0, 1], [1, 0]], undefined],
    // singulara, dar patrata
    ['patrata', [[1, 2], [2, 4]], undefined],
    ['spd', [[4, 2, 2], [2, 5, 3], [2, 3, 6]], undefined],
    // un element mic pe diagonala nu e zero, iar dominanta nu se cere
    ['diagonalaNenula', [[0.0001, 1], [1, 1]], undefined],
    // fiecare linie are un zero, niciuna nu e nula
    ['liniiNenule', [[1, 0], [0, 2]], undefined],
    ['coloaneIndependente', [[2, 3], [-1, 1], [2, -1]], undefined],
    ['nenul', [0, 0, 1], undefined],
    ['compatibil', [1, 2, 3], [[1, 0], [0, 1], [1, 1]]],
    // componenta pe vectorul propriu dominant e₁ este mica, dar nu e zero
    ['pornire', [0.001, 1], [[3, 0], [0, 1]]],
    // fara componenta pe e₁: metoda puterii inverse poate porni si de aici
    ['pornireInversa', [0, 1, 2], [[5, 0, 0], [0, 2, 0], [0, 0, 1]]],
    ['toleranta', 0, undefined],
    ['toleranta', 1e-6, undefined],
    ['iteratii', 1, undefined],
    ['indice', 3, [1, 2, 3]],
    // plina pana la marginile benzii, cu r diferit de q
    ['banda', [[1, 1, 1], [1, 2, 2], [0, 1, 1]], undefined, [1, 2]],
    // latimile unei matrice superior triunghiulare pline: r = 0 si q = n - 1
    ['latime', 0, [[1, 2, 3], [0, 4, 5], [0, 0, 6]]],
    ['latime', 2, [[1, 2, 3], [0, 4, 5], [0, 0, 6]]],
    // definiția unui tipar cere doar zerouri: un 0 pe o diagonală a lui nu îl strică
    ['diagonala', [[1, 0], [0, 0]], undefined],
    ['bidiagonalaInf', [[0, 0, 0], [2, 3, 0], [0, 0, 6]], undefined],
    ['bidiagonalaSup', [[1, 2, 0], [0, 0, 4], [0, 0, 6]], undefined],
    ['tridiagonala', [[0, 2, 0], [0, 4, 5], [0, 6, 0]], undefined],
    ['hessenberg', [[1, 2, 3], [4, 5, 6], [0, 8, 9]], undefined],
    ['simetrica', [[1, 2], [2, -5]], undefined],
    ['dominanta', [[2, 1], [5, 7]], undefined],
    // pe linia 1, 2 este mai mic decat 5
    ['dominantaColoane', [[2, 5], [1, 7]], undefined],
    // rotația cu cos = 0.6 și sin = 0.8
    ['ortogonala', [[0.6, -0.8], [0.8, 0.6]], undefined],
    // 1/√2 cu 15 zecimale, cât scrie MATLAB cu format long
    ['ortogonala', [[0.707106781186548, 0.707106781186548], [-0.707106781186548, 0.707106781186548]], undefined],
    ['singulara', [[1, 2, 3], [4, 5, 6], [7, 8, 9]], undefined],
    ['oarecare', [[1, 2, 3], [4, 5, 6]], undefined],
    // fără lățimi date: superior Hessenberg este bandă, iar o matrice 2 x 2 este tridiagonală
    ['banda', [[1, 2, 3], [4, 5, 6], [0, 7, 8]], undefined],
    ['banda', [[1, 2], [3, 4]], undefined],
    ['banda', [[1, 2, 3], [0, 5, 6], [0, 0, 8]], undefined, [0, 2]],
    ['hessenbergInf', [[1, 2, 0], [4, 5, 6], [7, 8, 9]], undefined],
    // pozitiv semidefinite, dar nu și definite: xᵀAx = (x_1 + x_2)² și matricea nulă
    ['semidefinita', [[1, 1], [1, 1]], undefined],
    ['semidefinita', [[0, 0], [0, 0]], undefined],
    ['semidefinita', [[4, 2, 2], [2, 5, 3], [2, 3, 6]], undefined],
    ['triunghiularaUnitate', [[1, 0], [5, 1]], undefined],
    ['triunghiularaUnitate', [[1, 7], [0, 1]], undefined],
    ['permutare', [[0, 0, 1], [1, 0, 0], [0, 1, 0]], undefined],
    ['unitatePlusRang1', [[1, 0], [0, 1]], undefined],
    // u = (1, 2), v = (3, -1), cu 1 + vᵀu = 2
    ['unitatePlusRang1', [[4, -1], [6, -1]], undefined],
    ['cuValoareDominanta', [[2, 1], [0, 1]], undefined],
    // valoarea dominantă poate fi multiplă, și cu vectori proprii mai puțini decât n
    ['cuValoareDominanta', [[1, 0], [0, 1]], undefined],
    ['cuValoareDominanta', [[0, 1], [-1, 2]], undefined],
    // 100 și -99.9 au module diferite
    ['cuValoareDominanta', [[100, 0], [0, -99.9]], undefined],
  ]
  it.each(BUNE)('%s are natura cerută: %j', (natura, v, cu, latimi) => {
    expect(incalca(natura, v, cu, latimi)).toBeNull()
  })

  it('exemplele din bibliotecă au natura pe care o declară', () => {
    for (const alg of BIBLIOTECA) {
      const defs: Definitie[] = alg.intrari.map((i) => ({ nume: i.nume, tip: i.tip, text: typeof i.exemplu === 'number' ? String(i.exemplu) : Array.isArray(i.exemplu[0]) ? (i.exemplu as number[][]).map((l) => l.join(' ')).join('\n') : (i.exemplu as number[]).join(' ') }))
      defs.forEach((_, k) => expect(abatere(defs, k, alg.intrari), `${alg.id}.${defs[k].nume}`).toBeNull())
    }
  })

  it('o intrare cu mai multe naturi cerute este verificată pe toate, în ordinea lor', () => {
    const cerute: Intrare[] = [{ nume: 'T', tip: 'matrice', exemplu: [[2, 1], [1, 2]], descriere: { ro: '', en: '' }, natura: 'tridiagonala', naturi: ['tridiagonala', 'spd'] }]
    const cu = (text: string) => abatere([{ nume: 'T', tip: 'matrice', text }], 0, cerute)
    expect(cu('4 1 0\n1 4 1\n0 1 4')).toBeNull()
    // plină, dar pozitiv definită: cade doar prima
    expect(cu('4 1 1\n1 4 1\n1 1 4')).toEqual({ cheie: 'naturaTridiagonala', args: [1, 3, 1] })
    // tridiagonală, dar nu pozitiv definită: cade doar a doua
    expect(cu('1 2 0\n2 1 0\n0 0 1')).toEqual({ cheie: 'naturaPozitivDefinita', args: [2] })
    expect(cu('1 2 0\n0 1 0\n0 0 1')).toEqual({ cheie: 'naturaNesimetrica', args: [2, 1, 0, 2] })
  })

  it('o natură sigur încălcată se spune înaintea uneia la limită, oricare ar fi ordinea lor', () => {
    const cerute = (naturi: string[]): Intrare[] => [{ nume: 'A', tip: 'matrice', exemplu: [[1, 0], [0, 1]], descriere: { ro: '', en: '' }, natura: naturi[0], naturi }]
    const cu = (naturi: string[]) => abatere([{ nume: 'A', tip: 'matrice', text: '1 0.5\n2 1.0000000000001' }], 0, cerute(naturi))?.cheie
    for (const naturi of [['nesingulara', 'simetrica'], ['simetrica', 'nesingulara']]) expect(cu(naturi)).toBe('naturaNesimetrica')
    expect(cu(['nesingulara', 'lider'])).toBe('naturaAproapeSingulara')
  })

  it('substituțiile cer pe rând zerourile și diagonala nenulă, deci descrierea spune diagonala o singură dată', () => {
    for (const [id, i] of [['LTRIS', 'L'], ['UTRIS', 'U'], ['UTRISb', 'U']]) {
      const { descriere, naturi } = algoritm(id)!.intrari.find((x) => x.nume === i)!
      expect([descriere.ro.split('cu diagonala nenulă').length, descriere.en.split('nonzero diagonal').length], `${id}: ${descriere.ro}`).toEqual([2, 2])
      expect(naturi, id).toContain('diagonalaNenula')
    }
    const L = (text: string) => abatere([{ nume: 'L', tip: 'matrice', text }], 0, algoritm('LTRIS')!.intrari)
    expect(L('1 0\n4 0')).toEqual({ cheie: 'naturaDiagonala', args: [2] })
    expect(L('1 2\n0 3')).toEqual({ cheie: 'naturaInferior', args: [1, 2, 2] })
  })

  it('o singură natură a unei intrări se judecă cu lățimile și cu valorile de care depinde ea', () => {
    const gb = algoritm('Gb')!
    const defs = definitiiDin(gb).map((d) => (d.nume === 'q' ? { ...d, text: '0' } : d))
    const cereA = gb.intrari.find((i) => i.nume === 'A')!
    // exemplul are q = 1: cu q = 0 cade banda, nu submatricele lider
    expect(incalcaIn('banda', cereA.exemplu, cereA, defs)?.cheie).toBe('naturaBanda')
    expect(incalcaIn('lider', cereA.exemplu, cereA, defs)).toBeNull()
    const kacz = algoritm('KACZMARZ')!
    const cereB = kacz.intrari.find((i) => i.nume === 'b')!
    const cuA = definitiiDin(kacz).map((d) => (d.nume === 'A' ? { ...d, text: '1 1; 1 1' } : d))
    expect([incalcaIn('compatibil', [1, 3], cereB, cuA)?.cheie, incalcaIn('nenul', [1, 3], cereB, cuA)]).toEqual(['naturaCompatibil', null])
  })

  it('metoda puterii și cea inversă nu pornesc pe o matrice care nu e pătrată', () => {
    for (const id of ['MP', 'MPI']) {
      const alg = algoritm(id)!
      const defs = definitiiDin(alg).map((d) => (d.nume === 'A' ? { ...d, text: '1 2 3\n4 5 6' } : d))
      expect(blocaj(defs, alg.intrari), id).toMatchObject({ nume: 'A', abatere: { cheie: 'naturaPatrata' } })
    }
  })

  it('o intrare redenumită sau cu alt tip nu mai e judecată după natura din bibliotecă', () => {
    const alg = algoritm('UTRIS')!
    const U: Definitie = { nume: 'U', tip: 'matrice', text: '1 2\n3 4' }
    expect(abatere([U], 0, alg.intrari)?.cheie).toBe('naturaSuperior')
    expect(abatere([{ ...U, nume: 'V' }], 0, alg.intrari)).toBeNull()
    expect(abatere([{ ...U, text: '1 2\n3' }], 0, alg.intrari)).toBeNull()
  })

  it('o matrice bună ca natură, dar fără condiția de convergență din curs, primește o notă: Jacobi cere dominanța, Gauss-Seidel o acceptă și pe cea pozitiv definită', () => {
    const A = (text: string): Definitie[] => [{ nume: 'A', tip: 'matrice', text }]
    const jacobi = algoritm('JACOBI')!.intrari
    const gs = algoritm('GS')!.intrari
    // exemplele din curs sunt strict diagonal dominante
    expect(faraGarantie(A('2 1\n5 7'), 0, jacobi)).toBeNull()
    expect(faraGarantie(A('16 3\n7 -11'), 0, gs)).toBeNull()
    // Jacobi pe [1 2; 3 1]: D⁻¹N = [0 -2; -3 0], cu valorile proprii ±√6
    const j = faraGarantie(A('1 2\n3 1'), 0, jacobi)!
    expect(j.cheie).toBe('garantieJacobi')
    expect(j.rho).toBeCloseTo(Math.sqrt(6), 3)
    // Gauss-Seidel: L⁻¹U = [0 -2; 0 6], deci ρ = 6
    const g = faraGarantie(A('1 2\n3 1'), 0, gs)!
    expect(g.cheie).toBe('garantieGS')
    expect(g.rho).toBeCloseTo(6, 3)
    // simetrica si pozitiv definita, fara dominanta: 2 nu e mai mare decat 1.5 + 1
    expect(faraGarantie(A('2 1.5 1\n1.5 2 1\n1 1 2'), 0, jacobi)!.cheie).toBe('garantieJacobi')
    expect(faraGarantie(A('2 1.5 1\n1.5 2 1\n1 1 2'), 0, gs)).toBeNull()
    // la limită, nota nu spune că matricea nu are condiția: o linie cu suma modulelor egală cu diagonala până la rotunjiri
    const laLimita = A('1 0.1 0.2 0.7\n0 2 0 0\n0 0 3 0\n1 0 0 4')
    expect([faraGarantie(laLimita, 0, jacobi)!.cheie, faraGarantie(laLimita, 0, gs)!.cheie]).toEqual(['garantieJacobiLaLimita', 'garantieGSLaLimita'])
    // strict dominantă cum este scrisă, cu 10⁻¹⁵; apoi una pozitiv definită cu determinantul 10⁻¹⁰, pe care Gauss-Seidel converge
    const subRotunjire = A('1.000000000000001 0.5 0.5\n0 1 0\n0.5 0 1')
    expect([faraGarantie(subRotunjire, 0, jacobi)!.cheie, faraGarantie(subRotunjire, 0, gs)!.cheie]).toEqual(['garantieJacobiLaLimita', 'garantieGSLaLimita'])
    expect(faraGarantie(A('1 1\n1 1.0000000001'), 0, gs)!.cheie).toBe('garantieGSLaLimita')
    // simetrică și singulară doar cum este scrisă: nu se poate hotărî dacă este pozitiv definită, dar dominantă sigur nu este
    expect([faraGarantie(A('0.1 0.3\n0.3 0.9'), 0, jacobi)!.cheie, faraGarantie(A('0.1 0.3\n0.3 0.9'), 0, gs)!.cheie]).toEqual(['garantieJacobi', 'garantieGSLaLimita'])
    // nu este sigur niciuna, deci textul nu întreabă care dintre ele este
    expect([TEXTE.garantieGSLaLimita.ro, TEXTE.garantieGSLaLimita.en]).toEqual([expect.stringContaining('are măcar una dintre proprietățile'), expect.stringContaining('has at least one of these properties')])
    // fara dominanta, dar cu ρ < 1, deci Jacobi converge totusi: [1 0.6; 0.7 0.5], ρ = √(0.6 · 0.7 / 0.5)
    expect(faraGarantie(A('1 0.6\n0.7 0.5'), 0, jacobi)!.rho).toBeCloseTo(Math.sqrt(0.84), 3)
    // alte intrari si alti algoritmi nu au o astfel de conditie
    expect(faraGarantie([{ nume: 'b', tip: 'vector', text: '1 2' }], 0, jacobi)).toBeNull()
    expect(faraGarantie(A('1 2\n3 1'), 0, algoritm('GPP')!.intrari)).toBeNull()
  })

  it('generatorul direct: fiecare natură de matrice, la mai multe mărimi', () => {
    const rnd = generator(21)
    const naturi: Natura[] = ['inferior', 'superior', 'lider', 'nesingulara', 'spd', 'diagonalaNenula', 'liniiNenule', 'coloaneIndependente']
    for (const natura of naturi)
      for (const n of [1, 2, 3, 6])
        for (let k = 0; k < 25; k++) {
          const v = genereaza({ tip: 'matrice', natura, forma: [natura === 'coloaneIndependente' ? n + 2 : n, n] }, rnd)
          expect(incalca(natura, v), `${natura} ${JSON.stringify(v)}`).toBeNull()
        }
  })

  it('fiecare abatere de mai sus are textul ei, în ambele limbi, cu toate locurile completate', () => {
    for (const [natura, v, cu] of CAZURI)
      for (const limba of ['ro', 'en'] as const) {
        const scris = textAbatere(limba, incalca(natura, v, cu)!, 'X')
        expect(scris.length, `${natura}: ${scris}`).toBeGreaterThan(10)
        expect(scris, natura).not.toMatch(/[{}]/)
      }
  })
})

describe('valoarea proprie dominantă', () => {
  const vd = (A: number[][]) => {
    const a = incalca('cuValoareDominanta', A)
    return a ? (a.laLimita ? 'la limită' : a.cheie) : 'da'
  }

  it('o matrice triunghiulară unitate are valoarea dominantă 1 la orice ordin, iar un bloc Jordan o are pe a lui', () => {
    const rnd = generator(3)
    for (let n = 1; n <= 8; n++) {
      for (let k = 0; k < 30; k++) for (const A of [genereaza({ tip: 'matrice', natura: 'triunghiularaUnitate', forma: [n, n] }, rnd), oricare('triunghiularaUnitate', [n, n], rnd)] as number[][][]) expect(vd(A), JSON.stringify(A)).toBe('da')
      for (const x of [1, 2, 3, 5, -0.3]) expect(vd(Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? x : j === i + 1 ? 1 : 0)))), `${x}, ordinul ${n}`).toBe('da')
    }
    expect(vd([[1, 1e11], [0, 1]])).toBe('da')
  })

  it('o pereche complexă conjugată nu trece drept valoare dominantă, oricât de mic îi este unghiul', () => {
    for (let a = 1; a <= 120; a++) expect(vd([[a, -1], [1, a]]), `${a} ± i`).toBe('naturaValoareDominanta')
    for (const [a, b] of [[3, 0.05], [1, 1e-3], [1, 1e-5], [1, 1e-7], [100, 0.0001]]) expect(vd([[a, -b], [b, a]]), `${a} ± ${b}i`).toBe('naturaValoareDominanta')
    // valorile proprii 100 ± i și 3, cu metoda puterii care nu converge
    expect(vd([[100, -1, 0], [1, 100, 0], [0, 0, 3]])).toBe('naturaValoareDominanta')
    // 12345678 ± i
    expect(vd([[12345678, 1], [-1, 12345678]])).toBe('naturaValoareDominanta')
  })

  it('modulele foarte apropiate și cele foarte mari sau foarte mici se deosebesc', () => {
    for (const A of [[[5001, 0], [0, -5000]], [[10000, 0], [0, -9999]], [[2e160, 0], [0, 1e160]], [[2e160, 1e160], [1e159, 1e160]], [[1e-170, 1e-171], [0, 2e-170]]]) expect(vd(A), JSON.stringify(A)).toBe('da')
    expect(vd([[0, -1e-170], [1e-170, 0]])).toBe('naturaValoareDominanta')
    // x² - 2x - 10¹⁴: suma valorilor proprii este 2, iar produsul -10¹⁴, deci ele sunt 1 ± √(10¹⁴ + 1)
    expect(vd([[0, 100000000000000], [1, 2]])).toBe('da')
    expect(vd([[0, 100000000000000], [1, 0]])).toBe('naturaValoareDominanta')
  })

  it('pe matrice întregi cu valorile proprii știute, răspunsul este cel din definiție, la orice ordin până la 8', () => {
    const rnd = generator(47)
    const intre = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1))
    for (let k = 0; k < 600; k++) {
      const n = 2 + (k % 7)
      // A = T D T⁻¹ cu D bloc diagonală: numere, blocuri Jordan de ordin 2 și, pe primele două linii, uneori a ± bi
      const D = Array.from({ length: n }, () => Array(n).fill(0) as number[])
      for (let i = 0; i < n; i++) D[i][i] = intre(-4, 4)
      for (let i = 0; i < n - 1; i++) if (D[i][i] === D[i + 1][i + 1]) D[i][i + 1] = intre(0, 1)
      let module = D.map((l, i) => l[i]).map((x) => [x, Math.abs(x)])
      if (rnd() < 0.4) {
        const [a, b] = [intre(-3, 3), intre(1, 3)]
        D[0] = [a, -b, ...Array(n - 2).fill(0)]
        D[1] = [b, a, ...Array(n - 2).fill(0)]
        module = [[NaN, Math.hypot(a, b)], [NaN, Math.hypot(a, b)], ...module.slice(2)]
      }
      const { T, invers } = cuVectoriProprii(Array(n).fill(0), rnd)
      const A = ori(ori(T, D), invers)
      const ro = Math.max(...module.map(([, m]) => m))
      const varf = new Set(module.filter(([, m]) => m === ro).map(([x], i) => (Number.isNaN(x) ? `complexă ${i}` : x)))
      expect(vd(A), JSON.stringify(A)).toBe(ro === 0 ? 'naturaToateNule' : varf.size === 1 ? 'da' : 'naturaValoareDominanta')
      // cu elementele împărțite la 10 și păstrate rotunjit, răspunsul rămâne acesta sau este la limită
      if (k % 10 === 0) expect([vd(A), 'la limită'], JSON.stringify(A)).toContain(vd(A.map((l) => l.map((x) => x / 10))))
    }
  })

  it('o matrice ortogonală nu are o valoare proprie dominantă, în afară de I și -I: toate valorile ei au modulul 1', () => {
    const rnd = generator(89)
    for (let k = 0; k < 700; k++) {
      const n = 2 + (k % 7)
      const Q = genereaza({ tip: 'matrice', natura: 'ortogonala', forma: [n, n] }, rnd) as number[][]
      const inmultitaCuI = Q.every((l, i) => l.every((x, j) => x === (i === j ? Q[0][0] : 0)))
      expect(vd(Q), JSON.stringify(Q)).toBe(inmultitaCuI ? 'da' : 'naturaValoareDominanta')
    }
    // la câteva rotunjiri de I, valorile proprii 1 ± 1.4 · 10⁻¹⁶ rămân nehotărâte
    expect(vd([[1, 1e-16], [2e-16, 1]])).toBe('la limită')
  })

  it('la o matrice simetrică contează doar dacă cea mai mare și cea mai mică valoare proprie sunt opuse, oricât de apropiate ar fi primele două', () => {
    // valorile proprii 1, 0.9999997 și -0.4
    expect(vd([[0.253071904903, -0.623704896094, -0.314308491737], [-0.623704896094, 0.479189605908, -0.262456202806], [-0.314308491737, -0.262456202806, 0.867738189189]])).toBe('da')
    // [0 B; Bᵀ 0], cu liniile și coloanele amestecate la fel, are valorile proprii ±σ_i(B), chiar pentru numerele păstrate
    const rnd = generator(83)
    for (let k = 0; k < 300; k++) {
      const m = 1 + (k % 5)
      const B = Array.from({ length: m }, () => Array.from({ length: m }, () => (2 * rnd() - 1) * 10 ** (k % 7)))
      const ordine = Array.from({ length: 2 * m }, (_, i) => [rnd(), i]).sort(([a], [b]) => a - b).map(([, i]) => i)
      const A = ordine.map((i) => ordine.map((j) => ((i < m) === (j < m) ? 0 : i < m ? B[i][j - m] : B[j][i - m])))
      expect(vd(A), JSON.stringify(A)).not.toBe('da')
      // cu tot spectrul mutat cu o parte din o mie, cea mai mare valoare este dominantă
      const mutat = 1e-3 * Math.max(...B.flat().map(Math.abs))
      expect(vd(A.map((l, i) => l.map((x, j) => (i === j ? x + mutat : x)))), JSON.stringify(A)).toBe('da')
    }
  })

  it('la limită: două valori proprii pe care rotunjirile le pot uni, despărți sau face egale în modul', () => {
    // [1.1 0.1; -0.1 0.9] are valoarea dublă 1, dar elementele păstrate dau două valori apropiate
    const limita = [[[1.1, 0.1], [-0.1, 0.9]], [[1, -1e-9], [1e-9, 1]].map((l, i) => l.map((x, j) => (i === j ? x + 0.1 : x)))]
    // A = T diag(d) T⁻¹ / 10: 0.6 de două ori, apoi 0.6 și -0.6
    const rnd = generator(6)
    for (const d of [[6, 6, 1, 2], [6, -6, 1, 2]]) limita.push(cuVectoriProprii(d, rnd).A.map((l) => l.map((x) => x / 10)))
    for (const A of limita) {
      expect(incalca('cuValoareDominanta', A), JSON.stringify(A)).toEqual({ cheie: 'naturaAproapeValoareDominanta', args: [], laLimita: true })
      expect(are('cuValoareDominanta', A)).toBe(false)
    }
    // un element de 2⁶¹ de ori mai mic decât altul nu se pierde: valorile proprii sunt ±3.2 · 10⁻¹⁰, apoi 1 și -1
    for (const A of [[[0, 1], [1e-19, 0]], [[0, 1e15], [1e-15, 0]]]) expect(vd(A), JSON.stringify(A)).toBe('la limită')
    // zerourile scrise rămân zerouri: aici toate valorile proprii sunt 0
    for (const A of [[[0, 0.1], [0, 0]], [[0.1, -0.1], [0.1, -0.1]]]) expect(vd(A), JSON.stringify(A)).toBe('naturaToateNule')
    // egalitatea care vine din structura matricei rămâne sigură: urma este 0, oricum s-ar rotunji 0.6 și 0.8
    for (const A of [[[0.6, 0.8], [0.8, -0.6]], [[0, 0, 0.1], [0.1, 0, 0], [0, 0.1, 0]]]) expect(vd(A)).toBe('naturaValoareDominanta')
    // valorile ±2.83 au modulele diferite cu 10⁻¹⁰, de mii de ori peste rotunjiri
    for (const A of [[[0.3, 0.1], [0.2, 0.7]], [[0.1, 0], [0, 0.1]], [[-2, 2], [2, 2.0000000001]]]) expect(vd(A), JSON.stringify(A)).toBe('da')
    expect(vd([[-2, 2], [2, 2.000000000000001]])).toBe('la limită')
    // 5 · 10⁻⁹ ± 2i: o pereche aproape de axa imaginară este departe de cea reală
    expect(vd([[4.0000000001, 5], [-4, -3.99999999]])).toBe('naturaValoareDominanta')
  })
})

describe('cel puțin o valoare proprie reală', () => {
  const vr = (A: number[][]) => {
    const a = incalca('cuValoareReala', A)
    return a ? (a.laLimita ? 'la limită' : a.cheie) : 'da'
  }
  const NICIUNA = 'naturaFaraValoriReale'

  it('pe matrice întregi cu valorile proprii știute, răspunsul este cel din definiție, la orice ordin până la 8', () => {
    const rnd = generator(61)
    const intre = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1))
    const vazute = new Set<string>()
    for (let k = 0; k < 600; k++) {
      const n = 2 + (k % 7)
      // A = T D T⁻¹ cu D bloc diagonală: perechi a ± bi, la două din trei matrice aceeași pereche de mai multe ori, iar la un
      // ordin impar, la urmă, 0. La jumătate dintre cele de ordin par, prima pereche este de numere reale: a și a + b sau, într-un
      // bloc Jordan, a de două ori.
      const D = Array.from({ length: n }, () => Array(n).fill(0) as number[])
      const [a, b] = [intre(-3, 3), intre(1, 3)]
      const reala = n % 2 === 1 || rnd() < 0.5
      for (let i = 0; i + 1 < n; i += 2) {
        const [x, y] = k % 3 || !i ? [a, b] : [intre(-3, 3), intre(1, 3)]
        const bloc = i || n % 2 || !reala ? [x, -y, y, x] : rnd() < 0.5 ? [a, 1, 0, a] : [a, 0, 0, a + b]
        ;[D[i][i], D[i][i + 1], D[i + 1][i], D[i + 1][i + 1]] = bloc
      }
      const { T, invers } = cuVectoriProprii(Array(n).fill(0), rnd)
      const A = ori(ori(T, D), invers)
      expect(vr(A), JSON.stringify(A)).toBe(reala ? 'da' : NICIUNA)
      vazute.add(`${n} ${reala}`)
      // cu elementele împărțite la 10 și păstrate rotunjit, răspunsul rămâne acesta sau este la limită
      expect([vr(A), 'la limită'], JSON.stringify(A)).toContain(vr(A.map((l) => l.map((x) => x / 10))))
    }
    expect(vazute.size).toBe(11)
  })

  it('o pereche complexă nu trece drept reală oricât de mic îi este unghiul, iar o valoare dublă întreagă este reală', () => {
    for (const [a, b] of [[0, 1], [120, 1], [12345678, 1], [1, 1e-3], [1, 1e-5], [100, 0.001], [1e-170, 1e-170], [2e160, 1e160]]) expect(vr([[a, -b], [b, a]]), `${a} ± ${b}i`).toBe(NICIUNA)
    // (x - 2)², cu un singur vector propriu
    expect([vr([[2, 1], [0, 2]]), vr([[1, -1], [1, 3]]), vr([[1, -1], [1, 2]])]).toEqual(['da', 'da', NICIUNA])
    // x⁴ + ax + b, cu a = ±4: cea mai mică valoare a lui este b - 3
    for (const a of [4, -4]) expect([2, 3, 4].map((b) => vr([[0, 0, 0, -b], [1, 0, 0, -a], [0, 1, 0, 0], [0, 0, 1, 0]])), `a = ${a}`).toEqual(['da', 'da', NICIUNA])
    // x⁶ - 3x⁴ - 4x³ - 3x² - 2x + 1 este negativ la 1; în șirul lui Sturm, gradul scade cu doi după un rest cu primul coeficient
    // negativ
    expect(vr([[0, 3, 4, 3, 2, -1], ...Array.from({ length: 5 }, (_, i) => Array.from({ length: 6 }, (_, j) => (i === j ? 1 : 0)))])).toBe('da')
  })

  it('o valoare reală care vine din structura matricei este sigură, și când o valoare dublă din zecimale ar fi la limită', () => {
    const h = 2 ** -20
    // ordin impar, cu ±i și 10⁻¹⁸; simetrică, cu fiecare valoare de două ori; triunghiulară; cu 0 de două ori; I + uvᵀ, cu 1
    // de două ori
    for (const A of [[[0, -1, 0], [1, 0, 0], [0, 0, 1e-18]], [[0.1, 0.2, 0, 0], [0.2, 0.3, 0, 0], [0, 0, 0.1, 0.2], [0, 0, 0.2, 0.3]], [[0.1, 1], [0, 0.1]], [[0.1, -0.1], [0.1, -0.1]], [[1 + h, -h], [h, 1 - h]]]) expect(vr(A), JSON.stringify(A)).toBe('da')
  })

  it('la limită: o valoare dublă din zecimale, pe care rotunjirile o pot despărți în două reale sau într-o pereche complexă', () => {
    // valoarea dublă 0.2, apoi 1
    for (const A of [[[0.1, -0.1], [0.1, 0.3]], [[1.1, 0.1], [-0.1, 0.9]]]) expect(vr(A), JSON.stringify(A)).toBe('la limită')
    expect([vr([[0.1, -0.1001], [0.1, 0.3]]), vr([[0.1, -0.0999], [0.1, 0.3]])]).toEqual([NICIUNA, 'da'])
    const text = (l: 'ro' | 'en', A: number[][]) => textAbatere(l, incalca('cuValoareReala', A)!, 'A')
    expect([text('ro', [[0, -1], [1, 0]]), text('en', [[0, -1], [1, 0]])]).toEqual([expect.stringMatching(/^A nu are nicio valoare proprie reală:/), expect.stringMatching(/^A has no real eigenvalue:/)])
    // textul spune doar că nu se știe; că două valori sunt apropiate este un exemplu
    expect([text('ro', [[0.1, -0.1], [0.1, 0.3]]), text('en', [[0.1, -0.1], [0.1, 0.3]])]).toEqual([expect.stringMatching(/^Nu se poate hotărî aici dacă A .*Se întâmplă, de exemplu, când/), expect.stringMatching(/^It cannot be decided here whether A .*This happens, for example, when/)])
    // cu elemente de mărimi foarte diferite, valorile proprii nu sunt neapărat apropiate: aici sunt -0.8 și 1.2
    expect(vr([[0.1, 1e10], [1e-10, 0.3]])).toBe('la limită')
  })

  it('10⁻²⁰ - 1 nu este -1: [10⁻²⁰ -1; 1 2], cu valorile proprii 1 ± 10⁻¹⁰ i, nu trece drept I + uvᵀ', () => {
    for (const x of [1e-15, 1e-16, 1e-17, 1e-20, 1e-30]) {
      const A = [[x, -1], [1, 2]]
      expect(vr(A), String(x)).toBe('la limită')
      expect(incalca('unitatePlusRang1', A)?.laLimita, String(x)).toBe(true)
    }
    // cu 0, valoarea 1 este dublă, iar A - I are rangul 1
    expect([vr([[0, -1], [1, 2]]), incalca('unitatePlusRang1', [[0, -1], [1, 2]])]).toEqual(['da', null])
  })

  it('la ordine mari, cu zecimale oarecare, răspunsul nu este la limită', () => {
    const rnd = generator(5)
    for (const n of [16, 20]) for (let k = 0; k < 4; k++) expect(vr(Array.from({ length: n }, () => Array.from({ length: n }, () => Math.round(rnd() * 600 - 300) / 100))), `ordinul ${n}`).not.toBe('la limită')
  })
})

describe('naturile din src/naturi', () => {
  it('fiecare fișier este o natură cu id-ul lui, cu un text pentru butonul "aleator" sau un titlu în meniu', () => {
    const fisiere = Object.keys(import.meta.glob('../src/naturi/*.ts')).map((cale) => cale.slice('../src/naturi/'.length, -'.ts'.length))
    expect(NATURI.map((d) => d.id).sort()).toEqual(fisiere.filter((f) => !f.startsWith('_')).sort())
    for (const d of NATURI) {
      const titlu = d.aleator ?? d.meniu?.titlu
      expect(titlu?.ro, d.id).toBeTruthy()
      expect(titlu?.en, d.id).toBeTruthy()
      for (const text of Object.values(d.abateri ?? {})) expect([text.ro, text.en].every(Boolean), d.id).toBe(true)
      // o abatere de forma este una dintre abaterile naturii
      for (const cheie of d.deForma ?? []) expect(Object.keys(d.abateri ?? {}), d.id).toContain(cheie)
    }
  })

  it('o natură care se poate cere își spune proprietatea, ca un rând de ipoteză; noțiunea ei există', () => {
    for (const d of NATURI) {
      if (d.notiune !== undefined) expect(notiune(d.notiune), `${d.id}: ${d.notiune}`).toBeDefined()
      // o noțiune cu numele naturii o definește chiar pe ea, deci natura nu trimite la una mai largă
      if (d.notiune !== undefined && notiune(d.id)) expect(d.notiune, d.id).toBe(d.id)
      const t = d.enunt ?? d.meniu?.titlu
      // un fel doar de generat nu este o ipoteză
      expect(!!t, d.id).toBe(!!d.incalca)
      if (!t) continue
      for (const l of ['ro', 'en'] as const) {
        expect(greseliText(t[l], l), d.id).toEqual([])
        expect(t[l], d.id).not.toMatch(TIPARE.stil)
        // continuă descrierea intrării: "n × n, simetrică"
        expect(t[l], d.id).toMatch(/^[^A-ZȘȚ].*[^.]$/)
      }
    }
  })

  it('titlurile și enunțurile spun toată condiția', () => {
    const spus = (id: Natura) => {
      const d = naturaDupaId(id)!
      return [d.meniu?.titlu, d.enunt].map((t) => t && `${t.ro} | ${t.en}`)
    }
    // tipul este unul ca oricare altul, iar meniul nu are pentru ce să îl numească un contraexemplu
    expect(spus('singulara')).toEqual(['singulară | singular', undefined])
    // cartea numește și dominanța pe coloane
    expect(spus('dominanta')).toEqual(['strict diagonal dominantă pe linii | strictly row diagonally dominant', undefined])
    expect(spus('dominantaColoane')).toEqual(['strict diagonal dominantă pe coloane | strictly column diagonally dominant', undefined])
    // A[n] = A nu este cerută: [1 2; 2 4] are natura
    expect(spus('lider')[1]).toContain('k = 1 : n-1')
    expect(are('lider', [[1, 2], [2, 4]])).toBe(true)
    // 0 este primită, 1 nu
    expect([are('toleranta', 0), are('toleranta', 1)]).toEqual([true, false])
    expect(spus('toleranta')).toEqual([undefined, 'cel puțin 0 și mai mic decât 1 | at least 0 and less than 1'])
    for (const l of ['ro', 'en'] as const) expect(textAbatere(l, incalca('toleranta', 1)!, 'tol')).toBe({ ro: 'tol trebuie să fie cel puțin 0 și mai mic decât 1.', en: 'tol must be at least 0 and less than 1.' }[l])
  })

  it('textele abaterilor spun faptul, fără un algoritm și fără o sursă: pagina unui tip le arată singure', () => {
    for (const [cheie, text] of Object.entries(TEXTE_ABATERI)) {
      expect(`${text.ro} ${text.en}`, cheie).not.toMatch(/algorit|algorithm|citește|reads? |pasul ei|its step/i)
      // pragul se ia după modul: la [-1 0; 0 -0.5] cel mai mare element este 0
      expect(`${text.ro} ${text.en}`, cheie).not.toMatch(/din cel mai mare (dintre ele|element)|of the largest (one|entry)/)
      for (const l of ['ro', 'en'] as const) {
        expect(greseliText(text[l], l), cheie).toEqual([])
        expect(text[l], cheie).not.toMatch(TIPARE.stil)
      }
    }
  })

  it('repararea pe loc dă valorii tiparul sau simetria cerută și schimbă doar ce le strica', () => {
    const rnd = generator(37)
    const deReparat = NATURI.filter((d) => d.repara)
    expect(deReparat.map((d) => d.id).sort()).toEqual(['banda', 'bidiagonalaInf', 'bidiagonalaSup', 'diagonala', 'hessenberg', 'hessenbergInf', 'inferior', 'semidefinita', 'simetrica', 'spd', 'superior', 'tridiagonala'])
    for (const d of deReparat) {
      if (d.tip !== 'matrice') throw new Error(d.id)
      for (const l of ['ro', 'en'] as const) expect([greseliText(d.repara!.text[l], l), TIPARE.stil.test(d.repara!.text[l])], d.id).toEqual([[], false])
      const l = d.id === 'banda' ? { cu: [], latimi: [1, 2] as [number, number] } : undefined
      const simetrie = ['simetrica', 'spd', 'semidefinita'].includes(d.id)
      for (let k = 0; k < 60; k++) {
        const n = 1 + (k % 5)
        const A = Array.from({ length: n }, () => Array.from({ length: n }, () => (rnd() < 0.5 ? -1 : 1) * (1 + Math.floor(rnd() * 5))))
        const inainte = JSON.stringify(A)
        const B = d.repara!.aplica(A, l)
        expect(JSON.stringify(A)).toBe(inainte)
        // pozitiv definirea rămâne de verificat; simetria este a triunghiului inferior
        expect(are(simetrie ? 'simetrica' : d.id, B, l), `${d.id} ${JSON.stringify(B)}`).toBe(true)
        B.forEach((r, i) => r.forEach((x, j) => expect(simetrie ? (j <= i ? x === A[i][j] : x === A[j][i]) : x === A[i][j] || x === 0, `${d.id} (${i + 1}, ${j + 1})`).toBe(true)))
        // o valoare care are deja natura rămâne aceeași
        const V = oricare(d.id, [n, n], rnd, l) as number[][]
        expect(d.repara!.aplica(V, l)).toEqual(V)
      }
    }
    // elementele de pe diagonalele benzii rămân, iar fără lățimi nu este nimic de reparat
    const banda = naturaDupaId('banda')!
    if (banda.tip !== 'matrice') throw new Error('banda este o natură de matrice')
    const plina = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
    expect(banda.repara!.aplica(plina, { cu: [], latimi: [0, 1] })).toEqual([[1, 2, 0], [0, 5, 6], [0, 0, 9]])
    expect(banda.repara!.aplica(plina)).toEqual(plina)
    // o matrice cu mai multe coloane decât linii are elemente fără oglindă
    const simetrica = naturaDupaId('simetrica')!
    if (simetrica.tip !== 'matrice') throw new Error('simetrica este o natură de matrice')
    expect(simetrica.repara!.aplica([[1, 2, 3], [4, 5, 6]])).toEqual([[1, 4, 3], [4, 5, 6]])
  })

  it('fiecare tip din meniu se poate verifica, iar valorile generate cu el au definiția lui', () => {
    const rnd = generator(23)
    for (const s of STRUCTURI) {
      expect(naturaDupaId(s)!.incalca, s).toBeTypeOf('function')
      for (const n of [1, 2, 3, 4, 6])
        for (let k = 0; k < 25; k++) {
          const v = genereaza({ tip: 'matrice', natura: s, forma: [n, n] }, rnd)
          expect(incalca(s, v), `${s} ${JSON.stringify(v)}`).toBeNull()
        }
    }
  })

  it('cu lățimile date de intrare, o matrice bandă le are chiar pe acelea', () => {
    const rnd = generator(29)
    for (const latimi of [[0, 0], [0, 2], [2, 1], [1, 3]] as [number, number][]) expect(latimiBanda(genereaza({ tip: 'matrice', natura: 'banda', forma: [6, 6], latimi }, rnd) as number[][])).toEqual(latimi)
  })

  it('meniul de tip își păstrează ordinea', () => {
    expect(STRUCTURI).toEqual(['oarecare', 'simetrica', 'spd', 'semidefinita', 'diagonala', 'inferior', 'superior', 'triunghiularaUnitate', 'bidiagonalaInf', 'bidiagonalaSup', 'tridiagonala', 'banda', 'hessenberg', 'hessenbergInf', 'dominanta', 'dominantaColoane', 'ortogonala', 'permutare', 'unitatePlusRang1', 'nesingulara', 'lider', 'cuValoareDominanta', 'singulara'])
    const locuri = STRUCTURI.map((s) => naturaDupaId(s)!.meniu!.ordine)
    expect(new Set(locuri).size).toBe(locuri.length)
  })

  it('o abatere de formă declarată de natură oprește rularea, celelalte abateri ale ei nu', () => {
    const alg = algoritm('SQR')!
    const cuA = (text: string, b: string) => definitiiDin(alg).map((d) => (d.nume === 'A' ? { ...d, text } : d.nume === 'b' ? { ...d, text: b } : d))
    // m ≤ n: triangularizarea nu are ce rezolva
    expect(blocaj(cuA('1 2\n3 4', '1 2'), alg.intrari)).toMatchObject({ nume: 'A', abatere: { cheie: 'naturaInalta' } })
    // coloane dependente: avertisment, dar algoritmul ruleaza
    const dependente = cuA('1 2\n2 4\n3 6', '1 2 3')
    expect(abatere(dependente, 0, alg.intrari)?.cheie).toBe('naturaColoane')
    expect(blocaj(dependente, alg.intrari)).toBeNull()
  })

  describe('o natură care depinde de mai multe intrări', () => {
    const D = { ro: '', en: '' }
    // b trebuie sa fie compatibil cu A; c este a doua intrare numita in `cu`
    const cerute: Intrare[] = [
      { nume: 'A', tip: 'matrice', exemplu: [[1, 0], [0, 1], [1, 1]], descriere: D },
      { nume: 'c', tip: 'vector', exemplu: [4, 5], descriere: D },
      { nume: 'b', tip: 'vector', exemplu: [1, 2, 4], descriere: D, natura: 'compatibil', cu: ['A', 'c'] },
    ]
    const defs: Definitie[] = cerute.map((i) => ({ nume: i.nume, tip: i.tip, text: textDinValoare(i.exemplu) }))

    it('le primește pe toate, în ordinea din "cu", la verificare și la generare', () => {
      const d = naturaDupaId('compatibil')!
      if (d.tip !== 'vector') throw new Error('compatibil este o natură de vector')
      const { incalca: verificarea, genereaza: generatorul } = d
      const primite: unknown[] = []
      d.incalca = (_, l) => {
        primite.push(l.cu)
        return null
      }
      d.genereaza = (g) => {
        primite.push(g.cu)
        return [0, 0, 0]
      }
      try {
        abatere(defs, 2, cerute)
        aleatoare(defs, 2, cerute, generator(1))
      } finally {
        d.incalca = verificarea
        d.genereaza = generatorul
      }
      const [A, c] = [cerute[0].exemplu, cerute[1].exemplu]
      expect(primite).toEqual([
        [A, c],
        [A, c],
      ])
    })

    it('este generată din nou când se schimbă oricare dintre ele și nu mai are natura', () => {
      // b = (1, 2, 4) nu este compatibil cu A; "aleator" pe c il genereaza din nou si pe b
      expect(abatere(defs, 2, cerute)?.cheie).toBe('naturaCompatibil')
      const noi = aleatoare(defs, 1, cerute, generator(4))
      expect(noi[2].text).not.toBe(defs[2].text)
      expect(abatere(noi, 2, cerute)).toBeNull()
    })
  })
})

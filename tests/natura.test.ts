// Natura intrarilor: valorile generate de "aleator" au proprietatea ceruta de algoritm, algoritmul
// se termina pe ele si identitatile lui se verifica; valorile care nu o au sunt semnalate. Bucla pe
// intrari aleatoare este bateria din src/teste.ts, cu formele din inregistrarea fiecarui algoritm.
import { describe, expect, it } from 'vitest'
import { BIBLIOTECA, algoritm, type Intrare } from '../src/biblioteca'
import { abatere, aleatoare, blocaj, definitiiDin, faraGarantie, forma, intrariDinDefinitii, textAbatere, textDinValoare, type Definitie } from '../src/intrari'
import { urma } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { NATURI, STRUCTURI, are, genereaza, incalca, natura as naturaDupaId, oricare, rang, type Natura, type Valoare } from '../src/natura'
import { latimiBanda } from '../src/naturi/_comun'
import { notiune } from '../src/notiuni'
import { RUNDE, SAMANTA, formeDeTest, formePatrate as patrat, testeaza, toateAleatoare, type FelRand } from '../src/teste'
import { cuVectoriProprii, generator, peVector } from './ajutor'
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
    ['inferior', [[1, 0], [4, 0]], undefined, 'naturaDiagonala', [2]],
    ['superior', [[1, 2], [5, 3]], undefined, 'naturaSuperior', [2, 1, 5]],
    ['superior', [[1, 2, 3], [0, 1, 2]], undefined, 'naturaPatrata', [2, 3]],
    ['lider', [[0, 1], [1, 0]], undefined, 'naturaLider', [1]],
    ['lider', [[1, 2, 3], [2, 4, 5], [1, 1, 1]], undefined, 'naturaLider', [2]],
    ['nesingulara', [[1, 2, 3], [4, 5, 6], [7, 8, 9]], undefined, 'naturaSingulara', []],
    ['patrata', [[1, 2, 3], [4, 5, 6]], undefined, 'naturaPatrata', [2, 3]],
    ['spd', [[4, 1], [2, 3]], undefined, 'naturaSimetrica', [2, 1, 2, 1]],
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

  // la naturile de tip banda, al patrulea este perechea latimilor [r, q]
  const BUNE: [Natura, Valoare, Valoare | undefined, [number, number]?][] = [
    ['inferior', [[2, 0], [1, 3]], undefined],
    ['superior', [[2, 1], [0, 3]], undefined],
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
    // plina pana la marginile benzii, cu r diferit de q; A[1] si A[2] nesingulare, A insasi singulara
    ['bandaLider', [[1, 1, 1], [1, 2, 2], [0, 1, 1]], undefined, [1, 2]],
    // nesingulara, cu a_11 = 0: GPPb interschimba linii, Gb s-ar opri la impartire
    ['bandaNesingulara', [[0, 1, 0], [1, 0, 1], [0, 1, 1]], undefined, [1, 1]],
    ['superiorBanda', [[1, 2, 0], [0, 3, 4], [0, 0, 5]], undefined, [0, 1]],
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
    // rotația cu cos = 0.6 și sin = 0.8
    ['ortogonala', [[0.6, -0.8], [0.8, 0.6]], undefined],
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
    expect(cu('1 2 0\n0 1 0\n0 0 1')).toEqual({ cheie: 'naturaSimetrica', args: [2, 1, 0, 2] })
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
    // "contraexemplu" ține de meniu, nu de proprietate
    expect(naturaDupaId('singulara')!.enunt).toEqual({ ro: 'singulară', en: 'singular' })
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
        // elemente nenule peste tot, deci și pe diagonala pe care o cer cele triunghiulare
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
      for (const n of [1, 2, 3, 6])
        for (let k = 0; k < 25; k++) {
          const v = genereaza({ tip: 'matrice', natura: s, forma: [n, n] }, rnd)
          expect(incalca(s, v), `${s} ${JSON.stringify(v)}`).toBeNull()
        }
    }
  })

  it('naturile care nu sunt în meniu își respectă și ele definiția, la mai multe mărimi', () => {
    const rnd = generator(29)
    for (const s of ['banda', 'hessenbergInf', 'semidefinita', 'triunghiularaUnitate', 'permutare', 'unitatePlusRang1', 'cuValoareDominanta'])
      for (const n of [1, 2, 3, 4, 6])
        for (let k = 0; k < 25; k++) {
          const v = genereaza({ tip: 'matrice', natura: s, forma: [n, n] }, rnd)
          expect(incalca(s, v), `${s} ${JSON.stringify(v)}`).toBeNull()
        }
    // cu lățimile date de intrare, banda le are chiar pe acelea
    for (const latimi of [[0, 0], [0, 2], [2, 1], [1, 3]] as [number, number][]) expect(latimiBanda(genereaza({ tip: 'matrice', natura: 'banda', forma: [6, 6], latimi }, rnd) as number[][])).toEqual(latimi)
  })

  it('meniul de tip își păstrează ordinea', () => {
    expect(STRUCTURI).toEqual(['oarecare', 'simetrica', 'spd', 'diagonala', 'inferior', 'superior', 'bidiagonalaInf', 'bidiagonalaSup', 'tridiagonala', 'hessenberg', 'dominanta', 'ortogonala', 'nesingulara', 'lider', 'singulara'])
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

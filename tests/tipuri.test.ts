// Meniul de tip de langa o matrice: fiecare tip genereaza matrice care au proprietatea lui, iar
// randul de proprietati spune ce are matricea scrisa; butoanele de dimensiune schimba forma si
// trag dupa ele vectorii legati de matrice.
import { describe, expect, it } from 'vitest'
import { aleatoare, forma, valoareDinText, type Definitie } from '../src/intrari'
import { algoritm } from '../src/biblioteca'
import { TEXTE } from '../src/i18n'
import { STRUCTURI, are, cerePatrata, fataDeUnu, genereaza, proprietati, razaSpectrala, scrieRaza, type Structura } from '../src/natura'
import { generator } from './ajutor'

const chei = (A: number[][], it?: 'jacobi' | 'gs') => proprietati(A, it).map((p) => p.cheie)

// proprietatea pe care trebuie sa o aiba fiecare tip, ca cheie a randului de proprietati
const ARE: Record<Exclude<Structura, 'oarecare'>, string[]> = {
  simetrica: ['propSimetrica'],
  spd: ['propSimetrica', 'propSpd', 'propValoareDominanta'],
  semidefinita: ['propSimetrica'],
  diagonala: ['propDiagonala', 'propNesingulara'],
  inferior: ['propNesingulara'],
  superior: ['propNesingulara'],
  triunghiularaUnitate: ['propTriunghiularaUnitate', 'propNesingulara', 'propLider'],
  bidiagonalaInf: ['propBidiagonalaInf', 'propNesingulara'],
  bidiagonalaSup: ['propBidiagonalaSup', 'propNesingulara'],
  // ca eliminarea fara pivotare sa mearga
  tridiagonala: ['propTridiagonala', 'propNesingulara', 'propLider'],
  banda: [],
  hessenberg: ['propHessenbergSup', 'propNesingulara', 'propLider'],
  hessenbergInf: ['propHessenbergInf', 'propNesingulara', 'propLider'],
  dominanta: ['propDominanta', 'propNesingulara', 'propLider'],
  dominantaColoane: ['propNesingulara', 'propLider'],
  ortogonala: ['propOrtogonala', 'propNesingulara'],
  permutare: ['propPermutare', 'propOrtogonala', 'propNesingulara'],
  unitatePlusRang1: ['propUnitatePlusRang1', 'propNesingulara'],
  nesingulara: ['propNesingulara'],
  lider: ['propLider'],
  cuValoareDominanta: ['propValoareDominanta'],
  singulara: [],
}

describe('tipurile de matrice din meniu', () => {
  it('fiecare tip generează matrice pătrate cu proprietatea lui, la mai multe dimensiuni', () => {
    const rnd = generator(11)
    for (const s of STRUCTURI.filter((x) => x !== 'oarecare') as Exclude<Structura, 'oarecare'>[]) {
      // o matrice cu banda (bidiagonala, tridiagonala, Hessenberg) are nevoie de cel putin 3 linii ca sa se deosebeasca
      for (const n of ['bidiagonalaInf', 'bidiagonalaSup', 'tridiagonala', 'banda', 'hessenberg', 'hessenbergInf'].includes(s) ? [3, 4, 6] : [2, 3, 5]) {
        for (let rep = 0; rep < 5; rep++) {
          const A = genereaza({ tip: 'matrice', natura: s, forma: [n, n + 1] }, rnd) as number[][]
          const unde = `${s}, n = ${n}`
          expect([A.length, A[0].length], unde).toEqual([n, n])
          expect(are(s, A), unde).toBe(true)
          const spuse = chei(A)
          for (const c of ARE[s]) expect(spuse, unde).toContain(c)
          // una pozitiv definita este si semidefinita, dar randul spune proprietatea mai tare
          if (s === 'semidefinita') expect(spuse.filter((c) => ['propSemidefinita', 'propSpd'].includes(c)), unde).toHaveLength(1)
          // forma se spune cat mai precis: o triunghiulara poate iesi si bidiagonala sau diagonala, o banda tridiagonala
          if (s === 'inferior' || s === 'triunghiularaUnitate') expect(spuse[0], unde).toMatch(/propInferior|propBidiagonalaInf|propDiagonala/)
          if (s === 'superior') expect(spuse[0], unde).toMatch(/propSuperior|propBidiagonalaSup|propDiagonala/)
          if (s === 'banda') expect(spuse[0], unde).toMatch(n === 3 ? /propTridiagonala/ : /propTridiagonala|propBanda/)
          if (s === 'singulara') expect(proprietati(A).find((p) => p.cheie === 'propSingulara')?.args, unde).toEqual([n - 1])
        }
      }
    }
  })

  it('"oarecare" păstrează forma m x n; tipurile structurate cer o matrice pătrată', () => {
    const A = genereaza({ tip: 'matrice', natura: 'oarecare', forma: [2, 4] }, generator(2)) as number[][]
    expect([A.length, A[0].length]).toEqual([2, 4])
    expect(cerePatrata('oarecare')).toBe(false)
    expect(cerePatrata('coloaneIndependente')).toBe(false)
    for (const s of STRUCTURI.filter((x) => x !== 'oarecare')) expect(cerePatrata(s), s).toBe(true)
  })

  it('rândul de proprietăți pe matrice cunoscute din curs', () => {
    // exemplul de la G: submatricele lider nesingulare, fara simetrie
    expect(chei([[1, 2, 1], [2, 1, 2], [1, 1, 2]])).toEqual(['propNesingulara', 'propLider', 'propValoareDominanta'])
    // exemplul de la Cholesky din biblioteca: simetrica pozitiv definita
    expect(chei([[4, 2, 2], [2, 5, 3], [2, 3, 6]])).toEqual(['propSimetrica', 'propNesingulara', 'propLider', 'propSpd', 'propValoareDominanta'])
    // simetrica, dar nu pozitiv definita: α = 1 - 4 < 0 la pasul 2
    expect(proprietati([[1, 2], [2, 1]]).find((p) => p.cheie === 'propNuSpd')?.args).toEqual([2])
    // submatricele lider sunt numite până la ordinul n - 1: a doua, chiar A, este singulară
    expect(proprietati([[1, 2], [2, 4]])).toEqual(expect.arrayContaining([{ cheie: 'propSingulara', args: [1] }, { cheie: 'propLider', args: [1] }]))
    // pivotul 0 la pasul 1, desi matricea e nesingulara
    expect(proprietati([[0, 1], [1, 1]]).find((p) => p.cheie === 'propLiderNu')?.args).toEqual([1])
    // banda: o subdiagonala si doua supradiagonale
    expect(proprietati([[1, 1, 1, 0], [1, 1, 1, 1], [0, 1, 1, 1], [0, 0, 1, 1]])[0]).toEqual({ cheie: 'propBanda', args: [1, 2] })
    // orice 2 x 2 e tridiagonala; exemplul Jacobi din curs nu primeste eticheta asta
    expect(chei([[2, 1], [5, 7]])).toEqual(['propDominanta', 'propNesingulara', 'propLider', 'propValoareDominanta'])
    // dreptunghiulara: coloane independente sau rangul
    expect(chei([[2, 3], [-1, 1], [2, -1]])).toEqual(['propColoane'])
    expect(proprietati([[1, 2], [2, 4], [3, 6]])).toEqual([{ cheie: 'propRang', args: [1] }])
  })

  it('la limită, rândul de proprietăți spune că matricea este singulară sau foarte aproape, nu că este singulară', () => {
    const hilbert = (n: number) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => 1 / (i + j + 1)))
    // nesingulară: determinantul valorilor păstrate este -2⁻⁵⁴
    expect(chei([[3, 1, 0], [1, 1 / 3, 1], [1, 1 / 3, 2]])).toEqual(['propHessenbergInf', 'propAproapeSingulara', 'propAproapeLider', 'propValoareDominanta'])
    expect(chei([[1, 1], [1, 1 + 1e-10]])).toEqual(['propSimetrica', 'propAproapeSingulara', 'propLider', 'propAproapeNedefinita', 'propValoareDominanta'])
    // un element mic singur pe linia lui se deosebește de 0, deci rândul nu se contrazice
    expect(chei([[1, 0], [0, 1e-10]])).toEqual(['propDiagonala', 'propSimetrica', 'propUnitatePlusRang1', 'propDominanta', 'propNesingulara', 'propLider', 'propSpd', 'propValoareDominanta'])
    for (const n of [9, 10, 12]) expect(chei(hilbert(n))).toEqual(['propSimetrica', 'propAproapeSingulara', 'propAproapeLider', 'propAproapeNedefinita', 'propValoareDominanta'])
    // sub 1, pragul se ia tot după cel mai mare element
    expect(chei([[2e-10, 1e-10], [1e-10, 3e-10]])).toEqual(['propSimetrica', 'propDominanta', 'propNesingulara', 'propLider', 'propSpd', 'propValoareDominanta'])
    expect(proprietati([[3, 1], [1, 1 / 3], [1, 1 / 3]])).toEqual([{ cheie: 'propAproapeRang', args: [1] }])
    // singulară chiar și exact: rangul se spune
    expect(proprietati([[0.5, 1], [1, 2]]).find((p) => p.cheie === 'propSingulara')?.args).toEqual([1])
  })

  it('la limită, rândul spune și că dominanța, ortogonalitatea și valoarea proprie dominantă nu se pot hotărî', () => {
    // suma modulelor de pe linia 1 este 1 pe hârtie; în dublă precizie 0.1 + 0.2 + 0.7 iese 0.9999999999999999
    const dominanta = chei([[1, 0.1, 0.2, 0.7], [0, 2, 0, 0], [0, 0, 3, 0], [1, 0, 0, 4]])
    expect(dominanta).toContain('propAproapeDominanta')
    expect(dominanta).not.toContain('propDominanta')
    // coloanele au norma 1 + 5·10⁻¹¹
    const ortogonala = chei([[1, -0.00001], [0.00001, 1]])
    expect(ortogonala).toContain('propAproapeOrtogonala')
    expect(ortogonala).not.toContain('propOrtogonala')
    // pe hârtie, 0.1 este valoare proprie dublă, deci dominantă; 0.4 și 0.3 se păstrează rotunjite, iar două valori apropiate nu se deosebesc
    expect(chei([[0.5, 0.4], [-0.4, -0.3]])).toContain('propAproapeValoareDominanta')
    // rândul începe cu "are:" și "has:", deci textul se citește după ele
    expect([TEXTE.proprietati.ro, TEXTE.propAproapeValoareDominanta.ro].join(' ')).toMatch(/^are: nu are o valoare proprie dominantă sau e foarte aproape de una care nu are$/)
    expect([TEXTE.proprietati.en, TEXTE.propAproapeValoareDominanta.en].join(' ')).toMatch(/^has: no dominant eigenvalue or very close to a matrix that has none$/)
    // un nu sigur nu se scrie deloc
    expect(chei([[1, 2], [3, 4]]).filter((c) => /Dominanta|Ortogonala/.test(c))).toEqual(['propValoareDominanta'])
    expect(chei([[0, 1], [1, 0]]).filter((c) => /ValoareDominanta/.test(c))).toEqual([])
  })

  it('la zecimale, peste ordinul 12, rândul nu mai judecă valoarea proprie dominantă, ca pagina să nu se oprească', () => {
    const A = (n: number, f: number) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 9 * n * (i + 1) : (i + 2 * j) % 7) * f))
    for (const [n, f, spune] of [[12, 0.1, true], [20, 1, true], [20, 0.1, false]] as const) expect(chei(A(n, f)).includes('propValoareDominanta'), `${n}, ${f}`).toBe(spune)
  })

  it('raza spectrală a matricei de iterație, pe exemplele din curs pentru Jacobi și Gauss-Seidel', () => {
    // Jacobi, A = [2 1; 5 7]: D⁻¹N = [0 -1/2; -5/7 0], ρ = √(5/14)
    const j = proprietati([[2, 1], [5, 7]], 'jacobi').find((p) => p.cheie === 'propRhoJacobi')!
    expect(j.args[0]).toBeCloseTo(Math.sqrt(5 / 14), 2)
    // Gauss-Seidel, A = [16 3; 7 -11]: L⁻¹U are valorile proprii 0 si -21/176
    const g = proprietati([[16, 3], [7, -11]], 'gs').find((p) => p.cheie === 'propRhoGS')!
    expect(g.args[0]).toBeCloseTo(21 / 176, 2)
    // lângă 1, a patra cifră spune de ce parte este: la [1 2; r²/2 1] raza este r pentru Jacobi și r² pentru Gauss-Seidel
    const raza = (r: number) => proprietati([[1, 2], [r ** 2 / 2, 1]], 'jacobi').at(-1)!.args[0]
    expect([0.97, 0.9989, 1, 1.0049, 1.02].map(raza)).toEqual([0.97, 0.9989, 1, 1.005, 1.02])
    // iar același număr scris duce mereu la aceeași concluzie
    const concluzii = new Map<number, Set<number>>()
    for (let r = 0.98; r < 1.02; r += 0.00007) concluzii.set(scrieRaza(r), (concluzii.get(scrieRaza(r)) ?? new Set()).add(fataDeUnu(r)))
    for (const [scris, c] of concluzii) expect(c.size, String(scris)).toBe(1)
    // Numărul calculat nu este sub rază nici la matrice departe de normale, unde puterile cresc întâi mult: pe un bloc Jordan
    // raza este elementul de pe diagonală.
    for (const n of [2, 3, 5, 8])
      for (const r of [0.9985, 0.9999, 1]) {
        const calculata = razaSpectrala(Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? r : j === i + 1 ? 50 : 0))))
        expect([calculata >= r, calculata < r + 1.5e-3], `n = ${n}, raza ${r}`).toEqual([true, true])
        expect(fataDeUnu(calculata), `n = ${n}, raza ${r}`).toBeLessThan(1)
      }
  })

  it('butoanele de dimensiune: matricea primește forma cerută, iar b o urmează', () => {
    const alg = algoritm('S_GPP')!
    const defs: Definitie[] = [
      { nume: 'A', tip: 'matrice', text: '1 2\n3 4' },
      { nume: 'b', tip: 'vector', text: '1 2' },
    ]
    const noi = aleatoare(defs, 0, alg.intrari, generator(5), { forma: [4, 4] })
    expect(forma(noi[0])).toEqual([4, 4])
    expect(forma(noi[1])).toEqual([4, 1])
  })

  it('tipul ales rămâne la "aleator" următor și se poate scoate', () => {
    const alg = algoritm('G')!
    const defs: Definitie[] = [{ nume: 'A', tip: 'matrice', text: '1 2 1\n2 1 2\n1 1 2' }]
    const cu = aleatoare(defs, 0, alg.intrari, generator(8), { structura: 'tridiagonala' })
    expect(cu[0].structura).toBe('tridiagonala')
    const din = (d: Definitie) => valoareDinText(d.tip, d.nume, d.text) as number[][]
    expect(chei(din(cu[0]))).toContain('propTridiagonala')
    const iar = aleatoare(cu, 0, alg.intrari, generator(9))
    expect(chei(din(iar[0]))).toContain('propTridiagonala')
    const fara = aleatoare(iar, 0, alg.intrari, generator(10), { structura: null })
    expect(fara[0].structura).toBeUndefined()
  })
})

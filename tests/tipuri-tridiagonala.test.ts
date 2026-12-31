// Ce spune pagina tridiagonală și se poate număra: costurile scrise în text după numele fiecărui algoritm, față de flopii
// rulării lui. Și ce nu vede testul comun: matricea din `rost` și o condiție pe care dubla precizie nu o poate judeca.
import { describe, expect, it } from 'vitest'
import { algoritm } from '../src/biblioteca'
import { randOperatie } from '../src/tipuri'
import { OPERATII, type OperatieTip, type Text } from '../src/tipuri/_forma'
import { auIpotezele } from '../src/tipuri/_operatii'
import tip from '../src/tipuri/tridiagonala'
import { ruleaza } from './ajutor'
import { LIMBI } from './nume-naturi'
import { costDupa, valoare } from './pagina-tip'

type M = number[][]
// 4 pe diagonală și 1 lângă ea
const T = (n: number): M => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 4 : Math.abs(i - j) === 1 ? 1 : 0)))
const fapt = (cuvinte: string) => tip.fapte.find((f) => f.text.ro.includes(cuvinte))!

it.each([
  ['ro', {
    transpusa: 'se păstrează',
    suma: 'se păstrează',
    produs: 'depinde | se păstrează la TD și DT, cu D diagonală',
    inversa: 'nu se păstrează | când se poate face: T nesingulară',
    G: 'se păstrează | când se poate face: T cu submatricele lider nesingulare | se poate opri',
    GPP: 'nu se păstrează | pentru T nesingulară',
    ldlt: 'se păstrează | când se poate face: T simetrică, cu submatricele lider nesingulare',
    cholesky: 'se păstrează | când se poate face: T simetrică și pozitiv definită',
    qr: 'nu se păstrează | pentru T nesingulară',
    pasQR: 'depinde | se păstrează dacă T este simetrică | pentru T nesingulară',
  }],
  ['en', {
    transpusa: 'is kept',
    suma: 'is kept',
    produs: 'depends | is kept for TD and DT, with D diagonal',
    inversa: 'is not kept | when it can be done: T nonsingular',
    G: 'is kept | when it can be done: T with nonsingular leading submatrices | can stop',
    GPP: 'is not kept | for T nonsingular',
    ldlt: 'is kept | when it can be done: T symmetric, with nonsingular leading submatrices',
    cholesky: 'is kept | when it can be done: T symmetric and positive definite',
    qr: 'is not kept | for T nonsingular',
    pasQR: 'depends | is kept if T is symmetric | for T nonsingular',
  }],
] as const)('se păstrează tipul? rândurile celor zece operații, %s', (l, randuri) => {
  const rand = (o: OperatieTip) => {
    const r = randOperatie(tip, o)
    return [r.raspuns, ...r.conditii, r.nota].flatMap((x) => x?.[l] ?? []).join(' | ')
  }
  expect(Object.fromEntries((Object.keys(OPERATII) as OperatieTip[]).map((o) => [o, rand(o)]))).toEqual(randuri)
})

describe('costurile de pe pagina tridiagonală', () => {
  // costul scris după fiecare nume, același în amândouă limbile, la ordinul n
  const spuse = (cuvinte: string, nume: (string | Text)[], n: number): number[] =>
    nume.map((x) => {
      const [ro, en] = LIMBI.map((l) => costDupa(fapt(cuvinte).text[l], typeof x === 'string' ? x : x[l], l))
      expect(en).toBe(ro)
      return valoare(ro, n)
    })
  // în Ly = b, cu L cu 1 pe diagonală și un multiplicator pe coloană, sunt 2 flopi pe linie; nu are algoritm în bibliotecă
  const inainte = (n: number) => 2 * (n - 1)
  const inapoi = (n: number, q: number) => ruleaza('UTRISb', { U: T(n).map((l, i) => l.map((x, j) => (i > j ? 0 : x))), b: Array(n).fill(1), q }).flopi
  const elimina = (id: string, n: number) => ruleaza(id, { A: T(n), r: 1, q: 1 }).flopi

  it.each([2, 3, 5, 9])('n = %i: un sistem fără pivotare și unul cu pivotare, numărate pe Gb, GPPb și UTRISb', (n) => {
    const [gb, gppb, x1, x2] = [elimina('Gb', n), elimina('GPPb', n), inapoi(n, 1), inapoi(n, Math.min(2, n - 1))]
    expect(spuse('algoritmul Gb', ['Tx = b', 'Gb', 'Ly = b', 'UTRISb'], n)).toEqual([gb + inainte(n) + x1, gb, inainte(n), x1])
    expect(spuse('algoritmul GPPb', ['Tx = b', 'GPPb', 'Ly = Pb', 'UTRISb'], n)).toEqual([gppb + inainte(n) + x2, gppb, inainte(n), x2])
  })

  // Un sistem prin Cholesky, pe diagonala și subdiagonala lui T, cu flopii și radicalii numărați. CHOL trece și prin
  // zerouri, deci costul lui nu este cel al unei tridiagonale.
  const prinCholesky = (n: number) => {
    let [flopi, radicali] = [0, 0]
    const cere = (f: number, x: number) => ((flopi += f), x)
    const [b, l, m, y, x]: number[][] = [T(n).map((r) => r.reduce((s, e) => s + e, 0)), [], [], [], []]
    for (let k = 0; k < n; k++) {
      l[k] = Math.sqrt(k ? cere(2, 4 - m[k - 1] ** 2) : 4)
      radicali++
      if (k < n - 1) m[k] = cere(1, 1 / l[k])
    }
    for (let i = 0; i < n; i++) y[i] = cere(1, (i ? cere(2, b[i] - m[i - 1] * y[i - 1]) : b[i]) / l[i])
    for (let i = n - 1; i >= 0; i--) x[i] = cere(1, (i < n - 1 ? cere(2, y[i] - m[i] * x[i + 1]) : y[i]) / l[i])
    // b este suma pe linii, deci soluția este (1, ..., 1)
    for (const e of x) expect(e).toBeCloseTo(1, 12)
    return { flopi, radicali }
  }
  it.each([1, 2, 5, 9])('n = %i: un sistem prin Cholesky, față de eliminare', (n) => {
    const { flopi, radicali } = prinCholesky(n)
    expect(spuse('factorizarea Cholesky', [{ ro: 'costă cu ea', en: 'costs with it' }], n)).toEqual([flopi])
    expect(radicali).toBe(n)
    if (n > 1) expect(spuse('factorizarea Cholesky', [{ ro: 'față de', en: 'against' }], n)).toEqual([elimina('Gb', n) + inainte(n) + inapoi(n, 1)])
  })

  it('n = 1000: eliminarea unei matrice pline, după formula lui S_GPP', () => {
    expect(fapt('algoritmul Gb').numere!['670000000'](1000) / algoritm('S_GPP')!.estimare({ forme: { A: [1000, 1000], b: [1000, 1] }, scalari: {}, iteratii: 0 })).toBeCloseTo(1, 2)
  })
})

it('`rost` și faptul despre ecuația −u\'\' = f vorbesc despre aceeași matrice', () => {
  const [c] = tip.fapte.find((f) => f.titlu?.ro.startsWith('Matricea ecuației'))!.daca!
  if (typeof c === 'string') throw new Error('condiția nu are cuvinte')
  for (const l of LIMBI) expect(tip.rost[l]).toContain(c.spus[l].replace(/^(?:cu|with) /, ''))
})

it('eliminarea se oprește când T[k] este singulară, nu și când este doar foarte aproape de una singulară', () => {
  const oprire = tip.afirmatii.find((a) => a.nuMerge)!
  const cu = (t11: number) => auIpotezele('tridiagonala', oprire, [[t11, 1, 0], [1, 0, 1], [0, 1, 1]])
  expect([cu(0), cu(1e-10), cu(1)]).toEqual([true, false, false])
})

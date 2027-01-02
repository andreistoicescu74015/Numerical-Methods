// Ce spune pagina matricelor strict diagonal dominante despre cele zece operații, pe pagină și pe fel, costurile ei față de
// rulări și ce spun motivele și textul de la început.
import { describe, expect, it } from 'vitest'
import { are, matriceIteratie, oricare } from '../src/natura'
import { randOperatie } from '../src/tipuri'
import { OPERATII, type Conditie, type Matrice, type OperatieTip } from '../src/tipuri/_forma'
import { calculeaza } from '../src/tipuri/_operatii'
import tip from '../src/tipuri/dominanta'
import { dominanta, generator, ori, peVector, ruleaza, transpusa, vec } from './ajutor'
import { LIMBI } from './nume-naturi'
import { costDupa } from './pagina-tip'

const RANDURI: Record<'ro' | 'en', Record<string, Record<OperatieTip, string>>> = {
  ro: {
    pagina: {
      transpusa: 'trece în felul celălalt',
      suma: 'depinde | se păstrează dacă A și B sunt dominante amândouă pe linii sau amândouă pe coloane, iar a_ii și b_ii au același semn pentru fiecare i',
      produs: 'depinde | se păstrează la DA, cu D diagonală, dacă A este strict diagonal dominantă pe linii și D are diagonala nenulă; la AD, cu D diagonală, dacă A este strict diagonal dominantă pe coloane și D are diagonala nenulă',
      inversa: 'nu se păstrează',
      G: 'nu se păstrează',
      GPP: 'nu se păstrează',
      ldlt: 'depinde | se păstrează dacă A este strict diagonal dominantă pe coloane | când se poate face: A simetrică',
      cholesky: 'depinde | se păstrează dacă A este strict diagonal dominantă pe coloane | când se poate face: A simetrică și pozitiv definită',
      qr: 'nu se păstrează',
      pasQR: 'nu se păstrează',
    },
    dominanta: {
      transpusa: 'trece în felul celălalt',
      suma: 'depinde | se păstrează dacă A și B sunt dominante amândouă pe linii sau amândouă pe coloane, iar a_ii și b_ii au același semn pentru fiecare i',
      produs: 'depinde | se păstrează la DA, cu D diagonală, dacă D are diagonala nenulă',
      inversa: 'nu se păstrează',
      G: 'nu se păstrează',
      GPP: 'nu se păstrează',
      ldlt: 'nu se păstrează | când se poate face: A simetrică',
      cholesky: 'nu se păstrează | când se poate face: A simetrică și pozitiv definită',
      qr: 'nu se păstrează',
      pasQR: 'nu se păstrează',
    },
    dominantaColoane: {
      transpusa: 'trece în felul celălalt',
      suma: 'depinde | se păstrează dacă A și B sunt dominante amândouă pe linii sau amândouă pe coloane, iar a_ii și b_ii au același semn pentru fiecare i',
      produs: 'depinde | se păstrează la AD, cu D diagonală, dacă D are diagonala nenulă',
      inversa: 'nu se păstrează',
      G: 'nu se păstrează',
      GPP: 'nu se păstrează',
      ldlt: 'se păstrează | când se poate face: A simetrică',
      cholesky: 'se păstrează | când se poate face: A simetrică și pozitiv definită',
      qr: 'nu se păstrează',
      pasQR: 'nu se păstrează',
    },
  },
  en: {
    pagina: {
      transpusa: 'changes to the other kind',
      suma: 'depends | is kept if A and B are dominant both by rows or both by columns, and a_ii and b_ii have the same sign for every i',
      produs: 'depends | is kept for DA, with D diagonal, if A is strictly row diagonally dominant and D has a nonzero diagonal; for AD, with D diagonal, if A is strictly column diagonally dominant and D has a nonzero diagonal',
      inversa: 'is not kept',
      G: 'is not kept',
      GPP: 'is not kept',
      ldlt: 'depends | is kept if A is strictly column diagonally dominant | when it can be done: A symmetric',
      cholesky: 'depends | is kept if A is strictly column diagonally dominant | when it can be done: A symmetric and positive definite',
      qr: 'is not kept',
      pasQR: 'is not kept',
    },
    dominanta: {
      transpusa: 'changes to the other kind',
      suma: 'depends | is kept if A and B are dominant both by rows or both by columns, and a_ii and b_ii have the same sign for every i',
      produs: 'depends | is kept for DA, with D diagonal, if D has a nonzero diagonal',
      inversa: 'is not kept',
      G: 'is not kept',
      GPP: 'is not kept',
      ldlt: 'is not kept | when it can be done: A symmetric',
      cholesky: 'is not kept | when it can be done: A symmetric and positive definite',
      qr: 'is not kept',
      pasQR: 'is not kept',
    },
    dominantaColoane: {
      transpusa: 'changes to the other kind',
      suma: 'depends | is kept if A and B are dominant both by rows or both by columns, and a_ii and b_ii have the same sign for every i',
      produs: 'depends | is kept for AD, with D diagonal, if D has a nonzero diagonal',
      inversa: 'is not kept',
      G: 'is not kept',
      GPP: 'is not kept',
      ldlt: 'is kept | when it can be done: A symmetric',
      cholesky: 'is kept | when it can be done: A symmetric and positive definite',
      qr: 'is not kept',
      pasQR: 'is not kept',
    },
  },
}

it.each(LIMBI.flatMap((l) => Object.keys(RANDURI[l]).map((x) => [x, l] as const)))('se păstrează dominanța? rândurile celor zece operații: %s, %s', (x, l) => {
  const rand = (o: OperatieTip) => {
    const r = randOperatie(tip, o, x === 'pagina' ? undefined : x)
    return [r.raspuns, ...r.conditii, r.nota].flatMap((y) => y?.[l] ?? []).join(' | ')
  }
  expect(Object.fromEntries((Object.keys(OPERATII) as OperatieTip[]).map((o) => [o, rand(o)]))).toEqual(RANDURI[l][x])
})

describe('costul unui sistem', () => {
  const fapt = tip.fapte.find((f) => f.text.ro.includes('algoritmul S_G:'))!
  it.each([2, 5, 9])('n = %i: aceiași flopi cu și fără pivotare, față de rulările lui G și GPP', (n) => {
    const A = dominanta(n, generator(n))
    const [ro, en] = LIMBI.map((l) => costDupa(fapt.text[l], l === 'ro' ? 'triangularizarea' : 'the triangularization', l))
    expect(en).toBe(ro)
    expect(fapt.numere![ro](n)).toBe(ruleaza('G', { A }).flopi)
    expect(ruleaza('GPP', { A }).flopi).toBe(ruleaza('G', { A }).flopi)
  })
})

describe('ce spun motivele', () => {
  const rnd = generator(21)
  const felurile = ['dominanta', 'dominantaColoane'] as const
  const oMatrice = (fel: string, n: number) => oricare(fel, [n, n], rnd) as Matrice
  const inVreunFel = (A: Matrice) => felurile.some((fel) => are(fel, A))
  const plus = (A: Matrice, B: Matrice) => A.map((l, i) => l.map((x, j) => x + B[i][j]))
  // B cu liniile sau coloanele înmulțite cu −1 unde diagonala ei are alt semn decât a lui A: dominanța rămâne
  const cuSemneleLui = (A: Matrice, B: Matrice) => B.map((l, i) => l.map((x) => (A[i][i] * B[i][i] < 0 ? -x : x)))

  it('suma: două de același fel, cu aceleași semne pe diagonală, rămân de acel fel; una pe linii și una pe coloane, nu', () => {
    for (const fel of felurile)
      for (let k = 0; k < 200; k++) {
        const [A, B] = [oMatrice(fel, 2 + (k % 5)), oMatrice(fel, 2 + (k % 5))]
        const cuSemne = fel === 'dominanta' ? cuSemneleLui(A, B) : transpusa(cuSemneleLui(transpusa(A), transpusa(B)))
        expect(are(fel, cuSemne)).toBe(true)
        expect(are(fel, plus(A, cuSemne)), `${fel}: ${JSON.stringify([A, cuSemne])}`).toBe(true)
      }
    const [A, B] = [[[1, 0], [5, 6]], [[1, 5], [0, 6]]]
    expect([are('dominanta', A), are('dominantaColoane', B), plus(A, B), inVreunFel(plus(A, B))]).toEqual([true, true, [[2, 5], [5, 12]], false])
    // condiția afirmației cere amândouă lucrurile: același fel, pe care perechea de mai sus nu îl are, și aceleași semne
    const a = tip.afirmatii.find((x) => x.operatie === 'suma' && x.are)!
    const { tine } = a.daca![0] as Exclude<Conditie, string>
    expect([tine(A, B), tine([[2, 1], [1, 2]], [[-3, 0], [0, -3]]), tine(a.exemplu!.A, a.exemplu!.B)]).toEqual([false, false, true])
  })

  it('la eliminare un element anume poate crește de mai multe ori, deci motivele vorbesc despre cel mai mare în modul', () => {
    // a_23 = 1 ajunge −19, iar cel mai mare element rămâne 100
    const A = [[100, 40, 40], [50, 100, 1], [0, 0, 10]]
    expect([are('dominanta', A), calculeaza('G', A)!.U![1]]).toEqual([true, [0, 80, -19]])
    for (const { motiv } of [...tip.afirmatii, ...tip.fapte]) expect(`${motiv.ro} ${motiv.en}`).not.toMatch(/(?<!\p{L})elementele (?:nu cresc|pot crește)|the entries (?:do not|can) grow/u)
  })

  it('pe linii, un multiplicator oricât de mare nu strică rezultatul, fără pivotare; pe o matrice care nu este dominantă poate, dar nu mereu', () => {
    const rezolva = (A: Matrice, b: number[]) => vec(ruleaza('S_G', { A, b }), 'x')
    const [A, B] = [[[2e-20, 1e-20], [1, 2]], [[1e-20, 1], [1, 1]]]
    expect([A, B].map((M) => are('dominanta', M))).toEqual([true, false])
    expect([A, B].map((M) => M[1][0] / M[0][0] > 1e19)).toEqual([true, true])
    for (const x of rezolva(A, [3e-20, 3])) expect(x).toBeCloseTo(1, 12)
    // elementul (2, 2) al lui B ajunge de la 1 la −10²⁰; pentru b = (1, 2) soluția este foarte aproape de (1, 1), pentru b = (1, 1) este chiar (0, 1)
    expect([[1, 2], [1, 1]].map((b) => rezolva(B, b))).toEqual([[0, 1], [0, 1]])
    expect(peVector(B, [0, 1])).toEqual([1, 1])
    const { ro, en } = tip.afirmatii.find((a) => a.operatie === 'G' && a.nuAre?.factor === 'L')!.motiv
    expect([ro.includes('mare poate strica rezultatul'), en.includes('multiplier can harm the result')]).toEqual([true, true])
  })

  it('QR pe linii: o a doua coloană mai lungă și aproape paralelă cu prima nu dă întotdeauna un r_12 mai mare', () => {
    const A = [[80, 70], [60, 72]]
    const R = calculeaza('qr', A)!.R!
    expect([are('dominanta', A), Math.hypot(70, 72) > 100, R[0][0], R[0][1]]).toEqual([true, true, 100, expect.closeTo(99.2, 9)])
    const { ro, en } = tip.afirmatii.find((a) => a.operatie === 'qr' && a.din === 'dominanta')!.motiv
    expect([ro.includes('poate da un r_12'), en.includes('can give an r_12')]).toEqual([true, true])
  })

  it('un exemplu în care dominanța se pierde nu o are în niciun fel; la LDLᵀ și la Cholesky, L o are mereu pe coloane', () => {
    for (const a of tip.afirmatii) {
      if (!a.nuAre) continue
      const M = a.exemplu.rezultat[a.nuAre.factor ?? 'X']!
      const simetrica = a.operatie === 'ldlt' || a.operatie === 'cholesky'
      expect(felurile.map((fel) => are(fel, M)), `${a.operatie}, ${a.din}`).toEqual([false, simetrica])
    }
  })

  it('inversa: la ordinul 2 trece în felul celălalt, la ordinul 3 în exemple nu este în niciun fel', () => {
    for (const [fel, altul] of [felurile, [...felurile].reverse()]) for (let k = 0; k < 100; k++) expect(are(altul, calculeaza('inversa', oMatrice(fel, 2))!.X!)).toBe(true)
    const exemple = tip.afirmatii.filter((a) => a.operatie === 'inversa' && a.nuAre).map((a) => (a.exemplu as { rezultat: { X: Matrice } }).rezultat.X)
    expect(exemple.map(inVreunFel)).toEqual([false, false])
  })

  it('convergența poate fi mai rapidă decât spune q: la matricea din motiv, după două iterații eroarea este 0', () => {
    const fapt = tip.fapte.find((f) => f.ce === 'sistem' && f.din === 'dominanta')!
    for (const l of LIMBI) {
      const [, scrisa, q] = fapt.motiv[l].match(/A = \[([^\]]+)\] q (?:este|is) (\d+\/\d+)/)!
      const A = scrisa.split('; ').map((x) => x.split(' ').map(Number))
      expect([are('dominanta', A), `${Math.abs(A[1][0])}/${Math.abs(A[1][1])}`]).toEqual([true, q])
      for (const metoda of ['jacobi', 'gs'] as const) {
        const M = matriceIteratie(A, metoda)
        expect(ori(M, M).flat().every((x) => x === 0), metoda).toBe(true)
      }
    }
  })

  it('pe coloane, cea mai mare eroare poate crește la un pas Jacobi; pe linii, nu', () => {
    const maxim = (x: number[]) => Math.max(...x.map(Math.abs))
    const A = [[2, 3], [1, 4]]
    expect([are('dominantaColoane', A), peVector(matriceIteratie(A, 'jacobi'), [0, 1])]).toEqual([true, [-1.5, 0]])
    for (let k = 0; k < 100; k++) {
      const B = oMatrice('dominanta', 4)
      const e = [1, -1, 1, 1]
      for (const metoda of ['jacobi', 'gs'] as const) expect(maxim(peVector(matriceIteratie(B, metoda), e))).toBeLessThan(1)
    }
  })

  it('ecuația −u\'\' + u = f dă o matrice dominantă la orice ordin; fără termenul u, doar la ordinele 1 și 2, dar mereu pozitiv definită', () => {
    const cu = (d: number, n: number): Matrice => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? d : Math.abs(i - j) === 1 ? -1 : 0)))
    for (let n = 1; n <= 7; n++) expect([are('dominanta', cu(2 + 1 / 64, n)), are('dominanta', cu(2, n)), are('spd', cu(2, n))], `n = ${n}`).toEqual([true, n < 3, true])
    for (const [l, cuvinte] of [['ro', 'cel puțin trei necunoscute'], ['en', 'at least three unknowns']] as const) expect(tip.rost[l]).toContain(cuvinte)
    // coeficientul mare trebuie să fie pe diagonală: în fiecare ecuație a lui [3 1; 3 1], 3 > 1, iar matricea este singulară
    expect([are('dominanta', [[3, 1], [3, 1]]), are('nesingulara', [[3, 1], [3, 1]])]).toEqual([false, false])
  })

  it('I − cE este dominantă pe coloane când E are suma 1 pe fiecare coloană și 0 < c < 1', () => {
    for (let k = 0; k < 100; k++) {
      const n = 1 + (k % 6)
      const M = Array.from({ length: n }, () => Array.from({ length: n }, () => Math.floor(rnd() * 5)))
      M.forEach((l, j) => (l[j] += 1))
      const suma = transpusa(M).map((c) => c.reduce((s, x) => s + x, 0))
      const c = (1 + Math.floor(rnd() * 99)) / 100
      expect(are('dominantaColoane', M.map((l, i) => l.map((x, j) => (i === j ? 1 : 0) - (c * x) / suma[j]))), JSON.stringify([M, c])).toBe(true)
    }
  })

  it('exemplele: 3/2, o scalare care aduce dominanța, una pozitiv definită care nu este dominantă', () => {
    expect(calculeaza('G', [[2, 1], [3, 4]])!.L![1][0]).toBe(3 / 2)
    const cuNumere = (d: number[], A: Matrice, peLinii: boolean) => (peLinii ? ori(d.map((x, i) => d.map((_, j) => (i === j ? x : 0))), A) : ori(A, d.map((x, i) => d.map((_, j) => (i === j ? x : 0)))))
    const [AD, DA] = [[[2, 3], [3, 12]], [[2, 3], [3, 12]]]
    expect([are('dominanta', AD), are('dominanta', cuNumere([1, 1 / 3], AD, false))]).toEqual([false, true])
    expect([are('dominantaColoane', DA), are('dominantaColoane', cuNumere([1, 1 / 3], DA, true))]).toEqual([false, true])
    expect([are('spd', [[1, 2], [2, 5]]), inVreunFel([[1, 2], [2, 5]])]).toEqual([true, false])
  })
})

// Ce spune pagina Hessenberg și nu vede testul comun: rândurile celor zece operații, pe pagină și pe fel, costul unui
// sistem față de rulările lui GPPb, Gb și UTRIS, câte zerouri sunt sigur, o inversă fără niciun 0 și un pas QR făcut cu
// rotații, fără a forma Q, cu flopii numărați.
import { describe, expect, it } from 'vitest'
import { algoritm } from '../src/biblioteca'
import { are, oricare } from '../src/natura'
import { randOperatie } from '../src/tipuri'
import { OPERATII, type Matrice, type OperatieTip } from '../src/tipuri/_forma'
import { calculeaza } from '../src/tipuri/_operatii'
import tip from '../src/tipuri/hessenberg'
import { banda, generator, ruleaza, superioara } from './ajutor'
import { LIMBI } from './nume-naturi'
import { costDupa, formulaCade, valoare } from './pagina-tip'

const RANDURI: Record<'ro' | 'en', Record<string, Record<OperatieTip, string>>> = {
  ro: {
    pagina: {
      transpusa: 'trece în felul celălalt',
      suma: 'depinde | nu se păstrează la H + W, cu W inferior Hessenberg, dacă H este superior Hessenberg',
      produs: 'depinde | se păstrează la HU și UH, cu U superior triunghiulară, dacă H este superior Hessenberg; la HL și LH, cu L inferior triunghiulară, dacă H este inferior Hessenberg',
      inversa: 'nu se păstrează | când se poate face: H nesingulară',
      G: 'se păstrează | când se poate face: H cu submatricele lider nesingulare | se poate opri',
      GPP: 'nu se păstrează | pentru H nesingulară',
      ldlt: 'se păstrează | când se poate face: H simetrică, cu submatricele lider nesingulare',
      cholesky: 'se păstrează | când se poate face: H simetrică și pozitiv definită',
      qr: 'depinde | se păstrează dacă H este superior Hessenberg | pentru H nesingulară',
      pasQR: 'depinde | se păstrează dacă H este superior Hessenberg | pentru H nesingulară',
    },
    hessenberg: {
      transpusa: 'trece în felul celălalt',
      suma: 'depinde | nu se păstrează la H + W, cu W inferior Hessenberg',
      produs: 'depinde | se păstrează la HU și UH, cu U superior triunghiulară',
      inversa: 'nu se păstrează | când se poate face: H nesingulară',
      G: 'se păstrează | când se poate face: H cu submatricele lider nesingulare | se poate opri',
      GPP: 'nu se păstrează | pentru H nesingulară',
      ldlt: 'se păstrează | când se poate face: H simetrică, cu submatricele lider nesingulare',
      cholesky: 'se păstrează | când se poate face: H simetrică și pozitiv definită',
      qr: 'se păstrează | pentru H nesingulară',
      pasQR: 'se păstrează | pentru H nesingulară',
    },
    hessenbergInf: {
      transpusa: 'trece în felul celălalt',
      suma: 'depinde | nu se păstrează la H + W, cu W superior Hessenberg',
      produs: 'depinde | se păstrează la HL și LH, cu L inferior triunghiulară',
      inversa: 'nu se păstrează | când se poate face: H nesingulară',
      G: 'se păstrează | când se poate face: H cu submatricele lider nesingulare | se poate opri',
      GPP: 'nu se păstrează | pentru H nesingulară',
      ldlt: 'se păstrează | când se poate face: H simetrică, cu submatricele lider nesingulare',
      cholesky: 'se păstrează | când se poate face: H simetrică și pozitiv definită',
      qr: 'nu se păstrează | pentru H nesingulară',
      pasQR: 'nu se păstrează | pentru H nesingulară',
    },
  },
  en: {
    pagina: {
      transpusa: 'changes to the other kind',
      suma: 'depends | is not kept for H + W, with W lower Hessenberg, if H is upper Hessenberg',
      produs: 'depends | is kept for HU and UH, with U upper triangular, if H is upper Hessenberg; for HL and LH, with L lower triangular, if H is lower Hessenberg',
      inversa: 'is not kept | when it can be done: H nonsingular',
      G: 'is kept | when it can be done: H with nonsingular leading submatrices | can stop',
      GPP: 'is not kept | for H nonsingular',
      ldlt: 'is kept | when it can be done: H symmetric, with nonsingular leading submatrices',
      cholesky: 'is kept | when it can be done: H symmetric and positive definite',
      qr: 'depends | is kept if H is upper Hessenberg | for H nonsingular',
      pasQR: 'depends | is kept if H is upper Hessenberg | for H nonsingular',
    },
    hessenberg: {
      transpusa: 'changes to the other kind',
      suma: 'depends | is not kept for H + W, with W lower Hessenberg',
      produs: 'depends | is kept for HU and UH, with U upper triangular',
      inversa: 'is not kept | when it can be done: H nonsingular',
      G: 'is kept | when it can be done: H with nonsingular leading submatrices | can stop',
      GPP: 'is not kept | for H nonsingular',
      ldlt: 'is kept | when it can be done: H symmetric, with nonsingular leading submatrices',
      cholesky: 'is kept | when it can be done: H symmetric and positive definite',
      qr: 'is kept | for H nonsingular',
      pasQR: 'is kept | for H nonsingular',
    },
    hessenbergInf: {
      transpusa: 'changes to the other kind',
      suma: 'depends | is not kept for H + W, with W upper Hessenberg',
      produs: 'depends | is kept for HL and LH, with L lower triangular',
      inversa: 'is not kept | when it can be done: H nonsingular',
      G: 'is kept | when it can be done: H with nonsingular leading submatrices | can stop',
      GPP: 'is not kept | for H nonsingular',
      ldlt: 'is kept | when it can be done: H symmetric, with nonsingular leading submatrices',
      cholesky: 'is kept | when it can be done: H symmetric and positive definite',
      qr: 'is not kept | for H nonsingular',
      pasQR: 'is not kept | for H nonsingular',
    },
  },
}
describe.each(LIMBI)('se păstrează tipul? rândurile celor zece operații, %s', (l) => {
  it.each(Object.keys(RANDURI[l]))('%s', (fel) => {
    const rand = (o: OperatieTip) => {
      const r = randOperatie(tip, o, fel === 'pagina' ? undefined : fel)
      return [r.raspuns, ...r.conditii, r.nota].flatMap((x) => x?.[l] ?? []).join(' | ')
    }
    expect(Object.fromEntries((Object.keys(OPERATII) as OperatieTip[]).map((o) => [o, rand(o)]))).toEqual(RANDURI[l][fel])
  })
})

const fapt = (cuvinte: string) => tip.fapte.find((f) => f.text.ro.includes(cuvinte))!

it.each(LIMBI)('câte zerouri sunt sigur: câte poziții stau sub prima subdiagonală, %s', (l) => {
  const scris = fapt('spre jumătate').text[l].match(/(?:cel puțin|at least) (.+?) zero/u)![1]
  for (const n of [1, 2, 3, 6, 9]) {
    const pozitii = Array.from({ length: n * n }, (_, k) => Math.floor(k / n) - (k % n)).filter((d) => d > 1).length
    expect(new Function('n', `return 0 + ${scris.replace(/−/gu, '-').replace(/\)\(/gu, ') * (')}`)(n), `${scris}, n = ${n}`).toBe(pozitii)
  }
})

it.each([2, 3, 5, 9])('n = %i: un sistem costă cât scrie, iar Gb face la fel de mulți flopi ca GPPb', (n) => {
  const [A, b] = [banda(n, 1, n - 1, generator(n)), Array(n).fill(1)]
  const [gppb, gb] = ['GPPb', 'Gb'].map((id) => ruleaza(id, { A, r: 1, q: n - 1 }).flopi)
  const utris = ruleaza('UTRIS', { U: superioara(A, false), b }).flopi
  // în Ly = Pb, cu 1 pe diagonală și un multiplicator pe coloană, sunt 2 flopi pentru fiecare dintre ele
  const inainte = 2 * (n - 1)
  for (const l of LIMBI) {
    const scris = (dupa: string) => valoare(costDupa(fapt('algoritmul GPPb').text[l], dupa, l), n)
    expect([gppb, gb]).toEqual([scris('q = n − 1'), scris('q = n − 1')])
    expect([gppb + inainte + utris, inainte, utris]).toEqual([scris('Hx = b'), scris('Ly = Pb'), scris('UTRIS')])
  }
})

it('inversa poate avea toate elementele nenule, cum arată exemplul', () => {
  const plina = tip.afirmatii.find((a) => a.operatie === 'inversa' && a.seFace)!
  for (const l of LIMBI) expect(plina.text[l]).toMatch(/toate elementele nenule|all its entries nonzero/)
  expect(calculeaza('inversa', plina.exemplu!.A)!.X!.flat()).not.toContain(0)
})

// Matricele generate nu ajung aproape de margine, deci pe ele ar trece și una mai mică, 2M. Pe aceasta, cu 1 pe diagonală și
// pe ultima coloană și −1 sub diagonală, marginea kM este atinsă pe fiecare linie, la orice ordin.
it('marginea kM a lui U, la pivotare parțială, este atinsă la orice ordin', () => {
  const marginea = tip.afirmatii.find((a) => a.operatie === 'GPP' && a.formula?.includes('\\le'))!
  const H = (n: number): Matrice => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j || j === n - 1 ? 1 : i === j + 1 ? -1 : 0)))
  expect((marginea.exemplu as { A: Matrice }).A).toEqual(H(3))
  for (const n of [1, 3, 5, 8]) {
    expect(calculeaza('GPP', H(n))!.U!.map((l) => l[n - 1])).toEqual(Array.from({ length: n }, (_, k) => k + 1))
    expect(formulaCade(tip, { ...marginea, valori: () => [H(n)] }, [{ n, cate: 1, samanta: 1 }])).toBeNull()
  }
})

// Un pas QR pe loc: n − 1 rotații la stânga, apoi aceleași, transpuse, la dreapta. 6 flopi pentru fiecare pereche de
// elemente; calculul lui c și s nu se numără.
const pasCuRotatii = (H: Matrice): { X: Matrice; flopi: number } => {
  const [X, n] = [H.map((l) => [...l]), H.length]
  let flopi = 0
  const roteste = (a: number, b: number, c: number, s: number): [number, number] => ((flopi += 6), [c * a + s * b, -s * a + c * b])
  const unghiuri = Array.from({ length: n - 1 }, (_, k) => {
    const r = Math.hypot(X[k][k], X[k + 1][k])
    const [c, s] = [X[k][k] / r, X[k + 1][k] / r]
    for (let j = k; j < n; j++) [X[k][j], X[k + 1][j]] = roteste(X[k][j], X[k + 1][j], c, s)
    return [c, s]
  })
  unghiuri.forEach(([c, s], k) => {
    for (let i = 0; i <= k + 1; i++) [X[i][k], X[i][k + 1]] = roteste(X[i][k], X[i][k + 1], c, s)
  })
  return { X, flopi }
}
it('un pas QR cu rotații dă matricea RQ, până la semne, în ≈ 6n² flopi', () => {
  const rnd = generator(5)
  for (let k = 0; k < 60; k++) {
    const H = oricare('hessenberg', [2 + (k % 5), 2 + (k % 5)], rnd) as Matrice
    if (!are('nesingulara', H)) continue
    const [{ X }, da] = [pasCuRotatii(H), calculeaza('pasQR', H)!]
    X.forEach((l, i) => l.forEach((x, j) => expect(Math.abs(x)).toBeCloseTo(Math.abs(da.X![i][j]), 8)))
  }
  const { flopi } = pasCuRotatii(banda(200, 1, 199, rnd))
  for (const l of LIMBI) expect(flopi / valoare(costDupa(fapt('Un pas QR pe').text[l], 'H = QR', l), 200)).toBeCloseTo(1, 1)
})

it('factorul R al unei matrice pline costă ≈ 4n³/3 flopi, ca la algoritmul QR', () => {
  const qr = algoritm('QR')!.estimare({ forme: { A: [500, 500] }, scalari: {}, iteratii: 0 })
  for (const l of LIMBI) expect(valoare(costDupa(fapt('Un pas QR pe').text[l], l === 'ro' ? 'factorul R' : 'factor R', l), 500) / qr).toBeCloseTo(1, 1)
})

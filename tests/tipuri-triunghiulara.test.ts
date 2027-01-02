// Ce spune pagina triunghiulară și nu vede testul comun: rândurile celor zece operații, pe pagină și pe fel, costurile
// numărate pe LTRIS și UTRIS, câte elemente pot fi nenule, numărul de condiționare al celei cu −1 deasupra diagonalei,
// celălalt produs din exemple, și ce spun motivele despre când se pierde felul.
import { describe, expect, it } from 'vitest'
import { are, oricare } from '../src/natura'
import { algoritmiiTipului, randOperatie } from '../src/tipuri'
import { OPERATII, type Matrice, type OperatieTip } from '../src/tipuri/_forma'
import { calculeaza } from '../src/tipuri/_operatii'
import tip from '../src/tipuri/triunghiulara'
import { generator, inferioara, dominanta, ori, ruleaza, superioara } from './ajutor'
import { LIMBI } from './nume-naturi'
import { costDupa, valoare } from './pagina-tip'

// la o operație fără afirmații, doar răspunsul
const RANDURI: Record<'ro' | 'en', Record<string, Record<OperatieTip, string>>> = {
  ro: {
    pagina: {
      transpusa: 'trece în felul celălalt',
      suma: 'depinde | nu se păstrează dacă fiecare dintre T și S este triunghiulară unitate; la T + W, cu W superior triunghiulară, dacă T este inferior triunghiulară',
      produs: 'depinde | nu se păstrează la TW și WT, cu W superior triunghiulară, dacă T este inferior triunghiulară; la TW și WT, cu W inferior triunghiulară, dacă T este superior triunghiulară',
      inversa: 'se păstrează | când se poate face: T nesingulară',
      G: 'se păstrează | când se poate face: T cu submatricele lider nesingulare',
      GPP: 'depinde | se păstrează dacă T este superior triunghiulară și nesingulară',
      ldlt: 'fără enunț',
      cholesky: 'fără enunț',
      qr: 'depinde | se păstrează dacă T este superior triunghiulară și nesingulară',
      pasQR: 'depinde | se păstrează dacă T este superior triunghiulară și nesingulară',
    },
    inferior: {
      transpusa: 'trece în felul celălalt',
      suma: 'depinde | nu se păstrează la T + W, cu W superior triunghiulară',
      produs: 'depinde | nu se păstrează la TW și WT, cu W superior triunghiulară',
      inversa: 'se păstrează | când se poate face: T nesingulară',
      G: 'se păstrează | când se poate face: T cu submatricele lider nesingulare',
      GPP: 'nu se păstrează | pentru T nesingulară',
      ldlt: 'fără enunț',
      cholesky: 'fără enunț',
      qr: 'nu se păstrează | pentru T nesingulară',
      pasQR: 'nu se păstrează | pentru T nesingulară',
    },
    superior: {
      transpusa: 'trece în felul celălalt',
      suma: 'depinde | nu se păstrează la T + W, cu W inferior triunghiulară',
      produs: 'depinde | nu se păstrează la TW și WT, cu W inferior triunghiulară',
      inversa: 'se păstrează | când se poate face: T nesingulară',
      G: 'se păstrează | când se poate face: T cu submatricele lider nesingulare',
      GPP: 'se păstrează | pentru T nesingulară',
      ldlt: 'fără enunț',
      cholesky: 'fără enunț',
      qr: 'se păstrează | pentru T nesingulară',
      pasQR: 'se păstrează | pentru T nesingulară',
    },
    triunghiularaUnitate: {
      transpusa: 'se păstrează',
      suma: 'nu se păstrează',
      produs: 'se păstrează | dacă T și S au zerourile de aceeași parte a diagonalei',
      inversa: 'se păstrează',
      G: 'se păstrează',
      GPP: 'nu se păstrează | dacă sub diagonală T are elemente nenule',
      ldlt: 'fără enunț',
      cholesky: 'fără enunț',
      qr: 'nu se păstrează | dacă sub diagonală T are elemente nenule',
      pasQR: 'nu se păstrează | dacă sub diagonală T are elemente nenule',
    },
  },
  en: {
    pagina: {
      transpusa: 'changes to the other kind',
      suma: 'depends | is not kept if each of T and S is unit triangular; for T + W, with W upper triangular, if T is lower triangular',
      produs: 'depends | is not kept for TW and WT, with W upper triangular, if T is lower triangular; for TW and WT, with W lower triangular, if T is upper triangular',
      inversa: 'is kept | when it can be done: T nonsingular',
      G: 'is kept | when it can be done: T with nonsingular leading submatrices',
      GPP: 'depends | is kept if T is upper triangular and nonsingular',
      ldlt: 'no statement',
      cholesky: 'no statement',
      qr: 'depends | is kept if T is upper triangular and nonsingular',
      pasQR: 'depends | is kept if T is upper triangular and nonsingular',
    },
    inferior: {
      transpusa: 'changes to the other kind',
      suma: 'depends | is not kept for T + W, with W upper triangular',
      produs: 'depends | is not kept for TW and WT, with W upper triangular',
      inversa: 'is kept | when it can be done: T nonsingular',
      G: 'is kept | when it can be done: T with nonsingular leading submatrices',
      GPP: 'is not kept | for T nonsingular',
      ldlt: 'no statement',
      cholesky: 'no statement',
      qr: 'is not kept | for T nonsingular',
      pasQR: 'is not kept | for T nonsingular',
    },
    superior: {
      transpusa: 'changes to the other kind',
      suma: 'depends | is not kept for T + W, with W lower triangular',
      produs: 'depends | is not kept for TW and WT, with W lower triangular',
      inversa: 'is kept | when it can be done: T nonsingular',
      G: 'is kept | when it can be done: T with nonsingular leading submatrices',
      GPP: 'is kept | for T nonsingular',
      ldlt: 'no statement',
      cholesky: 'no statement',
      qr: 'is kept | for T nonsingular',
      pasQR: 'is kept | for T nonsingular',
    },
    triunghiularaUnitate: {
      transpusa: 'is kept',
      suma: 'is not kept',
      produs: 'is kept | if T and S have their zeros on the same side of the diagonal',
      inversa: 'is kept',
      G: 'is kept',
      GPP: 'is not kept | if below the diagonal T has nonzero entries',
      ldlt: 'no statement',
      cholesky: 'no statement',
      qr: 'is not kept | if below the diagonal T has nonzero entries',
      pasQR: 'is not kept | if below the diagonal T has nonzero entries',
    },
  },
}
describe.each(LIMBI)('se păstrează tipul? rândurile celor zece operații, %s', (l) => {
  it.each(Object.keys(RANDURI[l]))('%s', (fel) => {
    const rand = (o: OperatieTip) => {
      const r = randOperatie(tip, o, fel === 'pagina' ? undefined : fel)
      return [r.raspuns, ...(r.afirmatii.length ? r.conditii : []), r.nota].flatMap((x) => x?.[l] ?? []).join(' | ')
    }
    expect(Object.fromEntries((Object.keys(OPERATII) as OperatieTip[]).map((o) => [o, rand(o)]))).toEqual(RANDURI[l][fel])
  })
})

const fapt = (cuvinte: string) => tip.fapte.find((f) => f.text.ro.includes(cuvinte))!
const generate = (id: string, daca = 'nesingulara'): Matrice[] => {
  const rnd = generator(11)
  return Array.from({ length: 400 }, (_, k) => oricare(id, [2 + (k % 4), 2 + (k % 4)], rnd) as Matrice).filter((A) => are(daca, A))
}

it.each([1, 2, 5, 9])('n = %i: costurile scrise după algoritmi sunt cele numărate la rulare', (n) => {
  const [F, b] = [dominanta(n, generator(n)), Array(n).fill(1)]
  const [ltris, utris] = [ruleaza('LTRIS', { L: inferioara(F, false), b }).flopi, ruleaza('UTRIS', { U: superioara(F, false), b }).flopi]
  for (const l of LIMBI) {
    const scris = valoare(costDupa(fapt('algoritmul LTRIS').text[l], 'Tx = b', l), n)
    expect([ltris, utris]).toEqual([scris, scris])
    // fără cele n împărțiri
    expect(valoare(costDupa(fapt('nicio împărțire').text[l], 'Tx = b', l), n)).toBe(ltris - n)
  }
})

it('n(n + 1)/2 și n(n − 1)/2 sunt câte poziții stau de o parte a diagonalei, cu ea și fără ea', () => {
  for (const l of LIMBI) expect(fapt('n(n + 1)/2').text[l]).toMatch(/n\(n \+ 1\)\/2.*n\(n − 1\)\/2/)
  for (const n of [1, 2, 3, 7]) {
    const pozitii = Array.from({ length: n * n }, (_, k) => [Math.floor(k / n), k % n])
    expect(pozitii.filter(([i, j]) => i >= j).length).toBe((n * (n + 1)) / 2)
    expect(pozitii.filter(([i, j]) => i > j).length).toBe((n * (n - 1)) / 2)
  }
})

it.each(LIMBI)('1 pe diagonală și −1 deasupra ei: colțul inversei și numărul de condiționare sunt cele scrise, %s', (l) => {
  const puteri = [...fapt('bine condiționată').text[l].matchAll(/(n · )?2([ⁿ⁻¹²³]+)/gu)]
  expect(puteri.map((m) => !!m[1])).toEqual([false, true])
  const [colt, conditionare] = puteri.map(([, n, e]) => (k: number) => (n ? k : 1) * 2 ** new Function('n', `return ${[...e].map((c) => 'n-123'['ⁿ⁻¹²³'.indexOf(c)]).join('')}`)(k))
  const norma = (A: Matrice) => Math.max(...A.map((r) => r.reduce((s, x) => s + Math.abs(x), 0)))
  for (const n of [2, 3, 5, 9]) {
    const T = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : i < j ? -1 : 0)))
    const X = calculeaza('inversa', T)!.X!
    expect([X[0][n - 1], norma(T) * norma(X)], `n = ${n}`).toEqual([colt(n), conditionare(n)])
  }
})

it('exemplele cu TW spun în cuvinte și produsul WT', () => {
  for (const { exemplu } of tip.afirmatii.filter((a) => a.cu && a.operatie === 'produs')) {
    const { A, B, text } = exemplu as { A: Matrice; B: Matrice; text: Record<'ro' | 'en', string> }
    for (const l of LIMBI) expect(text[l]).toContain(`WT = [${ori(B, A).map((r) => r.join(' ')).join('; ')}]`)
  }
})

describe('când se pierde felul, cum spun motivele', () => {
  it('pivotare parțială, inferior triunghiulară: U este diagonală exact când nu se schimbă nicio linie', () => {
    for (const T of generate('inferior')) {
      const { P, U } = calculeaza('GPP', T)!
      expect(are('diagonala', U!)).toBe(are('diagonala', P!))
    }
  })
  it('QR, inferior triunghiulară: Q este inferior triunghiulară exact când T este diagonală', () => {
    for (const T of [...generate('inferior'), ...generate('diagonala')]) expect(are('inferior', calculeaza('qr', T)!.Q!)).toBe(are('diagonala', T))
  })
  it('o triunghiulară unitate fără elemente nenule sub diagonală rămâne unitate la pivotare parțială și la un pas QR', () => {
    for (const T of generate('triunghiularaUnitate').filter((A) => are('superior', A))) {
      expect(are('triunghiularaUnitate', calculeaza('GPP', T)!.U!)).toBe(true)
      expect(are('triunghiularaUnitate', calculeaza('pasQR', T)!.X!)).toBe(true)
    }
  })
})

it('un sistem se rezolvă prin substituție: nici textele, nici lista algoritmilor nu trimit la eliminarea pentru benzi', () => {
  expect(JSON.stringify(tip)).not.toMatch(/\bG(?:PP)?b\b/)
  for (const id of ['Gb', 'GPPb']) expect(algoritmiiTipului(tip).map((a) => a.id)).not.toContain(id)
})

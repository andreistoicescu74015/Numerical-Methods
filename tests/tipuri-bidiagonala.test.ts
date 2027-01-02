// Ce spune pagina bidiagonală și nu vede testul comun: rândurile celor zece operații, pe pagină și pe fel, costul unui
// sistem, numărat pe UTRISb și pe o substituție înainte, celălalt produs din exemplu și, la fel și pe pagina Hessenberg, a
// câta diagonală se umple la un produs.
import { describe, expect, it } from 'vitest'
import { latimiBanda } from '../src/naturi/_comun'
import { algoritmiiTipului, randOperatie } from '../src/tipuri'
import { OPERATII, type Matrice, type OperatieTip } from '../src/tipuri/_forma'
import tip from '../src/tipuri/bidiagonala'
import hessenberg from '../src/tipuri/hessenberg'
import { ori, ruleaza } from './ajutor'
import { LIMBI } from './nume-naturi'
import { costDupa, valoare } from './pagina-tip'

// la o operație fără afirmații, doar răspunsul
const RANDURI: Record<'ro' | 'en', Record<string, Record<OperatieTip, string>>> = {
  ro: {
    pagina: {
      transpusa: 'trece în felul celălalt',
      suma: 'depinde | nu se păstrează la B + W, cu W superior bidiagonală, dacă B este inferior bidiagonală',
      produs: 'depinde | se păstrează la BD și DB, cu D diagonală',
      inversa: 'nu se păstrează | când se poate face: B nesingulară',
      G: 'se păstrează | când se poate face: B cu submatricele lider nesingulare',
      GPP: 'depinde | se păstrează dacă B este superior bidiagonală | pentru B nesingulară',
      ldlt: 'fără enunț',
      cholesky: 'fără enunț',
      qr: 'depinde | se păstrează dacă B este superior bidiagonală | pentru B nesingulară',
      pasQR: 'depinde | se păstrează dacă B este superior bidiagonală | pentru B nesingulară',
    },
    bidiagonalaInf: {
      transpusa: 'trece în felul celălalt',
      suma: 'depinde | nu se păstrează la B + W, cu W superior bidiagonală',
      produs: 'depinde | se păstrează la BD și DB, cu D diagonală',
      inversa: 'nu se păstrează | când se poate face: B nesingulară',
      G: 'se păstrează | când se poate face: B cu submatricele lider nesingulare',
      GPP: 'nu se păstrează | pentru B nesingulară',
      ldlt: 'fără enunț',
      cholesky: 'fără enunț',
      qr: 'nu se păstrează | pentru B nesingulară',
      pasQR: 'nu se păstrează | pentru B nesingulară',
    },
    bidiagonalaSup: {
      transpusa: 'trece în felul celălalt',
      suma: 'depinde | nu se păstrează la B + W, cu W inferior bidiagonală',
      produs: 'depinde | se păstrează la BD și DB, cu D diagonală',
      inversa: 'nu se păstrează | când se poate face: B nesingulară',
      G: 'se păstrează | când se poate face: B cu submatricele lider nesingulare',
      GPP: 'se păstrează | pentru B nesingulară',
      ldlt: 'fără enunț',
      cholesky: 'fără enunț',
      qr: 'se păstrează | pentru B nesingulară',
      pasQR: 'se păstrează | pentru B nesingulară',
    },
  },
  en: {
    pagina: {
      transpusa: 'changes to the other kind',
      suma: 'depends | is not kept for B + W, with W upper bidiagonal, if B is lower bidiagonal',
      produs: 'depends | is kept for BD and DB, with D diagonal',
      inversa: 'is not kept | when it can be done: B nonsingular',
      G: 'is kept | when it can be done: B with nonsingular leading submatrices',
      GPP: 'depends | is kept if B is upper bidiagonal | for B nonsingular',
      ldlt: 'no statement',
      cholesky: 'no statement',
      qr: 'depends | is kept if B is upper bidiagonal | for B nonsingular',
      pasQR: 'depends | is kept if B is upper bidiagonal | for B nonsingular',
    },
    bidiagonalaInf: {
      transpusa: 'changes to the other kind',
      suma: 'depends | is not kept for B + W, with W upper bidiagonal',
      produs: 'depends | is kept for BD and DB, with D diagonal',
      inversa: 'is not kept | when it can be done: B nonsingular',
      G: 'is kept | when it can be done: B with nonsingular leading submatrices',
      GPP: 'is not kept | for B nonsingular',
      ldlt: 'no statement',
      cholesky: 'no statement',
      qr: 'is not kept | for B nonsingular',
      pasQR: 'is not kept | for B nonsingular',
    },
    bidiagonalaSup: {
      transpusa: 'changes to the other kind',
      suma: 'depends | is not kept for B + W, with W lower bidiagonal',
      produs: 'depends | is kept for BD and DB, with D diagonal',
      inversa: 'is not kept | when it can be done: B nonsingular',
      G: 'is kept | when it can be done: B with nonsingular leading submatrices',
      GPP: 'is kept | for B nonsingular',
      ldlt: 'no statement',
      cholesky: 'no statement',
      qr: 'is kept | for B nonsingular',
      pasQR: 'is kept | for B nonsingular',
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
// 4 pe diagonală și 1 sub ea sau deasupra ei
const B = (n: number, sub: boolean): Matrice => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 4 : (sub ? i - j : j - i) === 1 ? 1 : 0)))
// Bx = g cu B inferior bidiagonală, cu flopii numărați; termenul liber este suma pe linii, deci soluția este (1, ..., 1)
const inainte = (n: number): number => {
  const [M, x] = [B(n, true), [] as number[]]
  let flopi = 0
  const cere = (f: number, y: number) => ((flopi += f), y)
  for (let i = 0; i < n; i++) x[i] = cere(1, (i ? cere(2, 5 - M[i][i - 1] * x[i - 1]) : 4) / M[i][i])
  for (const e of x) expect(e).toBeCloseTo(1, 12)
  return flopi
}

it.each([1, 2, 5, 9])('n = %i: un sistem costă cât scrie, în amândouă felurile, iar LTRIS face n²', (n) => {
  const utrisb = ruleaza('UTRISb', { U: B(n, false), b: Array(n).fill(1), q: Math.min(1, n - 1) }).flopi
  const plina = ruleaza('LTRIS', { L: B(n, true), b: Array(n).fill(1) }).flopi
  for (const l of LIMBI) {
    const scris = (dupa: string) => valoare(costDupa(fapt('algoritmul este UTRISb').text[l], dupa, l), n)
    expect([utrisb, inainte(n)]).toEqual([scris('Bx = g'), scris('Bx = g')])
    expect(plina).toBe(scris(l === 'ro' ? 'față de' : 'against'))
  }
})

// "A doua subdiagonală se poate umple": a câta este, în text și în motiv, se vede pe rezultatul exemplului.
describe.each([['bidiagonala', tip], ['hessenberg', hessenberg]] as const)('%s: la un produs se umple chiar diagonala numită', (_, pagina) => {
  const A_CATA = { ro: ['prima', 'a doua', 'a treia'], en: ['first', 'second', 'third'] }
  const TIPAR = { ro: /(prima|a doua|a treia) (sub|supra)diagonală/giu, en: /(first|second|third) (sub|super)diagonal/giu }
  it.each(LIMBI)('%s', (l) => {
    const produse = pagina.afirmatii.flatMap((a) => (a.operatie === 'produs' && a.nuAre ? [a] : []))
    expect(produse.length).toBe(2)
    for (const { text, motiv, exemplu } of produse) {
      const [jos, sus] = latimiBanda(exemplu.rezultat.X!)
      const spuse = [text, motiv].map((t) => [...t[l].matchAll(TIPAR[l])].map(([, a, parte]) => [A_CATA[l].indexOf(a.toLowerCase()) + 1, parte === 'sub' ? jos : sus]))
      expect(spuse.map((x) => x.length), text[l]).toEqual([1, 1])
      for (const [[spusa, aflata]] of spuse) expect(spusa, text[l]).toBe(aflata)
    }
  })
})

it('exemplul cu BW spune în cuvinte și produsul WB', () => {
  const { A, B: W, text } = tip.afirmatii.find((a) => a.cu?.litera === 'W' && a.operatie === 'produs')!.exemplu as { A: Matrice; B: Matrice; text: Record<'ro' | 'en', string> }
  for (const l of LIMBI) expect(text[l]).toContain(`WB = [${ori(W, A).map((r) => r.join(' ')).join('; ')}]`)
})

it('un sistem se rezolvă prin substituție: nici textele, nici lista algoritmilor nu trimit la eliminarea pentru benzi', () => {
  expect(JSON.stringify(tip)).not.toMatch(/\bG(?:PP)?b\b/)
  for (const id of ['Gb', 'GPPb']) expect(algoritmiiTipului(tip).map((a) => a.id)).not.toContain(id)
})

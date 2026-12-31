// Scrierea numerelor și a numelor în formulele pasului: un număr scris cu o putere a lui 10 lângă un
// exponent, o împărțire sau un produs și literele grecești.
import katex from 'katex'
import { describe, expect, it } from 'vitest'
import { algoritm } from '../src/biblioteca'
import { ecuatia } from '../src/ecuatie'
import { urma, type Intrari, type Optiuni } from '../src/motor/interpretor'
import { fmt, numeLatex } from '../src/motor/latex'
import { parseaza } from '../src/motor/parser'
import { matriceDin, vectorDin } from '../src/motor/valori'

const deseneaza = (tex: string) => katex.renderToString(tex, { throwOnError: true, trust: true, strict: false })
const pasi = (sursa: string, intrari: Intrari, optiuni?: Optiuni) => urma(parseaza(sursa), intrari, optiuni).pasi.filter((p) => p.fel !== 'final')
const formula = (sursa: string, intrari: Intrari, optiuni?: Optiuni) => {
  const f = pasi(sursa, intrari, optiuni).at(-1)!.formula!
  expect(() => deseneaza(f), f).not.toThrow()
  return f
}

describe('un număr scris cu o putere a lui 10', () => {
  it('ridicat la pătrat se desenează: CHOL pe [4 2e-7; 2e-7 3]', () => {
    const rez = urma(parseaza(algoritm('CHOL')!.sursa), { A: [[4, 2e-7], [2e-7, 3]] }, { culori: true })
    expect(rez.final).toBe('gata')
    const formule = rez.pasi.flatMap((p) => [p.formula ?? [], p.intrebare ?? []].flat())
    for (const f of formule) expect(() => deseneaza(f), f).not.toThrow()
    expect(formule.some((f) => f.includes('3 - \\left(1 \\cdot 10^{-7}\\right)^{2}'))).toBe(true)
  })

  it('stă în paranteză ca împărțitor, ca factor și sub un exponent, nu ca deîmpărțit sau termen', () => {
    const x = [2e-7, 3]
    expect(formula('y ← x_2 / x_1', { x })).toBe('y \\leftarrow x_{2} / x_{1} = 3 / \\left(2 \\cdot 10^{-7}\\right) = 15000000')
    expect(formula('y ← x_1 / x_2', { x })).toContain('= 2 \\cdot 10^{-7} / 3 =')
    expect(formula('y ← x_1 x_2', { x })).toContain('= \\left(2 \\cdot 10^{-7}\\right) \\cdot 3 =')
    expect(formula('y ← x_2 x_1', { x })).toContain('= 3 \\cdot \\left(2 \\cdot 10^{-7}\\right) =')
    expect(formula('y ← -x_1 x_2', { x })).toContain('= \\left(-2 \\cdot 10^{-7}\\right) \\cdot 3 =')
    expect(formula('s ← x_1\ny ← s^T', { x })).toContain('= \\left(2 \\cdot 10^{-7}\\right)^{T} =')
    // o singură pereche de paranteze la un număr negativ
    expect(formula('y ← x_2 x_1', { x: [-2e-7, 3] })).toContain('= 3 \\cdot \\left(-2 \\cdot 10^{-7}\\right) =')
    // un număr din pseudocod, în amândouă părțile formulei
    expect(formula('y ← x_2 / 2e-7', { x })).toContain('x_{2} / \\left(2 \\cdot 10^{-7}\\right) = 3 / \\left(2 \\cdot 10^{-7}\\right) =')
    expect(formula('y ← x_2 - x_1', { x })).toContain('= 3 - 2 \\cdot 10^{-7} =')
    expect(formula('y ← Σ_{j=1}^{n} x_j^2', { x })).toContain('= (\\left(2 \\cdot 10^{-7}\\right)^{2} + 3^{2}) =')
  })

  it('transpusa unei transpuse și pătratul ei nu au doi exponenți', () => {
    expect(formula('y ← x^T^T', { x: [1, 2] })).toContain('\\left(x^{T}\\right)^{T}')
    expect(formula('s ← x_1\ny ← s^T^2', { x: [3] })).toContain('\\left(s^{T}\\right)^{2} = \\left(3^{T}\\right)^{2} = 9')
  })

  it('peste 10²¹ se scrie la fel, nu 1.5e+22', () => {
    expect(fmt(1.5e22)).toBe('1.5 \\cdot 10^{22}')
    expect(fmt(-1e21)).toBe('-1 \\cdot 10^{21}')
    expect(fmt(123456789012345680000)).toBe('123456789012345680000')
  })

  it('cu o putere pozitivă a lui 10, are aceleași paranteze', () => {
    const x = [1.5e22, 3]
    expect(formula('y ← x_2 / x_1', { x })).toContain('= 3 / \\left(1.5 \\cdot 10^{22}\\right) =')
    expect(formula('y ← x_1 x_2', { x })).toContain('= \\left(1.5 \\cdot 10^{22}\\right) \\cdot 3 =')
    expect(formula('y ← x_1^2', { x })).toContain('= \\left(1.5 \\cdot 10^{22}\\right)^{2} =')
    expect(ecuatia(matriceDin([[1.5e22]]), vectorDin([1]), vectorDin([3]), 'x', 1).verificare).toMatch(/^\(1\.5 \\cdot 10\^\{22\}\) \\cdot 3 = /)
  })

  it('și înainte de rotunjirea la t cifre', () => {
    const f = formula('y ← x_1 / 3', { x: [1e-7] }, { cifre: 3 })
    expect(f).toContain('= 3.333333333 \\cdot 10^{-8} \\;\\xrightarrow')
  })

  it('în ecuația din scenă, ca factor', () => {
    const A = matriceDin([[2e-7, -3]])
    expect(ecuatia(A, vectorDin([1]), vectorDin([4, 5e-7]), 'x', 1).verificare).toMatch(/^\(2 \\cdot 10\^\{-7\}\) \\cdot 4 - 3 \\cdot \(5 \\cdot 10\^\{-7\}\) = /)
    expect(ecuatia(A, vectorDin([1]), null, 'x', 1).tex).toBe('2 \\cdot 10^{-7}\\,x_{1} - 3\\,x_{2} = 1')
  })

  it('într-un mesaj este text, nu LaTeX', () => {
    expect(urma(parseaza('y ← √x_1'), { x: [-2e-7] }).eroareText).toBe('radical din număr negativ: -2e-7')
    expect(urma(parseaza('y ← √x_1'), { x: [-123456] }).eroareText).toBe('radical din număr negativ: -123456')
    expect(urma(parseaza('k ← 2e-7\ny ← x_{k}'), { x: [1] }).eroareText).toBe('indicele 2e-7 nu este întreg')
  })
})

describe('literele grecești', () => {
  // alfabetul, luat din Unicode: ς (sigma de la sfârșitul unui cuvânt) nu este o literă de formulă, iar între
  // Ρ și Σ este un loc liber
  const litere = (de: string, la: string) => Array.from({ length: la.codePointAt(0)! - de.codePointAt(0)! + 1 }, (_, k) => String.fromCodePoint(de.codePointAt(0)! + k)).filter((c) => /\p{L}/u.test(c) && c !== 'ς')
  const [mici, mari] = [litere('α', 'ω'), litere('Α', 'Ω')]
  // litera desenată, fără clase
  const desen = (tex: string) => deseneaza(tex).replace(/<annotation.*<\/annotation>/, '').replace(/<[^>]*>/g, '')

  it('toate cele 24, mici și mari, au comanda care desenează chiar litera lor', () => {
    expect([mici.length, mari.length]).toEqual([24, 24])
    const nume = [...mici, ...mari].filter((c) => c !== 'Σ')
    for (const c of nume) {
      expect(numeLatex(c), c).toMatch(/^\\[A-Za-z]+$/)
      expect(desen(numeLatex(c)), c).toBe(desen(c))
    }
    expect(new Set(nume.map(numeLatex)).size).toBe(47)
  })

  it('ca nume, etichete și elemente de tablou în pseudocod', () => {
    for (const c of [...mici, ...mari].filter((x) => x !== 'Σ')) {
      expect(formula(`${c} ← 2\ny ← ${c} x_1`, { x: [3] })).toBe(`y \\leftarrow ${numeLatex(c)}\\,x_{1} = 2 \\cdot 3 = 6`)
      expect(formula(`x_1 ← ${c}_1 = x_1 / 2`, { x: [4] })).toContain(`= ${numeLatex(c)}_{1} = `.slice(2))
    }
    // Σ este semnul sumei: nu poate fi un nume
    expect(() => parseaza('Σ ← 2')).toThrow()
  })
})

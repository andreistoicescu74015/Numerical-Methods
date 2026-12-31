// Opțiunea `numar` a lui `urma`: cu `latexFractie`, formulele pasului scriu fracții acolo unde le scrie
// grila, iar restul urmei rămâne același.
import katex from 'katex'
import { describe, expect, it } from 'vitest'
import { BIBLIOTECA, algoritm } from '../src/biblioteca'
import { bucatiFormula, rupturi } from '../src/componente/Formula'
import { ecuatia } from '../src/ecuatie'
import { fractie, latexFractie, scrieFractie } from '../src/fractie'
import { stareLa, urma, type Intrari, type Optiuni, type Pas } from '../src/motor/interpretor'
import { fmt } from '../src/motor/latex'
import { parseaza } from '../src/motor/parser'
import { citeste, matriceDin, vectorDin } from '../src/motor/valori'

const cuFractii: Optiuni = { numar: latexFractie }
const exemplu = (id: string): Intrari => Object.fromEntries(algoritm(id)!.intrari.map((i) => [i.nume, i.exemplu]))
const formule = (sursa: string, intrari: Intrari, optiuni = cuFractii) => urma(parseaza(sursa), intrari, optiuni).pasi.flatMap((p) => p.formula ?? [])
const formula = (sursa: string, intrari: Intrari, optiuni = cuFractii) => urma(parseaza(sursa), intrari, optiuni).pasi.filter((p) => p.fel !== 'final').at(-1)!.formula!

describe('scrierea unei valori', () => {
  it('\\tfrac unde celula scrie p/q, cu semnul în față; altfel zecimal, ca în formule', () => {
    expect([1 / 3, -11 / 3, 0.5, 2, 0, 1.9999999999999996].map(latexFractie)).toEqual(['\\tfrac{1}{3}', '-\\tfrac{11}{3}', '\\tfrac{1}{2}', '2', '0', '2'])
    for (const x of [0.005, Math.SQRT2, 1000 / 3, 0.3333, 1.5e-9, -4.440892098500626e-16, 1234567, NaN, Infinity, -Infinity]) expect(latexFractie(x), String(x)).toBe(fmt(x))
  })
})

describe('formulele cu fracții', () => {
  it('G pe [3 1 2; 1 4 1; 2 1 5]: fiecare formulă, de la μ_21 la u_33', () => {
    const A = [[3, 1, 2], [1, 4, 1], [2, 1, 5]]
    const valori = (o?: Optiuni) => urma(parseaza(algoritm('G')!.sursa), { A }, o).pasi.filter((p) => p.fel === 'atrib').map((p) => p.formula!.split(' = ').slice(-2).join(' = '))
    expect(valori(cuFractii)).toEqual([
      '1 / 3 = \\tfrac{1}{3}',
      '2 / 3 = \\tfrac{2}{3}',
      '4 - \\tfrac{1}{3} \\cdot 1 = \\tfrac{11}{3}',
      '1 - \\tfrac{2}{3} \\cdot 1 = \\tfrac{1}{3}',
      '1 - \\tfrac{1}{3} \\cdot 2 = \\tfrac{1}{3}',
      '5 - \\tfrac{2}{3} \\cdot 2 = \\tfrac{11}{3}',
      '\\tfrac{1}{3} / \\tfrac{11}{3} = \\tfrac{1}{11}',
      '\\tfrac{11}{3} - \\tfrac{1}{11} \\cdot \\tfrac{1}{3} = \\tfrac{40}{11}',
    ])
    expect(valori().slice(0, 3)).toEqual(['1 / 3 = 0.3333', '2 / 3 = 0.6667', '4 - 0.3333 \\cdot 1 = 3.667'])
  })

  // fiecare celulă citită sau scrisă la un pas de calcul: fracție în formulă dacă și numai dacă este fracție în grilă
  const caInGrila = (id: string, intrari: Intrari) => {
    const rez = urma(parseaza(algoritm(id)!.sursa), intrari, cuFractii)
    let fractii = 0
    const zecimale = new Set<string>()
    rez.pasi.forEach((p, k) => {
      if (p.fel !== 'atrib' && p.fel !== 'schimb') return
      const inainte = stareLa(rez, k - 1)
      const valori = [...p.celule.filter((c) => c.rol !== 'scris').map((c) => citeste(inainte[c.nume], c.i, c.j)), ...p.scrieri.map((w) => w.nou)]
      for (const x of valori) {
        const [celula, inFormula] = [scrieFractie(x), latexFractie(x)]
        expect(p.formula, `${id}, pasul ${k + 1}: ${x}`).toContain(inFormula.replace(/^-/, ''))
        expect(inFormula.includes('\\tfrac'), String(x)).toBe(celula.includes('/'))
        if (celula.includes('/')) fractii++
      }
      // un număr zecimal din formulă este o valoare care nu este fracție cu termeni mici
      for (const [z] of p.formula!.matchAll(/\d+\.\d+/g)) {
        expect([...valori, ...p.scrieri.map((w) => w.vechi)].some((x) => fractie(x) === null && fmt(Math.abs(x)) === z), `${id}, pasul ${k + 1}: ${z}`).toBe(true)
        zecimale.add(z)
      }
    })
    return { fractii, zecimale: [...zecimale] }
  }

  it('GPP și LU pe exemplele de pe slide și pe [3 1 2; 1 4 1; 2 1 5]: fracții exact unde le scrie grila', () => {
    // 0.01, 0.005 = 1/200 și 0.995 = 199/200 rămân zecimale: numitorul lor trece de 99
    const gpp = caInGrila('GPP', exemplu('GPP'))
    expect(gpp.fractii).toBeGreaterThan(0)
    expect(gpp.zecimale).toEqual(['0.01', '0.005', '0.995', '1.245'])
    // pe exemplul de pe slide, L și U ale lui Crout sunt întregi
    expect(caInGrila('LU', exemplu('LU'))).toEqual({ fractii: 0, zecimale: [] })
    for (const id of ['GPP', 'LU']) {
      const r = caInGrila(id, { A: [[3, 1, 2], [1, 4, 1], [2, 1, 5]] })
      expect(r.fractii, id).toBeGreaterThan(5)
      expect(r.zecimale, id).toEqual([])
    }
  })

  it('și pe blocuri: coloana de multiplicatori a lui G, dintr-o dată', () => {
    const A = [[3, 1, 2], [1, 4, 1], [2, 1, 5]]
    expect(formula('pentru k = 1 : 1\n    A(k+1:n, k) ← A(k+1:n, k) / a_kk', { A })).toMatch(/ = \\begin\{bmatrix\} 1 \\\\ 2 \\end\{bmatrix\} \/ 3 = \\begin\{bmatrix\} \\tfrac\{1\}\{3\} \\\\\[0\.4em\] \\tfrac\{2\}\{3\} \\end\{bmatrix\}$/)
    // blocul citit este și el în fracții
    expect(formula('y ← 3 A(2:3, 1)', { A: [[1], [1 / 3], [2 / 3]] })).toContain('= 3 \\cdot \\begin{bmatrix} \\tfrac{1}{3} \\\\[0.4em] \\tfrac{2}{3} \\end{bmatrix} = \\begin{bmatrix} 1 \\\\ 2 \\end{bmatrix}')
  })

  it('interschimbarea, argmax, sumele, vectorii și numerele din pseudocod', () => {
    const x = [1 / 3, 0.5]
    expect(formula('x_1 ↔ x_2', { x })).toBe('x_{1} \\leftrightarrow x_{2}: \\; \\tfrac{1}{3} \\leftrightarrow \\tfrac{1}{2}')
    expect(formula('k ← argmax_{i=1:2} |x_i|', { x })).toBe('k \\leftarrow \\operatorname{argmax}_{i=1:2} \\left|x_{i}\\right| = \\operatorname{argmax}\\{\\tfrac{1}{3},\\, \\tfrac{1}{2}\\} = 2')
    expect(formula('s ← Σ_{j=1}^{2} x_j', { x: [1 / 3, -0.5] })).toContain(' = (\\tfrac{1}{3} + \\left(-\\tfrac{1}{2}\\right)) = -\\tfrac{1}{6}')
    expect(formula('y ← 2 x', { x })).toContain('= 2 \\cdot \\begin{bmatrix} \\tfrac{1}{3} \\\\[0.4em] \\tfrac{1}{2} \\end{bmatrix} = \\begin{bmatrix} \\tfrac{2}{3} \\\\[0.4em] 1 \\end{bmatrix}')
    // fără fracții, rândurile rămân cum erau
    expect(formula('y ← 2 x', { x: [1, 2] })).toContain('\\begin{bmatrix} 2 \\\\ 4 \\end{bmatrix}')
    // partea simbolică rămâne cum este scrisă în pseudocod, iar o valoare dată direct nu cere un calcul
    expect(formula('y ← 0.5 x_1', { x })).toBe('y \\leftarrow 0.5 \\cdot x_{1} = \\tfrac{1}{2} \\cdot \\tfrac{1}{3} = \\tfrac{1}{6}')
    const [copie] = urma(parseaza('h ← 0.5'), {}, cuFractii).pasi
    expect([copie.formula, copie.intrebare]).toEqual(['h \\leftarrow 0.5 = \\tfrac{1}{2}', undefined])
    // la o împărțire la zero, calculul oprit
    expect(urma(parseaza('y ← x_1 / (x_2 - x_2)'), { x }, cuFractii).pasi.at(-1)!.formula).toContain(' = \\tfrac{1}{3} / \\left(\\tfrac{1}{2} - \\tfrac{1}{2}\\right)')
  })

  it('o fracție stă în paranteză sub un exponent, dar nu într-un produs sau într-o împărțire', () => {
    const x = [1 / 3, -2 / 3]
    expect(formula('y ← x_1^2', { x })).toContain('= \\left(\\tfrac{1}{3}\\right)^{2} = \\tfrac{1}{9}')
    expect(formula('y ← x_2^2', { x })).toContain('= \\left(-\\tfrac{2}{3}\\right)^{2} = \\tfrac{4}{9}')
    expect(formula('s ← x_1\ny ← s^T', { x })).toContain('= \\left(\\tfrac{1}{3}\\right)^{T} = \\tfrac{1}{3}')
    expect(formula('y ← x_1 / x_2', { x })).toContain('= \\tfrac{1}{3} / \\left(-\\tfrac{2}{3}\\right) = -\\tfrac{1}{2}')
    expect(formula('y ← x_1 x_1', { x })).toContain('= \\tfrac{1}{3} \\cdot \\tfrac{1}{3} = \\tfrac{1}{9}')
  })

  it('cu t cifre, formulele rămân zecimale: ele arată rotunjirea', () => {
    const intrari = { A: [[3, 1], [1, 0.5]] }
    const cu3 = formule(algoritm('G')!.sursa, intrari, { cifre: 3 })
    expect(formule(algoritm('G')!.sursa, intrari, { cifre: 3, ...cuFractii })).toEqual(cu3)
    expect(cu3.join()).toContain('0.5')
  })

  it('ecuația din scenă, cu aceeași scriere', () => {
    const [A, b] = [matriceDin([[1 / 3, -0.5]]), vectorDin([1 / 6])]
    expect(ecuatia(A, b, null, 'x', 1, undefined, latexFractie).tex).toBe('\\tfrac{1}{3}\\,x_{1} - \\tfrac{1}{2}\\,x_{2} = \\tfrac{1}{6}')
    expect(ecuatia(A, b, vectorDin([0.25, -1 / 6]), 'x', 1, undefined, latexFractie).verificare).toBe('\\tfrac{1}{3} \\cdot \\tfrac{1}{4} - \\tfrac{1}{2} \\cdot (-\\tfrac{1}{6}) = \\tfrac{1}{6}')
    expect(ecuatia(A, b, vectorDin([1, 0]), 'x', 1, undefined, latexFractie).verificare).toBe('\\tfrac{1}{3} \\cdot 1 - \\tfrac{1}{2} \\cdot 0 = \\tfrac{1}{3} \\ne \\tfrac{1}{6}')
  })

  it('ecuația care nu este satisfăcută spune ≠ când cele două părți sunt scrise diferit, și ≈ când sunt scrise la fel', () => {
    const [A, x] = [matriceDin([[1 / 3]]), vectorDin([1])]
    // cu patru cifre amândouă ar fi 0.3333, dar aici se citesc 1/3 și 0.3333
    expect(ecuatia(A, vectorDin([0.33333]), x, 'x', 1).verificare).toBe('0.3333 \\cdot 1 \\approx 0.3333')
    expect(ecuatia(A, vectorDin([0.33333]), x, 'x', 1, undefined, latexFractie).verificare).toBe('\\tfrac{1}{3} \\cdot 1 = \\tfrac{1}{3} \\ne 0.3333')
    expect(ecuatia(matriceDin([[0.123456]]), vectorDin([0.123457]), x, 'x', 1, undefined, latexFractie).verificare).toBe('0.1235 \\cdot 1 \\approx 0.1235')
  })
})

describe('pe exemplele fiecărui algoritm', () => {
  for (const alg of BIBLIOTECA)
    it(`${alg.id}: doar formulele se schimbă, iar KaTeX le desenează pe toate`, () => {
      const program = parseaza(alg.sursa)
      const fara = ({ formula: _f, intrebare, ...p }: Pas) => ({ ...p, intreaba: !!intrebare })
      for (const intrari of [exemplu(alg.id), ...(alg.contraexemple ?? []).map((c) => c.valori)]) {
        const zecimal = urma(program, intrari, { culori: true })
        const rez = urma(program, intrari, { culori: true, ...cuFractii })
        expect(rez.pasi.map(fara)).toEqual(zecimal.pasi.map(fara))
        expect({ ...rez, pasi: [] }).toEqual({ ...zecimal, pasi: [] })
        for (const f of new Set(rez.pasi.flatMap((p) => [p.formula ?? [], p.intrebare ?? []].flat())))
          for (const tex of [f, ...bucatiFormula(f).map(rupturi)]) expect(() => katex.renderToString(tex, { throwOnError: true, trust: true, strict: false }), tex).not.toThrow()
      }
    })
})

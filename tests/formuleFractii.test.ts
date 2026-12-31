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
import { egalitati } from './citesteFormula'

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
    // un număr din pseudocod rămâne cum este scris acolo
    expect(formula('y ← 0.5 x_1', { x })).toBe('y \\leftarrow 0.5 \\cdot x_{1} = 0.5 \\cdot \\tfrac{1}{3} = \\tfrac{1}{6}')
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

describe('"=" doar între numere egale așa cum sunt scrise, altfel "≈"', () => {
  it('un rest de rotunjire, un rezultat cu patru cifre, un radical, un număr care doar pare întreg', () => {
    // în dublă precizie, -0.4 - 1/3 · (-1.2) dă -5.6e-17, nu 0
    expect(formula('y ← x_1 - x_2 x_3', { x: [-0.4, 1 / 3, -1.2] })).toContain(' = -\\tfrac{2}{5} - \\tfrac{1}{3} \\cdot \\left(-\\tfrac{6}{5}\\right) \\approx -5.551 \\cdot 10^{-17}')
    expect(formula('y ← x_1 / x_2', { x: [1 / 3, 100] })).toContain(' = \\tfrac{1}{3} / 100 \\approx 0.003333')
    expect(formula('y ← x_1 / x_2', { x: [1, 200] })).toContain(' = 1 / 200 = 0.005')
    expect(formula('y ← x_1 - 13 x_2', { x: [5, 5 / 13 + 1e-5] })).toContain(' = 5 - 13 \\cdot 0.3846 \\approx -0.00013')
    expect(formula('y ← x_1 - x_2 x_3', { x: [5, 5 / 13, 13.00016] })).toContain(' = 5 - \\tfrac{5}{13} \\cdot 13 \\approx -0.00006154')
    expect(formula('y ← ‖x‖', { x: [1, 1] })).toContain('\\right\\| \\approx 1.414')
    expect(formula('y ← ‖x‖', { x: [3 / 7, 4 / 7] })).toContain('\\right\\| = \\tfrac{5}{7}')
    expect(formula('y ← ‖x‖^2', { x: [1, 0.5] })).toContain('^{2} = \\tfrac{5}{4}')
    // câtul a două norme care nu sunt raționale: √125 / √125, 0 / √5, √8 / √2, dar √5 / √2 nu este o fracție
    const cat = (x: number[], z: number[]) => formula('e ← ‖x‖ / ‖z‖', { x, z }).split('\\right\\| ').at(-1)
    expect([cat([-5, -10], [5, 10]), cat([0, 0], [-2, 1]), cat([2, 2], [1, 1]), cat([1, 2], [1, 1])]).toEqual(['= 1', '= 0', '= 2', '\\approx 1.581'])
    expect(formula('e ← (‖x‖ / ‖z‖)^2', { x: [1, 2], z: [1, 1] })).toContain('^{2} = \\tfrac{5}{2}')
    expect(formula('e ← √x_1 / √x_2', { x: [2, 18] })).toContain(' = \\tfrac{1}{3}')
    expect(formula('y ← x_1^{-2}', { x: [1.5] })).toContain('^{-2} = \\tfrac{4}{9}')
    // 1 se pierde: 1 - 10²⁰ se rotunjește la -10²⁰
    expect(formula('y ← x_1 - x_2', { x: [1, 1e20] })).toContain(' = 1 - 100000000000000000000 \\approx -100000000000000000000')
    // fără opțiune, scrierea zecimală de azi
    expect(formula('y ← ‖x‖', { x: [1, 1] }, {})).toContain('\\right\\| = 1.414')
  })

  it('se judecă pe valorile de dinainte de scriere, și pe termenii fiecărei sume', () => {
    expect(formula('x ← x / 3', { x: [1, 2] })).toContain('/ 3 = \\begin{bmatrix} \\tfrac{1}{3} \\\\[0.4em] \\tfrac{2}{3} \\end{bmatrix}')
    expect(formula('y ← 1 - Σ_{j=1}^{n} x_j^2', { x: [0.5, 1 / 3] })).toContain(' = \\tfrac{23}{36}')
    // 0.5 + 0.7071 dă chiar 1.2071, iar de trei ori 0.7071 dă 2.1213, nu 2.121
    expect(formula('y ← 1 - Σ_{j=1}^{n} x_j', { x: [0.5, Math.SQRT1_2] })).toContain(' = -0.2071')
    expect(formula('y ← Σ_{j=1}^{n} x_j', { x: [Math.SQRT1_2, Math.SQRT1_2, Math.SQRT1_2] })).toContain(' \\approx 2.121')
    expect(formula('y ← max_{i=1:n} |x_i|', { x: [-0.5, 1 / 3] })).toContain(' = \\tfrac{1}{2}')
    expect(formula('y ← max_{i=1:n} |x_i|', { x: [-0.5, Math.SQRT2] })).toContain('\\operatorname{max}\\{\\tfrac{1}{2},\\, 1.414\\} = 1.414')
    expect(formula('m ← linii(A)', { A: [[Math.SQRT2], [1]] })).toContain(' = 2')
    expect(formula('B ← A^T A', { A: [[0.5, 1], [0, 1 / 3]] })).toContain(' = \\begin{bmatrix} \\tfrac{1}{4} & \\tfrac{1}{2} \\\\[0.4em] \\tfrac{1}{2} & \\tfrac{10}{9} \\end{bmatrix}')
  })

  it('un număr din pseudocod se scrie cu toate cifrele lui și fără rezultat, și fără opțiune', () => {
    for (const o of [{}, cuFractii]) {
      expect(formula('h ← 0.015625', {}, o)).toBe('h \\leftarrow 0.015625')
      expect(formula('h ← 0.3333333333333', {}, o)).toBe('h \\leftarrow 0.3333333333333')
      expect(formula('h ← -0.5', {}, o)).toBe('h \\leftarrow -0.5')
      expect(urma(parseaza('h ← 0.5'), {}, o).pasi[0].intrebare).toBeUndefined()
    }
    expect(formula('y ← 0.015625 x_1', { x: [2] })).toBe('y \\leftarrow 0.015625 \\cdot x_{1} = 0.015625 \\cdot 2 = \\tfrac{1}{32}')
    // rezultatul se citește 1/3, dar numărul dat nu este 1/3
    expect(formula('y ← 0.3333333333333 x_1', { x: [1] })).toContain(' \\approx \\tfrac{1}{3}')
  })

  it('și în ecuația din scenă', () => {
    const ec = (a: number[], b: number, x: number[]) => ecuatia(matriceDin([a]), vectorDin([b]), vectorDin(x), 'x', 1, undefined, latexFractie)
    // satisfăcută până la 1e-9, dar b nu este 1/3
    expect(ec([1 / 3, 1], 1 / 3 + 1e-10, [1, 0])).toMatchObject({ satisfacuta: true, verificare: '\\tfrac{1}{3} \\cdot 1 + 1 \\cdot 0 \\approx 0.3333' })
    expect(ec([1 / 3], 1, [Math.SQRT2]).verificare).toBe('\\tfrac{1}{3} \\cdot 1.414 \\approx 0.4714 \\ne 1')
    expect(ecuatia(matriceDin([[1 / 3]]), vectorDin([1]), vectorDin([Math.SQRT2]), 'x', 1).verificare).toBe('0.3333 \\cdot 1.414 = 0.4714 \\ne 1')
  })

  it('pe exemplele și contraexemplele bibliotecii, nicio egalitate falsă și niciun "≈" între părți egale', () => {
    const cate = { '=': 0, '≈': 0 }
    const gresite: string[] = []
    // `strict`: nici "≈" între părți egale; la ecuație, 1 · 1 ≈ 1 spune că ea nu este satisfăcută până la capăt
    const vezi = (unde: string, tex: string, strict: boolean) => {
      for (const e of egalitati(tex)) {
        cate[e.semn]++
        if (e.semn === '=' ? !e.egale : strict && e.egale) gresite.push(`${unde}: ${e.tex}`)
      }
    }
    for (const alg of BIBLIOTECA)
      for (const intrari of [exemplu(alg.id), ...(alg.contraexemple ?? []).map((c) => c.valori)]) {
        const rez = urma(parseaza(alg.sursa), intrari, cuFractii)
        for (const p of rez.pasi) if (p.fel === 'atrib') vezi(alg.id, p.formula!, true)
        const e = alg.ecuatie
        const [A, b, x] = e ? [rez.stare[e.A], rez.stare[e.b], rez.stare[e.x]] : []
        if (e && A?.tip === 'matrice' && b?.tip === 'vector' && x?.tip === 'vector')
          for (let i = 1; i <= Math.min(A.m, b.n); i++) vezi(alg.id, (ecuatia(A, b, x, e.x, i, e.triunghi, latexFractie).verificare ?? '').split(' \\ne ')[0], false)
      }
    expect(gresite.slice(0, 5)).toEqual([])
    expect(cate['=']).toBeGreaterThan(1000)
    expect(cate['≈']).toBeGreaterThan(1000)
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

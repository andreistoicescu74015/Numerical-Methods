// Cititorul de formule al paginilor de tip: ce este adevărat trece, ce este fals cade și spune unde.
import { describe, expect, it } from 'vitest'
import type { Semn } from '../src/tipuri/_forma'
import { calculeaza, determinant } from '../src/tipuri/_operatii'
import { citeste, incearcaFormula } from './calcul-latex'

const T = [[2, 1, 0, 0], [4, 3, 1, 0], [0, 3, 4, 5], [0, 0, 1, 7]]
const S = [[1, 2, 0, 0], [3, 1, 4, 0], [0, 1, 5, 1], [0, 0, 2, 2]]
const litere: Record<string, Semn> = { T, S, ...calculeaza('G', T)!, D: [[3, 0, 0, 0], [0, 5, 0, 0], [0, 0, 7, 0], [0, 0, 0, 2]], x: [[1], [-2], [0], [3]], d: (k) => (k ? determinant(T.slice(0, k).map((l) => l.slice(0, k))) : 1), '\\lambda': 3 }
const cade = (tex: string, alte = {}) => citeste(tex).map((f) => incearcaFormula(f, 4, { ...litere, ...alte })).find((r) => r.cade !== null)?.cade ?? null
const incercari = (tex: string) => citeste(tex).map((f) => incearcaFormula(f, 4, litere).incercari)

describe('calculul unei formule LaTeX', () => {
  it.each([
    'l_{k+1,k} = \\frac{t_{k+1,k}}{u_{kk}} \\quad (k = 1 : n - 1)',
    'u_{11} = t_{11}, \\qquad u_{k,k+1} = t_{k,k+1}, \\quad u_{k+1,k+1} = t_{k+1,k+1} - l_{k+1,k}\\, t_{k,k+1} \\quad (k = 1 : n - 1)',
    '(TS)_{ij} = \\sum_{k=1}^{n} t_{ik}\\, s_{kj}, \\qquad |i - j| \\le |i - k| + |k - j| \\le 2 \\quad (t_{ik}\\, s_{kj} \\ne 0)',
    '(DT)_{ij} = d_i\\, t_{ij}, \\qquad (TD)_{ij} = t_{ij}\\, d_j',
    '(T^{-1})_{1n} = (-1)^{n+1}\\, \\frac{t_{12}\\, t_{23} \\cdots t_{n-1,n}}{\\det T}',
    '\\det T^{[k]} = u_{11}\\, u_{22} \\cdots u_{kk}',
    'T = L U, \\qquad (LU)^T = U^T L^T, \\qquad T T^{-1} = I_n',
    'x^T x = x_1^2 + x_2^2 + x_3^2 + x_n^2, \\qquad \\|x\\|_2^2 = \\sum_{i} x_i^2, \\qquad x_1 + x_2 = -1',
    '\\det(T^{[2]} - \\lambda I^{[2]}) = (t_{11} - \\lambda)(t_{22} - \\lambda) - t_{12}\\, t_{21}, \\qquad \\det T^{[0]} = 1',
    '\\min(i, j) + \\max(i, j) = i + j, \\qquad \\sqrt{(i - j)^2} = |i - j|',
    '|t_{ii}| + \\sum_{j \\ne i} |t_{ij}| = \\sum_{j=1}^{n} |t_{ij}|',
    '\\prod_{k=1}^{n} u_{kk} = \\det T, \\qquad t_{ij} = 0 \\quad (|i - j| > 1)',
  ])('ține: %s', (tex) => expect(cade(tex, tex.includes('_i\\, t_{ij}') ? { d: undefined } : {})).toBeNull())

  it.each([
    ['l_{k+1,k} = \\frac{u_{kk}}{t_{k+1,k}} \\quad (k = 1 : n - 1)', 'k = 1'],
    ['u_{k+1,k+1} = t_{k+1,k+1} + l_{k+1,k}\\, t_{k,k+1} \\quad (k = 1 : n - 1)', 'k = 1'],
    ['(TS)_{ij} = \\sum_{k=1}^{n} t_{ik}\\, s_{jk}', 'i = 1'],
    ['(T^{-1})_{1n} = (-1)^{n}\\, \\frac{t_{12}\\, t_{23} \\cdots t_{n-1,n}}{\\det T}', 'n = 4'],
    ['\\det T^{[k]} = u_{11}\\, u_{22} \\cdots u_{k+1,k+1} \\quad (k < n)', 'k = 3'],
    // fără domeniu, o poziție iese din matrice
    ['u_{k,k+1} = t_{k,k+1}', 'în afara matricei'],
    // ultima inegalitate ține doar pentru un termen nenul
    ['|i - j| \\le |i - k| + |k - j| \\le 2', 'i = 1, j = 1, k = 3'],
    ['t_{ij} = 0 \\quad (|i - j| \\ge 1)', 'i = 1, j = 2'],
  ])('cade: %s', (tex, unde) => expect(cade(tex)).toContain(unde))

  it('spune la câți indici s-a încercat, ca o formulă încercată niciodată să se vadă', () => {
    expect(incercari('t_{ij} = 0 \\quad (|i - j| > 1)')).toEqual([6])
    expect(incercari('t_{ij} = 0 \\quad (i > n)')).toEqual([0])
  })

  it('nu ghicește: o literă fără înțeles, o parte fără relație sau un semn necunoscut opresc testul', () => {
    expect(() => cade('w_{ij} = 0')).toThrow('"w_"')
    expect(() => cade('y = 0')).toThrow('"y"')
    expect(() => citeste('T S')).toThrow('fără relație')
    expect(() => citeste('T = \\begin{bmatrix} 1 \\end{bmatrix}')).toThrow('begin')
    expect(() => cade('t_{12} \\cdots t_{n,n} = 1')).toThrow('nu se continuă')
  })
})

// Încercarea unei afirmații despre un tip de matrice (src/tipuri/_operatii.ts) pe matrice care au doar definiția lui:
// ce este fals se infirmă, iar o operație imposibilă nu trece drept adevărată.
import { describe, expect, it } from 'vitest'
import { are, oricare } from '../src/natura'
import { OPERATII, type Afirmatie, type Matrice, type OperatieTip, type Text } from '../src/tipuri/_forma'
import { calculeaza, determinant, incearca, incearcaFapt, valoriProprii } from '../src/tipuri/_operatii'
import { cuSpectru, det, generator, maxim } from './ajutor'

const aproape = (A: Matrice, B: Matrice) => A.length === B.length && A.every((l, i) => l.length === B[i].length && l.every((x, j) => Math.abs(x - B[i][j]) <= 1e-9 * Math.max(1, maxim(B))))
const pagina = (...naturi: string[]) => ({ naturi })

describe('operațiile și încercarea unei afirmații', () => {
  const o = { n: 4, cate: 60, samanta: 1 }
  const text: Text = { ro: '', en: '' }
  const afirma = (operatie: OperatieTip, rest: object) => ({ operatie, text, motiv: text, ...rest }) as Afirmatie
  const cade = (naturi: string[], a: Afirmatie, alt = {}) => incearca(pagina(...naturi), a, { ...o, ...alt })

  it('factorizările refac matricea, iar o operație imposibilă dă null', () => {
    const rnd = generator(4)
    const ori = (...M: Matrice[]) => M.reduce((A, B) => calculeaza('produs', A, B)!.X!)
    const T = (A: Matrice) => calculeaza('transpusa', A)!.X!
    for (let k = 0; k < 30; k++) {
      const A = oricare('nesingulara', [5, 5], rnd) as Matrice
      const { P, L, U } = calculeaza('GPP', A)!
      expect(aproape(ori(P!, A), ori(L!, U!))).toBe(true)
      expect(aproape(ori(A, calculeaza('inversa', A)!.X!), T(ori(P!, T(P!))))).toBe(true)
      const { Q, R } = calculeaza('qr', A)!
      expect([aproape(ori(Q!, R!), A), are('ortogonala', Q!), R!.every((l, i) => l[i] > 0)]).toEqual([true, true, true])
      expect(aproape(calculeaza('pasQR', A)!.X!, ori(R!, Q!))).toBe(true)
      expect(determinant(A)).toBeCloseTo(det(A), 6)
      const S = oricare('spd', [5, 5], rnd) as Matrice
      const { L: C } = calculeaza('cholesky', S)!
      expect(aproape(ori(C!, T(C!)), S)).toBe(true)
      const G = oricare('lider', [5, 5], rnd) as Matrice
      const lu = calculeaza('G', G)!
      expect(aproape(ori(lu.L!, lu.U!), G)).toBe(true)
    }
    const singulara = [[1, 2], [2, 4]]
    expect([calculeaza('inversa', singulara), calculeaza('qr', singulara), calculeaza('pasQR', singulara), calculeaza('cholesky', singulara), calculeaza('G', [[0, 1], [1, 0]]), calculeaza('GPP', [[0, 1], [0, 2]])]).toEqual(Array(6).fill(null))
    expect([determinant([[0, 1], [1, 0]]), determinant([[0, 1], [0, 2]])]).toEqual([-1, 0])
  })

  it('valorile proprii ale unei simetrice ies cele puse', () => {
    const v = [-3, -1, 0.5, 2, 7]
    valoriProprii(cuSpectru(v, generator(8))).forEach((x, i) => expect(x).toBeCloseTo(v[i], 10))
  })

  it('infirmă ce este fals și spune pe ce matrice', () => {
    // un tipar care nu se păstrează
    const c = cade(['tridiagonala'], afirma('produs', { are: [{ natura: 'tridiagonala' }] }))!
    expect(are('tridiagonala', c.A) && are('tridiagonala', c.B!) && !are('tridiagonala', c.da!.X!)).toBe(true)
    // o lățime prea mică
    expect(cade(['tridiagonala'], afirma('GPP', { daca: ['nesingulara'], are: [{ factor: 'U', natura: 'banda', latimi: [0, 1] }] }))?.lipseste.factor).toBe('U')
    // o ipoteză uitată: rezultatul nu există (la GPP, abia când o coloană rămâne nulă, deci rar)
    for (const operatie of ['inversa', 'G', 'GPP', 'qr', 'cholesky'] as const) expect(cade(['tridiagonala'], afirma(operatie, { are: [{ factor: OPERATII[operatie][0], natura: 'oarecare' }] }), { cate: 1000 })?.da, operatie).toBeNull()
    // o afirmație care ține de alegerea semnelor: QR poate avea și r_kk < 0
    expect(cade(['permutare'], afirma('qr', { are: [{ factor: 'R', natura: 'permutare' }] }))).not.toBeNull()
    expect(cade(['permutare'], afirma('qr', { are: [{ factor: 'R', natura: 'diagonala' }, { factor: 'R', natura: 'ortogonala' }] }))).toBeNull()
  })

  it('ține seama de natura operandului, de al doilea operand și de lățimile benzii', () => {
    const transpusa = [{ din: 'inferior', natura: 'superior' }, { din: 'superior', natura: 'inferior' }]
    expect(cade(['inferior', 'superior'], afirma('transpusa', { are: transpusa }))).toBeNull()
    expect(cade(['inferior', 'superior'], afirma('transpusa', { are: [{ natura: 'superior' }] }))?.lipseste.natura).toBe('superior')
    // în oricare ordine, dacă nu alege una
    expect(cade(['hessenberg'], afirma('produs', { cu: 'superior', are: [{ natura: 'hessenberg' }] }))).toBeNull()
    // (AU)[k] = A[k] U[k], deci AU păstrează submatricele lider nesingulare când U are diagonala nenulă, iar UA nu
    const nenula = { text: { ro: 'U are diagonala nenulă', en: 'U has a nonzero diagonal' }, tine: (_: Matrice, U?: Matrice) => are('diagonalaNenula', U!) }
    const cuU = (doar?: 'AB' | 'BA', daca = [nenula]) => cade(['lider'], afirma('produs', { cu: 'superior', doar, daca, are: [{ natura: 'lider' }] }))
    expect(cuU('AB')).toBeNull()
    expect(cuU('AB', [])).not.toBeNull()
    expect(cuU('BA')).not.toBeNull()
    const c = cuU()!
    expect([are('superior', c.A), are('lider', c.B!)]).toEqual([true, true])
    const latimi = ([r, q]: number[], [s, p]: number[]) => [r + s, q + p]
    expect(cade(['banda'], afirma('produs', { are: [{ natura: 'banda', latimi }] }), { n: 6 })).toBeNull()
    expect(cade(['banda'], afirma('produs', { are: [{ natura: 'banda', latimi: (a: number[]) => a }] }), { n: 6 })).not.toBeNull()
  })

  it('pune împreună naturile cerute; o condiție fără natură își scrie operanzii, altfel oprește testul', () => {
    // simetrică și pozitiv definită și tridiagonală: L este bidiagonal, iar pe una oarecare nu
    const cholesky = (naturaL: string) => afirma('cholesky', { daca: ['spd'], are: [{ factor: 'L', natura: naturaL }] })
    expect(cade(['tridiagonala'], cholesky('bidiagonalaInf'))).toBeNull()
    expect(cade(['tridiagonala'], cholesky('diagonala'))).not.toBeNull()
    // la un produs, amândoi operanzii le au: două inferior triunghiulare cu 1 pe diagonală
    const unitate = { daca: ['triunghiularaUnitate'], are: [{ natura: 'inferior' }, { natura: 'triunghiularaUnitate' }] }
    expect(cade(['inferior'], afirma('produs', unitate))).toBeNull()
    const comuta = { text: { ro: 'AB = BA', en: 'AB = BA' }, tine: (A: Matrice, B?: Matrice) => aproape(calculeaza('produs', A, B!)!.X!, calculeaza('produs', B!, A)!.X!) }
    const simetric = { daca: [comuta], are: [{ natura: 'simetrica' }] }
    expect(() => cade(['simetrica'], afirma('produs', simetric))).toThrow('valori')
    const valori = (n: number, rnd: () => number) => {
      const A = oricare('simetrica', [n, n], rnd) as Matrice
      return [A, calculeaza('suma', calculeaza('produs', A, A)!.X!, A)!.X!]
    }
    expect(cade(['simetrica'], afirma('produs', { ...simetric, valori }))).toBeNull()
  })

  it('un fapt fals este infirmat', () => {
    const proba = (A: Matrice) => A.flat().filter((x) => x !== 0).length <= 2 * A.length
    expect(incearcaFapt(pagina('tridiagonala'), { ce: 'memorie', text, motiv: text, proba }, o)).not.toBeNull()
  })
})

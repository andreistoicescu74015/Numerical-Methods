// Verificările textelor unei pagini de tip prind greșelile obișnuite ale celui care o scrie, iar un text bun trece.
import { describe, expect, it } from 'vitest'
import type { Afirmatie, Fapt, TipMatrice } from '../src/tipuri/_forma'
import tridiagonala from '../src/tipuri/tridiagonala'
import { naturiNumite } from './nume-naturi'
import { costDupa, formulaCade, greseliLitere, greseliNaturi, greseliNumeProprii, greseliNumere, greseliOperatie, greseliTextului, ipotezaInPlus, numereSpuse, valoare } from './pagina-tip'

const T = (x: object = {}): TipMatrice => ({ ...tridiagonala, ...x })
const motiv = { ro: 'Motiv.', en: 'Reason.' }
const afirma = (operatie: Afirmatie['operatie'], ro: string, en: string, rest: object) => ({ operatie, text: { ro, en }, motiv, ...rest }) as Afirmatie
const fapt = (ro: string, en: string, rest: object = {}) => ({ ce: 'altul', text: { ro, en }, motiv, ...rest }) as Fapt
const U = [{ factor: 'U', natura: 'banda', latimi: [0, 2] }]
const DOUA = ['Dacă T este tridiagonală și nesingulară, U din PT = LU, cu pivotare parțială, are cel mult două diagonale nenule deasupra celei principale.', 'If T is tridiagonal and nonsingular, U of PT = LU, with partial pivoting, has at most two nonzero diagonals above the main one.'] as const
const gpp = (ro: string = DOUA[0], en: string = DOUA[1], rest: object = {}) => afirma('GPP', ro, en, { daca: ['nesingulara'], are: U, ...rest })
const toate = (s: Afirmatie | Fapt) => greseliTextului(T(), s).join('\n')

describe('textul față de ce se încearcă', () => {
  it('un text care spune tipul, ipoteza, operația și rezultatul trece', () => expect(toate(gpp())).toBe(''))

  it.each([
    ['nu numește tipul', DOUA.map((x) => x.replace('tridiagonală și ', '').replace('tridiagonal and ', '')), {}, 'nu numește tipul'],
    ['nu spune ipoteza', DOUA.map((x) => x.replace(' și nesingulară', '').replace(' and nonsingular', '')), {}, 'nu numește "nesingulara"'],
    ['spune jumătate din ipoteză', DOUA.map((x) => x.replace('nesingulară', 'pozitiv definită').replace('nonsingular', 'positive definite')), { daca: ['spd'] }, 'nu este spusă întreagă'],
    ['numește o natură neîncercată', DOUA.map((x) => x.replace('nenule', 'nenule și este ortogonală').replace('nonzero', 'orthogonal nonzero')), {}, 'numește "ortogonala"'],
    ['numește un factor neîncercat', DOUA.map((x) => x.replace('U din', 'L și U din').replace('U of', 'L and U of')), {}, 'numește factorul L'],
    ['vorbește despre altă operație', DOUA.map((x) => x.replace('PT = LU', 'inversa lui T').replace('PT = LU', 'the inverse of T')), {}, 'vorbește și despre "inversa"'],
    ['spune alt număr de diagonale', DOUA.map((x) => x.replace('două', 'trei').replace('two', 'three')), {}, 'numărul 3'],
    ['pune diagonalele de cealaltă parte', DOUA.map((x) => x.replace('deasupra celei principale', 'sub cea principală').replace('above', 'below')), {}, 'nu spune "deasupra"'],
    ['spune "în general" despre ceva ce ține mereu', DOUA.map((x) => x.replace('are cel', 'are, în general, cel').replace('has at', 'has, in general, at')), {}, '"în general"'],
    ['spune altceva în engleză', [DOUA[0], DOUA[1].replace('two', 'three')], {}, 'nu au aceleași simboluri'],
  ])('prinde un text care %s', (_, [ro, en], rest, mesaj) => expect(toate(gpp(ro, en, rest))).toContain(mesaj))

  it('o condiție fără natură se spune la literă; una de la un exemplu nu spune "niciodată"', () => {
    const comuta = { spus: { ro: 'TS = ST', en: 'TS = ST' }, tine: () => true }
    const produs = (ro: string, en: string) => greseliNaturi(T(), afirma('produs', ro, en, { daca: [comuta], are: [{ natura: 'tridiagonala' }] })).join()
    expect(produs('Dacă T și S sunt tridiagonale și TS = ST, produsul este tridiagonal.', 'If T and S are tridiagonal and TS = ST, the product is tridiagonal.')).toBe('')
    expect(produs('Dacă T și S sunt tridiagonale și comută, produsul este tridiagonal.', 'If T and S are tridiagonal and commute, the product is tridiagonal.')).toContain('la literă')
    const nu = afirma('produs', 'Produsul a două tridiagonale nu este niciodată tridiagonal.', 'The product of two tridiagonal ones is never tridiagonal.', { nuAre: { natura: 'tridiagonala' } })
    expect(greseliOperatie(nu).join()).toMatch(/"în general".*niciodată/s)
  })

  it('"diagonala nenulă" este o condiție care se spune, "o diagonală nenulă" ține de o bandă', () => {
    const naturi = (ro: string, en: string) => [naturiNumite(ro)('ro'), naturiNumite(en)('en')]
    expect(naturi('T are diagonala nenulă.', 'T has a nonzero diagonal.')).toEqual([['diagonalaNenula'], ['diagonalaNenula']])
    expect(naturi('T are toate elementele de pe diagonală nenule.', 'T has only nonzero diagonal entries.')).toEqual([['diagonalaNenula'], ['diagonalaNenula']])
    expect(naturi('T are cel mult o diagonală nenulă deasupra celei principale.', 'T has at most one nonzero diagonal above the main one.')).toEqual([['banda'], ['banda']])
    const nespusa = afirma('transpusa', 'Transpusa unei tridiagonale are aceeași diagonală.', 'The transpose of a tridiagonal one has the same diagonal.', { daca: ['diagonalaNenula'], are: [{ natura: 'tridiagonala' }] })
    expect(greseliNaturi(T(), nespusa).join()).toMatch(/ro: textul nu numește "diagonalaNenula".*en: textul nu numește "diagonalaNenula"/s)
  })
})

describe('numerele', () => {
  it('citește expresiile în n și numerele de lângă o unitate, în amândouă limbile', () => {
    expect(numereSpuse('Costă 8n − 7 flopi, plus n − 1 comparații și n radicali, față de 670 de milioane; la n = 1000, linia k + 1 are 2 elemente.', 'ro')).toEqual(['8n−7', '670000000', 'n−1', 'n', '2'])
    expect(numereSpuse('It takes n² entries, 11 985 flops and ≈ 2n³/3 operations.', 'en')).toEqual(['n²', '11985', '2n³/3'])
    expect(['8n − 7', 'n²', '2n³/3', '2n² − n', '11985', 'n'].map((x) => valoare(x, 6))).toEqual([41, 36, 144, 66, 11985, 6])
  })

  it('un cost nesocotit, unul socotit altfel și unul aproximativ', () => {
    const cost = (rest: object, x = '5n − 4') => greseliNumere(fapt(`O tridiagonală costă ${x} flopi.`, `A tridiagonal one takes ${x} flops.`, rest)).join()
    expect(cost({})).toContain('nu este socotit')
    expect(cost({ numere: { '5n − 4': (n: number) => 5 * n - 3 } })).toContain('la n = 1, 1 față de 2')
    const numarate = (f: (n: number) => number) => (n: number) => Number(f(n))
    expect(cost({ numere: { '5n − 4': numarate((n) => 5 * n - 4) } })).toBe('')
    expect(cost({ numere: { '2n³/3': numarate((n) => Math.round((2 * n ** 3) / 3) + n) } }, '≈ 2n³/3')).toBe('')
    expect(cost({ numere: { '2n³/3': numarate((n) => Math.round(n ** 3 / 3)) } }, '≈ 2n³/3')).toContain('nu este ce iese')
    expect(cost({ numere: { '5n − 4': numarate((n) => 5 * n - 4), '7n': numarate((n) => 7 * n) } })).toContain('dar nu în text')
    // formula scrisă încă o dată nu numără nimic, iar un cost ține de la n = 1, dacă textul nu spune altceva
    expect(cost({ numere: { '5n − 4': (n: number) => 5 * n - 4 } })).toContain('repetă formula')
    const dela2 = numarate((n) => (n === 1 ? 0 : 4 * n - 5))
    expect(cost({ numere: { '4n − 5': dela2 } }, '4n − 5')).toContain('"pentru n ≥ 2"')
    const cu2 = fapt('O tridiagonală costă 4n − 5 flopi, pentru n ≥ 2.', 'A tridiagonal one takes 4n − 5 flops, for n ≥ 2.', { numere: { '4n − 5': dela2 } })
    expect(greseliNumere(cu2)).toEqual([])
    // costul scris după numele unui algoritm, pentru testul unei pagini
    expect(costDupa('Algoritmul Gb dă T = LU în 3n − 3, iar UTRISb cere 3n − 2.', 'UTRISb', 'ro')).toBe('3n−2')
    expect(() => costDupa('Algoritmul Gb.', 'UTRISb', 'ro')).toThrow('UTRISb')
  })
})

describe('formulele, ipotezele și numele', () => {
  it('o formulă se calculează pe matricele încercate, cu literele paginii', () => {
    const cu = (formula: string, rest: object = {}) => formulaCade(T(), afirma('produs', '', '', { are: [{ natura: 'banda', latimi: [2, 2] }], formula, ...rest }), [{ n: 4, cate: 5, samanta: 1 }])
    expect(cu('(TS)_{ij} = \\sum_{k=1}^{n} t_{ik}\\, s_{kj}')).toBeNull()
    expect(cu('(TS)_{ij} = \\sum_{k=1}^{n} s_{ik}\\, t_{kj}')).toContain('nu ține la n = 4')
    expect(cu('t_{ij} = 0 \\quad (i > n)')).toContain('domeniul ei este gol')
    expect(cu('(TD)_{ij} = t_{ij}\\, d_j', { cu: { natura: 'diagonala', litera: 'D' } })).toBeNull()
  })

  it('o ipoteză fără de care afirmația ține este în plus', () => {
    const inversa = (daca: string[]) => ipotezaInPlus(T(), afirma('inversa', '', '', { daca, are: [{ natura: 'nesingulara' }] }))
    expect(inversa(['nesingulara'])).toBeNull()
    expect(inversa(['nesingulara', 'lider'])).toBe('lider')
  })

  it('o literă nespusă și un nume care nu este al unui algoritm', () => {
    expect(greseliLitere(T(), fapt('Matricele T și K au același rang.', 'The matrices T and K have the same rank.')).join()).toMatch(/ro: litera K.*en: litera K/)
    expect(greseliLitere(T(), fapt('Fie K = T − I. Atunci K are rangul 1.', 'Let K = T − I. Then K has rank 1.'))).toEqual([])
    const nume = (ro: string) => greseliNumeProprii(T(), { ro, en: ro }).length
    expect(['Se rezolvă cu Gb.', 'Metoda lui Cholesky dă T = LU și Tx = b.', 'Matricea QᵀAQ este simetrică.'].map(nume)).toEqual([0, 0, 0])
    expect(['Se rezolvă cu Gbx.', 'Se rezolvă cu CHOL_TRIDX.'].map(nume)).toEqual([2, 2])
  })
})

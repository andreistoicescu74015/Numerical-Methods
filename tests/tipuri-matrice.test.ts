// Tipurile de matrice: ce arată o pagină fără să fie scris (src/tipuri/index.ts) și încercarea unei afirmații pe
// matrice care au doar definiția tipului (src/tipuri/_operatii.ts).
import { describe, expect, it } from 'vitest'
import { algoritm, type Algoritm } from '../src/biblioteca'
import type { Ipoteza, Legatura } from '../src/biblioteca/fisa'
import { TEXTE_ABATERI, are, oricare } from '../src/natura'
import { OPERATII, type Afirmatie, type Matrice, type OperatieTip, type Text } from '../src/tipuri/_forma'
import { calculeaza, determinant, incearca, incearcaFapt, valoriProprii } from '../src/tipuri/_operatii'
import { TIPURI, algoritmiiTipului, cuprinde, definitii, desenTip, esteSi, verificaTip } from '../src/tipuri'
import { cuSpectru, det, generator, maxim } from './ajutor'

const aproape = (A: Matrice, B: Matrice) => A.length === B.length && A.every((l, i) => l.length === B[i].length && l.every((x, j) => Math.abs(x - B[i][j]) <= 1e-9 * Math.max(1, maxim(B))))

// ------------------------------------------------------------------ ce se scoate din date

const pagina = (...naturi: string[]) => ({ naturi })

describe('ce arată o pagină fără să fie scris', () => {
  it('desenul tridiagonalei la n = 5: trei diagonale, fără simetrie', () => {
    const d = desenTip('tridiagonala', 5)!
    expect(d.nenul.map((l) => l.map((x) => (x ? 'x' : '0')).join(' '))).toEqual(['x x 0 0 0', 'x x x 0 0', '0 x x x 0', '0 0 x x x', '0 0 0 x x'])
    expect(d.simetric).toBe(false)
  })

  it('desenul spune simetria, ia lățimile unei benzi și lipsește la o natură care nu este a unei matrice', () => {
    expect([desenTip('simetrica', 4)!.simetric, desenTip('spd', 4)!.simetric, desenTip('superior', 4)!.simetric]).toEqual([true, true, false])
    const banda = desenTip('banda', 5, [2, 1])!.nenul
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) expect(banda[i][j], `(${i + 1}, ${j + 1})`).toBe(i - j <= 2 && j - i <= 1)
    expect(desenTip('latime', 4)).toBeNull()
    expect(desenTip('inexistenta', 4)).toBeNull()
  })

  it('definiția vine din noțiunea fiecărei naturi, o singură dată', () => {
    expect(definitii(pagina('tridiagonala'))).toEqual(['banda'])
    expect(definitii(pagina('hessenberg', 'hessenbergInf'))).toEqual(['hessenberg'])
    expect(definitii(pagina('spd', 'semidefinita'))).toEqual(['pozitiv_definita', 'semidefinita'])
  })

  it('"este și" și "cuprinde" se citesc din implicații, cu natura de care țin', () => {
    const din = ['tridiagonala']
    expect(esteSi(pagina('tridiagonala'))).toEqual([{ natura: 'hessenberg', din }, { natura: 'hessenbergInf', din }, { natura: 'banda', din }])
    expect(cuprinde(pagina('tridiagonala')).map((x) => x.natura)).toEqual(['bidiagonalaInf', 'bidiagonalaSup', 'diagonala'])
    const hess = esteSi(pagina('hessenberg', 'hessenbergInf'))
    expect(hess).toEqual([{ natura: 'banda', din: ['hessenberg', 'hessenbergInf'] }])
    // naturile compuse ale formei vechi nu sunt tipuri
    expect(cuprinde(pagina('banda')).map((x) => x.natura)).not.toContain('bandaLider')
  })

  it('verificarea numește elementul vinovat: pe [2 1; 5 7], (2, 1) strică simetria', () => {
    const [r] = verificaTip(pagina('simetrica'), [[2, 1], [5, 7]])
    expect(r.abatere).toEqual({ cheie: 'naturaNesimetrica', args: [2, 1, 5, 1] })
    expect(r.elemente).toEqual([[2, 1], [1, 2]])
    expect(TEXTE_ABATERI[r.abatere!.cheie].ro).toContain('nu este simetrică')
    expect(verificaTip(pagina('tridiagonala'), [[1, 2, 2], [1, 1, 1], [0, 1, 1]])[0].elemente).toEqual([[1, 3]])
    expect(verificaTip(pagina('tridiagonala'), [[1, 2, 0], [1, 1, 1], [0, 1, 1]])).toEqual([{ natura: 'tridiagonala', abatere: null, elemente: [] }])
    // o abatere despre toată matricea nu numește niciun element, nici una care nu este pătrată
    expect(verificaTip(pagina('nesingulara'), [[1, 2], [2, 4]])[0].elemente).toEqual([])
    expect(verificaTip(pagina('simetrica'), [[1, 2, 3], [2, 4, 5]])[0]).toMatchObject({ abatere: { cheie: 'naturaPatrata' }, elemente: [] })
    // câte un răspuns pentru fiecare natură a paginii
    expect(verificaTip(pagina('hessenberg', 'hessenbergInf'), [[1, 1, 1], [1, 1, 1], [0, 1, 1]]).map((x) => x.elemente)).toEqual([[], [[1, 3]]])
  })
})

describe('algoritmii unui tip', () => {
  const lista = (naturi: string[], b?: Algoritm[]) => algoritmiiTipului(pagina(...naturi), b).map((x) => `${x.id} ${x.fel}`)

  it('din biblioteca de azi: cine cere tipul, pe cine îl garantează, cine este adaptat la unul mai larg', () => {
    const [gb, gppb] = algoritmiiTipului(pagina('tridiagonala')).filter((x) => x.fel === 'adaptat')
    expect(gb).toMatchObject({ id: 'Gb', intrare: 'A', natura: 'tridiagonala', prin: 'banda', inPlus: ['lider'], baza: 'G' })
    expect(gppb).toMatchObject({ id: 'GPPb', prin: 'banda', inPlus: ['nesingulara'], baza: 'GPP' })
    // UTRISb cere și zerourile de sub diagonală: este al triunghiularei, nu al tridiagonalei
    expect(lista(['tridiagonala'])).not.toContain('UTRISb adaptat')
    expect(lista(['superior'])).toEqual(expect.arrayContaining(['UTRIS cere', 'UTRISb cere']))
    expect(lista(['dominanta'])).toEqual(expect.arrayContaining(['JACOBI suficient', 'GS suficient']))
    expect(lista(['spd'])).toEqual(expect.arrayContaining(['CHOL cere', 'GS suficient']))
    // merg pe orice matrice pătrată, deci nu folosesc tipul
    for (const id of ['MP', 'GPP', 'S_GPP']) expect(lista(['tridiagonala']).join(), id).not.toMatch(new RegExp(`(^|,)${id} `))
  })

  it('fiecare algoritm numit există și primește o matrice în intrarea numită', () => {
    for (const t of TIPURI) for (const x of algoritmiiTipului(t)) expect(algoritm(x.id)?.intrari.find((i) => i.nume === x.intrare)?.tip, `${t.id}: ${x.id}`).toBe('matrice')
  })

  // O fișă cu ce citește funcția: ipotezele matricei și legătura cu baza ei.
  const fisa = (id: string, nume: string, ipoteze: Ipoteza[], legaturi: Partial<Legatura>[] = []): Algoritm => ({ id, intrari: [{ nume, tip: 'matrice' }], fisa: { intrari: [{ nume, tip: 'matrice', ipoteze }], legaturi } }) as unknown as Algoritm
  const castig: Text = { ro: '3n − 3 flopi', en: '3n − 3 flops' }
  const text: Text = { ro: 'simetria', en: 'the symmetry' }
  const chol = fisa('CHOL', 'A', [{ natura: 'spd' }])
  const cholTrid = fisa('CHOL_TRID', 'T', [{ natura: 'tridiagonala' }, { natura: 'spd' }], [{ cu: 'CHOL', fel: 'structura', intrari: { T: 'A' }, castig }])

  it('dintr-o fișă în forma nouă: câștigul apare la tipul de care ține', () => {
    const b = [chol, cholTrid]
    expect(algoritmiiTipului(pagina('tridiagonala'), b)).toEqual([{ id: 'CHOL_TRID', fel: 'cere', intrare: 'T', natura: 'tridiagonala', prin: 'tridiagonala', inPlus: ['spd'], baza: 'CHOL', castig }])
    // la pozitiv definită îl cere, dar câștigul vine din zerouri, deci nu se scrie acolo
    expect(algoritmiiTipului(pagina('spd'), b)).toEqual([
      { id: 'CHOL', fel: 'cere', intrare: 'A', natura: 'spd', prin: 'spd', inPlus: [] },
      { id: 'CHOL_TRID', fel: 'cere', intrare: 'T', natura: 'spd', prin: 'spd', inPlus: ['tridiagonala'] },
    ])
    // două legături de structură: fiecare tip o vede pe a lui
    const deLaGb = fisa('CHOL_TRID', 'T', [{ natura: 'tridiagonala' }, { natura: 'spd' }], [{ cu: 'Gb', fel: 'structura', intrari: { T: 'A' }, castig: text }, { cu: 'CHOL', fel: 'structura', intrari: { T: 'A' }, castig }])
    const gb = fisa('Gb', 'A', [{ natura: 'tridiagonala' }, { natura: 'lider' }])
    expect(algoritmiiTipului(pagina('tridiagonala'), [gb, chol, deLaGb])[1]).toMatchObject({ baza: 'CHOL', castig })
    expect(algoritmiiTipului(pagina('spd'), [gb, chol, deLaGb])[1]).toMatchObject({ baza: 'Gb', castig: text })
    // o Hessenberg nu are toate zerourile unei tridiagonale
    expect(algoritmiiTipului(pagina('hessenberg'), b)).toEqual([])
  })

  it('o condiție suficientă și un tip mai larg, din fișe', () => {
    const b = [
      fisa('G', 'A', [{ natura: 'lider' }]),
      fisa('G_HESS', 'H', [{ natura: 'hessenberg' }, { natura: 'lider' }], [{ cu: 'G', fel: 'structura', intrari: { H: 'A' }, castig }]),
      fisa('JACOBI', 'A', [{ natura: 'diagonalaNenula' }, { natura: 'dominanta', suficienta: true }]),
      // o legătură de alt fel nu este o adaptare la o structură
      fisa('ALTUL', 'H', [{ natura: 'hessenberg' }], [{ cu: 'G', fel: 'metoda', castig }]),
    ]
    expect(algoritmiiTipului(pagina('tridiagonala'), b)).toEqual([{ id: 'G_HESS', fel: 'adaptat', intrare: 'H', natura: 'tridiagonala', prin: 'hessenberg', inPlus: ['lider'], baza: 'G', castig }])
    expect(lista(['dominanta'], b)).toEqual(['JACOBI suficient'])
    expect(lista(['lider'], b)).toEqual(['G cere', 'G_HESS cere'])
  })
})

// ------------------------------------------------------------------ calculul și încercarea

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

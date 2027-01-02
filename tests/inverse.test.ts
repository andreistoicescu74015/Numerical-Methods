// Algoritmii care scriu inversa peste matrice (LINV, UINV, INV_GPP): ce nu vad testele care merg pe orice fisa.
import { describe, expect, it } from 'vitest'
import { algoritm, marimiDin } from '../src/biblioteca'
import { invariant } from '../src/invarianti'
import { granite, moment } from '../src/moment'
import { urma, type Intrari } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { linii, type Matrice } from '../src/motor/valori'
import { PRAG, verifica } from '../src/motor/verificare'
import { generator } from './ajutor'

const ruleaza = (id: string, intrari: Intrari, sursa = algoritm(id)!.sursa) => {
  const program = parseaza(sursa)
  const rez = urma(program, intrari)
  return { program, rez }
}

// X din vederea fisei, ca linii
const vederea = (id: string, intrari: Intrari, nume: string) => {
  const fisa = algoritm(id)!.fisa!
  const { program, rez } = ruleaza(id, intrari)
  const v = fisa.vederi!.find((x) => x.nume === nume)!
  const g = v.calcul(moment(fisa, program, rez, intrari, rez.pasi.length - 1))!
  return { rez, text: v.text, X: linii(('tablou' in g ? g.tablou : g) as Matrice) }
}
const ori = (A: number[][], B: number[][]) => A.map((l) => B[0].map((_, j) => l.reduce((s, x, k) => s + x * B[k][j], 0)))
const deLaI = (A: number[][]) => Math.max(...A.flatMap((l, i) => l.map((x, j) => Math.abs(x - (i === j ? 1 : 0)))))

const randuri = (id: string, intrari: Intrari, sursa?: string) => {
  const { rez } = ruleaza(id, intrari, sursa)
  expect(rez.final).toBe('gata')
  return verifica(algoritm(id)!, intrari, rez.stare, rez.scalari)
}
// cel mai mare reziduu de la sfarsitul rularii
const reziduul = (id: string, intrari: Intrari, sursa?: string) => Math.max(...randuri(id, intrari, sursa).flatMap((r) => (r.fel === 'reziduu' ? [r.valoare] : [])))

describe('inversele scrise peste matrice', () => {
  it.each([
    ['LINV', 'alt element al inversei este de 10¹⁰ ori mai mare', { L: [[1, 0], [1, 1e-10]] }],
    ['UINV', 'alt element al inversei este de 10¹⁰ ori mai mare', { U: [[1e-10, 1, 1], [0, 1, 1], [0, 0, 1]] }],
    ['LINV', 'elementul greșit este el însuși de ordinul lui 10⁻¹⁰', { L: [[1, 0], [1e-10, 1]] }],
    ['UINV', 'elementul greșit este el însuși de ordinul lui 10⁻¹⁰', { U: [[1, 1e-10], [0, 1]] }],
  ])('%s: verificarea vede un semn greșit și când %s', (id, _, intrari) => {
    expect(reziduul(id, intrari)).toBeLessThan(1e-15)
    expect(reziduul(id, intrari, algoritm(id)!.sursa.replace('-(Σ', '(Σ'))).toBeGreaterThan(0.1)
  })

  it.each([['LINV', { L: [[2, 1], [1, 3]] }], ['UINV', { U: [[2, 1], [1, 3]] }]])('%s: rândul verificării arată un singur număr, cel mai mare dintre rapoartele elementelor, și o spune', (id, intrari) => {
    const [[T, A]] = Object.entries(intrari)
    const { rez } = ruleaza(id, intrari)
    const X = linii(rez.stare[T] as Matrice)
    const rapoarte = ori(A, X).flatMap((l, i) => l.map((x, j) => Math.abs(x - (i === j ? 1 : 0)) / A[i].reduce((s, a, k) => s + Math.abs(a * X[k][j]), 0)))
    expect(new Set(rapoarte).size).toBeGreaterThan(1)
    const [{ valoare, text }] = verifica(algoritm(id)!, intrari, rez.stare, rez.scalari)
    expect(valoare).toBeCloseTo(Math.max(...rapoarte), 12)
    expect([text.ro, text.en]).toEqual([expect.stringContaining('cel mai mare raport'), expect.stringContaining('the largest ratio')])
  })

  it('INV_GPP: verificarea are nevoie de amândouă produsele, AX și XA: un semn greșit se vede uneori doar într-unul', () => {
    const gresit = algoritm('INV_GPP')!.sursa.replace('a_ik ← -Σ', 'a_ik ← Σ')
    const vazut = (A: number[][]) => randuri('INV_GPP', { A }, gresit).flatMap((r) => (r.fel === 'reziduu' && r.valoare > PRAG ? r.text.ro.match(/AX|XA/)! : []))
    expect([vazut([[2e-8, 0], [-1e-8, 1]]), vazut([[-1, 1e-10], [3, 2e-10]])]).toEqual([['AX'], ['XA']])
  })

  it('LINV și UINV: lângă reziduu stă eroarea lui X față de inversa exactă', () => {
    for (const [id, T] of [['LINV', 'L'], ['UINV', 'U']]) expect(randuri(id, { [T]: [[2, 0], [0, 4]] }).map((r) => [r.fel, r.valoare]), id).toEqual([['reziduu', 0], ['eroare', 0]])
  })

  it('verificarea unei inverse nu dă vina pe o rulare bună: linii și coloane de mărimi foarte diferite, un zero ieșit din rotunjiri', () => {
    const r = generator(5)
    for (let t = 0; t < 200; t++) {
      const n = 1 + (t % 7)
      const marimi = Array.from({ length: n }, () => 10 ** (-12 * r()))
      const jos = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (j > i ? 0 : (2 * r() - 1) * marimi[t % 2 ? i : j])))
      expect(reziduul('LINV', { L: jos })).toBeLessThan(1e-15)
      expect(reziduul('UINV', { U: jos[0].map((_, j) => jos.map((l) => l[j])) })).toBeLessThan(1e-15)
    }
    // x_11 si x_21 sunt 0 in calcul exact; aici x_11 iese din rotunjiri, iar elementul (2, 1) al lui AX, x_11 - x_21, este chiar el
    const A = [[3, 2, 1], [1, -1, 0], [0, -1, 0]]
    const x11 = ruleaza('INV_GPP', { A }).rez.stare.A.d[0]
    expect(x11).not.toBe(0)
    expect(Math.abs(x11)).toBeLessThan(1e-15)
    expect(reziduul('INV_GPP', { A })).toBeLessThan(PRAG)
  })

  it.each([
    ['LINV', 'L', 'element-deasupra-diagonalei', 'dacă L este inferior triunghiulară', 'if L is lower triangular'],
    ['UINV', 'U', 'element-sub-diagonala', 'dacă U este superior triunghiulară', 'if U is upper triangular'],
  ])('%s: sub X stă condiția fără de care X nu este inversa', (id, T, exemplu, ro, en) => {
    const intrari = algoritm(id)!.fisa!.exemple.find((e) => e.id === exemplu)!.valori as Record<string, number[][]>
    const { rez, text, X } = vederea(id, intrari, 'X')
    expect(rez.final).toBe('gata')
    expect(deLaI(ori(intrari[T], X))).toBeGreaterThan(0.1)
    for (const [t, conditie] of [[text.ro, ro], [text.en, en]]) expect(t.indexOf(conditie), t).toBe(0)
  })

  it('INV_GPP: UINV se oprește pe un U singular, deci textul lui U spune când scrie UINV inversa peste ea', () => {
    expect(ruleaza('INV_GPP', { A: [[1, 2], [2, 4]] }).rez).toMatchObject({ final: 'eroare', eroareText: expect.stringContaining('UINV') })
    const { text } = algoritm('INV_GPP')!.fisa!.vederi!.find((v) => v.nume === 'U')!
    expect([text.ro, text.en]).toEqual([expect.stringContaining('când este nesingulară, UINV scrie'), expect.stringContaining('when it is nonsingular, UINV writes')])
  })

  it('INV_GPP: pe o matrice singulară rularea poate ajunge la capăt, deci textul lui X cere ca A să fie nesingulară', () => {
    const { rez, text } = vederea('INV_GPP', { A: [[1, 2, 3], [4, 5, 6], [7, 8, 9]] }, 'X')
    expect(rez.final).toBe('gata')
    expect(text.ro).toMatch(/; dacă A este nesingulară, .* este A⁻¹$/)
    expect(text.en).toMatch(/; if A is nonsingular, .* is A⁻¹$/)
  })

  it('INV_GPP: pe o matrice singulară verificarea poate spune "ok" despre un X care nu este inversa, deci și formula cere ca A să fie nesingulară', () => {
    const A = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
    const { program, rez } = ruleaza('INV_GPP', { A })
    const ceRamane = granite(program, rez).map((g) => invariant(algoritm('INV_GPP')!, program, rez, { A }, g.pas)!)
    expect(ceRamane.at(-1)!.abatere).toBeLessThan(PRAG)
    // XA fara rotunjiri: elementele lui X sunt multipli de 1/2
    const X = linii(rez.stare.A as Matrice).map((l) => l.map((x) => BigInt(2 * x)))
    expect(X.map((l) => [0, 1, 2].map((j) => Number(l.reduce((s, x, k) => s + x * BigInt(A[k][j]), 0n)) / 2))).toEqual([[0.5, -2, -4.5], [-1, 4, 9], [1.5, 0, -1.5]])
    expect(ceRamane.map((x) => x.tex)).toEqual(['X U = I_n', 'X\\, M_{1} P_{1}\\, A = I_n', 'X A = I_n'].map((x) => `\\det A \\neq 0 \\;\\Rightarrow\\; ${x}`))
  })

  it('INV_GPP: fiecare text al invariantului cere ca A să fie nesingulară, iar matricea lui GPP este cea cu zerouri în locul multiplicatorilor', () => {
    const fisa = algoritm('INV_GPP')!.fisa!
    const { invariant } = fisa
    const A = fisa.exemple[0].valori.A as number[][]
    const { program, rez } = ruleaza('INV_GPP', { A })
    const momente = granite(program, rez).map((g) => moment(fisa, program, rez, { A }, g.pas))
    expect(momente).toHaveLength(3)
    for (const text of [...momente.map((m) => invariant!.text(m)), invariant!.seMentine!.text]) {
      expect(text.ro).toMatch(/dacă A este nesingulară, X|^Fie A nesingulară/i)
      expect(text.en).toMatch(/if A is nonsingular, X|^Let A be nonsingular/i)
    }
    // dupa prima trecere X este inversa matricei de dupa pasul 1 al lui GPP; in grila lui GPP, in coloana 1, stau multiplicatorii
    const gpp = ruleaza('GPP', { A })
    const dupa1 = linii(moment({}, gpp.program, gpp.rez, { A }, granite(gpp.program, gpp.rez)[1].pas).stare.A as Matrice)
    const X = linii(fisa.vederi!.find((v) => v.nume === 'X')!.calcul(momente[1]) as Matrice)
    expect(deLaI(ori(X, dupa1))).toBeGreaterThan(1)
    expect(deLaI(ori(X, dupa1.map((l, i) => (i > 0 ? [0, ...l.slice(1)] : l))))).toBeLessThan(1e-12)
    for (const t of [invariant!.text(momente[1]), invariant!.seMentine!.text]) {
      expect(t.ro).toContain('cu zerouri în locul multiplicatorilor')
      expect(t.en).toContain('with zeros in the place of the multipliers')
    }
  })

  it('INV_GPP: formula ultimei faze nu numește X matricea de la care pornește, pentru că grila X este deja înmulțită cu o parte din factori', () => {
    const { faze, forma } = algoritm('INV_GPP')!.fisa!
    expect(faze!.at(-1)!.tex).toBe(forma)
    expect(forma).not.toMatch(/(?<![A-Za-z])X/)
  })

  it('scipy.linalg.inv primește assume_a din SciPy 1.17; pe o versiune mai veche apelul se oprește, deci textul spune versiunea', () => {
    for (const id of ['LINV', 'UINV', 'INV_GPP']) {
      const { diferenta } = algoritm(id)!.fisa!.echivalent!.find((e) => e.apel.startsWith('scipy.linalg.inv('))!
      expect([diferenta!.ro, diferenta!.en], id).toEqual([expect.stringMatching(/assume_a .*din SciPy 1\.17(?!\.\d)/), expect.stringMatching(/assume_a .*from SciPy 1\.17 on/)])
      // nici alegerea dupa structura nu exista inainte
      if (/fără assume_a/.test(diferenta!.ro)) expect([diferenta!.ro, diferenta!.en], id).toEqual([expect.stringContaining('tot de atunci, fără assume_a'), expect.stringContaining('since then, without assume_a')])
    }
  })

  it('UINV față de LINV: o singură propoziție, cu numele amândurora și costul comun', () => {
    const { castig } = algoritm('UINV')!.fisa!.legaturi.find((l) => l.cu === 'LINV')!
    expect(castig).toEqual({ ro: 'UINV și LINV au același cost, (n³ + 2n)/3 flopi.', en: 'UINV and LINV have the same cost, (n³ + 2n)/3 flops.' })
  })

  it.each([
    ['LINV', 'INV_GPP', '(n³ + 2n)/3', '2n³ − 2n² + n la INV_GPP', '2n³ − 2n² + n for INV_GPP', 6, 'de aproximativ șase ori mai puțini', 'about six times fewer'],
    ['UINV', 'INV_GPP', '(n³ + 2n)/3', '2n³ − 2n² + n la INV_GPP', '2n³ − 2n² + n for INV_GPP', 6, 'de aproximativ șase ori mai puțini', 'about six times fewer'],
    ['MM_LU', 'matmul', 'n(n + 1)(2n + 1)/3', '2n³ la înmulțirea obișnuită a matricelor', '2n³ for the ordinary matrix product', 3, 'de aproape trei ori mai puțini', 'almost three times fewer'],
  ])('%s față de %s: prima propoziție are costul amândurora, iar numerele de după ea sunt cele numărate de rulări', (id, cu, cost, ro, en, limita, maiPutini, fewer) => {
    const { castig } = algoritm(id)!.fisa!.legaturi.find((l) => l.cu === cu)!
    const flopi = (a: string, n: number) => ruleaza(a, algoritm(a)!.teste.cost.intrari(n, generator(n))).rez.flopi
    const [mic, mare] = [3, 8].map((n) => [flopi(id, n), flopi(cu, n)])
    // ce matrice se cere nu este un pret: blocul "De reținut" o spune la "Merge pe"
    expect(castig!.ro).toContain(`${id} face ${cost} flopi, față de ${ro}. La n = 3 sunt ${mic[0]} în loc de ${mic[1]}, la n = 8, ${mare[0]} în loc de ${mare[1]}, iar când n este mare, ${maiPutini}.`)
    expect(castig!.en).toContain(`${id} takes ${cost} flops, against ${en}. That is ${mic[0]} instead of ${mic[1]} for n = 3, ${mare[0]} instead of ${mare[1]} for n = 8, and ${fewer} when n is large.`)
    const estimat = (a: string) => algoritm(a)!.estimare(marimiDin(algoritm(a)!.teste.cost.intrari(200, generator(200))))
    expect(Math.abs(estimat(cu) / estimat(id) - limita)).toBeLessThan(0.05)
  })

  it('CAINVB față de INV_GPP: numerele de la n = 8 sunt cele numărate de rulări, cu încă două produse după inversă', () => {
    const { castig } = algoritm('CAINVB')!.fisa!.legaturi.find((l) => l.cu === 'INV_GPP')!
    const intrari = algoritm('CAINVB')!.teste.cost.intrari(8, generator(8))
    const cuInversa = ruleaza('INV_GPP', { A: intrari.A }).rez.flopi + urma(parseaza('α ← c^T (A b)'), intrari).flopi
    expect([castig!.ro, castig!.en]).toEqual([expect.stringContaining(`la n = 8, ${cuInversa} față de ${ruleaza('CAINVB', intrari).rez.flopi}.`), expect.stringContaining(`at n = 8, ${cuInversa} against ${ruleaza('CAINVB', intrari).rez.flopi}.`)])
  })

  it.each(['LINV', 'UINV'])('%s: cât timp se calculează coloana j, un element de la intrare al ei este citit doar la calculul celui care îi ia locul, cum spune descrierea', (id) => {
    const { descriere, intrari: [{ nume: T }], exemple } = algoritm(id)!.fisa!
    const { rez } = ruleaza(id, exemple[0].valori)
    const scrise = new Set<string>()
    const citite: string[] = []
    for (const { celule } of rez.pasi) {
      const tinta = celule.find((c) => c.rol === 'scris')
      if (!tinta) continue
      // elementele intrarii citite aici, in afara de cel peste care se scrie: niciunul nu este din coloana care se calculeaza
      for (const c of celule) if (c !== tinta && c.nume === T && !scrise.has(`${c.i}:${c.j}`)) citite.push(`${c.i}${c.j} la x_${tinta.i}${tinta.j}`)
      scrise.add(`${tinta.i}:${tinta.j}`)
    }
    expect(citite).toEqual(id === 'LINV' ? ['22 la x_21', '32 la x_31', '33 la x_31', '33 la x_32'] : ['22 la x_23', '12 la x_13', '11 la x_13', '11 la x_12'])
    expect([descriere.ro, descriere.en]).toEqual([expect.stringMatching(/; cât timp se calculează coloana j, \w_ij este citit doar la calculul lui x_ij, care îi ia apoi locul\.$/), expect.stringMatching(/; while column j is being computed, \w_ij is read only to compute x_ij, which then takes its place\.$/)])
  })

  it('LINV și UINV: ecuația j se reduce la x_jj numai pe o matrice triunghiulară, chiar dacă elementele de pe partea cealaltă a coloanei sunt 0', () => {
    // coloana 1 a lui LINV, coloana 2 a lui UINV: dincolo de diagonala coloana nu are niciun element, deci zerourile ei nu ajung
    for (const [id, exemplu, j, ro, en] of [['LINV', 'element-deasupra-diagonalei', 0, 'L este inferior triunghiulară', 'L is lower triangular'], ['UINV', 'element-sub-diagonala', 1, 'U este superior triunghiulară', 'U is upper triangular']] as const) {
      const { exemple, etape, intrari: [{ nume: T }] } = algoritm(id)!.fisa!
      const A = exemple.find((e) => e.id === exemplu)!.valori[T] as number[][]
      const x = linii(ruleaza(id, { [T]: A }).rez.stare[T] as Matrice).map((l) => l[j])
      expect(A[j][j] * x[j]).toBe(1)
      expect(ori([A[j]], x.map((e) => [e]))[0][0]).not.toBe(1)
      expect([etape[0].text.ro, etape[0].text.en]).toEqual([expect.stringContaining(`pentru că ${ro}`), expect.stringContaining(`because ${en}`)])
    }
  })

  it('LINV și UINV: motivul cere diagonala nenulă și în ecuațiile care dau zerourile coloanei', () => {
    // L = [0 0; 1 1]: prima ecuatie a lui L x = e_2 este 0 x_1 = 0, deci si x = (5, −4) este o solutie
    expect(ori([[0, 0], [1, 1]], [[5], [-4]])).toEqual([[0], [1]])
    for (const [id, ro, en] of [['LINV', 'l_ii ≠ 0 pentru i < j', 'l_ii ≠ 0 for i < j'], ['UINV', 'u_ii ≠ 0 pentru i > j', 'u_ii ≠ 0 for i > j']]) {
      const { text } = algoritm(id)!.fisa!.invariant!.seMentine!
      for (const [t, conditie, zerouri] of [[text.ro, ro, 'ecuații dau 0'], [text.en, en, 'equations give 0']]) {
        expect(t).toContain(conditie)
        expect(t.indexOf(conditie), t).toBeLessThan(t.indexOf(zerouri))
      }
    }
  })

  it('INV_GPP: matricele etapelor sunt M_k, din multiplicatorii salvați în g, și P_k, la fiecare trecere', () => {
    const fisa = algoritm('INV_GPP')!.fisa!
    const exemplu = fisa.exemple[0].valori
    const { program, rez } = ruleaza('INV_GPP', exemplu)
    const [Mk, Pk] = fisa.etape.flatMap((e) => (e.matrice ? [e.matrice] : []))
    expect([Mk.nume, Pk.nume]).toEqual(['M_k', 'P_k'])
    const la = (linie: number, k: number) => {
      const m = moment(fisa, program, rez, exemplu, rez.pasi.findIndex((p) => p.linie === linie && p.scalari.k === k))
      return [Mk, Pk].map((v) => { const g = v.calcul(m) as Matrice | null; return g && linii(g) })
    }
    // multiplicatorii sunt μ_32 = 0.75, μ_21 = 0.25 si μ_31 = 0, iar p = (3, 3)
    expect(la(14, 2)).toEqual([[[1, 0, 0], [0, 1, 0], [0, -0.75, 1]], [[1, 0, 0], [0, 0, 1], [0, 1, 0]]])
    expect(la(14, 1)).toEqual([[[1, 0, 0], [-0.25, 1, 0], [-0, 0, 1]], [[0, 0, 1], [0, 1, 0], [1, 0, 0]]])
    // la k = 1, dupa primul multiplicator salvat, M_1 nu se stie inca
    expect(la(7, 1)[0]).toBeNull()
  })
})

// Ce spune pagina matricei de permutare și nu vede testul comun: rândurile celor zece operații și propozițiile din
// `faraAfirmatie`, care vorbesc despre semne, încercate pe toate matricele de permutare de ordin cel mult 5.
import { describe, expect, it } from 'vitest'
import { are } from '../src/natura'
import { randOperatie } from '../src/tipuri'
import { OPERATII, type OperatieTip } from '../src/tipuri/_forma'
import { calculeaza } from '../src/tipuri/_operatii'
import tip from '../src/tipuri/permutare'
import rang1 from '../src/tipuri/unitatePlusRang1'
import { ori, ruleaza, transpusa, unitate } from './ajutor'

type M = number[][]
const { ldlt, cholesky, qr, pasQR } = tip.faraAfirmatie

it.each([
  ['ro', 'se păstrează', 'nu se păstrează', 'când se poate face: A cu submatricele lider nesingulare | se poate opri', 'fără enunț'],
  ['en', 'is kept', 'is not kept', 'when it can be done: A with nonsingular leading submatrices | can stop', 'no statement'],
] as const)('se păstrează tipul? rândurile celor zece operații, %s', (l, da, nu, G, fara) => {
  const rand = (o: OperatieTip) => {
    const r = randOperatie(tip, o)
    return [r.raspuns, ...r.conditii, r.nota].flatMap((x) => x?.[l] ?? []).join(' | ')
  }
  expect(Object.fromEntries((Object.keys(OPERATII) as OperatieTip[]).map((o) => [o, rand(o)]))).toEqual({
    transpusa: da,
    suma: nu,
    produs: da,
    inversa: da,
    G: `${da} | ${G}`,
    GPP: da,
    ldlt: `${fara} | ${ldlt![l]}`,
    cholesky: `${fara} | ${cholesky![l]}`,
    qr: `${fara} | ${qr![l]}`,
    pasQR: `${fara} | ${pasQR![l]}`,
  })
})

// toate matricele de permutare de ordin n
const permutari = (n: number): M[] => {
  const ordini = (x: number[]): number[][] => (x.length ? x.flatMap((e, k) => ordini(x.filter((_, i) => i !== k)).map((r) => [e, ...r])) : [[]])
  const I = unitate(n)
  return ordini(I.map((_, i) => i)).map((o) => o.map((i) => I[i]))
}
const module = (A: M) => A.map((l) => l.map(Math.abs))

it('vectorul p al lui GPP are interschimbările, nu numerele p_i ale paginii', () => {
  const A = [[0, 1, 0], [0, 0, 1], [1, 0, 0]]
  const p = ruleaza('GPP', { A }).stare.p
  expect(p.tip === 'vector' && p.d).toEqual([3, 3])
  // p_i: coloana în care linia i are elementul 1, la A și la P = Aᵀ
  expect([A, transpusa(A)].map((M) => M.map((l) => l.indexOf(1) + 1))).toEqual([[2, 3, 1], [3, 1, 2]])
  const { motiv } = tip.fapte.find((f) => f.ce === 'memorie')!
  expect([motiv.ro.includes('deși vectorul lui se numește tot p'), motiv.en.includes('although its vector is called p too')]).toEqual([true, true])
  expect([tip.rost.ro.includes('sau prin interschimbările făcute'), tip.rost.en.includes('or through the swaps made')]).toEqual([true, true])
})

describe('toate matricele de permutare de ordin n', () => {
  it.each([1, 2, 3, 4, 5])('n = %i: factorizarea QR și un pas QR, cu orice semne', (n) => {
    for (const A of permutari(n)) {
      expect(are('permutare', A)).toBe(true)
      const { Q, R, X } = calculeaza('pasQR', A)!
      // diagonala pozitivă
      expect([Q, R, X]).toEqual([A, unitate(n), A])
      for (let b = 0; b < 2 ** n; b++) {
        const S = unitate(n).map((l, i) => l.map((x) => (b >> i) % 2 ? -x + 0 : x))
        const [Qs, Rs] = [ori(Q!, S), ori(S, R!)]
        expect(module(ori(Qs, Rs).map((l, i) => l.map((x, j) => x - A[i][j])))).toEqual(A.map((l) => l.map(() => 0)))
        // R diagonală, cu 1 sau −1; Q și RQ au elementele lui A, cu alte semne
        expect([module(Rs), module(Qs), module(ori(Rs, Qs))]).toEqual([unitate(n), A, A])
      }
    }
  })

  it.each([1, 2, 3, 4, 5])('n = %i: doar I are submatricele lider principale nesingulare, și doar I este pozitiv definită', (n) => {
    const care = (id: string) => permutari(n).filter((A) => are(id, A))
    expect([care('lider'), care('spd')]).toEqual([[unitate(n)], [unitate(n)]])
  })

  it.each([1, 2, 3, 4, 5])('n = %i: dintre ele, doar I și interschimbările de două linii au și forma I + uvᵀ, iar o interschimbare este I − uuᵀ', (n) => {
    for (const A of permutari(n)) {
      const mutate = A.flatMap((l, i) => (l[i] ? [] : [i]))
      // coloanele lui I, în altă ordine: de aceea este ortogonală, deci un reflector când are forma
      expect([new Set(transpusa(A).map(String)), are('ortogonala', A)]).toEqual([new Set(unitate(n).map(String)), true])
      expect(are('unitatePlusRang1', A)).toBe(mutate.length === 0 || mutate.length === 2)
      if (mutate.length !== 2) continue
      const u = A.map((_, i) => (i === mutate[0] ? 1 : i === mutate[1] ? -1 : 0))
      expect(u.map((x, i) => u.map((y, j) => (i === j ? 1 : 0) - x * y))).toEqual(A)
      expect(u.reduce<number>((s, x) => s + x * x, 0) / 2).toBe(1)
    }
    const f = tip.fapte.find((x) => x.titlu?.ro === 'Simetrică')!
    expect([f.text.ro, f.text.en]).toEqual([expect.stringContaining('este și un reflector'), expect.stringContaining('is also a reflector')])
    // β în cuvinte: pagina nu definește semnul ‖u‖
    expect([f.motiv.ro, f.motiv.en]).toEqual([expect.stringContaining('β este jumătate din suma pătratelor componentelor lui u, aici 1'), expect.stringContaining('β is half the sum of the squares of the components of u, here 1')])
    expect(JSON.stringify(tip)).not.toContain('‖')
    expect(tip.notiuni).toContain('reflector')
    const g = rang1.fapte.find((x) => x.titlu?.ro === 'Când este și ortogonală')!
    expect([g.motiv.ro, g.motiv.en]).toEqual([expect.stringContaining('n + vᵀu = n − 2'), expect.stringContaining('n + vᵀu = n − 2')])
    expect([g.motiv.ro.includes('matricele de permutare sunt ortogonale, pentru că au coloanele lui I'), g.motiv.en.includes('Permutation matrices are orthogonal too, because they have the columns of I')]).toEqual([true, true])
  })

  it('în exemplul produsului, BA este transpusa lui AB, iar ordinea contează', () => {
    const { A, B, rezultat } = tip.afirmatii.find((a) => a.operatie === 'produs')!.exemplu as { A: M; B: M; rezultat: { X: M } }
    expect(ori(B, A)).toEqual(transpusa(rezultat.X))
    expect(ori(B, A)).not.toEqual(rezultat.X)
  })
})

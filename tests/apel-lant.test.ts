// Apeluri in lant: programul apeleaza un algoritm care apeleaza la randul lui altii. Biblioteca
// este inlocuita aici cu algoritmi ai testului, ca rezultatul sa nu depinda de ce algoritmi are
// biblioteca: PIVOT (eliminare cu pivotare partiala), DETP care il apeleaza si intoarce
// determinantul si numarul de interschimbari, DET_PROD care apeleaza DETP de doua ori, si ROTS,
// o rotatie aplicata unei perechi de numere, care lucreaza doar cu scalari.
import { spawnSync } from 'node:child_process'
import { describe, expect, it, vi } from 'vitest'
import { urma, type Intrari } from '../src/motor/interpretor'
import { formeDin, numara } from '../src/motor/numarare'
import { parseaza } from '../src/motor/parser'
import { emitePython } from '../src/motor/python'

const LANT = vi.hoisted(() => [
  {
    id: 'PIVOT',
    sursa: `fie p[n-1]
pentru k = 1 : n-1
    i_k ← argmax_{i=k:n} |a_ik|
    p_k ← i_k
    pentru j = k : n
        a_kj ↔ a_{i_k, j}
    pentru i = k+1 : n
        a_ik ← a_ik / a_kk
    pentru j = k+1 : n
        pentru i = k+1 : n
            a_ij ← a_ij - a_ik a_kj`,
    intrari: [{ nume: 'A', tip: 'matrice' }],
    iesiri: ['A', 'p'],
  },
  {
    id: 'DETP',
    sursa: `[U, p] ← PIVOT(A)
δ ← 1
pentru k = 1 : n
    δ ← δ u_kk
s ← 0
pentru k = 1 : n-1
    dacă p_k ≠ k atunci
        δ ← -δ
        s ← s + 1`,
    intrari: [{ nume: 'A', tip: 'matrice' }],
    iesiri: ['δ', 's'],
  },
  {
    id: 'DET_PROD',
    sursa: 'α ← DETP(A)\nβ ← DETP(B)\nδ ← α β',
    intrari: [
      { nume: 'A', tip: 'matrice' },
      { nume: 'B', tip: 'matrice' },
    ],
    iesiri: ['δ'],
  },
  {
    id: 'ROTS',
    sursa: 't ← c a + s b\nb ← c b - s a\na ← t',
    intrari: [
      { nume: 'c', tip: 'scalar' },
      { nume: 's', tip: 'scalar' },
      { nume: 'a', tip: 'scalar' },
      { nume: 'b', tip: 'scalar' },
    ],
    iesiri: ['a', 'b'],
  },
])

vi.mock('../src/biblioteca', async (original) => ({
  ...(await original<typeof import('../src/biblioteca')>()),
  BIBLIOTECA: LANT,
  algoritm: (id: string) => LANT.find((a) => a.id === id),
}))

// det(A) = -4.5, cu o interschimbare; det(B) = 1.5
const A = [
  [1, 2, 1],
  [2, 1, 2],
  [1, 1, 2.5],
]
const B = [
  [2, 1],
  [1, 1.25],
]
// DET_PROD ajunge la PIVOT prin DETP; programul apeleaza PIVOT si direct
const SURSA = `δ ← DET_PROD(A, B)
[U, p] ← PIVOT(A)
t ← δ / u_11`
const OPTIUNI = {
  intrari: [
    { nume: 'A', tip: 'matrice' as const },
    { nume: 'B', tip: 'matrice' as const },
  ],
  iesiri: ['t', 'δ', 'p'],
}

const functii = (cod: string): string[] => [...cod.matchAll(/^def (\w+)\(/gm)].map((m) => m[1])

// testul care ruleaza fisierul generat se sare cand nu exista Python cu NumPy
const faraPython = spawnSync('python', ['-c', 'import numpy'], { encoding: 'utf8' }).status !== 0

describe('apelurile în lanț', () => {
  it('se parsează și rulează: apelul din apel dă determinantul, iar numărătoarea fără calcul dă aceiași flopi', () => {
    const program = parseaza(SURSA)
    expect(program.instr[0]).toMatchObject({ tip: 'apel', nume: 'DET_PROD', tinte: ['δ'] })
    expect(program.instr[1]).toMatchObject({ tip: 'apel', nume: 'PIVOT', tinte: ['U', 'p'] })
    const rez = urma(program, { A, B })
    expect(rez.final).toBe('gata')
    expect(rez.scalari.δ).toBeCloseTo(-6.75, 12)
    expect(rez.scalari.t).toBeCloseTo(-3.375, 12)
    expect(rez.stare.p.d).toEqual([2, 2])
    expect(rez.pasi[0].apel).toMatchObject({ id: 'DET_PROD' })
    expect(numara(program, formeDin({ A, B }), 0).flopi).toBe(rez.flopi)
  })

  it('fișierul Python are fiecare funcție la care se ajunge, o singură dată, după cele pe care le apelează', () => {
    expect(functii(emitePython(parseaza(SURSA), { nume: 'program', ...OPTIUNI }).cod)).toEqual(['PIVOT', 'DETP', 'DET_PROD', 'program'])
    // programul nu poate purta nici numele unei functii la care ajunge doar prin alt apel
    expect(functii(emitePython(parseaza('δ ← DET_PROD(A, B)'), { nume: 'PIVOT', ...OPTIUNI, iesiri: ['δ'] }).cod)).toEqual(['PIVOT', 'DETP', 'DET_PROD', 'PIVOT_program'])
  })

  it('un scalar întors de un apel ține date dacă le ținea în algoritmul apelat, oricare i-ar fi valoarea', () => {
    // determinanti intregi: det(A) = 2, cu o interschimbare, si det(B) = 8
    const intregi = { A: [[2, 1], [4, 3]], B: [[4, 2], [2, 3]] }
    const produs = parseaza('δ ← DET_PROD(A, B)')
    const rez = urma(produs, intregi)
    expect(rez.scalari.δ).toBe(16)
    // doua apeluri DETP a cate 5 flopi, apoi inmultirea α β
    expect(rez.flopi).toBe(11)
    expect(numara(produs, formeDin(intregi), 0).flopi).toBe(11)
    // s numara interschimbarile: ramane contor si la apelant, deci s + 1 nu e flop; δ + 1 este
    const contor = parseaza('[δ, s] ← DETP(A)\nt ← s + 1\nw ← δ + 1')
    const cuContor = urma(contor, { A: intregi.A })
    expect(cuContor.scalari).toMatchObject({ δ: 2, s: 1, t: 2, w: 3 })
    expect(cuContor.flopi).toBe(6)
    expect(numara(contor, formeDin({ A: intregi.A }), 0).flopi).toBe(6)
  })

  it('un scalar dat ca argument rămâne în algoritmul apelat ce era la apelant, dată sau contor', () => {
    // x = (0, 5) da c = 0 si s = 1: date cu valori intregi, ca x_1 si x_2
    const rotatie = parseaza('r ← √(x_1^2 + x_2^2)\nc ← x_1 / r\ns ← x_2 / r\n[u, v] ← ROTS(c, s, x_1, x_2)')
    const peDate = urma(rotatie, { x: [0, 5] })
    expect(peDate.scalari).toMatchObject({ c: 0, s: 1, u: 5, v: 0 })
    // 3 flopi pentru r, cate unul pentru c si s, 6 in ROTS
    expect(peDate.flopi).toBe(11)
    expect(numara(rotatie, formeDin({ x: [0, 5] }), 0).flopi).toBe(11)
    // aceleasi operatii pe contoare nu sunt flopi, nici in ROTS, nici dupa intoarcere
    const contoare = parseaza('k ← 2\n[u, v] ← ROTS(0, 1, k, 3)\nw ← u + v')
    const peContoare = urma(contoare, {})
    expect(peContoare.scalari).toMatchObject({ u: 3, v: -2, w: 1 })
    expect(peContoare.flopi).toBe(0)
    expect(numara(contoare, formeDin({}), 0).flopi).toBe(0)
  })

  it('aritmetica dintr-un argument se numără ca într-o atribuire: k + 1 nu e flop, a_11 + 1 este', () => {
    // flopii argumentelor: cei ai rularii fara cei ai algoritmului apelat
    const argumente = (sursa: string, intrari: Intrari): number => {
      const program = parseaza(sursa)
      const rez = urma(program, intrari)
      expect(rez.final, sursa).toBe('gata')
      expect(numara(program, formeDin(intrari), 0).flopi, sursa).toBe(rez.flopi)
      return rez.flopi - rez.pasi.find((p) => p.apel)!.apel!.flopi
    }
    expect(argumente('k ← 2\n[u, v] ← ROTS(0, 1, k + 1, 3)', {})).toBe(0)
    expect(argumente('[u, v] ← ROTS(0, 1, a_11 + 1, 3)', { A: [[2, 1], [1, 3]] })).toBe(1)
  })

  it.skipIf(faraPython)('fișierul Python rulează și dă rezultatele interpretorului (cere Python cu NumPy)', () => {
    const program = parseaza(SURSA)
    const r = emitePython(program, { nume: 'program', ...OPTIUNI, exemplu: { A, B } })
    // dupa exemplul de la sfarsitul fisierului, rezultatele lui se tiparesc ca JSON pe ultima linie
    const tiparire = `    import json\n    print(json.dumps([np.asarray(v, dtype=float).tolist() for v in (${r.rezultateExemplu.join(', ')})]))\n`
    const python = spawnSync('python', ['-X', 'utf8', '-'], { input: r.cod + tiparire, encoding: 'utf8' })
    expect(python.status, python.stderr).toBe(0)
    const [t, delta, p] = JSON.parse(python.stdout.trim().split('\n').at(-1)!) as [number, number, number[]]
    const rez = urma(program, { A, B })
    expect(t).toBeCloseTo(rez.scalari.t, 12)
    expect(delta).toBeCloseTo(rez.scalari.δ, 12)
    // p tine in Python pozitii numarate de la 0
    expect(r.indici).toEqual(['p'])
    expect(p.map((x) => x + 1)).toEqual(rez.stare.p.d)
  })
})

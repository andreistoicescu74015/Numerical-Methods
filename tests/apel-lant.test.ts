// Apeluri in lant: programul apeleaza un algoritm care apeleaza la randul lui altii. Biblioteca
// este inlocuita aici cu trei algoritmi ai testului, ca rezultatul sa nu depinda de ce algoritmi
// are biblioteca: PIVOT (eliminare cu pivotare partiala), DETP care il apeleaza si DET_PROD care
// apeleaza DETP de doua ori.
import { spawnSync } from 'node:child_process'
import { describe, expect, it, vi } from 'vitest'
import { urma } from '../src/motor/interpretor'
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
pentru k = 1 : n-1
    dacă p_k ≠ k atunci
        δ ← -δ`,
    intrari: [{ nume: 'A', tip: 'matrice' }],
    iesiri: ['δ'],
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

  it('fișierul Python rulează și dă rezultatele interpretorului (cere Python cu NumPy)', () => {
    if (spawnSync('python', ['-c', 'import numpy'], { encoding: 'utf8' }).status !== 0) {
      console.warn('python cu numpy nu e disponibil; testul se sare')
      return
    }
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

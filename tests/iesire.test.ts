// Incheierea normala inainte de ultima linie: "ieși" (si "iesi", "return"). Rularea se termina ca
// la ultima linie, un algoritm apelat se intoarce la apelant, iar in Python devine `return` cu
// iesirile functiei. Biblioteca este inlocuita cu doi algoritmi ai testului: CUMUL, care iese din
// bucla la ultimul pas, si CUMUL_STOP, acelasi cu "stop".
import { spawnSync } from 'node:child_process'
import { describe, expect, it, vi } from 'vitest'
import { urma, type Intrari } from '../src/motor/interpretor'
import { formeDin, numara } from '../src/motor/numarare'
import { parseaza } from '../src/motor/parser'
import { emitePython, type OptiuniPython } from '../src/motor/python'

const { CUMUL, ALGORITMI } = vi.hoisted(() => {
  // s aduna elementele pe rand, iar fiecare element urmator primeste suma de pana la el; la ultimul
  // pas x_{k+1} nu mai exista
  const CUMUL = `s ← 0
pentru k = 1 : n
    s ← s + x_k
    dacă k = n atunci ieși
    x_{k+1} ← x_{k+1} + s`
  const intrari = [{ nume: 'x', tip: 'vector' }]
  return {
    CUMUL,
    ALGORITMI: [
      { id: 'CUMUL', sursa: CUMUL, intrari, iesiri: ['x', 's'] },
      { id: 'CUMUL_STOP', sursa: CUMUL.replace('ieși', 'stop'), intrari, iesiri: ['x', 's'] },
    ],
  }
})

vi.mock('../src/biblioteca', async (original) => ({
  ...(await original<typeof import('../src/biblioteca')>()),
  BIBLIOTECA: ALGORITMI,
  algoritm: (id: string) => ALGORITMI.find((a) => a.id === id),
}))

const x = [1, 2, 3]
// acelasi calcul scris fara iesire: bucla pana la n - 1, apoi ultima adunare
const FARA_IESIRE = `s ← 0
pentru k = 1 : n-1
    s ← s + x_k
    x_{k+1} ← x_{k+1} + s
s ← s + x_n`
// iesirea depinde de date: suma elementelor de pana la primul negativ
const PANA_LA_NEGATIV = `s ← 0
pentru k = 1 : n
    dacă x_k < 0 atunci ieși
    s ← s + x_k`
const CU_APEL = '[y, s] ← CUMUL(x)\nt ← s + y_1'
const VECTOR = [{ nume: 'x', tip: 'vector' as const }]

// testele care ruleaza fisierul generat se sar cand nu exista Python cu NumPy
const faraPython = spawnSync('python', ['-c', 'import numpy'], { encoding: 'utf8' }).status !== 0

// Fisierul generat, rulat cu exemplul de la sfarsitul lui: codul si rezultatele, in ordinea iesirilor.
function inPython(sursa: string, opt: OptiuniPython, exemplu: Intrari): { cod: string; valori: unknown[] } {
  const r = emitePython(parseaza(sursa), { ...opt, exemplu })
  const tiparire = `    import json\n    print(json.dumps([np.asarray(v, dtype=float).tolist() for v in (${r.rezultateExemplu.join(', ')},)]))\n`
  const python = spawnSync('python', ['-X', 'utf8', '-'], { input: r.cod + tiparire, encoding: 'utf8' })
  expect(python.status, python.stderr).toBe(0)
  return { cod: r.cod, valori: JSON.parse(python.stdout.trim().split('\n').at(-1)!) as unknown[] }
}

describe('ieșirea înainte de ultima linie', () => {
  it('se parsează în toate scrierile, singură pe linie, după "atunci" sau după ";", fără argument', () => {
    for (const cuvant of ['ieși', 'iesi', 'Ieși', 'return', 'RETURN']) expect(parseaza(`t ← 1\n${cuvant}`).instr[1], cuvant).toEqual({ tip: 'iesire', linie: 2 })
    expect(parseaza('dacă k = n atunci ieși').instr[0]).toMatchObject({ tip: 'daca', atunci: [{ tip: 'iesire', linie: 1 }] })
    expect(parseaza('t ← 1; return').instr).toMatchObject([{ tip: 'atrib' }, { tip: 'iesire' }])
    expect(() => parseaza('return t')).toThrow(/neașteptat/)
    // cuvintele nu mai pot fi nume de variabile
    expect(() => parseaza('iesi ← 1')).toThrow()
    expect(parseaza('stop').instr[0]).toMatchObject({ tip: 'stop' })
  })

  it('rularea se încheie ca la ultima linie: starea și flopii programului scris fără ieșire', () => {
    const rez = urma(parseaza(CUMUL), { x })
    const fara = urma(parseaza(FARA_IESIRE), { x })
    expect(rez.final).toBe('gata')
    expect(rez.stare.x.d).toEqual([1, 3, 7])
    expect(rez.stare).toEqual(fara.stare)
    expect(rez.scalari.s).toBe(11)
    expect(rez.flopi).toBe(fara.flopi)
    // pasul final este cel al unei rulari duse pana la capat, pe linia iesirii
    expect(rez.pasi.at(-1)).toMatchObject({ fel: 'final', final: 'gata', linie: 4, mesaj: fara.pasi.at(-1)!.mesaj })
    const numarat = numara(parseaza(CUMUL), formeDin({ x }), 0)
    expect(numarat.flopi).toBe(rez.flopi)
    expect(numarat.oprit).toBe(false)
    expect(numarat.ramuraAleasa).toBe(false)
  })

  it('într-un algoritm apelat încheie doar apelul, iar apelantul continuă; "stop" îl oprește și pe apelant', () => {
    const program = parseaza(CU_APEL)
    const rez = urma(program, { x })
    expect(rez.final).toBe('gata')
    expect(rez.stare.y.d).toEqual([1, 3, 7])
    expect(rez.scalari.t).toBe(12)
    // 5 flopi in CUMUL si adunarea de dupa apel
    expect(rez.flopi).toBe(6)
    expect(numara(program, formeDin({ x }), 0).flopi).toBe(6)
    expect(urma(parseaza(CU_APEL.replace('CUMUL', 'CUMUL_STOP')), { x }).final).toBe('stop')
  })

  it('când ieșirea depinde de date, numărătoarea fără calcul merge pe ramura care continuă și spune că a ales', () => {
    const program = parseaza(PANA_LA_NEGATIV)
    const oprita = urma(program, { x: [1, 2, -1, 4] })
    expect(oprita.final).toBe('gata')
    expect(oprita.scalari.s).toBe(3)
    expect(oprita.flopi).toBe(2)
    expect(urma(program, { x: [1, 2, 3, 4] }).flopi).toBe(4)
    const numarat = numara(program, formeDin({ x: [1, 2, -1, 4] }), 0)
    expect(numarat.flopi).toBe(4)
    expect(numarat.ramuraAleasa).toBe(true)
    expect(numarat.oprit).toBe(false)
    // o iesire pe contoare, in adancul ramurii mai scumpe a unui "dacă" pe date, incheie si numaratoarea
    const inRamura = parseaza('s ← 0\ndacă x_1 > 0 atunci\n    pentru k = 1 : n\n        dacă k = 2 atunci ieși\n        s ← s + x_k\naltfel\n    s ← -1\nt ← 2 s')
    const rulat = urma(inRamura, { x })
    expect(rulat.flopi).toBe(1)
    expect(rulat.scalari.t).toBeUndefined()
    expect(numara(inRamura, formeDin({ x }), 0).flopi).toBe(1)
  })

  it('în Python devine return cu ieșirile funcției, date sau deduse', () => {
    expect(emitePython(parseaza(CUMUL), { nume: 'cumul', intrari: VECTOR, iesiri: ['x', 's'] }).cod).toContain('        if k + 1 == n:\n            return x, s\n')
    // fara lista de iesiri, functia intoarce scalarul scris, si la iesire, si la sfarsit
    expect(emitePython(parseaza(PANA_LA_NEGATIV), { nume: 'suma', intrari: VECTOR }).cod.match(/^ +return s$/gm)).toHaveLength(2)
  })

  it.skipIf(faraPython)('fișierul Python rulează și dă rezultatele interpretorului (cere Python cu NumPy)', () => {
    expect(inPython(CUMUL, { nume: 'cumul', intrari: VECTOR, iesiri: ['x', 's'] }, { x }).valori).toEqual([[1, 3, 7], 11])
    // iesirea luata, apoi neluata
    expect(inPython(PANA_LA_NEGATIV, { nume: 'suma', intrari: VECTOR }, { x: [1, 2, -1, 4] }).valori).toEqual([3])
    expect(inPython(PANA_LA_NEGATIV, { nume: 'suma', intrari: VECTOR }, { x: [1, 2, 3, 4] }).valori).toEqual([10])
    // functia algoritmului apelat se intoarce din bucla, iar programul continua
    const apel = inPython(CU_APEL, { nume: 'program', intrari: VECTOR, iesiri: ['t', 'y'] }, { x })
    expect(apel.cod).toContain('            return x, s\n')
    expect(apel.valori).toEqual([urma(parseaza(CU_APEL), { x }).scalari.t, [1, 3, 7]])
  })
})

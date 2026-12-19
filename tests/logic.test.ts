// Conditiile compuse: "și" (si "si", "and") si "sau" (si "or"), cu paranteze; "și" leaga mai
// strans decat "sau". Partea a doua se evalueaza doar cand prima nu hotaraste rezultatul.
import { spawnSync } from 'node:child_process'
import { describe, expect, it } from 'vitest'
import { nrIteratii } from '../src/comparatie'
import { evaluari, variabilePeLinie } from '../src/motor/analiza'
import { urma, type Intrari } from '../src/motor/interpretor'
import { formeDin, numara } from '../src/motor/numarare'
import { parseaza } from '../src/motor/parser'
import { emitePython, type OptiuniPython } from '../src/motor/python'
import { inEngleza } from '../src/motor/traducere'

// Conditia lui GQR de pe slide (capturi/dosare/d3/GQR.md): la k > s elementul β_k nu exista, iar
// prima parte, pe contoare, il fereste pe al doilea de citire.
const CU_PAZA = `s ← lungime(β)
t ← 0
pentru k = n : -1 : 1
    dacă k ≤ s și β_k ≠ 0 atunci
        t ← t + β_k`
// aceleasi trei comparatii, cu si fara paranteze
const TABEL = `t ← 0
dacă a = 1 sau b = 1 și c = 1 atunci t ← 1
u ← 0
dacă (a = 1 sau b = 1) și c = 1 atunci u ← 1`
// bucla se opreste la toleranta sau la numarul de iteratii, care vine primul
const BUCLA = `k ← 0
e ← ‖x‖
cât timp e > tol și k < maxiter
    x ← x / 2
    e ← ‖x‖
    k ← k + 1`
const TREI = [0, 1].flatMap((a) => [0, 1].flatMap((b) => [0, 1].map((c) => ({ a, b, c }))))

// testele care ruleaza fisierul generat se sar cand nu exista Python cu NumPy
const faraPython = spawnSync('python', ['-c', 'import numpy'], { encoding: 'utf8' }).status !== 0

// Fisierul generat, cu `coada` adaugata exemplului de la sfarsit: ultima linie tiparita, citita ca JSON.
function inPython(sursa: string, opt: OptiuniPython, coada: string): unknown {
  const python = spawnSync('python', ['-X', 'utf8', '-'], { input: `${emitePython(parseaza(sursa), opt).cod}    import json\n    ${coada}\n`, encoding: 'utf8' })
  expect(python.status, python.stderr).toBe(0)
  return JSON.parse(python.stdout.trim().split('\n').at(-1)!)
}

describe('condițiile compuse', () => {
  it('se parsează în toate scrierile; "și" leagă mai strâns decât "sau", iar parantezele schimbă gruparea', () => {
    const cond = (text: string) => (parseaza(`dacă ${text} atunci stop`).instr[0] as { cond: unknown }).cond
    const cmp = (nume: string) => ({ tip: 'cmp', op: '<', a: { tip: 'var', nume }, b: { tip: 'num', v: 1 } })
    for (const [si, sau] of [['și', 'sau'], ['si', 'SAU'], ['and', 'or'], ['ȘI', 'Or']]) {
      expect(cond(`a < 1 ${sau} b < 1 ${si} c < 1`), si).toEqual({ tip: 'logic', op: 'sau', a: cmp('a'), b: { tip: 'logic', op: 'si', a: cmp('b'), b: cmp('c') } })
      expect(cond(`(a < 1 ${sau} b < 1) ${si} c < 1`), sau).toEqual({ tip: 'logic', op: 'si', a: { tip: 'logic', op: 'sau', a: cmp('a'), b: cmp('b') }, b: cmp('c') })
    }
    expect(parseaza('cât timp e > tol și k < maxiter\n    k ← k + 1').instr[0]).toMatchObject({ tip: 'cattimp', cond: { tip: 'logic', op: 'si' } })
    // partile legate sunt comparatii
    expect(() => parseaza('dacă k și e > tol atunci stop')).toThrow(/comparație/)
    // cuvintele nu mai pot fi nume de variabile
    expect(() => parseaza('sau ← 1')).toThrow()
    expect(variabilePeLinie(parseaza(CU_PAZA)).get(4)).toEqual(['k', 's'])
    expect(inEngleza('cât timp e > tol și k < maxiter')).toBe('while e > tol and k < maxiter')
    expect(inEngleza('dacă a = 1 sau b = 1 atunci stop')).toBe('if a = 1 or b = 1 then stop')
  })

  it('rulează ca tabelul de adevăr, cu și fără paranteze', () => {
    for (const v of TREI) {
      const rez = urma(parseaza(TABEL), v)
      expect(rez.final).toBe('gata')
      expect(rez.scalari.t, JSON.stringify(v)).toBe(v.a || (v.b && v.c) ? 1 : 0)
      expect(rez.scalari.u, JSON.stringify(v)).toBe((v.a || v.b) && v.c ? 1 : 0)
    }
  })

  it('partea a doua nu se evaluează când prima hotărăște: β_k nu se citește în afara vectorului', () => {
    const intrari = { β: [2, 5], n: 3 }
    const program = parseaza(CU_PAZA)
    const rez = urma(program, intrari)
    expect(rez.final, rez.eroare).toBe('gata')
    expect(rez.scalari.t).toBe(7)
    expect(rez.flopi).toBe(2)
    expect(numara(program, formeDin(intrari), 0).flopi).toBe(2)
    // la k = 3 partea sarita ramane cum e scrisa, cu indicele ei; la k = 2 are valori
    const conditii = rez.pasi.filter((p) => p.fel === 'conditie')
    expect(conditii[0]).toMatchObject({ adevarat: false, celule: [] })
    expect(conditii[0].formula).toContain('3 \\le 2 \\text{ și } \\beta_{3} \\ne 0 \\;\\Rightarrow\\; \\text{fals}')
    expect(conditii[1].formula).toContain('2 \\le 2 \\text{ și } 5 \\ne 0 \\;\\Rightarrow\\; \\text{adevărat}')
    // la fel "sau": x_3 nu exista
    const cuSau = urma(parseaza('k ← 3\nt ← 0\ndacă k > 2 sau x_k = 0 atunci t ← 1'), { x: [1, 2] })
    expect(cuSau.final, cuSau.eroare).toBe('gata')
    expect(cuSau.scalari.t).toBe(1)
  })

  it('numărătoarea fără calcul: partea pe contoare hotărăște când poate; altfel condiția e pe date', () => {
    const program = parseaza(BUCLA)
    const x = [8, 6]
    // toleranta opreste bucla dupa 5 iteratii; cu maxiter = 3, contorul
    for (const [maxiter, iteratii] of [[10, 5], [3, 3]]) {
      const intrari = { x, tol: 0.5, maxiter }
      const rez = urma(program, intrari)
      expect(nrIteratii(rez)).toBe(iteratii)
      expect(rez.flopi).toBe(3 + 5 * iteratii)
      expect(numara(program, formeDin(intrari), nrIteratii(rez)).flopi).toBe(rez.flopi)
    }
    // oricate iteratii i s-ar da, numaratoarea se opreste la maxiter
    const laMaxiter = numara(program, formeDin({ x, tol: 0.5, maxiter: 3 }), 100)
    expect(laMaxiter.flopi).toBe(3 + 5 * 3)
    expect(laMaxiter.catTimp).toBe(true)
    // amandoua partile pe date: a doua se numara de fiecare data si numaratoarea spune ca e o margine
    const douaParti = parseaza('t ← 0\ndacă x_1 > 0 și x_1 + x_2 > 0 atunci t ← 1')
    expect(urma(douaParti, { x: [-1, 5] }).flopi).toBe(0)
    expect(urma(douaParti, { x: [1, 5] }).flopi).toBe(1)
    const numarat = numara(douaParti, formeDin({ x: [-1, 5] }), 0)
    expect(numarat.flopi).toBe(1)
    expect(numarat.ramuraAleasa).toBe(true)
  })

  it('pentru panoul de convergență se înregistrează prima comparație a condiției, cu rezultatul ei', () => {
    const program = parseaza(BUCLA)
    // oprita de toleranta: ultima evaluare a primei comparatii e falsa
    const laToleranta = evaluari(urma(program, { x: [8, 6], tol: 0.5, maxiter: 10 }).pasi)
    expect(laToleranta.map((p) => p.stanga)).toEqual([10, 5, 2.5, 1.25, 0.625, 0.3125])
    expect(laToleranta.at(-1)).toMatchObject({ dreapta: 0.5, op: '>', texStanga: 'e', texDreapta: '\\mathit{tol}', adevarat: false })
    // oprita de contor: e > tol este inca adevarata, desi conditia intreaga e falsa
    const rez = urma(program, { x: [8, 6], tol: 0.5, maxiter: 3 })
    const laContor = evaluari(rez.pasi)
    expect(laContor.map((p) => p.stanga)).toEqual([10, 5, 2.5, 1.25])
    expect(laContor.at(-1)!.adevarat).toBe(true)
    expect(rez.pasi[laContor.at(-1)!.pas].adevarat).toBe(false)
  })

  it('în Python devin and și or, cu paranteze doar unde gruparea le cere', () => {
    const cod = (sursa: string, intrari: OptiuniPython['intrari']) => emitePython(parseaza(sursa), { nume: 'f', intrari }).cod
    const scalari = ['a', 'b', 'c'].map((nume) => ({ nume, tip: 'scalar' as const }))
    expect(cod(TABEL, scalari)).toContain('    if a == 1 or b == 1 and c == 1:\n')
    expect(cod(TABEL, scalari)).toContain('    if (a == 1 or b == 1) and c == 1:\n')
    expect(cod(BUCLA, [{ nume: 'x', tip: 'vector' }, { nume: 'tol', tip: 'scalar' }, { nume: 'maxiter', tip: 'scalar' }])).toContain('    while e > tol and k < maxiter:\n')
  })

  it.skipIf(faraPython)('fișierul Python rulează și dă rezultatele interpretorului (cere Python cu NumPy)', () => {
    // tabelul de adevar, pe cele opt cazuri
    const scalari = ['a', 'b', 'c'].map((nume) => ({ nume, tip: 'scalar' as const }))
    const tabel = inPython(TABEL, { nume: 'tabel', intrari: scalari, iesiri: ['t', 'u'], exemplu: { a: 0, b: 0, c: 0 } }, 'print(json.dumps([[float(v) for v in tabel(a, b, c)] for a in (0, 1) for b in (0, 1) for c in (0, 1)]))')
    expect(tabel).toEqual(TREI.map((v) => [urma(parseaza(TABEL), v).scalari.t, urma(parseaza(TABEL), v).scalari.u]))
    // Python sare si el partea a doua: beta[2] ar iesi din vector
    const paza: Intrari = { β: [2, 5], n: 3 }
    expect(inPython(CU_PAZA, { nume: 'paza', intrari: [{ nume: 'β', tip: 'vector' }, { nume: 'n', tip: 'scalar' }], iesiri: ['t'], exemplu: paza }, 'print(json.dumps(float(t)))')).toBe(urma(parseaza(CU_PAZA), paza).scalari.t)
    // n apare doar in conditia compusa si trebuie definit de functie
    expect(inPython('t ← 0\ndacă n > 1 și x_1 > 0 atunci t ← 1', { nume: 'doar_n', intrari: [{ nume: 'x', tip: 'vector' }], exemplu: { x: [3, 4] } }, 'print(json.dumps(float(t)))')).toBe(1)
    // bucla oprita de contor
    const bucla: Intrari = { x: [8, 6], tol: 0.5, maxiter: 3 }
    const rez = urma(parseaza(BUCLA), bucla)
    const intrari = [{ nume: 'x', tip: 'vector' as const }, { nume: 'tol', tip: 'scalar' as const }, { nume: 'maxiter', tip: 'scalar' as const }]
    expect(inPython(BUCLA, { nume: 'bucla', intrari, iesiri: ['x', 'e', 'k'], exemplu: bucla }, 'print(json.dumps([x_rez.tolist(), float(e), float(k)]))')).toEqual([rez.stare.x.d, rez.scalari.e, rez.scalari.k])
  })
})

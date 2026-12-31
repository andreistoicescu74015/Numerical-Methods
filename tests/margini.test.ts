// Numele indicilor pe marginile grilelor: ce scrie la fiecare oprire, în ce șir, cât loc ține; apoi lățimile
// coloanelor pe toată rularea. Ce ține de toate algoritmurile se verifică pe toată biblioteca.
import { describe, expect, it } from 'vitest'
import { BIBLIOTECA, algoritm, type Algoritm } from '../src/biblioteca'
import { fmtCelula } from '../src/componente/Grila'
import { scrieFractie } from '../src/fractie'
import { latimiColoane, latimiTablou, marginiLa, marginiOpriri, type Margini, type NumeMargine } from '../src/margini'
import { stareLa, urma, type Intrari } from '../src/motor/interpretor'
import type { Expr, Instr, Interval, Program } from '../src/motor/ast'
import { parseaza } from '../src/motor/parser'
import { matriceDin, vectorDin } from '../src/motor/valori'
import { opriri, stareInitiala, type Nivel } from '../src/niveluri'

const NIVELURI: Nivel[] = ['iteratie', 'tact', 'element']
const exemplul = (a: Algoritm): Intrari => Object.fromEntries(a.intrari.map((i) => [i.nume, i.exemplu]))

function ruleaza(sursa: string, intrari: Intrari, etape: Parameters<typeof opriri>[2] = null) {
  const program = parseaza(sursa)
  const rez = urma(program, intrari)
  const o = opriri(program, rez, etape)
  return { program, rez, o, margini: (nivel: Nivel) => marginiOpriri(program, rez, o, nivel) }
}
const dinBiblioteca = (id: string) => {
  const a = algoritm(id)!
  return ruleaza(a.sursa, exemplul(a), a.etape)
}

// "k 1; i 2-3; i_k 3 (2)": numele cu locul lor, iar în paranteză șirul, de la 1, când nu este primul
const scris = (l: NumeMargine[]) => l.map((x) => `${x.nume} ${x.de}${x.pana > x.de ? `-${x.pana}` : ''}${x.sir ? ` (${x.sir + 1})` : ''}`).join('; ')
const pe = (m: Map<string, Margini>, tablou: string) => [scris(m.get(tablou)!.linii), scris(m.get(tablou)!.coloane)]

describe('numele indicilor la o oprire', () => {
  it('GPP, tactul 4: k, intervalul lui i și, în afara lui, linia adusă; pe coloane k și intervalul lui j', () => {
    const m = dinBiblioteca('GPP').margini('tact')
    expect(pe(m[4], 'A')).toEqual(['k 1; i 2-3; i_k 3 (2)', 'k 1; j 2-3'])
    // un șir cu nume de o literă, unul cu "i_k", și un singur șir deasupra coloanelor
    expect(m[4].get('A')!.loc).toEqual({ linii: [1, 3], coloane: 1 })
  })

  it('când k și i_k cad pe aceeași linie, marginea le are pe amândouă, unul în afara celuilalt', () => {
    const { program, rez, margini } = dinBiblioteca('GPP')
    expect(pe(margini('tact')[6], 'A')).toEqual(['k 2; i_k 2 (2)', 'j 2-3'])
    const schimb = rez.pasi.filter((p) => p.fel === 'schimb' && p.scalari.k === 2)
    expect(schimb.map((p) => pe(marginiLa(program, p), 'A'))).toEqual([['k 2; i_k 2 (2)', 'j 2'], ['k 2; i_k 2 (2)', 'j 3']])
  })

  it('un indice ales rămâne pe margine cât ține trecerea buclei lui, și unde nu mai este citit', () => {
    const gpp = dinBiblioteca('GPP')
    // liniile 10-12 nu îl au pe i_k; la argmax-ul pasului următor este deja cel nou
    expect([1, 2, 3, 4, 5].map((k) => gpp.margini('tact')[k].get('A')!.linii.find((x) => x.nume === 'i_k')!.de)).toEqual([3, 3, 3, 3, 2])
    // la MPI l_k se alege în eliminarea dinăuntrul unei iterații; la normarea lui z, de după ea, nu mai este
    const { margini, o } = dinBiblioteca('MPI')
    const la = (linie: number) => margini('tact')[o.tact.findIndex((x) => x.linii[0] === linie)].get('B')!.linii.map((x) => x.nume)
    expect(la(11)).toContain('l_k')
    expect(la(28)).toEqual([])
    // la nivelul elementului sunt doar indicii liniei
    const { program, rez } = gpp
    expect(pe(marginiLa(program, rez.pasi.filter((p) => p.linie === 12 && p.scalari.k === 1).at(-1)!), 'A')).toEqual(['k 1; i 3', 'k 1; j 3'])
  })

  it('JACOBI: numai i, la stânga lui A; o acoladă peste coloane ar spune că a_ii înseamnă toate', () => {
    const m = dinBiblioteca('JACOBI').margini('iteratie')
    expect(pe(m[2], 'A')).toEqual(['i 1-2', ''])
    expect(m[2].get('A')!.loc).toEqual({ linii: [1], coloane: 0 })
    // variabila unei sume nu ține o valoare după pas, iar vectorii sistemului nu au nume
    for (const t of ['x', 'b', 'y', 'r']) expect(pe(m[2], t), t).toEqual(['', ''])
    // la un element, a_ii este o singură celulă, deci i stă pe amândouă marginile
    const element = dinBiblioteca('JACOBI')
    const k = element.rez.pasi.findIndex((p) => p.fel === 'atrib' && p.scalari.i === 2)
    expect(pe(element.margini('element')[k + 1], 'A')).toEqual(['i 2', 'i 2'])
  })

  it('un vector are nume când nu este nicio matrice', () => {
    expect(pe(dinBiblioteca('RFG').margini('tact')[2], 'x')).toEqual(['i 1-3; k 1 (2)', ''])
    expect(pe(dinBiblioteca('SQR').margini('tact')[1], 'β')).toEqual(['', ''])
  })

  it('o mărime (n) se scrie doar când nu este alt nume pe axa ei; un indice compus și unul legat, niciodată', () => {
    const { margini } = ruleaza('a_nn ← 2 a_nn\npentru i = 1 : n\n    a_ii ← a_{i,n} + a_nn\npentru i = 1 : n-1\n    a_{i+1,i} ← Σ_{s=1}^{n} a_is', { A: [[1, 2], [3, 4]] })
    const m = margini('iteratie')
    expect(pe(m[1], 'A')).toEqual(['n 2', 'n 2'])
    expect(pe(m[2], 'A')).toEqual(['i 1', 'i 1'])
    expect(pe(m[4], 'A')).toEqual(['i 1', 'i 1'])
  })

  it('un indice ales care a trecut de marginea tabloului nu se mai scrie, iar la mai multe valori rămâne ultima', () => {
    const { margini } = ruleaza('i ← 1\ncât timp i ≤ 2\n    x_i ← 2 x_i\n    i ← i + 1', { x: [1, 2] })
    expect(margini('tact').map((m) => pe(m, 'x')[0])).toEqual(['', 'i 1', 'i 1', 'i 2', 'i 2', '', ''])
    expect(margini('iteratie').map((m) => pe(m, 'x')[0])).toEqual(['', 'i 1', 'i 1', 'i 2', ''])
  })

  it('la mai multe alegeri într-o oprire, indicele ales este pe ultima linie folosită, nu pe un interval', () => {
    const { margini } = ruleaza('pentru t = 1 : 1\n    pentru k = 1 : 3\n        r ← 4 - k\n        a_rk ← 0', { A: [[1, 2, 3], [4, 5, 6], [7, 8, 9]] })
    expect(pe(margini('iteratie')[1], 'A')).toEqual(['r 1', 'k 1-3'])
  })

  it('variabila unei sume nu se ia drept indicele cu același nume al unei bucle terminate', () => {
    const { program, rez } = ruleaza('pentru i = 1 : n\n    a_ii ← 2 a_ii\ns ← Σ_{i=1}^{n} a_ii', { A: [[1, 2], [3, 4]] })
    const suma = rez.pasi.find((p) => p.linie === 3)!
    // bucla s-a încheiat cu i = 2, care a rămas între scalari
    expect(suma.scalari.i).toBe(2)
    expect([...marginiLa(program, suma)]).toEqual([])
  })
})

// Algoritmii pe care s-au numărat pașii din primul test de mai jos. Lista nu crește: unul nou se verifică prin
// proprietatea testului de după el, care nu depinde de câți sunt.
const NUMARATI = ['matvec', 'matmul', 'LTRIS', 'UTRIS', 'UTRISb', 'G', 'Gb', 'GPP', 'GPPb', 'LU', 'CHOL', 'S_G', 'S_GPP', 'JACOBI', 'GS', 'KACZMARZ', 'RFG', 'QR', 'SQR', 'MP', 'MPI']

// Elementele de matrice scrise pe fiecare linie a pseudocodului, cu numele fiecărui indice; null: indicele nu este
// un nume (k + 1).
function elementeScrise(program: Program): Map<number, (string | null)[][]> {
  const rez = new Map<number, (string | null)[][]>()
  const numele = (x: Expr | Interval | null) => (x?.tip === 'var' ? x.nume : x?.tip === 'elem' ? x.sursa : null)
  const mergi = (l: Instr[]): void =>
    l.forEach((s) => {
      for (const t of s.tip === 'atrib' ? [s.tinta] : s.tip === 'schimb' ? [s.a, s.b] : []) if (t.tip === 'elem' && t.idx.length === 2) rez.set(s.linie, [...(rez.get(s.linie) ?? []), t.idx.map(numele)])
      if (s.tip === 'daca') mergi([...s.atunci, ...(s.altfel ?? [])])
      else if ('corp' in s) mergi(s.corp)
    })
  mergi(program.instr)
  return rez
}

describe('numele indicilor pe toată biblioteca', () => {
  it('fiecare pas care lucrează cu elemente de matrice are cel puțin un nume, pe o linie sau o coloană atinsă', () => {
    let pasi = 0
    for (const a of BIBLIOTECA) {
      const { program, rez } = dinBiblioteca(a.id)
      for (const p of rez.pasi) {
        const m = marginiLa(program, p)
        for (const [t, x] of m) {
          for (const n of x.linii) expect(p.celule.some((c) => c.nume === t && c.i === n.de), `${a.id}, linia ${p.linie}: ${n.nume}`).toBe(true)
          for (const n of x.coloane) expect(p.celule.some((c) => c.nume === t && c.j === n.de), `${a.id}, linia ${p.linie}: ${n.nume}`).toBe(true)
        }
        // A x și ‖x‖ iau tablouri întregi, iar A(1:k, 1:k) un bloc dat doar prin intervale: acolo nu este niciun indice
        const linie = a.sursa.split('\n')[p.linie - 1] ?? ''
        const peElemente = (p.fel === 'atrib' || p.fel === 'schimb') && /_[a-zμ]{2}|_\{|[A-Z]\((?![^(),]*:[^(),]*,[^(),]*:)/.test(linie) && p.celule.some((c) => c.j !== undefined)
        if (!peElemente) continue
        if (NUMARATI.includes(a.id)) pasi++
        expect([...m.keys()].some((t) => rez.stare[t].tip === 'matrice'), `${a.id}: ${linie.trim()}`).toBe(true)
      }
    }
    // un pas pierdut la unul dintre ei se vede în număr
    expect(NUMARATI.filter((id) => !algoritm(id))).toEqual([])
    expect(pasi).toBe(623)
  })

  it('la orice algoritm, numele indicilor unui element scris stau pe linia și pe coloana lui', () => {
    for (const a of BIBLIOTECA) {
      const { program, rez } = dinBiblioteca(a.id)
      const scrise = elementeScrise(program)
      for (const p of rez.pasi) {
        for (const c of p.celule.filter((x) => x.rol === 'scris' && x.j !== undefined)) {
          // elementele liniei care pot fi celula aceasta: pe o linie pot fi mai multe instrucțiuni, iar la ↔ sunt două
          const ale = (scrise.get(p.linie) ?? []).filter((idx) => idx.every((nume, k) => nume === null || p.scalari[nume] === [c.i, c.j][k]))
          if (!ale.length) continue
          const m = marginiLa(program, p).get(c.nume)
          const pus = (nume: string | null, l: NumeMargine[] | undefined, loc: number) => nume === null || !!l?.some((x) => x.nume === nume && x.de === loc && x.pana === loc)
          expect(ale.some(([i, j]) => pus(i, m?.linii, c.i) && pus(j, m?.coloane, c.j!)), `${a.id}, linia ${p.linie}: ${c.nume}(${c.i}, ${c.j}), ${JSON.stringify(ale)}`).toBe(true)
        }
      }
    }
  })

  it('un nume stă în același șir la toate opririle, două nume nu se ating în același șir, iar locul nu se schimbă', () => {
    for (const a of BIBLIOTECA)
      for (const nivel of NIVELURI) {
        const toate = dinBiblioteca(a.id).margini(nivel)
        const sir = new Map<string, number>()
        for (const m of toate)
          for (const [t, x] of m) {
            expect(x.loc, `${a.id}, ${nivel}, ${t}`).toEqual(toate[0].get(t)!.loc)
            expect(x.loc.coloane).toBe([...m.values()][0].loc.coloane)
            for (const axa of ['linii', 'coloane'] as const) {
              const l = x[axa]
              for (const n of l) {
                const cheie = `${t}:${axa}:${n.nume}`
                expect(sir.get(cheie) ?? n.sir, `${a.id}, ${nivel}, ${cheie}`).toBe(n.sir)
                sir.set(cheie, n.sir)
                expect(l.some((y) => y !== n && y.sir === n.sir && y.de <= n.pana && n.de <= y.pana), `${a.id}, ${nivel}, ${cheie}`).toBe(false)
                expect(axa === 'linii' ? x.loc.linii[n.sir] >= n.nume.length : n.sir < x.loc.coloane).toBe(true)
              }
            }
          }
      }
  })
})

describe('lățimile coloanelor', () => {
  it('cel mai lung text al fiecărei coloane, cu scrierea aleasă', () => {
    const t = matriceDin([[1 / 3, -2], [0.25, 10]])
    expect(latimiTablou(t)).toEqual([6, 2])
    expect(latimiTablou(t, scrieFractie)).toEqual([3, 2])
    expect(latimiTablou(vectorDin([-1.5, 7]))).toEqual([4])
  })

  it('țin toată rularea: niciun text, zecimal sau fracție, nu trece de coloana lui, nici înaintea primului pas', () => {
    for (const a of BIBLIOTECA) {
      const { rez, o } = dinBiblioteca(a.id)
      for (const scrie of [fmtCelula, scrieFractie]) {
        const latimi = latimiColoane(rez, scrie)
        const atinse = new Map([...latimi].map(([t, l]) => [t, l.map(() => 1)]))
        for (const x of o.element)
          for (const [t, tab] of Object.entries(x.fel === 'inceput' ? stareInitiala(rez) : stareLa(rez, x.pana)))
            latimiTablou(tab, scrie).forEach((l, j) => (atinse.get(t)![j] = Math.max(atinse.get(t)![j], l)))
        expect(latimi, a.id).toEqual(atinse)
      }
    }
  })

  it('socotite de mână: cel mai lung text de pe toată urma, și la un tablou creat pe parcurs', () => {
    // a_11 = 1, apoi 0.3333, apoi 1 din nou; coloana 2 nu se scrie
    expect(latimiColoane(ruleaza('a_11 ← a_11 / 3\na_11 ← 1\na_21 ← -a_21 / 3', { A: [[1, 10], [2, 5]] }).rez).get('A')).toEqual(['-0.6667'.length, '10'.length])
    expect(latimiColoane(ruleaza('x ← b\ny ← b / 8', { b: [1, 200] }).rez)).toEqual(new Map([['b', [3]], ['x', [3]], ['y', ['0.125'.length]]]))
  })

  it('starea dinaintea primului pas intră și ea: vectorul scris de student poate fi mai lung decât cel normat', () => {
    const { rez } = ruleaza('y ← 0 y', { y: [0.12345, 1] })
    expect(latimiColoane(rez).get('y')).toEqual(['0.1235'.length])
  })
})

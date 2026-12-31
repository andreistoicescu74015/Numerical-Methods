// Structura unei rulări: ce zerouri strică și ce zerouri face fiecare operație. Umplerea benzii la pivotare și
// triunghiul de sub diagonală sunt cele din curs; un zero dat de o potrivire a numerelor nu este structură.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { algoritm, BIBLIOTECA } from '../src/biblioteca'
import { generator } from '../src/biblioteca/generatoare'
import { intrariDinDefinitii } from '../src/intrari'
import { stareLa, urma, type Intrari } from '../src/motor/interpretor'
import { setLimba } from '../src/motor/mesaje'
import { parseaza } from '../src/motor/parser'
import { opriri, type Nivel } from '../src/niveluri'
import { film, SEMNE, stratStructura, type TablouStructura } from '../src/structura'
import { formeDeTest, toateAleatoare } from '../src/teste'
import { TEXTE_STRUCTURA } from '../src/texte/structura'
import { banda, matrice } from './ajutor'
import { greseliText, TIPARE } from './tipare'

// filmul unui algoritm (id) sau al unui pseudocod, cu opririle lui
function cuFilm(sursa: string, intrari: Intrari, cifre?: number) {
  const alg = algoritm(sursa)
  const program = parseaza(alg?.sursa ?? sursa)
  const rez = urma(program, intrari, { cifre })
  return { rez, f: film({ program, intrari, rez }), o: opriri(program, rez, alg?.etape ?? null) }
}
const exemplul = (id: string): Intrari => Object.fromEntries(algoritm(id)!.intrari.map((i) => [i.nume, i.exemplu]))

// liniile tabloului, cu semnele cursului: "× + 0"; niciuna cât timp tabloul nu există
const linii = (s: TablouStructura | null): string[] => (s ? Array.from({ length: s.m }, (_, i) => s.semne.slice(i * s.n, (i + 1) * s.n).map((x) => SEMNE[x]).join(' ')) : [])
const cadre = ({ f, o }: ReturnType<typeof cuFilm>, nivel: Nivel, tablou: string) => o[nivel].map((x) => linii(f.la(x, tablou)))
const locuri = <T>(s: TablouStructura | null, lista: T[], x: T): string[] => lista.flatMap((y, i) => (y === x ? [`${Math.floor(i / s!.n) + 1}:${(i % s!.n) + 1}`] : []))

// tridiagonală cu elementele mari sub diagonală: pivotarea alege la fiecare pas linia de dedesubt
const T = [[1, 2, 0, 0, 0], [4, 1, 3, 0, 0], [0, 5, 2, 1, 0], [0, 0, 6, 1, 2], [0, 0, 0, 7, 3]]
// a_23 devine 3 - 1 · 3 = 0 la primul pas al eliminării, deși nicio linie nu are vreun zero
const POTRIVIRE = [[1, 2, 3], [1, 4, 3], [2, 1, 5]]

describe('filmul structurii', () => {
  it('pe o tridiagonală cu pivoții sub diagonală, GPPb umple a doua supradiagonală, iar Gb păstrează banda', () => {
    // Teorema 2.10 din cartea cursului: U are cel mult q + r = 2 diagonale peste cea principală
    const cu = cuFilm('GPPb', { A: T, r: 1, q: 1 })
    expect(cu.f.sursa).toBe('vecine')
    expect(cadre(cu, 'iteratie', 'A').slice(0, 5)).toEqual([
      ['× × 0 0 0', '× × × 0 0', '0 × × × 0', '0 0 × × ×', '0 0 0 × ×'],
      ['× × + 0 0', '∅ × × 0 0', '0 × × × 0', '0 0 × × ×', '0 0 0 × ×'],
      ['× × × 0 0', '0 × × + 0', '0 ∅ × × 0', '0 0 × × ×', '0 0 0 × ×'],
      ['× × × 0 0', '0 × × × 0', '0 0 × × +', '0 0 ∅ × ×', '0 0 0 × ×'],
      ['× × × 0 0', '0 × × × 0', '0 0 × × ×', '0 0 0 × ×', '0 0 0 ∅ ×'],
    ])
    // teorema 2.9: fără pivotare, U are cel mult q = 1
    const fara = cuFilm('Gb', { A: T, r: 1, q: 1 })
    expect(fara.f.sursa).toBe('vecine')
    expect(cadre(fara, 'iteratie', 'A').slice(0, 5)).toEqual([
      ['× × 0 0 0', '× × × 0 0', '0 × × × 0', '0 0 × × ×', '0 0 0 × ×'],
      ['× × 0 0 0', '∅ × × 0 0', '0 × × × 0', '0 0 × × ×', '0 0 0 × ×'],
      ['× × 0 0 0', '0 × × 0 0', '0 ∅ × × 0', '0 0 × × ×', '0 0 0 × ×'],
      ['× × 0 0 0', '0 × × 0 0', '0 0 × × 0', '0 0 ∅ × ×', '0 0 0 × ×'],
      ['× × 0 0 0', '0 × × 0 0', '0 0 × × 0', '0 0 0 × ×', '0 0 0 ∅ ×'],
    ])
    for (const nivel of ['iteratie', 'tact', 'element'] as const) expect(cadre(fara, nivel, 'A').flat().join(''), nivel).not.toContain('+')
  })

  it('banda se umple la fel pentru orice lățimi: q + r diagonale cu pivotare, q fără', () => {
    for (const [r, q] of [[1, 1], [2, 1], [1, 2]]) {
      const A = banda(7, r, q, generator(10 * r + q)).map((l, i) => l.map((x, j) => (i - j === r ? 50 + i : x)))
      const peste = (id: string) => {
        const { f, o } = cuFilm(id, { A, r, q })
        const s = f.la(o.element.at(-1)!, 'A')!
        return Math.max(...s.semne.map((x, k) => (x === 'nenul' ? (k % 7) - Math.floor(k / 7) : 0)))
      }
      expect([peste('Gb'), peste('GPPb')], `r = ${r}, q = ${q}`).toEqual([q, q + r])
    }
  })

  it('un zero dat de o potrivire a numerelor nu este structură', () => {
    const cu = cuFilm('G', { A: POTRIVIRE })
    const { rez, f, o } = cu
    expect(f.sursa).toBe('vecine')
    expect(matrice(rez, 'A')[1][2]).toBe(0)
    expect(cadre(cu, 'iteratie', 'A').at(-1)).toEqual(['× × ×', '0 × ×', '0 0 ×'])
    // celula spune că valoarea ei de aici este 0, de la pasul în care devine 0
    const scris = rez.pasi.findIndex((p) => p.scrieri.some((w) => w.i === 2 && w.j === 3))
    o.element.forEach((x) => {
      const s = f.la(x, 'A')!
      expect(locuri(s, s.adaos, 'intamplator'), `pasul ${x.pana + 1}`).toEqual(x.pana >= scris ? ['2:3'] : [])
    })
  })

  it('o rulare oprită la un pivot nul din întâmplare se citește tot dintr-o rulare vecină, care nu se oprește', () => {
    const { rez, f, o } = cuFilm('G', { A: [[1, 1, 1], [1, 1, 2], [2, 1, 1]] })
    expect(rez.final).toBe('eroare')
    expect(f.sursa).toBe('vecine')
    const s = f.la(o.element.at(-1)!, 'A')!
    expect(linii(s)).toEqual(['× × ×', '0 × ×', '0 × ×'])
    expect(locuri(s, s.adaos, 'intamplator')).toEqual(['2:2'])
  })

  it('la fiecare oprire dă zerourile stricate și cele făcute de la oprirea dinainte, la orice nivel', () => {
    for (const a of BIBLIOTECA) {
      const { rez, f, o } = cuFilm(a.id, exemplul(a.id))
      for (const nume of Object.keys(rez.stare)) {
        const sfarsit = (['iteratie', 'tact', 'element'] as const).map((nivel) => {
          let era: boolean[] | null = null
          for (const x of o[nivel]) {
            const s = f.la(x, nume)
            const loc = `${a.id}, ${nivel}, ${nume}, pașii ${x.de + 1}-${x.pana + 1}`
            const valori = x.fel === 'inceput' ? null : stareLa(rez, x.pana)[nume]
            if (valori) expect(s!.semne.length, loc).toBe(valori.d.length)
            const este: boolean[] | null = s && s.semne.map((y) => y === 'nenul' || y === 'umplut')
            s?.semne.forEach((y, i) => {
              if (y === 'umplut') expect(era?.[i], loc).toBe(false)
              if (y === 'nou') expect(era?.[i], loc).toBe(true)
              // un zero ținut nu are de ce să fie anunțat drept făcut acum; "fie" golește tabloul
              if (y === 'zero' && !rez.pasi.slice(x.de, x.pana + 1).some((p) => p.fel === 'fie')) expect(era?.[i] ?? false, loc).toBe(false)
            })
            era = este
          }
          return era
        })
        expect(sfarsit[1], `${a.id}, ${nume}`).toEqual(sfarsit[2])
        expect(sfarsit[0], `${a.id}, ${nume}`).toEqual(sfarsit[2])
      }
    }
  })

  it('starea de la început are doar × și 0, iar un tablou care nu există încă nu are structură', () => {
    const { f, o } = cuFilm('GPP', { A: T })
    expect(linii(f.la(o.tact[0], 'A'))).toEqual(['× × 0 0 0', '× × × 0 0', '0 × × × 0', '0 0 × × ×', '0 0 0 × ×'])
    expect(f.la(o.tact[0], 'p')).toBeNull()
    expect(f.la(o.tact[0], 'B')).toBeNull()
  })

  it('o celulă pe care "fie" a făcut-o, dar nu are încă o valoare, nu este un zero stricat de prima ei valoare', () => {
    const cu = cuFilm('fie y[2]\ny_1 ← x_1\ny_2 ← 0\ny_2 ← y_2 + x_2', { x: [1, 2] })
    expect(cadre(cu, 'element', 'y')).toEqual([[], ['0', '0'], ['×', '0'], ['×', '0'], ['×', '+'], ['×', '×']])
  })

  it('un tablou înlocuit cu altul de altă mărime nu se compară cu cel vechi', () => {
    const cu = cuFilm('x ← x(2:3)', { x: [0, 1, 0] })
    expect(cadre(cu, 'element', 'x')).toEqual([['0', '×', '0'], ['×', '0'], ['×', '0']])
  })
})

describe('alegerea rulării vecine', () => {
  it('la egalitate de pivoți se încearcă mai multe semințe: pe intrări "aleator" se găsește mereu una', () => {
    for (const id of ['GPP', 'GPPb', 'S_GPP']) {
      const a = algoritm(id)!
      for (let s = 1; s <= 20; s++) {
        const intrari = intrariDinDefinitii(toateAleatoare(a, formeDeTest(a).at(-1)!, generator(s)))
        expect(cuFilm(id, intrari).f.sursa, `${id}, sămânța ${s}`).toBe('vecine')
      }
    }
  })

  it('când nicio rulare vecină nu face aceiași pași, zerourile sunt cele ale valorilor scrise, iar filmul o spune', () => {
    const cu = cuFilm('dacă a_11 = a_22 atunci\n    a_12 ← a_12 - a_22', { A: [[1, 1], [2, 1]] })
    expect(cu.f.sursa).toBe('proprii')
    expect(cadre(cu, 'element', 'A').at(-2)).toEqual(['× ∅', '× ×'])
    expect(cu.f.la(cu.o.element.at(-1)!, 'A')!.adaos).toEqual([null, null, null, null])
  })

  it('pașii unui algoritm chemat trebuie să fie și ei aceiași: alt pivot în GPP înseamnă altă structură', () => {
    // în prima coloană sunt doi pivoți egali; rămâne linia 1, deci zerourile ei de la dreapta nu se umplu
    for (let n = 3; n <= 8; n++) {
      const A = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === 0 ? [1, 2][j] ?? 0 : i === 1 ? (j ? 1 : -1) : i === j ? 9 : 0)))
      const cu = cuFilm('[U, p] ← GPP(A)', { A })
      expect(cu.f.sursa, `n = ${n}`).toBe('vecine')
      expect(cadre(cu, 'element', 'U').at(-1)![0], `n = ${n}`).toBe(['×', '×', ...Array(n - 2).fill('0')].join(' '))
    }
  })

  it('o rulare cu 3 cifre are structura celei cu 16: valoarea 0 dată de rotunjire nu este un zero al ei', () => {
    const { rez, f, o } = cuFilm('S_G', { A: [[1e-4, 1], [1, 1]], b: [1, 2] }, 3)
    expect(rez.stare.x.d[0]).toBe(0)
    expect(f.sursa).toBe('vecine')
    const s = f.la(o.element.at(-1)!, 'x')!
    expect([linii(s), s.adaos]).toEqual([['×', '×'], ['intamplator', null]])
  })
})

describe('un zero ratat de rotunjiri și un număr mic', () => {
  it('elementul anulat de o rotație calculată este zero, chiar dacă iese de ordinul 1e-16', () => {
    const ROTATIE = `ρ ← √(a_11^2 + a_21^2)
c ← a_11 / ρ; s ← a_21 / ρ
pentru j = 1 : 2
    τ ← a_1j
    a_1j ← c τ + s a_2j
    a_2j ← c a_2j - s τ`
    const resturi = Array.from({ length: 12 }, (_, k) => {
      const cu = cuFilm(ROTATIE, { A: [[2 + k / 7, 1], [1, 3]] })
      expect(cu.f.sursa).toBe('vecine')
      expect(cadre(cu, 'iteratie', 'A').at(-1), `k = ${k}`).toEqual(['× ×', '0 ×'])
      return cu.rez.stare.A.d[2]
    })
    // măcar la una dintre ele rămâne un rest nenul, altfel testul nu ar încerca nimic
    expect(resturi.some((x) => x !== 0)).toBe(true)
  })

  it('după o trecere Gauss-Seidel ultima ecuație este verificată, deci ultima componentă a lui r este zero', () => {
    const { rez, f, o } = cuFilm('GS', exemplul('GS'))
    const n = rez.stare.r.d.length
    const trecute = o.iteratie.filter((x) => x.fel === 'lucru').slice(1)
    expect(trecute.length).toBeGreaterThan(3)
    for (const x of trecute) {
      const s = f.la(x, 'r')!.semne
      expect(['zero', 'nou'], `pasul ${x.pana + 1}`).toContain(s[n - 1])
      expect(s.slice(0, n - 1), `pasul ${x.pana + 1}`).toEqual(Array(n - 1).fill('nenul'))
    }
  })

  it('un pivot foarte mic este nenul, la fel și o soluție fără nicio cifră corectă', () => {
    const { f, o } = cuFilm('S_G', { A: [[1e-20, 1], [1, 1]], b: [1, 2] })
    for (const x of o.element) expect(f.la(x, 'A')!.semne[0], `pasul ${x.pana + 1}`).toBe('nenul')
    expect(linii(f.la(o.element.at(-1)!, 'x'))).toEqual(['×', '×'])
  })
})

describe('valorile păstrate în locul zerourilor', () => {
  const pastrate = (cu: ReturnType<typeof cuFilm>, tablou: string) => {
    const s = cu.f.la(cu.o.element.at(-1)!, tablou)!
    return { linii: linii(s), pastrate: locuri(s, s.adaos, 'pastrat') }
  }

  it('sub diagonală eliminarea face zerouri, iar în locul lor stau multiplicatorii', () => {
    const cu = cuFilm('G', { A: [[2, 1, 1], [1, 3, 1], [1, 1, 4]] })
    expect(cadre(cu, 'iteratie', 'A').slice(0, 3)).toEqual([['× × ×', '× × ×', '× × ×'], ['× × ×', '∅ × ×', '∅ × ×'], ['× × ×', '0 × ×', '0 ∅ ×']])
    expect(pastrate(cu, 'A').pastrate).toEqual(['2:1', '3:1', '3:2'])
    // un multiplicator nul nu este o valoare păstrată: elementul era deja zero
    expect(pastrate(cuFilm('G', { A: [[2, 1, 1], [0, 3, 1], [1, 1, 4]] }), 'A').pastrate).toEqual(['3:1', '3:2'])
  })

  it('locul lui r_kk ține un timp pe u_kk, dar nu este niciodată un zero al matricei', () => {
    for (const id of ['QR', 'SQR']) {
      const cu = cuFilm(id, exemplul(id))
      const n = (cu.rez.stare.A as { n: number }).n
      for (const x of cu.o.element) for (let k = 0; k < n; k++) expect(cu.f.la(x, 'A')!.semne[k * n + k], `${id}, pasul ${x.pana + 1}`).toBe('nenul')
    }
    // la RFG, x este un vector: x_k primește întâi u_k, apoi -σ
    const rfg = cuFilm('RFG', { x: [2, -1, 2], k: 1 })
    for (const x of rfg.o.element) expect(rfg.f.la(x, 'x')!.semne[0], `pasul ${x.pana + 1}`).toBe('nenul')
    expect(pastrate(rfg, 'x')).toEqual({ linii: ['×', '0', '0'], pastrate: ['2:1', '3:1'] })
  })

  it('un loc împrumutat se recunoaște după trecerea buclei: un element scris acolo mai târziu nu schimbă zeroul de dinainte', () => {
    const A = [[2, 1, 1], [1, 3, 1], [1, 1, 4]]
    // a_{k+1,k} primește u, apoi, în aceeași trecere a lui k, un element al matricei; a_31 rămâne cu u
    const reflector = cuFilm('pentru k = 1 : 1\n    pentru i = k+1 : n\n        a_ik ← u_ik = a_ik / 2\n    a_{k+1,k} ← 7', { A })
    for (const x of reflector.o.element) expect(reflector.f.la(x, 'A')!.semne[3], `pasul ${x.pana + 1}`).toBe('nenul')
    expect(pastrate(reflector, 'A').pastrate).toEqual(['3:1'])
    // după eliminare, a_21 primește alt element: până atunci este un zero cu multiplicatorul în locul lui
    const { f, o } = cuFilm(`${algoritm('G')!.sursa}\na_21 ← 5`, { A })
    expect(f.la(o.element.at(-3)!, 'A')!.adaos[3]).toBe('pastrat')
    expect(f.la(o.element.at(-2)!, 'A')!.semne[3]).toBe('umplut')
  })

  it('elementele factorului U ale lui LU sunt ale lui, nu zerouri', () => {
    expect(pastrate(cuFilm('LU', { A: [[2, 1, 1], [1, 3, 1], [1, 1, 4]] }), 'A')).toEqual({ linii: ['× × ×', '× × ×', '× × ×'], pastrate: [] })
  })

  it('multiplicatorii ținuți în alt tablou sunt elemente ale lui', () => {
    const cu = cuFilm('fie L[2,1]\nL(1, 1) ← 1\nL(2, 1) ← μ_21 = a_21 / a_11', { A: [[2, 1], [1, 3]] })
    expect(pastrate(cu, 'L')).toEqual({ linii: ['×', '×'], pastrate: [] })
  })

  it('la interschimbarea liniilor întregi, multiplicatorul se mută cu tot cu zeroul lui', () => {
    const intreaga = algoritm('GPP')!.sursa.replace('pentru j = k : n', 'pentru j = 1 : n')
    const A = [[4, 1, 1], [1, 1, 3], [2, 3, 1]]
    const cu = cuFilm(intreaga, { A })
    // la pasul 2 liniile 2 și 3 se schimbă: multiplicatorii ajung 1/2, 1/4
    expect(matrice(cu.rez, 'A').slice(1).map((l) => l[0])).toEqual([0.5, 0.25])
    expect(cu.f.sursa).toBe('vecine')
    for (const x of cu.o.element.filter((y) => y.pana >= 20)) expect(cu.f.la(x, 'A')!.semne.filter((_, i) => i === 3 || i === 6), `pasul ${x.pana + 1}`).toEqual(['zero', 'zero'])
    expect(pastrate(cu, 'A')).toEqual({ linii: ['× × ×', '0 × ×', '0 0 ×'], pastrate: ['2:1', '3:1', '3:2'] })
    // schimbat cu un element al matricei, acela ajunge în locul zeroului
    expect(pastrate(cuFilm('a_21 ← μ_21 = a_21 / a_11\na_21 ↔ a_12', { A: [[2, 1], [1, 3]] }), 'A')).toEqual({ linii: ['× 0', '× ×'], pastrate: ['1:2'] })
  })

  it('după un apel, valorile păstrate sunt cele ale algoritmului chemat: în A, nu în β', () => {
    const cu = cuFilm('[R, β] ← QR(A)', { A: [[2, 3], [-1, 1], [2, -1]] })
    expect(pastrate(cu, 'R')).toEqual({ linii: ['× ×', '0 ×', '0 0'], pastrate: ['2:1', '3:1', '3:2'] })
    expect(pastrate(cu, 'β')).toEqual({ linii: ['×', '×'], pastrate: [] })
  })
})

describe('stratul grilei', () => {
  afterEach(() => setLimba('ro'))
  const s: TablouStructura = { m: 2, n: 3, semne: ['nenul', 'zero', 'umplut', 'nou', 'nou', 'nenul'], adaos: [null, null, null, null, 'pastrat', 'intamplator'] }
  const celule = [1, 2].flatMap((i) => [1, 2, 3].map((j) => [i, j] as const))

  it('scrie în celulă semnul cursului și îi dă clasa lui', () => {
    const strat = stratStructura(s)
    expect(celule.map(([i, j]) => strat.text(i, j)).join(' ')).toBe('× 0 + ∅ ∅ ×')
    expect(celule.map(([i, j]) => strat.clasa(i, j))).toEqual(['semn-nenul', 'semn-zero', 'semn-umplut', 'semn-nou', 'semn-nou', 'semn-nenul'])
    // semnele care tocmai s-au schimbat au stilul lor
    const css = readFileSync(join(__dirname, '..', 'src', 'structura.css'), 'utf8')
    expect([...css.matchAll(/\.semn-(\w+)/g)].map((m) => m[1]).sort()).toEqual(['nou', 'umplut'])
  })

  it('nota spune semnul și ce nu se vede din el, în limba aplicației', () => {
    const note = () => celule.map(([i, j]) => stratStructura(s).nota(i, j))
    expect(note()).toEqual([
      'nenul',
      'zero',
      'zero stricat acum: a devenit nenul',
      'zero făcut acum',
      'zero făcut acum; locul lui ține o valoare păstrată pentru mai târziu',
      'nenul; valoarea de aici este 0, dar nu din cauza structurii',
    ])
    setLimba('en')
    expect(note().slice(3)).toEqual([
      'zero made now',
      'zero made now; its place holds a value kept for later',
      'nonzero; the value here is 0, but not because of the structure',
    ])
  })

  it('textele respectă regulile textelor', () => {
    for (const [cheie, t] of Object.entries(TEXTE_STRUCTURA))
      for (const l of ['ro', 'en'] as const) {
        expect(greseliText(t[l], l), cheie).toEqual([])
        expect(t[l], cheie).not.toMatch(TIPARE.stil)
      }
  })
})

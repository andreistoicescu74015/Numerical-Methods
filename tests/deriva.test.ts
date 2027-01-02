// Ce calculează pagina dintr-o rulare și un pas al ei: celulele terminate, crestăturile
// de pe urmă, ecuația sistemului, costul. Valorile așteptate sunt socotite de mână pe urme scurte.
import { describe, expect, it } from 'vitest'
import { algoritm } from '../src/biblioteca'
import type { Legatura } from '../src/biblioteca/fisa'
import type { StareProblema } from '../src/pagina/problema'
import { anotareLinie, costBaza, costEstimat, deriva, etapele, type Pozitii } from '../src/pagina/deriva'
import { problema, propriu, rulata } from './rulare'

const la = (p: StareProblema, k?: number) => {
  const r = rulata(p)
  return deriva(r, algoritm(p.id) ?? null, k ?? r.rez.pasi.length - 1)
}
const obiect = (m: Pozitii) => Object.fromEntries([...m].map(([n, s]) => [n, [...s].sort()]))

describe('celulele terminate', () => {
  it('o celulă este "gata" abia după pasul ultimei ei scrieri', () => {
    const p = propriu('b_1 ← 5\nb_2 ← 6\nb_1 ← 7', { b: [1, 2] })
    expect(obiect(la(p, 1).gata)).toEqual({})
    expect(obiect(la(p, 2).gata)).toEqual({ b: ['2:1'] })
    expect(obiect(la(p, 3).gata)).toEqual({ b: ['1:1', '2:1'] })
  })

  it('la G, U este "gata", cu prima linie, care doar se citește, iar multiplicatorii sunt păstrați', () => {
    const d = la(problema('G'))
    expect(obiect(d.gata)).toEqual({ A: ['1:1', '1:2', '1:3', '2:2', '2:3', '3:3'] })
    expect(obiect(d.pastrate)).toEqual({ A: ['2:1', '3:1', '3:2'] })
    expect(d.householder.size).toBe(0)
    expect(obiect(la(problema('G'), 0).gata)).toEqual({})
  })

  it('după un apel care scrie peste intrarea lui este "gata" ce este și în pagina algoritmului: la G, și prima linie a lui U', () => {
    const A = [[4, 1, 2], [1, 1, 2], [2, 1, 2]]
    const d = la(propriu('A ← G(A)', { A }))
    expect([obiect(d.gata), obiect(d.pastrate)]).toEqual([obiect(la(problema('G', { A })).gata), { A: ['2:1', '3:1', '3:2'] }])
  })

  it('un tablou doar citit rămâne neatins: la LTRIS se termină doar x', () => {
    expect([...la(problema('LTRIS')).gata.keys()]).toEqual(['x'])
  })

  it('la QR, componentele vectorilor Householder se deosebesc de multiplicatori', () => {
    const d = la(problema('QR'))
    expect(obiect(d.householder).A).toEqual(['2:1', '3:1', '3:2'])
    expect(d.pastrate.get('A')).toEqual(d.householder.get('A'))
  })

  it('într-o rulare oprită nicio celulă nu este "gata"', () => {
    const d = la(problema('CHOL', { A: [[1, 2], [2, 1]] }))
    expect(d.pas?.final).toBe('stop')
    expect(d.gata.size).toBe(0)
  })
})

describe('celulele declarate cu "fie" care nu au încă valoare', () => {
  const peParcurs = (p: StareProblema, nume: string) => {
    const r = rulata(p)
    return r.rez.pasi.map((_, k) => obiect(deriva(r, algoritm(p.id) ?? null, k).necalculate)[nume] ?? [])
  }

  it('la GPP, p_k așteaptă până la linia care îl scrie', () => {
    const r = rulata(problema('GPP'))
    const p = peParcurs(problema('GPP'), 'p')
    // "fie p[n-1]" este primul pas, iar p_k ← i_k, la linia 5, scrie pe rând p_1 și p_2
    const scrieri = r.rez.pasi.flatMap((x, k) => (x.linie === 5 ? [k] : []))
    expect(p[0]).toEqual(['1:1', '2:1'])
    expect(scrieri.map((k) => [p[k - 1], p[k]])).toEqual([[['1:1', '2:1'], ['2:1']], [['2:1'], []]])
    expect(p.at(-1)).toEqual([])
  })

  it('un zero pe care algoritmul îl folosește sau nu îl schimbă niciodată nu așteaptă nimic', () => {
    // c_ij ← c_ij + a_ik b_kj pornește de la 0, și într-un "dacă"
    expect(peParcurs(problema('matmul'), 'C').flat()).toEqual([])
    for (const a of [1, -1]) expect(peParcurs(propriu('fie y[1]\ndacă a_11 > 0 atunci\n    y_1 ← y_1 + 2', { A: [[a]] }), 'y').flat()).toEqual([])
    // y_2 se citește înainte să fie scris
    expect(peParcurs(propriu('fie y[2]\ns ← y_2\ny_2 ← 3\ny_1 ← s'), 'y')).toEqual([['1:1'], ['1:1'], ['1:1'], [], []])
    // y_2 nu este nici scris, nici citit, și când din program nu se vede pe care componentă o scrie linia
    for (const i of ['1', 'i']) expect(peParcurs(propriu(`i ← 1\nfie y[2]\ny_${i} ← 1`), 'y')).toEqual([[], ['1:1'], [], []])
    // deasupra diagonalei lui L, la S_LU
    const L = peParcurs(problema('S_LU'), 'L')
    expect(L[1]).toEqual(['1:1', '2:1', '2:2', '3:1', '3:2', '3:3'])
  })

  it('două instrucțiuni pe o linie se judecă fiecare după celula ei', () => {
    // i ← i + 1 adună la i, nu la y_1
    expect(peParcurs(propriu('fie y[2]\ni ← 0\ny_1 ← 5; i ← i + 1\ny_2 ← 6; i ← i + 1'), 'y')).toEqual([['1:1', '2:1'], ['1:1', '2:1'], ['2:1'], ['2:1'], [], [], []])
    expect(peParcurs(propriu('fie y[2]\ny_1 ← 5; y_2 ← y_2 + 1'), 'y')).toEqual([['1:1'], [], [], []])
  })

  it('un tablou declarat din nou înainte să fie scris așteaptă mai departe', () => {
    expect(peParcurs(propriu('fie y[1]\nfie y[1]\ny_1 ← 1'), 'y')).toEqual([['1:1'], ['1:1'], [], []])
  })

  it('o celulă sărită de o condiție așteaptă până după ea, deci nu spune dinainte ce ramură se ia', () => {
    // pasul 5 întreabă dacă σ ≠ 0: la QR cu prima coloană nulă β_1 rămâne 0, în exemplul ei β_1 se calculează
    const nula = peParcurs(problema('QR', { A: [[0, 1], [0, 3], [0, 4]] }), 'β')
    expect(nula.slice(0, 5)).toEqual(peParcurs(problema('QR'), 'β').slice(0, 5))
    expect(nula.slice(4, 6)).toEqual([['1:1', '2:1'], ['2:1']])
    expect(nula.at(-1)).toEqual([])
    // la SQR, unde substituția citește apoi β_2 = 0
    expect(peParcurs(problema('SQR', { A: [[1, 2], [2, 4], [2, 4]], b: [1, 2, 3] }), 'β').map((l) => l.includes('2:1')).lastIndexOf(true)).toBe(19)
    const A = [[1, 0], [0, 1]]
    // o ramură sărită de multe ori se citește o singură dată, și degeaba pentru z_1 niciodată: o citire trece prin 1600 de celule
    const mare = rulata(propriu('fie Y[40,40], z[1]\npentru k = 1 : 6000\n    dacă a_11 < 0 atunci\n        pentru i = 1 : 40\n            pentru j = 1 : 40\n                y_ij ← 1', { A }))
    const inceput = performance.now()
    expect([deriva(mare, null, 11999).necalculate.get('Y')?.size, deriva(mare, null, 12001).necalculate.size]).toEqual([1600, 0])
    expect(performance.now() - inceput).toBeLessThan(5000)
    // ramura cealaltă și corpul unei bucle "cât timp" în care nu se intră
    expect(peParcurs(propriu('fie y[1]\ndacă a_11 > 0 atunci\n    s ← 1\naltfel\n    y_1 ← 1', { A }), 'y')).toEqual([['1:1'], ['1:1'], [], []])
    expect(peParcurs(propriu('fie y[1]\ncât timp a_11 < 0\n    y_1 ← 1', { A }), 'y')).toEqual([['1:1'], ['1:1'], []])
    // suma care vine după condiție pornește de la acest 0
    expect(peParcurs(propriu('fie y[1]\ndacă a_11 < 0 atunci\n    y_1 ← 5\ns ← 1\ny_1 ← y_1 + 1', { A }), 'y')).toEqual([['1:1'], ['1:1'], [], [], []])
    expect(peParcurs(propriu('fie y[1]\ndacă a_11 < 0 atunci\n    y_1 ← 5\ndacă a_11 < 0 atunci\n    y_1 ← y_1 + 1', { A }), 'y')).toEqual([['1:1'], ['1:1'], [], []])
    // y_1 putea fi scris la k = 1 și la k = 2: așteaptă până după a doua condiție; pașii sunt fie, k = 1, condiția, k = 2, condiția, final
    expect(peParcurs(propriu('fie y[3]\npentru k = 1 : 2\n    dacă a_kk < 0 atunci\n        y_i ← 1, i = 1 : k', { A }), 'y')).toEqual([...Array(5).fill(['1:1', '2:1']), []])
  })

  it('la o rulare oprită, rămâne fără valoare până la capăt doar o celulă pe care o mai putea scrie o linie', () => {
    // L și U sunt gata la oprirea din LTRIS, iar l_12 și u_21 nu le scrie nicio linie
    const [L, U] = ['L', 'U'].map((nume) => peParcurs(problema('S_LU', { A: [[1, 2], [2, 4]], b: [3, 6] }), nume))
    expect([L[1], L.at(-1), U[1], U.at(-1)]).toEqual([['1:1', '2:1', '2:2'], [], ['1:1', '1:2', '2:2'], []])
    // la SM_LU, LU se oprește înainte de bucla care le scrie
    const oprit = (nume: string) => peParcurs(problema('SM_LU', { A: [[0, 1], [1, 1]], B: [[1], [2]] }), nume).at(-1)
    expect([oprit('L'), oprit('U'), oprit('X')]).toEqual([['1:1', '2:1', '2:2'], ['1:1', '1:2', '2:2'], ['1:1', '2:1']])
    expect(peParcurs(propriu('fie y[2]\ny_1 ← 1\nstop'), 'y').at(-1)).toEqual([])
    // ce urmează după stop, pe un y de trei componente, și componentele pe care le-ar scrie
    for (const [urmeaza, scrise] of [
      ['y_2 ← 3', [2]],
      ['y_{n-1} ← 3', [1]],
      ['y_{n/2} ← 3', [1, 2, 3]],
      ['y(2:3) ← 0', [2, 3]],
      ['pentru k = 2 : -1 : 1\n    y_{k+1} ← 1', [2, 3]],
      ['pentru k = 4 : 3\n    y_{k-1} ← 1', []],
      ['pentru k = 1 : 1\n    y_{2 k} ← 1', [2]],
      ['dacă s > 1 atunci\n    y_1 ← 1\naltfel\n    y_2 ← 1', [1, 2]],
      ['cât timp s < 1\n    y_i ← 1, i = 2 : 3', [2, 3]],
      ['y_1 ↔ y_2', [1, 2]],
      ['y ← b', [1, 2, 3]],
      ['[A, y] ← GPP(A)', [1, 2, 3]],
      // indicii care se schimbă după oprire pot fi oricare
      ['s ← s + 1\ny_s ← 1', [1, 2, 3]],
      ['s ← s + 1\npentru k = 1 : s\n    y_k ← 1', [1, 2, 3]],
      // s = 1, scris înainte de oprire și neschimbat după ea
      ['pentru k = 1 : s\n    y_{k+1} ← 1', [2]],
      ['pentru i = 1 : 2\n    r ← i\ny_i ← 1', [1, 2, 3]],
      ['z_i ← 1, i = 1 : 2\ny_i ← 1', [1, 2, 3]],
      // o sumă pornește de la 0
      ['y_1 ← y_1 + 1', []],
      ['y_1 ← 0; y_1 ← y_1 + 1', [1]],
    ] as const)
      expect(peParcurs(propriu(`fie y[3], z[2]\ns ← 1\nz_i ← 0, i = 1 : 1\nstop\n${urmeaza}`, { A: [[1, 2], [3, 4]], b: [1, 2, 3] }), 'y').at(-1), urmeaza).toEqual(scrise.map((i) => `${i}:1`))
    // o condiție de dinaintea declarării nu hotărăște nimic despre tabloul nou
    expect(peParcurs(propriu('fie z[1]\ndacă a_11 < 0 atunci\n    y_1 ← 1\nfie y[1]\nstop\ny_1 ← 2', { A: [[1]] }), 'y').at(-1)).toEqual(['1:1'])
    // două bucle prea lungi ca să se încheie nu se parcurg aici: y_i poate fi oricare componentă
    expect(peParcurs(propriu('fie y[2]\nstop\npentru i = 1 : 100000\n    pentru j = 1 : 100000\n        y_i ← 1'), 'y').at(-1)).toEqual(['1:1', '2:1'])
    // oprită într-o buclă, rularea ar mai fi trecut prin ea; linia de dinaintea ei s-a încheiat
    expect(peParcurs(propriu('fie y[3]\ni ← 3\ny_i ← 1\npentru k = 1 : 2\n    y_k ← 1\n    stop'), 'y').at(-1)).toEqual(['2:1'])
    // la oprire k = 1, dar după buclă nu mai este
    expect(peParcurs(propriu('fie y[2]\npentru k = 1 : 2\n    stop\ny_k ← 1'), 'y').at(-1)).toEqual(['1:1', '2:1'])
    // y_1 este aici un scalar, nu un element al lui Y
    expect(peParcurs(propriu('fie Y[1,1]\nstop\ny_1 ← 3'), 'Y').at(-1)).toEqual([])
  })
})

describe('crestăturile de pe urmă', () => {
  it('una mare la fiecare pas al buclei exterioare, una mică la fiecare scriere, una la oprire', () => {
    // pasii: antet i = 1, scriere, antet i = 2, scriere, final
    const p = 'pentru i = 1 : 2\n    b_i ← 1 / b_i'
    expect(la(propriu(p, { b: [1, 2] })).marcaje).toEqual([
      { k: 0, fel: 'mare' },
      { k: 1, fel: 'mic' },
      { k: 2, fel: 'mare' },
      { k: 3, fel: 'mic' },
    ])
    // împărțirea la zero oprește rularea la al patrulea pas
    expect(la(propriu(p, { b: [1, 0] })).marcaje.at(-1)).toEqual({ k: 3, fel: 'capat' })
  })

  it('la o metodă iterativă cele mari sunt evaluările condiției, iar pe o urmă lungă rămân doar ele', () => {
    const p = problema('MP')
    const d = la(p)
    const mari = d.marcaje.filter((m) => m.fel === 'mare')
    expect(mari.map((m) => m.k)).toEqual(d.iteratii.map((i) => i.pas))
    expect(rulata(p).rez.pasi.length).toBeLessThan(220)
    expect(d.marcaje.some((m) => m.fel === 'mic')).toBe(true)
    const lunga = propriu('pentru i = 1 : 3\n    pentru j = 1 : 50\n        s ← i + j')
    expect(rulata(lunga).rez.pasi.length).toBeGreaterThan(220)
    expect(la(lunga).marcaje.map((m) => m.fel)).toEqual(['mare', 'mare', 'mare'])
  })
})

describe('sistemul din scenă', () => {
  it('la LU, u_kj este un element al lui U, nu o componentă a unui vector Householder: nicio celulă nu este "păstrată"', () => {
    const p = problema('LU')
    // și după un comentariu adăugat în pseudocod
    for (const x of [p, { ...p, sursa: `${p.sursa}\n% gata` }]) {
      const d = la(x)
      expect([d.pastrate.size, d.householder.size, d.gata.get('A')?.size]).toEqual([0, 0, 9])
    }
    expect(la(problema('QR')).householder.get('A')?.size).toBeGreaterThan(0)
  })

  it('la LTRIS, linia i a pseudocodului dă ecuația marcată, scrisă cu numerele ei', () => {
    const p = problema('LTRIS', { L: [[2, 0], [1, 3]], b: [2, 7] })
    // pasul 1, x ← b, nu lucrează pe o ecuație
    expect(la(p, 0)).toMatchObject({ sistem: { A: 'L', x: 'x', b: 'b' }, ecuatie: null })
    expect(la(p, 1).ecuatie).toMatchObject({ linie: 1, curenta: { tex: '2\\,x_{1} = 2' } })
    // pasul final nu are linie de cod
    expect(la(p).ecuatie).toBeNull()
  })

  it('sistemul există doar cât matricea și termenul liber sunt între tablouri; necunoscuta poate lipsi', () => {
    // S_G creează x după ce triangularizează
    const s = la(problema('S_G'), 0)
    expect(s.sistem?.x).toBe('x')
    expect(s.stare.x).toBeUndefined()
    // MPI: matricea B a sistemului apare la "fie B[n,n]"
    expect(la(problema('MPI'), 0).sistem).toBeNull()
    expect(la(problema('MPI')).sistem?.A).toBe('B')
  })
})

describe('restul paginii', () => {
  it('tablourile vin întâi în ordinea intrărilor, apoi cele create de algoritm', () => {
    const p = propriu('d ← b\nc ← b', { x: [1], b: [2] })
    expect(la(p).tablouri.map(([nume]) => nume)).toEqual(['x', 'b', 'c', 'd'])
  })

  it('lățimea coloanelor ține și de starea dinaintea primului pas, când textul ei este cel mai lung', () => {
    expect(la(propriu('y ← 0 y', { y: [0.12345, 1] })).latimi.get('y')).toEqual(['0.1235'.length])
  })

  it('necunoscuta pe care o rulare oprită nu a mai creat-o ține loc între tablouri, la orice pas', () => {
    // a_11 = 0: S_G se oprește înainte de x ← b
    const valori = { A: [[0, 1], [1, 1]], b: [1, 2] }
    const oprit = problema('S_G', valori)
    expect(la(oprit).stare.x).toBeUndefined()
    for (const k of [0, undefined]) expect(la(oprit, k).latimi.get('x')).toEqual([1])
    // un pseudocod propriu sau schimbat nu are sistem
    expect([...la({ ...oprit, sursa: `${oprit.sursa}\ns ← 0` }).latimi.keys()].sort()).toEqual(['A', 'b'])
    expect([...la(propriu('b_1 ← 1 / a_11', valori)).latimi.keys()].sort()).toEqual(['A', 'b'])
  })

  it('un pseudocod editat pierde ce ține de algoritmul din bibliotecă, dar verificarea lui rămâne', () => {
    const editat = (id: string) => ({ ...problema(id), sursa: `${problema(id).sursa}\ns ← 0` })
    expect(la(problema('Gb')).dinBiblioteca).toBe(true)
    expect(la(problema('Gb')).zerouri?.get('A')?.size).toBe(12)
    expect(la(editat('Gb'))).toMatchObject({ dinBiblioteca: false, zerouri: null })
    expect(la(editat('Gb')).verificari.length).toBeGreaterThan(0)
    expect(la(problema('LTRIS')).sistem).not.toBeNull()
    expect(la(editat('LTRIS')).sistem).toBeNull()
  })

  it('aceeași rulare privită ca pseudocod propriu nu păstrează verificările algoritmului', () => {
    const r = rulata(problema('G'))
    const g = algoritm('G')!
    expect(deriva(r, g, 0).verificari).toHaveLength(1)
    expect(deriva(r, null, 0)).toMatchObject({ verificari: [], dinBiblioteca: false, moment: null })
    expect(deriva(r, g, 0).verificari).toHaveLength(1)
  })

  it('o metodă iterativă oprită la maxiter are verificare, un algoritm oprit de o eroare nu', () => {
    const j = la({ ...problema('JACOBI'), definitii: problema('JACOBI').definitii.map((d) => (d.nume === 'maxiter' ? { ...d, text: '1' } : d)) })
    expect(j.pas?.final).toBe('stop')
    expect(j.verificari.length).toBeGreaterThan(0)
    const g = la(problema('G', { A: [[0, 1], [1, 0]] }))
    expect(g.pas?.final).toBe('eroare')
    expect(g.verificari).toEqual([])
  })

  it('momentul spune câți pași ai buclei principale s-au încheiat', () => {
    expect(la(problema('GPP'), 0).moment?.completi).toBe(0)
    expect(la(problema('GPP')).moment).toMatchObject({ completi: 2, final: true })
  })

  it('valorile de lângă linia curentă sunt cele cu care se calculează, deci scalarul scris are valoarea veche', () => {
    const p = propriu('s ← 1\npentru i = 1 : 2\n    s ← s + i')
    expect(anotareLinie(la(p, 0))).toBe('')
    expect(anotareLinie(la(p, 2))).toBe('s = 1, i = 1')
    expect(anotareLinie(la(p, 4))).toBe('s = 2, i = 2')
  })

  it('etapele sunt cele din bibliotecă, iar la un pseudocod editat liniile cu operații între tablouri', () => {
    const p = problema('G')
    expect(etapele(rulata(p), algoritm('G')!, 'ro').map((e) => [e.de, e.la])).toEqual([[3, 4], [5, 7]])
    const editat = rulata({ ...p, sursa: 'b ← A x', definitii: propriu('', { A: [[1, 2], [3, 4]], x: [1, 1] }).definitii })
    expect(etapele(editat, algoritm('G')!, 'ro')).toMatchObject([{ de: 1, la: 1, text: 'produs matrice-vector' }])
  })

  it('costul: formula pe intrările rulate și flopii algoritmului de bază pe aceeași matrice', () => {
    const g = rulata(problema('G'))
    // 2n³/3, n = 3
    expect(costEstimat(g, algoritm('G')!)).toBeCloseTo(18, 12)
    expect(costBaza(g, algoritm('G')!, 'ro')).toBeNull()
    expect(costBaza(rulata(problema('Gb')), algoritm('Gb')!, 'ro')).toEqual({ titlu: 'G (eliminare gaussiană)', flopi: 70 })
    expect(costEstimat(rulata(problema('G', { A: [[0, 1], [1, 0]] })), algoritm('G')!)).toBeNull()
  })

  it('formula costului poate citi scalarii de la sfârșitul rulării', () => {
    const r = rulata(propriu('r ← 2\nr ← r + 1'))
    expect(costEstimat(r, { ...algoritm('G')!, estimare: (x) => 10 * (x.finale?.r ?? 0) })).toBe(30)
  })

  it('formula costului primește toate iterațiile, și ale unei bucle "cât timp" reluate într-un "pentru"', () => {
    // e trece prin 4, 2, 1 de două ori: câte două iterații la fiecare k
    const r = rulata(propriu('pentru k = 1 : 2\n    e ← 4\n    cât timp e > 1\n        e ← e / 2'))
    expect(costEstimat(r, { ...algoritm('G')!, estimare: (x) => x.iteratii })).toBe(4)
  })

  it('costul bazei se numără și când intrările ei se calculează din cele ale variantei', () => {
    // y = A x ca produs de matrice, cu x drept matrice cu o coloană; relația o dă testul
    const alg = algoritm('matvec')!
    const r = rulata(problema('matvec', { A: [[1, 2], [3, 4], [5, 6]], x: [1, 1] }))
    const cost = (intrari: Legatura['intrari']) => {
      alg.fisa!.legaturi.push({ cu: 'matmul', fel: 'structura', schimbare: { ro: '', en: '' }, intrari })
      try {
        return costBaza(r, alg, 'ro')
      } finally {
        alg.fisa!.legaturi.pop()
      }
    }
    // 2 · 3 · 2 · 1 flopi
    expect(cost(({ A, x }) => ({ A, B: (x as number[]).map((v) => [v]) }))?.flopi).toBe(12)
    // baza se știe, dar lui B îi lipsește o linie
    expect(cost(({ A }) => ({ A, B: [[1]] }))).toBeNull()
    expect(costBaza(r, alg, 'ro')).toBeNull()
  })
})

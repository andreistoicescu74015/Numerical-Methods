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
    // c_ij ← c_ij + a_ik b_kj pornește de la 0
    expect(peParcurs(problema('matmul'), 'C').flat()).toEqual([])
    // y_2 se citește înainte să fie scris
    expect(peParcurs(propriu('fie y[2]\ns ← y_2\ny_2 ← 3\ny_1 ← s'), 'y')).toEqual([['1:1'], ['1:1'], ['1:1'], [], []])
    // y_2 nu este nici scris, nici citit
    expect(peParcurs(propriu('fie y[2]\ny_1 ← 1'), 'y')).toEqual([['1:1'], [], []])
    // deasupra diagonalei lui L, la S_LU
    const L = peParcurs(problema('S_LU'), 'L')
    expect(L[1]).toEqual(['1:1', '2:1', '2:2', '3:1', '3:2', '3:3'])
  })

  it('la o rulare oprită, o celulă fără valoare rămâne așa până la capăt', () => {
    expect(peParcurs(propriu('fie y[2]\ny_1 ← 1\nstop'), 'y').at(-1)).toEqual(['2:1'])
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
    // un pseudocod propriu nu are sistem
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

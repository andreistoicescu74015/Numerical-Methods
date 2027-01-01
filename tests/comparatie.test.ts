// Comparatia pe aceleasi intrari: ce algoritmi se pot compara, iar pe exemplele din curs rezultatele
// spun ce spun slide-urile (pivotarea repara exemplul cu 10⁻⁴, Cholesky si QR fata de eliminare).
import { describe, expect, it } from 'vitest'
import { compatibili, diferenta, nrIteratii, pragComun, rulat, ruleazaPe } from '../src/comparatie'
import { definitiiDin, type Definitie } from '../src/intrari'
import { BIBLIOTECA, algoritm, type Algoritm } from '../src/biblioteca'
import type { Legatura, Problema } from '../src/biblioteca/fisa'
import { TEXTE } from '../src/i18n'
import { evaluari } from '../src/motor/analiza'
import { urma, type Intrari } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { estePatrata } from '../src/natura'
import { definitiiPe, dupaNume } from '../src/relatii'

const ids = (curent: string, defs: Definitie[]) => compatibili(curent, defs).map((r) => r.alg.id)

describe('comparația cu alt algoritm', () => {
  // ordinea rudelor este verificata in relatii.test.ts, pe o biblioteca de proba
  it('se compară cu rudele lui și cu cei care calculează același rezultat; un algoritm cu intrări lipsă sau cu altă formă nu apare', () => {
    const G = definitiiDin(algoritm('G')!)
    expect(ids('G', G)[0]).toBe('GPP')
    expect(ids('G', G)).toEqual(expect.arrayContaining(['GPP', 'LU', 'CHOL', 'QR']))
    // Gb are nevoie si de r si q; cand sunt date si A are zerouri in afara benzii, se compara: exemplul lui G este plin
    const cuBanda = (r: string) => ids('G', [...G, { nume: 'r', tip: 'scalar', text: r }, { nume: 'q', tip: 'scalar', text: r }])
    expect(ids('G', G)).not.toContain('Gb')
    expect(cuBanda('2')).toContain('Gb')
    expect(cuBanda('1')).not.toContain('Gb')
    // LTRIS rezolva si el un sistem, dar cu alte intrari
    expect(ids('G', G)).not.toContain('LTRIS')
    expect(ids('S_G', definitiiDin(algoritm('S_G')!))).toContain('S_GPP')
    expect(ids('JACOBI', definitiiDin(algoritm('JACOBI')!))).toEqual(expect.arrayContaining(['GS', 'KACZMARZ', 'S_GPP']))
    // fiecare algoritm apare o singura data, iar cel curent niciodata
    for (const a of BIBLIOTECA) {
      const toti = ids(a.id, definitiiDin(a))
      expect(new Set([a.id, ...toti]).size, a.id).toBe(toti.length + 1)
    }
    // o matrice 3 x 2 nu e patrata: G, GPP si orice alt algoritm care cere una se opresc la forma, deci nu se compara
    const peInalta = ids('QR', definitiiDin(algoritm('QR')!))
    for (const id of ['G', 'GPP']) expect(peInalta).not.toContain(id)
    expect(peInalta.filter((id) => algoritm(id)!.intrari.some((i) => (i.naturi ?? [i.natura]).some(estePatrata)))).toEqual([])
  })

  it('se oferă doar algoritmi al căror rezultat înseamnă același lucru: numele comun al unei intrări și al unei ieșiri nu ajunge', () => {
    // vectorul de pornire al unei metode iterative este un x bun pentru ROTG, care intoarce tot un x: (r, z), nu o solutie
    for (const id of ['JACOBI', 'GS', 'KACZMARZ']) expect(ids(id, definitiiDin(algoritm(id)!)), id).not.toContain('ROTG')
    // pe fiecare exemplu al bibliotecii: cine nu are o relatie scrisa cu algoritmul de aici raspunde la aceeasi problema sau
    // tine in matricea rezultat acelasi lucru
    for (const a of BIBLIOTECA)
      for (const e of a.fisa!.exemple)
        for (const r of compatibili(a.id, definitiiPe(a, e.valori as Intrari))) {
          if (r.fel && r.fel !== 'continua') continue
          expect(r.alg.fisa!.problema === a.fisa!.problema || (!!a.matriceRezultat && r.alg.matriceRezultat === a.matriceRezultat), `${a.id}, ${e.id}: ${r.alg.id}`).toBe(true)
        }
  })

  it('un algoritm nou cu aceleași nume este oferit după problema lui și numai pe intrările cerute de el', () => {
    const cu = ({ problema = 'sistem', ...nou }: Partial<Algoritm> & { problema?: Problema }) => {
      const baza = algoritm('S_GPP')!
      BIBLIOTECA.push({ ...baza, id: 'NOU', ...nou, fisa: { ...baza.fisa!, problema, legaturi: [] } })
      try {
        const pe = (A: string) => ids('JACOBI', [{ nume: 'A', tip: 'matrice', text: A }, ...definitiiDin(algoritm('JACOBI')!).slice(1)]).includes('NOU')
        return { simetrica: pe('4 1\n1 3'), nesimetrica: pe('4 1\n2 3') }
      } finally {
        BIBLIOTECA.pop()
      }
    }
    expect(cu({})).toEqual({ simetrica: true, nesimetrica: true })
    // x al altei probleme
    expect(cu({ problema: 'transformare' })).toEqual({ simetrica: false, nesimetrica: false })
    // un rezolvitor care citeste numai jumatate din matrice ar rezolva alt sistem pe una nesimetrica
    expect(cu({ intrari: algoritm('S_GPP')!.intrari.map((i) => (i.nume === 'A' ? { ...i, natura: 'spd', naturi: undefined } : i)) })).toEqual({ simetrica: true, nesimetrica: false })
  })

  it('la o problemă cu mai multe întrebări, doar relația scrisă spune că doi algoritmi răspund la aceeași: atunci se oferă și se spune diferența', () => {
    // un algoritm cu problema, intrarile si iesirile lui SQR, dar care poate minimiza altceva
    const SQR = algoritm('SQR')!
    const cu = (...legaturi: Legatura[]) => {
      const nou: Algoritm = { ...SQR, id: 'NOU', fisa: { ...SQR.fisa!, legaturi } }
      BIBLIOTECA.push(nou)
      try {
        return compatibili('SQR', definitiiDin(SQR)).some((r) => r.alg === nou)
      } finally {
        BIBLIOTECA.pop()
      }
    }
    expect(SQR.fisa!.problema).toBe('cmmp')
    expect(cu()).toBe(false)
    expect(cu({ cu: 'SQR', fel: 'metoda', schimbare: { ro: 'text', en: 'text' } })).toBe(true)
    const rulare = ruleazaPe(SQR, SQR.fisa!.exemple[0].valori as Intrari, 0)
    expect(diferenta(rulare, rulare)).toEqual({ nume: 'x', valoare: 0 })
    // o problema cu o singura intrebare: substitutia pe banda da acelasi x ca cea intreaga
    const banda = { U: [[2, 1, 0], [0, 4, 1], [0, 0, 5]], b: [3, 5, 5], q: 1 }
    expect(diferenta(ruleazaPe(algoritm('UTRISb')!, banda, 0), ruleazaPe(algoritm('UTRIS')!, banda, 0))).toEqual({ nume: 'x', valoare: 0 })
  })

  it('când nu are pe cine oferi, panoul vorbește despre el, nu despre bibliotecă: alt algoritm poate lua intrările și poate da chiar același rezultat', () => {
    const deFata = (id: string, v: Intrari) => compatibili(id, definitiiPe(algoritm(id)!, v))
    // ROTG ia intrarea lui RFG si da altceva
    const inPlan = algoritm('RFG')!.fisa!.exemple.find((e) => e.id === 'in-plan')!.valori as Intrari
    expect(deFata('RFG', inPlan)).toEqual([])
    expect(dupaNume(algoritm('ROTG')!).intrari(inPlan)).toEqual({ x: inPlan.x })
    // SQR ia un sistem cu mai multe ecuatii decat necunoscute si, cand el are solutie, da acelasi x ca metoda lui Kaczmarz
    const inalt = { A: [[2, 1], [1, 3], [1, 1]], b: [4, 7, 3], x: [0, 0], tol: 1e-12, maxiter: 1000 }
    expect(deFata('KACZMARZ', inalt)).toEqual([])
    const [k, s] = [ruleazaPe(algoritm('KACZMARZ')!, inalt, 0), ruleazaPe(algoritm('SQR')!, inalt, 0)].map((r) => r.rez.stare.x.d)
    for (const i of [0, 1]) expect(k[i]).toBeCloseTo(s[i], 9)
    expect(TEXTE.comparatieNimic.ro).not.toMatch(/bibliotec|alt algoritm|niciun/i)
    expect(TEXTE.comparatieNimic.en).not.toMatch(/library|other/i)
  })

  it('Cholesky numără mai puțini flopi decât G, iar QR mai mulți, pe aceeași matrice pătrată', () => {
    const A = [[4, 2, 2, 0], [2, 5, 3, 1], [2, 3, 6, 2], [0, 1, 2, 7]]
    const G = ruleazaPe(algoritm('G')!, { A }, 0).rez.flopi
    expect(ruleazaPe(algoritm('CHOL')!, { A }, 0).rez.flopi).toBeLessThan(G)
    expect(ruleazaPe(algoritm('QR')!, { A }, 0).rez.flopi).toBeGreaterThan(G)
  })

  it('numărul de iterații este cel al buclei "cât timp", ca la contorul k al algoritmului', () => {
    const alg = algoritm('JACOBI')!
    const rez = urma(parseaza(alg.sursa), Object.fromEntries(alg.intrari.map((i) => [i.nume, i.exemplu])))
    expect(nrIteratii(rez)).toBe(rez.scalari.k)
    // un algoritm fara bucla "cat timp" are 0 iteratii
    expect(ruleazaPe(algoritm('G')!, { A: [[2, 1], [1, 3]] }, 0).iteratii).toBe(0)
  })

  it('o buclă "cât timp" din corpul unui "pentru" are iterațiile tuturor parcurgerilor ei, iar curba este a primei parcurgeri', () => {
    const rez = urma(parseaza('s ← 0\npentru j = 1 : n\n    cât timp |x_j| > 1\n        x_j ← x_j / 2\n        s ← s + 1'), { x: [8, 1, 4] })
    // 3 iteratii la 8, niciuna la 1, 2 la 4; conditia se evalueaza cu una mai mult la fiecare parcurgere
    expect(rez.scalari.s).toBe(5)
    expect(nrIteratii(rez)).toBe(5)
    expect(rez.pasi.filter((p) => p.iteratie)).toHaveLength(8)
    expect(evaluari(rez.pasi).map((p) => p.iter)).toEqual([0, 1, 2, 3])
  })

  it('diferența se calculează doar pentru un vector rezultat comun, la două rulări terminate; pe exemplul cu pivotul 10⁻⁴, pe 3 cifre, este 1 între S_G și S_GPP', () => {
    // cu 3 cifre S_G da x = (0, 1), iar S_GPP da x = (1, 1): valorile lui x sunt verificate in algebra.test.ts
    const exemplu = { A: [[0.0001, 1], [1, 1]], b: [1, 2] }
    expect(diferenta(ruleazaPe(algoritm('S_G')!, exemplu, 3), ruleazaPe(algoritm('S_GPP')!, exemplu, 3))).toEqual({ nume: 'x', valoare: 1 })
    const A = [[0, 1], [1, 1]]
    const b = [1, 2]
    const sg = ruleazaPe(algoritm('S_G')!, { A, b }, 0)
    const sgpp = ruleazaPe(algoritm('S_GPP')!, { A, b }, 0)
    expect(sg.rez.final).toBe('eroare')
    expect(diferenta(sg, sgpp)).toBeNull()
    // doua matrice rezultat de aceeasi forma se compara element cu element: fara interschimbari, G si GPP dau acelasi A
    expect(diferenta(ruleazaPe(algoritm('G')!, { A: [[2, 1], [1, 3]] }, 0), ruleazaPe(algoritm('GPP')!, { A: [[2, 1], [1, 3]] }, 0))).toEqual({ nume: 'A', valoare: 0 })
    // varianta banda da exact ce da algoritmul plin
    const T = [[2, 1, 0], [1, 3, 1], [0, 1, 4]]
    expect(diferenta(ruleazaPe(algoritm('Gb')!, { A: T, r: 1, q: 1 }, 0), ruleazaPe(algoritm('G')!, { A: T }, 0))).toEqual({ nume: 'A', valoare: 0 })
    // L de la Cholesky si U cu multiplicatori de la G sunt scrise amandoua peste A, dar nu sunt acelasi lucru: fara diferenta
    expect(diferenta(ruleazaPe(algoritm('CHOL')!, { A: [[4, 2], [2, 3]] }, 0), ruleazaPe(algoritm('G')!, { A: [[4, 2], [2, 3]] }, 0))).toBeNull()
    expect(diferenta(ruleazaPe(algoritm('QR')!, { A: [[4, 2], [2, 3]] }, 0), ruleazaPe(algoritm('G')!, { A: [[4, 2], [2, 3]] }, 0))).toBeNull()
  })

  it('două rezultate cu același nume care nu înseamnă același lucru nu se scad, nici când relația este scrisă', () => {
    const dif = (a: string, b: string, intrari: Intrari, ale = intrari) => {
      const [x, y] = [ruleazaPe(algoritm(a)!, intrari, 0), ruleazaPe(algoritm(b)!, ale, 0)]
      expect([x.rez.final, y.rez.final]).toEqual(['gata', 'gata'])
      return [diferenta(x, y), diferenta(y, x)]
    }
    // ROTG lasa peste x pe r si pe z, RFG pe -σ si pe u_2: (5, 5/3) si (-5, 0.8), amandoua corecte
    expect(dif('ROTG', 'RFG', { x: [3, 4] }, { x: [3, 4], k: 1 })).toEqual([null, null])
    // y si -y sunt acelasi vector propriu, iar MPI poate ajunge la alta valoare proprie decat MP
    const gresita = algoritm('MP')!.fisa!.exemple.find((e) => e.id === 'pornire-gresita')!.valori as Intrari
    expect(dif('MP', 'MPI', gresita)).toEqual([null, null])
    // cu A nesingulara, solutia unui sistem este una singura, oricare ar fi metoda
    const cuA = (A: number[][], b: number[]) => ({ A, b, x: [0, 0], tol: 1e-12, maxiter: 100 })
    const [solutia] = dif('JACOBI', 'S_GPP', cuA([[4, 1], [1, 3]], [5, 4]))
    expect(solutia).toMatchObject({ nume: 'x' })
    expect((solutia as { valoare: number }).valoare).toBeLessThan(1e-10)
    // cu A singulara sunt o infinitate: GS ajunge la (2, 0), Kaczmarz la (1, 1)
    const singular = cuA([[1, 1], [1, 1]], [2, 2])
    expect(dif('GS', 'KACZMARZ', singular)).toEqual([null, null])
    // pagina are rularea ei, facuta fara verificare: ajunge ca una dintre cele doua sa stie, oricare
    const gs = rulat(algoritm('GS')!, urma(parseaza(algoritm('GS')!.sursa), singular))
    const kaczmarz = ruleazaPe(algoritm('KACZMARZ')!, singular, 0)
    expect([gs.maiMulteSolutii, kaczmarz.maiMulteSolutii]).toEqual([undefined, true])
    expect([diferenta(gs, kaczmarz), diferenta(kaczmarz, gs)]).toEqual([null, null])
  })

  it('matricele rezultat cu liniile în altă ordine nu se compară: pivotarea a făcut alte interschimbări', () => {
    // exemplul de pe slide: GPP aduce linia 3 sus, deci U si multiplicatorii ei sunt ai altei eliminari decat la G
    const A = [[0.01, 1, 1], [1, 2, 0], [2, 0, 1]]
    const gpp = ruleazaPe(algoritm('GPP')!, { A }, 0)
    const g = ruleazaPe(algoritm('G')!, { A }, 0)
    expect(gpp.rez.stare.p.d).toEqual([3, 2])
    expect(diferenta(gpp, g)).toEqual({ nume: 'A', altaOrdine: 'linii' })
    expect(diferenta(g, gpp)).toEqual({ nume: 'A', altaOrdine: 'linii' })
    // pe o matrice banda, GPPb si Gb la fel; GPPb si GPP fac aceleasi interschimbari, deci se compara
    const T = [[1, 3, 0], [2, 1, 1], [0, 1, 4]]
    const banda = { A: T, r: 1, q: 1 }
    const gppb = ruleazaPe(algoritm('GPPb')!, banda, 0)
    expect(gppb.rez.stare.p.d).toEqual([2, 2])
    expect(diferenta(gppb, ruleazaPe(algoritm('Gb')!, banda, 0))).toEqual({ nume: 'A', altaOrdine: 'linii' })
    expect(diferenta(gppb, ruleazaPe(algoritm('GPP')!, { A: T }, 0))).toEqual({ nume: 'A', valoare: 0 })
    // cu r = 1 pe o matrice plina, GPPb cauta pivotul doar pana la linia 2: alte interschimbari decat GPP
    expect(diferenta(ruleazaPe(algoritm('GPPb')!, { A, r: 1, q: 1 }, 0), gpp)).toEqual({ nume: 'A', altaOrdine: 'linii' })
  })

  it('factorii calculați de CROUT_HESS pe exemplul lui sunt cei ai lui LU: panoul spune diferența, 0', () => {
    const hess = algoritm('CROUT_HESS')!
    const { H } = hess.fisa!.exemple[0].valori as Intrari
    const lu = compatibili('CROUT_HESS', definitiiPe(hess, { H })).find((r) => r.alg.id === 'LU')!
    expect(diferenta(ruleazaPe(hess, { H }, 0), ruleazaPe(lu.alg, lu.intrari({ H })!, 0), lu.numeAici)).toEqual({ nume: 'H', valoare: 0 })
  })

  it('interschimbările se citesc din ce a făcut rularea, nu dintr-un vector cu un anumit nume, și numără și coloanele', () => {
    // eliminarea cu pivotare completa, cu rezultatul lui GPP: liniile in p, coloanele in q
    const GPC = {
      ...algoritm('GPP')!,
      id: 'GPC',
      sursa: `μ peste A
fie p[n-1], q[n-1]
pentru k = 1 : n-1
    i_k ← k; j_k ← k
    pentru j = k : n
        pentru i = k : n
            dacă |a_ij| > |a_{i_k, j_k}| atunci
                i_k ← i; j_k ← j
    p_k ← i_k
    q_k ← j_k
    pentru j = k : n
        a_kj ↔ a_{i_k, j}
    pentru i = 1 : n
        a_ik ↔ a_{i, j_k}
    pentru i = k+1 : n
        a_ik ← μ_ik = a_ik / a_kk
    pentru j = k+1 : n
        pentru i = k+1 : n
            a_ij ← a_ij - μ_ik a_kj`,
    }
    const fataDe = (id: string, A: number[][]) => diferenta(ruleazaPe(algoritm(id)!, { A }, 0), ruleazaPe(GPC, { A }, 0))
    // 9 este in coloana 2: doar coloanele se schimba (p = 1, ca la G), apoi 9 in linia 2: si liniile
    expect(fataDe('G', [[1, 9], [2, 1]])).toEqual({ nume: 'A', altaOrdine: 'coloane' })
    expect(fataDe('G', [[1, 2], [2, 9]])).toEqual({ nume: 'A', altaOrdine: 'liniiColoane' })
    // pivotul in prima coloana: aceeasi interschimbare ca la GPP, deci diferenta are inteles; fara niciuna, si fata de G
    expect(fataDe('GPP', [[1, 2], [9, 3]])).toEqual({ nume: 'A', valoare: 0 })
    expect(fataDe('G', [[9, 2], [1, 3]])).toEqual({ nume: 'A', valoare: 0 })
    // un p care tine toata permutarea (n elemente) nu inseamna ca s-a schimbat ceva
    const cuPermutare = { ...algoritm('G')!, id: 'GPERM', sursa: `fie p[n]\npentru i = 1 : n\n    p_i ← i\n${algoritm('G')!.sursa.split('\n').slice(1).join('\n').replace('μ_ik = ', '')}`.replace('μ_ik a_kj', 'a_ik a_kj') }
    expect(diferenta(ruleazaPe(cuPermutare, { A: [[2, 1], [1, 3]] }, 0), ruleazaPe(algoritm('G')!, { A: [[2, 1], [1, 3]] }, 0))).toEqual({ nume: 'A', valoare: 0 })
  })
})

describe('curbele de convergență ale celor două rulări', () => {
  const exemplu = (id: string) => Object.fromEntries(algoritm(id)!.intrari.map((i) => [i.nume, i.exemplu]))

  it('MP și MPI pe matricea companion din curs: 23 și 5 iterații, cu același prag 10⁻¹⁵, iar e scade sub el la ultima evaluare', () => {
    const mp = ruleazaPe(algoritm('MP')!, exemplu('MP'), 0)
    const mpi = ruleazaPe(algoritm('MPI')!, exemplu('MP'), 0)
    expect(mp.puncte.length - 1).toBe(23)
    expect(mpi.puncte.length - 1).toBe(5)
    expect(mp.puncte.map((p) => p.iter)).toEqual(Array.from({ length: 24 }, (_, k) => k))
    expect(pragComun(mp, mpi)).toBe(1e-15)
    for (const r of [mp, mpi]) {
      expect(r.puncte.at(-1)!.adevarat).toBe(false)
      expect(r.puncte.at(-1)!.stanga).toBeLessThanOrEqual(1e-15)
      expect(r.puncte.slice(0, -1).every((p) => p.adevarat && p.stanga > 1e-15)).toBe(true)
      // flopii numarati pana la fiecare evaluare cresc
      for (let k = 1; k < r.puncte.length; k++) expect(r.puncte[k].flopi).toBeGreaterThan(r.puncte[k - 1].flopi)
    }
    // o iteratie MPI (un sistem rezolvat) costa mai mult decat una MP (un produs matrice-vector)
    expect(mpi.puncte[1].flopi - mpi.puncte[0].flopi).toBeGreaterThan(mp.puncte[1].flopi - mp.puncte[0].flopi)
  })

  it('rulat() dă aceleași puncte ca ruleazaPe(), iar o metodă directă nu are niciunul', () => {
    const alg = algoritm('JACOBI')!
    const intrari = exemplu('JACOBI')
    const rez = urma(parseaza(alg.sursa), intrari)
    expect(rulat(alg, rez).puncte).toEqual(ruleazaPe(alg, intrari, 0).puncte)
    expect(rulat(alg, rez).puncte.length).toBe(rez.scalari.k + 1)
    expect(ruleazaPe(algoritm('G')!, { A: [[2, 1], [1, 3]] }, 0).puncte).toEqual([])
    // Jacobi si Gauss-Seidel pe aceleasi intrari au acelasi prag; fara puncte, pragul lipseste
    expect(pragComun(ruleazaPe(alg, intrari, 0), ruleazaPe(algoritm('GS')!, intrari, 0))).toBe(1e-3)
    expect(pragComun(ruleazaPe(algoritm('G')!, { A: [[2, 1], [1, 3]] }, 0), ruleazaPe(algoritm('GPP')!, { A: [[2, 1], [1, 3]] }, 0))).toBeUndefined()
  })
})

import { describe, expect, it } from 'vitest'
import { BIBLIOTECA, algoritm, type Algoritm } from '../src/biblioteca'
import { urma, type Intrari } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { matriceDin } from '../src/motor/valori'
import { PRAG, valoareDominanta, verifica } from '../src/motor/verificare'
import { cuVectoriProprii, generator } from './ajutor'
import fixturi from './fixturi'

function intrariExemplu(alg: Algoritm) {
  return Object.fromEntries(alg.intrari.map((i) => [i.nume, i.exemplu]))
}

describe('verificările numerice', () => {
  it('fiecare algoritm din bibliotecă are verificare', () => {
    for (const alg of BIBLIOTECA) expect(typeof alg.verifica, alg.id).toBe('function')
  })

  for (const alg of BIBLIOTECA) {
    it(`${alg.id}: reziduurile sunt sub prag pe exemplul din bibliotecă`, () => {
      const rez = urma(parseaza(alg.sursa), intrariExemplu(alg))
      expect(rez.final).toBe('gata')
      const v = verifica(alg, intrariExemplu(alg), rez.stare, rez.scalari)
      expect(v.length).toBeGreaterThan(0)
      // ca in aplicatie, un reziduu egal cu pragul trece: cu tol = 0, un rezultat exact da reziduul 0 fata de pragul 0
      for (const x of v) if (x.fel === 'reziduu') expect(x.valoare, `${alg.id}: ${x.text.ro}`).toBeLessThanOrEqual(x.prag ?? PRAG)
    })
  }

  it('și pe cazurile din fixture-uri, când algoritmul se termină', () => {
    for (const caz of (fixturi as unknown as { cazuri: { algoritm: string; intrari: Record<string, number | number[] | number[][]>; iesiri: Record<string, unknown> }[] }).cazuri) {
      if ('final' in caz.iesiri) continue
      const alg = BIBLIOTECA.find((a) => a.id === caz.algoritm)!
      const rez = urma(parseaza(alg.sursa), caz.intrari)
      for (const x of verifica(alg, caz.intrari, rez.stare, rez.scalari)) {
        if (x.fel === 'reziduu') expect(x.valoare, `${alg.id}: ${x.text.ro}`).toBeLessThanOrEqual(x.prag ?? PRAG)
      }
    }
  })

  it('un rezultat greșit dă un reziduu mare; o ieșire greșită cu 10⁻⁶ din ea trece peste pragul unui reziduu, la fiecare algoritm', () => {
    const alg = BIBLIOTECA.find((a) => a.id === 'CHOL')!
    const rez = urma(parseaza(alg.sursa), intrariExemplu(alg))
    rez.stare.A.d[0] += 0.5
    const v = verifica(alg, intrariExemplu(alg), rez.stare, rez.scalari)
    expect(v[0].valoare).toBeGreaterThan(0.1)
    // o iesire nula peste tot nu se schimba cu o parte din ea
    const gresit = (d: number[]) => d.map((x) => (d.every((y) => y === 0) ? 1e-6 : x * (1 + 1e-6)))
    const nevazute: string[] = []
    for (const a of BIBLIOTECA) {
      const intrari: Intrari = intrariExemplu(a)
      // la Jacobi, Gauss-Seidel si Kaczmarz pragul este tol: fata de 10⁻³ sau 10⁻⁶, cat are in exemple, greseala nu s-ar vedea
      if (typeof intrari.tol === 'number') intrari.tol = Math.min(intrari.tol, 1e-12)
      const { final, stare, scalari, date } = urma(parseaza(a.sursa), intrari)
      expect(final, a.id).toBe('gata')
      // regula aplicatiei: niciun reziduu nu este peste pragul lui; o eroare sau o valoare este doar aratata
      const trece = (s: typeof stare, sc: typeof scalari) => {
        const randuri = verifica(a, intrari, s, sc)
        // lista goala: verificarea nu s-a putut face, de exemplu cu o pozitie care nu mai este un numar intreg
        return randuri.length > 0 && randuri.every((x) => x.fel !== 'reziduu' || x.valoare <= (x.prag ?? PRAG))
      }
      expect(trece(stare, scalari), a.id).toBe(true)
      // un scalar care nu tine date este un numar de iteratii sau o pozitie, deci intreg: la el 10⁻⁶ nu este o greseala posibila
      for (const nume of a.iesiri.filter((x) => stare[x] || date.has(x))) {
        const t = stare[nume]
        if (t ? trece({ ...stare, [nume]: { ...t, d: gresit(t.d) } }, scalari) : trece(stare, { ...scalari, [nume]: gresit([scalari[nume]])[0] })) nevazute.push(`${a.id}: ${nume}`)
      }
      // la MP si MPI testul de oprire ia e din rulare, nu din iesiri: cu e = 1, cat are la pornire, nu trebuie sa treaca
      if (['MP', 'MPI'].includes(a.id)) expect(trece(stare, { ...scalari, e: 1 }), a.id).toBe(false)
    }
    expect(nevazute).toEqual([])
  })

  it('un reziduu nu depinde de unitatea în care sunt scrise datele: o matrice înmulțită cu 4⁻¹⁷ are același, iar una nulă îl are 0', () => {
    const reziduul = (id: string, A: number[][]) => {
      const alg = algoritm(id)!
      const rez = urma(parseaza(alg.sursa), { A })
      expect(rez.final).toBe('gata')
      return verifica(alg, { A }, rez.stare, rez.scalari)[0].valoare
    }
    // CHOL citeste doar triunghiul inferior: la o matrice nesimetrica, LLᵀ nu poate fi A
    const N = [[2, 9], [1, 2]]
    expect(reziduul('CHOL', N)).toBeCloseTo(8 / 9, 12)
    // cu o putere a lui 4, radicalii ies si ei exact inmultiti
    expect(reziduul('CHOL', N.map((l) => l.map((x) => x * 4 ** -17)))).toBe(reziduul('CHOL', N))
    expect(reziduul('CHOL', [[2e-10, 9e-10], [1e-10, 2e-10]])).toBeGreaterThan(PRAG)
    expect(reziduul('G', [[1e-10, 3e-10], [2e-10, 7e-10]])).toBeLessThan(1e-15)
    expect(reziduul('QR', [[0, 0], [0, 0]])).toBe(0)
  })

  it('SQR: o soluție corectă rămâne sub prag oricât de mare ar fi A, iar una greșită nu trece oricât de mică ar fi', () => {
    const alg = algoritm('SQR')!
    const randul = (s: number, gresit = 0) => {
      const intrari = { A: [[1, 2], [3, 4], [5, 7]].map((l) => l.map((x) => x * s)), b: [1, 2, 4] }
      const rez = urma(parseaza(alg.sursa), intrari)
      rez.stare.x.d[0] *= 1 + gresit
      return verifica(alg, intrari, rez.stare, rez.scalari).find((r) => r.text.ro.startsWith('Aᵀ(b - Ax)'))!.valoare
    }
    for (const s of [1, 1e8, 1e-8]) {
      expect(randul(s), `A de ${s} ori`).toBeLessThan(1e-14)
      expect(randul(s, 1e-3), `A de ${s} ori, x greșit`).toBeGreaterThan(PRAG)
    }
  })

  it('un produs corect rămâne sub prag și după o anulare, unde este mult mai mic decât factorii lui', () => {
    const reziduul = (id: string, intrari: Intrari, cifre?: number) => {
      const alg = algoritm(id)!
      const rez = urma(parseaza(alg.sursa), intrari, { cifre })
      const [r] = verifica(alg, intrari, rez.stare, rez.scalari, cifre)
      return { stare: rez.stare, trece: r.valoare <= (r.prag ?? PRAG), valoare: r.valoare }
    }
    const N = [[0.1, 0.2, 0.3], [0.4, 0.5, 0.6], [0.7, 0.8, 0.9]]
    // A (1, -2, 1) = 0; in dubla precizie, referinta randului are 10⁻¹⁶ in loc de 0
    const y = reziduul('matvec', { A: N, x: [1, -2, 1] }, 3)
    expect([y.stare.y.d, y.trece]).toEqual([[0, 0, 0], true])
    const C = reziduul('matmul', { A: N, B: [[1], [-2], [1]] }, 3)
    expect([C.stare.C.d, C.trece]).toEqual([[0, 0, 0], true])
    // 1.2423 - 1.23, cu 1.2423 rotunjit la 1.24: 0.01 in loc de 0.0123, oricat de mare ar fi A
    for (const s of [1, 1000]) expect(reziduul('matvec', { A: [[1.23 * s, 1.23 * s]], x: [1.01, -1] }, 3).trece, `A de ${s} ori`).toBe(true)
    // un y gresit nu trece, si cand Ax este 0
    const alg = algoritm('matvec')!
    expect(verifica(alg, { A: N, x: [1, -2, 1] }, { y: { tip: 'vector', n: 3, d: [0, 1e-6, 0] } }, {})[0].valoare).toBeGreaterThan(PRAG)
  })

  it('MP raportează valoarea proprie dominantă', () => {
    const alg = BIBLIOTECA.find((a) => a.id === 'MP')!
    const rez = urma(parseaza(alg.sursa), intrariExemplu(alg))
    const v = verifica(alg, intrariExemplu(alg), rez.stare, rez.scalari)
    const rand = (inceput: string) => v.find((x) => x.text.ro.startsWith(inceput))!
    expect(rand('λ = yᵀAy').fel).toBe('valoare')
    expect(rand('λ = yᵀAy').valoare).toBeCloseTo(3, 4)
    expect(rand('e = ').prag).toBe(1e-15)
    // abaterea lui λ = 3.0000000351815, cat da rularea in algebra.test.ts, de la valoarea dominanta 3
    expect(rand('|λ| față de').valoare).toBeCloseTo((3.0000000351815 - 3) / 3, 12)
    expect(rand('‖Ay - λy‖').valoare).toBeLessThanOrEqual(rand('‖Ay - λy‖').prag!)
  })

  it('MP: o rulare corectă pe intrări grele nu pică nicio verificare: un λ rămas departe de valoarea dominantă este doar arătat, iar cu tol = 0 pragul lasă loc rotunjirii lui e', () => {
    const alg = BIBLIOTECA.find((a) => a.id === 'MP')!
    // Vectorii proprii ai lui 5 si 4 sunt aproape paraleli la [5 100; 0 4]. Dupa cele 6 iteratii facute din
    // (1, 1), y este pe directia (r, 1), iar λ = yᵀAy / yᵀy = 5 + (100r - 1) / (r² + 1) = 5.35
    const r = (101 * 5 ** 6 - 100 * 4 ** 6) / 4 ** 6
    const cazuri: [Intrari, number][] = [
      [{ A: [[5, 100], [0, 4]], y: [1, 1], tol: 1e-6, maxiter: 50 }, (100 * r - 1) / (r * r + 1) / 5],
      // cu tol = 0, MP se opreste cand e se rotunjeste la 0: unghiul, deci si reziduul, mai este de ordinul 10⁻⁸
      [{ A: [[3, 0], [0, 1]], y: [1, 1], tol: 0, maxiter: 100 }, 0],
    ]
    for (const [intrari, abatere] of cazuri) {
      const rez = urma(parseaza(alg.sursa), intrari)
      expect(rez.final).toBe('gata')
      const v = verifica(alg, intrari, rez.stare, rez.scalari)
      const comparatie = v.find((x) => x.text.ro.startsWith('|λ| față de'))!
      expect(comparatie.fel).not.toBe('reziduu')
      expect(comparatie.valoare).toBeCloseTo(abatere, 6)
      for (const x of v) if (x.fel === 'reziduu') expect(x.valoare, x.text.ro).toBeLessThanOrEqual(x.prag!)
      // √(2 tol), pana la rotunjirea lui e
      expect(v.find((x) => x.text.ro.startsWith('‖Ay - λy‖'))!.prag).toBeCloseTo(Math.sqrt(2 * (intrari.tol as number)), 7)
    }
  })

  it('MP: pornit fără componentă pe vectorul propriu dominant, se oprește la vectorul altei valori, iar rândul despre λ₁ o spune', () => {
    const alg = algoritm('MP')!
    const randurile = (intrari: Intrari) => {
      const rez = urma(parseaza(alg.sursa), intrari)
      expect(rez.final).toBe('gata')
      return verifica(alg, intrari, rez.stare, rez.scalari)
    }
    const peste = (v: ReturnType<typeof randurile>) => v.filter((x) => x.fel === 'reziduu' && x.valoare > x.prag!).map((x) => x.text.ro.slice(0, 11))
    // λ = -2, iar valoarea dominantă este -5: y este vector propriu exact, deci în prag rămân doar rotunjirile
    const v = randurile({ A: [[-2, 3], [0, -5]], y: [1, 0], tol: 1e-6, maxiter: 50 })
    expect(peste(v)).toEqual(['|λ - λ₁| / '])
    expect(v.at(-1)!.valoare).toBeCloseTo(3 / Math.sqrt(38), 12)
    expect(v.at(-1)!.prag).toBeLessThan(1e-7)
    // λ = 4.9 față de λ₁ = -5: modulele sunt apropiate, valorile nu; pornirea are o parte pe vectorul dominant, prea mică
    const opuse = randurile({ A: [[-5, 0], [0, 4.9]], y: [0.0001, 1], tol: 1e-6, maxiter: 50 })
    expect([peste(opuse), opuse.at(-1)!.valoare]).toEqual([['|λ - λ₁| / '], expect.closeTo(9.9 / Math.hypot(5, 4.9), 6)])
    // y chiar vectorul dominant, la o matrice cu valorile proprii 10, 9, 8, 7, 6 foarte rău condiționate: λ₁ aflată separat este
    // greșită cu 10⁻⁶, iar rândul nu trebuie să dea vina pe y
    const exact = randurile({ A: [[310, 300, 0, 0, 0], [-301, -291, 300, 0, 0], [-300, -600, 8, 300, 0], [1, -296, 600, 7, 300], [-304, -300, 0, 0, 6]], y: [1, -1, 0, -1, -1], tol: 1e-6, maxiter: 50 })
    expect([exact[0].valoare, exact.at(-1)!.valoare > PRAG, peste(exact)]).toEqual([10, true, []])
    // opririle departe de vectorul dominant, dar spre el, nu trec de prag: valori apropiate, o valoare fără destui vectori proprii
    for (const id of ['raport-aproape-1', 'dominanta-defectiva', 'in-plan', 'companion']) expect(peste(randurile(alg.fisa!.exemple.find((e) => e.id === id)!.valori)), id).toEqual([])
    // sub prag, rândul nu spune nimic despre y, nici când λ este chiar λ₁
    const bine = randurile({ A: [[2, 1], [1, 2]], y: [1, 1], tol: 1e-6, maxiter: 50 }).at(-1)!
    expect([bine.valoare, bine.text.ro, bine.text.en]).toEqual([expect.closeTo(0, 12), expect.stringMatching(/când nu este, comparația aceasta nu hotărăște nimic$/), expect.stringMatching(/when it is not, this comparison settles nothing$/)])
    // fără o valoare dominantă nu este cu ce să se compare
    expect(verifica(alg, { A: [[0, 1], [1, 0]], y: [1, 0], tol: 1, maxiter: 5 }, { y: { tip: 'vector', n: 2, d: [1, 0] } }, { e: 1 }).map((x) => x.fel)).toEqual(['valoare', 'reziduu', 'reziduu'])
  })

  it('MP: pragul rândului despre λ₁ este cât poate fi de departe de λ cea mai apropiată valoare proprie, pentru orice y de normă 1', () => {
    const alg = algoritm('MP')!
    const rnd = generator(71)
    let aproape = 0
    for (let k = 0; k < 1500; k++) {
      const n = 2 + (k % 5)
      const valori = [7, ...Array.from({ length: n - 1 }, () => Math.floor(rnd() * 13) - 6)]
      const { A, T } = cuVectoriProprii(valori, rnd)
      // un vector oarecare sau unul lângă un vector propriu, la o distanță între 1 și 10⁻⁶
      const j = Math.floor(rnd() * n)
      const y = Array.from({ length: n }, (_, i) => (k % 3 ? T[i][j] : 0) + (k % 3 ? 10 ** (-6 * rnd()) : 1) * (2 * rnd() - 1))
      const lungime = Math.hypot(...y)
      const v = verifica(alg, { A, y, tol: 0.5, maxiter: 5 }, { y: { tip: 'vector', n, d: y.map((x) => x / lungime) } }, { e: 0 })
      const [lambda, rand] = [v[0].valoare, v.at(-1)!]
      const distanta = Math.min(...valori.map((x) => Math.abs(x - lambda))) / Math.hypot(...A.flat())
      expect(distanta, JSON.stringify({ A, y })).toBeLessThanOrEqual(rand.prag!)
      if (distanta > rand.prag! / 10) aproape++
    }
    // marginea nu este degeaba: distanța ajunge de multe ori la mai mult de o zecime din ea
    expect(aproape).toBeGreaterThan(100)
    // la ordinul 5, lângă un vector propriu al altei valori, la o mie de ori mai puțin decât el, rândul o vede des
    let vazute = 0
    for (let k = 0; k < 200; k++) {
      const { A, T } = cuVectoriProprii([7, ...Array.from({ length: 4 }, () => Math.floor(rnd() * 13) - 6)], rnd)
      const y = T.map((l) => l[1] + 1e-3 * (2 * rnd() - 1))
      const v = verifica(alg, { A, y, tol: 0.5, maxiter: 5 }, { y: { tip: 'vector', n: 5, d: y.map((x) => x / Math.hypot(...y)) } }, { e: 0 })
      if (v.at(-1)!.valoare > v.at(-1)!.prag!) vazute++
    }
    expect(vazute).toBeGreaterThan(60)
  })

  it('MPI: o rulare corectă pe intrări grele are reziduul lui y sub prag, care este 4 tol / (1 - tol), dar cel puțin 10⁻⁹', () => {
    const alg = BIBLIOTECA.find((a) => a.id === 'MPI')!
    const cazuri: [Intrari, number][] = [
      // vectori proprii aproape paraleli, cu o toleranta larga si una fina
      [{ A: [[5, 100], [0, 4]], y: [1, 1], tol: 1e-2, maxiter: 50 }, 0.04 / 0.99],
      [{ A: [[5, 100], [0, 4]], y: [1, 1], tol: 1e-6, maxiter: 50 }, 4e-6 / (1 - 1e-6)],
      // cu tol = 0, MPI se opreste cand e se rotunjeste la 0, iar reziduul ramane de ordinul 10⁻¹⁶
      [{ A: [[2, 1, 0], [1, 3, 1], [0, 1, 4]], y: [1, 1, 1], tol: 0, maxiter: 50 }, 1e-9],
    ]
    for (const [intrari, prag] of cazuri) {
      const rez = urma(parseaza(alg.sursa), intrari)
      expect(rez.final).toBe('gata')
      const reziduul = verifica(alg, intrari, rez.stare, rez.scalari).find((x) => x.text.ro.startsWith('‖Ay - μy‖'))!
      expect(reziduul.prag).toBeCloseTo(prag, 12)
      expect(reziduul.valoare).toBeGreaterThan(0)
      expect(reziduul.valoare).toBeLessThanOrEqual(reziduul.prag!)
    }
  })

  it('la o rulare cu t cifre, pragul unui reziduu este cel puțin 10^(2 - t), al aritmeticii; unul propriu mai larg rămâne', () => {
    const alg = BIBLIOTECA.find((a) => a.id === 'JACOBI')!
    // cu 3 cifre, e din rulare ajunge sub tol = 10⁻³, dar reziduul recalculat in dubla precizie este 1.86·10⁻³
    const rez = urma(parseaza(alg.sursa), intrariExemplu(alg), { cifre: 3 })
    expect(rez.final).toBe('gata')
    const reziduul = (cifre?: number) => verifica(alg, intrariExemplu(alg), rez.stare, rez.scalari, cifre).find((x) => x.fel === 'reziduu')!
    expect(reziduul().prag).toBe(1e-3)
    expect(reziduul().valoare).toBeGreaterThan(1e-3)
    expect(reziduul(3).prag).toBe(0.1)
    // la 6 cifre, 10⁻⁴ este sub tol
    expect(reziduul(6).prag).toBe(1e-3)
  })

  it('MP cu 6 și cu 8 cifre: exemplul din bibliotecă nu are niciun reziduu peste prag, iar un y oprit după două iterații are', () => {
    const alg = BIBLIOTECA.find((a) => a.id === 'MP')!
    const intrari = intrariExemplu(alg)
    for (const cifre of [6, 8]) {
      const rez = urma(parseaza(alg.sursa), intrari, { cifre })
      expect(rez.final).toBe('gata')
      // aceiasi scalari, deci acelasi e: un y gresit il vede doar reziduul lui y
      const pestePrag = (stare: typeof rez.stare) => verifica(alg, intrari, stare, rez.scalari, cifre).filter((x) => x.fel === 'reziduu' && !(x.valoare <= x.prag!))
      // e se rotunjeste la 0 cand unghiul mai este de ordinul lui 10^((1 - t) / 2), mult peste 10^(2 - t)
      expect(pestePrag(rez.stare), `${cifre} cifre`).toEqual([])
      const devreme = urma(parseaza(alg.sursa), { ...intrari, maxiter: 1 }, { cifre })
      expect(devreme.scalari.i).toBe(2)
      expect(pestePrag(devreme.stare), `${cifre} cifre`).toHaveLength(1)
    }
  })

  it('valoarea dominantă de referință este cea bună și când vectorul propriu la stânga are componente întregi', () => {
    // valorile proprii sunt -4, 2, -1, iar vectorul propriu la stânga al lui -4 este (1, -2, 1),
    // perpendicular pe orice vector cu componentele în progresie aritmetică
    expect(valoareDominanta(matriceDin([[-4, 9, -3], [0, 2, 0], [0, 3, -1]]))).toBeCloseTo(-4, 12)
    const rnd = generator(23)
    for (let n = 2; n <= 8; n++)
      for (let runda = 0; runda < 300; runda++) {
        const l1 = (rnd() < 0.5 ? -1 : 1) * 6
        const { A } = cuVectoriProprii([l1, ...Array.from({ length: n - 1 }, () => Math.floor(rnd() * 11) - 5)], rnd)
        expect(valoareDominanta(matriceDin(A)), JSON.stringify(A)).toBeCloseTo(l1, 9)
      }
  })

  it('MP: pornit chiar din vectorul propriu dominant, cu valorile proprii foarte rău condiționate, niciun rând nu dă vina pe y, iar λ₁ aflată separat rămâne lângă cea adevărată', () => {
    const alg = algoritm('MP')!
    // Metoda puterii ajunge lângă valoarea dominantă, iar iterațiile inverse se pot depărta apoi de ea, până la un număr
    // care nu este valoare proprie: 357.2, 817.8 și 100.2
    const cazuri: [number, number[][], number[]][] = [
      [200, [[1195, 0, 0, 0, 999, 0], [-3992, -801, 1000, 0, -1998, -1001], [-1000, 0, 198, 1000, 0, -2000], [4998, 2000, 0, 197, 1999, 2006], [-1000, 0, 0, 0, -804, 0], [2000, 1000, 0, 0, 0, 1200]], [0, -1, 0, 2, 0, 1]],
      [10, [[5, 0, 0, 0, 0, 0], [-19998, 10009, 10000, -10001, 10001, -9999], [9999, 0, 8, 10001, -20003, 0], [-9996, 0, 0, 7, 9999, 0], [-10000, 0, 0, 0, 6, 0], [-29994, 10000, 0, -19997, 9997, -9990]], [0, 1, 0, 0, 0, 1]],
      [200, [[-299801, 500002, -100000], [-100000, 200200, 0], [199999, -300000, 100198]], [2, 1, -1]],
    ]
    for (const [dominanta, A, y] of cazuri) {
      // y este vector propriu exact: produsul are doar numere întregi
      expect(A.map((l) => l.reduce((s, x, j) => s + x * y[j], 0))).toEqual(y.map((x) => dominanta * x))
      expect(Math.abs(valoareDominanta(matriceDin(A))! - dominanta) / Math.hypot(...A.flat())).toBeLessThan(1e-7)
      const intrari: Intrari = { A, y, tol: 1e-6, maxiter: 50 }
      const rez = urma(parseaza(alg.sursa), intrari)
      const v = verifica(alg, intrari, rez.stare, rez.scalari)
      expect(v.at(-1)!.text.ro).toMatch(/^\|λ - λ₁\|/)
      for (const x of v) if (x.fel === 'reziduu') expect(x.valoare, x.text.ro).toBeLessThanOrEqual(x.prag!)
    }
  })

  it('valoarea dominantă de referință vine din iteratul cu cel mai mic reziduu, nu din ultimul mai bun decât primul', () => {
    const A = [[-9799, -19997, -9999], [9999, 20197, 9999], [-1, -10001, -9801]]
    const y = [49994999, -49995000, 49990001]
    // y este vector propriu exact al lui 200; valorile proprii sunt 200, 199 și 198
    expect(A.map((l) => l.reduce((s, x, j) => s + x * y[j], 0))).toEqual(y.map((x) => 200 * x))
    // un iterat de după cel mai bun este la 8 · 10⁻⁵ de 200, tot mai bun decât primul
    expect(Math.abs(valoareDominanta(matriceDin(A))! - 200)).toBeLessThan(1e-5)
  })

  it('un program editat care nu mai produce formele așteptate nu aruncă', () => {
    expect(verifica(algoritm('G')!, { A: [[1, 2], [3, 4]] }, {}, {})).toEqual([])
  })
})

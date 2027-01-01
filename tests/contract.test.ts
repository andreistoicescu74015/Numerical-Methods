// Contractul intrărilor (src/contract.ts): starea ipotezelor pe valorile scrise, remediile, potrivirile și tabelul
// "algoritm pe tip de matrice". Tabelul îl scrie scripts/contract.mjs; aici se verifică ce este în el, nu se cere un rând
// pentru fiecare algoritm: unul nou este 'necalculat' până la următoarea rulare a scriptului.
import { describe, expect, it } from 'vitest'
import { BIBLIOTECA, algoritm, type Algoritm } from '../src/biblioteca'
import { incalcate } from '../src/biblioteca/deduse'
import type { Fisa, Ipoteza } from '../src/biblioteca/fisa'
import { OPTIUNI, TABEL, capat, garantie, maiIeftin, potriviri, primesteMatricea, principala, remedii, starileIpotezelor, sumaCelulelor, tabelDin, verdict, type Masura, type Potrivire, type VerdictTip } from '../src/contract'
import SCRIS from '../src/contract-tabel.json'
import { definitiiDin, type Definitie } from '../src/intrari'
import { urma, type Intrari } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { PRAG, verifica } from '../src/motor/verificare'
import { STRUCTURI, are, natura } from '../src/natura'
import { definitiiPe, relatii } from '../src/relatii'
import { CONTRACT, POTRIVIRI, textCapat, textPotrivire, textVerdict } from '../src/texte/contract'
import { greseliText } from './tipare'

const al = (id: string): Algoritm => algoritm(id)!
const CELULE = SCRIS.celule as unknown as Record<string, Record<string, Partial<Masura> & { fel?: string }>>
const IDURI = Object.keys(CELULE)
const toate = Object.entries(TABEL).flatMap(([id, r]) => Object.entries(r).map(([tip, v]) => ({ id, tip, v })))
type Masurat = Extract<VerdictTip, { rulate: number }>
const masurate = toate.filter((c): c is { id: string; tip: string; v: Masurat } => 'rulate' in c.v)
// rularea făcută separat de `capat`
const cumIese = (id: string, v: Intrari): string => {
  const rez = urma(parseaza(al(id).sursa), v)
  if (rez.final !== 'gata') return rez.final
  return verifica(al(id), v, rez.stare, rez.scalari).some((r) => r.fel === 'reziduu' && !(r.valoare <= (r.prag ?? PRAG))) ? 'altRezultat' : 'gata'
}
const cuA = (id: string, A: number[][], restul: Intrari = {}): Definitie[] => {
  const a = al(id)
  const exemplu = Object.fromEntries(a.intrari.map((i) => [i.nume, i.exemplu]))
  return definitiiPe(a, { ...exemplu, [principala(a.intrari)!.nume]: A, ...restul })
}

describe('tabelul scris', () => {
  it('un algoritm care primește un factor al matricei, nu matricea, nu are garanții, nici rând, nici încercare pe matricea scrisă', () => {
    // fișa lui CHOL, ca și cum A ar fi factorul: problema este atunci despre AAᵀ
    const chol = al('CHOL')
    const text = { ro: 'AAᵀ, dată prin A', en: 'AAᵀ, given by A' }
    const a: Algoritm = { ...chol, id: 'PROBA', fisa: { ...chol.fisa!, matrice: { naturi: ['spd'], text, calcul: () => [] } } }
    expect([garantie(chol, 'spd')?.length, primesteMatricea(chol)]).toEqual([1, true])
    expect([garantie(a, 'spd'), primesteMatricea(a)]).toEqual([null, false])
    BIBLIOTECA.push(a)
    try {
      expect(Object.keys(tabelDin({}))).not.toContain('PROBA')
      const p = [...potriviri(cuA('CHOL', [[2, 1], [1, 2]]))].filter((x) => ['CHOL', 'PROBA'].includes(x.id))
      expect(p.map((x) => [x.id, x.fel, x.matrice])).toEqual([['CHOL', 'merge', undefined], ['PROBA', 'nuPorneste', text]])
      expect((['ro', 'en'] as const).map((l) => textPotrivire(l, p[1]))).toEqual(['Matricea problemei nu este o intrare: AAᵀ, dată prin A.', 'The matrix of the problem is not an input: AAᵀ, given by A.'])
    } finally {
      BIBLIOTECA.pop()
    }
  })

  it('nici unul a cărui matrice este ieșirea altui algoritm: la GQR, o matrice de un anumit tip ar veni cu β = 0', () => {
    const gqr = al('GQR')
    expect([gqr.intrari[0].vineDin?.algoritm, primesteMatricea(gqr), primesteMatricea(al('QR')), garantie(gqr, 'spd')]).toEqual(['QR', false, true, null])
    expect(Object.keys(tabelDin({}))).not.toContain('GQR')
    const p = [...potriviri(cuA('QR', [[2, 1], [1, 2]]))].find((x) => x.id === 'GQR')!
    expect([p.fel, p.capat]).toEqual(['nuPorneste', undefined])
    expect((['ro', 'en'] as const).map((l) => textPotrivire(l, p))).toEqual(['Matricea problemei nu este o intrare: A este ieșirea algoritmului QR.', 'The matrix of the problem is not an input: A is the output of algorithm QR.'])
  })

  it('fiecare rând numește un algoritm care primește matricea problemei și tipuri din meniu, iar o celulă are numere care se leagă', () => {
    expect(IDURI.length).toBeGreaterThan(0)
    for (const id of IDURI) {
      const a = algoritm(id)
      expect(a && primesteMatricea(a), id).toBe(true)
      expect(Object.keys(CELULE[id]).filter((tip) => !STRUCTURI.includes(tip)), id).toEqual([])
    }
    for (const { id, tip, v } of masurate) {
      const unde = `${id}/${tip}`
      expect([v.laCapat <= v.rulate, v.trec <= v.laCapat, (v.inLimita ?? 0) <= v.laCapat], unde).toEqual([true, true, true])
      expect(v.rulate, unde).toBe(OPTIUNI.rulate[al(id).fel])
      expect(!!v.prima, unde).toBe(v.trec < v.rulate)
    }
  })

  it('nicio celulă garantată nu are un eșec', () => {
    const garantate = masurate.filter((c) => c.v.fel === 'garantat')
    expect(garantate.length).toBeGreaterThan(0)
    expect(garantate.filter(({ v }) => v.laCapat < v.rulate || v.trec < v.rulate).map(({ id, tip, v }) => `${id}/${tip}: ${v.trec} din ${v.rulate}`)).toEqual([])
  })

  it('prima încercare care nu a mers are tipul celulei și se încheie cum scrie', () => {
    for (const { id, tip, v } of masurate) {
      if (!v.prima) continue
      const { valori, final, linie } = v.prima
      expect(are(tip, valori[principala(al(id).intrari)!.nume]), `${id}/${tip}`).toBe(true)
      const c = capat(al(id), valori)
      expect([c.final, c.linie], `${id}/${tip}`).toEqual([final, linie])
    }
  })

  // câte o celulă pentru fiecare tip, din rânduri diferite; numărul lor nu crește cu biblioteca
  const alese = STRUCTURI.map((tip, k): [string, string] => [IDURI[(7 * k + 1) % IDURI.length], tip])
  it.each(alese)('%s pe %s, calculată din nou cu aceeași sămânță, este cea din tabel', (id, tip) => {
    const o = { ...OPTIUNI, rulate: OPTIUNI.rulate[al(id).fel] }
    expect(verdict(al(id), tip, o)).toEqual(TABEL[id][tip])
  })

  it('o celulă schimbată de mână se vede', () => {
    expect(sumaCelulelor(SCRIS.celule), 'rulează node scripts/contract.mjs').toBe(SCRIS.suma)
    const alta = structuredClone(CELULE)
    alta.GPP.oarecare.trec!--
    expect(sumaCelulelor(alta)).not.toBe(SCRIS.suma)
  })

  it('un algoritm din bibliotecă fără rând în fișier este "necalculat", cu textul lui', () => {
    const gol = tabelDin({})
    for (const a of BIBLIOTECA) expect(new Set(Object.values(gol[a.id] ?? {}).map((v) => v.fel)), a.id).toEqual(new Set(primesteMatricea(a) ? ['necalculat'] : []))
    for (const { id, tip, v } of toate) expect(v.fel === 'necalculat', `${id}/${tip}`).toBe(!CELULE[id]?.[tip])
    expect(textVerdict('ro', al('CHOL'), 'spd', { fel: 'necalculat' }, 4)).toEqual({ scurt: 'încă necalculat', randuri: ['Algoritmul nu a fost încercat încă pe matrice de tipul acesta.'] })
  })

  it('pe matrice singulare, GPP se oprește sau dă un rezultat bun, iar S_GPP dă și rezultate greșite, fără niciun semnal', () => {
    const { laCapat, trec, rulate } = TABEL.GPP.singulara as Masurat
    expect([trec, laCapat < rulate, laCapat > 0]).toEqual([laCapat, true, true])
    const s = TABEL.S_GPP.singulara as Masurat
    expect(s.trec).toBeLessThan(s.laCapat)
  })

  it('varianta mai ieftină cere ca tipul să aibă zerourile ei', () => {
    for (const [id, tip] of [['G', 'tridiagonala'], ['GPP', 'hessenberg'], ['UTRIS', 'bidiagonalaSup']]) expect((TABEL[maiIeftin(id, tip)!][tip] as Masurat).flopi, `${id}/${tip}`).toBeLessThan((TABEL[id][tip] as Masurat).flopi!)
    // GPP_HESS stă înaintea lui GPPb între rudele lui GPP, dar pe o matrice tridiagonală face mai mulți flopi
    expect(maiIeftin('GPP', 'tridiagonala')).toBe('GPPb')
    // o matrice de permutare este uneori bandă, iar una inferior triunghiulară este uneori diagonală
    expect([maiIeftin('G', 'permutare'), maiIeftin('UTRIS', 'inferior'), maiIeftin('UTRIS', 'superior')]).toEqual([undefined, undefined, undefined])
    // și nu orice matrice de permutare este simetrică, deși G și S_LU merg doar pe cele pe care merg și variantele simetrice
    expect(maiIeftin('S_LU', 'permutare')).toBeUndefined()
  })

  it('o variantă care a dat rezultatul promis de mai puține ori decât algoritmul nu este numită', () => {
    const varianta = TABEL.Gb.tridiagonala as Masurat
    const { trec } = varianta
    expect(maiIeftin('G', 'tridiagonala')).toBe('Gb')
    // numărul este schimbat aici, oricare ar fi cel din tabel
    varianta.trec = (TABEL.G.tridiagonala as Masurat).trec - 1
    try {
      expect(maiIeftin('G', 'tridiagonala')).not.toBe('Gb')
    } finally {
      varianta.trec = trec
    }
  })
})

describe('"garantat" iese din fișă și din naturi, nu din numărul de reușite', () => {
  const garantate = (id: string) => STRUCTURI.filter((tip) => garantie(al(id), tip))

  it.each([
    ['QR', STRUCTURI],
    // cere doar m ≥ n, pe care o matrice pătrată o are
    ['JQ', STRUCTURI.filter((tip) => natura(tip)!.patrata)],
    ['CHOL', ['spd']],
    ['G', ['spd', 'triunghiularaUnitate', 'dominanta', 'dominantaColoane', 'lider']],
    ['S_G', ['spd', 'triunghiularaUnitate', 'dominanta', 'dominantaColoane']],
    ['GPP', ['spd', 'triunghiularaUnitate', 'dominanta', 'dominantaColoane', 'ortogonala', 'permutare', 'nesingulara']],
    // lățimile se citesc din matrice, deci rămâne cealaltă ipoteză
    ['Gb', ['spd', 'triunghiularaUnitate', 'dominanta', 'dominantaColoane', 'lider']],
    // un zero pe diagonală este permis de orice tip triunghiular
    ['LTRIS', []],
    ['UTRISb', []],
    ['JACOBI', ['dominanta']],
    ['GS', ['spd', 'dominanta']],
    // fără o condiție suficientă în fișă, sau cu o ipoteză care are doar text
    ['MP', []],
    ['MPI', []],
  ])('%s: %j', (id, tipuri) => expect(garantate(id).sort()).toEqual([...tipuri].sort()))

  it('o celulă în care merg toate încercările rămâne fără garanție', () => {
    for (const v of [TABEL.GPP.oarecare as Masurat, verdict(al('GPP'), 'oarecare', { samanta: 7, ordin: 4, rulate: 20 }) as Masurat]) expect([v.fel, v.trec]).toEqual(['incercat', v.rulate])
  })

  it('temeiul spune drumul și teorema', () => {
    expect(garantie(al('GPP'), 'dominanta')).toEqual([{ natura: 'nesingulara', prin: [], sursa: { doc: 'carte', loc: 'Problema 4.38' } }])
    expect(garantie(al('GPP'), 'permutare')).toEqual([{ natura: 'nesingulara', prin: ['ortogonala'] }])
    expect(garantie(al('GS'), 'spd')).toEqual([{ natura: 'diagonalaNenula', prin: [], sursa: { doc: 'slide', curs: 'II', titlu: 'Matrice in Rᵐˣⁿ' } }, { natura: 'spd', prin: [], suficienta: true }])
    expect(garantie(al('Gb'), 'lider')).toEqual([{ natura: 'banda', prin: [], citita: true }, { natura: 'lider', prin: [] }])
  })

  it('lățimea fixată la 0 cere tipul triunghiular, nu se citește din matrice', () => {
    // de probă: UTRISb fără celelalte două ipoteze
    const a = al('UTRISb')
    const doarBanda = { ...a, fisa: { ...a.fisa!, intrari: a.fisa!.intrari.map((i) => (i.latimi ? { ...i, ipoteze: [{ natura: 'banda' }] } : i)) } }
    expect(STRUCTURI.filter((tip) => garantie(doarBanda, tip)).sort()).toEqual(['bidiagonalaSup', 'diagonala', 'superior'])
  })

  it('o garanție de convergență se judecă dincolo de limita din exemplu', () => {
    const v = verdict(al('GS'), 'spd', { samanta: 7, ordin: 4, rulate: 12 }) as Masurat
    expect([v.trec, v.inLimita! < v.rulate, v.prima]).toEqual([12, true, undefined])
  })
})

describe('starea ipotezelor pe valorile scrise', () => {
  const stari = (id: string, d: Definitie[]) => Object.fromEntries(starileIpotezelor(al(id), d).map((s) => [`${s.intrare} ${s.ipoteza.natura ?? 'text'}`, s.stare]))

  it('fiecare ipoteză pe rândul ei, și cele suficiente; exemplul de pornire le respectă pe toate cele cerute', () => {
    for (const a of BIBLIOTECA)
      for (const s of starileIpotezelor(a, definitiiDin(a))) {
        if (s.ipoteza.suficienta) continue
        expect(s.stare, `${a.id}: ${s.intrare} ${s.enunt.ro}`).toBe(s.ipoteza.natura ? 'tine' : 'necunoscut')
      }
    expect(stari('Gb', cuA('Gb', [[0, 1, 1], [1, 1, 1], [0, 1, 1]], { r: 1, q: 1 }))).toEqual({ 'A banda': 'incalcata', 'A lider': 'incalcata', 'r latime': 'tine', 'q latime': 'tine' })
  })

  it('o matrice la limită nu este nici în ipoteză, nici în afara ei', () => {
    const [s] = starileIpotezelor(al('GPP'), cuA('GPP', [[3, 1, 0], [1, 1 / 3, 1], [1, 1 / 3, 2]]))
    expect([s.stare, s.abatere?.laLimita]).toEqual(['laLimita', true])
    expect(CONTRACT.laLimitaExplicat.ro).toContain('în dublă precizie nu se poate hotărî')
    expect(CONTRACT.laLimitaExplicat.en).toContain('double precision cannot decide')
  })

  it('o formă greșită oprește algoritmul înainte de primul pas, alte abateri nu', () => {
    const prima = (id: string, A: number[][]) => starileIpotezelor(al(id), cuA(id, A))[0]
    expect(prima('GPP', [[1, 2, 3], [4, 5, 6]])).toMatchObject({ stare: 'incalcata', abatere: { cheie: 'naturaPatrata' }, blocheaza: true })
    expect(prima('SQR', [[1, 2], [3, 4]])).toMatchObject({ stare: 'incalcata', blocheaza: true })
    expect(prima('GPP', [[1, 2], [2, 4]]).blocheaza).toBeUndefined()
  })

  it('o valoare nescrisă încă nu are verdict, nici pentru ea, nici pentru cele care depind de ea', () => {
    const d = definitiiDin(al('KACZMARZ')).map((x) => (x.nume === 'A' ? { ...x, text: '1 a' } : x))
    expect(stari('KACZMARZ', d)).toMatchObject({ 'A liniiNenule': 'necunoscut', 'b compatibil': 'necunoscut', 'tol toleranta': 'tine' })
    const fara = definitiiDin(al('Gb')).map((x) => (x.nume === 'r' ? { ...x, text: '' } : x))
    expect(stari('Gb', fara)).toMatchObject({ 'A banda': 'necunoscut', 'r latime': 'necunoscut', 'q latime': 'tine' })
  })

  it('condiția despre raza spectrală se socotește, cu numărul ei', () => {
    const raza = (id: string, A: number[][]) => starileIpotezelor(al(id), cuA(id, A, { b: A.map(() => 1), x: A.map(() => 0) })).find((s) => !s.ipoteza.natura)!
    // D⁻¹N = [0 -2; -3 0], cu raza √6; pentru L⁻¹U este 6
    expect(raza('JACOBI', [[1, 2], [3, 1]])).toMatchObject({ stare: 'incalcata', rho: expect.closeTo(Math.sqrt(6), 3) })
    expect(raza('GS', [[1, 2], [3, 1]])).toMatchObject({ stare: 'incalcata', rho: expect.closeTo(6, 2) })
    expect(raza('JACOBI', [[4, 1], [1, 4]])).toMatchObject({ stare: 'tine', rho: expect.closeTo(0.25, 3) })
    // la [1 a; a 1], raza este |a|: hotărăște pragul comun cu nota de sub matrice
    const cuRaza = (a: number) => raza('JACOBI', [[1, a], [a, 1]]).stare
    expect([0.998, 0.9995, 1, 1.0005, 1.002].map(cuRaza)).toEqual(['tine', 'tine', 'laLimita', 'laLimita', 'incalcata'])
    const cuZero = raza('JACOBI', [[0, 1], [1, 1]])
    expect([cuZero.stare, cuZero.rho]).toEqual(['necunoscut', undefined])
  })

  it('"fără ea" arată exemplele fișei care o încalcă și cum se încheie, din rulare', () => {
    for (const a of BIBLIOTECA) {
      const f = a.fisa as Fisa
      for (const s of starileIpotezelor(a, definitiiDin(a))) {
        const deduse = (h: Ipoteza) => f.exemple.filter((e) => incalcate(f, e.valori, natura).some((x) => x.ipoteza === h))
        if (!s.ipoteza.suficienta) expect(s.fara.map((x) => x.exemplu.id), `${a.id}: ${s.enunt.ro}`).toEqual(deduse(s.ipoteza).map((e) => e.id))
        for (const x of s.fara) expect(x.capat.final, `${a.id}: ${x.exemplu.id}`).toBe(x.exemplu.final)
      }
    }
    const nesingulara = starileIpotezelor(al('GPP'), definitiiDin(al('GPP')))[0]
    expect(nesingulara.fara.map((x) => textCapat('ro', x.capat))).toEqual(['ajunge la capăt, iar rezultatul trece verificarea', 'se oprește la linia 9: împărțire la zero'])
  })

  it('la o condiție suficientă se văd exemplele fără ea care respectă tot ce se cere: unele reușesc, altele nu', () => {
    const dominanta = starileIpotezelor(al('JACOBI'), definitiiDin(al('JACOBI'))).find((s) => s.ipoteza.natura === 'dominanta')!
    const finaluri = dominanta.fara.map((x) => x.exemplu.final)
    expect(finaluri).toContain('gata')
    expect(finaluri).toContain('stop')
    expect(dominanta.fara.map((x) => x.exemplu.id)).not.toContain('zero-pe-diagonala')
  })
})

describe('remediile', () => {
  const pe = (id: string, d: Definitie[], cifre?: number) => remedii(al(id), d, cifre).map((r) => ('algoritm' in r.duce ? r.duce.algoritm : r.duce.definitii))

  it('niciunul nu se oprește și niciunul nu dă alt rezultat, pe toate exemplele fișelor', () => {
    let cate = 0
    for (const a of BIBLIOTECA)
      for (const e of a.fisa!.exemple)
        for (const { duce } of remedii(a, definitiiPe(a, e.valori))) {
          cate++
          const [id, v] = 'algoritm' in duce ? [duce.algoritm, duce.intrari] : [a.id, Object.fromEntries(duce.definitii.map((d) => [d.nume, d.tip === 'matrice' ? d.text.split('\n').map((l) => l.split(' ').map(Number)) : d.tip === 'vector' ? d.text.split(' ').map(Number) : Number(d.text)]))]
          expect(cumIese(id, v), `${a.id}, ${e.id}: ${id}`).toBe('gata')
        }
    expect(cate).toBeGreaterThan(0)
  })

  it('o rudă care se oprește pe intrările acestea nu se oferă, iar alta care reușește da', () => {
    // pozitiv definită, dar nu dominantă: Jacobi diverge, iar Kaczmarz nu ajunge sub toleranță în limita dată
    const e = al('JACOBI').fisa!.exemple.find((x) => x.id === 'pozitiv-definita')!
    expect(cumIese('KACZMARZ', e.valori)).toBe('stop')
    const oferite = pe('JACOBI', definitiiPe(al('JACOBI'), e.valori))
    expect(oferite).toContain('S_GPP')
    expect(oferite).not.toContain('KACZMARZ')
  })

  it('un algoritm care doar pornește de la ieșirile celuilalt nu este un remediu: rezolvă altă problemă', () => {
    const e = al('SQR').fisa!.exemple.find((x) => x.id === 'coloane-dependente')!
    expect(cumIese('QR', { A: e.valori.A })).toBe('gata')
    expect(pe('SQR', definitiiPe(al('SQR'), e.valori))).not.toContain('QR')
  })

  it('matricea se repară pe loc când asta ajunge, iar lățimile benzii rămân cele scrise', () => {
    expect(remedii(al('CHOL'), cuA('CHOL', [[4, 1], [2, 5]]))[0]).toMatchObject({ text: { ro: 'schimbă A: copiază triunghiul inferior peste cel superior' }, duce: { definitii: [{ nume: 'A', text: '4 2\n2 5' }] } })
    expect(pe('Gb', cuA('Gb', [[2, 1, 1], [1, 2, 1], [1, 1, 2]], { r: 1, q: 1 }))[0]).toMatchObject([{ text: '2 1 0\n1 2 1\n0 1 2' }, { text: '1' }, { text: '1' }])
    // cu un zero pe diagonală, zerourile de deasupra ei nu ajung
    expect(pe('LTRIS', cuA('LTRIS', [[0, 1], [1, 1]], { b: [1, 1] }))).toEqual([])
  })

  it('un algoritm care reușește nu are nevoie de niciunul, nici cu o ipoteză încălcată', () => {
    expect(pe('GPP', cuA('GPP', [[1, 2, 3], [2, 4, 6], [1, 1, 1]]))).toEqual([])
    expect(pe('G', cuA('G', [[2, 1], [1, 2]]))).toEqual([])
  })

  it('un remediu se judecă cu precizia aleasă', () => {
    // cu 3 cifre CHOL se oprește, iar G și LU ajung la capăt; în dublă precizie nu este nimic de reparat
    const d = cuA('CHOL', [[1, 1.14], [1.14, 1.3]])
    expect(pe('CHOL', d)).toEqual([])
    expect(pe('CHOL', d, 3)).toContain('G')
    // la S_G, 1.0001 se rotunjește la 1, iar matricea devine singulară și pentru S_GPP
    const singulara = cuA('S_G', [[0, 1, 1], [1, 1, 1], [1, 1.0001, 1]], { b: [1, 2, 3] })
    expect(pe('S_G', singulara)).toContain('S_GPP')
    expect(pe('S_G', singulara, 3)).toEqual([])
  })
})

describe('"merge pe matricea mea"', () => {
  const M = [[1, 2, 0, 0, 0], [3, 1, 1, 0, 0], [0, 4, 1, 2, 0], [0, 0, 1, 3, 1], [0, 0, 0, 2, 1]]
  const scrise: Definitie[] = [{ nume: 'A', tip: 'matrice', text: M.map((l) => l.join(' ')).join('\n') }, { nume: 'b', tip: 'vector', text: '3 5 7 5 3' }]
  const dupaId = (d: Definitie[]) => Object.fromEntries([...potriviri(d)].map((p) => [p.id, p])) as Record<string, Potrivire>
  const pe = dupaId(scrise)

  it('spune despre fiecare algoritm ce iese, cu felurile despărțite', () => {
    expect(Object.keys(pe)).toEqual(BIBLIOTECA.map((a) => a.id))
    const fel = (...iduri: string[]) => iduri.map((id) => pe[id].fel)
    expect(new Set(fel('matvec', 'matmul', 'G', 'GPP', 'Gb', 'GPPb', 'LU', 'S_G', 'S_GPP', 'QR'))).toEqual(new Set(['merge']))
    expect(fel('LTRIS', 'UTRIS', 'UTRISb', 'CHOL')).toEqual(Array(4).fill('ipotezaIncalcata'))
    // Jacobi și Gauss-Seidel diverg, Kaczmarz converge, dar prea încet pentru limita din exemplul lui
    expect(fel('JACOBI', 'GS', 'KACZMARZ')).toEqual(Array(3).fill('nuAjunge'))
    expect(fel('MPI', 'RFG', 'SQR')).toEqual(['faraGarantie', 'nuPorneste', 'nuPorneste'])
  })

  it('G și GPP merg, dar varianta pentru bandă face mai puțini flopi', () => {
    for (const id of ['G', 'GPP']) expect(pe[pe[id].maiIeftin!].capat!.flopi, id).toBeLessThan(pe[id].capat!.flopi)
    expect(pe.CHOL.maiIeftin).toBeUndefined()
    expect(pe.Gb).toMatchObject({ intrari: { A: M, r: 1, q: 1 }, alese: ['r', 'q'] })
  })

  it('dintre variantele care merg este numită cea mai ieftină, nu prima', () => {
    const variante = relatii('GPP').filter((r) => r.fel === 'structura' && r.inversa && pe[r.alg.id].fel === 'merge').map((r) => r.alg.id)
    // matricea este tridiagonală, deci și superior Hessenberg; GPP_HESS nu se folosește de zerourile de deasupra diagonalei
    expect(variante).toEqual(expect.arrayContaining(['GPP_HESS', 'GPPb']))
    const flopi = (id: string) => pe[id].capat!.flopi
    expect(flopi(pe.GPP.maiIeftin!)).toBe(Math.min(...variante.map(flopi)))
  })

  it('o variantă care cere zerouri nu este numită pe o matrice plină, deși face mai puțini flopi', () => {
    const plina = dupaId([{ nume: 'A', tip: 'matrice', text: '4 1 2; 1 5 1; 2 1 6' }])
    for (const [id, varianta] of [['GPP', 'GPP_HESS'], ['LU', 'CROUT_HESS']]) {
      expect(plina[varianta].capat!.flopi, id).toBeLessThan(plina[id].capat!.flopi)
      expect(plina[varianta].fel, id).toBe('ipotezaIncalcata')
      expect(plina[id].maiIeftin, id).toBeUndefined()
    }
  })

  it('o variantă cu tot atâția flopi nu este mai ieftină', () => {
    const mica = dupaId([{ nume: 'A', tip: 'matrice', text: '4 1; 1 5' }])
    expect([mica.GPP_HESS.fel, mica.GPP_HESS.capat!.flopi]).toEqual(['merge', mica.GPP.capat!.flopi])
    expect(mica.GPP.maiIeftin).toBeUndefined()
  })

  it('ce este scris și se potrivește rămâne, iar restul este numit', () => {
    expect(pe.S_G).toMatchObject({ intrari: { b: [3, 5, 7, 5, 3] }, alese: [] })
    expect(pe.JACOBI).toMatchObject({ intrari: { b: [3, 5, 7, 5, 3], x: [0, 0, 0, 0, 0] }, alese: ['x', 'tol', 'maxiter'] })
    const scurt = dupaId([scrise[0], { nume: 'b', tip: 'vector', text: '1 2' }])
    expect([scurt.S_G.alese, (scurt.S_G.intrari!.b as number[]).length]).toEqual([['b'], 5])
  })

  it('o ipoteză încălcată nu ascunde o reușită, iar una la limită nu dă verdict', () => {
    const singulara = dupaId([{ nume: 'A', tip: 'matrice', text: '1 2 3; 2 4 6; 1 1 1' }])
    expect(singulara.GPP).toMatchObject({ fel: 'faraGarantie', intrare: 'A', abatere: { cheie: 'naturaSingulara' }, capat: { final: 'gata' } })
    expect(singulara.S_GPP).toMatchObject({ fel: 'ipotezaIncalcata', capat: { final: 'eroare' } })
    const limita = dupaId([{ nume: 'A', tip: 'matrice', text: `3 1 0; 1 ${1 / 3} 1; 1 ${1 / 3} 2` }])
    expect(limita.GPP).toMatchObject({ fel: 'laLimita', abatere: { laLimita: true } })
  })

  it('fără o matrice scrisă nu este nimic de spus; alte nume decât A sunt bune', () => {
    expect([...potriviri([])]).toEqual([])
    expect([...potriviri([{ nume: 'A', tip: 'matrice', text: 'a b' }])]).toEqual([])
    expect(dupaId([{ nume: 'M', tip: 'matrice', text: '2 1; 1 2' }]).CHOL.fel).toBe('merge')
  })

  it('motivul spune abaterea și cum se încheie rularea', () => {
    expect(textPotrivire('ro', pe.CHOL)).toBe('A nu este simetrică: elementul (2, 1) este 3, iar (1, 2) este 2. Rularea se oprește la linia 4: A nu este pozitiv definită.')
    expect(textPotrivire('ro', pe.RFG)).toBe('Algoritmul nu primește o matrice.')
    expect(textPotrivire('en', pe.G)).toBe('The run reaches the end, and the result passes the check.')
  })
})

describe('textele', () => {
  const limbi = ['ro', 'en'] as const

  it('nu numesc un slide, o pagină sau o sursă, iar cele două limbi au aceleași argumente', () => {
    for (const [cheie, t] of Object.entries({ ...CONTRACT, ...POTRIVIRI })) {
      for (const l of limbi) expect(greseliText(t[l], l), cheie).toEqual([])
      const args = (s: string) => [...new Set(s.match(/\{\d+/g))].sort()
      expect(args(t.en), cheie).toEqual(args(t.ro))
    }
  })

  it('o garanție spune ce o dă și că este în calcul exact, iar o încercare spune că este încercare', () => {
    const rand = (id: string, tip: string, l: 'ro' | 'en' = 'ro') => textVerdict(l, al(id), tip, TABEL[id][tip], OPTIUNI.ordin)
    expect(rand('GPP', 'dominanta')).toMatchObject({ scurt: 'garantat', randuri: [expect.stringContaining('"nesingulară"'), expect.stringContaining('în calcul exact'), expect.stringContaining('4 × 4')] })
    expect(rand('GS', 'spd', 'en').randuri).toMatchObject([
      expect.stringContaining('"with a nonzero diagonal"'),
      'This type is a sufficient condition for the method to converge.',
      expect.stringContaining('How many iterations it needs depends on the matrix'),
      expect.stringContaining('100 results passed the check'),
      expect.stringContaining('out of 100 get below the tolerance'),
    ])
    expect(rand('GPP', 'oarecare').scurt).toContain('fără garanție')
    expect(rand('JACOBI', 'nesingulara').randuri.join(' ')).toContain('o rulare oprită la ea poate și să conveargă')
    expect(rand('SQR', 'spd').scurt).toBe('nu pornește')
    expect(rand('SQR', 'oarecare').randuri.join(' ')).toContain('5 × 4')
    for (const { id, tip, v } of toate) for (const l of limbi) for (const r of textVerdict(l, al(id), tip, v, OPTIUNI.ordin).randuri) expect(r).not.toMatch(/undefined|NaN|\{\d/)
  })
})

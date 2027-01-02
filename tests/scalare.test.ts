// @vitest-environment jsdom
// Costul la scară: interpolarea dă polinomul exact al numărătorii, cu coeficienții din curs
// (n(n − 1)(4n + 1)/6 la G, n² la UTRIS, 2n³ − n² la produsul de matrice), fiecare algoritm din
// bibliotecă al cărui cost nu depinde de date are un polinom care reproduce flopii numărați pe intrări
// aleatoare, iar pragurile
// „mai ieftin de la n” sunt cele din curs (Strassen sub 2n³ pentru n > 18, Jacobi sub S_GPP cât
// iter < n/6).
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Scalare } from '../src/componente/Scalare'
import { DIMENSIUNI, costuriPeN } from '../src/costuri'
import { BIBLIOTECA, algoritm, type Algoritm } from '../src/biblioteca'
import type { Instr } from '../src/motor/ast'
import { urma, type Intrari } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { formeDin, numara, type Forme } from '../src/motor/numarare'
import { natura } from '../src/natura'
import { Preferinte } from '../src/preferinte'
import { textSursa } from '../src/surse'
import TITLURI from '../src/titluri-slide.json'
import { FORMULE_CURS, aceleasiForme, aduna, ajusteaza, areEroare, costLaScara, evalueaza, fmtMare, fmtOcteti, fmtTimp, gradul, interpoleaza, latexPolinom, maiIeftin, polinom, scalatBiblioteca, scalatPropriu, scaleaza, serieBiblioteca, textForme, textPolinom } from '../src/scalare'
import { masoara } from '../src/teste'
import { acceptaOrdinul, aleatoare, generator } from './ajutor'

// Algoritmii testului, care se pot apela și compara. DEFLATIE: ca la deflație, m scade doar când x_m a ajuns sub tol, iar o
// trecere poate lua ramura mai ieftină. PRIN_APEL îl apelează, iar la NESTIUT m scade pe amândouă ramurile unui "dacă".
const DEFLATIE = vi.hoisted(() => ({
  id: 'DEFLATIE',
  fel: 'iterativ',
  titlu: { ro: 'DEFLATIE', en: 'DEFLATIE' },
  nume: { ro: 'DEFLATIE', en: 'DEFLATIE' },
  sursa: `m ← n
cât timp m > 1
    dacă x_1 > 100 atunci
        x ← 2 * (x / 4)
    altfel
        x ← x / 2
    dacă |x_m| < tol atunci
        m ← m - 1`,
  intrari: [
    { nume: 'x', tip: 'vector', exemplu: [8, 4, 2] },
    { nume: 'tol', tip: 'scalar', exemplu: 0.5 },
  ],
  iesiri: ['x'],
}))

const AI_TESTULUI = vi.hoisted(() => {
  const alt = (id: string, sursa: string) => ({ ...DEFLATIE, id, sursa, titlu: { ro: id, en: id }, nume: { ro: id, en: id } })
  return [DEFLATIE, alt('PRIN_APEL', 'x ← DEFLATIE(x, tol)'), alt('NESTIUT', 'm ← n\ncât timp m > 1\n    x ← x / 2\n    dacă |x_m| < tol atunci m ← m - 1\n    altfel m ← m - 2')]
})
// rudele cu care se deschide panoul unui algoritm al testului
const RUDE = vi.hoisted((): Record<string, string[]> => ({ PROBA: ['JACOBI', 'G', 'NESTIUT'], CU_DEFLATIE: ['DEFLATIE', 'PRIN_APEL'] }))

vi.mock('../src/biblioteca', async (original) => {
  const adevarata = await original<typeof import('../src/biblioteca')>()
  return { ...adevarata, algoritm: (id: string) => AI_TESTULUI.find((a) => a.id === id) ?? adevarata.algoritm(id) }
})
vi.mock('../src/relatii', async (original) => {
  const adevarate = await original<typeof import('../src/relatii')>()
  return { ...adevarate, relatii: (id: string) => RUDE[id]?.map((alta) => ({ alg: { id: alta } })) ?? adevarate.relatii(id) }
})

const exemplulLui = (a: Algoritm): Intrari => Object.fromEntries(a.intrari.map((i) => [i.nume, i.exemplu])) as Intrari
const exemplu = (id: string): Intrari => exemplulLui(algoritm(id)!)

const cost = (id: string, iter = 0) => {
  const a = algoritm(id)!
  const c = costLaScara(parseaza(a.sursa), scalatBiblioteca(a, exemplu(id)), iter)
  if (areEroare(c)) throw new Error(c.eroare)
  return c
}

// Cu cât trece formula de flopii rulărilor, la fiecare n de la care este valabilă. Un cost care nu depinde de n
// (ordinul 0) poate avea un singur punct în `costuriPeN`: un vector cu două componente are mereu n = 2, iar intrarea lui
// aleatoare poate lua ramura mai ieftină. De aceea la ordinul 0 se încearcă și intrările pe care se măsoară costul.
function peste(a: Algoritm, formula: (n: number) => number, deLa = 2): number[] {
  const masurate = a.teste.cost.ordin === 0 ? DIMENSIUNI.map((n) => masoara(a, n)).filter((m) => m.final === 'gata') : []
  return [...costuriPeN(a, exemplulLui(a)), ...masurate].filter((p) => p.n >= deLa).map((p) => formula(p.n) - p.flopi)
}

// toate instrucțiunile unui program, la orice adâncime
const instructiuni = (l: Instr[]): Instr[] => l.flatMap((s) => [s, ...instructiuni(s.tip === 'daca' ? [...s.atunci, ...(s.altfel ?? [])] : 'corp' in s ? s.corp : [])])

// Un cost fără formulă în n și iter: iterațiile mai multor bucle "cât timp" sau ale unui algoritm apelat nu încap
// într-un singur număr (cauzele din tests/numarare.test.ts), iar trecerile unei bucle pe un contor pot depinde de date.
function depindeDeIteratii(sursa: string, intrari: Intrari): boolean {
  const program = parseaza(sursa)
  const { apelIterativ, treceri } = numara(program, formeDin(intrari), 1)
  return apelIterativ || treceri === 'dinDate' || instructiuni(program.instr).filter((s) => s.tip === 'cattimp').length > 1
}

// O rulare poate sări un "dacă" pe date, deci face mai puțini flopi decât numărătoarea, care ia mereu corpul lui.
// Fără "altfel", numărătoarea nu spune că a ales; cu un "altfel" care nu face nimic, spune.
function poateSari(sursa: string, forme: Forme): boolean {
  const program = parseaza(sursa)
  for (const s of instructiuni(program.instr)) if (s.tip === 'daca') s.altfel ??= [{ tip: 'tipareste', linie: s.linie, mesaj: '' }]
  return numara(program, forme, 0).ramuraAleasa
}

describe('polinoamele', () => {
  it('interpolarea întoarce coeficienți raționali exacți', () => {
    // n(n − 1)(4n + 1)/6 = 2n³/3 − n²/2 − n/6
    const g = (n: number) => (n * (n - 1) * (4 * n + 1)) / 6
    const p = interpoleaza([2, 3, 4, 5], [2, 3, 4, 5].map(g))
    expect(p).toEqual(polinom([3, 2, 3], [2, -1, 2], [1, -1, 6]))
    expect(textPolinom(p)).toBe('2n³/3 − n²/2 − n/6')
    expect(latexPolinom(p)).toBe('\\frac{2n^{3}}{3} - \\frac{n^{2}}{2} - \\frac{n}{6}')
    expect(textPolinom(polinom([2, 1], [0, 3]))).toBe('n² + 3')
    expect(textPolinom([])).toBe('0')
  })

  it('ajustarea găsește gradul și începutul valabilității', () => {
    const a = ajusteaza((n) => 2 * n * n + 1)!
    expect(a.polinom).toEqual(polinom([2, 2], [0, 1]))
    expect(a.deLa).toBe(2)
    // o bandă de lățime 3 e liniară abia de la n = 4
    const b = ajusteaza((n) => (n < 4 ? n * n + 1 : 7 * n - 12))!
    expect(b.polinom).toEqual(polinom([1, 7], [0, -12]))
    expect(b.deLa).toBe(4)
    expect(ajusteaza((n) => 2 ** n)).toBeNull()
  })
})

describe('costul la scară al algoritmilor din bibliotecă', () => {
  it('G numără n(n − 1)(4n + 1)/6, UTRIS n², matvec 2n², matmul 2n³', () => {
    expect(cost('G').flopi!.polinom).toEqual(polinom([3, 2, 3], [2, -1, 2], [1, -1, 6]))
    expect(cost('UTRIS').flopi!.polinom).toEqual(polinom([2, 1]))
    expect(cost('matvec').flopi!.polinom).toEqual(polinom([2, 2]))
    expect(cost('matmul').flopi!.polinom).toEqual(polinom([3, 2]))
  })

  // toată biblioteca numărată la multe dimensiuni durează aproape o secundă: sub încărcare, limita implicită de 5 s nu ajunge
  it('un algoritm iterativ are un polinom pentru iterații date; fără el rămâne doar cel cu mai multe rânduri de iterații', { timeout: 20000 }, () => {
    for (const a of BIBLIOTECA.filter((x) => x.fel === 'iterativ')) if (!serieBiblioteca(a.id, 3)) expect(depindeDeIteratii(a.sursa, exemplu(a.id)), a.id).toBe(true)
    // o serie cere iterații doar la un algoritm iterativ; o buclă "cât timp" pe un contor (cât timp m > 1) nu le cere
    for (const a of BIBLIOTECA) if (serieBiblioteca(a.id, 3)?.iteratii !== undefined) expect(a.fel, a.id).toBe('iterativ')
    const JACOBI = algoritm('JACOBI')!
    const caJacobi = (sursa: string) => depindeDeIteratii(sursa, exemplu('JACOBI'))
    expect([caJacobi(JACOBI.sursa), caJacobi('[y, k] ← JACOBI(A, b, x, tol, maxiter)'), caJacobi(`${JACOBI.sursa}\n${JACOBI.sursa}`)]).toEqual([false, true, true])
  })

  // numărătorile lui MPI cu 40 și 51 de iterații durează câteva secunde pe o mașină încărcată
  it('o serie spune pentru câte treceri este formula ei; cu treceri care depind altfel de date nu este niciuna', { timeout: 20000 }, () => {
    const seria = (id: string, iter = 10) => {
      const s = serieBiblioteca(id, iter)
      return s && [textPolinom(s.polinom), s.iteratii, s.treceri]
    }
    expect(seria('G')).toEqual(['2n³/3 − n²/2 − n/6', undefined, 'stiute'])
    expect(seria('JACOBI')?.slice(1)).toEqual([10, 'stiute'])
    // cu maxiter = 50, MPI face cel mult 51 de iterații, oricâte s-ar cere
    expect([40, 500].map((iter) => seria('MPI', iter)![1])).toEqual([40, 51])
    expect(seria('MPI', 500)).toEqual(seria('MPI', 51))
    // n - 1 treceri a câte 2n flopi; prin apel sunt aceleași, iar numărul de iterații ales nu le schimbă
    for (const id of ['DEFLATIE', 'PRIN_APEL']) expect(seria(id), id).toEqual(['2n² − 2n', undefined, 'minime'])
    expect(serieBiblioteca('DEFLATIE', 3)!.polinom).toEqual(serieBiblioteca('DEFLATIE', 10)!.polinom)
    expect(seria('NESTIUT')).toBeNull()
    expect(depindeDeIteratii(algoritm('NESTIUT')!.sursa, exemplu('NESTIUT'))).toBe(true)
  })

  it('un algoritm direct are un polinom, iar el reproduce flopii numărați de rulările pe intrări aleatoare', { timeout: 20000 }, () => {
    for (const a of BIBLIOTECA.filter((x) => x.fel === 'direct')) {
      const c = cost(a.id)
      // o formulă doar pentru n par se judecă pe fiecare paritate, ca una care lipsește
      if (c.flopi?.par) c.flopi = null
      const s = scalatBiblioteca(a, exemplu(a.id))
      const numarati = (n: number) => numara(parseaza(a.sursa), s.forme(n), 0).flopi
      // un cost care nu este la fel la n par și la n impar are câte un polinom pentru fiecare, dintre cele pe care rulează algoritmul
      const ajustari = c.flopi ? [c.flopi] : [0, 1].filter((rest) => acceptaOrdinul(a, 6 + rest)).map((rest) => ajusteaza((k) => numarati(2 * k + rest)))
      expect(ajustari.length, a.id).toBeGreaterThan(0)
      // gradul este ordinul declarat, și când costul nu depinde de n (ordinul 0)
      for (const x of ajustari) expect(x && gradul(x.polinom), a.id).toBe(a.teste.cost.ordin)
      const diferente = peste(a, (n) => (c.flopi ? evalueaza(c.flopi.polinom, n) : numarati(n)), c.flopi?.deLa)
      // unde o rulare poate lua o ramură mai ieftină, formula este o margine superioară, atinsă de celelalte rulări
      expect(Math.min(...diferente), `${a.id}: ${diferente}`).toBeCloseTo(0, 6)
      if (!poateSari(a.sursa, s.forme(8))) expect(Math.max(...diferente), `${a.id}: ${diferente}`).toBeCloseTo(0, 6)
    }
  })

  it('la un cost constant, formula este cel mai mare număr de flopi numărat pe intrările de măsurat costul, și când intrarea aleatoare ia ramura mai ieftină', () => {
    const RFG = algoritm('RFG')!
    // 2 flopi când |x_2| ≥ |x_1|, altfel unul
    const cuRamuri = (cost: Algoritm['teste']['cost']['intrari']): Algoritm => ({
      ...RFG,
      sursa: 'dacă |x_2| ≥ |x_1| atunci\n    s ← x_1 x_1 + x_2\naltfel\n    s ← x_1 x_2',
      intrari: [{ nume: 'x', tip: 'vector', exemplu: [3, 4], descriere: { ro: 'x', en: 'x' }, natura: 'nenul' }],
      teste: { ...RFG.teste, cost: { intrari: cost, ordin: 0 } },
    })
    const oricare = cuRamuri((_, rnd) => ({ x: [1 + Math.floor(5 * rnd()), 1 + Math.floor(5 * rnd())] }))
    const ieftine = cuRamuri(() => ({ x: [2, 1] }))
    const formula = () => 2
    // o natură cu exact două componente, a cărei intrare aleatoare ia aici ramura mai ieftină
    const generator = vi.spyOn(natura('nenul')!, 'genereaza').mockReturnValue([2, 1])
    try {
      expect(costuriPeN(oricare, { x: [3, 4] }, null).map((p) => [p.n, p.flopi])).toEqual([[2, 1]])
      const diferente = peste(oricare, formula)
      expect([Math.min(...diferente), Math.max(...diferente)]).toEqual([0, 1])
      // o formulă pe care nicio intrare nu o atinge se vede
      expect(Math.min(...peste(ieftine, formula))).toBe(1)
    } finally {
      generator.mockRestore()
    }
  })

  it('un "dacă" pe date se poate sări, cu sau fără "altfel"; unul pe contoare, nu', () => {
    const sare = (sursa: string) => poateSari(sursa, { x: { tip: 'vector', n: 3 } })
    expect(sare('s ← 0\npentru k = 1 : n\n    dacă x_k ≠ 0 atunci\n        s ← s + 2 x_k')).toBe(true)
    expect(sare('s ← 0\npentru k = 1 : n\n    dacă x_k ≠ 0 atunci\n        s ← s + 2 x_k\n    altfel\n        s ← s + x_k')).toBe(true)
    expect(sare('s ← 0\npentru k = 1 : n\n    dacă k < n atunci\n        s ← s + 2 x_k')).toBe(false)
  })

  it('un cost care este un polinom doar la n par se scrie cu condiția lui: STRASSEN, cu blocuri n/2 × n/2', () => {
    expect(cost('STRASSEN').flopi).toEqual({ polinom: polinom([3, 7, 4], [2, 9, 2]), deLa: 2, verificatLa: expect.arrayContaining([14, 16]), par: true })
    expect(cost('STRASSEN').flopi!.verificatLa.every((n) => n % 2 === 0)).toBe(true)
    expect(serieBiblioteca('STRASSEN', 0)!.par).toBe(true)
    expect(cost('matmul').flopi!.par).toBeUndefined()
    // A, B, C, cele opt blocuri și cele 7 produse
    expect(cost('STRASSEN').memorie).toMatchObject({ polinom: polinom([2, 27, 4]), par: true })
  })

  it('numărul de extrageri al lui MM_MC rămâne cel curent când n crește, deci de la un n încolo costă mai puțin decât produsul exact', () => {
    const MM_MC = algoritm('MM_MC')!
    const la = (t: number[]) => {
      const intrari = { ...exemplu('MM_MC'), t }
      const s = scalatBiblioteca(MM_MC, intrari)
      const c = costLaScara(parseaza(MM_MC.sursa), s, 0)
      if (areEroare(c)) throw new Error(c.eroare)
      return [s.extrageri, textPolinom(c.flopi!.polinom), costuriPeN(MM_MC, intrari, null).map((p) => p.flopi)]
    }
    for (const t of [[1, 1, 2, 3], [2, 1]]) {
      const f = 3 * t.length + 1
      expect(la(t)).toEqual([t.length, `${f}n²`, DIMENSIUNI.map((n) => f * n ** 2)])
    }
    expect(maiIeftin(serieBiblioteca('MM_MC', 0)!.polinom, serieBiblioteca('matmul', 0)!.polinom)).toEqual({ fel: 'deLa', n: 7 })
  })

  it('un cost constant este un polinom de gradul 0: determinantul blocului 2 × 2 din colț, la orice n', () => {
    const c = costLaScara(parseaza('d ← h_11 h_22 - h_12 h_21'), scalatPropriu({ H: [[1, 2, 0], [3, 4, 5], [0, 6, 7]] })!, 0)
    if (areEroare(c)) throw new Error(c.eroare)
    expect(c.flopi!.polinom).toEqual(polinom([0, 3]))
    expect(gradul(c.flopi!.polinom)).toBe(0)
    expect(textPolinom(c.flopi!.polinom)).toBe('3')
    // costă mai puțin decât n² la orice n
    expect(maiIeftin(c.flopi!.polinom, polinom([2, 1]))).toEqual({ fel: 'mereu' })
  })

  it('un vector cu număr fix de componente nu crește odată cu n: norma unei perechi costă 3 flopi, nu 2n − 1', () => {
    const norma = { ...algoritm('RFG')!, intrari: [{ nume: 'x', tip: 'vector' as const, exemplu: [3, 4], descriere: { ro: 'x', en: 'x' }, natura: 'nenul' }] }
    const laScara = () => {
      const s = scalatBiblioteca(norma, { x: [3, 4] })
      const c = costLaScara(parseaza('r ← ‖x‖'), s, 0)
      if (areEroare(c)) throw new Error(c.eroare)
      return [textPolinom(c.flopi!.polinom), textForme(s.forme(10)), s.simboluri]
    }
    expect(laScara()).toEqual(['2n − 1', 'x 10', 'x \\in \\mathbb{R}^{n}'])
    // o natură al cărei generator dă mereu două componente
    const generator = vi.spyOn(natura('nenul')!, 'genereaza').mockReturnValue([3, 4])
    try {
      expect(laScara()).toEqual(['3', 'x 2', 'x \\in \\mathbb{R}^{2}'])
    } finally {
      generator.mockRestore()
    }
  })

  it('la metodele iterative costul se desparte în partea fixă și costul unei iterații', () => {
    const c = cost('JACOBI', 5)
    expect(c.fix).not.toBeNull()
    expect(c.peIteratie).not.toBeNull()
    // reziduul de pornire: A x − b (2n² − n + n), ‖r‖ / ‖b‖ (2n − 1 + 2n − 1 + 1)
    expect(c.fix!.polinom).toEqual(polinom([2, 2], [1, 4], [0, -1]))
    // o iterație: n − 1 produse și scăderi pe linie, împărțirea, apoi reziduul
    expect(evalueaza(c.peIteratie!.polinom, 10)).toBe((evalueaza(c.flopi!.polinom, 10) - evalueaza(c.fix!.polinom, 10)) / 5)
    for (const n of [10, 50]) expect(evalueaza(c.flopi!.polinom, n)).toBeCloseTo(evalueaza(c.fix!.polinom, n) + 5 * evalueaza(c.peIteratie!.polinom, n), 6)
  })

  // numărătoarea directă a 51 de iterații durează în jur de o secundă: sub încărcare, limita implicită de 5 s nu ajunge
  it('costul afin în iter se compune din numărătoarea cu 0 și cu 1 iterații; peste maxiter, numărătoarea directă se oprește la stop', { timeout: 20000 }, () => {
    const c = cost('MPI', 40)
    expect(c.afin).toBe(true)
    expect(c.flopi!.polinom).toEqual(aduna(c.fix!.polinom, scaleaza(c.peIteratie!.polinom, 40)))
    // costul unei iterații este cel din estimarea bibliotecii: n(n − 1)(4n + 1)/6 + 4n² + 6n − 2
    expect(c.peIteratie!.polinom).toEqual(polinom([3, 2, 3], [2, 7, 2], [1, 35, 6], [0, -2]))
    // formula din `estimare`, fără partea ei fixă; două polinoame de grad 3 egale la patru dimensiuni sunt același polinom
    const estimat = (n: number, iteratii: number) => algoritm('MPI')!.estimare({ forme: { A: [n, n] }, scalari: {}, iteratii })
    for (const n of [2, 3, 4, 5]) expect(estimat(n, 40) - estimat(n, 0), `n = ${n}`).toBe(40 * evalueaza(c.peIteratie!.polinom, n))
    // la n al intrărilor (exemplul MPI e 4 × 4) numărătoarea cu iter dat coincide cu polinomul
    expect(c.laN0.flopi).toBe(evalueaza(c.flopi!.polinom, 4))
    expect(c.laN0.oprit).toBe(false)
    // exemplul MPI are maxiter = 50: cu iter = 500 numărătoarea se oprește la „dacă i > maxiter atunci stop”
    // după 51 de corpuri, iar polinomul este cel numărat direct, pentru 51 de iterații
    const c500 = cost('MPI', 500)
    expect(c500.afin).toBe(false)
    expect(c500.laN0.oprit).toBe(true)
    expect(c500.flopi!.polinom).toEqual(aduna(c.fix!.polinom, scaleaza(c.peIteratie!.polinom, 51)))
  })

  it('numărătoarea de verificare se face pe formele reale ale rulării, cu iterațiile ei', () => {
    // matvec are exemplul 4 × 3, dar regula bibliotecii scalează n × n
    const a = algoritm('matvec')!
    const intrari = exemplu('matvec')
    const c = costLaScara(parseaza(a.sursa), scalatBiblioteca(a, intrari), 0, { forme: formeDin(intrari), iter: 0 })
    if (areEroare(c)) throw new Error(c.eroare)
    expect(c.laRulare.flopi).toBe(24)
    expect(c.laN0.flopi).toBe(18)
    expect(aceleasiForme(scalatBiblioteca(a, intrari).forme(3), formeDin(intrari))).toBe(false)
    expect(textForme(formeDin(intrari))).toBe('A 4 × 3, x 3')
    // SQR: b are lungimea liniilor lui A, n + 1
    const s = scalatBiblioteca(algoritm('SQR')!, exemplu('SQR'))
    expect(s.forme(5).b).toEqual({ tip: 'vector', n: 6 })
    expect(s.simboluri).toContain('b \\in \\mathbb{R}^{(n + 1)}')
  })

  it('o bandă lată pe o matrice mică nu trece drept cubică: ajustarea verifică dincolo de lățimi', () => {
    const a = algoritm('Gb')!
    const A = Array.from({ length: 12 }, () => Array<number>(12).fill(1))
    const s = scalatBiblioteca(a, { A, r: 9, q: 9 })
    const c = costLaScara(parseaza(a.sursa), s, 0)
    if (areEroare(c)) throw new Error(c.eroare)
    expect(gradul(c.flopi!.polinom)).toBe(1)
    // liniar de la n = 10, iar la 9 ultimul termen de margine e chiar cel de platou
    expect(c.flopi!.deLa).toBe(9)
    expect(evalueaza(c.flopi!.polinom, 1000)).toBe(numara(parseaza(a.sursa), s.forme(1000), 0).flopi)
  })

  it('flopii pe linii se adună la total, iar memoria e polinom de grad 2', () => {
    const c = cost('G')
    const suma = c.peLinii.reduce((s, l) => s + evalueaza(l.polinom!, 9), 0)
    expect(suma).toBeCloseTo(evalueaza(c.flopi!.polinom, 9), 6)
    expect(c.peLinii.map((l) => l.linie)).toEqual([4, 7])
    expect(c.memorie!.polinom).toEqual(polinom([2, 1]))
    expect(cost('S_GPP').memorie!.polinom).toEqual(polinom([2, 1], [1, 3], [0, -1]))
  })

  it('numărătoarea la n al intrărilor curente este cea a rulării', () => {
    const c = cost('CHOL')
    expect(c.laN0.flopi).toBe(evalueaza(c.flopi!.polinom, 3))
  })
})

describe('pseudocodul propriu', () => {
  it('dimensiunile cresc odată cu n, păstrând diferența față de n', () => {
    const s = scalatPropriu({ A: [[1, 2, 3], [4, 5, 6], [7, 8, 9], [1, 1, 1]], b: [1, 2, 3, 4], c: [1, 2] })!
    expect(s.n0).toBe(3)
    expect(s.forme(10)).toEqual({ A: { tip: 'matrice', m: 11, n: 10 }, b: { tip: 'vector', n: 11 }, c: { tip: 'vector', n: 9 } })
    expect(s.simboluri).toBe('A \\in \\mathbb{R}^{(n + 1) \\times n},\\quad b \\in \\mathbb{R}^{(n + 1)},\\quad c \\in \\mathbb{R}^{(n - 1)}')
    expect(scalatPropriu({ t: 3 })).toBeNull()
  })

  it('un pseudocod cu apel din bibliotecă are costul apelului', () => {
    const intrari: Intrari = { A: [[2, 1], [1, 3]], b: [3, 4] }
    const c = costLaScara(parseaza('y ← S_GPP(A, b)'), scalatPropriu(intrari)!, 0)
    if (areEroare(c)) throw new Error(c.eroare)
    expect(c.flopi!.polinom).toEqual(cost('S_GPP').flopi!.polinom)
  })

  it('o numărătoare imposibilă spune de ce', () => {
    const c = costLaScara(parseaza('y ← A z'), scalatPropriu({ A: [[1, 2], [3, 4]] })!, 0)
    expect(areEroare(c) && c.eroare).toContain('z')
  })
})

describe('panoul, când trecerile unei bucle "cât timp" depind de date', () => {
  afterEach(() => localStorage.clear())
  const DEPINDE = { ...DEFLATIE, titlu: { ro: 'PROBA', en: 'PROBA' }, nume: { ro: 'PROBA', en: 'PROBA' }, cost: { ro: '≈ n flopi pe trecere', en: '≈ n flops per pass' }, estimare: (x) => 3 * x.iteratii + x.finale!.s } as Partial<Algoritm> as Algoritm
  // m scade pe amândouă ramurile unui "dacă" pe date; s este un scalar al rulării
  const DIN_DATE = 'm ← n\ns ← 4\ncât timp m > 1\n    x ← x / 2\n    dacă |x_m| < tol atunci m ← m - 1\n    altfel m ← m - 2'
  // m scade într-o buclă pe date, pe care numărătoarea fără iterații nu o face, deci nu mai iese din cea de afară
  const FARA_CAPAT = 'm ← n\ns ← 4\ncât timp m > 1\n    cât timp m > 1 și |x_m| < tol\n        m ← m - 1\n    x ← x / 2'
  const panou = (sursa: string, alg: Algoritm | null, limba: 'ro' | 'en' = 'ro', intrari: Intrari = { x: [8, 4, 2], tol: 0.5 }) => {
    localStorage.setItem('mn.limba', limba)
    const program = parseaza(sursa)
    const gazda = document.createElement('div')
    gazda.innerHTML = renderToStaticMarkup(createElement(Preferinte, { children: createElement(Scalare, { alg, program, intrari, rez: urma(program, intrari), deschis: true }) }))
    return gazda
  }
  const [RAMURA, APEL] = ['formula este o margine superioară', 's-a numărat cu iter iterații']
  const MINIME = 'deci o rulare dusă până la capăt face cel puțin atâtea treceri.'
  const DEPIND = 'depinde de valorile din intrări. Numărătoarea fără rulare nu le știe, deci nu dă o formulă în n.'

  it('cu treceri știute rămân motivele de până acum: ramura mai scumpă și iterațiile unui algoritm apelat', () => {
    const ramura = panou('dacă x_1 > 100 atunci\n    x ← 2 * (x / 4)\naltfel\n    x ← x / 2', null).textContent!
    expect(ramura).toContain(RAMURA)
    const apel = panou('[y, k] ← JACOBI(A, b, x, tol, maxiter)', null, 'ro', exemplu('JACOBI')).textContent!
    expect(apel).toContain(APEL)
    for (const t of [ramura, apel]) for (const x of [MINIME, DEPIND]) expect(t).not.toContain(x)
  })

  it('când contorul se schimbă doar într-un "dacă" pe date, formula are cele mai puține treceri și nu este o margine superioară', () => {
    const p = panou(DEPINDE.sursa, DEPINDE, 'ro', { x: [8, 4, 4], tol: 0.5 })
    // numărătoarea: 2 treceri a câte 2 · 3 flopi; rularea: 5 treceri a câte 3
    expect(p.textContent).toContain('Numărătoarea pe intrările curente dă 12 flopi, iar rularea a numărat 15 flopi.')
    expect(p.textContent).toContain(MINIME)
    expect(p.textContent).not.toContain(RAMURA)
    expect(p.querySelector('.scalare-tabel')).not.toBeNull()
    expect(panou(DEPINDE.sursa, DEPINDE, 'en').textContent).toContain('so a run that reaches the end makes at least as many passes.')
    // și când o rulare face chiar cele mai puține treceri: formula rămâne a lor
    expect(panou('m ← n\ncât timp m > 1\n    x ← x / 2\n    dacă |x_m| < tol atunci m ← m - 1', null, 'ro', { x: [0, 0, 0], tol: 0.5 }).textContent).toMatch(/formula dă exact flopii numărați de rulare: 6 flopi\..*face cel puțin atâtea treceri\./)
  })

  it('o serie cu cele mai puține treceri nu se compară ca un cost întreg: numele ei o spune în legendă, pe grafic și în propoziții', () => {
    const texte = (p: HTMLElement, ce: string) => [...p.querySelectorAll(ce)].map((x) => x.textContent!.trim())
    const praguri = (alg: Partial<Algoritm>, limba: 'ro' | 'en' = 'ro', intrari?: Intrari) => {
      const p = panou(alg.sursa!, alg as Algoritm, limba, intrari)
      return { p, legenda: texte(p, '.legenda-cost li'), randuri: texte(p, '.scalare-praguri li') }
    }
    const JACOBI = algoritm('JACOBI')!.nume
    // seria de aici: 2n² − 2n, sub G abia de la n = 3
    const ro = praguri({ ...DEPINDE, id: 'PROBA' })
    expect(ro.legenda).toEqual(['PROBA cu cele mai puține treceri', `${JACOBI.ro} cu 10 iterații`, 'G'])
    expect(ro.p.querySelector('.grafic svg')!.getAttribute('aria-label')).toContain('PROBA cu cele mai puține treceri: ')
    expect(ro.randuri).toEqual([
      `PROBA cu cele mai puține treceri costă mai puțin decât ${JACOBI.ro} cu 10 iterații la orice n între 2 și 10⁹.`,
      'PROBA cu cele mai puține treceri costă mai puțin decât G de la n = 3 încolo.',
      'NESTIUT nu are o curbă: numărătoarea fără rulare nu dă o formulă în n pentru costul lui.',
    ])
    expect(ro.p.textContent).toContain('O rulare poate face mai multe, deci poate costa mai mult decât arată curba.')
    const en = praguri({ ...DEPINDE, id: 'PROBA' }, 'en')
    expect(en.randuri).toEqual([
      `PROBA with the fewest passes costs less than ${JACOBI.en} with 10 iterations at every n between 2 and 10⁹.`,
      'PROBA with the fewest passes costs less than G from n = 3 on.',
      'NESTIUT has no curve: the count without a run gives no formula in n for its cost.',
    ])
    expect(en.p.textContent).toContain('A run may make more, so it may cost more than the curve shows.')
    // seria celuilalt algoritm, și când el îl apelează pe cel cu bucla
    const G = algoritm('G')!
    const cealalta = praguri({ ...G, id: 'CU_DEFLATIE' }, 'ro', exemplu('G'))
    expect(cealalta.randuri).toEqual(['DEFLATIE', 'PRIN_APEL'].map((x) => `G costă mai puțin decât ${x} cu cele mai puține treceri doar până la n = 2.`))
    expect(cealalta.p.textContent).toContain('O rulare poate face mai multe')
    // costuri întregi: nimic despre treceri
    expect(praguri(G, 'ro', exemplu('G')).p.textContent).not.toContain('treceri')
  })

  it('o formulă care ține doar la n par nu dă nicio valoare la n impar, iar pragul ei este un n par', () => {
    const texte = (p: HTMLElement, ce: string) => [...p.querySelectorAll(ce)].map((x) => x.textContent!.trim())
    const patrate = (n: number): Intrari => ({ A: aleatoare(n, n, generator(n)), B: aleatoare(n, n, generator(n + 1)) })
    const { matmul, STRASSEN } = { matmul: algoritm('matmul')!, STRASSEN: algoritm('STRASSEN')! }
    const PAR = ' Formula este doar pentru n par: la n impar algoritmul nu rulează sau costul are altă formulă.'
    // la n = 18 cele două costă la fel
    const s = panou(STRASSEN.sursa, STRASSEN, 'ro', patrate(4))
    expect(s.textContent).toContain(PAR)
    expect(texte(s, '.scalare-praguri li')[0]).toBe('STRASSEN (n par) costă mai puțin decât Înmulțire matrice-matrice de la n = 20 încolo.')
    const m = panou(matmul.sursa, matmul, 'ro', patrate(5))
    expect(m.textContent).not.toContain(PAR)
    expect(texte(m, '.scalare-praguri li')).toContain('Înmulțire matrice-matrice costă mai puțin decât STRASSEN (n par) doar până la n = 16.')
    // tabelul seriilor: la n = 5 STRASSEN nu rulează, la n = 10 costă 7 · 250 + 9 · 50
    const tabel = [...m.querySelectorAll('table')].at(-1)!
    const coloana = texte(tabel, 'th').indexOf('STRASSEN')
    const randuri = [...tabel.querySelectorAll('tbody tr')].slice(0, 2).map((r) => texte(r as HTMLElement, 'td')).map((r) => [r[0], r[coloana]])
    expect(randuri).toEqual([['5', '–'], ['10', fmtMare(2200)]])
  })

  it('costul lui MM_MC este pentru câte extrageri sunt în t, iar numele seriei o spune și pe pagina celuilalt algoritm', () => {
    const praguri = (id: string, limba: 'ro' | 'en', intrari: Intrari) => [...panou(algoritm(id)!.sursa, algoritm(id)!, limba, intrari).querySelectorAll('.scalare-praguri li')].map((x) => x.textContent)
    expect(praguri('matmul', 'ro', exemplu('matmul'))).toContain('Înmulțire matrice-matrice costă mai puțin decât MM_MC cu 4 extrageri doar până la n = 6.')
    expect(praguri('matmul', 'en', exemplu('matmul'))).toContain('Matrix-matrix product costs less than MM_MC with 4 draws only up to n = 6.')
    expect(praguri('MM_MC', 'ro', { ...exemplu('MM_MC'), t: [2] })[0]).toBe('MM_MC cu 1 extragere costă mai puțin decât Înmulțire matrice-matrice de la n = 3 încolo.')
  })

  it('la un pseudocod propriu cu costul altfel la n par și la n impar, valoarea la n impar este cea numărată, iar o linie cu două formule nu arată niciuna', () => {
    const randuri = (p: HTMLElement, k: number) => [...p.querySelectorAll('table')][k].querySelectorAll('tbody tr')
    const celule = (r: Element) => [...r.querySelectorAll('td')].map((c) => c.textContent!.trim())
    // câte 2 flopi pentru fiecare componentă cu indice impar: n + 1 la n impar, n la n par
    const unu = panou('s ← 0\npentru i = 1 : 2 : n\n    s ← s + 2 x_i', null, 'ro', { x: [1, 2, 3, 4, 5] })
    expect(unu.textContent).toContain('Formula este doar pentru n par')
    expect(celule(randuri(unu, 0)[0])[1]).toBe('6')
    expect(unu.textContent).not.toContain('formula dă exact')
    // cu componentele cu indice par pe linia lor, suma este 2n la orice n
    const doua = panou('s ← 0\npentru i = 1 : 2 : n\n    s ← s + 2 x_i\npentru i = 2 : 2 : n\n    s ← s + 2 x_i', null, 'ro', { x: [1, 2, 3] })
    expect(doua.textContent).not.toContain('doar pentru n par')
    expect([...randuri(doua, 0)].map((r) => celule(r)[2])).toEqual(['–', '–'])
  })

  it('la fel printr-un apel, unde numărătoarea nu folosește iter', () => {
    const t = panou('y ← DEFLATIE(x, tol)', null, 'ro', { x: [8, 4, 4], tol: 0.5 }).textContent!
    expect(t).toContain('iar rularea a numărat 15 flopi.')
    expect(t).toContain(MINIME)
    for (const x of [APEL, RAMURA]) expect(t).not.toContain(x)
  })

  it('când trecerile depind altfel de date, nu arată numărătoarea, ci formula de cost a algoritmului', () => {
    // cu x = (8, 4, 2): o trecere, m ← 3 - 2, deci 3 flopi, iar formula dă 3 · 1 + s; în a doua, cinci treceri
    for (const [sursa, estimat, numarat] of [[DIN_DATE, 7, 3], [FARA_CAPAT, 19, 15]] as const) {
      const p = panou(sursa, DEPINDE)
      expect(p.textContent!.endsWith(`${DEPIND} Formula de cost a algoritmului (≈ n flopi pe trecere) dă ${estimat} flopi pentru rularea curentă, care a numărat ${numarat} flopi.`), p.textContent!).toBe(true)
      expect(p.querySelector('table, svg, input, .katex')).toBeNull()
      const en = panou(sursa, DEPINDE, 'en').textContent!
      expect(en.endsWith(`so it gives no formula in n. The cost formula of the algorithm (≈ n flops per pass) gives ${estimat} flops for the current run, which counted ${numarat} flops.`), en).toBe(true)
      // pseudocodul propriu nu are o formulă de cost
      expect(panou(sursa, null).textContent!.endsWith(DEPIND)).toBe(true)
    }
    // o buclă din care nu iese nici rularea este o greșeală a pseudocodului
    expect(panou('m ← n\ncât timp m > 1\n    x ← x / 2', null, 'ro', { x: [1, 2] }).textContent).toBe('Numărătoarea nu s-a putut face: o buclă pe contoare nu se termină.')
  })

  it('o rulare oprită nu are costul formulei: rămâne doar formula', () => {
    const oprita = `${DIN_DATE}\n    stop 'gata'`
    expect(panou(oprita, DEPINDE).textContent).toMatch(/o formulă în n\. Costul algoritmului: ≈ n flopi pe trecere\.$/)
  })
})

describe('formulele din curs', () => {
  it('o formulă din curs este a unui algoritm care nu este în bibliotecă: altfel panoul l-ar arăta de două ori, cu același id', () => {
    expect(FORMULE_CURS.filter((f) => BIBLIOTECA.some((a) => a.id === f.id)).map((f) => f.id)).toEqual([])
  })

  it('fiecare are slide-ul ei, al cursului lui, iar textul de sub grafic spune cursul, nu titlul slide-ului', () => {
    for (const { id, sursa, text } of FORMULE_CURS) {
      expect((TITLURI as Record<string, string[]>)[sursa.curs].map((t) => t.trim()), id).toContain(sursa.titlu)
      for (const l of ['ro', 'en'] as const) expect(`${textSursa(sursa)[l]}: ${text[l]}`, id).not.toMatch(/slide|Inm|Calculul|Inv/)
    }
  })
})

describe('mai ieftin de la n', () => {
  it('Strassen cu un nivel de blocuri costă mai puțin decât 2n³ pentru n > 18, ca pe slide', () => {
    const strassen = polinom([3, 14, 8], [2, 18, 4])
    for (const n of [2, 18, 20]) expect(evalueaza(strassen, n)).toBe(algoritm('STRASSEN')!.estimare({ forme: { A: [n, n], B: [n, n] }, scalari: {}, iteratii: 0 }))
    // la n = 18 cele doua costa la fel: nu e „mai putin”
    expect(maiIeftin(strassen, polinom([3, 2]))).toEqual({ fel: 'deLa', n: 19 })
    expect(maiIeftin(polinom([3, 2]), strassen)).toEqual({ fel: 'panaLa', n: 17 })
  })

  it('Jacobi cu iter iterații costă mai puțin decât S_GPP cât timp n > 6 iter, ca nota din curs', () => {
    const jacobi = serieBiblioteca('JACOBI', 10)!.polinom
    const sgpp = serieBiblioteca('S_GPP', 0)!.polinom
    const r = maiIeftin(jacobi, sgpp)
    expect(r.fel).toBe('deLa')
    expect(r.fel === 'deLa' && r.n).toBeGreaterThan(55)
    expect(r.fel === 'deLa' && r.n).toBeLessThan(70)
    expect(maiIeftin(polinom([2, 1]), polinom([3, 1]))).toEqual({ fel: 'mereu' })
    expect(maiIeftin(polinom([3, 1]), polinom([2, 1]))).toEqual({ fel: 'niciodata' })
    expect(maiIeftin(polinom([2, 1]), polinom([2, 1]))).toEqual({ fel: 'egal' })
  })
})

describe('formatele', () => {
  it('numere mari, durate și octeți', () => {
    expect(fmtMare(666667)).toBe('666 667')
    expect(fmtMare(6.6667e11)).toBe('6.67·10¹¹')
    expect(fmtMare(1e9)).toBe('10⁹')
    // un număr de flopi e întreg: abaterea de rotunjire se îndreaptă, iar 9.996 trece la puterea următoare
    expect(fmtMare(11374.999999999998)).toBe('11 375')
    expect(fmtMare(999600000)).toBe('10⁹')
    expect(fmtMare(-1e7)).toBe('−10⁷')
    expect(fmtTimp(2.5e-9)).toEqual({ v: '2.5', u: 'ns' })
    expect(fmtTimp(0.0123)).toEqual({ v: '12.3', u: 'ms' })
    expect(fmtTimp(667)).toEqual({ v: '11.1', u: 'min' })
    expect(fmtTimp(6.67e8)).toEqual({ v: '21.1', u: 'ani' })
    // o valoare care rotunjită atinge unitatea următoare trece la ea
    expect(fmtTimp(0.9999)).toEqual({ v: '1', u: 's' })
    expect(fmtTimp(59.99)).toEqual({ v: '1', u: 'min' })
    expect(fmtOcteti(72)).toBe('72 B')
    expect(fmtOcteti(8e12)).toBe('8 TB')
    expect(fmtOcteti(999.5)).toBe('1 KB')
  })

  it('polinomul se evaluează exact la numere întregi', () => {
    const g = polinom([3, 2, 3], [2, -1, 2], [1, -1, 6])
    expect(evalueaza(g, 2)).toBe(3)
    expect(evalueaza(g, 26)).toBe(11375)
  })
})

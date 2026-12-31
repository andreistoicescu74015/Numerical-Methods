// Numărătoarea fără calcul dă exact flopii pe care îi numără interpretorul, pe fiecare algoritm
// din bibliotecă (exemplul lui, intrările lui de măsurat costul și intrări de la "aleator"), pe
// pseudocod propriu cu apeluri și pe ramurile "dacă"; buclele "cât timp" se numără cu iterațiile date.
// Unde câți flopi se fac depinde de valori, diferența trebuie să aibă o cauză în pseudocod.
import { describe, expect, it, vi } from 'vitest'
import { nrIteratii } from '../src/comparatie'
import { BIBLIOTECA, algoritm, type Algoritm } from '../src/biblioteca'
import { intrariDinDefinitii } from '../src/intrari'
import type { Instr } from '../src/motor/ast'
import type { Intrari, Rezultat } from '../src/motor/interpretor'
import { urma } from '../src/motor/interpretor'
import { formeDin, numara, type Numaratoare } from '../src/motor/numarare'
import { parseaza } from '../src/motor/parser'
import { formeDeTest, toateAleatoare } from '../src/teste'
import { generator, ruleaza } from './ajutor'

// Un algoritm al testului, care se poate apela: ca la deflație, m scade doar când x_m a ajuns sub tol.
const DEFLATIE = vi.hoisted(() => ({
  id: 'DEFLATIE',
  fel: 'iterativ',
  sursa: `m ← n
cât timp m > 1
    x ← x / 2
    dacă |x_m| < tol atunci
        m ← m - 1`,
  intrari: [
    { nume: 'x', tip: 'vector' },
    { nume: 'tol', tip: 'scalar' },
  ],
  iesiri: ['x'],
}))

vi.mock('../src/biblioteca', async (original) => {
  const adevarata = await original<typeof import('../src/biblioteca')>()
  return { ...adevarata, algoritm: (id: string) => (id === DEFLATIE.id ? DEFLATIE : adevarata.algoritm(id)) }
})

const exemplu = (id: string): Intrari => Object.fromEntries(algoritm(id)!.intrari.map((i) => [i.nume, i.exemplu]))

// intrări pentru un algoritm, din înregistrarea lui: cele de măsurat costul, cu n = 5 și n = 7, și
// câte unele de la "aleator" pe fiecare formă de test, printre care și cele dreptunghiulare
const deMasurat = (a: Algoritm): Intrari[] => [
  ...[5, 7].map((n) => a.teste.cost.intrari(n, generator(n))),
  ...formeDeTest(a).map((f, k) => intrariDinDefinitii(toateAleatoare(a, f, generator(k + 1)))),
]

// nodurile unui arbore sintactic, instrucțiuni și expresii, la orice adâncime
type Nod = Record<string, unknown>
const noduri = (x: unknown): Nod[] => (Array.isArray(x) ? x.flatMap(noduri) : x && typeof x === 'object' ? [x as Nod, ...Object.values(x).flatMap(noduri)] : [])

// De ce poate da numărătoarea alt număr decât o rulare: ce a presupus ea, ce nu încape într-un singur
// număr de iterații și o ramură fără "altfel", pe care o ia mereu, iar rularea a sărit-o.
function cauze(sursa: string, rez: Rezultat, n: Numaratoare): string[] {
  const instr = noduri(parseaza(sursa).instr)
  const sarita = instr.some((s) => s.tip === 'daca' && !s.altfel && rez.pasi.some((p) => p.fel === 'conditie' && p.linie === s.linie && !p.adevarat) && noduri(s.atunci).some((x) => n.peLinii[x.linie as number]))
  return [
    ...(n.ramuraAleasa ? ['o ramură aleasă după cost'] : []),
    ...(n.indiceDinDate ? ['o limită luată din date'] : []),
    ...(n.apelIterativ ? ['iterațiile unui algoritm apelat'] : []),
    ...(n.treceri !== 'stiute' ? ['treceri care depind de date ale unei bucle pe contoare'] : []),
    ...(instr.filter((s) => s.tip === 'cattimp').length > 1 ? ['mai multe bucle "cât timp"'] : []),
    ...(sarita && n.flopi > rez.flopi ? ['o ramură sărită de rulare'] : []),
  ]
}

// Numărătoarea fără calcul cu iterațiile rulării dă flopii ei; o diferență fără nicio cauză pică.
// Un algoritm care are voie să se oprească pe intrări aleatoare nu are atunci ce compara: null.
function comparata(a: Algoritm, intrari: Intrari): Numaratoare | null {
  const rez = ruleaza(a.id, intrari)
  if (rez.final === 'stop' && a.teste.stopAdmis) return null
  expect(rez.final, a.id).toBe('gata')
  const n = numara(parseaza(a.sursa), formeDin(intrari), nrIteratii(rez))
  if (n.flopi !== rez.flopi) expect(cauze(a.sursa, rez, n), `${a.id}: ${n.flopi} numărați, ${rez.flopi} făcuți pe ${JSON.stringify(intrari)}`).not.toEqual([])
  return n
}

// nodurile unui algoritm și ale celor pe care îi apelează, direct sau prin alții
function cuApelate(id: string, vazuti = new Set<string>()): Nod[] {
  if (vazuti.has(id)) return []
  vazuti.add(id)
  const ale = noduri(parseaza(algoritm(id)!.sursa).instr)
  return [...ale, ...ale.flatMap((x) => (typeof x.nume === 'string' && algoritm(x.nume) ? cuApelate(x.nume, vazuti) : []))]
}

describe('numărătoarea fără calcul', () => {
  it('pe exemplul fiecărui algoritm numără exact flopii rulării; o diferență are o cauză în pseudocod', () => {
    for (const a of BIBLIOTECA) expect(comparata(a, exemplu(a.id)), a.id).not.toBeNull()
  })

  it('la fel pe intrările de măsurat costul și pe intrări aleatoare', () => {
    for (const a of BIBLIOTECA) expect(deMasurat(a).filter((intrari) => comparata(a, intrari)).length, a.id).toBeGreaterThan(0)
  })

  it('spune ce a presupus, și doar când pseudocodul, al lui sau al unui algoritm apelat, îi dă de ce', () => {
    // un "stop" pe drumul obișnuit, nu sub un "dacă"
    const seOpreste = (l: Instr[]): boolean => l.some((s) => s.tip === 'stop' || ((s.tip === 'pentru' || s.tip === 'cattimp') && seOpreste(s.corp)))
    for (const a of BIBLIOTECA) {
      const n = numara(parseaza(a.sursa), formeDin(exemplu(a.id)), 1)
      const toate = cuApelate(a.id)
      const calculate = new Set(toate.flatMap((s) => (s.tip === 'atrib' ? [(s.tinta as Nod).nume] : s.tip === 'apel' && Array.isArray(s.tinte) ? s.tinte : [])))
      const limite = toate.flatMap((s) => noduri([s.de, s.la, s.pas, s.tip === 'felie' ? s.idx : null]))
      // un "cât timp" pe date, al lui sau al unui algoritm apelat, îl face iterativ
      if (n.catTimp) expect(a.fel, a.id).toBe('iterativ')
      if (n.ramuraAleasa) expect(toate.some((s) => (s.tip === 'daca' && s.altfel) || s.tip === 'iesire'), a.id).toBe(true)
      if (n.indiceDinDate) expect(limite.some((x) => x.tip === 'elem' || (x.tip === 'var' && calculate.has(x.nume))), a.id).toBe(true)
      if (n.treceri !== 'stiute') expect(toate.some((s) => s.tip === 'cattimp'), a.id).toBe(true)
      if (n.oprit) expect(seOpreste(parseaza(a.sursa).instr), a.id).toBe(true)
    }
  })

  it('flopii pe linii se adună la total și cad pe liniile care calculează', () => {
    const n = comparata(algoritm('G')!, exemplu('G'))!
    expect(Object.values(n.peLinii).reduce((s, x) => s + x, 0)).toBe(n.flopi)
    // linia 4: n(n − 1)/2 împărțiri; linia 7: restul
    expect(n.peLinii[4]).toBe(3)
    expect(n.peLinii[7]).toBe(n.flopi - 3)
    expect(n.peLinii[2]).toBeUndefined()
  })

  it('numără elementele tablourilor, cu cele create prin „fie”', () => {
    expect(numara(parseaza(algoritm('matvec')!.sursa), { A: { tip: 'matrice', m: 4, n: 3 }, x: { tip: 'vector', n: 3 } }, 0).elemente).toBe(12 + 3 + 4)
  })

  it('pseudocodul propriu cu un apel din bibliotecă numără apelul la linia lui', () => {
    const sursa = `r ← A x - b
y ← S_GPP(A, b)
e ← ‖y - x‖`
    const intrari: Intrari = { A: [[2, 1], [1, 3]], x: [1, 1], b: [3, 4] }
    const rez = urma(parseaza(sursa), intrari)
    expect(rez.final).toBe('gata')
    const n = numara(parseaza(sursa), formeDin(intrari), 0)
    expect(n.flopi).toBe(rez.flopi)
    expect(n.peLinii[1]).toBe(2 * 3 + 2)
    expect(n.peLinii[2]).toBe(ruleaza('S_GPP', { A: intrari.A, b: intrari.b }).flopi)
    expect(n.peLinii[3]).toBe(2 + 3)
  })

  it('o ramură „dacă” pe date: se ia cea care nu oprește, iar între două care continuă, cea mai scumpă', () => {
    const cuStop = parseaza(`s ← a_11 + a_12
dacă s > 0 atunci stop 'gata'
t ← s * s`)
    const n1 = numara(cuStop, { A: { tip: 'matrice', m: 2, n: 2 } }, 0)
    expect(n1.flopi).toBe(2)
    expect(n1.ramuraAleasa).toBe(false)
    const douaRamuri = parseaza(`s ← a_11 + a_12
dacă s > 0 atunci
    t ← s * s
altfel
    t ← s * s + s`)
    const n2 = numara(douaRamuri, { A: { tip: 'matrice', m: 2, n: 2 } }, 0)
    expect(n2.flopi).toBe(3)
    expect(n2.ramuraAleasa).toBe(true)
    // o condiție pe contoare se știe: ramura ei se urmează întocmai
    const peContor = parseaza(`k ← 3
dacă k > 2 atunci
    t ← a_11 * a_12
altfel
    t ← a_11 * a_12 + a_11`)
    const n3 = numara(peContor, { A: { tip: 'matrice', m: 2, n: 2 } }, 0)
    expect(n3.flopi).toBe(1)
    expect(n3.ramuraAleasa).toBe(false)
  })

  it('o buclă „cât timp” pe date se numără de iter ori, plus evaluarea finală a condiției', () => {
    const p = parseaza(`e ← ‖x‖
cât timp e > tol
    x ← x / 2
    e ← ‖x‖`)
    const forme = { x: { tip: 'vector' as const, n: 4 }, tol: { tip: 'scalar' as const, v: 0.5 } }
    expect(numara(p, forme, 0).flopi).toBe(7)
    expect(numara(p, forme, 3).flopi).toBe(7 + 3 * (4 + 7))
    expect(numara(p, forme, 3).catTimp).toBe(true)
  })

  it('cazuri la margine, numărate ca interpretorul', () => {
    const A: Intrari = { A: [[1, 2], [3, 4]], x: [1, 1], b: [5, 6] }
    const acelasi = (sursa: string, intrari: Intrari = A) => {
      const rez = urma(parseaza(sursa), intrari)
      expect(rez.final, sursa).toBe('gata')
      const n = numara(parseaza(sursa), formeDin(intrari), nrIteratii(rez))
      expect(n.flopi, sursa).toBe(rez.flopi)
      return n
    }
    // o sumă goală negată nu mai e suma goală: scăderea se numără
    acelasi('s ← b_1 - (-Σ_{j=1}^{0} x_j)')
    // variabila de buclă ia locul vectorului cu același nume: rămân A, x și b
    expect(acelasi('r ← A x\npentru r = 1 : n\n    t ← a_11 * r').elemente).toBe(8)
    // un literal cu zecimale rămâne număr cunoscut: 2.5 · 2 = 5 nu e flop, iar h = 0.5 n = 1 nici
    acelasi('x ← 2.5 * 2\nh ← 0.5 n\nt ← h a_11')
    // argumentul lui linii(·) se numără
    acelasi('s ← linii(A x) + a_11')
    // ramura neluată de rulare poate numi ceva nedefinit
    acelasi("e ← ‖x‖\ndacă e > tol atunci\n    y ← A x\naltfel\n    z ← B x", { ...A, tol: 0.5 })
  })

  it('poziția dată de argmax e nesigură: contează doar când ajunge într-o limită sau într-o condiție', () => {
    const x: Intrari = { x: [1, 5, 2] }
    const liber = numara(parseaza('p ← argmax_{i=1:n} |x_i|\nt ← x_p / 2'), formeDin(x), 0)
    expect(liber.indiceDinDate).toBe(false)
    const limita = numara(parseaza('p ← argmax_{i=1:n} |x_i|\npentru i = p : n\n    x_i ← x_i / 2'), formeDin(x), 0)
    expect(limita.indiceDinDate).toBe(true)
    // o condiție pe o poziție nesigură e pe date: se ia ramura mai scumpă
    const conditie = numara(parseaza('p ← argmax_{i=1:n} |x_i|\ndacă p ≠ 1 atunci\n    x ← x / 2\naltfel\n    t ← x_1 / 2'), formeDin(x), 0)
    expect(conditie.flopi).toBe(3)
    expect(conditie.ramuraAleasa).toBe(true)
  })

  it('o buclă „cât timp” pe contoare nu cere iter; apelul unui algoritm iterativ, da', () => {
    const contor = numara(parseaza('k ← 0\ncât timp k < n\n    k ← k + 1\n    x ← x / 2'), { x: { tip: 'vector', n: 4 } }, 7)
    expect(contor.catTimp).toBe(false)
    expect(contor.treceri).toBe('stiute')
    expect(contor.liniiCatTimp).toEqual([])
    expect(contor.flopi).toBe(16)
    const peDate = numara(parseaza('e ← ‖x‖\ncât timp e > tol\n    x ← x / 2\n    e ← ‖x‖'), { x: { tip: 'vector', n: 4 }, tol: { tip: 'scalar', v: 0.5 } }, 150000)
    expect(peDate.liniiCatTimp).toEqual([2])
    expect(peDate.flopi).toBe(7 + 150000 * 11)
    const apel = numara(parseaza('[y, k] ← JACOBI(A, b, x, tol, maxiter)'), { A: { tip: 'matrice', m: 2, n: 2 }, b: { tip: 'vector', n: 2 }, x: { tip: 'vector', n: 2 }, tol: { tip: 'scalar', v: 0.001 }, maxiter: { tip: 'scalar', v: 100 } }, 3)
    expect(apel.apelIterativ).toBe(true)
    expect(apel.catTimp).toBe(true)
  })

  it('un contor schimbat într-un "dacă" pe date: numărătoarea face cele mai puține treceri posibile', () => {
    const p = parseaza(DEFLATIE.sursa)
    const n = numara(p, formeDin({ x: [1, 1, 1, 1], tol: 0.5 }), 0)
    expect(n).toMatchObject({ treceri: 'minime', catTimp: false, flopi: 3 * 4 })
    // o rulare face cel puțin atâtea; exact atâtea când x este de la început sub tol
    const rularea = (x: number[]) => urma(p, { x, tol: 0.5 })
    expect(rularea([0, 0, 0, 0])).toMatchObject({ final: 'gata', flopi: n.flopi })
    const rnd = generator(7)
    const flopi = Array.from({ length: 20 }, () => rularea(Array.from({ length: 4 }, () => 8 * rnd())).flopi)
    expect(Math.min(...flopi)).toBeGreaterThan(n.flopi)
    // la fel printr-un apel
    const apel = numara(parseaza('y ← DEFLATIE(x, tol)\nz ← y / 2'), formeDin({ x: [1, 1, 1, 1], tol: 0.5 }), 0)
    expect(apel).toMatchObject({ treceri: 'minime', apelIterativ: true, flopi: 3 * 4 + 4 })
  })

  it('un contor care depinde altfel de date: numărul de treceri nu este o margine', () => {
    const treceri = (corp: string) => numara(parseaza(`m ← n\ni ← 1\ngata ← 0\ncât timp m > 1 și i < n + 5 și gata = 0\n${corp}`), formeDin({ x: [4, 3, 2, 1], tol: 0.5 }), 1).treceri
    // aceeași formă cu a deflației, ca reper; un scalar care nu ajunge în condiție nu contează
    expect(treceri('    x ← x / 2\n    k ← i + 1\n    dacă x_m < tol atunci m ← m - 1')).toBe('minime')
    expect(treceri('    dacă m < n + 1 atunci\n        dacă x_m < tol atunci m ← m - 1')).toBe('minime')
    // contorul se schimbă și în afara ramurii
    expect(treceri('    i ← i + 1\n    dacă x_m < tol atunci m ← m - 1')).toBe('dinDate')
    // pe amândouă ramurile
    expect(treceri('    dacă x_m < tol atunci m ← m - 1\n    altfel m ← m - 2')).toBe('dinDate')
    // de mai multe ori într-o trecere
    expect(treceri('    pentru k = 1 : 2\n        dacă x_k < tol atunci m ← m - 1')).toBe('dinDate')
    // în două ramuri deosebite
    expect(treceri('    dacă x_1 < tol atunci m ← m - 1\n    dacă x_2 < tol atunci m ← m - 1')).toBe('dinDate')
    // într-o buclă pe date
    expect(treceri('    cât timp m > 1 și x_m < tol\n        m ← m - 1\n    x ← x / 2')).toBe('dinDate')
    // prin alt contor: condiția citește doar gata, care se pune după m
    expect(numara(parseaza('m ← n\ngata ← 0\ncât timp gata = 0\n    dacă x_m < tol atunci m ← m - 1\n    dacă m < 2 atunci gata ← 1'), formeDin({ x: [4, 3, 2, 1], tol: 0.5 }), 1).treceri).toBe('dinDate')
    // o ieșire pe date oprește bucla mai devreme
    expect(treceri('    i ← i + 1\n    dacă x_1 < tol atunci ieși')).toBe('dinDate')
    // o ramură pe date care nu atinge contoarele
    expect(treceri('    i ← i + 1\n    dacă x_1 < tol atunci t ← x_1 / 2')).toBe('stiute')
  })

  it('ține minte cel mai mare scalar de intrare dintr-o limită', () => {
    expect(numara(parseaza(algoritm('Gb')!.sursa), formeDin({ A: Array.from({ length: 6 }, () => Array<number>(6).fill(1)), r: 2, q: 1 }), 0).limite).toBe(2)
    expect(numara(parseaza(algoritm('G')!.sursa), formeDin(exemplu('G')), 0).limite).toBe(0)
  })

  it('într-o comparație fiecare parte se judecă singură: k + 1 nu e flop nici lângă un element de tablou', () => {
    const acelasi = (sursa: string, intrari: Intrari, flopi: number) => {
      const rez = urma(parseaza(sursa), intrari)
      expect(rez.final, sursa).toBe('gata')
      expect(rez.flopi, sursa).toBe(flopi)
      expect(numara(parseaza(sursa), formeDin(intrari), nrIteratii(rez)).flopi, sursa).toBe(flopi)
    }
    // p_k = k + 1 nu costă nimic: rămân cele n − 1 adunări s + x_k
    acelasi('s ← 0\npentru k = 1 : n-1\n    dacă p_k = k+1 atunci\n        s ← s + x_k', { x: [1, 2, 3, 4], p: [2, 3, 4] }, 3)
    // partea care citește date își numără operația: x_k + 1 da, k + 1 nu
    acelasi('s ← 0\npentru k = 1 : n\n    dacă x_k + 1 > k + 1 atunci\n        s ← s + x_k', { x: [2, 3, 4] }, 6)
    // la fel în condiția unei bucle "cât timp": două iterații a câte două împărțiri
    acelasi('k ← 0\ncât timp x_1 > k + 1\n    x ← x / 2\n    k ← k + 1', { x: [8, 4] }, 4)
    // poziția dată de argmax nu e o dată: i ≠ n − 1 nu costă nimic
    acelasi('i ← argmax_{j=1:n} |x_j|\ndacă i ≠ n - 1 atunci\n    t ← x_i / 2', { x: [5, 1, 2] }, 1)
  })

  it('aritmetica pe indici nu e flop: s ← min(m − 1, n), k ← k + 1', () => {
    const p = parseaza(`s ← min(m-1, n)
k ← 0
pentru i = 1 : s
    k ← k + 1
t ← a_11 / 2`)
    expect(numara(p, { A: { tip: 'matrice', m: 4, n: 3 } }, 0).flopi).toBe(1)
  })
})

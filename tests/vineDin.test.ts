// O intrare care este iesirea altui algoritm (`vineDin`): butonul "aleator" ruleaza algoritmul acela si ii ia iesirile,
// toate din aceeasi rulare, ca perechea (u, β) sau (A, β) sa se potriveasca.
import { describe, expect, it } from 'vitest'
import { BIBLIOTECA, algoritm, type Intrare } from '../src/biblioteca'
import { abatere, abatereDimensiune, aleatoare, definitiiDin, forma, intrariDinDefinitii, type Definitie } from '../src/intrari'
import { verifica } from '../src/motor/verificare'
import { STRUCTURI } from '../src/natura'
import { generator, ruleaza } from './ajutor'

const text = { ro: '', en: '' }
const dinQR = (nume: string, tip: Intrare['tip'], rest: Partial<Intrare> = {}): Intrare => ({ nume, tip, exemplu: 0, descriere: text, vineDin: { algoritm: 'QR', iesire: nume }, ...rest })
const QR = [dinQR('A', 'matrice'), dinQR('β', 'vector'), { nume: 'b', tip: 'vector', exemplu: 0, descriere: text, dimensiune: ['A', 'linii'] } satisfies Intrare]
const DEFS: Definitie[] = [
  { nume: 'A', tip: 'matrice', text: '1 0\n0 1\n0 0' },
  { nume: 'β', tip: 'vector', text: '0 0' },
  { nume: 'b', tip: 'vector', text: '1 2 3' },
]
// ‖u_k‖² = 2β_k: fiecare β_k este al coloanei k, deci amandoua sunt din aceeasi rulare
const potrivite = (defs: Definitie[]) => {
  const { A, β } = intrariDinDefinitii(defs) as { A: number[][]; β: number[] }
  return β.every((b, k) => b === 0 || Math.abs(A.slice(k + 1).reduce((s, l) => s + l[k] ** 2, b * b) - 2 * b) < 1e-12)
}

describe('intrările date de alt algoritm', () => {
  it('numesc un algoritm și o ieșire a lui, iar pe lângă prima intrare, care se generează, le dau pe toate celelalte', () => {
    for (const a of BIBLIOTECA)
      for (const { nume, vineDin } of a.intrari) {
        if (!vineDin) continue
        const alg = algoritm(vineDin.algoritm)
        expect(alg?.iesiri, `${a.id}.${nume}`).toContain(vineDin.iesire)
        expect(Object.keys(vineDin.cu ?? {}).sort(), `${a.id}.${nume}`).toEqual(alg!.intrari.slice(1).map((i) => i.nume).sort())
      }
  })

  it('"aleator" pe oricare dintre ele le schimbă pe toate, dintr-o singură rulare, și lasă restul', () => {
    for (const k of [0, 1]) {
      const noi = aleatoare(DEFS, k, QR, generator(3 + k))
      expect([noi[0].text, noi[1].text].every((t, i) => t !== DEFS[i].text), noi[0].text).toBe(true)
      expect([forma(noi[0]), forma(noi[1]), noi[2].text]).toEqual([[3, 2], [2, 1], '1 2 3'])
      // vectorii Householder sunt impartiti la o norma, deci nu mai sunt intregi
      expect((intrariDinDefinitii(noi).A as number[][]).flat().every(Number.isInteger)).toBe(false)
      expect(potrivite(noi)).toBe(true)
    }
  })

  it('o formă nouă a primei schimbă și lungimea celorlalte, și intrările care își iau dimensiunea din ea', () => {
    for (const [ceruta, lungime] of [[[5, 3], 3], [[4, 4], 3], [[3, 4], 2]] as [[number, number], number][]) {
      const noi = aleatoare(DEFS, 0, QR, generator(8), { forma: ceruta })
      expect([forma(noi[0]), forma(noi[1])[0], forma(noi[2])[0]]).toEqual([ceruta, lungime, ceruta[0]])
      expect(potrivite(noi)).toBe(true)
    }
    // pe o matrice 1 × 1 QR nu face niciun reflector: β este gol, iar ca intrare este 0
    expect(aleatoare(DEFS, 0, QR, generator(9), { forma: [1, 1] })[1].text).toBe('0')
  })

  it('natura primei intrări este a valorii care se dă algoritmului', () => {
    const cuNatura = [dinQR('A', 'matrice', { natura: 'coloaneIndependente' }), ...QR.slice(1)]
    expect(forma(aleatoare(DEFS, 0, cuNatura, generator(4), { forma: [3, 3] })[0])).toEqual([4, 3])
  })

  it('un tip ales din meniu pentru prima nu mai trece prin algoritm, iar celelalte se generează și ele, potrivite cu ea', () => {
    // fiecare algoritm a cărui primă intrare de acest fel este o matrice, deci are meniu de tip
    const cu = BIBLIOTECA.flatMap((a) => a.intrari.flatMap((i, k) => (i.vineDin && i.tip === 'matrice' ? [{ a, k }] : [])))
    expect(cu.map(({ a }) => a.id)).toContain('GQR')
    for (const { a, k } of cu)
      for (const tip of STRUCTURI) {
        const unde = `${a.id}, ${tip}`
        const aleasa = aleatoare(definitiiDin(a), k, a.intrari, generator(5), { structura: tip })
        const altaData = aleatoare(aleasa, k, a.intrari, generator(6))
        for (const defs of [aleasa, altaData]) {
          for (let i = 0; i < defs.length; i++) expect(abatere(defs, i, a.intrari) ?? abatereDimensiune(defs, i, a.intrari), unde).toBeNull()
          const v = intrariDinDefinitii(defs)
          const r = ruleaza(a.id, v)
          for (const x of verifica(a, v, r.stare, r.scalari)) if (x.fel === 'reziduu') expect(x.valoare, `${unde}: ${x.text.ro}`).toBeLessThan(1e-9)
        }
        // pe alta dintre ele, "aleator" lasă matricea cu tipul ales
        for (const [j, i] of a.intrari.entries()) if (j !== k && i.vineDin) expect(aleatoare(aleasa, j, a.intrari, generator(7))[k].text, unde).toBe(aleasa[k].text)
      }
  })

  it('o rulare care nu ajunge la capăt nu dă valori: se încearcă alta, iar dacă nici una nu ajunge, intrările rămân cum erau', () => {
    const dinLU = [{ nume: 'L', tip: 'matrice', exemplu: 0, descriere: text, vineDin: { algoritm: 'LU', iesire: 'A' } } satisfies Intrare]
    // prima matrice încercată are a₁₁ = 0, pe care LU se oprește: 0.5 dă 0 între −5 și 5
    const rnd = generator(9)
    let apeluri = 0
    const [L] = aleatoare([{ nume: 'L', tip: 'matrice', text: '0 1\n1 0' }], 0, dinLU, () => (apeluri++ < 4 ? 0.5 : rnd()))
    expect(apeluri).toBeGreaterThan(4)
    expect((intrariDinDefinitii([L]).L as number[][])[0][0]).not.toBe(0)
    // QR pe o matrice de ordinul 40 trece de limita de pași a unei rulări
    const mare = Array.from({ length: 40 }, (_, i) => Array.from({ length: 40 }, (_, j) => (i * j) % 7).join(' ')).join('\n')
    const defs: Definitie[] = [{ nume: 'A', tip: 'matrice', text: mare }, { nume: 'β', tip: 'vector', text: '1 2 3' }]
    expect(aleatoare(defs, 0, QR, generator(10))).toEqual(defs)
  })

  it('odată cu ele se schimbă și intrările legate de oricare dintre ele, nu doar de cea apăsată', () => {
    // b are atâtea componente câte linii are A, iar A scrisă aici are 2, mai puține decât coloane
    const cuNatura = [dinQR('A', 'matrice', { natura: 'coloaneIndependente' }), ...QR.slice(1)]
    const noi = aleatoare([{ ...DEFS[0], text: '1 2 3\n4 5 6' }, { ...DEFS[1], text: '1' }, { ...DEFS[2], text: '1 2' }], 1, cuNatura, generator(11))
    expect([forma(noi[0]), forma(noi[1])[0], forma(noi[2])[0]]).toEqual([[4, 3], 3, 4])
    // la RF, y are lungimea lui u, iar u scris aici are 4 componente
    const rf = algoritm('RF')!
    const scrise = definitiiDin(rf).map((d) => (d.nume === 'u' ? { ...d, text: '1 2 3 4' } : d))
    expect(aleatoare(scrise, 1, rf.intrari, generator(12)).map((d) => forma(d)[0])).toEqual([4, 1, 4])
  })

  it('ordinea lor pe pagină nu contează: o matrice ștearsă și adăugată din nou ajunge după celelalte', () => {
    const inAltaOrdine = [DEFS[1], DEFS[2], DEFS[0]]
    for (const k of [0, 2]) {
      const noi = aleatoare(inAltaOrdine, k, QR, generator(3))
      expect([forma(noi[2]), forma(noi[0]), noi[1].text]).toEqual([[3, 2], [2, 1], '1 2 3'])
      expect((intrariDinDefinitii(noi).A as number[][]).flat().every(Number.isInteger)).toBe(false)
      expect(potrivite(noi)).toBe(true)
    }
    // și un tip ales din meniu pentru ea schimbă β, care altfel ar rămâne al matricei dinainte
    const gqr = algoritm('GQR')!
    const aleasa = aleatoare(definitiiDin(gqr).reverse(), 1, gqr.intrari, generator(5), { structura: 'simetrica' })
    expect(aleasa.map((d, i) => [d.nume, abatere(aleasa, i, gqr.intrari)])).toEqual([['β', null], ['A', null]])
  })

  it('când prima intrare și-a schimbat numele, celelalte se generează ca oricare alta', () => {
    const redenumita = [{ ...DEFS[0], nume: 'F' }, ...DEFS.slice(1)]
    const noi = aleatoare(redenumita, 1, QR, generator(7))
    expect([noi[0].text, forma(noi[1])[0]]).toEqual([DEFS[0].text, 2])
    expect((intrariDinDefinitii(noi).β as number[]).every(Number.isInteger)).toBe(true)
  })
})

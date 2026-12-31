// Pseudocodul din biblioteca in engleza: aceleasi linii, aceleasi rezultate, fara cuvinte cheie romanesti.
import { describe, expect, it } from 'vitest'
import { BIBLIOTECA } from '../src/biblioteca'
import { urma } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { inEngleza } from '../src/motor/traducere'
import { areCuvinte } from './tipare'

const exemplu = (a: (typeof BIBLIOTECA)[number]) => Object.fromEntries(a.intrari.map((i) => [i.nume, i.exemplu]))

describe('pseudocodul din bibliotecă, în engleză', () => {
  for (const alg of BIBLIOTECA) {
    it(`${alg.id}: aceleași linii, aceleași valori și același număr de flopi`, () => {
      const en = inEngleza(alg.sursa, alg.fisa?.traduceri)
      expect(en.split('\n')).toHaveLength(alg.sursa.split('\n').length)
      // nimic romanesc in afara numelor de variabile
      expect(en).not.toMatch(/\b(pentru|atunci|altfel|peste|fie)\b|dacă|cât timp|convers|definită|slide-ul|față/)
      const ro = urma(parseaza(alg.sursa), exemplu(alg), { cifre: alg.cifre })
      const eng = urma(parseaza(en), exemplu(alg), { cifre: alg.cifre })
      expect(eng.final).toBe(ro.final)
      expect(eng.flopi).toBe(ro.flopi)
      expect(eng.pasi.length).toBe(ro.pasi.length)
      expect(eng.stare).toEqual(ro.stare)
      expect(eng.pasi.map((p) => p.linie)).toEqual(ro.pasi.map((p) => p.linie))
    })
  }

  it('fiecare comentariu și fiecare mesaj din bibliotecă are o formă engleză; o formulă, fără cuvinte, rămâne cum e', () => {
    const texte = (sursa: string) => sursa.split('\n').flatMap((linie) => linie.match(/%.*|'[^']*'/g) ?? [])
    const netraduse = BIBLIOTECA.flatMap((a) => {
      const en = texte(inEngleza(a.sursa, a.fisa?.traduceri))
      return texte(a.sursa).filter((t, k) => areCuvinte(t) && t === en[k]).map((t) => `${a.id}: ${t}`)
    })
    expect(netraduse).toEqual([])
    // y este deja vector propriu, deci μI − A este singulara: mesajul opririi, in engleza
    const mpi = BIBLIOTECA.find((a) => a.id === 'MPI')!
    const oprit = urma(parseaza(inEngleza(mpi.sursa)), { ...exemplu(mpi), A: [[2, 0], [0, 3]], y: [1, 0] })
    expect(oprit.final).toBe('stop')
    expect(oprit.pasi.at(-1)!.mesaj).toBe('μI − A is singular: μ is an eigenvalue')
  })

  it('mesajul de oprire și comentariile se traduc; numele din șiruri și comentarii necunoscute rămân', () => {
    expect(inEngleza("dacă α ≤ 0 atunci stop 'A nu este pozitiv definită'")).toBe("if α ≤ 0 then stop 'A is not positive definite'")
    expect(inEngleza('β ← 0    % nu este pe slide')).toBe('β ← 0    % not on the slide')
    expect(inEngleza("tipărește 'pentru fiecare'")).toBe("print 'pentru fiecare'")
    expect(inEngleza('dacă k = n atunci ieși')).toBe('if k = n then return')
    // o variabila care incepe cu un cuvant cheie nu se atinge
    expect(inEngleza('pentrux ← fie1 + 1')).toBe('pentrux ← fie1 + 1')
  })
})

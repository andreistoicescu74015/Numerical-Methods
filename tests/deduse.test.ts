// Forma de citit a unei fișe (src/biblioteca/deduse.ts), pe variante ale fișei lui GPP: ce trebuie să ajungă la
// interfață dintr-o fișă și ce nu are voie să strice restul bibliotecii.
import { describe, expect, it } from 'vitest'
import { algoritm } from '../src/biblioteca'
import { dinFisa } from '../src/biblioteca/deduse'
import type { Fisa } from '../src/biblioteca/fisa'
import { natura } from '../src/natura'

const FISA = algoritm('GPP')!.fisa!
const deduce = (schimbari: Partial<Fisa> = {}) => dinFisa({ ...FISA, ...schimbari }, natura, algoritm)

describe('forma de citit a unei fișe', () => {
  it('o natură scrisă greșit într-o fișă nu oprește biblioteca: descrierea intrării îi arată id-ul', () => {
    const a = deduce({ intrari: [{ ...FISA.intrari[0], ipoteze: [{ natura: 'nesingulra' }] }] })
    expect(a.intrari[0].descriere).toEqual({ ro: 'n × n, nesingulra', en: 'n × n, nesingulra' })
  })
})

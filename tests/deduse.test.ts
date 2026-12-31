// Forma de citit a unei fișe (src/biblioteca/deduse.ts), pe variante ale fișei lui GPP: ce trebuie să ajungă la
// interfață dintr-o fișă și ce nu are voie să strice restul bibliotecii.
import { describe, expect, it } from 'vitest'
import { algoritm } from '../src/biblioteca'
import { dinFisa, incalcate, randuriSursa } from '../src/biblioteca/deduse'
import type { Fisa } from '../src/biblioteca/fisa'
import { natura } from '../src/natura'

const FISA = algoritm('GPP')!.fisa!
const deduce = (schimbari: Partial<Fisa> = {}) => dinFisa({ ...FISA, ...schimbari }, natura, algoritm)

describe('ipotezele încălcate de un exemplu', () => {
  it('o abatere la limită nu încalcă ipoteza: exemplul aproape singular al lui GPP nu este printre cele singulare', () => {
    const f = algoritm('GPP')!.fisa!
    const rupe = f.exemple.filter((e) => incalcate(f, e.valori, natura).length).map((e) => e.id)
    expect(f.exemple.map((e) => e.id)).toContain('aproape-singulara')
    expect(rupe).toEqual(['singulara', 'coloana-nula'])
  })
})

describe('forma de citit a unei fișe', () => {
  it('o natură scrisă greșit într-o fișă nu oprește biblioteca: descrierea intrării îi arată id-ul', () => {
    const a = deduce({ intrari: [{ ...FISA.intrari[0], ipoteze: [{ natura: 'nesingulra' }] }] })
    expect(a.intrari[0].descriere).toEqual({ ro: 'n × n, nesingulra', en: 'n × n, nesingulra' })
  })

  it('nota "În curs" are locul costului doar când fișa îl spune, și explicația exemplului de pornire', () => {
    const { curs } = deduce()
    expect(curs.ro).toContain('Costul: Cursul III.')
    expect(curs.en).toContain('Cost: Course III.')
    for (const l of ['ro', 'en'] as const) expect(curs[l]).toContain(FISA.exemple[0].explicatie[l])
    const fara = deduce({ surse: [FISA.surse[0]] }).curs
    expect([fara.ro.includes('Costul:'), fara.en.includes('Cost:')]).toEqual([false, false])
  })

  it('partea "Sursa" are locul invariantului, sau spune că este demonstrat în aplicație, înaintea exemplului', () => {
    const randuri = (id: string) => randuriSursa(algoritm(id)!.fisa!).slice(-2)
    expect(randuri('G')).toEqual([{ ro: 'Proprietatea care rămâne adevărată: Cursul III.', en: 'What stays true: Course III.' }, { ro: 'Exemplul: Cursul III.', en: 'Example: Course III.' }])
    expect(randuri('MPI')[0]).toEqual({ ro: 'Proprietatea care rămâne adevărată: demonstrată în aplicație.', en: 'What stays true: proved in the application.' })
    // fără invariant, rândul lipsește
    expect(randuriSursa(algoritm('matvec')!.fisa!).filter((r) => r.ro.startsWith('Proprietatea'))).toEqual([])
  })

  it('nota "În practică" se montează din precizie, din ce se câștigă față de rude și din funcțiile de bibliotecă; fără ele este goală', () => {
    const [G] = FISA.legaturi
    const [lu] = FISA.echivalent!
    const { practic } = deduce()
    expect(practic.ro).toBe(`${FISA.precizie!.ro} Față de G: ${G.castig!.ro} ${lu.apel} calculează același lucru. ${lu.diferenta!.ro}`)
    expect(practic.en).toBe(`${FISA.precizie!.en} Compared with G: ${G.castig!.en} ${lu.apel} computes the same thing. ${lu.diferenta!.en}`)
    expect(deduce({ precizie: undefined, legaturi: [{ ...G, castig: undefined }], echivalent: [{ apel: 'numpy.dot(x, y)' }] }).practic.ro).toBe(`Față de G: ${G.schimbare.ro} numpy.dot(x, y) calculează același lucru.`)
    expect(deduce({ precizie: undefined, legaturi: [], echivalent: undefined }).practic).toEqual({ ro: '', en: '' })
  })

  it('o etapă care înmulțește cu o matrice spune care este matricea', () => {
    const [, schimbul, , scaderea] = deduce().etape
    expect(schimbul.text.ro).toMatch(/; P_k este matricea unitate cu liniile k și p_k schimbate între ele$/)
    expect(scaderea.text.en).toMatch(/; M_k is the identity matrix with the multipliers of step k, with the sign changed, in column k$/)
    expect(deduce().etape[0].text).toEqual(FISA.etape[0].text)
  })
})

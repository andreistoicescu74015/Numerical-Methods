// Notiunile adunate din src/notiuni/<grup>.ts: ordinea, grupurile, si id-urile de notiuni numite
// de o inregistrare a bibliotecii sau de campul `cere` al altei notiuni, care trebuie sa existe;
// graful `cere`, `sursa` si formulele asa cum le randeaza panoul.
import katex from 'katex'
import { describe, expect, it } from 'vitest'
import { BIBLIOTECA } from '../src/biblioteca'
import { bucatiFormula } from '../src/componente/Formula'
import { GRUPURI, NOTIUNI, notiune } from '../src/notiuni'

describe('noțiunile', () => {
  it('fiecare fișier din src/notiuni este un grup, iar noțiunile stau grup după grup, în ordinea grupurilor', () => {
    const fisiere = Object.keys(import.meta.glob('../src/notiuni/*.ts'))
      .map((cale) => cale.slice('../src/notiuni/'.length, -'.ts'.length))
      .filter((nume) => !nume.startsWith('_') && nume !== 'index')
    expect(GRUPURI.map((g) => g.id).sort()).toEqual(fisiere.sort())
    for (const g of GRUPURI) expect([g.titlu.ro, g.titlu.en].every(Boolean), g.id).toBe(true)
    // lista este grupurile puse cap la cap: cum o arata panoul, grup dupa grup
    expect(NOTIUNI.map((n) => n.id)).toEqual(GRUPURI.flatMap((g) => NOTIUNI.filter((n) => n.grup === g.id).map((n) => n.id)))
    expect(new Set(NOTIUNI.map((n) => n.id)).size).toBe(NOTIUNI.length)
    for (const n of NOTIUNI) expect(notiune(n.id), n.id).toBe(n)
  })

  it('fiecare noțiune numită de o înregistrare a bibliotecii există', () => {
    for (const alg of BIBLIOTECA) for (const id of alg.notiuni) expect(notiune(id), `${alg.id} numește noțiunea "${id}"`).toBeDefined()
  })

  it('"cere" numește alte noțiuni care există, fiecare o singură dată', () => {
    for (const n of NOTIUNI) {
      for (const id of n.cere) {
        expect(notiune(id), `${n.id} cere noțiunea "${id}"`).toBeDefined()
        expect(id, `${n.id} se cere pe ea însăși`).not.toBe(n.id)
      }
      expect(new Set(n.cere).size, n.id).toBe(n.cere.length)
    }
  })

  it('graful "cere" nu are cicluri', () => {
    // 1 = pe drumul curent, 2 = terminata; intoarce ciclul gasit, ca text
    const stare = new Map<string, number>()
    const drum: string[] = []
    const viziteaza = (id: string): string | null => {
      if (stare.get(id) === 2) return null
      if (stare.get(id) === 1) return [...drum.slice(drum.indexOf(id)), id].join(' > ')
      stare.set(id, 1)
      drum.push(id)
      for (const cerut of notiune(id)?.cere ?? []) {
        const ciclu = viziteaza(cerut)
        if (ciclu) return ciclu
      }
      drum.pop()
      stare.set(id, 2)
      return null
    }
    for (const n of NOTIUNI) expect(viziteaza(n.id), n.id).toBeNull()
  })

  it('fiecare noțiune are "sursa" în ambele limbi', () => {
    for (const n of NOTIUNI) expect([n.sursa.ro, n.sursa.en].every(Boolean), n.id).toBe(true)
  })

  it('formula fiecărei noțiuni rămâne LaTeX valid în bucățile în care o taie panoul', () => {
    // panoul randeaza separat fiecare bucata dintre semnele "=" de pe primul nivel; un "=" lasat
    // in afara acoladelor intr-un mediu (cases, bmatrix) ar rupe mediul in doua
    for (const n of NOTIUNI)
      for (const bucata of n.formula ? bucatiFormula(n.formula) : [])
        expect(() => katex.renderToString(bucata, { throwOnError: true, trust: true, strict: false, displayMode: true }), `${n.id}: ${bucata}`).not.toThrow()
  })
})

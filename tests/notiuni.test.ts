// Notiunile adunate din src/notiuni/<grup>.ts: ordinea, grupurile, si id-urile de notiuni numite
// de o inregistrare a bibliotecii sau de campul `cere` al altei notiuni, care trebuie sa existe.
import { describe, expect, it } from 'vitest'
import { BIBLIOTECA } from '../src/biblioteca'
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
      const cerute = n.cere ?? []
      for (const id of cerute) {
        expect(notiune(id), `${n.id} cere noțiunea "${id}"`).toBeDefined()
        expect(id, `${n.id} se cere pe ea însăși`).not.toBe(n.id)
      }
      expect(new Set(cerute).size, n.id).toBe(cerute.length)
    }
  })

  it('"sursa", când este dată, are text în ambele limbi', () => {
    for (const n of NOTIUNI) if (n.sursa) expect([n.sursa.ro, n.sursa.en].every(Boolean), n.id).toBe(true)
  })
})

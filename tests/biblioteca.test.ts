// Biblioteca adunata din fisiere: ordinea dupa capitol, grup si `ordine`, catalogul, si id-urile
// pe care o inregistrare le numeste (perechi, varianta, naturile intrarilor), care trebuie sa existe.
import { describe, expect, it } from 'vitest'
import { BIBLIOTECA, CAPITOLE, CATALOG, GRUPURI_ALGORITMI, algoritm } from '../src/biblioteca'
import { natura } from '../src/natura'

const loc = (lista: { id: string }[], id: string) => lista.findIndex((x) => x.id === id)

describe('biblioteca de algoritmi', () => {
  it('este ordonată după capitol, grup și locul din grup, iar fiecare id se regăsește', () => {
    const cheie = (id: string) => {
      const a = algoritm(id)!
      return [loc(CAPITOLE, a.capitol), loc(GRUPURI_ALGORITMI, a.grup), a.ordine]
    }
    for (let k = 1; k < BIBLIOTECA.length; k++) {
      const [x, y] = [cheie(BIBLIOTECA[k - 1].id), cheie(BIBLIOTECA[k].id)]
      const primaDiferenta = x.findIndex((v, i) => v !== y[i])
      expect(primaDiferenta, `${BIBLIOTECA[k - 1].id} și ${BIBLIOTECA[k].id} au același loc`).toBeGreaterThanOrEqual(0)
      expect(x[primaDiferenta], `${BIBLIOTECA[k - 1].id} înaintea lui ${BIBLIOTECA[k].id}`).toBeLessThan(y[primaDiferenta])
    }
    for (const a of BIBLIOTECA) expect(algoritm(a.id), a.id).toBe(a)
  })

  it('catalogul are fiecare algoritm o singură dată, în ordinea bibliotecii', () => {
    const dinCatalog = CATALOG.flatMap((c) => c.grupuri.flatMap((g) => g.algoritmi.map((a) => a.id)))
    expect(dinCatalog).toEqual(BIBLIOTECA.map((a) => a.id))
    for (const c of CATALOG) for (const g of c.grupuri) for (const a of g.algoritmi) expect([a.capitol, a.grup], a.id).toEqual([c.capitol.id, g.grup.id])
  })

  it('niciun fișier al bibliotecii nu încarcă parserul sau interpretorul, care încarcă ei biblioteca', () => {
    const surse = import.meta.glob<string>('../src/biblioteca/**/*.ts', { eager: true, query: '?raw', import: 'default' })
    expect(Object.keys(surse).length).toBeGreaterThan(BIBLIOTECA.length)
    for (const [cale, text] of Object.entries(surse)) {
      // un import doar de tipuri dispare la rulare
      const laRulare = text.split('\n').filter((l) => /^import\s/.test(l) && !/^import\s+type\s/.test(l))
      for (const l of laRulare) expect(l, cale).not.toMatch(/motor\/(parser|interpretor)['"]/)
    }
  })

  it('perechile, perechea de cost și varianta numesc alți algoritmi din bibliotecă', () => {
    for (const a of BIBLIOTECA) {
      const numite = [...(a.perechi ?? []), ...(a.perecheCost ? [a.perecheCost.cu] : []), ...(a.varianta ? [a.varianta] : [])]
      for (const id of numite) {
        expect(algoritm(id), `${a.id} numește ${id}`).toBeDefined()
        expect(id, a.id).not.toBe(a.id)
      }
    }
  })

  it('natura și felul de "aleator" ale unei intrări există și sunt pentru tipul ei, iar "cu" numește alte intrări ale algoritmului', () => {
    for (const a of BIBLIOTECA)
      for (const i of a.intrari) {
        const unde = `${a.id}.${i.nume}`
        if (i.natura !== undefined) {
          // o natura ceruta se poate verifica: are `incalca`
          expect(natura(i.natura)?.incalca, `${unde}: natura "${i.natura}"`).toBeTypeOf('function')
          expect(natura(i.natura)?.tip, `${unde}: natura "${i.natura}"`).toBe(i.tip)
        }
        if (i.aleator !== undefined) expect(natura(i.aleator)?.tip, `${unde}: aleator "${i.aleator}"`).toBe(i.tip)
        for (const nume of [i.cu ?? []].flat()) expect(a.intrari.some((x) => x !== i && x.nume === nume), `${unde}: cu "${nume}"`).toBe(true)
      }
  })

  it('"dimensiune" numește altă intrare a algoritmului, de tipul cerut de felul legăturii, care nu își ia dimensiunea de la alta', () => {
    // ce tip are intrarea urmata, pentru fiecare fel de legatura pe care il poate avea un vector sau o matrice
    const URMATA = { vector: { linii: 'matrice', coloane: 'matrice', lungime: 'vector' }, matrice: { coloane: 'matrice', ordin: 'matrice' }, scalar: {} } as const
    for (const a of BIBLIOTECA)
      for (const i of a.intrari) {
        if (!i.dimensiune) continue
        const unde = `${a.id}.${i.nume}: dimensiune ["${i.dimensiune.join('", "')}"]`
        const [nume, fel] = i.dimensiune
        const urmata = a.intrari.find((x) => x !== i && x.nume === nume)
        expect(urmata, unde).toBeDefined()
        expect((URMATA[i.tip] as Record<string, string>)[fel], unde).toBe(urmata!.tip)
        // "aleator" duce o dimensiune noua doar la intrarile care o urmeaza direct pe cea schimbata
        expect(urmata!.dimensiune, unde).toBeUndefined()
      }
  })
})

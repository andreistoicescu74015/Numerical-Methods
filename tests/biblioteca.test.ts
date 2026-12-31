// Biblioteca adunata din fisiere: ordinea dupa capitol, grup si `ordine`, catalogul, si id-urile
// pe care o inregistrare le numeste (perechi, varianta, naturile intrarilor), care trebuie sa existe.
import { describe, expect, it } from 'vitest'
import { BIBLIOTECA, CAPITOLE, CATALOG, GRUPURI_ALGORITMI, algoritm, intrariBaza, zerouriStiute, type Algoritm } from '../src/biblioteca'
import { urma } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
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

  it('capitolele sunt cele cinci cursuri, fiecare cu grupurile lui, iar un grup ține de un singur capitol', () => {
    expect(CAPITOLE.map((c) => [c.id, c.curs])).toEqual([
      ['elementare', 'II'],
      ['sisteme', 'III'],
      ['cmmp', 'IV'],
      ['proprii', 'V'],
      ['dvs', 'VI'],
    ])
    for (const c of CAPITOLE) expect(c.grupuri.length, c.id).toBeGreaterThan(0)
    const grupuri = GRUPURI_ALGORITMI.map((g) => g.id)
    expect(grupuri).toEqual(CAPITOLE.flatMap((c) => c.grupuri.map((g) => g.id)))
    expect(new Set(grupuri).size).toBe(grupuri.length)
    for (const x of [...CAPITOLE, ...GRUPURI_ALGORITMI]) expect([x.titlu.ro, x.titlu.en].every(Boolean), x.id).toBe(true)
  })

  it('un capitol sau un grup apare în catalogul derivat exact când are algoritmi', () => {
    expect(CATALOG.map((c) => c.capitol.id)).toEqual(CAPITOLE.filter((c) => BIBLIOTECA.some((a) => a.capitol === c.id)).map((c) => c.id))
    for (const c of CATALOG) {
      expect(c.grupuri.map((g) => g.grup.id), c.capitol.id).toEqual(c.capitol.grupuri.filter((g) => BIBLIOTECA.some((a) => a.grup === g.id)).map((g) => g.id))
      for (const g of c.grupuri) expect(g.algoritmi.length, g.grup.id).toBeGreaterThan(0)
    }
  })

  it('o variantă din grupul bazei ei stă imediat după ea sau după un algoritm așezat sub ea', () => {
    // sub cine sta un algoritm in catalog: sub celalalt din prima legatura care il asaza asa; in forma veche, sub baza lui
    const SUB = ['structura', 'caz', 'ordine', 'scriere']
    const deasupra = (a: Algoritm) => algoritm(a.fisa?.legaturi.find((l) => SUB.includes(l.fel))?.cu ?? a.varianta?.baza ?? '')
    const subBaza = (a: Algoritm | undefined, id: string): boolean => !!a && (a.id === id || subBaza(deasupra(a), id))
    let verificate = 0
    BIBLIOTECA.forEach((a, k) => {
      const baza = a.varianta && algoritm(a.varianta.baza)
      if (!baza || baza.grup !== a.grup) return
      const inainte = BIBLIOTECA[k - 1]
      expect(subBaza(inainte, baza.id), `${a.id} după ${inainte.id}`).toBe(true)
      verificate++
    })
    expect(verificate).toBeGreaterThan(0)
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
      const numite = [...(a.perechi ?? []), ...(a.perecheCost ? [a.perecheCost.cu] : []), ...(a.varianta ? [a.varianta.baza] : [])]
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
        for (const id of i.naturi ?? [i.natura ?? []].flat()) {
          // o natura ceruta se poate verifica: are `incalca`
          expect(natura(id)?.incalca, `${unde}: natura "${id}"`).toBeTypeOf('function')
          expect(natura(id)?.tip, `${unde}: natura "${id}"`).toBe(i.tip)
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

  it('fiecare intrare a algoritmului de bază se regăsește în variantă, cu același tip, iar baza rulează pe exemplul variantei', () => {
    for (const a of BIBLIOTECA) {
      if (!a.varianta) continue
      const baza = algoritm(a.varianta.baza)!
      const nume = a.varianta.numeInBaza ?? {}
      // corespondenta leaga o intrare de aici de o intrare a bazei, fiecare o singura data
      for (const [aici, inBaza] of Object.entries(nume)) {
        expect(a.intrari.some((i) => i.nume === aici), `${a.id}: numeInBaza numește "${aici}"`).toBe(true)
        expect(baza.intrari.some((i) => i.nume === inBaza), `${a.id}: numeInBaza numește "${inBaza}" din ${baza.id}`).toBe(true)
      }
      expect(new Set(Object.values(nume)).size, a.id).toBe(Object.values(nume).length)
      for (const i of baza.intrari) {
        const aici = Object.keys(nume).find((k) => nume[k] === i.nume) ?? i.nume
        expect(a.intrari.find((x) => x.nume === aici)?.tip, `${a.id}: intrarea "${i.nume}" a lui ${baza.id}`).toBe(i.tip)
      }
      const exemplu = Object.fromEntries(a.intrari.map((i) => [i.nume, i.exemplu]))
      expect(urma(parseaza(baza.sursa), intrariBaza(a.varianta, baza, exemplu)).final, `${baza.id} pe exemplul lui ${a.id}`).toBe('gata')
    }
  })

  it('intrările bazei se iau din cele ale variantei după corespondența de nume, altfel după același nume', () => {
    const H = [[2, 1], [4, 3]]
    expect(intrariBaza({ baza: 'G', numeInBaza: { H: 'A' } }, algoritm('G')!, { H, r: 1 })).toEqual({ A: H })
    expect(intrariBaza({ baza: 'G' }, algoritm('G')!, { A: H, r: 1 })).toEqual({ A: H })
    // o intrare cu alt nume si una cu acelasi nume
    expect(intrariBaza({ baza: 'UTRIS', numeInBaza: { T: 'U' } }, algoritm('UTRIS')!, { T: H, b: [1, 2], q: 1 })).toEqual({ U: H, b: [1, 2] })
  })

  it('"zerouri" numește matrice de intrare ale algoritmului, fiecare o singură dată', () => {
    for (const a of BIBLIOTECA) {
      const tablouri = [a.zerouri ?? []].flat().map((z) => z.tablou)
      for (const t of tablouri) expect(a.intrari.find((i) => i.nume === t)?.tip, `${a.id}: zerouri pe "${t}"`).toBe('matrice')
      expect(new Set(tablouri).size, a.id).toBe(tablouri.length)
    }
  })

  it('zerourile știute se dau pentru fiecare tablou declarat; o singură declarație înseamnă un singur tablou', () => {
    const L = [[1, 0, 0], [2, 3, 0], [4, 5, 6]]
    const U = [[1, 2, 3], [0, 4, 5], [0, 0, 6]]
    // L inferior triunghiulara, U superior triunghiulara banda de latime q
    const doua = {
      zerouri: [
        { tablou: 'L', zero: (i, j) => j > i },
        { tablou: 'U', zero: (i, j, s) => i > j || j - i > s.q },
      ],
    } as Algoritm
    const z = zerouriStiute(doua, { L, U, q: 1, b: [1, 2, 3] })!
    expect([...z.keys()]).toEqual(['L', 'U'])
    expect([...z.get('L')!].sort()).toEqual(['1:2', '1:3', '2:3'])
    expect([...z.get('U')!].sort()).toEqual(['1:3', '2:1', '3:1', '3:2'])
    // un tablou care lipseste dintre intrari sau nu este o matrice se sare
    expect([...zerouriStiute(doua, { U, q: 2 })!.keys()]).toEqual(['U'])
    expect(zerouriStiute(doua, { L: [1, 2], q: 1 })).toBeNull()
    // o singura declaratie, ca la Gb: pe exemplul 5 x 5 tridiagonal, 25 - 13 = 12 zerouri in A
    const Gb = algoritm('Gb')!
    const unul = zerouriStiute(Gb, Object.fromEntries(Gb.intrari.map((i) => [i.nume, i.exemplu])))!
    expect([...unul.keys()]).toEqual(['A'])
    expect(unul.get('A')!.size).toBe(12)
    expect(zerouriStiute(algoritm('G')!, { A: U })).toBeNull()
  })
})

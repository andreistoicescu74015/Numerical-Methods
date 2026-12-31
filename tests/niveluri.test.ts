// Treptele parcursului: cum se împarte urma în iterații, tacte și elemente, cum se trece de la o treaptă
// la alta și ce spune o oprire întreagă. Împărțirea se verifică pe toată biblioteca, pe exemplul fiecărui
// algoritm și pe contraexemplele lui, deci și pe rulările oprite sau încheiate cu o eroare.
import { describe, expect, it } from 'vitest'
import { BIBLIOTECA, algoritm, type Algoritm } from '../src/biblioteca'
import type { Instr, Program } from '../src/motor/ast'
import { stareLa, urma, type Intrari, type Rezultat } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { citeste, linii, matriceDin, vectorDin, type Tablou } from '../src/motor/valori'
import { nivelDePornire, opriri, oprireaLa, pasMare, schimbaNivelul, stareInitiala, type Nivel, type Oprire } from '../src/niveluri'

const exemplul = (alg: Algoritm): Intrari => Object.fromEntries(alg.intrari.map((i) => [i.nume, i.exemplu]))

type Etape = Parameters<typeof opriri>[2]
function ruleaza(sursa: string, intrari: Intrari, etape: Etape = null) {
  const program = parseaza(sursa)
  const rez = urma(program, intrari)
  return { rez, o: opriri(program, rez, etape) }
}
// fără `etape`, cele din bibliotecă
function dinBiblioteca(id: string, etape?: Etape) {
  const alg = algoritm(id)!
  return ruleaza(alg.sursa, exemplul(alg), etape === undefined ? alg.etape : etape)
}

const deLucru = (l: Oprire[]) => l.filter((o) => o.fel === 'lucru')
// pașii numărați de la 1, ca în pagină: "5-10"
const pasii = (l: Oprire[]) => l.map((o) => `${o.de + 1}-${o.pana + 1}`)
const unde = (o: Oprire) => o.bucle.map((b) => `${b.variabila ?? 'trecerea'} = ${b.valoare}`).join(', ')
const inainteDe = (rez: Rezultat, o: Oprire): Record<string, Tablou> => (o.de > 0 ? stareLa(rez, o.de - 1) : stareInitiala(rez))
const aceeasiForma = (a: Tablou | undefined, b: Tablou) => a?.tip === b.tip && a.n === b.n && a.d.length === b.d.length

describe('împărțirea urmei', () => {
  // iterații, tacte, elemente, fără pasul final
  const NUMAR: Record<string, [number, number, number]> = {
    matvec: [4, 4, 33],
    matmul: [3, 6, 52],
    LTRIS: [3, 6, 14],
    UTRIS: [3, 6, 14],
    UTRISb: [5, 10, 20],
    G: [2, 4, 21],
    Gb: [4, 8, 24],
    GPP: [2, 8, 36],
    GPPb: [4, 12, 61],
    LU: [3, 6, 22],
    CHOL: [3, 6, 19],
    S_G: [5, 5, 17],
    S_GPP: [8, 14, 60],
    JACOBI: [13, 37, 125],
    GS: [8, 15, 67],
    KACZMARZ: [10, 46, 103],
    RFG: [3, 3, 11],
    QR: [2, 8, 27],
    SQR: [8, 14, 48],
    MP: [24, 47, 165],
    MPI: [6, 21, 740],
  }
  it('câte iterații, tacte și elemente are exemplul fiecărui algoritm: în total 123, 286 și 1700 de pași cu cei finali', () => {
    const gasit = Object.fromEntries(Object.keys(NUMAR).map((id) => {
      const { o } = dinBiblioteca(id)
      return [id, [deLucru(o.iteratie).length, deLucru(o.tact).length, deLucru(o.element).length]]
    }))
    expect(gasit).toEqual(NUMAR)
    const total = (k: number) => Object.values(gasit).reduce((s, x) => s + x[k], 0)
    expect([total(0), total(1), total(2) + Object.keys(NUMAR).length]).toEqual([123, 286, 1700])
  })

  // valorile pe care se rulează un algoritm: exemplul lui și contraexemplele
  const cazuri = (alg: Algoritm) => [exemplul(alg), ...(alg.contraexemple ?? []).map((c) => c.valori)]
  for (const alg of BIBLIOTECA) {
    it(`${alg.id}: fiecare pas este într-o singură oprire, fiecare tact într-o singură iterație, iar coborârea și urcarea se întorc la aceeași oprire`, () => {
      for (const intrari of cazuri(alg)) {
        for (const etape of [alg.etape, null]) {
          const { rez, o } = ruleaza(alg.sursa, intrari, etape)
          for (const lista of Object.values(o)) {
            expect(lista[0]).toMatchObject({ de: -1, pana: -1, fel: 'inceput' })
            lista.slice(1).forEach((x, k) => {
              expect(x.de).toBe(lista[k].pana + 1)
              expect(x.pana).toBeGreaterThanOrEqual(x.de)
            })
            expect(lista.at(-1)).toMatchObject({ pana: rez.pasi.length - 1, fel: 'final' })
            expect(lista.filter((x) => x.fel !== 'lucru')).toHaveLength(2)
            for (let k = -1; k < rez.pasi.length; k++) {
              const x = lista[oprireaLa(lista, k)]
              expect(k >= x.de && k <= x.pana, `pasul ${k + 1}`).toBe(true)
            }
          }
          for (const t of o.tact) {
            const it = o.iteratie[oprireaLa(o.iteratie, t.pana)]
            expect(t.de, `tactul ${t.de + 1}-${t.pana + 1}`).toBeGreaterThanOrEqual(it.de)
            // buclele iterației sunt cele din afară ale tactului
            expect(t.bucle.slice(0, 1)).toEqual(it.bucle)
            if (t.fel === 'inceput') continue
            const jos = schimbaNivelul(o, t.pana, 'tact', 'element')
            expect(jos).toBe(t.de)
            expect(schimbaNivelul(o, jos, 'element', 'tact')).toBe(t.pana)
          }
          for (const i of o.iteratie) {
            const jos = schimbaNivelul(o, i.pana, 'iteratie', 'tact')
            expect(o.tact[oprireaLa(o.tact, jos)].de).toBe(i.de)
            expect(schimbaNivelul(o, jos, 'tact', 'iteratie')).toBe(i.pana)
          }
        }
      }
    })
  }

  it('GPP: patru etape la fiecare k, cu linia din afara lor lipită de tactul care urmează', () => {
    const { o } = dinBiblioteca('GPP')
    expect(pasii(o.iteratie)).toEqual(['0-0', '1-24', '25-36', '37-37'])
    expect(pasii(o.tact)).toEqual(['0-0', '1-4', '5-10', '11-14', '15-24', '25-27', '28-31', '32-33', '34-36', '37-37'])
    expect(deLucru(o.tact).map((t) => [t.etapa, unde(t), t.linii.join('-')])).toEqual([
      [0, 'k = 1', '4-5'],
      [1, 'k = 1', '6-7'],
      [2, 'k = 1', '8-9'],
      [3, 'k = 1', '10-12'],
      [0, 'k = 2', '4-5'],
      [1, 'k = 2', '6-7'],
      [2, 'k = 2', '8-9'],
      [3, 'k = 2', '10-12'],
    ])
    // o iterație trece prin toate etapele, deci nu este în niciuna anume
    expect(o.iteratie[1]).toMatchObject({ etapa: null, linii: [3, 12] })
    // un element spune toate buclele în care se află: pasul 17 este a_22 de la k = 1
    expect(o.element[17]).toMatchObject({ de: 16, pana: 16, etapa: 3, linii: [12, 12] })
    expect(unde(o.element[17])).toBe('k = 1, j = 2, i = 2')
  })

  it('MP: normarea de pe linia 1 și 23 de treceri; linia 7, din afara etapelor, rămâne în trecerea ei', () => {
    // etapele fără linia 7: `y ← z; i ← i + 1` nu ține de niciuna
    const { rez, o } = dinBiblioteca('MP', [{ linii: [1, 1] }, { linii: [4, 5] }, { linii: [6, 6] }])
    expect([o.iteratie, o.tact, o.element].map((l) => deLucru(l).length)).toEqual([24, 47, 165])
    expect(o.iteratie[1]).toMatchObject({ etapa: 0, bucle: [], linii: [1, 1] })
    expect(deLucru(o.iteratie).slice(1).map(unde)).toEqual(Array.from({ length: 23 }, (_, k) => `trecerea = ${k + 1}`))
    for (const i of deLucru(o.iteratie).slice(1)) {
      expect(rez.pasi[i.de]).toMatchObject({ linie: 2, adevarat: true })
      expect(rez.pasi[i.pana].linie).toBe(7)
      // ultimul tact al trecerii este etapa liniei 6, cu linia 7 lipită de ea
      const t = o.tact[oprireaLa(o.tact, i.pana)]
      expect(t).toMatchObject({ etapa: 2, linii: [6, 6], pana: i.pana })
    }
    // condiția falsă, cu care se iese din buclă, stă cu pasul final
    expect(o.tact.at(-1)).toMatchObject({ fel: 'final', de: rez.pasi.length - 2, etapa: null, bucle: [] })
    expect(rez.pasi.at(-2)).toMatchObject({ linie: 2, adevarat: false })
  })

  it('QR: o etapă fără nicio coloană de schimbat este tot un tact, cu bucla goală', () => {
    const { rez, o } = dinBiblioteca('QR')
    const [gol] = o.tact.filter((t) => t.etapa === 2 && t.bucle[0].valoare === 2)
    expect(rez.pasi.slice(gol.de, gol.pana + 1).map((p) => p.fel)).toEqual(['gol'])
    expect(unde(gol)).toBe('k = 2')
  })

  it('KACZMARZ: o etapă dintr-o buclă interioară este câte un tact la fiecare valoare a ei', () => {
    const { o } = dinBiblioteca('KACZMARZ')
    const linia5 = deLucru(o.tact).filter((t) => t.linii[0] === 5)
    expect(linia5.slice(0, 3).map(unde)).toEqual(['trecerea = 1, i = 1', 'trecerea = 1, i = 2', 'trecerea = 2, i = 1'])
  })

  it('G ca pseudocod propriu, fără etape: aceleași patru tacte, câte o instrucțiune din corpul buclei exterioare', () => {
    const cu = dinBiblioteca('G')
    const fara = dinBiblioteca('G', null)
    expect(deLucru(fara.o.tact)).toHaveLength(4)
    expect(pasii(fara.o.tact)).toEqual(pasii(cu.o.tact))
    expect(fara.o.tact.every((t) => t.etapa === null)).toBe(true)
  })
})

describe('opririle pe forme de program pe care exemplele bibliotecii nu le au', () => {
  it('o etapă care continuă după buclă nu unește ultima trecere cu ce urmează', () => {
    const { o } = ruleaza('s ← 0\npentru i = 1 : 2\n    s ← s + x_i\ns ← s / 2', { x: [1, 5] }, [{ linii: [1, 1] }, { linii: [3, 4] }])
    expect(pasii(o.iteratie)).toEqual(['0-0', '1-1', '2-3', '4-5', '6-6', '7-7'])
    expect(pasii(o.tact)).toEqual(pasii(o.iteratie))
  })

  it('ieșirea din bucla exterioară nu este munca etapei în care stă antetul ei', () => {
    const { o } = ruleaza('k ← 1\ncât timp k < 3\n    k ← k + 1\nx_k ← 0', { x: [1, 2, 3] }, [{ linii: [1, 3] }, { linii: [4, 4] }])
    // pasul 6 este condiția falsă: stă cu linia 4, nu singur
    expect(pasii(o.iteratie)).toEqual(['0-0', '1-1', '2-3', '4-5', '6-7', '8-8'])
    expect(o.iteratie[4]).toMatchObject({ etapa: 1, bucle: [], linii: [4, 4] })
  })

  it('o buclă exterioară cu intervalul gol nu este o iterație: pasul ei stă cu ce urmează', () => {
    const { rez, o } = ruleaza('pentru i = 2 : 1\n    x_i ← 0\nx_1 ← 5', { x: [1, 2] })
    expect(rez.pasi[0].fel).toBe('gol')
    expect(pasii(o.iteratie)).toEqual(['0-0', '1-2', '3-3'])
    expect(o.tact[1]).toMatchObject({ bucle: [], linii: [3, 3] })
  })

  it('o trecere fără nicio etapă este ea însăși un tact, cu bucla și liniile ei', () => {
    const { o } = ruleaza('s ← 0\npentru i = 1 : 2\n    x_i ← 0\npentru i = 1 : 2\n    s ← s + y_i', { x: [1, 2], y: [3, 4] }, [{ linii: [5, 5] }])
    expect(pasii(o.tact)).toEqual(['0-0', '1-3', '4-5', '6-7', '8-9', '10-10'])
    // linia 1 este lipită de prima trecere, nu face parte din ea
    expect(o.tact[1]).toMatchObject({ etapa: null, linii: [2, 3] })
    expect(unde(o.tact[1])).toBe('i = 1')
  })

  it('buclele dintr-un `dacă` de pe primul nivel sunt tot bucle exterioare, iar condiția stă cu ce hotărăște', () => {
    const sursa = 'dacă a > 0 atunci\n    pentru i = 1 : 2\n        x_i ← a\naltfel\n    x_1 ← 0'
    const da = ruleaza(sursa, { x: [1, 2], a: 5 })
    expect(pasii(da.o.iteratie)).toEqual(['0-0', '1-3', '4-5', '6-6'])
    expect(deLucru(da.o.tact).map(unde)).toEqual(['i = 1', 'i = 2'])
    const nu = ruleaza(sursa, { x: [1, 2], a: -5 })
    expect(pasii(nu.o.tact)).toEqual(['0-0', '1-2', '3-3'])
  })

  it('numărul trecerii unui `cât timp` interior reîncepe de la 1 la fiecare trecere a celei exterioare', () => {
    const { rez, o } = ruleaza('pentru i = 1 : 2\n    k ← 0\n    cât timp k < 2\n        k ← k + 1', { x: [1] })
    const adaugari = o.element.filter((e) => rez.pasi[e.de]?.linie === 4)
    expect(adaugari.map(unde)).toEqual(['i = 1, trecerea = 1', 'i = 1, trecerea = 2', 'i = 2, trecerea = 1', 'i = 2, trecerea = 2'])
    // condiția falsă nu mai este în bucla interioară
    expect(o.element.filter((e) => rez.pasi[e.de]?.adevarat === false).map(unde)).toEqual(['i = 1', 'i = 2'])
  })

  it('forma scurtă a unei bucle, scrisă în arbore ca buclă pe aceeași linie, are aceleași opriri', () => {
    const program = parseaza('x_i ← 2 x_i, i = 1 : 2\npentru k = 1 : 2\n    x_i ← x_i + k, i = 1 : 2')
    const desfa = (s: Instr): Instr =>
      s.tip === 'pentru' ? { ...s, corp: s.corp.map(desfa) } : s.tip === 'atrib' && s.bucla ? { tip: 'pentru', linie: s.linie, ...s.bucla, corp: [{ ...s, bucla: undefined }] } : s
    const desfacut: Program = { instr: program.instr.map(desfa) }
    const liniile = (p: Program) => opriri(p, urma(p, { x: [1, 2] }), null).tact.map((t) => [t.linii, t.bucle])
    expect(liniile(program)).toHaveLength(5)
    expect(liniile(desfacut)).toEqual(liniile(program))
  })

  it('o rulare oprită cu eroare are linia greșelii la pasul final', () => {
    const { o } = ruleaza('pentru i = 1 : 2\n    x_i ← 1 / x_i', { x: [1, 0] })
    for (const nivel of ['iteratie', 'tact', 'element'] as Nivel[]) expect(o[nivel].at(-1)).toMatchObject({ fel: 'final', linii: [2, 2] })
  })
})

describe('trecerea de la un nivel la altul', () => {
  const { o } = dinBiblioteca('GPP')

  it('de la tactul 2 al lui GPP, coborârea merge la primul lui pas, iar urcarea înapoi la ultimul', () => {
    expect(schimbaNivelul(o, 9, 'tact', 'element')).toBe(4)
    expect(schimbaNivelul(o, 4, 'element', 'tact')).toBe(9)
    // și din mijlocul tactului se urcă tot la sfârșitul lui
    expect(schimbaNivelul(o, 6, 'element', 'tact')).toBe(9)
    // de la o iterație se coboară la sfârșitul primului ei tact
    expect(schimbaNivelul(o, 35, 'iteratie', 'tact')).toBe(26)
    expect(schimbaNivelul(o, 26, 'tact', 'iteratie')).toBe(35)
    // același nivel: aceeași oprire
    expect(schimbaNivelul(o, 9, 'tact', 'tact')).toBe(9)
  })

  it('începutul rămâne început, iar la element este primul pas al urmei', () => {
    expect(schimbaNivelul(o, -1, 'iteratie', 'tact')).toBe(-1)
    expect(schimbaNivelul(o, -1, 'tact', 'iteratie')).toBe(-1)
    expect(schimbaNivelul(o, -1, 'tact', 'element')).toBe(0)
  })

  it('o metodă iterativă pornește pe iterație, una directă și pseudocodul propriu pe tact', () => {
    expect(nivelDePornire(algoritm('MP')!)).toBe('iteratie')
    expect(nivelDePornire(algoritm('GPP')!)).toBe('tact')
    expect(nivelDePornire(null)).toBe('tact')
  })
})

describe('ce s-a întâmplat într-o oprire', () => {
  const scrise = (p: ReturnType<typeof pasMare>) => p.scrieri.map((w) => `${w.nume}(${w.i}${w.j === undefined ? '' : `, ${w.j}`}): ${w.vechi} -> ${w.nou}`)

  for (const alg of BIBLIOTECA) {
    it(`${alg.id}: scrierile unei opriri duc starea dinaintea ei în cea de după, iar flopii se adună`, () => {
      const { rez, o } = dinBiblioteca(alg.id)
      for (const lista of Object.values(o)) {
        expect(lista.reduce((s, x) => s + pasMare(rez, x).flopi, 0)).toBe(rez.flopi)
        for (const x of lista.slice(1)) {
          const p = pasMare(rez, x)
          const inainte = inainteDe(rez, x)
          const dupa = stareLa(rez, x.pana)
          const chei = p.scrieri.map((w) => `${w.nume}:${w.i}:${w.j}`)
          expect(new Set(chei).size).toBe(chei.length)
          for (const w of p.scrieri) {
            const loc = `pașii ${x.de + 1}-${x.pana + 1}, ${w.nume}(${w.i}, ${w.j})`
            expect(citeste(dupa[w.nume], w.i, w.j), loc).toBe(w.nou)
            if (aceeasiForma(inainte[w.nume], dupa[w.nume])) expect(citeste(inainte[w.nume], w.i, w.j), loc).toBe(w.vechi)
            expect(p.celule.find((c) => c.nume === w.nume && c.i === w.i && c.j === w.j)?.rol, loc).toBe('scris')
          }
          // nicio celulă schimbată nu lipsește
          for (const [nume, t] of Object.entries(dupa)) {
            if (!aceeasiForma(inainte[nume], t)) continue
            for (const w of p.scrieri) if (w.nume === nume) inainte[nume].d[(w.i - 1) * (t.tip === 'matrice' ? t.n : 1) + (w.j ?? 1) - 1] = w.nou
            expect(inainte[nume], `pașii ${x.de + 1}-${x.pana + 1}, ${nume}`).toEqual(t)
          }
        }
      }
    })
  }

  it('GPP, tactul 4: submatricea scrisă o dată, cu flopii lui, nu cu cei de la început', () => {
    const { rez, o } = dinBiblioteca('GPP')
    const p = pasMare(rez, o.tact[4])
    expect(p.flopi).toBe(8)
    expect(rez.pasi[o.tact[4].pana].flopi).toBe(10)
    expect(scrise(p)).toEqual(['A(2, 2): 2 -> 2', 'A(3, 2): 1 -> 1', 'A(2, 3): 0 -> -0.5', 'A(3, 3): 1 -> 0.995'])
    expect(p.scalari.k).toBe(1)
    // cei doi multiplicatori și linia pivotului sunt doar citite
    expect(p.celule.filter((c) => c.rol !== 'scris').map((c) => [c.i, c.j]).sort()).toEqual([[1, 2], [1, 3], [2, 1], [3, 1]])
    expect(p.felPas).toBeUndefined()
  })

  it('GPP, tactul 2: o interschimbare scrie cele două linii; când pivotul este deja pe loc, linia rămâne cum era', () => {
    const { rez, o } = dinBiblioteca('GPP')
    expect(scrise(pasMare(rez, o.tact[2]))).toEqual([
      'A(1, 1): 0.01 -> 2',
      'A(3, 1): 2 -> 0.01',
      'A(1, 2): 1 -> 0',
      'A(3, 2): 0 -> 1',
      'A(1, 3): 1 -> 1',
      'A(3, 3): 1 -> 1',
    ])
    expect(scrise(pasMare(rez, o.tact[6]))).toEqual(['A(2, 2): 2 -> 2', 'A(2, 3): -0.5 -> -0.5'])
  })

  it('o celulă scrisă și apoi citită rămâne scrisă, iar de două ori scrisă apare o dată, cu prima valoare veche', () => {
    const { rez, o } = ruleaza('pentru i = 1 : 1\n    x_1 ← 2 x_1\n    x_1 ← x_1 + 1\n    s ← x_1', { x: [5] })
    const p = pasMare(rez, o.iteratie[1])
    expect(p.celule).toMatchObject([{ nume: 'x', i: 1, rol: 'scris' }])
    expect(scrise(p)).toEqual(['x(1): 5 -> 11'])
  })

  it('felul pasului apare doar când în oprire lucrează unul singur: anteturile și condițiile nu lucrează', () => {
    const { rez, o } = dinBiblioteca('GPP')
    // tactul 7: antetul lui i și împărțirea
    expect(pasMare(rez, o.tact[7]).felPas).toBe('atrib')
    expect(pasMare(rez, o.element[5]).felPas).toBeUndefined()
    expect(pasMare(rez, o.tact[2]).felPas).toBeUndefined()
  })

  it('un tablou refăcut întreg are toate celulele scrise, cu valorile dinaintea opririi; unul creat acum nu are o valoare veche', () => {
    const sursa = 'pentru i = 1 : 2\n    fie z[2]\n    z_i ← i'
    const { rez, o } = ruleaza(sursa, { x: [1, 2] })
    // la prima trecere z apare: din el s-a scris doar z_1, după creare
    expect(scrise(pasMare(rez, o.iteratie[1]))).toEqual(['z(1): 0 -> 1'])
    expect(pasMare(rez, o.iteratie[1]).celule.filter((c) => c.rol === 'scris')).toHaveLength(2)
    expect(scrise(pasMare(rez, o.iteratie[2]))).toEqual(['z(1): 1 -> 0', 'z(2): 0 -> 2'])
  })

  it('un tablou refăcut cu altă formă ia locul celui vechi, cu tot cu celulele lui', () => {
    const { rez, o } = ruleaza('pentru i = 1 : 1\n    fie z[3]\n    z_3 ← 7\n    fie z[2]\n    z_1 ← 4', { x: [1, 2] })
    const p = pasMare(rez, o.iteratie[1])
    expect(scrise(p)).toEqual(['z(1): 0 -> 4'])
    expect(p.celule.map((c) => c.i)).toEqual([1, 2])
  })

  it('la început nu s-a întâmplat nimic', () => {
    const { rez, o } = dinBiblioteca('GPP')
    expect(pasMare(rez, o.tact[0])).toEqual({ oprire: o.tact[0], celule: [], scrieri: [], flopi: 0, scalari: {} })
  })
})

describe('starea dinaintea primului pas', () => {
  for (const alg of BIBLIOTECA) {
    it(`${alg.id}: tablourile sunt chiar cele de intrare`, () => {
      const intrari = exemplul(alg)
      const { rez } = dinBiblioteca(alg.id)
      const date = Object.entries(intrari).flatMap(([nume, v]) => (typeof v === 'number' ? [] : [[nume, Array.isArray(v[0]) ? matriceDin(v as number[][]) : vectorDin(v as number[])]]))
      expect(stareInitiala(rez)).toEqual(Object.fromEntries(date))
    })
  }

  it('LTRIS creează x la primul pas, iar MP schimbă deja y: niciunul nu se vede la început', () => {
    const ltris = dinBiblioteca('LTRIS').rez
    expect(stareLa(ltris, 0).x).toBeDefined()
    expect(stareInitiala(ltris).x).toBeUndefined()
    const MP = algoritm('MP')!
    const mp = ruleaza(MP.sursa, { ...exemplul(MP), y: [3, 0, 4, 0] }).rez
    expect(stareLa(mp, 0).y.d).toEqual([0.6, 0, 0.8, 0])
    expect(stareInitiala(mp).y.d).toEqual([3, 0, 4, 0])
  })

  it('un tablou de intrare înlocuit la primul pas se vede cum a fost scris, iar urma rămâne neschimbată', () => {
    const { rez } = ruleaza('A ← A(1:1, 1:2)\nA ← 2 A', { A: [[1, 2], [3, 4]] })
    const A = stareInitiala(rez).A
    expect(A.tip === 'matrice' && linii(A)).toEqual([[1, 2], [3, 4]])
    A.d[0] = 99
    expect(stareInitiala(rez).A.d[0]).toBe(1)
  })
})

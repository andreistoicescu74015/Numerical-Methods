// @vitest-environment jsdom
// Relațiile dintre algoritmi: scrise o singură dată, în fișa care vorbește despre celălalt, se văd din
// amândouă părțile, iar intrările celuilalt se iau din cele de aici și când se numesc altfel. Biblioteca de
// probă are relațiile în forma nouă la toți algoritmii, deci dă aceleași perechi și aceleași serii de cost
// oricâte fișe sunt încă în forma veche.
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { BIBLIOTECA, algoritm, type Algoritm } from '../src/biblioteca'
import { dinFisa } from '../src/biblioteca/deduse'
import type { Fisa, Legatura } from '../src/biblioteca/fisa'
import { compatibili, diferenta, ruleazaPe } from '../src/comparatie'
import { Comparatie } from '../src/componente/Comparatie'
import { CostPeN } from '../src/componente/CostPeN'
import { DIMENSIUNI, costuriPeN, perecheCost } from '../src/costuri'
import type { Intrari } from '../src/motor/interpretor'
import { natura } from '../src/natura'
import { Preferinte } from '../src/preferinte'
import { baza, leaga, relatii } from '../src/relatii'

// panoul își citește rudele din bibliotecă: un test i le dă pe cele de probă
vi.mock('../src/relatii', async (original) => {
  const m = await original<typeof import('../src/relatii')>()
  return { ...m, relatii: vi.fn(m.relatii) }
})

const FISA = algoritm('GPP')!.fisa!
const exemplu = (a: Algoritm) => Object.fromEntries(a.intrari.map((i) => [i.nume, i.exemplu]))
const definitii = (v: Intrari) =>
  Object.entries(v).map(([nume, x]) =>
    typeof x === 'number' ? { nume, tip: 'scalar' as const, text: String(x) } : Array.isArray(x[0]) ? { nume, tip: 'matrice' as const, text: (x as number[][]).map((l) => l.join(' ')).join('\n') } : { nume, tip: 'vector' as const, text: x.join(' ') },
  )

const T = { ro: 'text', en: 'text' }
const legatura = (cu: string, fel: Legatura['fel'], alte: Partial<Legatura> = {}): Legatura => ({ cu, fel, schimbare: T, ...alte })
// algoritmul cu relațiile scrise ca într-o fișă, la problema lui
const cu = (a: Algoritm, ...legaturi: Legatura[]): Algoritm => ({ ...a, perechi: undefined, perecheCost: undefined, fisa: { ...FISA, id: a.id, problema: a.fisa!.problema, legaturi } })

// Fiecare relație a bibliotecii, scrisă o singură dată, de varianta care vorbește despre bază.
const SCRISE: Record<string, Legatura[]> = {
  UTRIS: [legatura('LTRIS', 'oglinda')],
  UTRISb: [legatura('UTRIS', 'structura')],
  Gb: [legatura('G', 'structura'), legatura('GPP', 'metoda')],
  GPP: [legatura('G', 'metoda')],
  GPPb: [legatura('GPP', 'structura'), legatura('Gb', 'metoda')],
  LU: [legatura('G', 'metoda'), legatura('GPP', 'metoda')],
  CHOL: [legatura('G', 'metoda'), legatura('LU', 'metoda')],
  QR: [legatura('G', 'metoda'), legatura('GPP', 'metoda')],
  S_GPP: [legatura('S_G', 'metoda')],
  JACOBI: [legatura('S_GPP', 'metoda')],
  GS: [legatura('JACOBI', 'metoda'), legatura('S_GPP', 'metoda')],
  KACZMARZ: [legatura('GS', 'metoda'), legatura('JACOBI', 'metoda'), legatura('S_GPP', 'metoda')],
  MPI: [legatura('MP', 'metoda')],
}
const IDS = ['LTRIS', 'UTRIS', 'UTRISb', 'G', 'Gb', 'GPP', 'GPPb', 'LU', 'CHOL', 'S_G', 'S_GPP', 'JACOBI', 'GS', 'KACZMARZ', 'QR', 'MP', 'MPI']
const PROBA = IDS.map((id) => cu(algoritm(id)!, ...(SCRISE[id] ?? [])))
const deProba = leaga(PROBA)
const idurile = (l: { alg: Algoritm }[]) => l.map((r) => r.alg.id)

// Cholesky pe o matrice tridiagonală, cu matricea numită T, și sistemul cu I + uvᵀ, unde matricea nu este o intrare
const varianta = (id: string, baza: string, alte: Partial<Algoritm>, l: Legatura) => cu({ ...algoritm(baza)!, id, ...alte }, l)
const CHOL_T = varianta(
  'CHOL_T',
  'CHOL',
  {
    sursa: `L peste T
t_11 ← l_11 = √t_11
t_21 ← l_21 = t_21 / l_11
pentru k = 2 : n
    t_kk ← l_kk = √(t_kk - l_{k,k-1}^2)
    dacă k < n atunci
        t_{k+1,k} ← l_{k+1,k} = t_{k+1,k} / l_kk`,
    intrari: [{ ...algoritm('CHOL')!.intrari[0], nume: 'T' }],
    iesiri: ['T'],
    matriceRezultat: 'L',
  },
  legatura('CHOL', 'structura', { intrari: { T: 'A' } }),
)
const CHOL = { ...cu(algoritm('CHOL')!), matriceRezultat: 'L' }
const S_UV = varianta(
  'S_UVT',
  'S_GPP',
  {
    sursa: `fie x[n]
α ← (v^T b) / (1 + v^T u)
pentru i = 1 : n
    x_i ← b_i - α u_i`,
    intrari: ['u', 'v', 'b'].map((nume) => ({ nume, tip: 'vector' as const, exemplu: [1, 2], descriere: T })),
    iesiri: ['x'],
  },
  legatura('S_GPP', 'structura', { intrari: (v) => ({ A: (v.u as number[]).map((x, i) => (v.v as number[]).map((y, j) => x * y + (i === j ? 1 : 0))), b: v.b }) }),
)
const S_GPP = cu(algoritm('S_GPP')!)
const cuVariante = leaga([CHOL, S_GPP, CHOL_T, S_UV])
const TRID = [[4, 2, 0, 0], [2, 10, -6, 0], [0, -6, 5, 3], [0, 0, 3, 13]]

describe('relațiile unui algoritm', () => {
  it('fiecare relație scrisă o singură dată se vede din amândouă părțile, cu felul ei', () => {
    let numar = 0
    for (const [id, legaturi] of Object.entries(SCRISE))
      for (const l of legaturi) {
        expect(deProba(id).filter((r) => r.alg.id === l.cu).map((r) => [r.fel, r.inversa]), `${id} spre ${l.cu}`).toEqual([[l.fel, false]])
        expect(deProba(l.cu).filter((r) => r.alg.id === id).map((r) => [r.fel, r.inversa]), `${l.cu} spre ${id}`).toEqual([[l.fel, true]])
        numar++
      }
    expect(numar).toBe(21)
    expect(IDS.reduce((s, id) => s + deProba(id).length, 0)).toBe(2 * numar)
    expect(deProba('NICIUNUL')).toEqual([])
  })

  it('cele scrise de algoritm vin primele, apoi ale celorlalți: întâi cine merge pe intrările de aici', () => {
    expect(idurile(deProba('GPPb'))).toEqual(['GPP', 'Gb'])
    // Gb cere și lățimile benzii, deci vine la urmă, deși în catalog este primul după G
    expect(idurile(deProba('G'))).toEqual(['GPP', 'LU', 'CHOL', 'QR', 'Gb'])
    // o variantă care își numește altfel matricea vine după cei cu același nume
    const H = varianta('G_H', 'G', { intrari: [{ ...algoritm('G')!.intrari[0], nume: 'H' }] }, legatura('G', 'structura', { intrari: { H: 'A' } }))
    expect(idurile(leaga([PROBA.find((a) => a.id === 'G')!, H, PROBA.find((a) => a.id === 'Gb')!, PROBA.find((a) => a.id === 'LU')!])('G'))).toEqual(['LU', 'G_H', 'Gb'])
  })

  it('prima este cea mai apropiată rudă: aceeași problemă, rezolvată în același fel, oricine ar fi scris relația', () => {
    // GS vorbește despre JACOBI, iar JACOBI doar despre S_GPP, metoda directă
    expect(idurile(deProba('JACOBI'))).toEqual(['GS', 'KACZMARZ', 'S_GPP'])
    expect(idurile(deProba('S_GPP'))).toEqual(['S_G', 'JACOBI', 'GS', 'KACZMARZ'])
    // o relație 'continua' nu este între algoritmi pentru aceeași problemă
    const X = cu({ ...algoritm('CHOL')!, id: 'X' }, legatura('CHOL', 'continua'), legatura('S_GPP', 'metoda'))
    expect(idurile(leaga([CHOL, S_GPP, X])('X'))).toEqual(['S_GPP', 'CHOL'])
  })

  it('comparația fiecărui algoritm se deschide cu aceeași rudă, oricâte fișe sunt încă în forma veche', () => {
    const PRIMA = { LTRIS: 'UTRIS', UTRIS: 'LTRIS', UTRISb: 'UTRIS', G: 'GPP', Gb: 'G', GPP: 'G', GPPb: 'GPP', LU: 'G', CHOL: 'G', S_G: 'S_GPP', S_GPP: 'S_G', JACOBI: 'GS', GS: 'JACOBI', KACZMARZ: 'GS', QR: 'G', MP: 'MPI', MPI: 'MP' }
    const prima = (rude: typeof relatii) => Object.fromEntries(IDS.map((id) => [id, rude(id)[0].alg.id]))
    expect(prima(deProba)).toEqual(PRIMA)
    // LTRIS nu poate lua intrările lui UTRIS (o matrice U), deci un algoritm nou care primește L și vorbește despre LTRIS
    // stă înaintea lui: doar biblioteca de probă îi hotărăște prima rudă
    expect({ ...prima(relatii), LTRIS: PRIMA.LTRIS }).toEqual(PRIMA)
  })

  it('perechile scrise de mână în forma veche rămân cum sunt, pe partea care le scrie', () => {
    for (const a of BIBLIOTECA) if (!a.fisa) expect(idurile(relatii(a.id).filter((r) => !r.inversa)), a.id).toEqual(a.perechi ?? [])
  })

  it('o pereche scrisă de o formă veche se vede și din fișa celuilalt, care nu o scrie: GPP are pe LU și pe QR', () => {
    const VECHI = ['G', 'Gb', 'LU', 'QR'].map((id): Algoritm => ({ ...algoritm(id)!, fisa: undefined, perechi: ['GPP'], perecheCost: undefined }))
    const lista = leaga([PROBA.find((a) => a.id === 'GPP')!, ...VECHI])
    // G este scris în fișa lui GPP; ceilalți vin din perechile lor, la urmă cine mai cere lățimile benzii
    expect(lista('GPP').map((r) => [r.alg.id, r.inversa])).toEqual([['G', false], ['LU', true], ['QR', true], ['Gb', true]])
    // între două forme vechi nu se întoarce nimic: fiecare și-a scris perechile
    expect(idurile(lista('LU'))).toEqual(['GPP'])
  })

  it('intrările celuilalt se iau după corespondența de nume, din amândouă părțile', () => {
    const [spreBaza] = cuVariante('CHOL_T')
    expect(spreBaza.intrari({ T: TRID })).toEqual({ A: TRID })
    expect([spreBaza.numeAici('A'), spreBaza.aceleasiNume]).toEqual(['T', false])
    const [spreVarianta] = cuVariante('CHOL')
    expect(spreVarianta.intrari({ A: TRID })).toEqual({ T: TRID })
    expect([spreVarianta.numeAici('T'), spreVarianta.aceleasiNume]).toEqual(['A', false])
    // lipsa unei intrări, alt tip sau o matrice care nu este pătrată: celălalt nu poate rula
    expect(spreBaza.intrari({ A: TRID })).toBeNull()
    expect(spreBaza.intrari({ T: [1, 2] })).toBeNull()
    expect(spreBaza.intrari({ T: [[1, 2, 3], [4, 5, 6]] })).toBeNull()
  })

  it('o funcție dă intrările bazei din cele ale variantei, nu și invers', () => {
    expect(cuVariante('S_UVT')[0].intrari({ u: [1, 2], v: [3, 4], b: [5, 6] })).toEqual({ A: [[4, 4], [6, 9]], b: [5, 6] })
    const invers = cuVariante('S_GPP').find((r) => r.alg === S_UV)!
    expect(invers.inversa).toBe(true)
    expect(invers.intrari({ A: [[4, 4], [6, 9]], b: [5, 6] })).toBeNull()
    // nici când varianta are o intrare cu același nume: A de aici este matricea, A de acolo doar un factor al ei
    const DUBLU = varianta('DUBLU', 'CHOL', {}, legatura('CHOL', 'structura', { intrari: (v) => ({ A: (v.A as number[][]).map((l) => l.map((x) => 2 * x)) }) }))
    const [spreCHOL, spreDUBLU] = [leaga([CHOL, DUBLU])('DUBLU')[0], leaga([CHOL, DUBLU])('CHOL')[0]]
    expect(spreCHOL.intrari({ A: [[1, 0], [0, 1]] })).toEqual({ A: [[2, 0], [0, 2]] })
    expect(spreDUBLU.intrari({ A: [[1, 0], [0, 1]] })).toBeNull()
  })
})

describe('baza unei variante', () => {
  const bazaDeProba = (a: Algoritm, v: Intrari, rude = cuVariante) => baza(a, v, rude(a.id))

  it('este algoritmul din relația "structura" scrisă de variantă, cu intrările numite cum le cere el', () => {
    expect(bazaDeProba(CHOL_T, { T: TRID })).toEqual({ alg: CHOL, intrari: { A: TRID } })
    // la A = I + uvᵀ matricea bazei nu este o intrare a variantei
    expect(bazaDeProba(S_UV, { u: [1, 2], v: [3, 4], b: [5, 6] })).toEqual({ alg: S_GPP, intrari: { A: [[4, 4], [6, 9]], b: [5, 6] } })
    // din intrări care nu au forma cerută baza se știe, intrările ei nu
    expect(bazaDeProba(CHOL_T, { T: [1, 2] })).toEqual({ alg: CHOL, intrari: null })
  })

  it('este prima dintre relațiile "structura", oriunde ar fi ea între celelalte', () => {
    const X = cu({ ...algoritm('CHOL')!, id: 'CHOL_X' }, legatura('S_GPP', 'metoda'), legatura('CHOL', 'structura'), legatura('CHOL_T', 'structura'))
    expect(bazaDeProba(X, { A: TRID }, leaga([CHOL, CHOL_T, S_GPP, X]))!.alg).toBe(CHOL)
    // și când rudele îl au întâi pe celălalt, pentru că baza este iterativă, iar varianta nu
    const ITER = { ...CHOL, fel: 'iterativ' as const }
    expect(idurile(leaga([ITER, CHOL_T, S_GPP, X])('CHOL_X'))).toEqual(['S_GPP', 'CHOL_T', 'CHOL'])
    expect(bazaDeProba(X, { A: TRID }, leaga([ITER, CHOL_T, S_GPP, X]))!.alg).toBe(ITER)
  })

  it('lipsește la un algoritm care nu este o variantă, și când altul este varianta lui', () => {
    expect(idurile(cuVariante('CHOL'))).toEqual(['CHOL_T'])
    expect(bazaDeProba(CHOL, { A: TRID })).toBeNull()
    expect(baza(algoritm('QR')!, exemplu(algoritm('QR')!))).toBeNull()
  })

  it('o formă veche o spune prin "varianta", cu numele care diferă', () => {
    const veche: Algoritm = { ...algoritm('Gb')!, fisa: undefined, varianta: { baza: 'G', numeInBaza: { H: 'A' } } }
    expect(baza(veche, { H: TRID, r: 1, q: 1 }, [])).toEqual({ alg: algoritm('G'), intrari: { A: TRID } })
  })

  it('variantele pe bandă ale bibliotecii au baza lor, în oricare dintre cele două forme', () => {
    for (const [id, cu] of [['UTRISb', 'UTRIS'], ['Gb', 'G'], ['GPPb', 'GPP']]) {
      const v = exemplu(algoritm(id)!)
      expect(baza(algoritm(id)!, v), id).toEqual({ alg: algoritm(cu), intrari: Object.fromEntries(algoritm(cu)!.intrari.map((i) => [i.nume, v[i.nume]])) })
    }
  })
})

describe('comparația când numele intrărilor diferă', () => {
  it('varianta și baza ei se compară în amândouă sensurile, cu diferența dintre rezultate', () => {
    for (const [de, la, v] of [[CHOL_T, CHOL, { T: TRID }], [CHOL, CHOL_T, { A: TRID }]] as [Algoritm, Algoritm, Intrari][]) {
      const [r] = compatibili(de.id, definitii(v), cuVariante(de.id))
      expect(r.alg, de.id).toBe(la)
      const [aici, acolo] = [ruleazaPe(de, v, 0), ruleazaPe(r.alg, r.intrari(v)!, 0)]
      // sub diagonală CHOL dă zerouri, pe care varianta nu le scrie: tabloul este același
      expect(diferenta(aici, acolo, r.numeAici), de.id).toEqual({ nume: de.iesiri[0], valoare: 0 })
      expect([aici.rez.flopi, acolo.rez.flopi].sort((a, b) => a - b)).toEqual([9, 26])
    }
  })

  it('o variantă a cărei ipoteză nu ține pe matricea de aici nu se compară cu baza', () => {
    // [1 2; 2 1] este simetrică, dar nu pozitiv definită
    expect(idurile(compatibili('CHOL', definitii({ A: [[1, 2], [2, 1]] }), cuVariante('CHOL')))).not.toContain('CHOL_T')
    // baza unei variante rămâne: ea merge pe orice matrice
    expect(idurile(compatibili('CHOL_T', definitii({ T: [[1, 2], [2, 1]] }), cuVariante('CHOL_T')))[0]).toBe('CHOL')
  })

  it('o relație scrisă ajunge pentru comparație și fără un rezultat cu același nume, în afară de "continua"', () => {
    const deFel = (fel: Legatura['fel']) => {
      const Z = varianta('CHOL_Z', 'CHOL', { iesiri: ['Z'] }, legatura('CHOL', fel))
      return idurile(compatibili('CHOL', definitii({ A: [[4, 2], [2, 3]] }), leaga([CHOL, Z])('CHOL')))
    }
    expect(deFel('metoda')[0]).toBe('CHOL_Z')
    expect(deFel('continua')).not.toContain('CHOL_Z')
  })

  it('matricea bazei se calculează când nu este o intrare: I + uvᵀ', () => {
    const v = { u: [1, 2, 0], v: [3, 0, 1], b: [5, 6, 7] }
    const [r] = compatibili('S_UVT', definitii(v), cuVariante('S_UVT'))
    expect(r.alg.id).toBe('S_GPP')
    const dif = diferenta(ruleazaPe(S_UV, v, 0), ruleazaPe(r.alg, r.intrari(v)!, 0), r.numeAici)
    expect(dif).toEqual({ nume: 'x', valoare: expect.closeTo(0, 12) })
  })
})

describe('panoul de comparație, când numele intrărilor diferă', () => {
  const montate: (() => Promise<void>)[] = []
  afterEach(async () => {
    vi.mocked(relatii).mockRestore()
    for (const scoate of montate.splice(0)) await scoate()
  })
  const panou = async (alg: Algoritm, v: Intrari, treceri: { onTreci: (id: string) => void; onTreciCu?: (a: { id: string; intrari: Intrari }) => void }) => {
    ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
    vi.mocked(relatii).mockImplementation(cuVariante)
    const gazda = document.createElement('div')
    const radacina = createRoot(gazda)
    await act(async () => radacina.render(createElement(Preferinte, null, createElement(Comparatie, { alg, rez: ruleazaPe(alg, v, 0).rez, intrari: v, cifre: 0, definitii: definitii(v), ...treceri }))))
    montate.push(async () => act(async () => radacina.unmount()))
    return gazda
  }

  it('rulează baza pe matricea variantei și trece la ea cu intrările numite cum le cere ea', async () => {
    const [onTreci, onTreciCu] = [vi.fn(), vi.fn()]
    const gazda = await panou(CHOL_T, { T: TRID }, { onTreci, onTreciCu })
    expect(gazda.querySelector('select')!.value).toBe('CHOL')
    expect([...gazda.querySelectorAll('tbody tr')][1].textContent).toContain('9 flopi26 de flopi')
    expect(gazda.textContent).toContain('Cea mai mare diferență dintre cele două rezultate T: 0.')
    await act(async () => gazda.querySelector('button')!.click())
    expect(onTreciCu.mock.calls).toEqual([[{ id: 'CHOL', intrari: { A: TRID } }]])
    expect(onTreci).not.toHaveBeenCalled()
  })

  it('nu promite trecerea "cu aceleași intrări" cât timp pagina nu poate duce intrările cu alt nume', async () => {
    const onTreci = vi.fn()
    expect((await panou(CHOL_T, { T: TRID }, { onTreci })).querySelector('button')).toBeNull()
    // cu aceleași nume, trecerea rămâne cea de până acum, spre algoritmul ales în listă
    const gazda = await panou(algoritm('S_G')!, exemplu(algoritm('S_G')!), { onTreci })
    await act(async () => gazda.querySelector('button')!.click())
    expect(onTreci.mock.calls).toEqual([[gazda.querySelector('select')!.value]])
  })
})

describe('a doua serie de cost, din relații', () => {
  it('este prima rudă despre care vorbește fișa și care numără alți flopi: cele cinci perechi scrise de mână', () => {
    const serii = PROBA.flatMap((a) => {
      const r = perecheCost(a, deProba(a.id))
      return r ? [[a.id, r.alg.id]] : []
    })
    expect(Object.fromEntries(serii)).toEqual({ UTRISb: 'UTRIS', Gb: 'G', GPPb: 'GPP', CHOL: 'G', QR: 'G' })
  })

  it('perechea ia intrările algoritmului și când le numește altfel', () => {
    // substituția înapoi pe o matrice superior bidiagonală, numită C
    const UTRIS = cu(algoritm('UTRIS')!)
    const BIDIAG = varianta(
      'BIDIAG',
      'UTRIS',
      {
        sursa: `x ← b
pentru i = n : -1 : 1
    dacă i < n atunci
        x_i ← x_i - c_{i,i+1} x_{i+1}
    x_i ← x_i / c_ii`,
        intrari: [{ ...UTRIS.intrari[0], nume: 'C', aleator: 'bidiagonalaSup' }, { ...UTRIS.intrari[1], dimensiune: ['C', 'linii'] }],
        estimare: (x) => 3 * x.forme.C[0] - 2,
      },
      legatura('UTRIS', 'structura', { intrari: { C: 'U' } }),
    )
    const r = perecheCost(BIDIAG, leaga([UTRIS, BIDIAG])('BIDIAG'))!
    expect(r.alg).toBe(UTRIS)
    const p = costuriPeN(BIDIAG, {}, r)
    expect(p.map((x) => x.n)).toEqual(DIMENSIUNI)
    for (const x of p) expect([x.flopi, x.pereche, x.aceleasi], `n = ${x.n}`).toEqual([3 * x.n - 2, x.n ** 2, true])
  })

  it('un algoritm care se oprește pe intrările aleatoare nu are serie: flopii unei rulări oprite nu sunt costul lui', () => {
    // partea tridiagonală a unei matrice pline pozitiv definite nu este mereu pozitiv definită: la n = 8, CHOL_T se oprește
    expect(perecheCost(CHOL_T, cuVariante('CHOL_T'))).toBeNull()
  })

  it('un algoritm care pornește de la ieșirile altuia nu își compară costul cu al lui, iar unul iterativ nu are serie', () => {
    const fel = (f: Legatura['fel']) => perecheCost(CHOL, leaga([cu(algoritm('CHOL')!, legatura('G', f)), algoritm('G')!])('CHOL'))
    expect(fel('metoda')?.alg.id).toBe('G')
    expect(fel('continua')).toBeNull()
    expect(perecheCost(algoritm('JACOBI')!, deProba('JACOBI'))).toBeNull()
  })
})

describe('panoul "Cost în funcție de n"', () => {
  afterEach(() => void vi.mocked(relatii).mockRestore())
  const panou = (alg: Algoritm, rude = leaga([])) => {
    vi.mocked(relatii).mockImplementation(rude)
    const gazda = document.createElement('div')
    gazda.innerHTML = renderToStaticMarkup(createElement(Preferinte, { children: createElement(CostPeN, { alg, intrari: {}, deschis: true }) }))
    return gazda
  }
  const randuri = (gazda: HTMLElement) => [...gazda.querySelectorAll('tbody tr')].map((tr) => [...tr.children].map((td) => td.textContent))

  it('unde niciunul dintre cei doi nu face vreun flop, raportul este "-"', () => {
    // la n = 2 nici baza, nici varianta nu au vreun pas de făcut, ca la reducerea la forma Hessenberg
    const [baza, castig] = [cu({ ...algoritm('CHOL')!, id: 'PLIN', sursa: 'pentru k = 1 : n-2\n    pentru i = 1 : n\n        a_ik ← 2 a_ik' }), T]
    const rara = cu({ ...baza, id: 'RAR', sursa: 'pentru k = 1 : n-2\n    a_kk ← 2 a_kk', estimare: (x) => x.forme.A[0] - 2 }, legatura('PLIN', 'metoda', { castig }))
    const r = randuri(panou(rara, leaga([baza, rara])))
    expect(r.slice(0, 3)).toEqual([
      ['2', '0', '0', '-', '0', '-'],
      ['3', '1', '1', '1', '3', '0.3333'],
      ['4', '2', '2', '1', '8', '0.25'],
    ])
    expect(r).toHaveLength(DIMENSIUNI.length)
  })

  it('axa și textele încep de la primul n care are un punct', () => {
    // la n = 2 linia n - 2 nu există, deci rularea se încheie cu o eroare
    const deLa3 = cu({ ...algoritm('CHOL')!, id: 'DE_LA_3', sursa: 'pentru k = 1 : n\n    a_kk ← a_{n-2,1} a_kk' })
    const gazda = panou(deLa3)
    expect(randuri(gazda).map((r) => r[0])).toEqual(['3', '4', '5', '6', '7', '8'])
    expect(gazda.querySelector('p')!.textContent).toMatch(/ Aici punctele încep de la n = 3: pe intrări mai mici algoritmul nu are o rulare încheiată\.$/)
    expect(gazda.querySelector('.grafic svg')!.getAttribute('aria-label')).toContain('pentru n de la 3 la 8')
    // primul punct este pe marginea din stânga a graficului
    expect(gazda.querySelector('.grafic polyline.serie')!.getAttribute('points')).toMatch(/^58,/)
    expect(panou(cu(algoritm('CHOL')!)).textContent).not.toContain('Aici punctele încep')
  })
})

describe('metoda directă a unei metode iterative', () => {
  // o natură fără enunț primește unul: aici contează doar dacă cere o matrice pătrată
  const naturi = (id: string) => ({ enunt: T, ...natura(id)! })
  const iterativa = (alte: Partial<Fisa>) =>
    dinFisa({ ...FISA, id: 'ITERATIVA', fel: 'iterativ', intrari: [{ nume: 'A', tip: 'matrice', descriere: T, ipoteze: [{ natura: 'diagonalaNenula' }] }], legaturi: [legatura('GS', 'metoda'), legatura('S_GPP', 'metoda')], ...alte }, naturi, algoritm).direct

  it('este prima legătură cu un algoritm direct, cu costul din formula lui', () => {
    const direct = iterativa({})!
    expect(direct.nume).toEqual({ ro: 'S_GPP (rezolvarea lui Ax = b cu GPP)', en: 'S_GPP (solving Ax = b with GPP)' })
    for (let n = 1; n <= 40; n++) expect(direct.flopi(n), `n = ${n}`).toBe(Math.round((2 * n ** 3) / 3 + 2 * n * n))
    // aceleași numere ca în forma veche, cât timp o fișă mai este în ea
    for (const a of BIBLIOTECA) if (!a.fisa && a.direct) expect([3, 10, 100].map(a.direct.flopi), a.id).toEqual([3, 10, 100].map(direct.flopi))
  })

  it('lipsește la un algoritm direct, fără o legătură cu o metodă directă și când matricea poate fi dreptunghiulară', () => {
    expect(iterativa({ fel: 'direct' })).toBeUndefined()
    expect(iterativa({ legaturi: [legatura('GS', 'metoda')] })).toBeUndefined()
    // Kaczmarz merge și pe sisteme care nu sunt pătrate, pe care eliminarea nu merge
    expect(iterativa({ intrari: [{ nume: 'A', tip: 'matrice', descriere: T, ipoteze: [{ natura: 'liniiNenule' }] }] })).toBeUndefined()
  })
})

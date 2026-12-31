// Ce ramane adevarat dupa fiecare pas complet: pe intrari aleatoare cu natura ceruta, invariantul
// din curs se verifica la fiecare limita dintre pasi; o linie de pseudocod stricata il face sa pice.
import katex from 'katex'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Invariant, invariantOk } from '../src/componente/Invariant'
import { Scris } from '../src/componente/Scris'
import { invariant } from '../src/invarianti'
import { BIBLIOTECA, algoritm } from '../src/biblioteca'
import { surseFisa } from '../src/biblioteca/deduse'
import { factoriCholesky, invariantCholesky, invariantEliminare, invariantInainte, invariantInapoi } from '../src/biblioteca/factori'
import type { Fisa } from '../src/biblioteca/fisa'
import { granite } from '../src/moment'
import { urma, type Intrari } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { genereaza, type Aleator } from '../src/natura'
import { Preferinte } from '../src/preferinte'
import { vederi } from '../src/vederi'
import { generator } from './ajutor'
import { TIPARE, autoriNumiti, greseliSursa, greseliText, netradus } from './tipare'

const mat = (natura: Aleator | undefined, forma: [number, number], rnd: () => number, latimi?: [number, number]) => genereaza({ tip: 'matrice', natura, forma, latimi }, rnd) as number[][]
const vec = (n: number, rnd: () => number) => genereaza({ tip: 'vector', natura: 'nenul', forma: [n, 1] }, rnd) as number[]

// Algoritmii cu intrari pe care se verifica invariantul, din fisa sau dupa fel. O fisa cu bucla "cat timp" le poate
// lasa afara: numarul ei de pasi depinde de date.
const CU_INVARIANT = BIBLIOTECA.filter((a) => a.teste.invariant)

// Intrarile fiecarui algoritm cu invariant si numarul de pasi ai buclei exterioare, din
// inregistrarea lui (campul `teste.invariant`); fiecare algoritm isi genereaza intrarile din samanta
// data, deci un algoritm nou nu le schimba pe ale celorlalti.
function cazuri(samanta: number): { id: string; intrari: Intrari; pasi: number }[] {
  return CU_INVARIANT.map((a) => ({ id: a.id, intrari: a.teste.invariant!.intrari(generator(samanta)), pasi: a.teste.invariant!.pasi }))
}

// abaterea invariantului la fiecare limita dintre pasi si cea mai mare dintre ele
function abateri(id: string, sursa: string, intrari: Intrari) {
  const program = parseaza(sursa)
  const rez = urma(program, intrari, { instantanee: 'toate' })
  const lim = granite(program, rez, algoritm(id)!.fisa?.bucla)
  const peLimite = lim.map((l) => invariant(algoritm(id)!, program, rez, intrari, l.pas)!.abatere)
  return { rez, lim, peLimite, max: Math.max(...peLimite) }
}

// panoul "Ce rămâne adevărat" cu un invariant, ca HTML
function panou(inv: ReturnType<typeof invariant>): string {
  vi.stubGlobal('window', { location: { search: '' } })
  vi.stubGlobal('localStorage', { getItem: () => null })
  return renderToStaticMarkup(createElement(Preferinte, { children: createElement(Invariant, { inv, cifre: 0, onPas: () => {} }) }))
}
const inHtml = (text: string): string => renderToStaticMarkup(createElement(Scris, { text }))
// un invariant scris aici, la fiecare granita a unei rulari duse la capat
function laGranite(inv: Fisa['invariant'], sursa: string, intrari: Intrari) {
  const program = parseaza(sursa)
  const rez = urma(program, intrari)
  expect(rez.final).toBe('gata')
  return granite(program, rez).map((g) => invariant({ fisa: { invariant: inv } as Fisa }, program, rez, intrari, g.pas)!)
}
const LOC = { doc: 'slide', curs: 'III', titlu: 'Triangularizare prin eliminare gaussiana' } as const

describe('ce rămâne adevărat după fiecare pas', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('fiecare algoritm cu invariant își aduce cazul de verificat', () => {
    for (const a of BIBLIOTECA.filter((x) => x.invariant)) expect(a.teste.invariant, a.id).toBeDefined()
    for (const a of CU_INVARIANT) expect(a.fisa?.invariant ?? a.invariant, a.id).toBeDefined()
  })

  it('invariantul din curs se verifică la fiecare limită dintre pași, pe intrări aleatoare', () => {
    for (const samanta of [1, 2, 3]) {
      for (const c of cazuri(samanta)) {
        const { rez, lim, max } = abateri(c.id, algoritm(c.id)!.sursa, c.intrari)
        const unde = `${c.id}, sămânța ${samanta}`
        expect(rez.final, unde).toBe('gata')
        // o limita la inceputul fiecarui pas, plus iesirea din bucla
        expect(lim.map((l) => l.completi), unde).toEqual(Array.from({ length: c.pasi + 1 }, (_, i) => i))
        expect(lim.at(-1)!.final, unde).toBe(true)
        expect(max, unde).toBeLessThan(1e-10)
      }
    }
  })

  it('la fiecare limită enunțul este întreg, cu singularul lui după un pas, în ambele limbi, și nu numește o sursă', () => {
    for (const c of cazuri(4)) {
      const program = parseaza(algoritm(c.id)!.sursa)
      const rez = urma(program, c.intrari)
      const enunturi = granite(program, rez, algoritm(c.id)!.fisa?.bucla).map((g) => invariant(algoritm(c.id)!, program, rez, c.intrari, g.pas)!)
      expect(enunturi[1].complete, c.id).toBe(1)
      for (const e of enunturi) {
        for (const l of ['ro', 'en'] as const) expect(greseliText(e.text[l], l), c.id).toEqual([])
        expect(`${e.text.ro} ${e.text.en}`, c.id).not.toMatch(TIPARE.plural)
        expect(`${e.text.ro} ${e.text.en}`, c.id).not.toMatch(TIPARE.stil)
        // niciun loc de completat ramas in text
        expect(`${e.text.ro} ${e.text.en}`, c.id).not.toContain('{')
        expect(autoriNumiti(e.text.en, 'en'), c.id).toBe(autoriNumiti(e.text.ro, 'ro'))
        // locul din curs, fara slide si fara pagina
        if (e.curs) expect([...greseliSursa(e.curs.ro, 'ro'), ...greseliSursa(e.curs.en, 'en')], c.id).toEqual([])
      }
    }
  })

  it('de la doi pași în sus enunțul spune numărul lor, de fiecare dată când îl folosește', () => {
    const plina = [[4, 2, 2, 0], [2, 5, 3, 1], [2, 3, 6, 2], [0, 1, 2, 7]]
    const b = [1, 2, 3, 4]
    const cazuri: [string, Intrari, string, string][] = [
      ['G', { A: plina }, 'primele 2 matrice de eliminare, M_1 până la M_2: are zerouri sub diagonală în primele 2 coloane', 'the first 2 elimination matrices, M_1 to M_2: it has zeros below the diagonal in the first 2 columns'],
      ['GPP', { A: plina }, 'primele 2 interschimbări și eliminări', 'the first 2 swaps and eliminations'],
      ['LU', { A: plina }, 'Primele 2 coloane ale lui L și primele 2 linii ale lui U sunt gata: în primele 2 coloane și în primele 2 linii', 'The first 2 columns of L and the first 2 rows of U are done: in the first 2 columns and in the first 2 rows'],
      ['CHOL', { A: plina }, 'Primele 2 coloane ale lui L sunt gata: dacă A este simetrică, în primele 2 coloane', 'The first 2 columns of L are done: if A is symmetric, in the first 2 columns'],
      ['QR', { A: plina }, 'primii 2 reflectori, U_1 până la U_2: are zerouri sub diagonală în primele 2 coloane', 'the first 2 reflectors, U_1 to U_2: it has zeros below the diagonal in the first 2 columns'],
      ['LTRIS', { L: plina, b }, 'Primele 2 necunoscute sunt aflate și, dacă L este inferior triunghiulară, verifică primele 2 ecuații', 'The first 2 unknowns are found and, if L is lower triangular, satisfy the first 2 equations'],
      ['UTRIS', { U: plina, b }, 'Ultimele 2 necunoscute sunt aflate și, dacă U este superior triunghiulară, verifică ultimele 2 ecuații', 'The last 2 unknowns are found and, if U is upper triangular, satisfy the last 2 equations'],
    ]
    for (const [id, intrari, ro, en] of cazuri) {
      const program = parseaza(algoritm(id)!.sursa)
      const rez = urma(program, intrari)
      const { text } = invariant(algoritm(id)!, program, rez, intrari, granite(program, rez)[2].pas)!
      expect(text.ro, id).toContain(ro)
      expect(text.en, id).toContain(en)
    }
  })

  it('la eliminarea fără pivotare enunțul spune și că L înmulțită cu matricea curentă dă A; cu pivotare, nu', () => {
    const enunt = (id: string) => {
      const program = parseaza(algoritm(id)!.sursa)
      const intrari = { A: [[4, 2, 2], [2, 5, 3], [2, 3, 6]] }
      const rez = urma(program, intrari)
      return invariant(algoritm(id)!, program, rez, intrari, granite(program, rez)[1].pas)!.text
    }
    expect(enunt('G').ro).toContain('L înmulțită cu matricea curentă dă A')
    expect(enunt('G').en).toContain('L times the current matrix gives A')
    expect(enunt('GPP').ro).not.toContain('dă A')
  })

  it('la Cholesky, coloanele gata se numără din pașii încheiați, iar cu prima coloană scoasă în fața buclei, din celulele scrise', () => {
    const T = [[4, 2, 0, 0], [2, 10, -6, 0], [0, -6, 5, 3], [0, 0, 3, 13]]
    const enunturi = (alg: Parameters<typeof invariant>[0], sursa: string, intrari: Intrari) => {
      const program = parseaza(sursa)
      const rez = urma(program, intrari)
      expect(rez.final).toBe('gata')
      return granite(program, rez).map((g) => invariant(alg, program, rez, intrari, g.pas)!)
    }
    // CHOL scurtat la o matrice tridiagonala nu scrie zerourile de sub prima subdiagonala, dar coloanele sunt gata
    const chol = algoritm('CHOL')!
    const scurtat = enunturi(chol, chol.sursa.replace('pentru i = k+1 : n', 'pentru i = k+1 : min(k+1, n)'), { A: T })
    expect(scurtat[2].tex).toBe('A(:, 1\\!:\\!2) = L(:, 1\\!:\\!2)\\, L(1\\!:\\!2, 1\\!:\\!2)^T')
    expect(scurtat.at(-1)!.tex).toBe('A = LL^T')
    expect(Math.max(...scurtat.map((e) => e.abatere))).toBeLessThan(1e-12)
    // pe o matrice plina, aceeasi scurtare lasa in L elemente din A: abaterea o arata
    expect(enunturi(chol, chol.sursa.replace('pentru i = k+1 : n', 'pentru i = k+1 : min(k+1, n)'), { A: [[4, 2, 2], [2, 5, 3], [2, 3, 6]] })[1].abatere).toBeGreaterThan(1e-3)
    // prima coloana in fata buclei: dupa c pasi sunt gata c + 1 coloane
    const cuFata = 't_11 ← √t_11\nt_21 ← t_21 / t_11\npentru k = 2 : n\n    t_kk ← √(t_kk - t_{k,k-1}^2)\n    dacă k < n atunci\n        t_{k+1,k} ← t_{k+1,k} / t_kk'
    const cuBanda = enunturi({ fisa: { invariant: invariantCholesky('T', { doc: 'seminar', nr: 2, loc: 'Problema 2.8' }, 1) } as Fisa }, cuFata, { T })
    expect(cuBanda.map((e) => e.complete)).toEqual([0, 1, 2, 3])
    expect(cuBanda[0].text.ro).toMatch(/^Prima coloană a lui L este gata/)
    expect(cuBanda[1].text.ro).toMatch(/^Primele 2 coloane ale lui L sunt gata/)
    expect(cuBanda[3].tex).toBe('T = LL^T')
    expect(Math.max(...cuBanda.map((e) => e.abatere))).toBeLessThan(1e-12)
  })

  it('o linie stricată în G, LU, CHOL sau QR face invariantul să pice; la CHOL, și când greșeala e doar în ultima coloană a lui L, iar la LU, când e doar pe prima linie a lui U', () => {
    const rnd = generator(7)
    const strica = (id: string, linie: string, stricata: string, intrari: Intrari) => {
      const sursa = algoritm(id)!.sursa
      expect(sursa, id).toContain(linie)
      return abateri(id, sursa.replace(linie, stricata), intrari).max
    }
    expect(strica('G', 'a_ij ← a_ij - μ_ik a_kj', 'a_ij ← a_ij - 0.9 μ_ik a_kj', { A: mat('lider', [4, 4], rnd) })).toBeGreaterThan(1e-6)
    expect(strica('LU', 'l_ik = a_ik - Σ', 'l_ik = a_ik + Σ', { A: mat('lider', [4, 4], rnd) })).toBeGreaterThan(1e-6)
    // dupa primul pas, prima linie a lui U se verifica odata cu prima coloana a lui L
    const jumatate = abateri('LU', algoritm('LU')!.sursa.replace('/ l_kk', '/ (2 l_kk)'), { A: mat('lider', [4, 4], rnd) }).peLimite
    expect(jumatate[0]).toBe(0)
    expect(jumatate[1]).toBeGreaterThan(1e-6)
    const spd = { A: mat('spd', [4, 4], rnd) }
    expect(strica('CHOL', 'a_kk ← l_kk = √α', 'a_kk ← l_kk = √α + 0.01', spd)).toBeGreaterThan(1e-6)
    // (k ≥ n) este 1 doar la ultimul pas: se strica doar l_nn, deci primele n - 1 coloane raman bune la
    // toate limitele, iar abaterea apare abia la ultima, in ultima coloana a lui A = LLᵀ
    const doarUltima = abateri('CHOL', algoritm('CHOL')!.sursa.replace('a_kk ← l_kk = √α', 'a_kk ← l_kk = √α + 0.01 * (k ≥ n)'), spd).peLimite
    expect(Math.max(...doarUltima.slice(0, -1))).toBeLessThan(1e-12)
    expect(doarUltima.at(-1)).toBeGreaterThan(1e-6)
    expect(strica('QR', 'ν ← (Σ_{i=k}^{m} u_ik a_ij) / β_k', 'ν ← (Σ_{i=k}^{m} u_ik a_ij)', { A: mat('oarecare', [5, 3], rnd) })).toBeGreaterThan(1e-6)
    expect(strica('LTRIS', 'x_i ← x_i / l_ii', 'x_i ← x_i / (2 l_ii)', { L: mat('inferior', [4, 4], rnd), b: vec(4, rnd) })).toBeGreaterThan(1e-6)
  })

  it('un invariant fără loc în curs este găsit și verificat aici: se arată la fel, fără rândul "În curs"', () => {
    const alg = algoritm('GPP')!
    const program = parseaza(alg.sursa)
    const intrari = alg.fisa!.exemple[0].valori as Intrari
    const rez = urma(program, intrari)
    const { sursa, ...fara } = alg.fisa!.invariant!
    const inv = (i: Fisa['invariant']) => invariant({ fisa: { ...alg.fisa!, invariant: i } }, program, rez, intrari, rez.pasi.length - 1)!
    expect(inv({ ...fara, sursa }).curs).toEqual({ ro: 'Cursul III', en: 'Course III' })
    expect(panou(inv({ ...fara, sursa }))).toContain('<span>În curs:</span> Cursul III')
    expect(inv(fara)).toEqual({ ...inv({ ...fara, sursa }), curs: undefined })
    expect(panou(inv(fara))).toContain('Verificat pe valorile din grilă')
    expect(panou(inv(fara))).not.toContain('În curs')
    // locurile numite de fisa raman celelalte
    const locuri = (i: Fisa['invariant']) => surseFisa({ ...alg.fisa!, invariant: i })
    expect(locuri(fara)).toHaveLength(locuri({ ...fara, sursa }).length - 1)
    expect(locuri(fara)).not.toContain(undefined)
  })

  it('o buclă fără niciun pas are doar ieșirea, iar un pas întrerupt cu "ieși" nu se numără ca încheiat', () => {
    const limite = (sursa: string) => {
      const program = parseaza(sursa)
      const rez = urma(program, { x: [1, 2, 3, 4, 5] })
      expect(rez.final, sursa).toBe('gata')
      return granite(program, rez).map((g) => [rez.pasi[g.pas].linie, g.completi, g.final])
    }
    expect(limite('s ← 0\npentru k = 1 : 0\n    s ← s + 1\ns ← 2')).toEqual([[2, 0, true]])
    expect(limite('s ← 0\npentru k = 1 : 0\n    s ← s + 1')).toEqual([[2, 0, true]])
    expect(limite('s ← 9\ncât timp s < 5\n    s ← s + 1')).toEqual([[2, 0, true]])
    // al treilea pas este intrerupt, la "pentru" ca la "cât timp"
    expect(limite('s ← 0\npentru k = 1 : 5\n    s ← s + x_k\n    dacă s > 5 atunci ieși\ns ← 0')).toEqual([[2, 0, false], [2, 1, false], [2, 2, false]])
    expect(limite('s ← 0\nk ← 0\ncât timp k < 5\n    k ← k + 1\n    s ← s + x_k\n    dacă s > 5 atunci ieși\ns ← 0')).toEqual([[3, 0, false], [3, 1, false], [3, 2, false]])
    // "ieși" de dupa bucla o lasa incheiata, ca si capatul programului
    for (const dupa of ['', '\nieși\ns ← 0']) expect(limite(`s ← 0\npentru k = 1 : 2\n    s ← s + x_k${dupa}`)).toEqual([[2, 0, false], [2, 1, false], [dupa ? 4 : 0, 2, true]])
  })

  it('pe o matrice de ordinul 1 eliminarea nu are niciun pas, iar panoul spune asta în loc să aștepte bucla', () => {
    const gpp = algoritm('GPP')!
    const program = parseaza(gpp.sursa)
    const rez = urma(program, { A: [[5]] })
    const inv = invariant(gpp, program, rez, { A: [[5]] }, rez.pasi.length - 1)!
    expect(inv).toMatchObject({ complete: 0, final: true, abatere: 0, tex: 'A_{1} = A' })
    expect(panou(inv)).toContain('Bucla nu are niciun pas de făcut:')
    expect(panou(inv)).toContain('<p>Niciun pas nu s-a încheiat: matricea curentă este chiar A.</p>')
    // nimic nu promite un pas care nu mai vine
    expect(inv.text.en).toBe('No step is complete: the current matrix is A itself.')
    expect(panou(inv)).not.toContain('De ce se menține')
    expect(panou({ ...inv, final: false, variabila: 'k = 1' })).toContain('La începutul pasului k = 1, după 0 pași compleți:')
  })

  it('la pasul 0 panoul arată enunțul algoritmului, chiar când o coloană este gata dinaintea buclei', () => {
    for (const c of cazuri(6)) {
      const alg = algoritm(c.id)!
      const program = parseaza(alg.sursa)
      const rez = urma(program, c.intrari)
      const inv = invariant(alg, program, rez, c.intrari, granite(program, rez, alg.fisa?.bucla)[0].pas)!
      expect(inv.complete, c.id).toBe(0)
      expect(panou(inv), c.id).toContain(`<p>${inHtml(inv.text.ro)}</p>`)
    }
    const [inceput] = laGranite(invariantCholesky('T', LOC, 1), 't_11 ← √t_11\nt_21 ← t_21 / t_11\npentru k = 2 : n\n    t_kk ← √(t_kk - t_{k,k-1}^2)\n    dacă k < n atunci\n        t_{k+1,k} ← t_{k+1,k} / t_kk', { T: [[4, 2, 0], [2, 10, -6], [0, -6, 5]] })
    expect(inceput.complete).toBe(0)
    expect(panou(inceput)).toContain('<p>Prima coloană a lui L este gata: dacă T este simetrică și are zerouri în afara benzii (|i − j| &gt; 1), în prima coloană este deja egală')
    expect(inceput.seMentine!.text.ro).toContain('În afara benzii, la i > k + 1, t_ik = 0, când T are zerouri acolo, iar în sumă l_ij = 0 pentru fiecare j < k')
  })

  it('fiecare ajutor spune de ce se menține enunțul, în ambele limbi, și citează instrucțiuni care sunt chiar în pseudocod', () => {
    // ce se citeaza la fiecare; Gb, GPPb si UTRISb sunt chemate si cu latimile benzii
    const [scade, imparte] = [(l: string) => `x_i ← x_i - ${l}_ij x_j`, (l: string) => `x_i ← x_i / ${l}_ii`]
    const ELIMINARE = ['a_ij ← a_ij - μ_ik a_kj']
    const REFLECTOR = ['a_ij ← a_ij - ν u_ik', 'a_kk ← -σ']
    const CITATE: Record<string, string[]> = {
      G: ELIMINARE, Gb: ELIMINARE, S_G: ELIMINARE, GPP: ELIMINARE, GPPb: ELIMINARE, S_GPP: ELIMINARE,
      LU: ['a_ik ← l_ik', 'a_kj ← u_kj'], QR: REFLECTOR, SQR: REFLECTOR, LTRIS: ['x ← b', scade('l'), imparte('l')], UTRIS: ['x ← b', scade('u'), imparte('u')], UTRISb: ['x ← b', scade('u'), imparte('u')],
    }
    const banda: Record<string, Fisa['invariant']> = { Gb: invariantEliminare('A', LOC, undefined, ['r', 'q']), GPPb: invariantEliminare('A', LOC, 'p', ['r', 'q']), UTRISb: invariantInapoi('U', 'x', 'b', LOC, 'q') }
    for (const c of cazuri(8)) {
      const alg = algoritm(c.id)!
      const program = parseaza(alg.sursa)
      const rez = urma(program, c.intrari)
      for (const a of [alg, ...(banda[c.id] ? [{ fisa: { invariant: banda[c.id] } as Fisa }] : [])]) {
        const inv = invariant(a, program, rez, c.intrari, rez.pasi.length - 1)!
        if (!inv.seMentine) continue
        const { text, formula } = inv.seMentine
        expect(() => katex.renderToString(formula!, { throwOnError: true, strict: false }), c.id).not.toThrow()
        // o comanda fara bara ei ar fi scrisa cu litere
        expect(formula!.replace(/\\[a-zA-Z]+/g, ''), c.id).not.toMatch(/[a-z]{3}/)
        expect(netradus(text), c.id).toBe(false)
        expect(`${text.ro} ${text.en}`, c.id).not.toMatch(TIPARE.stil)
        expect(`${text.ro} ${text.en}`, c.id).not.toMatch(/undefined|NaN|\{/)
        for (const l of ['ro', 'en'] as const) {
          expect(greseliText(text[l], l), c.id).toEqual([])
          for (const x of CITATE[c.id] ?? []) expect([text[l].replaceAll('−', '-').includes(x), alg.sursa.includes(x)], `${c.id}, ${l}: ${x}`).toEqual([true, true])
          // nicio alta instructiune citata in afara celor de mai sus
          if (CITATE[c.id]) expect(text[l].split('←').length - 1, `${c.id}, ${l}`).toBe(CITATE[c.id].length)
        }
        const html = panou(inv)
        expect(html, c.id).toContain('<summary>De ce se menține după încă un pas, în calcul exact</summary>')
        expect(html, c.id).toContain(inHtml(text.ro))
        expect(panou({ ...inv, seMentine: undefined }), c.id).not.toContain('De ce se menține')
      }
    }
    // cele sapte ajutoare
    for (const id of ['G', 'GPP', 'LU', 'CHOL', 'QR', 'LTRIS', 'UTRIS']) {
      const c = cazuri(8).find((x) => x.id === id)!
      const program = parseaza(algoritm(id)!.sursa)
      const rez = urma(program, c.intrari)
      expect(invariant(algoritm(id)!, program, rez, c.intrari, rez.pasi.length - 1)!.seMentine, id).toBeDefined()
    }
  })

  it('la o matrice bandă, enunțul eliminării spune și ce zerouri rămân, iar abaterea le verifică', () => {
    const rnd = generator(9)
    const [r, q] = [2, 1]
    const A = mat('bandaLider', [7, 7], rnd, [r, q])
    const cu = (id: string, latimi?: [string | number, string | number]) => invariantEliminare('A', LOC, id === 'GPPb' ? 'p' : undefined, latimi)
    for (const id of ['Gb', 'GPPb']) {
      const { sursa } = algoritm(id)!
      const toate = laGranite(cu(id, ['r', 'q']), sursa, { A, r, q })
      expect(toate.map((x) => x.complete), id).toEqual([0, 1, 2, 3, 4, 5, 6])
      for (const x of toate) {
        expect(x.abatere, id).toBeLessThan(1e-12)
        expect(`${x.text.ro} ${x.text.en}`).not.toMatch(TIPARE.plural)
      }
      // inaintea primului pas enuntul cere zerourile pe care abaterea le numara
      expect([toate[0].text.ro.endsWith('deci A trebuie să aibă zerouri în afara ei (i − j > r sau j − i > q).'), toate[0].text.en.endsWith('so A must have zeros outside it (i − j > r or j − i > q).')], id).toEqual([true, true])
      expect(laGranite(cu(id), sursa, { A, r, q })[0].text.ro, id).toBe('Niciun pas nu s-a încheiat: matricea curentă este chiar A.')
      // latimile date ca numere verifica acelasi lucru
      expect(laGranite(cu(id, [r, q]), sursa, { A, r, q }).map((x) => x.abatere)).toEqual(toate.map((x) => x.abatere))
      // pe o matrice plina nu este adevarat, si se vede de la inceput; fara latimi, acolo nu il contrazice nimic
      const plina = { A: mat('lider', [5, 5], rnd), r: 1, q: 1 }
      expect(laGranite(cu(id, ['r', 'q']), sursa, plina)[0].abatere, id).toBeGreaterThan(1e-3)
      expect(laGranite(cu(id), sursa, plina)[0].abatere, id).toBe(0)
    }
    const [gb, gppb] = ['Gb', 'GPPb'].map((id) => algoritm(id)!.sursa)
    // pivotarea lungeste liniile chiar pana la k + q + r: cu o margine mai mica enuntul cade
    expect(Math.max(...laGranite(cu('GPPb', ['r', 0]), gppb, { A, r, q }).map((x) => x.abatere))).toBeGreaterThan(1e-3)
    expect(laGranite(cu('GPPb', ['r', 'q']), gppb, { A, r, q })[1].text.ro).toMatch(/^Dacă A are zerouri în afara benzii \(i − j > r sau j − i > q\), matricea curentă .* Linia i a lui U, terminată la pasul i, are zerouri după coloana i \+ q \+ r; liniile următoare, până la r \+ 1, au zerouri după coloana q \+ r \+ 1, iar cele de sub ele sunt încă cele ale matricei inițiale\.$/)
    expect(laGranite(cu('GPPb', [1, 1]), gppb, { A: mat('bandaLider', [4, 4], rnd, [1, 1]), r: 1, q: 1 })[1].text.en).toMatch(/^If A has zeros outside the band \(i − j > 1 or j − i > 1\), the current matrix .* after column i \+ 2; the next rows, down to 2, have zeros after column 3, and the ones below them are still those of the initial matrix\.$/)
    expect(laGranite(cu('Gb', ['r', 'q']), gb, { A, r, q })[1].text.ro).toMatch(/^Dacă A are zerouri în afara benzii \(i − j > r sau j − i > q\), matricea curentă .* Zerourile din afara benzii au rămas zerouri\.$/)
  })

  it('pe o matrice care nu este triunghiulară, sau care iese din bandă, abaterea substituției este a sistemului scris, iar enunțul spune condiția', () => {
    const [inainte, inapoi, cuBanda] = [invariantInainte('L', 'x', 'b', LOC), invariantInapoi('U', 'x', 'b', LOC), invariantInapoi('U', 'x', 'b', LOC, 'q')]
    // algoritmul, elementul pe care nu il citeste, abaterea la sfarsit: cea mai mare diferenta dintre ecuatii, la scara
    const cazuri: [string, Fisa['invariant'], Intrari, number][] = [
      ['LTRIS', inainte, { L: [[2, 1], [1, 3]], b: [4, 5] }, 1 / 5],
      ['UTRIS', inapoi, { U: [[2, 1], [1, 3]], b: [5, 3] }, 2 / 5],
      ['UTRISb', cuBanda, { U: [[1, 1, 1], [0, 1, 1], [0, 0, 1]], b: [3, 2, 1], q: 1 }, 1 / 4],
      ['UTRISb', cuBanda, { U: [[1, 1, 0], [1, 2, 1], [0, 0, 1]], b: [2, 3, 1], q: 1 }, 1 / 4],
    ]
    for (const [id, inv, intrari, abatere] of cazuri) {
      const ultima = laGranite(inv, algoritm(id)!.sursa, intrari).at(-1)!
      expect(ultima.final, id).toBe(true)
      expect(ultima.abatere, id).toBeCloseTo(abatere, 12)
      expect(invariantOk(ultima, 0), id).toBe(false)
      expect([ultima.text.ro.includes('; dacă '), ultima.text.en.includes('; if ')], id).toEqual([true, true])
      expect(`${ultima.text.ro} ${ultima.text.en}`, id).not.toMatch(/soluția|solution/)
    }
    expect(laGranite(cuBanda, algoritm('UTRISb')!.sursa, cazuri[2][2]).at(-1)!.text.ro).toBe('Toate necunoscutele sunt aflate; dacă U este superior triunghiulară, cu lățimea superioară a benzii q, ele verifică toate ecuațiile sistemului.')
    // cu forma ceruta, la toate granitele
    expect(Math.max(...laGranite(inainte, algoritm('LTRIS')!.sursa, { L: [[2, 0], [1, 3]], b: [4, 5] }).map((x) => x.abatere))).toBe(0)
  })

  // Fisele cu o intrare banda, asa cum isi dau ele invariantul: fara latimi, enuntul nu si-ar spune conditia.
  const CU_BANDA = BIBLIOTECA.filter((a) => a.fisa?.invariant && a.fisa.intrari.some((i) => i.latimi))
  it('există fișe cu o matrice bandă și cu invariant', () => expect(CU_BANDA.length).toBeGreaterThan(0))
  it.each(CU_BANDA.map((a) => a.id))('%s: invariantul din fișă numește lățimile benzii, iar un element din afara ei îl strică', (id) => {
    const alg = algoritm(id)!
    const { intrari, exemple, invariant: inv } = alg.fisa!
    const { nume, latimi } = intrari.find((i) => i.latimi)!
    const { valori } = exemple[0]
    const M = (valori[nume] as number[][]).map((l) => [...l])
    // coltul din dreapta sus, cel mai departe de diagonala
    const q = latimi![1]
    expect(M.length - 1, 'exemplul are loc în afara benzii').toBeGreaterThan(typeof q === 'number' ? q : (valori[q] as number))
    M[0][M.length - 1] = 5
    const limite = laGranite(inv, alg.sursa, { ...valori, [nume]: M } as Intrari)
    expect(invariantOk(limite.at(-1)!, 0)).toBe(false)
    expect(Math.max(...laGranite(inv, alg.sursa, valori as Intrari).map((x) => x.abatere))).toBeLessThan(1e-12)
    for (const x of limite.slice(1))
      for (const l of ['ro', 'en'] as const) {
        expect(x.text[l]).toMatch(/benzii|band/)
        for (const w of latimi!) if (typeof w === 'string') expect(x.text[l]).toMatch(new RegExp(`(?<!\\p{L})${w}(?!\\p{L})`, 'u'))
      }
  })

  it('pe o matrice nesimetrică, abaterea lui Cholesky este a coloanelor întregi, nu doar a triunghiului citit', () => {
    const [inceput, unu, doi] = laGranite(invariantCholesky('A', LOC), algoritm('CHOL')!.sursa, { A: [[4, 1], [2, 5]] })
    // L = [2 0; 1 2], deci LLᵀ = [4 2; 2 5]: difera de A doar in a_12, din a doua coloana
    expect([inceput.abatere, unu.abatere, doi.abatere]).toEqual([0, 0, 1 / 5])
    expect(doi.text).toEqual({ ro: 'Toate coloanele lui L sunt gata: dacă A este simetrică, A = LLᵀ.', en: 'All columns of L are done: if A is symmetric, A = LLᵀ.' })
  })

  it('la Cholesky cu bandă, textele spun doar ce se calculează: elementele din bandă, zerourile lui L din afara ei, apoi încheierea', () => {
    // CHOL cu suma si coloana taiate la banda de latime r
    const cuLatimea = (r: number) => algoritm('CHOL')!.sursa.replace('pentru i = k+1 : n', `pentru i = k+1 : min(k+${r}, n)`)
    // plina si simetrica: in afara benzii are 1, deci "zerouri, ca A" ar fi fals
    const A = [[9, 3, 1, 1, 1], [3, 9, 3, 1, 1], [1, 3, 9, 3, 1], [1, 1, 3, 9, 3], [1, 1, 1, 3, 9]]
    const n = A.length
    for (const r of [1, 2]) {
      const program = parseaza(cuLatimea(r))
      const rez = urma(program, { A })
      const fisa = { vederi: factoriCholesky('A', r), invariant: invariantCholesky('A', LOC, r) } as Fisa
      const inv = invariant({ fisa }, program, rez, { A }, rez.pasi.length - 1)!
      const { ro, en } = inv.seMentine!.text
      // (1) in afara benzii L are zerouri, iar A nu
      const L = vederi({ fisa }, program, rez, { A }, rez.pasi.length - 1).find((v) => v.nume === 'L')!.tablou
      if (L.tip !== 'matrice') throw new Error('L nu este o matrice')
      const inAfara = A.flatMap((l, i) => l.map((a, j) => [a, L.d[i * n + j], i - j])).filter(([, , d]) => d > r)
      expect(inAfara.map(([a, l]) => [a, l])).toEqual(inAfara.map(() => [1, 0]))
      expect(inv.text.ro).toMatch(/În afara benzii, L are zerouri\.$/)
      expect(inv.text.en).toMatch(/Outside the band, L has zeros\.$/)
      // (2) sub diagonala, pasul k scrie exact liniile k < i ≤ k + r
      for (let k = 1; k <= n; k++) {
        const scrise = new Set(rez.pasi.flatMap((p) => p.celule.filter((c) => c.rol === 'scris' && c.nume === 'A' && c.j === k && c.i > k).map((c) => c.i)))
        expect([...scrise].sort(), `r = ${r}, k = ${k}`).toEqual(Array.from({ length: n }, (_, i) => i + 1).filter((i) => i > k && i <= k + r))
      }
      expect(ro).toContain('partea din bandă a coloanei k a lui A, de la diagonală în jos, peste care nu s-a scris încă')
      expect(en).toContain('the part of column k of A inside the band, from the diagonal down, which has not been overwritten yet')
      expect(ro).toContain(`apoi, pentru i > k din bandă, adică i ≤ k + ${r}, cea a lui a_ik îl dă pe l_ik`)
      expect(en).toContain(`then, for i > k inside the band, that is i ≤ k + ${r}, that of a_ik gives l_ik`)
      // pe matricea aceasta, plina, A nu este egala cu LLᵀ in afara benzii: amandoua propozitiile isi spun conditia
      const LLt = (i: number, j: number) => L.d.slice(i * n, i * n + n).reduce((s, x, k) => s + x * L.d[j * n + k], 0)
      expect(Math.abs(A[r + 1][0] - LLt(r + 1, 0))).toBeGreaterThan(0.5)
      expect(ro).toContain('a_ik = 0, când A are zerouri acolo, iar în sumă')
      expect(en).toContain('a_ik = 0, when A has zeros there, and in the sum')
      expect(ro).toMatch(/Când este simetrică și are zerouri în afara benzii, A este deci egală cu LLᵀ în primele k coloane\.$/)
      expect(en).toMatch(/So, when it is symmetric and has zeros outside the band, A equals LLᵀ in the first k columns\.$/)
      // (3) incheierea despre primele k coloane vine dupa toate cele trei feluri de elemente ale coloanei k
      for (const [text, bucati] of [[ro, ['pentru i > k din bandă', 'În afara benzii, la i >', 'Pentru i < k,', 'este deci egală cu LLᵀ în primele k coloane.']], [en, ['for i > k inside the band', 'Outside the band, at i >', 'For i < k,', 'equals LLᵀ in the first k columns.']]] as const) {
        const locuri = bucati.map((b) => text.indexOf(b))
        expect(locuri).not.toContain(-1)
        expect(locuri).toEqual([...locuri].sort((a, b) => a - b))
        expect(text.endsWith(bucati[3])).toBe(true)
      }
    }
    // fara banda, motivul ramane cel despre toata coloana
    const intreg = invariantCholesky('A', LOC).seMentine!.text
    expect(intreg.ro).toContain('apoi, pentru i > k, cea a lui a_ik')
    expect(`${intreg.ro} ${intreg.en}`).not.toMatch(/band/)
  })

  it('la ieșirea dintr-o buclă scurtată enunțul nu spune că totul este gata: numără pașii, nu ieșirea', () => {
    const A = [[4, 2, 1], [2, 5, 3], [1, 3, 6]]
    const cazuri: [string, string, string, Intrari, string, string][] = [
      ['UTRIS', 'i = n : -1 : 1', 'i = n : -1 : 2', { U: [[2, 1], [0, 3]], b: [5, 3] }, 'Ultima necunoscută este aflată și,', 'U(n\\!:\\!n,\\, n\\!:\\!n)\\, x(n\\!:\\!n) = b(n\\!:\\!n)'],
      ['LTRIS', 'i = 1 : n', 'i = 1 : n-1', { L: [[2, 0], [1, 3]], b: [4, 5] }, 'Prima necunoscută este aflată și,', 'L(1\\!:\\!1, 1\\!:\\!1)\\, x(1\\!:\\!1) = b(1\\!:\\!1)'],
      ['LU', 'k = 1 : n', 'k = 1 : n-1', { A }, 'Primele 2 coloane ale lui L și primele 2 linii ale lui U sunt gata:', 'A(:, 1\\!:\\!2) = L(:, 1\\!:\\!2)'],
      ['CHOL', 'k = 1 : n', 'k = 1 : n-1', { A }, 'Primele 2 coloane ale lui L sunt gata:', 'A(:, 1\\!:\\!2) = L(:, 1\\!:\\!2)'],
    ]
    for (const [id, bucla, scurtata, intrari, enunt, tex] of cazuri) {
      const alg = algoritm(id)!
      expect(alg.sursa, id).toContain(bucla)
      const la = (sursa: string) => { const p = parseaza(sursa); const rez = urma(p, intrari); return invariant(alg, p, rez, intrari, rez.pasi.length - 1)! }
      const [scurt, intreg] = [la(alg.sursa.replace(bucla, scurtata)), la(alg.sursa)]
      expect([scurt.final, scurt.text.ro.startsWith(enunt), scurt.tex.startsWith(tex)], `${id}: ${scurt.text.ro} ${scurt.tex}`).toEqual([true, true, true])
      expect([intreg.final, intreg.text.ro.startsWith('Toate ')], id).toEqual([true, true])
    }
  })

  it('în mijlocul unui pas se arată invariantul de la începutul lui, cu starea de atunci', () => {
    for (const c of cazuri(5)) {
      const alg = algoritm(c.id)!
      const program = parseaza(alg.sursa)
      const rez = urma(program, c.intrari)
      const g = granite(program, rez, alg.fisa?.bucla)
      for (let k = 0; k < rez.pasi.length; k++) {
        const inv = invariant(alg, program, rez, c.intrari, k)
        const ultima = g.filter((x) => x.pas <= k).at(-1)
        expect(inv?.pas, `${c.id}, pasul ${k + 1}`).toBe(ultima?.pas)
        if (inv) expect(inv.abatere, `${c.id}, pasul ${k + 1}`).toBeLessThan(1e-10)
      }
    }
  })

  it('când reconstrucția iese din dubla precizie, abaterea nu mai este un număr finit, deci invariantul nu se arată', () => {
    // G fara scadere: rularea nu calculeaza μ_21 a_12 = 10^300 · 10^100, dar reconstructia da
    const intrari = { A: [[1e-100, 1e100], [1e200, 1]] }
    const program = parseaza(algoritm('G')!.sursa.replace('a_ij - μ_ik a_kj', 'a_ij'))
    const rez = urma(program, intrari)
    expect(rez.final).toBe('gata')
    const [inceput, dupa] = granite(program, rez).map((g) => invariant(algoritm('G')!, program, rez, intrari, g.pas))
    expect(inceput!.abatere).toBe(0)
    expect(dupa).toBeNull()
  })

  it('pe exemplul de la G, după primul pas: zerouri sub pivot, iar enunțul spune A^(2) = M_1 A', () => {
    const alg = algoritm('G')!
    const program = parseaza(alg.sursa)
    const intrari = { A: [[1, 2, 1], [2, 1, 2], [1, 1, 2]] }
    const rez = urma(program, intrari)
    const al2lea = granite(program, rez)[1]
    const inv = invariant(alg, program, rez, intrari, al2lea.pas)!
    expect(inv.complete).toBe(1)
    expect(inv.tex).toBe('A_{2} = M_{1}\\, A')
    expect(inv.abatere).toBeLessThan(1e-12)
  })

  it('o rulare oprită corect în buclă rămâne la începutul pasului la care s-a oprit, fără alarmă', () => {
    // CHOL pe o matrice care nu e pozitiv definita se opreste la pasul 2
    const program = parseaza(algoritm('CHOL')!.sursa)
    const intrari = { A: [[1, 2], [2, 1]] }
    const rez = urma(program, intrari)
    expect(rez.final).toBe('stop')
    const ultima = granite(program, rez).at(-1)!
    expect(ultima).toMatchObject({ completi: 1, final: false })
    expect(invariant(algoritm('CHOL')!, program, rez, intrari, rez.pasi.length - 1)!.abatere).toBeLessThan(1e-12)
  })

  it('fără alarme false când elementele cresc: S_G pe 3 cifre, un pivot de 1e-7, o diagonală de 1e-3', () => {
    const pePas = (id: string, intrari: Intrari, cifre?: number) => {
      const program = parseaza(algoritm(id)!.sursa)
      const rez = urma(program, intrari, { cifre })
      return Math.max(...granite(program, rez).map((l) => invariant(algoritm(id)!, program, rez, intrari, l.pas)!.abatere))
    }
    // exemplul din curs, cu 3 cifre: pragul pentru 3 cifre este 10^(2-3) = 0.1
    expect(pePas('S_G', { A: [[0.0001, 1], [1, 1]], b: [1, 2] }, 3)).toBeLessThan(0.1)
    const A = [[1e-7, 0.546, 0.832, -0.131], [0.409, 0.888, -0.972, -0.237], [0.244, 0.935, 0.031, 0.966], [0.538, -0.032, -0.041, -0.159]]
    expect(pePas('G', { A })).toBeLessThan(1e-9)
    const L = [[1e-3, 0, 0, 0], [0.5, 1e-3, 0, 0], [0.5, 0.9, 1e-3, 0], [0.8, 0.8, 0.7, 1e-3]]
    expect(pePas('LTRIS', { L, b: [-0.8, 0.8, 0.6, 0.8] })).toBeLessThan(1e-9)
  })

  it('pe o rulare cu puține cifre, fiecare invariant rămâne sub pragul panoului la toate granițele', () => {
    const rele: string[] = []
    let verificate = 0
    for (const a of BIBLIOTECA.filter((x) => x.fisa?.invariant ?? x.invariant)) {
      const program = parseaza(a.sursa)
      const pornire = { valori: Object.fromEntries(a.intrari.map((i) => [i.nume, i.exemplu])) as Intrari, cifre: a.cifre }
      const cuCifre = [pornire, ...(a.contraexemple ?? []).map((c) => ({ valori: c.valori as Intrari, cifre: c.cifre }))].filter((e) => e.cifre)
      for (const { valori, cifre = 3 } of cuCifre.length ? cuCifre : [pornire]) {
        const rez = urma(program, valori, { cifre })
        for (const g of granite(program, rez, a.fisa?.bucla)) {
          const inv = invariant(a, program, rez, valori, g.pas)
          verificate++
          if (!inv || !invariantOk(inv, cifre)) rele.push(`${a.id}, ${cifre} cifre, pasul ${g.pas + 1}, după ${g.completi} pași: abaterea ${inv?.abatere}`)
        }
      }
    }
    expect(rele).toEqual([])
    expect(verificate).toBeGreaterThan(0)
  })

  it('pe un pseudocod modificat care iese din tablouri, invariantul nu aruncă excepții', () => {
    // LTRIS cu i = 1 : n+1 se opreste cu eroare la i = 4: invariantul ramane la cei 3 pasi compleți
    const ltris = parseaza(algoritm('LTRIS')!.sursa.replace('pentru i = 1 : n', 'pentru i = 1 : n+1'))
    const intrari = { L: [[2, 0, 0], [1, 3, 0], [-1, 2, 4]], b: [2, 7, 9] }
    const rez = urma(ltris, intrari)
    expect(rez.final).toBe('eroare')
    const inv = invariant(algoritm('LTRIS')!, ltris, rez, intrari, rez.pasi.length - 1)!
    expect(inv.complete).toBe(3)
    expect(inv.abatere).toBeLessThan(1e-12)
    // GPP cu k = 1 : n citeste p_n, care nu exista; nicio limita nu arunca
    const gpp = parseaza(algoritm('GPP')!.sursa.replace('pentru k = 1 : n-1', 'pentru k = 1 : n'))
    const A = { A: [[1, 2, 1], [2, 1, 2], [1, 1, 2]] }
    const r2 = urma(gpp, A)
    for (let k = 0; k < r2.pasi.length; k++) expect(() => invariant(algoritm('GPP')!, gpp, r2, A, k)).not.toThrow()
  })

  it('după ultimul pas, la Cholesky și la substituții, enunțul devine identitatea întreagă', () => {
    const cazuri: [string, Intrari, string][] = [
      ['CHOL', { A: [[4, 2, 2], [2, 5, 3], [2, 3, 6]] }, 'A = LL^T'],
      ['LU', { A: [[1, 2, 1], [2, 1, 2], [1, 1, 2]] }, 'A = LU'],
      ['LTRIS', { L: [[2, 0, 0], [1, 3, 0], [-1, 2, 4]], b: [2, 7, 9] }, 'Lx = b'],
    ]
    for (const [id, intrari, tex] of cazuri) {
      const program = parseaza(algoritm(id)!.sursa)
      const rez = urma(program, intrari)
      const ultima = granite(program, rez).at(-1)!
      const inv = invariant(algoritm(id)!, program, rez, intrari, ultima.pas)!
      expect(inv.final, id).toBe(true)
      expect(inv.tex, id).toBe(tex)
      expect(inv.abatere, id).toBeLessThan(1e-12)
    }
  })
})

// Ce spune o natură despre altele: fiecare implicație se încearcă pe valori care au doar definiția ei
// (`oricare`), pentru că din implicații ies verdictele "garantat". Încercarea poate doar să infirme; motivul
// fiecărei implicații este definiția sau locul scris lângă ea.
import { describe, expect, it } from 'vitest'
import { algoritm } from '../src/biblioteca'
import { urma } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { NATURI, STRUCTURI, are, genereaza, implicate, incalca, matriceIteratie, natura, oricare, rang, razaSpectrala, type DefNatura, type Natura, type Valoare } from '../src/natura'
import { textSursa } from '../src/surse'
import { calculeaza } from '../src/tipuri/_operatii'
import TITLURI from '../src/titluri-slide.json'
import { generator, norma, peVector, transpusa } from './ajutor'

const NR = 300
const verificabila = (id: Natura) => !!natura(id)?.incalca

// Lățimile benzii, pentru felurile care o generează cu cele cerute de intrare; celelalte le citesc din matrice.
const latimi = (id: Natura): [number, number] | undefined => (['bandaLider', 'bandaNesingulara', 'superiorBanda'].includes(id) ? [1, 2] : undefined)

// O valoare a naturii `d` la ordinul n, cu intrările de care depinde.
function valoare(d: DefNatura, n: number, rnd: () => number, fel: 'oricare' | 'genereaza' = 'oricare') {
  const cu: Valoare[] = d.id === 'indice' ? [Array(n).fill(1)] : d.tip === 'matrice' ? [] : [genereaza({ tip: 'matrice', natura: 'asemenea', forma: [n, n] }, rnd)]
  const l = { cu, latimi: latimi(d.id) }
  const forma: [number, number] = d.tip === 'matrice' && !d.patrata ? [n + 1, n] : [n, n]
  return { l, v: fel === 'oricare' ? oricare(d.id, forma, rnd, l) : genereaza({ tip: d.tip, natura: d.id, forma, cu: cu[0], latimi: l.latimi }, rnd) }
}

describe('implicațiile dintre naturi', () => {
  it.each(NATURI.map((d) => [d.id, d] as const))('%s: valorile care au doar definiția ei au și toate naturile implicate', (id, d) => {
    const tinta = [...implicate(id).keys()].filter(verificabila)
    for (const i of d.implica ?? []) expect([natura(i.id)?.tip, verificabila(i.id), i.id !== id], `${id} implică ${i.id}`).toEqual([d.tip, true, true])
    const rnd = generator(7)
    for (let k = 0; k < NR; k++) {
      const { v, l } = valoare(d, 1 + (k % 8), rnd)
      for (const alta of tinta) expect(are(alta, v, l), `${id} fără ${alta}: ${JSON.stringify(v)}`).toBe(true)
    }
  })

  it('un răspuns sigur trece la toate naturile implicate, și pe elemente de mărimi foarte diferite sau aproape de graniță', () => {
    const rnd = generator(53)
    const intre = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1))
    const tipuri = NATURI.filter((d) => d.tip === 'matrice' && d.patrata && d.incalca).map((d) => d.id)
    const stare = (id: Natura, A: number[][]) => {
      const a = incalca(id, A)
      return !a ? 'da' : a.laLimita ? 'la limită' : 'nu'
    }
    expect(tipuri.length).toBeGreaterThan(0)
    const vazute = new Set<string>()
    // fiecare natură cu 5 feluri de a schimba mărimile și cu 7 ordine: toate combinațiile, de două ori
    const combinatii = new Set<string>()
    for (let k = 0; k < 2 * tipuri.length * 5 * 7; k++) {
      // câturile, nu resturile lui k: când numărul de naturi se împarte la 5 sau la 7, resturile se repetă împreună
      const [tip, fel, ordin] = [k % tipuri.length, Math.floor(k / tipuri.length) % 5, Math.floor(k / (5 * tipuri.length)) % 7]
      combinatii.add(`${tip} ${fel} ${ordin}`)
      const n = 2 + ordin
      const A = oricare(tipuri[tip], [n, n], rnd) as number[][]
      const s = Array.from({ length: n }, () => 10 ** -intre(0, 12))
      // liniile, coloanele sau amândouă înmulțite cu puteri ale lui 10; diagonala mutată puțin; zecimale oarecare
      const B = A.map((l, i) => l.map((x, j) => (fel === 0 ? x * s[i] : fel === 1 ? x * s[j] : fel === 2 ? x * s[i] * s[j] : fel === 3 ? (x / 7) * (i === j ? 1 + s[i] : 1) : i === j ? x : x * 1e5 + 0.5 * Math.sign(x))))
      const stari = new Map([...tipuri, 'liniiNenule', 'inalta'].map((id) => [id, stare(id, B)]))
      for (const id of tipuri) {
        if (stari.get(id) !== 'da') continue
        for (const alta of implicate(id).keys()) {
          expect(stari.get(alta), `${id}, deci și ${alta}: ${JSON.stringify(B)}`).toBe('da')
          vazute.add(`${id} ${alta}`)
        }
      }
      // cele două opuse răspund la fel de sigur
      expect(stari.get('singulara'), JSON.stringify(B)).toBe({ da: 'nu', nu: 'da', 'la limită': 'la limită' }[stari.get('nesingulara')!])
    }
    expect(combinatii.size).toBe(tipuri.length * 5 * 7)
    // un da sigur la dominanța pe coloane, lângă care pivotul 3 · 10⁻¹⁰ singur pare 0
    for (const id of ['dominantaColoane', 'nesingulara', 'lider']) expect(stare(id, [[3e-10, 4], [1e-10, 6]]), id).toBe('da')
    // toate implicațiile dintre naturile care se pot verifica au fost puse la încercare
    for (const id of tipuri) for (const alta of implicate(id).keys()) expect(vazute.has(`${id} ${alta}`), `${id} ${alta}`).toBe(true)
  })

  it('nicio legătură dintre tipurile de matrice nu lipsește: ce ține pe toate valorile este declarat', () => {
    const tipuri = NATURI.filter((d) => d.tip === 'matrice' && d.patrata && d.incalca).map((d) => d.id)
    for (const id of tipuri) {
      const rnd = generator(5)
      const valori = Array.from({ length: NR }, (_, k) => valoare(natura(id)!, 1 + (k % 8), rnd).v)
      const tin = tipuri.filter((alta) => valori.every((v) => are(alta, v)))
      expect(tin.sort(), id).toEqual([...implicate(id).keys()].filter((x) => tipuri.includes(x)).sort())
    }
  })

  it('drumul numește naturile dintre cele două, iar locul este al ultimei implicații', () => {
    const d = implicate('diagonala')
    expect(d.get('diagonala')).toEqual({ prin: [] })
    expect(d.get('simetrica')).toEqual({ prin: [], sursa: undefined })
    expect(d.get('banda')).toEqual({ prin: ['bidiagonalaInf', 'tridiagonala', 'hessenberg'], sursa: undefined })
    expect(textSursa(implicate('spd').get('lider')!.sursa!).ro).toBe('Cursul II')
    // toate valorile proprii ale unei matrice pozitiv definite sunt pozitive, deci cea mai mare este dominantă
    expect(textSursa(implicate('spd').get('cuValoareDominanta')!.sursa!).ro).toBe('cartea cursului, Problema 1.30')
    expect(textSursa(implicate('spd').get('nesingulara')!.sursa!).ro).toBe('cartea cursului, Problema 1.22')
    expect(textSursa(implicate('dominanta').get('nesingulara')!.sursa!).ro).toBe('cartea cursului, Problema 4.38')
    // problema cere doar ca A să fie nesingulară; că fiecare A[k] este și ea dominantă decurge din definiție
    expect(implicate('dominanta').get('lider')).toEqual({ prin: [] })
    // valorile proprii ale unei matrice triunghiulare sunt pe diagonală
    expect(implicate('triunghiularaUnitate').get('cuValoareDominanta')).toEqual({ prin: [] })
    for (const id of ['nesingulara', 'lider']) expect(implicate('superiorBanda').has(id), id).toBe(true)
    // o matrice diagonală este și triunghiulară, în amândouă felurile
    expect([d.get('inferior'), d.get('superior')]).toEqual([{ prin: ['bidiagonalaInf'] }, { prin: ['bidiagonalaSup'] }])
    // una triunghiulară poate avea un zero pe diagonală, deci poate fi singulară
    for (const id of ['nesingulara', 'lider', 'diagonalaNenula']) expect([implicate('inferior').has(id), implicate('superior').has(id)], id).toEqual([false, false])
    // forma pătrată vine din câmpul `patrata`, nu dintr-o implicație scrisă
    expect(implicate('spd').has('patrata')).toBe(true)
    expect(implicate('liniiNenule').has('patrata')).toBe(false)
    // iar ce implică ea trece la toate naturile unei matrice pătrate, și la cele fără nicio implicație scrisă
    const patrate = NATURI.filter((x) => x.patrata).map((x) => x.id)
    expect(patrate.filter((id) => !implicate(id).has('inalta'))).toEqual([])
    expect([implicate('spd').get('inalta'), implicate('patrata').get('inalta')]).toEqual([{ prin: ['patrata'] }, { prin: [] }])
    expect(implicate('oarecare').has('inalta')).toBe(false)
  })

  it('o bandă generată cu lățimile cerute le are, dar fără ele poate fi plină, deci nu implică natura bandă', () => {
    for (const id of ['bandaLider', 'bandaNesingulara']) {
      expect(implicate(id).has('banda'), id).toBe(false)
      const rnd = generator(73)
      for (const l of [[0, 0], [1, 2], [2, 1], [4, 4]] as [number, number][]) for (let k = 0; k < 40; k++) expect(are('banda', genereaza({ tip: 'matrice', natura: id, forma: [5, 5], latimi: l }, rnd), { latimi: l }), id).toBe(true)
      expect(Array.from({ length: 40 }, () => genereaza({ tip: 'matrice', natura: id, forma: [5, 5], latimi: [4, 4] }, rnd)).some((A) => !are('banda', A)), id).toBe(true)
    }
  })

  it('locul unei implicații este un slide care există sau un loc din carte', () => {
    const litere = (t: string) => t.replace(/[ᵐ×ˣⁿ]/g, (c) => ({ 'ᵐ': 'm', '×': 'x', 'ˣ': 'x', 'ⁿ': 'n' })[c]!).normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g, '')
    for (const d of NATURI) for (const { sursa } of d.implica ?? []) if (sursa?.doc === 'slide') expect((TITLURI as Record<string, string[]>)[sursa.curs].map(litere), `${d.id}: ${sursa.titlu}`).toContain(litere(sursa.titlu))
  })
})

// μ = yᵀAy / yᵀy este o valoare proprie a lui A exact când (yᵀy) A - (yᵀAy) I este singulară
const peValoareProprie = (A: number[][], y: number[]) => {
  const [yy, yAy] = [y, peVector(A, y)].map((v) => v.reduce((s, x, i) => s + x * y[i], 0))
  return rang(A.map((l, i) => l.map((x, j) => yy * x - (i === j ? yAy : 0)))) < y.length
}

describe('valorile care au doar definiția naturii', () => {
  it.each(NATURI.filter((d) => d.incalca).map((d) => [d.id, d] as const))('%s: "oricare" îi respectă definiția, ca și "genereaza"', (id, d) => {
    for (const fel of ['oricare', 'genereaza'] as const) {
      const rnd = generator(31)
      for (let k = 0; k < NR; k++) {
        const { v, l } = valoare(d, 1 + (k % 8), rnd, fel)
        expect(are(id, v, l), `${fel}: ${JSON.stringify(v)}`).toBe(true)
      }
    }
  })

  // ce poate avea o valoare cu natura aceasta, dar generatorul butonului "aleator" ocolește; la urmă, de
  // câte ori se vede cel puțin în 300 de valori, când nu ajunge o dată
  const inPlus: [Natura, string, (v: any, cu: Valoare[]) => boolean, number?][] = [
    ['inferior', 'cu un zero pe diagonală', (A) => !are('diagonalaNenula', A)],
    ['superior', 'cu un zero pe diagonală', (A) => !are('diagonalaNenula', A)],
    ['diagonala', 'singulară', (A) => rang(A) < 4],
    ['bidiagonalaInf', 'singulară', (A) => rang(A) < 4],
    ['bidiagonalaSup', 'singulară', (A) => rang(A) < 4],
    ['tridiagonala', 'cu un pivot nul', (A) => !are('lider', A)],
    ['hessenberg', 'cu un pivot nul', (A) => !are('lider', A)],
    ['hessenbergInf', 'cu un pivot nul', (A) => !are('lider', A)],
    ['banda', 'cu lățimi mai mari decât 2', (A) => A[3][0] !== 0],
    ['dominanta', 'cu dominanța la limită', (A) => A.some((l: number[], i: number) => Math.abs(l[i]) <= 2 * l.reduce((s, x, j) => s + (i === j ? 0 : Math.abs(x)), 0))],
    ['dominantaColoane', 'cu dominanța la limită', (A) => A.some((_: number[], j: number) => Math.abs(A[j][j]) <= 2 * A.reduce((s: number, l: number[], i: number) => s + (i === j ? 0 : Math.abs(l[j])), 0))],
    ['lider', 'singulară', (A) => rang(A) < 4, 30],
    ['spd', 'cu a_11 care nu este pătrat perfect', (A) => !Number.isInteger(Math.sqrt(A[0][0]))],
    ['semidefinita', 'de rang cel mult 1', (A) => rang(A) <= 1],
    ['ortogonala', 'cu mai mult de patru zecimale', (A) => A.flat().some((x: number) => Math.abs(x * 1e4 - Math.round(x * 1e4)) > 1e-6)],
    ['triunghiularaUnitate', 'superior triunghiulară', (A) => are('superior', A) && !are('diagonala', A)],
    ['permutare', 'matricea unitate', (A) => are('diagonala', A)],
    ['unitatePlusRang1', 'singulară', (A) => rang(A) < 4],
    ['cuValoareDominanta', 'cu valoarea dominantă neîntreagă', (A) => Math.abs(razaSpectrala(A) - Math.round(razaSpectrala(A))) > 0.01],
    ['pornire', 'cu o componentă dominantă mică', (y, [A]) => {
      // vectorul propriu dominant al lui Aᵀ, prin iterațiile metodei puterii
      let w = [1, 2, 3, 5]
      for (let k = 0; k < 200; k++) {
        const z = peVector(transpusa(A as number[][]), w)
        w = z.map((x) => x / norma(z))
      }
      return Math.abs(w.reduce((s, x, i) => s + x * y[i], 0)) < 0.19 * norma(y)
    }],
    ['pornireInversa', 'cu câtul Rayleigh o valoare proprie', (y, [A]) => peValoareProprie(A as number[][], y)],
    ['latime', 'zero', (r) => r === 0],
    ['indice', 'egală cu ultimul indice', (k) => k === 4],
    ['toleranta', 'peste 0.01', (t) => t > 0.01],
    ['iteratii', 'sub 20', (k) => k < 20],
  ]
  it.each(inPlus)('%s: "oricare" dă și o valoare %s, pe care "genereaza" nu o dă', (id, _, areCeva, celPutin = 1) => {
    const cate = (fel: 'oricare' | 'genereaza') => {
      const rnd = generator(13)
      return Array.from({ length: NR }, () => valoare(natura(id)!, 4, rnd, fel)).filter(({ v, l }) => areCeva(v, l.cu)).length
    }
    expect(cate('oricare')).toBeGreaterThanOrEqual(celPutin)
    expect(cate('genereaza')).toBe(0)
  })

  it('butonul "aleator" nu arată mereu un tip mai îngust decât cel ales, iar unde o face pentru rulare, textul lui o spune', () => {
    // aproape orice matrice simetrică are o valoare proprie dominantă, deci nici ea, nici forma pătrată nu spun ceva
    const tipuri = NATURI.filter((d) => d.tip === 'matrice' && d.patrata && d.incalca && !['patrata', 'cuValoareDominanta'].includes(d.id)).map((d) => d.id)
    const inPlus: Record<Natura, Natura[]> = {}
    for (const id of STRUCTURI) {
      const rnd = generator(79)
      // ce are fiecare valoare generată cu tipul, la ordinul 4, fără ca tipul să o implice
      const valori = Array.from({ length: NR }, () => genereaza({ tip: 'matrice', natura: id, forma: [4, 4] }, rnd))
      const tin = tipuri.filter((alta) => !implicate(id).has(alta) && valori.every((v) => are(alta, v)))
      if (tin.length) inPlus[id] = tin.sort()
    }
    const DIAGONALA_NENULA = ['diagonalaNenula', 'lider', 'nesingulara']
    expect(inPlus).toEqual({
      diagonala: ['diagonalaNenula', 'dominanta', 'dominantaColoane', 'lider', 'nesingulara'],
      inferior: DIAGONALA_NENULA,
      superior: DIAGONALA_NENULA,
      bidiagonalaInf: DIAGONALA_NENULA,
      bidiagonalaSup: DIAGONALA_NENULA,
      // ca eliminarea fără pivotare și metodele iterative să nu împartă la 0
      tridiagonala: DIAGONALA_NENULA,
      hessenberg: DIAGONALA_NENULA,
      hessenbergInf: DIAGONALA_NENULA,
      triunghiularaUnitate: ['hessenbergInf', 'inferior'],
      unitatePlusRang1: ['nesingulara'],
      lider: ['nesingulara'],
    })
    const spune: [string, RegExp][] = [
      ['diagonala', /nesingulară$/],
      ['inferior', /diagonala nenulă$/],
      ['superior', /diagonala nenulă$/],
      ['bidiagonalaInf', /nesingulară$/],
      ['bidiagonalaSup', /nesingulară$/],
      ...['tridiagonala', 'hessenberg', 'hessenbergInf'].map((id): [string, RegExp] => [id, /diagonala nenulă și toate submatricele lider principale nesingulare/]),
      ['triunghiularaUnitate', /inferior triunghiulară unitate/],
      ['unitatePlusRang1', /nesingulară$/],
      ['lider', /toate submatricele lider principale nesingulare/],
    ]
    expect(spune.map(([id]) => id).sort()).toEqual(Object.keys(inPlus).sort())
    for (const [id, text] of spune) expect(natura(id)!.aleator?.ro, id).toMatch(text)
    // iar cele al căror fel de a fi generate nu se ghicește din nume îl spun
    for (const id of ['semidefinita', 'ortogonala', 'singulara', 'spd', 'cuValoareDominanta']) expect(natura(id)!.aleator, id).toBeDefined()
  })

  it('textele butonului sunt adevărate la orice algoritm: dominanța nu promite nimic metodei puterii, iar rotațiile își schimbă și semnele', () => {
    // valorile proprii sunt (-13 ± i√15)/2, două cu același modul: metoda puterii nu converge pe ea
    const A = [[-6, 2], [-2, -7]]
    expect([are('dominanta', A), are('cuValoareDominanta', A)]).toEqual([true, false])
    const { ro, en } = natura('dominanta')!.aleator!
    expect([ro, en]).toEqual([expect.stringMatching(/pe ea converg Jacobi și Gauss-Seidel$/), expect.stringMatching(/Jacobi and Gauss-Seidel converge on it$/)])
    const rnd = generator(5)
    for (let k = 0; k < NR; k++) for (const metoda of ['jacobi', 'gs'] as const) expect(razaSpectrala(matriceIteratie(genereaza({ tip: 'matrice', natura: 'dominanta', forma: [2 + (k % 5), 2] }, rnd) as number[][], metoda))).toBeLessThan(1)
    // la ordinul 2, cele două rotații cu cosinusul și sinusul acestea, sau niciuna, cu liniile în amândouă ordinele
    const rotatii = [[[1, 0], [0, 1]], [[0.6, -0.8], [0.8, 0.6]], [[0.8, -0.6], [0.6, 0.8]]].flatMap(([a, b]) => [`${a},${b}`, `${b},${a}`])
    const Q = Array.from({ length: NR }, () => genereaza({ tip: 'matrice', natura: 'ortogonala', forma: [2, 2] }, rnd) as number[][])
    expect(Q.some((x) => rotatii.includes(String(x)))).toBe(true)
    expect(Q.some((x) => !rotatii.includes(String(x)))).toBe(true)
    expect([natura('ortogonala')!.aleator!.ro, natura('ortogonala')!.aleator!.en]).toEqual([expect.stringMatching(/unele cu semnul schimbat$/), expect.stringMatching(/some of them with the sign changed$/)])
    // pe coloane, pivotul pe care îl alege pivotarea parțială este mereu cel de pe diagonală
    for (let k = 0; k < NR; k++) expect(calculeaza('GPP', genereaza({ tip: 'matrice', natura: 'dominantaColoane', forma: [2 + (k % 5), 2] }, rnd) as number[][])!.P!.every((l, i) => l[i] === 1)).toBe(true)
    expect(natura('dominantaColoane')!.aleator!.ro).toMatch(/pivotarea parțială nu schimbă nicio linie$/)
  })

  it('o matrice ortogonală generată are cel puțin jumătate din elemente nenule, și la ordinul 8, cu cel mult trei zecimale', () => {
    const rnd = generator(83)
    for (let n = 1; n <= 8; n++) {
      const nenule = Array.from({ length: 101 }, () => {
        const Q = genereaza({ tip: 'matrice', natura: 'ortogonala', forma: [n, n] }, rnd) as number[][]
        expect(Q.flat().every((x) => Number(x.toFixed(3)) === x)).toBe(true)
        expect(are('ortogonala', Q)).toBe(true)
        return Q.flat().filter((x) => x !== 0).length
      }).sort((a, b) => a - b)
      expect(nenule[50], `ordinul ${n}`).toBeGreaterThanOrEqual((n * n) / 2)
    }
  })

  it('pornirea generată pentru metoda puterii inverse ocolește valorile proprii ale oricărei matrice și nu este nulă', () => {
    const rnd = generator(17)
    const y = (cu: Valoare | undefined, n: number) => genereaza({ tip: 'vector', natura: 'pornireInversa', forma: [n, 1], cu }, rnd) as number[]
    // matrice cu valori proprii neîntregi: 0.5 și 1.5, apoi (5 ± √33)/2
    for (const A of [[[0.5, 0], [0, 1.5]], [[1, 2], [3, 4]], [[3, 1, 0], [1, 3, 0], [0, 0, 0.25]]]) for (let k = 0; k < 200; k++) expect(peValoareProprie(A, y(A, A.length)), JSON.stringify(A)).toBe(false)
    // la I orice cât este 1, deci alt vector nu există, iar fără o matrice pătrată nu se știe nimic despre el
    for (const cu of [[[1, 0], [0, 1]], [[7]], undefined, [[1, 2, 3], [4, 5, 6]]]) for (let k = 0; k < 200; k++) expect(are('nenul', y(cu, cu ? cu.length : 1 + (k % 2)))).toBe(true)
    expect(natura('pornireInversa')!.aleator).toEqual({ ro: 'aleator: un vector nenul al cărui cât Rayleigh yᵀAy/yᵀy nu este, când se poate, o valoare proprie a lui A', en: 'random: a nonzero vector whose Rayleigh quotient yᵀAy/yᵀy is not, when possible, an eigenvalue of A' })
  })

  it('o valoare fără `oricare` vine de la `genereaza`, iar una de alt tip primește forma ei', () => {
    expect(oricare('nesingulara', [3, 3], generator(2))).toEqual(genereaza({ tip: 'matrice', natura: 'nesingulara', forma: [3, 3] }, generator(2)))
    expect(oricare('spd', [3, 5], generator(2))).toHaveLength(3)
    expect((oricare('spd', [3, 5], generator(2)) as number[][])[0]).toHaveLength(3)
    expect(() => oricare('inexistenta', [2, 2], generator(1))).toThrow('inexistenta')
  })

  it('G merge pe toate tridiagonalele din meniu, dar nu pe toate matricele tridiagonale', () => {
    const G = parseaza(algoritm('G')!.sursa)
    // fiecare numărătoare de la aceeași sămânță: 249 se schimbă doar dacă se schimbă `oricare`
    const merg = (gen: (rnd: () => number) => Valoare) => {
      const rnd = generator(11)
      return Array.from({ length: NR }, () => gen(rnd)).filter((A) => urma(G, { A }).final === 'gata').length
    }
    for (const id of ['tridiagonala', 'hessenberg', 'hessenbergInf']) for (const n of [1, 2, 4, 8]) expect(merg((rnd) => genereaza({ tip: 'matrice', natura: id, forma: [n, n] }, rnd)), `${id}, ordinul ${n}`).toBe(300)
    expect(merg((rnd) => oricare('tridiagonala', [4, 4], rnd))).toBe(249)
  })
})

describe('întrebarea "are valoarea această natură?"', () => {
  it('cere tipul naturii și lățimile sau valorile de care depinde ea', () => {
    expect(are('simetrica', [[1, 2], [2, 1]])).toBe(true)
    expect(are('simetrica', [[1, 2], [3, 1]])).toBe(false)
    expect(are('simetrica', [[1, 2, 3], [2, 1, 0]])).toBe(false)
    expect(are('simetrica', [1, 2])).toBe(false)
    expect(are('nenul', [0, 1])).toBe(true)
    expect(are('nenul', 1)).toBe(false)
    expect(are('compatibil', [1, 2], { cu: [[[1, 0], [0, 0]]] })).toBe(false)
    expect(are('banda', [[1, 2, 0], [0, 1, 2], [0, 0, 1]], { latimi: [0, 1] })).toBe(true)
    expect(are('banda', [[1, 2, 0], [0, 1, 2], [0, 0, 1]], { latimi: [0, 0] })).toBe(false)
  })

  it('o natură care doar se generează sau care nu există nu primește un răspuns', () => {
    expect(() => are('asemenea', [[1]])).toThrow('asemenea')
    expect(() => are('inexistenta', [[1]])).toThrow('inexistenta')
  })
})

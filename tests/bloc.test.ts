import { describe, expect, it } from 'vitest'
import { BIBLIOTECA, algoritm } from '../src/biblioteca'
import type { Etapa } from '../src/biblioteca/fisa'
import { cardIteratie, carduri, peBlocuri, pozitiaIteratiei, rulareaPeBlocuri, type Card, type RandCard } from '../src/bloc'
import type { Instr } from '../src/motor/ast'
import { urma, type Intrari, type Optiuni } from '../src/motor/interpretor'
import { latexScris } from '../src/motor/latex'
import { parseaza } from '../src/motor/parser'
import { opriri } from '../src/niveluri'

const exemplul = (id: string): Intrari => algoritm(id)!.fisa!.exemple[0].valori
const etapeDin = (id: string): Etapa[] => algoritm(id)!.fisa!.etape

// o rulare cu tactele și cardurile ei
function ruleaza(sursa: string, intrari: Intrari, etape: Etapa[] | null = null, optiuni: Optiuni = { culori: true }) {
  const program = parseaza(sursa)
  const rez = urma(program, intrari, optiuni)
  const { tact: tacte, iteratie } = opriri(program, rez, etape)
  const date = { program, intrari, rez, etape, tacte, optiuni }
  return { ...date, iteratie, carduri: carduri(date) }
}
const alLui = (id: string, intrari = exemplul(id), optiuni?: Optiuni) => ruleaza(algoritm(id)!.sursa, intrari, etapeDin(id), optiuni)

// formula fără comenzile LaTeX, ca în curs: "a(2:3, 1) ← a(2:3, 1) / a_11 = [1; 0.01] / 2 = [0.5; 0.005]"
const curat = (tex: string): string =>
  tex
    .replace(/\\htmlClass\{[^}]*\}/g, '')
    .replace(/\\begin\{bmatrix\} /g, '[')
    .replace(/ \\end\{bmatrix\}/g, ']')
    .replace(/ \\\\ /g, '; ')
    .replace(/ & /g, ' ')
    .replace(/\\leftrightarrow/g, '↔')
    .replace(/\\leftarrow/g, '←')
    .replace(/\\(left|right|;) ?/g, '')
    .replace(/\\cdot/g, '·')
    .replace(/\\!/g, '')
    .replace(/,\\,/g, ', ')
    .replace(/\\,/g, ' ')
    .replace(/\\mu/g, 'μ')
    .replace(/\\nu/g, 'ν')
    .replace(/\\sigma/g, 'σ')
    .replace(/\{([^{}]*)\}/g, '$1')
    .replace(/\{([^{}]*)\}/g, '$1')
    .replace(/ +/g, ' ')
const formule = (c: Card): string[] => c.randuri.map((r) => curat(r.tex))
// forma scurtă: operanzii cu numele lor
const scurt = (r: RandCard): string => r.parti!.numere.map((b) => curat(b.tex) + (b.nume ? `<${b.rol === 'inainte' ? 'înainte' : curat(b.nume)}>` : '')).join('')

describe('rescrierea buclelor pe blocuri', () => {
  const instructiuni = (lista: Instr[]): Instr[] => lista.flatMap((s) => [s, ...('corp' in s ? instructiuni(s.corp) : [])])
  const scrise = (sursa: string) =>
    instructiuni(peBlocuri(parseaza(sursa)).program.instr).flatMap((s) => (s.tip === 'atrib' ? [`${s.linie}: ${curat(`${latexScris(s.tinta)} \\leftarrow ${latexScris(s.expr)}`)}`] : []))

  it('scrie eliminarea ca operație pe bloc și lasă bucla exterioară', () => {
    const { program, inlocuite } = peBlocuri(parseaza(algoritm('G')!.sursa))
    expect(inlocuite).toBe(3)
    expect(program.instr.map((s) => s.tip)).toEqual(['peste', 'pentru'])
    expect(scrise(algoritm('G')!.sursa)).toEqual([
      '4: a(k + 1:n, k) ← a(k + 1:n, k) / a_kk',
      '7: a(k + 1:n, k + 1:n) ← a(k + 1:n, k + 1:n) - μ(k + 1:n, k) a(k, k + 1:n)',
    ])
  })

  it('scrie o sumă și o acumulare ca produs de blocuri', () => {
    expect(scrise(algoritm('LU')!.sursa)[0]).toBe('4: a(k:n, k) ← a(k:n, k) - l(k:n, 1:k - 1) u(1:k - 1, k)')
    expect(scrise(algoritm('matmul')!.sursa).at(-1)).toBe('6: c(1:m, j) ← c(1:m, j) + a(1:m, 1:l) b(1:l, j)')
    // linia l_kj intră transpusă în produs
    expect(scrise(algoritm('CHOL')!.sursa).at(-1)).toBe('7: a(k + 1:n, k) ← (a(k + 1:n, k) - l(k + 1:n, 1:k - 1) l(k, 1:k - 1)^T) / l_kk')
  })

  it('mută capetele intervalului odată cu indicele', () => {
    const bucla = (corp: string, interval: string) => scrise(`pentru k = 1 : n-1\n    pentru i = ${interval}\n        ${corp}`)
    expect(bucla('y_i ← x_{i-1}', 'k+1 : n')).toEqual(['3: y(k + 1:n) ← x(k:n - 1)'])
    expect(bucla('y_i ← x_{i+1} / 2', '1 : n-1')).toEqual(['3: y(1:n - 1) ← x(2:n) / 2'])
    expect(bucla('y_i ← x_i', 'n-1 : -1 : k')).toEqual(['3: y(k:n - 1) ← x(k:n - 1)'])
  })

  it('lasă pe elemente ce nu are o formă pe bloc', () => {
    const ramane = (corp: string, interval = '1 : n') => expect(peBlocuri(parseaza(`pentru k = 1 : 2\n    pentru i = ${interval}\n        ${corp}`)).inlocuite, corp).toBe(0)
    ramane('a_ii ← a_ii / 2') // o diagonală
    ramane('y_i ← x_{p_i}') // indici dintr-un vector
    ramane('y_i ← x_i / z_i') // împărțire element cu element
    ramane('y_i ← x_i', '1 : 2 : n') // din doi în doi
    // bucla de pe primul nivel dă iterațiile; forma scurtă este o singură instrucțiune
    expect(peBlocuri(parseaza('pentru i = 1 : n\n    y_i ← x_i')).inlocuite).toBe(0)
    expect(peBlocuri(parseaza('y_i ← x_i, i = 1 : n')).inlocuite).toBe(1)
  })
})

describe('cardul nu arată alt calcul decât urma', () => {
  it('o recurență rămâne pe elemente: blocul ar citi valorile vechi', () => {
    const sursa = 'pentru k = 1 : 1\n    pentru i = 2 : n\n        x_i ← x_i + x_{i-1}'
    const r = ruleaza(sursa, { x: [1, 1, 1, 1] })
    // rescrierea există și dă altceva
    const { program } = peBlocuri(parseaza(sursa))
    expect(urma(program, { x: [1, 1, 1, 1] }).stare.x.d).toEqual([1, 2, 2, 2])
    expect(r.rez.stare.x.d).toEqual([1, 2, 3, 4])
    expect(formule(r.carduri[1])).toEqual(['x_2 ← x_2 + x_1 = 1 + 1 = 2', 'x_3 ← x_3 + x_2 = 1 + 2 = 3', 'x_4 ← x_4 + x_3 = 1 + 3 = 4'])
  })

  it('cu t cifre, o rescriere care adună în altă ordine nu se păstrează', () => {
    // scăzute pe rând din 1, cele două produse de 0.0004 se pierd; adunate întâi, ar da 1 - 0.0008 = 0.999
    const sursa = 'pentru k = 1 : 1\n    pentru j = 1 : n\n        s ← s - x_j y_j'
    const intrari = { x: [0.0004, 0.0004], y: [1, 1], s: 1 }
    expect(ruleaza(sursa, intrari).carduri[1].randuri).toHaveLength(1)
    const cu3 = ruleaza(sursa, intrari, null, { culori: true, cifre: 3 })
    expect(cu3.rez.scalari.s).toBe(1)
    expect(cu3.carduri[1].randuri).toHaveLength(2)
    // la fel la numere foarte mici, unde diferența este sub toleranța dublei precizii
    const mici = { x: [4e-21, 4e-21], y: [1, 1], s: 1e-14 }
    expect(rulareaPeBlocuri(ruleaza(sursa, mici, null, { cifre: 6 })).inlocuite).toBe(0)
  })

  it('în dublă precizie, un bloc nu scrie altfel niciun număr de pe ecran', () => {
    // 10¹⁶ - 1 - 1 rămâne 10¹⁶, iar 10¹⁶ - (1 + 1) este 9999999999999998: aproape egale, dar scrise diferit
    const sursa = 'pentru k = 1 : 1\n    pentru j = 1 : n\n        s ← s - x_j y_j'
    const r = ruleaza(sursa, { x: [1, 1], y: [1, 1], s: 1e16 })
    expect(r.rez.scalari.s).toBe(1e16)
    expect(rulareaPeBlocuri(r).inlocuite).toBe(0)
  })

  it('nici un rezultat trecător, acoperit până la sfârșitul tactului, nu diferă', () => {
    const sursa = 'pentru k = 1 : 1\n    pentru j = 1 : n\n        s ← s - x_j y_j\n    s ← 0'
    const etape = [{ linii: [2, 4] as [number, number], tex: '', text: { ro: '', en: '' } }]
    const r = ruleaza(sursa, { x: [0.0004, 0.0004], y: [1, 1], s: 1 }, etape, { culori: true, cifre: 3 })
    expect(rulareaPeBlocuri(r).inlocuite).toBe(0)
  })

  it.each(BIBLIOTECA.map((a) => a.id))('%s: rândurile sunt formule ale motorului, cu toți operanzii numiți', (id) => {
    for (const { valori, cifre } of algoritm(id)!.fisa!.exemple)
      for (const t of [cifre, 3]) {
        const r = alLui(id, valori, { culori: true, cifre: t })
        const pe = rulareaPeBlocuri(r)
        const motor = new Set([...r.rez.pasi, ...pe.rez.pasi].map((p) => p.formula))
        expect(r.carduri).toHaveLength(r.tacte.length)
        r.carduri.forEach((c, k) => {
          expect(c.randuri.length > 0 || c.faraRanduri !== null || r.tacte[k].fel !== 'lucru', `tactul ${k}`).toBe(true)
          for (const x of c.randuri) {
            if (x.schimb) continue
            // formula cu un interval gol este refăcută din părți, cu 0 în loc de tablouri fără elemente
            expect(motor.has(x.tex) || !!x.parti?.numere.some((b) => b.gol), x.tex).toBe(true)
            expect(x.tex).not.toContain('\\begin{bmatrix}  \\end{bmatrix}')
            // niciun tablou desfășurat nu rămâne fără nume
            // un apel nu are părți: formula lui numește doar tablourile
            for (const b of x.parti?.numere ?? []) if (b.linii) expect(b.nume, x.tex).toBeTruthy()
          }
        })
      }
  })
})

describe('cardurile pe exemplele din curs', () => {
  it('GPP: tactul 4 este operația cursului pe bloc, într-un singur rând', () => {
    const c = alLui('GPP').carduri
    expect(formule(c[4])).toEqual(['a(2:3, 2:3) ← a(2:3, 2:3) - μ(2:3, 1) a(1, 2:3) = [2 0; 1 1] - [0.5; 0.005] · [0 1] = [2 -0.5; 1 0.995]'])
    expect(c[4]).toMatchObject({ ramase: 0, faraRanduri: null })
    expect(scurt(c[4].randuri[0])).toBe('[2 0; 1 1]<înainte> - [0.5; 0.005]<μ(2:3, 1)> · [0 1]<a(1, 2:3)>')
    expect(c[4].randuri[0].parti!.numere.map((b) => b.linii)).toEqual([2, undefined, 2, undefined, 1])
    expect(formule(c[3])).toEqual(['a(2:3, 1) ← μ(2:3, 1) = a(2:3, 1) / a_11 = [1; 0.01] / 2 = [0.5; 0.005]'])
    expect(c[3].randuri[0].parti!.numere.at(-1)).toMatchObject({ rol: 'pivot' })
    // un bloc de un singur element este instrucțiunea din urmă
    expect(formule(c[8])).toEqual(['a_33 ← a_33 - μ_32 a_23 = 0.995 - 0.5 · (-0.5) = 1.245'])
    expect(c[8].randuri[0].fel).toBe('instructiune')
  })

  it('GPP 5 x 5: blocul are și un element calculat cu numere', () => {
    const A = [[1, 2, 0, 0, 0], [3, 1, 1, 0, 0], [0, 4, 1, 2, 0], [0, 0, 1, 3, 1], [0, 0, 0, 2, 1]]
    const [r] = alLui('GPP', { A }).carduri[4].randuri
    expect(r).toMatchObject({ fel: 'bloc', scrise: 16, element: { nume: 'A', i: 2, j: 2 } })
    expect(curat(r.element!.tex)).toBe('a_22 ← a_22 - μ_21 a_12 = 2 - 0.3333 · 1 = 1.667')
    // un element scris de mai mulți pași nu are un singur calcul de arătat
    expect(alLui('matmul').carduri[2].randuri[0].element).toBeUndefined()
  })

  it('QR: tactul 3 are ν și coloana', () => {
    const c = alLui('QR').carduri[3]
    expect(formule(c)).toEqual([
      'ν ← (\\sum_i=1^3 u_i1 a_i2) / \\beta_1 = ((1.667 · 3 + (-0.3333) · 1 + 0.6667 · (-1))) / 1.667 = 2.4',
      'a(1:3, 2) ← a(1:3, 2) - ν u(1:3, 1) = [3; 1; -1] - 2.4 · [1.667; -0.3333; 0.6667] = [-1; 1.8; -2.6]',
    ])
    expect(scurt(c.randuri[1])).toBe('[3; 1; -1]<înainte> - 2.4<ν> · [1.667; -0.3333; 0.6667]<u(1:3, 1)>')
  })

  it('peste patru rânduri, cardul le numără pe celelalte', () => {
    const c = alLui('SQR').carduri[9]
    expect(c.randuri).toHaveLength(4)
    expect(c.ramase).toBe(1)
  })

  it('interschimbarea este un rând, la locul ei', () => {
    const c = alLui('GPP').carduri
    expect(formule(c[2])).toEqual(['a(1, 1:3) ↔ a(3, 1:3): [0.01 1 1] ↔ [2 0 1]'])
    expect(c[2].randuri[0].schimb).toEqual({ nume: 'A', pe: 'linii', unu: 1, doi: 3, de: 1, la: 3 })
    // k și i_k egale: nimic nu s-a mutat
    expect(c[6].randuri[0].schimb).toMatchObject({ unu: 2, doi: 2 })
    // la S_GPP, b_k și b_{p_k} se schimbă înaintea eliminării
    const [schimb, eliminare] = alLui('S_GPP').carduri[9].randuri
    expect([curat(schimb.tex), schimb.schimb]).toEqual(['b_1 ↔ b_2: 4 ↔ 5', { nume: 'b', pe: 'linii', unu: 1, doi: 2 }])
    expect(curat(eliminare.tex)).toBe('b(2:3) ← b(2:3) - b_1 μ(2:3, 1) = [4; 4] - 5 · [0.5; 0.5] = [1.5; 1.5]')
    const coloane = (cu: string) => ruleaza(`pentru k = 1 : 1\n    pentru i = 1 : m\n        a_ik ↔ a_{i,${cu}}`, { A: [[1, 2], [3, 4]] }).carduri[1].randuri
    expect(coloane('k+1').map((r) => [curat(r.tex), r.schimb!.pe])).toEqual([['a(1:2, 1) ↔ a(1:2, 2): [1; 3] ↔ [2; 4]', 'coloane']])
    expect(coloane('k').map((r) => r.schimb)).toEqual([{ nume: 'A', pe: 'coloane', unu: 1, doi: 1, de: 1, la: 2 }])
  })

  it('un tact care nu calculează spune ce a făcut', () => {
    const gol = (id: string, k: number, intrari?: Intrari) => {
      const c = alLui(id, intrari).carduri[k]
      expect(c.randuri).toEqual([])
      return [c.faraRanduri!.fel, curat(c.faraRanduri!.tex), c.matrice]
    }
    expect(gol('QR', 7)).toEqual(['gol', 'j = 3 : 2', null])
    // pe bloc, x_5 ← x_5 - u(5, 6:5) x(6:5) ar părea o operație
    expect(gol('UTRISb', 2)).toEqual(['gol', 'j = 6 : 5', null])
    expect(gol('LU', 6)).toEqual(['gol', 'j = 4 : 3', null])
    expect(gol('matmul', 3)).toEqual(['antet', 'j ← 2', null])
    expect(gol('SQR', 11)).toEqual(['fie', 'x ← 0 (2)', null])
    // trecerea oprită de maxiter
    const [fel, tex] = gol('MP', 4, { ...exemplul('MP'), maxiter: 0 })
    expect([fel, tex]).toEqual(['conditie', expect.stringContaining('1 > 0')])
  })

  it('un produs de blocuri fără niciun termen este 0', () => {
    const [r] = alLui('LU').carduri[1].randuri
    expect(r.tex).toContain('= \\begin{bmatrix} 1 \\\\ 2 \\\\ 1 \\end{bmatrix} - 0 = \\begin{bmatrix} 1 \\\\ 2 \\\\ 1 \\end{bmatrix}')
    expect(r.tex).toContain('\\underbrace{l(1\\!:\\!3,\\,1\\!:\\!0)\\,u(1\\!:\\!0,\\,1)}_{\\text{nimic de adunat}}')
  })
})

describe('desfacerea formulei', () => {
  // cardul unei singure instrucțiuni, cu formula scrisă altfel de motor
  const parti = (sursa: string, intrari: Intrari, schimba = (f: string) => f) => {
    const r = ruleaza(sursa, intrari)
    const rez = { ...r.rez, pasi: r.rez.pasi.map((p) => ({ ...p, formula: p.formula && schimba(p.formula) })) }
    return carduri({ ...r, rez })[1].randuri[0].parti
  }

  it('ține semnul dinaintea rezultatului: = sau ≈', () => {
    const cinci = { x: [1, 2, 3] }
    expect(parti('y ← x_1 / 3', cinci)).toMatchObject({ semn: '=', rezultat: { tex: '0.3333' } })
    expect(parti('y ← x_1 / 3', cinci, (f) => f.replace(' = 0.3333', ' \\approx 0.3333'))).toMatchObject({ semn: '\\approx', rezultat: { tex: '0.3333' } })
  })

  it('un număr cu o putere a lui 10 este un singur operand', () => {
    const p = parti('y ← x_1 x_2 - x_3', { x: [2e-7, 3, 4e-8] })!
    expect(p.numere.flatMap((b) => (b.nume ? [[curat(b.nume), curat(b.tex)]] : []))).toEqual([['x_1', '2 · 10^-7'], ['x_2', '3'], ['x_3', '4 · 10^-8']])
  })

  it('o formulă pe care nu o recunoaște rămâne întreagă', () => {
    const r = ruleaza('y ← x_1 + x_2', { x: [1, 2] })
    const rez = { ...r.rez, pasi: r.rez.pasi.map((p) => ({ ...p, formula: p.formula?.replace(' + ', ' \\oplus ') })) }
    const [rand] = carduri({ ...r, rez })[1].randuri
    expect(rand.parti).toBeUndefined()
    expect(rand.tex).toContain('\\oplus')
  })
})

describe('matricea etapei', () => {
  it('este cea din fișă, cu numerele de la sfârșitul tactului', () => {
    const c = alLui('GPP').carduri
    expect(c.map((x) => x.matrice?.nume)).toEqual([undefined, undefined, 'P_{1}', undefined, 'M_{1}', undefined, 'P_{2}', undefined, 'M_{2}', undefined])
    expect(c[2].matrice!.tablou.d).toEqual([0, 0, 1, 0, 1, 0, 1, 0, 0])
    expect(c[4].matrice!.tablou.d).toEqual([1, 0, 0, -0.5, 1, 0, -0.005, 0, 1])
  })

  it('lipsește la o etapă fără matrice și la un pseudocod fără etape, iar cardurile rămân', () => {
    const { sursa } = algoritm('G')!
    const fara = ruleaza(sursa, exemplul('G'), etapeDin('G').map(({ matrice: _, ...e }) => e))
    expect(fara.carduri.map((c) => c.matrice)).toEqual(fara.carduri.map(() => null))
    const propriu = ruleaza(sursa, exemplul('G'))
    expect(propriu.carduri.map(formule)).toEqual(alLui('G').carduri.map(formule))
  })
})

describe('opțiunile rulării', () => {
  it('ajung la rularea pe blocuri', () => {
    expect(alLui('GPP', undefined, {}).carduri[4].randuri[0].tex).toMatch(/htmlClass/)
    expect(alLui('GPP', undefined, { culori: false }).carduri[4].randuri[0].tex).not.toMatch(/htmlClass/)
    // cifrele, date în opțiuni sau alături
    const r = alLui('GPP', { A: [[3, 1], [1, 1]] }, { culori: true, cifre: 3 })
    const cu = curat(r.carduri[3].randuri[0].tex)
    expect(cu).toContain('0.333')
    expect(carduri({ ...r, optiuni: { culori: true }, cifre: 3 }).map(formule)).toEqual(r.carduri.map(formule))
  })

  it('o rulare oprită are carduri până la oprire', () => {
    const r = alLui('GPP', { A: [[0, 1, 1], [0, 2, 1], [0, 1, 3]] })
    expect(r.rez.final).toBe('eroare')
    expect(r.carduri).toHaveLength(r.tacte.length)
  })
})

describe('cardul unei iterații', () => {
  const iteratie = (id: string, k: number, intrari?: Intrari) => {
    const r = alLui(id, intrari)
    return cardIteratie(r, r.iteratie[k])
  }

  it('GPP: câte un rând pe etapă, cu rezultatul ei', () => {
    const { randuri, bucla } = iteratie('GPP', 1)
    expect(randuri.map((r) => [r.etapa, ...r.linii])).toEqual([[0, 4, 5], [1, 6, 7], [2, 8, 9], [3, 10, 12]])
    expect(randuri.map((r) => r.schimbare)).toEqual([
      { fel: 'numar', tex: 'i_{k}', dupa: [3] },
      { fel: 'schimb', schimb: { nume: 'A', pe: 'linii', unu: 1, doi: 3, de: 1, la: 3 } },
      { fel: 'tablou', nume: 'A', i: 2, j: 1, m: 2, n: 1, dupa: [0.5, 0.005] },
      { fel: 'tablou', nume: 'A', i: 2, j: 2, m: 2, n: 2, dupa: [2, -0.5, 1, 0.995] },
    ])
    expect(bucla).toBeNull()
  })

  it('JACOBI: valorile dinainte și de după, apoi condiția buclei', () => {
    // a șasea trecere, după oprirea dinaintea buclei
    const { randuri, bucla } = iteratie('JACOBI', 7)
    const cifre = (d?: number | number[]) => [d ?? []].flat().map((x) => Number(x.toPrecision(4)))
    expect(randuri.map(({ schimbare: s }) => (s && 'dupa' in s ? [cifre(s.inainte), cifre(s.dupa)] : s))).toEqual([
      [[], [6.833, -3.03]],
      [[6.842, -2.665], [6.833, -3.03]],
      [[0.1498], [0.02157]],
    ])
    expect(bucla).toMatchObject({ linie: 3, tex: 'e > \\mathit{tol}', op: '>', dreapta: 0.001, continua: true })
    expect(cifre(bucla!.stanga)).toEqual([0.02157])
    expect(iteratie('JACOBI', 13).bucla).toMatchObject({ continua: false })
    // oprirea dinaintea buclei nu are condiție de încheiat
    expect(iteratie('JACOBI', 1).bucla).toBeNull()
  })

  it('INV_GPP: apelul lui UINV scrie triunghiul superior, iar multiplicatorii de sub el nu sunt rezultatul etapei', () => {
    expect(iteratie('INV_GPP', 2).randuri.map((r) => r.schimbare)).toEqual([{ fel: 'elemente', nume: 'A', cate: 6 }])
  })

  it('arată rezultatul etapei, nu o copiere, o componentă sau un contor', () => {
    const rezultate = (id: string, k: number) =>
      iteratie(id, k).randuri.map(({ schimbare: s }) => (s === null ? null : s.fel === 'tablou' ? `${s.nume} ${s.m}x${s.n}` : s.fel === 'numar' ? `${s.tex}: ${s.dupa.length}` : s.fel))
    // σ ← ‖x‖; σ ← sgn σ este o singură valoare; β_k ← u_kk este o componentă a lui u
    expect(rezultate('QR', 1)).toEqual(['\\sigma: 1', 'A 3x1', 'A 3x1', 'a_{11}: 1'])
    expect(rezultate('QR', 2)[2]).toBe('gol')
    // t ← a_kk și a_kk ← t doar pun deoparte elementul lui R
    expect(rezultate('SQR', 3)).toEqual(['b 3x1'])
    expect(rezultate('CHOL', 1)[0]).toBe('a_{11}: 1')
    // α se calculează la fiecare linie a lui A
    expect(rezultate('KACZMARZ', 2)[0]).toBe('\\alpha: 2')
    expect(rezultate('MPI', 2)).toEqual(['\\mu: 1', 'B 4x4', 'z 4x1', 'e: 1'])
    expect(rezultate('matmul', 2)).toEqual([null, 'C 3x1'])
  })
})

describe('locul unei iterații', () => {
  it('numără trecerile prin bucle, nu opririle', () => {
    const pozitii = (id: string) => {
      const { iteratie: l } = alLui(id)
      return l.slice(1).map((_, k) => pozitiaIteratiei(l, k + 1)).map((p) => ('nr' in p ? `${p.fel} ${p.nr}/${p.din}` : p.fel))
    }
    expect(pozitii('GPP')).toEqual(['iteratie 1/2', 'iteratie 2/2', 'incheiere'])
    expect(pozitii('JACOBI').slice(0, 2)).toEqual(['inainte', 'iteratie 1/12'])
    expect(pozitii('SQR')).toEqual(['iteratie 1/6', 'iteratie 2/6', 'iteratie 3/6', 'iteratie 4/6', 'intre', 'iteratie 5/6', 'iteratie 6/6', 'dupa', 'incheiere'])
    expect(pozitii('RFG')).toEqual(['parte 1/3', 'parte 2/3', 'parte 3/3', 'incheiere'])
  })
})

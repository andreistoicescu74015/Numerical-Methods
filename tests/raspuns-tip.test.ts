// Răspunsul unei operații pe pagina unui tip (src/tipuri/_raspuns.ts), pe pagini mici, făcute aici: câte una pentru fiecare
// ramură a regulii. Cele zece răspunsuri ale paginii tridiagonale stau în tests/tipuri-tridiagonala.test.ts.
import { describe, expect, it } from 'vitest'
import { STRUCTURI, are, oricare } from '../src/natura'
import { algoritm } from '../src/biblioteca'
import { NOTIUNI } from '../src/notiuni'
import { NUME_OPERATII, TEXTE_TIPURI } from '../src/texte/tipuri'
import { desenTip, esteDeTip, felurile, randOperatie, raspunsOperatie, textConfirmare } from '../src/tipuri'
import { OPERATII, type Afirmatie, type Conditie, type Factor, type Latimi, type Matrice, type OperatieTip, type Rezultat, type Text } from '../src/tipuri/_forma'
import { calculeaza, nuAre } from '../src/tipuri/_operatii'
import { BENZI, CERE, DIN_DEFINITIE } from '../src/tipuri/_raspuns'
import { generator } from './ajutor'
import { LIMBI } from './nume-naturi'
import { OPERATIA, greseliLimbi } from './pagina-tip'
import { greseliText, intreaga, netradus } from './tipare'

const text = { ro: '', en: '' }
const afirma = (operatie: OperatieTip, rest: object) => ({ operatie, text, motiv: text, ...rest }) as Afirmatie
// 'U:superior' sau, despre rezultatul însuși, 'superior'
const rez = (r: string | Rezultat): Rezultat => {
  if (typeof r !== 'string') return r
  const [natura, factor] = r.split(':').reverse()
  return { natura, ...(factor && { factor: factor as Factor }) }
}
const da = (operatie: OperatieTip, r: (string | Rezultat)[], rest: object = {}) => afirma(operatie, { are: r.map(rez), ...rest })
const nu = (operatie: OperatieTip, r: string | Rezultat, rest: object = {}) => afirma(operatie, { nuAre: rez(r), ...rest })
// naturile paginii sau, când sunt mai multe, și care dintre ele sunt tipul din titlu
type Naturi = string[] | { naturi: string[]; tipul: string[] }
const NUME_FEL: Record<string, Text> = { inferior: { ro: 'inferior', en: 'lower' }, superior: { ro: 'superior', en: 'upper' }, triunghiularaUnitate: { ro: 'unitate', en: 'unit' } }
const pagina = (n: Naturi, afirmatii: Afirmatie[]) => ({ ...(Array.isArray(n) ? { naturi: n } : n), litere: { A: 'A', B: 'B' }, feluri: NUME_FEL, afirmatii, faraAfirmatie: {} })
const banda = (latimi: Rezultat['latimi'], factor?: Factor): Rezultat => ({ natura: 'banda', latimi, factor })
const cu = (natura: string, litera: string, doar?: 'AB' | 'BA') => ({ cu: { natura, litera, doar } })
const nesingulara = { daca: ['nesingulara'] }

// răspunsul și felurile, sau perechile de feluri, rămase fără unul, pentru singura operație a paginii
const raspunsul = (naturi: Naturi, ...a: Afirmatie[]) => {
  const { raspuns, nespuse, perechiNespuse } = raspunsOperatie(pagina(naturi, a), a[0].operatie)
  return [`${raspuns}`, ...(nespuse.length ? [`fără ${nespuse}`] : []), ...perechiNespuse.map((x) => `fără ${x.join(' cu ')}`)].join(', ')
}
// rândul ei, în cuvinte
const inCuvinte = (r: ReturnType<typeof randOperatie>) => {
  const [ro, en] = LIMBI.map((l) => [r.raspuns, ...r.conditii, r.nota].flatMap((x) => x?.[l] ?? []).join(' | '))
  return { ro, en }
}
const randul = (naturi: Naturi, ...a: Afirmatie[]) => inCuvinte(randOperatie(pagina(naturi, a), a[0].operatie))

const TRID = ['tridiagonala']
const TRIUNGHI = { naturi: ['inferior', 'superior', 'triunghiularaUnitate'], tipul: ['inferior', 'superior', 'triunghiularaUnitate'] }
const DOUA_FELURI = { naturi: ['inferior', 'superior'], tipul: ['inferior', 'superior'] }
const DEFINITA = { naturi: ['spd', 'semidefinita'], tipul: ['spd'] }
const NESINGULARA = { naturi: ['nesingulara', 'singulara'], tipul: ['nesingulara'] }
const NESPUS = 'null, fără tridiagonala'

describe('ce știe regula despre naturi, factori și operații', () => {
  const rnd = generator(11)
  const matrice = Array.from({ length: 400 }, (_, k) => oricare(['patrata', 'simetrica', 'spd', 'lider', 'nesingulara', 'singulara'][k % 6], [2 + (k % 3), 2 + (k % 3)], rnd) as Matrice)

  it('lățimile unei naturi care cere doar zerouri sunt cele din desenul ei', () => {
    const n = 6
    const dinDesen = (id: string): Latimi => {
      const nenule = desenTip(id, n)!.nenul.flatMap((l, i) => l.flatMap((x, j) => (x ? [[i - j, j - i]] : [])))
      return [0, 1].map((k) => Math.max(...nenule.map((x) => x[k]))).map((x) => (x === n - 1 ? Infinity : x)) as Latimi
    }
    for (const id of Object.keys(BENZI)) expect(BENZI[id], id).toEqual(dinDesen(id))
    // celelalte cer și altceva decât zerouri, sau nu cer niciunul
    for (const id of STRUCTURI) if (!(id in BENZI) && id !== 'banda' && id !== 'triunghiularaUnitate') expect(dinDesen(id), id).toEqual([Infinity, Infinity])
  })

  it('ce este un factor din definiție este la orice matrice', () => {
    for (const o of ['G', 'GPP', 'ldlt', 'cholesky', 'qr', 'pasQR'] as const)
      for (const A of matrice) {
        const d = calculeaza(o, A)
        if (d) for (const f of OPERATII[o]) for (const id of DIN_DEFINITIE[f]) if (!(o === 'cholesky' && id === 'triunghiularaUnitate')) expect(are(id, d[f as Factor]!), `${o}, ${f}: ${id}`).toBe(true)
      }
  })

  it('o operație se poate face exact când matricea are ce cere ea', () => {
    for (const [o, cerute] of Object.entries(CERE)) {
      let [face, nuFace] = [0, 0]
      for (const A of matrice) {
        if (cerute.some((id) => !are(id, A) && !nuAre(id, A))) continue
        const sePoate = cerute.every((id) => are(id, A))
        expect(calculeaza(o as OperatieTip, A) !== null, `${o} pe ${JSON.stringify(A)}`).toBe(sePoate)
        if (sePoate) face++
        else nuFace++
      }
      expect(Math.min(face, nuFace), o).toBeGreaterThan(20)
    }
  })
})

describe('răspunsul, din ce spun afirmațiile', () => {
  it('tipul se păstrează când rezultatul îl are, sau are unul mai îngust', () => {
    expect(raspunsul(TRID, da('suma', ['tridiagonala']))).toBe('pastreaza')
    expect(raspunsul(TRID, da('suma', ['bidiagonalaInf']))).toBe('pastreaza')
    expect(raspunsul(['simetrica'], da('suma', ['spd']))).toBe('pastreaza')
    // un tip mai larg nu spune nimic: poate fi doar o margine
    expect(raspunsul(TRID, da('suma', ['hessenberg']))).toBe(NESPUS)
    expect(raspunsul(['spd'], da('suma', ['simetrica']))).toBe('null, fără spd')
    // două zerouri puse împreună: și superior, și inferior Hessenberg
    expect(raspunsul(TRID, da('suma', ['hessenberg', 'hessenbergInf']))).toBe('pastreaza')
  })

  it('lățimile unei benzi se compară cu ale tipului, de fiecare parte a diagonalei', () => {
    const suma = (r: number, q: number) => raspunsul(TRID, da('suma', [banda([r, q])]))
    expect([suma(1, 1), suma(0, 1), suma(2, 1), suma(1, 2)]).toEqual(['pastreaza', 'pastreaza', NESPUS, NESPUS])
    const deSub = (r: number, q: number) => raspunsul(['hessenberg'], da('suma', [banda([r, q])]))
    expect([deSub(1, Infinity), deSub(1, 3), deSub(2, 0)]).toEqual(['pastreaza', 'pastreaza', 'null, fără hessenberg'])
    // la un produs cu o matrice de altă natură se adună lățimile ei, nu încă o dată ale tipului
    expect(raspunsul(TRID, da('produs', [banda(([r, q], [s, p]) => [r + s, q + p])], cu('diagonala', 'D')))).toBe('pastreaza')
    // un tip care nu este o bandă nu se compară prin lățimi
    expect(raspunsul(['simetrica'], da('suma', [banda([1, 1])]))).toBe('null, fără simetrica')
  })

  it('fiecare factor trebuie să aibă tipul, și cel despre care pagina nu spune nimic', () => {
    expect(raspunsul(TRID, da('G', ['L:bidiagonalaInf', 'U:bidiagonalaSup']))).toBe('pastreaza')
    expect(raspunsul(TRID, da('G', ['L:bidiagonalaInf', banda([0, 2], 'U')]))).toBe(NESPUS)
    expect(raspunsul(TRID, da('G', ['L:bidiagonalaInf']))).toBe(NESPUS)
    // D și U au tipul, L nu îl are: [4 2; 2 2] dă L = [1 0; 0.5 1], iar [2 1; 3 4], L = [1 0; 1.5 1]
    expect(raspunsul(['simetrica'], da('ldlt', ['L:triunghiularaUnitate', 'D:diagonala']))).toBe('null, fără simetrica')
    expect(raspunsul(['spd'], da('ldlt', ['D:spd']))).toBe('null, fără spd')
    expect(raspunsul(['dominanta'], da('G', ['L:triunghiularaUnitate', 'U:dominanta']))).toBe('null, fără dominanta')
    // zerourile factorului se adaugă la ce se spune despre el: U este și superior triunghiular
    expect(raspunsul(TRID, da('GPP', ['L:bidiagonalaInf', banda([5, 1], 'U')]))).toBe('pastreaza')
    expect(raspunsul(['diagonala'], da('cholesky', [banda([0, 3], 'L')]))).toBe('pastreaza')
  })

  it('un factor poate avea tipul din definiția lui, dar numai atât nu răspunde', () => {
    // R este superior triunghiulară, deci și superior Hessenberg; despre Q o spune pagina
    expect(raspunsul(['hessenberg'], da('qr', ['Q:hessenberg']))).toBe('pastreaza')
    expect(raspunsul(['lider'], da('G', ['U:lider']))).toBe('pastreaza')
    // la Cholesky L nu are 1 pe diagonală
    expect(raspunsul(['cuValoareDominanta'], da('cholesky', ['L:inferior']))).toBe('null, fără cuValoareDominanta')
    expect(raspunsul(['triunghiularaUnitate'], da('cholesky', ['L:triunghiularaUnitate']))).toBe('pastreaza')
    expect(raspunsul(['triunghiularaUnitate'], da('G', ['L:triunghiularaUnitate']))).toBe('null, fără triunghiularaUnitate')
    // ce este un factor la orice matrice nu spune nimic despre tip
    expect(raspunsul(['hessenberg'], da('GPP', ['L:triunghiularaUnitate', 'U:superior']))).toBe('null, fără hessenberg')
    expect(raspunsul(['hessenbergInf'], da('cholesky', ['L:inferior']))).toBe('null, fără hessenbergInf')
    expect(raspunsul(['inferior'], da('cholesky', ['L:nesingulara']))).toBe('null, fără inferior')
    expect(raspunsul(['ortogonala'], da('qr', ['Q:ortogonala']))).toBe('null, fără ortogonala')
    expect(raspunsul(['superior'], da('GPP', ['L:diagonala', 'U:nesingulara']))).toBe('pastreaza')
    expect(raspunsul(['superior'], da('GPP', ['U:nesingulara']))).toBe('null, fără superior')
    // Q și R sunt doar drumul până la rezultatul unui pas QR
    expect(raspunsul(TRID, da('pasQR', ['tridiagonala', 'Q:hessenberg']))).toBe('pastreaza')
    expect(raspunsul(TRID, nu('pasQR', 'R:tridiagonala'))).toBe(NESPUS)
  })

  it('P nu se judecă: spune doar ordinea liniilor', () => {
    const lu = da('GPP', ['L:lider', 'U:lider'])
    expect(raspunsul(['lider'], lu)).toBe('pastreaza')
    expect(raspunsul(['lider'], lu, nu('GPP', 'P:lider'))).toBe('pastreaza')
    expect(raspunsul(['lider'], nu('GPP', 'P:lider'))).toBe('null, fără lider')
    expect(raspunsul(['permutare'], da('GPP', ['P:permutare']))).toBe('null, fără permutare')
  })

  it('două afirmații, câte una despre fiecare factor, răspund împreună când țin pe aceleași matrice', () => {
    const [l, u] = [da('G', ['L:bidiagonalaInf']), da('G', ['U:bidiagonalaSup'])]
    expect(raspunsul(TRID, l, u)).toBe('pastreaza')
    // U doar la una simetrică: răspunsul este despre acelea, iar despre celelalte nu spune nimic
    const simetrica = { daca: ['simetrica'] }
    expect(raspunsul(TRID, l, da('G', ['U:bidiagonalaSup'], simetrica))).toBe(`pastreaza, fără tridiagonala`)
    expect(randul(TRID, l, da('G', ['U:bidiagonalaSup'], simetrica)).ro).toBe('se păstrează | când se poate face: A cu submatricele lider nesingulare | pentru A simetrică')
    // și despre același rezultat: superior și inferior Hessenberg, spuse separat
    expect(raspunsul(TRID, da('produs', ['hessenberg']), da('produs', ['hessenbergInf']))).toBe('pastreaza')
    expect(raspunsul(TRID, da('produs', ['hessenberg']), da('produs', ['hessenbergInf'], cu('diagonala', 'D')))).toBe(NESPUS)
    // ce spune o afirmație despre alt fel nu se adună
    expect(raspunsul(DOUA_FELURI, da('GPP', ['L:diagonala'], { din: 'inferior' }), da('GPP', ['U:diagonala'], { din: 'superior' }))).toBe('null, fără inferior,superior')
  })

  it('tipul se pierde când rezultatul nu îl are, sau nu are ceva ce are orice matrice a tipului', () => {
    expect(raspunsul(TRID, nu('inversa', 'tridiagonala'))).toBe('nuPastreaza')
    expect(raspunsul(TRID, nu('inversa', 'hessenberg'))).toBe('nuPastreaza')
    expect(raspunsul(['spd'], nu('produs', 'simetrica'))).toBe('nuPastreaza')
    // "nu este inferior bidiagonală" nu spune că nu este tridiagonală
    expect(raspunsul(TRID, nu('inversa', 'bidiagonalaInf'))).toBe(NESPUS)
    expect(raspunsul(TRID, nu('inversa', 'simetrica'))).toBe(NESPUS)
  })

  it('un factor fără o parte din zerourile tipului îl pierde: celelalte le are la orice matrice', () => {
    // L este inferior triunghiular, deci dacă nu este bidiagonal nu este nici tridiagonal
    expect(raspunsul(TRID, nu('GPP', 'L:bidiagonalaInf'))).toBe('nuPastreaza')
    expect(raspunsul(TRID, nu('qr', 'R:bidiagonalaSup'))).toBe('nuPastreaza')
    expect(raspunsul(['hessenberg'], nu('GPP', 'L:bidiagonalaInf'))).toBe('nuPastreaza')
    // Q poate fi nenul de amândouă părțile
    expect(raspunsul(TRID, nu('qr', 'Q:bidiagonalaInf'))).toBe(NESPUS)
    expect(raspunsul(TRID, nu('qr', 'R:diagonala'))).toBe(NESPUS)
    const nuR = (r: number, q: number) => raspunsul(TRID, nu('qr', banda([r, q], 'R')))
    expect([nuR(0, 1), nuR(1, 2), nuR(0, 0)]).toEqual(['nuPastreaza', 'nuPastreaza', NESPUS])
  })

  it('depinde când se păstrează cu o condiție și se pierde cu alta', () => {
    expect(raspunsul(TRID, da('pasQR', ['tridiagonala'], { daca: ['simetrica'] }), nu('pasQR', 'tridiagonala'))).toBe('depinde')
    // un factor care are tipul nu acoperă unul care îl pierde, cu aceleași condiții
    expect(raspunsul(['spd'], da('ldlt', ['D:spd']), nu('ldlt', 'L:simetrica'))).toBe('nuPastreaza')
    expect(raspunsul(TRID, da('GPP', ['U:bidiagonalaSup'], { daca: ['simetrica'] }), nu('GPP', 'L:bidiagonalaInf'))).toBe('nuPastreaza')
  })

  it('fără nicio afirmație despre rezultat nu este niciun răspuns', () => {
    const stare = (...a: Afirmatie[]) => raspunsul(TRID, ...a)
    expect(raspunsOperatie(pagina(TRID, []), 'suma')).toMatchObject({ raspuns: null, nespuse: [] })
    // doar oprirea: nicio matrice despre al cărei rezultat să se spună ceva
    expect(stare(afirma('G', { nuMerge: true, exemplu: { A: [[0, 1], [1, 0]] } }))).toBe('null')
    expect(stare(afirma('G', { seFace: true }))).toBe(NESPUS)
  })

  it('o afirmație mai generală decât cele care răspund rămâne fără răspuns', () => {
    const lata = da('pasQR', ['hessenberg'], nesingulara)
    const simetrica = da('pasQR', ['tridiagonala'], { daca: ['simetrica', 'nesingulara'] })
    expect(raspunsul(TRID, lata, simetrica)).toBe('pastreaza, fără tridiagonala')
    expect(raspunsul(TRID, lata, simetrica, nu('pasQR', 'tridiagonala', nesingulara))).toBe('depinde')
    // cea care răspunde este la fel de generală
    expect(raspunsul(TRID, lata, da('pasQR', ['tridiagonala'], nesingulara))).toBe('pastreaza')
    // un produs cu o matrice diagonală nu răspunde pentru două matrice ale tipului, nici AD pentru DA
    const lat = da('produs', [banda([2, 2])])
    const cuD = (doar?: 'AB' | 'BA') => da('produs', ['tridiagonala'], cu('diagonala', 'D', doar))
    expect(raspunsul(TRID, lat, cuD())).toBe('pastreaza, fără tridiagonala')
    expect(raspunsul(TRID, da('produs', [banda([2, 2])], cu('diagonala', 'D', 'BA')), cuD('AB'))).toBe('pastreaza, fără tridiagonala')
    expect(raspunsul(TRID, da('produs', [banda([2, 2])], cu('diagonala', 'D', 'BA')), cuD())).toBe('pastreaza')
    expect(raspunsul(TRID, da('produs', [banda([2, 2])], cu('superior', 'U')), cuD())).toBe('pastreaza, fără tridiagonala')
    // ce cere operația nu este o condiție în plus
    expect(raspunsul(TRID, da('G', ['L:bidiagonalaInf', 'U:bidiagonalaSup'], { daca: ['lider'] }), afirma('G', { seFace: true, daca: ['dominanta'] }))).toBe('pastreaza')
  })
})

describe('pagina benzii, cu lățimile matricei', () => {
  const B = ['banda']
  const NIMIC = 'null, fără banda'
  type L = Rezultat['latimi']

  it('rezultatul are cel mult diagonalele matricei, la orice lățimi', () => {
    const unar = (o: OperatieTip, latimi: L, factor?: Factor, rest = {}) => raspunsul(B, da(o, [banda(latimi, factor)], rest))
    const lu = (u: L) => raspunsul(B, da('G', [banda(([r]) => [r, 0], 'L'), banda(u, 'U')]))
    expect([lu(([, q]) => [0, q]), lu(([r, q]) => [0, r + q])]).toEqual(['pastreaza', NIMIC])
    expect(unar('pasQR', ([r]) => [r, Infinity])).toBe(NIMIC)
    // la transpusă lățimile își schimbă locul; la altceva, nu mai este banda matricei
    expect(unar('transpusa', ([r, q]) => [q, r])).toBe('pastreaza')
    expect(unar('inversa', ([r, q]) => [q, r])).toBe(NIMIC)
    // la una simetrică r și q sunt egale, chiar dacă simetria vine din altă natură
    expect(unar('pasQR', ([r]) => [r, r])).toBe(NIMIC)
    expect(unar('pasQR', ([r]) => [r, r], undefined, { daca: ['simetrica'] })).toBe('pastreaza')
    expect(unar('pasQR', ([r]) => [r, r], undefined, { daca: ['spd'] })).toBe('pastreaza')
    // un factor diagonal este în orice bandă; "este bandă", fără lățimi, este și un produs mai lat
    expect(raspunsul(B, da('qr', ['Q:diagonala', banda(([, q]) => [0, q], 'R')]))).toBe('pastreaza')
    expect(raspunsul(B, da('suma', ['banda']))).toBe(NIMIC)
    expect(raspunsul(B, da('inversa', ['tridiagonala']))).toBe(NIMIC)
  })

  it('o sumă are lățimile celei mai late dintre cele două, un produs le adună', () => {
    const doi = (o: 'suma' | 'produs', latimi: L, rest = {}) => raspunsul(B, da(o, [banda(latimi)], rest))
    expect(doi('suma', ([r, q], [s, p]) => [Math.max(r, s), Math.max(q, p)])).toBe('pastreaza')
    expect(doi('produs', ([r, q], [s, p]) => [r + s, q + p])).toBe(NIMIC)
    expect(doi('suma', ([r], [, p]) => [r, p])).toBe('pastreaza')
    // o matrice diagonală nu lățește banda, una tridiagonală da
    expect(doi('produs', ([r, q], [s, p]) => [r + s, q + p], cu('diagonala', 'D'))).toBe('pastreaza')
    expect(doi('produs', ([r, q], [s, p]) => [r + s, q + p], cu('tridiagonala', 'T'))).toBe(NIMIC)
    expect(doi('produs', ([r, q], [s, p]) => [r + s, q + p], cu('ortogonala', 'Q'))).toBe(NIMIC)
  })

  it('un factor mai lat decât matricea pierde tipul', () => {
    expect(raspunsul(B, nu('inversa', 'banda'))).toBe('nuPastreaza')
    expect(raspunsul(B, nu('GPP', banda(([r]) => [r, 0], 'L')))).toBe('nuPastreaza')
    expect(raspunsul(B, nu('GPP', banda(([r, q]) => [0, r + q], 'U')))).toBe('nuPastreaza')
    expect(raspunsul(B, nu('GPP', banda(([r]) => [r - 1, 0], 'L')))).toBe(NIMIC)
    expect(raspunsul(B, nu('GPP', 'L:bidiagonalaInf'))).toBe(NIMIC)
    expect(raspunsul(B, nu('produs', banda(([r, q], [s, p]) => [Math.max(r, s), Math.max(q, p)])))).toBe('nuPastreaza')
    expect(raspunsul(B, nu('produs', banda((a) => a)))).toBe(NIMIC)
    // orice Hessenberg este bandă
    expect(raspunsul(['hessenberg'], nu('inversa', 'banda'))).toBe('nuPastreaza')
  })
})

describe('o pagină cu mai multe feluri', () => {
  const N = nesingulara

  it('un rezultat de alt fel al paginii trece în felul celălalt, nu se păstrează; un factor nu trece', () => {
    const transpusa = [{ din: 'inferior', natura: 'superior' }, { din: 'superior', natura: 'inferior' }]
    expect(randul(DOUA_FELURI, da('transpusa', transpusa))).toEqual({ ro: 'trece în felul celălalt', en: 'changes to the other kind' })
    expect(raspunsul(TRIUNGHI, da('transpusa', [...transpusa, { din: 'triunghiularaUnitate', natura: 'triunghiularaUnitate' }]))).toBe('trece')
    // U este superior triunghiular la orice matrice
    expect(raspunsul(DOUA_FELURI, da('GPP', ['U:superior'], { din: 'inferior' }))).toBe('null, fără inferior')
    expect(raspunsul(DOUA_FELURI, da('GPP', ['U:diagonala'], { din: 'inferior' }))).toBe('pastreaza')
    // "nu este inferior triunghiulară" nu adaugă nimic la "este superior triunghiulară"
    const nuEste = (fel: string) => nu('transpusa', fel, { din: fel })
    expect(raspunsul(DOUA_FELURI, da('transpusa', transpusa), nuEste('inferior'), nuEste('superior'))).toBe('trece')
    // și ce se spune despre una superior triunghiulară nu ia locul pierderii la una inferioară
    expect(randul(DOUA_FELURI, da('pasQR', ['superior'], { din: 'superior' }), nu('pasQR', 'inferior', { din: 'inferior' })).ro).toBe('depinde | se păstrează dacă A este superior triunghiulară')
    // dar când trece doar cu o condiție, pierderea rămâne
    expect(raspunsul(DOUA_FELURI, da('transpusa', ['superior'], { din: 'inferior', daca: ['simetrica'] }), nuEste('inferior'))).toBe('depinde')
    // o unitate nu este un fel în care să treacă o inferioară
    expect(raspunsul(TRIUNGHI, da('inversa', ['triunghiularaUnitate'], { din: 'inferior' }))).toBe('null, fără inferior')
    // un fel trece, celălalt rămâne
    expect(randul(DOUA_FELURI, da('pasQR', [{ din: 'inferior', natura: 'superior' }, { din: 'superior', natura: 'superior' }])).ro).toBe('depinde | se păstrează dacă A este superior triunghiulară')
    expect(randul(DOUA_FELURI, da('pasQR', ['superior'], { din: 'inferior' }), nu('pasQR', 'superior', { din: 'superior' })).ro).toBe('depinde | nu se păstrează dacă A este superior triunghiulară')
    // un rezultat de amândouă felurile își păstrează felul
    expect(raspunsul(DOUA_FELURI, da('inversa', ['diagonala']))).toBe('pastreaza')
    // un fel cuprins în celelalte se pierde: nu mai este vorba doar despre trecere
    expect(raspunsul(TRIUNGHI, da('transpusa', transpusa), nu('transpusa', 'triunghiularaUnitate', { din: 'triunghiularaUnitate' }))).toBe('depinde')
    // cu o condiție sau doar la un produs anume, rândul o spune
    expect(randul(DOUA_FELURI, da('produs', transpusa, cu('diagonala', 'D'))).ro).toBe('trece în felul celălalt | la AD și DA, cu D diagonală')
    expect(randul(DOUA_FELURI, da('pasQR', ['superior'], { din: 'inferior', ...N })).ro).toBe('trece în felul celălalt | pentru A inferior triunghiulară, nesingulară')
  })

  it('un fel cuprins în celelalte are nevoie de afirmația lui când acelea se păstrează', () => {
    const una = (fel: string) => ({ din: fel, natura: fel })
    const suma = da('suma', [una('inferior'), una('superior')])
    expect(raspunsOperatie(pagina(TRIUNGHI, [suma]), 'suma').nespuse).toEqual(['triunghiularaUnitate'])
    // [1 0; 1 1] + [1 0; 1 1] are 2 pe diagonală
    expect(randul(TRIUNGHI, suma, nu('suma', 'triunghiularaUnitate', { din: 'triunghiularaUnitate' }))).toEqual({
      ro: 'depinde | nu se păstrează dacă fiecare dintre A și B este triunghiulară unitate',
      en: 'depends | is not kept if each of A and B is unit triangular',
    })
    // un singur fel nu îl cuprinde
    expect(randul(TRIUNGHI, da('suma', [una('inferior')]), nu('suma', 'triunghiularaUnitate', { din: 'triunghiularaUnitate' })).ro).toBe('depinde | se păstrează dacă fiecare dintre A și B este inferior triunghiulară | pentru A și B, fiecare inferior triunghiulară sau triunghiulară unitate')
    // când celelalte se pierd în general, rândul spune deja că depinde
    expect(raspunsul(TRIUNGHI, da('suma', [una('inferior'), una('superior')], { daca: ['simetrica'] }), nu('suma', 'inferior', { din: 'inferior' }), nu('suma', 'superior', { din: 'superior' }))).toBe('depinde')
    expect(raspunsul(TRIUNGHI, da('GPP', ['L:diagonala'], { din: 'superior' }), nu('GPP', 'U:inferior', { din: 'inferior' }))).toBe('depinde')
    expect(raspunsOperatie(pagina(DOUA_FELURI, [suma]), 'suma').nespuse).toEqual([])
  })

  it('o sumă sau un produs care păstrează fiecare fel are nevoie de o afirmație despre două feluri diferite', () => {
    const una = (fel: string) => ({ din: fel, natura: fel })
    const fiecare = (o: OperatieTip) => da(o, [una('inferior'), una('superior')])
    const amestec = (o: OperatieTip, din: string, natura: string, doar?: 'AB' | 'BA') => nu(o, din, { din, ...cu(natura, 'W', doar) })
    // [1 0; 1 1] + [1 1; 0 1] nu este triunghiulară
    expect(raspunsul(DOUA_FELURI, fiecare('suma'))).toBe('pastreaza, fără inferior cu superior, fără superior cu inferior')
    expect(raspunsul(DOUA_FELURI, fiecare('suma'), amestec('suma', 'inferior', 'superior'))).toBe('depinde')
    expect(randul(DOUA_FELURI, fiecare('suma'), amestec('suma', 'inferior', 'superior'))).toEqual({
      ro: 'depinde | nu se păstrează la A + W, cu W superior triunghiulară, dacă A este inferior triunghiulară',
      en: 'depends | is not kept for A + W, with W upper triangular, if A is lower triangular',
    })
    // o unitate este deja inferioară sau superioară: nu este o pereche de feluri diferite
    expect(raspunsul(TRIUNGHI, fiecare('suma'), amestec('suma', 'inferior', 'superior'), nu('suma', 'triunghiularaUnitate', { din: 'triunghiularaUnitate' }))).toBe('depinde')
    // o afirmație adevărată care nu spune dacă tipul se păstrează nu răspunde: suma a două bidiagonale este tridiagonală
    const bidiagonale = { naturi: ['bidiagonalaInf', 'bidiagonalaSup'], tipul: ['bidiagonalaInf', 'bidiagonalaSup'] }
    const sume = (...a: Afirmatie[]) => raspunsul(bidiagonale, da('suma', [una('bidiagonalaInf'), una('bidiagonalaSup')]), ...a)
    expect(sume(da('suma', ['tridiagonala'], { din: 'bidiagonalaInf', ...cu('bidiagonalaSup', 'W') }))).toBe('pastreaza, fără bidiagonalaInf cu bidiagonalaSup, fără bidiagonalaSup cu bidiagonalaInf')
    expect(sume(da('suma', ['tridiagonala'], { din: 'bidiagonalaInf', ...cu('bidiagonalaSup', 'W') }), amestec('suma', 'bidiagonalaInf', 'bidiagonalaSup'))).toBe('depinde')
    // la un produs contează ordinea
    const produs = (...a: Afirmatie[]) => raspunsul(DOUA_FELURI, fiecare('produs'), ...a)
    expect(produs(amestec('produs', 'inferior', 'superior', 'AB'))).toBe('depinde, fără superior cu inferior')
    expect(produs(amestec('produs', 'inferior', 'superior', 'BA'))).toBe('depinde, fără inferior cu superior')
    expect(produs(amestec('produs', 'inferior', 'superior'))).toBe('depinde')
    expect(produs(amestec('produs', 'inferior', 'superior', 'AB'), amestec('produs', 'superior', 'inferior', 'AB'))).toBe('depinde')
    // o matrice de alt tip decât al paginii nu răspunde
    expect(produs(da('produs', [una('inferior'), una('superior')], cu('diagonala', 'D')))).toBe('pastreaza, fără inferior cu superior, fără superior cu inferior')
    // când rândul spune deja numai cazurile în care se păstrează, nu mai este nevoie
    expect(raspunsul(DOUA_FELURI, da('produs', [una('inferior'), una('superior')], cu('diagonala', 'D')), nu('produs', 'inferior', { din: 'inferior' }), nu('produs', 'superior', { din: 'superior' }))).toBe('depinde')
    // nici la o pagină cu un singur fel în titlu, sau la o operație cu o singură matrice
    expect(raspunsul(NESINGULARA, da('produs', [una('nesingulara'), una('singulara')]))).toBe('pastreaza')
    expect(raspunsul(DOUA_FELURI, da('inversa', [una('inferior'), una('superior')]))).toBe('pastreaza')
  })

  it('felul cerut în `daca` este ca felul din `din`', () => {
    expect(randul(DOUA_FELURI, da('suma', ['inferior'], { daca: ['inferior'] }))).toEqual({ ro: 'se păstrează | pentru A și B, fiecare inferior triunghiulară', en: 'is kept | for A and B, each lower triangular' })
    // și nu se spune de două ori
    const unitate = { din: 'triunghiularaUnitate', daca: ['triunghiularaUnitate'] }
    const amandoua = [da('inversa', ['inferior'], { din: 'inferior' }), da('inversa', ['superior'], { din: 'superior' })]
    expect(randul(TRIUNGHI, ...amandoua, nu('inversa', 'triunghiularaUnitate', unitate)).ro).toBe('depinde | nu se păstrează dacă A este triunghiulară unitate | când se poate face: A nesingulară')
    // nici nu lasă fără răspuns o afirmație care spune același fel prin `din`
    expect(raspunsul(TRIUNGHI, ...amandoua, da('inversa', ['triunghiularaUnitate'], unitate), afirma('inversa', { seFace: true, din: 'triunghiularaUnitate' }))).toBe('pastreaza')
  })

  it('fiecare fel are răspunsul lui, iar cele diferite se spun pe rând', () => {
    const superioara = da('qr', ['Q:diagonala', 'R:superior'], { din: 'superior', ...N })
    expect(randul(TRIUNGHI, superioara)).toEqual({ ro: 'se păstrează | pentru A superior triunghiulară, nesingulară', en: 'is kept | for A upper triangular, nonsingular' })
    expect(randul(TRIUNGHI, superioara, nu('qr', 'Q:inferior', { din: 'inferior', ...N }))).toEqual({
      ro: 'depinde | se păstrează dacă A este superior triunghiulară | pentru A nesingulară',
      en: 'depends | is kept if A is upper triangular | for A nonsingular',
    })
    // două afirmații despre același fel îl spun o singură dată
    expect(randul(TRIUNGHI, superioara, da('qr', ['Q:diagonala'], { din: 'superior', ...N }), nu('qr', 'Q:inferior', { din: 'inferior', ...N })).ro).toBe('depinde | se păstrează dacă A este superior triunghiulară | pentru A nesingulară')
    // o singură afirmație despre două feluri, cu câte un rezultat: superiorul își păstrează tipul, inferiorul nu
    expect(randul(['bidiagonalaInf', 'bidiagonalaSup'], da('GPP', [{ din: 'bidiagonalaSup', factor: 'L', natura: 'diagonala' }, { din: 'bidiagonalaSup', factor: 'U', natura: 'bidiagonalaSup' }, { din: 'bidiagonalaInf', factor: 'U', natura: 'bidiagonalaSup' }]), nu('GPP', 'L:bidiagonalaInf', { din: 'bidiagonalaInf' })).ro).toBe('depinde | se păstrează dacă A este superior bidiagonală')
    // o afirmație despre un fel, care nu răspunde
    expect(raspunsul(DOUA_FELURI, superioara, nu('qr', 'Q:diagonala', { din: 'inferior', ...N }))).toBe('pastreaza, fără inferior')
  })

  it('două afirmații, câte una despre fiecare fel, răspund pentru toată pagina, iar una singură își spune felul', () => {
    const suma = (fel: string) => da('suma', [fel], { din: fel })
    expect(randul(DOUA_FELURI, suma('inferior'), suma('superior')).ro).toBe('se păstrează')
    expect(randul(DOUA_FELURI, suma('inferior'))).toEqual({ ro: 'se păstrează | pentru A și B, fiecare inferior triunghiulară', en: 'is kept | for A and B, each lower triangular' })
  })

  it('răspunde doar pentru tipul din titlu: ce se spune despre cealaltă natură a paginii nu intră', () => {
    // suma a două matrice singulare nu contează, nici că una semidefinită oprește eliminarea
    expect(raspunsul(NESINGULARA, nu('suma', 'singulara', { din: 'singulara' }))).toBe('null')
    expect(randul(NESINGULARA, da('produs', [{ din: 'nesingulara', natura: 'nesingulara' }]), nu('produs', 'singulara', { din: 'singulara' })).ro).toBe('se păstrează')
    const oprire = (A: Matrice) => afirma('G', { nuMerge: true, exemplu: { A } })
    const fara = nu('G', 'U:simetrica', { din: 'spd' })
    expect(randul(DEFINITA, fara, oprire([[0, 0], [0, 1]])).ro).toBe('nu se păstrează')
    expect(randul(NESINGULARA, da('G', ['U:nesingulara'], { din: 'nesingulara', daca: ['lider'] }), oprire([[0, 1], [1, 0]])).ro).toBe('se păstrează | când se poate face: A cu submatricele lider nesingulare | se poate opri')
    // un rezultat singular nu păstrează tipul, deși pagina vorbește și despre el
    expect(raspunsul(NESINGULARA, da('suma', ['singulara'], { din: 'nesingulara' }))).toBe('null, fără nesingulara')
  })

  it('un rezultat cu `din` este doar al felului lui', () => {
    expect(raspunsul(DOUA_FELURI, da('inversa', [{ din: 'inferior', natura: 'inferior' }, { din: 'superior', natura: 'hessenberg' }]))).toBe('pastreaza, fără superior')
    expect(randul(['hessenberg', 'hessenbergInf'], nu('suma', { din: 'hessenberg', natura: 'banda' })).ro).toBe('nu se păstrează | pentru A și B, fiecare superior Hessenberg')
  })

  it('când se păstrează în general, rândul spune cazul în care nu', () => {
    const una = (fel: string) => ({ din: fel, natura: fel })
    expect(randul(TRIUNGHI, da('produs', [una('inferior'), una('superior')]), nu('produs', 'inferior', { din: 'inferior', ...cu('superior', 'U', 'AB') }))).toEqual({
      ro: 'depinde | nu se păstrează la AU, cu U superior triunghiulară, dacă A este inferior triunghiulară',
      en: 'depends | is not kept for AU, with U upper triangular, if A is lower triangular',
    })
  })
})

describe('răspunsul unui singur fel, ales din comutator', () => {
  const N = nesingulara
  const una = (fel: string, natura = fel) => ({ din: fel, natura })
  // pagina triunghiulară, cum o cere tabelul ei
  const produse = [
    da('produs', [una('inferior'), una('superior')]),
    da('produs', [una('inferior', 'triunghiularaUnitate'), una('superior', 'triunghiularaUnitate')], { daca: ['triunghiularaUnitate'] }),
    nu('produs', 'inferior', { din: 'inferior', ...cu('superior', 'W', 'AB') }),
  ]
  const gpp = [da('GPP', ['P:diagonala', 'L:diagonala'], { din: 'superior', ...N }), nu('GPP', 'U:diagonala', { din: 'inferior', ...N })]
  const t = { ...pagina(TRIUNGHI, [da('transpusa', [una('inferior', 'superior'), una('superior', 'inferior')]), ...produse, ...gpp]), faraAfirmatie: { ldlt: { ro: 'Cere o matrice simetrică.', en: 'It needs a symmetric matrix.' } } }
  const randuri = (o: OperatieTip, l: 'ro' | 'en' = 'ro') => [undefined, ...t.naturi].map((fel) => inCuvinte(randOperatie(t, o, fel))[l])

  it('felul unei afirmații vine din `din`, din natura cerută și din cea a celeilalte matrice', () => {
    expect(produse.map((a) => felurile(t, a))).toEqual([['inferior', 'superior'], ['triunghiularaUnitate'], ['inferior', 'superior']])
    expect(gpp.map((a) => felurile(t, a))).toEqual([['superior'], ['inferior']])
    expect(felurile(t, da('inversa', ['nesingulara']))).toEqual(t.naturi)
  })

  it('o eliminare care strică doar un fel: GPP pe o pagină cu inferior și superior', () => {
    // U nu este diagonal și este superior triunghiular, deci nu este inferior: felul inferior se pierde
    expect(randuri('GPP')).toEqual([
      'depinde | se păstrează dacă A este superior triunghiulară | pentru A nesingulară',
      'nu se păstrează | pentru A nesingulară',
      'se păstrează | pentru A nesingulară',
      'enunțuri doar despre: inferior, superior',
    ])
    expect([0, 3].map((k) => randuri('GPP', 'en')[k])).toEqual(['depends | is kept if A is upper triangular | for A nonsingular', 'statements only about: lower, upper'])
    expect([undefined, ...t.naturi].map((fel) => randOperatie(t, 'GPP', fel).afirmatii.length)).toEqual([2, 1, 1, 0])
  })

  it('fiecare fel se compară cu el însuși', () => {
    const trece = 'trece în felul celălalt'
    expect(randuri('transpusa')).toEqual([trece, trece, trece, 'enunțuri doar despre: inferior, superior'])
    const suma = (...a: Afirmatie[]) => raspunsOperatie(pagina(TRIUNGHI, a), 'suma', 'triunghiularaUnitate')
    const cuUnu = { daca: ['triunghiularaUnitate'] }
    // suma a două unitate rămâne triunghiulară, dar are 2 pe diagonală
    expect(suma(da('suma', [una('inferior'), una('superior')], cuUnu))).toMatchObject({ raspuns: null, nespuse: ['triunghiularaUnitate'] })
    expect(suma(nu('suma', 'triunghiularaUnitate', cuUnu)).raspuns).toBe('nuPastreaza')
  })

  it('o parte a unui fel nu răspunde pentru tot felul: rândul spune despre care este vorba', () => {
    const U = 'triunghiularaUnitate'
    // despre cele unitate, pe părți: cele inferioare sau cele superioare
    const jos = (o: OperatieTip, r: string[], rest = {}) => da(o, r, { din: 'inferior', daca: [U], ...rest })
    const sus = (o: OperatieTip, r: string[], rest = {}) => da(o, r, { din: 'superior', daca: [U], ...rest })
    const unitatea = (...a: Afirmatie[]) => {
      const p = pagina(TRIUNGHI, a)
      const { nespuse } = raspunsOperatie(p, a[0].operatie, U)
      // ce lipsește sub comutator lipsește și pe rândul paginii
      expect(raspunsOperatie(p, a[0].operatie).nespuse).toEqual(nespuse)
      return [inCuvinte(randOperatie(p, a[0].operatie, U)).ro, ...nespuse]
    }
    // GPP pe [1 0; 2 1] dă U = [2 1; 0 -0.5], deci o inferioară unitate pierde tipul, iar o superioară unitate îl păstrează
    const [gppSus, gppJos] = [sus('GPP', [`L:${U}`, `U:${U}`]), nu('GPP', `U:${U}`, { din: 'inferior', daca: [U] })]
    expect(unitatea(gppSus)).toEqual(['se păstrează | dacă A este superior triunghiulară', U])
    expect(unitatea(gppSus, gppJos)).toEqual(['depinde | se păstrează dacă A este superior triunghiulară'])
    expect(unitatea(gppJos)).toEqual(['nu se păstrează | dacă A este inferior triunghiulară'])
    expect(randul(TRIUNGHI, gppSus)).toEqual({ ro: 'se păstrează | dacă A este superior triunghiulară | pentru A triunghiulară unitate', en: 'is kept | if A is upper triangular | for A unit triangular' })
    // la o singură matrice, cele două părți sunt tot felul
    const g = [jos('G', [`L:${U}`, `U:${U}`]), sus('G', [`L:${U}`, `U:${U}`])]
    expect(unitatea(...g)).toEqual(['se păstrează'])
    expect(unitatea(g[0], da('G', [`L:${U}`, `U:${U}`], { din: U }))).toEqual(['se păstrează'])
    // La două, nu: una inferioară și una superioară nu dau o unitate. Un enunț pentru fiecare parte spune cât unul singur.
    const acelasiFel = 'se păstrează | dacă A și B sunt de același fel, inferior sau superior'
    expect(unitatea(jos('produs', [U]), sus('produs', [U]))).toEqual([acelasiFel])
    expect(unitatea(da('produs', [una('inferior', U), una('superior', U)], { daca: [U] }))).toEqual([acelasiFel])
    for (const a of [[sus('produs', [U])], [sus('produs', [U]), sus('produs', [U])]]) expect(unitatea(...a)).toEqual(['se păstrează | dacă fiecare dintre A și B este superior triunghiulară', U])
    expect(unitatea(da('produs', [una('inferior'), una('superior', U)], { daca: [U] }))).toEqual(['se păstrează | dacă fiecare dintre A și B este superior triunghiulară', U])
    // cu o matrice de alt tip, doar A are o parte
    const cuP = cu('permutare', 'P')
    expect(unitatea(jos('produs', [U], cuP), sus('produs', [U], cuP))).toEqual(['se păstrează | la AP și PA, cu P matrice de permutare'])
    expect(unitatea(sus('produs', [U], cuP))).toEqual(['se păstrează | la AP și PA, cu P matrice de permutare, dacă A este superior triunghiulară', U])
    // părțile cu ipoteze diferite nu se adună
    expect(unitatea(jos('inversa', [U]), sus('inversa', [U], { daca: [U, 'simetrica'] }))).toEqual(['se păstrează | dacă A este inferior triunghiulară; dacă A este superior triunghiulară și simetrică'])
    // un fel cerut în `daca`, spus doar despre cele care sunt și de alt fel
    const diagonale = da('inversa', ['inferior'], { din: 'superior', daca: ['inferior'] })
    expect([raspunsul(DOUA_FELURI, diagonale), randul(DOUA_FELURI, diagonale).ro]).toEqual(['pastreaza, fără inferior', 'se păstrează | dacă A este superior triunghiulară | când se poate face: A nesingulară | pentru A inferior triunghiulară'])
    expect(randul(TRIUNGHI, da('pasQR', [una('superior', 'inferior'), una(U, 'inferior')], { daca: ['inferior'] })).ro).toBe('se păstrează | dacă A este superior triunghiulară sau triunghiulară unitate | pentru A inferior triunghiulară')
  })

  it('un produs dintre feluri diferite contează la felul primului factor, iar enunțul se vede la amândouă', () => {
    const altfel = 'nu se păstrează la AW, cu W superior triunghiulară'
    // două unitate, una inferioară și una superioară, nu dau o unitate
    const acelasiFel = 'dacă A și B sunt de același fel, inferior sau superior'
    expect(randuri('produs')).toEqual([`depinde | ${altfel}, dacă A este inferior triunghiulară`, `depinde | ${altfel}`, 'se păstrează', `se păstrează | ${acelasiFel}`])
    expect(randuri('produs', 'en')[3]).toBe('is kept | if A and B are of the same kind, lower or upper')
    // la o singură matrice, sau la una de alt tip, nu este ce să fie de același fel
    const unitatea = (...a: Afirmatie[]) => inCuvinte(randOperatie(pagina(TRIUNGHI, a), a[0].operatie, 'triunghiularaUnitate')).ro
    const ambele = [una('inferior', 'triunghiularaUnitate'), una('superior', 'triunghiularaUnitate')]
    expect(unitatea(da('inversa', ambele, { daca: ['triunghiularaUnitate'] }))).toBe('se păstrează')
    expect(unitatea(da('produs', ambele, { daca: ['triunghiularaUnitate'], ...cu('permutare', 'P') }))).toBe('se păstrează | la AP și PA, cu P matrice de permutare')
    const cuPierdere = pagina(TRIUNGHI, [...produse, nu('produs', 'triunghiularaUnitate', { din: 'triunghiularaUnitate' })])
    expect(inCuvinte(randOperatie(cuPierdere, 'produs', 'triunghiularaUnitate')).ro).toBe(`depinde | se păstrează ${acelasiFel}`)
    expect([undefined, ...t.naturi].map((fel) => randOperatie(t, 'produs', fel).afirmatii.length)).toEqual([3, 2, 2, 1])
  })

  it('suma a două matrice de feluri diferite se citește la fel la amândouă felurile', () => {
    const [jos, sus] = [[[1, 0], [1, 1]], [[1, 1], [0, 1]]]
    const fiecare = da('suma', [una('inferior'), una('superior')])
    const amestec = (A: Matrice, B: Matrice, rest = {}) => nu('suma', 'inferior', { din: 'inferior', ...cu('superior', 'W'), exemplu: { A, B, rezultat: calculeaza('suma', A, B) }, ...rest })
    const unitate = nu('suma', 'triunghiularaUnitate', { din: 'triunghiularaUnitate' })
    const randurile = (l: 'ro' | 'en', ...a: Afirmatie[]) => [undefined, ...TRIUNGHI.naturi].map((fel) => inCuvinte(randOperatie(pagina(TRIUNGHI, a), 'suma', fel))[l])
    const pierde = (fel: string) => `depinde | nu se păstrează la A + W, cu W ${fel} triunghiulară`
    // [1 0; 1 1] + [1 1; 0 1] = [2 1; 1 2] nu are niciunul dintre cele două feluri
    const pagini = [`depinde | nu se păstrează dacă fiecare dintre A și B este triunghiulară unitate; la A + W, cu W superior triunghiulară, dacă A este inferior triunghiulară`, pierde('superior'), pierde('inferior'), 'nu se păstrează']
    expect(randurile('ro', fiecare, unitate, amestec(jos, sus))).toEqual(pagini)
    expect(randurile('en', fiecare, unitate, amestec(jos, sus))[2]).toBe('depends | is not kept for A + W, with W lower triangular')
    // ipoteza lui A din enunț nu trece la cealaltă matrice
    expect(randurile('ro', fiecare, unitate, amestec(jos, sus, nesingulara))[2]).toBe(pierde('inferior'))
    // scris și invers, nu se spune de două ori
    expect(randurile('ro', fiecare, unitate, amestec(jos, sus), nu('suma', 'superior', { din: 'superior', ...cu('inferior', 'V'), exemplu: { A: sus, B: jos, rezultat: calculeaza('suma', sus, jos) } }))[2]).toBe('depinde | nu se păstrează la A + V, cu V inferior triunghiulară')
    // I + [1 1; 0 1] este tot superior triunghiulară: exemplul nu arată că se pierde și felul acela
    expect(randurile('ro', fiecare, unitate, amestec([[1, 0], [0, 1]], sus)).slice(1, 3)).toEqual([pierde('superior'), 'se păstrează'])
    // o pierdere la suma cu o matrice de alt tip nu este despre celălalt fel
    expect(randurile('ro', fiecare, unitate, amestec(jos, [[0, 1], [1, 0]], cu('simetrica', 'W'))).slice(1, 3)).toEqual(['depinde | nu se păstrează la A + W, cu W simetrică', 'se păstrează'])
    // un enunț care spune ce are suma nu este o pierdere
    expect(randurile('ro', fiecare, unitate, da('suma', ['oarecare'], { din: 'inferior', ...cu('superior', 'W') })).slice(1, 3)).toEqual(['se păstrează', 'se păstrează'])
    // un produs ține seama de ordine
    expect(randuri('produs')[2]).toBe('se păstrează')
  })

  it('și o natură care nu este tipul din titlu are răspunsul ei', () => {
    const p = pagina(DEFINITA, [da('suma', [una('spd'), una('semidefinita')]), nu('G', 'U:simetrica', { din: 'spd' }), afirma('G', { nuMerge: true, din: 'semidefinita', exemplu: { A: [[0, 0], [0, 1]] } })])
    expect(DEFINITA.naturi.map((fel) => inCuvinte(randOperatie(p, 'suma', fel)).ro)).toEqual(['se păstrează', 'se păstrează'])
    // o afirmație care spune doar că eliminarea se poate opri nu este "fără enunț"
    expect(DEFINITA.naturi.map((fel) => inCuvinte(randOperatie(p, 'G', fel)).ro)).toEqual(['nu se păstrează', 'se poate opri'])
  })

  it('o operație fără nicio afirmație are "fără enunț" și propoziția ei', () => {
    expect(inCuvinte(randOperatie(t, 'ldlt'))).toEqual({ ro: 'fără enunț | Cere o matrice simetrică.', en: 'no statement | It needs a symmetric matrix.' })
    expect(raspunsOperatie(t, 'ldlt')).toEqual({ raspuns: null, cere: [], pentru: { din: [], daca: [] }, cazuri: [], cazuriCandNu: false, sePoateOpri: false, nespuse: [], perechiNespuse: [] })
  })
})

describe('condițiile de pe rând', () => {
  const conditie = (ro: string, en: string): Conditie => ({ spus: { ro, en }, tine: () => true })
  const sus = nu('inversa', 'tridiagonala', nesingulara)

  it('ce cere operația se spune "când se poate face", fără ce are tipul deja', () => {
    expect(randul(TRID, sus)).toEqual({ ro: 'nu se păstrează | când se poate face: A nesingulară', en: 'is not kept | when it can be done: A nonsingular' })
    expect(randul(['ortogonala'], da('inversa', ['ortogonala'])).ro).toBe('se păstrează')
    // și când afirmația cere mai puțin decât operația: dominanta are deja submatricele lider nesingulare
    expect(randul(['dominanta'], nu('ldlt', 'L:dominanta', { daca: ['simetrica'] })).ro).toBe('nu se păstrează | când se poate face: A simetrică')
    expect(randul(TRID, da('ldlt', ['L:bidiagonalaInf'], { daca: ['simetrica', 'lider'] })).ro).toBe('se păstrează | când se poate face: A simetrică, cu submatricele lider nesingulare')
    // tipul din titlu poate fi chiar ce cere operația
    expect(randul(NESINGULARA, da('inversa', ['nesingulara'], { din: 'nesingulara' })).ro).toBe('se păstrează')
    expect(randul(DEFINITA, nu('cholesky', 'L:simetrica', { din: 'spd' })).ro).toBe('nu se păstrează')
  })

  it('o ipoteză a enunțurilor se spune "pentru", iar una fără natură "dacă"', () => {
    expect(randul(TRID, nu('qr', 'R:tridiagonala', nesingulara))).toEqual({ ro: 'nu se păstrează | pentru A nesingulară', en: 'is not kept | for A nonsingular' })
    expect(randul(TRID, da('suma', ['tridiagonala'], { daca: ['simetrica', conditie('AB = BA', 'AB = BA')] })).ro).toBe('se păstrează | pentru A și B, fiecare simetrică | dacă AB = BA')
    // la o operație care cere altceva, "nesingulară" rămâne o ipoteză
    expect(randul(TRID, da('G', ['L:bidiagonalaInf', 'U:bidiagonalaSup'], { daca: ['lider', 'nesingulara'] })).ro).toBe('se păstrează | când se poate face: A cu submatricele lider nesingulare | pentru A nesingulară')
    // două afirmații cu ipoteze diferite: doar ce au la fel
    expect(randul(TRID, nu('qr', 'R:tridiagonala', nesingulara), nu('qr', 'Q:tridiagonala', { daca: ['nesingulara', 'simetrica'] })).ro).toBe('nu se păstrează | pentru A nesingulară')
  })

  it('la "depinde", rândul spune când se păstrează', () => {
    const lipsa = nu('produs', 'simetrica')
    const pastreaza = (rest: object) => randul(['simetrica'], da('produs', ['simetrica'], rest), lipsa)
    expect(pastreaza({ daca: [conditie('AB = BA', 'AB = BA')] })).toEqual({ ro: 'depinde | se păstrează dacă AB = BA', en: 'depends | is kept if AB = BA' })
    expect(pastreaza({ daca: ['diagonala'] })).toEqual({ ro: 'depinde | se păstrează dacă fiecare dintre A și B este diagonală', en: 'depends | is kept if each of A and B is diagonal' })
    // un nume care începe cu "cu" se spune cu "are"
    expect(pastreaza({ daca: ['diagonala', 'lider'] })).toEqual({
      ro: 'depinde | se păstrează dacă fiecare dintre A și B este diagonală și are submatricele lider nesingulare',
      en: 'depends | is kept if each of A and B is diagonal and has nonsingular leading submatrices',
    })
    expect(randul(['simetrica'], da('pasQR', ['simetrica'], { daca: ['lider'] }), nu('pasQR', 'simetrica'))).toEqual({
      ro: 'depinde | se păstrează dacă A are submatricele lider nesingulare',
      en: 'depends | is kept if A has nonsingular leading submatrices',
    })
    const nenula = conditie('U are diagonala nenulă', 'U has a nonzero diagonal')
    expect(pastreaza({ ...cu('superior', 'U', 'AB'), daca: [nenula] })).toEqual({
      ro: 'depinde | se păstrează la AU, cu U superior triunghiulară, dacă U are diagonala nenulă',
      en: 'depends | is kept for AU, with U upper triangular, if U has a nonzero diagonal',
    })
    expect(pastreaza(cu('diagonala', 'D', 'BA')).ro).toBe('depinde | se păstrează la DA, cu D diagonală')
    expect(pastreaza(cu('diagonala', 'D')).ro).toBe('depinde | se păstrează la AD și DA, cu D diagonală')
    expect(randul(['simetrica'], da('suma', ['simetrica'], cu('spd', 'S')), nu('suma', 'simetrica')).ro).toBe('depinde | se păstrează la A + S, cu S simetrică și pozitiv definită')
    // mai multe cazuri
    expect(randul(['simetrica'], da('produs', ['simetrica'], cu('diagonala', 'D', 'AB')), da('produs', ['simetrica'], { daca: [nenula] }), lipsa).ro).toBe('depinde | se păstrează la AD, cu D diagonală; dacă U are diagonala nenulă')
  })

  it('un caz cuprins în altul de pe rând nu se mai spune', () => {
    const pas = (...daca: Conditie[][]) => randul(TRID, ...daca.map((x) => da('pasQR', ['tridiagonala'], { daca: x })), nu('pasQR', 'tridiagonala')).ro.replace('depinde | se păstrează ', '')
    expect(pas(['simetrica'], ['simetrica', 'nesingulara'])).toBe('dacă A este simetrică')
    expect(pas(['simetrica', 'nesingulara'], ['simetrica'])).toBe('dacă A este simetrică')
    // și când o ipoteză vine din alta: una pozitiv definită este simetrică
    expect(pas(['spd'], ['simetrica'])).toBe('dacă A este simetrică')
    // două feluri de a spune același caz: rămâne primul
    expect(pas(['spd'], ['simetrica', 'spd'])).toBe('dacă A este simetrică și pozitiv definită')
    const [comuta, nenula] = [conditie('AB = BA', 'AB = BA'), conditie('A are diagonala nenulă', 'A has a nonzero diagonal')]
    expect(pas([comuta, 'nesingulara'], [comuta])).toBe('dacă AB = BA')
    // niciunul nu îl cuprinde pe celălalt
    expect(pas(['simetrica'], [nenula])).toBe('dacă A este simetrică; dacă A are diagonala nenulă')
    expect(pas(['simetrica', nenula], ['simetrica', comuta])).toBe('dacă A este simetrică și A are diagonala nenulă; dacă A este simetrică și AB = BA')
    // un produs cu o matrice mai îngustă, sau într-o singură ordine
    const produs = (...rest: object[]) => randul(TRID, ...rest.map((x) => da('produs', ['tridiagonala'], x)), nu('produs', 'tridiagonala')).ro.replace('depinde | se păstrează ', '')
    expect(produs(cu('diagonala', 'D'), cu('superior', 'U'))).toBe('la AU și UA, cu U superior triunghiulară')
    expect(produs(cu('superior', 'U', 'AB'), cu('diagonala', 'D'))).toBe('la AU, cu U superior triunghiulară; la AD și DA, cu D diagonală')
    expect(produs(cu('superior', 'U'), cu('diagonala', 'D', 'BA'))).toBe('la AU și UA, cu U superior triunghiulară')
    // două matrice ale tipului, una lângă alta, nu sunt un produs cu o matrice de alt tip
    expect(produs({ daca: ['simetrica'] }, { daca: ['simetrica'], ...cu('diagonala', 'D') })).toBe('dacă fiecare dintre A și B este simetrică; la AD și DA, cu D diagonală, dacă A este simetrică')
    expect(produs(cu('diagonala', 'D'), { daca: ['simetrica'] })).toBe('la AD și DA, cu D diagonală; dacă fiecare dintre A și B este simetrică')
    // o superioară unitate este superioară
    const U = 'triunghiularaUnitate'
    const gpp = [da('GPP', ['L:diagonala'], { din: 'superior', ...nesingulara }), nu('GPP', 'U:inferior', { din: 'inferior', ...nesingulara }), da('GPP', [`L:${U}`, `U:${U}`], { din: 'superior', daca: [U] }), nu('GPP', `U:${U}`, { din: 'inferior', daca: [U] })]
    expect(randul(TRIUNGHI, ...gpp).ro).toBe('depinde | se păstrează dacă A este superior triunghiulară și nesingulară')
    // iar una inferioară, nu
    const qr = [da('qr', ['Q:diagonala'], { din: 'superior', ...nesingulara }), da('qr', [`Q:${U}`, `R:${U}`], { din: 'inferior', daca: [U] }), nu('qr', 'Q:inferior', { din: 'inferior', ...nesingulara })]
    expect(randul(TRIUNGHI, ...qr).ro).toBe('depinde | se păstrează dacă A este superior triunghiulară și nesingulară; dacă A este inferior triunghiulară și triunghiulară unitate')
    // o parte a cazului "de același fel", dar nu invers
    const unitate = (din: string, daca: Conditie[] = []) => da('produs', din ? [U] : [{ din: 'inferior', natura: U }, { din: 'superior', natura: U }], { ...(din && { din }), daca: [U, ...daca] })
    const produsU = (...a: Afirmatie[]) => inCuvinte(randOperatie(pagina(TRIUNGHI, [...a, nu('produs', U, { din: U })]), 'produs', U)).ro.replace('depinde | se păstrează ', '')
    expect(produsU(unitate(''), unitate('inferior', ['simetrica']))).toBe('dacă A și B sunt de același fel, inferior sau superior')
    expect(produsU(unitate('inferior'), unitate('', ['simetrica']))).toBe('dacă fiecare dintre A și B este inferior triunghiulară; dacă fiecare dintre A și B este simetrică și A și B sunt de același fel, inferior sau superior')
  })

  it('un răspuns care vine numai dintr-un caz anume îl spune', () => {
    expect(randul(TRID, da('produs', ['tridiagonala'], cu('diagonala', 'D')))).toEqual({ ro: 'se păstrează | la AD și DA, cu D diagonală', en: 'is kept | for AD and DA, with D diagonal' })
    expect(randul(TRID, da('produs', ['tridiagonala'], cu('diagonala', 'D')), da('produs', ['tridiagonala'])).ro).toBe('se păstrează')
    expect(randul(TRID, nu('produs', 'tridiagonala', cu('superior', 'U'))).ro).toBe('nu se păstrează | la AU și UA, cu U superior triunghiulară')
  })

  it('"se poate opri" este despre un algoritm, nu despre inversa unei matrice singulare', () => {
    const oprire = (o: OperatieTip) => afirma(o, { nuMerge: true, exemplu: { A: [[0, 0], [0, 1]] } })
    expect(randul(TRID, da('G', ['L:bidiagonalaInf', 'U:bidiagonalaSup'], { daca: ['lider'] }), oprire('G'))).toEqual({
      ro: 'se păstrează | când se poate face: A cu submatricele lider nesingulare | se poate opri',
      en: 'is kept | when it can be done: A with nonsingular leading submatrices | can stop',
    })
    expect(randul(TRID, sus, oprire('inversa')).ro).toBe('nu se păstrează | când se poate face: A nesingulară')
    expect(randul(TRID, sus).ro).not.toContain('opri')
  })
})

describe('verificarea și bifa din lista tipurilor', () => {
  it('răspunsul este al tipului din titlu, nu al oricărei naturi a paginii', () => {
    const [plina, singulara, laLimita] = [[[1, 1], [1, 2]], [[1, 2], [2, 4]], [[1, 1], [1, 1 + 1e-10]]]
    expect([plina, singulara, laLimita].map((A) => esteDeTip(NESINGULARA, A))).toEqual(['da', 'nu', 'laLimita'])
    // semidefinită, dar nu definită
    expect([[[2, 1], [1, 2]], [[1, 1], [1, 1]]].map((A) => esteDeTip(DEFINITA, A))).toEqual(['da', 'nu'])
    // ajunge una dintre naturile tipului; fără `tipul`, toate naturile paginii sunt ale lui
    expect([[[1, 0], [2, 3]], [[1, 2], [0, 3]], [[1, 2], [3, 4]]].map((A) => esteDeTip(TRIUNGHI, A))).toEqual(['da', 'da', 'nu'])
    expect([[[1, 0], [2, 3]], [[1, 2], [3, 4]]].map((A) => esteDeTip({ naturi: ['inferior', 'superior'] }, A))).toEqual(['da', 'nu'])
    // la limită pentru o natură, da pentru alta
    expect(esteDeTip({ naturi: ['nesingulara', 'superior'] }, [[1, 1], [0, 1e-20]])).toBe('da')
  })

  it('un da spune de ce, despre matricea verificată, care poate să nu fie A', () => {
    const da = (t: Parameters<typeof textConfirmare>[0], id: string, nume: Text = { ro: 'A', en: 'A' }) => LIMBI.map((l) => textConfirmare(t, id, l, nume[l]))
    const simetrica = { definitie: { ro: 'Este egală cu transpusa ei.', en: 'It equals its transpose.' } }
    expect(da(simetrica, 'simetrica')).toEqual(['A este simetrică: este egală cu transpusa ei.', 'A is symmetric: it equals its transpose.'])
    expect(da(simetrica, 'simetrica', TEXTE_TIPURI.matricea)).toEqual(['Matricea este simetrică: este egală cu transpusa ei.', 'The matrix is symmetric: it equals its transpose.'])
    // "cu o valoare proprie dominantă" se spune cu "are"; o definiție care începe cu un simbol nu se schimbă
    const dominanta = { definitie: { ro: '|λ_1| > |λ_i| pentru i > 1.', en: '|λ_1| > |λ_i| for i > 1.' } }
    expect(da(dominanta, 'cuValoareDominanta')).toEqual(['A are o valoare proprie dominantă: |λ_1| > |λ_i| pentru i > 1.', 'A has a dominant eigenvalue: |λ_1| > |λ_i| for i > 1.'])
    // doar prima literă se schimbă
    expect(da({ definitie: { ro: 'Este I plus uvᵀ.', en: 'It is I plus uvᵀ.' } }, 'unitatePlusRang1')[0]).toBe('A este de forma I + uvᵀ: este I plus uvᵀ.')
    // pe o pagină cu mai multe naturi, fiecare are textul ei
    const triunghi = { definitie: { ro: 'Doar zerouri de o parte.', en: 'Only zeros on one side.' }, confirmare: { inferior: { ro: '{0} este inferior triunghiulară: sus sunt doar zerouri.', en: '{0} is lower triangular: only zeros above.' } } }
    expect(da(triunghi, 'inferior')).toEqual(['A este inferior triunghiulară: sus sunt doar zerouri.', 'A is lower triangular: only zeros above.'])
  })
})

it('cele trei răspunsuri sunt explicate o dată, în amândouă limbile, chiar cu cuvintele de pe rând', () => {
  const t = TEXTE_TIPURI.raspunsurile
  for (const l of LIMBI) {
    for (const r of ['pastreaza', 'nuPastreaza', 'depinde'] as const) expect(t[l].toLowerCase(), r).toContain(`"${TEXTE_TIPURI[r][l]}"`)
    expect([greseliText(t[l], l), intreaga(t[l])]).toEqual([[], true])
  }
  expect([netradus(t), greseliLimbi(t)]).toEqual([false, []])
})

describe('numele operațiilor', () => {
  const cuvinte = (x: string) => x.toLowerCase().replace(/ \([^)]*\)$/u, '')

  it.each(Object.keys(OPERATII) as OperatieTip[])('%s are un singur nume: cel cerut unei afirmații și cel din noțiuni', (o) => {
    for (const l of LIMBI) {
      const { lung, scurt } = NUME_OPERATII[o]
      expect((Object.keys(OPERATIA) as OperatieTip[]).filter((x) => OPERATIA[x][l].test(lung[l])), lung[l]).toEqual([o])
      // o noțiune poate spune și "gaussiană"
      const notiuni = NOTIUNI.map((n) => `${n.titlu[l]}. ${n.text[l]}`.toLowerCase().replace(/ gaussiană|gaussian /gu, ''))
      expect(notiuni.some((x) => x.includes(cuvinte(lung[l]))), `${lung[l]} nu este în nicio noțiune`).toBe(true)
      expect(lung[l], scurt[l]).toContain(scurt[l])
    }
    // în paranteză este algoritmul din bibliotecă
    const [, id] = NUME_OPERATII[o].lung.ro.match(/\((.*)\)$/u) ?? []
    if (id) expect([algoritm(id)?.id, NUME_OPERATII[o].scurt.ro]).toEqual([id, id])
  })
})

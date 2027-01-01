// Paginile tipurilor de matrice (src/tipuri). O pagină adăugată este verificată aici fără nicio schimbare: numele pe
// care le folosește, textele, formulele calculate pe matrice ale tipului, numerele socotite din nou, fiecare
// afirmație încercată pe matrice care au doar definiția tipului, fiecare exemplu refăcut. O încercare poate doar să
// infirme; motivul îl citește cineva. Ce are de verificat în plus o pagină stă în tests/tipuri-<id>.test.ts.
import katex from 'katex'
import { describe, expect, it, vi } from 'vitest'
import { algoritm, type Algoritm } from '../src/biblioteca'
import type { Ipoteza, Legatura } from '../src/biblioteca/fisa'
import { bucatiFormula } from '../src/componente/Formula'
import { NATURI, STRUCTURI, TEXTE_ABATERI, are, genereaza, implicate, natura, oricare } from '../src/natura'
import { NOTIUNI, notiune } from '../src/notiuni'
import { randSursa } from '../src/notiuni/_sursa'
import { cuvinteFaraEngleza, type LocSursa } from '../src/surse'
import { OPERATII, type Afirmatie, type Exemplu, type Factor, type Fapt, type Matrice, type OperatieTip, type Text, type TipMatrice } from '../src/tipuri/_forma'
import { FaraMatrice, areRezultatul, auIpotezele, calculeaza, determinant, inOrdine, incearca, naturiSpuse, nuAre, valoriProprii } from '../src/tipuri/_operatii'
import { TIPURI, algoritmiiTipului, cuprinde, definitii, desenTip, esteDeTip, esteSi, raspunsOperatie, textConfirmare, tip, tipDupaNatura, tipul, verificaTip } from '../src/tipuri'
import { numele } from '../src/tipuri/_raspuns'
import { TEXTE_TIPURI } from '../src/texte/tipuri'
import TITLURI from '../src/titluri-slide.json'
import { cuSpectru, det, generator, maxim } from './ajutor'
import { formulaCade, greseliFactori, greseliIncercare, greseliIpoteze, greseliLitereFactori, greseliMotiv, greseliNotatie, greseliOrdine, greseliPerechi, greseliSemn, tineDoarPeValori, greseliIntregi, greseliLimbi, greseliLitere, greseliNaturi, greseliNumeProprii, greseliNumere, greseliOperatie, intregiDeLegat, ipotezaInPlus, numeleConditiei, type Spus } from './pagina-tip'
import { LIMBI, inchidere, naturiNumite, negate } from './nume-naturi'
import { TIPARE, autoriNumiti, greseliSursa, greseliText, intreaga, netradus } from './tipare'

const litere = (t: string) => t.replace(/[ᵐ×ˣⁿ≠]/g, (c) => ({ 'ᵐ': 'm', '×': 'x', 'ˣ': 'x', 'ⁿ': 'n', '≠': '6=' })[c]!).normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g, '')
const spuse = (t: TipMatrice): [string, Spus][] => [...t.afirmatii.map((a, k): [string, Afirmatie] => [`${t.id}, afirmația ${k + 1} (${a.operatie})`, a]), ...t.fapte.map((f, k): [string, Fapt] => [`${t.id}, faptul ${k + 1} (${f.ce})`, f])]
const afirmatii = (t: TipMatrice): [string, Afirmatie][] => spuse(t).slice(0, t.afirmatii.length) as [string, Afirmatie][]
// textele care sunt propoziții, și cele care nu sunt: titlurile și cuvintele unei condiții
const confirmarile = (t: TipMatrice): Text[] => t.naturi.map((x) => Object.fromEntries(LIMBI.map((l) => [l, textConfirmare(t, x, l, TEXTE_TIPURI.matricea[l])])) as unknown as Text)
const propozitiile = (t: TipMatrice): Text[] => [t.definitie, ...confirmarile(t), t.notatie, t.rost, ...Object.values(t.faraAfirmatie), ...spuse(t).flatMap(([, s]) => [s.text, s.motiv, ...(s.demonstratie ?? []).map((p) => p.text), ...('exemplu' in s && s.exemplu?.text ? [s.exemplu.text] : [])])]
const titlurile = (t: TipMatrice): Text[] => [t.titlu, ...Object.values(t.feluri ?? {}), ...t.fapte.flatMap((f) => f.titlu ?? []), ...spuse(t).flatMap(([, s]) => (s.daca ?? []).flatMap((c) => (typeof c === 'string' ? [] : [c.spus])))]
const surseLui = (t: TipMatrice): LocSursa[] => [...(t.sursa ?? []), ...spuse(t).flatMap(([, s]) => s.sursa ?? [])]
const aproape = (A: Matrice, B: Matrice) => A.length === B.length && A.every((l, i) => l.length === B[i].length && l.every((x, j) => Math.abs(x - B[i][j]) <= 1e-9 * Math.max(1, maxim(B))))

// cât se încearcă o afirmație: la fiecare ordin de la 1 la 6, pentru fiecare natură despre care vorbește
const ORDINE = [1, 2, 3, 4, 5, 6]
const CATE = 40
// aproape toate numerele dintr-o pagină sunt ordine, deci o afirmație despre 5 diagonale spune ceva abia de la n = 7
const MARE = 8

// Sub ordinul 3 poate să nu existe nicio matrice cu ipotezele scrise; de la 3 în sus, lipsa ei oprește testul.
const laOrdin = <X>(n: number, f: () => X): X | null => {
  try {
    return f()
  } catch (e) {
    if (n < 3 && e instanceof FaraMatrice) return null
    throw e
  }
}

describe('paginile tipurilor de matrice', () => {
  it('fiecare fișier este o pagină, iar o natură stă pe una singură', () => {
    const fisiere = Object.keys(import.meta.glob(['../src/tipuri/*.ts', '!../src/tipuri/_*.ts', '!../src/tipuri/index.ts'])).map((c) => c.slice('../src/tipuri/'.length, -'.ts'.length))
    expect(fisiere.length).toBeGreaterThan(0)
    expect(TIPURI.map((t) => t.id).sort()).toEqual(fisiere.sort())
    const naturi = TIPURI.flatMap((t) => t.naturi)
    expect(new Set(naturi).size).toBe(naturi.length)
    expect(new Set(TIPURI.map((t) => t.ordine)).size).toBe(TIPURI.length)
    for (const t of TIPURI) {
      expect(tip(t.id)).toBe(t)
      for (const id of t.naturi) expect(tipDupaNatura(id)).toBe(t)
    }
  })

  // până când sunt scrise toate cele 15 pagini, lipsa uneia nu este o greșeală
  it.skipIf(TIPURI.length < 15)('fiecare tip din meniul de lângă o matrice are o pagină', () => {
    for (const id of STRUCTURI) if (id !== 'oarecare') expect(tipDupaNatura(id), id).toBeDefined()
  })

  describe.each(TIPURI.map((t) => [t.id, t] as const))('%s', (id, t) => {
    it('numește doar naturi și noțiuni care există', () => {
      expect(t.naturi.length).toBeGreaterThan(0)
      const verificabila = (x: string) => expect([natura(x)?.tip, !!natura(x)?.incalca], `${id}: natura "${x}"`).toEqual(['matrice', true])
      for (const x of t.naturi) {
        verificabila(x)
        expect(notiune(natura(x)!.notiune ?? ''), `${id}: natura "${x}" nu are o noțiune care să o definească`).toBeDefined()
      }
      for (const [unde, s] of spuse(t)) {
        for (const c of s.daca ?? []) if (typeof c === 'string') verificabila(c)
        if (s.notiune) expect(notiune(s.notiune), unde).toBeDefined()
        if (s.din) expect(t.naturi, `${unde}: din`).toContain(s.din)
      }
      for (const [unde, a] of afirmatii(t)) {
        for (const r of a.are ?? (a.nuAre ? [a.nuAre] : [])) {
          verificabila(r.natura)
          expect(OPERATII[a.operatie] as readonly Factor[], `${unde}: factorul`).toContain(r.factor ?? 'X')
          if (r.din) expect(t.naturi, `${unde}: din`).toContain(r.din)
        }
        if (!a.cu) continue
        verificabila(a.cu.natura)
        expect(a.cu.doar ? ['produs'] : ['suma', 'produs'], unde).toContain(a.operatie)
      }
      // ce fac funcțiile MATLAB, SciPy și NumPy cu fiecare tip este spus acolo, nu pe pagină
      expect(t.notiuni, id).toContain('rezolvitori')
      for (const n of t.notiuni) {
        expect(notiune(n), `${id}: noțiunea "${n}"`).toBeDefined()
        expect(definitii(t), `${id}: "${n}" este deja definiția`).not.toContain(n)
      }
      for (const x of propozitiile(t)) for (const l of LIMBI) for (const [, titlu] of x[l].matchAll(l === 'ro' ? /noțiunea "([^"]+)"/g : /notion "([^"]+)"/g)) expect(NOTIUNI.map((n) => n.titlu[l]), id).toContain(titlu)
    })

    it('are textele în ambele limbi, cu aceleași simboluri și numere, în propoziții întregi, fără nicio sursă numită', () => {
      for (const x of [...propozitiile(t), ...titlurile(t)]) {
        for (const l of LIMBI) expect([greseliText(x[l], l), x[l].trim() !== ''], id).toEqual([[], true])
        expect(`${x.ro} ${x.en}`, id).not.toMatch(TIPARE.stil)
        expect(`${x.ro} ${x.en}`, id).not.toMatch(TIPARE.plural)
        expect(autoriNumiti(x.en, 'en'), `${id}: ${x.ro}`).toBe(autoriNumiti(x.ro, 'ro'))
        expect(greseliLimbi(x), id).toEqual([])
      }
      for (const x of propozitiile(t)) expect([netradus(x), intreaga(x.ro), intreaga(x.en)], `${id}: ${x.ro}`).toEqual([false, true, true])
    })

    it('definiția scurtă încape pe rândul ei din lista tipurilor', () => {
      // lângă două desene, inferior și superior, textul are cam două treimi din loc
      const desene = new Set(t.naturi.map((x) => JSON.stringify(desenTip(x, 5)!.nenul)).filter((d) => d.includes('false')))
      for (const l of LIMBI) expect([...t.definitie[l]].length, `${id}: ${t.definitie[l]}`).toBeLessThanOrEqual(desene.size > 1 ? 60 : 85)
    })

    it('spune care naturi sunt tipul din titlu, iar o matrice care nu are niciuna dintre ele nu este de tipul acesta', () => {
      if (t.naturi.length > 1) expect(t.tipul, `${id}: pagina are mai multe naturi, deci spune în \`tipul\` care sunt chiar tipul din titlu`).toBeDefined()
      expect(tipul(t).length, id).toBeGreaterThan(0)
      for (const x of tipul(t)) {
        expect(t.naturi, id).toContain(x)
        expect(esteDeTip(t, genereaza({ tip: 'matrice', natura: x, forma: [4, 4] }, generator(5)) as Matrice), `${id}: ${x}`).toBe('da')
      }
      // "nesingulară sau singulară" ar fi orice matrice pătrată
      const oricum = ['patrata', 'singulara', 'permutare'].flatMap((x) => Array.from({ length: 10 }, (_, k) => oricare(x, [4, 4], generator(20 + k)) as Matrice))
      expect(oricum.some((A) => esteDeTip(t, A) === 'nu'), `${id}: orice matrice pătrată ar fi de tipul acesta`).toBe(true)
    })

    it('o pagină cu mai multe naturi are câte un nume scurt pentru fiecare', () => {
      const feluri = Object.entries(t.feluri ?? {})
      expect(feluri.map(([x]) => x).sort(), `${id}: \`feluri\``).toEqual(t.naturi.length > 1 ? [...t.naturi].sort() : [])
      for (const l of LIMBI) {
        expect(new Set(feluri.map(([, x]) => x[l])).size, id).toBe(feluri.length)
        for (const [x, nume] of feluri) {
          // patru butoane pe un rând de 352 px
          expect(nume[l], `${id}: ${x}`).toMatch(/^\p{Ll}{1,12}$/u)
          // un cuvânt din numele naturii: "inferior" la cea superioară ar fi o etichetă falsă
          expect(numele(x, l).split(/[ ,]+/), `${id}: numele scurt al naturii "${x}"`).toContain(nume[l])
        }
      }
    })

    it('la un da, verificarea spune de ce, pentru fiecare natură a paginii', () => {
      // definiția scurtă vorbește despre toate naturile paginii, deci la mai multe fiecare are textul ei
      if (t.naturi.length > 1) expect(Object.keys(t.confirmare ?? {}).sort(), `${id}: \`confirmare\` are câte un text pentru fiecare natură`).toEqual([...t.naturi].sort())
      for (const x of t.naturi)
        for (const l of LIMBI) {
          const scris = textConfirmare(t, x, l, '{0}')
          // matricea verificată poate fi o copie sau una scrisă pe loc: numele ei este {0}, nu A
          expect(scris, `${id}: ${x}`).toMatch(l === 'ro' ? /^\{0\} (?:este|are) [^:]+: / : /^\{0\} (?:is|has) [^:]+: /)
          expect(scris.split('{0}').length, `${id}: ${scris}`).toBe(2)
          expect(scris.replaceAll('{0}', '').match(/(?<![\p{L}\d])[A-HJ-Z](?![\p{L}\d])/gu), `${id}: ${scris}`).toBeNull()
          const text = scris.replaceAll('{0}', TEXTE_TIPURI.matricea[l])
          expect(naturiNumite(text)(l), `${id}: ${scris}`).toContain(x)
          expect([naturiNumite(text)(l).filter((y) => !inchidere([x]).has(y)), negate(text, l)], `${id}: ${scris}`).toEqual([[], []])
        }
    })

    it('fiecare operație despre care vorbește are un răspuns: tipul se păstrează, nu se păstrează sau depinde', () => {
      for (const o of new Set(t.afirmatii.map((a) => a.operatie))) {
        const r = raspunsOperatie(t, o)
        const unde = `${id}, "${o}"`
        expect([r.raspuns !== null, r.nespuse], `${unde}: nicio afirmație nu spune dacă tipul se păstrează: numește natura paginii în \`are\`, la fiecare factor, sau în \`nuAre\`. Despre un fel cuprins în altele, spune ce iese la fiecare parte a lui`).toEqual([true, []])
        expect(r.perechiNespuse.map((x) => x.join(' cu ')), `${unde}: rândul vorbește despre două matrice ale tipului, care pot fi de feluri diferite: scrie cu \`din\`, \`cu\` și \`nuAre\` că atunci tipul se pierde, sau cu \`are\` că se păstrează`).toEqual([])
        // suma a două feluri diferite se citește la amândouă: la al doilea fel, pierderea o arată exemplul
        if (o === 'suma') for (const a of t.afirmatii) if (a.operatie === o && a.nuAre && a.cu && tipul(t).includes(a.cu.natura)) expect(raspunsOperatie(t, o, a.cu.natura).raspuns, `${unde}, felul "${a.cu.natura}": rândul spune că se păstrează, iar sub el stă o afirmație care spune că nu: alege un exemplu al cărui rezultat să nu aibă nici felul acesta`).not.toBe('pastreaza')
        // Sub comutator, și celelalte naturi ale paginii: o afirmație fără `din` este despre toate. La o factorizare nu se cere:
        // U al unei matrice singulare este singular, L nu este la nicio matrice.
        if (t.naturi.length > 1 && (OPERATII[o] as readonly Factor[]).includes('X')) for (const fel of t.naturi) expect(raspunsOperatie(t, o, fel).nespuse, `${unde}: nicio afirmație nu spune ce se întâmplă cu felul`).toEqual([])
        if (r.raspuns === 'depinde') expect(r.cazuri, `${unde}: nu se vede de ce depinde: afirmațiile au aceleași condiții`).not.toEqual([])
        // pe rând, o condiție care nu este o natură se citește după "dacă"
        for (const c of [r.pentru, ...r.cazuri].flatMap((x) => x.daca)) {
          if (typeof c === 'string') continue
          expect(c.spus.ro, unde).toMatch(/(?<!\p{L})(?:este|sunt|are|au)(?!\p{L})|[=<>≠≤≥]/u)
          expect(c.spus.en, unde).toMatch(/\b(?:is|are|has|have)\b|[=<>≠≤≥]/)
        }
      }
    })

    it('nu lasă nicio literă, niciun algoritm și nicio operație nespuse', () => {
      for (const [unde, s] of spuse(t)) expect(greseliLitere(t, s), unde).toEqual([])
      for (const x of propozitiile(t)) expect(greseliNumeProprii(t, x), id).toEqual([])
      const cu = new Set(t.afirmatii.map((a) => a.operatie))
      for (const o of Object.keys(OPERATII) as OperatieTip[]) expect(cu.has(o) !== o in t.faraAfirmatie, `${id}: despre "${o}" se spune ceva sau în \`afirmatii\`, sau în \`faraAfirmatie\``).toBe(true)
    })

    it('un text numește tipul, ipotezele, operația și rezultatul, și niciunul în plus', () => {
      for (const [unde, s] of spuse(t)) expect(greseliNaturi(t, s), unde).toEqual([])
      for (const [unde, a] of afirmatii(t)) expect(greseliOperatie(a), unde).toEqual([])
    })

    it('un text spune despre fiecare nume ce se încearcă despre el: semnul, factorul, natura din care iese, ordinea', () => {
      expect(greseliNotatie(t), id).toEqual([])
      expect(greseliLitereFactori(t), id).toEqual([])
      for (const [unde, s] of spuse(t)) expect(greseliSemn(t, s), unde).toEqual([])
      for (const [unde, a] of afirmatii(t)) expect([...greseliFactori(a), ...greseliPerechi(t, a), ...greseliOrdine(t, a)], unde).toEqual([])
      for (const [unde, f] of spuse(t).slice(t.afirmatii.length) as [string, Fapt][]) expect(greseliIpoteze(t, f), unde).toEqual([])
    })

    it('`proba`, `formula` și `valori` încearcă ce spune textul, iar motivul nu spune ceva fals despre o matrice', () => {
      for (const [unde, s] of spuse(t)) expect([...greseliIncercare(t, s), tineDoarPeValori(t, s), ...greseliMotiv(t, s)].filter(Boolean), unde).toEqual([])
    })

    it('fiecare număr spus este socotit, iar fiecare fapt se încearcă', () => {
      for (const [unde, s] of spuse(t)) expect([...greseliNumere(s), ...greseliIntregi(intregiDeLegat(s))], unde).toEqual([])
      for (const [unde, f] of spuse(t).slice(t.afirmatii.length) as [string, Fapt][]) {
        expect(!!(f.proba || f.formula || f.numere), `${unde}: nimic nu îl încearcă: scrie \`proba\`, \`formula\` sau \`numere\``).toBe(true)
        if (f.ce === 'altul') expect(f.titlu, `${unde}: titlul`).toBeDefined()
      }
    })

    it('un motiv nu se sprijină pe un exemplu', () => {
      for (const [unde, s] of spuse(t)) if (!('nuAre' in s && s.nuAre) && !('nuMerge' in s)) expect(`${s.motiv.ro} ${s.motiv.en}`, unde).not.toMatch(/orice exemplu|pe exemple|any example|on examples|se vede că|evident|clearly|obviously/i)
    })

    it('are formule valide în LaTeX, și în bucățile în care le taie panoul', () => {
      const latex = (tex: string) => expect(() => katex.renderToString(tex, { throwOnError: true, trust: true, strict: false, displayMode: true }), `${id}: ${tex}`).not.toThrow()
      for (const [, s] of spuse(t)) for (const f of [s.formula, ...(s.demonstratie ?? []).map((p) => p.formula)]) if (f) [f, ...bucatiFormula(f)].forEach(latex)
    })

    it('fiecare formulă ține, la toți indicii, pe matrice ale tipului', () => {
      for (const [unde, s] of spuse(t)) expect(formulaCade(t, s, ORDINE.map((n) => ({ n, cate: 12, samanta: 400 + n }))), unde).toBeNull()
    })

    it('are surse care există, cu forma engleză', () => {
      for (const s of surseLui(t)) {
        if (s.doc === 'slide') expect((TITLURI as Record<string, string[]>)[s.curs].map(litere), `${id}: ${s.titlu}`).toContain(litere(s.titlu))
        else expect(cuvinteFaraEngleza(s.loc), `${id}: ${s.loc}`).toEqual([])
      }
      if (surseLui(t).length) for (const l of LIMBI) expect(greseliSursa(randSursa(surseLui(t))[l], l), id).toEqual([])
    })

    it('are afirmațiile în ordinea operațiilor, iar o demonstrație spune întâi ce demonstrează', () => {
      const locuri = t.afirmatii.map((a) => Object.keys(OPERATII).indexOf(a.operatie))
      expect(locuri).toEqual([...locuri].sort((x, y) => x - y))
      // la aceeași operație, întâi ce are rezultatul, apoi ce nu are
      const nu = new Set<string>()
      for (const [unde, a] of afirmatii(t)) {
        const operatia = `${a.operatie} ${a.cu?.natura ?? ''}`
        if (a.nuAre || a.nuMerge) nu.add(operatia)
        else expect(nu.has(operatia), `${unde}: după una care spune ce nu are rezultatul`).toBe(false)
      }
      for (const [unde, { demonstratie }] of spuse(t)) {
        if (!demonstratie) continue
        expect(demonstratie[0].text.ro, unde).toMatch(/^De demonstrat: /)
        expect(demonstratie[0].text.en, unde).toMatch(/^To prove: /)
        expect(demonstratie.length, unde).toBeGreaterThan(2)
        expect(demonstratie.some((p) => p.formula), unde).toBe(true)
      }
    })

    it('nicio afirmație și niciun fapt nu cad pe matrice care au doar definiția tipului', () => {
      for (const [unde, s] of spuse(t)) {
        if ('are' in s && s.are) expect(s.are.length, unde).toBeGreaterThan(0)
        for (const n of ORDINE) expect(laOrdin(n, () => incearca(t, s, { n, cate: CATE, samanta: 100 + n })), `${unde}, n = ${n}`).toBeNull()
        expect(incearca(t, s, { n: MARE, cate: 5, samanta: 100 + MARE }), `${unde}, n = ${MARE}`).toBeNull()
      }
    })

    it('nicio ipoteză nu este în plus: fără ea, afirmația cade', () => {
      for (const [unde, s] of spuse(t)) {
        const c = ipotezaInPlus(t, s)
        expect(c && `ține și fără "${numeleConditiei(c)}"`, unde).toBeNull()
      }
    })

    it('fiecare exemplu calculat de mână iese și din calcul: are ce spune "are", nu are ce spune "nuAre"', () => {
      for (const [unde, a] of afirmatii(t)) {
        if (!a.exemplu) continue
        const { A, B } = a.exemplu
        const din = naturiSpuse(t, a).filter((x) => auIpotezele(x, a, A, B))
        expect(din, `${unde}: exemplul nu are natura despre care vorbește afirmația, sau nu îi are ipotezele`).not.toEqual([])
        expect(!!B, unde).toBe(a.operatie === 'suma' || a.operatie === 'produs')
        const [[stanga, dreapta]] = inOrdine(a.cu, A, B)
        const da = calculeaza(a.operatie, stanga, dreapta)
        if (a.nuMerge) {
          expect(da, unde).toBeNull()
          continue
        }
        const scris = (a.exemplu as Exemplu).rezultat
        for (const [f, M] of Object.entries(scris) as [Factor, Matrice][]) expect(da?.[f] && aproape(da[f], M), `${unde}, ${f}: ${JSON.stringify(da?.[f])}`).toBe(true)
        for (const r of a.are ?? (a.nuAre ? [a.nuAre] : [])) expect(Object.keys(scris), `${unde}: rezultatul exemplului`).toContain(r.factor ?? 'X')
        expect(Object.keys(scris).length, `${unde}: exemplul nu are niciun rezultat`).toBeGreaterThan(0)
        if (a.nuAre) expect(areRezultatul(a.nuAre, scris, A, B), unde).toBe(false)
        for (const r of a.are ?? []) if (!r.din || din.includes(r.din)) expect(areRezultatul(r, da!, A, B), `${unde}: ${r.natura}`).toBe(true)
        if (a.proba) expect(a.proba({ n: A.length, A, B, da: da! }), `${unde}: proba pe exemplu`).toBe(true)
      }
    })

    it('are un desen, iar un element nenul din afara lui oprește verificarea și este numit', () => {
      for (const x of t.naturi) {
        const d = desenTip(x, 5)!
        // Lățimile unei benzi se citesc din matrice, deci un element singur, oriunde ar fi, doar o lățește: o opresc numai
        // cele două colțuri împreună.
        const afara = x === 'banda' ? [[[0, 4], [4, 0]]] : d.nenul.flatMap((l, i) => l.flatMap((e, j) => (e ? [] : [[[i, j]]])))
        const A = genereaza({ tip: 'matrice', natura: x, forma: [5, 5] }, generator(3)) as Matrice
        expect(verificaTip(t, A).find((y) => y.natura === x)!.abatere, id).toBeNull()
        for (const pozitii of afara) {
          const r = verificaTip(t, A.map((l, a) => l.map((e, b) => (pozitii.some(([i, j]) => a === i && b === j) ? 7 : e)))).find((y) => y.natura === x)!
          for (const [i, j] of pozitii) expect(r.elemente, `${id}: natura "${x}", elementul (${i + 1}, ${j + 1}); cheia "${r.abatere?.cheie}" lipsește din ELEMENTE`).toContainEqual([i + 1, j + 1])
        }
      }
    })
  })
})

// ------------------------------------------------------------------ ce se scoate din date

const pagina = (...naturi: string[]) => ({ naturi })

describe('ce arată o pagină fără să fie scris', () => {
  it('desenul tridiagonalei la n = 5: trei diagonale, fără simetrie', () => {
    const d = desenTip('tridiagonala', 5)!
    expect(d.nenul.map((l) => l.map((x) => (x ? 'x' : '0')).join(' '))).toEqual(['x x 0 0 0', 'x x x 0 0', '0 x x x 0', '0 0 x x x', '0 0 0 x x'])
    expect(d.simetric).toBe(false)
  })

  it('desenul spune simetria, ia lățimile unei benzi și lipsește la o natură care nu este a unei matrice', () => {
    expect([desenTip('simetrica', 4)!.simetric, desenTip('spd', 4)!.simetric, desenTip('superior', 4)!.simetric]).toEqual([true, true, false])
    const banda = desenTip('banda', 5, [2, 1])!.nenul
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) expect(banda[i][j], `(${i + 1}, ${j + 1})`).toBe(i - j <= 2 && j - i <= 1)
    expect(desenTip('latime', 4)).toBeNull()
    expect(desenTip('inexistenta', 4)).toBeNull()
  })

  it('definiția vine din noțiunea fiecărei naturi, o singură dată', () => {
    expect(definitii(pagina('tridiagonala'))).toEqual([natura('tridiagonala')!.notiune])
    expect(definitii(pagina('hessenberg', 'hessenbergInf'))).toEqual(['hessenberg'])
    expect(definitii(pagina('spd', 'semidefinita'))).toEqual(['pozitiv_definita', 'semidefinita'])
  })

  it('"este și" și "cuprinde" se citesc din implicații, cu natura de care țin', () => {
    const din = ['tridiagonala']
    expect(esteSi(pagina('tridiagonala'))).toEqual([{ natura: 'hessenberg', din }, { natura: 'hessenbergInf', din }, { natura: 'banda', din }])
    expect(cuprinde(pagina('tridiagonala')).map((x) => x.natura)).toEqual(expect.arrayContaining(['bidiagonalaInf', 'bidiagonalaSup', 'diagonala']))
    const hess = esteSi(pagina('hessenberg', 'hessenbergInf'))
    expect(hess).toEqual([{ natura: 'banda', din: ['hessenberg', 'hessenbergInf'] }])
    // o condiție a unui algoritm nu este un tip: diagonala nenulă, liniile nenule
    expect(esteSi(pagina('dominanta')).map((x) => x.natura)).toEqual(['nesingulara', 'lider'])
    // nici una care cere două lucruri deodată
    expect(cuprinde(pagina('banda')).map((x) => x.natura)).not.toContain('bandaLider')
  })

  it('verificarea numește elementul vinovat: pe [2 1; 5 7], (2, 1) strică simetria', () => {
    const [r] = verificaTip(pagina('simetrica'), [[2, 1], [5, 7]])
    expect(r.abatere).toEqual({ cheie: 'naturaNesimetrica', args: [2, 1, 5, 1] })
    expect(r.elemente).toEqual([[2, 1], [1, 2]])
    expect(TEXTE_ABATERI[r.abatere!.cheie].ro).toContain('nu este simetrică')
    expect(verificaTip(pagina('tridiagonala'), [[1, 2, 2], [1, 1, 1], [0, 1, 1]])[0].elemente).toEqual([[1, 3]])
    expect(verificaTip(pagina('tridiagonala'), [[1, 2, 0], [1, 1, 1], [0, 1, 1]])).toEqual([{ natura: 'tridiagonala', abatere: null, elemente: [] }])
    // o abatere despre toată matricea nu numește niciun element, nici una care nu este pătrată
    expect(verificaTip(pagina('nesingulara'), [[1, 2], [2, 4]])[0].elemente).toEqual([])
    expect(verificaTip(pagina('simetrica'), [[1, 2, 3], [2, 4, 5]])[0]).toMatchObject({ abatere: { cheie: 'naturaPatrata' }, elemente: [] })
    // la limită, amândouă naturile paginii spun că nu se poate hotărî
    expect(verificaTip(pagina('nesingulara', 'singulara'), [[1, 1], [1, 1 + 1e-10]]).map((x) => x.abatere?.laLimita)).toEqual([true, true])
    // câte un răspuns pentru fiecare natură a paginii
    expect(verificaTip(pagina('hessenberg', 'hessenbergInf'), [[1, 1, 1], [1, 1, 1], [0, 1, 1]]).map((x) => x.elemente)).toEqual([[], [[1, 3]]])
  })
})

describe('algoritmii unui tip', () => {
  const lista = (naturi: string[], b?: Algoritm[]) => algoritmiiTipului(pagina(...naturi), b).map((x) => `${x.id} ${x.fel}`)

  it('din biblioteca de azi: cine cere tipul, pe cine îl garantează, cine este adaptat la unul mai larg', () => {
    // fiecare rând se caută după algoritmul lui: o fișă nouă în bibliotecă nu schimbă nimic aici
    const rand = (id: string, ...naturi: string[]) => algoritmiiTipului(pagina(...naturi)).find((x) => x.id === id)
    const feluri = (ids: string[], ...naturi: string[]) => ids.map((id) => rand(id, ...naturi)?.fel)
    expect(rand('Gb', 'tridiagonala')).toMatchObject({ fel: 'adaptat', intrare: 'A', naturi: ['tridiagonala'], prin: 'banda', inPlus: ['lider'], baza: 'G' })
    expect(rand('GPPb', 'tridiagonala')).toMatchObject({ fel: 'adaptat', prin: 'banda', inPlus: ['nesingulara'], baza: 'GPP' })
    // UTRISb cere și zerourile de sub diagonală: este al triunghiularei, nu al tridiagonalei
    expect(rand('UTRISb', 'tridiagonala')).toBeUndefined()
    expect(feluri(['LTRIS', 'UTRIS', 'UTRISb'], 'inferior', 'superior', 'triunghiularaUnitate')).toEqual(['cere', 'cere', 'cere'])
    expect(feluri(['UTRISb'], 'bidiagonalaSup')).toEqual(['adaptat'])
    expect(feluri(['JACOBI', 'GS'], 'dominanta')).toEqual(['suficient', 'suficient'])
    expect(feluri(['CHOL', 'GS'], 'spd')).toEqual(['cere', 'suficient'])
    // o eliminare nu are ce pregăti pe o matrice deja triunghiulară: rămâne la tipurile care nu sunt
    for (const id of ['diagonala', 'inferior', 'superior', 'triunghiularaUnitate', 'bidiagonalaInf', 'bidiagonalaSup']) {
      expect(feluri(['Gb', 'GPPb'], id), id).toEqual([undefined, undefined])
      // nici câștigul arătat acolo nu vorbește despre ele
      for (const { id: a, castig } of algoritmiiTipului(pagina(id))) expect(`${castig?.ro} ${castig?.en}`, `${id}: ${a}`).not.toMatch(/\bG(?:PP)?b\b/)
    }
    for (const id of ['tridiagonala', 'hessenberg', 'hessenbergInf']) expect(feluri(['Gb', 'GPPb'], id), id).toEqual(['adaptat', 'adaptat'])
    expect(feluri(['Gb', 'GPPb'], 'banda')).toEqual(['cere', 'cere'])
    // același rând pentru amândouă naturile paginii
    expect(rand('Gb', 'hessenberg', 'hessenbergInf')?.naturi).toEqual(['hessenberg', 'hessenbergInf'])
    // merg pe orice matrice pătrată, deci nu folosesc tipul
    for (const id of ['MP', 'GPP', 'S_GPP']) expect(rand(id, 'tridiagonala'), id).toBeUndefined()
  })

  it('fiecare algoritm numit există și primește o matrice în intrarea numită', () => {
    for (const t of TIPURI)
      for (const x of algoritmiiTipului(t)) {
        expect(algoritm(x.id), `${t.id}: ${x.id}`).toBeDefined()
        if (x.intrare) expect(algoritm(x.id)!.intrari.find((i) => i.nume === x.intrare)?.tip, `${t.id}: ${x.id}`).toBe('matrice')
      }
  })

  // O fișă cu ce citește funcția: ipotezele matricei și legătura cu baza ei.
  const fisa = (id: string, nume: string, ipoteze: Ipoteza[], legaturi: Partial<Legatura>[] = []): Algoritm => ({ id, intrari: [{ nume, tip: 'matrice' }], fisa: { intrari: [{ nume, tip: 'matrice', ipoteze }], legaturi } }) as unknown as Algoritm
  const castig: Text = { ro: '3n − 3 flopi', en: '3n − 3 flops' }
  const text: Text = { ro: 'simetria', en: 'the symmetry' }
  const chol = fisa('CHOL', 'A', [{ natura: 'spd' }])
  const cholTrid = fisa('CHOL_TRID', 'T', [{ natura: 'tridiagonala' }, { natura: 'spd' }], [{ cu: 'CHOL', fel: 'structura', intrari: { T: 'A' }, castig }])

  it('dintr-o fișă în forma nouă: câștigul apare la tipul de care ține', () => {
    const b = [chol, cholTrid]
    expect(algoritmiiTipului(pagina('tridiagonala'), b)).toEqual([{ id: 'CHOL_TRID', fel: 'cere', intrare: 'T', naturi: ['tridiagonala'], prin: 'tridiagonala', inPlus: ['spd'], baza: 'CHOL', castig }])
    // la pozitiv definită îl cere, dar câștigul vine din zerouri, deci nu se scrie acolo
    expect(algoritmiiTipului(pagina('spd'), b)).toEqual([
      { id: 'CHOL', fel: 'cere', intrare: 'A', naturi: ['spd'], prin: 'spd', inPlus: [] },
      { id: 'CHOL_TRID', fel: 'cere', intrare: 'T', naturi: ['spd'], prin: 'spd', inPlus: ['tridiagonala'] },
    ])
    // două legături de structură: fiecare tip o vede pe a lui
    const deLaGb = fisa('CHOL_TRID', 'T', [{ natura: 'tridiagonala' }, { natura: 'spd' }], [{ cu: 'Gb', fel: 'structura', intrari: { T: 'A' }, castig: text }, { cu: 'CHOL', fel: 'structura', intrari: { T: 'A' }, castig }])
    const gb = fisa('Gb', 'A', [{ natura: 'tridiagonala' }, { natura: 'lider' }])
    expect(algoritmiiTipului(pagina('tridiagonala'), [gb, chol, deLaGb])[1]).toMatchObject({ baza: 'CHOL', castig })
    expect(algoritmiiTipului(pagina('spd'), [gb, chol, deLaGb])[1]).toMatchObject({ baza: 'Gb', castig: text })
    // o Hessenberg nu are toate zerourile unei tridiagonale
    expect(algoritmiiTipului(pagina('hessenberg'), b)).toEqual([])
  })

  it('un algoritm care nu primește matricea apare la tipul scris în fișa lui, cu câștigul față de cel care nu are tipul', () => {
    const sgpp = fisa('S_GPP', 'A', [{ natura: 'nesingulara' }])
    const cuVectori = (id: string, naturi: string[], legaturi: Partial<Legatura>[] = []) => ({ id, intrari: [{ nume: 'u', tip: 'vector' }], fisa: { intrari: [], legaturi, matrice: { naturi, text } } }) as unknown as Algoritm
    const suv = cuVectori('S_UV', ['unitatePlusRang1'], [{ cu: 'S_GPP', fel: 'structura', intrari: (v) => v, castig }])
    expect(algoritmiiTipului(pagina('unitatePlusRang1'), [sgpp, suv])).toEqual([{ id: 'S_UV', fel: 'data', matrice: text, naturi: ['unitatePlusRang1'], prin: 'unitatePlusRang1', inPlus: [], baza: 'S_GPP', castig }])
    expect(algoritmiiTipului(pagina('simetrica'), [sgpp, suv])).toEqual([])
    // tipul nu ține de legătură: fără bază în bibliotecă rândul rămâne, fără câștig
    expect(algoritmiiTipului(pagina('unitatePlusRang1'), [suv])).toMatchObject([{ id: 'S_UV', baza: undefined }])
    // două tipuri: apare la amândouă, iar celălalt este ce mai cere
    const pas = cuVectori('IT_QRSIM', ['tridiagonala', 'simetrica'])
    expect(algoritmiiTipului(pagina('tridiagonala'), [pas])).toMatchObject([{ naturi: ['tridiagonala'], inPlus: ['simetrica'] }])
    expect(algoritmiiTipului(pagina('simetrica'), [pas])).toMatchObject([{ naturi: ['simetrica'], inPlus: ['tridiagonala'] }])
    // stă după cei care cer tipul de la o intrare, înaintea celor pe care îi garantează și a celor adaptați la unul mai larg
    const peBanda = fisa('S_GPPb', 'A', [{ natura: 'banda' }, { natura: 'nesingulara' }], [{ cu: 'S_GPP', fel: 'structura', castig }])
    const sigur = fisa('SIGUR', 'A', [{ natura: 'tridiagonala', suficienta: true }])
    expect(lista(['tridiagonala'], [sgpp, peBanda, sigur, pas, cholTrid])).toEqual(['CHOL_TRID cere', 'IT_QRSIM data', 'SIGUR suficient', 'S_GPPb adaptat'])
    // două tipuri ale aceleiași pagini sunt pe un singur rând, iar relația de structură trece înaintea celeilalte
    const diag = cuVectori('DIAG', ['bidiagonalaInf', 'bidiagonalaSup'], [{ cu: 'CHOL', fel: 'metoda', castig: text }, { cu: 'S_GPP', fel: 'structura', castig }])
    expect(algoritmiiTipului(pagina('bidiagonalaInf', 'bidiagonalaSup'), [chol, sgpp, diag])).toMatchObject([{ id: 'DIAG', naturi: ['bidiagonalaInf', 'bidiagonalaSup'], baza: 'S_GPP', castig }])
    // o rudă cu același tip nu dă câștigul lui
    expect(algoritmiiTipului(pagina('tridiagonala'), [pas, cuVectori('ALTUL', ['tridiagonala'], [{ cu: 'IT_QRSIM', fel: 'metoda', castig }])])[1]).toMatchObject({ id: 'ALTUL', baza: undefined })
    // nici una cu un tip mai îngust: CHOL cere o matrice pozitiv definită, deci simetrică
    const fataDeChol = cuVectori('ALTUL', ['tridiagonala', 'simetrica'], [{ cu: 'CHOL', fel: 'metoda', castig }])
    expect(['simetrica', 'tridiagonala'].map((id) => algoritmiiTipului(pagina(id), [chol, fataDeChol]).find((x) => x.id === 'ALTUL')!.baza)).toEqual([undefined, 'CHOL'])
  })

  it('o natură care nu este în meniu duce algoritmul la cel mai apropiat tip pe care îl implică', () => {
    // superiorBanda nu este în meniu și implică superior
    const g = fisa('G', 'A', [{ natura: 'lider' }])
    const cuR = (id: string, ...naturi: string[]) => fisa(id, 'R', naturi.map((x) => ({ natura: x })), [{ cu: 'G', fel: 'metoda', intrari: { R: 'A' }, castig }])
    const b = [g, cuR('PROBA', 'superiorBanda', 'diagonalaNenula')]
    expect(algoritmiiTipului(pagina('inferior', 'superior', 'triunghiularaUnitate'), b)).toEqual([{ id: 'PROBA', fel: 'cere', intrare: 'R', naturi: ['superior'], prin: 'superiorBanda', inPlus: ['diagonalaNenula'], baza: 'G', castig }])
    // nu și la tipurile mai largi: la ele stă doar un algoritm care le cere sau care este adaptat la ele
    for (const id of STRUCTURI.filter((x) => x !== 'superior')) expect(lista([id], b), id).not.toContain('PROBA cere')
    // tridiagonalaSpd implică tridiagonala, deși desenul ei, simetric, nu este al niciunui tip
    expect(STRUCTURI.filter((id) => lista([id], [cuR('PROBA', 'tridiagonalaSpd')]).includes('PROBA cere'))).toEqual(['tridiagonala'])
    // tipul cerut și cu numele lui trece înainte
    expect(algoritmiiTipului(pagina('superior'), [cuR('DOUA', 'superiorBanda', 'superior')])).toMatchObject([{ prin: 'superior', inPlus: ['superiorBanda'] }])
    // față de o bază care cere și ea tipul, prin altă natură, câștigul nu vine din el
    expect(algoritmiiTipului(pagina('superior'), [fisa('G', 'A', [{ natura: 'superior' }]), cuR('PROBA', 'superiorBanda')])[1]).toMatchObject({ id: 'PROBA', fel: 'cere', baza: undefined })
    // nici când matricea algoritmului o dau alte intrări
    const dat = { id: 'DAT', intrari: [], fisa: { intrari: [], legaturi: [{ cu: 'PROBA', fel: 'metoda', castig }], matrice: { naturi: ['superior'], text } } } as unknown as Algoritm
    expect(algoritmiiTipului(pagina('superior'), [...b, dat])[1]).toMatchObject({ id: 'DAT', fel: 'data', baza: undefined })
    // o condiție fără zerouri și fără simetrie nu este a niciunui tip, nici a celui oarecare
    const conditii = fisa('CONDITII', 'A', ['patrata', 'diagonalaNenula', 'liniiNenule', 'coloaneIndependente'].map((x) => ({ natura: x })))
    for (const id of STRUCTURI) expect(lista([id], [conditii]), id).toEqual([])
  })

  // paginile pe care ajunge un algoritm care cere natura `id`
  const undeDuce = (id: string) => STRUCTURI.filter((x) => lista([x], [fisa('PROBA', 'A', [{ natura: id }])]).includes('PROBA cere'))

  it('o natură care nu implică niciun tip, pentru că nu este a unei matrice pătrate, duce la primul tip cu același desen', async () => {
    // Naturi care doar generează și pe care nicio fișă nu le cere țin locul unora noi, în module încărcate din nou:
    // `tipulCerut` ține minte răspunsul, iar celelalte teste au nevoie de naturile adevărate.
    const cuDesenul = async (id: string, tip: string, genereaza: (n: number, x: () => number) => Matrice) => {
      vi.resetModules()
      const noi = await import('../src/tipuri')
      const d = (await import('../src/natura')).natura(id)!
      Object.assign(d, { implica: [], patrata: false, genereaza: ({ forma: [, n] }: { forma: number[] }, rnd: () => number) => genereaza(n, () => Math.floor(rnd() * 11) - 5) })
      // un algoritm cu matricea de același tip, dată de alte intrări: față de PROBA, câștigul lui nu vine din tip
      const dat = { id: 'DAT', intrari: [], fisa: { intrari: [], legaturi: [{ cu: 'PROBA', fel: 'metoda', castig }], matrice: { naturi: [tip], text } } } as unknown as Algoritm
      const b = [fisa('PROBA', 'H', [{ natura: id }, { natura: 'coloaneIndependente' }]), dat]
      return noi.algoritmiiTipului(pagina(...STRUCTURI), b).map((x) => [x.fel, x.naturi, x.prin, x.inPlus, x.baza])
    }
    const din = (m: number, n: number, f: (i: number, j: number) => number) => Array.from({ length: m }, (_, i) => Array.from({ length: n }, (_, j) => f(i, j)))
    // superior Hessenberg cu n + 1 linii și n coloane
    expect(await cuDesenul('liniiDominante', 'hessenberg', (n, x) => din(n + 1, n, (i, j) => (i - j > 1 ? 0 : x())))).toEqual([['cere', ['hessenberg'], 'liniiDominante', ['coloaneIndependente'], undefined], ['data', ['hessenberg'], 'hessenberg', [], undefined]])
    // plină, dar simetrică
    const simetrica = (n: number, x: () => number) => { const A = din(n, n, x); return din(n, n, (i, j) => A[Math.min(i, j)][Math.max(i, j)]) }
    expect(await cuDesenul('bandaLider', 'simetrica', simetrica)).toEqual([['cere', ['simetrica'], 'bandaLider', ['coloaneIndependente'], undefined], ['data', ['simetrica'], 'simetrica', [], undefined]])
    // cea adevărată duce tot unde ducea
    expect(undeDuce('bandaLider')).toEqual(['lider'])
  })

  it('orice natură cu zerouri sau cu simetrie, cerută de un algoritm, îl duce pe pagina unui tip, iar dintre tipurile ei este cel mai apropiat', () => {
    for (const { id, tip: al, incalca } of NATURI) {
      if (al !== 'matrice' || !incalca) continue
      const { nenul, simetric } = desenTip(id, 5)!
      if (simetric || nenul.flat().includes(false)) expect(undeDuce(id), id).not.toEqual([])
      // niciun alt tip al ei nu îl implică pe acesta, deci nu este mai apropiat: `implica` le scrie în ordine
      const altele = [...implicate(id).keys()].filter((x) => natura(x)?.meniu)
      expect(undeDuce(id).flatMap((t) => altele.filter((x) => x !== t && implicate(x).has(t))), id).toEqual([])
    }
  })

  it('pe o matrice triunghiulară rămân doar algoritmii adaptați care cer și ei una triunghiulară', () => {
    const structura = (id: string, problema: string, naturi: string[], cu: string) => {
      const f = fisa(id, 'A', naturi.map((x) => ({ natura: x })), [{ cu, fel: 'structura', castig }])
      return { ...f, fisa: { ...f.fisa, problema } } as unknown as Algoritm
    }
    const b = [
      fisa('S_GPP', 'A', [{ natura: 'nesingulara' }]),
      fisa('INV_GPP', 'A', [{ natura: 'nesingulara' }]),
      fisa('DET_GPP', 'A', []),
      fisa('matvec', 'A', []),
      structura('S_GPPb', 'sistem', ['banda', 'nesingulara'], 'S_GPP'),
      structura('DET_TRID', 'determinant', ['tridiagonala'], 'DET_GPP'),
      structura('UINV', 'inversa', ['superior', 'diagonalaNenula'], 'INV_GPP'),
      structura('AXb', 'produs', ['banda'], 'matvec'),
    ]
    expect(lista(['bidiagonalaSup'], b)).toEqual(['UINV adaptat', 'AXb adaptat'])
    expect(lista(['bidiagonalaInf'], b)).toEqual(['AXb adaptat'])
    expect(lista(['tridiagonala'], b)).toEqual(['DET_TRID cere', 'S_GPPb adaptat', 'AXb adaptat'])
  })

  it('o condiție suficientă și un tip mai larg, din fișe', () => {
    const b = [
      fisa('G', 'A', [{ natura: 'lider' }]),
      fisa('G_HESS', 'H', [{ natura: 'hessenberg' }, { natura: 'lider' }], [{ cu: 'G', fel: 'structura', intrari: { H: 'A' }, castig }]),
      fisa('JACOBI', 'A', [{ natura: 'diagonalaNenula' }, { natura: 'dominanta', suficienta: true }]),
      // o altă metodă nu este o adaptare la o structură
      fisa('ALTUL', 'H', [{ natura: 'hessenberg' }], [{ cu: 'G', fel: 'metoda', castig }]),
    ]
    expect(algoritmiiTipului(pagina('tridiagonala'), b)).toEqual([{ id: 'G_HESS', fel: 'adaptat', intrare: 'H', naturi: ['tridiagonala'], prin: 'hessenberg', inPlus: ['lider'], baza: 'G', castig }])
    expect(lista(['dominanta'], b)).toEqual(['JACOBI suficient'])
    // față de altă metodă, câștigul se scrie la tipul pe care îl cere el și nu îl cere cealaltă
    expect(algoritmiiTipului(pagina('hessenberg'), b)[1]).toMatchObject({ id: 'ALTUL', fel: 'cere', baza: 'G', castig })
    const cholDinG = fisa('CHOL', 'A', [{ natura: 'spd' }], [{ cu: 'G', fel: 'metoda', castig }])
    expect(algoritmiiTipului(pagina('spd'), [b[0], cholDinG])).toEqual([{ id: 'CHOL', fel: 'cere', intrare: 'A', naturi: ['spd'], prin: 'spd', inPlus: [], baza: 'G', castig }])
    // celelalte legături (altă ordine a buclelor, oglinda, un caz) nu vorbesc despre tip
    const uut = fisa('UUT', 'A', [{ natura: 'spd' }], [{ cu: 'G', fel: 'oglinda', castig }])
    expect(algoritmiiTipului(pagina('spd'), [b[0], uut])).toEqual([{ id: 'UUT', fel: 'cere', intrare: 'A', naturi: ['spd'], prin: 'spd', inPlus: [] }])
    expect(lista(['lider'], b)).toEqual(['G cere', 'G_HESS cere'])
  })
})

// ------------------------------------------------------------------ calculul și încercarea

describe('operațiile și încercarea unei afirmații', () => {
  const o = { n: 4, cate: 60, samanta: 1 }
  const text: Text = { ro: '', en: '' }
  const afirma = (operatie: OperatieTip, rest: object) => ({ operatie, text, motiv: text, ...rest }) as Afirmatie
  const cade = (naturi: string[], a: Afirmatie, alt = {}) => incearca(pagina(...naturi), a, { ...o, ...alt })

  it('factorizările refac matricea, iar o operație imposibilă dă null', () => {
    const rnd = generator(4)
    const ori = (...M: Matrice[]) => M.reduce((A, B) => calculeaza('produs', A, B)!.X!)
    const T = (A: Matrice) => calculeaza('transpusa', A)!.X!
    for (let k = 0; k < 30; k++) {
      const A = oricare('nesingulara', [5, 5], rnd) as Matrice
      const { P, L, U } = calculeaza('GPP', A)!
      expect(aproape(ori(P!, A), ori(L!, U!))).toBe(true)
      expect(aproape(ori(A, calculeaza('inversa', A)!.X!), T(ori(P!, T(P!))))).toBe(true)
      const { Q, R } = calculeaza('qr', A)!
      expect([aproape(ori(Q!, R!), A), are('ortogonala', Q!), R!.every((l, i) => l[i] > 0)]).toEqual([true, true, true])
      expect(aproape(calculeaza('pasQR', A)!.X!, ori(R!, Q!))).toBe(true)
      expect(determinant(A)).toBeCloseTo(det(A), 6)
      const S = oricare('spd', [5, 5], rnd) as Matrice
      const { L: C } = calculeaza('cholesky', S)!
      expect(aproape(ori(C!, T(C!)), S)).toBe(true)
      const G = oricare('lider', [5, 5], rnd) as Matrice
      const lu = calculeaza('G', G)!
      expect(aproape(ori(lu.L!, lu.U!), G)).toBe(true)
    }
    const singulara = [[1, 2], [2, 4]]
    expect([calculeaza('inversa', singulara), calculeaza('qr', singulara), calculeaza('pasQR', singulara), calculeaza('cholesky', singulara), calculeaza('G', [[0, 1], [1, 0]]), calculeaza('GPP', [[0, 1], [0, 2]])]).toEqual(Array(6).fill(null))
    expect([determinant([[0, 1], [1, 0]]), determinant([[0, 1], [0, 2]])]).toEqual([-1, 0])
    // pragul se ia după cel mai mare element, și sub 1
    const mica = [[2e-10, 1e-10], [1e-10, 3e-10]]
    expect(ori(mica, calculeaza('inversa', mica)!.X!).flat().map((x) => Math.round(x * 1e6) / 1e6 + 0)).toEqual([1, 0, 0, 1])
    expect(calculeaza('G', mica)!.U![1][1]).toBeCloseTo(2.5e-10, 20)
  })

  it('la limită nu se spune nici că o matrice are natura, nici că nu o are: o rotunjire nu infirmă nimic', () => {
    // t_11 este nenul, dar mai mic decât pragul: T[1] nu este singulară
    const T = [[1e-10, 1, 0], [1, 0, 1], [0, 1, 1]]
    expect([are('lider', T), nuAre('lider', T), nuAre('lider', [[0, 1, 0], [1, 0, 1], [0, 1, 1]])]).toEqual([false, false, true])
    // inversa este adevărată: I + uvᵀ, cu inversa I − uvᵀ/(1 + vᵀu); produsul, fals
    const nesingulara = { daca: ['nesingulara'], are: [{ natura: 'unitatePlusRang1' }] }
    expect(cade(['unitatePlusRang1'], afirma('inversa', nesingulara))).toBeNull()
    expect(cade(['unitatePlusRang1'], afirma('produs', nesingulara))?.lipseste).toEqual({ natura: 'unitatePlusRang1' })
  })

  it('valorile proprii ale unei simetrice ies cele puse', () => {
    const v = [-3, -1, 0.5, 2, 7]
    valoriProprii(cuSpectru(v, generator(8))).forEach((x, i) => expect(x).toBeCloseTo(v[i], 10))
  })

  it('infirmă ce este fals și spune pe ce matrice', () => {
    // un tipar care nu se păstrează
    const c = cade(['tridiagonala'], afirma('produs', { are: [{ natura: 'tridiagonala' }] }))!
    expect(are('tridiagonala', c.A) && are('tridiagonala', c.B!) && !are('tridiagonala', c.da!.X!)).toBe(true)
    // o lățime prea mică
    expect(cade(['tridiagonala'], afirma('GPP', { daca: ['nesingulara'], are: [{ factor: 'U', natura: 'banda', latimi: [0, 1] }] }))?.lipseste).toMatchObject({ factor: 'U' })
    // o ipoteză uitată: rezultatul nu există (la GPP, abia când o coloană rămâne nulă, deci rar)
    for (const operatie of ['inversa', 'G', 'GPP', 'qr', 'cholesky'] as const) expect(cade(['tridiagonala'], afirma(operatie, { are: [{ factor: OPERATII[operatie][0], natura: 'oarecare' }] }), { cate: 1000 })?.lipseste, operatie).toBe('rezultatul')
    // o afirmație care ține de alegerea semnelor: QR poate avea și r_kk < 0
    expect(cade(['permutare'], afirma('qr', { are: [{ factor: 'R', natura: 'permutare' }] }))).not.toBeNull()
    expect(cade(['permutare'], afirma('qr', { are: [{ factor: 'R', natura: 'diagonala' }, { factor: 'R', natura: 'ortogonala' }] }))).toBeNull()
  })

  it('ține seama de natura operandului, de al doilea operand și de lățimile benzii', () => {
    const transpusa = [{ din: 'inferior', natura: 'superior' }, { din: 'superior', natura: 'inferior' }]
    expect(cade(['inferior', 'superior'], afirma('transpusa', { are: transpusa }))).toBeNull()
    expect(cade(['inferior', 'superior'], afirma('transpusa', { are: [{ natura: 'superior' }] }))?.lipseste).toEqual({ natura: 'superior' })
    // în oricare ordine, dacă nu alege una
    expect(cade(['hessenberg'], afirma('produs', { cu: { natura: 'superior', litera: 'U' }, are: [{ natura: 'hessenberg' }] }))).toBeNull()
    // (AU)[k] = A[k] U[k], deci AU păstrează submatricele lider nesingulare când U are diagonala nenulă, iar UA nu
    const nenula = { spus: { ro: 'U are diagonala nenulă', en: 'U has a nonzero diagonal' }, tine: (_: Matrice, U?: Matrice) => are('diagonalaNenula', U!) }
    const cuU = (doar?: 'AB' | 'BA', daca = [nenula]) => cade(['lider'], afirma('produs', { cu: { natura: 'superior', litera: 'U', doar }, daca, are: [{ natura: 'lider' }] }))
    expect(cuU('AB')).toBeNull()
    expect(cuU('AB', [])).not.toBeNull()
    expect(cuU('BA')).not.toBeNull()
    // fără `doar`, cade pe cealaltă ordine: rezultatul este UA
    const c = cuU()!
    expect(aproape(c.da.X!, calculeaza('produs', c.B!, c.A)!.X!)).toBe(true)
    const latimi = ([r, q]: number[], [s, p]: number[]) => [r + s, q + p]
    expect(cade(['banda'], afirma('produs', { are: [{ natura: 'banda', latimi }] }), { n: 6 })).toBeNull()
    expect(cade(['banda'], afirma('produs', { are: [{ natura: 'banda', latimi: (a: number[]) => a }] }), { n: 6 })).not.toBeNull()
  })

  it('pune împreună naturile cerute; o condiție fără natură își scrie operanzii, altfel oprește testul', () => {
    // simetrică și pozitiv definită și tridiagonală: L este bidiagonal, iar pe una oarecare nu
    const cholesky = (naturaL: string) => afirma('cholesky', { daca: ['spd'], are: [{ factor: 'L', natura: naturaL }] })
    expect(cade(['tridiagonala'], cholesky('bidiagonalaInf'))).toBeNull()
    expect(cade(['tridiagonala'], cholesky('diagonala'))).not.toBeNull()
    // la un produs, amândoi operanzii le au: două inferior triunghiulare cu 1 pe diagonală
    const unitate = { daca: ['triunghiularaUnitate'], are: [{ natura: 'inferior' }, { natura: 'triunghiularaUnitate' }] }
    expect(cade(['inferior'], afirma('produs', unitate))).toBeNull()
    const comuta = { spus: { ro: 'AB = BA', en: 'AB = BA' }, tine: (A: Matrice, B?: Matrice) => aproape(calculeaza('produs', A, B!)!.X!, calculeaza('produs', B!, A)!.X!) }
    const simetric = { daca: [comuta], are: [{ natura: 'simetrica' }] }
    expect(() => cade(['simetrica'], afirma('produs', simetric))).toThrow('valori')
    const valori = (n: number, rnd: () => number) => {
      const A = oricare('simetrica', [n, n], rnd) as Matrice
      return [A, calculeaza('suma', calculeaza('produs', A, A)!.X!, A)!.X!]
    }
    expect(cade(['simetrica'], afirma('produs', { ...simetric, valori }))).toBeNull()
  })

  it('încearcă și ce nu are o natură: `proba`, `seFace`, existența rezultatului la `nuAre`, o singură natură a paginii', () => {
    const nesingulara = { daca: ['nesingulara'] }
    const pivoti = { proba: ({ da }: { da: { U?: Matrice } }) => da.U!.every((l, i) => l[i] > 0) }
    expect(cade(['spd'], afirma('G', { seFace: true, ...pivoti }))).toBeNull()
    expect(cade(['spd', 'nesingulara'], afirma('GPP', { seFace: true, ...pivoti }))?.lipseste).toBe('proba')
    expect(cade(['nesingulara'], afirma('G', { seFace: true }), { cate: 500 })?.lipseste).toBe('rezultatul')
    expect(cade(['tridiagonala'], afirma('inversa', { nuAre: { natura: 'tridiagonala' } }))?.lipseste).toBe('rezultatul')
    expect(cade(['tridiagonala'], afirma('inversa', { nuAre: { natura: 'tridiagonala' }, ...nesingulara }))).toBeNull()
    // `din`: doar pe cele pozitiv definite
    expect(cade(['spd', 'semidefinita'], afirma('cholesky', { seFace: true, din: 'spd' }))).toBeNull()
    expect(cade(['spd', 'semidefinita'], afirma('cholesky', { seFace: true }))?.natura).toBe('semidefinita')
  })

  it('LDLᵀ: doar pe o matrice simetrică, cu D diagonală', () => {
    const { L, D } = calculeaza('ldlt', [[4, 2], [2, 3]])!
    expect([L, D]).toEqual([[[1, 0], [0.5, 1]], [[4, 0], [0, 2]]])
    expect(calculeaza('ldlt', [[4, 2], [1, 3]])).toBeNull()
    expect(cade(['simetrica'], afirma('ldlt', { daca: ['lider'], are: [{ factor: 'L', natura: 'triunghiularaUnitate' }, { factor: 'D', natura: 'diagonala' }] }))).toBeNull()
  })

  it('un fapt fals este infirmat', () => {
    const proba = (A: Matrice) => A.flat().filter((x) => x !== 0).length <= 2 * A.length
    expect(incearca(pagina('tridiagonala'), { ce: 'memorie', text, motiv: text, proba }, o)?.lipseste).toBe('proba')
  })
})

// Ce leagă textele unei pagini de tip de ce se încearcă: naturile, operația și ipotezele numite de un text, numerele
// lui, și cele două limbi între ele. Fiecare funcție întoarce lista greșelilor, cu ce este de schimbat. Ce nu se poate
// lega de o încercare (motivul, cuvintele obișnuite) îl citește cineva.
import { algoritm } from '../src/biblioteca'
import { natura, oricare } from '../src/natura'
import { OPERATII, type Afirmatie, type Conditie, type Factor, type Fapt, type Matrice, type OperatieTip, type Semn, type Text, type TipMatrice } from '../src/tipuri/_forma'
import { desenTip } from '../src/tipuri'
import { FaraMatrice, incearca, incercari, naturiSpuse, nuAre, type Masura } from '../src/tipuri/_operatii'
import { generator } from './ajutor'
import { bucati, citeste, incearcaFormula } from './calcul-latex'
import { LIMBI, NUME, acopera, cuFactori, cuNegatie, inchidere, intelesOpus, naturiNumite, negate, numeleDin, type Limba } from './nume-naturi'

export type Spus = Afirmatie | Fapt
const esteAfirmatie = (s: Spus): s is Afirmatie => 'operatie' in s

// ---------------------------------------------------------------- naturile numite

// Ca ipoteză, o natură se spune întreagă: "pozitiv definită" singură nu spune că matricea este simetrică.
const INTREAGA: Record<string, Record<Limba, RegExp>> = {
  spd: { ro: /simetric[^.;]*pozitiv definit/iu, en: /symmetric[^.;]*positive definite/iu },
  semidefinita: { ro: /simetric[^.;]*pozitiv semidefinit/iu, en: /symmetric[^.;]*positive semidefinite/iu },
}
const fara = (text: string, spuse: string[]) => spuse.reduce((t, x) => t.split(x).join(' ¶ '), text)
const spusul = (daca: Conditie[] | undefined, l: Limba) => (daca ?? []).flatMap((c) => (typeof c === 'string' ? [] : [c.spus[l]]))

const spune = (numite: string[], id: string) => numite.some((x) => acopera(x, id))

export function greseliNaturi(t: TipMatrice, s: Spus): string[] {
  const rezultat = esteAfirmatie(s) ? (s.are ?? (s.nuAre ? [s.nuAre] : [])).map((r) => r.natura) : []
  const cu = esteAfirmatie(s) && s.cu ? [s.cu.natura] : []
  const ipoteze = (s.daca ?? []).filter((c) => typeof c === 'string')
  const aleTipului = naturiSpuse(t, s as Afirmatie)
  return LIMBI.flatMap((l) => {
    const text = s.text[l]
    const singur = fara(text, spusul(s.daca, l))
    const numite = naturiNumite(singur)(l)
    const spuse = numeleDin(singur, l).map((x) => x.id)
    const lipsa = [...ipoteze, ...cu, ...rezultat].filter((id) => id in NUME && !spune(spuse, id))
    const jumatate = ipoteze.filter((id) => INTREAGA[id] && !INTREAGA[id][l].test(text))
    const conditii = spusul(s.daca, l).filter((x) => !text.includes(x))
    // o bandă numai de o parte a diagonalei: textul spune de care
    const parte = (esteAfirmatie(s) ? (s.are ?? []) : []).flatMap(({ latimi: x }) => (!Array.isArray(x) || !x[0] === !x[1] ? [] : [x[0] ? { ro: 'sub', en: 'below' }[l] : { ro: 'deasupra', en: 'above' }[l]])).filter((x) => !text.includes(x))
    const tipul = aleTipului.filter((id) => id in NUME).some((id) => numite.includes(id))
    // un fapt poate numi și alte tipuri; o afirmație, doar pe cele ale ei
    const inPlus = esteAfirmatie(s) ? numite.filter((id) => !inchidere([...aleTipului, ...ipoteze, ...cu, ...rezultat]).has(id)) : []
    return [
      ...(tipul ? [] : [`${l}: textul nu numește tipul (${aleTipului.join(' sau ')}), deci nu este adevărat singur: ${text}`]),
      ...lipsa.map((id) => `${l}: textul nu numește "${id}", din ipoteze, din \`cu\` sau din rezultat: ${text}`),
      ...jumatate.map((id) => `${l}: ipoteza "${id}" nu este spusă întreagă: ${text}`),
      ...conditii.map((x) => `${l}: condiția "${x}" nu este în text, la literă: ${text}`),
      ...parte.map((x) => `${l}: rezultatul are diagonale nenule doar de o parte, iar textul nu spune "${x}": ${text}`),
      ...inPlus.map((id) => `${l}: textul numește "${id}", care nu este încercată nicăieri: ${text}`),
    ]
  })
}

// ---------------------------------------------------------------- ce spune textul despre fiecare nume

const singur = (s: Spus, l: Limba) => fara(s.text[l], spusul(s.daca, l))
const naturiCerute = (s: Spus) => (s.daca ?? []).filter((c) => typeof c === 'string')
const primaPropozitie = (text: string) => text.split(/[.!?] (?=\p{Lu})/u)[0]

// "nu are, în general, aceeași formă": tipul paginii, fără numele lui
const ACELASI_FEL = { ro: /(?<!\p{L})nu(?!\p{L})[^.;:]*aceeași (?:form|însușir|propriet|structur)/u, en: /\bnot\b[^.;:]*the same (?:form|property|structure)/u }

// Semnul: la `are` niciun nume nu este negat, la `nuAre` rezultatul este, iar o ipoteză nu se neagă niciodată.
export function greseliSemn(t: TipMatrice, s: Spus): string[] {
  return LIMBI.flatMap((l) => {
    const text = esteAfirmatie(s) ? singur(s, l) : primaPropozitie(singur(s, l))
    const { are, nuAre: fara } = esteAfirmatie(s) ? s : { are: undefined, nuAre: undefined }
    const tipul = esteAfirmatie(s) && !fara ? naturiSpuse(t, s) : []
    const interzise = are ? null : [...naturiCerute(s), ...tipul].filter((id) => id !== fara?.natura)
    return [
      ...negate(text, l).filter((x) => !interzise || interzise.some((id) => acopera(x.id, id))).map((x) => `${l}: textul neagă "${x.id}", pe care încercarea îl cere: ${text}`),
      ...(fara && !cuNegatie(text, l).some((x) => acopera(x.id, fara.natura)) && !(t.naturi.includes(fara.natura) && ACELASI_FEL[l].test(text)) ? [`${l}: la \`nuAre\`, textul nu spune că rezultatul nu este "${fara.natura}": ${text}`] : []),
    ]
  })
}

// Fiecare natură din `are` este spusă despre factorul ei: "L superior bidiagonală, U inferior bidiagonală" are numele
// bune la factorii schimbați.
export function greseliFactori(a: Afirmatie): string[] {
  const toti = (OPERATII[a.operatie] as readonly Factor[]).filter((f) => f !== 'X')
  return LIMBI.flatMap((l) => {
    const text = singur(a, l)
    const nume = toti.length ? cuFactori(text, l, toti) : []
    return (a.are ?? (a.nuAre ? [a.nuAre] : [])).flatMap((r) => (!r.factor || !(r.natura in NUME) || nume.some((x) => acopera(x.id, r.natura) && x.factori.includes(r.factor!)) ? [] : [`${l}: "${r.natura}" nu este spus despre factorul ${r.factor}, ci despre altul: ${text}`]))
  })
}

// Pe o pagină cu mai multe naturi: textul le ia pe rând, fiecare urmată de ce iese din ea. "Transpusa uneia superior
// Hessenberg este superior Hessenberg, iar a uneia inferior Hessenberg, inferior Hessenberg" are toate numele, dar nu
// așa cum le cere `are`.
export function greseliPerechi(t: TipMatrice, a: Afirmatie): string[] {
  const din = [...new Set((a.are ?? []).flatMap((r) => r.din ?? []))]
  if (t.naturi.length < 2 || !din.length || a.cu) return []
  const iese = (d: string) => a.are!.filter((r) => r.din === d).map((r) => r.natura)
  const cautate = new Set([...din, ...a.are!.map((r) => r.natura)])
  return LIMBI.flatMap((l) => {
    const text = singur(a, l)
    const sir = numeleDin(text, l).map((x) => x.id).filter((id) => [...cautate].some((c) => acopera(id, c)))
    // un nume al paginii, apoi numai nume ale rezultatelor lui, până sunt toate; apoi următorul
    const merge = (k: number, ramase: string[]): boolean => {
      if (k === sir.length) return ramase.length === 0
      return ramase.some((d) => {
        if (sir[k] !== d) return false
        const ale = sir.slice(k + 1)
        for (let m = 1; m <= ale.length && iese(d).some((x) => acopera(ale[m - 1], x)); m++)
          if (iese(d).every((x) => !(x in NUME) || ale.slice(0, m).some((y) => acopera(y, x))) && merge(k + 1 + m, ramase.filter((x) => x !== d))) return true
        return false
      })
    }
    return merge(0, din) ? [] : [`${l}: textul nu ia pe rând ${din.map((d) => `${d}, din care iese ${iese(d).join(' și ')}`).join('; ')}; numele lui sunt ${sir.join(', ')}: ${text}`]
  })
}

// Un produs cu o matrice de altă natură spune ordinea: amândouă, sau produsul care ține.
export function greseliOrdine(t: TipMatrice, a: Afirmatie): string[] {
  if (!a.cu || a.operatie !== 'produs') return []
  const [AB, BA] = [`${t.litere.A}${a.cu.litera}`, `${a.cu.litera}${t.litere.A}`]
  const { doar } = a.cu
  return LIMBI.flatMap((l) => {
    const are = (p: string) => new RegExp(`(?<![\\p{L}\\d])${p}(?![\\p{L}\\d])`, 'u').test(a.text[l])
    const amandoua = (l === 'ro' ? /(?:oricare|orice) ordine|(?:ambele|amândouă) ordini/u : /either order|any order|both orders/u).test(a.text[l]) || (are(AB) && are(BA))
    if (!doar) return amandoua ? [] : [`${l}: se încearcă și ${AB}, și ${BA}, iar textul nu spune "în oricare ordine": ${a.text[l]}`]
    const [bun, altul] = doar === 'AB' ? [AB, BA] : [BA, AB]
    return !amandoua && are(bun) && !are(altul) ? [] : [`${l}: se încearcă doar ${bun}, iar textul nu îl numește, sau spune mai mult: ${a.text[l]}`]
  })
}

// Naturile din prima propoziție a unui fapt sunt ipotezele lui, din \`daca\`, sau ceva ce încearcă \`proba\`.
export function greseliIpoteze(t: TipMatrice, f: Fapt): string[] {
  const stiute = inchidere([...naturiSpuse(t, f), ...naturiCerute(f)])
  return LIMBI.flatMap((l) =>
    naturiNumite(primaPropozitie(singur(f, l)))(l)
      .filter((id) => !stiute.has(id) && !String(f.proba ?? '').includes(id))
      .map((id) => `${l}: prima propoziție numește "${id}", care nu este în \`daca\` și nici în \`proba\`: ${f.text[l]}`),
  )
}

// Definiția scrisă în `notatie`, "t_ij = 0 pentru |i − j| > 1", față de desenul fiecărei naturi: aceleași zerouri.
export function greseliNotatie(t: TipMatrice): string[] {
  const [n, r, q] = [5, 2, 1]
  const zerouri = (f: (i: number, j: number) => boolean) => Array.from({ length: n * n }, (_, k) => (f(Math.floor(k / n) + 1, (k % n) + 1) ? '0' : 'x')).join('')
  const conditia = (c: string): string => {
    const js = c.replace(/−/gu, '-').replace(/\|([^|]+)\|/gu, 'Math.abs($1)').replace(/≥/gu, '>=').replace(/≤/gu, '<=').replace(/≠/gu, '!==').replace(/ (?:sau|or) /gu, ' || ').replace(/ (?:și|and) /gu, ' && ')
    if (!/^(?:Math\.abs|[ijrqn]|\d+|[-+*()<>=!|& ])+$/u.test(js)) return `?${c}`
    const f = new Function('i', 'j', 'n', 'r', 'q', `return ${js}`)
    return zerouri((i, j) => f(i, j, n, r, q))
  }
  // cea unitate are desenul celei inferioare, dar poate fi și superioară
  const desene = t.naturi.filter((id) => id !== 'triunghiularaUnitate').map((id) => ({ id, zero: zerouri((i, j) => !desenTip(id, n, id === 'banda' ? [r, q] : undefined)!.nenul[i - 1][j - 1]) })).filter((d) => d.zero.includes('0'))
  return LIMBI.flatMap((l) => {
    const scrise = [...t.notatie[l].matchAll(l === 'ro' ? /[a-z]_ij = 0(?: și [a-z]_ij = 0)? (?:pentru|când) (?:orice |toți )?([^,.;]+)/gu : /[a-z]_ij = 0(?: and [a-z]_ij = 0)? (?:for|when) (?:all |every )?([^,.;]+)/gu)].map((m) => [m[1], conditia(m[1])])
    return [
      ...desene.filter((d) => !scrise.some(([, z]) => z === d.zero)).map((d) => `${l}: \`notatie\` nu spune zerourile naturii "${d.id}" ca "t_ij = 0 pentru |i − j| > 1": ${t.notatie[l]}`),
      ...scrise.filter(([, z]) => desene.length > 0 && !desene.some((d) => d.zero === z)).map(([c]) => `${l}: "= 0 pentru ${c}" nu este desenul niciunei naturi a paginii: ${t.notatie[l]}`),
    ]
  })
}

// Litera paginii nu este și a unui factor: într-o formulă, factorul i-ar lua locul.
export const greseliLitereFactori = (t: TipMatrice): string[] =>
  t.afirmatii.flatMap((a) => [t.litere.A, t.litere.B, a.cu?.litera].filter((x) => (OPERATII[a.operatie] as readonly string[]).includes(x!)).map((x) => `litera ${x} este și a unui factor, la "${a.operatie}": alege alta în \`litere\``))

// ---------------------------------------------------------------- ce încearcă afirmația

const ELEMENT_STRICAT: ((x: number) => number)[] = [(x) => x + 1, () => 0, (x) => x + 1000]
const stricate = (M: Matrice): Matrice[] => M.flatMap((l, i) => l.flatMap((_, j) => ELEMENT_STRICAT.map((f) => M.map((r, a) => r.map((e, b) => (a === i && b === j ? f(e) : e))))))

// O probă care nu cade nici când un element este stricat nu leagă textul de nimic.
export function probaPoateCadea(t: TipMatrice, s: Spus): boolean {
  if (!s.proba) return true
  for (const n of [3, 4]) {
    for (const x of incercari(t, s, { n, cate: 6, samanta: 900 + n })) {
      if (!x.rezultat) continue
      if (!esteAfirmatie(s)) {
        if (stricate(x.A).some((A) => !s.proba!(A as never))) return true
      } else if ((Object.keys(x.da) as Factor[]).some((f) => stricate(x.da[f]!).some((M) => !s.proba!({ ...x, da: { ...x.da, [f]: M } } as never)))) return true
    }
    if (!esteAfirmatie(s)) for (let k = 0; k < 40; k++) if (!s.proba(oricare('patrata', [n, n], generator(n * 100 + k)) as never)) return true
  }
  return false
}

// Formula unei afirmații numește rezultatul ei: un factor, (TS), Tᵀ, T⁻¹. Alta poate fi adevărată fără să spună nimic.
export function formulaNumeste(t: TipMatrice, a: Afirmatie): boolean {
  const f = bucati(a.formula!).join('')
  const { A, B } = { A: t.litere.A, B: a.cu?.litera ?? t.litere.B }
  if (a.operatie === 'transpusa') return f.includes(`${A}^T`) || f.includes('_{ji}')
  if (a.operatie === 'inversa') return f.includes(`${A}^{-1}`)
  if (a.operatie === 'produs') return f.includes(A + B) || f.includes(B + A)
  if (a.operatie === 'suma') return f.includes('+')
  return a.operatie === 'pasQR' && f.includes('RQ') ? true : factoriiIncercati(a, false).length > 0
}
// Factorii numiți de formulă și, dacă se cere, de proba ei: L, l_{ij}, \`da: { L }\`, \`da.L\`.
function factoriiIncercati(a: Afirmatie, siProba = true): Factor[] {
  const f = bucati(a.formula ?? '')
  return (OPERATII[a.operatie] as readonly Factor[]).filter((x) => x !== 'X' && (f.some((y, k) => y === x || (y === x.toLowerCase() && f[k + 1] === '_')) || (siProba && new RegExp(`(?<![A-Za-z])${x}(?![A-Za-z])`, 'u').test(String(a.proba ?? '')))))
}

export function greseliIncercare(t: TipMatrice, s: Spus): string[] {
  const g: string[] = []
  if (!probaPoateCadea(t, s)) g.push('`proba` nu cade nici când rezultatul este stricat, deci nu încearcă nimic')
  if (!esteAfirmatie(s)) return g
  if (s.formula && !formulaNumeste(t, s)) g.push(`formula nu numește rezultatul operației "${s.operatie}": ${s.formula}`)
  if (s.seFace && !s.proba && !s.formula) g.push('la `seFace` se cere `proba` sau `formula`: altfel se încearcă doar că operația se poate face')
  const legati = new Set([...factoriiIncercati(s), ...(s.are ?? (s.nuAre ? [s.nuAre] : [])).flatMap((r) => r.factor ?? [])])
  if (!s.nuMerge) for (const l of LIMBI) for (const f of factoriScrisi(s, l)) if (!legati.has(f)) g.push(`${l}: textul numește factorul ${f}, despre care nu se încearcă nimic, nici în \`formula\`, nici în \`proba\`: ${s.text[l]}`)
  for (const l of LIMBI) if (cuFactori(singur(s, l), l, OPERATII[s.operatie]).some((x) => x.id === 'identitate' && x.factori) && !/=I(?![A-Za-z])/u.test(bucati(s.formula ?? '').join(''))) g.push(`${l}: un factor este matricea unitate: scrie \`formula\`, L = I`)
  if (s.nuMerge && !s.daca?.length) for (const l of LIMBI) if (!(l === 'ro' ? /(?<!\p{L})(?:poate|pot|unele)(?!\p{L})|(?<!\p{L})nu(?!\p{L})[^.;]* (?:orice|toate) /u : /\b(?:can|may|some)\b|\bnot\b[^.;]* (?:every|all) /u).test(s.text[l])) g.push(`${l}: fără \`daca\`, exemplul arată doar că operația se poate opri: ${s.text[l]}`)
  return g
}

// Ce ține pe matricele din `valori` și cade pe altele cu aceleași ipoteze: textul spune mai mult decât se încearcă.
export function tineDoarPeValori(t: TipMatrice, s: Spus): string | null {
  if (!s.valori || (esteAfirmatie(s) && s.nuMerge)) return null
  const toate = { ...s, valori: undefined } as Spus
  for (const n of [2, 3, 4]) {
    const o = { n, cate: 60, samanta: 500 + n }
    try {
      if (incearca(t, toate, o) || formulaCade(t, toate, [o])) return `cade la n = ${n} pe matrice care nu sunt în \`valori\`: scrie în \`daca\` care sunt ele, cu cuvintele din text`
    } catch (e) {
      if (!(e instanceof FaraMatrice)) throw e
    }
  }
  return null
}

// Ce spune un motiv despre o matrice, "R este superior triunghiulară", ține pe matricele încercate. O propoziție cu
// "dacă" sau "când" presupune, nu spune.
export function greseliMotiv(t: TipMatrice, s: Spus): string[] {
  const litere: Record<string, 'A' | 'B' | Factor> = { [t.litere.A]: 'A', ...(esteAfirmatie(s) && (s.operatie === 'suma' || s.operatie === 'produs') && { [s.cu?.litera ?? t.litere.B]: 'B' }), ...(esteAfirmatie(s) && Object.fromEntries((OPERATII[s.operatie] as readonly Factor[]).filter((f) => f !== 'X').map((f) => [f, f]))) }
  const spuse = [s.motiv, ...(s.demonstratie ?? []).map((p) => p.text)].flatMap((x) =>
    LIMBI.flatMap((l) =>
      x[l].split(/(?<=[.;:]) /u).flatMap((p) =>
        numeleDin(p, l).flatMap((nume) => {
          const m = p.slice(0, nume.la).match(l === 'ro' ? /^(.*)(?<![\p{L}\d])([A-Z]) este (?:tot |și |chiar )?$/u : /^(.*)(?<![\p{L}\d])([A-Z]) is (?:again |also |itself )?$/u)
          return m && m[2] in litere && !/(?<!\p{L})(?:dacă|când|if|when|unless)(?!\p{L})/iu.test(m[1]) ? [{ l, p, litera: m[2], id: nume.id }] : []
        }),
      ),
    ),
  )
  if (!spuse.length) return []
  const false_ = new Set<string>()
  for (const n of [3, 4])
    for (const x of incercari(t, s, { n, cate: 20, samanta: 700 + n }))
      for (const y of spuse) {
        const M = litere[y.litera] === 'A' ? x.A : litere[y.litera] === 'B' ? x.B : x.da[litere[y.litera] as Factor]
        if (M && natura(y.id)?.incalca && nuAre(y.id, M)) false_.add(`${y.l}: motivul spune că ${y.litera} este "${y.id}", iar pe ${t.litere.A} = ${JSON.stringify(x.A)} nu este: ${y.p}`)
      }
  return [...false_].slice(0, 2)
}

// ---------------------------------------------------------------- operația și factorii

export const OPERATIA: Record<OperatieTip, Record<Limba, RegExp>> = {
  transpusa: { ro: /transpus/iu, en: /transpos/iu },
  suma: { ro: /(?<!\p{L})sum(?:a|ă|ei|ele)(?!\p{L})/iu, en: /\bsums?\b/iu },
  produs: { ro: /(?<!\p{L})produs/iu, en: /\bproduct/iu },
  inversa: { ro: /(?<!\p{L})invers/iu, en: /\binvers/iu },
  G: { ro: /fără pivotare|algoritmul G(?!\p{L})/iu, en: /without pivoting|algorithm G\b/iu },
  GPP: { ro: /pivotar\p{L}+ parțial\p{L}+|algoritmul GPP/iu, en: /partial pivoting|algorithm GPP/iu },
  ldlt: { ro: /LDLᵀ/u, en: /LDLᵀ/u },
  cholesky: { ro: /Cholesky/u, en: /Cholesky/u },
  qr: { ro: /= QR|factorizar\p{L}+ QR/iu, en: /= QR|QR factorization/iu },
  pasQR: { ro: /pas(?:ul|ului)? (?:al algoritmului )?QR/iu, en: /QR step|step of the QR algorithm/iu },
}
// Cuvinte care numesc o operație fără să vorbească despre ea: "produsul RQ" la un pas QR, "suma modulelor celorlalte".
const TRECATOARE: Record<Limba, RegExp> = {
  ro: /produs\p{L}* [LUDPQR]{2,}ᵀ?(?!\p{L})|(?<!\p{L})sum(?:a|ă|ei|ele) (?:modulelor|pătratelor|celorlalte)/giu,
  en: /products? (?:of )?[LUDPQR]{2,}ᵀ?(?!\p{L})|\bsums? of (?:the )?(?:absolute values|squares|others)/giu,
}
// și cele pe care formula afirmației le are: "P este transpusa ei", cu P = A^T
const IN_FORMULA: Partial<Record<OperatieTip, string>> = { transpusa: '^T', inversa: '^{-1}' }
// literele factorilor, scrise singure: "L" este spus în "factorul L", nu în "LU"
function factoriScrisi(a: Afirmatie, l: Limba): Factor[] {
  return (OPERATII[a.operatie] as readonly Factor[]).filter((f) => f !== 'X' && new RegExp(`(?<![\\p{L}\\d])${f}(?![\\p{L}\\dᵀ⁻])`, 'u').test(singur(a, l)))
}
export function greseliOperatie(a: Afirmatie): string[] {
  const factori = new Set((a.are ?? (a.nuAre ? [a.nuAre] : [])).flatMap((r) => r.factor ?? []))
  return LIMBI.flatMap((l) => {
    const text = fara(a.text[l], spusul(a.daca, l))
    const despre = text.replace(TRECATOARE[l], ' ')
    const alte = (Object.keys(OPERATII) as OperatieTip[]).filter((o) => o !== a.operatie && !(a.operatie === 'pasQR' && o === 'qr') && OPERATIA[o][l].test(despre) && !(IN_FORMULA[o] && a.formula?.includes(IN_FORMULA[o])))
    const scrise = factoriScrisi(a, l)
    const banda = (a.are ?? []).some((r) => r.latimi)
    const general = l === 'ro' ? /în general/iu : /in general/iu
    const mereu = l === 'ro' ? /niciodată|mereu|întotdeauna/iu : /\bnever\b|\balways\b/iu
    return [
      ...(OPERATIA[a.operatie][l].test(text) ? [] : [`${l}: textul nu numește operația "${a.operatie}": ${text}`]),
      ...alte.map((o) => `${l}: textul vorbește și despre "${o}", care se spune în altă afirmație: ${text}`),
      ...(!banda || (l === 'ro' ? /cel mult|nu trec|doar|numai|(?:pot|poate) (?:avea|fi)/u : /at most|past|beyond|only|can (?:have|be|hold)/u).test(text) ? [] : [`${l}: lățimile unei benzi sunt margini: textul nu spune "${l === 'ro' ? 'cel mult' : 'at most'}": ${text}`]),
      ...[...factori].filter((f) => !scrise.includes(f)).map((f) => `${l}: textul nu numește factorul ${f}: ${text}`),
      ...(!!a.nuAre === general.test(text) ? [] : [`${l}: "în general" se spune la \`nuAre\`, și numai acolo: ${text}`]),
      ...(a.nuAre && mereu.test(text) ? [`${l}: un exemplu nu arată că ceva nu se întâmplă niciodată: ${text}`] : []),
    ]
  })
}

// ---------------------------------------------------------------- numerele

const CUVINTE: Record<Limba, Record<string, number>> = {
  ro: { doi: 2, două: 2, trei: 3, patru: 4, cinci: 5, șase: 6, șapte: 7, opt: 8, zece: 10 },
  en: { two: 2, twice: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, ten: 10 },
}
const UNITATI: Record<Limba, string> = {
  ro: 'flop\\p{L}*|element\\p{L}*|numere|comparați\\p{L}*|radical\\p{L}*|vector\\p{L}*|împărțir\\p{L}*|operați\\p{L}*',
  en: 'flops?|entr\\p{L}*|numbers|comparisons?|square roots?|vectors?|divisions?|operations?',
}
const MILIOANE: Record<Limba, RegExp> = { ro: / de milioane/gu, en: / million/gu }
// un cost sau un număr de elemente, ca expresie în n: "8n − 7", "n²", "2n³/3", "11 985"
const EXPRESIE = '\\d{1,3}(?: \\d{3})+|(?:\\d+)?n[²³](?:/\\d+)?(?: [−+] \\d*n?[²³]?)*|\\d+n(?: [−+] \\d+)?|n [−+] \\d+|\\d+|n'
const faraSpatii = (x: string) => x.replace(/ /gu, '')

// Expresiile care se socotesc: cele cu n înmulțit sau ridicat la putere, și orice număr lângă o unitate.
export function numereSpuse(text: string, l: Limba): string[] {
  const t = text.replace(MILIOANE[l], '000000')
  const cuN = [...t.matchAll(new RegExp(`(?<![\\p{L}\\d_)]|n = )(?:${EXPRESIE})(?![\\p{L}\\d_])`, 'gu'))].map((m) => m[0]).filter((x) => /\dn|n[²³]|\d \d{3}|\d{4,}/u.test(x))
  const cuUnitate = [...t.matchAll(new RegExp(`(?<![\\p{L}\\d_)]|[−+] )(${EXPRESIE})(?: de)? (?:${UNITATI[l]})(?!\\p{L})`, 'gu'))].map((m) => m[1])
  return [...new Set([...cuN, ...cuUnitate].map(faraSpatii))]
}
// valoarea lui "8n−7", "n²", "2n³/3+2n²", "11985" la un n dat
export function valoare(expresie: string, n: number): number {
  const x = faraSpatii(expresie).replace(/−/gu, '-')
  if (!/^-?(?:\d+)?(?:n[²³]?)?(?:\/\d+)?(?:[-+](?:\d+)?(?:n[²³]?)?(?:\/\d+)?)*$/u.test(x)) throw new Error(`numere: nu știu să citesc "${expresie}"`)
  return [...x.matchAll(/([-+]?)(\d*)(n?)([²³]?)(?:\/(\d+))?/gu)].filter((m) => m[0]).reduce((s, [, semn, c, are, p, imp]) => s + (semn === '-' ? -1 : 1) * (c ? Number(c) : 1) * (are ? n ** (p === '³' ? 3 : p === '²' ? 2 : 1) : 1) / Number(imp ?? 1), 0)
}
const inText = (s: Spus) => [s.text, s.motiv, ...(s.demonstratie ?? []).map((p) => p.text)]

// O funcție cu n care nu are nicio buclă și nu cheamă nimic doar scrie formula încă o dată.
const numara = (f: (n: number) => number): boolean => {
  const corp = String(f).replace(/^(?:function\s*)?\(?\s*\w*\s*\)?\s*=>/u, '')
  return !/\bn\b/u.test(corp) || /\w\(|\bfor\b|\bwhile\b/u.test(corp)
}

export function greseliNumere(s: Spus): string[] {
  const numere = Object.entries(s.numere ?? {}).map(([k, f]) => [faraSpatii(k), f] as const)
  const chei = numere.map(([k]) => k)
  const spuse = LIMBI.map((l) => new Set(inText(s).flatMap((t) => numereSpuse(t[l], l))))
  const aproximativ = (k: string) => LIMBI.some((l) => inText(s).some((t) => new RegExp(`(?:≈ ?|aproximativ |about )${k.replace(/[+/]/gu, '\\$&').replace(/[-−]/gu, ' ?− ?')}`, 'u').test(t[l].replace(MILIOANE[l], '000000').replace(/(\d) (?=\d{3})/gu, '$1'))))
  return [
    ...LIMBI.flatMap((l, i) => [...spuse[i]].filter((k) => !chei.includes(k)).map((k) => `${l}: "${k}" nu este socotit: scrie-l în \`numere\`, cu numărătoarea lui`)),
    ...numere.flatMap(([k, f]) => {
      // un număr aproximativ se compară la un n mare, cu 1% toleranță
      const toleranta = aproximativ(k) ? 0.01 : 1e-12
      // de la n = 1, sau de unde spune propoziția în care stă numărul: "pentru n ≥ 2"
      const unde = LIMBI.flatMap((l) => ((x) => (x.length ? x : inText(s).map((t) => t[l])))([s.text[l]].filter((t) => faraSpatii(t).includes(k))))
      const deLa = Math.max(...unde.map((t) => Number(t.match(/n ≥ (\d)/u)?.[1] ?? 1)))
      const gresit = (toleranta > 1e-9 ? [500] : [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => n >= deLa)).find((n) => Math.abs(valoare(k, n) - f(n)) > toleranta * Math.abs(f(n)))
      if (gresit) return [`numere: "${k}" nu este ce iese din socoteală: la n = ${gresit}, ${valoare(k, gresit)} față de ${f(gresit)}${gresit === 1 ? '; dacă ține abia de la 2, textul spune "pentru n ≥ 2"' : ''}`]
      if (!numara(f)) return [`numere: "${k}" are o funcție care repetă formula: numără cu o buclă sau cu \`suma\`: ${f}`]
      const lipsa = LIMBI.filter((l) => !inText(s).some((t) => faraSpatii(t[l].replace(MILIOANE[l], '000000')).includes(k)))
      return lipsa.map((l) => `${l}: "${k}" este în \`numere\`, dar nu în text`)
    }),
  ]
}

// Numerele întregi din text, și cele scrise în cuvinte, trebuie să fie într-un lucru încercat: în formulă, în lățimile
// rezultatului, în `numere`, în `proba`. "Cel mult trei diagonale" lângă latimi: [0, 2] este o greșeală.
export function greseliIntregi(s: Spus): string[] {
  // de fiecare parte a diagonalei și, când sunt de amândouă părțile, toate cu cea principală
  const latimi = (esteAfirmatie(s) ? (s.are ?? []) : []).flatMap(({ latimi: x }) => (Array.isArray(x) ? [...x, x[0] && x[1] && x[0] + x[1] + 1] : []))
  const cod = [s.formula ?? '', ...Object.keys(s.numere ?? {}), ...Object.values(s.numere ?? {}).map(String), String(s.proba ?? ''), String(s.semne ?? ''), ...(s.daca ?? []).map((c) => (typeof c === 'string' ? '' : `${c.spus.ro} ${c.tine}`))].join(' ')
  const incercate = new Set([...(cod.match(/\d+(?:e\d+)?/gu) ?? []).flatMap((x) => (/e/.test(x) ? [x] : [x, ...x])).map(Number), ...latimi])
  return LIMBI.flatMap((l) => {
    const text = fara(s.text[l], spusul(s.daca, l)).replace(MILIOANE[l], '000000').replace(/(\d) (?=\d{3})/gu, '$1')
    const cifre = [...text.matchAll(/(?<![\p{L}\d_(\[])\d+(?![\d\]]| ?[×x] ?\d)/gu)].map((m) => Number(m[0]))
    const cuvinte = [...text.toLowerCase().matchAll(/\p{L}+/gu)].flatMap((m) => CUVINTE[l][m[0]] ?? [])
    return [...new Set([...cifre, ...cuvinte])].filter((x) => x > 1 && !incercate.has(x)).map((x) => `${l}: numărul ${x} din text nu este în nimic încercat (formula, lățimile, \`numere\`, \`proba\`): ${s.text[l]}`)
  })
}
// "două matrice", "cele două diagonale vecine", "de două ori" și "pentru n ≥ 3" numără ce spune fraza, nu un rezultat
const NUMARATE: Record<Limba, RegExp> = {
  ro: /(?:două|doi) câte (?:două|doi)|(?:a |celor |cele |din )?(?:două|doi) (?:matrice|permutări|câte|numere|ori|linii|coloane|factori)|(?<!\p{L})(?:al|ale|ai) (?:două|doi)|cele două|celor două|cei doi|câte două|n ≥ \d+/giu,
  en: /(?:of )?two (?:\p{L}+ ){0,5}(?:matrices|ones|permutations)|two (?:\p{L}+ )?(?:rows|columns|factors)|the two|each of the two|in twos|twice|n ≥ \d+/giu,
}
export const intregiDeLegat = (s: Spus): Spus => ({ ...s, text: { ro: s.text.ro.replace(NUMARATE.ro, ' '), en: s.text.en.replace(NUMARATE.en, ' ') } })

// ---------------------------------------------------------------- cele două limbi

// Simbolurile, numerele și numeralele unui text, în orice ordine: aceleași în amândouă limbile.
export function simboluri(text: string, l: Limba): string[] {
  const t = text.replace(MILIOANE[l], '000000').replace(l === 'ro' ? /doi câte doi|două câte două/giu : /two by two/giu, ' ').replace(/(\d) (?=\d{3}(?!\d))/gu, '$1').replace(/-(?:lea|a|th|st|nd|rd)(?!\p{L})/gu, '')
  const cuvinte = [...t.toLowerCase().matchAll(/(?<![\p{L}_])\p{L}+(?![\p{L}_])/gu)].flatMap((m) => CUVINTE[l][m[0]] ?? []).map((x) => `#${x}`)
  const semne = t
    .split(/\s+/u)
    .map((x) => x.replace(/^[(„"]+(?=\p{L}{2})|[.,;:!?"]+$/gu, ''))
    .map((x) => (x.startsWith('(') && !x.includes(')') ? x.slice(1) : !x.includes('(') ? x.replace(/\)$/u, '') : x))
    .filter((x) => x && !/^[\p{Ll}]?\p{Ll}{2,}$|^\p{Lu}\p{Ll}+$|^(?:a|o|e|A|O|\p{L}+(?:['-]\p{L}+)+)$/u.test(x))
  return [...cuvinte, ...semne].sort()
}
export function greseliLimbi(t: Text): string[] {
  const [ro, en] = LIMBI.map((l) => simboluri(t[l], l))
  const rest = (a: string[], b: string[]) => {
    const r = [...b]
    return a.filter((x) => {
      const k = r.indexOf(x)
      if (k >= 0) r.splice(k, 1)
      return k < 0
    })
  }
  const [doarRo, doarEn] = [rest(ro, en), rest(en, ro)]
  return [...(doarRo.length || doarEn.length ? [`cele două limbi nu au aceleași simboluri și numere: doar în română ${JSON.stringify(doarRo)}, doar în engleză ${JSON.stringify(doarEn)}: ${t.ro}`] : []), ...intelesOpus(t)]
}

// Costul spus după un nume, pentru testul unei pagini: după "algoritmul Gb, ..., dă T = LU în 3n − 3" este 3n−3.
export const costDupa = (text: string, nume: string, l: Limba): string => {
  const k = text.indexOf(nume)
  if (k < 0) throw new Error(`textul nu spune "${nume}": ${text}`)
  return numereSpuse(text.slice(k + nume.length), l)[0]
}

// ---------------------------------------------------------------- algoritmii și literele

const OAMENI = ['Cholesky', 'Hessenberg', 'Gauss', 'Seidel', 'Jacobi', 'Kaczmarz', 'Householder', 'Givens', 'Schur', 'Rayleigh', 'Wilkinson', 'Toeplitz', 'Gram', 'Schmidt', 'Crout', 'Doolittle', 'Sturm', 'Vandermonde', 'Sylvester', 'Sherman', 'Morrison', 'Euler', 'Pitagora', 'Pythagoras', 'DVS', 'SVD', 'CMMP']
// Un cuvânt cu majusculă în mijlocul unei propoziții este numele cuiva, un algoritm din bibliotecă sau un produs de
// matrice și vectori: LU, RQ, QᵀAQ, Tx, sau TW, cu W spus în text.
export function greseliNumeProprii(t: TipMatrice, x: Text): string[] {
  const litere = [...new Set([t.litere.A, t.litere.B, ...t.afirmatii.flatMap((a) => (a.cu ? [a.cu.litera] : [])), ...[...x.ro.matchAll(/([A-Z]) = /gu)].map((m) => m[1]), ...'LUPQRDI'])].join('')
  const produs = new RegExp(`^[${litere}]+[xyzb]?$|ᵀ`, 'u')
  return LIMBI.flatMap((l) =>
    [...x[l].matchAll(/(?<![\p{L}\d_])\p{Lu}[\p{L}\d_]+/gu)]
      .filter(({ 0: nume, index }) => {
        const inceput = index === 0 || /[.:!?] $|["(]$/u.test(x[l].slice(0, index))
        return !(OAMENI.includes(nume) || algoritm(nume) || produs.test(nume) || (inceput && /^\p{Lu}\p{Ll}+$/u.test(nume)))
      })
      .map((m) => `${l}: "${m[0]}" nu este un algoritm din bibliotecă, nici un produs al matricelor paginii: ${x[l]}`),
  )
}
// O literă mare, scrisă singură, este o matrice: se spune în `notatie`, în textul care o folosește, sau este un factor.
export function greseliLitere(t: TipMatrice, s: Spus): string[] {
  const cunoscute = new Set([...LIMBI.flatMap((l) => t.notatie[l].match(/(?<![\p{L}\d_])\p{Lu}(?![\p{L}\d_])/gu) ?? []), 'I', ...(esteAfirmatie(s) ? (OPERATII[s.operatie] as readonly string[]) : []), ...(esteAfirmatie(s) && s.cu ? [s.cu.litera] : [])])
  return LIMBI.flatMap((l) => {
    const tot = inText(s).map((x) => x[l]).join(' ')
    return [...new Set(tot.match(/(?<![\p{L}\d_])[A-Z](?![\p{L}\d_])/gu) ?? [])]
      .filter((x) => !cunoscute.has(x) && !(l === 'en' && x === 'A' && /(?:^|[.:] )A (?:\p{Ll}|[A-Z]{2})/u.test(tot)) && !(l === 'ro' && x === 'O' && /(?:^|[.:] )O \p{Ll}/u.test(tot)) && !new RegExp(`${x} = |= [A-Z]*${x}|(?:cu|unde|matricea|with|where|matrix) ${x} `, 'u').test(tot))
      .map((x) => `${l}: litera ${x} nu este spusă nicăieri: pune-o în \`notatie\``)
  })
}

// ---------------------------------------------------------------- formulele

// Fiecare formulă a unei afirmații, calculată pe matricele încercate. Întoarce prima greșeală, sau null.
export function formulaCade(t: TipMatrice, s: Spus, masuri: Masura[]): string | null {
  const formule = [s.formula, ...(s.demonstratie ?? []).map((p) => p.formula)].flatMap((f) => (f ? citeste(f).map((x) => ({ ...x, n: 0 })) : []))
  if (!formule.length) return null
  for (const o of masuri)
    for (const x of incercari(t, s, o)) {
      if (!x.rezultat) continue
      const { X: _, ...factori } = x.da
      const litere: Record<string, Semn> = { [t.litere.A]: x.A, ...(x.B && { [esteAfirmatie(s) && s.cu ? s.cu.litera : t.litere.B]: x.B }), ...factori, ...s.semne?.(x) }
      for (const f of formule) {
        const r = incearcaFormula(f, o.n, litere)
        f.n += r.incercari
        if (r.cade !== null) return `${f.tex} nu ține la ${r.cade}, pe ${t.litere.A} = ${JSON.stringify(x.A)}${x.B ? ` și ${JSON.stringify(x.B)}` : ''}`
      }
    }
  const neincercata = formule.find((f) => !f.n)
  return neincercata ? `${neincercata.tex} nu s-a încercat pe nicio poziție: domeniul ei este gol` : null
}

// O ipoteză fără de care afirmația ține la fel pe matricele încercate: este în plus, sau tipul o are deja.
export function ipotezaInPlus(t: TipMatrice, s: Spus): Conditie | null {
  const pozitiva = esteAfirmatie(s) ? s.are || s.seFace : s.proba || s.formula
  if (!pozitiva) return null
  for (const c of s.daca ?? []) {
    const faraEa = { ...s, daca: s.daca!.filter((x) => x !== c), valori: undefined } as Spus
    const cade = [2, 3, 4, 1, 5].some((n) => {
      const o = { n, cate: 1500, samanta: 300 + n }
      try {
        return incearca(t, faraEa, o) !== null || (s.formula ? formulaCade(t, faraEa, [{ ...o, cate: 60 }]) !== null : false)
      } catch {
        // celelalte ipoteze nu se întâlnesc pe valori generate, sau formula nu se mai poate calcula
        return true
      }
    })
    if (!cade) return c
  }
  return null
}

// Tot ce cere testul comun de la textul unei afirmații sau al unui fapt, în afară de încercarea lui.
export const greseliTextului = (t: TipMatrice, s: Spus): string[] => [
  ...greseliNaturi(t, s),
  ...greseliSemn(t, s),
  ...(esteAfirmatie(s) ? [...greseliOperatie(s), ...greseliFactori(s), ...greseliPerechi(t, s), ...greseliOrdine(t, s)] : greseliIpoteze(t, s)),
  ...greseliIncercare(t, s),
  ...[tineDoarPeValori(t, s) ?? []].flat(),
  ...greseliMotiv(t, s),
  ...greseliNumere(s),
  ...greseliIntregi(intregiDeLegat(s)),
  ...greseliLitere(t, s),
  ...greseliNumeProprii(t, s.text),
  ...greseliLimbi(s.text),
]

export const numeleConditiei = (c: Conditie): string => (typeof c === 'string' ? (natura(c)?.enunt ?? natura(c)?.meniu?.titlu)?.ro ?? c : c.spus.ro)

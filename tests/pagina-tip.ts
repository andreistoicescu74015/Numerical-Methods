// Ce leagă textele unei pagini de tip de ce se încearcă: naturile, operația și ipotezele numite de un text, numerele
// lui, și cele două limbi între ele. Fiecare funcție întoarce lista greșelilor, cu ce este de schimbat. Ce nu se poate
// lega de o încercare (motivul, cuvintele obișnuite) îl citește cineva.
import { algoritm } from '../src/biblioteca'
import { implicate, natura } from '../src/natura'
import { OPERATII, type Afirmatie, type Conditie, type Factor, type Fapt, type OperatieTip, type Semn, type Text, type TipMatrice } from '../src/tipuri/_forma'
import { incearca, incercari, naturiSpuse, type Masura } from '../src/tipuri/_operatii'
import { citeste, incearcaFormula } from './calcul-latex'

export type Spus = Afirmatie | Fapt
export const LIMBI = ['ro', 'en'] as const
type Limba = (typeof LIMBI)[number]
const esteAfirmatie = (s: Spus): s is Afirmatie => 'operatie' in s

// ---------------------------------------------------------------- naturile numite

// Cum numește un text fiecare natură. Ordinea contează: o expresie găsită se scoate din text, deci cele care cuprind
// alte nume stau înainte ("simetrică și pozitiv definită" înaintea lui "simetrică").
const NUME: Record<string, Record<Limba, RegExp>> = {
  lider: { ro: /submatric\p{L}*[^;:]*? lider[^;:]*?nesingular\p{L}*/iu, en: /leading principal submatri\p{L}*[^;:]*?nonsingular|nonsingular leading principal submatri\p{L}*/iu },
  dominanta: { ro: /strict diagonal dominant\p{L}*/iu, en: /strictly (?:row )?diagonally dominant/iu },
  cuValoareDominanta: { ro: /valo\p{L}+ propri\p{L}+ dominant\p{L}*/iu, en: /dominant eigenvalue\p{L}*/iu },
  spd: { ro: /(?:simetric\p{L}* și )?pozitiv definit\p{L}*/iu, en: /(?:symmetric (?:and )?)?positive definite/iu },
  semidefinita: { ro: /(?:simetric\p{L}* și )?pozitiv semidefinit\p{L}*/iu, en: /(?:symmetric (?:and )?)?positive semidefinite/iu },
  triunghiularaUnitate: { ro: /cu 1 pe diagonal\p{L}*|triunghiular\p{L}* unitate/iu, en: /with 1 on the diagonal|unit (?:(?:lower|upper) )?triangular/iu },
  bidiagonalaInf: { ro: /inferior bidiagonal\p{L}*/iu, en: /lower bidiagonal/iu },
  bidiagonalaSup: { ro: /superior bidiagonal\p{L}*/iu, en: /upper bidiagonal/iu },
  tridiagonala: { ro: /tridiagonal\p{L}*/iu, en: /tridiagonal/iu },
  hessenberg: { ro: /superior Hessenberg/iu, en: /upper Hessenberg/iu },
  hessenbergInf: { ro: /inferior Hessenberg/iu, en: /lower Hessenberg/iu },
  inferior: { ro: /inferior triunghiular\p{L}*/iu, en: /lower triangular/iu },
  superior: { ro: /superior triunghiular\p{L}*/iu, en: /upper triangular/iu },
  // înaintea benzii: "diagonala nenulă" este o condiție, "cel mult o diagonală nenulă" vorbește despre o bandă
  diagonalaNenula: { ro: /(?<!\p{L})diagonala (?:principală )?nenulă|elemente\p{L}* (?:de pe diagonală|diagonale) nenule/iu, en: /\ba nonzero (?:main )?diagonal\b|nonzero diagonal entries/iu },
  banda: { ro: /(?<!\p{L})band(?:ă|a|e|ei)(?!\p{L})|diagonal\p{L}* nenul\p{L}*/iu, en: /\bband(?:ed)?\b|nonzero diagonal\p{L}*/iu },
  // "diagonală" este și linia elementelor (i, i): natura este numită doar ca însușire a unei matrice
  diagonala: { ro: /(?<!\p{L})(?:matric\p{L}*|una|unei|uneia|este|sunt|[A-Z]) diagonal(?:ă|e|ei)(?!\p{L})/u, en: /\bdiagonal (?:matrix|matrices|one|ones|factor)\b|\b(?:is|are|[A-Z]) diagonal\b/u },
  unitatePlusRang1: { ro: /I \+ \p{L}+ᵀ|unitate plus/u, en: /I \+ \p{L}+ᵀ|identity plus/u },
  permutare: { ro: /(?<!\p{L})permut(?:are|ări|ării)(?!\p{L})/iu, en: /\bpermutation/iu },
  ortogonala: { ro: /ortogonal\p{L}*/iu, en: /orthogonal/iu },
  simetrica: { ro: /(?<!\p{L})simetric\p{L}*/iu, en: /\bsymmetric/iu },
  nesingulara: { ro: /nesingular\p{L}*/iu, en: /nonsingular/iu },
  singulara: { ro: /(?<!\p{L})singular\p{L}*/iu, en: /\bsingular/iu },
}
// Ca ipoteză, o natură se spune întreagă: "pozitiv definită" singură nu spune că matricea este simetrică.
const INTREAGA: Record<string, Record<Limba, RegExp>> = {
  spd: { ro: /simetric[^.;]*pozitiv definit/iu, en: /symmetric[^.;]*positive definite/iu },
  semidefinita: { ro: /simetric[^.;]*pozitiv semidefinit/iu, en: /symmetric[^.;]*positive semidefinite/iu },
}
const fara = (text: string, spuse: string[]) => spuse.reduce((t, x) => t.split(x).join(' ¶ '), text)
const spusul = (daca: Conditie[] | undefined, l: Limba) => (daca ?? []).flatMap((c) => (typeof c === 'string' ? [] : [c.spus[l]]))

export function naturiNumite(text: string): (l: Limba) => string[] {
  return (l) => {
    let t = text
    return Object.entries(NUME).flatMap(([id, r]) => {
      const inainte = t
      t = t.replace(new RegExp(r[l].source, `${r[l].flags}g`), ' ¶ ')
      return t === inainte ? [] : [id]
    })
  }
}
const inchidere = (ids: string[]) => new Set(ids.flatMap((id) => [...implicate(id).keys()]))
// Numește textul natura, singură sau printr-una care o cuprinde ("simetrică" în "simetrică și pozitiv definită")?
const spune = (numite: string[], id: string) => numite.includes(id) || numite.some((x) => implicate(x).has(id))

export function greseliNaturi(t: TipMatrice, s: Spus): string[] {
  const rezultat = esteAfirmatie(s) ? (s.are ?? (s.nuAre ? [s.nuAre] : [])).map((r) => r.natura) : []
  const cu = esteAfirmatie(s) && s.cu ? [s.cu.natura] : []
  const ipoteze = (s.daca ?? []).filter((c) => typeof c === 'string')
  const aleTipului = naturiSpuse(t, s as Afirmatie)
  return LIMBI.flatMap((l) => {
    const text = s.text[l]
    const numite = naturiNumite(fara(text, spusul(s.daca, l)))(l)
    const lipsa = [...ipoteze, ...cu, ...rezultat].filter((id) => id in NUME && !spune(numite, id))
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

// ---------------------------------------------------------------- operația și factorii

const OPERATIA: Record<OperatieTip, Record<Limba, RegExp>> = {
  transpusa: { ro: /transpus/iu, en: /transpos/iu },
  suma: { ro: /(?<!\p{L})sum(?:a|ă|ei|ele)(?!\p{L})/iu, en: /\bsums?\b/iu },
  produs: { ro: /(?<!\p{L})produs/iu, en: /\bproduct/iu },
  inversa: { ro: /(?<!\p{L})invers/iu, en: /\binvers/iu },
  G: { ro: /fără pivotare|algoritmul G(?!\p{L})/iu, en: /without pivoting|algorithm G\b/iu },
  GPP: { ro: /pivotare(?:a|)? parțială|algoritmul GPP/iu, en: /partial pivoting|algorithm GPP/iu },
  ldlt: { ro: /LDLᵀ/u, en: /LDLᵀ/u },
  cholesky: { ro: /Cholesky/u, en: /Cholesky/u },
  qr: { ro: /= QR/u, en: /= QR/u },
  pasQR: { ro: /pas(?:ul|ului)? QR/iu, en: /QR step/iu },
}
export function greseliOperatie(a: Afirmatie): string[] {
  const factori = new Set((a.are ?? (a.nuAre ? [a.nuAre] : [])).flatMap((r) => r.factor ?? []))
  return LIMBI.flatMap((l) => {
    const text = fara(a.text[l], spusul(a.daca, l))
    const alte = (Object.keys(OPERATII) as OperatieTip[]).filter((o) => o !== a.operatie && !(a.operatie === 'pasQR' && o === 'qr') && OPERATIA[o][l].test(text))
    // literele factorilor, scrise singure: "L" este spus în "factorul L", nu în "LU"
    const scrise = (OPERATII[a.operatie] as readonly Factor[]).filter((f) => f !== 'X' && new RegExp(`(?<![\\p{L}\\d])${f}(?![\\p{L}\\dᵀ⁻])`, 'u').test(text))
    const general = l === 'ro' ? /în general/iu : /in general/iu
    const mereu = l === 'ro' ? /niciodată|mereu|întotdeauna/iu : /\bnever\b|\balways\b/iu
    return [
      ...(OPERATIA[a.operatie][l].test(text) ? [] : [`${l}: textul nu numește operația "${a.operatie}": ${text}`]),
      ...alte.map((o) => `${l}: textul vorbește și despre "${o}", care se spune în altă afirmație: ${text}`),
      ...(a.are || a.nuAre ? scrise.filter((f) => !factori.has(f) && !a.proba).map((f) => `${l}: textul numește factorul ${f}, despre care nu se încearcă nimic: ${text}`) : []),
      ...[...factori].filter((f) => !scrise.includes(f)).map((f) => `${l}: textul nu numește factorul ${f}: ${text}`),
      ...(!!a.nuAre === general.test(text) ? [] : [`${l}: "în general" se spune la \`nuAre\`, și numai acolo: ${text}`]),
      ...(a.nuAre && mereu.test(text) ? [`${l}: un exemplu nu arată că ceva nu se întâmplă niciodată: ${text}`] : []),
    ]
  })
}

// ---------------------------------------------------------------- numerele

const CUVINTE: Record<Limba, Record<string, number>> = {
  ro: { doi: 2, două: 2, trei: 3, patru: 4, cinci: 5, șase: 6, șapte: 7, opt: 8, zece: 10 },
  en: { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, ten: 10 },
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
      const gresit = (toleranta > 1e-9 ? [500] : [2, 3, 4, 5, 6, 7, 8, 9]).find((n) => Math.abs(valoare(k, n) - f(n)) > toleranta * Math.abs(f(n)))
      if (gresit) return [`numere: "${k}" nu este ce iese din socoteală: la n = ${gresit}, ${valoare(k, gresit)} față de ${f(gresit)}`]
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
// "două matrice" și "cele două diagonale vecine" numără ce spune fraza, nu un rezultat
const NUMARATE: Record<Limba, RegExp> = {
  ro: /(?:a |celor |cele |din )?(?:două|doi) (?:matrice|câte|numere)|cele două|celor două|cele doi|câte două/giu,
  en: /(?:of )?two (?:\p{L}+ )?(?:\p{L}+ )?matrices|the two|each of the two|in twos/giu,
}
export const intregiDeLegat = (s: Spus): Spus => ({ ...s, text: { ro: s.text.ro.replace(NUMARATE.ro, ' '), en: s.text.en.replace(NUMARATE.en, ' ') } })

// ---------------------------------------------------------------- cele două limbi

// Simbolurile, numerele și numeralele unui text, în orice ordine: aceleași în amândouă limbile.
export function simboluri(text: string, l: Limba): string[] {
  const t = text.replace(MILIOANE[l], '000000').replace(/(\d) (?=\d{3}(?!\d))/gu, '$1').replace(/-(?:lea|a|th|st|nd|rd)(?!\p{L})/gu, '')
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
  return doarRo.length || doarEn.length ? [`cele două limbi nu au aceleași simboluri și numere: doar în română ${JSON.stringify(doarRo)}, doar în engleză ${JSON.stringify(doarEn)}: ${t.ro}`] : []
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
      .filter((x) => !cunoscute.has(x) && !(l === 'en' && x === 'A' && /(?:^|[.:] )A \p{Ll}/u.test(tot)) && !(l === 'ro' && x === 'O' && /(?:^|[.:] )O \p{Ll}/u.test(tot)) && !new RegExp(`${x} = |= [A-Z]*${x}|(?:cu|unde|matricea|with|where|matrix) ${x} `, 'u').test(tot))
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

export const numeleConditiei = (c: Conditie): string => (typeof c === 'string' ? (natura(c)?.enunt ?? natura(c)?.meniu?.titlu)?.ro ?? c : c.spus.ro)

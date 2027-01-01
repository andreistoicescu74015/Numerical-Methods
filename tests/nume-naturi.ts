// Cum numește un text naturile unei matrice, și ce spune despre fiecare nume: unde este, dacă este negat, despre ce
// factor vorbește. Un cuvânt bun care lipsește de aici se adaugă în NUME, cu testul lui în pagina-tip.test.ts.
import { implicate } from '../src/natura'
import type { Text } from '../src/tipuri/_forma'

export type Limba = 'ro' | 'en'
export const LIMBI = ['ro', 'en'] as const satisfies Limba[]

// Ordinea contează: o expresie găsită se scoate din text, deci cele care cuprind alte nume stau înainte ("simetrică și
// pozitiv definită" înaintea lui "simetrică").
export const NUME: Record<string, Record<Limba, RegExp>> = {
  lider: { ro: /submatric\p{L}*[^;:]*? lider[^;:]*?nesingular\p{L}*/iu, en: /leading principal submatri\p{L}*[^;:]*?nonsingular|nonsingular leading principal submatri\p{L}*/iu },
  dominantaColoane: { ro: /strict diagonal dominant\p{L}* (?:și )?pe coloane/iu, en: /strictly column diagonally dominant/iu },
  dominanta: { ro: /strict diagonal dominant\p{L}*/iu, en: /strictly (?:row )?diagonally dominant/iu },
  cuValoareDominanta: { ro: /valo\p{L}+ propri\p{L}+ dominant\p{L}*/iu, en: /dominant eigenvalue\p{L}*/iu },
  spd: { ro: /(?:simetric\p{L}* și )?pozitiv definit\p{L}*/iu, en: /(?:symmetric (?:and )?)?positive definite/iu },
  semidefinita: { ro: /(?:simetric\p{L}* și )?pozitiv semidefinit\p{L}*/iu, en: /(?:symmetric (?:and )?)?positive semidefinite/iu },
  // cu "inferior" sau "superior" înainte, numește și felul: "inferior triunghiulară unitate"
  triunghiularaUnitate: { ro: /cu 1 pe diagonal\p{L}*|(?:(?:inferior|superior) )?triunghiular\p{L}* unitate/iu, en: /with 1 on the diagonal|unit (?:(?:lower|upper) )?triangular/iu },
  bidiagonalaInf: { ro: /inferior bidiagonal\p{L}*/iu, en: /lower bidiagonal/iu },
  bidiagonalaSup: { ro: /superior bidiagonal\p{L}*/iu, en: /upper bidiagonal/iu },
  tridiagonala: { ro: /tridiagonal\p{L}*/iu, en: /tridiagonal/iu },
  hessenberg: { ro: /superior Hessenberg/iu, en: /upper Hessenberg/iu },
  hessenbergInf: { ro: /inferior Hessenberg/iu, en: /lower Hessenberg/iu },
  inferior: { ro: /inferior triunghiular\p{L}*/iu, en: /lower triangular/iu },
  superior: { ro: /superior triunghiular\p{L}*/iu, en: /upper triangular/iu },
  // înaintea benzii: "diagonala nenulă" este o condiție, "cel mult o diagonală nenulă" vorbește despre o bandă
  diagonalaNenula: { ro: /(?<!\p{L})diagonala (?:principală )?nenulă|elemente\p{L}* (?:de pe diagonală|diagonale) nenule/iu, en: /\ba nonzero (?:main )?diagonal\b|nonzero diagonal entries/iu },
  banda: { ro: /(?<!\p{L})(?:band(?:ă|a|e|ei)|benz\p{L}+)(?!\p{L})|diagonal\p{L}* nenul\p{L}*/iu, en: /\bband(?:ed|s)?\b|nonzero diagonal\p{L}*/iu },
  // "diagonală" este și linia elementelor (i, i): natura este numită doar ca însușire a unei matrice
  diagonala: { ro: /(?<!\p{L})(?:matric\p{L}*|una|unei|uneia|este|sunt|[A-Z]) diagonal(?:ă|e|ei|i)?(?!\p{L})(?! dominant)/u, en: /\bdiagonal (?:matrix|matrices|one|ones|factor)\b|\b(?:is|are|[A-Z]) diagonal\b(?! entr)/u },
  unitatePlusRang1: { ro: /I \+ \p{L}+ᵀ|unitate plus/u, en: /I \+ \p{L}+ᵀ|identity plus/u },
  // matricea unitate nu este o natură a listei, dar are mai multe dintre ele
  identitate: { ro: /matric\p{L}* unitate/iu, en: /identity matri\p{L}*/iu },
  permutare: { ro: /(?<!\p{L})permut(?:are|area|ări|ării)(?!\p{L})/iu, en: /\bpermutation/iu },
  ortogonala: { ro: /ortogonal\p{L}*/iu, en: /orthogonal/iu },
  simetrica: { ro: /(?<!\p{L})simetric\p{L}*/iu, en: /\bsymmetric/iu },
  nesingulara: { ro: /nesingular\p{L}*/iu, en: /nonsingular/iu },
  singulara: { ro: /(?<!\p{L})singular\p{L}*/iu, en: /\bsingular/iu },
}

export const inchidere = (ids: string[]): Set<string> => new Set(ids.flatMap((id) => [...implicate(id).keys()]))
const IDENTITATEA = inchidere(['diagonala', 'triunghiularaUnitate', 'spd', 'permutare'])
// O matrice cu numele acesta are sigur natura: "simetrică și pozitiv definită" spune și "simetrică".
export const acopera = (nume: string, natura: string): boolean => nume === natura || (nume === 'identitate' ? IDENTITATEA.has(natura) : implicate(nume).has(natura))

export interface Nume {
  id: string
  la: number
  pana: number
}
// Naturile numite de un text, în ordinea în care apar.
export function numeleDin(text: string, l: Limba): Nume[] {
  let t = text
  const gasite: Nume[] = []
  for (const [id, r] of Object.entries(NUME))
    t = t.replace(new RegExp(r[l].source, `${r[l].flags}g`), (x: string, ...rest: unknown[]) => {
      const la = rest.at(-2) as number
      // "este diagonală", "D diagonală": numele începe la al doilea cuvânt
      const loc = { la: id === 'diagonala' ? la + x.indexOf('diagonal') : la, pana: la + x.length }
      if (id === 'triunghiularaUnitate' && /inferior|lower/iu.test(x)) gasite.push({ id: 'inferior', ...loc })
      if (id === 'triunghiularaUnitate' && /superior|upper/iu.test(x)) gasite.push({ id: 'superior', ...loc })
      gasite.push({ id, ...loc })
      return '¶'.repeat(x.length)
    })
  return gasite.sort((a, b) => a.la - b.la)
}
export const naturiNumite = (text: string) => (l: Limba): string[] => [...new Set(numeleDin(text, l).map((x) => x.id))].filter((id) => id !== 'identitate')

// Textul dintre numele dinainte, sau începutul propoziției, și numele al k-lea.
const dinainte = (text: string, nume: Nume[], k: number): string => {
  const x = nume[k]
  const propozitia = Math.max(...['. ', '; ', ': '].map((s) => text.lastIndexOf(s, x.la)))
  return text.slice(Math.max(0, propozitia + 1, ...nume.slice(0, k).map((y) => y.pana).filter((p) => p <= x.la)), x.la)
}
const VERB = { ro: /(?<!\p{L})(nu (?:mai )?)?(?:este|sunt|fie|are|au|rămân\p{L}*|devin\p{L}*)(?!\p{L})/giu, en: /\b((?:not|no longer|never) )?(?:is|are|be|has|have|stays?|remains?|becomes?)\b/giu }
const NU_LIPIT = { ro: /(?<!\p{L})(?:nu|nici)(?:,? (?:mai|chiar|neapărat|în general),?)*\s$/iu, en: /\b(?:not|nor|neither|no longer)(?:,? (?:in general|necessarily|even),?)*\s(?:an? )?$/iu }
const NU_DUPA_VERB = { ro: /(?!)/u, en: /\b(?:not|no longer|never|neither)\b/iu }
// Numele negate: "nu este, în general, tridiagonală", "is no longer lower bidiagonal". Contează verbul de lângă nume:
// în "nu are zerouri, deci este ortogonală" numele nu este negat.
export const negate = (text: string, l: Limba): Nume[] =>
  numeleDin(text, l).filter((_, k, nume) => {
    const s = dinainte(text, nume, k)
    const v = [...s.matchAll(VERB[l])].at(-1)
    return NU_LIPIT[l].test(s) || (!!v && (!!v[1] || NU_DUPA_VERB[l].test(s.slice(v.index + v[0].length))))
  })
// Mai larg: între numele dinainte și acesta este o negație, oriunde.
const NU = { ro: /(?<!\p{L})(?:nu|nici)(?!\p{L})/iu, en: /\b(?:not|no longer|never|neither|nor|cannot)\b/iu }
export const cuNegatie = (text: string, l: Limba): Nume[] => numeleDin(text, l).filter((_, k, nume) => NU[l].test(dinainte(text, nume, k)))

// Factorii despre care vorbește fiecare nume: cei scriși imediat după el ("factorul ortogonal Q"), altfel cei de dinainte,
// din aceeași propoziție: "L și U sunt diagonale".
export function cuFactori(text: string, l: Limba, factori: readonly string[]): (Nume & { factori: string })[] {
  const grup = `(?<![\\p{L}\\d])([${factori.join('')}](?:(?:,? (?:și|and) |, )[${factori.join('')}])*)(?![\\p{L}\\dᵀ⁻])`
  return numeleDin(text, l).map((x) => {
    const dupa = text.slice(x.pana).match(new RegExp(`^ (?:(?:factor|matri)\\p{L}* )?${grup}`, 'u'))
    const [propozitia] = [text.slice(0, x.la).lastIndexOf('. ') + 1]
    const inainte = [...text.slice(propozitia, x.la).matchAll(new RegExp(grup, 'gu'))].at(-1)
    return { ...x, factori: (dupa ?? inainte)?.[1] ?? '' }
  })
}

// ---------------------------------------------------------------- cele două limbi

// Cuvinte cu înțeles opus. Când într-o limbă unul este în plus, iar celălalt în minus, traducerea spune invers.
const OPUSE: [Record<Limba, RegExp>, Record<Limba, RegExp>][] = [
  [{ ro: /mai mar(?:e|i)(?!\p{L})/giu, en: /\b(?:larger|greater|bigger|longer)\b/giu }, { ro: /mai mic(?:ă|i)?(?!\p{L})/giu, en: /\b(?:smaller|less than|shorter)\b/giu }],
  [{ ro: /deasupra/giu, en: /\babove\b/giu }, { ro: /(?<!\p{L})(?:sub|dedesubt)(?!\p{L})/giu, en: /\b(?:below|under)\b/giu }],
  [{ ro: /(?<!\p{L})lini(?:e|a|i|ei|ile|ilor)(?!\p{L})/giu, en: /\brows?\b/giu }, { ro: /coloan\p{L}+/giu, en: /\bcolumns?\b/giu }],
  [{ ro: /cel mult/giu, en: /at most/giu }, { ro: /cel puțin/giu, en: /at least/giu }],
  [{ ro: /(?<!\p{L})prim\p{L}+/giu, en: /\bfirst\b/giu }, { ro: /(?<!\p{L})ultim\p{L}+/giu, en: /\blast\b/giu }],
  [{ ro: /(?<!\p{L})dreapta(?!\p{L})/giu, en: /\bright\b/giu }, { ro: /(?<!\p{L})stânga(?!\p{L})/giu, en: /\bleft\b/giu }],
  [{ ro: /(?<!\p{L})cre(?:sc|ște)\p{L}*/giu, en: /\b(?:grow|increas)\p{L}*/giu }, { ro: /(?<!\p{L})sc(?:ad|ade)(?!\p{L})/giu, en: /\b(?:decreas|drop)\p{L}*/giu }],
  [{ ro: /pozitiv\p{L}*/giu, en: /\bpositive/giu }, { ro: /negativ\p{L}*/giu, en: /\bnegative/giu }],
]
export function intelesOpus(t: Text): string[] {
  const inPlus = (r: Record<Limba, RegExp>) => (t.ro.match(r.ro)?.length ?? 0) - (t.en.match(r.en)?.length ?? 0)
  return OPUSE.flatMap(([a, b]) => (inPlus(a) * inPlus(b) < 0 ? [`cele două limbi spun invers (${a.en.source} și ${b.en.source}): ${t.ro}`] : []))
}

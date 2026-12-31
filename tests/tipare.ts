// Tiparele pe care testele le cauta in textele aratate: o pagina, un slide, numarul unei teoreme, o sursa
// numita. Stau intr-un singur loc, pentru testele fiselor si ale notiunilor.
type Limba = 'ro' | 'en'

// inceput si sfarsit de cuvant; \b nu cunoaste literele cu diacritice
const I = '(?<![\\p{L}\\p{N}_])'
const S = '(?![\\p{L}\\p{N}_])'
const W = '[\\p{L}\\p{N}_]'
const re = (s: string) => new RegExp(s, 'u')

const NUMAR = '(?!(?:19|20)\\d\\d(?!\\d))(?:\\d+\\.\\d+|\\d+)(?![\\d.]* ?[×x] ?\\d)'

const PAGINA = re(`${I}pp?\\. ?\\d|${I}[Pp]ag(?:\\.|ina|inile|inii|inilor) ?\\d|${I}[Pp]ages? \\d`)

export const TIPARE = {
  // un numar de pagina
  pagina: { ro: PAGINA, en: PAGINA },
  // cuvantul "slide"
  slide: { ro: re(`${I}[Ss]lide`), en: re(`${I}[Ss]lides?${S}`) },
  // o teorema, un algoritm, o problema a unei surse, dupa numar
  numar: {
    ro: re(`${I}(?:[Tt]eorem|[Aa]lgoritm|[Ll]em|[Pp]ropoziți|[Pp]roblem|[Ee]xerciți|(?<!de )[Ee]xempl|[Ss]ecțiun|[Rr]elați|[Oo]bservați|[Dd]efiniți|[Cc]apitol|[Tt]abel|[Ff]igur|[Aa]nex|nota)${W}* \\(?(?:P ?)?${NUMAR}(?! (?:pași|flopi|ori|iterații))|${I}P \\d+\\.\\d+`),
    en: re(`${I}(?:[Tt]heorem|[Aa]lgorithm|[Ll]emma|[Pp]roposition|[Pp]roblem|[Ee]xercise|(?<!for )[Ee]xample|[Ss]ection|[Rr]elation|[Rr]emark|[Dd]efinition|[Cc]hapter|[Tt]able|[Ff]igure|[Aa]ppendix|note)s? \\(?(?:P ?)?${NUMAR}(?! (?:steps|flops|times|iterations))|${I}P \\d+\\.\\d+`),
  },
  // o sursa numita...
  autor: {
    ro: re(`${I}(?:[Cc]urs(?:ul|ului)?|[Cc]ursurile|[Cc]art(?:e|ea)|[Cc]ărții|[Ss]eminar(?:ul|ului)?|[Ss]uport(?:ul)? de seminar|[Ll]aborator(?:ul|ului)?|[Îî]ndrumar(?:ul|ului)?|[Ss]urs(?:a|ele|ei|elor))${S}(?! (?:de|Reference))`),
    en: re(`${I}(?:[Cc]ourse|[Bb]ook|[Ss]eminar|[Ll]ab|[Ll]aboratory|[Ss]ources?)${S}(?! of)`),
  },
  // ...in afara formelor admise: o recomandare sau o masuratoare a autorului, exemplul din curs
  autorAdmis: {
    ro: re('(?:[Cc]ursul|[Cc]artea(?: cursului)?|[Ss]eminarul|[Ll]aboratorul) (?:nu |o |îl |îi |le )*(?:recomand|prefer|pune (?:pragul|limita)|apreciaz|măsoar|măsurat|estimeaz|alege)|(?:din|la) curs,? (?:pe care|măsurat)|[Îî]ntr-o (?:măsurătoare|comparație|aplicație) din curs|[Ee]xemplu(?:l|lui)? (?:din|cursului)'),
    en: re('(?:[Tt]he )?(?:[Cc]ourse|[Bb]ook|[Ss]eminar|[Ll]ab) (?:does not |do not |it )*(?:recommend|prefer|sets? the (?:limit|threshold)|estimate|measure|choose)|[Ii]n an? (?:measurement|comparison|application) (?:of|in|from) the course|(?:the )?(?:course )?[Ee]xample (?:of|in|from) the course|[Tt]he course example'),
  },
  // o sursa numita intr-un comentariu "%", sau spusa ca linia este adaugata ori corectata: aceasta este treaba
  // unei deosebiri, iar comentariul spune ce face linia
  comentariu: re(`^%\\s*(?:în plus|corectat)|slide|${I}carte|${I}cărții|${I}seminar|${I}laborator|${I}surs[ae]${S}|${I}curs`),
  // semnele pe care proiectul nu le foloseste
  stil: /[–—„”“’‘…→]|\*\*/u,
  // un enunt cu numarul 0 sau 1 la plural
  plural: /(primele|primii|ultimele|first|last) [01]\b/i,
}

// Un comentariu sau un mesaj din pseudocod care are cuvinte cere o forma engleza; o formula ("% P_k A") nu.
export const areCuvinte = (text: string): boolean => /[a-zăâîșț]{2,}/.test(text)

const ABREVIERE = /(?:(?<![\p{L}\p{N}_])(?:p|pag|pp|cf|ex|etc|e\.g|i\.e|nr|sect|sec|Alg|alg|coef|fig|vol|ed|vs|art|Ref|Cap|cap|al|dr|prof|ec|eq)|\.\.)\.$|cont\.$/u

// propozitiile unui text: o sursa numita se judeca pe propozitie
export function propozitii(text: string): string[] {
  const t = text.replace(/\s+/gu, ' ').trim()
  const rez: string[] = []
  let start = 0
  for (const m of t.matchAll(/[.!?]["')\]]*\s+/gu)) {
    const cap = t.slice(start, m.index + 1)
    const urm = t.slice(m.index + m[0].length, m.index + m[0].length + 1)
    if (ABREVIERE.test(cap) || (cap.endsWith('...') && !/^[A-ZĂÂÎȘȚ]/u.test(urm))) continue
    rez.push(t.slice(start, m.index + m[0].length).trim())
    start = m.index + m[0].length
  }
  if (t.slice(start).trim()) rez.push(t.slice(start).trim())
  return rez
}

const numeste = (s: string, l: Limba) => TIPARE.autor[l].test(s)

// Ce nu are voie intr-un text aratat in afara partii "Sursa".
export const greseliText = (text: string, l: Limba): string[] =>
  propozitii(text).flatMap((s) => [
    ...(TIPARE.pagina[l].test(s) ? [`pagină: ${s}`] : []),
    ...(TIPARE.slide[l].test(s) ? [`slide: ${s}`] : []),
    ...(TIPARE.numar[l].test(s) ? [`numărul unei surse: ${s}`] : []),
    ...(numeste(s, l) && !TIPARE.autorAdmis[l].test(s) ? [`sursă numită: ${s}`] : []),
  ])
// Ce nu are voie nici in partea "Sursa".
export const greseliSursa = (text: string, l: Limba): string[] => propozitii(text).filter((s) => TIPARE.pagina[l].test(s) || TIPARE.slide[l].test(s))
// O propozitie intreaga: incepe cu majuscula, cu un numar sau cu o notatie (γ, ‖A‖) si se incheie cu punct.
export const intreaga = (s: string): boolean => s.endsWith('.') && !/^\p{Ll}{2}/u.test(s)
// Un text cu mai mult de trei cuvinte, la fel in cele doua limbi: a ramas netradus.
export const netradus = (t: { ro: string; en: string }): boolean => t.ro === t.en && (t.ro.match(/\p{L}{2,}/gu) ?? []).length > 3
// Cate propozitii numesc un autor: acelasi numar in cele doua limbi, altfel una spune altceva.
export const autoriNumiti = (text: string, l: Limba): number => propozitii(text).filter((s) => numeste(s, l)).length

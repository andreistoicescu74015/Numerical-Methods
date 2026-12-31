// O lecție: o listă de stări ale paginii, fiecare cu o notă scurtă, parcurse pe rând. Aceeași listă se dă
// ca legătură, ca fișier mic sau ca aplicația întreagă cu lecția înăuntru. O stare se scrie ca adresa ei
// (src/stare-pagina.ts), deci se citește și se verifică la fel ca o adresă.
import type { Text } from './biblioteca/tipuri'
import { formateaza } from './i18n'
import { dinAdresa, inAdresa, type StarePagina } from './stare-pagina'
import { LECTIE } from './texte/lectie'

export interface Lectie {
  versiune: 1
  titlu: string
  stari: { stare: StarePagina; nota: string }[]
}

// O lecție care nu se poate citi, cu motivul în amândouă limbile.
export class EroareLectie extends Error {
  readonly text: Text
  constructor(sablon: Text, ...args: string[]) {
    super(formateaza('ro', sablon.ro, ...args))
    this.text = { ro: this.message, en: formateaza('en', sablon.en, ...args) }
  }
}

// limba și tema sunt ale celui care citește lecția, nu ale celui care a scris-o
function faraPreferinte(s: StarePagina): StarePagina {
  const { limba, tema, ...rest } = s
  return rest
}

export const lectieNoua = (stare: StarePagina): Lectie => ({ versiune: 1, titlu: '', stari: [{ stare: faraPreferinte(stare), nota: '' }] })

// lecția cu încă o stare, pusă după cea de pe locul `la`
export const cuStarea = (l: Lectie, la: number, stare: StarePagina): Lectie => ({
  ...l,
  stari: [...l.stari.slice(0, la + 1), { stare: faraPreferinte(stare), nota: '' }, ...l.stari.slice(la + 1)],
})

const deScris = (l: Lectie) => ({ versiune: l.versiune, titlu: l.titlu, stari: l.stari.map(({ stare, nota }) => ({ adresa: inAdresa(stare).toString(), nota })) })

// pe rânduri, ca fișierul să se poată citi și îndrepta de mână
export const scrieLectie = (l: Lectie): string => `${JSON.stringify(deScris(l), null, 2)}\n`

const campuri = (x: unknown): Record<string, unknown> => (typeof x === 'object' && x !== null ? (x as Record<string, unknown>) : {})

export function citesteLectie(json: string): Lectie {
  let citit: unknown
  try {
    citit = JSON.parse(json)
  } catch {
    throw new EroareLectie(LECTIE.nuEsteLectie)
  }
  const { versiune, titlu, stari } = campuri(citit)
  if (typeof versiune !== 'number' || typeof titlu !== 'string' || !Array.isArray(stari)) throw new EroareLectie(LECTIE.nuEsteLectie)
  if (versiune !== 1) throw new EroareLectie(LECTIE.altaVersiune)
  return {
    versiune,
    titlu,
    stari: stari.map((x) => {
      const { adresa, nota } = campuri(x)
      if (typeof adresa !== 'string' || typeof nota !== 'string') throw new EroareLectie(LECTIE.nuEsteLectie)
      const p = new URLSearchParams(adresa)
      const cerut = p.get('algoritm')
      if (!cerut) throw new EroareLectie(LECTIE.nuEsteLectie)
      const stare = dinAdresa(p)
      // o adresă cu un algoritm necunoscut se deschide la G; într-o lecție ar fi alt exemplu decât cel pregătit
      if (stare.algoritm !== cerut) throw new EroareLectie(LECTIE.algoritmLipsa, cerut)
      return { stare: faraPreferinte(stare), nota }
    }),
  }
}

// Lecția ca legătură stă după "#": partea aceasta a adresei rămâne în browser, deci lungimea ei nu ține de
// server, iar parametrii de dinainte rămân ai stării deschise.
const CHEIE = 'lectie'
export const legaturaLectiei = (l: Lectie): string => `#${new URLSearchParams({ [CHEIE]: JSON.stringify(deScris(l)) })}`
export function lectieDinLegatura(hash: string): Lectie | null {
  const json = new URLSearchParams(hash.slice(1)).get(CHEIE)
  return json === null ? null : citesteLectie(json)
}

// În fișierul aplicației, lecția este un element de date la sfârșitul paginii.
const ID = 'lectie'
export function lectieDinPagina(d: Document): Lectie | null {
  const e = d.getElementById(ID)
  return e && citesteLectie(e.textContent)
}

// Textul întreg al paginii, cu comentariile de dinaintea lui <html>: acolo sunt licențele, care trebuie să
// însoțească orice copie.
export const htmlPagina = (d: Document): string =>
  [...d.childNodes].map((n) => (n.nodeType === Node.DOCUMENT_TYPE_NODE ? '<!doctype html>' : n.nodeType === Node.COMMENT_NODE ? `<!--${(n as Comment).data}-->` : (n as Element).outerHTML)).join('\n')

// Aplicația însăși, cu lecția înăuntru, din textul paginii ei; null când pagina nu este fișierul unic, deci
// programul ar rămâne în alt fișier. Se lucrează pe elemente, nu pe text: programul cuprinde și el, ca
// șiruri, bucăți de HTML.
export function fisierCuLectie(l: Lectie, html: string): string | null {
  const d = new DOMParser().parseFromString(html, 'text/html')
  const programe = [...d.scripts].filter((s) => s.type === 'module')
  if (!programe.length || programe.some((s) => s.src)) return null
  // pagina se desenează din nou la pornire, iar lecția de dinainte se înlocuiește
  d.getElementById('root')?.replaceChildren()
  d.getElementById(ID)?.remove()
  const date = d.createElement('script')
  date.type = 'application/json'
  date.id = ID
  // fără "<", o notă nu poate închide elementul
  date.textContent = JSON.stringify(deScris(l)).replaceAll('<', '\\u003c')
  d.body.append(date)
  return htmlPagina(d)
}

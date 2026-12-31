// Ce se rulează: algoritmul ales, pseudocodul, intrările și precizia. `executa` face din ele o urmă.
import { algoritm, type Algoritm } from '../biblioteca'
import { text } from '../i18n'
import { blocaj, intrariDinDefinitii, textAbatere, type Definitie } from '../intrari'
import { EroareSintaxa, type Program } from '../motor/ast'
import { urma, type Intrari, type Rezultat } from '../motor/interpretor'
import type { Limba } from '../motor/mesaje'
import { parseaza } from '../motor/parser'
import { inEngleza } from '../motor/traducere'

export interface StareProblema {
  // id-ul algoritmului, 'propriu' sau 'adaptare:<id>'
  id: string
  sursa: string
  definitii: Definitie[]
  // cifrele semnificative ale aritmeticii; 0 pentru dublă precizie
  cifre: number
}

export interface RulareCurenta {
  program: Program
  rez: Rezultat
  intrari: Intrari
  // cu ce s-a rulat, ca pagina să știe dacă editorul s-a schimbat de atunci
  din: StareProblema
}

export type RezultatRulare = { fel: 'rulat'; rulare: RulareCurenta } | { fel: 'eroare'; linie: number | null; mesaj: string }

// pseudocodul algoritmului din bibliotecă, cu cuvintele cheie în limba interfeței
export const sursaIn = (a: Algoritm, limba: Limba) => (limba === 'en' ? inEngleza(a.sursa, a.fisa?.traduceri) : a.sursa)
// textul este pseudocodul algoritmului, în oricare dintre limbi
export const eSursa = (a: Algoritm, text: string) => text === a.sursa || text === inEngleza(a.sursa, a.fisa?.traduceri)

// Ce face butonul "Rulează". Mesajele care vin din motor sunt în limba pusă de `Preferinte`; `limba` este a
// celor scrise aici.
export function executa(p: StareProblema, limba: Limba): RezultatRulare {
  const alg = algoritm(p.id)
  // un algoritm din bibliotecă nu rulează pe intrări de formă greșită: ar rezolva altă problemă
  const b = alg && eSursa(alg, p.sursa) ? blocaj(p.definitii, alg.intrari) : null
  if (b) return { fel: 'eroare', linie: null, mesaj: text(limba, 'nuRuleaza', textAbatere(limba, b.abatere, b.nume)) }
  try {
    const program = parseaza(p.sursa)
    const intrari = intrariDinDefinitii(p.definitii)
    const rez = urma(program, intrari, { culori: true, cifre: p.cifre || undefined })
    return { fel: 'rulat', rulare: { program, rez, intrari, din: p } }
  } catch (e) {
    return { fel: 'eroare', linie: e instanceof EroareSintaxa ? e.linie : null, mesaj: e instanceof Error ? e.message : String(e) }
  }
}

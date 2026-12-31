// Scrierea textelor: datele sunt siruri simple ("a_ik", "x_(k+1)", "A⁻¹", "2^(n-1)"), iar la afisare indicii si
// exponentii se aseaza jos si sus (componenta Scris). Aici sirul doar se taie in bucati. Functia se cheama pentru
// textele despre materie, nu pentru pseudocod, cod, nume de fisiere sau texte care spun ce se tasteaza ("x^T").
import { BIBLIOTECA } from './biblioteca'
import { NOTIUNI } from './notiuni'

export type Bucata =
  | { fel: 'text'; text: string }
  // 'matrice': o matrice scrisa pe un rand, [2 1; 5 7], care nu se rupe la capatul randului
  | { fel: 'jos' | 'sus' | 'matrice'; bucati: Bucata[] }

const ID = new Set([...BIBLIOTECA, ...NOTIUNI].map((x) => x.id))

// Un nume cu "_" care ramane cum este scris: id-ul unui algoritm sau al unei notiuni; unul cu forma unui algoritm, cu
// cel putin doua majuscule inainte de "_" (INV_GPP); un nume de cod, din litere mici (assume_a, lu_factor). Nu sunt
// nume: max_i, adica un maxim dupa i, si av_i, adica a ori v_i.
const FORMA_ID = /^[A-Z][A-Z\d]+(_[A-Z][A-Z\d]*)+$/
const FORMA_COD = /^(?!(max|min|sup|inf|lim)_|[a-z]{2}_[i-np-t]{1,3}$)[a-z]{2,}\d*(_[A-Za-z]\w*)+$/
const esteNume = (s: string) => ID.has(s) || FORMA_ID.test(s) || FORMA_COD.test(s)

// Ce opreste citirea: un nume cu punct (np.linalg.norm) sau cu "_"; o matrice pe un rand; "_" sau "^" lipite de ce este
// inaintea lor; un sir de semne ridicate sau coborate din Unicode.
const INAINTEA_LUI = '[\\p{L}\\p{M}\\p{N}\\p{Pe}\'′*|‖∞∑∏]'
const OPRIRE = new RegExp(
  [
    '(?<![\\p{L}\\d_])(?:(?<punct>[A-Za-z]\\w*(?:\\.[A-Za-z]\\w*)+)|(?<nume>[A-Za-z][A-Za-z\\d]*(?:_[A-Za-z\\d]+)+))',
    '(?<matrice>\\[[^[\\]]*;[^[\\]]*\\])',
    `(?<=${INAINTEA_LUI})(?<semn>[_^])`,
    // norma ‖A‖∞ si numarul de conditionare κ∞ se scriu si fara "_"
    '(?<=[‖κ])(?<norma>∞)',
    '(?<sus>[\\u00B2\\u00B3\\u00B9\\u2070-\\u207F\\u02B0-\\u02B8\\u02E0-\\u02E4\\u1D2C-\\u1D61\\u1D9B-\\u1DBF]+)',
    '(?<jos>[\\u2080-\\u209C\\u1D62-\\u1D6A\\u2C7C]+)',
  ].join('|'),
  'gu',
)

// Un indice fara paranteze: un cuvant (max, initial, Crout, QRsim); cifre; un sir de litere de indice si cifre (ik, n1);
// altfel un singur semn. O litera urmata de "_" incepe un simbol nou: f_ig_i este f_i ori g_i.
const LITERA = '[i-np-t](?!_)'
const INDICE = new RegExp(`(?:max|min|op|tr|tri|Cr|Do|(?=[A-Za-zăâîșț]{4})[A-Z]*[a-zăâîșț]*)(?![\\p{L}\\d_])|\\d+|${LITERA}(?:${LITERA}|\\d)*|[\\p{L}∞*]`, 'uy')
const EXPONENT = /\d+(?:\.\d+)?|\[\p{L}\]|[\p{L}#*]/uy

// Semnele ridicate si coborate din Unicode devin cele obisnuite. "ˣ" intre doua semne este inmultire: Rᵐˣⁿ.
const obisnuit = (s: string) => s.replace(/(?<=.)ˣ(?=.)/gu, '×').normalize('NFKD')

// Locul parantezei care inchide grupul deschis la `i`; -1 cand nu se inchide.
function sfarsitulGrupului(text: string, i: number): number {
  const [deschisa, inchisa] = text[i] === '(' ? '()' : '{}'
  let adancime = 0
  for (let k = i; k < text.length; k++) {
    if (text[k] === deschisa) adancime++
    else if (text[k] === inchisa && --adancime === 0) return k
  }
  return -1
}

const gasit = (re: RegExp, text: string, i: number) => {
  re.lastIndex = i
  return re.exec(text)
}

export function bucati(sir: string): Bucata[] {
  // fontul nu are literele cu accent din blocul acesta (Ṽ, ḡ), dar are litera si accentul
  const text = sir.replace(/[\u1E00-\u1EFF]/g, (c) => c.normalize('NFD'))
  const rezultat: Bucata[] = []
  const simplu = (s: string) => {
    const ultima = rezultat.at(-1)
    if (ultima?.fel === 'text') ultima.text += s
    else if (s) rezultat.push({ fel: 'text', text: s })
  }
  let i = 0
  while (i < text.length) {
    const m = gasit(OPRIRE, text, i)
    if (!m) break
    simplu(text.slice(i, m.index))
    const { punct, nume, matrice, semn, norma, sus, jos } = m.groups!
    i = m.index + m[0].length
    if (punct || (nume && esteNume(nume))) simplu(m[0])
    else if (nume) {
      // nu este un nume: "x_k" se citeste mai departe de la "_"
      i = m.index + nume.indexOf('_')
      simplu(text.slice(m.index, i))
    } else if (matrice) rezultat.push({ fel: 'matrice', bucati: [{ fel: 'text', text: '[' }, ...bucati(matrice.slice(1, -1)), { fel: 'text', text: ']' }] })
    else if (sus || jos || norma) rezultat.push({ fel: sus ? 'sus' : 'jos', bucati: [{ fel: 'text', text: obisnuit(m[0]) }] })
    else {
      const fel = semn === '_' ? 'jos' : 'sus'
      const z = /[({]/.test(text[i] ?? '') ? sfarsitulGrupului(text, i) : -1
      const unul = gasit(semn === '_' ? INDICE : EXPONENT, text, i)?.[0]
      if (z > 0) {
        // x^(k) are parantezele cerute de autor, este iteratia k, nu puterea: ele raman, cum raman la x⁽ᵏ⁾
        const inauntru = text.slice(i + 1, z)
        const cuParanteze = fel === 'sus' && text[i] === '(' && [...inauntru].length === 1
        rezultat.push({ fel, bucati: bucati(cuParanteze ? `(${inauntru})` : inauntru) })
        i = z + 1
      } else if (unul) {
        rezultat.push({ fel, bucati: [{ fel: 'text', text: unul }] })
        i += unul.length
      } else simplu(semn)
    }
  }
  simplu(text.slice(i))
  return rezultat
}

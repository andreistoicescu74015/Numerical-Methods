// Ce semne au fonturile livrate cu aplicatia, citite din fisierele lor: tabelul `cmap` al unui woff2, dezarhivat cu
// zlib. Fonturile si ordinea lor se iau din src/index.css si din stilul KaTeX.
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { brotliDecompressSync } from 'node:zlib'

// Numele tabelelor pe care formatul woff2 le scrie printr-un numar, pana la "loca"; restul nu conteaza aici.
const TABELE = ['cmap', 'head', 'hhea', 'hmtx', 'maxp', 'name', 'OS/2', 'post', 'cvt ', 'fpgm', 'glyf', 'loca']

// Tabelul `cmap` al unui fisier woff2 (https://www.w3.org/TR/WOFF2/): antetul, apoi lungimile tabelelor, apoi
// continutul lor, unul dupa altul, comprimat impreuna.
function tabelulCmap(fisier: Buffer): Buffer {
  if (fisier.toString('latin1', 0, 4) !== 'wOF2') throw new Error('nu este un fisier woff2')
  let loc = 48
  const lungime = () => {
    let v = 0
    for (;;) {
      const o = fisier[loc++]
      v = v * 128 + (o & 127)
      if (!(o & 128)) return v
    }
  }
  let inceput = 0
  let cmap: [number, number] | null = null
  for (let k = fisier.readUInt16BE(12); k > 0; k--) {
    const semn = fisier[loc++]
    const nume = (semn & 63) === 63 ? fisier.toString('latin1', loc, (loc += 4)) : TABELE[semn & 63]
    const versiune = semn >> 6
    const intreg = lungime()
    // "glyf" si "loca" sunt de obicei transformate, iar atunci au si lungimea de dupa transformare
    const transformat = nume === 'glyf' || nume === 'loca' ? versiune !== 3 : versiune !== 0
    const scris = transformat ? lungime() : intreg
    if (nume === 'cmap') cmap = [inceput, scris]
    inceput += scris
  }
  if (!cmap) throw new Error('fontul nu are tabelul cmap')
  const continut = brotliDecompressSync(fisier.subarray(loc, loc + fisier.readUInt32BE(20)))
  return continut.subarray(cmap[0], cmap[0] + cmap[1])
}

// Caracterele (punctele de cod) care au un glif in fisier.
export function semneleFontului(cale: string): Set<number> {
  const cmap = tabelulCmap(readFileSync(cale))
  const semne = new Set<number>()
  for (let k = 0; k < cmap.readUInt16BE(2); k++) {
    const t = cmap.subarray(cmap.readUInt32BE(8 + 8 * k))
    const format = t.readUInt16BE(0)
    if (format === 12) {
      for (let g = 0; g < t.readUInt32BE(12); g++) for (let u = t.readUInt32BE(16 + 12 * g); u <= t.readUInt32BE(20 + 12 * g); u++) semne.add(u)
    } else if (format === 4) {
      const n = t.readUInt16BE(6)
      for (let g = 0; g < n; g += 2) {
        const [ultimul, primul, plus, salt] = [14, 16 + n, 16 + 2 * n, 16 + 3 * n].map((baza) => t.readUInt16BE(baza + g))
        for (let u = primul; u <= ultimul && u < 0xffff; u++) {
          const glif = salt === 0 ? (u + plus) & 0xffff : t.readUInt16BE(16 + 3 * n + g + salt + 2 * (u - primul))
          if (glif) semne.add(u)
        }
      }
    }
  }
  return semne
}

const INDEX_CSS = fileURLToPath(new URL('../src/index.css', import.meta.url))
const KATEX_CSS = resolve(dirname(createRequire(import.meta.url).resolve('katex')), 'katex.min.css')

interface Fata {
  familie: string
  grosime: number
  cursiv: boolean
  cale: string
}

// Regulile @font-face ale unui stil.
function fetele(css: string): Fata[] {
  const text = readFileSync(css, 'utf8')
  return [...text.matchAll(/@font-face\s*\{([^}]*)\}/g)].map(([, x]) => {
    const camp = (re: RegExp) => re.exec(x)?.[1] ?? ''
    const fisier = camp(/url\(["']?([^)"']+\.woff2)/)
    // un fisier al unui pachet se scrie in src/index.css cu numele pachetului
    const cale = fisier.startsWith('katex/') ? resolve(dirname(KATEX_CSS), fisier.replace('katex/dist/', '')) : resolve(dirname(css), fisier)
    return { familie: camp(/font-family:\s*["']?([^;"']+)/), grosime: Number(camp(/font-weight:\s*(\d+)/)), cursiv: /font-style:\s*italic/.test(x), cale }
  })
}

// Semnele pe care le are, la grosimea si stilul date, un sir de fonturi din src/index.css ('--font', '--mono'), fara cele
// ale sistemului. Ca in browser, o familie fara grosimea ceruta o da pe cea mai apropiata, iar una fara fata cursiva o
// inclina pe cea dreapta; cand are una cursiva, doar semnele ei se iau, chiar daca sunt mai putine.
export function semnele(variabila: '--font' | '--mono', grosime: 400 | 600, cursiv: boolean): Set<number> {
  const familii = new RegExp(`${variabila}: ([^;]+);`).exec(readFileSync(INDEX_CSS, 'utf8'))![1].split(',').map((f) => f.trim().replaceAll("'", ''))
  const toate = [...fetele(INDEX_CSS), ...fetele(KATEX_CSS)]
  const semne = new Set<number>()
  for (const f of familii) {
    const ale = toate.filter((x) => x.familie === f).sort((a, b) => Number(b.cursiv === cursiv) - Number(a.cursiv === cursiv) || Math.abs(a.grosime - grosime) - Math.abs(b.grosime - grosime))
    if (ale.length > 0) for (const u of semneleFontului(ale[0].cale)) semne.add(u)
  }
  return semne
}

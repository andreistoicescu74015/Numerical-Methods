// @vitest-environment jsdom
// Lecția: aceeași listă de stări dată ca fișier, ca legătură și ca aplicația întreagă.
import { describe, expect, it } from 'vitest'
import { BIBLIOTECA } from '../src/biblioteca'
import { definitiiDin } from '../src/intrari'
import { EroareLectie, citesteLectie, cuStarea, fisierCuLectie, htmlPagina, lectieDinLegatura, lectieDinPagina, lectieNoua, legaturaLectiei, scrieLectie, type Lectie } from '../src/lectie'
import type { StarePagina } from '../src/stare-pagina'

const LECTIA: Lectie = {
  versiune: 1,
  titlu: 'Pivotul mic, "la 3 cifre"',
  stari: [
    { stare: { algoritm: 'S_G', cifre: 3, nivel: 'tact', pas: 16, dinPasi: 17, fila: 'pas' }, nota: 'x_1 iese 0: a & b < c, $& și </script><b>gras</b>' },
    { stare: { algoritm: 'S_GPP', definitii: [{ nume: 'A', tip: 'matrice', text: '1 2\n3 4', structura: 'oarecare' }] }, nota: '' },
    { stare: { algoritm: 'propriu', sursa: 'x ← 1\n', definitii: [], foaie: { fel: 'notiune', drum: ['pivot'] } }, nota: 'pe rânduri\nmai multe' },
  ],
}

const eroarea = (f: () => unknown): EroareLectie | null => {
  try {
    f()
    return null
  } catch (e) {
    if (e instanceof EroareLectie) return e
    throw e
  }
}

describe('lecția ca fișier și ca legătură', () => {
  it('se citește la fel cum a fost scrisă', () => {
    expect(citesteLectie(scrieLectie(LECTIA))).toStrictEqual(LECTIA)
    // ca în bara browserului: legătura trece printr-un text de adresă
    const { hash } = new URL(`?algoritm=G${legaturaLectiei(LECTIA)}`, 'https://exemplu.ro/')
    expect(lectieDinLegatura(hash)).toStrictEqual(LECTIA)
    const toate: Lectie = { versiune: 1, titlu: '', stari: BIBLIOTECA.map((a) => ({ stare: { algoritm: a.id, definitii: definitiiDin(a) }, nota: a.id })) }
    expect(citesteLectie(scrieLectie(toate))).toStrictEqual(toate)
  })

  it('o adresă fără lecție nu are nimic de deschis', () => {
    expect(lectieDinLegatura('')).toBeNull()
    expect(lectieDinLegatura('#panou-verificare')).toBeNull()
  })

  it('nu duce cu ea limba și tema celui care a scris-o', () => {
    const cuPreferinte: StarePagina = { algoritm: 'GPP', pas: 3, limba: 'en', tema: 'intunecat' }
    const l = cuStarea(lectieNoua(cuPreferinte), 0, cuPreferinte)
    expect(l.stari).toStrictEqual([1, 2].map(() => ({ stare: { algoritm: 'GPP', pas: 3 }, nota: '' })))
    const scrisaDeMana = JSON.stringify({ versiune: 1, titlu: '', stari: [{ adresa: 'algoritm=GPP&limba=en&tema=dark', nota: '' }] })
    expect(citesteLectie(scrisaDeMana).stari[0].stare).toStrictEqual({ algoritm: 'GPP' })
  })

  it('o stare nouă intră după cea de acum', () => {
    const algoritmi = (l: Lectie) => l.stari.map((s) => s.stare.algoritm)
    expect(algoritmi(cuStarea(LECTIA, 0, { algoritm: 'G' }))).toEqual(['S_G', 'G', 'S_GPP', 'propriu'])
    expect(algoritmi(cuStarea(LECTIA, 2, { algoritm: 'G' }))).toEqual(['S_G', 'S_GPP', 'propriu', 'G'])
    expect(algoritmi(cuStarea({ ...LECTIA, stari: [] }, 0, { algoritm: 'G' }))).toEqual(['G'])
    expect(LECTIA.stari).toHaveLength(3)
  })

  it('spune de ce nu se poate citi', () => {
    const cu = (x: object) => () => citesteLectie(JSON.stringify({ versiune: 1, titlu: '', stari: [], ...x }))
    expect(eroarea(cu({}))).toBeNull()
    for (const f of [() => citesteLectie('{'), () => citesteLectie('null'), () => citesteLectie('[1]'), cu({ versiune: '1' }), cu({ titlu: 1 }), cu({ stari: {} }), cu({ stari: [null] }), cu({ stari: [{ adresa: 'algoritm=G' }] }), cu({ stari: [{ adresa: 'pas=2', nota: '' }] }), () => lectieDinLegatura('#lectie=')])
      expect(eroarea(f)?.text).toEqual({ ro: 'Nu este o lecție a acestei aplicații.', en: 'This is not a lesson of this app.' })
    expect(eroarea(cu({ versiune: 2 }))?.text.en).toContain('newer version')
    // un algoritm necunoscut ar deschide tăcut alt exemplu, G
    expect(eroarea(cu({ stari: [{ adresa: 'algoritm=QR_NOU&pas=2', nota: '' }] }))?.text.ro).toBe('Lecția folosește "QR_NOU", pe care această copie a aplicației nu îl are.')
  })
})

describe('aplicația cu lecția înăuntru', () => {
  // programul din fișierul unic cuprinde și el, ca șiruri, sfârșitul paginii și elementul lecției
  const PROGRAM = `const a = '</body></html>', b = '<script type="application/json" id="lectie">', c = 1 < 2 && 3 > 2 // $& $1`
  const pagina = (radacina: string, program = `<script type="module" crossorigin>${PROGRAM}</script>`) =>
    `<!doctype html>\n<!--\nLicența MIT -- și OFL.\n-->\n<html lang="ro">\n<head>\n<title>Vizualizator MN</title>\n${program}\n<style>a > b { color: red }</style></head>\n<body>\n<div id="root">${radacina}</div>\n</body>\n</html>\n`
  const citita = (html: string) => new DOMParser().parseFromString(html, 'text/html')

  it('are lecția, același program și licențele', () => {
    const html = fisierCuLectie(LECTIA, pagina('<div class="aplicatie"><p>pasul 7</p></div>'))!
    const d = citita(html)
    expect(lectieDinPagina(d)).toStrictEqual(LECTIA)
    expect([...d.scripts].map((s) => s.type)).toEqual(['module', 'application/json'])
    expect(d.scripts[0].textContent).toBe(PROGRAM)
    expect(d.querySelector('style')!.textContent).toBe('a > b { color: red }')
    // pagina se desenează din nou la pornire, iar nota nu iese din elementul ei
    expect(d.getElementById('root')!.childNodes).toHaveLength(0)
    expect(d.querySelector('b')).toBeNull()
    expect(html.startsWith('<!doctype html>\n<!--\nLicența MIT -- și OFL.\n-->\n<html lang="ro">')).toBe(true)
  })

  it('salvată din nou, are doar lecția nouă', () => {
    const alta: Lectie = { ...LECTIA, titlu: 'a doua', stari: LECTIA.stari.slice(0, 1) }
    const d = citita(fisierCuLectie(alta, htmlPagina(citita(fisierCuLectie(LECTIA, pagina(''))!)))!)
    expect(d.querySelectorAll('#lectie')).toHaveLength(1)
    expect(lectieDinPagina(d)).toStrictEqual(alta)
  })

  it('nu se face dintr-o pagină cu programul în alt fișier', () => {
    expect(fisierCuLectie(LECTIA, pagina('', '<script type="module">pregatire()</script><script type="module" src="/src/main.tsx"></script>'))).toBeNull()
    expect(fisierCuLectie(LECTIA, pagina('', ''))).toBeNull()
    expect(lectieDinPagina(citita(pagina('')))).toBeNull()
  })
})

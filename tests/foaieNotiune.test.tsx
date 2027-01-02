// @vitest-environment jsdom
// Foaia unei noțiuni: deschisă dintr-o etichetă sau din altă noțiune, pliată și desfăcută, în ambele limbi.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import katex from 'katex'
import { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { algoritm } from '../src/biblioteca'
import { FoaieNotiune } from '../src/componente/FoaieNotiune'
import type { Greseala } from '../src/greseli'
import { TEXTE, formateaza } from '../src/i18n'
import { legaturi } from '../src/legaturi-notiuni'
import { NOTIUNI, notiune } from '../src/notiuni'
import { randSursa } from '../src/notiuni/_sursa'
import { Preferinte } from '../src/preferinte'
import { CARD } from '../src/texte/cardTact'
import { FOAIE, INAPOI_LA, OPRIREA } from '../src/texte/foaieNotiune'
import { loculAratat } from '../src/toate-greselile'
import { cumSeVede } from './scris'

// Formula se citește aici ca LaTeX, iar `desenate` numără de câte ori se desenează una; cum arată se vede doar în browser.
let desenate = 0
vi.mock('../src/componente/Formula', async (original) => ({
  ...(await original<typeof import('../src/componente/Formula')>()),
  Formula: ({ tex }: { tex?: string }) => {
    desenate++
    return tex ? <div className="formula">{tex}</div> : null
  },
}))

// jsdom nu aplică stilul; ce se poate spune despre el se citește din fișier
const STIL = readFileSync(join(__dirname, '../src/componente/FoaieNotiune.css'), 'utf8')

type Props = Parameters<typeof FoaieNotiune>[0]

// Ține noțiunile deschise, cum le va ține pagina.
let cereri: unknown[][]
let peDrum: (drum: string[]) => void
let peEticheta: (text: string) => void
function Pagina({ drum: inceput, ...rest }: Pick<Props, 'drum'> & Partial<Props>) {
  const [drum, setDrum] = useState(inceput)
  const [inapoiLa, setInapoiLa] = useState('înapoi la tactul 4')
  peDrum = setDrum
  peEticheta = setInapoiLa
  const cere =
    (ce: string) =>
    (...a: unknown[]) =>
      void cereri.push([ce, ...a])
  return <FoaieNotiune drum={drum} onDrum={setDrum} inapoiLa={inapoiLa} onInchide={() => cere('inchide')()} onAlgoritm={cere('algoritm')} onCapitol={cere('capitol')} {...rest} />
}

let gazda: HTMLElement
async function deschide(drum: string[], rest: Partial<Props> = {}) {
  document.body.innerHTML = ''
  gazda = document.createElement('div')
  document.body.appendChild(gazda)
  await act(async () => createRoot(gazda).render(<Preferinte><Pagina drum={drum} {...rest} /></Preferinte>))
}
const inEngleza = () => window.history.replaceState(null, '', '/?limba=en')
const apasa = (e: Element) => act(async () => (e as HTMLElement).click())
const inFata = () => gazda.querySelector<HTMLElement>('.foaie-corp:not([hidden])')!
const cap = () => [...gazda.querySelector('.foaie-cap')!.children].map((e) => e.textContent)
const rand = (titlu: string) => [...inFata().querySelectorAll('.foaie-rand')].find((p) => p.firstElementChild!.textContent === `${titlu}:`)
const legatura = (text: string) => [...inFata().querySelectorAll('a')].find((a) => a.textContent === cumSeVede(text))!
const texte = (e: Element | null | undefined, ce: string) => [...(e?.querySelectorAll(ce) ?? [])].map((x) => x.textContent)
const titluri = (ids: string[], limba: 'ro' | 'en' = 'ro') => ids.map((id) => cumSeVede(notiune(id)!.titlu[limba]))

beforeEach(() => {
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  window.history.replaceState(null, '', '/')
  cereri = []
})

describe('foaia deschisă dintr-o etichetă', () => {
  it('spune că este o noțiune, are un singur drum înapoi, la pas, și primește focusul pe titlu', async () => {
    await deschide(['eliminare'])
    expect(cap()).toEqual(['noțiune', 'înapoi la tactul 4×'])
    expect(gazda.querySelector('aside')!.getAttribute('aria-label')).toBe('Eliminarea gaussiană')
    expect(inFata().querySelector('.foaie-din')).toBeNull()
    expect(document.activeElement).toBe(inFata().querySelector('h2'))
    expect(document.activeElement!.textContent).toBe('Eliminarea gaussiană')
    await apasa(gazda.querySelector('.foaie-inchide')!)
    expect(cereri).toEqual([['inchide']])
    // un nume care nu încape se taie, dar se poate citi întreg
    expect((gazda.querySelector('.foaie-inchide') as HTMLElement).title).toBe('înapoi la tactul 4')
    // eticheta este a paginii: la alt pas are alt număr, iar foaia rămâne deschisă
    await act(async () => peEticheta('înapoi la tactul 5'))
    expect(cap()).toEqual(['noțiune', 'înapoi la tactul 5×'])
  })

  it('are, în ordine, titlul, locul, textul, formula, exemplul, demonstrația, legăturile, sursa și greșelile', async () => {
    await deschide(['dvs'])
    const parti = [...inFata().querySelectorAll('h2, .foaie-loc, .foaie-text > *, .foaie-rand, .foaie-greseli')]
    expect(parti.map((p) => p.className || p.tagName)).toEqual(['H2', 'foaie-loc', 'P', 'formula', 'exemplu', 'practic demonstratie', 'foaie-rand', 'foaie-rand', 'foaie-rand', 'foaie-greseli'])
    expect(texte(inFata(), '.foaie-rand > span:first-child')).toEqual(['Se sprijină pe:', 'Duce la:', 'Sursa:'])
    expect(rand('Sursa')!.textContent).toBe(`Sursa: ${randSursa(notiune('dvs')!.sursa).ro}`)
  })

  it('un rând fără nimic de spus lipsește', async () => {
    await deschide(['culori'])
    expect(notiune('culori')!.sursa).toEqual([])
    expect(rand('Sursa')).toBeUndefined()
    for (const [titlu, lista] of [['Se sprijină pe', legaturi('culori').sprijina], ['Duce la', legaturi('culori').duceLa], ['Apare la algoritmii', legaturi('culori').algoritmi]] as const) expect(!!rand(titlu), titlu).toBe(lista.length > 0)
    expect(inFata().querySelector('details')).toBeNull()
  })

  it('duce la locul ei din capitol și la algoritmii la care apare', async () => {
    await deschide(['banda'])
    const loc = inFata().querySelector('.foaie-loc a')!
    expect(loc.textContent).toBe('Cursul I, Matrice cu zerouri în locuri știute\u00a0›')
    await apasa(loc)
    expect(texte(rand('Apare la algoritmii'), 'a')).toEqual(legaturi('banda').algoritmi)
    expect(legatura('Gb').title).toBe(algoritm('Gb')!.titlu.ro)
    await apasa(legatura('Gb'))
    expect(cereri).toEqual([['capitol', 'I', 'zerouri'], ['algoritm', 'Gb']])
  })

  it('numele rândului cu algoritmi este la singular când este unul singur', async () => {
    for (const limba of ['ro', 'en'] as const) {
      if (limba === 'en') inEngleza()
      for (const cati of [1, 2]) {
        const n = NOTIUNI.find((n) => legaturi(n.id).algoritmi.length === cati)!
        await deschide([n.id])
        const numele = { ro: ['Apare la algoritmul', 'Apare la algoritmii'], en: ['Appears in the algorithm', 'Appears in the algorithms'] }[limba]
        expect(texte(rand(numele[cati - 1]), 'a'), n.id).toEqual(legaturi(n.id).algoritmi)
        expect(rand(numele[2 - cati]), n.id).toBeUndefined()
      }
    }
  })

  it('fără pagina capitolului, locul se citește, dar nu se apasă', async () => {
    await deschide(['banda'], { onCapitol: undefined })
    const loc = inFata().querySelector('.foaie-loc')!
    expect([loc.textContent, loc.querySelector('a')]).toEqual(['Cursul I, Matrice cu zerouri în locuri știute', null])
  })

  it('acoperă fereastra doar pe ecran: tipărită, o foaie fixă s-ar repeta pe fiecare pagină, în locul algoritmului', () => {
    expect(STIL).toContain('position: fixed')
    expect(STIL.replace(/^@media screen [^]*?^\}/gm, '')).not.toContain('position: fixed')
  })
})

describe('butonul care închide foaia', () => {
  it('numește oprirea cu cuvântul din capul cardului ei, la fiecare nivel', () => {
    for (const [limba, din] of [['ro', ' din '], ['en', ' of ']] as const)
      for (const [oprirea, card] of [[OPRIREA.tact, CARD.tact], [OPRIREA.iteratie, CARD.iteratie], [OPRIREA.parte, CARD.parte], [OPRIREA.element, TEXTE.pasul]]) expect(oprirea[limba]).toBe(card[limba].split(din)[0])
    expect(formateaza('ro', INAPOI_LA.algoritm.ro, 'GPP', formateaza('ro', OPRIREA.tact.ro, 4))).toBe('înapoi la GPP, tactul 4')
  })
})

describe('foaia deschisă din altă noțiune', () => {
  it('are "înapoi" și numele celei din care s-a venit; la întoarcere, aceea este cum a fost lăsată, cu focusul pe legătura apăsată', async () => {
    await deschide(['eliminare'])
    await apasa(legatura('Matrice bandă'))
    expect(cap()).toEqual(['‹ înapoi', 'înapoi la tactul 4×'])
    expect(gazda.querySelector('aside')!.getAttribute('aria-label')).toBe('Matrice bandă')
    expect(inFata().querySelector('.foaie-din')!.textContent).toBe('Eliminarea gaussiană\u00a0›')
    expect(document.activeElement).toBe(inFata().querySelector('h2'))
    expect(document.activeElement!.textContent).toBe('Matrice bandă')

    await apasa(gazda.querySelector('.foaie-cap button')!)
    expect(cap()).toEqual(['noțiune', 'înapoi la tactul 4×'])
    expect(inFata().querySelector('h2')!.textContent).toBe('Eliminarea gaussiană')
    expect(document.activeElement).toBe(legatura('Matrice bandă'))

    await deschide(['dvs'])
    await apasa(rand('Duce la')!.querySelector('button')!)
    await apasa(legatura('Aproximarea de rang mic'))
    await apasa(gazda.querySelector('.foaie-cap button')!)
    expect(rand('Duce la')!.querySelector('button')!.getAttribute('aria-expanded')).toBe('true')
    expect(document.activeElement).toBe(legatura('Aproximarea de rang mic'))
  })

  it('numele de deasupra titlului întoarce și el doar o noțiune, din orice adâncime', async () => {
    await deschide(['flop', 'eliminare', 'banda'])
    expect(inFata().querySelector('.foaie-din')!.textContent).toBe('Eliminarea gaussiană\u00a0›')
    await apasa(inFata().querySelector('.foaie-din button')!)
    expect(inFata().querySelector('h2')!.textContent).toBe('Eliminarea gaussiană')
    expect(inFata().querySelector('.foaie-din')!.textContent).toBe(`${titluri(['flop'])[0]}\u00a0›`)
    await apasa(gazda.querySelector('.foaie-inchide')!)
    expect(cereri).toEqual([['inchide']])
  })

  it('altă noțiune cerută de pagină ia locul celei din față și primește focusul', async () => {
    await deschide(['eliminare'])
    await apasa(gazda.querySelector('.foaie-inchide')!)
    ;(gazda.querySelector('.foaie-inchide') as HTMLElement).focus()
    await act(async () => peDrum(['pivot']))
    expect(document.activeElement!.textContent).toBe(titluri(['pivot'])[0])
  })

  it('la fel când în foaie sunt deschise mai multe: legătura apăsată la prima nu mai este în pagină', async () => {
    await deschide(['eliminare'])
    await apasa(legatura('Matrice triunghiulară'))
    ;(gazda.querySelector('.foaie-inchide') as HTMLElement).focus()
    await act(async () => peDrum(['pivot']))
    expect(document.activeElement).toBe(inFata().querySelector('h2'))
  })

  it('la întoarcerea într-o noțiune din adresă, în care nu s-a apăsat nimic, focusul este pe titlul ei', async () => {
    for (const buton of ['.foaie-cap button', '.foaie-corp:not([hidden]) .foaie-din button']) {
      await deschide(['eliminare', 'banda'])
      await apasa(gazda.querySelector(buton)!)
      expect(document.activeElement, buton).toBe(inFata().querySelector('h2'))
      expect(document.activeElement!.textContent).toBe('Eliminarea gaussiană')
    }
  })

  it('o legătură apăsată cu Ctrl sau cu Shift rămâne a browserului: se deschide în altă filă sau fereastră, la adresa ei', async () => {
    await deschide(['eliminare'])
    const a = legatura('Sistem liniar')
    expect(a.getAttribute('href')).toBe('?notiune=sistem_liniar')
    const opriri: boolean[] = []
    const laSfarsit = (e: Event) => {
      opriri.push(e.defaultPrevented)
      e.preventDefault()
    }
    window.addEventListener('click', laSfarsit)
    for (const tasta of ['ctrlKey', 'shiftKey', 'metaKey']) await act(async () => void a.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, [tasta]: true })))
    expect(inFata().querySelector('h2')!.textContent).toBe('Eliminarea gaussiană')
    await apasa(a)
    expect(inFata().querySelector('h2')!.textContent).toBe('Sistem liniar')
    window.removeEventListener('click', laSfarsit)
    // apăsată simplu, nu încarcă pagina din nou
    expect(opriri).toEqual([false, false, false, true])
  })
})

describe('foaia deschisă peste altă pagină', () => {
  const pagina = { scurt: 'Greșelile', nume: 'Greșelile din materiale', onInapoi: () => void cereri.push(['pagina']) }

  it('are în cap drumul la pagina aceea și, separat, drumul la pas', async () => {
    await deschide(['factorizare'], { pagina, inapoiLa: 'înapoi la GPP, tactul 4' })
    expect(cap()).toEqual(['‹ Greșelile', 'înapoi la GPP, tactul 4×'])
    expect(inFata().querySelector('.foaie-din')!.textContent).toBe('Greșelile din materiale\u00a0›')
    await apasa(gazda.querySelector('.foaie-cap button')!)
    await apasa(inFata().querySelector('.foaie-din button')!)
    await apasa(gazda.querySelector('.foaie-inchide')!)
    expect(cereri).toEqual([['pagina'], ['pagina'], ['inchide']])
  })

  it('de la a doua noțiune, "înapoi" duce la prima, iar de acolo la pagină', async () => {
    await deschide(['factorizare'], { pagina })
    await apasa(legatura('Eliminarea gaussiană'))
    expect([cap()[0], inFata().querySelector('.foaie-din')!.textContent]).toEqual(['‹ înapoi', 'Factorizarea LU\u00a0›'])
    await apasa(gazda.querySelector('.foaie-cap button')!)
    expect([cap()[0], cereri]).toEqual(['‹ Greșelile', []])
  })
})

describe('demonstrația și greșelile', () => {
  it('pornesc pliate, cu numărul de pași și de greșeli', async () => {
    await deschide(['banda'])
    const [dem, gre] = [...inFata().querySelectorAll('details')]
    expect([dem.open, gre.open]).toEqual([false, false])
    expect(dem.querySelector('summary')!.textContent).toBe('Demonstrația')
    // numărul pașilor îl scrie stilul, după titlu
    expect(inFata().querySelector<HTMLElement>('.foaie-text')!.style.getPropertyValue('--pasi')).toBe(`"${notiune('banda')!.demonstratie!.length} pași"`)
    expect(gre.querySelector('summary')!.textContent).toBe(`Greșeli din materiale (${notiune('banda')!.greseli!.length})`)
  })

  it('desfăcute, au toți pașii și toate greșelile, fiecare cu locul ei, ce scrie sursa și ce este corect', async () => {
    for (const limba of ['ro', 'en'] as const) {
      if (limba === 'en') inEngleza()
      await deschide(['banda'])
      const { demonstratie, greseli } = notiune('banda')!
      expect(texte(inFata(), '.demonstratie p')).toEqual(demonstratie!.map((p) => cumSeVede(p.text[limba])))
      const intrari = [...inFata().querySelectorAll('.greseala')]
      expect(intrari.map((g) => g.querySelector('p')!.textContent)).toEqual(greseli!.map((g) => cumSeVede(loculAratat(g.loc)[limba])))
      expect(intrari.map((g) => texte(g, 'dt'))).toEqual(greseli!.map(() => [FOAIE.scrie[limba], FOAIE.corect[limba]]))
      expect(intrari.map((g) => texte(g, 'dd'))).toEqual(greseli!.map((g) => [cumSeVede(g.scrie[limba]), cumSeVede(g.corect[limba])]))
    }
  })

  it('titlul unui slide are indicii și exponenții la locul lor, ca textele', async () => {
    await deschide(['imagine_nucleu'])
    const titlu = [...inFata().querySelectorAll('.greseala > p')].find((p) => p.textContent!.includes('Matrice in R'))!
    expect([titlu.textContent, titlu.querySelector('sup')?.textContent]).toEqual(['Cursul II, "Matrice in Rm×n"', 'm×n'])
  })

  it('când sursa lasă ceva deoparte, eticheta este "Lipsește"', async () => {
    const banda = notiune('banda')!
    const aleEi = banda.greseli
    // o omisiune adevărată, de la un algoritm: nicio noțiune nu are una
    const omisiune = algoritm('RFG')!.fisa!.fataDeSursa.map((d) => d.greseala).find((g): g is Greseala => !!g && /lipsește/.test(g.scrie.ro))!
    banda.greseli = [omisiune, aleEi![0]]
    try {
      await deschide(['banda'])
      expect([...inFata().querySelectorAll('.greseala')].map((g) => texte(g, 'dt'))).toEqual([['Lipsește', 'Corect'], ['Scrie', 'Corect']])
      inEngleza()
      await deschide(['banda'])
      expect(texte(inFata(), '.greseala dt')).toEqual(['Missing', 'Correct', 'Written', 'Correct'])
    } finally {
      banda.greseli = aleEi
    }
  })
})

describe('regulile care țin pe toate noțiunile', () => {
  it('"Duce la" este întreagă până la treisprezece titluri; peste, arată primele douăsprezece și câte mai sunt', async () => {
    let taiate = 0
    for (const n of NOTIUNI) {
      const { duceLa } = legaturi(n.id)
      if (duceLa.length < 10) continue
      await deschide([n.id])
      const toate = titluri(duceLa)
      const buton = rand('Duce la')!.querySelector('button')
      if (duceLa.length <= 13) {
        expect([texte(rand('Duce la'), 'a'), buton], n.id).toEqual([toate, null])
        continue
      }
      taiate++
      expect(texte(rand('Duce la'), 'a'), n.id).toEqual(toate.slice(0, 12))
      expect([buton!.textContent, buton!.getAttribute('aria-expanded')], n.id).toEqual([`și încă ${toate.length - 12}`, 'false'])
      await apasa(buton!)
      expect(texte(rand('Duce la'), 'a'), n.id).toEqual(toate)
      expect([buton!.textContent, buton!.getAttribute('aria-expanded')], n.id).toEqual(['arată mai puține', 'true'])
      // butonul este acum după titlurile noi, deci focusul trece pe primul dintre ele
      expect(document.activeElement!.textContent, n.id).toBe(toate[12])
      ;(buton as HTMLElement).focus()
      await apasa(buton!)
      expect([texte(rand('Duce la'), 'a').length, document.activeElement], n.id).toEqual([12, buton])
    }
    expect(taiate).toBeGreaterThan(0)
  })

  it('butonul de la "Duce la" nu ascunde un singur titlu, în locul căruia ar sta', async () => {
    expect(legaturi('culori').duceLa).toEqual([])
    const altele = NOTIUNI.filter((n) => n.id !== 'culori').slice(0, 14)
    const cere = altele.map((n) => n.cere)
    const vazut: unknown[] = []
    try {
      for (const cate of [12, 13, 14]) {
        altele.forEach((n, k) => (n.cere = k < cate ? [...cere[k], 'culori'] : cere[k]))
        await deschide(['culori'])
        vazut.push([texte(rand('Duce la'), 'a').length, rand('Duce la')!.querySelector('button')?.textContent])
      }
    } finally {
      altele.forEach((n, k) => (n.cere = cere[k]))
    }
    expect(vazut).toEqual([[12, undefined], [13, undefined], [12, 'și încă 2']])
  })

  it('textul rămâne întreg, iar motivul este un paragraf al lui, în ambele limbi', async () => {
    for (const limba of ['ro', 'en'] as const) {
      if (limba === 'en') inEngleza()
      const motiv = { ro: 'Motivul: ', en: 'The reason: ' }[limba]
      for (const n of NOTIUNI.filter((n) => n.text[limba].includes(motiv) || n.id === 'eliminare')) {
        await deschide([n.id])
        const paragrafe = texte(inFata(), '.foaie-text > p:not(.exemplu)')
        expect(paragrafe.join(' '), n.id).toBe(cumSeVede(n.text[limba]))
        expect(paragrafe.map((p) => p!.startsWith(motiv)), n.id).toEqual(n.id === 'eliminare' ? [false] : [false, true])
      }
    }
  })

  // spațiul pe care îl dă stilul unui gol: al ultimei reguli care i se potrivește, pentru că ele merg de la general la particular
  const SPATII = [...STIL.matchAll(/^(\.foaie-notiune [^{]*\.gol)::before \{[^}]*word-spacing: ([\d.]+em)/gm)]
  // o formulă cum o scrie foaia: cutiile ei, de la cele mari la bucățile care nu se mai rup, și textul care se vede
  const cutii = (tex: string) => {
    const e = document.createElement('div')
    e.className = 'foaie-notiune'
    e.innerHTML = katex.renderToString(tex, { throwOnError: true, trust: true, strict: false, displayMode: true })
    const vazut = e.querySelector('.katex-html')!
    const parti = [...vazut.querySelectorAll('.parte')]
    // în ce se rupe întâi o parte cu o echivalență sau cu o implicație
    const membri = parti.filter((p) => /[⟺⟹]./.test(p.textContent!)).map((p) => [...p.children].filter((c) => c.matches('.parte')).map((c) => c.textContent!))
    return { vazut: vazut.textContent!, bucati: [...vazut.querySelectorAll('.bucata')].map((b) => b.textContent!), parti: parti.map((p) => p.textContent!), membri, goluri: [...vazut.querySelectorAll('.gol')].map((g) => SPATII.filter(([, regula]) => g.matches(regula)).at(-1)![2]) }
  }

  it('fiecare formulă rămâne LaTeX valid și întreagă, tăiată doar după un semn de relație sau între părțile ei', async () => {
    let bucati = 0
    for (const n of NOTIUNI) {
      const scrise = [n.formula, ...(n.demonstratie ?? []).map((p) => p.formula)].filter((f) => f !== undefined)
      if (!scrise.length) continue
      await deschide([n.id])
      const aratate = texte(inFata(), '.formula')
      expect(aratate.length, n.id).toBe(scrise.length)
      scrise.forEach((tex, k) => {
        const c = cutii(aratate[k]!)
        expect(c.vazut, `${n.id}: ${tex}`).toBe(cutii(tex).vazut)
        // toate bucățile la un loc sunt formula, deci nimic nu rămâne în afara lor
        expect(c.bucati.join(''), `${n.id}: ${tex}`).toBe(c.vazut)
        // un interval (1 : n) și o apartenență (x ∈ V) nu se rup
        for (const b of c.bucati.slice(0, -1)) expect(b.at(-1), `${n.id}: ${b}`).not.toMatch(/[∈+−([]/)
        // ⟺ și ⟹ leagă tot ce este de o parte și de alta a lor: se rupe la ele înainte de orice virgulă
        for (const m of c.membri.flatMap((m) => m.slice(0, -1))) expect(m, `${n.id}: ${m}`).toMatch(/[⟺⟹]$/)
        for (const b of c.bucati) expect(b, n.id).not.toMatch(/[⟺⟹]./)
        bucati += c.bucati.length
      })
    }
    expect(bucati).toBeGreaterThan(NOTIUNI.length)
  })

  it('o parte lată se rupe întâi la ⟺ și ⟹, apoi între egalitățile ei, iar o condiție rămâne cu ce urmează din ea', async () => {
    const parti = async (id: string) => {
      await deschide([id])
      return cutii(texte(inFata(), '.formula')[0]!).parti
    }
    expect(await parti('pseudoinversa_dvs')).toEqual(expect.arrayContaining(['AXA=A,', 'XAX=X,', '(AX)T=AX,', '(XA)T=XA']))
    expect(await parti('ordonare_dvs')).toEqual(expect.arrayContaining(['U(:,j)↔U(:,j+1),', 'V(:,j)↔V(:,j+1)']))
    expect(await parti('comutativitate_simetrice')).toEqual(expect.arrayContaining(['B=UΛB\u200bUT,']))
    // rupt la virgulă, rândul al doilea ar spune că UᵀU = I este echivalent cu (AB)ᵀ = AB, ceea ce nu este adevărat
    expect(await parti('comutativitate_simetrice')).toEqual(expect.arrayContaining(['AB=BA⟺', 'A=UΛA\u200bUT,B=UΛB\u200bUT,UTU=I⟺', '(AB)T=AB']))
    // un gol stă doar în locul unui spațiu tăiat, aici \\qquad și două virgule; după ⟺ spațiul îl pune KaTeX
    expect(cutii(texte(inFata(), '.formula')[0]!).goluri).toEqual(['1.6em', '0.35em', '0.35em'])
    // și este cât el: aici \\qquad, \\quad și o virgulă
    await deschide(['bloc_ireductibil_dvs'])
    expect(cutii(texte(inFata(), '.formula')[0]!).goluri).toEqual(['1.6em', '0.8em', '0.35em'])
    expect(await parti('matrice_rang1_dvs')).toEqual(expect.arrayContaining(['U1\u200bu=−σu\u200be1\u200b,', 'U1\u200bu=−σu\u200be1\u200b,V1\u200bv=−σv\u200be1\u200b⟹']))
    expect(await parti('inegalitate_matrice')).toEqual(expect.arrayContaining(['λmax\u200b(D−1A)≤1']))
    // \\quad desparte ce este în aceeași parte, \\qquad părțile: "A = VΣVᵀ" ține de A = Aᵀ ⪰ 0
    expect(await parti('simetrica_dvs')).toEqual(expect.arrayContaining(['A=AT⪰0:σi\u200b=λi\u200b,A=VΣVT']))
  })

  it('se deschide la oricare noțiune, în ambele limbi', async () => {
    for (const limba of ['ro', 'en'] as const) {
      if (limba === 'en') inEngleza()
      for (const n of NOTIUNI) {
        await deschide([n.id])
        const { curs, sectiune } = legaturi(n.id).loc
        expect([inFata().querySelector('h2')!.textContent, inFata().querySelector('.foaie-loc')!.textContent], n.id).toEqual([titluri([n.id], limba)[0], `${{ ro: 'Cursul', en: 'Course' }[limba]} ${curs}, ${sectiune.titlu[limba]}\u00a0›`])
        expect(texte(rand(FOAIE.sprijina[limba]), 'a'), n.id).toEqual(titluri(n.cere, limba))
      }
    }
  })

  it('formulele nu se desenează din nou când pagina se schimbă sub foaie', async () => {
    await deschide(['eliminare', 'banda'])
    const dinainte = desenate
    expect(dinainte).toBeGreaterThan(0)
    await act(async () => peEticheta('înapoi la tactul 5'))
    expect(cap()[1]).toBe('înapoi la tactul 5×')
    expect(desenate).toBe(dinainte)
  })
})

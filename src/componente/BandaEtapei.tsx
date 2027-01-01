// Banda etapei, din cardul de pași: a câta etapă este și ce linii are, formula ei, noțiunile și propoziția, toate din
// fișa algoritmului. Formula se vede mereu întreagă. Ce nu încape din rest se strânge și se desface la cerere, peste
// corpul cardului, care rămâne pe loc.
import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode, type Ref } from 'react'
import { formulaEtapei } from '../asezareCard'
import type { Etapa } from '../biblioteca/fisa'
import type { Limba } from '../motor/mesaje'
import { notiune } from '../notiuni'
import { useTexte } from '../texte/_comun'
import { BANDA } from '../texte/banda'
import type { EtapaPlan } from './CardTact'
import { Formula, taie } from './Formula'
import { Scris } from './Scris'
import './BandaEtapei.css'

// O etapă, ca în planul de la tactul 0, cu propoziția ei.
export interface EtapaBanda extends EtapaPlan {
  text: string
}

export const etapeBanda = (etape: Etapa[], limba: Limba): EtapaBanda[] =>
  etape.map(({ linii, tex, text, notiuni = [] }) => ({ linii, tex, text: text[limba], notiuni: notiuni.map((id) => ({ id, nume: notiune(id)?.titlu[limba] ?? id })) }))

// Formula se rupe doar între relație și condițiile ei, adică la \quad.
const bucatiEtapa = (tex: string): string[] => (tex ? taie(tex.replace(/\\q?quad\b/g, ' $&'), /\s*\\q?quad\b\s*/).bucati.map(formulaEtapei) : [])
// Propoziția până la primul ";"; cel dintre liniile unei matrice, [2 1; 5 7], nu o taie.
const primaParte = (text: string): string => taie(text, /;/).bucati[0]

// ---------------------------------------------------------------- ce încape

// Mărimile din BandaEtapei.css, în pixeli la litera obișnuită: un rând, unul al propoziției de mai multe rânduri, spațiul
// de sus și de jos, și spațiile dintre bucățile unui rând.
const RAND = 24
const RAND_TEXT = 20
const SUS_JOS = 10
const SPATIU = { formula: 14, bucati: 18, eticheta: 6, buton: 10 }
// sub atât, o formulă micșorată nu se mai citește; una care nu încape nici așa se derulează pe rândul ei
const SCARA_MINIMA = 0.7

// Mărimile bucăților unei etape, în pixeli, fiecare pe un singur rând, fără propoziție, care se măsoară pe lățimea benzii.
export interface Masuri {
  pozitie: number
  formula: { latime: number; inaltime: number }[]
  etichete: number[]
  // înălțimea propoziției întregi și a părții de până la primul ";"
  intreaga: number
  prima: number
}

export interface AsezareEtapa {
  // formula stă pe rândul poziției; altfel, pe rândurile ei, fiecare cu numerele bucăților lui
  alaturi: boolean
  randuri: number[][]
  // cu cât se micșorează formula
  scara: number
  // câte noțiuni se văd; celelalte sunt în spatele lui "+1"
  etichete: number
  taiata: boolean
  // este ceva de desfăcut
  pliata: boolean
  inaltime: number
}

// Ce se schimbă întâi când nu încape: formula trece pe rândul ei, apoi se rupe înaintea condițiilor, apoi se micșorează;
// a doua noțiune devine "+1"; propoziția se taie la primul ";". `plus` și `buton`: lățimea lui "+1" și a lui "mai mult".
// `loc`: lățimea unui rând. `unitate`: de câte ori este mai mare litera paginii decât cea obișnuită.
export function aseazaEtapa(m: Masuri, { plus, buton, loc, unitate = 1 }: { plus: number; buton: number; loc: number; unitate?: number }): AsezareEtapa {
  const sp = (x: keyof typeof SPATIU) => SPATIU[x] * unitate
  // un pixel de rezervă, pentru rotunjiri
  const incape = (lat: number) => lat <= loc - 1
  // propoziția are mai mult de un rând, iar tăiată are mai puține
  const taiata = m.intreaga > 1.5 * RAND_TEXT * unitate && m.prima < m.intreaga
  const lat = (bucati: number[], spatiu: number) => bucati.reduce((s, x) => s + x + spatiu, -spatiu)

  const toate = m.etichete.length
  // rândul poziției, cu `cate` noțiuni la dreapta; poziția și noțiunile au între ele cel puțin spațiul dinaintea formulei
  const primul = (cate: number) => {
    const etichete = [...m.etichete.slice(0, cate), ...(cate < toate ? [plus] : [])]
    const dreapta = [...(etichete.length ? [lat(etichete, sp('eticheta'))] : []), ...(taiata || cate < toate ? [buton] : [])]
    return m.pozitie + (dreapta.length ? sp('formula') + lat(dreapta, sp('buton')) : 0)
  }
  const late = m.formula.map((b) => b.latime)
  const alaturi = incape(primul(toate) + sp('formula') + lat(late, sp('bucati')))
  const incap = incape(primul(toate))
  const etichete = incap ? toate : Math.min(toate, 1)

  const scara = alaturi ? 1 : Math.max(SCARA_MINIMA, Math.min(1, ...late.map((l) => Math.floor((1000 * (loc - 1)) / l) / 1000)))
  const randuri: number[][] = []
  if (!alaturi)
    late.forEach((_, k) => {
      const ultimul = randuri.at(-1)
      if (ultimul && incape(lat([...ultimul, k].map((i) => late[i] * scara), sp('bucati')))) ultimul.push(k)
      else randuri.push([k])
    })
  const inalt = (k: number[]) => Math.max(RAND * unitate, ...k.map((i) => m.formula[i].inaltime * scara))
  const text = taiata ? m.prima : m.intreaga
  const inaltime = Math.round(SUS_JOS * unitate + (alaturi ? inalt(late.map((_, k) => k)) : RAND * unitate + randuri.reduce((s, r) => s + inalt(r), 0)) + Math.max(RAND_TEXT * unitate, text) + (RAND - RAND_TEXT) * unitate)
  return { alaturi, randuri, scara, etichete, taiata, pliata: taiata || !incap, inaltime }
}

// ---------------------------------------------------------------- măsurarea

export interface AsezareBanda {
  etape: AsezareEtapa[]
  // una pe toată rularea, a etapei celei mai înalte, ca numerele de sub bandă să rămână pe loc
  inaltime: number
}

interface Masurate {
  etape: Masuri[]
  plus: number
  buton: number
  unitate: number
}

// Înainte de prima măsurare, și unde pagina nu se desenează, banda se scrie întreagă.
const nemasurate = (etape: EtapaBanda[]): Masurate => ({
  etape: etape.map((e) => ({ pozitie: 0, formula: bucatiEtapa(e.tex).map(() => ({ latime: 0, inaltime: 0 })), etichete: e.notiuni.map(() => 0), intreaga: 0, prima: 0 })),
  plus: 0,
  buton: 0,
  unitate: 1,
})

function masoara(strat: HTMLElement): Masurate {
  const marimi = (el: Element, sel: string) => [...el.querySelectorAll(sel)].map((x) => x.getBoundingClientRect())
  const [plus, buton] = marimi(strat, '.banda-capete > *').map((r) => r.width)
  return {
    etape: [...strat.querySelectorAll('.banda-etapa')].map((e) => {
      const [intreaga, prima] = marimi(e, 'p').map((r) => r.height)
      return {
        pozitie: marimi(e, '.banda-pozitie')[0].width,
        formula: marimi(e, '.formula-mica').map((r) => ({ latime: r.width, inaltime: r.height })),
        etichete: marimi(e, '.card-notiune').map((r) => r.width),
        intreaga,
        prima,
      }
    }),
    plus,
    buton,
    unitate: (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16) / 16,
  }
}

// Așezarea benzii pe o lățime a cardului: ce se strânge la fiecare etapă și înălțimea comună. `masura` este un strat
// nevăzut, cu bucățile tuturor etapelor la mărimea lor; pagina îl pune lângă card cât este algoritmul în față, ca
// înălțimea să fie știută și la opririle fără bandă.
export function useBanda(etape: EtapaBanda[], latime: number): { asezare: AsezareBanda; masura: ReactNode } {
  const strat = useRef<HTMLDivElement>(null)
  // aceeași listă cât timp are aceleași etape, chiar dacă pagina o face din nou la fiecare desenare
  const cheie = JSON.stringify(etape)
  const lista = useMemo(() => etape, [cheie])
  const [masurate, setMasurate] = useState<{ lista: EtapaBanda[]; latime: number; date: Masurate } | null>(null)
  useLayoutEffect(() => {
    const citeste = () => {
      const date = masoara(strat.current!)
      setMasurate((v) => (v?.lista === lista && v.latime === latime && JSON.stringify(v.date) === JSON.stringify(date) ? v : { lista, latime, date }))
    }
    citeste()
    if (typeof ResizeObserver === 'undefined') return
    // fonturile se încarcă după prima desenare, iar modul de prezentare mărește litera
    const o = new ResizeObserver(citeste)
    o.observe(strat.current!)
    return () => o.disconnect()
  }, [lista, latime])

  const asezare = useMemo((): AsezareBanda => {
    const { etape: m, ...restul } = masurate?.lista === lista && masurate.latime === latime ? masurate.date : nemasurate(lista)
    const asezate = m.map((e) => aseazaEtapa(e, { ...restul, loc: latime - 6 - 28 * restul.unitate }))
    return { etape: asezate, inaltime: Math.max(0, ...asezate.map((a) => a.inaltime)) }
  }, [lista, latime, masurate])
  const masura = useMemo(() => <Masura etape={lista} latime={latime} strat={strat} />, [lista, latime])
  return { asezare, masura }
}

function Masura({ etape, latime, strat }: { etape: EtapaBanda[]; latime: number; strat: Ref<HTMLDivElement> }) {
  const x = useTexte(BANDA)
  return (
    <div className="banda-masura" aria-hidden="true">
      <div ref={strat} style={{ '--card': `${latime}px` } as CSSProperties}>
        {etape.map((e, k) => (
          <div key={k} className="banda-etapa">
            <Pozitie etapa={e} nr={k} din={etape.length} />
            {bucatiEtapa(e.tex).map((b, i) => (
              <Formula key={i} tex={b} inline />
            ))}
            {e.notiuni.map((n) => (
              <span key={n.id} className="card-notiune">
                <Scris text={n.nume} />
              </span>
            ))}
            {[e.text, primaParte(e.text)].map((t, i) => (
              <p key={i}>
                <Scris text={t} />
              </p>
            ))}
          </div>
        ))}
        <div className="banda-capete">
          <span className="card-notiune">+1</span>
          <span className="banda-buton">
            <Unghi /> {x('maiMult')}
          </span>
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- banda

function Pozitie({ etapa: { linii: [de, la] }, nr, din }: { etapa: EtapaBanda; nr: number; din: number }) {
  const x = useTexte(BANDA)
  return (
    <span className="banda-pozitie">
      {x('etapa', nr + 1, din)}, {de === la ? x('linia', de) : x('liniile', de, la)}
    </span>
  )
}

const Unghi = () => (
  <svg viewBox="0 0 8 8" aria-hidden="true">
    <path d="M2 .5 6 4 2 7.5" />
  </svg>
)

export interface PropsBanda {
  etape: EtapaBanda[]
  // indicele etapei în care este oprirea
  nr: number
  // cea dată de `useBanda`
  asezare: AsezareBanda
  // a câta oprire este: la alta, banda desfăcută se strânge, ca numerele de sub ea să se vadă
  oprire: number
  onNotiune: (id: string) => void
}

export function BandaEtapei({ etape, nr, asezare, oprire, onNotiune }: PropsBanda) {
  const x = useTexte(BANDA)
  const { tex, text, notiuni } = etape[nr]
  // cu toată lista, fiindcă etapele a doi algoritmi pot avea același text
  const aici = `${oprire} ${nr} ${JSON.stringify(etape)}`
  const [deschisaLa, setDeschisaLa] = useState<string | null>(null)
  const butonul = useRef<HTMLButtonElement>(null)
  if (deschisaLa !== null && deschisaLa !== aici) setDeschisaLa(null)
  const a = asezare.etape[nr]
  const desfacuta = a.pliata && deschisaLa === aici
  const bucati = bucatiEtapa(tex)
  const ascunse = notiuni.slice(a.etichete)

  const laEsc = (e: KeyboardEvent) => {
    if (e.key !== 'Escape' || !desfacuta) return
    // tasta nu mai închide și altceva în pagină
    e.stopPropagation()
    setDeschisaLa(null)
    // o noțiune care dispare nu ia cu ea și locul tastaturii
    butonul.current!.focus()
  }
  // "+1" dispare când banda se desface, iar Esc se ascultă doar din ea: tastatura trece pe "mai puțin"
  const laPlus = () => {
    setDeschisaLa(aici)
    butonul.current!.focus()
  }

  const formula = (rand: number[]) =>
    rand.map((k) => <Formula key={k} tex={k === rand.at(-1) && k < bucati.length - 1 ? bucati[k].replace(/,$/, '') : bucati[k]} inline />)
  const eticheta = (n: EtapaBanda['notiuni'][number]) => (
    <button key={n.id} type="button" className="card-notiune" onClick={() => onNotiune(n.id)}>
      <Scris text={n.nume} />
    </button>
  )
  const scris = x(desfacuta ? 'maiPutin' : 'maiMult')
  const buton = (
    <>
      <Unghi /> {scris}
    </>
  )
  return (
    <div className="banda" style={{ height: asezare.inaltime - 1 }}>
      <div className={`banda-strat${desfacuta ? ' desfacuta' : ''}`} onKeyDown={laEsc}>
        <div className="banda-rand">
          <Pozitie etapa={etape[nr]} nr={nr} din={etape.length} />
          {a.alaturi && bucati.length > 0 && <span className="banda-formula">{formula(bucati.map((_, k) => k))}</span>}
          {(notiuni.length > 0 || a.pliata) && (
            <span className="banda-dreapta">
              {notiuni.length > 0 && (
                <span className="banda-etichete">
                  {notiuni.slice(0, a.etichete).map(eticheta)}
                  {!desfacuta && ascunse.length > 0 && (
                    // pentru maus, același lucru cu "mai mult"; starea îl deosebește de butonul unei noțiuni
                    <button type="button" className="card-notiune banda-plus" tabIndex={-1} aria-expanded={false} aria-label={`+${ascunse.length}: ${ascunse.map((n) => n.nume).join(', ')}`} onClick={laPlus}>
                      +{ascunse.length}
                    </button>
                  )}
                </span>
              )}
              {a.pliata && (
                <button ref={butonul} type="button" className="banda-buton" aria-label={x('despre', scris, nr + 1)} aria-expanded={desfacuta} onClick={() => setDeschisaLa(desfacuta ? null : aici)}>
                  {buton}
                </button>
              )}
            </span>
          )}
        </div>
        {desfacuta &&
          ascunse.map((n) => (
            <div key={n.id} className="banda-rand">
              <span className="banda-dreapta">
                <span className="banda-etichete">{eticheta(n)}</span>
                {/* locul butonului, ca etichetele să se termine una sub alta */}
                <span className="banda-buton loc" aria-hidden="true">
                  {buton}
                </span>
              </span>
            </div>
          ))}
        {a.randuri.map((r, k) => (
          <div key={k} className="banda-rand banda-formula" style={{ '--scara': a.scara } as CSSProperties}>
            {formula(r)}
          </div>
        ))}
        <p>
          <Scris text={a.taiata && !desfacuta ? primaParte(text) : text} />
        </p>
      </div>
    </div>
  )
}

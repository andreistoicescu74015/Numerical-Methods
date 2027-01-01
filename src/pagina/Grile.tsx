import { useEffect, useRef, type ReactNode, type UIEvent } from 'react'
import { Formula } from '../componente/Formula'
import { Grila, latimeGrila } from '../componente/Grila'
import { Lentile } from '../componente/Lentile'
import { Scris } from '../componente/Scris'
import { latimiTablou, type Margini } from '../margini'
import { PRIORITATE, stareLa } from '../motor/interpretor'
import { vectorDin, type Tablou, type Vector } from '../motor/valori'
import { oprireaLa, stareInitiala } from '../niveluri'
import { usePreferinte } from '../preferinte'
import { stratMarimi, type Strat } from '../straturi'
import { stratStructura, type FilmStructura } from '../structura'
import type { Vedere as MatriceDinFormula } from '../vederi'
import { SPATIU_ECUATIE, asazaFormula, asazaRularea } from './asezare'
import { celeMaiLungi, type Derivate } from './deriva'
import type { Parcurs } from './parcurs'
import type { RulareCurenta } from './problema'
import type { Vedere } from './vedere'

interface Props {
  rulare: RulareCurenta | null
  parcurs: Parcurs
  vedere: Vedere
  d: Derivate | null
  // matricele din formula algoritmului (L, U, Q, R...) la pasul curent
  dinFormula: MatriceDinFormula[]
  // zerourile rulării, oprire cu oprire; doar în poziția Structură
  film: FilmStructura | null
  // cel mai lung text din fiecare coloană a lor, pe toată rularea
  latimiFormula: Map<string, number[]> | null
  // lățimea scenei, în rem
  latime: number
  // fără animații la grile mari
  animat: boolean
}

// cât țin comutatoarele, unul sub altul, în rem
const COMUTATOARE = { ro: 11.65, en: 13.65 }

// Spune stilului cât s-a derulat cutia, ca numerele liniilor și numele indicilor să stea pe loc la stânga (index.css).
const tineNumele = (cutie: HTMLElement) => cutie.style.setProperty('--derulat', `${cutie.scrollLeft}px`)

// Tablourile rulării, așezate ca ecuație când algoritmul rezolvă un sistem, iar sub ele matricele din formulă.
export function Grile({ rulare, parcurs, vedere, d, dinFormula, latimiFormula, film, latime, animat }: Props) {
  const { t, limba, tema } = usePreferinte()
  const { k, ascuns, viteza } = parcurs
  const durata = Math.min(0.35, 0.6 / viteza)
  const pas = d?.pas
  const sistem = d?.sistem
  const inSistem = (nume: string) => !!sistem && (nume === sistem.A || nume === sistem.x || nume === sistem.b)
  const esteIntrare = (nume: string) => !!rulare?.din.definitii.some((x) => x.nume.trim() === nume)

  // celulele pasului curent și pivotul pasului k, în ordinea în care un rol îl acoperă pe altul în grilă: pivotul
  // rămâne pivot și când pasul îl citește, dar nu și când se scrie în celula lui (interschimbarea)
  const celule = [...(pas?.celule ?? []), ...(pas?.pivot ?? [])].sort((a, b) => PRIORITATE[a.rol] - PRIORITATE[b.rol])
  // Necunoscuta pe care o rulare oprită nu a mai creat-o nu are margini; locul numelor de deasupra este la fel la toate
  // tablourile, ca primele lor linii să fie la aceeași înălțime.
  const deasupra = Math.max(0, ...[...(d?.margini.values() ?? [])].map((m) => m.loc.coloane))
  const margini = (nume: string): Margini => d?.margini.get(nume) ?? { linii: [], coloane: [], loc: { linii: [], coloane: deasupra } }
  // Fondul mărimilor se socotește față de cel mai mare element al tabloului: cât rezultatul pasului este ascuns, cel de
  // dinaintea lui, altfel culorile celorlalte celule l-ar trăda.
  const inainte = vedere.lentila === 'marimi' && ascuns && rulare ? (k > 0 ? stareLa(rulare.rez, k - 1) : stareInitiala(rulare.rez)) : null
  const straturi = (nume: string, tablou: Tablou): Strat[] => {
    if (film && d) {
      const s = film.la(d.opriri.element[oprireaLa(d.opriri.element, k)], nume)
      return s ? [stratStructura(s)] : []
    }
    if (vedere.lentila !== 'marimi') return []
    const x = inainte ? inainte[nume] : tablou
    // un tablou făcut chiar de pasul ascuns nu are cu ce se măsura
    return x?.tip === tablou.tip && x.n === tablou.n && x.d.length === tablou.d.length ? [stratMarimi(x, tema)] : []
  }
  const asezare = asazaRularea(new Map([...(d?.latimi ?? [])].map(([nume, latimi]) => [nume, { latimi, loc: margini(nume).loc }])), d?.sistemulRularii ?? null, COMUTATOARE[limba], latime)
  // În cutia derulată se aduce în vedere celula pe care o scrie pasul, altfel cea pe care o citește: la dreapta numerelor
  // liniilor, care acoperă celulele trecute pe sub ele.
  const cutie = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const c = cutie.current
    if (!c) return
    tineNumele(c)
    const celula = c.querySelector('.rol-scris') ?? c.querySelector('.rol-citit')
    if (!celula) return
    const [a, b, numar] = [celula, c, c.querySelector('[role="rowheader"]')!].map((e) => e.getBoundingClientRect())
    if (a.right > b.right) c.scrollLeft += a.right - b.right
    else if (a.left < numar.right) c.scrollLeft -= numar.right - a.left
  }, [k, rulare, asezare.derulata, latime])
  const grila = (nume: string, tablou: Tablou, necalculate?: ReadonlySet<string>): ReactNode => (
    <div
      key={nume}
      {...(nume === asezare.derulata
        ? { ref: cutie, className: 'cutie-grila derulata', onScroll: (e: UIEvent<HTMLDivElement>) => tineNumele(e.currentTarget) }
        : { className: 'cutie-grila' })}
    >
      <Grila
        nume={nume}
        tablou={tablou}
        celule={celule}
        gata={d?.gata.get(nume)}
        mult={d?.pastrate.get(nume)}
        householder={d?.householder.get(nume)}
        zerouri={d?.zerouri?.get(nume)}
        latimi={d?.latimi.get(nume)}
        margini={margini(nume)}
        // la numere, o astfel de celulă își arată 0 din tablou; semnul zero ar spune că acolo este un zero al matricei
        necalculate={necalculate ?? (film ? d?.necalculate.get(nume) : undefined)}
        straturi={straturi(nume, tablou)}
        ecuatie={inSistem(nume) ? d?.ecuatie?.linie : undefined}
        pasIdx={k}
        fel={pas?.fel}
        intrebare={ascuns}
        durata={durata}
        animat={animat}
        compacta={asezare.compacta}
      />
    </div>
  )
  // necunoscuta nu există încă (S_G o creează cu x ← b): locul ei în ecuație, cu toate celulele goale
  const goala = (nume: string, n: number) => grila(nume, vectorDin(Array<number>(n).fill(0)), new Set(Array.from({ length: n }, (_, i) => `${i + 1}:1`)))
  const tablouri = d?.tablouri ?? []
  const grilele = (care: (nume: string) => boolean) => tablouri.filter(([nume]) => care(nume)).map(([nume, tablou]) => grila(nume, tablou))

  // Matricea permutărilor stă după factorii L și U: ea spune cel mai puțin, iar ultima trece prima sub marginea scenei.
  const cuFactori = dinFormula.some((v) => v.nume === 'L')
  const formula = cuFactori ? [...dinFormula].sort((a, b) => Number(a.nume === 'P') - Number(b.nume === 'P')) : dinFormula
  // cu coloanele de pe toată rularea: u de la QR primește câte una la fiecare pas k
  const latimile = (v: MatriceDinFormula) => celeMaiLungi(latimiTablou(v.tablou), latimiFormula?.get(v.nume) ?? [])
  const asezareF = asazaFormula([...(latimiFormula?.values() ?? [])].map((latimi) => ({ latimi })), latime)
  // "B = D⁻¹N" lângă numele B: numele se scrie o singură dată
  const faraNume = ({ nume, text }: MatriceDinFormula) => (text[limba].startsWith(`${nume} =`) ? text[limba].slice(nume.length + 1) : text[limba])
  const explicatii = (
    <div className={`explicatii ${asezareF.texte}`}>
      {formula.map((v) => (
        <p key={v.nume} className="explicatie">
          <b>
            <Scris text={v.nume} />
          </b>{' '}
          <Scris text={faraNume(v)} />
        </p>
      ))}
    </div>
  )

  return (
    <>
      <div className={`grilele-rularii${asezare.alaturi ? ' alaturi' : ''}`}>
        <div className="comutatoare">
          <Lentile lentila={vedere.lentila} onLentila={vedere.setLentila} />
          {/* și înainte ca matricele să apară: comutatoarele nu își schimbă locul pe parcurs */}
          {!!latimiFormula?.size && (
            <label className="bifa" title={t('vederiAjutor')}>
              <input type="checkbox" checked={vedere.cuVederi} onChange={(e) => vedere.setCuVederi(e.target.checked)} />
              {t('vederiArata')}
            </label>
          )}
        </div>
        <div className={`grile${asezare.derulata ? ' pe-un-rand' : ''}${d?.sistemulRularii?.tex && !asezare.randuri ? ' cu-titlu' : ''}`} style={{ columnGap: `${asezare.spatiu}rem` }}>
          {d && sistem ? (
            <>
              {grilele((nume) => !inSistem(nume) && esteIntrare(nume))}
              <div className="ecuatie" role="group" aria-label={t('ecuatieGrup', `${sistem.A} ${sistem.x} = ${sistem.b}`)}>
                {sistem.tex && (
                  <div className="titlu-ecuatie">
                    <Formula tex={sistem.tex} inline />
                  </div>
                )}
                <div className="rand-ecuatie" style={{ columnGap: `${Math.min(SPATIU_ECUATIE, asezare.spatiu)}rem` }}>
                  {grila(sistem.A, d.stare[sistem.A])}
                  <span className="op" aria-hidden="true">
                    ·
                  </span>
                  {d.stare[sistem.x] ? grila(sistem.x, d.stare[sistem.x]) : goala(sistem.x, (d.stare[sistem.b] as Vector).n)}
                  <span className="op" aria-hidden="true">
                    =
                  </span>
                  {grila(sistem.b, d.stare[sistem.b])}
                </div>
              </div>
              {grilele((nume) => !inSistem(nume) && !esteIntrare(nume))}
            </>
          ) : (
            grilele(() => true)
          )}
        </div>
      </div>
      {vedere.cuVederi && formula.length > 0 && (
        <>
          <div className="grile vederi-grile" style={{ columnGap: `${asezareF.spatiu}rem` }}>
            {formula.map((v, nr) => (
              // locul coloanelor care vin abia pe parcurs: cele de la dreapta ei nu se mută când apar
              <div key={v.nume} className="vedere" style={{ minWidth: `${latimeGrila(latimile(v), undefined, asezareF.compacta).toFixed(3)}rem` }}>
                <Grila
                  nume={v.nume}
                  tablou={v.tablou}
                  celule={[]}
                  necalculate={v.necalculate}
                  latimi={latimile(v)}
                  // filmul are doar tablourile rulării, deci în poziția Structură o matrice din formulă își păstrează numerele
                  straturi={vedere.lentila === 'marimi' ? [stratMarimi(v.tablou, tema)] : []}
                  pasIdx={k}
                  intrebare={false}
                  durata={0}
                  animat={false}
                  compacta={asezareF.compacta}
                />
                {asezareF.texte === 'sub' && (
                  // mai lat decât grila cu jumătate din spațiul de lângă ea, în afară de ultima, care stă la marginea scenei
                  <p className="explicatie" style={{ minWidth: nr === formula.length - 1 ? '100%' : `calc(100% + ${(asezareF.spatiu / 2).toFixed(2)}rem)` }}>
                    <Scris text={v.text[limba]} />
                  </p>
                )}
              </div>
            ))}
            {asezareF.texte === 'dreapta' && explicatii}
          </div>
          {asezareF.texte === 'jos' && explicatii}
        </>
      )}
    </>
  )
}

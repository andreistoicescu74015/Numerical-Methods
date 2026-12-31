// Cardul de pași: rama lui, comună celor trei niveluri, și conținutul de la nivelurile tact și iterație. Tactul
// arată operația cursului pe matrice, cu numere; iterația, câte un rând pe etapă, cu ce a schimbat ea; oprirea de
// la început, planul etapelor.
import { useState, type CSSProperties, type ReactNode } from 'react'
import { BANDA, CAP, formulaEtapei, LINIE, MARGINE, scrieValori, texRand, type RandAsezat, type RandPlan } from '../asezareCard'
import type { Card, CardIteratie as DateIteratie, MatriceEtapa, PozitieIteratie, RandCard, Schimb, Schimbare } from '../bloc'
import { nrFlopi } from '../i18n'
import { fmt } from '../motor/latex'
import { usePreferinte } from '../preferinte'
import { useTexte } from '../texte/_comun'
import { CARD } from '../texte/cardTact'
import { Formula } from './Formula'
import './CardTact.css'

// ---------------------------------------------------------------- rama

export interface PropsRama {
  // "tactul 4 din 8"; `nota` stă în locul flopilor, la oprirea de la început
  titlu: string
  flopi?: { aici: number; total: number }
  nota?: string
  // comutatorul din capătul capului: Parcurgere și Exercițiu la nivelul element
  dreapta?: ReactNode
  // banda etapei; lipsește la iterație și la început
  banda?: ReactNode
  // înălțimea comună a cardurilor rulării, în pixeli; conținutul mai înalt o crește, nu este tăiat
  inaltime?: number
  // în timpul redării cititorul de ecran nu este întrerupt la fiecare oprire
  redare?: boolean
  // conținutul stă pe fondul benzii, ca la iterație
  peBanda?: boolean
  children?: ReactNode
}

// Banda nu este în regiunea citită la fiecare schimbare: propoziția etapei s-ar relua la fiecare pas.
export function RamaCard({ titlu, flopi, nota, dreapta, banda, inaltime, redare = false, peBanda = false, children }: PropsRama) {
  const { limba } = usePreferinte()
  const x = useTexte(CARD)
  const citit = { 'aria-live': redare ? 'off' : 'polite', 'aria-atomic': true } as const
  return (
    <div className="card-tact" style={{ minHeight: inaltime }}>
      <div className="card-cap">
        <p {...citit}>
          <strong>{titlu}</strong>
          {nota && <span> · {nota}</span>}
          {flopi && (
            <>
              <span> · {x('aici', nrFlopi(limba, flopi.aici))}</span>
              <span> · {x('panaAcum', String(flopi.total))}</span>
            </>
          )}
        </p>
        {dreapta}
      </div>
      {banda && <div className="card-banda">{banda}</div>}
      <div className={`card-corp${peBanda ? ' pe-banda' : ''}`} {...citit}>
        {children}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- tactul

type T = ReturnType<typeof useTexte<typeof CARD>>

function textSchimb(x: T, { pe, unu, doi, de }: Schimb): string {
  if (de === undefined) return unu === doi ? x('elementPeLoc', unu) : x('elementeSchimbate', unu, doi)
  if (unu === doi) return x(pe === 'linii' ? 'liniePeLoc' : 'coloanaPeLoc', unu)
  return x(pe === 'linii' ? 'liniiSchimbate' : 'coloaneSchimbate', unu, doi)
}

function Rand({ rand, asezat }: { rand: RandCard; asezat: RandAsezat }) {
  const x = useTexte(CARD)
  const { schimb, element } = rand
  const cuvinte = { inainte: x('inainte'), dupa: x('dupa'), gol: x('produsGol') }
  const mutat = !schimb || schimb.unu !== schimb.doi
  return (
    <>
      {schimb && (schimb.de !== undefined || !mutat) && <span className="card-fraza">{textSchimb(x, schimb)}</span>}
      {mutat && (
        <span className="card-rand">
          <Formula inline tex={texRand(rand, asezat.forma, cuvinte)} />
        </span>
      )}
      {asezat.element && element && (
        <span className="card-rand element">
          <span className="card-eticheta">{x('element', [element.i, element.j].filter((k) => k !== undefined).join(', '))}</span>
          <Formula inline tex={texRand(element, asezat.element, cuvinte)} />
        </span>
      )}
    </>
  )
}

// Matricea etapei, cu litera micșorată cât să încapă în corpul cardului; pozițiile fără valoare rămân goale.
function Matricea({ matrice: { nume, vedere, tablou, necalculate }, loc, numar }: { matrice: MatriceEtapa; loc: number; numar: (v: number) => string }) {
  const { limba } = usePreferinte()
  const n = tablou.tip === 'matrice' ? tablou.n : 1
  const linii = Array.from({ length: tablou.d.length / n }, (_, i) =>
    tablou.d
      .slice(i * n, (i + 1) * n)
      .map((v, j) => (necalculate.has(`${i + 1}:${j + 1}`) ? '' : numar(v)))
      .join(' & '),
  )
  const scara = Math.min(1, loc / (linii.length * LINIE))
  return (
    <div className="card-matrice" style={{ '--scara': scara } as CSSProperties}>
      <Formula inline tex={`${nume} = \\begin{bmatrix} ${linii.join(' \\\\ ')} \\end{bmatrix}`} />
      <p>{vedere.text[limba]}</p>
    </div>
  )
}

export interface PropsCardTact {
  card: Card
  // a câta oprire de lucru este și câte sunt; null la încheierea rulării
  pozitie: { nr: number; din: number } | null
  flopi: { aici: number; total: number }
  // rândurile cardului în `Asezare.randuri`
  randuri: RandAsezat[]
  inaltime: number
  // banda etapei și înălțimea ei, când nu este cea obișnuită
  banda?: ReactNode
  inaltimeBanda?: number
  redare?: boolean
  // cum se scrie un număr în LaTeX, ca în formulele rulării; lipsa: zecimal, cu 4 cifre semnificative
  numar?: (v: number) => string
  // coboară la nivelul element, de la "și încă N"
  onElement?: () => void
  // la încheiere: mesajul rulării, verificarea
  children?: ReactNode
}

export function CardTact({ card, pozitie, flopi, randuri, inaltime, banda, inaltimeBanda = BANDA, redare, numar = fmt, onElement, children }: PropsCardTact) {
  const x = useTexte(CARD)
  // alegerea rămâne la tactul următor, ca etapa să poată fi urmărită pe matricea ei
  const [cuMatrice, setCuMatrice] = useState(false)
  const { matrice, faraRanduri } = card
  const inca = card.ramase + card.randuri.length - randuri.length
  const comutator = matrice && (
    <div className="card-comutator" role="group" aria-label={x('ceArata')}>
      <button type="button" aria-pressed={!cuMatrice} onClick={() => setCuMatrice(false)}>
        {x('operatia')}
      </button>
      <button type="button" aria-pressed={cuMatrice} onClick={() => setCuMatrice(true)}>
        {x('matricea')} <Formula inline tex={matrice.nume} />
      </button>
    </div>
  )
  return (
    <RamaCard titlu={pozitie ? x('tact', pozitie.nr, pozitie.din) : x('incheiere')} flopi={flopi} dreapta={comutator} banda={banda} inaltime={inaltime} redare={redare}>
      {matrice && cuMatrice ? (
        <Matricea matrice={matrice} loc={inaltime - CAP - (banda ? inaltimeBanda : 0) - MARGINE.corp} numar={numar} />
      ) : (
        <div className="card-randuri">
          {randuri.map((r, k) => (
            <Rand key={k} rand={card.randuri[k]} asezat={r} />
          ))}
          {faraRanduri && (
            <>
              <span className="card-fraza">{x(faraRanduri.fel)}:</span>
              <span className="card-rand">
                <Formula inline tex={faraRanduri.tex} />
              </span>
            </>
          )}
          {inca > 0 &&
            (onElement ? (
              <button type="button" className="mic card-inca" title={x('incaTitlu')} onClick={onElement}>
                {x('inca', inca)}
              </button>
            ) : (
              <span className="card-inca">{x('inca', inca)}</span>
            ))}
        </div>
      )}
      {children}
    </RamaCard>
  )
}

// ---------------------------------------------------------------- planul etapelor

export interface EtapaPlan {
  linii: [number, number]
  // LaTeX: A ← M_k A
  tex: string
  // noțiunile etapei, cu numele lor
  notiuni: { id: string; nume: string }[]
}

const textLinii = (x: T, [de, la]: [number, number]) => (de === la ? x('linia', de) : x('liniile', de, la))

export interface PropsCardPlan {
  // null la pseudocodul propriu
  etape: EtapaPlan[] | null
  // rândurile date de `aseazaPlan`
  randuri: RandPlan[]
  nivel: 'tact' | 'iteratie'
  // câte tacte sau câte iterații urmează
  din: number
  inaltime: number
  onNotiune: (id: string) => void
}

// Oprirea dinaintea primului pas: ce urmează, câte un rând pe etapă.
export function CardPlan({ etape, randuri, nivel, din, inaltime, onNotiune }: PropsCardPlan) {
  const x = useTexte(CARD)
  return (
    <RamaCard titlu={x(nivel, 0, din)} nota={x('inceput')} inaltime={inaltime}>
      {etape ? (
        <ol className="card-etape">
          {etape.map((e, k) => (
            <li key={k}>
              <span className="card-eticheta">{x('etapa', k + 1)}</span>
              <span className="card-eticheta">{textLinii(x, e.linii)}</span>
              <span className="card-dreapta">
                <span style={{ '--scara': randuri[k].scara } as CSSProperties}>
                  <Formula inline tex={formulaEtapei(e.tex)} />
                </span>
                {randuri[k].notiuni && (
                  <span className="card-notiuni">
                    {e.notiuni.map((n) => (
                      <button key={n.id} type="button" className="card-notiune" onClick={() => onNotiune(n.id)}>
                        {n.nume}
                      </button>
                    ))}
                  </span>
                )}
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="card-fraza">{x('faraEtape')}</p>
      )}
    </RamaCard>
  )
}

// ---------------------------------------------------------------- iterația

const zecimal = (v: number): string => String(Number.isInteger(v) ? v : Number(v.toPrecision(4)))

// Ce a schimbat etapa: valorile de după, cu cele dinainte când comparația spune ceva.
function Valori({ schimbare: s, scrie }: { schimbare: Schimbare; scrie: (v: number) => string }) {
  const x = useTexte(CARD)
  if (s.fel === 'schimb') return <span className="card-fraza">{textSchimb(x, s.schimb)}</span>
  if (s.fel === 'gol')
    return (
      <span className="card-fraza">
        {x('golScurt')}, <Formula inline tex={s.tex} />
      </span>
    )
  if (s.fel === 'elemente') return <span className="card-valori">{x('elemente', s.nume, s.cate)}</span>
  const v = scrieValori(s, scrie)
  if (!v && s.fel === 'tablou') {
    const capete = (de: number, cate: number) => (cate === 1 ? `${de}` : `${de}:${de + cate - 1}`)
    return <span className="card-valori">{x('elemente', `${s.nume}(${capete(s.i, s.m)}${s.j === undefined ? '' : `, ${capete(s.j, s.n)}`})`, s.m * s.n)}</span>
  }
  return (
    <span className="card-valori">
      {v!.inainte !== undefined && `${v!.inainte} \u2192 `}
      {s.fel === 'numar' && v!.inainte === undefined && (
        <>
          <Formula inline tex={s.tex} /> ={' '}
        </>
      )}
      <strong>{v!.dupa}</strong>
    </span>
  )
}

export interface PropsCardIteratie {
  card: DateIteratie
  // cea dată de `pozitiaIteratiei`
  pozitie: PozitieIteratie
  flopi: { aici: number; total: number }
  // etapele, în ordinea fișei; null la pseudocodul propriu
  etape: { linii: [number, number]; tex: string }[] | null
  // cea dată de `inaltimeIteratii`
  inaltime: number
  redare?: boolean
  // cum se scrie un număr: zecimal, cu 4 cifre semnificative, sau ca fracție
  scrie?: (v: number) => string
  // la încheiere: mesajul rulării, verificarea
  children?: ReactNode
}

const TITLURI = { inainte: 'inainteDeBucle', intre: 'intreBucle', dupa: 'dupaBucle', incheiere: 'incheiere' } as const

export function CardIteratie({ card: { randuri, bucla }, pozitie, flopi, etape, inaltime, redare, scrie = zecimal, children }: PropsCardIteratie) {
  const x = useTexte(CARD)
  return (
    <RamaCard titlu={'nr' in pozitie ? x(pozitie.fel, pozitie.nr, pozitie.din) : x(TITLURI[pozitie.fel])} flopi={flopi} inaltime={inaltime} redare={redare} peBanda={pozitie.fel !== 'incheiere'}>
      <ol className="card-etape">
        {randuri.map((r, k) => (
          <li key={k}>
            <span className="card-eticheta">{r.etapa === null ? '' : x('etapa', r.etapa + 1)}</span>
            <span className="card-eticheta">{textLinii(x, r.etapa !== null && etape ? etape[r.etapa].linii : r.linii)}</span>
            <span className="card-dreapta">
              {r.etapa !== null && etape && <Formula inline tex={formulaEtapei(etape[r.etapa].tex)} />}
              {r.schimbare ? <Valori schimbare={r.schimbare} scrie={scrie} /> : <span className="card-fraza">{x('antet')}</span>}
            </span>
          </li>
        ))}
        {bucla && (
          <li>
            <span className="card-eticheta">{x('bucla')}</span>
            <span className="card-eticheta">{x('linia', bucla.linie)}</span>
            <span className="card-dreapta">
              <Formula inline tex={bucla.tex} />
              <span className="card-fraza">
                <strong className="card-valori">
                  {scrie(bucla.stanga)} {bucla.op} {scrie(bucla.dreapta)}
                </strong>
                {bucla.continua ? <>, {x('urmeaza', 'nr' in pozitie ? pozitie.nr + 1 : '')}</> : <> {x('seIncheie')}</>}
              </span>
            </span>
          </li>
        )}
      </ol>
      {children}
    </RamaCard>
  )
}

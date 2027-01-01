// Legenda variabilelor, în fila "Pas": numele fiecăreia, valoarea ei la oprirea curentă și ce ține, din fișă.
import { Fragment } from 'react'
import type { Fisa, Moment } from '../biblioteca/fisa'
import type { Intrari, Rezultat } from '../motor/interpretor'
import type { Oprire } from '../niveluri'
import { usePreferinte } from '../preferinte'
import { useTexte } from '../texte/_comun'
import { VARIABILE } from '../texte/banda'
import { fmtCelula } from './Grila'
import { Scris } from './Scris'
import './LegendaVariabile.css'

export interface RandVariabila {
  nume: string
  fel: 'indice' | 'scalar' | 'tablou'
  // Un scalar are o valoare, un vector câte una pe componentă. Lipsă: valorile tabloului se văd în grila lui.
  valori?: { text: string; calculata: boolean }[]
  // ce ține; lipsă la indicii buclelor și la un pseudocod fără fișă
  text?: Fisa['variabile'][string]
}

interface LaOprire {
  // null când pseudocodul rulat nu este cel din fișă: rămân numele și valorile scalarilor
  fisa: Pick<Fisa, 'variabile'> | null
  rez: Rezultat
  intrari: Intrari
  oprire: Oprire
  // momentul opririi; null fără fișă
  moment: Moment | null
  // rezultatul ultimului pas al opririi este încă ascuns de o întrebare
  ascuns: boolean
  // cum se scrie un număr, ca în grile
  scrie?: (x: number) => string
}

// Variabilele care au o valoare la oprirea aceasta: întâi indicii buclelor în care este ea, apoi scalarii și tablourile pe
// care le face algoritmul, în ordinea fișei. Intrările nu sunt aici: ce sunt ele scrie la "Intrări".
export function randuriVariabile({ fisa, rez, intrari, oprire, moment, ascuns, scrie = fmtCelula }: LaOprire): RandVariabila[] {
  const pas = rez.pasi[oprire.pana]
  if (!pas) return []
  const indici = oprire.bucle.filter((b) => b.variabila !== null)
  const descrise = fisa?.variabile ?? {}
  const nume = (fisa ? Object.keys(descrise) : Object.keys(pas.scalari).filter((n) => n !== 'm' && n !== 'n')).filter((n) => !(n in intrari) && !indici.some((b) => b.variabila === n))

  const scalari = nume
    .filter((n) => n in pas.scalari)
    .map((n): RandVariabila => ({ nume: n, fel: 'scalar', valori: [{ text: ascuns && pas.scalarScris?.nume === n ? '?' : scrie(pas.scalari[n]), calculata: true }], text: descrise[n] }))
  const tablouri = nume
    .filter((n) => moment?.stare[n])
    .map((n): RandVariabila => {
      const t = moment!.stare[n]
      // un vector de poziții, ca p al pivotării, se citește mai ușor scris pe un rând; unul cu zecimale, în grila lui
      const intregi = t.tip === 'vector' && rez.stare[n]?.d.every(Number.isInteger)
      const scrise = moment!.scrise(n)
      const ascunse = new Set(ascuns ? pas.scrieri.filter((w) => w.nume === n).map((w) => w.i) : [])
      return {
        nume: n,
        fel: 'tablou',
        valori: intregi ? t.d.map((v, k) => ({ text: ascunse.has(k + 1) ? '?' : scrie(v), calculata: scrise.has(`${k + 1}:1`) || moment!.dinApel(n) })) : undefined,
        text: descrise[n],
      }
    })
  return [...indici.map((b): RandVariabila => ({ nume: b.variabila!, fel: 'indice', valori: [{ text: scrie(b.valoare), calculata: true }] })), ...scalari, ...tablouri]
}

export function LegendaVariabile({ randuri }: { randuri: RandVariabila[] }) {
  const { limba } = usePreferinte()
  const x = useTexte(VARIABILE)
  if (!randuri.length) return null
  return (
    <section className="legenda-variabile">
      <h2>{x('titlu')}</h2>
      <dl>
        {randuri.map(({ nume, fel, valori, text }) => {
          const lipsa = (valori ?? []).flatMap((v, k) => (v.calculata ? [] : [`${nume}_${k + 1}`]))
          return (
            <div key={nume}>
              <dt>{nume}</dt>
              <dd className={valori ? 'valoare' : 'in-grila'}>
                {!valori && x('inGrila')}
                {fel === 'tablou' && valori && '('}
                {valori?.map((v, k) => (
                  <Fragment key={k}>
                    {k > 0 && ', '}
                    {v.calculata ? v.text : <span className="necalculata">{v.text}</span>}
                  </Fragment>
                ))}
                {fel === 'tablou' && valori && ')'}
              </dd>
              <dd>
                {fel === 'indice' ? x('indice') : text && <Scris text={text[limba]} />}
                {lipsa.length > 0 && (
                  <span className="necalculat">
                    <Scris text={x(lipsa.length === 1 ? 'necalculat' : 'necalculate', lipsa.join(', '))} />
                  </span>
                )}
              </dd>
            </div>
          )
        })}
      </dl>
    </section>
  )
}

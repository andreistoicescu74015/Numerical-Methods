// Legenda variabilelor, în fila "Pas": numele fiecăreia, valoarea ei la oprirea curentă și ce ține, din fișă.
import { Fragment } from 'react'
import type { Fisa, Moment } from '../biblioteca/fisa'
import type { Intrari, Rezultat } from '../motor/interpretor'
import { oprireaLa, type Oprire } from '../niveluri'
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
  // "k = 1, j = 3": indicii de la care a rămas un scalar, dintre cei numiți în textul lui, când nu sunt cei ai opririi
  la?: string
  // indicii din `la` sunt ai unei iterații mai vechi decât cea a opririi
  dinainte?: boolean
}

interface LaOprire {
  // null când pseudocodul rulat nu este cel din fișă: rămân numele și valorile scalarilor
  fisa: Pick<Fisa, 'variabile'> | null
  rez: Rezultat
  intrari: Intrari
  oprire: Oprire
  // opririle nivelului "element", de unde se știe în ce bucle s-a scris un scalar
  elemente: Oprire[]
  // momentul opririi; null fără fișă
  moment: Moment | null
  // rezultatul ultimului pas al opririi este încă ascuns de o întrebare
  ascuns: boolean
  // cum se scrie un număr, ca în grile
  scrie?: (x: number) => string
}

// Variabilele care au o valoare la oprirea aceasta: întâi indicii buclelor în care este ea, apoi scalarii și tablourile pe
// care le face algoritmul, în ordinea fișei. Intrările nu sunt aici: ce sunt ele scrie la "Intrări".
export function randuriVariabile({ fisa, rez, intrari, oprire, elemente, moment, ascuns, scrie = fmtCelula }: LaOprire): RandVariabila[] {
  const pas = rez.pasi[oprire.pana]
  if (!pas) return []
  const indici = oprire.bucle.filter((b) => b.variabila !== null)
  const descrise = fisa?.variabile ?? {}
  const nume = Object.keys(fisa ? descrise : pas.scalari).filter((n) => !(n in intrari) && !indici.some((b) => b.variabila === n))

  // ultimul pas, până la oprire, care a scris scalarul; -1: niciunul
  const scrisLa = (n: string): number => {
    for (let k = oprire.pana; k >= 0; k--) if (rez.pasi[k].scalarScris?.nume === n || (k > 0 && !Object.is(rez.pasi[k].scalari[n], rez.pasi[k - 1].scalari[n]))) return k
    return -1
  }
  // Un indice este numit în text singur, "coloana k", sau într-un indice de jos, a_ik. Se caută în engleză: în română, "i" este
  // și pronume.
  const numit = (v: string, text = '') => new RegExp(`(?<!\\p{L})${v}(?!\\p{L})|_\\p{L}*${v}`, 'u').test(text)
  const deLa = (n: string): Pick<RandVariabila, 'la' | 'dinainte'> => {
    const scris = elemente[oprireaLa(elemente, scrisLa(n))].bucle
    // la o altă trecere a buclei "cât timp", același k = 1 este al altei eliminări
    const dinainte = scris.some((b) => b.variabila === null && oprire.bucle.some((x) => x.linie === b.linie && x.valoare !== b.valoare))
    const la = scris
      .filter((b) => b.variabila !== null && numit(b.variabila, descrise[n]?.en) && (dinainte || !indici.some((x) => x.variabila === b.variabila && x.valoare === b.valoare)))
      .map((b) => `${b.variabila} = ${b.valoare}`)
      .join(', ')
    return la ? { la, dinainte: dinainte || undefined } : {}
  }
  const scalari = nume
    // unul nescris încă nu are rând: m și n pornesc cu mărimile primei intrări, iar pseudocodul le poate da altele
    .filter((n) => scrisLa(n) >= 0)
    .map((n): RandVariabila => ({ nume: n, fel: 'scalar', valori: [{ text: ascuns && pas.scalarScris?.nume === n ? '?' : scrie(pas.scalari[n]), calculata: true }], text: descrise[n], ...deLa(n) }))
  // Un vector de poziții, ca p al pivotării, se citește mai ușor scris pe un rând; orice alt tablou, în grila lui. Se
  // cunoaște după toată rularea, ca rândul să aibă aceeași formă la orice oprire: numere între 1 și mărimea celui mai mare
  // tablou, puse fără flopi. Un apel, [U, p] ← GPP(A), nu spune ai cui sunt flopii lui.
  const marime = Math.max(...Object.values(rez.stare).map((t) => (t.tip === 'vector' ? t.n : Math.max(t.m, t.n))))
  const dePozitii = (n: string): boolean => {
    let scrise = 0
    for (const [k, p] of rez.pasi.entries()) {
      const valori = [...(p.fel === 'fie' ? [] : (p.noi?.[n]?.nou.d ?? [])), ...p.scrieri.filter((w) => w.nume === n).map((w) => w.nou)]
      if (!valori.length) continue
      if (p.fel !== 'apel' && p.flopi > (rez.pasi[k - 1]?.flopi ?? 0)) return false
      if (!valori.every((v) => Number.isInteger(v) && v >= 1 && v <= marime)) return false
      scrise += valori.length
    }
    return rez.stare[n]?.tip === 'vector' && scrise > 0
  }
  const tablouri = nume
    .filter((n) => moment?.stare[n])
    .map((n): RandVariabila => {
      const t = moment!.stare[n]
      const scrise = moment!.scrise(n)
      const ascunse = new Set(ascuns ? pas.scrieri.filter((w) => w.nume === n).map((w) => w.i) : [])
      return {
        nume: n,
        fel: 'tablou',
        valori: dePozitii(n) ? t.d.map((v, k) => ({ text: ascunse.has(k + 1) ? '?' : scrie(v), calculata: scrise.has(`${k + 1}:1`) || moment!.dinApel(n) })) : undefined,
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
        {randuri.map(({ nume, fel, valori, text, la, dinainte }) => {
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
                {la && <span className="la-pasul">{x(dinainte ? 'laDinainte' : 'la', la)} </span>}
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

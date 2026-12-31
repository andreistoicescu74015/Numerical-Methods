import type { ReactNode } from 'react'
import { Formula } from '../componente/Formula'
import { Grila, fmtCelula } from '../componente/Grila'
import { Scris } from '../componente/Scris'
import { PRIORITATE } from '../motor/interpretor'
import type { Tablou, Vector } from '../motor/valori'
import { usePreferinte } from '../preferinte'
import type { Vedere as MatriceDinFormula } from '../vederi'
import type { Derivate } from './deriva'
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
  // fără animații la grile mari, respectiv formatul compact
  animat: boolean
  compact: boolean
}

// Lățimea coloanelor unei matrice din formulă: cel mai lung text din fiecare coloană la pasul curent. Valorile
// ei se recalculează la fiecare pas, deci nu au o urmă din care să se ia lățimea.
function latimi(t: Tablou): number[] {
  const n = t.tip === 'vector' ? 1 : t.n
  const l: number[] = Array.from({ length: n }, () => 1)
  t.d.forEach((v, idx) => (l[idx % n] = Math.max(l[idx % n], fmtCelula(v).length)))
  return l
}

// Tablourile rulării, așezate ca ecuație când algoritmul rezolvă un sistem, iar sub ele matricele din formulă.
export function Grile({ rulare, parcurs, vedere, d, dinFormula, animat, compact }: Props) {
  const { t, limba } = usePreferinte()
  const { k, ascuns, viteza } = parcurs
  const durata = Math.min(0.35, 0.6 / viteza)
  const pas = d?.pas
  const sistem = d?.sistem
  const inSistem = (nume: string) => !!sistem && (nume === sistem.A || nume === sistem.x || nume === sistem.b)
  const esteIntrare = (nume: string) => !!rulare?.din.definitii.some((x) => x.nume.trim() === nume)

  // celulele pasului curent și pivotul pasului k, în ordinea în care un rol îl acoperă pe altul în grilă: pivotul
  // rămâne pivot și când pasul îl citește, dar nu și când se scrie în celula lui (interschimbarea)
  const celule = [...(pas?.celule ?? []), ...(pas?.pivot ?? [])].sort((a, b) => PRIORITATE[a.rol] - PRIORITATE[b.rol])
  const grila = (nume: string, tablou: Tablou): ReactNode => (
    <Grila
      key={nume}
      nume={nume}
      tablou={tablou}
      celule={celule}
      gata={d?.gata.get(nume)}
      mult={d?.pastrate.get(nume)}
      householder={d?.householder.get(nume)}
      zerouri={d?.zerouri?.get(nume)}
      latimi={d?.latimi.get(nume)}
      ecuatie={inSistem(nume) ? d?.ecuatie?.linie : undefined}
      pasIdx={k}
      fel={pas?.fel}
      intrebare={ascuns}
      durata={durata}
      animat={animat}
    />
  )
  // necunoscuta nu există încă (S_G o creează cu x ← b): locul ei în ecuație, gol
  const fantoma = (nume: string, n: number) => (
    <figure key={nume} className="grila fantoma" aria-label={t('ecuatieFantoma', nume)}>
      <figcaption>
        {nume} <span>{n}</span>
      </figcaption>
      <div className="celule" style={{ gridTemplateColumns: 'var(--indice) var(--cel-min)' }}>
        {Array.from({ length: n }, (_, i) => (
          <div key={i} className="rand">
            <div className="indice">{i + 1}</div>
            <div className="celula" />
          </div>
        ))}
      </div>
    </figure>
  )
  const tablouri = d?.tablouri ?? []
  const grilele = (care: (nume: string) => boolean) => tablouri.filter(([nume]) => care(nume)).map(([nume, tablou]) => grila(nume, tablou))

  return (
    <>
      <div className={`grile${compact ? ' compact' : ''}`}>
        {d && sistem ? (
          <>
            {grilele((nume) => !inSistem(nume) && esteIntrare(nume))}
            <div className="ecuatie" role="group" aria-label={t('ecuatieGrup', `${sistem.A} ${sistem.x} = ${sistem.b}`)}>
              {sistem.tex && (
                <div className="titlu-ecuatie">
                  <Formula tex={sistem.tex} inline />
                </div>
              )}
              {grila(sistem.A, d.stare[sistem.A])}
              <span className="op" aria-hidden="true">
                ·
              </span>
              {d.stare[sistem.x] ? grila(sistem.x, d.stare[sistem.x]) : fantoma(sistem.x, (d.stare[sistem.b] as Vector).n)}
              <span className="op" aria-hidden="true">
                =
              </span>
              {grila(sistem.b, d.stare[sistem.b])}
            </div>
            {grilele((nume) => !inSistem(nume) && !esteIntrare(nume))}
          </>
        ) : (
          grilele(() => true)
        )}
      </div>
      {dinFormula.length > 0 && (
        <div className="vederi">
          <label className="bifa" title={t('vederiAjutor')}>
            <input type="checkbox" checked={vedere.cuVederi} onChange={(e) => vedere.setCuVederi(e.target.checked)} />
            {t('vederiArata')}
          </label>
          {vedere.cuVederi && (
            <div className={`grile vederi-grile${compact ? ' compact' : ''}`}>
              {dinFormula.map((v) => (
                <div key={v.nume} className="vedere">
                  <Grila nume={v.nume} tablou={v.tablou} celule={[]} necalculate={v.necalculate} latimi={latimi(v.tablou)} pasIdx={k} intrebare={false} durata={0} animat={false} />
                  <p className="explicatie">
                    <Scris text={v.text[limba]} />
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  )
}

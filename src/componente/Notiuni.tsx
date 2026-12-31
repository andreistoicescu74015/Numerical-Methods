import { useEffect } from 'react'
import { GRUPURI, NOTIUNI } from '../notiuni'
import { numeSursa, randSursa } from '../notiuni/_sursa'
import { usePreferinte } from '../preferinte'
import { Formula } from './Formula'

const SURSA = { ro: 'Sursa', en: 'Source' }
const DEMONSTRATIA = { ro: 'Demonstrația', en: 'The proof' }
const GRESELI = { ro: 'Greșeli ale surselor', en: 'Mistakes of the sources' }
const CORECT = { ro: 'Corect', en: 'Correct' }

interface Props {
  // notiunea ceruta din etichetele algoritmului: panoul e deja deschis, aici se deruleaza la ea
  tinta: string | null
  cerere: number
}

export function Notiuni({ tinta, cerere }: Props) {
  const { t, limba } = usePreferinte()

  useEffect(() => {
    if (!tinta) return
    // fara derulare animata cand sistemul cere miscare redusa
    const lin = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    const timer = setTimeout(() => document.getElementById(`notiune-${tinta}`)?.scrollIntoView?.({ block: 'start', behavior: lin }), 50)
    return () => clearTimeout(timer)
  }, [tinta, cerere])

  return (
    <>
      <p className="ajutor">{t('notiuniAjutor')}</p>
      {GRUPURI.map((g) => (
        <section key={g.id}>
          <h3>{g.titlu[limba]}</h3>
          {NOTIUNI.filter((n) => n.grup === g.id).map((n) => (
            <article key={n.id} id={`notiune-${n.id}`} className={n.id === tinta ? 'aleasa' : ''}>
              <h4>{n.titlu[limba]}</h4>
              <p>{n.text[limba]}</p>
              {n.formula && <Formula tex={n.formula} />}
              {n.exemplu && <p className="exemplu">{n.exemplu[limba]}</p>}
              {n.demonstratie && (
                <details className="practic demonstratie">
                  <summary>{DEMONSTRATIA[limba]}</summary>
                  {n.demonstratie.map((pas, k) => (
                    <div key={k}>
                      <p>{pas.text[limba]}</p>
                      <Formula tex={pas.formula} />
                    </div>
                  ))}
                </details>
              )}
              {n.sursa.length > 0 && (
                <p className="ajutor sursa">
                  {SURSA[limba]}: {randSursa(n.sursa)[limba]}
                </p>
              )}
              {n.greseli && (
                <details className="practic greseli">
                  <summary>
                    {GRESELI[limba]} ({n.greseli.length})
                  </summary>
                  {n.greseli.map((g, k) => (
                    <p key={k}>
                      {numeSursa(g.loc)[limba]}: {g.scrie[limba]}
                      <br />
                      {CORECT[limba]}: {g.corect[limba]}
                    </p>
                  ))}
                </details>
              )}
            </article>
          ))}
        </section>
      ))}
    </>
  )
}

import { useEffect, type RefObject } from 'react'
import { GRUPURI, NOTIUNI } from '../notiuni'
import { usePreferinte } from '../preferinte'
import { CorpNotiune } from './CorpNotiune'
import { Scris } from './Scris'

interface Props {
  // notiunea ceruta din etichetele algoritmului: panoul e deja deschis, aici se deruleaza la ea
  tinta: string | null
  cerere: number
  // ultima cerere la care s-a derulat, tinuta de cine arata panoul: continutul lui se scoate si se pune la loc, iar
  // la intoarcere derularea este a cititorului
  adusa?: RefObject<number>
}

export function Notiuni({ tinta, cerere, adusa }: Props) {
  const { t, limba } = usePreferinte()

  useEffect(() => {
    if (!tinta || adusa?.current === cerere) return
    // fara derulare animata cand sistemul cere miscare redusa
    const lin = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    const timer = setTimeout(() => {
      if (adusa) adusa.current = cerere
      document.getElementById(`notiune-${tinta}`)?.scrollIntoView?.({ block: 'start', behavior: lin })
    }, 50)
    return () => clearTimeout(timer)
  }, [tinta, cerere, adusa])

  return (
    <>
      <p className="ajutor">{t('notiuniAjutor')}</p>
      {GRUPURI.map((g) => (
        <section key={g.id}>
          <h3>{g.titlu[limba]}</h3>
          {NOTIUNI.filter((n) => n.grup === g.id).map((n) => (
            <article key={n.id} id={`notiune-${n.id}`} className={n.id === tinta ? 'aleasa' : ''}>
              <h4>
                <Scris text={n.titlu[limba]} />
              </h4>
              <CorpNotiune notiune={n} />
            </article>
          ))}
        </section>
      ))}
    </>
  )
}

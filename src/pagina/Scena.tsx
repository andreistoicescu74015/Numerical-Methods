import { useMemo } from 'react'
import { flushSync } from 'react-dom'
import { Formula } from '../componente/Formula'
import { Scris } from '../componente/Scris'
import { usePreferinte } from '../preferinte'
import { film as filmul } from '../structura'
import { vederi } from '../vederi'
import { CardPas } from './CardPas'
import type { Derivate } from './deriva'
import { Grile } from './Grile'
import { Legenda } from './Legenda'
import type { Parcurs } from './parcurs'
import type { Problema } from './problema'
import type { Vedere } from './vedere'

// peste atâtea celule, grilele se desenează fără animații
const CELULE_ANIMATE = 150
// peste atâtea celule, grilele trec în formatul compact
const CELULE_COMPACT = 36

interface Props {
  problema: Problema
  parcurs: Parcurs
  vedere: Vedere
  d: Derivate | null
}

// Pasul curent: ce trebuie știut despre rulare, cardul pasului, grilele și legenda lor.
export function Scena({ problema, parcurs, vedere, d }: Props) {
  const { t, limba } = usePreferinte()
  const { alg, rulare, invechit } = problema
  const { k, ascuns, total, trimite } = parcurs
  const rez = rulare?.rez
  const linie = d?.pas?.linie ?? 0

  const celule = (d?.tablouri ?? []).reduce((s, [, x]) => s + x.d.length, 0)
  const animat = celule <= CELULE_ANIMATE
  // faza algoritmului (SQR pune QR, d = Qᵀb și substituția unul după altul)
  const faze = (d?.dinBiblioteca && alg?.faze) || []
  const faza = faze.findIndex((f) => linie >= f.linii[0] && linie <= f.linii[1])

  // matricele din formula algoritmului din bibliotecă, la pasul curent; cât rezultatul pasului este ascuns, cele de
  // dinaintea lui: altfel ar arăta răspunsul
  const pasFormula = ascuns ? Math.max(k - 1, 0) : k
  const dinBiblioteca = !!d?.dinBiblioteca
  const dinFormula = useMemo(() => (rulare && alg && dinBiblioteca ? vederi(alg, rulare.program, rulare.rez, rulare.intrari, pasFormula) : []), [rulare, alg, dinBiblioteca, pasFormula])

  // filmul rulează programul încă de două ori sau mai mult, deci se face doar cât se arată
  const cuStructura = vedere.lentila === 'structura'
  const film = useMemo(() => (cuStructura && rulare ? filmul(rulare) : null), [cuStructura, rulare])

  return (
    <section className={`scena${invechit ? ' veche' : ''}`} aria-label={t('pasulCurent')}>
      {invechit && (
        <p className="invechit" role="status">
          {t('invechit')}
          <button type="button" className="mic" onClick={() => problema.ruleaza()}>
            {t('ruleazaDinNou')}
          </button>
        </p>
      )}
      {rez && rez.final !== 'gata' && k < total - 1 && (
        <p className="invechit oprire" role="status">
          {t(rez.final === 'eroare' ? 'seOpresteEroare' : 'seOpresteStop', total, rez.pasi[total - 1].mesaj ?? '')}
          <button type="button" className="mic" onClick={() => trimite({ fel: 'mergi', k: total - 1 })}>
            {t('mergiAcolo')}
          </button>
        </p>
      )}
      {!rulare && <p className="ajutor fara-urma">{t('faraUrma')}</p>}
      <CardPas
        problema={problema}
        parcurs={parcurs}
        d={d}
        onVerificare={() => {
          // fila panoului trebuie să fie deja în față: la un element ascuns pagina nu derulează
          flushSync(vedere.arataVerificarea)
          document.getElementById('panou-verificare')?.scrollIntoView({ block: 'start' })
        }}
      />
      {!animat && <p className="ajutor matrice-mare">{t('matriceMare', CELULE_ANIMATE)}</p>}
      {faza >= 0 && (
        <p className="faza">
          <span className="nr">{t('faza', faza + 1, faze.length)}</span>
          <Formula tex={faze[faza].tex} inline />
          <span className="text">
            <Scris text={faze[faza].text[limba]} />
          </span>
        </p>
      )}
      <Grile rulare={rulare} parcurs={parcurs} vedere={vedere} d={d} dinFormula={dinFormula} film={film} animat={animat} compact={celule > CELULE_COMPACT} />
      <Legenda lentila={vedere.lentila} proprii={film?.sursa === 'proprii'} zerouri={!!d?.zerouri} goale={(!!d?.sistem && !d.stare[d.sistem.x]) || (vedere.cuVederi && dinFormula.some((v) => !!v.necalculate?.size))} />
    </section>
  )
}

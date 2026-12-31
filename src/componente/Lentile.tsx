import { PALETA_MARIMI, textTreapta, type Lentila } from '../straturi'
import { usePreferinte } from '../preferinte'
import { useTexte } from '../texte/_comun'
import { TEXTE_LENTILE } from '../texte/lentile'
import './Lentile.css'

const LENTILE: Lentila[] = ['valori', 'structura', 'marimi']

// Cum se citesc grilele: numerele, unde sunt zerourile sau cât de mari sunt elementele. Este un singur comutator
// pentru toate grilele scenei.
export function Lentile({ lentila, onLentila }: { lentila: Lentila; onLentila: (l: Lentila) => void }) {
  const t = useTexte(TEXTE_LENTILE)
  return (
    <span className="lentile" role="group" aria-label={t('comutator')}>
      {LENTILE.map((l) => (
        <button key={l} type="button" aria-pressed={l === lentila} title={t(`${l}Ajutor`)} onClick={() => onLentila(l)}>
          {t(l)}
        </button>
      ))}
    </span>
  )
}

// Ce înseamnă fondul unei celule în poziția Mărimi, unde ține locul legendei fondurilor rolurilor.
export function LegendaMarimi() {
  const { tema } = usePreferinte()
  const t = useTexte(TEXTE_LENTILE)
  const trepte = PALETA_MARIMI[tema]
  return (
    <div className="legenda-marimi">
      <span>{t('legendaMarimi')}:</span>
      <ul className="legenda" aria-label={t('legendaMarimi')}>
        {trepte
          .map((fond, treapta) => (
            <li key={treapta}>
              <span className="celula" style={{ backgroundColor: fond }} aria-hidden="true" />
              {textTreapta(treapta)}
            </li>
          ))
          .reverse()}
      </ul>
    </div>
  )
}

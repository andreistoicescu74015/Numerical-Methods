import { TEXT_ROL } from '../componente/Grila'
import type { CheieText } from '../i18n'
import { PALETA } from '../paleta'
import { usePreferinte } from '../preferinte'

const ROLURI = ['pivot', 'scris', 'citit', 'gata', 'mult'] as const
const EXPLICATII: Record<(typeof ROLURI)[number], CheieText> = { pivot: 'legendaPivot', scris: 'legendaScris', citit: 'legendaCitit', gata: 'legendaGata', mult: 'legendaMult' }

interface Props {
  // pe grile sunt hașurate zerourile știute dinainte
  zerouri: boolean
  // o matrice din formulă are elemente care nu au încă valoare
  goale: boolean
}

// Culorile grilelor, cu explicația lor la cerere.
export function Legenda({ zerouri, goale }: Props) {
  const { t, tema } = usePreferinte()
  const paleta = PALETA[tema]
  return (
    <div className="legenda-rand">
      <ul className="legenda" aria-label={t('legenda')}>
        {ROLURI.map((rol) => (
          <li key={rol}>
            <span className={`celula rol-${rol}`} style={{ backgroundColor: paleta[rol] }} aria-hidden="true" />
            {t(TEXT_ROL[rol]!)}
          </li>
        ))}
        {zerouri && (
          <li>
            <span className="celula rol-neatins zero-stiut" style={{ backgroundColor: paleta.neatins }} aria-hidden="true" />
            {t('zeroStiut')}
          </li>
        )}
        {goale && (
          <li>
            <span className="celula goala" aria-hidden="true" />
            {t('vedereGol')}
          </li>
        )}
      </ul>
      <details className="legenda-explicatii">
        <summary>{t('ceInseamna')}</summary>
        <ul>
          {ROLURI.map((rol) => (
            <li key={rol}>{t(EXPLICATII[rol])}</li>
          ))}
          {zerouri && <li>{t('legendaZero')}</li>}
          {goale && <li>{t('legendaGol')}</li>}
        </ul>
      </details>
    </div>
  )
}

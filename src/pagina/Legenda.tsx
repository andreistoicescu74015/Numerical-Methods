import { TEXT_ROL } from '../componente/Grila'
import { LegendaMarimi } from '../componente/Lentile'
import type { CheieText } from '../i18n'
import { PALETA } from '../paleta'
import { usePreferinte } from '../preferinte'
import type { Lentila } from '../straturi'
import { SEMNE, type Semn } from '../structura'
import { useTexte } from '../texte/_comun'
import { TEXTE_STRUCTURA } from '../texte/structura'

const ROLURI = ['pivot', 'scris', 'citit', 'gata', 'mult'] as const
const EXPLICATII: Record<(typeof ROLURI)[number], CheieText> = { pivot: 'legendaPivot', scris: 'legendaScris', citit: 'legendaCitit', gata: 'legendaGata', mult: 'legendaMult' }

interface Props {
  lentila: Lentila
  // semnele structurii sunt citite din valorile rulării, nu dintr-o rulare vecină
  proprii: boolean
  // pe grile sunt hașurate zerourile știute dinainte
  zerouri: boolean
  // o grilă are celule goale: elemente care nu au încă valoare
  goale: boolean
  // sub grilele algoritmului stau și matricele din formulă
  formula: boolean
}

// Culorile grilelor, cu explicația lor la cerere.
export function Legenda({ lentila, proprii, zerouri, goale, formula }: Props) {
  const { t, tema } = usePreferinte()
  const s = useTexte(TEXTE_STRUCTURA)
  const paleta = PALETA[tema]
  // în poziția Mărimi fondul celulei spune mărimea, deci rolului îi rămâne conturul
  const fond = (rol: keyof typeof paleta) => (lentila === 'marimi' ? undefined : { backgroundColor: paleta[rol] })
  return (
    <div className="legenda-rand">
      {lentila === 'marimi' && <LegendaMarimi />}
      {lentila === 'structura' && (
        <ul className="legenda semne" aria-label={s('semne')}>
          {(Object.keys(SEMNE) as Semn[]).map((semn) => (
            <li key={semn}>
              <span className={`celula semn-${semn}`} aria-hidden="true">
                {SEMNE[semn]}
              </span>
              {s(semn)}
            </li>
          ))}
        </ul>
      )}
      <ul className="legenda" aria-label={t('legenda')}>
        {ROLURI.map((rol) => (
          <li key={rol}>
            <span className={`celula rol-${rol}`} style={fond(rol)} aria-hidden="true" />
            {t(TEXT_ROL[rol]!)}
          </li>
        ))}
        {zerouri && (
          <li>
            <span className="celula rol-neatins zero-stiut" style={fond('neatins')} aria-hidden="true" />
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
          {lentila === 'structura' && <li>{s('legenda')}</li>}
          {lentila === 'structura' && formula && <li>{t('legendaFormula')}</li>}
          {ROLURI.map((rol) => (
            <li key={rol}>{t(EXPLICATII[rol])}</li>
          ))}
          {zerouri && <li>{t('legendaZero')}</li>}
          {goale && <li>{t('legendaGol')}</li>}
        </ul>
      </details>
      {proprii && <p className="ajutor">{s('proprii')}</p>}
    </div>
  )
}

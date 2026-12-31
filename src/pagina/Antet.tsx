import { ADAPTARI } from '../adaptari'
import { CATALOG } from '../biblioteca'
import { usePreferinte } from '../preferinte'
import { PREFIX_ADAPTARE, PROPRIU, type Problema } from './problema'
import type { Vedere } from './vedere'

interface Props {
  problema: Problema
  vedere: Vedere
}

// Rândul de sus: algoritmul ales, modul prezentare, tema, limba și lista tastelor.
export function Antet({ problema, vedere }: Props) {
  const { limba, tema, t, setLimba, setTema } = usePreferinte()
  const { prezentare, setPrezentare } = vedere
  return (
    <header>
      <div className="marca" aria-hidden="true">
        MN
      </div>
      <h1>{t('titlu')}</h1>
      <label className="alegere">
        {t('algoritm')}
        <select value={problema.id} onChange={(e) => problema.alege(e.target.value, vedere.pastreaza)}>
          {CATALOG.flatMap((c) => c.grupuri).map(({ grup, algoritmi }) => (
            <optgroup key={grup.id} label={grup.titlu[limba]}>
              {algoritmi.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.titlu[limba]}
                </option>
              ))}
            </optgroup>
          ))}
          <optgroup label={t('adaptari')}>
            {ADAPTARI.map((a) => (
              <option key={a.id} value={PREFIX_ADAPTARE + a.id}>
                {a.titlu[limba]}
              </option>
            ))}
          </optgroup>
          <option value={PROPRIU}>{t('propriu')}</option>
        </select>
      </label>
      <span className="spatiu" />
      <button type="button" className="icon" aria-pressed={prezentare} title={t('prezentareAjutor')} onClick={() => setPrezentare(!prezentare)}>
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <rect x="1.5" y="2.5" width="13" height="8.5" rx="1" />
          <path d="M8 11v3M5 14h6" />
        </svg>
        <span className="vizual-ascuns">{t('prezentare')}</span>
      </button>
      <button type="button" className="icon" title={t('schimbaTema')} onClick={() => setTema(tema === 'intunecat' ? 'luminos' : 'intunecat')}>
        {tema === 'intunecat' ? (
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="8" cy="8" r="3" />
            <path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1" />
          </svg>
        ) : (
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M13.5 10A6 6 0 0 1 6 2.5a6 6 0 1 0 7.5 7.5z" />
          </svg>
        )}
        <span className="vizual-ascuns">{tema === 'intunecat' ? t('temaLuminoasa') : t('temaIntunecata')}</span>
      </button>
      <button type="button" className="preferinta" title={t('schimbaLimba')} onClick={() => setLimba(limba === 'ro' ? 'en' : 'ro')}>
        {limba === 'ro' ? 'EN' : 'RO'}
      </button>
      <details className="taste">
        <summary>{t('taste')}</summary>
        <ul>
          {t('tasteLista')
            .split('\n')
            .map((r) => r.split('|'))
            .map(([taste, ce]) => (
              <li key={taste}>
                <kbd>{taste}</kbd>
                <span>{ce}</span>
              </li>
            ))}
        </ul>
      </details>
    </header>
  )
}

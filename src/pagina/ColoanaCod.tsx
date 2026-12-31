import { algoritm } from '../biblioteca'
import { Editor } from '../componente/Editor'
import { Intrari } from '../componente/Intrari'
import { Scris } from '../componente/Scris'
import type { Definitie } from '../intrari'
import { usePreferinte } from '../preferinte'
import { PRECIZII } from '../stare-pagina'
import { anotareLinie, type Derivate } from './deriva'
import type { Problema } from './problema'
import type { Vedere } from './vedere'

interface Props {
  problema: Problema
  vedere: Vedere
  d: Derivate | null
}

// rezumatul unei intrări pentru antetul secțiunii: "A 3×3", "b 3", "tol = 0.001"
function rezumatDefinitie(d: Definitie): string {
  const nume = d.nume.trim()
  if (d.tip === 'scalar') return `${nume} = ${d.text.trim()}`
  const linii = d.text.split('\n').filter((l) => l.trim() !== '')
  const coloane = linii[0]?.trim().split(/[\s,;]+/).filter(Boolean).length ?? 0
  return d.tip === 'vector' ? `${nume} ${coloane}` : `${nume} ${linii.length}×${coloane}`
}

// Ce se rulează: pseudocodul, intrările, cazurile gata făcute și precizia.
export function ColoanaCod({ problema, vedere, d }: Props) {
  const { t, limba, tema } = usePreferinte()
  const { alg, ex, sursa, definitii, cifre, eroare, invechit } = problema
  const linieEroare = eroare?.linie ?? (d?.pas?.final === 'eroare' ? d.pas.linie : null)
  const rezumat = [...definitii.map(rezumatDefinitie), cifre > 0 ? t('cifreScurt', cifre) : t('dublaScurt')].join(' · ')
  return (
    <section className="cod" aria-label={t('pseudocod')}>
      <div className="antet-cod">
        <h2>{t('pseudocod')}</h2>
        <button type="button" className={invechit ? 'principal' : ''} title={t('ruleazaScurt')} onClick={() => problema.ruleaza()}>
          {t('ruleaza')}
        </button>
      </div>
      <Editor
        text={sursa}
        onChange={(sursa) => problema.scrie({ sursa })}
        onRun={() => problema.ruleaza()}
        linie={d?.pas?.linie ?? null}
        eroare={linieEroare}
        anotare={(d && anotareLinie(d)) || null}
        tema={tema}
      />
      {eroare && (
        <p className="eroare" role="alert">
          {eroare.linie ? `${t('linia', eroare.linie)}: ` : ''}
          {eroare.mesaj}
        </p>
      )}
      <details className="intrari-panou" open={vedere.intrariDeschise} onToggle={(e) => vedere.setIntrariDeschise((e.currentTarget as HTMLDetailsElement).open)}>
        <summary>
          <h2>{t('intrari')}</h2>
          <span className="rezumat">{rezumat}</span>
        </summary>
        <div className="continut">
          {alg && (
            <div className="titlu-intrari">
              <label className="bifa" title={t('pastreazaAjutor')}>
                <input type="checkbox" checked={vedere.pastreaza} onChange={(e) => vedere.setPastreaza(e.target.checked)} />
                {t('pastreaza')}
              </label>
            </div>
          )}
          <Intrari
            definitii={definitii}
            // în modul exercițiu, intrările algoritmului de pornire: b urmează dimensiunea matricei
            cerute={alg?.intrari ?? (ex ? algoritm(ex.pornire)!.intrari : [])}
            onChange={(definitii) => problema.scrie({ definitii })}
            onAleator={(definitii) => problema.ruleaza({ definitii })}
            onExemplu={alg ? problema.refaExemplul : undefined}
          />
          {alg?.contraexemple && (
            <details className="contraexemple">
              <summary title={t('contraexempleAjutor')}>{t('contraexemple', alg.contraexemple.length)}</summary>
              <ul>
                {alg.contraexemple.map((c) => (
                  <li key={c.titlu.ro}>
                    <button type="button" className="mic" onClick={() => problema.incarca(c.valori, c.cifre)}>
                      <Scris text={c.titlu[limba]} />
                    </button>
                    <p>
                      <Scris text={c.explicatie[limba]} />
                    </p>
                  </li>
                ))}
              </ul>
            </details>
          )}
          <label className="precizie" title={t('precizieAjutor')}>
            {t('aritmetica')}
            <select value={cifre} onChange={(e) => problema.ruleaza({ cifre: Number(e.target.value) })}>
              {PRECIZII.map((c) => (
                <option key={c} value={c}>
                  {c === 0 ? t('dublaPrecizie') : t('cifreSemnificative', c)}
                </option>
              ))}
            </select>
          </label>
        </div>
      </details>
    </section>
  )
}

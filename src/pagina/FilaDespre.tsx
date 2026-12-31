import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { Algoritm } from '../biblioteca'
import { randuriSursa } from '../biblioteca/deduse'
import { ExercitiuAdaptare } from '../componente/ExercitiuAdaptare'
import { Notiuni } from '../componente/Notiuni'
import { Panou } from '../componente/Panou'
import { nrFlopi } from '../i18n'
import { notiune } from '../notiuni'
import { usePreferinte } from '../preferinte'
import { useTexte } from '../texte/_comun'
import { DESPRE } from '../texte/despre'
import { loculAratat } from '../toate-greselile'
import { deRetinut } from './deRetinut'
import { costBaza, costEstimat, type Derivate } from './deriva'
import type { Problema } from './problema'
import type { Vedere } from './vedere'

interface Props {
  problema: Problema
  vedere: Vedere
  d: Derivate | null
}

// Fila "Despre": enunțul unui exercițiu de adaptare, ce este algoritmul și noțiunile.
export function FilaDespre({ problema, vedere, d }: Props) {
  const { t } = usePreferinte()
  const { id, alg, ex, rulare } = problema
  // Alt algoritm se citește de la început, oricât s-ar fi derulat la cel dinainte. Fila este atunci în față: una ascunsă
  // nu s-ar putea derula.
  const despre = useRef<HTMLElement>(null)
  useEffect(() => {
    despre.current!.parentElement!.scrollTop = 0
  }, [id])
  const notiuneAdusa = useRef(0)
  return (
    <>
      {ex && (
        <Panou clasa="adaptare" titlu={t('adaptare')} {...vedere.panou('adaptare')}>
          <ExercitiuAdaptare ex={ex} sursaRulata={rulare?.din.sursa ?? null} intrariRulate={rulare?.intrari} onSolutie={(sursa) => problema.ruleaza({ sursa })} />
        </Panou>
      )}
      <section className="panou despre" ref={despre}>
        {alg ? (
          <DespreAlgoritm key={id} alg={alg} problema={problema} vedere={vedere} d={d} />
        ) : (
          <>
            <h2>{t('despre')}</h2>
            <p className="descriere">{t('propriuAjutor')}</p>
          </>
        )}
      </section>
      <Panou clasa="notiuni" titlu={t('notiuni')} {...vedere.panou('notiuni')}>
        {vedere.seVede('despre', 'notiuni') && <Notiuni tinta={vedere.notiuneAleasa?.id ?? null} cerere={vedere.notiuneAleasa?.cerere ?? 0} adusa={notiuneAdusa} />}
      </Panou>
    </>
  )
}

function DespreAlgoritm({ alg, problema, vedere, d }: Props & { alg: Algoritm }) {
  const { limba, t } = usePreferinte()
  const s = useTexte(DESPRE)
  const { rulare } = problema
  const f = alg.fisa
  const linii = ([de, la]: [number, number]) => (de === la ? t('linia', de) : t('liniile', de, la))

  // costul pe intrările rulate, cât timp pseudocodul rulat este al algoritmului
  const alLui = d?.dinBiblioteca ? rulare : null
  const estimat = alLui ? costEstimat(alLui, alg, d!.iteratii.length) : null
  const plin = useMemo(() => (alLui ? costBaza(alLui, alg, limba) : null), [alLui, alg, limba])
  const acum = [
    ...(estimat === null ? [] : [estimat === alLui!.rez.flopi ? t('costExact', nrFlopi(limba, estimat)) : t('costEstimat', nrFlopi(limba, Math.round(estimat)), nrFlopi(limba, alLui!.rez.flopi))]),
    ...(plin ? [t('costPlin', plin.titlu, nrFlopi(limba, plin.flopi))] : []),
  ].join(' ')

  return (
    <>
      <h2>{alg.titlu[limba]}</h2>
      <BlocDeRetinut alg={alg} onAlege={(id) => problema.alege(id, vedere.pastreaza)} />
      <h3>{s('ceCalculeaza')}</h3>
      <p className="descriere">{alg.descriere[limba]}</p>
      {acum && <p className="cost-acum">{acum}</p>}
      {f?.precizie && (
        <>
          <h3>{s('precizie')}</h3>
          <p className="precizia">{f.precizie[limba]}</p>
        </>
      )}
      {f && (
        <>
          <h3>{s('ceObtii')}</h3>
          <dl className="iesiri">
            {f.iesiri.map((nume) => (
              <div key={nume}>
                <dt>{nume}</dt>
                <dd>{f.variabile[nume][limba]}</dd>
              </div>
            ))}
          </dl>
          <details className="exemplu-initial">
            <summary>
              {s('exemplulInitial')}: {f.exemple[0].titlu[limba]}
            </summary>
            <p>{f.exemple[0].explicatie[limba]}</p>
          </details>
        </>
      )}
      {alg.notiuni.length > 0 && (
        <p className="etichete">
          <span>{t('notiuniNecesare')}</span>
          {alg.notiuni.map((x) => (
            <button key={x} type="button" className="chip" onClick={() => vedere.deschideNotiunea(x)}>
              {notiune(x)?.titlu[limba] ?? x}
            </button>
          ))}
        </p>
      )}
      <div className="sursa">
        <h3>{s('sursa')}</h3>
        <p>{f ? randuriSursa(f).map((r) => r[limba]).join(' ') : alg.curs[limba]}</p>
        {f && f.fataDeSursa.length > 0 && (
          <details>
            <summary>{s('ceDifera', f.fataDeSursa.length)}</summary>
            <ul>
              {f.fataDeSursa.map((x, k) => (
                <li key={k}>
                  {x.linii && <span className="linii">{linii(x.linii)}: </span>}
                  {x.text?.[limba]}
                  {x.greseala && (
                    <>
                      {x.text && <br />}
                      {loculAratat(x.greseala.loc)[limba]}: {x.greseala.scrie[limba]}
                      <br />
                      {s('corect')}: {x.greseala.corect[limba]}
                    </>
                  )}
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </>
  )
}

function BlocDeRetinut({ alg, onAlege }: { alg: Algoritm; onAlege: (id: string) => void }) {
  const { limba } = usePreferinte()
  const s = useTexte(DESPRE)
  const r = useMemo(() => deRetinut(alg, limba), [alg, limba])

  const castiguri = r.altele.flatMap((x) => x.rude).filter((x) => x.castig)
  const legatura = (a: Algoritm) => (
    <button type="button" className="legatura" title={a.titlu[limba]} onClick={() => onAlege(a.id)}>
      {a.nume[limba]}
    </button>
  )
  // într-o coloană îngustă, un apel lung se rupe după un punct
  const apelul = (apel: string) => (
    <code>
      {apel.split(/(?<=\.)/).map((x, k) => (
        <Fragment key={k}>
          {k > 0 && <wbr />}
          {x}
        </Fragment>
      ))}
    </code>
  )
  const rand = (eticheta: 'calculeaza' | 'mergePe' | 'cost' | 'rude' | 'biblioteci', continut: ReactNode) => (
    <div className="rand-retinut" data-rand={eticheta}>
      <dt>{s(eticheta)}</dt>
      <dd>{continut}</dd>
    </div>
  )
  return (
    <div className="de-retinut">
      <h3>{s('deRetinut')}</h3>
      <dl>
        {r.calculeaza && rand('calculeaza', <p>{r.calculeaza}</p>)}
        {r.mergePe.length > 0 && rand('mergePe', r.mergePe.map((x) => <p key={x}>{x}</p>))}
        {rand('cost', <p>{r.cost}</p>)}
        {r.fata.length + r.altele.length > 0 &&
          rand(
            'rude',
            <>
              {r.fata.map(({ ruda, fel, castig, intreg }) => {
                const fata = s(fel === 'continua' ? 'sprijinit' : 'fataDe')
                return (
                  <Propozitii key={ruda.id} text={castig} intreg={intreg} despre={`${fata} ${ruda.nume[limba]}`}>
                    {fata} {legatura(ruda)}:{' '}
                  </Propozitii>
                )
              })}
              {r.altele.map(({ fel, rude }) => (
                <p key={fel}>
                  {fel}:{' '}
                  {rude.map(({ alg }, k) => (
                    <span key={alg.id}>
                      {k > 0 && ', '}
                      {legatura(alg)}
                    </span>
                  ))}
                  .
                </p>
              ))}
              {castiguri.length > 0 && (
                <details>
                  <summary>{s('ceSeCastiga')}</summary>
                  {castiguri.map(({ alg, castig }) => (
                    <p key={alg.id}>
                      {alg.nume[limba]}: {castig}
                    </p>
                  ))}
                </details>
              )}
            </>,
          )}
        {r.biblioteci.length > 0 &&
          rand(
            'biblioteci',
            r.biblioteci.map(({ apel, diferenta }) =>
              diferenta ? (
                <details key={apel}>
                  <summary>
                    {apelul(apel)}
                    {s('cuDeosebire')}
                  </summary>
                  <p>{diferenta[limba]}</p>
                </details>
              ) : (
                <p key={apel}>
                  {apelul(apel)}
                </p>
              ),
            ),
          )}
      </dl>
    </div>
  )
}

// Prima propoziție a unui text; restul se deschide la cerere. Cu `intreg`, tot textul.
function Propozitii({ text, intreg, despre, children }: { text: string; intreg: boolean; despre: string; children?: ReactNode }) {
  const s = useTexte(DESPRE)
  const [deschis, setDeschis] = useState(false)
  const [prima, ...restul] = intreg ? [text] : text.split(/(?<=\.) (?=\p{Lu})/u)
  return (
    <p>
      {children}
      {deschis ? text : prima}
      {restul.length > 0 && (
        <>
          {' '}
          <button type="button" className="legatura mai-mult" aria-expanded={deschis} aria-label={`${s(deschis ? 'maiPutin' : 'maiMult')}: ${despre}`} onClick={() => setDeschis(!deschis)}>
            {s(deschis ? 'maiPutin' : 'maiMult')}
          </button>
        </>
      )}
    </p>
  )
}

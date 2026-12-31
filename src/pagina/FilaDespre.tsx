import { useMemo } from 'react'
import { ExercitiuAdaptare } from '../componente/ExercitiuAdaptare'
import { Notiuni } from '../componente/Notiuni'
import { Panou } from '../componente/Panou'
import { nrFlopi } from '../i18n'
import { notiune } from '../notiuni'
import { usePreferinte } from '../preferinte'
import { costBaza, costEstimat, type Derivate } from './deriva'
import type { Problema } from './problema'
import type { Vedere } from './vedere'

interface Props {
  problema: Problema
  vedere: Vedere
  d: Derivate | null
}

// Rezumatul panoului "Despre algoritm": costul până la prima virgulă din afara parantezelor, ca să încapă
// lângă titlu ("≈ 2n² flopi pe iterație"); restul rămâne în descriere.
function rezumatCost(cost: string): string {
  let adancime = 0
  for (let i = 0; i < cost.length; i++) {
    if (cost[i] === '(') adancime++
    else if (cost[i] === ')') adancime--
    else if (cost[i] === ',' && adancime === 0) return cost.slice(0, i)
  }
  return cost
}

// Fila "Despre": enunțul unui exercițiu de adaptare, ce este algoritmul și noțiunile.
export function FilaDespre({ problema, vedere, d }: Props) {
  const { limba, t } = usePreferinte()
  const { alg, ex, rulare } = problema
  // algoritmul din bibliotecă, când pseudocodul rulat este al lui
  const dinBiblioteca = d?.dinBiblioteca ? alg : null

  // prima propoziție spune locul din curs; restul, ce diferă aici față de slide, se deschide la cerere
  const [locCurs, ...restCurs] = alg ? alg.curs[limba].split(/(?<=\.) (?=\p{Lu})/u) : []
  const estimat = dinBiblioteca && rulare ? costEstimat(rulare, dinBiblioteca, d!.iteratii.length) : null
  const plin = useMemo(() => (dinBiblioteca && rulare ? costBaza(rulare, dinBiblioteca, limba) : null), [dinBiblioteca, rulare, limba])

  return (
    <>
      {ex && (
        <Panou clasa="adaptare" titlu={t('adaptare')} {...vedere.panou('adaptare')}>
          <ExercitiuAdaptare ex={ex} sursaRulata={rulare?.din.sursa ?? null} intrariRulate={rulare?.intrari} onSolutie={(sursa) => problema.ruleaza({ sursa })} />
        </Panou>
      )}
      <Panou clasa="despre" titlu={t('despre')} rezumat={alg ? rezumatCost(alg.cost[limba]) : undefined} {...vedere.panou('despre')}>
        <p className="descriere">
          {alg ? alg.descriere[limba] : t('propriuAjutor')}
          {alg && (
            <span className="cost">
              {' '}
              {t('cost')}: {alg.cost[limba]}.
              {estimat !== null && <> {estimat === rulare!.rez.flopi ? t('costExact', nrFlopi(limba, estimat)) : t('costEstimat', nrFlopi(limba, Math.round(estimat)), nrFlopi(limba, rulare!.rez.flopi))}</>}
              {plin && <> {t('costPlin', plin.titlu, nrFlopi(limba, plin.flopi))}</>}
            </span>
          )}
        </p>
        {alg &&
          (restCurs.length > 0 ? (
            <details className="in-curs">
              <summary>
                <span>{t('inCurs')}</span> {locCurs}
              </summary>
              <p>{restCurs.join(' ')}</p>
            </details>
          ) : (
            <p className="in-curs">
              <span>{t('inCurs')}</span> {locCurs}
            </p>
          ))}
        {alg?.practic[limba] && (
          <details className="practic">
            <summary>{t('inPractica')}</summary>
            <p>{alg.practic[limba]}</p>
          </details>
        )}
        {alg && alg.notiuni.length > 0 && (
          <p className="etichete">
            <span>{t('notiuniNecesare')}</span>
            {alg.notiuni.map((x) => (
              <button key={x} type="button" className="chip" onClick={() => vedere.deschideNotiunea(x)}>
                {notiune(x)?.titlu[limba] ?? x}
              </button>
            ))}
          </p>
        )}
      </Panou>
      <Panou clasa="notiuni" titlu={t('notiuni')} {...vedere.panou('notiuni')}>
        {vedere.seVede('despre', 'notiuni') && <Notiuni tinta={vedere.notiuneAleasa?.id ?? null} cerere={vedere.notiuneAleasa?.cerere ?? 0} />}
      </Panou>
    </>
  )
}

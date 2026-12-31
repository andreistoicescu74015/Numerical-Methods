import { useMemo } from 'react'
import { algoritm } from '../biblioteca'
import { CodPython } from '../componente/CodPython'
import { Comparatie } from '../componente/Comparatie'
import { Conditionare } from '../componente/Conditionare'
import { Convergenta, relatie } from '../componente/Convergenta'
import { CostPeN } from '../componente/CostPeN'
import { ExercitiuAdaptare } from '../componente/ExercitiuAdaptare'
import { Geometrie, areGeometrie, type FelGeometrie } from '../componente/Geometrie'
import { Invariant, invariantOk } from '../componente/Invariant'
import { Notiuni } from '../componente/Notiuni'
import { OperatiiAlgoritm, etapaCurenta } from '../componente/Operatii'
import { Panou } from '../componente/Panou'
import { Scalare } from '../componente/Scalare'
import { Verificare, randOk } from '../componente/Verificare'
import { areCostPeN } from '../costuri'
import { nrFlopi, nrPasi } from '../i18n'
import { invariant } from '../invarianti'
import { estePatrata } from '../natura'
import { notiune } from '../notiuni'
import { usePreferinte } from '../preferinte'
import { costBaza, costEstimat, etapele, type Derivate } from './deriva'
import type { Parcurs } from './parcurs'
import { eSursa, type Problema } from './problema'
import type { NumePanou, Vedere } from './vedere'

interface Props {
  problema: Problema
  parcurs: Parcurs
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

// Panourile despre algoritm și despre rularea lui.
export function Dreapta({ problema, parcurs, vedere, d }: Props) {
  const { limba, t } = usePreferinte()
  const { id, sursa, definitii, cifre, alg, ex, rulare } = problema
  const { k, ascuns, total, trimite } = parcurs
  const { panouri } = vedere
  const pas = d?.pas
  // algoritmul din bibliotecă, când pseudocodul rulat este al lui: doar atunci au sens panourile lui
  const dinBiblioteca = d?.dinBiblioteca ? alg : null
  const iteratii = d?.iteratii ?? []
  const verificari = d?.verificari ?? []
  const linie = pas && pas.linie > 0 ? pas.linie : null

  // prima propoziție spune locul din curs; restul, ce diferă aici față de slide, se deschide la cerere
  const [locCurs, ...restCurs] = alg ? alg.curs[limba].split(/(?<=\.) (?=\p{Lu})/u) : []
  const estimat = dinBiblioteca && rulare ? costEstimat(rulare, dinBiblioteca, iteratii.length) : null
  const plin = useMemo(() => (dinBiblioteca && rulare ? costBaza(rulare, dinBiblioteca, limba) : null), [dinBiblioteca, rulare, limba])

  const etape = useMemo(() => (rulare ? etapele(rulare, alg, limba) : []), [alg, rulare, limba])
  const etapa = etapaCurenta(etape, linie)

  // Invariantul se verifică și pe un pseudocod modificat, cât timp are tablourile algoritmului. În modul exercițiu
  // este al algoritmului de pornire: o adaptare corectă îl păstrează.
  const algInvariant = alg ?? (ex ? (algoritm(ex.pornire) ?? null) : null)
  const cuInvariant = !!(algInvariant?.invariant ?? algInvariant?.fisa?.invariant)
  const inv = useMemo(() => (cuInvariant && rulare ? invariant(algInvariant!, rulare.program, rulare.rez, rulare.intrari, k) : null), [cuInvariant, algInvariant, rulare, k])

  const vazute = iteratii.filter((p) => p.pas <= k).length
  const ultimaIteratie = iteratii[vazute - 1]
  const n = rulare?.rez.scalari.n
  const direct = dinBiblioteca?.direct
  const nota = direct && n && ultimaIteratie ? t(n < 6 ? 'convergentaDirectMic' : 'convergentaDirect', nrFlopi(limba, ultimaIteratie.flopi), n, direct.nume[limba], nrFlopi(limba, direct.flopi(n))) : undefined

  // verificarea: înainte de ultimul pas, la ultimul pas, sau după o oprire
  const stareVerificare = rulare?.rez.final !== 'gata' ? 'oprit' : pas?.final === 'gata' ? 'gata' : 'inainte'
  const rezumatVerificare = stareVerificare === 'inainte' ? t('verificareRezumatLaFinal') : stareVerificare === 'oprit' ? (verificari.length ? '' : t('verificareRezumatOprit')) : verificari.every(randOk) ? t('verificareOk') : t('verificareRau')

  const numeFisier = alg ? alg.id : 'program'
  // lista de ieșiri, forma pătrată și liniile NumPy sunt ale pseudocodului din bibliotecă, nu ale unuia editat
  const needitat = alg && eSursa(alg, sursa) ? alg : null

  const stare = (nume: NumePanou) => ({ deschis: panouri[nume], onToggle: (deschis: boolean) => vedere.comutaPanoul(nume, deschis) })
  return (
    <aside className="sertar" aria-label={t('panouri')}>
      {ex && (
        <Panou clasa="adaptare" titlu={t('adaptare')} {...stare('adaptare')}>
          <ExercitiuAdaptare ex={ex} sursaRulata={rulare?.din.sursa ?? null} intrariRulate={rulare?.intrari} onSolutie={(sursa) => problema.ruleaza({ sursa })} />
        </Panou>
      )}
      <Panou clasa="despre" titlu={t('despre')} rezumat={alg ? rezumatCost(alg.cost[limba]) : undefined} {...stare('despre')}>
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
      <Panou clasa="operatii" titlu={t('operatii')} rezumat={etapa ? (etapa.de === etapa.la ? t('linia', etapa.de) : t('liniile', etapa.de, etapa.la)) : undefined} {...stare('operatii')}>
        <OperatiiAlgoritm forma={dinBiblioteca?.forma} etape={etape} linie={linie} />
      </Panou>
      {cuInvariant && rulare && (
        <Panou
          clasa="invariant"
          titlu={t('invariant')}
          rezumat={inv ? `${nrPasi(limba, inv.complete, true)} · ${invariantOk(inv, rulare.din.cifre) ? t('verificareOk') : t('verificareRau')}` : undefined}
          {...stare('invariant')}
        >
          <Invariant inv={inv} cifre={rulare.din.cifre} onPas={(k) => trimite({ fel: 'mergi', k })} />
        </Panou>
      )}
      {iteratii.length >= 2 && (
        <Panou clasa="convergenta" titlu={t('convergenta')} rezumat={ultimaIteratie ? relatie(ultimaIteratie) : undefined} {...stare('convergenta')}>
          <Convergenta puncte={iteratii} vazute={vazute} onPas={(k) => trimite({ fel: 'mergi', k })} nota={nota} />
        </Panou>
      )}
      {dinBiblioteca && rulare && areGeometrie(dinBiblioteca.geometrie, rulare.intrari, rulare.program, rulare.rez) && (
        <Panou clasa="geometrie" titlu={t('geometrie')} {...stare('geometrie')}>
          <Geometrie fel={dinBiblioteca.geometrie as FelGeometrie} program={rulare.program} rez={rulare.rez} intrari={rulare.intrari} k={k} ascuns={ascuns} />
        </Panou>
      )}
      {alg && (
        <Panou clasa="verificare" titlu={t('verificare')} rezumat={rezumatVerificare} {...stare('verificare')}>
          <Verificare randuri={verificari} stare={stareVerificare} cifre={rulare?.din.cifre ?? 0} onFinal={() => trimite({ fel: 'mergi', k: total - 1 })} />
        </Panou>
      )}
      {dinBiblioteca?.conditionare && rulare?.rez.final === 'gata' && (
        <Panou clasa="conditionare" titlu={t('conditionare')} {...stare('conditionare')}>
          <Conditionare alg={dinBiblioteca} intrari={rulare.intrari} onExemplu={(e) => problema.incarca({ [dinBiblioteca.conditionare!.matrice]: e.A, b: e.b })} deschis={panouri.conditionare} />
        </Panou>
      )}
      {dinBiblioteca && rulare && areCostPeN(dinBiblioteca) && (
        <Panou clasa="cost-n" titlu={t('costN')} {...stare('costN')}>
          <CostPeN alg={dinBiblioteca} intrari={rulare.intrari} deschis={panouri.costN} />
        </Panou>
      )}
      {rulare && (
        <Panou clasa="scalare" titlu={t('scalare')} {...stare('scalare')}>
          <Scalare key={id} alg={dinBiblioteca} program={rulare.program} intrari={rulare.intrari} rez={rulare.rez} deschis={panouri.scalare} />
        </Panou>
      )}
      {dinBiblioteca && rulare && (
        <Panou clasa="comparatie" titlu={t('comparatie')} {...stare('comparatie')}>
          <Comparatie alg={dinBiblioteca} rez={rulare.rez} intrari={rulare.intrari} cifre={rulare.din.cifre} definitii={rulare.din.definitii} onTreci={(nou) => problema.alege(nou, true)} onTreciCu={problema.deschideApel} />
        </Panou>
      )}
      <Panou clasa="python" titlu={t('codPython')} rezumat={`${numeFisier}.py`} {...stare('python')}>
        <CodPython
          nume={numeFisier}
          sursa={sursa}
          definitii={definitii}
          iesiri={needitat?.iesiri}
          patrata={estePatrata(needitat?.intrari.find((i) => i.tip === 'matrice')?.natura)}
          numpy={needitat?.intrari.every((i) => definitii.some((x) => x.nume.trim() === i.nume && x.tip === i.tip)) ? needitat.numpy : undefined}
          cifre={cifre}
          deschis={panouri.python}
        />
      </Panou>
      <Panou clasa="notiuni" titlu={t('notiuni')} {...stare('notiuni')}>
        {panouri.notiuni && <Notiuni tinta={vedere.notiuneAleasa?.id ?? null} cerere={vedere.notiuneAleasa?.cerere ?? 0} />}
      </Panou>
    </aside>
  )
}

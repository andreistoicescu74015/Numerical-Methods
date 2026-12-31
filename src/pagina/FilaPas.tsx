import { useMemo } from 'react'
import { algoritm } from '../biblioteca'
import { Convergenta, relatie } from '../componente/Convergenta'
import { Geometrie, areGeometrie, type FelGeometrie } from '../componente/Geometrie'
import { Invariant, invariantOk } from '../componente/Invariant'
import { OperatiiAlgoritm, etapaCurenta } from '../componente/Operatii'
import { Panou } from '../componente/Panou'
import { nrFlopi, nrPasi } from '../i18n'
import { invariant } from '../invarianti'
import { usePreferinte } from '../preferinte'
import { etapele, type Derivate } from './deriva'
import type { Parcurs } from './parcurs'
import type { Problema } from './problema'
import type { Vedere } from './vedere'

interface Props {
  problema: Problema
  parcurs: Parcurs
  vedere: Vedere
  d: Derivate | null
}

// Fila "Pas": panourile care se schimbă de la un pas la altul.
export function FilaPas({ problema, parcurs, vedere, d }: Props) {
  const { limba, t } = usePreferinte()
  const { alg, ex, rulare } = problema
  const { k, ascuns, trimite } = parcurs
  // algoritmul din bibliotecă, când pseudocodul rulat este al lui: doar atunci au sens panourile lui
  const dinBiblioteca = d?.dinBiblioteca ? alg : null
  const iteratii = d?.iteratii ?? []
  const linie = d?.pas && d.pas.linie > 0 ? d.pas.linie : null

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

  return (
    <>
      <Panou clasa="operatii" titlu={t('operatii')} rezumat={etapa ? (etapa.de === etapa.la ? t('linia', etapa.de) : t('liniile', etapa.de, etapa.la)) : undefined} {...vedere.panou('operatii')}>
        <OperatiiAlgoritm forma={dinBiblioteca?.forma} etape={etape} linie={linie} />
      </Panou>
      {cuInvariant && rulare && (
        <Panou
          clasa="invariant"
          titlu={t('invariant')}
          rezumat={inv ? `${nrPasi(limba, inv.complete, true)} · ${invariantOk(inv, rulare.din.cifre) ? t('verificareOk') : t('verificareRau')}` : undefined}
          {...vedere.panou('invariant')}
        >
          <Invariant inv={inv} cifre={rulare.din.cifre} onPas={(k) => trimite({ fel: 'mergi', k })} />
        </Panou>
      )}
      {iteratii.length >= 2 && (
        <Panou clasa="convergenta" titlu={t('convergenta')} rezumat={ultimaIteratie ? relatie(ultimaIteratie) : undefined} {...vedere.panou('convergenta')}>
          <Convergenta puncte={iteratii} vazute={vazute} onPas={(k) => trimite({ fel: 'mergi', k })} nota={nota} />
        </Panou>
      )}
      {dinBiblioteca && rulare && areGeometrie(dinBiblioteca.geometrie, rulare.intrari, rulare.program, rulare.rez) && (
        <Panou clasa="geometrie" titlu={t('geometrie')} {...vedere.panou('geometrie')}>
          <Geometrie fel={dinBiblioteca.geometrie as FelGeometrie} program={rulare.program} rez={rulare.rez} intrari={rulare.intrari} k={k} ascuns={ascuns} />
        </Panou>
      )}
    </>
  )
}

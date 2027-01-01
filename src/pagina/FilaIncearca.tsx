import { Comparatie } from '../componente/Comparatie'
import { Conditionare } from '../componente/Conditionare'
import { CostPeN } from '../componente/CostPeN'
import { Panou } from '../componente/Panou'
import { Scalare } from '../componente/Scalare'
import { Verificare, rezumatVerificare } from '../componente/Verificare'
import { areCostPeN } from '../costuri'
import { usePreferinte } from '../preferinte'
import type { Derivate } from './deriva'
import type { Parcurs } from './parcurs'
import type { Problema } from './problema'
import type { NumePanou, Vedere } from './vedere'

interface Props {
  problema: Problema
  parcurs: Parcurs
  vedere: Vedere
  d: Derivate | null
}

// Fila "Încearcă": ce se poate verifica, compara și măsura pe rularea curentă.
export function FilaIncearca({ problema, parcurs, vedere, d }: Props) {
  const { t, limba } = usePreferinte()
  const { id, alg, rulare } = problema
  const { total, trimite } = parcurs
  // algoritmul din bibliotecă, când pseudocodul rulat este al lui: doar atunci au sens panourile lui
  const dinBiblioteca = d?.dinBiblioteca ? alg : null
  const verificari = d?.verificari ?? []
  // un experiment rulează doar cât se vede
  const seVede = (p: NumePanou) => vedere.seVede('incearca', p)

  // verificarea: înainte de ultimul pas, la ultimul pas, sau după o oprire
  const stareVerificare = rulare?.rez.final !== 'gata' ? 'oprit' : d?.pas?.final === 'gata' ? 'gata' : 'inainte'
  const titlu = stareVerificare === 'inainte' ? t('verificareRezumatLaFinal') : stareVerificare === 'oprit' ? (verificari.length ? '' : t('verificareRezumatOprit')) : rezumatVerificare(verificari, limba)

  // titlul poate trece pe două rânduri, dar nu prin mijlocul numărului cu care se încheie (2.21e-5)
  const [, inceput, sfarsit] = /^(.* )?(.*)$/.exec(titlu)!
  const rezumat = titlu && (
    <>
      {inceput}
      <span>{sfarsit}</span>
    </>
  )

  return (
    <>
      {alg && (
        <Panou clasa="verificare" titlu={t('verificare')} rezumat={rezumat} {...vedere.panou('verificare')}>
          <Verificare randuri={verificari} stare={stareVerificare} cifre={rulare?.din.cifre ?? 0} onFinal={() => trimite({ fel: 'mergi', k: total - 1 })} />
        </Panou>
      )}
      {dinBiblioteca?.conditionare && rulare?.rez.final === 'gata' && (
        <Panou clasa="conditionare" titlu={t('conditionare')} {...vedere.panou('conditionare')}>
          <Conditionare alg={dinBiblioteca} intrari={rulare.intrari} onExemplu={(e) => problema.incarca({ [dinBiblioteca.conditionare!.matrice]: e.A, b: e.b })} deschis={seVede('conditionare')} />
        </Panou>
      )}
      {dinBiblioteca && rulare && areCostPeN(dinBiblioteca) && (
        <Panou clasa="cost-n" titlu={t('costN')} {...vedere.panou('costN')}>
          <CostPeN alg={dinBiblioteca} intrari={rulare.intrari} deschis={seVede('costN')} />
        </Panou>
      )}
      {rulare && (
        <Panou clasa="scalare" titlu={t('scalare')} {...vedere.panou('scalare')}>
          <Scalare key={id} alg={dinBiblioteca} program={rulare.program} intrari={rulare.intrari} rez={rulare.rez} deschis={seVede('scalare')} />
        </Panou>
      )}
      {dinBiblioteca && rulare && (
        <Panou clasa="comparatie" titlu={t('comparatie')} {...vedere.panou('comparatie')}>
          <Comparatie alg={dinBiblioteca} rez={rulare.rez} intrari={rulare.intrari} cifre={rulare.din.cifre} definitii={rulare.din.definitii} onTreci={(nou) => problema.alege(nou, true)} onTreciCu={problema.deschideApel} />
        </Panou>
      )}
    </>
  )
}

import { CodPython } from '../componente/CodPython'
import { Panou } from '../componente/Panou'
import { estePatrata } from '../natura'
import { usePreferinte } from '../preferinte'
import { eSursa, type Problema } from './problema'
import type { Vedere } from './vedere'

interface Props {
  problema: Problema
  vedere: Vedere
}

// Fila "Cod": programul din editor, tradus în Python sau în MATLAB.
export function FilaCod({ problema, vedere }: Props) {
  const { t } = usePreferinte()
  const { alg, sursa, definitii, cifre } = problema
  const numeFisier = alg ? alg.id : 'program'
  // lista de ieșiri, forma pătrată și liniile NumPy sunt ale pseudocodului din bibliotecă, nu ale unuia editat
  const needitat = alg && eSursa(alg, sursa) ? alg : null
  return (
    <Panou clasa="python" titlu={t('filaCod')} rezumat={`${numeFisier}.${vedere.limbajCod === 'matlab' ? 'm' : 'py'}`} {...vedere.panou('python')}>
      <CodPython
        nume={numeFisier}
        sursa={sursa}
        definitii={definitii}
        iesiri={needitat?.iesiri}
        patrata={estePatrata(needitat?.intrari.find((i) => i.tip === 'matrice')?.natura)}
        numpy={needitat?.intrari.every((i) => definitii.some((x) => x.nume.trim() === i.nume && x.tip === i.tip)) ? needitat.numpy : undefined}
        cifre={cifre}
        deschis={vedere.seVede('cod', 'python')}
        limbaj={vedere.limbajCod}
        onLimbaj={vedere.setLimbajCod}
      />
    </Panou>
  )
}

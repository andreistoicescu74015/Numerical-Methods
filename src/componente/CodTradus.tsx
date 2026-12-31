import { useMemo, useState } from 'react'
import { intrariDinDefinitii, type Definitie } from '../intrari'
import { emiteMatlab } from '../motor/matlab'
import { parseaza } from '../motor/parser'
import { emitePython } from '../motor/python'
import { usePreferinte } from '../preferinte'
import { useTexte } from '../texte/_comun'
import { TEXTE_MATLAB } from '../texte/matlab'

interface Props {
  nume: string
  sursa: string
  definitii: Definitie[]
  // ce intoarce functia, pentru algoritmii din biblioteca
  iesiri?: string[]
  // algoritmul cere o matrice patrata: n se scrie ca numarul ei de linii, ca in laborator
  patrata: boolean
  // comparatia cu NumPy a algoritmului din biblioteca, cat timp pseudocodul si intrarile sunt ale lui
  numpy?: string[]
  // precizia aleasa in vizualizator; Python si MATLAB calculeaza oricum in dubla precizie
  cifre: number
  // panoul e deschis: codul se genereaza doar atunci
  deschis: boolean
  limbaj: Limbaj
  onLimbaj: (l: Limbaj) => void
}

export type Limbaj = 'python' | 'matlab'

// ce se arata si se descarca: textul fisierului, numele lui si, la MATLAB, liniile apelului pe intrarile curente
interface Fisier {
  cod: string
  nume: string
  apel?: string
}

// valorile curente ale intrarilor, pentru apelul scris in fisier; nimic cat textul lor are greseli
function valori(definitii: Definitie[]) {
  try {
    return intrariDinDefinitii(definitii)
  } catch {
    return undefined
  }
}

// Codul programului curent, in Python sau in MATLAB, generat cand panoul e deschis.
export function CodTradus({ nume, sursa, definitii, iesiri, patrata, numpy, cifre, deschis, limbaj, onLimbaj }: Props) {
  const { t, limba } = usePreferinte()
  const tm = useTexte(TEXTE_MATLAB)
  const [copiat, setCopiat] = useState<'fisier' | 'apel' | null>(null)

  const fisier = useMemo<Fisier>(() => {
    if (!deschis) return { cod: '', nume: '' }
    const optiuni = { nume, intrari: definitii.map((d) => ({ nume: d.nume.trim(), tip: d.tip })), iesiri, patrata, limba, exemplu: valori(definitii) }
    const [comentariu, extensie] = limbaj === 'matlab' ? ['%', 'm'] : ['#', 'py']
    try {
      if (limbaj === 'python') return { cod: emitePython(parseaza(sursa), { ...optiuni, numpy }).cod, nume: `${nume}.py` }
      const r = emiteMatlab(sursa, optiuni)
      return { cod: r.cod, nume: `${r.functie}.m`, apel: r.exemplu.join('\n') }
    } catch (e) {
      return { cod: `${comentariu} ${e instanceof Error ? e.message : String(e)}`, nume: `${nume}.${extensie}` }
    }
  }, [deschis, limbaj, sursa, nume, definitii, iesiri, patrata, numpy, limba])

  const copiaza = async (ce: 'fisier' | 'apel') => {
    await navigator.clipboard?.writeText(ce === 'apel' ? (fisier.apel ?? '') : fisier.cod)
    setCopiat(ce)
    setTimeout(() => setCopiat(null), 1500)
  }

  const descarca = () => {
    const url = URL.createObjectURL(new Blob([fisier.cod], { type: limbaj === 'matlab' ? 'text/x-matlab' : 'text/x-python' }))
    const a = document.createElement('a')
    a.href = url
    a.download = fisier.nume
    a.click()
    URL.revokeObjectURL(url)
  }

  if (!deschis) return null
  return (
    <>
      <div className="mod" role="group" aria-label={tm('limbaj')}>
        <span className="segmente">
          <button type="button" aria-pressed={limbaj === 'python'} onClick={() => onLimbaj('python')}>
            Python
          </button>
          <button type="button" aria-pressed={limbaj === 'matlab'} onClick={() => onLimbaj('matlab')}>
            MATLAB
          </button>
        </span>
      </div>
      <p className="ajutor">{limbaj === 'matlab' ? tm('ajutor', fisier.nume) : t('codPythonAjutor')}</p>
      {cifre > 0 && <p className="ajutor">{limbaj === 'matlab' ? tm('cifre', cifre) : t('codPythonCifre', cifre)}</p>}
      <div className="actiuni">
        <button type="button" className="mic" onClick={() => copiaza('fisier')}>
          {copiat === 'fisier' ? t('copiat') : t('copiaza')}
        </button>
        <button type="button" className="mic" onClick={descarca}>
          {t('descarca')}
        </button>
      </div>
      <pre>{fisier.cod}</pre>
      {fisier.apel && (
        <>
          <p className="ajutor">{tm('apel')}</p>
          <div className="actiuni">
            <button type="button" className="mic" onClick={() => copiaza('apel')}>
              {copiat === 'apel' ? t('copiat') : tm('copiazaApelul')}
            </button>
          </div>
          <pre>{fisier.apel}</pre>
        </>
      )}
    </>
  )
}

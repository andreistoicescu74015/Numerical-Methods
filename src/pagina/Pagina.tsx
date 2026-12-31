import { useMemo, useState } from 'react'
import { Comenzi } from '../componente/Comenzi'
import { usePreferinte } from '../preferinte'
import { Antet } from './Antet'
import { ColoanaCod } from './ColoanaCod'
import { deriva } from './deriva'
import { Dreapta } from './Dreapta'
import { FilaCod } from './FilaCod'
import { FilaDespre } from './FilaDespre'
import { FilaIncearca } from './FilaIncearca'
import { FilaPas } from './FilaPas'
import { useParcurs, useTaste } from './parcurs'
import { useProblema } from './problema'
import { Scena } from './Scena'
import { citesteInceputul, citestePropriu, useVedere } from './vedere'

// Pagina unui algoritm: ține starea, în cele patru hook-uri, și dă fiecărei zone ce are de arătat.
export function Pagina() {
  const { limba, tema } = usePreferinte()
  const [inceput] = useState(citesteInceputul)
  // o rulare nouă duce parcursul la pasul ei; `parcurs` este mai jos, pentru că merge pe urma problemei
  const problema = useProblema({ inceput, limba, propriu: citestePropriu, laRulare: (rez, aceeasi) => parcurs.trimite({ fel: 'rulareNoua', pastreazaScor: aceeasi }, rez) })
  const { alg, rulare } = problema
  const parcurs = useParcurs(rulare?.rez ?? null, inceput)
  const { k, ascuns, intrebari, total, trimite } = parcurs
  const d = useMemo(() => (rulare ? deriva(rulare, alg, k) : null), [rulare, alg, k])
  const vedere = useVedere(inceput, problema, { k, deVerificat: !!alg && d?.pas?.final === 'gata', intrebari }, limba, tema)
  useTaste(parcurs, vedere.prezentare, vedere.setPrezentare)

  return (
    <div className="aplicatie">
      <Antet problema={problema} vedere={vedere} />
      <ColoanaCod problema={problema} vedere={vedere} d={d} />
      <Scena problema={problema} parcurs={parcurs} vedere={vedere} d={d} />
      <Comenzi
        k={k}
        total={total}
        poateInapoi={k > 0 || (!ascuns && intrebari && !!d?.pas?.intrebare)}
        poateInainte={k < total - 1 || ascuns}
        ascuns={ascuns}
        redare={parcurs.redare}
        viteza={parcurs.viteza}
        marcaje={d?.marcaje ?? []}
        onK={(k) => trimite({ fel: 'mergi', k, intreaba: k === 0 })}
        onInainte={() => trimite({ fel: 'inainte' })}
        onInapoi={() => trimite({ fel: 'inapoi' })}
        onScriere={(directie) => trimite({ fel: 'scriere', directie })}
        onRedare={parcurs.reda}
        onViteza={(pasiPeSecunda) => trimite({ fel: 'viteza', pasiPeSecunda })}
      />
      <Dreapta
        fila={vedere.fila}
        onFila={vedere.alegeFila}
        onLucru={vedere.lucreazaIn}
        continut={{
          despre: <FilaDespre problema={problema} vedere={vedere} d={d} />,
          pas: <FilaPas problema={problema} parcurs={parcurs} vedere={vedere} d={d} />,
          incearca: <FilaIncearca problema={problema} parcurs={parcurs} vedere={vedere} d={d} />,
          cod: <FilaCod problema={problema} vedere={vedere} />,
        }}
      />
    </div>
  )
}

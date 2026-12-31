import type { KeyboardEvent, ReactNode } from 'react'
import type { CheieText } from '../i18n'
import { usePreferinte } from '../preferinte'
import type { Fila } from '../stare-pagina'

// filele, în ordinea lor
const FILE: [Fila, CheieText][] = [
  ['despre', 'filaDespre'],
  ['pas', 'filaPas'],
  ['incearca', 'filaIncearca'],
  ['cod', 'filaCod'],
]

interface Props {
  // fila din față
  fila: Fila
  onFila: (f: Fila) => void
  // un clic în conținutul filei din față
  onLucru: (f: Fila) => void
  continut: Record<Fila, ReactNode>
}

// Coloana din dreapta: patru file. Cele care nu sunt în față rămân în pagină, ascunse, ca să nu se piardă ce s-a
// ales în panourile lor.
export function Dreapta({ fila, onFila, onLucru, continut }: Props) {
  const { t } = usePreferinte()
  // Săgețile trec de la o filă la alta, în cerc, iar Home și End la capete; fila cu focus este mereu cea din față.
  const peTasta = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    const k = FILE.findIndex(([f]) => f === fila)
    const nou = { ArrowRight: (k + 1) % FILE.length, ArrowLeft: k - 1, Home: 0, End: -1 }[e.key]
    if (nou === undefined) return
    e.preventDefault()
    const [f] = FILE.at(nou)!
    onFila(f)
    document.getElementById(`fila-${f}`)?.focus()
  }
  return (
    <aside className="sertar" aria-label={t('panouri')}>
      <div className="file" role="tablist" aria-label={t('panouri')} onKeyDown={peTasta}>
        {FILE.map(([f, titlu]) => (
          <button
            key={f}
            type="button"
            role="tab"
            id={`fila-${f}`}
            data-titlu={t(titlu)}
            aria-controls={`continut-${f}`}
            aria-selected={f === fila}
            tabIndex={f === fila ? 0 : -1}
            // Un clic nu mută focusul pe filă și îl scoate din câmpul în care s-a scris: săgețile merg prin pași.
            onMouseDown={(e) => {
              e.preventDefault()
              if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
            }}
            onClick={() => onFila(f)}
          >
            {t(titlu)}
          </button>
        ))}
      </div>
      {FILE.map(([f]) => (
        <div
          key={f}
          role="tabpanel"
          id={`continut-${f}`}
          aria-labelledby={`fila-${f}`}
          className="fila"
          hidden={f !== fila}
          tabIndex={0}
          // Despre se citește înaintea rulării: ce se deschide în ea nu o ține în față la primul pas
          onClick={(e) => {
            if (f !== 'despre') onLucru(f)
            // un clic pe text dă focusul filei întregi, iar prima săgeată i-ar desena conturul
            e.currentTarget.blur()
          }}
        >
          {continut[f]}
        </div>
      ))}
    </aside>
  )
}

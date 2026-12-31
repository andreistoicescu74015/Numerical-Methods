import { useMemo, type CSSProperties } from 'react'
import { formateaza } from '../i18n'
import { hartaFlopilor, irosire } from '../irosire'
import type { Rezultat } from '../motor/interpretor'
import { usePreferinte } from '../preferinte'
import { IROSIRE } from '../texte/irosire'
import './HartaFlopi.css'

// cel mult atâta culoare în fondul unei celule: peste 65%, numărul ei nu se mai citește bine
const PLIN = 65

// Câți flopi ai rulării au avut un operand zero și cât rămâne fără ei.
export function RandIrosire({ rez }: { rez: Rezultat }) {
  const { limba } = usePreferinte()
  const { flopi, irositi } = irosire(rez)
  if (irositi === 0) return <p className="ajutor irosire">{IROSIRE.niciunIrosit[limba]}</p>
  return (
    <p className="ajutor irosire">
      <strong>{formateaza(limba, IROSIRE.irositi[limba], irositi, flopi)}</strong> {formateaza(limba, IROSIRE.irositiExplicat[limba], flopi - irositi)}
    </p>
  )
}

// Un tablou desenat ca hartă: în fiecare celulă, câți flopi a costat elementul ei în toată rularea.
export function HartaFlopiDesen({ rez, tablou }: { rez: Rezultat; tablou: string }) {
  const { limba } = usePreferinte()
  const harta = useMemo(() => hartaFlopilor(rez), [rez])
  const t = rez.stare[tablou]
  const costuri = harta.tablouri.get(tablou)
  if (!t || !costuri) return null
  const n = t.tip === 'matrice' ? t.n : 1
  const maxim = Math.max(1, ...costuri)
  const linii = Array.from({ length: costuri.length / n }, (_, i) => costuri.slice(i * n, (i + 1) * n))
  const text = (cheie: keyof typeof IROSIRE, ...args: (string | number)[]) => formateaza(limba, IROSIRE[cheie][limba], ...args)
  return (
    <figure className="harta-flopi">
      <figcaption>{text('harta', tablou)}</figcaption>
      <div className="tabel-harta">
        <table aria-label={text('harta', tablou)}>
          {n > 1 && (
            <thead>
              <tr>
                <th role="presentation" />
                {linii[0].map((_, j) => (
                  <th key={j} scope="col">
                    {j + 1}
                  </th>
                ))}
              </tr>
            </thead>
          )}
          <tbody>
            {linii.map((l, i) => (
              <tr key={i}>
                <th scope="row">{i + 1}</th>
                {l.map((c, j) => (
                  <td
                    key={j}
                    className={c === 0 ? 'zero' : undefined}
                    title={text('hartaCelula', `${tablou}(${i + 1}${n > 1 ? `,${j + 1}` : ''})`, c)}
                    style={{ '--parte': `${Math.round((c / maxim) * PLIN)}%` } as CSSProperties}
                  >
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="ajutor">
        {text('hartaTotal', tablou, costuri.reduce((s, c) => s + c, 0), rez.flopi)}
        {harta.peScalari > 0 && ` ${text('hartaRest', harta.peScalari)}`}
      </p>
    </figure>
  )
}

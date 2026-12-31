import { useMemo, useState } from 'react'
import type { Algoritm } from '../biblioteca'
import { DIMENSIUNI, costuriPeN, perecheCost } from '../costuri'
import { formateaza } from '../i18n'
import type { Intrari } from '../motor/interpretor'
import { usePreferinte } from '../preferinte'
import { useTexte } from '../texte/_comun'
import { COST_PE_N } from '../texte/scalare'
import { fmtNumar, gradatii, useLatime } from './Convergenta'
import { Scris } from './Scris'

interface Props {
  alg: Algoritm
  intrari: Intrari
  // calculul ruleaza algoritmul de sapte ori: se face doar cu panoul deschis
  deschis: boolean
}

const H = 230
const M = { sus: 16, jos: 36, stanga: 58, dreapta: 96 }

// Etichetele de la capatul curbelor, departate pe verticala cu cel putin 14 px, in ordinea
// pozitiilor lor; intoarce pozitiile in ordinea data.
export function despartite(ys: number[]): number[] {
  const ordine = ys.map((y, k) => ({ y, k })).sort((a, b) => a.y - b.y)
  for (let i = 1; i < ordine.length; i++) if (ordine[i].y < ordine[i - 1].y + 14) ordine[i].y = ordine[i - 1].y + 14
  const rez = [...ys]
  for (const o of ordine) rez[o.k] = o.y
  return rez
}

// raportul a doi flopi; cand al doilea este 0 (la n = 2 nu este nimic de redus la forma Hessenberg), nu exista
const raport = (a: number, b: number): string => (b === 0 ? '-' : fmtNumar(a / b))

// Flopii numarati pentru n de la 2 la 8 (puncte, seria) langa formula de cost din curs (linie
// intrerupta, referinta) si, cand algoritmul are o ruda cu alt cost, flopii ei la acelasi n (a doua
// serie), cu legenda, etichete la capat, indiciu la trecerea cu mouse-ul si tabel cu raportul.
export function CostPeN({ alg, intrari, deschis }: Props) {
  const { t, limba } = usePreferinte()
  const text = useTexte(COST_PE_N)
  const [peste, setPeste] = useState<number | null>(null)
  const [ref, L] = useLatime()
  const pereche = useMemo(() => (deschis ? perecheCost(alg) : null), [deschis, alg])
  const puncte = useMemo(() => (deschis ? costuriPeN(alg, intrari, pereche) : []), [deschis, alg, intrari, pereche])
  if (!deschis || puncte.length < 2) return null

  const cuPereche = !!pereche && puncte.every((p) => p.pereche !== undefined)
  const aceleasi = cuPereche && puncte.every((p) => p.aceleasi)
  const numePereche = pereche ? pereche.alg.nume[limba] : ''
  // primul n care are un punct
  const n0 = puncte[0].n
  const n1 = DIMENSIUNI.at(-1)!
  const maxim = Math.max(...puncte.flatMap((p) => [p.flopi, p.formula, cuPereche ? p.pereche! : 0]))
  const gradY = gradatii(0, maxim, 4)
  const y1 = Math.max(maxim, gradY.at(-1)!)
  const x = (n: number) => M.stanga + ((L - M.stanga - M.dreapta) * (n - n0)) / (n1 - n0)
  const y = (v: number) => H - M.jos - ((H - M.sus - M.jos) * v) / y1
  const coloana = (L - M.stanga - M.dreapta) / (n1 - n0)
  const ales = peste !== null ? puncte[peste] : null
  const ultim = puncte.at(-1)!
  // etichetele de la capat nu se suprapun
  const [yNumarat, yFormula, yPereche] = despartite([y(ultim.flopi), y(ultim.formula), cuPereche ? y(ultim.pereche!) : -1000])

  return (
    <>
      <p className="ajutor">
        {t(alg.liniaInPlus ? 'costNAjutorM' : 'costNAjutor', n0)}
        {n0 > DIMENSIUNI[0] && ` ${text('deLa', n0)}`}
      </p>
      <ul className="legenda-cost">
        <li>
          <svg className="mostra" viewBox="0 0 18 10" aria-hidden="true">
            <circle className="punct" cx="9" cy="5" r="4" />
          </svg>{' '}
          {cuPereche ? `${t('costNNumarati')}, ${alg.nume[limba]}` : t('costNNumarati')}
        </li>
        <li>
          <svg className="mostra" viewBox="0 0 18 10" aria-hidden="true">
            <line className="formula" x1="0" y1="5" x2="18" y2="5" />
          </svg>{' '}
          <Scris text={t('costNFormula', alg.cost[limba])} />
        </li>
        {cuPereche && (
          <li>
            <svg className="mostra" viewBox="0 0 18 10" aria-hidden="true">
              <line className="serie a-doua" x1="0" y1="5" x2="18" y2="5" />
              <rect className="punct a-doua" x="6" y="2" width="6" height="6" />
            </svg>{' '}
            {t(aceleasi ? 'costNPereche' : 'costNPerecheAlta', numePereche)}
          </li>
        )}
      </ul>
      <div className="grafic" ref={ref}>
        <svg viewBox={`0 0 ${L} ${H}`} role="img" aria-label={t('costNDescriere', n0, n1, ultim.flopi, fmtNumar(ultim.formula))} onPointerLeave={() => setPeste(null)}>
          {gradY.map((v) => (
            <g key={v}>
              <line className="rigla" x1={M.stanga} x2={L - M.dreapta} y1={y(v)} y2={y(v)} />
              <text className="gradatie" x={M.stanga - 8} y={y(v)} textAnchor="end" dominantBaseline="middle">
                {fmtNumar(v)}
              </text>
            </g>
          ))}
          {puncte.map((p) => (
            <text key={p.n} className="gradatie" x={x(p.n)} y={H - M.jos + 16} textAnchor="middle">
              {p.n}
            </text>
          ))}
          <text className="gradatie" x={(M.stanga + L - M.dreapta) / 2} y={H - 4} textAnchor="middle">
            n
          </text>
          {ales && <line className="rigla tinta" x1={x(ales.n)} x2={x(ales.n)} y1={M.sus} y2={H - M.jos} />}
          {cuPereche && (
            <>
              <polyline className="serie a-doua" points={puncte.map((p) => `${x(p.n)},${y(p.pereche!)}`).join(' ')} />
              {puncte.map((p) => (
                <rect key={p.n} className="punct a-doua" x={x(p.n) - (ales?.n === p.n ? 5 : 3.5)} y={y(p.pereche!) - (ales?.n === p.n ? 5 : 3.5)} width={ales?.n === p.n ? 10 : 7} height={ales?.n === p.n ? 10 : 7} />
              ))}
              <text className="eticheta a-doua" x={x(ultim.n) + 8} y={yPereche} dominantBaseline="middle">
                {numePereche}
              </text>
            </>
          )}
          <polyline className="serie" points={puncte.map((p) => `${x(p.n)},${y(p.flopi)}`).join(' ')} />
          {/* formula deasupra seriei: cand e exacta, linia intrerupta se vede peste cea plina */}
          <polyline className="formula" points={puncte.map((p) => `${x(p.n)},${y(p.formula)}`).join(' ')} />
          {puncte.map((p) => (
            <circle key={p.n} className="punct" cx={x(p.n)} cy={y(p.flopi)} r={ales?.n === p.n ? 6 : 4} />
          ))}
          <text className="eticheta" x={x(ultim.n) + 8} y={yNumarat} dominantBaseline="middle">
            {cuPereche ? alg.nume[limba] : t('costNNumarati')}
          </text>
          <text className="eticheta sters" x={x(ultim.n) + 8} y={yFormula} dominantBaseline="middle">
            {t('costNFormulaScurt')}
          </text>
          {puncte.map((p, k) => (
            <rect key={p.n} className="lovire" x={x(p.n) - coloana / 2} y={M.sus} width={coloana} height={H - M.sus - M.jos} onPointerEnter={() => setPeste(k)} />
          ))}
        </svg>
        {ales && (
          <div className="indiciu" style={{ left: `${(x(ales.n) / L) * 100}%`, top: `${(y(Math.max(ales.flopi, ales.formula, cuPereche ? ales.pereche! : 0)) / H) * 100}%` }}>
            <strong>n = {ales.n}</strong>
            <span>{t('costNIndiciu', ales.flopi, fmtNumar(ales.formula))}</span>
            {cuPereche && <span>{t('costNIndiciuPereche', numePereche, ales.pereche!)}</span>}
          </div>
        )}
      </div>
      {/* ce se castiga sau ce se pierde fata de perechea comparata */}
      {cuPereche && pereche.castig && (
        <p className="ajutor">
          <Scris text={formateaza(limba, pereche.castig[limba], alg.nume[limba], numePereche)} />
        </p>
      )}
      <details>
        <summary>{t('tabel')}</summary>
        <table>
          <thead>
            <tr>
              <th>n</th>
              <th>{cuPereche ? alg.nume[limba] : t('costNNumarati')}</th>
              <th>{t('costNFormulaScurt')}</th>
              <th>{t('costNRaport')}</th>
              {cuPereche && <th>{numePereche}</th>}
              {cuPereche && (
                <th>
                  {alg.nume[limba]} / {numePereche}
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {puncte.map((p) => (
              <tr key={p.n}>
                <td>{p.n}</td>
                <td>{p.flopi}</td>
                <td>{fmtNumar(p.formula)}</td>
                <td>{raport(p.flopi, p.formula)}</td>
                {cuPereche && <td>{p.pereche}</td>}
                {cuPereche && <td>{raport(p.flopi, p.pereche!)}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </>
  )
}

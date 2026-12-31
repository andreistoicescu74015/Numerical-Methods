import { useState } from 'react'
import type { Marime, Moment } from '../biblioteca/fisa'
import { usePreferinte } from '../preferinte'
import { useTexte } from '../texte/_comun'
import { CURBA } from '../texte/vederiPas'
import { EtichetaPrag, axaValori, cadru, etichetaPragului, fmtNumar, gradatiiX, loculValorii, useLatime } from './Convergenta'
import './CurbaPasi.css'
import { Formula } from './Formula'
import { Scris, ScrisSvg } from './Scris'

// Valorile unei mărimi la o oprire a rulării.
export interface PunctCurba {
  // pasul urmei la care s-au citit
  pas: number
  // locul pe axa orizontală: pașii încheiați ai buclei
  x: number
  // câte una pentru fiecare curbă; null: mărimea nu are sens la pasul acesta
  valori: (number | null)[]
  // una pentru toate curbele sau câte una pentru fiecare; goală: mărimea nu are prag
  praguri: (number | null)[]
}

const lista = (v: number | number[] | null): (number | null)[] => (Array.isArray(v) ? v : [v]).map((x) => (x !== null && Number.isFinite(x) ? x : null))

// Punctele unei mărimi urmărite, la granițele buclei principale. O mărime care nu se poate calcula pe intrările
// acestea (o matrice înlocuită cu un număr) nu are valori.
export const puncteMarime = (m: Marime, momente: { pas: number; moment: Moment }[]): PunctCurba[] =>
  momente.map(({ pas, moment }) => {
    const incearca = (f?: (x: Moment) => number | number[] | null) => {
      try {
        return f ? lista(f(moment)) : []
      } catch {
        return [null]
      }
    }
    return { pas, x: moment.completi, valori: incearca(m.valoare), praguri: incearca(m.prag?.valoare) }
  })

interface Props {
  puncte: PunctCurba[]
  // ultimul pas al urmei de la care se văd valorile
  pana: number
  // mărimea și ce arată ea; `nume` și `prag` sunt LaTeX
  nume: string
  text: string
  prag?: string
  logaritmic?: boolean
  // numele axei orizontale
  axaX: string
  onPas: (pas: number) => void
}

// Curba unei mărimi de-a lungul rulării, până la oprirea curentă, cu pragul ei. Axa este a întregii rulări, deci nu se
// mișcă de la un pas la altul. O mărime cu mai multe valori, câte una pentru fiecare element, are câte o curbă pentru
// fiecare, cu numărul elementului la capătul ei și cu valorile de acum în legendă.
export function CurbaPasi({ puncte, pana, nume, text, prag, logaritmic = false, axaX, onPas }: Props) {
  const { t } = usePreferinte()
  const tx = useTexte(CURBA)
  const [peste, setPeste] = useState<number | null>(null)
  const [ref, L] = useLatime()

  const toate = puncte.flatMap((p) => [...p.valori, ...p.praguri]).filter((v) => v !== null)
  const cate = Math.max(...puncte.map((p) => p.valori.length))
  const axa = axaValori(toate, logaritmic)
  const introducere = (
    <p className="ajutor">
      <Formula tex={nume} inline />: <Scris text={text.replace(/[^.]$/, '$&.')} /> {axa.logaritmic && tx('logaritmica')}
    </p>
  )
  if (!puncte.some((p) => p.valori.some((v) => v !== null))) return <div className="curba-pasi">{introducere}</div>

  const M = cadru(L, axa)
  const { H, y } = M
  const [x0, x1] = [puncte[0].x, puncte.at(-1)!.x]
  const x = (v: number) => (x1 === x0 ? (M.stanga + L - M.dreapta) / 2 : M.stanga + ((L - M.stanga - M.dreapta) * (v - x0)) / (x1 - x0))
  const latime = (L - M.stanga - M.dreapta) / Math.max(1, puncte.length - 1)

  const vizibile = puncte.filter((p) => p.pas <= pana)
  const curent = vizibile.at(-1)
  const indici = Array.from({ length: cate }, (_, i) => i)
  // bucățile unei curbe: o valoare care lipsește o întrerupe
  const bucati = (ale: PunctCurba[], din: (p: PunctCurba) => number | null | undefined): string[] => {
    const rez: string[][] = [[]]
    for (const p of ale) {
      const v = din(p)
      if (v === null || v === undefined) rez.push([])
      else rez.at(-1)!.push(`${x(p.x)},${y(v)}`)
    }
    return rez.filter((b) => b.length > 1).map((b) => b.join(' '))
  }

  // Pragurile: o listă de valori egale este un singur prag. Unul care nu se schimbă este o dreaptă pe tot graficul,
  // altfel își urmează valorile.
  const praguri = Math.max(...puncte.map((p) => p.praguri.length))
  const egale = puncte.every((p) => p.praguri.every((v) => v === p.praguri[0]))
  const linii = Array.from({ length: egale ? Math.min(praguri, 1) : praguri }, (_, i) => {
    const valori = puncte.map((p) => p.praguri[i] ?? null)
    const fix = valori.every((v) => v === valori[0]) ? valori[0] : null
    // înaintea primei valori și unde pragul nu are sens, eticheta ia cea mai apropiată valoare
    const deScris = curent?.praguri[i] ?? valori.find((v) => v !== null) ?? null
    return { i, fix, deScris }
  })
  const pragAcum = linii.flatMap((l) => (l.deScris === null ? [] : [l.deScris]))
  const culoare = (i: number) => (cate > 1 && i < 6 ? ` s-${i + 1}` : cate > 1 ? ' s-rest' : '')
  const alPragului = (i: number) => (linii.length > 1 ? culoare(i) : '')

  // locurile de pe grafic ale valorilor unei curbe
  const locuri = (ale: PunctCurba[], i: number) =>
    ale.flatMap((p) => {
      const v = p.valori[i] ?? null
      return v === null ? [] : [{ x: x(p.x), y: y(v) }]
    })
  // câte un prag pentru fiecare curbă: valorile lor stau în legendă, lângă ale curbelor
  const etichetaP = prag !== undefined && pragAcum.length > 0 ? etichetaPragului(prag, linii.length > 1 && cate > 1 ? undefined : pragAcum.map(fmtNumar).join(', '), pragAcum.map(y), indici.map((i) => locuri(puncte, i)), L, M) : null
  const scrise = curent ? indici.map((i) => curent.valori[i] ?? null) : []
  // o singură curbă are valoarea lângă punctul curent; la mai multe, numerele elementelor stau unul sub altul
  const singura = cate === 1 && curent && scrise[0] !== null ? { v: scrise[0], ...loculValorii(locuri(vizibile, 0), fmtNumar(scrise[0]), L, M, etichetaP?.cutie) } : null
  const capete: { i: number; y: number }[] = []
  if (cate > 1 && curent)
    for (const c of scrise.flatMap((v, i) => (v === null ? [] : [{ i, y: y(v) }])).sort((a, b) => a.y - b.y)) capete.push({ ...c, y: Math.max(c.y, (capete.at(-1)?.y ?? -Infinity) + 12) })

  const ales = peste !== null && peste < vizibile.length ? vizibile[peste] : null
  const scrie = (v: number | null | undefined) => (v === null || v === undefined ? '-' : fmtNumar(v))
  const numarate = vizibile.filter((p) => p.valori.some((v) => v !== null)).length
  const descriere = [
    cate === 1 ? tx('descriere', numarate, scrie(vizibile.flatMap((p) => p.valori[0] ?? []).at(-1))) : tx('descriereMulte', cate, numarate, scrise.map(scrie).join(', ')),
    ...(pragAcum.length ? [tx('descrierePrag', pragAcum.map(fmtNumar).join(', '))] : []),
  ].join('; ')

  return (
    <div className="curba-pasi">
      {introducere}
      <div className="grafic" ref={ref}>
        <svg viewBox={`0 0 ${L} ${H}`} role="img" aria-label={descriere} onPointerLeave={() => setPeste(null)}>
          {axa.gradatii.map((g, k) => (
            <g key={k}>
              <line className="rigla" x1={M.stanga} x2={L - M.dreapta} y1={y(g.v)} y2={y(g.v)} />
              <text className="gradatie" x={M.stanga - 8} y={y(g.v)} textAnchor="end" dominantBaseline="middle">
                <ScrisSvg text={g.text} />
              </text>
            </g>
          ))}
          {gradatiiX(puncte.map((p) => p.x), curent?.x, latime).map((v) => (
            <text key={v} className={v === curent?.x ? 'gradatie curenta' : 'gradatie'} x={x(v)} y={H - M.jos + 15} textAnchor="middle">
              {v}
            </text>
          ))}
          <text className="gradatie" x={(M.stanga + L - M.dreapta) / 2} y={H - 5} textAnchor="middle">
            {axaX}
          </text>
          {linii.map(({ i, fix }) =>
            fix !== null ? (
              <line key={i} className={`prag${alPragului(i)}`} x1={M.stanga} x2={L - M.dreapta} y1={y(fix)} y2={y(fix)} />
            ) : (
              bucati(vizibile, (p) => p.praguri[i]).map((b, k) => <polyline key={`${i}:${k}`} className={`prag${alPragului(i)}`} points={b} />)
            ),
          )}
          {(ales ?? curent) && <line className={ales ? 'rigla tinta' : 'rigla oprire'} x1={x((ales ?? curent)!.x)} x2={x((ales ?? curent)!.x)} y1={M.sus} y2={H - M.jos} />}
          {indici.map((i) => (
            <g key={i} className={`curba${culoare(i)}`}>
              {bucati(vizibile, (p) => p.valori[i]).map((b, k) => (
                <polyline key={k} className="serie" points={b} />
              ))}
              {vizibile.map((p) => {
                const v = p.valori[i] ?? null
                return v === null ? null : <circle key={p.pas} className="punct" cx={x(p.x)} cy={y(v)} r={(ales ?? curent) === p ? 6 : 4} />
              })}
            </g>
          ))}
          {singura && !ales && (
            <text className="eticheta" x={singura.x} y={singura.y} textAnchor={singura.ancora} dominantBaseline="middle">
              {fmtNumar(singura.v)}
            </text>
          )}
          {!ales &&
            capete.map((c) => {
              // la dreapta punctului sau, la capătul graficului, deasupra lui
              const px = x(curent!.x)
              const laCapat = px + 22 > L
              return (
                <text key={c.i} className="eticheta" x={laCapat ? L - 2 : px + 9} y={laCapat ? Math.max(7, c.y - 13) : c.y} textAnchor={laCapat ? 'end' : 'start'} dominantBaseline="middle">
                  {c.i + 1}
                </text>
              )
            })}
          {vizibile.map((p, k) => (
            <rect key={p.pas} className="lovire" x={x(p.x) - latime / 2} y={M.sus} width={latime} height={H - M.sus - M.jos} onPointerEnter={() => setPeste(k)} onClick={() => onPas(p.pas)}>
              <title>{tx('salt')}</title>
            </rect>
          ))}
        </svg>
        {etichetaP && <EtichetaPrag eticheta={etichetaP} L={L} c={M} />}
        {ales && (
          <div className="indiciu" style={{ left: `${(100 * x(ales.x)) / L}%`, top: `${(100 * Math.min(...ales.valori.map((v) => (v === null ? H - M.jos : y(v))))) / H}%` }}>
            <strong>{ales.valori.map(scrie).join(', ')}</strong>
            <span>
              {axaX}: {ales.x}
            </span>
          </div>
        )}
      </div>
      {cate > 1 && (
        <ul className="legenda-curbe">
          {indici.map((i) => (
            <li key={i}>
              <svg className={`mostra curba${culoare(i)}`} viewBox="0 0 22 10" aria-hidden="true">
                <line className="serie" x1="0" y1="5" x2="22" y2="5" />
              </svg>{' '}
              {i + 1}: {scrie(scrise[i])}
              {linii.length > 1 && `, ${tx('prag')} ${scrie(linii[i]?.deScris)}`}
            </li>
          ))}
        </ul>
      )}
      <details>
        <summary>{t('tabel')}</summary>
        <table>
          <thead>
            <tr>
              <th>{axaX}</th>
              {cate === 1 ? (
                <th>
                  <Formula tex={nume} inline />
                </th>
              ) : (
                indici.map((i) => <th key={i}>{tx('element', i + 1)}</th>)
              )}
              {prag !== undefined && linii.length > 0 && (
                <th>
                  <Formula tex={prag} inline />
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {vizibile.map((p) => (
              <tr key={p.pas}>
                <td>{p.x}</td>
                {indici.map((i) => (
                  <td key={i}>{scrie(p.valori[i])}</td>
                ))}
                {prag !== undefined && linii.length > 0 && <td>{linii.map((l) => scrie(p.praguri[l.i])).join(', ')}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  )
}

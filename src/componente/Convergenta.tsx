import { useCallback, useState } from 'react'
import type { Evaluare } from '../motor/analiza'
import { usePreferinte } from '../preferinte'
import { Formula } from './Formula'
import { Scris, ScrisSvg } from './Scris'
import { nrFlopi } from '../i18n'
import './Convergenta.css'

// un punct al graficului: o evaluare a conditiei buclei, cu pasul din urma si rezultatul ei
export type Punct = Evaluare

const OPUS: Record<string, string> = { '<': '≥', '>': '≤', '≤': '>', '≥': '<', '=': '≠', '≠': '=' }

// Relatia dintre cele doua parti, asa cum iese la evaluare: "0.0166 > 0.001" cat timp bucla
// continua, "9.82e-4 ≤ 0.001" la evaluarea care o opreste.
export const relatie = (p: Punct): string => `${fmtNumar(p.stanga)} ${p.adevarat ? p.op : OPUS[p.op]} ${fmtNumar(p.dreapta)}`

interface Props {
  // toate evaluarile conditiei buclei, in ordine
  puncte: Punct[]
  // cate dintre ele au fost deja atinse de pasul curent
  vazute: number
  onPas: (pas: number) => void
  // comparatia cu metoda directa, pentru algoritmii care au una
  nota?: string
}

// Cadrul unui grafic din coloana din dreapta, pentru latimea `L`: intr-o coloana ingusta este mai scund, ca fila sa
// incapa pe un ecran de 720 px. Marginea din stanga este cat cea mai lunga gradatie a axei.
export function cadru(L: number, axa: Axa) {
  const stanga = Math.max(34, 10 + 6.3 * Math.max(...axa.gradatii.map((g) => g.text.length)))
  const m = { sus: 14, jos: 34, stanga, dreapta: 12 }
  const H = m.sus + (L < 320 ? 140 : 180) + m.jos
  const y = (v: number) => H - m.jos - ((H - m.sus - m.jos) * (Math.min(Math.max(axa.scara(v), axa.y0), axa.y1) - axa.y0)) / (axa.y1 - axa.y0)
  return { ...m, H, y }
}
type Cadru = ReturnType<typeof cadru>

interface Loc {
  x: number
  y: number
}
interface Cutie {
  x0: number
  x1: number
  y0: number
  y1: number
}
const sePrind = (a: Cutie, b: Cutie) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1

// cat ocupa un text al graficului, cu putin peste cat masoara
const latimea = (text: string) => 7 * text.length

// Inaltimile unei curbe intre doua locuri de pe axa orizontala, din loc in loc.
const inaltimi = (curba: Loc[], x0: number, x1: number): number[] =>
  Array.from({ length: 13 }, (_, k) => x0 + ((x1 - x0) * k) / 12).flatMap((v) => {
    const i = curba.findIndex((p) => p.x >= v)
    const [p, q] = [curba[i - 1], curba[i]]
    return i < 0 ? [] : !p ? (q.x === v ? [q.y] : []) : [p.y + ((q.y - p.y) * (v - p.x)) / (q.x - p.x)]
  })

export interface EtichetaDePrag {
  // LaTeX; lipsa la un prag scris in pseudocod ca numar, care nu are alt nume decat valoarea lui
  nume?: string
  valoare?: string
  // dedesubtul liniei, nu deasupra ei
  dedesubt: boolean
  cutie: Cutie
}

const NUMAR = /^-?[\d.]+(\s*\\cdot\s*10\^\{-?\d+\})?$/

// Ce scrie si unde sta eticheta unui prag: "tol = 0.001", la stanga, deasupra liniei lui; cand sus nu este loc sau
// curba trece chiar pe acolo, sub ea, apoi la dreapta. La mai multe praguri (`y` are locul fiecaruia), deasupra sau
// dedesubtul tuturor.
export function etichetaPragului(nume: string, valoare: string | undefined, y: number[], curbe: Loc[][], L: number, c: Cadru): EtichetaDePrag {
  const cuNume = !NUMAR.test(nume)
  const scris = `${cuNume ? nume.replace(/\\math[a-z]+|[{}\s]|\\[,!;]/g, '').replace(/\\[a-z]+/g, 'x') : ''}${valoare === undefined ? '' : `${cuNume ? ' = ' : ''}${valoare}`}`
  const [sus, jos] = [Math.min(...y), Math.max(...y)]
  const w = latimea(scris) + 4
  const locuri = [c.stanga + 3, L - c.dreapta - w].flatMap((x0) => [
    ...(sus >= c.sus + 20 ? [{ dedesubt: false, cutie: { x0, x1: x0 + w, y0: sus - 20, y1: sus - 2 } }] : []),
    ...(jos + 20 <= c.H - c.jos ? [{ dedesubt: true, cutie: { x0, x1: x0 + w, y0: jos + 2, y1: jos + 20 } }] : []),
  ])
  // 7 px: cat iese un punct al curbei in afara liniei ei
  const liber = ({ cutie: { x0, x1, y0, y1 } }: (typeof locuri)[number]) => !curbe.some((l) => inaltimi(l, x0, x1).some((v) => v > y0 - 7 && v < y1 + 7))
  return { nume: cuNume ? nume : undefined, valoare, ...(locuri.find(liber) ?? locuri[0]) }
}

// Numele este LaTeX, deci eticheta nu poate sta in SVG.
export function EtichetaPrag({ eticheta: { nume, valoare, dedesubt, cutie }, L, c }: { eticheta: EtichetaDePrag; L: number; c: Cadru }) {
  return (
    <span className={`nume-prag${dedesubt ? ' dedesubt' : ''}`} style={{ left: `${(100 * cutie.x0) / L}%`, top: `${(100 * (dedesubt ? cutie.y0 : cutie.y1)) / c.H}%` }}>
      {nume !== undefined && <Formula tex={nume} inline />}
      {nume !== undefined && valoare !== undefined && ' = '}
      {valoare}
    </span>
  )
}

// Locul valorii scrise langa ultimul punct al unei curbe: primul prin care nu trece curba si in care nu este deja o
// eticheta. La dreapta punctului curba inca nu a ajuns; la capatul graficului nu mai este loc acolo, deci sub punct,
// deasupra lui, chiar langa el sau, la urma, deasupra curbei.
export function loculValorii(curba: Loc[], text: string, L: number, c: Cadru, ocupat?: Cutie): Loc & { ancora: 'start' | 'end' } {
  const { x, y } = curba.at(-1)!
  const w = latimea(text)
  // locul de aici este capatul din dreapta al textului
  const cutie = (l: Loc): Cutie => ({ x0: l.x - w, x1: l.x, y0: l.y - 8, y1: l.y + 8 })
  const prins = (l: Loc) => !!ocupat && sePrind(cutie(l), ocupat)
  if (x + 14 + w <= L && !prins({ x: x + 10 + w, y })) return { x: x + 10, y, ancora: 'start' }
  const capat = Math.min(x + 5, L - 2)
  const locuri: Loc[] = [{ x: x - 8, y: y + 18 }, { x: capat, y: y - 14 }, { x: x - 11, y }, { x: x - 9, y: y - 8 }, { x: x - 12, y: y - 5 }]
  const pe = (l: Loc) => inaltimi(curba, l.x - w, Math.min(l.x, x))
  const liber = (l: Loc) => l.y >= 9 && l.y <= c.H - c.jos && pe(l).every((v) => Math.abs(v - l.y) >= 10) && !prins(l)
  const deasupra = { x: capat, y: Math.max(9, Math.min(...pe({ x: capat, y })) - 13) }
  return { ...(locuri.find(liber) ?? (ocupat && prins(deasupra) ? { x: capat, y: Math.max(9, ocupat.y0 - 9) } : deasupra)), ancora: 'end' }
}

// Gradatiile axei orizontale, din `pas` in `pas`, cu cea a punctului curent mereu printre ele; o vecina peste al carei
// text ar cadea el lipseste.
export const gradatiiX = (toate: number[], curent: number | undefined, latimeaUneia: number): number[] => {
  const pas = Math.max(1, Math.ceil((toate.length - 1) / 8))
  return toate.filter((v, k) => v === curent || (k % pas === 0 && (curent === undefined || Math.abs(k - toate.indexOf(curent)) * latimeaUneia >= 18)))
}

// cea mai mica valoare pozitiva care isi are locul ei pe scara logaritmica
const MINIM_LOG = 1e-16

const SUPER: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' }
export const putere = (k: number): string => (k === 0 ? '1' : k === 1 ? '10' : `10${[...String(k)].map((c) => SUPER[c]).join('')}`)

export function fmtNumar(x: number): string {
  if (!Number.isFinite(x)) return String(x)
  if (x === 0) return '0'
  const a = Math.abs(x)
  // 1e-6, nu 1.00e-6
  return a >= 1e-3 && a < 1e5 ? String(Number(x.toPrecision(4))) : x.toExponential(2).replace(/\.?0+e/, 'e')
}

// Latimea graficului in pixeli CSS. viewBox-ul o urmeaza, ca textul din SVG sa iasa la marimea
// din CSS, nu micsorat odata cu panoul; pana la prima masurare (si in jsdom) ramane 600.
export function useLatime() {
  const [latime, setLatime] = useState(600)
  const ref = useCallback((el: HTMLDivElement | null) => {
    if (!el || typeof ResizeObserver === 'undefined') return
    // masurat si acum, nu doar la prima notificare a observatorului, care vine abia cu un cadru nou
    const w0 = Math.round(el.getBoundingClientRect().width)
    if (w0 > 0) setLatime(w0)
    const o = new ResizeObserver(([e]) => {
      const w = Math.round(e.contentRect.width)
      if (w > 0) setLatime(w)
    })
    o.observe(el)
    return () => o.disconnect()
  }, [])
  return [ref, latime] as const
}

// Pasi rotunzi (1, 2, 5 ori o putere a lui 10) pentru o axa liniara.
export function gradatii(min: number, max: number, cate: number): number[] {
  if (max <= min) return [min]
  const brut = (max - min) / cate
  const p = 10 ** Math.floor(Math.log10(brut))
  const pas = [1, 2, 5, 10].map((f) => f * p).find((s) => s >= brut)!
  const rez: number[] = []
  for (let v = Math.ceil(min / pas) * pas; v <= max + pas * 1e-9; v += pas) rez.push(Number(v.toPrecision(12)))
  return rez
}

export interface Axa {
  logaritmic: boolean
  // capetele axei: puteri ale lui 10 pe scara logaritmica, valori pe cea liniara
  y0: number
  y1: number
  // locul unei valori pe axa (logaritmul ei pe scara logaritmica)
  scara: (v: number) => number
  gradatii: { v: number; text: string }[]
}

// Axa verticala pentru valorile unei conditii de oprire: logaritmica daca valorile sunt pozitive
// si se intind pe mai mult de un ordin si jumatate de marime, altfel liniara. Zero nu are
// logaritm: primeste o treapta a lui, sub cea mai mica putere a lui 10, ca un reziduu exact nul
// sa nu se confunde cu pragul. `cere`: scara logaritmica se ia si la valori apropiate, cat timp sunt pozitive.
export function axaValori(valori: number[], cere = false): Axa {
  const pozitive = valori.every((v) => v >= 0) && valori.some((v) => v > 0)
  const maxim = Math.max(...valori)
  const minimPozitiv = Math.max(Math.min(...valori.filter((v) => v > 0)), MINIM_LOG)
  const logaritmic = pozitive && (cere || maxim / minimPozitiv >= 50)
  const areZero = logaritmic && valori.some((v) => v < MINIM_LOG)
  const y0 = logaritmic ? Math.floor(Math.log10(minimPozitiv)) - (areZero ? 1 : 0) : Math.min(0, ...valori)
  const y1 = logaritmic ? Math.max(Math.ceil(Math.log10(maxim)), y0 + 1) : maxim === y0 ? y0 + 1 : maxim
  const scara = (v: number) => (!logaritmic ? v : v < MINIM_LOG ? y0 : Math.log10(v))
  const pasY = logaritmic ? Math.max(1, Math.ceil((y1 - y0) / 6)) : 0
  const grad = logaritmic
    ? Array.from({ length: Math.floor((y1 - y0) / pasY) + 1 }, (_, k) => y0 + k * pasY).map((e) => (areZero && e === y0 ? { v: 0, text: '0' } : { v: 10 ** e, text: putere(e) }))
    : gradatii(y0, y1, 4).map((v) => ({ v, text: fmtNumar(v) }))
  return { logaritmic, y0, y1, scara, gradatii: grad }
}

// Cum se apropie marimea din conditia buclei "cat timp" de prag, iteratie cu iteratie. Punctele
// apar pe masura ce urma ajunge la ele; tabelul de dedesubt are aceleasi valori.
export function Convergenta({ puncte, vazute, onPas, nota }: Props) {
  const { t, limba } = usePreferinte()
  const [peste, setPeste] = useState<number | null>(null)
  const [ref, L] = useLatime()
  if (puncte.length < 2) return null

  const axa = axaValori(puncte.flatMap((p) => [p.stanga, p.dreapta]))
  const { logaritmic, gradatii: gradY } = axa
  const M = cadru(L, axa)
  const { H, y } = M
  const coloana = (L - M.stanga - M.dreapta) / (puncte.length - 1)
  const x = (k: number) => M.stanga + coloana * k

  const vizibile = puncte.slice(0, vazute)
  const ultim = vizibile.at(-1)
  const prag = (ultim ?? puncte[0]).dreapta
  // pragul e o dreapta cand partea din dreapta a conditiei nu se schimba; altfel isi urmeaza valorile
  const pragFix = puncte.every((p) => p.dreapta === puncte[0].dreapta)
  const gradX = gradatiiX(puncte.map((p) => p.iter), ultim?.iter, coloana)
  const locuri = puncte.map((p) => ({ x: x(p.iter), y: y(p.stanga) }))
  const alPragului = etichetaPragului(puncte[0].texDreapta, fmtNumar(prag), [y(prag)], [locuri], L, M)
  const eticheta = ultim && loculValorii(locuri.slice(0, vazute), fmtNumar(ultim.stanga), L, M, alPragului.cutie)
  const ales = peste !== null && peste < vizibile.length ? vizibile[peste] : null

  return (
    <>
      <p className="ajutor">
        <Formula tex={puncte[0].texStanga} inline /> {t('convergentaFata')} <Formula tex={puncte[0].texDreapta} inline />
        {'. '}
        {t(logaritmic ? 'convergentaLog' : 'convergentaLiniar')}
      </p>
      <div className="grafic" ref={ref}>
        <svg viewBox={`0 0 ${L} ${H}`} role="img" aria-label={t('convergentaDescriere', Math.max(vizibile.length - 1, 0), ultim ? fmtNumar(ultim.stanga) : '', fmtNumar(prag))} onPointerLeave={() => setPeste(null)}>
          {gradY.map((g, k) => (
            <g key={k}>
              <line className="rigla" x1={M.stanga} x2={L - M.dreapta} y1={y(g.v)} y2={y(g.v)} />
              <text className="gradatie" x={M.stanga - 8} y={y(g.v)} textAnchor="end" dominantBaseline="middle">
                <ScrisSvg text={g.text} />
              </text>
            </g>
          ))}
          {gradX.map((k) => (
            <text key={k} className={k === ultim?.iter ? 'gradatie curenta' : 'gradatie'} x={x(k)} y={H - M.jos + 15} textAnchor="middle">
              {k}
            </text>
          ))}
          <text className="gradatie" x={(M.stanga + L - M.dreapta) / 2} y={H - 5} textAnchor="middle">
            {t('iteratia')}
          </text>
          {pragFix ? (
            <line className="prag" x1={M.stanga} x2={L - M.dreapta} y1={y(prag)} y2={y(prag)} />
          ) : (
            vizibile.length > 1 && <polyline className="prag" points={vizibile.map((p) => `${x(p.iter)},${y(p.dreapta)}`).join(' ')} />
          )}
          {ales && <line className="rigla tinta" x1={x(ales.iter)} x2={x(ales.iter)} y1={M.sus} y2={H - M.jos} />}
          {vizibile.length > 1 && <polyline className="serie" points={vizibile.map((p) => `${x(p.iter)},${y(p.stanga)}`).join(' ')} />}
          {vizibile.map((p) => (
            <circle key={p.iter} className="punct" cx={x(p.iter)} cy={y(p.stanga)} r={(ales ?? ultim)?.iter === p.iter ? 6 : 4} />
          ))}
          {ultim && eticheta && !ales && (
            <text className="eticheta" x={eticheta.x} y={eticheta.y} textAnchor={eticheta.ancora} dominantBaseline="middle">
              {fmtNumar(ultim.stanga)}
            </text>
          )}
          {vizibile.map((p, k) => (
            <rect key={p.iter} className="lovire" x={x(p.iter) - coloana / 2} y={M.sus} width={coloana} height={H - M.sus - M.jos} onPointerEnter={() => setPeste(k)} onClick={() => onPas(p.pas)}>
              <title>{t('convergentaSalt')}</title>
            </rect>
          ))}
        </svg>
        <EtichetaPrag eticheta={alPragului} L={L} c={M} />
        {ales && (
          <div className="indiciu" style={{ left: `${(x(ales.iter) / L) * 100}%`, top: `${(y(ales.stanga) / H) * 100}%` }}>
            <strong>{fmtNumar(ales.stanga)}</strong>
            <span>
              {t('iteratia')} {ales.iter} · {nrFlopi(limba, ales.flopi)}
            </span>
          </div>
        )}
      </div>
      {nota && (
        <p className="ajutor">
          <Scris text={nota} />
        </p>
      )}
      <details>
        <summary>{t('tabel')}</summary>
        <table>
          <thead>
            <tr>
              <th>{t('iteratia')}</th>
              <th>
                <Formula tex={puncte[0].texStanga} inline />
              </th>
              <th>
                <Formula tex={puncte[0].texDreapta} inline />
              </th>
              <th>{t('flopiAntet')}</th>
            </tr>
          </thead>
          <tbody>
            {vizibile.map((p) => (
              <tr key={p.iter}>
                <td>{p.iter}</td>
                <td>{fmtNumar(p.stanga)}</td>
                <td>{fmtNumar(p.dreapta)}</td>
                <td>{p.flopi}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </>
  )
}

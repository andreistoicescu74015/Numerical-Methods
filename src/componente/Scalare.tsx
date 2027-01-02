import { useMemo, useState } from 'react'
import type { CheieText } from '../i18n'
import type { Program } from '../motor/ast'
import { GRUPURI_ALGORITMI, BIBLIOTECA, algoritm, marimiDin, type Algoritm } from '../biblioteca'
import { nrIteratii } from '../comparatie'
import type { Intrari, Rezultat } from '../motor/interpretor'
import { formeDin, numara, type CheieEroareNumarare } from '../motor/numarare'
import { usePreferinte } from '../preferinte'
import { relatii } from '../relatii'
import {
  DIMENSIUNI_MARI,
  FORMULE_CURS,
  OCTETI,
  VITEZE,
  aceleasiForme,
  aduna,
  areEroare,
  costLaScara,
  depindeDeIter,
  dinCost,
  evalueaza,
  exponent,
  flopiLa,
  fmtMare,
  fmtOcteti,
  fmtTimp,
  gradul,
  latexPolinom,
  maiIeftin,
  scalatBiblioteca,
  scalatPropriu,
  scaleaza,
  serieBiblioteca,
  serieCurs,
  textDominant,
  textForme,
  textPolinom,
  tineLa,
  type Polinom,
  type Serie,
} from '../scalare'
import { textSursa } from '../surse'
import { useTexte } from '../texte/_comun'
import { SCALARE } from '../texte/scalare'
import { putere, useLatime } from './Convergenta'
import { despartite } from './CostPeN'
import { Formula } from './Formula'

interface Props {
  // algoritmul din biblioteca al carui pseudocod ruleaza neschimbat; null pentru pseudocod propriu
  alg: Algoritm | null
  program: Program
  intrari: Intrari
  rez: Rezultat
  // numaratoarea se face doar cu panoul deschis
  deschis: boolean
}

const H = 260
const M = { sus: 14, jos: 34, stanga: 54, dreapta: 96 }
// capetele axei n: de la 2 la 10⁶
const N_MIN = 2
const N_MAX = 1e6
const ESANTIOANE = 60
const MAX_SERII = 5
// iteratiile cerute se numara si direct, la n mic; peste atat ar dura
const ITER_MAX = 10000
// o eticheta mai lunga nu incape la capatul curbei; ramane id-ul
const ETICHETA_MAX = 14

const CURENT = 'curent'

const CHEI_ERORI: Record<CheieEroareNumarare, CheieText> = {
  nedefinit: 'numarareNedefinit',
  nuEsteTablou: 'numarareNuEsteTablou',
  operatie: 'numarareOperatie',
  functie: 'numarareFunctie',
  pasZero: 'numararePasZero',
  buclaInfinita: 'numarareBuclaInfinita',
  indiceNeintreg: 'numarareIndiceNeintreg',
  argumentLipsa: 'numarareArgumentLipsa',
  modulTablou: 'numarareModulTablou',
  algoritmNecunoscut: 'numarareAlgoritmNecunoscut',
  apelTinta: 'numarareApelTinta',
}

// Costul la scara al pseudocodului rulat: formula in n aflata din pseudocod, verificarea ei pe
// rularea curenta, flopii fiecarei linii, tabelul la n mari cu timp si memorie, apoi graficul
// log-log cu alti algoritmi din biblioteca sau formule din curs si pragurile de la care unul
// costa mai putin decat altul. Componenta primeste o cheie noua la fiecare algoritm, deci
// alegerile (iter, seriile) pornesc de la zero cu el.
export function Scalare({ alg, program, intrari, rez, deschis }: Props) {
  const { t, limba } = usePreferinte()
  const text = useTexte(SCALARE)
  const [iterText, setIterText] = useState<string | null>(null)
  const [viteza, setViteza] = useState(0)
  const [alese, setAlese] = useState<string[] | null>(null)
  const [peste, setPeste] = useState<number | null>(null)
  const [ref, L] = useLatime()

  // numaratoarea pe formele reale, fara iteratii, spune care bucla pe date e prima; iteratiile ei
  // se masoara pe rulare (evaluarile conditiei, fara ultima)
  const formeReale = useMemo(() => formeDin(intrari), [intrari])
  const sondaj = useMemo(() => {
    if (!deschis) return null
    try {
      return numara(program, formeReale, 0)
    } catch {
      return null
    }
  }, [deschis, program, formeReale])
  const masurate = useMemo(() => {
    const linie = sondaj?.liniiCatTimp[0]
    if (linie === undefined) return 0
    return Math.max(rez.pasi.filter((p) => p.iteratie?.linie === linie).length - 1, 0)
  }, [sondaj, rez])
  const iterTastat = iterText === null ? NaN : Math.floor(Number(iterText))
  const iter = Number.isFinite(iterTastat) && iterTastat >= 1 ? Math.min(iterTastat, ITER_MAX) : masurate || 10

  const scalat = useMemo(() => (deschis ? (alg ? scalatBiblioteca(alg, intrari) : scalatPropriu(intrari)) : null), [deschis, alg, intrari])
  const cost = useMemo(() => (scalat ? costLaScara(program, scalat, iter, { forme: formeReale, iter: masurate }) : null), [scalat, program, iter, formeReale, masurate])

  // seriile de comparat: primele rude ale algoritmului, pana la alegerea utilizatorului
  const implicite = useMemo(() => (alg ? relatii(alg.id).slice(0, 3).map((r) => r.alg.id) : []), [alg])
  const ids = useMemo(() => (alese ?? implicite).filter((x, k, toate) => x !== alg?.id && toate.indexOf(x) === k), [alese, implicite, alg])
  const serii = useMemo((): Serie[] => {
    const curent = cost && dinCost(cost)
    if (!curent) return []
    const altele = ids.map((id) => serieBiblioteca(id, iter) ?? serieCurs(id)).filter((s): s is Serie => s !== null)
    return [{ id: CURENT, titlu: alg?.titlu ?? { ro: '', en: '' }, extrageri: scalat?.extrageri, ...curent }, ...altele]
  }, [cost, scalat, alg, ids, iter])

  if (!deschis) return null
  if (!scalat) return <p className="ajutor">{t('scalareFaraTablouri')}</p>
  if (!cost) return null
  // Cand trecerile buclelor depind de date, numaratoarea nu este nici costul, nici o margine a lui: in locul ei se
  // arata formula de cost a algoritmului. Tot de date depind cand numaratoarea nu mai iese dintr-o bucla pe contoare
  // din care rularea a iesit.
  if (areEroare(cost) ? cost.cheie === 'buclaInfinita' && rez.final === 'gata' : cost.laN0.treceri === 'dinDate') {
    const estimat = alg && (rez.final === 'gata' ? text('estimat', alg.cost[limba], Math.round(alg.estimare(marimiDin(intrari, nrIteratii(rez), rez.scalari))), rez.flopi) : t('scalareCost', alg.cost[limba]))
    return (
      <p className="ajutor">
        {text('treceriDinDate')}
        {estimat && ` ${estimat}`}
      </p>
    )
  }

  if (areEroare(cost)) return <p className="ajutor">{t('scalareEroare', t(CHEI_ERORI[cost.cheie], cost.arg))}</p>

  const n0 = scalat.n0
  const ajustare = cost.flopi
  const laN0 = cost.laN0
  const laRulare = cost.laRulare
  const polinomLa = (n: number): number => (ajustare ? flopiLa(program, scalat, iter, ajustare, n) : NaN)
  const elementeLa = (n: number): number => {
    if (cost.memorie && tineLa(cost.memorie, n)) return evalueaza(cost.memorie.polinom, n)
    return n <= 60 ? numara(program, scalat.forme(n), 1).elemente : NaN
  }
  const grad = ajustare ? gradul(ajustare.polinom) : 0
  const dimensiuni = [...new Set([n0, ...DIMENSIUNI_MARI])].sort((a, b) => a - b)
  const cuIter = depindeDeIter(cost)

  // Verificarea pe rularea curenta: formula, la iteratiile rularii, da exact flopii ei; daca nu,
  // macar numaratoarea pe formele reale ii da; altfel diferenta, cu motivele ei.
  const laIterRulare = (): number | null => {
    if (!ajustare || !tineLa(ajustare, n0) || !aceleasiForme(scalat.forme(n0), formeReale)) return null
    if (!laN0.catTimp) return evalueaza(ajustare.polinom, n0)
    if (cost.afin && cost.fix && cost.peIteratie) return evalueaza(aduna(cost.fix.polinom, scaleaza(cost.peIteratie.polinom, masurate)), n0)
    return null
  }
  const exactFormula = laIterRulare() === rez.flopi
  const exactNumarare = laRulare.flopi === rez.flopi
  const motive: CheieText[] = []
  if (!exactNumarare) {
    if (rez.final !== 'gata') motive.push('scalareRulareOprita')
    // cu mai putine treceri decat rularea, formula nu este o margine superioara, iar bucla numarata nu foloseste iter
    if (laRulare.ramuraAleasa && laN0.treceri === 'stiute') motive.push('scalareRamura')
    if (laRulare.indiceDinDate) motive.push('scalareIndice')
    if (laRulare.apelIterativ && laN0.treceri === 'stiute') motive.push('scalareApelIterativ')
  }
  const verificare = exactFormula
    ? t('scalareVerificatOk', n0, rez.flopi)
    : exactNumarare
      ? aceleasiForme(scalat.forme(n0), formeReale)
        ? t('scalareVerificatNumarare', rez.flopi)
        : t('scalareVerificatForme', textForme(formeReale), rez.flopi)
      : t('scalareVerificatNu', laRulare.flopi, rez.flopi)

  // formula: la metodele iterative cu cost afin in iter, cu iter in fata costului unei iteratii
  // partea fixa trece pe al doilea rand, ca formula sa incapa in sertar
  const tex = !ajustare
    ? ''
    : cuIter && cost.afin && cost.fix && cost.peIteratie
      ? `\\begin{aligned} N(n) &= \\mathit{iter} \\cdot \\left( ${latexPolinom(cost.peIteratie.polinom)} \\right)${cost.fix.polinom.length ? ` \\\\ &\\quad + ${latexPolinom(cost.fix.polinom)}` : ''} \\end{aligned}`
      : `N(n) = ${latexPolinom(ajustare.polinom)}`

  const numeSerie = (s: Serie): string => (s.id === CURENT ? (alg ? alg.nume[limba] : t('propriu')) : (s.nume?.[limba] ?? s.titlu[limba].split(', ')[0]))
  const eticheta = (s: Serie): string => {
    const nume = numeSerie(s)
    if (nume.length <= ETICHETA_MAX) return nume
    return s.id === CURENT ? (alg ? alg.id : t('scalarePropriuScurt')) : s.id
  }
  // Numele spune pentru cate treceri sau extrageri este formula: fara el, un cost pentru cateva iteratii sau pentru cele
  // mai putine treceri s-ar citi ca un cost intreg.
  const numeCuTreceri = (s: Serie): string => {
    const nume = s.iteratii === undefined ? numeSerie(s) : t('scalareCuIter', numeSerie(s), s.iteratii)
    const cuPar = s.par ? text('cuPar', nume) : nume
    const cuExtrageri = s.extrageri === undefined ? cuPar : text('cuExtrageri', cuPar, s.extrageri)
    return s.treceri === 'minime' ? text('cuMinime', cuExtrageri) : cuExtrageri
  }
  const curent = serii[0]
  const altele = serii.slice(1)
  const faraSerie = ids.filter((id) => !altele.some((s) => s.id === id))

  // graficul log-log
  const esantioane = Array.from({ length: ESANTIOANE }, (_, k) => N_MIN * (N_MAX / N_MIN) ** (k / (ESANTIOANE - 1)))
  const puncte = serii.map((s) => esantioane.map((n) => (n >= s.deLa ? evalueaza(s.polinom, n) : NaN)).map((v) => (v > 0 ? v : NaN)))
  const valori = puncte.flat().filter((v) => Number.isFinite(v))
  const y0 = valori.length ? Math.floor(Math.log10(Math.min(...valori))) : 0
  const y1 = valori.length ? Math.max(Math.ceil(Math.log10(Math.max(...valori))), y0 + 1) : 1
  const pasY = Math.max(1, Math.ceil((y1 - y0) / 5))
  const gradY: number[] = []
  for (let k = y0; k <= y1; k += pasY) gradY.push(k)
  const x = (n: number) => M.stanga + ((L - M.stanga - M.dreapta) * (Math.log10(n) - Math.log10(N_MIN))) / (Math.log10(N_MAX) - Math.log10(N_MIN))
  const y = (v: number) => H - M.jos - ((H - M.sus - M.jos) * (Math.log10(v) - y0)) / (y1 - y0)
  const linie = (p: number[]) =>
    p
      .map((v, k) => (Number.isFinite(v) ? `${x(esantioane[k])},${y(v)}` : null))
      .filter((s) => s !== null)
      .join(' ')
  const ultimele = puncte.map((p) => p.at(-1)!)
  const yEtichete = despartite(ultimele.map((v) => (Number.isFinite(v) ? y(v) : H)))
  const ales = peste !== null ? esantioane[peste] : null

  const raport = (s: Serie): string => {
    if (!curent) return ''
    const nMin = Math.max(curent.deLa, s.deLa, 2)
    const r = maiIeftin(curent.polinom, s.polinom, nMin)
    const a = numeCuTreceri(curent)
    const b = numeCuTreceri(s)
    if (r.fel === 'mereu') return t('scalareMereu', a, b, nMin)
    if (r.fel === 'niciodata') return t('scalareNiciodata', a, b, nMin)
    if (!('n' in r)) return t('scalareEgal', a, b)
    // cu o formulă doar pentru n par, pragul este cel mai apropiat n par la care propoziția ține
    const rest = curent.par || s.par ? r.n % 2 : 0
    return r.fel === 'deLa' ? t('scalareDeLa', a, b, fmtMare(r.n + rest)) : t('scalarePanaLa', a, b, fmtMare(r.n - rest))
  }

  const schimba = (id: string, bifat: boolean) => setAlese(bifat ? [...ids, id] : ids.filter((x) => x !== id))
  const numar = (v: number): string => (Number.isFinite(v) ? fmtMare(v) : '–')
  const timp = (flopi: number): string => {
    if (!Number.isFinite(flopi)) return '–'
    const { v, u } = fmtTimp(flopi / VITEZE[viteza])
    return `${v} ${u === 'zile' || u === 'ani' ? t(u) : u}`
  }
  const unitatePondere = ajustare ? polinomLa(N_MAX) : 0
  const pondere = (p: Polinom | null): string => {
    if (!p || !(unitatePondere > 0)) return ''
    const procent = (100 * evalueaza(p, N_MAX)) / unitatePondere
    return procent < 0.01 ? '< 0.01 %' : `${Number(procent.toPrecision(3))} %`
  }
  const grupuri = [...GRUPURI_ALGORITMI.map((g) => ({ titlu: g.titlu[limba], serii: BIBLIOTECA.filter((a) => a.grup === g.id && a.id !== alg?.id).map((a) => ({ id: a.id, nume: a.titlu[limba] })) })), { titlu: t('scalareFormuleCurs'), serii: FORMULE_CURS.map((f) => ({ id: f.id, nume: f.titlu[limba] })) }]

  return (
    <>
      <p className="ajutor">{t('scalareAjutor')}</p>
      <div className="scalare-simboluri">
        <Formula tex={scalat.simboluri} inline />
        {cuIter && (
          <label>
            <span>iter</span>
            <input type="number" min={1} max={ITER_MAX} step={1} value={iterText ?? String(iter)} onChange={(e) => setIterText(e.target.value)} aria-label={t('scalareIter')} />
            <span className="ajutor">
              {t('scalareIter')}
              {masurate > 0 ? `; ${t('scalareIterMasurat', masurate)}` : ''}
            </span>
          </label>
        )}
      </div>
      {ajustare ? (
        <>
          <Formula tex={tex} />
          <p className="ajutor">
            {grad === 0
              ? t('scalareConstant', textPolinom(ajustare.polinom))
              : cuIter
                ? t('scalareDominantIter', iter, textDominant(ajustare.polinom), exponent(grad), 10 ** grad)
                : t('scalareDominant', textDominant(ajustare.polinom), exponent(grad), 10 ** grad)}
            {alg && ` ${t('scalareCost', alg.cost[limba])}`}
          </p>
          <p className="ajutor">
            {verificare}
            {motive.map((m) => ` ${t(m)}`).join('')} {t('scalareValabil', ajustare.deLa, ajustare.verificatLa.join(', '))}
            {ajustare.par && ` ${text('doarPar')}`}
            {laN0.treceri === 'minime' && ` ${text('treceriMinime')}`}
            {laN0.oprit && ` ${t('scalareOprit', iter)}`}
            {cuIter && !cost.afin && ` ${t('scalareNeafin', iter)}`}
          </p>
          {cost.peLinii.length > 1 && (
            <details>
              <summary>{t('scalarePeLinii')}</summary>
              <table>
                <thead>
                  <tr>
                    <th>{t('scalareLinia')}</th>
                    <th>{t('scalareLaN', n0)}</th>
                    <th>{t('scalareFormula')}</th>
                    <th>{t('scalarePondere')}</th>
                  </tr>
                </thead>
                <tbody>
                  {cost.peLinii.map((l) => (
                    <tr key={l.linie}>
                      <td>{l.linie}</td>
                      <td className="numar">{l.laN0}</td>
                      <td>{l.polinom ? textPolinom(l.polinom) : '–'}</td>
                      <td className="numar">{pondere(l.polinom)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          )}
          <label className="alegere-comparatie">
            {t('scalareViteza')}
            <select value={viteza} onChange={(e) => setViteza(Number(e.target.value))}>
              {VITEZE.map((v, k) => (
                <option key={v} value={k}>
                  {t('scalareFlopiPeS', exponent(Math.round(Math.log10(v))))}
                </option>
              ))}
            </select>
          </label>
          <table className="scalare-tabel">
            <thead>
              <tr>
                <th>n</th>
                <th>{t('scalareFlopi')}</th>
                <th>{t('scalareTimp')}</th>
                <th>{t('scalareMemorie')}</th>
              </tr>
            </thead>
            <tbody>
              {dimensiuni.map((n) => {
                const f = polinomLa(n)
                const e = elementeLa(n)
                return (
                  <tr key={n}>
                    <td className="numar">
                      {fmtMare(n)}
                      {n === n0 && <span className="ajutor"> ({t('scalareAcum')})</span>}
                    </td>
                    <td className="numar">{numar(f)}</td>
                    <td className="numar">{timp(f)}</td>
                    <td className="numar">{Number.isFinite(e) ? fmtOcteti(e * OCTETI) : '–'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          <p className="ajutor">{t('scalareTimpAjutor')}</p>
          <fieldset className="scalare-serii">
            <legend>{t('scalareCompara', MAX_SERII)}</legend>
            {grupuri
              .filter((g) => g.serii.length > 0)
              .map((g) => (
                <div key={g.titlu} className="grup-serii">
                  <span className="ajutor">{g.titlu}</span>
                  {g.serii.map((s) => {
                    const bifat = ids.includes(s.id)
                    return (
                      <label key={s.id}>
                        <input type="checkbox" checked={bifat} disabled={!bifat && ids.length >= MAX_SERII} onChange={(e) => schimba(s.id, e.target.checked)} />
                        {s.nume}
                      </label>
                    )
                  })}
                </div>
              ))}
          </fieldset>
          {serii.length > 1 && (
            <ul className="legenda-cost">
              {serii.map((s, k) => (
                <li key={s.id}>
                  <svg className="mostra" viewBox="0 0 18 10" aria-hidden="true">
                    <line className={`serie s-${k + 1}`} x1="0" y1="5" x2="18" y2="5" />
                  </svg>{' '}
                  {numeCuTreceri(s)}
                </li>
              ))}
            </ul>
          )}
          <div className="grafic" ref={ref}>
            <svg viewBox={`0 0 ${L} ${H}`} role="img" aria-label={t('scalareGraficDescriere', serii.map((s, k) => `${numeCuTreceri(s)}: ${numar(ultimele[k])}`).join('; '))} onPointerLeave={() => setPeste(null)}>
              {gradY.map((k) => (
                <g key={k}>
                  <line className="rigla" x1={M.stanga} x2={L - M.dreapta} y1={y(10 ** k)} y2={y(10 ** k)} />
                  <text className="gradatie" x={M.stanga - 8} y={y(10 ** k)} textAnchor="end" dominantBaseline="middle">
                    {putere(k)}
                  </text>
                </g>
              ))}
              {[1, 2, 3, 4, 5, 6].map((k) => (
                <g key={k}>
                  <line className="rigla" x1={x(10 ** k)} x2={x(10 ** k)} y1={M.sus} y2={H - M.jos} />
                  <text className="gradatie" x={x(10 ** k)} y={H - M.jos + 16} textAnchor="middle">
                    {putere(k)}
                  </text>
                </g>
              ))}
              <text className="gradatie" x={(M.stanga + L - M.dreapta) / 2} y={H - 4} textAnchor="middle">
                n
              </text>
              {ales !== null && <line className="rigla tinta" x1={x(ales)} x2={x(ales)} y1={M.sus} y2={H - M.jos} />}
              {serii.map((s, k) => (
                <polyline key={s.id} className={`serie s-${k + 1}`} points={linie(puncte[k])} />
              ))}
              {serii.map((s, k) => (
                <text key={s.id} className={`eticheta s-${k + 1}`} x={L - M.dreapta + 8} y={yEtichete[k]} dominantBaseline="middle">
                  {eticheta(s)}
                </text>
              ))}
              <rect
                className="lovire"
                x={M.stanga}
                y={M.sus}
                width={L - M.stanga - M.dreapta}
                height={H - M.sus - M.jos}
                onPointerMove={(e) => {
                  const r = e.currentTarget.getBoundingClientRect()
                  const parte = (e.clientX - r.left) / r.width
                  setPeste(Math.max(0, Math.min(ESANTIOANE - 1, Math.round(parte * (ESANTIOANE - 1)))))
                }}
              />
            </svg>
            {ales !== null && peste !== null && (
              <div className="indiciu" style={{ left: `${(x(ales) / L) * 100}%`, top: `${(Math.min(H, ...puncte.map((p) => (Number.isFinite(p[peste]) ? y(p[peste]) : H))) / H) * 100}%` }}>
                <strong>n ≈ {fmtMare(Math.round(ales))}</strong>
                {serii.map((s, k) => (
                  <span key={s.id}>
                    {eticheta(s)}: {numar(puncte[k][peste])}
                  </span>
                ))}
              </div>
            )}
          </div>
          <p className="ajutor">{t('scalareLogLog')}</p>
          {ids.length > 0 && (
            <ul className="scalare-praguri">
              {altele.map((s) => (
                <li key={s.id}>{raport(s)}</li>
              ))}
              {faraSerie.map((id) => (
                <li key={id}>{text('faraSerie', algoritm(id)?.nume[limba] ?? id)}</li>
              ))}
            </ul>
          )}
          {altele.length > 0 && serii.some((s) => s.treceri === 'minime') && <p className="ajutor">{text('treceriMinimeSerii')}</p>}
          {altele
            .map((s) => FORMULE_CURS.find((f) => f.id === s.id))
            .filter((f) => f)
            .map((f) => (
              <p key={f!.id} className="ajutor">
                {f!.titlu[limba]} ({textSursa(f!.sursa)[limba]}): {f!.text[limba]}
              </p>
            ))}
          {altele.length > 0 && (
            <details>
              <summary>{t('tabel')}</summary>
              <table>
                <thead>
                  <tr>
                    <th>n</th>
                    {serii.map((s) => (
                      <th key={s.id}>{eticheta(s)}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {dimensiuni.map((n) => (
                    <tr key={n}>
                      <td className="numar">{fmtMare(n)}</td>
                      {serii.map((s) => (
                        <td key={s.id} className="numar">
                          {tineLa(s, n) ? fmtMare(evalueaza(s.polinom, n)) : '–'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          )}
        </>
      ) : (
        <p className="ajutor">{t('scalareNepolinomial')}</p>
      )}
    </>
  )
}

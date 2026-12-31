import type { Forma, Punct, RolForma, Scena } from '../biblioteca/fisa'
import { usePreferinte } from '../preferinte'
import { useTexte } from '../texte/_comun'
import { TEXTE_SCENE } from '../texte/scene'
import { Scris, ScrisSvg } from './Scris'
import './ScenaPlana.css'

// Un desen in plan scris de o fisa: textul lui, formele cu aceeasi scara pe ambele axe si legenda. Formele se
// deseneaza in ordinea din lista. Culoarea vine din rol, iar felul liniei din felul formei (ScenaPlana.css).

const L = 360
const H = 300

const FEL = { punct: 'punct', vector: 'sageata', dreapta: 'dreapta', linie: 'franta', cerc: 'cerc' } as const
const ROL: Record<RolForma, string> = { data: 'data', curent: 'curent', vechi: 'vechi', rezultat: 'rezultat', ajutor: 'constructie' }
// punctul spre care se merge are clasa lui: un cerc gol, prin care se vede aproximarea ajunsa in el
const clasa = (f: Forma) => (f.fel === 'punct' && f.rol === 'rezultat' ? 'solutie' : `${FEL[f.fel]} ${ROL[f.rol]}`)

const fmt = (x: number) => String(Number(x.toPrecision(3)))
const distanta = (p: Punct, q: Punct) => Math.hypot(p[0] - q[0], p[1] - q[1])

// Cadrul: dreptunghiul din plan care se vede. Cuprinde originea, punctele, varfurile vectorilor si cercurile, iar
// aproximarile si intersectiile ecuatiilor doar pana la o departare de solutie (sau de pornire): o aproximare care
// diverge ar strange altfel tot desenul intr-un punct. Fiecare ecuatie se vede: cand punctele acestea o lasa in afara
// (drepte paralele, cu x in origine sau inca necalculat), cadrul cuprinde si locul ei cel mai apropiat de pornire.
function cadru(forme: Forma[]): Cadru {
  const sigure: Punct[] = [[0, 0]]
  const drum: Punct[] = []
  let margine = 0
  for (const f of forme) {
    if (f.fel === 'punct' || f.fel === 'linie') (f.rol === 'vechi' || f.rol === 'curent' ? drum : sigure).push(...(f.fel === 'punct' ? [f.la] : f.puncte))
    if (f.fel === 'vector') sigure.push(f.din ?? [0, 0], f.la)
    if (f.fel === 'cerc') {
      const [[x, y], r] = [f.centru, f.raza]
      sigure.push([x - r, y - r], [x + r, y + r])
      margine = Math.max(margine, 0.15 * r)
    }
  }
  // unde se taie ecuatiile doua cate doua: se vede daca trec toate prin acelasi punct
  const ecuatii = forme.flatMap((f) => (f.fel === 'dreapta' && f.rol === 'data' ? [f] : []))
  const intersectii = ecuatii.flatMap((d, i) =>
    ecuatii.slice(i + 1).flatMap((e): Punct[] => {
      const det = d.a[0] * e.a[1] - d.a[1] * e.a[0]
      return Math.abs(det) > 1e-12 ? [[(d.b * e.a[1] - d.a[1] * e.b) / det, (d.a[0] * e.b - d.b * e.a[0]) / det]] : []
    }),
  )
  const centru = tinta(forme) ?? drum[0] ?? [0, 0]
  const reper = Math.max(1, drum.length > 0 ? distanta(drum[0], centru) : 1)
  const toate = [...sigure, ...[...drum, ...intersectii].filter((p) => distanta(p, centru) <= 4 * reper)]
  const c = dreptunghi(toate, margine)
  // o ecuatie cu ambii coeficienti 0 nu este o dreapta
  const drepte = ecuatii.filter(({ a }) => a[0] !== 0 || a[1] !== 0)
  if (drepte.every((d) => capete(d, undefined, c))) return c
  const apropiate = drepte.map(({ a, b }): Punct => {
    const s = (b - a[0] * centru[0] - a[1] * centru[1]) / (a[0] ** 2 + a[1] ** 2)
    return [centru[0] + s * a[0], centru[1] + s * a[1]]
  })
  return dreptunghi([...toate, ...apropiate], margine)
}

// Dreptunghiul din plan care cuprinde punctele date, cu loc in jur si cu aceeasi scara pe ambele axe.
function dreptunghi(puncte: Punct[], margine: number) {
  const xs = puncte.map((p) => p[0])
  const ys = puncte.map((p) => p[1])
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2
  const raza = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 1e-9) * 0.6 + margine
  const scara = Math.min(L, H) / (2 * raza)
  return { cx, cy, scara, x0: cx - L / (2 * scara), x1: cx + L / (2 * scara), y0: cy - H / (2 * scara), y1: cy + H / (2 * scara) }
}
type Cadru = ReturnType<typeof dreptunghi>

// punctul spre care se merge, cand este unul
function tinta(forme: Forma[]): Punct | undefined {
  for (const f of forme) if (f.fel === 'punct' && f.rol === 'rezultat') return f.la
}

// Capetele dreptei a·x = b: marginile cadrului, iar intr-un desen cu cerc, putin in afara lui.
function capete({ a, b }: { a: Punct; b: number }, cerc: { centru: Punct; raza: number } | undefined, { x0, x1, y0, y1 }: Cadru): [Punct, Punct] | null {
  const n = Math.hypot(a[0], a[1])
  if (n === 0) return null
  if (cerc) {
    const [[cx, cy], r] = [cerc.centru, 1.3 * cerc.raza]
    const s = (b - a[0] * cx - a[1] * cy) / n ** 2
    const [px, py] = [cx + s * a[0], cy + s * a[1]]
    const [dx, dy] = [(r * a[1]) / n, (-r * a[0]) / n]
    return [[px - dx, py - dy], [px + dx, py + dy]]
  }
  const puncte: Punct[] = []
  if (Math.abs(a[1]) > 1e-12)
    for (const x of [x0, x1]) {
      const y = (b - a[0] * x) / a[1]
      if (y >= y0 - 1e-9 && y <= y1 + 1e-9) puncte.push([x, y])
    }
  if (Math.abs(a[0]) > 1e-12)
    for (const y of [y0, y1]) {
      const x = (b - a[1] * y) / a[0]
      if (x >= x0 - 1e-9 && x <= x1 + 1e-9) puncte.push([x, y])
    }
  if (puncte.length < 2) return null
  // o dreapta prin colturi atinge cate doua margini in acelasi loc
  const celalalt = puncte.reduce((p, q) => (distanta(q, puncte[0]) > distanta(p, puncte[0]) ? q : p))
  return [puncte[0], celalalt]
}

// Doua ecuatii cu aceeasi dreapta: coeficientii si termenii liberi sunt proportionali. O ecuatie cu amandoi
// coeficientii 0 nu este o dreapta.
function aceeasiDreapta(d: Dreapta, e: Dreapta): boolean {
  if (!Math.hypot(...d.a) || !Math.hypot(...e.a)) return false
  const prop = (x: number, y: number, z: number, w: number) => Math.abs(x * w - y * z) <= 1e-9 * (Math.abs(x * w) + Math.abs(y * z))
  return prop(d.a[0], d.a[1], e.a[0], e.a[1]) && prop(d.a[0], d.b, e.a[0], e.b) && prop(d.a[1], d.b, e.a[1], e.b)
}
type Dreapta = Extract<Forma, { fel: 'dreapta' }>

// Unde este un rol pe desen, cand il are un singur punct sau varf de vector: coordonatele care se scriu langa
// textul lui. Urma pasilor dinainte si constructiile nu au.
function locul(forme: Forma[], rol: RolForma): Punct | null {
  if (rol !== 'curent' && rol !== 'rezultat') return null
  const ale = forme.filter((f) => f.rol === rol)
  return ale.length === 1 && (ale[0].fel === 'punct' || ale[0].fel === 'vector') ? ale[0].la : null
}

interface Props {
  scena: Scena
  forme: Forma[]
  // titlul se arata cand sunt mai multe desene unul sub altul
  cuTitlu: boolean
}

export function ScenaPlana({ scena, forme, cuTitlu }: Props) {
  const { limba } = usePreferinte()
  const t = useTexte(TEXTE_SCENE)

  const c = cadru(forme)
  const { cx, cy, scara, x0, x1, y0, y1 } = c
  const X = (x: number) => (x - x0) * scara
  const Y = (y: number) => H - (y - y0) * scara
  const iese = (p: Punct) => p[0] < x0 || p[0] > x1 || p[1] < y0 || p[1] > y1
  // un punct din afara cadrului se deseneaza pe margine, in directia lui
  const peMargine = (p: Punct): Punct => {
    if (!iese(p)) return p
    const d: Punct = [p[0] - cx, p[1] - cy]
    const f = Math.min((x1 - cx) / Math.abs(d[0] || 1e-300), (y1 - cy) / Math.abs(d[1] || 1e-300)) * 0.97
    return [cx + d[0] * f, cy + d[1] * f]
  }

  const cerc = forme.find((f) => f.fel === 'cerc')
  const sol = tinta(forme)
  const curentAfara = forme.flatMap((f) => (f.fel === 'punct' && f.rol === 'curent' && iese(f.la) ? [f.la] : [])).at(-1)

  // textul unui rol, cu locul lui; null cand rolul nu are text sau nu este pe desen la pasul acesta
  const spune = (rol: RolForma): string | null => {
    const text = scena.legenda?.[rol]
    if (!text || !forme.some((f) => f.rol === rol)) return null
    const p = locul(forme, rol)
    return p ? `${text[limba]} (${fmt(p[0])}, ${fmt(p[1])})` : text[limba]
  }

  // Numele dreptelor suprapuse stau in aceeasi eticheta, "ec. 1, 2", la prima dintre ele; scrise fiecare la dreapta
  // ei, ar cadea una peste alta. Un nume care nu este numarul unei ecuatii ramane singur.
  const numite = forme.flatMap((f) => (f.fel === 'dreapta' && f.nume ? [f] : []))
  const eticheta = (f: Dreapta): string | null => {
    if (!/^\d+$/.test(f.nume!)) return f.nume!
    const cuEa = numite.filter((d) => /^\d+$/.test(d.nume!) && aceeasiDreapta(d, f))
    return cuEa[0] === f ? t('ecuatia', cuEa.map((d) => d.nume).join(', ')) : null
  }

  const deseneaza = (f: Forma, i: number) => {
    if (f.fel === 'cerc') return <circle key={i} className={clasa(f)} cx={X(f.centru[0])} cy={Y(f.centru[1])} r={f.raza * scara} />
    if (f.fel === 'linie')
      return (
        <polyline
          key={i}
          className={clasa(f)}
          points={f.puncte
            .map(peMargine)
            .map((p) => `${X(p[0])},${Y(p[1])}`)
            .join(' ')}
        />
      )
    if (f.fel === 'punct') {
      const [x, y] = peMargine(f.la)
      const curent = f.rol === 'curent'
      // un punct din afara cadrului apare pe margine ca un patrat gol
      if (iese(f.la)) return <rect key={i} className={`${clasa(f)} afara`} x={X(x) - 4} y={Y(y) - 4} width={8} height={8} />
      return <circle key={i} className={clasa(f)} cx={X(x)} cy={Y(y)} r={f.rol === 'rezultat' ? 7 : curent ? 5 : 3} />
    }
    if (f.fel === 'vector') {
      const [x, y] = f.din ?? [0, 0]
      const linie = <line key={i} className={clasa(f)} x1={X(x)} y1={Y(y)} x2={X(f.la[0])} y2={Y(f.la[1])} />
      if (!f.nume) return linie
      return (
        <g key={i}>
          {linie}
          <circle className={`varf ${ROL[f.rol]}`} cx={X(f.la[0])} cy={Y(f.la[1])} r={4} />
          <text className="eticheta" x={X(f.la[0]) + 8} y={Y(f.la[1]) - 6}>
            <ScrisSvg text={f.nume} />
          </text>
        </g>
      )
    }
    const s = capete(f, cerc, c)
    if (!s) return null
    // eticheta sta la capatul dreptei cel mai departe de solutie, unde nu acopera drumul din mijloc
    const [a, b] = sol && distanta(s[1], sol) < distanta(s[0], sol) ? [s[1], s[0]] : s
    const [ax, ay, bx, by] = [X(a[0]), Y(a[1]), X(b[0]), Y(b[1])]
    const linie = <line key={i} className={clasa(f)} x1={ax} y1={ay} x2={bx} y2={by} />
    const nume = f.nume ? eticheta(f) : null
    if (!nume) return linie
    const lung = Math.hypot(bx - ax, by - ay) || 1
    const ex = bx - ((bx - ax) / lung) * 22
    const ey = by - ((by - ay) / lung) * 22
    return (
      <g key={i}>
        {linie}
        <text className="gradatie" x={Math.min(Math.max(ex, 18), L - 34)} y={Math.min(Math.max(ey - 6, 26), H - 8)}>
          <ScrisSvg text={nume} />
        </text>
      </g>
    )
  }

  const randuri = (Object.keys(scena.legenda ?? {}) as RolForma[]).flatMap((rol) => {
    const text = spune(rol)
    return text === null ? [] : [{ rol, text, mostra: clasa(forme.find((f) => f.rol === rol)!) }]
  })

  return (
    <>
      {cuTitlu && (
        <h3 className="titlu-scena">
          <Scris text={scena.titlu[limba]} />
        </h3>
      )}
      <p className="ajutor">
        <Scris text={scena.text[limba]} />
      </p>
      <svg className="scena-plana" viewBox={`0 0 ${L} ${H}`} role="img" aria-label={spune('curent') ?? scena.text[limba]}>
        {/* axele */}
        {y0 < 0 && y1 > 0 && <line className="axa" x1={0} x2={L} y1={Y(0)} y2={Y(0)} />}
        {x0 < 0 && x1 > 0 && <line className="axa" x1={X(0)} x2={X(0)} y1={0} y2={H} />}
        <text className="gradatie" x={L - 4} y={Math.min(Math.max(Y(0) - 6, 12), H - 4)} textAnchor="end">
          <ScrisSvg text="x₁" />
        </text>
        <text className="gradatie" x={Math.min(Math.max(X(0) + 6, 4), L - 20)} y={12}>
          <ScrisSvg text="x₂" />
        </text>
        {forme.map(deseneaza)}
      </svg>
      {curentAfara && (
        <p className="ajutor afara" role="status">
          {t('afara', fmt(curentAfara[0]), fmt(curentAfara[1]))}
        </p>
      )}
      {randuri.length > 0 && (
        <ul className="legenda-scena">
          {randuri.map((r) => (
            <li key={r.rol}>
              <span className={`mostra ${r.mostra}`} aria-hidden="true" /> <Scris text={r.text} />
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

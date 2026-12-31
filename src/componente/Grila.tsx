import { motion } from 'motion/react'
import type { CSSProperties } from 'react'
import type { CheieText } from '../i18n'
import type { Margini, NumeMargine } from '../margini'
import type { Celula, FelPas, Rol } from '../motor/interpretor'
import type { Tablou } from '../motor/valori'
import { PALETA, type RolGrila } from '../paleta'
import { usePreferinte } from '../preferinte'
import { compune, esteZgomot, scara, type Strat } from '../straturi'
import '../structura.css'
import './Grila.css'

export const TEXT_ROL: Record<RolGrila, CheieText | null> = { pivot: 'rolPivot', scris: 'rolScris', citit: 'rolCitit', gata: 'rolGata', mult: 'rolMult', neatins: null }

export function fmtCelula(x: number): string {
  if (Number.isNaN(x)) return 'NaN'
  if (!Number.isFinite(x)) return x > 0 ? '∞' : '-∞'
  const s = Number.isInteger(x) ? String(x) : String(Number(x.toPrecision(4)))
  if (s.length <= LATIME_CELULA) return s
  // 0.009497 si 123456789 nu incap in celula: 9.5e-3 si 1.23e+8, cu atatea zecimale cate au loc
  const scurt = [2, 1, 0].map((z) => x.toExponential(z).replace(/\.?0+e/, 'e')).find((e) => e.length <= LATIME_CELULA)
  return scurt ?? s
}

// cate caractere incap intr-o celula; valoarea intreaga ramane in titlul ei
const LATIME_CELULA = 7

// Numele indicilor, scrise de Grila.css cu litera de 0.75rem: 0.45rem de caracter. După primul șir, până la
// numere, sunt 0.25rem; între două șiruri, 0.4rem, ca "i_k" și "k" de pe aceeași linie să nu pară un singur nume.
// Un șir de deasupra coloanelor are 0.875rem.
const spatiuSir = (sir: number) => (sir ? 0.4 : 0.25)
const latimeSir = (caractere: number, sir: number) => caractere * 0.45 + spatiuSir(sir)
const INALTIME_SIR = 0.875
const suma = (l: number[]) => l.reduce((s, x) => s + x, 0)

// Cât ține o grilă pe lățime, în rem, cu mărimile din index.css și din Grila.css; la litera de 0.85rem un caracter are
// 0.51rem, la cea de 0.75rem, 0.45rem.
export function latimeGrila(latimi: number[], loc: Margini['loc'] | undefined, compacta: boolean): number {
  const [indice, minim, caracter, margine] = compacta ? [1.1, 2.1, 0.45, 0.8] : [1.25, 2.75, 0.51, 1.1]
  const nume = loc?.linii ?? []
  return suma(nume.map(latimeSir)) + (nume.length ? 0.75 : indice) + suma(latimi.map((l) => 0.125 + Math.max(minim, l * caracter + margine)))
}

// Un nume de pe margine, cu acoladă când ține mai multe linii sau coloane. Grila îl așază peste liniile lui
// (grid-row), iar distanța până la numere vine din șirul lui. Cititorul de ecran îl are în eticheta liniei.
function Nume({ x, axa, loc }: { x: NumeMargine; axa: 'linii' | 'coloane'; loc: Margini['loc'] }) {
  const latimi = loc.linii.map(latimeSir)
  const intinde = `${x.de + 1} / ${x.pana + 2}`
  const style: CSSProperties =
    axa === 'linii'
      ? { gridRow: intinde, left: `${suma(latimi.slice(x.sir + 1))}rem`, width: `${latimi[x.sir]}rem`, height: '100%', paddingRight: `${spatiuSir(x.sir)}rem` }
      : { gridColumn: intinde, top: `${(loc.coloane - 1 - x.sir) * INALTIME_SIR}rem`, height: `${INALTIME_SIR}rem`, width: '100%' }
  const acolada = x.pana > x.de
  return (
    <div className={`margine ${axa}${acolada ? ' acolada' : ''}`} data-nume={x.nume} aria-hidden="true" style={{ ...style, '--caractere': x.nume.length } as CSSProperties}>
      {acolada && <span />}
      {acolada && <span />}
    </div>
  )
}

interface Props {
  nume: string
  tablou: Tablou
  celule: Celula[]
  // celulele „i:j” scrise la pasi dinainte si nemodificate pana la sfarsit
  gata?: Set<string>
  // dintre ele, valorile pastrate (scrieri etichetate cu μ sau u)
  mult?: Set<string>
  // dintre cele pastrate, componentele vectorilor Householder (litera u in colt, in loc de μ)
  householder?: Set<string>
  // pozitiile declarate zero stiut dinainte (in afara benzii); algoritmul nu le atinge
  zerouri?: Set<string>
  // elementele unei matrice din formula care nu au inca valoare: se arata goale, nu ca 0
  necalculate?: ReadonlySet<string>
  // cate caractere are cel mai lung text din fiecare coloana, pe toata urma: latimea coloanei
  // nu se schimba de la un pas la altul
  latimi?: number[]
  // linia (de la 1) a ecuatiei la care lucreaza pasul curent, incadrata
  ecuatie?: number
  pasIdx: number
  fel?: FelPas
  // rezultatul pasului e inca ascuns: celulele care se scriu arata "?"
  intrebare: boolean
  // durata tranzitiilor, in secunde, scurtata la viteze mari
  durata: number
  // fara animatii la grile mari
  animat: boolean
  // Ce se pune peste valori (src/straturi.ts), de jos în sus. Conturul rămâne al rolului, iar o celulă fără
  // valoare sau ascunsă sub "?" nu primește nimic: nota și semnul ei ar da răspunsul. Cu straturi date, fie și
  // fără niciunul, un multiplicator care se citește acum își păstrează litera din colț.
  straturi?: readonly Strat[]
  // numele indicilor, scrise în afara numerelor liniilor și ale coloanelor
  margini?: Margini
  // cum se scrie un număr; `latimi` se calculează cu aceeași funcție
  scrie?: (x: number) => string
  // celulele mai mici, de 30 px
  compacta?: boolean
}

export function Grila({ nume, tablou, celule, gata, mult, householder, zerouri, necalculate, latimi, ecuatie, pasIdx, fel, intrebare, durata, animat, straturi, margini, scrie = fmtCelula, compacta }: Props) {
  const { tema, t } = usePreferinte()
  const paleta = PALETA[tema]
  const roluri = new Map<string, Rol>()
  const ale = celule.filter((c) => c.nume === nume)
  for (const c of ale) roluri.set(`${c.i}:${c.j ?? 1}`, c.rol)
  // la o interschimbare, cele doua celule se apropie una de alta
  const schimbate = fel === 'schimb' ? ale.filter((c) => c.rol === 'scris') : []
  const m = tablou.tip === 'vector' ? tablou.n : tablou.m
  const mare = scara(tablou.d)
  const n = tablou.tip === 'vector' ? 1 : tablou.n
  const coloane = `var(--indice) ${Array.from({ length: n }, (_, j) => `max(var(--cel-min), ${Math.max(latimi?.[j] ?? 1, 1)}ch + ${compacta ? 0.8 : 1.1}rem)`).join(' ')}`
  // "3: i, i_k", eticheta accesibilă a unui număr de linie sau de coloană; fără nume, numărul singur
  const cuNume = (axa: 'linii' | 'coloane', nr: number) => {
    const nume = margini?.[axa].filter((x) => x.de <= nr && nr <= x.pana).map((x) => x.nume)
    return nume?.length ? `${nr}: ${nume.join(', ')}` : undefined
  }

  const antet: React.ReactNode[] = [<div key="colt" className="indice" role="presentation" />]
  for (let j = 1; j <= n; j++)
    antet.push(
      <div key={`c${j}`} className="indice" role="columnheader" aria-label={cuNume('coloane', j)}>
        {n > 1 ? j : ''}
      </div>,
    )
  const randuri: React.ReactNode[] = [
    <div key="antet" className="rand" role="row">
      {antet}
    </div>,
  ]
  for (let i = 1; i <= m; i++) {
    const marcat = ecuatie === i
    const rand: React.ReactNode[] = [
      <div key={`r${i}`} className={`indice${marcat ? ' ec' : ''}`} role="rowheader" aria-label={cuNume('linii', i)}>
        {i}
      </div>,
    ]
    for (let j = 1; j <= n; j++) {
      const v = tablou.d[(i - 1) * n + (j - 1)]
      const cheie = `${i}:${j}`
      if (necalculate?.has(cheie)) {
        const eticheta = `${nume}(${i}${n > 1 ? `,${j}` : ''}): ${t('vedereGol')}`
        rand.push(<div key={cheie} className="celula goala" role="cell" aria-label={eticheta} title={eticheta} />)
        continue
      }
      const rol: RolGrila = roluri.get(cheie) ?? (mult?.has(cheie) ? 'mult' : gata?.has(cheie) ? 'gata' : 'neatins')
      const ascuns = intrebare && rol === 'scris'
      // un zero ratat de rotunjiri (1e-16 langa valori de ordinul 1) se arata ca ≈0; valoarea exacta ramane in titlu
      const text = ascuns ? '?' : esteZgomot(v, mare) ? '≈0' : scrie(v)
      const strat = compune(ascuns ? [] : (straturi ?? []), i, j)
      const pastrat = !!straturi && rol === 'citit' && !!mult?.has(cheie)
      const pozitie = `${nume}(${i}${n > 1 ? `,${j}` : ''})`
      const cheieRol = TEXT_ROL[rol]
      // o valoare nenula pe o pozitie declarata zero (o latime a benzii data prea mica) se arata ca oricare alta
      const zero = rol === 'neatins' && v === 0 && !!zerouri?.has(cheie)
      // semnul unui strat se aude prin nota lui, deci eticheta spune și acolo numărul
      const eticheta = [`${pozitie} = ${text}`, cheieRol && t(cheieRol), pastrat && t('rolMult'), zero && t('zeroStiut'), ...strat.note].filter(Boolean).join(', ')
      const clasa = [`celula rol-${rol}`, zero && 'zero-stiut', pastrat && 'pastrat', (pastrat || rol === 'mult') && householder?.has(cheie) && 'householder', ...strat.clase].filter(Boolean).join(' ')
      const titlu = [ascuns ? pozitie : `${pozitie} = ${v}`, ...strat.note].join('\n')
      const fond = strat.fond ?? paleta[rol]
      const semn = strat.text ?? text
      if (!animat) {
        rand.push(
          <div key={cheie} className={`${clasa} static`} role="cell" aria-label={eticheta} title={titlu} style={{ backgroundColor: fond }}>
            {semn}
          </div>,
        )
        continue
      }
      let dx = 0
      let dy = 0
      if (schimbate.length === 2 && rol === 'scris') {
        const cealalta = schimbate.find((s) => s.i !== i || (s.j ?? 1) !== j)
        if (cealalta) {
          dx = Math.sign((cealalta.j ?? 1) - j) * 10
          dy = Math.sign(cealalta.i - i) * 10
        }
      }
      rand.push(
        <motion.div
          key={cheie}
          className={clasa}
          role="cell"
          aria-label={eticheta}
          title={titlu}
          animate={{ backgroundColor: fond, x: dx ? [0, dx, 0] : 0, y: dy ? [0, dy, 0] : 0 }}
          transition={{ duration: durata }}
        >
          {rol === 'scris' ? (
            <motion.span key={`${pasIdx}:${semn}`} initial={{ scale: 1.35, opacity: 0.3 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: durata }}>
              {semn}
            </motion.span>
          ) : (
            <span>{semn}</span>
          )}
        </motion.div>,
      )
    }
    randuri.push(
      <div key={`rand${i}`} className={`rand${marcat ? ' ec' : ''}`} role="row">
        {rand}
      </div>,
    )
  }

  const forma = tablou.tip === 'vector' ? `${m}` : `${m} × ${n}`
  return (
    <figure className={`grila${compacta ? ' compacta' : ''}`}>
      <figcaption>
        {nume} <span>{forma}</span>
      </figcaption>
      <div
        className={`celule${margini ? ' cu-margini' : ''}${margini?.loc.linii.length ? ' cu-nume-linii' : ''}`}
        role="table"
        aria-label={`${nume}, ${forma}`}
        style={{ gridTemplateColumns: coloane, ...(margini && { paddingLeft: `${suma(margini.loc.linii.map(latimeSir))}rem`, paddingTop: `${margini.loc.coloane * INALTIME_SIR}rem` }) }}
      >
        {randuri}
        {margini && (['linii', 'coloane'] as const).flatMap((axa) => margini[axa].map((x) => <Nume key={`${axa} ${x.nume} ${x.de}`} x={x} axa={axa} loc={margini.loc} />))}
      </div>
    </figure>
  )
}

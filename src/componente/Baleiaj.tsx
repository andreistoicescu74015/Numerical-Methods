import { useEffect, useMemo, useState } from 'react'
import type { Algoritm } from '../biblioteca/tipuri'
import type { Definitie } from '../intrari'
import { PASI_MAXIM, baleiaj, felPunct, intervale, refuzate, valoriDeIncercat, type FelPunct, type Parametru, type PunctBaleiaj } from '../parametri'
import { usePreferinte } from '../preferinte'
import { useTexte } from '../texte/_comun'
import { BALEIAJ, LEGENDA_BALEIAJ } from '../texte/parametri'
import './Baleiaj.css'
import { fmtValoare } from './Verificare'

interface Props {
  // algoritmul din bibliotecă, când pseudocodul este al lui; altfel null
  alg: Algoritm | null
  sursa: string
  // intrările așa cum sunt scrise, cu numele parametrilor în ele
  definitii: Definitie[]
  parametri: Parametru[]
  // cifrele semnificative ale rulării; 0 pentru dublă precizie
  cifre: number
  onValoare: (nume: string, valoare: number) => void
  onInterval: (nume: string, de: number, la: number) => void
}

// Câte o bandă pentru fiecare parametru: el se mută pe intervalul lui, ceilalți rămân la valoarea de acum. Deasupra, ce
// este scris în intrări și nu se poate citi, cu motivul.
export function BaleiajPanou(p: Props) {
  const text = useTexte(BALEIAJ)
  return (
    <>
      {refuzate(p.definitii).map((r) => (
        <p key={`${r.intrare}:${r.scris}`} className="avertisment">
          {text(r.fel === 'nume' ? 'refuzatNume' : 'refuzatIntrare', r.scris, r.intrare)}
        </p>
      ))}
      {p.parametri.map((x) => (
        <Banda key={x.nume} {...p} parametru={x} />
      ))}
    </>
  )
}

// Cât se calculează fără întrerupere, în milisecunde: între două bucăți pagina răspunde. O rulare nu se poate întrerupe,
// deci o bucată ține cel puțin cât ea.
const BUCATA = 12
// Semnul fiecărui fel, ca bucăți [de unde, cât] din înălțime, de sus în jos: se deosebesc și fără culoare.
export const SEMNE: Record<FelPunct, [number, number][]> = {
  merge: [[0, 100]],
  oSolutie: [[0, 45], [55, 45]],
  faraEroare: [[0, 15], [30, 70]],
  neverificat: [[15, 85]],
  eroareMare: [[40, 60]],
  altRezultat: [[60, 40]],
  singulara: [[0, 25], [75, 25]],
  seOpreste: [[80, 20]],
  limita: [[0, 20]],
  nuPorneste: [],
}
const FELURI = Object.keys(SEMNE) as FelPunct[]
// felurile de reușită, fiecare cu propoziția lui
const REUSITE = { merge: 'undeMerge', oSolutie: 'undeSolutie', faraEroare: 'undeFaraEroare', neverificat: 'undeNeverificat' } as const

// un semn de lățime `lat`, la locul `x`
const Semn = ({ fel, x, lat }: { fel: FelPunct; x: number; lat: number }) => (
  <g className={`semn ${fel}`}>
    {SEMNE[fel].map(([y, h]) => (
      <rect key={y} x={x} width={lat} y={y} height={h} />
    ))}
  </g>
)
// cel mult atâtea intervale se scriu pe rând
const INTERVALE_SCRISE = 5

function Banda({ alg, sursa, definitii, parametri, cifre, parametru, onValoare, onInterval }: Props & { parametru: Parametru }) {
  const { nume, de, la, acum } = parametru
  const { limba } = usePreferinte()
  const text = useTexte(BALEIAJ)
  const valori = useMemo(() => valoriDeIncercat(de, la), [de, la])
  // valoarea de sub indicator, cât timp este unul pe bandă
  const [vizat, setVizat] = useState<number | null>(null)

  // Valoarea de acum a acestui parametru nu intră în cheie: mutarea cursorului nu reia rulările.
  const cheie = JSON.stringify([sursa, definitii.map((d) => [d.nume, d.tip, d.text]), parametri.map((p) => (p.nume === nume ? p.nume : [p.nume, p.acum])), de, la, cifre])
  const [facut, setFacut] = useState<{ cheie: string; puncte: PunctBaleiaj[] }>({ cheie, puncte: [] })
  useEffect(() => {
    const rulari = baleiaj({ alg, sursa, definitii, parametri, dupa: nume, cifre })
    const puncte: PunctBaleiaj[] = []
    let ceas = setTimeout(function bucata() {
      const start = performance.now()
      let r = rulari.next()
      while (!r.done) {
        puncte.push(r.value)
        if (performance.now() - start > BUCATA) break
        r = rulari.next()
      }
      setFacut({ cheie, puncte: [...puncte] })
      if (!r.done) ceas = setTimeout(bucata)
    })
    return () => clearTimeout(ceas)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [alg, cheie])

  // punctele unei alte probleme nu se arată pe axa acesteia
  const puncte = facut.cheie === cheie ? facut.puncte : []
  const gata = valori.length > 0 && puncte.length === valori.length
  const cate = (fel: FelPunct) => puncte.filter((p) => felPunct(p) === fel).length
  // unde se întâmplă un fel, "α de la -1 la -0.5; egal cu 1"; null când intervalele sunt prea multe
  const scrise = (fel: FelPunct): string | null => {
    const lista = intervale(puncte, fel)
    return lista.length > INTERVALE_SCRISE ? null : `${nume} ${lista.map(([a, b]) => (a === b ? text('oValoare', a) : text('interval', a, b))).join('; ')}`
  }
  const unde = (fel: FelPunct) => (cate(fel) === puncte.length ? text('toateValorile', nume) : (scrise(fel) ?? text('dinValori', nume, cate(fel), puncte.length)))
  const reusite = (Object.keys(REUSITE) as (keyof typeof REUSITE)[]).filter(cate)
  const rezultat = !gata ? text('progres', puncte.length, valori.length) : reusite.length ? reusite.map((f) => text(REUSITE[f], unde(f))).join(' ') : text('nicaieri', nume)

  const descrie = (valoare: number): string => {
    const aici = `${nume} = ${valoare}`
    const p = puncte.find((x) => x.valoare === valoare)
    if (!p) return aici
    const fel = felPunct(p)
    if (fel === 'merge' || fel === 'faraEroare' || fel === 'neverificat') {
      const capat = text(p.iteratii ? 'lucreazaIteratii' : 'lucreaza', aici, p.flopi, p.iteratii)
      return fel === 'neverificat' ? capat : `${capat} ${fel === 'merge' ? text('cuEroare', fmtValoare(p.eroare!)) : text('faraEroare')}`
    }
    if (fel === 'oSolutie') return text('oSolutie', aici, p.iteratii)
    if (fel === 'eroareMare') return text('eroareMare', aici, fmtValoare(p.eroare!))
    if (fel === 'limita') return text(p.iteratii ? 'limitaIteratii' : 'limita', aici, PASI_MAXIM, p.iteratii)
    if (fel !== 'seOpreste') return text(fel, aici)
    return p.iteratii ? text('opritIteratii', aici, p.iteratii) : p.oprit ? text('opritLa', aici, p.oprit.variabila, p.oprit.valoare) : text('oprit', aici)
  }
  // locul valorii de acum; o valoare scrisă de mână poate cădea între două încercate
  const loc = valori.reduce((ales, v, k) => (Math.abs(v - acum) < Math.abs(valori[ales] - acum) ? k : ales), 0)
  const feluri = FELURI.filter(cate)

  return (
    <section className="baleiaj" aria-label={text('titlu', nume)}>
      <h3>{text('titlu', nume)}</h3>
      <p className="ajutor">{text('citit', nume)}</p>
      <Interval nume={nume} de={de} la={la} onInterval={onInterval} />
      {valori.length > 0 && (
        <>
          <svg viewBox={`0 0 ${valori.length} 100`} preserveAspectRatio="none" role="img" aria-label={rezultat} onPointerLeave={() => setVizat(null)}>
            {puncte.map((p) => (
              <Semn key={p.k} fel={felPunct(p)} x={p.k} lat={1} />
            ))}
            {valori.map((v, k) => (
              <rect key={k} className="lovire" x={k} width={1} y={0} height={100} onPointerEnter={() => setVizat(v)} onClick={() => onValoare(nume, v)} />
            ))}
          </svg>
          <input type="range" min={0} max={valori.length - 1} value={loc} aria-label={text('cursor', nume)} aria-valuetext={descrie(acum)} onChange={(e) => onValoare(nume, valori[Number(e.target.value)])} />
          <p className="capete" aria-hidden="true">
            <span>{valori[0]}</span>
            <span>{valori.at(-1)}</span>
          </p>
          <p className="acum">{descrie(vizat ?? acum)}</p>
          <p className="rezultat">{rezultat}</p>
          {gata && (
            <>
              <ul className="legenda-baleiaj">
                {feluri.map((f) => (
                  <li key={f}>
                    <svg className="mostra" viewBox="0 0 10 100" preserveAspectRatio="none" aria-hidden="true">
                      <Semn fel={f} x={0} lat={10} />
                    </svg>
                    <span>
                      {LEGENDA_BALEIAJ[f][limba]}
                      {!(f in REUSITE) && ` (${scrise(f) ?? text('catValori', cate(f))})`}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="ajutor incercate">
                {text('incercate', valori.length, Number((valori[1] - valori[0]).toPrecision(6)))}
                {puncte.some((p) => p.eroare !== undefined) && ` ${text('pragEroare')}`}
                {alg?.fel === 'iterativ' && ` ${text('iterativ')}`}
              </p>
            </>
          )}
        </>
      )}
    </section>
  )
}

// un număr scris de mână, și cu virgulă zecimală; NaN când nu este unul
const citeste = (scris: string): number => (scris.trim() === '' ? Number.NaN : Number(scris.replace(',', '.')))
const bun = ([de, la]: number[]): boolean => valoriDeIncercat(de, la).length > 0

// Capetele intervalului, scrise. Se schimbă doar când amândouă sunt numere, în ordine.
function Interval({ nume, de, la, onInterval }: Pick<Parametru, 'nume' | 'de' | 'la'> & Pick<Props, 'onInterval'>) {
  const text = useTexte(BALEIAJ)
  const [scris, setScris] = useState([String(de), String(la)])
  const corect = bun(scris.map(citeste))
  // intervalul poate veni și din afară: alt algoritm, o lecție
  useEffect(() => setScris((s) => (citeste(s[0]) === de && citeste(s[1]) === la ? s : [String(de), String(la)])), [de, la])
  const schimba = (nou: string[]) => {
    setScris(nou)
    const [a, b] = nou.map(citeste)
    if (bun([a, b])) onInterval(nume, a, b)
  }
  return (
    <>
      <p className="interval">
        <strong>{nume}</strong> {text('deLa')}
        <input value={scris[0]} inputMode="decimal" aria-label={text('capatStang', nume)} aria-invalid={!corect} onChange={(e) => schimba([e.target.value, scris[1]])} />
        {text('la')}
        <input value={scris[1]} inputMode="decimal" aria-label={text('capatDrept', nume)} aria-invalid={!corect} onChange={(e) => schimba([scris[0], e.target.value])} />
      </p>
      {!corect && <p className="avertisment">{text('intervalGresit')}</p>}
    </>
  )
}

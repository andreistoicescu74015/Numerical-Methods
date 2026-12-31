import { useEffect, useMemo, useState } from 'react'
import type { Algoritm } from '../biblioteca/tipuri'
import type { Definitie } from '../intrari'
import { baleiaj, felPunct, intervale, refuzate, valoriDeIncercat, type FelPunct, type Parametru, type PunctBaleiaj } from '../parametri'
import { usePreferinte } from '../preferinte'
import { useTexte } from '../texte/_comun'
import { BALEIAJ, LEGENDA_BALEIAJ } from '../texte/parametri'
import './Baleiaj.css'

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

// cât se calculează fără întrerupere, în milisecunde: între două bucăți pagina răspunde
const BUCATA = 12
// înălțimea unui semn, din 100: felul rulării se vede și fără culoare
const INALTIMI: Record<FelPunct, number> = { merge: 100, altRezultat: 60, seOpreste: 25, nuPorneste: 0 }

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
  const unde = intervale(puncte)
  const rezultat = !gata
    ? text('progres', puncte.length, valori.length)
    : unde.length === 0
      ? text('nicaieri', nume)
      : puncte.every((p) => felPunct(p) === 'merge')
        ? text('pesteTot', nume)
        : text('undeMerge', nume, unde.map(([a, b]) => (a === b ? text('oValoare', a) : text('interval', a, b))).join('; '))

  const descrie = (valoare: number): string => {
    const aici = `${nume} = ${valoare}`
    const p = puncte.find((x) => x.valoare === valoare)
    if (!p) return aici
    const fel = felPunct(p)
    if (fel === 'merge') return text(p.iteratii ? 'lucreazaIteratii' : 'lucreaza', aici, p.flopi, p.iteratii)
    if (fel !== 'seOpreste') return text(fel, aici)
    return p.iteratii ? text('opritIteratii', aici, p.iteratii) : p.pas ? text('opritPas', aici, p.pas) : text('oprit', aici)
  }
  // locul valorii de acum; o valoare scrisă de mână poate cădea între două încercate
  const loc = valori.reduce((ales, v, k) => (Math.abs(v - acum) < Math.abs(valori[ales] - acum) ? k : ales), 0)
  const feluri = (['merge', 'altRezultat', 'seOpreste', 'nuPorneste'] as const).filter((f) => puncte.some((p) => felPunct(p) === f))

  return (
    <section className="baleiaj" aria-label={text('titlu', nume)}>
      <h3>{text('titlu', nume)}</h3>
      <p className="ajutor">{text('citit', nume)}</p>
      <Interval nume={nume} de={de} la={la} onInterval={onInterval} />
      {valori.length > 0 && (
        <>
          <svg viewBox={`0 0 ${valori.length} 100`} preserveAspectRatio="none" role="img" aria-label={rezultat} onPointerLeave={() => setVizat(null)}>
            {puncte.map((p) => (
              <rect key={p.k} className={`semn ${felPunct(p)}`} x={p.k} width={1} y={100 - INALTIMI[felPunct(p)]} height={INALTIMI[felPunct(p)]} />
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
                      <rect className={`semn ${f}`} x={0} width={10} y={100 - INALTIMI[f]} height={INALTIMI[f]} />
                    </svg>
                    {LEGENDA_BALEIAJ[f === 'merge' && !alg ? 'capat' : f][limba]}
                  </li>
                ))}
              </ul>
              <p className="ajutor incercate">
                {text('incercate', valori.length, Number((valori[1] - valori[0]).toPrecision(6)))}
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

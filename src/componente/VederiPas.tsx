import { useMemo, type ReactNode } from 'react'
import type { Scena } from '../biblioteca/fisa'
import type { Algoritm } from '../biblioteca/tipuri'
import { nrFlopi } from '../i18n'
import { invariant } from '../invarianti'
import { buclaPrincipala, granite, moment, type Granita } from '../moment'
import type { Evaluare } from '../motor/analiza'
import type { Program } from '../motor/ast'
import type { Intrari, Pas, Rezultat } from '../motor/interpretor'
import { usePreferinte } from '../preferinte'
import { produsCuNumere } from '../produs'
import { useTexte } from '../texte/_comun'
import { INVARIANT } from '../texte/invariant'
import { CURBA, NUME_MARIMI, VEDERI_PAS } from '../texte/vederiPas'
import { Convergenta } from './Convergenta'
import { CurbaPasi, puncteMarime } from './CurbaPasi'
import { Formula } from './Formula'
import { Invariant } from './Invariant'
import { ScenaPlana } from './ScenaPlana'
import { Scris } from './Scris'
import './VederiPas.css'

interface Rulare {
  // algoritmul a cărui fișă dă vederile; null la un pseudocod propriu, care are doar convergența
  alg: Algoritm | null
  program: Program
  rez: Rezultat
  intrari: Intrari
  // cifrele semnificative ale rulării; 0 pentru dubla precizie
  cifre: number
}

interface Props extends Rulare {
  // pseudocodul rulat este cel al algoritmului; altfel rămân doar invariantul și convergența
  dinBiblioteca: boolean
  // evaluările condiției buclei "cât timp"; goală, fără o astfel de buclă
  iteratii: Evaluare[]
  // ultimul pas al opririi curente; -1 la început
  k: number
  // rezultatul pasului k este încă ascuns de o întrebare
  ascuns: boolean
  // vederea aleasă de student; null, sau una pe care algoritmul nu o are: prima
  aleasa: string | null
  onAlege: (id: string) => void
  onPas: (k: number) => void
}

interface Vedere {
  // ce ține minte pagina: 'convergenta', 'invariant', 'marime', 'plan'; a doua de același fel are și numărul ei
  id: string
  nume: ReactNode
  continut: ReactNode
}

// Pasul până la care se citesc enunțurile și curbele, când grila arată starea de după pasul `la`: și cel de după el,
// dacă acolo începe următoarea trecere prin buclă, pentru că nu mai schimbă nimic. Așa, după ultimul pas al lui k = 1
// se vede A_2, nu A_1. O declarație nu calculează nimic, deci nu ține locul unui pas.
function capat(pasi: Pas[], la: number): number {
  let p = la + 1
  while (pasi[p]?.fel === 'fie') p++
  return p
}

const schimbaTablouri = (p: Pas): boolean => p.scrieri.length > 0 || !!p.noi

// Curba mărimii din condiția buclei și, când există o metodă directă pentru aceeași problemă, cât costă ea față de
// iterațiile de până acum.
function VedereConvergenta({ iteratii, pana, n, direct, onPas }: { iteratii: Evaluare[]; pana: number; n?: number; direct?: Algoritm['direct']; onPas: (k: number) => void }) {
  const { limba, t } = usePreferinte()
  const vazute = iteratii.filter((p) => p.pas <= pana)
  const flopi = vazute.at(-1)?.flopi
  const nota = direct && n && flopi !== undefined ? t(n < 6 ? 'convergentaDirectMic' : 'convergentaDirect', nrFlopi(limba, flopi), n, direct.nume[limba], nrFlopi(limba, direct.flopi(n))) : undefined
  return <Convergenta puncte={iteratii} vazute={vazute.length} onPas={onPas} nota={nota} />
}

function VedereInvariant({ alg, program, rez, intrari, cifre, limite, pana, la }: Rulare & { alg: Algoritm; limite: Granita[]; pana: number; la: number }) {
  const tx = useTexte(INVARIANT)
  const g = limite.filter((x) => x.pas <= pana).at(-1)
  const [inv, egalitati] = useMemo(
    () => [g ? invariant(alg, program, rez, intrari, g.pas) : null, g ? produsCuNumere(alg, { program, rez, intrari, cifre }, limite, g) : null],
    [alg, program, rez, intrari, cifre, limite, g],
  )
  if (g && !inv) return <p className="ajutor">{tx('neverificat')}</p>
  return <Invariant inv={inv} cifre={cifre} egalitati={egalitati} schimbat={!!g && rez.pasi.slice(g.pas + 1, la + 1).some(schimbaTablouri)} />
}

function VedereMarime({ alg, nr, program, rez, intrari, limite, pana, onPas }: Omit<Rulare, 'cifre'> & { alg: Algoritm; nr: number; limite: Granita[]; pana: number; onPas: (k: number) => void }) {
  const { limba, t } = usePreferinte()
  const tx = useTexte(CURBA)
  const m = alg.fisa!.urmarite![nr]
  const puncte = useMemo(() => puncteMarime(m, limite.map(({ pas }) => ({ pas, moment: moment(alg.fisa!, program, rez, intrari, pas) }))), [m, alg, limite, program, rez, intrari])
  const cuIteratii = buclaPrincipala(program, alg.fisa!.bucla)?.tip === 'cattimp'
  return <CurbaPasi puncte={puncte} pana={pana} nume={m.nume} text={m.text[limba]} prag={m.prag?.nume} logaritmic={m.logaritmic} axaX={cuIteratii ? t('iteratia') : tx('incheiati')} onPas={onPas} />
}

// Vederile filei "Pas": lângă pas, un singur desen odată, cel care explică algoritmul, ales prin butoane. Ce vederi
// sunt se citește din fișă și din rulare: convergența, unde bucla are o condiție de oprire; enunțul care rămâne
// adevărat; mărimile urmărite; desenul în plan, când intrările se pot desena. Prima dintre ele, în această ordine, este
// în față până când studentul alege alta. Cu o singură vedere nu sunt butoane, ci numele ei; fără niciuna, nimic.
export function VederiPas({ alg, dinBiblioteca, program, rez, intrari, cifre, iteratii, k, ascuns, aleasa, onAlege, onPas }: Props) {
  const { limba, t } = usePreferinte()
  const tx = useTexte(VEDERI_PAS)
  const fisa = alg?.fisa
  const la = ascuns ? k - 1 : k
  const pana = capat(rez.pasi, la)

  const limite = useMemo(() => granite(program, rez, fisa?.bucla), [program, rez, fisa])
  // desenele care se pot face cu intrările acestea: la fel la orice pas
  const scene = useMemo((): Scena[] => {
    if (!dinBiblioteca || !fisa?.scene) return []
    const m = moment(fisa, program, rez, intrari, 0)
    return fisa.scene.filter((s) => s.forme(m) !== null)
  }, [dinBiblioteca, fisa, program, rez, intrari])

  const rulare = { program, rez, intrari, limite, pana }
  const id = (fel: string, i: number) => (i === 0 ? fel : `${fel}-${i + 1}`)
  const marimi = dinBiblioteca && limite.length > 1 ? (fisa?.urmarite ?? []) : []
  const vederi: Vedere[] = [
    ...(iteratii.length > 1
      ? [
          {
            id: 'convergenta',
            nume: t('convergenta'),
            continut: (
              <div className="convergenta">
                <VedereConvergenta iteratii={iteratii} pana={pana} n={rez.scalari.n} direct={dinBiblioteca ? alg?.direct : undefined} onPas={onPas} />
              </div>
            ),
          },
        ]
      : []),
    ...(alg && (alg.invariant ?? fisa?.invariant)
      ? [
          {
            id: 'invariant',
            nume: t('invariant'),
            continut: (
              <div className="invariant">
                <VedereInvariant alg={alg} cifre={cifre} la={la} {...rulare} />
              </div>
            ),
          },
        ]
      : []),
    ...marimi.map((m, i) => ({ id: id('marime', i), nume: NUME_MARIMI[m.nume]?.[limba] ?? <Formula tex={m.nume} inline />, continut: <VedereMarime key={m.nume} alg={alg!} nr={i} onPas={onPas} {...rulare} /> })),
    ...scene.map((s, i) => {
      const forme = () => s.forme(moment(fisa!, program, rez, intrari, la))
      return { id: id('plan', i), nume: scene.length > 1 ? <Scris text={s.titlu[limba]} /> : tx('inPlan'), continut: <Desen key={s.titlu.ro} scena={s} forme={forme} /> }
    }),
  ]
  const inFata = vederi.find((v) => v.id === aleasa) ?? vederi[0]
  if (!inFata) return null
  return (
    <section className="vederi-pas">
      {vederi.length === 1 ? (
        <h2>{inFata.nume}</h2>
      ) : (
        <div className="pastile" role="group" aria-label={tx('alege')}>
          {vederi.map((v) => (
            <button key={v.id} type="button" className="pastila" aria-pressed={v === inFata} onClick={() => onAlege(v.id)}>
              {v.nume}
            </button>
          ))}
        </div>
      )}
      {inFata.continut}
    </section>
  )
}

// formele se calculează doar pentru desenul din față
function Desen({ scena, forme }: { scena: Scena; forme: () => ReturnType<Scena['forme']> }) {
  const f = forme()
  return f && <ScenaPlana scena={scena} forme={f} cuTitlu={false} />
}

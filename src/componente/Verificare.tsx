import { formateaza, text } from '../i18n'
import type { Limba } from '../motor/mesaje'
import { PRAG, pragCifre, type Verificare as Rand } from '../motor/verificare'
import { usePreferinte } from '../preferinte'
import { EXPLICATII_FEL, FELURI, VERIFICARE } from '../texte/verificare'
import { Scris } from './Scris'
import './Verificare.css'

export function fmtValoare(x: number): string {
  if (!Number.isFinite(x)) return String(x)
  if (x === 0) return '0'
  return Math.abs(x) >= 1e-3 && Math.abs(x) < 1e4 ? String(Number(x.toPrecision(6))) : x.toExponential(2)
}

// pragul, scurt: 1e-9, nu 1.00e-9
const fmtPrag = (x: number): string => fmtValoare(x).replace(/\.?0+e/, 'e')

// bucla se opreste cand e > tol nu mai e adevarat, deci egalitatea cu pragul trece
const randOk = (r: Rand) => r.fel !== 'reziduu' || r.valoare <= (r.prag ?? PRAG)

// Titlul panoului pe scurt. Cand exista un rand de eroare, un "ok" singur ar sta si langa o solutie gresita.
export function rezumatVerificare(randuri: Rand[], limba: Limba): string {
  const reziduu = text(limba, randuri.every(randOk) ? 'verificareOk' : 'verificareRau')
  const erori = randuri.filter((r) => r.fel === 'eroare')
  if (erori.length === 0) return reziduu
  const eroare = Math.max(...erori.map((r) => r.valoare))
  if (Number.isNaN(eroare)) return formateaza(limba, VERIFICARE[erori.some((r) => r.solutii === 'niciuna') ? 'rezumatNicioSolutie' : 'rezumatFaraSolutie'][limba], reziduu)
  // trei cifre: rândul din tabel le are pe toate
  return formateaza(limba, VERIFICARE.rezumatEroare[limba], reziduu, fmtValoare(Number(eroare.toPrecision(3))))
}

// Tabelul randurilor, fiecare cu felul lui; in sertar si, scurt, in cardul pasului la final. Doar un reziduu se
// judeca, deci doar el este verde sau rosu.
export function RanduriVerificare({ randuri, clasa }: { randuri: Rand[]; clasa?: string }) {
  const { t, limba } = usePreferinte()
  // un reziduu isi are pragul langa el; NaN nu este nici sub prag, nici peste el
  const stareReziduu = (r: Rand) => {
    const cuvant = t(randOk(r) ? 'verificareOk' : 'verificareRau')
    return Number.isNaN(r.valoare) ? cuvant : formateaza(limba, VERIFICARE[randOk(r) ? 'subPrag' : 'pestePrag'][limba], cuvant, fmtPrag(r.prag ?? PRAG))
  }
  return (
    <table className={clasa}>
      <tbody>
        {randuri.map((r, k) => {
          const ok = randOk(r)
          // o eroare fara valoare: nu exista un raspuns fata de care sa se masoare, iar textul randului o spune
          const faraValoare = r.fel === 'eroare' && Number.isNaN(r.valoare)
          return (
            <tr key={k} className={r.fel !== 'reziduu' ? `rand-${r.fel}` : ok ? 'ok' : 'rau'}>
              <td>{FELURI[r.fel][limba]}</td>
              <td colSpan={faraValoare ? 3 : undefined}>
                <Scris text={r.text[limba]} />
              </td>
              {!faraValoare && (
                <>
                  <td className="numar">{r.precis && Number.isFinite(r.valoare) ? String(Number(r.valoare.toPrecision(14))) : fmtValoare(r.valoare)}</td>
                  <td className="stare">{r.fel === 'reziduu' ? stareReziduu(r) : r.fel === 'eroare' ? VERIFICARE.faraPrag[limba] : ''}</td>
                </>
              )}
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

interface Props {
  randuri: Rand[]
  // 'inainte': urma nu e inca la ultimul pas; 'oprit': algoritmul nu a ajuns la sfarsit
  stare: 'inainte' | 'gata' | 'oprit'
  // cifrele semnificative ale rularii; 0 pentru dubla precizie
  cifre: number
  onFinal: () => void
}

export function Verificare({ randuri, stare, cifre, onFinal }: Props) {
  const { t, limba } = usePreferinte()
  const feluri = (['reziduu', 'eroare', 'valoare'] as const).filter((f) => randuri.some((r) => r.fel === f))
  return (
    <>
      {stare === 'inainte' && (
        <p className="ajutor">
          {t('verificareLaSfarsit')}{' '}
          <button type="button" className="mic" onClick={onFinal}>
            {t('sariLaFinal')}
          </button>
        </p>
      )}
      {stare === 'oprit' && <p className="ajutor">{t(randuri.length > 0 ? 'verificareOpritRanduri' : 'verificareOprit')}</p>}
      {(stare === 'gata' || (stare === 'oprit' && randuri.length > 0)) && (
        <>
          <RanduriVerificare randuri={randuri} />
          {feluri.flatMap((f) =>
            EXPLICATII_FEL[f].map((alineat, k) => (
              <p key={`${f}${k}`} className="ajutor">
                <Scris text={alineat[limba]} />
              </p>
            )),
          )}
          {cifre > 0 && (
            <p className="ajutor">
              <Scris text={t('verificareCifre', cifre, fmtValoare(pragCifre(cifre)))} />
            </p>
          )}
        </>
      )}
    </>
  )
}

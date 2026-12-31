import { nrPasi } from '../i18n'
import type { Invariant as Inv } from '../invarianti'
import { PRAG, pragCifre } from '../motor/verificare'
import { usePreferinte } from '../preferinte'
import type { Egalitate } from '../produs'
import { useTexte } from '../texte/_comun'
import { INVARIANT } from '../texte/invariant'
import { Formula } from './Formula'
import { Produs } from './Produs'
import { Scris } from './Scris'
import { fmtValoare } from './Verificare'

interface Props {
  // invariantul la o limita dintre pasii buclei; null inainte de bucla
  inv: Inv | null
  // cifrele semnificative ale rularii; 0 pentru dubla precizie
  cifre: number
  // pasul in curs a schimbat grila de la limita aceea incoace
  schimbat?: boolean
  // formula cu numere, cand incape
  egalitati?: Egalitate[] | null
  // doar in panoul lui, unde este singur: si limita verificata, cu un buton care duce la ea, si locul din curs
  onPas?: (k: number) => void
}

export const invariantOk = (inv: Inv, cifre: number) => inv.abatere <= (cifre > 0 ? pragCifre(cifre) : PRAG)

// Ce ramane adevarat dupa fiecare pas complet al buclei exterioare, cu verificarea pe valorile curente.
export function Invariant({ inv, cifre, schimbat = false, egalitati, onPas }: Props) {
  const { t, limba } = usePreferinte()
  const tx = useTexte(INVARIANT)
  if (!inv) return <p className="ajutor">{t('invariantInceput')}</p>
  const ok = invariantOk(inv, cifre)
  const rezultat = [fmtValoare(inv.abatere), ok ? t('verificareOk') : t('verificareRau')]
  // o bucla fara niciun pas nu are la ce sa raspunda
  const faraPasi = inv.final && inv.complete === 0
  // De cand este enuntul. In vedere se scrie doar dupa ce pasul in curs, sau ce urmeaza dupa bucla, a schimbat grila:
  // altfel "matricea curenta" ar parea cea de pe ecran.
  const limita = ((): string | null => {
    if (faraPasi) return tx('faraPasi')
    if (onPas) return inv.final ? t('invariantFinal', nrPasi(limba, inv.complete)) : t('invariantDupa', inv.variabila ?? inv.complete + 1, nrPasi(limba, inv.complete, true))
    if (!schimbat) return null
    if (inv.final) return tx('laIesire')
    return inv.variabila ? tx('laInceputulPasului', inv.variabila) : tx('laInceputulIteratiei', inv.complete + 1)
  })()
  return (
    <>
      {limita && (
        <p className="moment">
          {limita}{' '}
          {onPas && (
            <button type="button" className="mic" onClick={() => onPas(inv.pas)}>
              {t('invariantMergi')}
            </button>
          )}
        </p>
      )}
      {/* randul se rupe la "=", nu dupa minusul din "n-1:n" */}
      <Formula tex={inv.tex.replaceAll('\\!-\\!', '\\!-\\nobreak\\!')} rupt />
      <p>
        <Scris text={inv.text[limba]} />
      </p>
      {egalitati && <Produs egalitati={egalitati} semn={cifre > 0 ? '≈' : '='} />}
      <p className={`verificat ${ok ? 'ok' : 'rau'}`}>{schimbat ? tx('verificatAtunci', ...rezultat) : t('invariantVerificat', ...rezultat)}</p>
      {inv.seMentine && !faraPasi && (
        <details className="practic">
          <summary>{tx('seMentine')}</summary>
          <p>
            <Scris text={inv.seMentine.text[limba]} />
          </p>
          <Formula tex={inv.seMentine.formula} rupt />
        </details>
      )}
      {onPas && inv.curs && (
        <p className="in-curs">
          <span>{t('inCurs')}</span> <Scris text={inv.curs[limba]} />
        </p>
      )}
    </>
  )
}

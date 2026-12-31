import { Formula } from '../componente/Formula'
import { fmtCelula } from '../componente/Grila'
import { OperatiiPas } from '../componente/Operatii'
import { Raspuns } from '../componente/Raspuns'
import { RanduriVerificare } from '../componente/Verificare'
import { asteptat } from '../exercitiu'
import { nrFlopi, nrPasi } from '../i18n'
import { usePreferinte } from '../preferinte'
import type { Derivate } from './deriva'
import type { Parcurs } from './parcurs'
import type { Problema } from './problema'

interface Props {
  problema: Problema
  parcurs: Parcurs
  d: Derivate | null
  // aduce în față verificarea întreagă, de la rezumatul din pasul final
  onVerificare: () => void
}

// Ce face pasul curent: linia de pseudocod, formula cu numere, întrebarea și răspunsul ei, ecuația,
// operațiile dintre tablouri, iar la sfârșit verificarea pe scurt.
export function CardPas({ problema, parcurs, d, onVerificare }: Props) {
  const { t, limba } = usePreferinte()
  const { k, ascuns, redare, intrebari, scor, verdict, total, trimite } = parcurs
  const din = problema.rulare?.din
  const pas = d?.pas
  const intrariScalare = new Set(din?.definitii.filter((x) => x.tip === 'scalar').map((x) => x.nume.trim()))
  const scalari = Object.entries(pas?.scalari ?? {})
    .filter(([n]) => n !== 'n' && n !== 'm' && !intrariScalare.has(n))
    .map(([nume, v]) => `${nume} = ${ascuns && pas?.scalarScris?.nume === nume ? '?' : fmtCelula(v)}`)
  // ce trebuie să răspundă studentul, cât timp rezultatul este ascuns
  const dorit = ascuns && pas ? asteptat(pas) : null
  return (
    // în timpul redării cititorul de ecran nu este întrerupt la fiecare pas
    <div className="pas" aria-live={redare ? 'off' : 'polite'} aria-atomic="true">
      <div className="stare-rand">
        <p className="stare">
          {pas && (
            <>
              <strong>{t('pasul', k + 1, total)}</strong>
              {pas.linie > 0 && <span> · {t('linia', pas.linie)}</span>}
              <span> · {nrFlopi(limba, pas.flopi)}</span>
              {din && din.cifre > 0 && <span> · {t('cuCifre', din.cifre)}</span>}
            </>
          )}
        </p>
        <div className="mod" role="group" aria-label={t('mod')}>
          <span className="segmente">
            <button type="button" aria-pressed={!intrebari} title={t('parcurgereAjutor')} onClick={() => trimite({ fel: 'intrebari', da: false })}>
              {t('parcurgere')}
            </button>
            <button type="button" aria-pressed={intrebari} title={t('intrebariAjutor')} onClick={() => trimite({ fel: 'intrebari', da: true })}>
              {t('exercitiu')}
            </button>
          </span>
          {intrebari && scor.total > 0 && <span className="scor">{t('scor', scor.corecte, scor.total)}</span>}
        </div>
      </div>
      {pas && (pas.linie > 0 || scalari.length > 0) && (
        <p className="linie">
          {pas.linie > 0 && (
            <>
              <span className="nr">{t('linia', pas.linie)}</span>
              <code>{(din?.sursa.split('\n')[pas.linie - 1] ?? '').trim()}</code>
            </>
          )}
          {scalari.length > 0 && <span className="valori">{scalari.join(', ')}</span>}
        </p>
      )}
      {pas?.apel && (
        <p className="apel-card">
          <span>{t('apelRezumat', pas.apel.id, nrPasi(limba, pas.apel.pasi), nrFlopi(limba, pas.apel.flopi))}</span>
          <button type="button" className="mic" onClick={() => problema.deschideApel(pas.apel!)}>
            {t('apelDeschide', pas.apel.id)}
          </button>
        </p>
      )}
      {d?.ecuatie && d.sistem && (
        <p className="ecuatie-card">
          <span className="nr">{t('ecuatia', d.ecuatie.linie)}</span>
          <Formula tex={d.ecuatie.curenta.tex} inline />
          {!ascuns && d.ecuatie.curenta.verificare && (
            <span className={`cu-valori${d.ecuatie.curenta.satisfacuta ? ' satisfacuta' : ''}`}>
              {t('ecuatiaCuValori', d.sistem.x)} <Formula tex={d.ecuatie.curenta.verificare} inline />
            </span>
          )}
        </p>
      )}
      <Formula tex={ascuns ? pas?.intrebare : pas?.formula} />
      {ascuns && (
        <div className="actiuni-pas">
          {dorit !== null && <Raspuns key={k} dorit={dorit} onRaspuns={(corect) => trimite({ fel: 'raspuns', corect })} />}
          <button type="button" className="mic arata" onClick={() => trimite({ fel: 'inainte' })}>
            {t('arataRezultatul')}
          </button>
        </div>
      )}
      {verdict?.k === k && !ascuns && (
        <p className={`verdict ${verdict.corect ? 'corect' : 'gresit'}`} role="status">
          {verdict.corect ? t('raspunsCorect') : t('raspunsGresit')} {t('scor', scor.corecte, scor.total)}
        </p>
      )}
      {pas?.mesaj && <p className={`mesaj ${pas.final ?? ''}`}>{pas.mesaj}</p>}
      {d && pas?.final === 'gata' && d.verificari.length > 0 && (
        <>
          <RanduriVerificare randuri={d.verificari} clasa="verificare-scurta" />
          <p className="catre-verificare">
            <a
              href="#panou-verificare"
              onClick={(e) => {
                e.preventDefault()
                onVerificare()
              }}
            >
              {t('detaliiVerificare')}
            </a>
          </p>
        </>
      )}
      <OperatiiPas operatii={pas?.operatii} />
    </div>
  )
}

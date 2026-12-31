import { useState, type ChangeEvent } from 'react'
import { formateaza } from '../i18n'
import { EroareLectie, citesteLectie, type Lectie } from '../lectie'
import type { Text } from '../biblioteca/tipuri'
import { usePreferinte } from '../preferinte'
import { LECTIE } from '../texte/lectie'
import './Lectie.css'

function useText() {
  const { limba } = usePreferinte()
  return (cheie: keyof typeof LECTIE, ...args: (string | number)[]) => formateaza(limba, LECTIE[cheie][limba], ...args)
}

// În ce formă se poate da lecția mai departe: câte un buton pentru fiecare funcție primită. O legătură are
// sens doar când aplicația este pe un site, iar aplicația întreagă doar când pagina este fișierul unic.
export interface CumSeDa {
  legatura?: () => void | Promise<void>
  fisier?: () => void
  aplicatia?: () => void
}

export interface PropsBaraLectie {
  lectie: Lectie
  // locul în lecție, de la 0
  la: number
  // deschide starea de pe locul i; pe locul curent, o deschide din nou, așa cum a fost pregătită
  onLa: (i: number) => void
  // pune în lecție starea de pe ecran
  onAdauga: () => void
  onInchide: () => void
  // titlul, o notă sau lista s-au schimbat, iar locul este acum `la`; fără el, lecția doar se citește
  onSchimba?: (l: Lectie, la: number) => void
  da?: CumSeDa
}

// Bara unei lecții: exemplele ei, numerotate, nota celui de acum și, la cerere, câmpurile cu care se scrie.
export function BaraLectie({ lectie, la, onLa, onAdauga, onInchide, onSchimba, da }: PropsBaraLectie) {
  const t = useText()
  const [seScrie, setSeScrie] = useState(false)
  const [copiata, setCopiata] = useState(false)
  const { titlu, stari } = lectie
  const nota = stari[la]?.nota ?? ''
  const scrie = !!onSchimba && seScrie

  const scoate = () => onSchimba?.({ ...lectie, stari: stari.filter((_, i) => i !== la) }, Math.max(0, Math.min(la, stari.length - 2)))
  const copiaza = async () => {
    await da?.legatura?.()
    setCopiata(true)
    setTimeout(() => setCopiata(false), 1500)
  }

  return (
    <section className="lectie" aria-label={t('bara', titlu || t('faraTitlu'))}>
      <div className="lectie-drum">
        <button type="button" className="mic" onClick={() => onLa(la - 1)} disabled={la <= 0} title={t('inapoi')} aria-label={t('inapoi')}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M11 3 6 8l5 5" />
          </svg>
        </button>
        <ol aria-label={t('exemple')}>
          {stari.map((s, i) => (
            <li key={i}>
              <button
                type="button"
                className="mic"
                aria-current={i === la ? 'step' : undefined}
                aria-label={t('exemplul', i + 1, stari.length)}
                title={i === la ? t('deNou') : s.nota || undefined}
                onClick={() => onLa(i)}
              >
                {i + 1}
              </button>
            </li>
          ))}
        </ol>
        <button type="button" className="mic" onClick={() => onLa(la + 1)} disabled={la >= stari.length - 1} title={t('inainte')} aria-label={t('inainte')}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="m5 3 5 5-5 5" />
          </svg>
        </button>
      </div>
      {scrie ? (
        <div className="lectie-text">
          <input className="titlu" value={titlu} placeholder={t('titlu')} aria-label={t('titlu')} onChange={(e) => onSchimba({ ...lectie, titlu: e.target.value }, la)} />
          {stari.length > 0 && (
            <input
              className="nota"
              value={nota}
              placeholder={t('nota')}
              aria-label={t('nota')}
              onChange={(e) => onSchimba({ ...lectie, stari: stari.map((s, i) => (i === la ? { ...s, nota: e.target.value } : s)) }, la)}
            />
          )}
        </div>
      ) : (
        <p className="lectie-text">
          <strong>{titlu || t('faraTitlu')}</strong> <span aria-live="polite">{nota}</span>
        </p>
      )}
      <div className="lectie-actiuni">
        <button type="button" className="mic" title={t('adaugaAjutor')} onClick={onAdauga}>
          {t('adauga')}
        </button>
        {scrie && (
          <button type="button" className="mic" disabled={stari.length === 0} onClick={scoate}>
            {t('scoate')}
          </button>
        )}
        {scrie && da?.legatura && (
          <button type="button" className="mic" onClick={copiaza}>
            {t(copiata ? 'copiata' : 'legatura')}
          </button>
        )}
        {scrie && da?.fisier && (
          <button type="button" className="mic" title={t('fisierAjutor')} onClick={da.fisier}>
            {t('fisier')}
          </button>
        )}
        {scrie && da?.aplicatia && (
          <button type="button" className="mic" title={t('aplicatiaAjutor')} onClick={da.aplicatia}>
            {t('aplicatia')}
          </button>
        )}
        {onSchimba && (
          <button type="button" className="mic" onClick={() => setSeScrie(!seScrie)}>
            {t(seScrie ? 'gata' : 'modifica')}
          </button>
        )}
        <button type="button" className="mic" onClick={onInchide}>
          {t('inchide')}
        </button>
      </div>
    </section>
  )
}

// Cum începe o lecție: una nouă, cu ce este pe ecran, sau una dintr-un fișier.
export function IncepeLectie({ onNoua, onLectie }: { onNoua: () => void; onLectie: (l: Lectie) => void }) {
  const { limba } = usePreferinte()
  const t = useText()
  const [eroare, setEroare] = useState<Text | null>(null)

  const deschide = async (e: ChangeEvent<HTMLInputElement>) => {
    const camp = e.target
    const fisier = camp.files?.[0]
    if (!fisier) return
    try {
      const l = citesteLectie(await fisier.text())
      setEroare(null)
      onLectie(l)
    } catch (x) {
      if (!(x instanceof EroareLectie)) throw x
      setEroare(x.text)
    } finally {
      // același fișier, îndreptat, trebuie să se poată alege din nou
      camp.value = ''
    }
  }

  return (
    <div className="incepe-lectie">
      <button type="button" className="mic" title={t('nouaAjutor')} onClick={onNoua}>
        {t('noua')}
      </button>
      <label className="lectie-fisier">
        {t('deschide')}
        <input type="file" accept=".json,application/json" onChange={deschide} />
      </label>
      {eroare && (
        <p className="avertisment" role="alert">
          {eroare[limba]}
        </p>
      )}
    </div>
  )
}

import { useEffect, useMemo, useState } from 'react'
import { CodPython } from '../componente/CodPython'
import { Comparatie } from '../componente/Comparatie'
import { Conditionare } from '../componente/Conditionare'
import { CostPeN } from '../componente/CostPeN'
import { Scalare } from '../componente/Scalare'
import { Comenzi } from '../componente/Comenzi'
import { Convergenta, relatie } from '../componente/Convergenta'
import { Editor } from '../componente/Editor'
import { Formula } from '../componente/Formula'
import { Geometrie, areGeometrie, type FelGeometrie } from '../componente/Geometrie'
import { Invariant, invariantOk } from '../componente/Invariant'
import { Grila, TEXT_ROL, fmtCelula } from '../componente/Grila'
import { Intrari } from '../componente/Intrari'
import { Notiuni } from '../componente/Notiuni'
import { OperatiiAlgoritm, OperatiiPas, etapaCurenta } from '../componente/Operatii'
import { Panou } from '../componente/Panou'
import { Raspuns } from '../componente/Raspuns'
import { RanduriVerificare, Verificare, randOk } from '../componente/Verificare'
import { ADAPTARI } from '../adaptari'
import { ExercitiuAdaptare } from '../componente/ExercitiuAdaptare'
import { invariant } from '../invarianti'
import { vederi } from '../vederi'
import { areCostPeN } from '../costuri'
import { asteptat } from '../exercitiu'
import { nrFlopi, nrPasi, type CheieText } from '../i18n'
import type { Definitie } from '../intrari'
import { CATALOG, algoritm } from '../biblioteca'
import { PRIORITATE } from '../motor/interpretor'
import type { Tablou, Vector } from '../motor/valori'
import { estePatrata } from '../natura'
import { notiune } from '../notiuni'
import { PALETA } from '../paleta'
import { usePreferinte } from '../preferinte'
import { anotareLinie, costBaza, costEstimat, deriva, etapele } from './deriva'
import { useParcurs, useTaste } from './parcurs'
import { PRECIZII, PREFIX_ADAPTARE, PROPRIU, eSursa, useProblema } from './problema'
import { citesteInceputul, citestePropriu, useVedere, type NumePanou } from './vedere'

// peste atatea celule, grilele se deseneaza fara animatii
const CELULE_ANIMATE = 150
// peste atatea celule, grilele trec in formatul compact
const CELULE_COMPACT = 36
const ROLURI_LEGENDA = ['pivot', 'scris', 'citit', 'gata', 'mult'] as const
const EXPLICATII: Record<(typeof ROLURI_LEGENDA)[number], CheieText> = { pivot: 'legendaPivot', scris: 'legendaScris', citit: 'legendaCitit', gata: 'legendaGata', mult: 'legendaMult' }

// rezumatul unei intrari pentru antetul sectiunii: „A 3×3”, „b 3”, „tol = 0.001”
function rezumatDefinitie(d: Definitie): string {
  const nume = d.nume.trim()
  if (d.tip === 'scalar') return `${nume} = ${d.text.trim()}`
  const linii = d.text.split('\n').filter((l) => l.trim() !== '')
  const coloane = linii[0]?.trim().split(/[\s,;]+/).filter(Boolean).length ?? 0
  return d.tip === 'vector' ? `${nume} ${coloane}` : `${nume} ${linii.length}×${coloane}`
}

// rezumatul panoului "Despre algoritm": costul pana la prima virgula din afara parantezelor,
// ca sa incapa langa titlu („≈ 2n² flopi pe iterație”); restul ramane in descriere
function rezumatCost(cost: string): string {
  let adancime = 0
  for (let i = 0; i < cost.length; i++) {
    if (cost[i] === '(') adancime++
    else if (cost[i] === ')') adancime--
    else if (cost[i] === ',' && adancime === 0) return cost.slice(0, i)
  }
  return cost
}

// Pagina unui algoritm: ține starea, în cele patru hook-uri, și dă fiecărei zone ce are de arătat.
export function Pagina() {
  const { limba, tema, t, setLimba, setTema } = usePreferinte()
  const [inceput] = useState(citesteInceputul)
  // o rulare nouă duce parcursul la pasul ei; `parcurs` este mai jos, pentru că merge pe urma problemei
  const problema = useProblema({ inceput, limba, propriu: citestePropriu, laRulare: (rez, aceeasi) => parcurs.trimite({ fel: 'rulareNoua', pastreazaScor: aceeasi }, rez) })
  const { id, sursa, definitii, cifre, alg, ex, rulare, eroare, invechit } = problema
  const rez = rulare?.rez ?? null
  const parcurs = useParcurs(rez, inceput)
  const { k, ascuns, redare, viteza, intrebari, scor, verdict, total, trimite } = parcurs
  const vedere = useVedere(inceput, problema, intrebari, limba, tema)
  const { panouri, comutaPanoul, notiuneAleasa, intrariDeschise, setIntrariDeschise, prezentare, setPrezentare, pastreaza, setPastreaza, cuVederi, setCuVederi } = vedere
  useTaste(parcurs, prezentare, setPrezentare)
  const comuta = (p: NumePanou) => (deschis: boolean) => comutaPanoul(p, deschis)

  const d = useMemo(() => (rulare ? deriva(rulare, alg, k) : null), [rulare, alg, k])
  const pas = d?.pas

  // latimea coloanelor unei grile din formula: cel mai lung text din fiecare coloana la pasul curent
  // (valorile ei se recalculeaza la fiecare pas, deci nu au o urma din care sa se ia latimea)
  const latimiVedere = (t: Tablou): number[] => {
    const n = t.tip === 'vector' ? 1 : t.n
    const l: number[] = Array.from({ length: n }, () => 1)
    t.d.forEach((v, idx) => (l[idx % n] = Math.max(l[idx % n], fmtCelula(v).length)))
    return l
  }

  const dinBiblioteca = !!d?.dinBiblioteca
  const tablouri = d?.tablouri ?? []
  const verificari = d?.verificari ?? []
  const zerouri = d?.zerouri ?? null
  const iteratii = d?.iteratii ?? []
  // matricele din formula algoritmului din biblioteca, la pasul curent
  // (cat rezultatul pasului e ascuns, cele de dinaintea lui: altfel ar arata raspunsul)
  const pasVederi = ascuns ? Math.max(k - 1, 0) : k
  const listaVederi = useMemo(() => (rulare && dinBiblioteca && alg ? vederi(alg, rulare.program, rulare.rez, rulare.intrari, pasVederi) : []), [rulare, dinBiblioteca, alg, pasVederi])
  // una dintre matricele aratate are elemente inca necalculate: legenda spune ce este o celula goala
  const cuGoale = cuVederi && listaVederi.some((v) => !!v.necalculate?.size)
  const etape = useMemo(() => (rulare ? etapele(rulare, alg, limba) : []), [alg, rulare, limba])
  const vazute = iteratii.filter((p) => p.pas <= k).length

  const sistem = d?.sistem ?? null
  const inSistem = (nume: string) => !!sistem && (nume === sistem.A || nume === sistem.x || nume === sistem.b)
  const esteIntrare = (nume: string) => !!rulare?.din.definitii.some((d) => d.nume.trim() === nume)
  // faza algoritmului (SQR pune QR, d = Qᵀb si substitutia unul dupa altul)
  const faza = alg?.faze && dinBiblioteca && pas && pas.linie > 0 ? alg.faze.findIndex((f) => pas.linie >= f.linii[0] && pas.linie <= f.linii[1]) : -1

  const intrariScalare = new Set(rulare?.din.definitii.filter((d) => d.tip === 'scalar').map((d) => d.nume.trim()))
  const scalari = pas
    ? Object.entries(pas.scalari)
        .filter(([n]) => n !== 'n' && n !== 'm' && !intrariScalare.has(n))
        .map(([nume, v]) => `${nume} = ${ascuns && pas.scalarScris?.nume === nume ? '?' : fmtCelula(v)}`)
    : []
  // linia de pseudocod a pasului, citata in card
  const textLinie = pas && pas.linie > 0 && rulare ? (rulare.din.sursa.split('\n')[pas.linie - 1] ?? '').trim() : ''
  // prima propozitie spune locul din curs; restul, ce difera aici fata de slide, se deschide la cerere
  const [locCurs, ...restCurs] = alg ? alg.curs[limba].split(/(?<=\.) (?=\p{Lu})/u) : []
  const paleta = PALETA[tema]
  const celuleTotal = tablouri.reduce((s, [, t]) => s + t.d.length, 0)
  const animat = celuleTotal <= CELULE_ANIMATE
  const compact = celuleTotal > CELULE_COMPACT
  const durata = Math.min(0.35, 0.6 / viteza)
  const linieEroare = eroare?.linie ?? (rez?.final === 'eroare' && k === total - 1 && pas ? pas.linie : null)
  // formula de cost a algoritmului, evaluata pentru intrarile rulate, langa flopii numarati
  const estimat = alg && dinBiblioteca && rulare ? costEstimat(rulare, alg, iteratii.length) : null
  // flopii algoritmului pentru matrice oarecare din care e adaptat acesta, pe aceleasi intrari
  const plin = useMemo(() => (alg && dinBiblioteca && rulare ? costBaza(rulare, alg, limba) : null), [alg, dinBiblioteca, rulare, limba])
  // ce trebuie sa raspunda studentul la pasul curent, cat timp rezultatul e ascuns
  const dorit = ascuns && pas ? asteptat(pas) : null
  const n = rulare?.rez.scalari.n
  const nota = alg?.direct && dinBiblioteca && n && iteratii[vazute - 1] ? t(n < 6 ? 'convergentaDirectMic' : 'convergentaDirect', nrFlopi(limba, iteratii[vazute - 1].flopi), n, alg.direct.nume[limba], nrFlopi(limba, alg.direct.flopi(n))) : undefined

  // verificarea: inainte de ultimul pas, la ultimul pas, sau dupa o oprire
  const stareVerificare: 'inainte' | 'gata' | 'oprit' = rulare?.rez.final !== 'gata' ? 'oprit' : k === total - 1 ? 'gata' : 'inainte'
  const cuVerificare = !!alg
  // la sfarsit panoul de verificare se deschide singur
  useEffect(() => {
    if (cuVerificare && stareVerificare === 'gata') comutaPanoul('verificare', true)
  }, [cuVerificare, stareVerificare])

  const geometrie = !!alg && dinBiblioteca && !!rulare && areGeometrie(alg.geometrie, rulare.intrari, rulare.program, rulare.rez)
  // invariantul se verifica si pe un pseudocod modificat, cat timp are tablourile algoritmului
  // in modul exercitiu, invariantul algoritmului de pornire: o adaptare corecta il pastreaza
  const algInvariant = alg ?? (ex ? (algoritm(ex.pornire) ?? null) : null)
  const cuInvariant = !!(algInvariant?.invariant ?? algInvariant?.fisa?.invariant) && !!rulare
  const inv = useMemo(() => (cuInvariant && rulare ? invariant(algInvariant!, rulare.program, rulare.rez, rulare.intrari, k) : null), [cuInvariant, algInvariant, rulare, k])
  const etapa = etapaCurenta(etape, pas && pas.linie > 0 ? pas.linie : null)
  const ultimaIteratie = iteratii[vazute - 1]
  const rezumatVerificare = stareVerificare === 'inainte' ? t('verificareRezumatLaFinal') : stareVerificare === 'oprit' ? (verificari.length ? '' : t('verificareRezumatOprit')) : verificari.every(randOk) ? t('verificareOk') : t('verificareRau')
  const rezumatIntrari = [...definitii.map(rezumatDefinitie), cifre > 0 ? t('cifreScurt', cifre) : t('dublaScurt')].join(' · ')
  const numeFisier = alg ? alg.id : 'program'

  // celulele pasului curent si pivotul pasului k, in ordinea in care un rol il acopera pe altul in grila:
  // pivotul ramane pivot si cand pasul il citeste, dar nu si cand se scrie in celula lui (interschimbarea)
  const celulePas = [...(pas?.celule ?? []), ...(pas?.pivot ?? [])].sort((a, b) => PRIORITATE[a.rol] - PRIORITATE[b.rol])
  const grila = ([nume, tablou]: readonly [string, Tablou]) => (
    <Grila
      key={nume}
      nume={nume}
      tablou={tablou}
      celule={celulePas}
      gata={d?.gata.get(nume)}
      mult={d?.pastrate.get(nume)}
      householder={d?.householder.get(nume)}
      zerouri={zerouri?.get(nume)}
      latimi={d?.latimi.get(nume)}
      ecuatie={inSistem(nume) ? d?.ecuatie?.linie : undefined}
      pasIdx={k}
      fel={pas?.fel}
      intrebare={ascuns}
      durata={durata}
      animat={animat}
    />
  )
  // necunoscuta nu exista inca (S_G o creeaza cu x ← b): locul ei in ecuatie, gol
  const fantoma = (nume: string, n: number) => (
    <figure key={nume} className="grila fantoma" aria-label={t('ecuatieFantoma', nume)}>
      <figcaption>
        {nume} <span>{n}</span>
      </figcaption>
      <div className="celule" style={{ gridTemplateColumns: 'var(--indice) var(--cel-min)' }}>
        {Array.from({ length: n }, (_, i) => (
          <div key={i} className="rand">
            <div className="indice">{i + 1}</div>
            <div className="celula" />
          </div>
        ))}
      </div>
    </figure>
  )

  return (
    <div className="aplicatie">
      <header>
        <div className="marca" aria-hidden="true">
          MN
        </div>
        <h1>{t('titlu')}</h1>
        <label className="alegere">
          {t('algoritm')}
          <select value={id} onChange={(e) => problema.alege(e.target.value, pastreaza)}>
            {CATALOG.flatMap((c) => c.grupuri).map(({ grup, algoritmi }) => (
              <optgroup key={grup.id} label={grup.titlu[limba]}>
                {algoritmi.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.titlu[limba]}
                  </option>
                ))}
              </optgroup>
            ))}
            <optgroup label={t('adaptari')}>
              {ADAPTARI.map((a) => (
                <option key={a.id} value={PREFIX_ADAPTARE + a.id}>
                  {a.titlu[limba]}
                </option>
              ))}
            </optgroup>
            <option value={PROPRIU}>{t('propriu')}</option>
          </select>
        </label>
        <span className="spatiu" />
        <button type="button" className="icon" aria-pressed={prezentare} title={t('prezentareAjutor')} onClick={() => setPrezentare(!prezentare)}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <rect x="1.5" y="2.5" width="13" height="8.5" rx="1" />
            <path d="M8 11v3M5 14h6" />
          </svg>
          <span className="vizual-ascuns">{t('prezentare')}</span>
        </button>
        <button type="button" className="icon" title={t('schimbaTema')} onClick={() => setTema(tema === 'intunecat' ? 'luminos' : 'intunecat')}>
          {tema === 'intunecat' ? (
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <circle cx="8" cy="8" r="3" />
              <path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1" />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M13.5 10A6 6 0 0 1 6 2.5a6 6 0 1 0 7.5 7.5z" />
            </svg>
          )}
          <span className="vizual-ascuns">{tema === 'intunecat' ? t('temaLuminoasa') : t('temaIntunecata')}</span>
        </button>
        <button type="button" className="preferinta" title={t('schimbaLimba')} onClick={() => setLimba(limba === 'ro' ? 'en' : 'ro')}>
          {limba === 'ro' ? 'EN' : 'RO'}
        </button>
        <details className="taste">
          <summary>{t('taste')}</summary>
          <ul>
            {t('tasteLista')
              .split('\n')
              .map((r) => r.split('|'))
              .map(([taste, ce]) => (
                <li key={taste}>
                  <kbd>{taste}</kbd>
                  <span>{ce}</span>
                </li>
              ))}
          </ul>
        </details>
      </header>

      <section className="cod" aria-label={t('pseudocod')}>
        <div className="antet-cod">
          <h2>{t('pseudocod')}</h2>
          <button type="button" className={invechit ? 'principal' : ''} title={t('ruleazaScurt')} onClick={() => problema.ruleaza()}>
            {t('ruleaza')}
          </button>
        </div>
        <Editor
          text={sursa}
          onChange={(sursa) => problema.scrie({ sursa })}
          onRun={() => problema.ruleaza()}
          linie={pas?.linie ?? null}
          eroare={linieEroare}
          anotare={(d && anotareLinie(d)) || null}
          tema={tema}
        />
        {eroare && (
          <p className="eroare" role="alert">
            {eroare.linie ? `${t('linia', eroare.linie)}: ` : ''}
            {eroare.mesaj}
          </p>
        )}
        <details className="intrari-panou" open={intrariDeschise} onToggle={(e) => setIntrariDeschise((e.currentTarget as HTMLDetailsElement).open)}>
          <summary>
            <h2>{t('intrari')}</h2>
            <span className="rezumat">{rezumatIntrari}</span>
          </summary>
          <div className="continut">
            {alg && (
              <div className="titlu-intrari">
                <label className="bifa" title={t('pastreazaAjutor')}>
                  <input type="checkbox" checked={pastreaza} onChange={(e) => setPastreaza(e.target.checked)} />
                  {t('pastreaza')}
                </label>
              </div>
            )}
            <Intrari
              definitii={definitii}
              // in modul exercitiu, intrarile algoritmului de pornire: b urmeaza dimensiunea matricei
              cerute={alg?.intrari ?? (ex ? algoritm(ex.pornire)!.intrari : [])}
              onChange={(definitii) => problema.scrie({ definitii })}
              onAleator={(definitii) => problema.ruleaza({ definitii })}
              onExemplu={alg ? problema.refaExemplul : undefined}
            />
            {alg?.contraexemple && (
              <details className="contraexemple">
                <summary title={t('contraexempleAjutor')}>{t('contraexemple', alg.contraexemple.length)}</summary>
                <ul>
                  {alg.contraexemple.map((c) => (
                    <li key={c.titlu.ro}>
                      <button type="button" className="mic" onClick={() => problema.incarca(c.valori)}>
                        {c.titlu[limba]}
                      </button>
                      <p>{c.explicatie[limba]}</p>
                    </li>
                  ))}
                </ul>
              </details>
            )}
            <label className="precizie" title={t('precizieAjutor')}>
              {t('aritmetica')}
              <select value={cifre} onChange={(e) => problema.ruleaza({ cifre: Number(e.target.value) })}>
                {PRECIZII.map((c) => (
                  <option key={c} value={c}>
                    {c === 0 ? t('dublaPrecizie') : t('cifreSemnificative', c)}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </details>
      </section>

      <section className={`scena${invechit ? ' veche' : ''}`} aria-label={t('pasulCurent')}>
        {invechit && (
          <p className="invechit" role="status">
            {t('invechit')}
            <button type="button" className="mic" onClick={() => problema.ruleaza()}>
              {t('ruleazaDinNou')}
            </button>
          </p>
        )}
        {rez && rez.final !== 'gata' && k < total - 1 && (
          <p className="invechit oprire" role="status">
            {t(rez.final === 'eroare' ? 'seOpresteEroare' : 'seOpresteStop', total, rez.pasi[total - 1].mesaj ?? '')}
            <button type="button" className="mic" onClick={() => trimite({ fel: 'mergi', k: total - 1 })}>
              {t('mergiAcolo')}
            </button>
          </p>
        )}
        {!rulare && <p className="ajutor fara-urma">{t('faraUrma')}</p>}
        {/* in timpul redarii cititorul de ecran nu e intrerupt la fiecare pas */}
        <div className="pas" aria-live={redare ? 'off' : 'polite'} aria-atomic="true">
          <div className="stare-rand">
            <p className="stare">
              {pas && (
                <>
                  <strong>{t('pasul', k + 1, total)}</strong>
                  {pas.linie > 0 && <span> · {t('linia', pas.linie)}</span>}
                  <span> · {nrFlopi(limba, pas.flopi)}</span>
                  {rulare && rulare.din.cifre > 0 && <span> · {t('cuCifre', rulare.din.cifre)}</span>}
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
                  <code>{textLinie}</code>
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
          {d?.ecuatie && (
            <p className="ecuatie-card">
              <span className="nr">{t('ecuatia', d.ecuatie.linie)}</span>
              <Formula tex={d.ecuatie.curenta.tex} inline />
              {!ascuns && d.ecuatie.curenta.verificare && (
                <span className={`cu-valori${d.ecuatie.curenta.satisfacuta ? ' satisfacuta' : ''}`}>
                  {t('ecuatiaCuValori', sistem!.x)} <Formula tex={d.ecuatie.curenta.verificare} inline />
                </span>
              )}
            </p>
          )}
          <Formula tex={ascuns ? pas?.intrebare : pas?.formula} />
          {ascuns && (
            <div className="actiuni-pas">
              {dorit !== null && (
                <Raspuns key={k} dorit={dorit} onRaspuns={(corect) => trimite({ fel: 'raspuns', corect })} />
              )}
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
          {pas?.final === 'gata' && cuVerificare && verificari.length > 0 && (
            <>
              <RanduriVerificare randuri={verificari} clasa="verificare-scurta" />
              <p className="catre-verificare">
                <a
                  href="#panou-verificare"
                  onClick={(e) => {
                    e.preventDefault()
                    comutaPanoul('verificare', true)
                    document.getElementById('panou-verificare')?.scrollIntoView({ block: 'start' })
                  }}
                >
                  {t('detaliiVerificare')}
                </a>
              </p>
            </>
          )}
          <OperatiiPas operatii={pas?.operatii} />
        </div>
        {!animat && <p className="ajutor matrice-mare">{t('matriceMare', CELULE_ANIMATE)}</p>}
        {faza >= 0 && (
          <p className="faza">
            <span className="nr">{t('faza', faza + 1, alg!.faze!.length)}</span>
            <Formula tex={alg!.faze![faza].tex} inline />
            <span className="text">{alg!.faze![faza].text[limba]}</span>
          </p>
        )}
        <div className={`grile${compact ? ' compact' : ''}`}>
          {d && sistem ? (
            <>
              {tablouri.filter(([nume]) => !inSistem(nume) && esteIntrare(nume)).map(grila)}
              <div className="ecuatie" role="group" aria-label={t('ecuatieGrup', `${sistem.A} ${sistem.x} = ${sistem.b}`)}>
                {sistem.tex && (
                  <div className="titlu-ecuatie">
                    <Formula tex={sistem.tex} inline />
                  </div>
                )}
                {grila([sistem.A, d.stare[sistem.A]])}
                <span className="op" aria-hidden="true">
                  ·
                </span>
                {d.stare[sistem.x] ? grila([sistem.x, d.stare[sistem.x]]) : fantoma(sistem.x, (d.stare[sistem.b] as Vector).n)}
                <span className="op" aria-hidden="true">
                  =
                </span>
                {grila([sistem.b, d.stare[sistem.b]])}
              </div>
              {tablouri.filter(([nume]) => !inSistem(nume) && !esteIntrare(nume)).map(grila)}
            </>
          ) : (
            tablouri.map(grila)
          )}
        </div>
        {listaVederi.length > 0 && (
          <div className="vederi">
            <label className="bifa" title={t('vederiAjutor')}>
              <input type="checkbox" checked={cuVederi} onChange={(e) => setCuVederi(e.target.checked)} />
              {t('vederiArata')}
            </label>
            {cuVederi && (
              <div className={`grile vederi-grile${compact ? ' compact' : ''}`}>
                {listaVederi.map((v) => (
                  <div key={v.nume} className="vedere">
                    <Grila nume={v.nume} tablou={v.tablou} celule={[]} necalculate={v.necalculate} latimi={latimiVedere(v.tablou)} pasIdx={k} intrebare={false} durata={0} animat={false} />
                    <p className="explicatie">{v.text[limba]}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        <div className="legenda-rand">
          <ul className="legenda" aria-label={t('legenda')}>
            {ROLURI_LEGENDA.map((rol) => (
              <li key={rol}>
                <span className={`celula rol-${rol}`} style={{ backgroundColor: paleta[rol] }} aria-hidden="true" />
                {t(TEXT_ROL[rol]!)}
              </li>
            ))}
            {zerouri && (
              <li>
                <span className="celula rol-neatins zero-stiut" style={{ backgroundColor: paleta.neatins }} aria-hidden="true" />
                {t('zeroStiut')}
              </li>
            )}
            {cuGoale && (
              <li>
                <span className="celula goala" aria-hidden="true" />
                {t('vedereGol')}
              </li>
            )}
          </ul>
          <details className="legenda-explicatii">
            <summary>{t('ceInseamna')}</summary>
            <ul>
              {ROLURI_LEGENDA.map((rol) => (
                <li key={rol}>{t(EXPLICATII[rol])}</li>
              ))}
              {zerouri && <li>{t('legendaZero')}</li>}
              {cuGoale && <li>{t('legendaGol')}</li>}
            </ul>
          </details>
        </div>
      </section>

      <Comenzi
        k={k}
        total={total}
        poateInapoi={k > 0 || (!ascuns && intrebari && !!pas?.intrebare)}
        poateInainte={k < total - 1 || ascuns}
        ascuns={ascuns}
        redare={redare}
        viteza={viteza}
        marcaje={d?.marcaje ?? []}
        onK={(k) => trimite({ fel: 'mergi', k, intreaba: k === 0 })}
        onInainte={() => trimite({ fel: 'inainte' })}
        onInapoi={() => trimite({ fel: 'inapoi' })}
        onScriere={(directie) => trimite({ fel: 'scriere', directie })}
        onRedare={parcurs.reda}
        onViteza={(pasiPeSecunda) => trimite({ fel: 'viteza', pasiPeSecunda })}
      />

      <aside className="sertar" aria-label={t('panouri')}>
        {ex && (
          <Panou clasa="adaptare" titlu={t('adaptare')} deschis={panouri.adaptare} onToggle={comuta('adaptare')}>
            <ExercitiuAdaptare
              ex={ex}
              sursaRulata={rulare?.din.sursa ?? null}
              intrariRulate={rulare?.intrari}
              onSolutie={(sursa) => problema.ruleaza({ sursa })}
            />
          </Panou>
        )}
        <Panou clasa="despre" titlu={t('despre')} rezumat={alg ? rezumatCost(alg.cost[limba]) : undefined} deschis={panouri.despre} onToggle={comuta('despre')}>
          <p className="descriere">
            {alg ? alg.descriere[limba] : t('propriuAjutor')}
            {alg && (
              <span className="cost">
                {' '}
                {t('cost')}: {alg.cost[limba]}.
                {estimat !== null && <> {estimat === rulare!.rez.flopi ? t('costExact', nrFlopi(limba, estimat)) : t('costEstimat', nrFlopi(limba, Math.round(estimat)), nrFlopi(limba, rulare!.rez.flopi))}</>}
                {plin && <> {t('costPlin', plin.titlu, nrFlopi(limba, plin.flopi))}</>}
              </span>
            )}
          </p>
          {alg &&
            (restCurs.length > 0 ? (
              <details className="in-curs">
                <summary>
                  <span>{t('inCurs')}</span> {locCurs}
                </summary>
                <p>{restCurs.join(' ')}</p>
              </details>
            ) : (
              <p className="in-curs">
                <span>{t('inCurs')}</span> {locCurs}
              </p>
            ))}
          {alg && (
            <details className="practic">
              <summary>{t('inPractica')}</summary>
              <p>{alg.practic[limba]}</p>
            </details>
          )}
          {alg && alg.notiuni.length > 0 && (
            <p className="etichete">
              <span>{t('notiuniNecesare')}</span>
              {alg.notiuni.map((x) => (
                <button
                  key={x}
                  type="button"
                  className="chip"
                  onClick={() => vedere.deschideNotiunea(x)}
                >
                  {notiune(x)?.titlu[limba] ?? x}
                </button>
              ))}
            </p>
          )}
        </Panou>
        <Panou
          clasa="operatii"
          titlu={t('operatii')}
          rezumat={etapa ? (etapa.de === etapa.la ? t('linia', etapa.de) : t('liniile', etapa.de, etapa.la)) : undefined}
          deschis={panouri.operatii}
          onToggle={comuta('operatii')}
        >
          <OperatiiAlgoritm forma={dinBiblioteca ? alg?.forma : undefined} etape={etape} linie={pas && pas.linie > 0 ? pas.linie : null} />
        </Panou>
        {cuInvariant && (
          <Panou
            clasa="invariant"
            titlu={t('invariant')}
            rezumat={inv ? `${nrPasi(limba, inv.complete, true)} · ${invariantOk(inv, rulare!.din.cifre) ? t('verificareOk') : t('verificareRau')}` : undefined}
            deschis={panouri.invariant}
            onToggle={comuta('invariant')}
          >
            <Invariant inv={inv} cifre={rulare!.din.cifre} onPas={(k) => trimite({ fel: 'mergi', k })} />
          </Panou>
        )}
        {iteratii.length >= 2 && (
          <Panou
            clasa="convergenta"
            titlu={t('convergenta')}
            rezumat={ultimaIteratie ? relatie(ultimaIteratie) : undefined}
            deschis={panouri.convergenta}
            onToggle={comuta('convergenta')}
          >
            <Convergenta puncte={iteratii} vazute={vazute} onPas={(k) => trimite({ fel: 'mergi', k })} nota={nota} />
          </Panou>
        )}
        {geometrie && (
          <Panou clasa="geometrie" titlu={t('geometrie')} deschis={panouri.geometrie} onToggle={comuta('geometrie')}>
            <Geometrie fel={alg!.geometrie as FelGeometrie} program={rulare!.program} rez={rulare!.rez} intrari={rulare!.intrari} k={k} ascuns={ascuns} />
          </Panou>
        )}
        {cuVerificare && (
          <Panou clasa="verificare" titlu={t('verificare')} rezumat={rezumatVerificare} deschis={panouri.verificare} onToggle={comuta('verificare')}>
            <Verificare randuri={verificari} stare={stareVerificare} cifre={rulare?.din.cifre ?? 0} onFinal={() => trimite({ fel: 'mergi', k: total - 1 })} />
          </Panou>
        )}
        {alg && dinBiblioteca && rulare && rulare.rez.final === 'gata' && alg.conditionare && (
          <Panou clasa="conditionare" titlu={t('conditionare')} deschis={panouri.conditionare} onToggle={comuta('conditionare')}>
            <Conditionare alg={alg} intrari={rulare.intrari} onExemplu={(e) => problema.incarca({ [alg.conditionare!.matrice]: e.A, b: e.b })} deschis={panouri.conditionare} />
          </Panou>
        )}
        {alg && dinBiblioteca && rulare && areCostPeN(alg) && (
          <Panou clasa="cost-n" titlu={t('costN')} deschis={panouri.costN} onToggle={comuta('costN')}>
            <CostPeN alg={alg} intrari={rulare.intrari} deschis={panouri.costN} />
          </Panou>
        )}
        {rulare && (
          <Panou clasa="scalare" titlu={t('scalare')} deschis={panouri.scalare} onToggle={comuta('scalare')}>
            <Scalare key={id} alg={dinBiblioteca ? alg : null} program={rulare.program} intrari={rulare.intrari} rez={rulare.rez} deschis={panouri.scalare} />
          </Panou>
        )}
        {alg && dinBiblioteca && rulare && (
          <Panou clasa="comparatie" titlu={t('comparatie')} deschis={panouri.comparatie} onToggle={comuta('comparatie')}>
            <Comparatie alg={alg} rez={rulare.rez} intrari={rulare.intrari} cifre={rulare.din.cifre} definitii={rulare.din.definitii} onTreci={(nou) => problema.alege(nou, true)} />
          </Panou>
        )}
        <Panou clasa="python" titlu={t('codPython')} rezumat={`${numeFisier}.py`} deschis={panouri.python} onToggle={comuta('python')}>
          <CodPython
            nume={numeFisier}
            sursa={sursa}
            definitii={definitii}
            // lista de iesiri si forma patrata sunt ale pseudocodului din biblioteca, nu ale unuia editat
            iesiri={alg && eSursa(alg, sursa) ? alg.iesiri : undefined}
            patrata={!!alg && eSursa(alg, sursa) && estePatrata(alg.intrari.find((i) => i.tip === 'matrice')?.natura)}
            numpy={alg && eSursa(alg, sursa) && alg.intrari.every((i) => definitii.some((d) => d.nume.trim() === i.nume && d.tip === i.tip)) ? alg.numpy : undefined}
            cifre={cifre}
            deschis={panouri.python}
          />
        </Panou>
        <Panou clasa="notiuni" titlu={t('notiuni')} deschis={panouri.notiuni} onToggle={comuta('notiuni')}>
          {panouri.notiuni && <Notiuni tinta={notiuneAleasa?.id ?? null} cerere={notiuneAleasa?.cerere ?? 0} />}
        </Panou>
      </aside>
    </div>
  )
}

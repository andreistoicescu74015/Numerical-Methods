import { memo, useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode, type RefObject } from 'react'
import { algoritm } from '../biblioteca'
import type { Curs } from '../capitole'
import { nrPasi } from '../i18n'
import { legaturi } from '../legaturi-notiuni'
import { notiune, type Notiune } from '../notiuni'
import { randSursa } from '../notiuni/_sursa'
import { usePreferinte } from '../preferinte'
import { useTexte } from '../texte/_comun'
import { FOAIE } from '../texte/foaieNotiune'
import { loculAratat } from '../toate-greselile'
import { CorpNotiune } from './CorpNotiune'
import { taie } from './Formula'
import { Scris } from './Scris'
import './FoaieNotiune.css'

interface Props {
  // Noțiunile deschise una din alta, ultima în față: `drum` al foii din src/stare-pagina.ts. Le ține pagina.
  drum: string[]
  // o noțiune deschisă din foaie, sau închisă doar ea
  onDrum: (drum: string[]) => void
  // Butonul care duce la pas, spus întreg: "înapoi la tactul 4", iar peste altă pagină "înapoi la GPP, tactul 4"
  // (INAPOI_LA și OPRIREA din src/texte/foaieNotiune.ts).
  inapoiLa: string
  onInchide: () => void
  // Pagina de sub foaie, când nu este cea a pasului: greșelile, un capitol, catalogul. `scurt` stă în capul foii
  // ("Greșelile"), iar `nume` deasupra titlului ("Greșelile din materiale").
  pagina?: { scurt: string; nume: string; onInapoi: () => void }
  onAlgoritm: (id: string) => void
  // lipsește cât timp nu există pagina capitolului: locul noțiunii se citește, dar nu se deschide
  onCapitol?: (curs: Curs, sectiune: string) => void
}

// Foaia unei noțiuni, deschisă peste coloana din dreapta: pasul rămâne la vedere și se poate schimba. Noțiunile din
// drum rămân toate în foaie, ascunse, ca la întoarcere fiecare să fie cum a fost lăsată.
export function FoaieNotiune({ drum, onDrum, inapoiLa, onInchide, pagina, onAlgoritm, onCapitol }: Props) {
  const { limba } = usePreferinte()
  const x = useTexte(FOAIE)
  const ultima = drum.length - 1
  const inFata = drum[ultima]
  const titlu = useRef<HTMLHeadingElement>(null)
  // legătura apăsată în fiecare noțiune din drum
  const apasate = useRef<(HTMLElement | undefined)[]>([])
  const dinainte = useRef(-1)
  // Focusul intră în foaie odată cu ea și trece pe titlul fiecărei noțiuni deschise; la întoarcere, pe legătura apăsată,
  // dacă este una: un drum din adresă nu are, iar altă noțiune cerută de pagină o scoate pe cea în care s-a apăsat.
  useEffect(() => {
    const apasata = apasate.current[ultima]
    const tinta = ultima < dinainte.current && apasata?.isConnected ? apasata : titlu.current
    dinainte.current = ultima
    tinta?.focus()
  }, [ultima, inFata])

  // locul de dinainte: noțiunea din care s-a deschis cea din față, altfel pagina de sub foaie
  const inapoi = ultima > 0 ? () => onDrum(drum.slice(0, -1)) : pagina?.onInapoi
  return (
    <aside className="foaie-notiune" aria-label={notiune(inFata)!.titlu[limba]}>
      <div className="foaie-cap">
        {inapoi ? (
          <button type="button" onClick={inapoi}>
            <span aria-hidden="true">‹</span> {ultima > 0 ? x('inapoi') : pagina!.scurt}
          </button>
        ) : (
          <span>{x('notiune')}</span>
        )}
        <button type="button" className="foaie-inchide" title={inapoiLa} onClick={onInchide}>
          <span className="foaie-spre">{inapoiLa}</span>
          <span aria-hidden="true">×</span>
        </button>
      </div>
      {drum.map((id, k) => (
        <Continut
          key={`${k} ${id}`}
          id={id}
          ascuns={k < ultima}
          titlu={k === ultima ? titlu : undefined}
          din={k > 0 ? notiune(drum[k - 1])!.titlu[limba] : pagina?.nume}
          onInapoi={inapoi}
          onNotiune={(alta, legatura) => {
            apasate.current[k] = legatura
            onDrum([...drum, alta])
          }}
          onAlgoritm={onAlgoritm}
          onCapitol={onCapitol}
        />
      ))}
    </aside>
  )
}

// Câte titluri are "Duce la" înainte de "și încă".
const DUCE_LA = 12

interface PropsContinut extends Pick<Props, 'onAlgoritm' | 'onCapitol'> {
  id: string
  ascuns: boolean
  titlu?: RefObject<HTMLHeadingElement | null>
  // numele locului din care s-a deschis: o noțiune sau pagina de sub foaie; lipsește când s-a deschis de la pas
  din?: string
  onInapoi?: () => void
  onNotiune: (id: string, legatura: HTMLElement) => void
}

function Continut({ id, ascuns, titlu, din, onInapoi, onNotiune, onAlgoritm, onCapitol }: PropsContinut) {
  const { limba } = usePreferinte()
  const x = useTexte(FOAIE)
  const n = notiune(id)!
  const { sprijina, duceLa, algoritmi, loc } = legaturi(id)
  const locul = x('loc', loc.curs, loc.sectiune.titlu[limba])
  const legatura = (alta: string) => (
    <Legatura key={alta} catre={`notiune=${alta}`} onDeschide={(a) => onNotiune(alta, a)}>
      <Scris text={notiune(alta)!.titlu[limba]} />
    </Legatura>
  )
  return (
    <div className="foaie-corp" hidden={ascuns}>
      {din && (
        <p className="foaie-din">
          <button type="button" className="legatura" onClick={onInapoi}>
            <Scris text={din} />
          </button>
          {'\u00a0›'}
        </p>
      )}
      <h2 ref={titlu} tabIndex={-1}>
        <Scris text={n.titlu[limba]} />
      </h2>
      <p className="foaie-loc">
        {onCapitol ? (
          <Legatura catre={`capitol=${loc.curs}&sectiune=${loc.sectiune.id}`} onDeschide={() => onCapitol(loc.curs, loc.sectiune.id)}>
            {`${locul}\u00a0›`}
          </Legatura>
        ) : (
          locul
        )}
      </p>
      <Corp n={n} />
      <Rand titlu={x('sprijina')} lista={sprijina.map(legatura)} />
      <Rand titlu={x('duceLa')} lista={duceLa.map(legatura)} celMult={DUCE_LA} />
      <Rand
        titlu={x(algoritmi.length === 1 ? 'algoritm' : 'algoritmi')}
        intre=", "
        lista={algoritmi.map((a) => (
          <Legatura key={a} catre={`algoritm=${a}`} titlu={algoritm(a)!.titlu[limba]} onDeschide={() => onAlgoritm(a)}>
            <code>{a}</code>
          </Legatura>
        ))}
      />
      {n.sursa.length > 0 && (
        <p className="foaie-rand">
          <span>{x('sursa')}:</span> <Scris text={randSursa(n.sursa)[limba]} />
        </p>
      )}
      {n.greseli && <Greseli greseli={n.greseli} />}
    </div>
  )
}

// Un text pe care se apasă, rupt pe rânduri ca restul rândului: un <button> nu se poate rupe. Adresa lui este cea la care
// se deschide aplicația în altă filă sau în altă fereastră.
function Legatura({ catre, titlu, onDeschide, children }: { catre: string; titlu?: string; onDeschide: (a: HTMLElement) => void; children: ReactNode }) {
  const apasat = (e: MouseEvent<HTMLElement>) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return
    e.preventDefault()
    onDeschide(e.currentTarget)
  }
  return (
    <a href={`?${catre}`} title={titlu} onClick={apasat}>
      {children}
    </a>
  )
}

// O listă pe un rând al foii. Ce trece de `celMult` se arată la cerere, iar focusul trece atunci pe primul de acolo: butonul
// rămâne după ele. Când trece doar unul, se arată: butonul ar ocupa locul lui.
function Rand({ titlu, lista, intre = '; ', celMult = Infinity }: { titlu: string; lista: ReactNode[]; intre?: string; celMult?: number }) {
  const x = useTexte(FOAIE)
  const [toate, setToate] = useState(false)
  const rand = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    if (toate) rand.current!.querySelectorAll('a')[celMult].focus()
  }, [toate, celMult])
  if (!lista.length) return null
  const lunga = lista.length > celMult + 1
  return (
    <p className="foaie-rand" ref={rand}>
      <span>{titlu}:</span> {(lunga && !toate ? lista.slice(0, celMult) : lista).flatMap((l, k) => (k ? [intre, l] : [l]))}
      {lunga && (
        <>
          {intre}
          <button type="button" className="legatura" aria-expanded={toate} onClick={() => setToate(!toate)}>
            {toate ? x('maiPutine') : x('inca', lista.length - celMult)}
          </button>
        </>
      )}
    </p>
  )
}

// Locurile în care se rupe o formulă care nu încape, de la cel mai bun: între părțile despărțite prin \qquad, după ⟺ sau ⟹,
// între părțile despărțite prin \quad, între egalitățile despărțite prin ", \;\;", apoi după alt semn de relație. Egalitățile
// dintr-un membru al unei echivalențe se citesc împreună: rupt înainte de ultima, rândul ei ar spune că doar ea este
// echivalentă cu ce urmează. ":" și "∈" nu sunt aici, pentru că "1 : n" și "x ∈ V" se citesc dintr-o bucată.
const PARTI = [/\s*\\qquad\b\s*/, /(?<=\\(?:iff|Longrightarrow)(?:\\;)?)\s+/, /\s*\\quad\b\s*/, /(?<=,)\s+\\;\s*\\;\s*/]
const RELATIE = /\s*(?:\\;\s*)?(?:[=<>]|\\(?:le|ge|neq?|approx|preceq|succeq|leftarrow|leftrightarrow|to)\b)(?:\\;)?\s*/

// Formula în cutii, una în alta, pe care stilul le așază pe rânduri: `parte` pentru fiecare despărțitură, `bucata` pentru ce
// nu se mai rupe, `gol` între părți, în locul spațiului care le despărțea; ⟺ și ⟹ rămân la capătul părții dinaintea lor.
function peBucati(tex: string, [desparte, ...restul] = PARTI): string {
  if (desparte) {
    const { bucati, separatori } = taie(tex, desparte)
    return bucati.map((parte, k) => `\\htmlClass{parte}{${peBucati(parte, restul)}}${separatori[k] ? '\\htmlClass{gol}{}' : ''}`).join('')
  }
  const { bucati, separatori } = taie(tex, RELATIE)
  return bucati.map((b, k) => `\\htmlClass{bucata}{${b} ${separatori[k] ?? ''}}`).join('')
}

// Ce scrie `CorpNotiune` până la demonstrație; sursa și greșelile vin în foaie după legături. Motivul este un paragraf al
// lui. Componenta nu primește nimic din pagină, ca formulele să nu se deseneze din nou la fiecare pas al rulării.
const Corp = memo(function Corp({ n }: { n: Notiune }) {
  const { limba } = usePreferinte()
  const x = useTexte(FOAIE)
  const paragrafe = n.text[limba].split(/ (?=(?:Motivul|The reason): )/)
  const corp: Notiune = {
    ...n,
    text: { ...n.text, [limba]: paragrafe.at(-1) },
    formula: n.formula && peBucati(n.formula),
    demonstratie: n.demonstratie?.map((p) => ({ ...p, formula: p.formula && peBucati(p.formula) })),
    sursa: [],
    greseli: undefined,
  }
  return (
    <div className="foaie-text" style={{ '--exemplu': `"${x('exemplu')} "`, '--pasi': `"${nrPasi(limba, n.demonstratie?.length ?? 0)}"` } as CSSProperties}>
      {paragrafe.slice(0, -1).map((p) => (
        <p key={p}>
          <Scris text={p} />
        </p>
      ))}
      <CorpNotiune notiune={corp} />
    </div>
  )
})

function Greseli({ greseli }: { greseli: NonNullable<Notiune['greseli']> }) {
  const { limba } = usePreferinte()
  const x = useTexte(FOAIE)
  return (
    <details className="foaie-greseli">
      <summary>{x('greseli', greseli.length)}</summary>
      {greseli.map((g, k) => (
        <div key={k} className="greseala">
          <p>
            <Scris text={loculAratat(g.loc)[limba]} />
          </p>
          <dl>
            {/* fără niciun fragment citat, sursa lasă ceva deoparte, iar textul spune ce */}
            <dt>{x(g.scrie.ro.includes('"') ? 'scrie' : 'lipseste')}</dt>
            <dd>
              <Scris text={g.scrie[limba]} />
            </dd>
            <dt className="corect">{x('corect')}</dt>
            <dd>
              <Scris text={g.corect[limba]} />
            </dd>
          </dl>
        </div>
      ))}
    </details>
  )
}

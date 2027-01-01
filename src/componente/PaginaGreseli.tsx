import { memo, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { notiune } from '../notiuni'
import { usePreferinte } from '../preferinte'
import { useTexte } from '../texte/_comun'
import { TEXTE_GRESELI } from '../texte/greseli'
import type { GresealaAratata, GresealaSursei, IdSursa } from '../toate-greselile'
import { Scris } from './Scris'
import './PaginaGreseli.css'

type La = NonNullable<GresealaAratata['la']>

// O intrare, după sursa și numărul ei, de la 1, și cât de jos stă față de marginea de sus a listei. Cine deschide un
// algoritm sau o noțiune din listă păstrează locul, iar lista se așază la întoarcere cum era.
export interface LocGreseala {
  sursa: IdSursa
  nr: number
  sus: number
}

export interface PropsPaginaGreseli {
  // ce dă greseli() din src/toate-greselile.ts
  surse: GresealaSursei[]
  // drumul înapoi: numele locului din care s-a deschis pagina, "GPP, tactul 4", și ce face butonul
  inapoi: { nume: string; mergi: () => void }
  // intrarea de la care s-a plecat, cum a dat-o onLa: lista se așază la ea, iar ea primește un chenar
  intors?: LocGreseala
  onLa: (la: La, loc: LocGreseala) => void
}

// Din ce este făcut cuprinsul unei surse: algoritmii și noțiunile de care țin intrările ei, fiecare o dată, cu prima
// lui intrare și cu numărul lor. Intrările vin deja strânse după locul lor.
export interface RandCuprins {
  la: GresealaAratata['la']
  prima: number
  cate: number
}
export function randuriCuprins(greseli: GresealaAratata[]): RandCuprins[] {
  const randuri: RandCuprins[] = []
  greseli.forEach(({ la }, prima) => {
    const ultimul = randuri.at(-1)
    if (ultimul && ultimul.la?.fel === la?.fel && ultimul.la?.id === la?.id) ultimul.cate++
    else randuri.push({ la, prima, cate: 1 })
  })
  return randuri
}

// "algoritmul GPP", "noțiunea Factorizarea LU"
function useNume() {
  const { limba } = usePreferinte()
  const t = useTexte(TEXTE_GRESELI)
  return ({ fel, id }: La) => (fel === 'algoritm' ? t('algoritmul', id) : t('notiunea', notiune(id)!.titlu[limba]))
}

// Pagina care strânge greșelile surselor: rândul de sus, cuprinsul pe surse și lista, în care intrările nu se pliază.
export function PaginaGreseli({ surse, inapoi, intors, onLa }: PropsPaginaGreseli) {
  const { limba } = usePreferinte()
  const t = useTexte(TEXTE_GRESELI)
  const nume = useNume()
  const lista = useRef<HTMLDivElement>(null)
  const titlu = useRef<HTMLHeadingElement>(null)
  // locul de acum din listă: prima intrare care începe în ea; null cât timp pagina este la început, cu introducerea
  const [curent, setCurent] = useState<{ sursa: IdSursa; nr: number } | null>(null)
  const loc = useRef<LocGreseala | null>(null)
  // Ce are chenar: intrarea la care s-a întors cititorul, apoi cea la care ajunge din cuprins cu tastatura, sau numele unei
  // surse, fără `nr`. Cu mausul se vede unde a ajuns, deci nu are niciuna.
  const [chenar, setChenar] = useState<{ sursa: IdSursa; nr?: number } | null>(intors ?? null)
  // intrarea la care s-a întors cititorul se mai vede
  const [laIntoarsa, setLaIntoarsa] = useState(true)

  const element = (sursa: IdSursa, nr?: number) => lista.current!.querySelector<HTMLElement>(nr ? `#greseala-${sursa}-${nr}` : `#greseli-${sursa}`)!
  const seVede = (e: HTMLElement) => {
    const { scrollTop, clientHeight } = lista.current!
    return e.offsetTop < scrollTop + clientHeight && e.offsetTop + e.offsetHeight > scrollTop
  }
  // Din cuprins, focusul trece la intrare sau la numele sursei: de acolo derulează tastele și pleacă Tab.
  const mergiLa = (cuTastatura: boolean, sursa: IdSursa, nr?: number) => {
    const e = element(sursa, nr)
    setChenar(cuTastatura ? { sursa, nr } : null)
    lista.current!.scrollTop = e.offsetTop
    ;(nr ? e : e.querySelector('h3')!).focus({ preventScroll: true })
  }

  // Citește locul din cât s-a derulat. offsetTop este rotunjit, de aceea un pixel nu contează. Într-o fereastră scundă o
  // intrare poate umple lista fără să înceapă vreuna în ea: atunci la ea se citește.
  const citeste = () => {
    const l = lista.current!
    if (l.scrollTop + 1 < element(surse[0].sursa).offsetTop) loc.current = null
    else {
      const toate = surse.flatMap(({ sursa, greseli }) => greseli.map((_, k) => ({ sursa, nr: k + 1, e: element(sursa, k + 1) })))
      const k = toate.findIndex((x) => x.e.offsetTop + 1 > l.scrollTop)
      const { e, ...aici } = toate.at(k > 0 && toate[k].e.offsetTop >= l.scrollTop + l.clientHeight ? k - 1 : k)!
      loc.current = { ...aici, sus: e.offsetTop - l.scrollTop }
    }
    const acum = loc.current
    setCurent((c) => (c?.sursa === acum?.sursa && c?.nr === acum?.nr ? c : acum && { sursa: acum.sursa, nr: acum.nr }))
    if (intors) setLaIntoarsa(seVede(element(intors.sursa, intors.nr)))
  }

  // Lista se derulează și fără focus, deci Tab pleacă de la intrarea la care se citește, nu de unde a rămas focusul; doar
  // dintr-o intrare care se vede pleacă de la ea. Shift+Tab de pe o intrare sau de pe un titlu duce la rândul din cuprins.
  const laTab = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key !== 'Tab') return
    const deLa = e.target as HTMLElement
    if (lista.current!.contains(deLa)) {
      const intrare = deLa.closest('li')
      if (intrare && seVede(intrare) && !(deLa === intrare && e.shiftKey)) return
      if (e.shiftKey) {
        e.preventDefault()
        e.currentTarget.querySelector<HTMLElement>('nav [aria-current]')!.focus()
        return
      }
    } else if (e.shiftKey || deLa !== [...e.currentTarget.querySelectorAll('nav button')].at(-1)) return
    ;(loc.current ? element(loc.current.sursa, loc.current.nr) : titlu.current!).focus({ preventScroll: true })
  }

  useLayoutEffect(() => {
    const l = lista.current!
    const aseaza = ({ sursa, nr, sus }: LocGreseala) => {
      l.scrollTop = element(sursa, nr).offsetTop - sus
    }
    setChenar(intors ?? null)
    if (intors) aseaza(intors)
    // tastele care derulează și Tab pornesc din listă: de la titlu sau, la întoarcere, chiar de la intrare
    ;(intors ? element(intors.sursa, intors.nr) : titlu.current!).focus({ preventScroll: true })
    citeste()
    if (typeof ResizeObserver === 'undefined') return
    // alt rând la capătul textului, din cauza ferestrei sau a limbii, nu mută locul la care se citește
    const o = new ResizeObserver(() => {
      if (loc.current) aseaza(loc.current)
      citeste()
    })
    o.observe(l.firstElementChild!)
    return () => o.disconnect()
  }, [intors])

  const aleLui = curent && surse.find((s) => s.sursa === curent.sursa)!
  const deLa = intors && surse.find((s) => s.sursa === intors.sursa)!.greseli[intors.nr - 1].la
  const total = surse.reduce((n, s) => n + s.greseli.length, 0)
  return (
    <div className="pagina-greseli" onKeyDown={laTab}>
      <div className="greseli-sus">
        <strong>{t('titlu')}</strong>
        <p>
          {aleLui ? t('aici', aleLui.titlu[limba], curent.nr, aleLui.greseli.length) : t('toate', total, surse.length)}
          {deLa && chenar === intors && laIntoarsa && (
            <>
              {' · '}
              <Scris text={t('intors', nume(deLa))} />
            </>
          )}
        </p>
        <button type="button" onClick={inapoi.mergi}>
          {t('inapoi', inapoi.nume)} <span aria-hidden="true">×</span>
        </button>
      </div>
      <Cuprins surse={surse} curent={curent} onMergi={mergiLa} />
      <div className="greseli-lista" ref={lista} onScroll={citeste}>
        <div>
          <h2 ref={titlu} tabIndex={-1}>
            {t('titlu')}
          </h2>
          <p className="introducere">{t('introducere')}</p>
          {surse.map((s) => (
            <Grupa key={s.sursa} grupa={s} chenar={chenar?.sursa === s.sursa ? (chenar.nr ?? 0) : undefined} onLa={onLa} />
          ))}
        </div>
      </div>
    </div>
  )
}

interface PropsCuprins {
  surse: GresealaSursei[]
  curent: { sursa: IdSursa; nr: number } | null
  onMergi: (cuTastatura: boolean, sursa: IdSursa, nr?: number) => void
}

// Sursele, cu grupa la care se citește deschisă. Titlul unei noțiuni se scrie întreg, pe două rânduri când este lung.
// Cuprinsul care nu încape se derulează singur, întreg, doar cât să se vadă rândul la care se citește: sursele de deasupra
// rămân la vedere cât au loc. `detail` al unui clic numără apăsările mausului, deci este 0 când clicul vine din tastatură.
function Cuprins({ surse, curent, onMergi }: PropsCuprins) {
  const { limba } = usePreferinte()
  const t = useTexte(TEXTE_GRESELI)
  const cuprins = useRef<HTMLElement>(null)
  const deschisa = curent?.sursa ?? surse[0].sursa
  useLayoutEffect(() => {
    cuprins.current!.querySelector('[aria-current]')!.scrollIntoView?.({ block: 'nearest' })
  }, [curent])
  return (
    <nav className="greseli-cuprins" aria-label={t('cuprins')} ref={cuprins}>
      {surse.map(({ sursa, titlu, greseli }) => (
        <section key={sursa} className={sursa === deschisa ? 'grupa-deschisa' : undefined}>
          <button type="button" aria-current={sursa === deschisa && !curent ? 'true' : undefined} onClick={(e) => onMergi(!e.detail, sursa)}>
            <span>{titlu[limba]}</span>
            <span>{greseli.length}</span>
          </button>
          {sursa === deschisa && (
            <ul>
              {randuriCuprins(greseli).map(({ la, prima, cate }) => (
                <li key={prima}>
                  <button
                    type="button"
                    aria-current={curent && curent.nr > prima && curent.nr <= prima + cate ? 'true' : undefined}
                    // la prima intrare a unei surse se vede și numele sursei
                    onClick={(e) => onMergi(!e.detail, sursa, prima ? prima + 1 : undefined)}
                  >
                    <span className={!la ? 'fara-loc' : la.fel === 'algoritm' ? 'mono' : undefined}>
                      {!la ? t('nicaieri') : la.fel === 'algoritm' ? la.id : <Scris text={notiune(la.id)!.titlu[limba]} />}
                    </span>
                    <span>{cate}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </nav>
  )
}

interface PropsGrupa {
  grupa: GresealaSursei
  // numărul intrării cu chenar; 0: numele sursei
  chenar?: number
  onLa: PropsPaginaGreseli['onLa']
}

// Cuvintele sursei, între ghilimelele lor. Un rând nu se rupe între ghilimele și citat: la deschidere îl ține un semn
// fără lățime (U+2060), căci altfel s-ar rupe înaintea unei paranteze, iar la închidere, după o matrice, stilul.
function Citat({ text }: { text: string }) {
  const [, inceput, matrice] = /^(.*?)(\[[^[\]]*;[^[\]]*\])?$/s.exec(text)!
  return (
    <strong>
      <Scris text={`"\u2060${inceput}`} />
      {matrice ? (
        <span className="lipit">
          <Scris text={matrice} />"
        </span>
      ) : (
        '"'
      )}
    </strong>
  )
}

// O sursă cu intrările ei. Nu depinde de locul la care se citește, deci derularea nu o desenează din nou.
const Grupa = memo(function Grupa({ grupa: { sursa, titlu, greseli }, chenar, onLa }: PropsGrupa) {
  const { limba } = usePreferinte()
  const t = useTexte(TEXTE_GRESELI)
  return (
    <section id={`greseli-${sursa}`}>
      <div className="cap">
        <h3 tabIndex={-1} className={chenar === 0 ? 'chenar' : undefined}>{titlu[limba]}</h3>
        <span>{t('cate', greseli.length)}</span>
      </div>
      {sursa === 'carte' && <p className="nota">{t('carteaSiAltundeva')}</p>}
      <ul>
        {greseli.map(({ loc, scrie, corect, la }, k) => (
          <li key={k} id={`greseala-${sursa}-${k + 1}`} className={k + 1 === chenar ? 'chenar' : undefined} tabIndex={-1}>
            {/* fără niciun citat, sursa omite ceva, iar textul spune ce */}
            <span className="eticheta">{t(scrie[limba].includes('"') ? 'scrie' : 'lipseste')}</span>
            <p>
              {scrie[limba].split(/"([^"]+)"/).map((bucata, i) => (i % 2 ? <Citat key={i} text={bucata} /> : <Scris key={i} text={bucata} />))}
            </p>
            <p className="loc">
              <Scris text={loc[limba]} />
            </p>
            <strong className="eticheta">{t('corect')}</strong>
            <p>
              <Scris text={corect[limba]} />
            </p>
            <Unde
              la={la}
              onClick={(e) => {
                const intrare = e.closest('li')!
                onLa(la!, { sursa, nr: k + 1, sus: intrare.offsetTop - intrare.closest('.greseli-lista')!.scrollTop })
              }}
            />
          </li>
        ))}
      </ul>
    </section>
  )
})

// Locul din aplicație la care se vede o intrare.
function Unde({ la, onClick }: { la: GresealaAratata['la']; onClick: (e: HTMLElement) => void }) {
  const t = useTexte(TEXTE_GRESELI)
  const nume = useNume()
  if (!la) return <p className="loc">{t('doarAici')}</p>
  return (
    <button type="button" className="loc" onClick={(e) => onClick(e.currentTarget)}>
      {t('seVede')}{' '}
      <span>
        <Scris text={nume(la)} />
        {'\u00a0›'}
      </span>
    </button>
  )
}

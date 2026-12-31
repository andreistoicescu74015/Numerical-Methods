import type { Egalitate, MatriceScrisa } from '../produs'
import './Produs.css'

// "[2 0; 0 1.5]", scrierea unei matrice pe un rând, pentru cititorul de ecran
const peUnRand = ({ linii }: MatriceScrisa) => `[${linii.map((l) => l.join(' ')).join('; ')}]`

function Matrice({ m }: { m: MatriceScrisa }) {
  return (
    <span className="produs-matrice" style={{ gridTemplateRows: `repeat(${m.linii.length}, 1.5em)` }}>
      {m.linii.flatMap((l, i) =>
        l.map((x, j) => (
          <span key={`${i}:${j}`} style={{ gridArea: `${i + 1} / ${j + 1}` }}>
            {x.replace('-', '−')}
          </span>
        )),
      )}
      {/* zerourile făcute sub diagonală, coloană cu coloană */}
      {Array.from({ length: Math.min(m.zerouri, m.linii.length - 1) }, (_, j) => (
        <span key={j} className="produs-zerouri" style={{ gridArea: `${j + 2} / ${j + 1} / -1` }} />
      ))}
    </span>
  )
}

// Formula invariantului cu numere (src/produs.ts): partea din dreapta trece sub cea din stânga când nu încap pe un
// rând. `semn`: "=" sau, într-o rulare cu puține cifre, unde produsul iese doar până la rotunjiri, "≈".
export function Produs({ egalitati, semn }: { egalitati: Egalitate[]; semn: '=' | '≈' }) {
  return (
    <>
      {egalitati.map(({ stanga, dreapta }, k) => (
        <div key={k} className="produs" role="img" aria-label={`${stanga.map(peUnRand).join(' ')} ${semn} ${dreapta.map(peUnRand).join(' ')}`}>
          <span className="produs-parte">
            {stanga.map((m, i) => (
              <Matrice key={i} m={m} />
            ))}
            <span className="produs-semn">{semn}</span>
          </span>
          <span className="produs-parte">
            {dreapta.map((m, i) => (
              <Matrice key={i} m={m} />
            ))}
          </span>
        </div>
      ))}
    </>
  )
}

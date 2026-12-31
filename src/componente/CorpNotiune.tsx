import type { Notiune } from '../notiuni'
import { numeSursa, randSursa } from '../notiuni/_sursa'
import { usePreferinte } from '../preferinte'
import { Formula } from './Formula'
import { Scris } from './Scris'
import './CorpNotiune.css'

const SURSA = { ro: 'Sursa', en: 'Source' }
const DEMONSTRATIA = { ro: 'Demonstrația', en: 'The proof' }
const GRESELI = { ro: 'Greșeli din materiale', en: 'Mistakes in the course materials' }
const CORECT = { ro: 'Corect', en: 'Correct' }

// Tot ce spune o notiune, fara titlu: textul, tabelul, formula, exemplul, demonstratia, sursa si greselile surselor. Titlul il
// pune cine o arata, pentru ca nivelul lui tine de locul in care sta.
export function CorpNotiune({ notiune: n }: { notiune: Notiune }) {
  const { limba } = usePreferinte()
  return (
    <>
      <p>
        <Scris text={n.text[limba]} />
      </p>
      {n.tabel && (
        <div className="tabel-notiune">
          <table>
            <thead>
              <tr>
                {n.tabel.cap.map((c, k) => (
                  <th key={k} scope="col">
                    <Scris text={c[limba]} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {n.tabel.randuri.map(([despre, ...celule], i) => (
                <tr key={i}>
                  <th scope="row">
                    <Scris text={despre[limba]} />
                  </th>
                  {celule.map((c, k) => (
                    <td key={k}>
                      <Scris text={c[limba]} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {n.formula && <Formula tex={n.formula} />}
      {n.exemplu && (
        <p className="exemplu">
          <Scris text={n.exemplu[limba]} />
        </p>
      )}
      {n.demonstratie && (
        <details className="practic demonstratie">
          <summary>{DEMONSTRATIA[limba]}</summary>
          {n.demonstratie.map((pas, k) => (
            <div key={k}>
              <p>
                <Scris text={pas.text[limba]} />
              </p>
              <Formula tex={pas.formula} />
            </div>
          ))}
        </details>
      )}
      {n.sursa.length > 0 && (
        <p className="ajutor sursa">
          {SURSA[limba]}: <Scris text={randSursa(n.sursa)[limba]} />
        </p>
      )}
      {n.greseli && (
        <details className="practic greseli">
          <summary>
            {GRESELI[limba]} ({n.greseli.length})
          </summary>
          {n.greseli.map((g, k) => (
            <p key={k}>
              <Scris text={numeSursa(g.loc)[limba]} />: <Scris text={g.scrie[limba]} />
              <br />
              {CORECT[limba]}: <Scris text={g.corect[limba]} />
            </p>
          ))}
        </details>
      )}
    </>
  )
}

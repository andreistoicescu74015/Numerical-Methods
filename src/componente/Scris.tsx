import { memo, type ReactNode } from 'react'
import { bucati, type Bucata } from '../scriere'
import './Scris.css'

const html = (b: Bucata[]): ReactNode[] =>
  b.map((x, k) => {
    if (x.fel === 'text') return x.text
    if (x.fel === 'matrice') return <span key={k} className="matrice-rand">{html(x.bucati)}</span>
    const Tag = x.fel === 'jos' ? 'sub' : 'sup'
    return <Tag key={k}>{html(x.bucati)}</Tag>
  })

// Un text despre materie, cu indicii jos si exponentii sus. Nu se foloseste unde HTML nu primeste marcaj (<option>,
// title, aria-label): acolo ramane sirul.
export const Scris = memo(function Scris({ text }: { text: string }) {
  return <>{html(bucati(text))}</>
})

// marimea unui indice fata de litera lui si cat coboara sau urca, in inaltimi ale literei mari
const MIC = 0.72
const COBOARA = 0.22
const URCA = -0.38

// Acelasi text intr-un <text> din SVG, unde nu exista <sub>: fiecare bucata isi muta randul cu `dy`, iar urmatoarea il
// aduce inapoi.
export const ScrisSvg = memo(function ScrisSvg({ text }: { text: string }) {
  const toate = bucati(text)
  if (toate.every((b) => b.fel === 'text')) return <>{text}</>
  const rezultat: ReactNode[] = []
  let sus = 0
  const scrie = (b: Bucata[], loc: number, marime: number) => {
    for (const x of b) {
      if (x.fel === 'text') {
        // `dy` in em se socoteste cu litera bucatii
        rezultat.push(
          <tspan key={rezultat.length} dy={`${+((loc - sus) / marime).toFixed(3)}em`} fontSize={`${marime}em`}>
            {x.text}
          </tspan>,
        )
        sus = loc
      } else if (x.fel === 'matrice') scrie(x.bucati, loc, marime)
      else scrie(x.bucati, loc + marime * (x.fel === 'jos' ? COBOARA : URCA), marime * MIC)
    }
  }
  scrie(toate, 0, 1)
  return <>{rezultat}</>
})

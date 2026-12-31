import { MotionConfig } from 'motion/react'
import { Pagina } from './pagina/Pagina'
import { Preferinte } from './preferinte'

export default function App() {
  return (
    <Preferinte>
      {/* cu "reduce motion" cerut in sistem, celulele isi schimba doar culoarea, fara miscare */}
      <MotionConfig reducedMotion="user">
        <Pagina />
      </MotionConfig>
    </Preferinte>
  )
}

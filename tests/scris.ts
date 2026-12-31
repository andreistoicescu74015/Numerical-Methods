// Un text cum se citeste din pagina (textContent) dupa ce a trecut prin componenta Scris: "a_ik⁻¹" este "aik−1".
import { bucati, type Bucata } from '../src/scriere'

const alaturi = (b: Bucata[]): string => b.map((x) => (x.fel === 'text' ? x.text : alaturi(x.bucati))).join('')
export const cumSeVede = (text: string): string => alaturi(bucati(text))

// Vectorul de la care pornește un pas dublu QR cu deplasare implicită pe matricea `cu`: trei componente, pe direcția
// vectorului v dat de algoritmul VD2, primele trei componente ale primei coloane a lui H² − sH + pI. Un multiplu nenul al
// lui v dă același prim reflector, deci același pas.
import { abatere, esteMatrice, scurt, type DefNatura } from './_comun'

// v, cu operațiile în ordinea din VD2, ca un w calculat de el să iasă identic
function deplasareImplicita(H: number[][]): number[] {
  const n = H.length
  const s = H[n - 2][n - 2] + H[n - 1][n - 1]
  const p = H[n - 2][n - 2] * H[n - 1][n - 1] - H[n - 2][n - 1] * H[n - 1][n - 2]
  return [H[0][0] ** 2 + H[0][1] * H[1][0] - s * H[0][0] + p, H[1][0] * (H[0][0] + H[1][1] - s), H[1][0] * H[2][1]]
}

// împărțit la cel mai mare modul, ca produsele de mai jos să nu iasă din dubla precizie
function normat(v: number[]): number[] {
  const m = Math.max(...v.map(Math.abs))
  return m === 0 ? v : v.map((x) => x / m)
}

// Produsele încrucișate sunt toate 0, până la rotunjiri. Când v este nul, prima coloană a lui H² − sH + pI este nulă, deci
// orice direcție este bună; un w nul nu are însă una.
function peDirectia(w: number[], v: number[]): boolean {
  const [a, b] = [normat(w), normat(v)]
  const nul = (x: number[]) => x.every((y) => y === 0)
  return nul(b) || (!nul(a) && [[0, 1], [0, 2], [1, 2]].every(([i, j]) => Math.abs(a[i] * b[j] - a[j] * b[i]) <= 1e-9))
}

const natura: DefNatura = {
  id: 'vectorDeplasare',
  tip: 'vector',
  aleator: { ro: 'aleator: vectorul de deplasare implicită al lui H, calculat ca în VD2', en: 'random: the implicit shift vector of H, computed as in VD2' },
  enunt: { ro: 'pe direcția vectorului dat de VD2 pentru H', en: 'along the vector that VD2 gives for H' },
  notiune: 'vector_deplasare',
  abateri: {
    naturaTreiComponente: { ro: '{0} trebuie să aibă 3 componente, dar are {1}.', en: '{0} must have 3 components, but it has {1}.' },
    naturaDeplasare: {
      ro: '{0} nu este pe direcția vectorului ({1}, {2}, {3}), dat de VD2 pentru H, deci un pas dublu QR care pornește din el nu are ca deplasări valorile proprii ale blocului 2 × 2 din colțul din dreapta jos al lui H.',
      en: '{0} is not along the vector ({1}, {2}, {3}), given by VD2 for H, so a double QR step that starts from it does not have as shifts the eigenvalues of the 2 × 2 block in the lower right corner of H.',
    },
  },
  deForma: ['naturaTreiComponente'],
  incalca(w, { cu: [H] }) {
    if (w.length !== 3) return abatere('naturaTreiComponente', w.length)
    if (!esteMatrice(H) || H.length < 3 || H.length !== H[0].length) return null
    const v = deplasareImplicita(H)
    return peDirectia(w, v) ? null : abatere('naturaDeplasare', ...v.map((x) => scurt(x)))
  },
  // lungimea este a naturii, oricare ar fi cea cerută; sub ordinul 3 vectorul nu există
  genereaza: ({ cu: [H] }) => (esteMatrice(H) && H.length >= 3 && H.length === H[0].length ? deplasareImplicita(H) : [1, 0, 0]),
}

export default natura

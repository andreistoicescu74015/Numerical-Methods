// Vector cu suma componentelor 1, până la rotunjirile cu care se păstrează și se adună numerele ca 1/3 sau 0.1.
import { ROTUNJIRI, abatere, intre, oarecare, scurt, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'sumaUnu',
  tip: 'vector',
  aleator: { ro: 'aleator: probabilități, pozitive și cu suma 1', en: 'random: probabilities, positive and adding up to 1' },
  enunt: { ro: 'cu suma componentelor 1', en: 'with components that add up to 1' },
  abateri: {
    naturaSumaUnu: { ro: 'Suma componentelor lui {0} este {1}, nu 1.', en: 'The components of {0} add up to {1}, not to 1.' },
  },
  incalca(v) {
    const suma = v.reduce((s, x) => s + x, 0)
    if (Math.abs(suma - 1) <= v.length * ROTUNJIRI * v.reduce((s, x) => s + Math.abs(x), 0)) return null
    // o sumă foarte aproape de 1 se scrie cu toate cifrele, altfel abaterea ar spune "este 1, nu 1"
    return abatere('naturaSumaUnu', scurt(suma) === 1 ? suma : scurt(suma))
  },
  genereaza({ forma: [n] }, rnd) {
    const ponderi = Array.from({ length: n }, () => intre(rnd, 1, 4))
    const total = ponderi.reduce((s, x) => s + x, 0)
    return ponderi.map((x) => x / total)
  },
  // și componente negative sau nule: ultima completează suma
  oricare({ forma: [n] }, rnd) {
    const primele = Array.from({ length: n - 1 }, () => oarecare(rnd))
    return [...primele, 1 - primele.reduce((s, x) => s + x, 0)]
  },
}

export default natura

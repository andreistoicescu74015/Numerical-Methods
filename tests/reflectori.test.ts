// Fisele si naturile care pornesc de la reflectori: RF, GQR si JQ.
import { describe, expect, it } from 'vitest'
import { algoritm } from '../src/biblioteca'
import { abatere, definitiiDin, textAbatere } from '../src/intrari'

// avertismentul de sub intrarea `nume`, cu textele scrise in campurile algoritmului
const avertisment = (id: string, nume: string, texte: Record<string, string>) => {
  const a = algoritm(id)!
  const defs = definitiiDin(a).map((d) => (d.nume in texte ? { ...d, text: texte[d.nume] } : d))
  const gresit = abatere(defs, defs.findIndex((d) => d.nume === nume), a.intrari)
  return gresit && textAbatere('ro', gresit, nume)
}

describe('avertismentele unei perechi care nu dă un reflector', () => {
  it('scriu cele două numere la fel de scurt, dar cu destule cifre ca să se vadă că diferă', () => {
    expect(avertisment('GQR', 'A', { A: '2 3\n1 1\n0 -1', β: '1.6666666666666667 1.5' })).toMatch(/este 1\.88889, nu β_1 = 1\.66667\.$/)
    expect(avertisment('RF', 'β', { u: '-3 -0.3333333 0.6666667', β: '1.666667' })).toMatch(/este 1\.6666672, nu β = 1\.666667\.$/)
    expect(avertisment('RF', 'β', { u: '-5 0.8', β: '1.6' })).toBeNull()
  })

  it('la o matrice cu o singură linie nu cer o componentă pentru un reflector care nu există', () => {
    expect(avertisment('GQR', 'β', { A: '5', β: '1 2' })).toBe('Pentru o matrice cu o singură linie nu este niciun reflector. β nu se poate lăsa gol, deci trebuie să aibă o singură componentă; are 2.')
    expect(avertisment('GQR', 'β', { A: '5', β: '0' })).toBeNull()
    expect(avertisment('GQR', 'β', { A: '2 3\n1 1\n0 -1', β: '1' })).toMatch(/adică 2; are 1\.$/)
  })
})

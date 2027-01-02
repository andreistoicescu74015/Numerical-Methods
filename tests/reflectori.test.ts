// Fisele si naturile care pornesc de la reflectori si de la rotatii: RF, GQR, JQ si ROT.
import { describe, expect, it } from 'vitest'
import { algoritm } from '../src/biblioteca'
import { reflectorPastrat } from '../src/biblioteca/cmmp/_reflectori'
import { abatere, aleatoare, definitiiDin, intrariDinDefinitii, textAbatere } from '../src/intrari'
import { granite, moment } from '../src/moment'
import { urma } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'
import { linii, type Matrice, type Vector } from '../src/motor/valori'
import { reziduu, verifica } from '../src/motor/verificare'
import { deRetinut } from '../src/pagina/deRetinut'
import { FELURI } from '../src/texte/despre'
import { generator } from './ajutor'

// avertismentul de sub intrarea `nume`, cu textele scrise in campurile algoritmului
const avertisment = (id: string, nume: string, texte: Record<string, string>) => {
  const a = algoritm(id)!
  const defs = definitiiDin(a).map((d) => (d.nume in texte ? { ...d, text: texte[d.nume] } : d))
  const gresit = abatere(defs, defs.findIndex((d) => d.nume === nume), a.intrari)
  return gresit && textAbatere('ro', gresit, nume)
}

describe('GQR', () => {
  const gqr = algoritm('GQR')!
  const fisa = gqr.fisa!

  it('verificarea reface un β care lipsește cu valoarea pe care i-a dat-o QR, oricare ar fi ea', () => {
    const qr = parseaza(algoritm('QR')!.sursa)
    const dateDeQR = [
      [[2, 3], [-1, 1], [2, -1]],
      [[2, -1, 1], [-1, 3, 0], [2, 4, 0]],
      [[0, 1, 2], [3, 0, 1], [4, 1, 1], [0, 2, 5]],
      // β_2 = 2: sub diagonală sunt doar zerouri, dar a_22 nu este 0
      [[3, 1], [4, 2], [0, 0]],
      // β_2 = 0: coloana 2 este nulă de la diagonală în jos, sau pătratele elementelor ei sunt prea mici și ies 0
      [[1, 1], [0, 0], [0, 0]],
      [[1, 1], [0, 1e-170], [0, 1e-170]],
    ].map((A0) => {
      const { stare } = urma(qr, { A: A0 })
      return { A: linii(stare.A as Matrice), β: [...(stare['β'] as Vector).d] }
    })
    // diagonala lui R′ nu este citită de algoritm, deci a_22 poate fi scris și 0
    const [{ A, β }] = dateDeQR
    const perechi = [...dateDeQR, { A: [A[0], [A[1][0], 0], A[2]], β }]
    const ruleaza = (A: number[][], β: number[]) => {
      const g = urma(parseaza(gqr.sursa), { A, β })
      return { Q: g.stare.A as Matrice, reziduuri: verifica(gqr, { A, β }, g.stare, g.scalari).map((x) => x.valoare) }
    }
    for (const { A, β } of perechi) {
      const intreg = ruleaza(A, β)
      expect(Math.max(...intreg.reziduuri)).toBeLessThan(1e-14)
      for (let cati = 1; cati < β.length; cati++) {
        const scurt = ruleaza(A, β.slice(0, cati))
        const [diferenta, unde] = [reziduu({ ro: '', en: '' }, scurt.Q, intreg.Q).valoare, `${JSON.stringify(A)}, ${cati}`]
        expect(scurt.reziduuri[1], unde).toBeCloseTo(diferenta, 12)
        expect(diferenta > 0.1, unde).toBe(β.slice(cati).some((b) => b !== 0))
      }
    }
  })

  // cuvantul are un inteles in legenda grilei: nu se mai schimba
  it('enunțul invariantului nu numește "gata" o coloană pe care pașii care urmează o mai schimbă', () => {
    const program = parseaza(gqr.sursa)
    for (const e of fisa.exemple.filter((x) => x.final !== 'eroare')) {
      const rez = urma(program, e.valori)
      for (const g of granite(program, rez, fisa.bucla)) {
        const { ro, en } = fisa.invariant!.text(moment(fisa, program, rez, e.valori, g.pas))
        expect([/\bgata\b/.test(ro), /\bdone\b/.test(en)], ro).toEqual([g.final, g.final])
      }
    }
  })
})

describe('JQ', () => {
  const jq = algoritm('JQ')!
  const fisa = jq.fisa!

  it('cuprinde pașii lui QR, dar nu este altă metodă pentru problema lui: nu dă nici Q, nici R', () => {
    const { altele } = deRetinut(algoritm('QR')!, 'ro')
    expect(altele.filter(({ rude }) => rude.includes(jq)).map(({ fel }) => fel)).toEqual([FELURI.continua.ro])
  })

  it('arată matricele U_k și V_(k+1) abia după ce vectorul lor este în A, deci mereu cele cu care se înmulțește', () => {
    const program = parseaza(jq.sursa)
    const vazute = { 'U_k': 0, 'V_(k+1)': 0 }
    for (const e of fisa.exemple.filter((x) => x.final !== 'eroare')) {
      const rez = urma(program, e.valori)
      // dupa ce sunt scrisi, vectorii si scalarii nu se mai schimba, deci se citesc de la sfarsit
      const [A, β, γ] = [linii(rez.stare.A as Matrice), (rez.stare['β'] as Vector).d, (rez.stare['γ'] as Vector).d]
      // o rulare lunga se vede pe primii 400 de pasi
      rez.pasi.slice(0, 400).forEach((_, pas) => {
        const m = moment(fisa, program, rez, e.valori, pas)
        const { k } = m.scalari
        for (const nume of ['U_k', 'V_(k+1)'] as const) {
          const U = fisa.vederi!.find((v) => v.nume === nume)!.calcul(m)
          if (!U) continue
          vazute[nume]++
          expect(U, `${e.id}, pasul ${pas + 1}, ${nume}`).toEqual(nume === 'U_k' ? reflectorPastrat(A.map((l) => l[k - 1]), k, β[k - 1]) : reflectorPastrat(A[k - 1], k + 1, γ[k]))
        }
      })
    }
    expect(Math.min(...Object.values(vazute))).toBeGreaterThan(0)
  })
})

describe('ROT', () => {
  it('"aleator" dă un z pe care îl lasă ROTG, de fiecare fel: 1, s și 1/c', () => {
    const rotg = parseaza(algoritm('ROTG')!.sursa)
    const intregi = Array.from({ length: 11 }, (_, i) => i - 5)
    // pe x = (0, 0) vectorul ramane neschimbat, deci z este chiar x_2 = 0
    const lasate = new Set(intregi.flatMap((a) => intregi.map((b) => (urma(rotg, { x: [a, b] }).stare.x as Vector).d[1])))
    const rot = algoritm('ROT')!
    const rnd = generator(3)
    const date = Array.from({ length: 300 }, () => intrariDinDefinitii(aleatoare(definitiiDin(rot), 0, rot.intrari, rnd)).z as number)
    expect(date.filter((z) => !lasate.has(z))).toEqual([])
    for (const fel of [(z: number) => z === 1, (z: number) => z !== 0 && Math.abs(z) < 1, (z: number) => z > 1, (z: number) => z < -1]) expect(date.some(fel), String(fel)).toBe(true)
  })
})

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

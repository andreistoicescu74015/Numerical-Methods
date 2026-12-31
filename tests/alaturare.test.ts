// Potrivirea a două rulări ale aceluiași program, aici cu 3 cifre și în dublă precizie: până la ce pas
// lucrează cu aceleași celule, de ce se despart și cu ce se mai compară după aceea.
import { describe, expect, it } from 'vitest'
import { alatura } from '../src/alaturare'
import { algoritm } from '../src/biblioteca'
import { generator } from '../src/biblioteca/generatoare'
import { urma, type Intrari, type Rezultat } from '../src/motor/interpretor'
import { parseaza } from '../src/motor/parser'

// rularea cu 3 cifre, cea în dublă precizie și potrivirea lor; `sursa` este un id sau un pseudocod
function doua(sursa: string, intrari: Intrari) {
  const program = parseaza(algoritm(sursa)?.sursa ?? sursa)
  const a = urma(program, intrari, { cifre: 3 })
  const b = urma(program, intrari)
  return { a, b, x: alatura(a, b) }
}
const exemplul = (id: string): Intrari => Object.fromEntries(algoritm(id)!.intrari.map((i) => [i.nume, i.exemplu]))
const linii = (r: Rezultat) => r.pasi.map((p) => `${p.linie} ${p.fel}`)

describe('potrivirea pas cu pas a două rulări', () => {
  it('pe exemplul cu pivotul 10⁻⁴, S_G și S_GPP fac aceiași pași cu 3 cifre și cu 16', () => {
    for (const id of ['S_G', 'S_GPP']) {
      const { a, x } = doua(id, { A: [[1e-4, 1], [1, 1]], b: [1, 2] })
      expect(x, id).toEqual({ comuni: a.pasi.length, desprindere: null, dupa: 'nimic' })
    }
  })

  it('un alt pivot pe aceleași linii desparte rulările la argmax', () => {
    // cu 3 cifre 1.001 și 1.002 sunt amândouă 1, iar argmax ia prima linie; cu 16 cifre, a doua
    const { a, b, x } = doua('GPP', { A: [[1.001, 1], [1.002, 3]] })
    expect(linii(a)).toEqual(linii(b))
    expect(a.pasi[2].formula).toContain('argmax')
    expect(x).toEqual({ comuni: 2, desprindere: { pas: 2, fel: 'celule' }, dupa: 'nimic' })
  })

  it('o rulare oprită de o eroare pe care cealaltă nu o are este un sfârșit, nu o altă ramură', () => {
    // 1.0001 - 1 este 0 cu 3 cifre: matricea devine singulară, iar substituția inversă împarte la zero
    const { a, b, x } = doua('S_G', { A: [[1, 1], [1, 1.0001]], b: [2, 2.0001] })
    expect([a.final, b.final]).toEqual(['eroare', 'gata'])
    expect(x).toEqual({ comuni: a.pasi.length - 1, desprindere: { pas: a.pasi.length - 1, fel: 'sfarsit' }, dupa: 'nimic' })
  })

  it('la o metodă iterativă, când rularea cu 16 cifre a ieșit din buclă și s-a încheiat, rămâne rezultatul ei', () => {
    const { a, b, x } = doua('JACOBI', algoritm('JACOBI')!.teste.cost.intrari(5, generator(3)))
    // condiția buclei este ultimul pas comun: cu 3 cifre este adevărată, cu 16 falsă
    expect([a.pasi[x.comuni - 1].adevarat, b.pasi[x.comuni - 1].adevarat]).toEqual([true, false])
    expect(b.pasi.length).toBe(x.comuni + 1)
    expect(a.pasi.length).toBeGreaterThan(b.pasi.length)
    expect(x).toEqual({ comuni: x.comuni, desprindere: { pas: x.comuni, fel: 'ramura' }, dupa: 'rezultat' })
  })

  it('când iese întâi rularea cu 3 cifre, sau când după buclă mai urmează calcule, nu se mai compară nimic', () => {
    const mp = doua('MP', exemplul('MP'))
    expect(mp.a.pasi[mp.x.comuni].fel).toBe('final')
    expect(mp.x).toMatchObject({ desprindere: { fel: 'ramura' }, dupa: 'nimic' })

    // cu 3 cifre 1.0051 devine 1.01 și rămâne peste prag încă o iterație; după buclă x își schimbă rostul
    const BUCLA = `k ← 0
cât timp x_1 > 1.007 și k < 9
    x_1 ← (x_1 + 1) / 2
    k ← k + 1`
    const cu = doua(BUCLA, { x: [1.0051] })
    expect(cu.x).toMatchObject({ desprindere: { fel: 'ramura' }, dupa: 'rezultat' })
    expect(doua(`${BUCLA}\nx_1 ← 5 x_1`, { x: [1.0051] }).x).toEqual({ ...cu.x, dupa: 'nimic' })
    // un "dacă" nu este o ieșire din buclă, chiar dacă după el rularea cu 16 cifre s-a încheiat
    expect(doua('dacă x_1 > 1.007 atunci x_1 ← 2', { x: [1.0051] }).x).toEqual({ comuni: 1, desprindere: { pas: 1, fel: 'ramura' }, dupa: 'nimic' })
  })

  it('metodele directe se potrivesc întregi; la pivotarea parțială, 99 din 100 de matrice cu 3 cifre', () => {
    const rulari = (id: string) => {
      const n = { intregi: 0, celule: 0, ramura: 0, sfarsit: 0 }
      for (let s = 1; s <= 100; s++) n[doua(id, algoritm(id)!.teste.cost.intrari(5, generator(s))).x.desprindere?.fel ?? 'intregi']++
      return n
    }
    for (const id of ['S_G', 'CHOL', 'QR']) expect(rulari(id), id).toEqual({ intregi: 100, celule: 0, ramura: 0, sfarsit: 0 })
    for (const id of ['GPP', 'S_GPP']) expect(rulari(id), id).toEqual({ intregi: 99, celule: 1, ramura: 0, sfarsit: 0 })
  })
})

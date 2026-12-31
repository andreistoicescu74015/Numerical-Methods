// @vitest-environment jsdom
// Banda unui parametru, desenată: un semn pentru fiecare valoare, propoziția cu intervalele, cursorul și capetele.
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { algoritm } from '../src/biblioteca'
import { BaleiajPanou, SEMNE } from '../src/componente/Baleiaj'
import type { Definitie } from '../src/intrari'
import type { Parametru } from '../src/parametri'
import { Preferinte } from '../src/preferinte'
import { BALEIAJ, LEGENDA_BALEIAJ } from '../src/texte/parametri'

const onValoare = vi.fn()
const onInterval = vi.fn()

async function monteaza(id = 'G', cifre = 0) {
  const gazda = document.createElement('div')
  const radacina = createRoot(gazda)
  const alg = algoritm(id)!
  const deseneaza = (parametri: Parametru[], text = '1 α α\nα 1 α\nα α 1', altele: Definitie[] = []) =>
    act(async () => {
      radacina.render(
        <Preferinte>
          <BaleiajPanou alg={alg} sursa={alg.sursa} definitii={[{ nume: 'A', tip: 'matrice', text }, ...altele]} parametri={parametri} cifre={cifre} onValoare={onValoare} onInterval={onInterval} />
        </Preferinte>,
      )
    })
  // rulările se fac pe bucăți, cu pagina liberă între ele
  const terminat = async () => {
    for (let k = 0; k < 2000 && gazda.querySelectorAll('.legenda-baleiaj').length < gazda.querySelectorAll('.baleiaj').length; k++) await act(() => new Promise((r) => setTimeout(r, 5)))
  }
  return { gazda, deseneaza, terminat }
}
const alfa = (acum: number, altele: Partial<Parametru> = {}): Parametru => ({ nume: 'α', de: -1, la: 1.2, acum, ...altele })
const semne = (g: Element) => [...g.querySelectorAll('.baleiaj > svg .semn')]
const legenda = (g: Element) => [...g.querySelectorAll('.legenda-baleiaj li')].map((x) => x.textContent)
const text = (g: Element, clasa: string) => g.querySelector(`.${clasa}`)?.textContent
const scrie = (camp: HTMLInputElement, valoare: string) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(camp, valoare)
    camp.dispatchEvent(new Event('input', { bubbles: true }))
  })

beforeEach(() => {
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  window.history.replaceState(null, '', '/')
  onValoare.mockClear()
  onInterval.mockClear()
})

afterEach(() => void vi.useRealTimers())

describe('banda unui parametru', () => {
  it('are câte un semn pentru fiecare valoare, cu altă înălțime unde algoritmul se oprește, și spune intervalele', async () => {
    const { gazda, deseneaza, terminat } = await monteaza()
    await deseneaza([alfa(1)])
    await terminat()
    expect(semne(gazda)).toHaveLength(111)
    const oprite = semne(gazda).filter((s) => s.classList.contains('seOpreste'))
    expect(oprite.map((s) => [...s.querySelectorAll('rect')].map((x) => [x.getAttribute('x'), x.getAttribute('y'), x.getAttribute('height')]))).toEqual([[['0', '80', '20']], [['100', '80', '20']]])
    expect(text(gazda, 'rezultat')).toBe('Ajunge la capăt cu reziduurile sub prag pentru α de la -0.98 la 0.98; de la 1.02 la 1.2; eroarea nu se măsoară aici.')
    expect(gazda.querySelector('.baleiaj > svg')?.getAttribute('aria-label')).toBe(text(gazda, 'rezultat'))
    expect(text(gazda, 'acum')).toBe('α = 1: algoritmul se oprește la k = 2.')
    // legenda are doar felurile care apar, cu valorile lor
    expect(legenda(gazda)).toEqual(['ajunge la capăt, cu reziduurile sub prag; eroarea nu se măsoară aici', 'algoritmul se oprește înainte de sfârșit (α egal cu -1; egal cu 1)'])
    expect(text(gazda, 'incercate')).not.toContain('10%')
    expect(text(gazda, 'incercate')).toMatch(/^S-au încercat 111 valori, din 0\.02 în 0\.02;/)
  })

  it('fiecare fel de încheiere are semnul și cuvântul lui', async () => {
    const { gazda, deseneaza, terminat } = await monteaza('S_GPP')
    const b = { nume: 'b', tip: 'vector' as const, text: '6 15 24' }
    await deseneaza([alfa(9, { de: 8, la: 10 })], '1 2 3\n4 5 6\n7 8 α', [b])
    await terminat()
    expect(text(gazda, 'rezultat')).toBe('Merge pentru α de la 8 la 8.98; de la 9.02 la 10.')
    expect(text(gazda, 'acum')).toBe('α = 9: ajunge la capăt, dar matricea sistemului este singulară, deci nu există o soluție unică.')
    expect(legenda(gazda)).toEqual(['merge: ajunge la capăt, cu reziduurile sub prag și cu eroarea sub 10%', 'ajunge la capăt, dar matricea sistemului este singulară: nu există o soluție unică (α egal cu 9)'])
    await deseneaza([alfa(8, { de: 8, la: 10 })], '1 2 3\n4 5 6\n7 8 α', [b])
    expect(text(gazda, 'acum')).toMatch(/^α = 8: ajunge la capăt, cu 28 de flopi\. Eroarea este \S+\.$/)
    // pragul de 10% este al aplicației, și se spune doar unde se măsoară o eroare
    expect(text(gazda, 'incercate')).toContain('Pragul de 10% pentru eroare este o alegere a aplicației.')
    // niciun semn nu este la fel cu altul
    expect(new Set(Object.values(SEMNE).map((s) => JSON.stringify(s))).size).toBe(Object.keys(LEGENDA_BALEIAJ).length)
    await deseneaza([alfa(79999999, { de: 79999998, la: 80000000 })], '80000001 80000000\n80000000 α', [{ ...b, text: '160000001 159999999' }])
    await terminat()
    expect(text(gazda, 'acum')).toBe('α = 79999999: ajunge la capăt cu reziduurile sub prag, dar eroarea este 1.')
    expect(text(gazda, 'rezultat')).not.toContain('toate valorile')
  })

  it('o soluție dintr-o infinitate are cuvintele ei', async () => {
    const { gazda, deseneaza, terminat } = await monteaza('KACZMARZ')
    const intrari: Definitie[] = [{ nume: 'b', tip: 'vector', text: '1 2' }, { nume: 'x', tip: 'vector', text: '0 0' }, { nume: 'tol', tip: 'scalar', text: '1e-6' }, { nume: 'maxiter', tip: 'scalar', text: '30' }]
    await deseneaza([alfa(4, { de: 3.9, la: 4.1 })], '1 2\n2 α', intrari)
    await terminat()
    expect(text(gazda, 'rezultat')).toBe('Ajunge la una dintre infinitatea de soluții pentru α egal cu 4.')
    expect(text(gazda, 'acum')).toMatch(/^α = 4: A este singulară, iar metoda ajunge după \d+ iterați[ei] la una dintre infinitatea de soluții\.$/)
    expect(legenda(gazda)[0]).toBe('A este singulară, iar algoritmul ajunge la una dintre infinitatea de soluții')
  })

  it('la o metodă iterativă, textul și legenda spun același lucru despre "merge"', async () => {
    const { gazda, deseneaza, terminat } = await monteaza('JACOBI')
    // cu tol = 0.5 metoda atinge toleranța peste tot, dar cu o eroare mare, deci nicio valoare nu este arătată ca reușită
    const intrari: Definitie[] = [{ nume: 'b', tip: 'vector', text: '1 2 3' }, { nume: 'x', tip: 'vector', text: '0 0 0' }, { nume: 'tol', tip: 'scalar', text: '0.5' }, { nume: 'maxiter', tip: 'scalar', text: '200' }]
    await deseneaza([alfa(0.45, { de: 0.4, la: 0.49 })], undefined, intrari)
    await terminat()
    expect(text(gazda, 'rezultat')).toBe('Nu merge pentru nicio valoare încercată a lui α.')
    expect(legenda(gazda)).toEqual(['ajunge la capăt cu reziduurile sub prag, dar cu o eroare de cel puțin 10% (α de la 0.4 la 0.49)'])
    // "ajunge la capăt" este ce definește textul, nu "merge"
    expect(text(gazda, 'incercate')).toContain('"ajunge la capăt" înseamnă că, din intrările date, atinge toleranța')
    expect(text(gazda, 'incercate')).not.toContain('merge')
  })

  it('cursorul și banda aleg o valoare, iar mutarea ei nu reia rulările', async () => {
    const { gazda, deseneaza, terminat } = await monteaza()
    await deseneaza([alfa(1)])
    await terminat()
    const cursor = gazda.querySelector<HTMLInputElement>('input[type="range"]')!
    expect([cursor.value, cursor.getAttribute('aria-valuetext')]).toEqual(['100', 'α = 1: algoritmul se oprește la k = 2.'])
    await scrie(cursor, '26')
    expect(onValoare).toHaveBeenLastCalledWith('α', -0.48)
    const loc = gazda.querySelectorAll('.lovire')[50]
    await act(async () => void loc.dispatchEvent(new MouseEvent('click', { bubbles: true })))
    expect(onValoare).toHaveBeenLastCalledWith('α', 0)
    await deseneaza([alfa(0)])
    expect(semne(gazda)).toHaveLength(111)
    expect(text(gazda, 'acum')).toMatch(/^α = 0: ajunge la capăt, cu \d+ flopi\. Eroarea nu se măsoară aici\.$/)
    // o valoare scrisă de mână, între două încercate: cursorul stă la cea mai apropiată
    await deseneaza([alfa(0.333)])
    expect([cursor.value, text(gazda, 'acum')]).toEqual(['67', 'α = 0.333'])
  })

  it('capetele scrise schimbă intervalul doar când sunt numere, în ordine', async () => {
    const { gazda, deseneaza, terminat } = await monteaza()
    await deseneaza([alfa(1)])
    const [de, la] = gazda.querySelectorAll<HTMLInputElement>('.interval input')
    await scrie(la, '-3')
    expect(onInterval).not.toHaveBeenCalled()
    expect([la.getAttribute('aria-invalid'), text(gazda, 'avertisment')]).toEqual(['true', BALEIAJ.intervalGresit.ro])
    await scrie(de, '')
    expect(onInterval).not.toHaveBeenCalled()
    await scrie(la, '2')
    await scrie(de, '0,5')
    expect(onInterval.mock.calls).toEqual([['α', 0.5, 2]])
    await deseneaza([alfa(1, { de: 0.5, la: 2 })])
    await terminat()
    expect([de.value, la.value, text(gazda, 'avertisment')]).toEqual(['0,5', '2', undefined])
    expect(text(gazda, 'capete')).toBe('0.52')
    // un interval venit din afară ia locul celui scris
    await deseneaza([alfa(1, { de: 0, la: 3 })])
    expect([de.value, la.value]).toEqual(['0', '3'])
  })

  it('la altă matrice, valorile vechi dispar și se încearcă din nou', async () => {
    // cu ceasul oprit, nicio rulare nu se face înainte de `runAllTimers`
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const { gazda, deseneaza } = await monteaza()
    const toate = () => act(async () => void vi.runAllTimers())
    await deseneaza([alfa(1)])
    expect(text(gazda, 'rezultat')).toBe('Se încearcă: 0 din 111 valori.')
    await toate()
    expect(semne(gazda)).toHaveLength(111)
    await deseneaza([alfa(1)], 'α 1\n1 1')
    expect([semne(gazda).length, text(gazda, 'rezultat')]).toEqual([0, 'Se încearcă: 0 din 111 valori.'])
    await toate()
    expect(text(gazda, 'rezultat')).toBe('Ajunge la capăt cu reziduurile sub prag pentru α de la -1 la -0.02; de la 0.02 la 1.2; eroarea nu se măsoară aici.')
  })

  it('spune ce a citit ca parametru și ce nu se poate citi', async () => {
    const { gazda, deseneaza } = await monteaza()
    await deseneaza([alfa(1)], '1 α²\nα A')
    expect([...gazda.querySelectorAll('.avertisment')].map((p) => p.textContent!.split(' nu ')[0])).toEqual(['"α²" din A', '"A" din A este numele unei intrări, deci'])
    expect(text(gazda, 'baleiaj .ajutor')).toMatch(/^α este citit ca parametru: în locul lui se pune valoarea aleasă mai jos\./)
    // fără niciun parametru rămâne doar mesajul
    await deseneaza([], '1 2α\n3 4')
    expect([gazda.querySelectorAll('.avertisment').length, gazda.querySelectorAll('.baleiaj').length]).toEqual([1, 0])
  })

  it('doi parametri au câte o bandă; în engleză, cu aceleași numere', async () => {
    localStorage.setItem('mn.limba', 'en')
    const { gazda, deseneaza, terminat } = await monteaza()
    await deseneaza([alfa(1), { nume: 'β', de: 0, la: 1, acum: 0.5 }], 'α 1\n1 β')
    await terminat()
    const benzi = [...gazda.querySelectorAll('.baleiaj')]
    expect(benzi.map((b) => b.getAttribute('aria-label'))).toEqual(['How the algorithm ends as α changes', 'How the algorithm ends as β changes'])
    expect(benzi.map((b) => text(b, 'rezultat'))).toEqual([
      'It runs to the end with the residuals below the threshold for α from -1 to -0.02; from 0.02 to 1.2; the error is not measured here.',
      'It runs to the end with the residuals below the threshold for all the values of β that were tried; the error is not measured here.',
    ])
  })
})


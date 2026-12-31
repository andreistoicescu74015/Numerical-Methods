// @vitest-environment jsdom
// Un exemplu al unei fișe care se vede doar cu câteva cifre: precizia lui trece prin forma dedusă și ajunge
// în aplicație, altfel studentul ar citi despre alt rezultat decât cel de pe ecran.
import { afterEach, describe, expect, it } from 'vitest'
import { algoritm } from '../src/biblioteca'
import { dinFisa } from '../src/biblioteca/deduse'
import { natura } from '../src/natura'
import { alege, apasa, monteaza } from './pagina'

const S_G = algoritm('S_G')!
const FISA = algoritm('GPP')!.fisa!
const T = { ro: 'pivotul mic, cu 3 cifre', en: 'the small pivot, with 3 digits' }
// cu pivotul 10⁻⁴, S_G dă x = (0, 1) cu 3 cifre și x ≈ (1, 1) în dublă precizie
const VALORI = { A: [[1e-4, 1], [1, 1]], b: [1, 2] }

describe('un exemplu cu cifrele lui', () => {
  const vechi = S_G.contraexemple
  afterEach(() => {
    S_G.contraexemple = vechi
  })

  it('își păstrează precizia în forma dedusă din fișă, iar butonul lui o pune în aplicație', async () => {
    const dedus = dinFisa({ ...FISA, exemple: [FISA.exemple[0], { id: 'mic', titlu: T, explicatie: T, valori: VALORI, cifre: 3, final: 'altRezultat' }, FISA.exemple[1]] }, natura, () => undefined)
    expect(dedus.contraexemple!.map((c) => c.cifre)).toEqual([3, undefined])
    S_G.contraexemple = dedus.contraexemple
    const gazda = await monteaza()
    await alege(gazda, 'S_G')
    const precizie = () => gazda.querySelector<HTMLSelectElement>('.precizie select')!.value
    // întâi exemplul în dublă precizie, ca meniul să nu fie deja pe 3
    await apasa(gazda, FISA.exemple[1].titlu.ro)
    expect(precizie()).toBe('0')
    await apasa(gazda, T.ro)
    expect(precizie()).toBe('3')
  })
})

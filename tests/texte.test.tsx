// @vitest-environment jsdom
// Cele două lucruri pe care se sprijină componentele noi ale paginii: textele lor stau în src/texte, iar
// stilul lor vine după foaia comună.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, expect, it } from 'vitest'
import { TEXTE as INTERFATA } from '../src/i18n'
import { Preferinte, usePreferinte } from '../src/preferinte'
import { useTexte } from '../src/texte/_comun'
import { TIPARE } from './tipare'

const TEXTE = {
  salut: { ro: 'bună, {0}', en: 'hello, {0}' },
  pasi: { ro: '{0|pas|pași}', en: '{0|step|steps}' },
}

function Proba() {
  const t = useTexte(TEXTE)
  const { setLimba } = usePreferinte()
  return (
    <button type="button" onClick={() => setLimba('en')}>
      {t('salut', 'Ana')}; {t('pasi', 1)}; {t('pasi', 20)}
    </button>
  )
}

beforeEach(() => {
  localStorage.clear()
  window.history.replaceState(null, '', '/')
})

it('useTexte dă textele unui dicționar în limba aleasă, cu argumentele și acordul lor', async () => {
  const gazda = document.createElement('div')
  await act(async () => {
    createRoot(gazda).render(
      <Preferinte>
        <Proba />
      </Preferinte>,
    )
  })
  expect(gazda.textContent).toBe('bună, Ana; 1 pas; 20 de pași')
  await act(async () => {
    gazda.querySelector('button')!.click()
  })
  expect(gazda.textContent).toBe('hello, Ana; 1 step; 20 steps')
})

it('niciun text al interfeței nu numește un slide sau o pagină: spune faptul', () => {
  const gresite = Object.entries(INTERFATA).flatMap(([cheie, t]) => (['ro', 'en'] as const).filter((l) => TIPARE.slide[l].test(t[l]) || TIPARE.pagina[l].test(t[l])).map((l) => `${cheie}, ${l}`))
  expect(gresite).toEqual([])
})

it('foaia comună se încarcă înaintea paginii, deci stilul unei componente, importat de ea, vine după', () => {
  const sursa = readFileSync(join(__dirname, '..', 'src', 'main.tsx'), 'utf8')
  const importuri = [...sursa.matchAll(/^import (?:.* from )?'([^']+)'/gm)].map((m) => m[1])
  const loc = (cale: string) => importuri.indexOf(cale)
  expect(loc('katex/dist/katex.min.css')).toBeGreaterThanOrEqual(0)
  expect(loc('./index.css')).toBeGreaterThan(loc('katex/dist/katex.min.css'))
  expect(loc('./App')).toBeGreaterThan(loc('./index.css'))
})

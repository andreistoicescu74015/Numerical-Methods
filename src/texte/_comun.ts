// Textele unei componente noi a paginii stau în fișierul ei, src/texte/<nume>.ts, ca un dicționar cu
// chei proprii, nu în src/i18n.ts, pe care altfel l-ar schimba toată lumea. Șabloanele sunt aceleași:
// "{0}" și "{0|pas|pași}".
import type { Text } from '../biblioteca'
import { formateaza } from '../i18n'
import { usePreferinte } from '../preferinte'

export type Dictionar = Record<string, Text>

// textele din `d`, în limba aleasă
export function useTexte<D extends Dictionar>(d: D): (cheie: keyof D & string, ...args: (string | number)[]) => string {
  const { limba } = usePreferinte()
  return (cheie, ...args) => formateaza(limba, d[cheie][limba], ...args)
}

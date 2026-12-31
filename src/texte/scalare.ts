// Textele panourilor de cost care nu sunt în src/i18n.ts.
import type { Text } from '../biblioteca/tipuri'

// panoul "Cost în funcție de n"
export const COST_PE_N = {
  // {0}: primul n care are un punct
  deLa: {
    ro: 'Aici punctele încep de la n = {0}: pe intrări mai mici algoritmul nu are o rulare încheiată.',
    en: 'Here the dots start at n = {0}: on smaller inputs the algorithm has no finished run.',
  },
} satisfies Record<string, Text>

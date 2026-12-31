// Matrice patrata inferior triunghiulara, cu diagonala nenula.
import { abatere, diagonalaNula, doarTiparul, intre, matrice, oarecare, semn, type DefNatura } from './_comun'

const natura: DefNatura = {
  id: 'inferior',
  tip: 'matrice',
  patrata: true,
  aleator: { ro: 'aleator: inferior triunghiulară, cu diagonala nenulă', en: 'random: lower triangular with a nonzero diagonal' },
  meniu: { ordine: 50, titlu: { ro: 'inferior triunghiulară', en: 'lower triangular' } },
  enunt: { ro: 'inferior triunghiulară, cu diagonala nenulă', en: 'lower triangular, with a nonzero diagonal' },
  notiune: 'triunghiulara',
  // determinantul este produsul diagonalei, și la fiecare submatrice lider principală
  implica: [
    { id: 'hessenbergInf' },
    { id: 'diagonalaNenula' },
    { id: 'nesingulara', sursa: { doc: 'slide', curs: 'III', titlu: 'Calculul determinantului' } },
    { id: 'lider', sursa: { doc: 'slide', curs: 'III', titlu: 'Calculul determinantului' } },
  ],
  abateri: {
    naturaInferior: {
      ro: '{0} nu este inferior triunghiulară: elementul ({1}, {2}), de deasupra diagonalei, este {3}. Algoritmul nu îl citește, deci rezolvă alt sistem decât cel scris.',
      en: '{0} is not lower triangular: entry ({1}, {2}), above the diagonal, is {3}. The algorithm does not read it, so it solves a different system from the one written.',
    },
  },
  incalca(v) {
    const n = v[0].length
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (j > i && v[i][j] !== 0) return abatere('naturaInferior', i + 1, j + 1, v[i][j])
    return diagonalaNula(v)
  },
  repara: { text: { ro: 'pune zerouri deasupra diagonalei', en: 'put zeros above the diagonal' }, aplica: (v) => doarTiparul(v, (i, j) => i >= j) },
  genereaza: ({ forma: [m, n] }, rnd) => matrice(m, n, (i, j) => (j > i ? 0 : j === i ? semn(rnd) * intre(rnd, 1, 5) : oarecare(rnd))),
}

export default natura
